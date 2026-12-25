import { newMatch, nextRound, reward, score, isLast, ranking, done, FRUIT_NAME, newBoard } from './game.js';
import { PUZZLES } from './puzzles.js';
import { LunchView, SYMBOL } from './view.js';
import { hasWebGL } from '../../../hub/3d/stage.js';
import { wake, setSound, dingSound, missSound, flipSound, endSound } from '../../../hub/3d/boardsound.js';

const $ = (id) => document.getElementById(id), ROBOTS = ['반죽봇', '설탕봇', '크림봇'], EMOJI = { berry: '🍓', orange: '🍊', kiwi: '🥝', chestnut: '🌰' };
const ROBOT_TIME = { easy: [0.7, 1.7], mid: [0.45, 1.15], hard: [0.25, 0.75] }; // 한 판 시간의 몇 배 만에 끝내는지
const OPTIONS = {
  mode: [['robot', '로봇과 겨루기'], ['friends', '한 화면에서 친구와']],
  num: [['2', '2명'], ['3', '3명'], ['4', '4명']],
  pieces: [['3', '3개 (쉬움)'], ['4', '4개 (어려움)']],
  level: [['easy', '쉬움'], ['mid', '보통'], ['hard', '어려움']],
  face: [['round', '마주 앉기'], ['same', '나란히 서기']],
  time: [['60', '1분'], ['90', '1분 30초'], ['150', '2분 30초']],
  rounds: [['3', '3판'], ['5', '5판'], ['9', '9판']],
};
const pick = { mode: 'robot', num: '3', pieces: '3', level: 'easy', face: 'round', time: '90', rounds: '3' };

let m, names, boards, bots, left, spent, extra, order, phase, paused, running = false, soundOn = true, timers = [], run = 0, last = 0;

/* ── 시작 화면 ── */
for (const [key, list] of Object.entries(OPTIONS)) for (const [value, text] of list) { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.dataset.v = value; b.addEventListener('click', () => { pick[key] = value; paint(); }); $(key).append(b); }
function paint() {
  const small = Math.min(innerWidth, innerHeight) < 600, fr = pick.mode === 'friends';
  if (fr && small) pick.num = '2'; // 작은 화면은 둘까지만: 조각이 너무 작아져요
  for (const key of Object.keys(OPTIONS)) for (const b of $(key).children) { b.setAttribute('aria-pressed', String(b.dataset.v === pick[key])); if (key === 'num') b.disabled = fr && small && b.dataset.v !== '2'; }
  $('f-level').hidden = fr; $('f-face').hidden = !fr;
}
paint();
const test = location.search.startsWith('?test'), view = hasWebGL() ? new LunchView($('stage'), { still: test }) : null;
if (!view) { $('go').disabled = true; $('no3d').hidden = false; }

function room() {
  if (!view) return; const W = innerWidth, H = innerHeight, now = ['start', 'play', 'end'].find((s) => !$(s).hidden);
  if (now === 'play') view.pad = { l: 8, r: 8, t: $('bar').getBoundingClientRect().bottom + 6, b: 8 };
  else { const s = document.querySelector(`#${now} .panel`).getBoundingClientRect(); view.pad = W > H ? { l: 24, r: W - s.left + 24, t: 40, b: 40 } : { l: 14, r: 14, t: 14, b: H - Math.max(H * 0.24, s.top) + 62 }; }
}
/** 시작 화면에 보여 줄 모습 */
function demo() {
  if (!view) return; room(); view.set(1, 2, [5, 4]); const P = PUZZLES[3]; view.deal([newBoard(P[4], 1), newBoard(P[7], 1), newBoard(P[9], 1)]); view.serve();
  view.botPut(1, 0); view.botPut(1, 1); view.botPut(2, 2); const z = view.zones[0], [, r, f, x, y] = z.b.answer[0]; Object.assign(z.b.pieces[0], { r, f, at: [x, y] });
}
let shape = innerWidth > innerHeight;
addEventListener('resize', () => {
  room(); paint(); const now = innerWidth > innerHeight; if (!view || now === shape) return; shape = now;
  if (!$('start').hidden) return demo(); if (!view.cfg || !boards) return;
  const ps = view.zones.map((z) => z.ps?.map((q) => q.o.visible)), lock = view.zones.map((z) => z.lock); view.set(...view.cfg); view.deal(boards); if (phase !== 'ready' && phase !== 'roll') { view.serve(); view.zones.forEach((z, i) => { z.lock = lock[i]; z.ps.forEach((q, k) => { q.o.visible = ps[i]?.[k] ?? true; }); }); }
});
demo(); document.fonts?.ready.then(room);
function show(id) { for (const s of ['start', 'play', 'end']) $(s).hidden = s !== id; scrollTo(0, 0); room(); }

