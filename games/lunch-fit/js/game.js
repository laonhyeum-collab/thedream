// 꼭 맞는 도시락 — 규칙만(화면 없음)
// 조각 모양: 칸 [x, y]
export const SHAPES = {
  I2: [[0, 0], [1, 0]], I3: [[0, 0], [1, 0], [2, 0]], V3: [[0, 0], [1, 0], [0, 1]],
  I4: [[0, 0], [1, 0], [2, 0], [3, 0]], L4: [[0, 0], [1, 0], [2, 0], [0, 1]], T4: [[0, 0], [1, 0], [2, 0], [1, 1]], S4: [[0, 0], [1, 0], [1, 1], [2, 1]], O4: [[0, 0], [1, 0], [0, 1], [1, 1]],
  P5: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1]], L5: [[0, 0], [1, 0], [2, 0], [3, 0], [0, 1]], Y5: [[0, 0], [1, 0], [2, 0], [3, 0], [1, 1]], V5: [[0, 0], [1, 0], [2, 0], [0, 1], [0, 2]],
};
export const FRUIT = { berry: 4, orange: 3, kiwi: 2, chestnut: 1 };
export const FRUIT_NAME = { berry: '딸기', orange: '귤', kiwi: '키위', chestnut: '밤' };

/** r: 오른쪽으로 90도씩 돌린 횟수, f: 뒤집었는지(1) */
export function turn(id, r = 0, f = 0) {
  let c = SHAPES[id].map(([x, y]) => [f ? -x : x, y]);
  for (let i = 0; i < (r % 4 + 4) % 4; i++) c = c.map(([x, y]) => [-y, x]);
  const mx = Math.min(...c.map((p) => p[0])), my = Math.min(...c.map((p) => p[1]));
  return c.map(([x, y]) => [x - mx, y - my]);
}
/** 보이는 모습 그대로 왼쪽과 오른쪽을 바꿔요 */
export function flip(p) { p.f = 1 - p.f; if (p.r % 2) p.r += 2; }
/** 뒤집으면 모양이 달라지는 조각인지 */
export function flips(p) { const q = { ...p }; flip(q); const s = (o) => turn(o.id, o.r, o.f).map(String).sort().join(' '); return s(p) !== s(q); }
const key = (x, y) => `${x},${y}`;

/* ── 도시락 한 판 ── */
/** puzzle = { rows: ['.##', …], sets: [[[조각, r, f, x, y], …] ×6] } */
export function newBoard(puzzle, symbol) {
  const holes = new Set(); puzzle.rows.forEach((row, y) => [...row].forEach((c, x) => c === '#' && holes.add(key(x, y))));
  const answer = puzzle.sets[symbol];
  return { puzzle, symbol, holes, answer, w: puzzle.rows[0].length, h: puzzle.rows.length, pieces: answer.map(([id]) => ({ id, r: 0, f: 0, at: null })) };
}
const cellsAt = (id, r, f, x, y) => turn(id, r, f).map(([a, b]) => key(a + x, b + y));
export function taken(b, except = -1) { const s = new Set(); b.pieces.forEach((p, i) => { if (p.at && i !== except) cellsAt(p.id, p.r, p.f, ...p.at).forEach((k) => s.add(k)); }); return s; }
export function fits(b, i, x, y) { const p = b.pieces[i], t = taken(b, i); return cellsAt(p.id, p.r, p.f, x, y).every((k) => b.holes.has(k) && !t.has(k)); }
export function put(b, i, x, y) { if (!fits(b, i, x, y)) return false; b.pieces[i].at = [x, y]; return true; }
export function lift(b, i) { b.pieces[i].at = null; }
export const done = (b) => taken(b).size === b.holes.size;

/* ── 여러 판 ── */
export function newMatch(players, rounds, puzzles, rng = Math.random) {
  const deck = puzzles.map((_, i) => i); for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
  return { players, rounds, round: 0, puzzles, deck, fruits: Array.from({ length: players }, () => []) };
}
/** 사람마다 다른 도시락, 주사위 무늬는 모두 같아요 */
export function nextRound(m, rng = Math.random) { const symbol = Math.floor(rng() * 6), at = m.round * m.players; m.round++; return { symbol, boards: Array.from({ length: m.players }, (_, i) => newBoard(m.puzzles[m.deck[(at + i) % m.deck.length]], symbol)) }; }
/** 시간 안에 끝낸 차례대로: 1등 귤 + 뽑기, 2등 밤 + 뽑기, 나머지 뽑기 */
export function reward(m, order, rng = Math.random) {
  const kinds = Object.keys(FRUIT), out = order.map((who, i) => ({ who, got: [...(i === 0 ? ['orange'] : i === 1 ? ['chestnut'] : []), kinds[Math.floor(rng() * 4)]] }));
  out.forEach(({ who, got }) => m.fruits[who].push(...got)); return out;
}
export const score = (m, i) => m.fruits[i].reduce((s, k) => s + FRUIT[k], 0);
export const isLast = (m) => m.round >= m.rounds;
export function ranking(m) { const s = m.fruits.map((_, i) => score(m, i)); return s.map((v, who) => ({ who, score: v, rank: 1 + s.filter((o) => o > v).length })).sort((a, b) => a.rank - b.rank || a.who - b.who); }
