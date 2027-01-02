// 씨앗 대포: 밭을 한 칸씩 나누어 씨앗을 쏘아요. 밭을 누르면 한 칸씩 놓아 볼 수 있어요
import { add, grp, box, cyl, ball, cone } from '../../../../hub/3d/toy.js';
import { clear, ease } from './kit.js';
import { PickPlay, tag } from './pick.js';
import { c } from '../tone.js';
import { F } from './problems5.js';
import { slide } from '../chase/music.js';
import * as snd from '../sound.js';
const PC = ['#8FB257', '#C9A24A'], FL = ['#E8574A', '#F2C14A', '#E58FA0', '#FFF1D2'];
export class SeedGame extends PickPlay {
  span = { w: 25, h: 9.6, y: 3.2, k: 0.55 }; spanN = { w: 18, h: 13, y: 3.6, k: 0.55 }; cast = { me: [-11.4, 0, 6, 2.7, 0.5], king: [11.4, 0, 6, 0.3, -0.4], meN: [-6.6, 0, 10, 2.2, 0.5], kingN: [7, 0, 10, 0.24, -0.4] };
  build() { const g = this.g; for (let i = 0; i < 9; i++) { const x = -14 + i * 3.5; add(g, cyl(0.3, 0.4, 2, 10), c.wood, x, 1, -7.4 - (i % 2)); add(g, ball(1.5, 18), i % 2 ? '#6F8F4A' : '#7DA04E', x, 2.8, -7.4 - (i % 2)); } const k = (this.gun = grp(g)); add(k, box(2, 1, 2, 0.3), c.wood, 0, 0.5, 0); for (const z of [-1.1, 1.1]) add(k, cyl(0.8, 0.8, 0.3, 24), c.dark, 0, 0.8, z, [Math.PI / 2, 0, 0]); this.tube = grp(k, 0, 1.4, 0); this.tube.rotation.z = -0.8; add(this.tube, cyl(0.62, 0.8, 2.6, 24), c.red, 0, 0.8, 0); add(this.tube, cyl(0.78, 0.78, 0.4, 24), c.gold, 0, 2.1, 0); this.field = grp(g); }
  set(q) { this.q ||= q; this.put = 0; this.grown = 0; this.picks(); this.layout(); }
  layout() {
    const q = this.q; if (!q) return; const N = this.narrow, G = this.field, x = q.x[0] / q.x[1], y = q.y[0] / q.y[1], W = N ? 14.6 : 18.6, u = (this.u = W / Math.max(x, y)), x0 = (this.x0 = N ? -7 : -8), n = x / y; clear(G); this.gun.position.set(x0 - (N ? 0.4 : 2.2), 0, N ? -4.4 : -1); this.gun.scale.setScalar(N ? 0.7 : 0.9); add(G, box(x * u + 0.5, 0.7, 4.4, 0.25), '#6B4630', x0 + x * u / 2, 0.3, 0); add(G, box(x * u, 0.3, 3.9, 0.1), '#8A5C3C', x0 + x * u / 2, 0.62, 0); if (q.x[1] > 1) for (let i = 1; i < q.x[0]; i++) add(G, box(0.07, 0.08, 3.9, 0.02), '#F1DDB4', x0 + i * u / q.x[1], 0.8, 0);
    add(G, box(x * u, 0.3, 0.3, 0.1), c.red, x0 + x * u / 2, 1.2, -2.9); tag(G, F(...q.x), x0 + x * u / 2, 2.2, -2.9, N ? 1.05 : 1.2, { rx: -0.3 }); add(G, box(y * u - 0.1, 0.5, 1.3, 0.15), PC[1], x0 + y * u / 2, 0.4, 3.6); tag(G, F(...q.y), x0 + y * u + 1, 1, 3.9, N ? 1 : 1.1, { rx: -0.5 });
    this.P = []; for (let i = 0; i < Math.ceil(n - 1e-9); i++) { const w = Math.min(1, n - i) * y * u, g = grp(G, x0 + i * y * u + w / 2, 0.85, 0); add(g, box(Math.max(0.1, w - 0.1), 0.24, 3.6, 0.08), PC[i % 2], 0, 0, 0); g.bud = grp(g); const m = Math.max(1, Math.min(3, Math.round(w / 1.3))); for (let j = 0; j < m; j++) { const X = (j - (m - 1) / 2) * w / m, b = grp(g.bud, X, 0.1, (j % 2 ? -0.8 : 0.6)); add(b, cyl(0.09, 0.09, 1.3, 8), c.leaf, 0, 0.6, 0); for (let p = 0; p < 5; p++) add(b, ball(0.26, 10), FL[i % 4], Math.sin(p * 1.257) * 0.36, 1.4 + Math.cos(p * 1.257) * 0.36, 0); add(b, ball(0.25, 10), '#8A5233', 0, 1.4, 0.12); } this.P.push(g); } this.show();
  }
  show() { this.P.forEach((g, i) => { g.visible = i < this.put; g.bud.visible = this.grown > 0; }); }
  up(e) { if (this.state !== 'ask') return; const h = this.hit(e, [this.field]); if (!h) return; this.put = this.put >= this.P.length ? 0 : this.put + 1; snd.pop(3 + this.put); this.show(); }
  async press(k) {
    const q = this.q; this.act(); snd.tap(); if (!this.ok(k)) { await this.run(0.4, (u) => { this.tube.rotation.z = -0.8 + Math.sin(u * 9) * 0.15; }); this.sad = 1; this.wrong(this.nope(k)); if (this.tries > 1) { this.put = this.P.length; this.show(); } return this.ready(); }
    this.put = 0; this.grown = 1; this.show(); const s = Math.min(0.26, 1.7 / this.P.length); for (let i = 0; i < this.P.length; i++) { const g = this.P[i]; slide(260 + i * 40, 520 + i * 40, 0.12, 'square', 0.04); this.fx.burst(this.gun.position.x + 1.6, 3, this.gun.position.z, { n: 4, power: 4, up: 3, size: 0.25, life: 0.3, colors: [0xFFF6DC] }); this.put = i + 1; this.show(); await this.run(s, (u) => { this.tube.rotation.z = -0.8 + Math.sin(u * 3.14) * 0.25; g.position.y = 0.85 + (1 - u) * 3; g.bud.scale.setScalar(Math.max(0.01, u)); }); this.fx.burst(g.position.x, 1.4, 0, { n: 5, power: 3, up: 3, size: 0.22, life: 0.4, colors: [0x8A5C3C, 0xC9A24A] }); }
    this.right(0, 4, 0); this.ar.shout(q.whole && !/몇 병/.test(q.sub) ? `${q.want}칸!` : '꽃이 피었어요!', '#FFE07A'); await this.run(1.2, () => {}); this.next(); void ease; void cone;
  }
}
