// 🕹 선생님이 교실 화면에 띄우는 뽑기: 첫 화면(난이도) → 뽑기 → 결과. 뽑기 리스트는 「선생님 설정」에만 있고, 아이들이 보는 화면에는 나오지 않아요
import { hasWebGL } from '../../../hub/3d/stage.js';
import { Arena } from '../../../hub/3d/arena.js';
import { Claw, DT, WALL } from './claw.js';
import { total as sumLeft, take, MAX, LONG, addLines } from './list.js';
const C = window.CONTENT, $ = (i) => document.getElementById(i), el = (t, c = '', s = '') => { const e = document.createElement(t); if (c) e.className = c; e.textContent = s; return e; };
const btn = (s, c, f) => { const b = el('button', c, s); b.type = 'button'; b.addEventListener('click', f); return b; }, sure = hasWebGL();
const { photo, isFriend, friendName, ALL, look } = sure ? await import('./dolls.js') : {}, { View } = sure ? await import('./view.js') : {};

/* ── 저장: 로그인했으면 계정에, 아니면 이 기기에 ── items: [{ id, name, left 남은 수, out 뽑은 수 }] */
const box = (await (async () => { try { if (JSON.parse(sessionStorage.getItem('bb.account') || '{}').token) return (await import('../../../hub/drafts.js')).openStore('doll-claw'); } catch { /* 이 기기에 */ } return null; })()) || { getItem: (k) => localStorage.getItem(k), setItem: (k, v) => localStorage.setItem(k, v) };
const KEY = 'claw-list-1'; let save = { items: [], friends: [], pin: '', sound: false, taught: false, machine: C.machines[0].id, calm: matchMedia('(prefers-reduced-motion: reduce)').matches };
try {
  const now = box.getItem(KEY); if (now) save = { ...save, ...JSON.parse(now) };
  else { const old = JSON.parse(box.getItem('claw-game-1') || '{}'), p = old.prizes || []; save.sound = !!old.sound; if (!(p.length === 2 && p[0].name === '사탕' && p[1].name === '칭찬쿠폰' && p[0].left + p[0].out === 10 && p[1].left + p[1].out === 5)) save.items = p.filter((q) => q.name).map((q, i) => ({ id: i + 1, name: q.name, left: q.left, out: q.out || 0 })); }   // 앞 버전에서 직접 적은 상품은 이어받아요
} catch {}
const store = () => { try { box.setItem(KEY, JSON.stringify(save)); } catch {} }, total = () => sumLeft(save.items), M = () => C.machines.find((m) => m.id === save.machine) || C.machines[0];

/* ── 소리 ── */
let ac, motor; const wake = () => { if (!save.sound) return; try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch {} };
function tone(f, at = 0, d = 0.15, type = 'triangle', v = 0.16, to) { if (!ac || !save.sound) return; const t = ac.currentTime + at, o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(v, t + 0.01); a.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(a).connect(ac.destination); o.start(t); o.stop(t + d + 0.02); }
function hum(f) { if (!f || !ac || !save.sound) { if (motor) { motor.a.gain.setTargetAtTime(0, ac.currentTime, 0.04); motor.o.stop(ac.currentTime + 0.3); motor = null; } return; } if (!motor) { const o = ac.createOscillator(), l = ac.createBiquadFilter(), a = ac.createGain(); o.type = 'sawtooth'; l.type = 'lowpass'; l.frequency.value = 420; a.gain.value = 0; a.gain.setTargetAtTime(0.05, ac.currentTime, 0.03); o.connect(l).connect(a).connect(ac.destination); o.start(); motor = { o, a }; } motor.o.frequency.setTargetAtTime(f, ac.currentTime, 0.05); }
const press = () => tone(300, 0, 0.09, 'square', 0.07, 190), no = () => tone(200, 0, 0.12, 'square', 0.06), fan = () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.1, 0.24, 'triangle', 0.18));

/* ── 기계 채우기: 인형 수는 난이도가 정해요. 무엇이 나올지는 뽑는 순간에 정해요(남은 수만큼) ── */
let deck = []; const next = () => { if (!deck.length) deck = M().toys.map((d) => [Math.random(), d]).sort((a, b) => a[0] - b[0]).map((a) => a[1]); return { doll: deck.pop(), tag: '?', size: M().size }; };
const load = () => { claw.toys = []; deck = []; claw.fill(M().count[claw.Hu > 720 ? 1 : 0]); };

