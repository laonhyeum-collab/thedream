// 두뇌 보드게임 대결 — 놀이 규칙 (화면과 상관없는 순수 로직)
// 브라우저(<script type="module">)와 node(node:test) 양쪽에서 그대로 불러 씁니다.

export const SUBJECTS = ['국어', '수학', '사회', '과학'];

export const CELL_INFO = {
  start: { icon: '🚩', name: '출발' },
  goal: { icon: '🏁', name: '도착' },
  국어: { icon: '📖', name: '국어' },
  수학: { icon: '➗', name: '수학' },
  사회: { icon: '🗺️', name: '사회' },
  과학: { icon: '🔬', name: '과학' },
  memory: { icon: '🧠', name: '기억력' },
  reflex: { icon: '⚡', name: '순발력' },
  think: { icon: '👀', name: '인지력' },
  bonus: { icon: '⭐', name: '한 번 더' },
};

// 24칸 말판: 0 출발, 23 도착. 교과 4과목×3칸, 기억력·순발력·인지력 3칸씩, 한 번 더 1칸
export const BOARD = [
  'start',
  '국어', 'memory', '수학', 'reflex', '사회', 'think', '과학', 'bonus',
  '국어', 'memory', '수학', 'reflex', '사회', 'think', '과학',
  '국어', 'memory', '수학', 'reflex', '사회', 'think', '과학',
  'goal',
];
export const GOAL = BOARD.length - 1;

export const TEAM_LOOK = [
  { name: '1팀', color: '#e8505b', token: '🔴' },
  { name: '2팀', color: '#2f80ed', token: '🔵' },
  { name: '3팀', color: '#27ae60', token: '🟢' },
  { name: '4팀', color: '#f2a516', token: '🟡' },
];

export const QUESTION_TIME_S = 20;
export const LIMITS = { maxQuestions: 400, maxText: 120, maxChoice: 40 };

/** 씨앗 있는 난수(시험용). 없으면 Math.random */
export function seeded(seed = 1) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

export function shuffle(list, rand = Math.random) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** ?set= 값으로 쓸 수 있는 파일 이름인지 */
export function safeSetName(name) {
  if (typeof name !== 'string') return null;
  const n = name.trim().replace(/\.json$/i, '');
  return /^[a-z0-9][a-z0-9_-]{0,40}$/i.test(n) ? n : null;
}

/**
 * 문제 파일 검사.
 * 모양: { "title": "...", "questions": [ { "subject": "국어", "q": "...", "choices": [..2~4개], "answer": 0, "explain": "..." } ] }
 */
export function validateQuestionFile(data) {
  const errors = [];
  if (!data || typeof data !== 'object' || !Array.isArray(data.questions)) {
    return { ok: false, errors: ['문제 파일은 { "title": ..., "questions": [...] } 모양이어야 해요.'], data: null };
  }
  const title = typeof data.title === 'string' && data.title.trim() ? data.title.trim().slice(0, 40) : '교과 문제';
  const questions = [];
  data.questions.slice(0, LIMITS.maxQuestions).forEach((x, i) => {
    const where = `${i + 1}번 문제`;
    if (!x || typeof x !== 'object') { errors.push(`${where}: 모양이 맞지 않아요.`); return; }
    if (!SUBJECTS.includes(x.subject)) { errors.push(`${where}: 과목은 ${SUBJECTS.join('·')} 중 하나예요.`); return; }
    const q = typeof x.q === 'string' ? x.q.trim() : '';
    if (!q || q.length > LIMITS.maxText) { errors.push(`${where}: 문제 글(q)이 없거나 ${LIMITS.maxText}자를 넘어요.`); return; }
    const choices = Array.isArray(x.choices) ? x.choices.map((c) => (typeof c === 'string' ? c.trim() : '')) : [];
    if (choices.length < 2 || choices.length > 4 || choices.some((c) => !c || c.length > LIMITS.maxChoice)) {
      errors.push(`${where}: 보기(choices)는 2~4개, ${LIMITS.maxChoice}자까지예요.`); return;
    }
    if (new Set(choices).size !== choices.length) { errors.push(`${where}: 같은 보기가 있어요.`); return; }
    if (!Number.isInteger(x.answer) || x.answer < 0 || x.answer >= choices.length) {
      errors.push(`${where}: 정답 번호(answer)는 0부터 ${choices.length - 1}까지예요.`); return;
    }
    const explain = typeof x.explain === 'string' ? x.explain.trim().slice(0, LIMITS.maxText) : '';
    questions.push({ subject: x.subject, grade: x.grade, q, choices, answer: x.answer, explain });
  });
  if (!questions.length) return { ok: false, errors: errors.length ? errors : ['문제가 없어요.'], data: null };
  return { ok: errors.length === 0, errors, data: { title, questions } };
}

