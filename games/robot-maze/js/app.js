// 화면 연결: 단계표 불러오기 → 단계 고르기 → 블록 놓기 → 실행(한 칸씩 보기) → 성공
import {
  COMMANDS, validateLevelSet, pickGroup, runProgram, stepView, resultMessage, starRating, safeSetName,
} from './game.js';
import DEFAULT_LEVELS from './default-levels.js';
import { hasWebGL } from '../../../hub/3d/stage.js';
import { Arena } from '../../../hub/3d/arena.js';
import { MazeView } from './view3d.js';
import { FRIENDS, friendById, friendSvg, randomFriend } from '../../../friends/friends.js';

const STEP_MS = matchMedia('(prefers-reduced-motion: reduce)').matches ? 180 : 450;
// 진행 기록은 로그인한 아이의 계정에 저장해요. 공개용 홈페이지에서는(계정이 없어요) 이 기기에만
const box = (await (async () => { try { if (JSON.parse(sessionStorage.getItem('bb.account') || '{}').token) return (await import('../../../hub/drafts.js')).openStore('robot-maze'); } catch { /* 이 기기에 */ } return null; })()) || { getItem: (k) => localStorage.getItem(k), setItem: (k, v) => localStorage.setItem(k, v) };
const SAVE_KEY = 'robot-maze-progress-v1';
const $ = (id) => document.getElementById(id);
const screens = { start: $('start'), play: $('play') };

let levelSet = validateLevelSet(DEFAULT_LEVELS).set;
let setName = 'levels';
let level = null;          // 지금 단계
let program = [];          // 놓은 명령 블록
let trace = null;          // 실행 기록
let shown = 0;             // 실행 기록에서 몇 칸까지 보여 줬는지
let mode = 'edit';         // edit | run | step | done
let timer = 0;
let progress = loadProgress();

/* ---------- 진행 기록 (선택: 저장이 막혀 있어도 게임은 그대로 돼요) ---------- */
function loadProgress() {
  try {
    const v = JSON.parse(box.getItem(SAVE_KEY) || '{}');
    return v && typeof v === 'object' ? v : {};
  } catch {
    return {};
  }
}
function saveProgress() {
  try { box.setItem(SAVE_KEY, JSON.stringify(progress)); } catch { /* 저장 안 돼도 괜찮아요 */ }
}
const progressKey = (n) => `${setName}:${n}`;

/* ---------- 단계표 불러오기 ---------- */
function notice(text) {
  const el = $('notice');
  el.textContent = text;
  el.hidden = !text;
}

