// 걷기 계산: 어디를 밟을 수 있는지, 한 칸 오르기·내려가기, 길 찾기. 그림을 모르는 계산만 있어요
import { W, D, X0, Z0, X1, Z1, id, inside } from './terrain.js';
export const key = (x, y, z) => (y + 40) * W * D + id(x, z);
/** land: build() 결과, blocks: Map(key → 색) 건물 칸, shut: Set(id) 아직 이어지지 않은 칸 */
export class Ground {
  constructor(land, blocks) { this.land = land; this.blocks = blocks; this.shut = new Set(); }
  solid(x, y, z) { return inside(x, z) && (y <= this.land.h[id(x, z)] || this.blocks.has(key(x, y, z))); }
  wet(x, z) { return inside(x, z) && this.land.water[id(x, z)] > -50; }
  /** 발 높이 y 에서 (x, z) 로 갈 때 밟을 윗면. 못 가면 null. up: 오를 수 있는 칸 수 */
  top(x, z, y, up = 1) { x = Math.round(x); z = Math.round(z); if (x <= X0 + 1 || x >= X1 - 1 || z <= Z0 + 1 || z >= Z1 - 1 || this.shut.has(id(x, z))) return null; let q = Math.floor(y + 0.01) + up; if (this.solid(x, q + 1, z) && this.solid(x, q, z)) return null; while (q > -6 && !this.solid(x, q, z)) q--; if (this.solid(x, q + 1, z) || this.solid(x, q + 2, z)) return null; const w = this.land.water[id(x, z)]; if (w > -50 && q < w) return null; return q + 0.5; }
  /** 몸 둘레 네 곳이 모두 괜찮아야 그 자리에 설 수 있어요 */
  stand(x, z, y, up = 1, r = 0.34) { let t = this.top(x, z, y, up); if (t === null) return null; for (const [a, b] of [[r, 0], [-r, 0], [0, r], [0, -r]]) { const q = this.top(x + a, z + b, y, up); if (q === null) return null; if (q > t) t = q; } return t; }
  /** 미끄러지듯 움직이기: 막히면 한쪽 방향으로만 */
  move(p, dx, dz, y, air = false) { const up = air ? 0 : 1, n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.3)); let [x, z] = p; for (let i = 0; i < n; i++) { const a = dx / n, b = dz / n; if (this.stand(x + a, z + b, y, up) !== null) { x += a; z += b; } else if (a && this.stand(x + a, z, y, up) !== null) x += a; else if (b && this.stand(x, z + b, y, up) !== null) z += b; else break; const t = this.top(x, z, y, up); if (!air && t !== null && t > y) y = t; } return [x, z]; }
  /** 칸 길 찾기. 지름길보다 밝은 길(path)을 좋아해요. 못 가면 가장 가까운 곳까지 */
  route(a, b, y0) {
    const s = [Math.round(a[0]), Math.round(a[1])], e = [Math.round(b[0]), Math.round(b[1])], best = new Map(), from = new Map(), heap = [], H = (x, z) => Math.hypot(x - e[0], z - e[1]), put = (f, v) => { let i = heap.push([f, v]) - 1; while (i) { const q = (i - 1) >> 1; if (heap[q][0] <= heap[i][0]) break; [heap[q], heap[i]] = [heap[i], heap[q]]; i = q; } }, pop = () => { const r = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return r; };
    const yy = this.top(...s, y0) ?? y0, k0 = id(...s); best.set(k0, [0, yy]); put(H(...s), [s[0], s[1], yy, 0]); let near = [H(...s), k0], n = 0, goal = null;
    while (heap.length && n++ < 26000) { const [, [x, z, y, g]] = pop(), k = id(x, z); if (best.get(k)[0] < g) continue; const d = H(x, z); if (d < near[0]) near = [d, k]; if (d < 1) { goal = k; break; }
      for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const X = x + i, Z = z + j, t = this.stand(X, Z, y); if (t === null || y - t > 3) continue; if (i && j && (this.stand(x + i, z, y) === null || this.stand(x, z + j, y) === null)) continue; const c = g + Math.hypot(i, j) * (this.land.m[id(X, Z)] === 'path' || this.blocks.has(key(X, Math.round(t - 0.5), Z)) ? 1 : 1.5) + Math.abs(t - y) * 0.4, q = id(X, Z), o = best.get(q); if (o && o[0] <= c) continue; best.set(q, [c, t]); from.set(q, k); put(c + H(X, Z), [X, Z, t, c]); } }
    const out = []; let k = goal ?? near[1]; while (k !== k0 && k !== undefined) { out.push([(k % W) + X0, Math.floor(k / W) + Z0]); k = from.get(k); } return { way: out.reverse(), ok: goal !== null };
  }
}