/* ── 뽑기 ── */
const say = (s, c = '#FFD23D', ms = 1900) => ar.say(s, c, ms);
const WHY = { empty: '아무것도 없는 곳이었어요', right: '조금 더 오른쪽이었어요', left: '조금 더 왼쪽이었어요', big: '집게가 커졌어요! 다시 해 봐요' };
const on = (k, v) => {
  if (k === 'state') $('ctl').classList.toggle('busy', v !== 'idle');
  if (k === 'early') { say('먼저 오른쪽 단추로 옮겨요'); no(); } if (k === 'drop') { press(); ar.sayEl.hidden = true; }
  if (k === 'clamp') { tone(900, 0, 0.05, 'square', 0.06); tone(620, 0.06, 0.07, 'square', 0.06); view.boom('clamp', claw); if (v !== 'none') ar.shout('잡았다!'); }
  if (k === 'slip') { tone(520, 0, 0.28, 'triangle', 0.16, 170); view.boom('slip', claw, v); ar.shout('앗!', '#FFFFFF'); }
  if (k === 'thud') { tone(130, 0, 0.16, 'sine', 0.3, 55); view?.boom('thud', claw); } if (k === 'give') press();
  if (k === 'miss') { tone(330, 0, 0.16); tone(247, 0.15, 0.26); say(WHY[v], v === 'big' ? '#7CC24A' : '#FF9A3C', 2600); }
  if (k === 'won') won(v);
};
const claw = new Claw({ on, next }); let view, ar, playing = false, last = 0, acc = 0, run = 0;
if (sure) { view = new View($('stage')); ar = new Arena($('play'), $('stage'), { stop: home, sound: () => { if (save.sound) hum(0); save.sound = !save.sound; store(); wake(); press(); }, muted: () => !save.sound }); ar.glow.hidden = true; const set = ar.setCalm.bind(ar); ar.setCalm = (v) => { set(v); view.setCalm(v); save.calm = v; store(); }; ar.setCalm(save.calm); $('play').append($('ctl'), $('hand')); }
function size(force) {
  const w = innerWidth, h = innerHeight, tall = w / h < 0.95, land = h <= 480 && !tall, Hu = tall && h / w > 1.75 ? 760 : 640, root = $('play').classList; root.toggle('tall', tall); root.toggle('land', land);
  const c = $('ctl').getBoundingClientRect(); view.pad = tall ? { l: 4, r: 4, t: 12, b: h - c.top + 10 } : land ? { l: 0, r: 0, t: 6, b: 6 } : { l: 0, r: 0, t: 14, b: 72 };
  if (force || Hu !== view.Hu || tall !== view.tall) { claw.Hu = Hu; if (force || Hu !== view.Hu) { claw.reset(M()); load(); if ($('win').open) $('win').close(); } view.shelf = save.friends; view.build(M(), Hu, tall); }
}
function start() {
  if (!total()) { $('need').textContent = save.items.length ? '모두 뽑았어요. 선생님 설정에서 다시 넣어 주세요.' : '선생님 설정에서 뽑기 항목을 먼저 넣어 주세요.'; $('need').hidden = false; return; } wake(); document.body.classList.add('playing'); $('home').hidden = true; $('play').hidden = false; ar.open(); view.st.fit(); size(true);
  ar.shout('뽑아라!'); say('단추로 집게를 옮겨요', '#FFD23D', 2600); playing = true; last = 0; const id = ++run; requestAnimationFrame((t) => loop(t, id));
}
function home() { playing = false; run++; hum(0); hold(0); $('play').hidden = true; $('setup').hidden = true; $('home').hidden = false; document.body.classList.remove('playing'); paintHome(); scrollTo(0, 0); }
function loop(t, id) {
  if (!playing || id !== run) return; const raw = last ? (t - last) / 1000 : DT; last = t; acc = Math.min(acc + raw, 0.1); while (acc >= DT) { claw.tick(ar.calm); acc -= DT; }
  const s = claw.state; hum(s === 'idle' ? (Math.abs(claw.v) > 20 ? 88 : 0) : { down: 70, up: 105, carry: 88 }[s] || 0); view.draw(claw, Math.min(raw, 0.05)); hand(); requestAnimationFrame((q) => loop(q, id));
}
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (playing) size(); }, 60); });

/* ── 결과: 뽑은 항목을 교실 뒤에서도 보이게 크게 ── */
function won(q) {
  const id = run, p = take(save.items); if (!p) return; save.taught = true; const fr = isFriend(q.doll), fresh = fr && !save.friends.includes(q.doll); if (fr) save.friends = [q.doll, ...save.friends.filter((d) => d !== q.doll)]; store(); view.boom('win', claw); ar.shout('뽑았다!'); ar.flash('#FFD23D'); fan();
  setTimeout(() => {
    if (id !== run) return; const end = !total(), n = [...p.name].length; $('wName').textContent = p.name; $('wName').style.setProperty('--n', Math.max(3, Math.min(9, n > 9 ? Math.ceil(n / 2) + 1 : n))); $('wToy').replaceChildren(photo(q, 480)); $('wWho').textContent = fr ? friendName(q.doll) + (fresh ? ' · 새 친구!' : '') : ''; $('wWho').hidden = !fr; $('wLeft').textContent = '모두 뽑았어요!'; $('wLeft').hidden = !end;
    $('wMore').textContent = end ? '처음으로' : '다음 뽑기'; $('wMore').onclick = () => { $('win').close(); if (end) home(); }; $('wEnd').hidden = end; $('win').showModal(); $('wMore').focus();
  }, ar.calm ? 500 : 1500);
}
$('win').addEventListener('close', () => { if (!playing || claw.state !== 'won') return; if (!total()) { home(); return; } claw.again(); });
$('wEnd').onclick = () => { $('win').close(); home(); };

