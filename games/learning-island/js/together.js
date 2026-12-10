// 🎪 배움광장(아이 화면): 선생님이 진행하는 반 전체 놀이 — 🎤 선생님 퀴즈쇼 · 🏁 함께 지식 레이스
// 2초마다 반 저장소에 「지금 뭐 해요?」를 물어요. 답·점수·순위는 저장소가 정해요(모두 같은 화면).
// 별·틀린 문제(💡 도움방)는 내 계정에 저장해요(어느 기기에서도 이어져요).
import { CLASS_CONFIG } from '../../entry-playground/js/config.js';
import { TYPE_KO, answerText } from './bank.js';
import { showCard, mapGrid } from './card.js';
import { whoAmI, addStars, getStars, savePodium, claimOnce, addHelp } from './progress.js';
import { toast, backToPlaza } from './hud.js';
import { cloudReady, roomCall, roomConnected } from './cloud.js';
import { kidSvg, lookFrom } from '../../entry-playground/js/kid-svg.js';
import { loadLook, encodeLook } from '../../entry-playground/js/look.js';

const $ = (s) => document.querySelector(s);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const who = whoAmI(location.search, CLASS_CONFIG.classCode);
const POLL_MS = 2000;
const GAME = { quiz: { icon: '🎤', name: '선생님 퀴즈쇼' }, race: { icon: '🏁', name: '함께 지식 레이스' } };
const CHIP = ['#FF7A6B', '#5DBB63', '#F2A93B', '#8A5A2E', '#D2691E', '#2F7A3F'];
const stage = $('#stage');

$('#who').textContent = who.nick || who.id;
$('#back').onclick = backToPlaza;
const paintStars = () => { $('#stars').textContent = getStars(who); };

let last = null, viewKey = '', answered = new Map(), seen = new Map(), timer = 0, race = null, fails = 0;

function view(key, build) {
  if (key === viewKey) return false;
  viewKey = key; stage.replaceChildren(); build(); return true;
}
function msg(icon, title, lines = [], extra = []) {
  stage.replaceChildren();
  if (icon) stage.append(el('div', 'big-ico', icon));
  stage.append(el('h2', '', title));
  for (const l of lines) stage.append(el('p', '', l));
  stage.append(...extra);
}
const backBtn = () => { const b = el('button', 'btn green', '↩ 광장으로 가기'); b.type = 'button'; b.onclick = backToPlaza; return b; };

// ---------- 🎤 퀴즈쇼 ----------
function quizAsk(room, mine) {
  const q = room.q, k = `ask.${room.gid}.${room.qi}`;
  seen.set(q.id, { ...seen.get(q.id), ...q });
  const done = mine ? !!mine.ans : answered.get(k);   // 🔁 다시 묻기면 저장소가 답을 지워요
  if (!view(k + (done ? '.sent' : ''), () => {
    stage.append(el('div', 'qh', `${GAME.quiz.icon} 문제 ${room.qi + 1} / ${room.n} · ${TYPE_KO[q.type]}`));
    const bar = el('div', 'tbar'); const fill = el('i'); bar.append(fill); stage.append(bar);
    const card = el('div', 'card'); card.append(el('div', 'q', q.q)); if (q.map) card.append(mapGrid(q.map));
    if (done) { card.append(el('p', 'sent', '✅ 답을 보냈어요! TV를 보며 선생님 설명을 기다려요')); stage.append(card); }
    else {
      const ch = el('div', 'ch');
      const opts = q.type === 'ox' ? [[true, '⭕ 맞아요'], [false, '❌ 아니에요']] : q.options.map((o, i) => [i, o]);
      opts.forEach(([v, t], i) => {
        const b = el('button', 'c' + (q.type === 'ox' ? ' big' : '')); b.type = 'button';
        if (q.type !== 'ox') { const n = el('b', '', String(i + 1)); n.style.background = CHIP[i % CHIP.length]; b.append(n, el('span', '', t)); } else b.textContent = t;
        b.onclick = async () => {
          ch.querySelectorAll('button').forEach((x) => { x.disabled = true; }); b.classList.add('ok');
          try { const r = await roomCall({ action: 'roomAnswer', gid: room.gid, qi: room.qi, v }); if (r && r.late) toast('⏰ 시간이 지났어요'); else answered.set(k, true); }
          catch (e) { toast('답을 못 보냈어요. 다시 눌러요'); ch.querySelectorAll('button').forEach((x) => { x.disabled = false; }); b.classList.remove('ok'); return; }
          viewKey = ''; tick(true);
        };
        ch.append(b);
      });
      card.append(ch); stage.append(card);
    }
  })) return;
  // ⏱ 남은 시간(저장소 기준)
  const end = Date.now() + (room.left || 0), total = (room.secs || 15) * 1000, fill = stage.querySelector('.tbar i');
  clearInterval(timer);
  timer = setInterval(() => { const left = Math.max(0, end - Date.now()); if (fill) fill.style.width = `${(left / total) * 100}%`; if (!left) clearInterval(timer); }, 200);
}
function quizReveal(room, mine) {
  const q = room.q;
  seen.set(q.id, { ...q, a: answerText(q) });
  view(`rev.${room.gid}.${room.qi}`, () => {
    clearInterval(timer);
    const a = mine && mine.ans, right = !!(a && a.r);
    stage.append(el('div', 'big-ico', !a ? '🙂' : right ? '⭕' : '💪'));
    stage.append(el('h2', '', !a ? '이번 문제는 못 골랐어요' : right ? '정답이에요!' : '아쉬워요! 다음엔 맞힐 수 있어요'));
    stage.append(el('p', '', `정답: 「${answerText(q)}」`));
    if (q.why) stage.append(el('p', 'muted', q.why));
    if (mine) stage.append(el('p', '', `지금까지 ${mine.right}개 맞혔어요 · 순위는 마지막에 공개!`));
  });
}

