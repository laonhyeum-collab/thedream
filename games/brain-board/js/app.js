// 두뇌 보드게임 대결 — 화면
import {
  SUBJECTS, CELL_INFO, BOARD, GOAL, QUESTION_TIME_S, MEMORY_SHOW_MS, REFLEX,
  BoardGame, QuestionDeck, validateQuestionFile, safeSetName, subjectFor, cellGrid,
  makeMemory, makeReflex, judgeReflex, reflexPassed, makeThink,
} from './board.js';
import { hasWebGL } from '../../../hub/3d/stage.js';
import { Arena } from '../../../hub/3d/arena.js';
import { BoardView, ROLL_MS, HOP_MS } from './view3d.js';

const $ = (id) => document.getElementById(id);
const el = {
  setup: $('setup'), play: $('play'), end: $('end'), notice: $('notice'),
  teamCount: $('team-count'), subjects: $('subjects'), setTitle: $('set-title'), go: $('go'),
  turn: $('turn'), round: $('round'), quit: $('quit'), board: $('board'), teams: $('teams'),
  dice: $('dice'), diceFace: $('dice-face'), diceMsg: $('dice-msg'),
  overlay: $('overlay'), chTag: $('ch-tag'), chTitle: $('ch-title'), chBody: $('ch-body'), chResult: $('ch-result'), chNext: $('ch-next'),
  endH: $('end-h'), result: $('result'), again: $('again'), toSetup: $('to-setup'),
};

// 3D 말판(안 되는 기기는 평면 말판 그대로)
let view = null;
try { if (!new URLSearchParams(location.search).has('flat') && hasWebGL()) view = new BoardView($('board3d')); } catch (e) { console.warn('3D를 못 켜서 평면으로 해요', e); }
if (view) { $('board3d').hidden = false; el.board.classList.add('only-label'); $('board3d').addEventListener('click', () => rollDice()); }
let ar = null;   // 화면 가득 무대 틀
if (view) {
  ar = new Arena(el.play, $('board3d'), { stop: () => el.quit.click() });
  el.play.append(el.overlay);   // 큰 화면에서도 도전 창이 보이게
  view.onDice = (n) => { ar.shout(`${n}칸!`); };
  addEventListener('resize', fitStage);
}
/** 아래 주사위와 위 이름표 자리를 빼고 말판을 보여 줘요 */
function fitStage() {
  if (!ar || el.play.hidden) return;
  const W = innerWidth, H = innerHeight, wide = W > H, l = ar.left.getBoundingClientRect(), d = el.dice.getBoundingClientRect(), b = ar.btns.getBoundingClientRect();
  view.pad = wide ? { l: l.right, r: W - d.left, t: H < 480 ? b.bottom : 0, b: H < 480 ? 0 : H - b.top } : { l: 0, r: 0, t: l.bottom, b: H - Math.min(d.top, el.diceMsg.getBoundingClientRect().top) };
}
const DICE = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
let questionFile = null;
let teamCount = 4;
let enabled = SUBJECTS.slice();
let game = null;
let deck = null;
let timers = [];
let keyHandler = null;

const wait = (ms) => new Promise((r) => { timers.push(setTimeout(r, ms)); });
function clearTimers() { timers.forEach(clearTimeout); timers = []; }
function show(section) { for (const s of [el.setup, el.play, el.end]) s.hidden = s !== section; if (view) { if (section === el.play) view.start(); else view.stop(); } }
function notice(msg) { el.notice.textContent = msg; el.notice.hidden = !msg; }
function h(tag, attrs = {}, text) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') n.className = v; else if (k === 'style') n.style.cssText = v; else n.setAttribute(k, v);
  }
  if (text !== undefined) n.textContent = text;
  return n;
}