/* ── 시간: 멈추면 모두 함께 멈춰요 ── */
function after(ms, fn) { timers.push({ ms, fn }); }
function loop(now) {
  if (!running) return; const dt = Math.min(now - last, 100); last = now;
  if (!paused) {
    if (phase === 'play') { left -= dt; spent += dt; clock(); robots(); if (left <= 0) timeUp(); }
    for (const t of timers) t.ms -= dt; const due = timers.filter((t) => t.ms <= 0), id = run; timers = timers.filter((t) => t.ms > 0); for (const t of due) if (running && id === run) t.fn();
  } requestAnimationFrame(loop);
}
function clock() { const s = Math.max(0, Math.ceil(left / 1000)), t = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; if ($('clock').textContent !== t) $('clock').textContent = t; $('clock').classList.toggle('hurry', phase === 'play' && s <= 10); }

/* ── 놀이 ── */
function start() {
  wake(); const n = Number(pick.num), solo = pick.mode === 'robot'; run++; timers = []; paused = false;
  names = Array.from({ length: n }, (_, i) => (solo ? (i ? ROBOTS[i - 1] : '나') : `${i + 1}번`)); m = newMatch(n, Number(pick.rounds), PUZZLES[pick.pieces]);
  $('round').textContent = '1판'; $('clock').textContent = '0:00'; show('play'); view.set(solo ? 1 : n, solo ? n - 1 : 0, pick.pieces === '3' ? [5, 4] : [6, 5], { round: !solo && pick.face === 'round' });
  $('tags').replaceChildren(...names.map((name, i) => {
    const d = document.createElement('div'), human = !solo || !i; d.className = 'seat'; d.id = `seat${i}`;
    const tag = document.createElement('p'); tag.className = 'name'; tag.id = `name${i}`; tag.innerHTML = '<span></span><span class="pt"></span>'; tag.firstChild.textContent = name;
    if (human) for (const [how, text] of [['turn', '돌리기'], ['flip', '뒤집기']]) { const b = document.createElement('button'); b.type = 'button'; b.className = 'act'; b.textContent = text; b.setAttribute('aria-label', `${name} 조각 ${text}`); press(b, () => { if (phase !== 'play') return; const did = view.spin(i, how); if (did === 'same') { missSound(); say('이 조각은 뒤집어도 똑같아요', 'no'); after(1500, () => phase === 'play' && say('')); } else if (did) flipSound(); }); d.append(b); }
    return [tag, d];
  }).flat());
  running = true; last = performance.now(); requestAnimationFrame(loop); round();
}
function round() {
  const r = nextRound(m); boards = r.boards; phase = 'ready'; order = []; extra = false; spent = 0; left = Number(pick.time) * 1000; view.open(); view.deal(boards); points(); clock(); say('');
  $('round').textContent = `${m.round}판 / ${m.rounds}판`; $('dice').hidden = false; room(); $('dice').focus({ preventScroll: true });
}
$('dice').addEventListener('click', () => {
  if (phase !== 'ready' || paused) return; phase = 'roll'; $('dice').hidden = true; const s = boards[0].symbol; flipSound();
  view.roll(s, () => { if (phase !== 'roll') return; say(`${SYMBOL[s]}!`); flipSound(); });
  after(2300, () => { say(''); view.serve(); phase = 'play'; const T = Number(pick.time) * 1000, [a, b] = ROBOT_TIME[pick.level]; bots = names.map((_, i) => (pick.mode === 'robot' && i ? { end: T * (a + Math.random() * (b - a)), put: 0 } : null)); });
});
function robots() {
  bots.forEach((b, i) => { if (!b || order.includes(i)) return; const n = boards[i].pieces.length; while (b.put < n && spent >= b.end * (0.25 + (0.75 * (b.put + 1)) / n)) { view.botPut(i, b.put++); } if (b.put === n && phase === 'play') finish(i); });
}
function finish(i) {
  if (order.includes(i) || phase !== 'play') return; order.push(i); view.cheer(i); dingSound(); say(`${names[i]} 완성!`, 'ok'); after(1500, () => phase === 'play' && say(''));
  const human = names.map((_, k) => k).filter((k) => !bots[k]);
  if (human.every((k) => order.includes(k))) { // 사람이 모두 끝내면 남은 로봇은 정해 둔 시간으로 차례를 매겨요
    bots.map((b, k) => [b, k]).filter(([b, k]) => b && !order.includes(k) && b.end <= spent + left).sort((x, y) => x[0].end - y[0].end).forEach(([b, k]) => { while (b.put < boards[k].pieces.length) view.botPut(k, b.put++); order.push(k); });
    phase = 'over'; after(1700, results);
  }
}
function timeUp() {
  if (!order.length && !extra) { extra = true; left = Number(pick.time) * 1000; missSound(); say('시간을 한 번 더 줄게요!', 'no'); after(1800, () => phase === 'play' && say('')); return; }
  phase = 'over'; missSound(); say('시간 끝! 이렇게 맞아요', 'no'); names.forEach((_, i) => { if (!order.includes(i)) { view.solve(i); if (view.zones[i].bot) view.zones[i].bot.userData.sad = 2; } }); after(3000, results);
}
function points() { names.forEach((_, i) => { $(`name${i}`).querySelector('.pt').textContent = `${score(m, i)}점`; }); }
function results() {
  say(''); const got = reward(m, order); points(); flipSound();
  const box = document.createElement('div'); box.innerHTML = '<ul class="gift"></ul>'; const ul = box.firstChild;
  const row = (who, how, fr) => { const li = document.createElement('li'); for (const [c, t] of [['w', names[who]], [fr ? 'f' : 'none', fr ? fr.map((k) => EMOJI[k]).join(' ') : how]]) { const s = document.createElement('span'); s.className = c; s.textContent = t; if (fr && c === 'f') { s.setAttribute('role', 'img'); s.setAttribute('aria-label', fr.map((k) => FRUIT_NAME[k]).join(', ')); } li.append(s); } ul.append(li); };
  got.forEach(({ who, got: f }, i) => { row(who, '', f); ul.lastChild.firstChild.textContent = `${i + 1}등  ${names[who]}`; }); names.forEach((_, i) => { if (!order.includes(i)) row(i, '다음 판에 도전!'); });
  ask(order.length ? '과일을 받아요' : '이번 판은 과일이 없어요', '', [[isLast(m) ? '결과 보기' : '다음 판 하기', isLast(m) ? ending : round, true]]); $('dlg-b').replaceChildren(box);
}
function ending() {
  running = false; run++; timers = []; const list = ranking(m), first = list.filter((x) => x.rank === 1), solo = pick.mode === 'robot';
  $('end-h').textContent = first.length > 1 ? `${first.map((x) => names[x.who]).join(', ')} 공동 1등!` : solo && !first[0].who ? '내가 이겼어요!' : `${names[first[0].who]} 1등!`;
  $('rank').replaceChildren(...list.map((x) => { const li = document.createElement('li'); for (const [c, t] of [['r', `${x.rank}등`], ['n', names[x.who]], ['d', m.fruits[x.who].map((k) => EMOJI[k]).join('')], ['c', `${x.score}점`]]) { const e = document.createElement('span'); e.className = c; e.textContent = t; li.append(e); } return li; }));
  endSound(); show('end'); view.party(first.map((x) => x.who)); $('end-h').focus({ preventScroll: true });
}
function say(text, kind = '') { const p = $('say'); p.textContent = text; p.className = `say ${kind}`; if (text) { void p.offsetWidth; p.classList.add('pop'); } }

