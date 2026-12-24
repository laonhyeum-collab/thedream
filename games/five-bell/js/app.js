import { newGame, flip, ring, fiveKind, totals, counts, isOver, ranking, KIND_NAME } from './game.js';
import { TableView, SEAT } from './table.js';
import { hasWebGL } from '../../../hub/3d/stage.js';
import { wake, setSound, dingSound, missSound, flipSound, endSound } from '../../../hub/3d/boardsound.js';

const $ = (id) => document.getElementById(id);
const FLIP_MS = { slow: 2800, mid: 2000, fast: 1400 };
const ROBOT_MS = { easy: [2000, 3200], mid: [1200, 2100], hard: [650, 1250] };
const KEYS = ['a', 'l', 'f', 'j']; // 여럿이 할 때 자리별 글자판
const ROBOTS = ['반죽봇', '설탕봇', '크림봇'];
const OPTIONS = {
  mode: [['robot', '로봇과 겨루기'], ['friends', '한 화면에서 친구와']],
  num: [['2', '2명'], ['3', '3명'], ['4', '4명']],
  level: [['easy', '쉬움'], ['mid', '보통'], ['hard', '어려움']],
  face: [['round', '태블릿에 둘러앉기'], ['same', '큰 화면 같이 보기']],
  speed: [['slow', '느리게'], ['mid', '보통'], ['fast', '빠르게']],
  time: [['120', '2분'], ['240', '4분'], ['0', '끝까지']],
};
const pick = { mode: 'robot', num: '3', level: 'easy', face: 'round', speed: 'slow', time: '120' };

let g, names, robot, left, openedAt, best, busy, paused, running = false, soundOn = true;
let timers = [], run = 0;

/* ── 시작 화면 ── */
for (const [key, list] of Object.entries(OPTIONS)) {
  for (const [value, text] of list) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = text; b.dataset.v = value;
    b.addEventListener('click', () => { pick[key] = value; paint(); });
    $(key).append(b);
  }
}
function paint() {
  for (const key of Object.keys(OPTIONS)) for (const b of $(key).children) b.setAttribute('aria-pressed', String(b.dataset.v === pick[key]));
  $('f-level').hidden = pick.mode !== 'robot';
  $('f-face').hidden = pick.mode !== 'friends';
}
paint();
if (!hasWebGL()) document.body.classList.add('no3d');
const test = location.search.startsWith('?test');
const view = document.body.classList.contains('no3d') ? null : new TableView($('stage'), { still: test });
if (!view) { $('go').disabled = true; $('no3d').hidden = false; }

/** 화면마다 식탁이 보일 자리를 알려 줘요(글·버튼에 가리지 않게) */
function room() {
  if (!view) return;
  const W = innerWidth, H = innerHeight, wide = W > H, now = ['start', 'play', 'end'].find((s) => !$(s).hidden);
  if (now === 'play') {
    const box = (e) => e.getBoundingClientRect(), top = box($('bar')).bottom, far = [...$('hits').children].filter((h) => box(h).top < H / 2).map((h) => box(h).bottom), low = [...$('hits').children].filter((h) => box(h).top >= H / 2).map((h) => box(h).top);
    view.pad = { l: 10, r: 10, t: Math.max(top, ...far) + 8, b: H - Math.min(H - 46, ...low) + 10 };
  } else { const s = document.querySelector(`#${now} .panel`).getBoundingClientRect(); view.pad = wide ? { l: 24, r: W - s.left + 24, t: 40, b: 40 } : { l: 14, r: 14, t: 14, b: H - Math.max(H * 0.24, s.top) + 62 }; }
}
let shape = '';
function resize() {
  room(); if (!view) return;
  const next = innerWidth > innerHeight ? 'w' : 'h';
  if (shape && next !== shape && view.cfg) { view.set(...view.cfg); if (running) { update(); g.piles.forEach((p, i) => p.length && view.flip(i, p.at(-1))); } else if (!$('start').hidden) view.demo(); }
  shape = next;
}
addEventListener('resize', resize);
if (view) { room(); view.demo(); shape = innerWidth > innerHeight ? 'w' : 'h'; document.fonts?.ready.then(room); }

