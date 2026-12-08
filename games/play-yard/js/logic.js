// 에듀랜드 — 계산(화면 없이 시험할 수 있는 부분)
// 학년 단계: 1 = 1~2학년, 2 = 3~4학년, 3 = 5~6학년
export const BANDS = [
  { id: 1, name: '1~2학년' },
  { id: 2, name: '3~4학년' },
  { id: 3, name: '5~6학년' },
];

export function rng(seed) { let s = (seed >>> 0) || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
export function shuffle(arr, r = Math.random) { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const gcd = (a, b) => (b ? gcd(b, a % b) : a);

// ---------- 🫧 숫자 버블팡 ----------
// 문제 하나: { text: 화면 문제, ans: 정답 글자, opts: 보기 4개(정답 포함, 겹치지 않게) }
export function bubbleQ(band, r = Math.random) {
  const kinds = band === 1 ? ['add', 'sub', 'missing'] : band === 2 ? ['mul', 'div', 'add3', 'sub3'] : ['frac', 'fracSub', 'dec', 'decSub'];
  const kind = kinds[Math.floor(r() * kinds.length)];
  let text, ans, near;
  if (kind === 'add') { const a = int(r, 2, 15), b = int(r, 2, 20 - a); text = `${a} + ${b}`; ans = a + b; }
  else if (kind === 'sub') { const a = int(r, 8, 20), b = int(r, 2, a - 1); text = `${a} − ${b}`; ans = a - b; }
  else if (kind === 'missing') { const a = int(r, 2, 12), b = int(r, 2, 20 - a); text = `${a} + □ = ${a + b}`; ans = b; }
  else if (kind === 'mul') { const a = int(r, 2, 9), b = int(r, 2, 9); text = `${a} × ${b}`; ans = a * b; near = [a, -a, b, -b]; }
  else if (kind === 'div') { const b = int(r, 2, 9), q = int(r, 2, 9); text = `${b * q} ÷ ${b}`; ans = q; }
  else if (kind === 'add3') { const a = int(r, 120, 680), b = int(r, 105, 999 - a); text = `${a} + ${b}`; ans = a + b; near = [10, -10, 100, -100, 1, -1]; }
  else if (kind === 'sub3') { const a = int(r, 300, 999), b = int(r, 101, a - 50); text = `${a} − ${b}`; ans = a - b; near = [10, -10, 100, -100, 1, -1]; }
  if (typeof ans === 'number') {
    const opts = new Set([ans]);
    for (const d of shuffle(near || [1, -1, 2, -2, 3, -3], r)) { if (opts.size >= 4) break; if (ans + d >= 0) opts.add(ans + d); }
    for (let k = 4; opts.size < 4; k++) opts.add(ans + k);
    return { text, ans: String(ans), opts: shuffle([...opts].map(String), r) };
  }
  if (kind === 'frac' || kind === 'fracSub') {
    // 분모가 같은 분수의 덧셈·뺄셈(답은 진분수, 약분하지 않아요)
    const d = int(r, 5, 12);
    let a, b, n;
    if (kind === 'frac') { a = int(r, 1, d - 2); b = int(r, 1, d - 1 - a); n = a + b; text = `${a}/${d} + ${b}/${d}`; }
    else { a = int(r, 2, d - 1); b = int(r, 1, a - 1); n = a - b; text = `${a}/${d} − ${b}/${d}`; }
    const opts = new Set([`${n}/${d}`]);
    for (const o of shuffle([`${n + 1}/${d}`, `${Math.max(1, n - 1)}/${d}`, `${n}/${d * 2}`, `${kind === 'frac' ? a + b : a - b}/${d + d}`, `${n + 2}/${d}`], r)) { if (opts.size >= 4) break; opts.add(o); }
    return { text, ans: `${n}/${d}`, opts: shuffle([...opts], r) };
  }
  // 소수 한 자리 덧셈·뺄셈(10배 정수로 계산해 오차 없이)
  const a = int(r, 11, 89), b = int(r, 5, kind === 'dec' ? 99 - a : a - 2);
  const n = kind === 'dec' ? a + b : a - b;
  const f = (x) => (x / 10).toFixed(1);
  text = `${f(a)} ${kind === 'dec' ? '+' : '−'} ${f(b)}`;
  const opts = new Set([f(n)]);
  for (const d of shuffle([1, -1, 10, -10, 2], r)) { if (opts.size >= 4) break; if (n + d > 0) opts.add(f(n + d)); }
  return { text, ans: f(n), opts: shuffle([...opts], r) };
}
// 한 판 별: 틀린 수가 적을수록(0~1개 ★3, 2~3개 ★2, 그 밖 ★1)
export const bubbleStars = (wrong) => (wrong <= 1 ? 3 : wrong <= 3 ? 2 : 1);

// ---------- 🐢 거북이 길 찾기 ----------
// 지도 글자: S 출발 · G 도착 · # 나무(못 지나가요) · K 열쇠 · D 잠긴 문(열쇠가 있어야 지나가요) · . 길
// 1~2학년: 화살표(위·아래·왼쪽·오른쪽으로 한 칸) · 3~4학년부터: 앞으로·왼쪽 돌기·오른쪽 돌기(로봇은 처음에 오른쪽을 봐요)
export const ROBOT_STAGES = {
  1: [
    ['.....', 'S..G.', '.....'],
    ['S#...', '.#...', '...G.'],
    ['..G..', '.###.', 'S....'],
    ['S..#.', '##.#.', '...#G', '.....'],
    ['....G', '.###.', '.#...', 'S#.#.'],
  ],
  2: [
    ['S....', '....G'],
    ['S.#..', '..#G.', '.....'],
    ['###G#', '#...#', '#.#.#', 'S.#..'],
    ['S....#', '####.#', 'G....#'],
    ['..#G', 'S.#.', '..#.', '....'],
  ],
  3: [
    ['S..K', '##.#', 'G.D.'],
    ['K.#G', '..#D', 'S...'],
    ['S...#G', '.##.#.', '.#K.D.', '.#####', '......'],
    ['S.#K.', '..#..', '.....', '##D##', '..G..'],
    ['G#...', '.#.#K', '.D.#.', '#..#.', 'S....'],
  ],
};
export const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];   // 오른쪽 · 아래 · 왼쪽 · 위 (dir 번호 0~3)
export const ARROWS = { right: 0, down: 1, left: 2, up: 3 };

export function parseMap(rows) {
  const h = rows.length, w = Math.max(...rows.map((r) => r.length));
  const at = (x, y) => (y >= 0 && y < h && x >= 0 && x < w ? rows[y][x] || '#' : '#');
  let start = null, goal = null;
  rows.forEach((row, y) => [...row].forEach((c, x) => { if (c === 'S') start = { x, y }; if (c === 'G') goal = { x, y }; }));
  return { w, h, at, start, goal, hasKey: rows.some((r) => r.includes('K')) };
}
// 명령 하나 실행: { x, y, dir, key } → 다음 상태와 결과(ok · wall · locked · goal)
export function step(map, s, cmd) {
  if (cmd === 'turnL') return { ...s, dir: (s.dir + 3) % 4, ev: 'turn' };
  if (cmd === 'turnR') return { ...s, dir: (s.dir + 1) % 4, ev: 'turn' };
  const dir = cmd === 'fwd' ? s.dir : ARROWS[cmd];
  const nx = s.x + DIRS[dir][0], ny = s.y + DIRS[dir][1], c = map.at(nx, ny);
  if (c === '#') return { ...s, dir, ev: 'wall' };
  if (c === 'D' && !s.key) return { ...s, dir, ev: 'locked' };
  const key = s.key || c === 'K';
  return { x: nx, y: ny, dir, key, ev: c === 'G' ? 'goal' : c === 'K' && !s.key ? 'key' : 'move' };
}
// 명령 줄 전체 실행: 멈춘 까닭과 지나간 자리들
export function run(map, cmds) {
  let s = { ...map.start, dir: 0, key: false };
  const trail = [s];
  for (let i = 0; i < cmds.length; i++) {
    s = step(map, s, cmds[i]); trail.push(s);
    if (s.ev === 'wall' || s.ev === 'locked') return { end: s.ev, at: i, trail };
    if (s.ev === 'goal') return { end: 'goal', at: i, trail };
  }
  return { end: 'short', at: cmds.length - 1, trail };
}
// 가장 짧은 명령 수(별 계산): 상태(x, y, 방향, 열쇠)를 넓게 찾아요
export function shortest(map, band) {
  const cmds = band === 1 ? ['up', 'down', 'left', 'right'] : ['fwd', 'turnL', 'turnR'];
  const k = (s) => `${s.x},${s.y},${band === 1 ? 0 : s.dir},${s.key ? 1 : 0}`;
  let q = [{ ...map.start, dir: 0, key: false }]; const seen = new Set([k(q[0])]);
  for (let n = 1; q.length && n < 60; n++) {
    const nq = [];
    for (const s of q) for (const c of cmds) {
      const t = step(map, s, c);
      if (t.ev === 'goal') return n;
      if (t.ev === 'wall' || t.ev === 'locked') continue;
      if (!seen.has(k(t))) { seen.add(k(t)); nq.push(t); }
    }
    q = nq;
  }
  return Infinity;
}
// 코딩은 학년과 상관없이 1단계부터 차례로: 1~5 화살표 · 6~10 앞으로·돌기 · 11~15 열쇠와 문
export const CODE_GROUPS = [
  { from: 1, to: 5, mode: 'arrow', name: '➡️ 화살표로 움직이기', hint: '화살표 블록으로 거북이를 한 칸씩 움직여요' },
  { from: 6, to: 10, mode: 'turn', name: '🔄 앞으로 · 돌기', hint: '「앞으로」는 거북이가 보는 쪽으로 한 칸! 처음에는 오른쪽을 봐요' },
  { from: 11, to: 15, mode: 'turn', name: '🔑 열쇠와 문', hint: '🔑 열쇠를 먼저 주워야 🚪 문을 지나갈 수 있어요' },
];
export const CODE_LEVELS = [1, 2, 3].flatMap((b, gi) => ROBOT_STAGES[b].map((rows) => ({ rows, mode: CODE_GROUPS[gi].mode, group: gi })));
// 별: 가장 짧은 수와 같으면 ★3, 2개 더까지 ★2, 그 밖 ★1
export const robotStars = (used, best) => (used <= best ? 3 : used <= best + 2 ? 2 : 1);
