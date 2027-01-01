// 책상 지도: 물건이 놓인 자리와 높이, 밟을 수 있는 곳, 길 찾기. 그림을 모르는 숫자만 있어요 (한 칸 = 말랑이 키의 1/5쯤)
export const EDGE = { x0: -88, x1: 88, z0: -50, z1: 50 };
/** 학년 자리: at 물건이 놓인 곳, stand 말랑이가 가서 서는 곳 */
export const GRADES = {
  1: { name: '수 블록', at: [-50, 3], stand: [-50, 14] }, 2: { name: '달걀판', at: [-2, 3], stand: [-2, 14] }, 3: { name: '나눔 피자', at: [44, 2], stand: [44, 14] },
  4: { name: '각도기', at: [54, -37], stand: [54, -28] }, 5: { name: '쌓기 블록', at: [3, -37], stand: [3, -27] }, 6: { name: '입체도형', at: [-52, -37], stand: [-52, -28] },
};
/** 학년 사이사이의 놀이 자리. open: 지금 놀 수 있어요, 나머지는 새 놀이를 넣을 빈자리예요 */
export const SPOTS = {
  stones: { name: '숫자 징검돌', at: [-46, 38], stand: [-69, 38], r: 21, open: true }, bounce: { name: '지우개 방방', at: [-4, 38], stand: [-4, 31], r: 9, open: true }, dice: { name: '주사위 마당', at: [46, 38], stand: [46, 32], r: 10, open: true },
  slide: { name: '자 미끄럼틀', at: [30, -37], stand: [21, -32], r: 10, open: true }, new1: { name: '새 놀이 자리', at: [-26, 3], r: 8.5 }, pond: { name: '물쟁반 종이배', at: [21, 3], stand: [21, 15], r: 10, open: true }, new2: { name: '새 놀이 자리', at: [24, 38], r: 8 }, new3: { name: '새 놀이 자리', at: [-25, -37], r: 8.5 },
};
/** 숫자 징검돌 열 개의 가운데 */
export const STONES = Array.from({ length: 10 }, (_, i) => [-66 + i * 4.6, 38 + Math.sin(i * 0.9) * 3.6]);
/** 자 미끄럼틀: 책 계단을 올라가서 자를 타고 앞으로 내려와요 */
export const BOOKS = [[22.5, -42, 1.5], [26.5, -42, 3], [30.5, -42, 4.5], [34.5, -42, 6]], SLIDE = { x: 34.5, z0: -37.5, z1: -21, y: 6, w: 5 };
export const START = [-66, 23];
/** 줄자 길. 여기 위에서는 더 빨리 달려요 */
export const TAPE = [[-76, 22], [-50, 22.6], [0, 23], [46, 22.6], [66, 18], [76, 4], [70, -12], [50, -19], [0, -19.5], [-50, -19], [-82, -19]];
const box = (x, z, w, d, h) => ({ x, z, w, d, h }), cyl = (x, z, r, h) => ({ x, z, r, h });
export const SOLID = [box(-59, 3, 7.4, 7.4, 7), box(-51, 3, 7.4, 7.4, 7), box(-43, 3, 7.4, 7.4, 7), box(-2, 3, 25, 13, 2.2), ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => cyl(-11.2 + (i % 5) * 4.6, i < 5 ? 0.3 : 5.7, 1.9, 5.4)), cyl(44, 2, 9.4, 1.6), box(54, -38, 28, 2.4, 15), box(3, -38, 16, 11, 12), ...[-67, -57, -47, -37].map((x) => cyl(x, -38, 4.4, 9)),
  ...BOOKS.map(([x, z, h]) => box(x, z, 4, 9, h)), box(-4, 38, 17, 8, 1.6), cyl(21, 3, 10, 2.4), cyl(41, 40, 3.6, 5), cyl(51.5, 37, 3.6, 5), ...STONES.map(([x, z]) => cyl(x, z, 1.9, 0.5)), box(-84, 27, 9, 15, 11)];
