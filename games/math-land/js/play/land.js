// 유적 땅 두르기: 지도에 그려진 땅의 둘레와 넓이를 구해요. 두 번째 틀리면 땅을 옮기거나 하나 더 붙여 보여 줘요
import { T, add, grp, cyl, box, label, shape } from '../../../../hub/3d/toy.js';
import { clear, smooth, CARD } from './kit.js';
import { PadPlay } from './pad.js';
import { c, POP } from '../tone.js';
import * as snd from '../sound.js';
/** 땅 모양의 꼭짓점 (한 칸이 1 m) */
export const pts = (f) => { const { k, w, h, s = 0, a } = f; if (k === 'reg') { const r = f.s / 2 / Math.sin(Math.PI / f.n); return Array.from({ length: f.n }, (_, i) => { const t = -Math.PI / 2 - Math.PI / f.n + i * 2 * Math.PI / f.n; return [Math.cos(t) * r, Math.sin(t) * r]; }); } return k === 'para' ? [[0, 0], [w, 0], [w + s, h], [s, h]] : k === 'tri' ? [[0, 0], [w, 0], [s, h]] : k === 'trap' ? [[0, 0], [w, 0], [s + a, h], [s, h]] : k === 'rho' ? [[w / 2, 0], [w, h / 2], [w / 2, h], [0, h / 2]] : [[0, 0], [w, 0], [w, h], [0, h]]; };
const SOIL = '#C98A4E', GRASS = '#5FA35A';
export class LandGame extends PadPlay {
  GO = '두르기'; span = { w: 27, h: 12.6, y: 7, k: 0.5 }; spanN = { w: 19.8, h: 14, y: 7.4, k: 0.5 };
  cast = { me: [-11.8, 0, 5, 2.7, 0.5], king: [12.2, 0, 3.4, 0.38, -0.4], meN: [-7.8, 0, 7.4, 2.1, 0.5], kingN: [8, 0, 7.2, 0.25, -0.4] };
  boxes(q) { return [q.unit === 'm' ? 'm' : 'm²']; }
  build() { const m = (this.map = grp(this.g)); m.rotation.x = -0.62; add(m, box(20.6, 14.2, 0.7, 0.5), '#7A4830', 0, 0, -0.75); add(m, box(19.6, 13.2, 0.4, 0.3), '#F2DFB4', 0, 0, -0.35); this.soil = grp(m); this.lines = grp(m); this.more = grp(m); this.fence = grp(m); this.pad(); }
  layout() { const n = this.narrow; this.map.position.set(0, n ? 8 : 7, n ? 0 : -0.6); this.map.scale.setScalar(n ? 0.9 : 1); }
  xy([x, y]) { return [(x - this.ox) * this.u, (y - this.oy) * this.u]; }
  poly(g, P, k, d = 0.5, z = 0) { const s = new T.Shape(P.map((p) => new T.Vector2(...this.xy(p)))); return add(g, shape(s, d, 0.05), k, 0, 0, z); }
  bar(g, a, b, k, t = 0.16, z = 0.9) { const A = this.xy(a), B = this.xy(b), L = Math.hypot(B[0] - A[0], B[1] - A[1]); return add(g, box(L, t, t, t * 0.3), k, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, z, [0, 0, Math.atan2(B[1] - A[1], B[0] - A[0])]); }
  /** 길이 표: 두 점 사이 가운데에서 살짝 벗어난 곳 */
  tag(a, b, t, dx, dy, k = CARD) { const A = this.xy(a), B = this.xy(b), g = grp(this.lines, (A[0] + B[0]) / 2 + dx, (A[1] + B[1]) / 2 + dy, 1); add(g, box(0.95 * t.length + 0.6, 1.9, 0.24, 0.3), k); label(g, t, 1.5, '#4A2A1A', 0, 0, 0.14); return g; }
  set(q) {
    this.q ||= q; this.reset(); for (const g of [this.soil, this.lines, this.more, this.fence]) clear(g); const f = q.f, P = pts(f), X = P.map((p) => p[0]), Yy = P.map((p) => p[1]), x1 = f.k === 'tri' ? f.w + f.s : f.k === 'trap' ? f.w + f.a + f.s : Math.max(...X), x0 = Math.min(...X), y0 = Math.min(...Yy), y1 = Math.max(...Yy), h = y1 - y0; this.u = Math.min(15.4 / (x1 - x0), 8 / h); this.ox = (x0 + (f.k === 'tri' || f.k === 'trap' ? Math.max(...X) * 0.45 + x1 * 0.55 : x1)) / 2; this.oy = (y0 + y1) / 2 - 0.1; this.P = P;
    this.land1 = this.poly(this.soil, P, SOIL); P.forEach((p, i) => this.bar(this.soil, p, P[(i + 1) % P.length], '#8A5A3C', 0.2, 0.56)); const m = (v) => `${v} m`, hid = f.hide === 'h';
    if (f.k === 'reg') return this.tag(P[0], P[1], m(f.s), 0, -1.35), this.layout(); const H = hid ? '□ m' : m(f.h);
    if (f.k === 'rho') { this.bar(this.lines, [0, f.h / 2], [f.w, f.h / 2], '#FFF1D2', 0.16, 0.62); this.bar(this.lines, [f.w / 2, 0], [f.w / 2, f.h], '#FFF1D2', 0.16, 0.62); this.tag([0, f.h / 2], [f.w * 0.5, f.h / 2], m(f.w), 0, 0); this.tag([f.w / 2, f.h / 2], [f.w / 2, f.h], H, 0, 0.3); return this.layout(); }
    this.tag([0, 0], [f.w, 0], m(f.w), 0, -1.35); if (f.k === 'trap') this.tag([f.s, f.h], [f.s + f.a, f.h], m(f.a), 0, 1.35); if (f.k === 'rect' || f.k === 'sq') this.tag([f.w, 0], [f.w, f.h], H, 2.2, 0); else { const x = f.s, n = Math.max(3, Math.round(f.h * this.u / 0.9)); for (let i = 0; i < n; i++) this.bar(this.lines, [x, f.h * (i + 0.15) / n], [x, f.h * (i + 0.75) / n], '#E5392E', 0.16, 0.64); const e = 0.55 / this.u; this.bar(this.lines, [x, e], [x + (x < f.w ? e : -e), e], '#E5392E', 0.14, 0.64); this.bar(this.lines, [x + (x < f.w ? e : -e), 0], [x + (x < f.w ? e : -e), e], '#E5392E', 0.14, 0.64); const mid = x * this.u > 2.4 && x <= f.w; this.tag([x, 0], [x, f.h], H, f.k === 'para' ? 2.3 : mid || x > 0 ? (x < f.w * 0.6 ? 2.3 : -2.3) : -2.3, f.k === 'tri' ? -f.h * this.u * 0.16 : 0); } this.layout();
  }
  /** 도움: 평행사변형은 잘라 옮기고, 삼각형과 사다리꼴은 하나 더 붙이고, 마름모는 직사각형으로 둘러싸요 */
  aid() { clear(this.more); const f = this.q.f, P = this.P, k = '#F2C14E'; if (f.k === 'para') this.poly(this.more, [[f.w, 0], [f.w + f.s, 0], [f.w + f.s, f.h]], k, 0.3, 0.02); else if (f.k === 'tri') this.poly(this.more, [[f.w, 0], [f.w + f.s, f.h], [f.s, f.h]], k, 0.3, 0.02); else if (f.k === 'trap') this.poly(this.more, [[f.w, 0], [f.w + f.a, 0], [f.w + f.a + f.s, f.h].map((v, i) => (i ? v : f.w + f.s + f.a)), [f.s + f.a, f.h]], k, 0.3, 0.02); else if (f.k === 'rho') this.poly(this.more, [[0, 0], [f.w, 0], [f.w, f.h], [0, f.h]], k, 0.3, 0.02); void P; }
  async go() {
    const q = this.q, v = +this.val[0]; this.memo(false); this.act(); snd.tap(); await this.run(0.45, () => {}); if (v !== q.want) { this.sad = 1; this.shake = 0.25; this.reset(); this.wrong(`${v}${/[2459]$/.test(v) ? '가' : '이'} 아니에요.`); this.aid(); return this.ready(); }
    clear(this.more); const P = this.P, N = P.length, L = P.map((p, i) => { const a = this.xy(p), b = this.xy(P[(i + 1) % N]); return [a, b, Math.hypot(b[0] - a[0], b[1] - a[1])]; }); const posts = L.flatMap(([a, b, l]) => { const n = Math.max(2, Math.round(l / 1.5)); return Array.from({ length: n }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]); }); let put = 0; await this.run(0.9, (k) => { while (put < k * posts.length && put < posts.length) { const [x, y] = posts[put]; const p = grp(this.fence, x, y, 0.5); add(p, cyl(0.2, 0.24, 1.5, 10), '#FFF1D2', 0, 0, 0.7, [Math.PI / 2, 0, 0]); put++; if (put % 3 === 0) snd.pop(put / 3 | 0); } }); P.forEach((p, i) => this.bar(this.fence, p, P[(i + 1) % N], '#FFF1D2', 0.24, 1.55)); this.land1.material = (this.mGrass ||= new T.MeshStandardMaterial({ color: GRASS, roughness: 0.8 }));
    this.right(0, this.map.position.y, 4); this.ar.shout(`${v} ${q.unit}!`, '#FFE07A'); await this.run(1.2, (k) => { this.land1.scale.z = 1 + Math.sin(k * Math.PI) * 0.6; }); this.next(); void smooth; void c; void POP;
  }
}