async function loadSet() {
  const param = new URLSearchParams(location.search).get('set');
  const name = param === null ? 'levels' : safeSetName(param);
  if (!name) {
    notice('단계표 이름이 올바르지 않아서 기본 단계로 할게요.');
    return;
  }
  try {
    const res = await fetch(`./data/${name}.json`, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json(), group = new URLSearchParams(location.search).get('group'), part = pickGroup(data, group);
    const r = validateLevelSet(part);
    if (!r.ok) {
      notice(`단계표(${name}.json)에 고칠 곳이 있어 기본 단계로 할게요: ${r.errors[0]}`);
      return;
    }
    levelSet = r.set;
    setName = part === data ? name : `${name}-g${Number(group)}`;
  } catch {
    if (location.protocol !== 'file:') notice(`단계표(${name}.json)를 불러오지 못해서 기본 단계로 할게요.`);
  }
}

/* ---------- 3D 교실 (안 되는 기기는 아래 평면 그림 그대로) ---------- */
let view3d = null;
try { if (!new URLSearchParams(location.search).has('flat') && hasWebGL()) view3d = new MazeView($('board3d')); } catch (e) { console.warn('3D를 못 켜서 평면으로 해요', e); }
let ar = null;   // 화면 가득 무대 틀
if (view3d) {
  $('board3d').hidden = false; $('board').classList.add('only-label');
  ar = new Arena($('play'), $('board3d'), { stop: toStart });
  view3d.onStar = () => ar.flash('#FFD23D');
  addEventListener('resize', fitStage);
  new ResizeObserver(fitStage).observe(document.querySelector('.coder'));
}
/** 명령 블록 판과 아래 단추가 차지한 자리를 빼고 교실을 보여 줘요 */
function fitStage() {
  if (!ar || $('play').hidden) return;
  const W = innerWidth, H = innerHeight, c = document.querySelector('.coder').getBoundingClientRect(), b = ar.btns.getBoundingClientRect(), t = ar.goalEl.getBoundingClientRect(), wide = W > H;
  view3d.pad = wide ? { l: 0, r: W - c.left, t: Math.max(t.bottom, H < 480 ? 0 : $('tip').getBoundingClientRect().bottom), b: H - b.top } : { l: 0, r: 0, t: $('tip').getBoundingClientRect().bottom, b: H - c.top };
}

/* ---------- 그림 ---------- */
const palSvg = (mood) => friendSvg(who, { mood, size: 64 });

let tiles = new Map();   // "r,c" → 별 요소
let robotEl = null;

function buildBoard() {
  const board = $('board');
  board.replaceChildren();
  board.style.setProperty('--cols', level.cols);
  board.style.setProperty('--rows', level.rows);
  board.setAttribute('aria-label',
    `교실 지도 ${level.rows}줄 ${level.cols}칸. 별 ${level.stars.length}개. ${describeMap()}`);
  tiles = new Map();
  level.map.forEach((line, r) => {
    [...line].forEach((ch, c) => {
      const t = document.createElement('div');
      t.className = 'tile';
      if ((r + c) % 2) t.classList.add('alt');
      if (ch === 'D') t.classList.add('desk');
      if (ch === 'L') t.classList.add('locker');
      if (ch === 'S') t.classList.add('start');
      if (ch === 'G') t.textContent = '🚩';
      if (ch === '*') {
        const s = document.createElement('span');
        s.className = 'star';
        s.textContent = '⭐';
        t.append(s);
        tiles.set(`${r},${c}`, s);
      }
      board.append(t);
    });
  });
  robotEl = document.createElement('div');
  robotEl.className = 'robot';
  robotEl.innerHTML = palSvg('smile');
  board.append(robotEl);
  if (view3d) { view3d.who = who; view3d.build(level); }
}

function describeMap() {
  const p = (q) => `위에서 ${q.r + 1}째 줄 왼쪽에서 ${q.c + 1}째 칸`;
  const stars = level.stars.map((s, i) => `별${i + 1} ${p(s)}`).join(', ');
  return `친구는 ${p(level.start)}, 깃발은 ${p(level.goal)}${stars ? `, ${stars}` : ''}.`;
}

let shownStars = 0;
function renderProgram(view) {
  const list = $('program');
  const items = program.map((cmd, i) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'block';
    b.textContent = COMMANDS[cmd].arrow;
    b.dataset.index = String(i);
    let state = '';
    if (view) {
      if (i === view.wrong) { b.classList.add('wrong'); state = ', 틀린 블록'; }
      else if (i === view.active) { b.classList.add('active'); state = ', 지금 실행'; }
      else if (i < view.active) b.classList.add('passed');
      else if (view.done && trace && i >= trace.used) b.classList.add('skipped');
    }
    b.setAttribute('aria-label', `${i + 1}번째 블록 ${COMMANDS[cmd].label}${state}. 누르면 빠져요`);
    b.disabled = mode === 'run';
    b.addEventListener('click', () => removeAt(i));
    li.append(b);
    return li;
  });
  list.replaceChildren(...items);
  if (ar) { const box = list.parentElement, on = list.querySelector('.active, .wrong') || (mode === 'edit' && list.lastElementChild); if (on) box.scrollTop = on.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - box.clientHeight / 2; }
  $('count').textContent = `${program.length}/${level.maxBlocks}`;
}

function render() {
  const view = trace ? stepView(level, trace, shown) : null;
  const pos = view ? view.pos : level.start;
  robotEl.style.setProperty('--r', pos.r);
  robotEl.style.setProperty('--c', pos.c);
  const lastCmd = view && view.active >= 0 ? program[view.active] : null;
  if (lastCmd === 'left') robotEl.classList.add('face-left');
  else if (lastCmd === 'right' || !view) robotEl.classList.remove('face-left');
  robotEl.classList.toggle('bump', Boolean(view && view.bump));
  robotEl.classList.toggle('happy', Boolean(view && view.done && trace.result === 'success'));
  const got = new Set(view ? view.stars : []);
  for (const [k, el] of tiles) el.classList.toggle('got', got.has(k));
  if (ar) {
    view3d.calm = ar.calm; const n = level.stars.length, k = got.size; ar.goal(`${level.number}단계 · ${level.name}`); ar.time(`별 ${k}/${n}`); ar.rest('');
    if (k > shownStars && k) ar.say(k === n ? '별을 다 모았어요! 깃발로!' : `별 ${k}개!`, '#FFD23D', 1300); shownStars = k;
  }
  if (view3d) view3d.set(view, lastCmd, { ms: STEP_MS, happy: Boolean(view && view.done && trace.result === 'success'), following: mode === 'run' || mode === 'step' });
  renderProgram(view);
  renderControls();
}

