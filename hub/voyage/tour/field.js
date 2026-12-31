// 🧭 열린 마을 계산(그림 없음): 언덕 높이 · 부딪힘 · 길 찾기. 시험하기 쉽게 따로 두어요
//   F = { R: 걸을 수 있는 반지름, cx, cz: 가운데(없으면 0), high(x, z), solids: [{ x, z, r, y0, y1 }], floors: [{ x0, x1, z0, z1, y(x, z), rail }] }
export const smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));   // a 에서 b 로 가는 가까운 쪽 각도
const inside = (f, x, z) => x >= f.x0 && x <= f.x1 && z >= f.z0 && z <= f.z1, STEP = 0.7;
// 지금 높이(y)에서 밟을 수 있는 가장 높은 바닥: 계단은 오르고, 전망대 아래로는 지나가요
export function ground(F, x, z, y = 0) { let h = F.high(x, z); for (const f of F.floors || []) if (inside(f, x, z)) { const v = f.y(x, z); if (v > h && v <= y + STEP) h = v; } return h; }
// 한 걸음: 부딪히면 옆으로 미끄러져요
export function step(F, p, y, dx, dz, r = 0.6) {
  let x = p[0] + dx, z = p[1] + dz;
  const on = (F.floors || []).find((f) => f.rail && inside(f, p[0], p[1]) && Math.abs(f.y(p[0], p[1]) - y) < 1.9 && y > f.y(p[0], p[1]) - 0.2);   // 난간이 있는 곳에서는 계단으로만 내려와요
  if (on && !(F.floors || []).some((f) => inside(f, x, z) && f.y(x, z) > y - 2.6)) { x = Math.max(on.x0, Math.min(on.x1, x)); z = Math.max(on.z0, Math.min(on.z1, z)); }
  for (const s of F.solids) { if (y > (s.y1 ?? 99) - 0.3 || y < (s.y0 ?? -99) - 3) continue; const a = x - s.x, b = z - s.z, d = Math.hypot(a, b), m = s.r + r; if (d < m) { const k = d > 0.001 ? m / d : 0; x = k ? s.x + a * k : s.x + m; z = k ? s.z + b * k : s.z; } }
  const X = F.cx || 0, Z = F.cz || 0, d = Math.hypot(x - X, z - Z); if (d > F.R) { x = X + (x - X) * F.R / d; z = Z + (z - Z) * F.R / d; } return [x, z];
}
export const free = (F, x, z, r = 0.75) => Math.hypot(x - (F.cx || 0), z - (F.cz || 0)) <= F.R - 0.2 && !F.solids.some((s) => Math.hypot(x - s.x, z - s.z) < s.r + r);
const clear = (F, a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.4); for (let i = 0; i <= n; i++) if (!free(F, a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };
// 막힌 곳을 누르면 가장 가까운 빈 곳
export function open(F, p) { if (free(F, ...p)) return p; for (let r = 0.5; r < 14; r += 0.5) { let best = null; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832, q = [p[0] + Math.sin(a) * r, p[1] + Math.cos(a) * r]; if (free(F, ...q) && (!best || Math.hypot(...q) < Math.hypot(...best))) best = q; } if (best) return best; } return [F.cx || 0, (F.cz || 0) + F.R * 0.45]; }
// 집과 나무를 돌아가는 길 → [[x, z], …] (마지막이 목적지)
export function route(F, from, to) {
  const goal = open(F, to), start = open(F, from); if (clear(F, start, goal)) return [goal];
  const N = Math.ceil(F.R) * 2 + 1, c = Math.ceil(F.R), X = Math.round(F.cx || 0), Z = Math.round(F.cz || 0), id = (x, z) => (z + c) * N + x + c, gx = Math.round(goal[0]) - X, gz = Math.round(goal[1]) - Z, cost = new Float32Array(N * N).fill(1e9), back = new Int32Array(N * N).fill(-1), Q = [];
  const push = (f, i) => { let k = Q.push([f, i]) - 1; while (k) { const u = (k - 1) >> 1; if (Q[u][0] <= Q[k][0]) break; [Q[u], Q[k]] = [Q[k], Q[u]]; k = u; } }, pop = () => { const t = Q[0], e = Q.pop(); if (Q.length) { Q[0] = e; let k = 0; for (;;) { let m = 2 * k + 1; if (m >= Q.length) break; if (m + 1 < Q.length && Q[m + 1][0] < Q[m][0]) m++; if (Q[k][0] <= Q[m][0]) break; [Q[k], Q[m]] = [Q[m], Q[k]]; k = m; } } return t; };
  const s = id(Math.round(start[0]) - X, Math.round(start[1]) - Z); cost[s] = 0; push(0, s); let end = -1;
  while (Q.length) {
    const [, i] = pop(), x = i % N - c, z = Math.floor(i / N) - c; if (Math.abs(x - gx) <= 1 && Math.abs(z - gz) <= 1) { end = i; break; }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { if (!a && !b) continue; const u = x + a, v = z + b; if (Math.abs(u) > c || Math.abs(v) > c || !free(F, u + X, v + Z)) continue; const j = id(u, v), w = cost[i] + Math.hypot(a, b); if (w < cost[j] - 1e-4) { cost[j] = w; back[j] = i; push(w + Math.hypot(u - gx, v - gz), j); } }
  }
  if (end < 0) return [goal]; const L = [goal]; for (let i = end; i >= 0; i = back[i]) L.unshift([i % N - c + X, Math.floor(i / N) - c + Z]); L[0] = start;
  const way = []; let at = 0; while (at < L.length - 1) { let k = L.length - 1; while (k > at + 1 && !clear(F, L[at], L[k])) k--; way.push(L[k]); at = k; } return way;
}