// ---------- 🏁 레이스 ----------
// 내 캐릭터(계정에 저장된 꾸미기 → 없으면 이 기기 꾸미기) — 선생님 TV 레이스에도 이 모습으로 나와요
let myLook = '';
async function loadMyLook() {
  try { const r = await roomCall({ action: 'me' }); if (r && /^[a-z]{1,12}:l[a-j]{4}$/.test(r.look || '')) { myLook = r.look; return; } } catch { /* 이 기기 값으로 */ }
  const l = loadLook(who.id); myLook = `${l.color}:${encodeLook(l)}`;
}
const myKid = () => { const s = el('span', 'mykid'); s.innerHTML = kidSvg(lookFrom(myLook, who.id)); return s; };
function raceTrack(n, pos) {
  const t = el('div', 'track'); t.style.setProperty('--n', n);
  for (let i = 0; i < n; i++) { const c = el('span', i < pos ? 'done' : i === pos ? 'me' : '', i === pos && pos < n ? '' : i === n - 1 ? '🚩' : ''); if (i === pos && pos < n) c.append(myKid()); t.append(c); }
  return t;
}
function raceBoard(board) {
  const box = el('div', 'board');
  const mineRow = board.find((b) => b.id === who.id);
  const rows = board.slice(0, 3); if (mineRow && !rows.includes(mineRow)) rows.push(mineRow);
  for (const b of rows) {
    const d = el('div', b.id === who.id ? 'me' : '');
    d.append(el('span', '', `${b.fin ? ['🥇', '🥈', '🥉'][b.rank - 1] || '🏁' : `${b.rank}.`} ${b.id === who.id ? '나' : b.n}`), el('span', '', b.fin ? '도착!' : `${b.pos}칸`));
    box.append(d);
  }
  return box;
}
function raceRun(room, mine, board) {
  const n = room.qs.length;
  if (!race || race.gid !== room.gid) race = { gid: room.gid, qs: room.qs, pos: mine ? mine.pos : 0, busy: false, fin: mine && mine.fin };
  if (mine && mine.fin) race.fin = mine.fin;
  if (race.fin) {
    view(`fin.${room.gid}.${(board || []).length}.${(board || []).filter((b) => b.fin).length}.${mine ? mine.cheered.length : 0}`, () => {
      const me = (board || []).find((b) => b.id === who.id);
      stage.append(el('div', 'big-ico', '🏁'), el('h2', '', `결승 도착! ${me ? me.rank + '등' : ''}`), raceTrack(n, n));
      if (mine && mine.cheer) stage.append(el('p', '', `👏 친구들이 ${mine.cheer}번 응원해 줬어요`));
      const running = (board || []).filter((b) => !b.fin && b.id !== who.id);
      if (running.length) {
        stage.append(el('p', '', '아직 달리는 친구를 응원해요!'));
        const box = el('div', 'cheers');
        for (const b of running) {
          const done = mine && mine.cheered.includes(b.id);
          const btn = el('button', 'btn', done ? `👏 ${b.n} ✓` : `👏 ${b.n}`); btn.type = 'button'; btn.disabled = !!done;
          btn.onclick = async () => { btn.disabled = true; try { await roomCall({ action: 'roomCheer', to: b.id }); btn.textContent = `👏 ${b.n} ✓`; } catch { btn.disabled = false; } };
          box.append(btn);
        }
        stage.append(box);
      }
      if (board) stage.append(raceBoard(board));
    });
    return;
  }
  // 문제 카드는 내가 풀 때만 바꿔요. 순위판만 2초마다 새로
  if (viewKey !== `run.${room.gid}`) {
    viewKey = `run.${room.gid}`; stage.replaceChildren();
    stage.append(el('div', 'qh', `${GAME.race.icon} 함께 지식 레이스 · 맞히면 한 칸, 틀리면 3초 쉬어요`));
    stage.append(el('div', 'trk'), el('div', 'cardbox2'), el('div', 'brd'));
    nextRaceCard();
  }
  stage.querySelector('.trk').replaceChildren(raceTrack(n, race.pos));
  if (board) stage.querySelector('.brd').replaceChildren(raceBoard(board));
}
function nextRaceCard() {
  const box = stage.querySelector('.cardbox2'); if (!box || !race) return;
  const q = race.qs[race.pos]; if (!q) return;
  showCard(box, q, {
    no: race.pos + 1, total: race.qs.length, delay: 700,
    onAnswer: async ({ value }) => {
      if (race.busy) return; race.busy = true;
      let r = null;
      try { r = await roomCall({ action: 'roomAnswer', gid: race.gid, qi: race.pos, v: value }); } catch { toast('연결이 잠깐 끊겼어요. 다시 풀어요'); }
      race.busy = false;
      if (!r) { nextRaceCard(); return; }
      if (r.right || r.already) { race.pos = r.pos; if (r.fin) race.fin = r.fin; viewKey = race.fin ? '' : viewKey; if (race.fin) { tick(true); return; } stage.querySelector('.trk').replaceChildren(raceTrack(race.qs.length, race.pos)); nextRaceCard(); return; }
      if (r.wait || r.late) { toast(r.wait ? '⏸ 잠깐 멈췄어요' : '놀이가 끝났어요'); setTimeout(nextRaceCard, 1500); return; }
      const q0 = race.qs[race.pos]; seen.set(q0.id, { ...q0, a: answerText(q0) });
      penalty(r.pen || 3000);
    },
  });
}
function penalty(ms) {
  const box = stage.querySelector('.cardbox2'); if (!box) return;
  const p = el('div', 'pen'); box.replaceChildren(p);
  const end = Date.now() + ms;
  const t = setInterval(() => {
    const left = Math.ceil((end - Date.now()) / 1000);
    if (left <= 0) { clearInterval(t); nextRaceCard(); return; }
    p.textContent = `💦 ${left}초 쉬고 같은 문제를 다시 풀어요`;
  }, 200);
}