function renderControls() {
  const busy = mode === 'run';
  for (const b of document.querySelectorAll('.cmd')) b.disabled = busy || program.length >= level.maxBlocks;
  $('run').disabled = busy || !program.length;
  $('undo').disabled = busy || !program.length;
  $('clear').disabled = busy || !program.length;
  $('step').disabled = busy || !program.length;
  $('step').textContent = mode === 'step' ? '다음 칸 ▶' : mode === 'done' && trace && trace.result !== 'success' ? '한 칸씩 보기' : '한 칸씩';
}

function say(text, kind = '') {
  const el = $('message');
  el.textContent = text;
  el.className = `message ${kind}`;
}

/* ---------- 블록 놓기 ---------- */
function resetRun() {
  clearInterval(timer);
  trace = null;
  shown = 0;
  mode = 'edit';
}

function addBlock(cmd) {
  if (mode === 'run' || program.length >= level.maxBlocks) return;
  resetRun();
  program.push(cmd); view3d?.front();
  say(program.length >= level.maxBlocks ? `블록은 ${level.maxBlocks}개까지 놓을 수 있어요.` : '');
  render();
}

function removeAt(i) {
  if (mode === 'run') return;
  resetRun();
  program.splice(i, 1);
  say('');
  render();
  const blocks = document.querySelectorAll('.block');
  (blocks[Math.min(i, blocks.length - 1)] || document.querySelector('.cmd')).focus();
}

/* ---------- 실행 ---------- */
function startTrace() {
  resetRun();
  trace = runProgram(level, program);
  shown = 0;
}

function finish() {
  clearInterval(timer);
  mode = 'done';
  render();
  const msg = resultMessage(level, trace);
  if (trace.result === 'success') {
    say(msg, 'good');
    if (ar) { ar.shout('도착!', '#8CFFB0'); ar.flash('#5BC46C'); }
    const stars = starRating(level, trace.used);
    const k = progressKey(level.number);
    progress[k] = Math.max(progress[k] || 0, stars);
    saveProgress();
    const run = ar?.run, now = trace;
    setTimeout(() => { if (trace === now && (!ar || run === ar.run) && !$('play').hidden) showCleared(stars, msg); }, view3d ? (ar.calm ? 1500 : 2600) : STEP_MS + 200);
  } else {
    say(msg, 'bad');
    if (ar) ar.flash('#E0412F');
  }
}

function run() {
  if (mode === 'run' || !program.length) return;
  startTrace();
  mode = 'run';
  if (ar) ar.shout('출발!');
  say('블록을 차례대로 실행해요', 'info');
  render();
  timer = setInterval(() => {
    shown++;
    if (shown >= trace.steps.length) finish();
    else render();
  }, STEP_MS);
}

function step() {
  if (mode === 'run' || !program.length) return;
  if (mode !== 'step') {
    startTrace();
    mode = 'step';
    say('한 칸씩 볼게요. "다음 칸"을 누를 때마다 블록 하나를 실행해요.', 'info');
    render();
    return;
  }
  shown++;
  if (shown >= trace.steps.length) { finish(); return; }
  const s = trace.steps[shown - 1];
  say(`${s.index + 1}번째 블록: ${COMMANDS[s.cmd].label} 한 칸${s.star ? ' — 별을 모았어요!' : ''}`, 'info');
  render();
}

/* ---------- 성공 창 ---------- */
function showCleared(stars, msg) {
  const last = level.number === levelSet.levels.length;
  $('rating').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
  $('cleared-h').textContent = last ? '모든 단계를 끝냈어요!' : `${level.number}단계 성공!`;
  $('cleared-msg').textContent = msg;
  $('next').hidden = last;
  $('cleared').hidden = false;
  $('cleared-h').focus();
}

function hideCleared() {
  $('cleared').hidden = true;
}

