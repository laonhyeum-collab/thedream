// 빛의 창: 가로와 세로의 분수만큼 빛이 비치는 창. 두 분수를 곱하면 빛의 넓이가 돼요
import { T, add, grp, box, cyl, tor } from '../../../../hub/3d/toy.js';
import { clear } from './kit.js';
import { PickPlay, tag } from './pick.js';
import { c } from '../tone.js';
import { F } from './problems5.js';
import { slide } from '../chase/music.js';
import * as snd from '../sound.js';
const BEAM = new T.MeshStandardMaterial({ color: '#FFD968', emissive: '#FFC53D', emissiveIntensity: 0.75, transparent: true, opacity: 0.72, roughness: 0.4 });
export class LightGame extends PickPlay {
  span = { w: 25, h: 13, y: 6.1, k: 0.1 }; spanN = { w: 18, h: 15.4, y: 6.8, k: 0.1 }; cast = { me: [-11.6, 0, 5, 2.7, 0.5], king: [11.8, 0, 4, 0.33, -0.4], meN: [-6.6, 0, 8, 2.2, 0.5], kingN: [6.9, 0, 8, 0.24, -0.4] };
  build() { const g = this.g; for (const x of [-1, 1]) { add(g, cyl(1, 1.2, 12.4, 24), '#A88C62', x * 11, 6.2, -3); add(g, box(3.2, 1, 3.2, 0.3), '#C2A674', x * 11, 12.4, -3); } add(g, box(26, 1.3, 3, 0.4), '#B3976A', 0, 13.4, -3); add(g, box(21, 12.4, 1, 0.3), '#C4A069', 0, 6.2, -3.4); this.pane = grp(g); this.sun = grp(g); add(this.sun, cyl(1.1, 1.1, 0.25, 36), new T.MeshStandardMaterial({ color: '#F4E0A8', metalness: 0.5, roughness: 0.15 }), 0, 0, 0, [Math.PI / 2, 0, 0]); add(this.sun, tor(1.1, 0.16), c.gold, 0, 0, 0); }
  set(q) { this.q ||= q; this.on = 0; this.picks(); this.layout(); }
  layout() {
    const q = this.q; if (!q) return; const N = this.narrow, G = this.pane, x = q.x[0] / q.x[1], y = q.y[0] / q.y[1], cx = Math.ceil(x - 1e-9), cy = Math.ceil(y - 1e-9), s = Math.min((N ? 11 : 13.4) / cx, (N ? 9 : 8.2) / cy), W = cx * s, H = cy * s, x0 = -W / 2 + (N ? 0.9 : 0.6), y0 = (this.y0 = Math.max(1.5, (N ? 6 : 5.4) - H / 2)); clear(G); add(G, box(W + 0.9, H + 0.9, 0.5, 0.25), c.dark, x0 + W / 2, y0 + H / 2, -0.5);
    for (let i = 0; i < cx; i++) for (let j = 0; j < cy; j++) add(G, box(s - 0.16, s - 0.16, 0.2, 0.08), '#6E9A92', x0 + (i + 0.5) * s, y0 + (j + 0.5) * s, -0.2); const ln = (w, h, a, b) => add(G, box(w, h, 0.06, 0.02), '#F1F4E0', a, b, -0.06); if (q.x[1] > 1) for (let i = 1; i < cx * q.x[1]; i++) ln(0.06, H, x0 + i * s / q.x[1], y0 + H / 2); if (q.y[1] > 1) for (let i = 1; i < cy * q.y[1]; i++) ln(W, 0.06, x0 + W / 2, y0 + i * s / q.y[1]);
    add(G, box(x * s, 0.5, 0.5, 0.15), '#E9A63A', x0 + x * s / 2, y0 + H + 0.9, 0); add(G, box(0.5, y * s, 0.5, 0.15), '#D9603F', x0 - 0.9, y0 + y * s / 2, 0); const h = N ? 1 : 1.15; tag(G, F(...q.x), x0 + x * s / 2, y0 + H + (q.x[1] > 1 ? 1.5 : 1.2), 0.5, h); tag(G, F(...q.y), x0 - (N ? 1.7 : 2), y0 + y * s / 2, 0.5, h); this.beam = grp(G, x0, y0, 0.1); add(this.beam, box(1, 1, 0.14, 0.01), BEAM, 0.5, 0.5, 0); this.beam.size = [x * s, y * s]; this.beam.visible = false; this.sun.position.set(x0 + W + (N ? 0.6 : 1.7), y0 + H + 1.2, 1); this.sun.rotation.set(0.3, -0.5, 0); if (this.on) this.grow(1);
  }
  grow(k) { const b = this.beam; this.on = k; b.visible = k > 0.01; b.scale.set(Math.max(0.01, b.size[0] * Math.min(1, k * 2)), Math.max(0.01, b.size[1] * Math.max(0.03, k * 2 - 1)), 1); }
  async press(k) { const q = this.q; this.act(); snd.tap(); await this.run(0.4, (u) => { this.sun.rotation.y = -0.5 + Math.sin(u * 9) * 0.3; }); const ok = this.ok(k); if (!ok) { this.sad = 1; this.wrong(this.nope(k)); if (this.tries > 1 && !this.on) { slide(300, 600, 0.6, 'sine', 0.05); await this.run(0.9, (u) => this.grow(u)); } return this.ready(); } this.on = 0; slide(300, 800, 0.9, 'sine', 0.06); await this.run(1, (u) => this.grow(u)); this.right(this.beam.position.x + this.beam.size[0] / 2, this.y0 + this.beam.size[1] / 2, 1); this.ar.shout('빛이 들어왔어요!', '#FFE07A'); await this.run(1.2, () => {}); this.on = 0; void q; this.next(); }
}