// ── 준비 ──
async function loadQuestions() {
  const param = new URLSearchParams(location.search).get('set');
  const name = safeSetName(param || '') || 'upper';
  if (param && name !== param.replace(/\.json$/i, '')) notice('문제 파일 이름이 올바르지 않아 기본 문제(고학년)를 써요.');
  const tryLoad = async (n) => {
    const res = await fetch(`./data/${n}.json`, { cache: 'no-store' });
    if (!res.ok) throw new Error(String(res.status));
    return validateQuestionFile(await res.json());
  };
  try {
    const r = await tryLoad(name);
    if (!r.data) throw new Error(r.errors.join(' '));
    if (r.errors.length) notice(`문제 파일에서 고칠 곳: ${r.errors.slice(0, 2).join(' / ')}`);
    return r.data;
  } catch (e) {
    if (name !== 'upper') {
      notice(`'${name}' 문제 파일을 열지 못해 기본 문제(고학년)를 써요.`);
      return (await tryLoad('upper')).data;
    }
    notice('문제 파일을 열지 못했어요. 기억력·순발력·인지력 칸만으로 놀아요.');
    return { title: '문제 없음', questions: [] };
  }
}

function renderSubjects() {
  el.subjects.textContent = '';
  for (const s of SUBJECTS) {
    const count = questionFile.questions.filter((q) => q.subject === s).length;
    const b = h('button', { type: 'button', class: 'pill', 'aria-pressed': String(enabled.includes(s)) }, `${CELL_INFO[s].icon} ${s} ${count}문제`);
    if (!count) b.disabled = true;
    b.addEventListener('click', () => {
      if (enabled.includes(s)) {
        if (enabled.length === 1) { notice('과목을 하나는 켜 두어야 해요.'); return; }
        enabled = enabled.filter((x) => x !== s);
      } else enabled = SUBJECTS.filter((x) => x === s || enabled.includes(x));
      renderSubjects();
    });
    el.subjects.append(b);
  }
}

el.teamCount.addEventListener('click', (e) => {
  const b = e.target.closest('[data-n]');
  if (!b) return;
  teamCount = Number(b.dataset.n);
  for (const x of el.teamCount.children) x.setAttribute('aria-pressed', String(x === b));
});

// ── 말판 ──
function renderBoard() {
  el.board.textContent = '';
  BOARD.forEach((type, i) => {
    const { row, col } = cellGrid(i);
    const info = CELL_INFO[type];
    const li = h('li', { class: `cell t-${type}`, style: `grid-row:${row + 1};grid-column:${col + 1}`, 'data-i': String(i) });
    li.append(h('span', { class: 'no' }, String(i)), h('span', { class: 'ic', 'aria-hidden': 'true' }, info.icon), h('span', { class: 'nm' }, info.name), h('span', { class: 'tokens' }));
    el.board.append(li);
  });
  renderTokens();
}

function renderTokens() {
  if (view) view.sync(game.teams, game.teams.indexOf(game.current));
  for (const li of el.board.children) {
    const i = Number(li.dataset.i);
    const here = game.teams.filter((t) => t.pos === i);
    const box = li.querySelector('.tokens');
    box.textContent = here.map((t) => t.token).join('');
    li.classList.toggle('here', game.current.pos === i);
    li.setAttribute('aria-label', `${i}번 칸 ${CELL_INFO[BOARD[i]].name}${here.length ? ` · ${here.map((t) => t.name).join(', ')}` : ''}`);
  }
}

function renderTeams() {
  el.teams.textContent = '';
  game.teams.forEach((t) => {
    const li = h('li', { style: `border-left-color:${t.color}` });
    if (t === game.current) li.classList.add('now');
    li.append(h('span', {}, `${t.token} ${t.name}`), h('span', {}, `${t.pos}칸 · 성공 ${t.right}`));
    el.teams.append(li);
  });
  const t = game.current;
  if (ar) { ar.goal(`${t.token} ${t.name} 차례`); ar.rows(game.teams.map((x) => [`${x.token} ${x.name}`, x.pos === GOAL ? '도착' : `${x.pos}칸`, x === t])); ar.time(`${game.rounds}바퀴째`); view.calm = ar.calm; fitStage(); }
  el.turn.textContent = '';
  el.turn.append(h('span', { class: 'dot', style: `background:${t.color}` }), document.createTextNode(`${t.name} 차례`));
  el.round.textContent = `${game.rounds}바퀴째`;
}

function renderAll() { renderTokens(); renderTeams(); }

function newGame() {
  clearTimers();
  game = new BoardGame({ teams: teamCount });
  deck = new QuestionDeck(questionFile.questions);
  ar?.open();
  show(el.play);
  if (view) view.build(game.teams);
  renderBoard();
  renderTeams();
  if (ar) ar.shout('출발!');
  el.diceFace.textContent = '🎲';
  el.diceMsg.textContent = '주사위를 눌러요';
  el.dice.disabled = false;
  el.dice.focus();
}

