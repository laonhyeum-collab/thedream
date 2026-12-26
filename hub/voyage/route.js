// 🧭 섬 자리와 뱃길 계산(그림 없음)
// 섬 자리: 세로 화면은 왼쪽 오른쪽 번갈아, 가로 화면은 물결처럼. 놀이가 많으면 두 줄로
export function layout(n, tall) {
  if (tall) return n <= 4 ? Array.from({ length: n }, (_, i) => { const s = i % 2 ? 1 : -1, z = (i - (n - 1) / 2) * (n < 4 ? 29 : 25); return { x: s * 6.8, z, r: 6.2, dock: [-s * 6.6, z + 6] }; })
    : Array.from({ length: n }, (_, i) => { const x = i % 2 ? 7.4 : -7.4, z = ((i >> 1) - (Math.ceil(n / 2) - 1) / 2) * 36; return { x, z, r: 5, dock: [x * 0.4, z + 13] }; });
  if (n <= 4) return Array.from({ length: n }, (_, i) => { const x = (i - (n - 1) / 2) * 19, z = i % 2 ? 9 : -9; return { x, z, r: 7, dock: [x, i % 2 ? z - 14 : z + 26] }; });
  const c = Math.ceil(n / 2); return Array.from({ length: n }, (_, i) => { const x = (i % c - (c - 1) / 2) * 20, z = i < c ? -15 : 15; return { x, z, r: 6, dock: [x - 2, z + 12] }; });
}
// 섬에 부딪히지 않는 길: 1.5칸 눈금으로 찾고, 곧게 갈 수 있는 곳은 곧게 편다 → [[x, z], …] 마지막은 목적지
export const GAP = 2.6;
export function route(from, to, isles) {
  const free = (x, z) => isles.every((p) => Math.hypot(p.x - x, p.z - z) >= p.r + GAP), clear = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.5); for (let i = 1; i < n; i++) if (!free(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };
  if (clear(from, to)) return [to];
  const U = 1.5, xs = [from[0], to[0], ...isles.flatMap((p) => [p.x - p.r, p.x + p.r])], zs = [from[1], to[1], ...isles.flatMap((p) => [p.z - p.r, p.z + p.r])], x0 = Math.min(...xs) - 6, z0 = Math.min(...zs) - 6, W = Math.ceil((Math.max(...xs) + 6 - x0) / U) + 1, H = Math.ceil((Math.max(...zs) + 6 - z0) / U) + 1;
  const cell = (q) => Math.round((q[0] - x0) / U) + Math.round((q[1] - z0) / U) * W, at = (c) => [x0 + (c % W) * U, z0 + Math.floor(c / W) * U], A = cell(from), B = cell(to), cost = new Map([[A, 0]]), prev = new Map(), open = [[0, A]], shut = new Set();
  while (open.length) {
    let k = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[k][0]) k = i; const [, c] = open.splice(k, 1)[0]; if (c === B) break; if (shut.has(c)) continue; shut.add(c); const cx = c % W, cz = Math.floor(c / W);
    for (let dx = -1; dx < 2; dx++) for (let dz = -1; dz < 2; dz++) { const x = cx + dx, z = cz + dz, m = x + z * W; if ((!dx && !dz) || x < 0 || z < 0 || x >= W || z >= H || (m !== B && !free(...at(m)))) continue; const g = cost.get(c) + Math.hypot(dx, dz); if (g < (cost.get(m) ?? 1e9)) { cost.set(m, g); prev.set(m, c); const e = at(m); open.push([g + Math.hypot(e[0] - to[0], e[1] - to[1]) / U, m]); } }
  }
  if (!prev.has(B)) return [to]; const raw = [to]; for (let c = prev.get(B); c !== A && c != null; c = prev.get(c)) raw.unshift(at(c)); raw.unshift(from);
  const way = []; for (let i = 0; i < raw.length - 1;) { let j = raw.length - 1; while (j > i + 1 && !clear(raw[i], raw[j])) j--; way.push(raw[j]); i = j; } return way;
}