// ---------- 끝: 시상대 · 별 · 💡 도움방 ----------
function settle(room, mine, result) {
  if (!mine) return;
  const me = (result || []).find((r) => r.id === who.id);
  const joined = room.game === 'race' ? mine.fin > 0 : (mine.right > 0 || [...answered.keys()].some((k) => k.startsWith(`ask.${room.gid}.`)));
  if (claimOnce(who, `plaza.${room.gid}`)) {
    let n = joined ? 1 : 0;
    if (joined && me && me.rank <= 3) n++;
    if (n) { addStars(who, n); toast(`⭐ ${n}개를 받았어요!`, 2200); }
    if (room.game === 'race' && mine.fin) savePodium(who, 'race', { right: room.n, total: room.n, ms: mine.fin });
    const wrong = (mine.wrong || []).map((id) => { const q = seen.get(id) || (race && race.qs.find((x) => x.id === id)); return q ? { ...q, a: q.a || (q.answer != null ? answerText(q) : '') } : null; }).filter(Boolean);
    if (wrong.length) addHelp(who, wrong);
    paintStars();
  }
}
function endView(room, mine, result) {
  view(`end.${room.gid}`, () => {
    clearInterval(timer);
    const g = GAME[room.game] || GAME.quiz, top = (result || []).slice(0, 3), me = (result || []).find((r) => r.id === who.id);
    stage.append(el('h2', '', `${g.icon} ${g.name} 결과`));
    const pod = el('div', 'podium3');
    for (const [i, cls] of [[1, 'p2'], [0, 'p1'], [2, 'p3']]) {
      const r = top[i], d = el('div', cls); d.append(el('b', '', ['🥇', '🥈', '🥉'][i]), document.createTextNode(r ? (r.id === who.id ? '나' : r.n) : '')); pod.append(d);
    }
    stage.append(pod);
    if (me) stage.append(el('p', '', room.game === 'race' ? (me.fin ? `나는 ${me.rank}등으로 도착했어요!` : `${me.pos}칸까지 갔어요. 끝까지 잘했어요!`) : `나는 ${me.right}개 맞혀서 ${me.score}점 · ${me.rank}등이에요!`));
    stage.append(el('p', 'muted', '⭐ 참여하면 1개, 1~3등은 1개 더! 선생님이 개인 활동을 시작하면 이어서 해요'));
  });
  settle(room, mine, result);
}
function soloView(room, mine, result) {
  if (room.gid) settle(room, mine, result);
  const n = mine ? (mine.wrong || []).length : 0;
  view(`solo.${room.gid}`, () => {
    clearInterval(timer);
    msg('🎒', '이제 개인 활동 시간이에요', [n ? `오늘 틀린 문제 ${n}개가 💡 도움방에 있어요. 다시 보면 내 것이 돼요!` : '오늘은 틀린 문제가 없어요! 정말 잘했어요 👏', '배움광장은 닫혔어요. 광장으로 돌아가요.'], [backBtn()]);
  });
}

