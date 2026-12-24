// 네모 땅 채우기: 계산만 해요 (그림은 land-view.js)
const pick = (a, r) => a[Math.floor(r() * a.length)];
/** upright: 전화기 세로 화면이면 판도 세로로 */
export function newLand(set, players, upright = false) {
  const [w, h] = upright ? [set.h, set.w] : [set.w, set.h];
  return { set, w, h, players, grid: Array(w * h).fill(-1), lands: [], score: Array(players).fill(0), turn: 0, rest: 0, rests: 0, over: false };
}
/** 단 하나와 곱하는 수 두 개(서로 달라요) */
export function rollLand(g, r = Math.random) { const dan = pick(g.set.dan, r), a = pick(g.set.times, r), b = pick(g.set.times.filter((n) => n !== a), r); return { dan, opts: [a, b] }; }
export function canPut(g, x, y, w, h) {
  if (x < 0 || y < 0 || x + w > g.w || y + h > g.h) return false;
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (g.grid[j * g.w + i] >= 0) return false;
  return true;
}
export function spots(g, a, b) {
  const out = [];
  for (const [w, h] of a === b ? [[a, b]] : [[a, b], [b, a]]) for (let y = 0; y + h <= g.h; y++) for (let x = 0; x + w <= g.w; x++) if (canPut(g, x, y, w, h)) out.push([x, y, w, h]);
  return out;
}
export const fits = (g, a, b) => spots(g, a, b).length > 0;
const next = (g) => { g.turn = (g.turn + 1) % g.players; };
export function put(g, x, y, w, h) {
  if (g.over || !canPut(g, x, y, w, h)) return null;
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) g.grid[j * g.w + i] = g.turn;
  const land = { x, y, w, h, who: g.turn }; g.lands.push(land); g.score[g.turn] += w * h; g.rest = 0;
  if (!g.grid.includes(-1)) g.over = true; next(g); return land;
}
/** 놓을 자리가 없어서 쉬기: 모두 두 번씩 이어서 쉬거나, 혼자 할 때 세 번 쉬면 끝 */
export function skip(g) { g.rest++; g.rests++; if (g.players > 1 ? g.rest >= g.players * 2 : g.rests >= 3) g.over = true; next(g); }
/** 벽이나 다른 땅에 많이 붙을수록 높은 점수 → 빈틈이 적어요 */
function snug(g, [x, y, w, h]) {
  const full = (i, j) => i < 0 || j < 0 || i >= g.w || j >= g.h || g.grid[j * g.w + i] >= 0; let n = 0;
  for (let i = x; i < x + w; i++) n += full(i, y - 1) + full(i, y + h);
  for (let j = y; j < y + h; j++) n += full(x - 1, j) + full(x + w, j);
  return n / (2 * (w + h));
}
/** 로봇: level 0 은 아무거나, 1은 큰 땅, 2는 큰 땅을 빈틈없이 */
export function robotLand(g, { dan, opts }, level, r = Math.random) {
  const can = opts.map((b) => [b, spots(g, dan, b)]).filter((o) => o[1].length); if (!can.length) return null;
  const [b, list] = level ? can.sort((p, q) => q[0] - p[0])[0] : pick(can, r);
  const best = list.map((s) => [snug(g, s) + (level === 2 ? 0 : r() * (level ? 0.35 : 0.9)), s]).sort((p, q) => q[0] - p[0])[0][1];
  return { b, spot: best };
}