/** (x, z) 에서 밟는 높이 */
export function heightAt(x, z) {
  let h = 0; for (const s of SOLID) if (s.r ? (x - s.x) ** 2 + (z - s.z) ** 2 < s.r * s.r : Math.abs(x - s.x) < s.w / 2 && Math.abs(z - s.z) < s.d / 2) h = Math.max(h, s.h);
  if (Math.abs(x - SLIDE.x) < SLIDE.w / 2 && z > SLIDE.z0 && z < SLIDE.z1) h = Math.max(h, SLIDE.y * (1 - (z - SLIDE.z0) / (SLIDE.z1 - SLIDE.z0))); return h;
}
const Q = 2, NX = (EDGE.x1 - EDGE.x0) * Q + 1, NZ = (EDGE.z1 - EDGE.z0) * Q + 1, GX = EDGE.x1 - EDGE.x0 + 1, GZ = EDGE.z1 - EDGE.z0 + 1, R = 1.35;
export class Ground {
  constructor() { this.h = new Float32Array(NX * NZ); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) this.h[j * NX + i] = heightAt(EDGE.x0 + i / Q, EDGE.z0 + j / Q); }
  top(x, z) { const i = Math.round((x - EDGE.x0) * Q), j = Math.round((z - EDGE.z0) * Q); return i < 0 || j < 0 || i >= NX || j >= NZ ? Infinity : this.h[j * NX + i]; }
  /** 몸이 닿는 다섯 곳 가운데 가장 높은 곳 */
  under(x, z, r = R) { return Math.max(this.top(x, z), this.top(x + r, z), this.top(x - r, z), this.top(x, z + r), this.top(x, z - r)); }
  ok(x, z, y, up) { return x > EDGE.x0 + 2 && x < EDGE.x1 - 2 && z > EDGE.z0 + 2 && z < EDGE.z1 - 2 && this.under(x, z) <= y + up; }
  move(p, dx, dz, y, air) { const up = air ? 0.05 : 1.6, n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.5)); let [x, z] = p; for (let i = 0; i < n; i++) { const a = dx / n, b = dz / n; if (this.ok(x + a, z + b, y, up)) { x += a; z += b; } else if (a && this.ok(x + a, z, y, up)) x += a; else if (b && this.ok(x, z + b, y, up)) z += b; else break; if (!air) y = Math.max(y, this.under(x, z, 0.6)); } return [x, z]; }
  /** 칸 길 찾기. 못 가는 곳이면 가장 가까운 곳까지 */
  route(a, b, y0 = 0) {
    const cl = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(v))), s = [cl(a[0], EDGE.x0 + 3, EDGE.x1 - 3), cl(a[1], EDGE.z0 + 3, EDGE.z1 - 3)], e = [cl(b[0], EDGE.x0 + 3, EDGE.x1 - 3), cl(b[1], EDGE.z0 + 3, EDGE.z1 - 3)], key = (x, z) => (z - EDGE.z0) * GX + x - EDGE.x0, best = new Map(), from = new Map(), heap = [], H = (x, z) => Math.hypot(x - e[0], z - e[1]);
    const put = (f, v) => { let i = heap.push([f, v]) - 1; while (i) { const q = (i - 1) >> 1; if (heap[q][0] <= heap[i][0]) break; [heap[q], heap[i]] = [heap[i], heap[q]]; i = q; } }, pop = () => { const r = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; for (let i = 0; ;) { let k = i * 2 + 1; if (k >= heap.length) break; if (k + 1 < heap.length && heap[k + 1][0] < heap[k][0]) k++; if (heap[i][0] <= heap[k][0]) break; [heap[k], heap[i]] = [heap[i], heap[k]]; i = k; } } return r; };
    const k0 = key(...s); best.set(k0, 0); put(H(...s), [...s, y0, 0]); let near = [H(...s), k0], goal = null;
    while (heap.length) { const [, [x, z, y, g]] = pop(), k = key(x, z); if (best.get(k) < g) continue; const d = H(x, z); if (d < near[0]) near = [d, k]; if (d < 0.5) { goal = k; break; } for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const X = x + i, Z = z + j; if (!this.ok(X, Z, y, 1.4) || (i && j && (!this.ok(x + i, z, y, 1.4) || !this.ok(x, z + j, y, 1.4)))) continue; const t = this.under(X, Z, 0.5), c = g + Math.hypot(i, j) + (t > 0.3 ? 0.6 : 0), q = key(X, Z); if (best.has(q) && best.get(q) <= c) continue; best.set(q, c); from.set(q, k); put(c + H(X, Z), [X, Z, t, c]); } }
    const out = []; let k = goal ?? near[1]; while (k !== k0 && k !== undefined) { out.push([(k % GX) + EDGE.x0, Math.floor(k / GX) + EDGE.z0]); k = from.get(k); } return { way: out.reverse(), ok: goal !== null };
  }
}
/** 줄자 위인지 (길에서 4칸 안) */
export const onTape = (x, z) => { for (let i = 1; i < TAPE.length; i++) { const [a, b] = TAPE[i - 1], [c, d] = TAPE[i], p = c - a, q = d - b, t = Math.max(0, Math.min(1, ((x - a) * p + (z - b) * q) / (p * p + q * q))); if (Math.hypot(x - a - p * t, z - b - q * t) < 4) return true; } return false; };