/* ── 손가락으로 옮기기 ── */
// 손가락이 닿는 바로 그때 한 번만. 뒤따라오는 click 은 키보드로 누른 것일 때만 받아요(두 번 뒤집혀 제자리로 오지 않게)
function press(el, fn) { let at = -9999; el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); at = performance.now(); fn(); }); el.addEventListener('pointerup', () => { at = performance.now(); }); el.addEventListener('click', (e) => { if (e.detail === 0 && performance.now() - at > 700) fn(); }); }
const area = $('play'), busy = () => phase !== 'play' || paused;
area.addEventListener('pointerdown', (e) => { if (busy() || e.target.closest('button')) return; e.preventDefault(); view.down(e); });
addEventListener('pointermove', (e) => { if (running && !busy()) view.move(e); });
const drop = (cancel) => (e) => { if (!running) return; const r = view.up(e, cancel || busy()); if (!r) return; flipSound(); if (r[1] === 'put' && done(boards[r[0]])) finish(r[0]); };
addEventListener('pointerup', drop(false)); addEventListener('pointercancel', drop(true));
view && (view.after = () => { // 이름표와 버튼을 3D 자리에 맞춰요
  if ($('play').hidden || !names) return;
  view.zones.forEach((z, i) => { for (const [id, at] of [['name', z.bot ? [0, -z.BH / 2 - 0.9] : z.tag], ['seat', z.btn]]) { const el = $(id + i); if (!el || !at) continue; const [x, y] = view.anchor(i, ...at); el.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)${z.far ? ' rotate(180deg)' : ''}`; } });
});

/* ── 창 ── */
function ask(title, body, buttons) {
  $('dlg-h').textContent = title; $('dlg-b').innerHTML = body; $('dlg-r').replaceChildren();
  for (const [text, fn, main] of buttons) { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.className = main ? 'go' : 'tool'; b.addEventListener('click', () => { $('dlg').close(); fn?.(); }); $('dlg-r').append(b); }
  if (!$('dlg').open) $('dlg').showModal();
}
const resume = () => { paused = false; last = performance.now(); };
function hold() { if (!running || paused || $('dlg').open) return; paused = true; ask('잠깐 멈췄어요', '<p>도시락은 가려 두었어요.</p>', [['이어서 하기', resume, true]]); }
$('dlg').addEventListener('cancel', (e) => { e.preventDefault(); $('dlg-r').querySelector('.go').click(); });
$('help').addEventListener('click', () => ask('놀이 방법', `<ol class="how">
  <li>주사위를 굴리면 무늬에 맞는 반찬이 나와요.</li>
  <li>반찬을 끌어다 도시락 <b>빈칸에 꼭 맞게</b> 넣어요.</li>
  <li>누르면 골라지고, 한 번 더 누르면 <b>돌아가요</b>. 뒤집기 버튼도 있어요.</li>
  <li>먼저 다 채울수록 좋은 과일을 받아요.</li>
  <li>마지막에 과일 점수가 가장 높은 사람이 이겨요.</li></ol>
  <p class="ex">🍓 4점 · 🍊 3점 · 🥝 2점 · 🌰 1점</p>`, [['알겠어요', null, true]]));
$('go').addEventListener('click', start); $('again').addEventListener('click', start);
const home = () => { boards = null; show('start'); demo(); }; $('home').addEventListener('click', home);
$('pause').addEventListener('click', hold);
$('quit').addEventListener('click', () => { if (!running) return; paused = true; ask('게임을 그만할까요?', '<p>지금까지 모은 과일은 사라져요.</p>', [['계속하기', resume, true], ['그만하기', () => { running = false; run++; timers = []; home(); }]]); });
$('sound').addEventListener('click', () => { soundOn = !soundOn; setSound(soundOn); $('sound').setAttribute('aria-pressed', String(soundOn)); $('sound').textContent = soundOn ? '소리 켜짐' : '소리 꺼짐'; });
document.addEventListener('visibilitychange', () => { if (document.hidden) hold(); });
if (test) window.__g = { view, get m() { return m; }, get boards() { return boards; }, get phase() { return phase; }, get order() { return order; }, set left(v) { left = v; }, get left() { return left; } };