// ── 주사위 ──
async function rollDice() {
  if (el.dice.disabled || el.play.hidden) return;
  const g0 = game;
  if (view) view.calm = ar.calm;
  el.dice.disabled = true;
  el.dice.classList.add('rolling');
  const steps = game.roll();
  if (view) { el.diceMsg.textContent = '데굴데굴…'; view.roll(steps); }
  for (let k = 0; k < (view ? 14 : 7); k += 1) { el.diceFace.textContent = DICE[Math.floor(Math.random() * 6)]; await wait(90); }
  if (view) { el.dice.classList.remove('rolling'); el.diceFace.textContent = DICE[steps - 1]; await wait(ROLL_MS - 1260); }
  el.dice.classList.remove('rolling');
  el.diceFace.textContent = DICE[steps - 1];
  el.diceMsg.textContent = `${steps}칸 앞으로!`;
  if (view) view.mode = 'walk';
  const t = game.current;
  const target = Math.min(GOAL, t.pos + steps);
  // 한 칸씩 걸어가는 모습
  const start = t.pos;
  for (let p = start + 1; p <= target; p += 1) { t.pos = p; renderTokens(); await wait(view ? HOP_MS : 220); }
  t.pos = start;
  const moved = game.move(steps);
  renderAll();
  if (moved.finished) { if (view) await celebrate(t); else await wait(500); if (game === g0) finish(); return; }
  await wait(350);
  if (view) view.mode = 'all';
  startCell(moved.cell, moved.to);
}

/** 도착! 이긴 팀 아이가 환호하고 색종이가 쏟아져요 */
async function celebrate(t) {
  view.calm = ar.calm; el.play.classList.add('won'); view.win(game.teams.indexOf(t)); ar.shout(`${t.name} 우승!`); ar.flash('#FFD23D');
  await wait(ar.calm ? 2200 : 3800);
}

// ── 도전 ──
function openChallenge(tag, title) {
  el.overlay.hidden = false;
  el.chTag.textContent = `${game.current.token} ${game.current.name} · ${tag}`;
  el.chTitle.textContent = title;
  el.chBody.textContent = '';
  el.chResult.textContent = '';
  el.chResult.className = 'ch-result';
  el.chNext.hidden = true;
  el.chTitle.focus();
}

function done(success, msg) {
  clearTimers();
  if (keyHandler) { document.removeEventListener('keydown', keyHandler); keyHandler = null; }
  const r = game.resolve(success);
  el.chResult.className = `ch-result ${success ? 'ok' : 'no'}`;
  el.chResult.textContent = success ? `⭕ 성공! ${r.bonus ? '한 칸 더 앞으로' : ''}` : `❌ 아쉬워요${msg ? ` · ${msg}` : ''}`;
  renderAll();
  if (view) { view.cheer(game.teams.indexOf(game.current), success); ar.flash(success ? '#5BC46C' : '#E0A08A'); }
  el.chNext.textContent = r.finished ? '결과 보기 🏁' : '다음 팀';
  el.chNext.hidden = false;
  el.chNext.focus();
}

function choiceButtons(choices, answer, onPick) {
  const box = h('div', { class: 'choices' });
  const btns = choices.map((c, i) => {
    const b = h('button', { type: 'button', class: 'choice' }, `${i + 1}. ${c}`);
    b.addEventListener('click', () => {
      btns.forEach((x) => { x.disabled = true; });
      btns[answer].classList.add('correct');
      if (i !== answer) b.classList.add('wrong');
      onPick(i === answer);
    });
    box.append(b);
    return b;
  });
  return { box, btns };
}

function startCell(type, index) {
  if (type === 'bonus') {
    el.diceMsg.textContent = '⭐ 한 번 더 굴려요!';
    el.dice.disabled = false;
    el.dice.focus();
    return;
  }
  if (type === 'memory') return memoryChallenge();
  if (type === 'reflex') return reflexChallenge();
  if (type === 'think') return thinkChallenge();
  const subject = subjectFor(type, enabled, index);
  if (!subject || !deck.has(subject)) return thinkChallenge();
  return quizChallenge(subject);
}