/* ── 단추 ── */
function hold(d) { claw.key = claw.state === 'idle' ? d : 0; for (const [i, v] of [['L', -1], ['R', 1]]) $(i).classList.toggle('down', d === v); claw.want_ = d; }
for (const [id, d] of [['L', -1], ['R', 1]]) { const b = $(id); b.addEventListener('pointerdown', (e) => { e.preventDefault(); wake(); try { b.setPointerCapture(e.pointerId); } catch {} hold(d); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, () => { if (claw.want_ === d) hold(0); }); b.addEventListener('contextmenu', (e) => e.preventDefault()); }
$('go').addEventListener('click', () => { wake(); claw.drop(); });
addEventListener('keydown', (e) => {
  if (!playing || document.querySelector('dialog[open]')) return; const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key], f = document.activeElement; if (d) { e.preventDefault(); wake(); if (!e.repeat) hold(d); return; }
  if (e.repeat || ![' ', 'Enter', 'ArrowDown'].includes(e.key)) return; if (e.key !== 'ArrowDown' && f && (f.closest('.ar-btns') || f.id === 'go')) return; e.preventDefault(); wake(); if (e.key !== 'ArrowDown' && f?.classList.contains('dir')) hold(f.id === 'L' ? -1 : 1); else claw.drop();
});
addEventListener('keyup', () => hold(0)); addEventListener('blur', () => hold(0)); document.addEventListener('visibilitychange', () => { if (document.hidden) { hold(0); hum(0); } });
function hand() {
  const h = $('hand'); if (save.taught || claw.state !== 'idle' || document.querySelector('dialog[open]')) { h.hidden = true; return; } let id = 'R'; const a = claw.hx > WALL + 30 && claw.probe(); if (a) id = Math.abs(a.dx) < claw.grip(a.o) * 0.75 ? 'go' : a.dx > 0 ? 'R' : 'L'; if (claw.key && id !== 'go') { h.hidden = true; return; }
  const r = $(id).getBoundingClientRect(); h.hidden = false; h.style.left = r.left + r.width / 2 - 8 + 'px'; h.style.top = r.top + r.height * 0.55 + 'px';
}

/* ── 선생님 설정: 뽑기 리스트 ── */
let sure2 = 0; const note = (s) => { $('note').textContent = s; $('note').hidden = !s; };
function add(text) {
  const over = addLines(save.items, text);
  $('new').value = ''; store(); paintList(); note(over ? `${MAX}가지까지 넣을 수 있어요. ${over}개는 넣지 못했어요.` : ''); $('list').scrollTop = 1e6;
}
$('addF').addEventListener('submit', (e) => { e.preventDefault(); if ($('new').value.trim()) add($('new').value); $('new').focus(); });
$('new').addEventListener('paste', (e) => { const t = e.clipboardData?.getData('text') || ''; if (/[\r\n]/.test(t.trim())) { e.preventDefault(); add($('new').value + t); } });
function sum() { const n = total(), out = save.items.reduce((a, p) => a + p.out, 0); $('sum').textContent = save.items.length ? `${save.items.length}가지 · 모두 ${n}개` + (out ? ` · 뽑은 것 ${out}개` : '') : ''; $('back').hidden = !out; $('clear').hidden = !save.items.length; $('empty').hidden = !!save.items.length; if (n) note(''); }
function paintList() {
  sure2 = 0; $('clear').textContent = '모두 지우기';
  $('list').replaceChildren(...save.items.map((p) => {
    const li = el('li', p.left ? '' : 'done'), nm = el('input', 'nm'), n = el('input', 'num'); nm.id = 'name-' + p.id; nm.value = p.name; nm.maxLength = LONG; nm.setAttribute('aria-label', '항목 이름'); nm.oninput = () => { if (nm.value.trim()) { p.name = nm.value.trim(); store(); } }; nm.onblur = () => { nm.value = p.name; };
    n.id = 'left-' + p.id; n.type = 'number'; n.min = 0; n.max = 99; n.inputMode = 'numeric'; n.setAttribute('aria-label', `${p.name} 개수`); const put = (v) => { p.left = Math.max(0, Math.min(99, Math.round(v) || 0)); li.className = p.left ? '' : 'done'; store(); sum(); }; n.value = p.left; n.oninput = () => put(+n.value); n.onchange = () => { n.value = p.left; }; n.onfocus = () => n.select();
    const a = btn('−', '', () => { put(p.left - 1); n.value = p.left; }), b = btn('+', '', () => { put(p.left + 1); n.value = p.left; }), x = btn('지우기', 'del', () => { save.items = save.items.filter((q) => q !== p); store(); paintList(); }); a.setAttribute('aria-label', `${p.name} 하나 빼기`); b.setAttribute('aria-label', `${p.name} 하나 더하기`); x.setAttribute('aria-label', `${p.name} 지우기`); const st = el('div', 'stepper'); st.append(a, n, b); li.append(nm, st, x); return li;
  })); sum();
}
$('back').onclick = () => { for (const p of save.items) { p.left = Math.min(99, p.left + p.out); p.out = 0; } store(); paintList(); };
$('clear').onclick = () => { if (!sure2) { sure2 = 1; $('clear').textContent = '한 번 더 누르면 모두 지워요'; return; } save.items = []; store(); paintList(); };
function settings() { $('home').hidden = true; $('setup').hidden = false; note(''); paintList(); scrollTo(0, 0); }