/* ---------- 화면 바꾸기 ---------- */
function show(name) {
  for (const [k, el] of Object.entries(screens)) el.hidden = k !== name;
  if (view3d) { if (name === 'play') view3d.start(); else view3d.stop(); }
}

// 누구랑 갈까요: 말랑 친구 고르기(이 기기에만 기억해요)
const PAL_KEY = 'robot-maze-pal';
let who = (() => { try { return friendById(box.getItem(PAL_KEY))?.id; } catch { return ''; } })() || randomFriend('robot-maze').id;
function renderPals() {
  $('pals').replaceChildren(...FRIENDS.map((f) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pal'; b.innerHTML = friendSvg(f, { mood: f.id === who ? 'cheer' : 'smile', size: 64, label: false }); b.setAttribute('aria-label', `${f.name} (${f.animal})`); b.setAttribute('aria-pressed', f.id === who);
    b.onclick = () => { who = f.id; try { box.setItem(PAL_KEY, who); } catch { /* 이번만 */ } const x = $('pals').scrollLeft; renderPals(); $('pals').scrollLeft = x; }; return b;
  }));
}
function renderLevels() {
  const box = $('levels');
  const btns = levelSet.levels.map((lv) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'level';
    const got = progress[progressKey(lv.number)] || 0;
    if (got) b.classList.add('done');
    const title = document.createElement('b');
    title.textContent = `${lv.number}단계`;
    const sub = document.createElement('span');
    sub.textContent = got ? `${lv.name} ${'★'.repeat(got)}` : lv.name;
    b.append(title, sub);
    b.setAttribute('aria-label', `${lv.number}단계 ${lv.name}${got ? `, 별 ${got}개 받음` : ''}`);
    b.addEventListener('click', () => openLevel(lv.number));
    return b;
  });
  // 묶음이 있으면(같이 해 봐요 · 혼자 해 봐요) 묶음 이름을 위에 붙여요
  box.replaceChildren(...btns.flatMap((b, i) => {
    const g = levelSet.levels[i].group; if (!g || g === levelSet.levels[i - 1]?.group) return [b];
    const h = document.createElement('h3'); h.className = 'group'; h.textContent = g; return [h, b];
  }));
}

function openLevel(n) {
  hideCleared();
  ar?.open();
  shownStars = 0;
  level = levelSet.levels[n - 1];
  program = [];
  resetRun();
  $('level-h').textContent = `${level.number}단계 · ${level.name}`;
  $('tip').textContent = level.tip || '별을 모두 모으고 깃발에 가요.';
  buildBoard();
  say('');
  render();
  show('play');
  fitStage();
  document.querySelector('.cmd').focus({ preventScroll: true });
}

function toStart() {
  resetRun();
  hideCleared();
  renderLevels();
  show('start');
  const btn = level && document.querySelectorAll('.level')[level.number - 1];
  (btn || document.querySelector('.level'))?.focus();
}

/* ---------- 연결 ---------- */
for (const b of document.querySelectorAll('.cmd')) {
  b.addEventListener('click', () => addBlock(b.dataset.cmd));
}
$('run').addEventListener('click', run);
$('step').addEventListener('click', step);
$('undo').addEventListener('click', () => { if (program.length) removeAt(program.length - 1); });
$('clear').addEventListener('click', () => {
  if (mode === 'run') return;
  resetRun();
  program = [];
  say('');
  render();
  document.querySelector('.cmd').focus();
});
$('to-start').addEventListener('click', toStart);
$('retry').addEventListener('click', () => openLevel(level.number));
$('next').addEventListener('click', () => openLevel(Math.min(level.number + 1, levelSet.levels.length)));

// 키보드: 화살표 키로 블록 놓기, Backspace 로 하나 빼기, Enter 는 버튼 그대로
document.addEventListener('keydown', (e) => {
  if (screens.play.hidden || !$('cleared').hidden || e.altKey || e.ctrlKey || e.metaKey) return;
  const map = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
  if (map[e.key]) { e.preventDefault(); addBlock(map[e.key]); }
  else if (e.key === 'Backspace' && program.length) { e.preventDefault(); removeAt(program.length - 1); }
});

await loadSet();
$('title').textContent = levelSet.title;
document.title = levelSet.title;
renderPals();
renderLevels();
show('start');
window.__game = { get level() { return level; }, get view() { return view3d; }, get ar() { return ar; } };   // 화면 시험용
