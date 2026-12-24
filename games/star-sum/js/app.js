import { newMatch, roll, fill, take, score, ranking, solve, text, calc, OPS } from './game.js';
import { SkyView, SEAT } from './view.js';
import { hasWebGL } from '../../../hub/3d/stage.js';
import { wake, setSound, dingSound, missSound, flipSound, endSound } from '../../../hub/3d/boardsound.js';

const $ = (id) => document.getElementById(id), ROBOTS = ['초롱봇', '반짝봇', '달콩봇'];
const ROBOT = { easy: [38, 75, 0], mid: [20, 48, 0.5], hard: [9, 28, 1] }; // [가장 빨리(초), 가장 늦게(초), 높은 별을 고를 확률]
const OPTIONS = {
  mode: [['robot', '로봇과 겨루기'], ['friends', '한 화면에서 친구와']],
  num: [['2', '2명'], ['3', '3명'], ['4', '4명']],
  ops: [['add', '+ −'], ['mul', '+ − ×'], ['all', '+ − × ÷']],
  level: [['easy', '쉬움'], ['mid', '보통'], ['hard', '어려움']],
  time: [['30', '30초'], ['60', '1분'], ['90', '1분 30초']],
  size: [['short', '적게'], ['mid', '보통'], ['long', '많이']],
};
const pick = { mode: 'robot', num: '3', ops: 'all', level: 'easy', time: '30', size: 'mid' };
let g, names, humans, dice, can, claims, bots, left, spent, phase, armed, proof, paused, running = false, soundOn = true, timers = [], run = 0, last = 0;

/* ── 시작 화면 ── */
for (const [key, list] of Object.entries(OPTIONS)) for (const [value, t] of list) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.dataset.v = value; if (key === 'ops') b.setAttribute('aria-label', { add: '더하기, 빼기', mul: '더하기, 빼기, 곱하기', all: '더하기, 빼기, 곱하기, 나누기' }[value]); b.addEventListener('click', () => { pick[key] = value; paint(); }); $(key).append(b); }
function paint() { for (const key of Object.keys(OPTIONS)) for (const b of $(key).children) b.setAttribute('aria-pressed', String(b.dataset.v === pick[key])); $('f-level').hidden = pick.mode === 'friends'; }
paint();
const test = location.search.startsWith('?test'), view = hasWebGL() ? new SkyView($('stage'), { still: test }) : null;
if (!view) { $('go').disabled = true; $('no3d').hidden = false; }

function room() {
  if (!view) return; const W = innerWidth, H = innerHeight, now = ['start', 'play', 'end'].find((s) => !$(s).hidden), wide = W >= H;
  view.layout(now === 'play' && W > H * 1.2); view.only = !$('proof').hidden;
  if (now === 'play') { const p = $('proof').hidden ? null : $('proof').getBoundingClientRect(); view.pad = { l: 8, r: p && wide ? W - p.left + 8 : 8, t: $('bar').getBoundingClientRect().bottom + 4, b: p && !wide ? H - p.top + 6 : $('seats').offsetHeight + 62 }; }
  else { const s = document.querySelector(`#${now} .panel`).getBoundingClientRect(); view.pad = wide ? { l: 24, r: W - s.left + 24, t: 40, b: 40 } : { l: 14, r: 14, t: 14, b: H - Math.max(H * 0.24, s.top) + 62 }; }
}
addEventListener('resize', room);
function demo() { if (!view) return; room(); view.set(2, 1); view.sync([[7, 12, 3, 16], [20, 24, 18], [36, 42], [60]]); view.show([4, 9, 6]); }
demo(); (document.fonts?.load('80px Jua', '0123456789') ?? Promise.resolve()).finally(() => { view?.letters(); room(); });
function show(id) { for (const s of ['start', 'play', 'end']) $(s).hidden = s !== id; scrollTo(0, 0); room(); }

