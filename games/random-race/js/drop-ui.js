// 화면 가득 경주(데굴데굴 레이스·밤 운동회·네온 도시 트랙) — 진행: 행운의 등수 → 3·2·1 → 경주 → 당첨 장면 → 결과로. 순위판·스킬 알림·버튼도 여기
import { commentary, goalText } from './race.js';
import { dropStandings, shakeDrop, stepDrop, SHAKE_WAIT } from './drop.js';
import { SKILLS, capColor, capsuleUrl, skillUrl } from './chars.js';
import { sound } from './drop-fx.js';
import { DropView } from './drop-view.js';
import { PartyView } from './party-view.js';
import { WorldView } from './world3d.js';

const $ = (s) => document.querySelector(s);
const setText = (el, s) => { if (el.textContent !== s) el.textContent = s; };

export class DropShow {
  constructor({ onDone, onStop }) {
    this.onDone = onDone; this.drop = this.view = new DropView($('#dropCv')); this.world = this.party = null; this.raf = 0; this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches; $('#optCalm').checked = this.calm;
    $('#dShake').onclick = () => { if (this.stage === 'run') shakeDrop(this.race); };
    $('#dFast').onclick = () => this.fast(!this.speed3);
    $('#dSkip').onclick = () => this.skip();
    $('#dSound').onclick = () => this.setSound(!sound.on);
    $('#dCalm').onclick = () => this.setCalm(!this.calm);
    $('#dFull').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else $('#dropView').requestFullscreen?.().catch(() => {}); };
    if (!document.fullscreenEnabled) $('#dFull').hidden = true;
    document.addEventListener('fullscreenchange', () => { const on = !!document.fullscreenElement; $('#dFull').setAttribute('aria-pressed', String(on)); $('#dFull').textContent = on ? '원래 크기' : '큰 화면'; });
    $('#dStop').onclick = () => { this.end(); onStop(); };
    addEventListener('resize', () => { if (this.race && !$('#dropView').hidden) this.view.resize(); });
  }
  setSound(v) { const on = sound.set(v); $('#optSound').checked = on; $('#dSound').setAttribute('aria-pressed', String(on)); $('#dSound').textContent = on ? '소리 켜짐' : '소리 꺼짐'; }
  setCalm(v) { this.calm = v; this.view.fx.calm = v; if (v) this.view.fx.shake = this.view.fx.lines = 0; $('#optCalm').checked = v; $('#dropView').classList.toggle('calm', v); $('#dCalm').setAttribute('aria-pressed', String(v)); }
  fast(v) { this.speed3 = v; $('#dFast').setAttribute('aria-pressed', String(v)); $('#dFast').textContent = v ? '보통 빠르기' : '빠르게'; }
  end() { cancelAnimationFrame(this.raf); this.stage = 'off'; clearTimeout(this.sayT); if (document.fullscreenElement) document.exitFullscreen(); }

  // eng: 이 경주를 한 걸음 진행하는 함수와 순위를 세는 함수
  start(race, eng = { step: stepDrop, standings: dropStandings }) {
    const flat = race.kind === 'drop' || race.kind === 'party', party = race.kind === 'party', wide = !flat || race.game === 'cannon'; this.eng = eng; if (!flat) this.world ||= new WorldView($('#dropCv'), $('#world3d'), $('#bloomCv'));
    if (party) this.party ||= new PartyView($('#dropCv')); this.view = party ? this.party : flat ? this.drop : this.world; $('#world3d').hidden = $('#bloomCv').hidden = flat; $('#dShake').hidden = race.kind !== 'drop'; $('#dropView').classList.toggle('world', !flat); $('#dropView').classList.toggle('wide', wide); $('#dMini').hidden = party && !wide; $('#dMini').width = wide ? 340 : 130; $('#dMini').height = wide ? 150 : 560; this.sayAt = -9;
    cancelAnimationFrame(this.raf); this.race = race; this.seen = 0; this.rankKey = ''; this.rankT = 0; this.miniT = 0; this.fast(false);
    this.setSound($('#optSound').checked); this.setCalm($('#optCalm').checked); this.view.start(race);
    $('#dGoal').textContent = race.mode === 'lucky' ? '행운의 등수 당첨' : goalText(race); $('#dSay').hidden = true; $('#dShout').textContent = ''; $('#dropView').classList.remove('won'); $('#dSkip').disabled = false;
    this.stage = race.mode === 'lucky' ? 'slot' : 'count'; this.clock = 0; this.beat = 0; $('#dSlot').hidden = this.stage !== 'slot'; $('#dSlot').classList.remove('hit');
    this.last = performance.now(); this.raf = requestAnimationFrame((t) => this.frame(t));
  }
  shout(s, color = '#FFE45C') { const el = $('#dShout'); el.textContent = s; el.style.color = color; el.classList.remove('go'); void el.offsetWidth; el.classList.add('go'); }
  say(e) {
    const p = this.race.runners.find((q) => q.id === e.id), [name, desc] = SKILLS[e.skill], box = $('#dSay');
    $('#dSaySkill').hidden = false; $('#dSayCap').src = capsuleUrl(p.id); $('#dSaySkill').src = skillUrl(e.skill); setText($('#dSayName'), `${p.label} ${name}!`); setText($('#dSayDesc'), desc);
    box.style.setProperty('--c', capColor(p.id)); box.hidden = false; box.classList.remove('go'); void box.offsetWidth; box.classList.add('go'); clearTimeout(this.sayT); this.sayT = setTimeout(() => { box.hidden = true; }, 1900);
    if (e.skill === 11) this.shout('대역전!', '#FF8AD8');
  }
  // 부딪힘·부스터·눈뭉치 알림(운동장·카트)
  tell(e) {
    const who = (id) => this.race.runners.find((q) => q.id === id), p = who(e.id), box = $('#dSay'); if (e.target) e.targetLabel = who(e.target).label; this.sayAt = this.race.t;
    $('#dSaySkill').hidden = true; $('#dSayCap').src = capsuleUrl(p.id); setText($('#dSayName'), commentary(e, p.label).replace(/^\S+ /, '')); setText($('#dSayDesc'), ''); box.style.setProperty('--c', capColor(p.id)); box.hidden = false; box.classList.remove('go'); void box.offsetWidth; box.classList.add('go'); clearTimeout(this.sayT); this.sayT = setTimeout(() => { box.hidden = true; }, 1700);
  }
  events() {
    const { race } = this;
    while (this.seen < race.events.length) {
      const e = race.events[this.seen++];
      if (e.kind === 'shout') { this.shout(e.text, e.color); continue; }
      if (e.kind === 'skill') this.say(e);
      else if (e.kind !== 'finish' && race.t - this.sayAt > 2.2) this.tell(e);
      if (e.kind === 'finish' && race.mode !== 'order' && race.targets.includes(e.place) && race.mode !== 'last') { const p = race.runners.find((q) => q.id === e.id); this.shout(`${e.place}등 ${p.label}!`); setText($('#dLive'), `${e.place}등 ${p.label} 당첨!`); }
    }
  }
  skip() {
    if (this.stage === 'win' || this.stage === 'off') return;
    while (!this.race.done) { this.eng.step(this.race, this.race.kind === 'drop' ? 0.05 : 1 / 60); if (this.race.fx) this.race.fx.length = 0; }
    this.seen = this.race.events.length; $('#dSlot').hidden = true; $('#dSay').hidden = true; $('#dGoal').textContent = goalText(this.race); this.win(); this.view.winT = 1.3;
  }
  win() { this.stage = 'win'; this.clock = 0; this.view.win(); $('#dSkip').disabled = true; const w = this.view.won; setText($('#dLive'), this.race.mode === 'order' ? '순서가 정해졌어요' : `당첨: ${w.map((p) => p.label).join(', ')}`); }

  frame(now) {
    if (this.stage === 'off') return;
    const raw = Math.max(0, Math.min(0.25, (now - this.last) / 1000)), d = Math.min(0.05, raw), { race, view } = this; this.last = now; this.clock += d; const st = this.eng.standings(race);
    if (this.stage === 'slot') this.slot();
    else if (this.stage === 'count') {
      const n = 3 - Math.floor(this.clock / 0.8); if (n !== this.beat) { this.beat = n; if (n > 0) { this.shout(String(n)); sound.beep(false); } else { this.shout('출발!'); sound.beep(true); this.stage = 'run'; } }
    } else if (this.stage === 'run') { const go = d * view.pace(d, st), n = this.speed3 ? 3 : 1; for (let i = 0; i < n && !race.done; i++) this.eng.step(race, go); this.events(); if (view.decisive(st)) $('#dSay').hidden = true; if (race.done) this.win(); } else {
      view.pace(d, st); if (view.winT > 1.3) $('#dropView').classList.add('won');
      if (view.winT > 5) { this.end(); this.onDone(); return; }
    }
    const list = this.stage === 'run' ? this.eng.standings(race) : st; view.draw(raw, { waiting: this.stage === 'slot' || this.stage === 'count' ? 1 : 0, wait: this.stage === 'slot' ? 3.2 : Math.max(0, 1 - this.clock / 2.4) * 3.2, st: list }); this.hud(list, now);
    this.raf = requestAnimationFrame((t) => this.frame(t));
  }
  // 행운의 등수 뽑기(등수는 이미 무작위로 정해졌고, 돌아가는 모습만 보여 줘요)
  slot() {
    const n = this.race.runners.length, hit = this.race.targets[0], k = this.calm ? 9 : Math.floor(Math.min(1, this.clock / 1.9) ** 0.5 * 26);
    if (k !== this.beat && this.clock < 1.9) { this.beat = k; $('#dSlotNum').textContent = `${1 + (k * 7 + hit) % n}등`; sound.tick(); }
    if (this.clock >= 1.9 && this.beat !== -1) { this.beat = -1; $('#dSlotNum').textContent = `${hit}등!`; $('#dSlot').classList.add('hit'); sound.beep(true); $('#dGoal').textContent = goalText(this.race); setText($('#dLive'), `행운의 등수는 ${hit}등`); }
    if (this.clock > 3.3) { $('#dSlot').hidden = true; this.stage = 'count'; this.clock = 0; this.beat = 0; }
  }
  hud(st, now) {
    const { race } = this, wait = SHAKE_WAIT - (race.t - race.shakeAt), b = $('#dShake'), ok = this.stage === 'run' && wait <= 0; if (b.disabled === ok) b.disabled = !ok; b.style.setProperty('--w', String(Math.max(0, Math.min(1, wait / SHAKE_WAIT)) * 100) + '%');
    setText($('#dTime'), `${race.t.toFixed(1)}초`); const lap = this.view.status(st); setText($('#dRemain'), (lap ? lap + ' · ' : '') + (this.view.remain?.() ?? `남은 ${race.kind === 'drop' ? '캡슐' : '친구'} ${race.runners.length - race.finishedCount}`));
    if (now - this.miniT > 80) { this.miniT = now; this.view.mini($('#dMini'), st); }
    if (now - this.rankT < 160) return; this.rankT = now; const key = (this.stage === 'slot') + st.map((p) => p.id + (p.finished ? 'f' : '')).join(); if (key === this.rankKey) return; this.rankKey = key;
    // 앞 5명은 크게, 나머지는 번호로
    const f = this.view.focus(st), at = st.indexOf(f), few = innerWidth < 700 ? 3 : 5, own = this.view.party === true, from = Math.max(0, Math.min(at - (few >> 1), st.length - few)), ol = $('#dRank');
    // 등수가 하나씩 정해지는 게임은 방금 정해진 등수부터 보여 줘요
    const big = own ? st.filter((p) => p.finished).sort((a, b) => b.finishT - a.finishT || a.place - b.place).slice(0, few) : st.slice(from, from + few);
    const row = (p, i) => {
      const li = document.createElement('li'), no = document.createElement('b'), im = new Image(40, 40), nm = document.createElement('span'), place = own ? p.place : from + i + 1, hit = race.mode !== 'order' && this.stage !== 'slot' && race.targets.includes(place);   // 행운의 등수는 뽑힌 뒤에만 표시
      no.textContent = `${place}등`; im.src = capsuleUrl(p.id); im.alt = ''; nm.textContent = p.label; li.className = (hit ? 'hit ' : '') + (p.finished && !own ? 'fin' : ''); li.append(no, im, nm); return li;
    };
    ol.replaceChildren(...big.map(row)); setText($('#dRest'), (own ? (race.game === 'ladder' ? [] : st.filter((p) => !p.finished)) : [...st.slice(0, from), ...st.slice(from + few)]).map((p) => p.short).join(' · '));
  }
}