function show(id) { for (const s of ['start', 'play', 'end']) $(s).hidden = s !== id; scrollTo(0, 0); room(); }

/* ── 시간 재기: 멈추면 모두 함께 멈춰요 ── */
function after(ms, fn, tag) { timers.push({ ms, fn, tag }); }
function drop(tag) { timers = timers.filter((t) => t.tag !== tag); }
let last = 0;
function loop(now) {
  if (!running) return;
  const dt = Math.min(now - last, 100); last = now;
  if (!paused) {
    if (pick.time !== '0' && !busy) { left -= dt; if (left <= 0) return finish(); }
    clock();
    for (const t of timers) t.ms -= dt;
    const due = timers.filter((t) => t.ms <= 0), id = run;
    timers = timers.filter((t) => t.ms > 0);
    for (const t of due) if (running && id === run) t.fn();
  }
  requestAnimationFrame(loop);
}
function clock() {
  const s = Math.max(0, Math.ceil(left / 1000));
  const text = pick.time === '0' ? '끝까지' : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  if ($('clock').textContent !== text) $('clock').textContent = text;
  $('clock').classList.toggle('hurry', pick.time !== '0' && s <= 10);
}

/* ── 한 판 ── */
function start() {
  wake();
  const n = Number(pick.num), solo = pick.mode === 'robot';
  run++; timers = [];
  g = newGame(n); g.turn = Math.floor(Math.random() * n);
  names = Array.from({ length: n }, (_, i) => (solo ? (i ? ROBOTS[i - 1] : '나') : `${i + 1}번`));
  robot = names.map((_, i) => solo && i > 0);
  best = names.map(() => Infinity);
  left = Number(pick.time) * 1000; openedAt = 0; busy = true; paused = false;
  seats(n, solo); clock(); say('');
  $('pause').textContent = '잠깐 멈춤';
  running = true; last = performance.now(); requestAnimationFrame(loop);
  let c = 3;
  const tick = () => {
    if (c) { $('count').hidden = false; $('count').textContent = c--; restart($('count'), 'pop'); return after(700, tick); }
    $('count').hidden = true; busy = false; say('카드를 잘 봐요'); after(300, turn, 'flip');
  };
  tick();
}

function seats(n, solo) {
  const round = !solo && pick.face === 'round';
  $('hits').className = `hits n${n} ${round ? 'round' : 'same'}`; $('hits').replaceChildren(); $('tags').replaceChildren();
  $('bell').hidden = !solo;
  names.forEach((name, i) => {
    const el = document.createElement(solo ? 'p' : 'button');
    el.id = `seat${i}`; el.style.setProperty('--c', SEAT[i]); el.className = solo ? 'tag' : `hit h${i}`;
    el.innerHTML = '<b></b><span class="left"></span>'; el.querySelector('b').textContent = name;
    if (solo) return $('tags').append(el);
    el.type = 'button'; el.insertAdjacentHTML('beforeend', `<strong>땡!</strong>${pick.face === 'same' ? `<kbd>${KEYS[i].toUpperCase()}</kbd>` : ''}`);
    press(el, () => strike(i)); $('hits').append(el);
  });
  show('play'); view.set(n, solo, round); update();
}
view && (view.after = () => { // 이름표와 종 버튼을 3D 자리에 맞춰요
  if ($('play').hidden || pick.mode !== 'robot') return;
  view.seats.forEach((s, i) => { const el = $(`seat${i}`); if (!el) return; const [x, y] = s.robot ? view.at(s.robot[0], 0.95, s.robot[1] + 1.2) : view.at(0, 0, s.pile[1] + 1.95); el.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; });
  const [x, y] = view.at(0, 1, 0), [x2] = view.at(2.3, 1, 0), d = Math.max(96, (x2 - x) * 2);
  Object.assign($('bell').style, { width: `${d}px`, height: `${d}px`, transform: `translate(${x - d / 2}px, ${y - d / 2}px)` });
});
/** 여러 손가락이 함께 눌러도 바로 받아요. 글자판(엔터)도 돼요. */
function press(el, fn) {
  el.addEventListener('pointerdown', (e) => { e.preventDefault(); fn(); });
  el.addEventListener('click', (e) => { if (e.detail === 0) fn(); });
}
press($('bell'), () => { if (pick.mode === 'robot') strike(0); });