function quizChallenge(subject) {
  const q = deck.draw(subject);
  openChallenge(`${CELL_INFO[subject].icon} ${subject}${q.grade ? ` · ${q.grade}학년` : ''}`, q.q);
  const timer = h('p', { class: 'timer' }, `⏱ ${QUESTION_TIME_S}초`);
  const explain = h('p', { class: 'explain' });
  let left = QUESTION_TIME_S;
  const { box, btns } = choiceButtons(q.choices, q.answer, (ok) => {
    explain.textContent = q.explain;
    done(ok);
  });
  el.chBody.append(timer, box, explain);
  const tick = () => {
    left -= 1;
    timer.textContent = `⏱ ${left}초`;
    timer.classList.toggle('low', left <= 5);
    if (left <= 0) {
      btns.forEach((x) => { x.disabled = true; });
      btns[q.answer].classList.add('correct');
      explain.textContent = q.explain;
      done(false, '시간이 끝났어요');
      return;
    }
    timers.push(setTimeout(tick, 1000));
  };
  timers.push(setTimeout(tick, 1000));
}

async function memoryChallenge() {
  const m = makeMemory();
  openChallenge('🧠 기억력', '그림을 잘 기억하세요! (3초)');
  const pics = h('div', { class: 'pics', 'aria-label': '기억할 그림' });
  m.shown.forEach((p) => pics.append(h('span', {}, p)));
  const count = h('p', { class: 'timer' }, '3');
  el.chBody.append(pics, count);
  for (let s = MEMORY_SHOW_MS / 1000; s > 0; s -= 1) { count.textContent = `${s}`; await wait(1000); }
  el.chTitle.textContent = m.ask;
  el.chBody.textContent = '';
  if (m.variant === 'missing') {
    const rest = h('div', { class: 'pics', 'aria-label': '남은 그림' });
    m.rest.forEach((p) => rest.append(h('span', {}, p)));
    el.chBody.append(rest);
  } else {
    el.chBody.append(h('div', { class: 'pics', 'aria-hidden': 'true' }, m.shown.map(() => '❔').join(' ')));
  }
  const { box } = choiceButtons(m.choices, m.answer, (ok) => {
    const again = h('div', { class: 'pics' });
    m.shown.forEach((p) => again.append(h('span', {}, p)));
    el.chBody.append(h('p', { class: 'explain' }, '정답 그림 순서'), again);
    done(ok);
  });
  el.chBody.append(box);
}

async function reflexChallenge() {
  const rx = makeReflex();
  openChallenge('⚡ 순발력', '팀 대표 한 명이 나와요! 초록 불엔 탭, 빨간 불엔 멈춤');
  const marks = h('p', { class: 'marks', 'aria-live': 'polite' });
  const sig = h('button', { type: 'button', class: 'signal', 'aria-label': '신호 탭하기' }, '준비되면 눌러요');
  el.chBody.append(h('p', { class: 'muted' }, `신호 ${REFLEX.rounds}번 중 ${REFLEX.needed}번 맞히면 성공 · 스페이스 키도 돼요`), sig, marks);
  let state = 'ready'; let shownAt = 0; let tapped = null; let resolveRound = null;
  const press = () => {
    if (state === 'ready') { state = 'go'; resolveRound && resolveRound(); return; }
    if (state === 'wait') { tapped = 'early'; resolveRound && resolveRound(); return; }
    if (state === 'show' && tapped === null) { tapped = performance.now() - shownAt; resolveRound && resolveRound(); }
  };
  sig.addEventListener('pointerdown', (e) => { e.preventDefault(); press(); });
  sig.addEventListener('click', (e) => { if (e.detail === 0) press(); }); // 키보드 Enter
  keyHandler = (e) => { if (e.code === 'Space') { e.preventDefault(); press(); } };
  document.addEventListener('keydown', keyHandler);
  sig.focus();
  await new Promise((r) => { resolveRound = r; });
  const results = [];
  for (const round of rx.rounds) {
    tapped = null;
    state = 'wait'; sig.className = 'signal'; sig.textContent = '기다려요…';
    await Promise.race([wait(round.waitMs), new Promise((r) => { resolveRound = r; })]);
    let ok;
    if (tapped === 'early') {
      ok = false; sig.textContent = '너무 빨라요!';
    } else {
      state = 'show'; shownAt = performance.now();
      sig.className = `signal ${round.go ? 'green' : 'red'}`;
      sig.textContent = '';
      sig.append(h('span', { class: 'lamp', 'aria-hidden': 'true' }));
      sig.setAttribute('aria-label', round.go ? '초록 불! 탭하세요' : '빨간 불! 멈춰요');
      await Promise.race([wait(REFLEX.windowMs), new Promise((r) => { resolveRound = r; })]);
      ok = judgeReflex(round, typeof tapped === 'number' ? tapped : null);
    }
    state = 'between';
    results.push(ok);
    marks.textContent = results.map((x) => (x ? '✅' : '❌')).join(' ');
    await wait(700);
  }
  sig.className = 'signal'; sig.textContent = '끝!';
  done(reflexPassed(results));
}

