// 화면 연결: 주제 고르기 → 단계 고르기 → 카드 판 → 끝 화면 (주소에 ?set= 이 있으면 문제표로 쉬움/보통)
import {
  DIFFICULTY, validateCardSet, pickPairs, MatchGame, formatTime, summaryLine, safeSetName, starsFor,
} from './game.js';
import { hasWebGL } from '../../../hub/3d/stage.js';
import { Arena } from '../../../hub/3d/arena.js';
import { SnowView } from './view3d.js';
import { MAKES, RULES, makePairs, stageName, cardCount, columns, picsOf } from './stages.js';
import { setPics, loadPics, faceCanvas } from './faces.js';

// 문제표 파일을 못 읽을 때(예: 파일을 더블클릭해서 열었을 때) 쓰는 기본 카드
const FALLBACK = {
  title: '눈송이 짝 맞추기',
  pairs: [
    { a: '눈송이', b: '❄️', bLabel: '눈송이 그림', type: '겨울' },
    { a: '눈사람', b: '☃️', bLabel: '눈사람 그림', type: '겨울' },
    { a: '장갑', b: '🧤', bLabel: '장갑 그림', type: '겨울' },
    { a: '목도리', b: '🧣', bLabel: '목도리 그림', type: '겨울' },
    { a: '썰매', b: '🛷', bLabel: '썰매 그림', type: '겨울' },
    { a: '스케이트', b: '⛸️', bLabel: '스케이트 그림', type: '겨울' },
    { a: '순차', b: '차례대로 한 줄씩 실행', type: '코딩' },
    { a: '반복', b: '같은 일을 여러 번', type: '코딩' },
  ],
};

const MISS_DELAY = 1000;
const $ = (id) => document.getElementById(id);
// 3D 카드 판(안 되는 기기는 평면 카드 그대로)
let view = null;
try { if (!new URLSearchParams(location.search).has('flat') && hasWebGL()) view = new SnowView($('snow3d')); } catch (e) { console.warn('3D를 못 켜서 평면으로 해요', e); }
let ar = null;   // 화면 가득 무대 틀
if (view) {
  $('snow3d').hidden = false; $('board').parentElement.classList.add('in3d');
  ar = new Arena($('play'), $('snow3d'), { stop: toStart });
  const again = document.createElement('button'); again.type = 'button'; again.textContent = '다시 하기'; again.addEventListener('click', newGame); ar.btns.prepend(again);
  addEventListener('resize', turnScreen);
}
let combo = 0;
/** 태블릿을 돌리면 카드 줄 수를 다시 맞춰요 */
function turnScreen() { if (game && !$('play').hidden && view.C !== columns(game.cards.length, innerWidth > innerHeight)) { view.build(game.cards, buttons, theme || {}); buttons.forEach((_, i) => paint(i)); } fitStage(); }
function fitStage() {
  if (!ar || $('play').hidden) return; const W = innerWidth, H = innerHeight, b = ar.btns.getBoundingClientRect(), low = H < 480 && W > H;
  const L = ar.left.getBoundingClientRect().right + 4, side0 = view.shape * (H - (low ? 60 : 76)), wide = W > H && (view.C > 4 || side0 > W - 2 * L); $('play').classList.toggle('wide', wide);
  const side = wide ? { l: L, r: Math.max(8, W - ar.right.getBoundingClientRect().left + 4) } : { l: 0, r: 0 };
  view.calm = ar.calm; view.pad = W > H ? { ...side, t: low ? b.bottom + 4 : wide ? 62 : 6, b: low ? (wide ? 48 : 6) : H - b.top } : { l: 0, r: 0, t: ar.left.getBoundingClientRect().bottom + 6, b: H - b.top };
}
const screens = { start: $('start'), stages: $('stages'), play: $('play'), win: $('win') };

let themes = [], theme = null, stageNo = 0;   // 고른 주제와 단계(0부터) · 문제표로 놀 때는 theme이 null
let peeking = false;
const setMode = new URLSearchParams(location.search).has('set');
let cardSet = validateCardSet(FALLBACK).set;
let level = 'normal';
let game = null;
let buttons = [];
let missTimer = 0;
let tick = 0;
let startedAt = 0;
let elapsed = 0;

function show(name) {
  for (const [k, el] of Object.entries(screens)) el.hidden = k !== name;
  if (view) { if (name === 'play') view.start(); else view.stop(); }
}

function notice(text) {
  const el = $('notice');
  el.textContent = text;
  el.hidden = !text;
}