function update() {
  const c = counts(g);
  names.forEach((_, i) => { $(`seat${i}`).querySelector('.left').textContent = `${c[i]}장`; view.count(i, g.decks[i].length, g.piles[i].length); });
}

function turn() {
  if (busy) return;
  if (isOver(g)) return finish();
  const f = flip(g);
  update(); view.flip(f.who, f.card); view.turn(f.who); flipSound();
  say(''); watch();
  after(FLIP_MS[pick.speed], turn, 'flip');
}

/** 다섯이 됐는지 보고, 로봇이 생각을 시작해요. */
function watch() {
  drop('robot');
  const five = fiveKind(g);
  if (!five) {
    openedAt = 0;
    if (pick.mode === 'robot' && pick.level !== 'hard' && Math.random() < 0.012) { const r = 1 + Math.floor(Math.random() * (names.length - 1)); after(500, () => strike(r), 'robot'); }
    return;
  }
  if (!openedAt) openedAt = performance.now();
  robot.forEach((is, i) => { if (is) { const [a, b] = ROBOT_MS[pick.level]; after(a + Math.random() * (b - a), () => strike(i), 'robot'); } });
}

function strike(i) {
  if (!running || busy || paused) return;
  busy = true; drop('flip'); drop('robot');
  const five = fiveKind(g), seen = totals(g), took = performance.now() - openedAt;
  const r = ring(g, i);
  view.ring(i, r.ok, five);
  if (r.ok) {
    dingSound(); if (took > 0) best[i] = Math.min(best[i], took);
    say(`${names[i]} 땡! ${r.parts.length > 1 ? `${r.parts.join(' + ')} = 5` : `${KIND_NAME[five]} 5개`}`, 'ok');
    after(1300, () => { view.collect(i); update(); });
    after(2050, () => { busy = false; openedAt = 0; if (isOver(g)) return finish(); say(`${names[i]} ${r.won}장 가져갔어요`); after(500, turn, 'flip'); });
  } else {
    missSound();
    const near = Object.entries(seen).filter(([, n]) => n).sort((a, b) => Math.abs(5 - a[1]) - Math.abs(5 - b[1]))[0];
    say(near ? `앗! ${KIND_NAME[near[0]]} ${near[1]}개예요` : '앗! 아직 카드가 없어요', 'no'); view.give(i, r.gave); after(700, update);
    after(1700, () => { busy = false; if (isOver(g)) return finish(); say('카드를 잘 봐요'); after(500, turn, 'flip'); });
  }
}