function thinkChallenge() {
  const t = makeThink();
  openChallenge('👀 인지력', t.ask);
  if (t.variant === 'odd') {
    const grid = h('div', { class: 'odd' });
    const btns = t.cells.map((c, i) => {
      const b = h('button', { type: 'button', 'aria-label': `${i + 1}번 칸 ${c}` }, c);
      b.addEventListener('click', () => {
        btns.forEach((x) => { x.disabled = true; });
        btns[t.answer].classList.add('correct');
        if (i !== t.answer) b.classList.add('wrong');
        done(i === t.answer);
      });
      grid.append(b);
      return b;
    });
    el.chBody.append(grid);
  } else {
    if (t.variant === 'stroop') el.chBody.append(h('p', { class: 'stroop', style: `color:${t.ink}` }, t.word));
    else el.chBody.append(h('p', { class: 'seq' }, `${t.seq.join('  ')}  ?`));
    el.chBody.append(choiceButtons(t.choices, t.answer, (ok) => done(ok)).box);
  }
  // 인지력 문제도 20초 안에
  let left = QUESTION_TIME_S;
  const timer = h('p', { class: 'timer' }, `⏱ ${left}초`);
  el.chBody.prepend(timer);
  const tick = () => {
    left -= 1; timer.textContent = `⏱ ${left}초`; timer.classList.toggle('low', left <= 5);
    if (left <= 0) { el.chBody.querySelectorAll('button').forEach((x) => { x.disabled = true; }); done(false, '시간이 끝났어요'); return; }
    timers.push(setTimeout(tick, 1000));
  };
  timers.push(setTimeout(tick, 1000));
}

el.chNext.addEventListener('click', async () => {
  el.overlay.hidden = true;
  if (game.winner) { if (view) { const g = game; await celebrate(game.winner); if (game !== g) return; } finish(); return; }
  game.nextTurn();
  renderAll();
  if (ar) ar.say(`${game.current.token} ${game.current.name} 차례!`, game.current.color, 1400);
  el.diceFace.textContent = '🎲';
  el.diceMsg.textContent = '주사위를 눌러요';
  el.dice.disabled = false;
  el.dice.focus();
});

function finish() {
  if (document.fullscreenElement) document.exitFullscreen();
  clearTimers();
  el.overlay.hidden = true;
  show(el.end);
  const w = game.winner;
  el.endH.textContent = w ? `${w.token} ${w.name} 우승!` : '게임 끝!';
  el.result.textContent = '';
  game.ranking().forEach((t) => el.result.append(h('li', {}, `${t.token} ${t.name} · ${t.pos === GOAL ? '도착' : `${t.pos}칸`} · 도전 성공 ${t.right}/${t.tries}`)));
  el.endH.focus();
}

el.dice.addEventListener('click', rollDice);
el.go.addEventListener('click', newGame);
el.again.addEventListener('click', newGame);
el.toSetup.addEventListener('click', () => show(el.setup));
el.quit.addEventListener('click', () => {
  if (!confirm('게임을 그만할까요? 지금 순위로 끝나요.')) return;
  finish();
});

questionFile = await loadQuestions();
el.setTitle.textContent = `문제: ${questionFile.title} · ${questionFile.questions.length}문제`;
enabled = SUBJECTS.filter((s) => questionFile.questions.some((q) => q.subject === s));
if (!enabled.length) enabled = [];
renderSubjects();
window.__game = { get game() { return game; }, get view() { return view; }, get ar() { return ar; } };   // 화면 시험용