async function loadSet() {
  const param = new URLSearchParams(location.search).get('set');
  const name = param === null ? 'cards' : safeSetName(param);
  if (!name) {
    notice('문제표 이름이 올바르지 않아서 기본 카드로 할게요.');
    return;
  }
  try {
    const res = await fetch(`./data/${name}.json`, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const r = validateCardSet(await res.json());
    if (!r.ok) {
      notice(`문제표(${name}.json)에 고칠 곳이 있어 기본 카드로 할게요: ${r.errors[0]}`);
      return;
    }
    cardSet = r.set;
  } catch {
    notice(`문제표(${name}.json)를 불러오지 못해서 기본 카드로 할게요.`);
  }
}

function applyTitle() {
  $('title').textContent = cardSet.title;
  document.title = cardSet.title;
  const n = cardSet.pairs.length;
  for (const btn of document.querySelectorAll('.level')) {
    const want = DIFFICULTY[btn.dataset.level].pairs;
    const real = Math.min(want, n);
    btn.querySelector('span').textContent = `${real}쌍 · 카드 ${real * 2}장`;
  }
}

function stopClock() {
  cancelAnimationFrame(tick);
  tick = 0;
}

function runClock() {
  elapsed = (performance.now() - startedAt) / 1000;
  $('time').textContent = formatTime(elapsed);
  if (ar) ar.time(formatTime(elapsed));
  tick = requestAnimationFrame(runClock);
}

function updateHud() {
  if (ar) { view.calm = ar.calm; ar.goal(theme ? `${theme.name} ${stageNo + 1}단계` : `${game.pairCount}쌍 찾기`); ar.rows([['찾은 짝', `${game.matched}/${game.pairCount}`, true], ['시도', `${game.moves}번`]]); ar.time(formatTime(elapsed)); ar.rest(combo > 1 ? `${combo}번 연속` : ''); }
  $('moves').textContent = game.moves;
  $('found').textContent = `${game.matched}/${game.pairCount}`;
}

function cardName(card) {
  if (card.matched) return `${card.label}, 짝 찾음`;
  if (card.faceUp || peeking) return `${card.label}, 뒤집힘`;
  if (card.ice) return `카드 ${card.index + 1}, 얼음에 덮여 있음`;
  return `카드 ${card.index + 1}, 덮여 있음`;
}

function paint(i) {
  const card = game.cards[i];
  const btn = buttons[i];
  const up = card.faceUp || card.matched || peeking;
  btn.classList.toggle('up', up); btn.classList.toggle('ice', card.ice);
  btn.classList.toggle('matched', card.matched);
  btn.setAttribute('aria-label', cardName(card));
  btn.setAttribute('aria-disabled', String(card.matched));
  if (view) view.flip(i, up, card.matched);
}

let loading = 0;
async function newGame() {
  const id = ++loading;
  clearTimeout(missTimer);
  stopClock();
  elapsed = 0; peeking = false;
  const s = theme?.stages[stageNo];
  const g = s ? new MatchGame(makePairs(theme, s), Math.random, { size: MAKES[s.make].size || 2, rule: s.rule || '' }) : new MatchGame(pickPairs(cardSet.pairs, DIFFICULTY[level].pairs));
  for (const c of g.cards) c.face ||= { k: 'word', t: c.text };
  await Promise.all([loadPics([...picsOf(g.cards), ...(g.rule === 'ice' ? ['얼음'] : [])]), document.fonts?.load('40px Jua', '눈송이').catch(() => {})]);
  if (id !== loading) return;   // 그림을 받는 사이에 다른 단계를 골랐어요
  game = g;
  const board = $('board');
  board.replaceChildren();
  board.dataset.count = String(game.cards.length);
  combo = 0;
  if (ar) ar.open();
  buttons = game.cards.map((card, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'card';
    btn.dataset.index = String(i);
    const face = document.createElement('span');
    face.className = 'face';
    if (!view) face.append(faceCanvas(card.face, 0.8));
    face.setAttribute('aria-hidden', 'true');
    const back = document.createElement('span');
    back.className = 'back';
    back.textContent = card.ice ? '🧊' : '❄';
    back.setAttribute('aria-hidden', 'true');
    btn.append(back, face);
    btn.addEventListener('click', () => onFlip(i));
    board.append(btn);
    return btn;
  });
  show('play');
  if (view) view.build(game.cards, buttons, theme || {});
  buttons.forEach((_, i) => paint(i));
  $('time').textContent = '0:00';
  $('live').textContent = '';
  updateHud();
  fitStage();
  const how = s ? MAKES[s.make].how : '카드를 두 장씩 뒤집어요';
  if (ar) { ar.shout('시작!', '#8CFFB0'); ar.say(how, '#FFD23D', 3200); } else $('live').textContent = how;
  if (game.rule === 'peek') {
    const run = ar?.run; peeking = true; buttons.forEach((_, i) => paint(i));
    await new Promise((r) => setTimeout(r, 2600 + game.cards.length * 130));
    if (id !== loading || (ar && run !== ar.run)) return;
    peeking = false; buttons.forEach((_, i) => paint(i)); ar?.say('이제 짝을 찾아요!', '#5BC46C', 1300);
  } else if (game.rule && ar) setTimeout(() => { if (id === loading && !game.started) ar.say(`${RULES[game.rule].name}: ${RULES[game.rule].how}`, '#8FD6E8', 3000); }, 3300);
  buttons[0]?.focus({ preventScroll: true });
}

function onFlip(i) {
  if (peeking) return;
  const wasStarted = game.started;
  const r = game.flip(i);
  if (r.type === 'ignored') return;
  if (r.type === 'frozen') { $('live').textContent = '얼어 있어요. 다른 짝을 찾으면 녹아요.'; ar?.say('꽁꽁! 다른 짝을 찾으면 녹아요', '#8FD6E8', 1200); view?.miss(i); return; }
  clearTimeout(missTimer);
  if (!wasStarted) {
    startedAt = performance.now();
    runClock();
  }
  for (const k of r.hidden) paint(k);
  if (windNow) { const w = windNow; windNow = null; blow(w); }
  paint(i);
  if (view) view.puff(i);
  if (r.type === 'miss') combo = 0; else if (r.type !== 'flip') combo++;
  updateHud();
  const card = game.cards[i];
  if (r.type === 'flip') {
    $('live').textContent = card.label;
    if (r.good) ar?.say('맞아요! 한 장 더 찾아요', '#5BC46C', 1100);
  } else if (r.type === 'miss') {
    $('live').textContent = `${card.label}. 짝이 아니에요.`;
    ar?.say('짝이 아니에요. 자리를 기억해요!', '#E0412F', 1100);
    r.pair.forEach((k) => { buttons[k].classList.add('miss'); if (view) view.miss(k); });
    windNow = r.wind;
    missTimer = setTimeout(() => {
      windNow = null;
      const hidden = game.hideMiss();
      hidden.forEach((k) => { buttons[k].classList.remove('miss'); paint(k); });
      if (r.wind) blow(r.wind);
    }, MISS_DELAY);
  } else {
    r.pair.forEach((k) => paint(k));
    for (const k of r.thaw || []) { buttons[k].querySelector('.back').textContent = '❄'; paint(k); view?.thaw(k); }
    $('live').textContent = `${card.label}. 짝을 찾았어요!`;
    if (ar && r.type !== 'win') { ar.flash('#FFD23D'); ar.say(combo > 1 ? `${combo}번 연속! 대단해요` : '짝을 찾았어요!', '#5BC46C', 1200); }
  }
  for (const k of r.hidden) buttons[k].classList.remove('miss');
  if (r.type === 'win') finish();
}

let windNow = null;   // 덮기 전에 다음 카드를 빨리 눌러도 눈바람이 빠지지 않게
function blow([i, j]) {
  const a = game.cards[i], b = game.cards[j]; if ([a, b].some((c) => c.faceUp || c.matched)) return;   // 그 사이에 연 카드는 그대로
  if (view) view.swap(i, j); else { const m = document.createComment(''); buttons[i].before(m); buttons[j].before(buttons[i]); m.replaceWith(buttons[j]); }
  $('live').textContent = '눈바람이 불어 카드 두 장이 자리를 바꿨어요.'; ar?.say('휘잉! 카드 두 장이 자리를 바꿨어요', '#8FD6E8', 1500);
}

function finish() {
  stopClock();
  elapsed = (performance.now() - startedAt) / 1000;
  $('time').textContent = formatTime(elapsed);
  $('summary').textContent = summaryLine(game.pairCount, game.moves, elapsed);
  const got = starsFor(game.pairCount, game.moves); $('stars').textContent = '★'.repeat(got) + '☆'.repeat(3 - got); $('stars').setAttribute('aria-label', `별 ${got}개`);
  if (theme) keepStars(theme.id, stageNo, got);
  const n = theme && nextStage(); $('next').hidden = !theme; if (n) $('next').textContent = n.theme === theme ? '다음 단계' : `다음 주제: ${n.theme.name}`;
  $('to-start').textContent = $('change').textContent = theme ? '단계 고르기' : '난이도 바꾸기';
  const run = ar?.run;
  if (view) { view.win(); $('play').classList.add('won'); ar.shout('다 찾았다!'); }
  setTimeout(() => {
    if (!game.cards.every((c) => c.matched) || (ar && run !== ar.run)) return;
    ar?.close();
    show('win');
    $('win-h').focus();
  }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : view ? 2600 : 600);
}

// 별은 이번에 놀 때만 기억해요(같이 쓰는 태블릿이라 창을 닫으면 지워져요)
const starBox = () => { try { return JSON.parse(sessionStorage.getItem('snow-stars') || '{}'); } catch { return {}; } };
function keepStars(id, i, n) { const b = starBox(), k = `${id}.${i}`; b[k] = Math.max(b[k] || 0, n); try { sessionStorage.setItem('snow-stars', JSON.stringify(b)); } catch { /* 저장을 못 해도 놀이는 돼요 */ } }
function nextStage() { if (stageNo + 1 < theme.stages.length) return { theme, no: stageNo + 1 }; return { theme: themes[(themes.indexOf(theme) + 1) % themes.length], no: 0 }; }
const el = (tag, cls, text = '') => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };

function toStart() {
  clearTimeout(missTimer);
  stopClock(); loading++; peeking = false;
  if (theme) { showStages(theme); $('stage-list').children[stageNo]?.focus(); return; }
  show('start');
  document.querySelector(`.level[data-level="${level}"]`)?.focus();
}

function showThemes() {
  const box = starBox(); theme = null;
  $('themes').replaceChildren(...themes.map((t) => { const b = el('button', 'theme'); b.type = 'button'; b.dataset.id = t.id; const im = el('img', ''); im.src = `./img/t-${t.id}.jpg`; im.alt = ''; im.width = 480; im.height = 300; const n = t.stages.reduce((a, _, i) => a + (box[`${t.id}.${i}`] || 0), 0); b.append(im, el('b', '', t.name), el('span', '', n ? `★ ${n} / ${t.stages.length * 3}` : `놀이 ${t.stages.length}가지`)); b.addEventListener('click', () => { showStages(t); $('stages-h').focus(); }); return b; }));
  show('start');
}

async function showStages(t) {
  theme = t; const box = starBox(); $('stages-h').textContent = t.name;
  const demo = t.stages.map((s) => makePairs(t, s)[0].cards);
  const list = t.stages.map((s, i) => { const b = el('button', 'stage'); b.type = 'button'; const pic = el('span', 'demo'); pic.setAttribute('aria-hidden', 'true'); const st = box[`${t.id}.${i}`] || 0; const line = el('span', 'info', `카드 ${cardCount(s)}장`); if (s.rule) line.append(el('i', '', RULES[s.rule].name)); if (st) { const q = el('em', '', '★'.repeat(st)); q.setAttribute('aria-label', `별 ${st}개`); line.append(q); } b.append(pic, el('b', '', `${i + 1}. ${stageName(s)}`), line); b.addEventListener('click', () => { stageNo = i; newGame(); }); return b; });
  $('stage-list').replaceChildren(...list); show('stages');
  await Promise.all([loadPics(picsOf(demo.flat())), document.fonts?.load('40px Jua', '눈송이').catch(() => {})]);
  list.forEach((b, i) => b.firstChild.append(...demo[i].map((c) => faceCanvas(c.face, 0.6))));
}