/* 비밀번호: 처음에는 만들고, 다음부터는 맞아야 열려요. 잊으면 리스트까지 함께 지워서 아이들이 볼 수 없어요 */
let forget = 0; const pinSay = (t) => { $('pinNo').textContent = t; $('pinNo').hidden = !t; };
function askPin(change) { const make = !save.pin || change; forget = 0; $('pin').dataset.make = make ? 1 : ''; $('pinT').textContent = make ? '비밀번호 만들기' : '선생님 비밀번호'; $('pinS').textContent = make ? '숫자 4자리를 정해 주세요. 선생님 설정을 열 때 써요.' : '숫자 4자리를 넣어 주세요.'; $('pinV').value = ''; $('pinOk').textContent = make ? '정하기' : '열기'; $('pinF').hidden = make; $('pinF').textContent = '비밀번호를 잊었어요'; pinSay(''); $('pin').showModal(); $('pinV').focus(); }
$('pinV').oninput = () => { $('pinV').value = $('pinV').value.replace(/\D/g, '').slice(0, 4); pinSay(''); };
$('pinForm').onsubmit = (e) => { e.preventDefault(); const v = $('pinV').value; if (v.length !== 4) return pinSay('숫자 4자리를 모두 넣어 주세요.'); if ($('pin').dataset.make) { save.pin = v; store(); } else if (v !== save.pin) { $('pinV').value = ''; return pinSay('비밀번호가 달라요.'); } $('pin').close(); settings(); };
$('pinX').onclick = () => $('pin').close(); $('pinF').onclick = () => { if (!forget) { forget = 1; $('pinF').textContent = '한 번 더 누르면 리스트를 지우고 새로 만들어요'; return; } save.items = []; save.pin = ''; store(); $('pin').close(); askPin(); };
$('repin').onclick = () => askPin(true); $('toSet').onclick = () => askPin(); $('done').onclick = () => { if ($('new').value.trim()) { add($('new').value); if (!$('note').hidden) return; } home(); };

/* ── 첫 화면: 난이도를 누르면 바로 시작 ── */
function paintHome() {
  $('need').hidden = true; $('noGL').hidden = sure;
  $('cards').replaceChildren(...C.machines.map((m) => { const b = btn('', 'map', () => { save.machine = m.id; store(); start(); }), im = el('img'); b.id = 'm-' + m.id; b.disabled = !sure; im.src = `img/${m.id}.jpg`; im.alt = ''; im.width = 600; im.height = 400; b.append(im, el('b', '', m.level), el('small', '', m.note)); return b; }));
  if (!sure) return; $('gotN').textContent = `${save.friends.length} / ${ALL.length}`;
  $('got').replaceChildren(...ALL.map((d) => { const has = save.friends.includes(d), li = el('li', has ? '' : 'yet'), im = el('img'); im.src = `../../friends/img/${d}-${has ? 'cheer' : 'smile'}.webp`; im.alt = has ? friendName(d) : '아직 못 만난 친구'; im.width = im.height = 100; li.append(im, el('span', '', has ? friendName(d) : '?')); return li; }));
}
if (sure) for (const d of ALL) look(d);
$('home').hidden = false; paintHome(); document.documentElement.dataset.ready = '1';
window.GAME = { claw, save, add, get view() { return view; }, get ar() { return ar; } };   // 점검용