/* ── 시간: 멈추면 모두 함께 멈춰요 ── */
function after(ms, fn) { timers.push({ ms, fn }); }
function loop(now) {
  if (!running) return; const dt = Math.min(now - last, 100); last = now;
  if (!paused) {
    if (phase === 'find' || phase === 'sand') { spent += dt; robots(); }
    if (phase === 'sand' || phase === 'proof') { left -= dt; clock(); if (left <= 0) phase === 'sand' ? closeSky() : fail('시간이 끝났어요'); }
    for (const t of timers) t.ms -= dt; const due = timers.filter((t) => t.ms <= 0), id = run; timers = timers.filter((t) => t.ms > 0); for (const t of due) if (running && id === run) t.fn();
  } requestAnimationFrame(loop);
}
function clock() { const s = Math.max(0, Math.ceil(left / 1000)), on = phase === 'sand' || phase === 'proof', t = on ? `⏳ ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : phase === 'find' ? '찾는 중' : '별 따기'; if ($('clock').textContent !== t) $('clock').textContent = t; $('clock').classList.toggle('hurry', on && s <= 10); }

/* ── 놀이 ── */
function start() {
  wake(); const n = Number(pick.num), solo = pick.mode === 'robot'; run++; timers = []; paused = false; armed = -1; humans = solo ? [0] : [...Array(n).keys()];
  names = Array.from({ length: n }, (_, i) => (solo ? (i ? ROBOTS[i - 1] : '나') : `${i + 1}번`)); g = newMatch(n, pick.ops, pick.size); $('proof').hidden = true; $('play').className = `play-${humans.length}`;
  $('seats').replaceChildren(...humans.map((i) => { const b = document.createElement(solo ? 'p' : 'button'); b.className = solo ? 'seat me' : 'seat'; b.id = `seat${i}`; b.style.setProperty('--c', SEAT[i]); b.innerHTML = '<span></span><span class="pt"></span>'; b.firstChild.textContent = names[i]; if (!solo) { b.type = 'button'; hand(b, i); } return b; }));
  $('tags').replaceChildren(...names.flatMap((name, i) => { if (humans.includes(i)) return []; const p = document.createElement('p'); p.className = 'name'; p.id = `seat${i}`; p.innerHTML = '<span></span><span class="pt"></span>'; p.firstChild.textContent = name; return [p]; }));
  g.sky.forEach((row, r) => row.forEach((_, c) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'star'; b.dataset.at = `${r},${c}`; b.addEventListener('click', () => touch(r, c)); $('tags').append(b); }));
  show('play'); view.set(solo ? n - 1 : 0, 1); view.sync(g.sky); running = true; last = performance.now(); requestAnimationFrame(loop); ready();
}
function ready() { phase = 'ready'; claims = []; dice = null; points(); clock(); say(''); $('proof').hidden = true; $('skip').hidden = true; $('round').textContent = `${g.round + 1}판`; $('dice').hidden = false; room(); $('dice').focus({ preventScroll: true }); }
$('dice').addEventListener('click', () => {
  if (phase !== 'ready' || paused) return; phase = 'roll'; $('dice').hidden = true; ({ dice, can } = roll(g)); flipSound();
  view.roll(dice, flipSound); after(1800, () => { phase = 'find'; spent = 0; arm(-1); const [a, b] = ROBOT[pick.level]; bots = names.map((_, i) => (humans.includes(i) ? null : (a + Math.random() * (b - a)) * 1000)); clock(); points(); $('skip').hidden = false; say(`${dice.join(', ')}! 별을 찾아요`); after(1500, () => phase === 'find' && say('')); });
});
const mine = (i) => claims.find((x) => x.who === i), taken = (r, c) => claims.some((x) => x.r === r && x.c === c);
function arm(i) { armed = i; humans.forEach((k) => { const b = $(`seat${k}`); if (b.type === 'button') b.setAttribute('aria-pressed', String(k === armed)); }); }
/** 별을 눌렀어요 */
function touch(r, c) {
  if ((phase !== 'find' && phase !== 'sand') || paused) return; const who = humans.length > 1 ? armed : 0;
  if (who < 0) { say('먼저 내 번호를 눌러요'); after(1300, () => $('say').textContent.startsWith('먼저') && say('')); return; } claim(who, r, c);
}
function claim(who, r, c) {
  if ((phase !== 'find' && phase !== 'sand') || mine(who) || taken(r, c)) return false; const n = g.sky[r][c]; claims.push({ who, r, c, n }); view.mark(r, c, who); arm(-1); points(); $('skip').hidden = true;
  if (phase === 'find') { phase = 'sand'; left = Number(pick.time) * 1000; dingSound(); say(`${names[who]} 먼저 찾았어요!`, 'ok'); after(1300, () => phase === 'sand' && say('')); clock(); } else flipSound();
  if (humans.every(mine)) { bots.map((t, i) => [t, i]).filter(([t, i]) => t !== null && !mine(i) && t <= spent + left).sort((a, b) => a[0] - b[0]).forEach(([, i]) => grab(i)); if (phase === 'sand') { phase = 'wait'; after(1500, closeSky); } } return true;
}
function grab(i) { const l = can.filter((x) => !taken(x.r, x.c)); bots[i] = null; if (!l.length) return; l.sort((a, b) => b.r - a.r); const x = Math.random() < ROBOT[pick.level][2] ? l[0] : l[Math.floor(Math.random() * l.length)]; claims.push({ who: i, r: x.r, c: x.c, n: x.n, steps: x.steps }); view.mark(x.r, x.c, i); points(); }
function robots() { bots.forEach((t, i) => { if (t === null || spent < t || paused || (phase !== 'find' && phase !== 'sand')) return; const l = can.filter((x) => !taken(x.r, x.c)); if (!l.length) { bots[i] = null; return; } if (phase === 'find') { phase = 'sand'; left = Number(pick.time) * 1000; $('skip').hidden = true; dingSound(); say(`${names[i]} 먼저 찾았어요!`, 'ok'); after(1300, () => phase === 'sand' && say('')); clock(); } grab(i); }); }
function closeSky() { phase = 'show'; clock(); say(''); arm(-1); next(); }

/* ── 한 사람씩 어떻게 만들었는지 보여 줘요 ── */
function next() {
  proof = claims.shift(); if (!proof) return finishRound(); points();
  if (proof.steps) { say(`${names[proof.who]}: ${text(proof.steps)}`); $('proof').hidden = true; room(); after(1500, () => judge(true)); return; }
  phase = 'proof'; left = Number(pick.time) * 1000; clock(); $('proof').hidden = false; $('proof').style.setProperty('--c', SEAT[proof.who]); const h = $('proof-h'); h.innerHTML = '<span></span><b></b><span></span>'; h.children[0].textContent = humans.length > 1 ? `${names[proof.who]}, ` : ''; h.children[1].textContent = proof.n; h.children[2].textContent = `${josa(proof.n)} 어떻게 만들었나요?`; reset(); room(); h.focus({ preventScroll: true });
}
/** 숫자를 읽었을 때 받침이 있으면 '을' */
const josa = (n) => ('013678'.includes(String(n).at(-1)) ? '을' : '를');
function reset() { proof.cells = dice.map((v) => ({ v })); proof.log = []; proof.a = proof.op = null; draw(''); }
function draw(note) {
  $('steps').textContent = note || (proof.log.length ? proof.log.join('  →  ') : proof.a === null ? '숫자를 눌러요' : proof.op ? `${proof.cells[proof.a].v} ${proof.op}` : `${proof.cells[proof.a].v}`);
  $('nums').replaceChildren(...proof.cells.map((x, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'num'; b.textContent = x ? x.v : ''; b.disabled = !x; if (!x) b.style.visibility = 'hidden'; b.setAttribute('aria-pressed', String(proof.a === i)); b.addEventListener('click', () => number(i)); return b; }));
  $('opkeys').replaceChildren(...OPS[pick.ops].map((o) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'op'; b.textContent = o; b.setAttribute('aria-label', { '+': '더하기', '−': '빼기', '×': '곱하기', '÷': '나누기' }[o]); b.setAttribute('aria-pressed', String(proof.op === o)); b.addEventListener('click', () => { if (phase !== 'proof') return; if (proof.a === null) return draw('숫자를 먼저 눌러요'); proof.op = o; flipSound(); draw(`${proof.cells[proof.a].v} ${o}`); }); return b; }));
}
function number(i) {
  if (phase !== 'proof') return; flipSound(); if (proof.a === null || !proof.op || proof.a === i) { if (proof.a === i && proof.op) return; proof.a = proof.a === i ? null : i; return draw(proof.a === null ? '' : `${proof.cells[i].v}`); }
  const a = proof.cells[proof.a].v, b = proof.cells[i].v, v = calc(a, proof.op, b);
  if (v === null) { const why = proof.op === '−' ? `${a}에서 ${b}${josa(b)} 뺄 수 없어요` : `${a}${josa(a) === '을' ? '은' : '는'} ${b}${'036'.includes(String(b).at(-1)) ? '으로' : '로'} 나누어떨어지지 않아요`; proof.op = null; missSound(); return draw(why); }
  proof.log.push(`${a} ${proof.op} ${b} = ${v}`); proof.cells[proof.a] = null; proof.cells[i] = { v }; proof.a = proof.op = null; draw('');
  if (v === proof.n) { phase = 'show'; clock(); after(900, () => judge(true)); } else if (proof.cells.filter(Boolean).length === 1) { missSound(); draw(`${proof.log.join('  →  ')}  다시 해 봐요`); }
}
$('undo').addEventListener('click', () => { if (phase === 'proof') { flipSound(); reset(); } });
$('giveup').addEventListener('click', () => phase === 'proof' && fail('다음에는 맞혀 봐요'));
function judge(ok) { const x = proof; phase = 'show'; clock(); $('proof').hidden = true; room(); view.take(x.r, x.c, x.who, ok); take(g, x.who, x.r, x.c, ok); points(); if (ok) { dingSound(); say(`${names[x.who]} +${x.r + 1}점`, 'ok'); } after(1500, () => { say(''); next(); }); }
function fail(title) {
  const x = proof; judgeLater(x); const s = solve(dice, OPS[pick.ops]).get(x.n); missSound(); const box = document.createElement('div'); box.innerHTML = '<p></p><p class="answer"></p><p></p>'; const [a, b, c] = box.children;
  a.textContent = s ? '이렇게 만들 수 있어요' : '이 주사위로는'; b.textContent = s ? text(s) : `${x.n}${josa(x.n)} 만들 수 없어요`; c.textContent = `${names[x.who]} −${x.r + 1}점`; paused = true;
  ask(title, '', [['이어서 하기', () => { resume(); view.take(x.r, x.c, x.who, false); take(g, x.who, x.r, x.c, false); points(); after(1200, next); }, true]]); $('dlg-b').replaceChildren(box);
}
function judgeLater() { phase = 'show'; clock(); $('proof').hidden = true; room(); }
function finishRound() { fill(g); view.sync(g.sky); if (g.over) { say('별을 다 채울 수 없어요. 끝!', 'ok'); after(1900, ending); return; } after(700, ready); }
$('skip').addEventListener('click', () => {
  if (phase !== 'find' || paused) return; paused = true; const x = [...can].sort((a, b) => a.r - b.r || a.steps.length - b.steps.length)[0], box = document.createElement('div'); box.innerHTML = '<p>이런 답이 있었어요</p><p class="answer"></p>'; box.lastChild.textContent = text(x.steps); phase = 'show';
  ask('주사위를 다시 굴려요', '', [['다시 굴리기', () => { resume(); g.round--; ready(); }, true]]); $('dlg-b').replaceChildren(box);
});
function points() { names.forEach((_, i) => { const el = $(`seat${i}`); el.querySelector('.pt').textContent = `${score(g, i)}점`; el.classList.toggle('done', humans.length > 1 && !!mine(i)); }); document.querySelectorAll('.star').forEach((b) => { const [r, c] = b.dataset.at.split(',').map(Number), n = g.sky[r][c], who = claims.find((x) => x.r === r && x.c === c); b.hidden = n === null; b.setAttribute('aria-label', `${n} 별, ${r + 1}점${who ? `, ${names[who.who]} 찜` : ''}`); }); }
function ending() {
  running = false; run++; timers = []; const list = ranking(g), first = list.filter((x) => x.rank === 1), solo = pick.mode === 'robot';
  $('end-h').textContent = first.length > 1 ? `${first.map((x) => names[x.who]).join(', ')} 공동 1등!` : solo && !first[0].who ? '내가 이겼어요!' : `${names[first[0].who]} 1등!`;
  $('rank').replaceChildren(...list.map((x) => { const li = document.createElement('li'); for (const [c, t] of [['r', `${x.rank}등`], ['n', names[x.who]], ['d', `별 ${x.ok}개${x.no ? ` · 틀림 ${x.no}` : ''}`], ['c', `${x.score}점`]]) { const e = document.createElement('span'); e.className = c; e.textContent = t; li.append(e); } return li; }));
  endSound(); show('end'); view.party(first.map((x) => x.who)); $('end-h').focus({ preventScroll: true });
}
function say(t, kind = '') { const p = $('say'); p.textContent = t; p.className = `say ${kind}`; if (t) { void p.offsetWidth; p.classList.add('pop'); } }

/* ── 친구와 할 때: 내 번호를 누르고 별을 누르거나, 내 번호에서 별까지 끌어요 ── */
function hand(b, i) {
  let d = null; const ok = () => (phase === 'find' || phase === 'sand') && !paused && !mine(i);
  b.addEventListener('pointerdown', (e) => { if (!ok()) return; b.setPointerCapture(e.pointerId); d = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
  b.addEventListener('pointermove', (e) => { if (!d || e.pointerId !== d.id) return; if (!d.el && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 14) { d.el = document.createElement('div'); d.el.className = 'drag'; d.el.style.setProperty('--c', SEAT[i]); $('play').append(d.el); } if (d.el) d.el.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`; });
  const up = (cancel) => (e) => { if (!d || e.pointerId !== d.id) return; const el = d.el; d = null; if (!el) return; el.remove(); b.moved = true; setTimeout(() => { b.moved = false; }, 60); if (cancel || !ok()) return; const s = document.elementsFromPoint(e.clientX, e.clientY).find((q) => q.classList.contains('star')); if (s) claim(i, ...s.dataset.at.split(',').map(Number)); };
  b.addEventListener('pointerup', up(false)); b.addEventListener('pointercancel', up(true));
  b.addEventListener('click', () => { if (b.moved || !ok()) return; arm(armed === i ? -1 : i); flipSound(); });
}
view && (view.after = () => { // 별 버튼과 이름표를 3D 자리에 맞춰요
  if ($('play').hidden || !names) return;
  document.querySelectorAll('.star').forEach((b) => { const [x, y, d] = view.spot(...b.dataset.at.split(',').map(Number)); b.style.width = b.style.height = `${Math.max(48, d).toFixed(0)}px`; b.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`; });
  view.bots.forEach((b) => { const el = $(`seat${b.i}`); if (!el) return; const [x, y] = view.at(b.x, b.y + 4.05, b.bot.position.z), w = el.offsetWidth / 2 + 4; el.style.transform = `translate(${Math.min(innerWidth - w, Math.max(w, x)).toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`; });
});

/* ── 창 ── */
function ask(title, body, buttons) {
  $('dlg-h').textContent = title; $('dlg-b').innerHTML = body; $('dlg-r').replaceChildren();
  for (const [t, fn, main] of buttons) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.className = main ? 'go' : 'tool'; b.addEventListener('click', () => { $('dlg').close(); fn?.(); }); $('dlg-r').append(b); }
  if (!$('dlg').open) $('dlg').showModal();
}
const resume = () => { paused = false; last = performance.now(); };
function hold() { if (!running || paused || $('dlg').open) return; paused = true; $('dlg').classList.add('hide'); ask('잠깐 멈췄어요', '<p>별은 가려 두었어요.</p>', [['이어서 하기', resume, true]]); }
$('dlg').addEventListener('close', () => $('dlg').classList.remove('hide'));
$('dlg').addEventListener('cancel', (e) => { e.preventDefault(); $('dlg-r').querySelector('.go').click(); });
$('help').addEventListener('click', () => ask('놀이 방법', `<ol class="how">
  <li>주사위 세 개를 굴려요.</li>
  <li>주사위 숫자 <b>두 개나 세 개</b>로 셈해서 별의 수를 만들어요. 한 숫자는 한 번만 써요.</li>
  <li>찾으면 바로 그 별을 눌러요. 첫 사람이 누르면 <b>모래시계</b>가 시작돼요.</li>
  <li>한 판에 별은 <b>하나씩</b> 가져가요.</li>
  <li>어떻게 만들었는지 보여 줘요. 맞으면 점수를 얻고, 틀리면 그만큼 잃어요.</li>
  <li>빈자리에 놓을 별이 모자라면 끝나요.</li></ol>
  <p class="ex">4, 9, 6 → 4 × 9 + 6 = 42</p>`, [['알겠어요', null, true]]));
$('go').addEventListener('click', start); $('again').addEventListener('click', start);
const home = () => { show('start'); demo(); }; $('home').addEventListener('click', home);
$('pause').addEventListener('click', hold);
$('quit').addEventListener('click', () => { if (!running || paused) return; paused = true; ask('게임을 그만할까요?', '<p>지금까지 딴 별은 사라져요.</p>', [['계속하기', resume, true], ['그만하기', () => { running = false; run++; timers = []; home(); }]]); });
$('sound').addEventListener('click', () => { soundOn = !soundOn; setSound(soundOn); $('sound').setAttribute('aria-pressed', String(soundOn)); $('sound').textContent = soundOn ? '소리 켜짐' : '소리 꺼짐'; });
document.addEventListener('visibilitychange', () => { if (document.hidden) hold(); });
if (test) window.__g = { view, get g() { return g; }, get can() { return can; }, get dice() { return dice; }, get phase() { return phase; }, get claims() { return claims; }, get proof() { return proof; }, get left() { return left; }, set left(v) { left = v; }, set spent(v) { spent = v; } };