for (const btn of document.querySelectorAll('.level')) {
  btn.addEventListener('click', () => {
    level = btn.dataset.level;
    newGame();
  });
}
$('restart').addEventListener('click', newGame);
$('again').addEventListener('click', newGame);
$('next').addEventListener('click', () => { const n = nextStage(); theme = n.theme; stageNo = n.no; newGame(); });
$('change').addEventListener('click', toStart);
$('to-start').addEventListener('click', toStart);
$('to-themes').addEventListener('click', showThemes);

async function loadThemes() {
  const get = async (f) => { const r = await fetch(`./data/${f}.json`, { cache: 'no-cache' }); if (!r.ok) throw new Error(f); return r.json(); };
  const [t, p] = await Promise.all([get('themes'), get('pics')]); setPics(p); themes = t.themes;
}
let ready = false;
if (!setMode) try { await loadThemes(); ready = true; } catch { notice('놀이 목록을 불러오지 못해서 기본 카드로 할게요.'); }
if (ready) {
  showThemes();
  // 선생님이 한 단계만 바로 열 때: ?t=animals&s=3
  const q = new URLSearchParams(location.search), t = themes.find((x) => x.id === q.get('t')), s = Number(q.get('s'));
  if (t) { showStages(t); if (t.stages[s - 1]) { stageNo = s - 1; newGame(); } }
} else {
  $('themes').hidden = true; $('levels').hidden = false; $('start-h').textContent = '같은 짝 카드 두 장을 찾아요'; $('how').textContent = '카드를 두 장씩 뒤집어 보세요. 낱말과 그림, 코딩 낱말과 뜻이 짝이에요.';
  await loadSet();
  applyTitle();
  show('start');
}
window.__game = { get game() { return game; }, get view() { return view; }, get ar() { return ar; }, get peeking() { return peeking; } };   // 화면 시험용
