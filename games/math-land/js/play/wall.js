// 비밀 상자 벽: 무늬·쌓기나무·덧셈표·곱셈표의 규칙을 찾아 빈 상자를 채워요
import { T, add, grp, box, cyl, ball, shape, label, M } from '../../../../hub/3d/toy.js';
import { Play, clear, CARD, ease, smooth } from './kit.js';
import { c, POP } from '../tone.js';
import { slide } from '../chase/music.js';
import * as snd from '../sound.js';
const HUE = { r: '#EF5540', y: '#FFC130', g: '#52A946' }, arrow = () => { const s = new T.Shape(); for (const [i, [x, y]] of [[-0.35, -1], [0.35, -1], [0.35, 0.05], [0.95, 0.05], [0, 1.05], [-0.95, 0.05], [-0.35, 0.05]].entries()) s[i ? 'lineTo' : 'moveTo'](x, y); s.closePath(); return s; };
const tile = (g, v) => { add(g, box(2.7, 2.7, 0.7, 0.2), CARD); if (v[0] === '■') add(g, box(1.8, 1.8, 0.3, 0.12), HUE[v[1]], 0, 0, 0.4); else add(g, shape(arrow(), 0.3, 0.04), HUE[v[1]], 0, 0, 0.45, [0, 0, -'↑→↓←'.indexOf(v[0]) * Math.PI / 2]); return g; };
const num = (g, v, k = CARD, fg = '#4A2A1A') => { add(g, box(2.7, 2.5, 0.9, 0.2), k); label(g, String(v), 1.5, fg, 0, 0, 0.48); return g; };
const hole = (g) => { add(g, box(2.7, 2.6, 0.9, 0.2), '#F37429'); label(g, '?', 1.9, '#FFFFFF', 0, 0, 0.48); return g; };
export class WallGame extends Play {
  span = { w: 27, h: 18.4, y: 8.2, k: 0.14 }; spanN = { w: 19.4, h: 23, y: 9.6, k: 0.14 }; cast = { me: [-11.4, 0, 6, 2.9, 0.5], king: [12, 0, 4, 0.36, -0.4], meN: [-6.9, 0, 10, 2.3, 0.5], kingN: [7.2, 0, 10, 0.25, -0.4] };
  build() { this.grid = grp(this.g); this.dock = grp(this.g); }
  set(q) { this.q ||= q; q = this.q; const t3 = q.as === 'tile'; clear(this.dock); this.C = []; if (t3) { add(this.dock, box(13.6, 0.6, 3, 0.25), c.wood, 0, 0.3, 5); this.C = q.list.map((v, i) => { const g = grp(this.dock, (i - 1) * 4.4, 2.9, 5); tile(g, v); g.userData = { i }; const t = grp(g, 0, -1.55, 0.7); add(t, cyl(0.62, 0.62, 0.3, 24), POP.go, 0, 0, 0, [Math.PI / 2, 0, 0]); label(t, String(i + 1), 0.9, '#43210A', 0, 0, 0.18); return g; }); } this.keys(q.list.map((v, i) => ({ k: String(i), t: t3 ? `${i + 1}번` : q.as === 'stack' ? `${v}개` : String(v), go: 1 }))); this.layout(); }
  layout() {
    const q = this.q; if (!q) return; const G = this.grid, N = this.narrow; clear(G); this.spot = null;
    if (q.as === 'stack') { G.position.set(0, N ? 5.4 : 3, 0); G.scale.setScalar(1); const cu = N ? 1.5 : 1.95, st = N ? 4.6 : 6; add(G, box(st * 4, 0.7, 3.6, 0.25), c.wood, 0, -0.35, 0); q.h.forEach((h, i) => { const g = grp(G, (i - 1.5) * st, 0, 0.2); for (let k = 0; k < h; k++) { let x, y; if (q.sq) { let r = 0, m = k; while (m >= i + 1 - r) { m -= i + 1 - r; r++; } x = m - i / 2; y = r; } else { x = k % 2 - 0.5; y = (k / 2) | 0; } add(g, box(cu * 0.96, cu * 0.96, cu * 0.96, 0.14), [c.red, c.gold, c.leaf][k % 3], x * cu, (y + 0.5) * cu, 0); } const t = grp(g, 0, -1.35, 1.9); add(t, box(2.6, 1.2, 0.2, 0.2), CARD); label(t, `${h}개`, 0.85, '#4A2A1A', 0, 0, 0.14); }); const g = (this.spot = grp(G, 1.5 * st, 2, 0)); hole(g); return; }
    const R = q.cells.length, C0 = q.cells[0].length, hd = q.head ? 1 : 0, w = C0 + hd, hN = R + hd, p = 3; G.scale.setScalar(Math.min(1, N ? 17.6 / (w * p) : 1, (N ? 16 : q.as === 'tile' ? 10 : 15) / (hN * p))); const s = G.scale.x; G.position.set(0, (q.as === 'tile' ? 5 : N ? 3 : 1) + hN * p * s / 2, -1); add(G, box(w * p + 1, hN * p + 1, 0.8, 0.4), '#E2AF7A', 0, 0, -0.6); const xy = (x, y) => [(x + hd - (w - 1) / 2) * p, ((hN - 1) / 2 - y - hd) * p];
    if (hd) { num(grp(G, ...xy(-1, -1), 0), q.op, '#4FA344', '#FFFFFF'); q.head[0].forEach((v, i) => num(grp(G, ...xy(i, -1), 0), v, '#FFCB51')); q.head[1].forEach((v, i) => num(grp(G, ...xy(-1, i), 0), v, '#FFCB51')); }
    q.cells.forEach((row, y) => row.forEach((v, x) => { const g = grp(G, ...xy(x, y), 0); if (q.hole[0] === y && q.hole[1] === x) { this.spot = g; hole(g); } else q.as === 'tile' ? tile(g, v) : num(g, v); }));
  }
  code(e) { return { Digit1: '0', Digit2: '1', Digit3: '2' }[e.code]; }
  up(e) { if (this.state !== 'ask' || !this.C.length) return; const i = this.which(e, this.C); if (i >= 0) this.press(String(i)); }
  async press(k) {
    const q = this.q, v = q.list[k], ok = v === q.want, g = grp(this.g), b = new T.Vector3(), a = this.C[k]?.position || new T.Vector3((k - 1) * 3, -1, 7), s = this.grid.scale.x; this.act(); snd.tap(); q.as === 'tile' ? tile(g, v) : num(g, q.as === 'stack' ? `${v}개` : v); this.spot.getWorldPosition(b); slide(300, 700, 0.3, 'sine', 0.06); await this.run(0.6, (u) => { const e = smooth(u); g.position.set(ease(a.x, b.x, e), ease(a.y, b.y, e) + Math.sin(u * 3.14) * 2, ease(a.z, b.z + 0.7, e)); g.scale.setScalar(ease(1, s, e)); });
    if (ok) { this.right(b.x, b.y, b.z + 2); this.ar.shout(q.as === 'tile' ? '규칙을 찾았어요!' : `${v}!`, '#FFE07A'); await this.run(1.3, (u) => { g.rotation.y = this.ar.calm ? 0 : smooth(Math.min(1, u * 1.6)) * 6.283; }); this.g.remove(g); return this.next(); }
    this.sad = 1; snd.plop(); const p = g.position.clone(); await this.run(0.5, (u) => { g.position.set(p.x + u * 2, p.y + Math.sin(u * 3.14) * 2 - u * 7, p.z + u * 4); g.rotation.z = -u * 3; }); this.g.remove(g); this.wrong('규칙에 맞지 않아요.'); this.ready();
  }
  tick(dt, t) { if (this.spot) this.spot.scale.setScalar(this.ar.calm || this.state !== 'ask' ? 1 : 1 + Math.sin(t * 4) * 0.04); void M; void ball; }
}