// ---------- 2초마다 ----------
async function tick(now = false) {
  if (document.hidden && !now) return;
  let r;
  try { if (!myLook) await loadMyLook(); r = await roomCall({ action: 'roomPoll', look: myLook }); fails = 0; }
  catch (e) {
    if (++fails === 3) msg('📡', '배움광장 연결이 잠깐 안 돼요', [e.message, '잠시 뒤 저절로 다시 이어져요']);
    if (/다시 로그인/.test(e.message)) msg('🔑', '다시 로그인해 주세요', ['배움섬 첫 화면에서 아이디·비밀번호로 들어와요'], [backBtn()]);
    viewKey = ''; return;
  }
  if (!r) return;
  last = r;
  const room = r.room, mine = r.mine || null;
  $('#pause').hidden = !room.paused;
  if (room.phase === 'closed' || (!room.open && room.phase !== 'solo')) {
    view('closed', () => msg('🎪', '배움광장이 닫혀 있어요', ['선생님이 배움광장을 열면 반 친구들과 같이 놀아요.'], [backBtn()]));
    return;
  }
  if (room.phase === 'wait') view('wait', () => msg('🎪', '배움광장에 왔어요!', ['선생님이 놀이를 고르고 있어요. 잠깐 기다려요.']));
  else if (room.phase === 'ready') {
    const g = GAME[room.game];
    view(`ready.${room.gid}`, () => msg(g.icon, g.name, room.game === 'quiz'
      ? ['TV에 나오는 문제를 보고 내 화면에서 골라요.', `한 문제에 ${room.secs}초! 빨리 맞히면 점수가 더 많아요.`, '순위는 마지막에 공개해요.']
      : ['모두 같은 문제 10개를 각자 속도로 풀어요.', '맞히면 탐험대원이 한 칸 앞으로! 틀리면 3초 쉬어요.', '선생님이 「출발」을 누르면 시작해요.']));
  } else if (room.phase === 'ask') quizAsk(room, mine);
  else if (room.phase === 'reveal') quizReveal(room, mine);
  else if (room.phase === 'run') raceRun(room, mine, r.board);
  else if (room.phase === 'end') endView(room, mine, r.result);
  else if (room.phase === 'solo') soloView(room, mine, r.result);
}

paintStars();
if (!roomConnected()) msg('🔑', '배움섬에서 들어와 주세요', ['배움광장은 우리 반 계정으로 들어온 친구만 함께할 수 있어요.'], [backBtn()]);
else {
  await cloudReady(who); paintStars();
  tick(true);
  setInterval(tick, POLL_MS);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(true); });
}