function say(text, kind = '') { const p = $('say'); p.textContent = text; p.className = `say ${kind}`; if (kind) restart(p, 'pop'); }
function restart(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

function finish() {
  running = false; timers = []; run++;
  const list = ranking(g), first = list.filter((x) => x.rank === 1), solo = pick.mode === 'robot';
  $('end-h').textContent = first.length > 1 ? `${first.map((x) => names[x.who]).join(', ')} 공동 1등!` : solo && first[0].who === 0 ? '내가 이겼어요!' : `${names[first[0].who]} 1등!`;
  const who = best.indexOf(Math.min(...best));
  $('end-p').textContent = Number.isFinite(best[who]) ? `가장 빠른 땡은 ${names[who]}, ${(best[who] / 1000).toFixed(2)}초` : '이번 판에는 종을 맞게 친 사람이 없어요.';
  $('rank').replaceChildren(...list.map((x) => {
    const li = document.createElement('li');
    for (const [cls, t] of [['r', `${x.rank}등`], ['n', names[x.who]], ['d', `맞은 땡 ${g.hits[x.who]}번`], ['c', `${x.cards}장`]]) { const e = document.createElement('span'); e.className = cls; e.textContent = t; li.append(e); }
    return li;
  }));
  endSound(); show('end'); view.party(first.map((x) => x.who)); $('end-h').focus({ preventScroll: true });
}

/* ── 창 ── */
function ask(title, body, buttons) {
  $('dlg-h').textContent = title; $('dlg-b').innerHTML = body; $('dlg-r').replaceChildren();
  for (const [text, fn, main] of buttons) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = text; b.className = main ? 'go' : 'tool';
    b.addEventListener('click', () => { $('dlg').close(); fn?.(); });
    $('dlg-r').append(b);
  }
  if (!$('dlg').open) $('dlg').showModal();
}
const resume = () => { paused = false; last = performance.now(); };
function hold() {
  if (!running || paused) return;
  paused = true; if (openedAt) openedAt = Infinity; // 멈춘 동안은 기록을 재지 않아요
  ask('잠깐 멈췄어요', '<p>카드는 가려 두었어요.</p>', [['이어서 하기', resume, true]]);
}
$('dlg').addEventListener('cancel', (e) => { e.preventDefault(); $('dlg-r').querySelector('.go').click(); });
$('help').addEventListener('click', () => ask('놀이 방법', `<ol class="how">
  <li>차례대로 카드가 한 장씩 펼쳐져요.</li>
  <li>자리마다 <b>맨 위 카드</b>만 봐요. 같은 간식을 모두 더해요.</li>
  <li>딱 <b>다섯 개</b>면 종을 땡! 펼친 카드를 모두 가져가요.</li>
  <li>다섯이 아닌데 치면 다른 사람에게 한 장씩 줘요.</li>
  <li>끝났을 때 카드가 가장 많은 사람이 이겨요.</li></ol>
  <p class="ex">붕어빵 2개 + 붕어빵 3개 = 땡!</p>
  <p class="tip">로봇과 할 때는 스페이스 키로도 종을 칠 수 있어요.</p>`, [['알겠어요', null, true]]));
$('go').addEventListener('click', start);
$('again').addEventListener('click', start);
const home = () => { show('start'); view.demo(); };
$('home').addEventListener('click', home);
$('pause').addEventListener('click', hold);
$('quit').addEventListener('click', () => {
  if (!running) return;
  paused = true; if (openedAt) openedAt = Infinity;
  ask('게임을 그만할까요?', '<p>이번 판은 사라져요.</p>', [['계속하기', resume, true], ['그만하기', () => { running = false; run++; timers = []; home(); }]]);
});
$('sound').addEventListener('click', () => { soundOn = !soundOn; setSound(soundOn); $('sound').setAttribute('aria-pressed', String(soundOn)); $('sound').textContent = soundOn ? '소리 켜짐' : '소리 꺼짐'; });
document.addEventListener('visibilitychange', () => { if (document.hidden) hold(); });
document.addEventListener('keydown', (e) => {
  if (!running || paused || e.repeat || e.ctrlKey || e.metaKey) return;
  if (pick.mode === 'robot') { if (e.code === 'Space') { e.preventDefault(); strike(0); } return; }
  const i = ['KeyA', 'KeyL', 'KeyF', 'KeyJ'].indexOf(e.code);
  if (i >= 0 && i < names.length) strike(i);
});
// 시험용: 주소 끝에 ?test 를 붙였을 때만
if (test) window.__five = { view, get g() { return g; }, get busy() { return busy; }, strike };
