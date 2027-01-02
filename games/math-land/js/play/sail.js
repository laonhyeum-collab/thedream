// 삼각 돛단배: 알맞은 삼각형 돛을 골라 배를 띄워요
import { T, add, grp, box, cyl, cone, ball, shape, label } from '../../../../hub/3d/toy.js';
import { Play, clear, CARD, ease } from './kit.js';
import { tri } from './problems4b.js';
import { c } from '../tone.js';
import { slide } from '../chase/music.js';
import * as snd from '../sound.js';
const HUE = ['#D9603F', '#E9A63A', '#6FA04A'];
export class SailGame extends Play {
  span = { w: 27, h: 14, y: 6, k: 0.2 }; spanN = { w: 19.6, h: 16, y: 6.4, k: 0.2 }; cast = { me: [-12.2, 1.2, 7, 2.6, 0.5], king: [12.2, 1.2, 8, 0.26, -0.4], meN: [-6.8, 1.2, 9.6, 2.2, 0.5], kingN: [7.6, 0, 8.6, 0.24, -0.4] };
  build() { const g = this.g; add(g, box(60, 0.5, 24, 0.1), new T.MeshStandardMaterial({ color: '#2F8A8C', roughness: 0.25 }), 0, 0.2, -5.4); this.foam = Array.from({ length: 9 }, (_, i) => add(g, box(5 + (i % 3) * 2, 0.08, 0.28, 0.03), '#BFE6DC', ((i * 7) % 26) - 13, 0.5, 4 - i * 2)); add(g, box(30, 1.2, 4.4, 0.4), c.wood, 0, 0.6, 9); this.fleet = grp(g, 0, 0.5, 0); }
  set(q) { this.q ||= q; q = this.q; this.go0 = 0; this.keys(q.as === 'pick' ? q.list.map((_, i) => ({ k: 'p' + i, t: `${i + 1}번`, go: 1 })) : q.list.map((v, i) => ({ k: 'n' + i, t: v + (q.unit || ''), go: 1 }))).classList.toggle('tight', q.as === 'name'); this.layout(); }
  boat(x, k, o, W, H, i) {
    const g = grp(this.fleet, x, 0, 0), P = tri(o), xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys), s = Math.min(W / w, H / h), cx = (Math.max(...xs) + Math.min(...xs)) / 2, V = P.map(([a, b]) => [(a - cx) * s, b * s + 2.9]), bw = Math.min(W, Math.max(3.4, w * s * 0.9)); g.userData.i = i; add(g, cyl(bw * 0.56, bw * 0.4, 1.5, 28), c.wood, 0, 0.8, 0, null, [1, 1, 0.5]); add(g, cyl(bw * 0.58, bw * 0.58, 0.25, 28), '#F4E3C4', 0, 1.6, 0, null, [1, 1, 0.5]); add(g, cyl(0.14, 0.14, h * s + 1.9, 10), c.dark, V[2][0], 1.6 + (h * s + 1.3) / 2, -0.35); const S = new T.Shape(V.map(([a, b]) => new T.Vector2(a, b))); add(g, shape(S, 0.3, 0.05), k, 0, 0, 0); const m = [(V[0][0] + V[1][0] + V[2][0]) / 3, (V[0][1] + V[1][1] + V[2][1]) / 3];
    const tag = (t, a, b, hh = 0.95, col) => { const q = grp(g, a, b, 0.55); add(q, box(0.5 + t.length * hh * 0.55, hh + 0.35, 0.16, 0.22), col || CARD); label(q, t, hh, '#4A2A1A', 0, 0, 0.1); }; return { g, V, m, tag };
  }
  layout() {
    const q = this.q; if (!q) return; const N = this.narrow; clear(this.fleet); this.B = []; const side = (b, i, t) => { const [p, r] = [[1, 2], [0, 2], [0, 1]][i], x = (b.V[p][0] + b.V[r][0]) / 2, y = (b.V[p][1] + b.V[r][1]) / 2, d = Math.hypot(x - b.m[0], y - b.m[1]) || 1; b.tag(t, x + (x - b.m[0]) / d * 0.35, y + (y - b.m[1]) / d * 0.35, N ? 0.85 : 1); };
    if (q.as === 'pick') { const st = N ? 6.2 : 8.2; q.list.forEach((o, i) => { const b = this.boat((i - 1) * st, HUE[i], o, st * 0.78, N ? 6.6 : 6.4, i); this.B.push(b.g); if (o.s) o.s.forEach((v, k) => side(b, k, String(v))); }); return; }
    const f = q.fig, b = this.boat(0, HUE[1], f.s ? { s: f.s } : { g: f.g }, N ? 13 : 13, N ? 8.6 : 7.6, 0); this.B.push(b.g); const ang = (i, t, k) => { const [x, y] = b.V[i], a = [1, 2, 0].map((_, j) => b.V[(i + 1 + j) % 3]), D = [a[0], a[1]].map(([u, v]) => { const d = Math.hypot(u - x, v - y); return [(u - x) / d, (v - y) / d]; }), e = [D[0][0] + D[1][0], D[0][1] + D[1][1]], d = Math.hypot(...e) || 1, r = f.g && f.g[i] < 45 ? 3.1 : 1.9; b.tag(t, x + e[0] / d * r, y + e[1] / d * r, 1, k); }; f.show.forEach((i) => ang(i, `${f.g[i]}°`)); if (f.q >= 0) ang(f.q, '□', '#FFE07A'); if (f.len) { side(b, 1, `${f.s[1]}cm`); side(b, 2, `${f.s[2]}cm`); } if (q.as === 'num' && !(f.g && f.g[0] === 60)) for (const i of [0, 1]) { const [p, r] = i ? [0, 2] : [1, 2], A = b.V[p], C = b.V[r], x = (A[0] + C[0]) / 2, y = (A[1] + C[1]) / 2; add(b.g, box(0.9, 0.16, 0.16, 0.04), '#FFF6E2', x, y, 0.25, [0, 0, Math.atan2(C[1] - A[1], C[0] - A[0]) + Math.PI / 2]); }
  }
  code(e) { const m = e.code.match(/^Digit([1-3])$/); return m ? (this.q.as === 'pick' ? 'p' : 'n') + (m[1] - 1) : undefined; }
  up(e) { if (this.state !== 'ask' || this.q.as !== 'pick') return; const i = this.which(e, this.B); if (i >= 0) this.press('p' + i); }
  async press(k) {
    const q = this.q, i = +k[1], p = q.as === 'pick', ok = (p ? i : q.list[i]) === q.want, B = this.B[p ? i : 0]; this.act(); snd.tap(); await this.run(0.45, (u) => { B.rotation.z = Math.sin(u * 9.4) * 0.07 * (1 - u); }); if (!ok) { this.sad = 1; const t = String(q.list[i]); this.wrong(p ? `${i + 1}번은 아니에요.` : `${t}${q.unit || ''}${q.unit === 'cm' || q.unit === '°' ? '가' : '이'} 아니에요.`); return this.ready(); }
    this.right(B.position.x, 7, 1); this.ar.shout(p ? '출발!' : `${q.want}${q.unit || ''}!`, '#FFE07A'); await this.run(0.7, () => {}); this.sailing = 1; slide(200, 420, 0.7, 'triangle', 0.06); const x = B.position.x; await this.run(1, (u) => { B.position.x = x + u * u * 34; B.rotation.z = -u * 0.1; }); this.sailing = 0; this.next();
  }
  tick(dt, t) { void dt; void ease; void cone; void ball; if (this.ar.calm) return; this.fleet.children.forEach((b, i) => { b.position.y = Math.sin(t * 1.7 + i * 1.3) * 0.16; if (this.state === 'ask') b.rotation.z = Math.sin(t * 1.3 + i) * 0.02; }); this.foam.forEach((f, i) => { f.position.x = ((i * 7) % 26) - 13 + Math.sin(t * 0.5 + i) * 2; }); }
}