/** 과목별로 섞은 문제 더미. 다 쓰면 다시 섞어요. */
export class QuestionDeck {
  constructor(questions, rand = Math.random) {
    this.rand = rand;
    this.pools = {};
    this.decks = {};
    for (const s of SUBJECTS) this.pools[s] = questions.filter((q) => q.subject === s);
  }

  has(subject) { return this.pools[subject] && this.pools[subject].length > 0; }

  draw(subject) {
    if (!this.has(subject)) return null;
    if (!this.decks[subject] || !this.decks[subject].length) this.decks[subject] = shuffle(this.pools[subject], this.rand);
    const q = this.decks[subject].pop();
    // 보기 순서를 섞고 정답 위치를 다시 계산
    const order = shuffle(q.choices.map((_, i) => i), this.rand);
    return { ...q, choices: order.map((i) => q.choices[i]), answer: order.indexOf(q.answer) };
  }
}

/** 교과 칸의 과목. 선생님이 끈 과목이면 켜 둔 과목 중에서 골라요. */
export function subjectFor(cellType, enabled, cellIndex) {
  if (!SUBJECTS.includes(cellType)) return null;
  if (enabled.includes(cellType)) return cellType;
  if (!enabled.length) return null;
  return enabled[cellIndex % enabled.length];
}

// ── 기억력: 그림을 3초 보고 빠진 그림·순서 맞히기 ──
export const MEMORY_POOL = ['🍎', '🚲', '⚽', '🎈', '🐢', '🌵', '🎸', '🍩', '🚀', '🦒', '🧲', '🌙', '🍉', '🐙', '✏️', '🎁', '🔑', '🦋', '🍄', '⛄'];
export const MEMORY_SHOW_MS = 3000;

export function makeMemory(rand = Math.random, count = 7) {
  const picked = shuffle(MEMORY_POOL, rand);
  const shown = picked.slice(0, count);
  const outside = picked.slice(count);
  if (rand() < 0.5) {
    const missIdx = Math.floor(rand() * count);
    const missing = shown[missIdx];
    const rest = shuffle(shown.filter((_, i) => i !== missIdx), rand);
    const choices = shuffle([missing, ...outside.slice(0, 3)], rand);
    return { kind: 'memory', variant: 'missing', shown, rest, ask: '방금 그림 중에서 빠진 것은?', choices, answer: choices.indexOf(missing) };
  }
  const pos = Math.floor(rand() * count);
  const others = shuffle(shown.filter((_, i) => i !== pos), rand).slice(0, 3);
  const choices = shuffle([shown[pos], ...others], rand);
  return { kind: 'memory', variant: 'order', shown, ask: `왼쪽에서 ${pos + 1}번째 그림은?`, choices, answer: choices.indexOf(shown[pos]) };
}

// ── 순발력: 순발력 신호등 방식. 초록엔 탭, 빨강(가짜 신호)엔 멈춤 ──
export const REFLEX = { rounds: 3, windowMs: 1200, needed: 2 };

export function makeReflex(rand = Math.random) {
  const fakeAt = Math.floor(rand() * REFLEX.rounds); // 가짜 신호 1번은 꼭
  const rounds = [];
  for (let i = 0; i < REFLEX.rounds; i += 1) {
    const go = i === fakeAt ? false : rand() < 0.8;
    rounds.push({ go, waitMs: 900 + Math.floor(rand() * 1600) });
  }
  return { kind: 'reflex', rounds };
}

/** tappedMs: 신호가 뜬 뒤 누른 시간(ms), 안 눌렀으면 null */
export function judgeReflex(round, tappedMs) {
  if (round.go) return tappedMs !== null && tappedMs <= REFLEX.windowMs;
  return tappedMs === null;
}

export function reflexPassed(results) {
  return results.filter(Boolean).length >= REFLEX.needed;
}

// ── 인지력: 글자 색 말하기 · 다른 글자 찾기 · 규칙 찾기 ──
export const COLORS = [
  { name: '빨강', hex: '#e03131' },
  { name: '파랑', hex: '#1c7ed6' },
  { name: '초록', hex: '#2f9e44' },
  { name: '노랑', hex: '#f0b400' },
  { name: '보라', hex: '#7048e8' },
];
export const ODD_PAIRS = [['6', '9'], ['b', 'd'], ['p', 'q'], ['E', 'F'], ['O', 'Q'], ['곰', '곱'], ['물', '불'], ['M', 'N'], ['밤', '방']];

export function makeStroop(rand = Math.random) {
  const [word, ink, ...rest] = shuffle(COLORS, rand);
  const choices = shuffle([ink, word, rest[0], rest[1]], rand).map((c) => c.name);
  return { kind: 'think', variant: 'stroop', word: word.name, ink: ink.hex, ask: '글자의 뜻 말고, 글자의 색깔은?', choices, answer: choices.indexOf(ink.name) };
}

export function makeOddOne(rand = Math.random, size = 16) {
  const pair = ODD_PAIRS[Math.floor(rand() * ODD_PAIRS.length)];
  const [base, odd] = rand() < 0.5 ? pair : [pair[1], pair[0]];
  const at = Math.floor(rand() * size);
  const cells = Array.from({ length: size }, (_, i) => (i === at ? odd : base));
  return { kind: 'think', variant: 'odd', cells, ask: '혼자 다른 글자를 찾아 누르세요!', answer: at };
}

export function makePattern(rand = Math.random) {
  const type = Math.floor(rand() * 3);
  let seq; let ans; let wrong;
  if (type === 0) { // 같은 수만큼 커지기
    const a = 2 + Math.floor(rand() * 8); const d = 3 + Math.floor(rand() * 7);
    seq = [a, a + d, a + 2 * d, a + 3 * d]; ans = a + 4 * d; wrong = [ans + d, ans - 1, ans + 2];
  } else if (type === 1) { // 두 배씩
    const a = 1 + Math.floor(rand() * 4);
    seq = [a, a * 2, a * 4, a * 8]; ans = a * 16; wrong = [a * 12, a * 10, a * 32];
  } else { // 모양 반복
    const shapes = shuffle(['▲', '●', '■', '★'], rand).slice(0, 3);
    const n = 5 + Math.floor(rand() * 3); // 다음은 n번째(0부터) 모양
    seq = Array.from({ length: n }, (_, i) => shapes[i % 3]); ans = shapes[n % 3];
    wrong = [...shapes.filter((s) => s !== ans), '◆'];
  }
  const choices = shuffle([ans, ...wrong.slice(0, 3)].map(String), rand);
  return { kind: 'think', variant: 'pattern', seq: seq.map(String), ask: '규칙을 찾아 ? 에 올 것은?', choices, answer: choices.indexOf(String(ans)) };
}

export function makeThink(rand = Math.random) {
  const r = rand();
  if (r < 1 / 3) return makeStroop(rand);
  if (r < 2 / 3) return makeOddOne(rand);
  return makePattern(rand);
}

// ── 한 판 ──
export class BoardGame {
  constructor({ teams = 2, rand = Math.random } = {}) {
    const n = Math.min(4, Math.max(2, Math.floor(teams)));
    this.rand = rand;
    this.teams = TEAM_LOOK.slice(0, n).map((t) => ({ ...t, pos: 0, right: 0, tries: 0 }));
    this.turn = 0;
    this.winner = null;
    this.rounds = 1;
  }

  get current() { return this.teams[this.turn]; }

  roll() { return 1 + Math.floor(this.rand() * 6); }

  /** 현재 팀 말을 옮겨요. 결과: { from, to, cell, finished } */
  move(steps) {
    const t = this.current;
    const from = t.pos;
    t.pos = Math.min(GOAL, t.pos + steps);
    const finished = t.pos === GOAL;
    if (finished && !this.winner) this.winner = t;
    return { from, to: t.pos, cell: BOARD[t.pos], finished };
  }

  /** 도전 결과. 맞히면 한 칸 더 앞으로(도착 넘지 않음). */
  resolve(success) {
    const t = this.current;
    t.tries += 1;
    if (!success) return { bonus: 0, finished: false };
    t.right += 1;
    const before = t.pos;
    t.pos = Math.min(GOAL, t.pos + 1);
    const finished = t.pos === GOAL;
    if (finished && !this.winner) this.winner = t;
    return { bonus: t.pos - before, finished };
  }

  nextTurn() {
    this.turn = (this.turn + 1) % this.teams.length;
    if (this.turn === 0) this.rounds += 1;
    return this.current;
  }

  ranking() {
    return this.teams.slice().sort((a, b) => (b === this.winner) - (a === this.winner) || b.pos - a.pos || b.right - a.right);
  }
}

/** 말판 24칸을 6칸씩 4줄 'ㄹ'자로 놓을 때 칸 번호 → {row, col} */
export function cellGrid(index, cols = 6) {
  const row = Math.floor(index / cols);
  const c = index % cols;
  return { row, col: row % 2 === 0 ? c : cols - 1 - c };
}
