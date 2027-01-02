// 광석 승강기: 답을 적으면 승강기가 그만큼 내려가요. 빛나는 광석 앞에 멈춰요
import { T, add, grp, box, cyl, ball, rn, tor } from '../../../../hub/3d/toy.js';
import { clear, ease } from './kit.js';
import { PadPlay } from './pad.js';
import { tag } from './pick.js';
import { dc } from './problems4b.js';
import { c } from '../tone.js';
import { slide } from '../chase/music.js';
import * as snd from '../sound.js';
const TOP = 11.6, GEM = new T.MeshStandardMaterial({ color: '#3BC0B2', emissive: '#32A498', emissiveIntensity: 0.7, roughness: 0.2, flatShading: true });
export class MineGame extends PadPlay {
  GO = '출발'; side = 340; dot = true; H = 10; span = { w: 17, h: 12.8, y: 7.5, k: 0.05 }; spanN = { w: 15.4, h: 14.4, y: 7.2, k: 0.05 }; cast = { king: [-9, 1.6, 2.4, 0.34, 0.4], kingN: [6.2, 0, 4, 0.22, -0.4] }; y0 = 0;
  build() {
    const g = this.g; ['#E0AA71', '#DDA367', '#E0A971', '#B07550', '#A06A48'].forEach((k, i) => add(g, box(24, 2.56, 3, 0.25), k, 0, TOP - 0.9 - i * 2.5, -2.4)); add(g, box(24.6, 0.7, 3.6, 0.3), '#55B049', 0, TOP + 0.7, -2.2); for (let i = 0; i < 22; i++) { const x = (rn(i) - 0.5) * 22; if (Math.abs(x) < 3.2) continue; add(g, ball(0.25 + rn(i + 5) * 0.4, 12), i % 3 ? '#7C8A95' : '#DEA469', x, 0.8 + rn(i + 9) * 10, -0.9, null, [1.3, 0.8, 0.5]); } add(g, box(4.6, 12.6, 0.4, 0.2), '#50403A', 0, 5.9, -0.8);
    for (const x of [-2.4, 2.4]) { add(g, box(0.4, 13.6, 0.5, 0.12), c.wood, x, 6.6, -0.4); } for (let i = 0; i < 4; i++) add(g, box(5.2, 0.3, 0.3, 0.1), c.wood, 0, 1.6 + i * 3, -0.65); add(g, box(6.4, 0.6, 1.4, 0.2), c.wood, 0, TOP + 2.1, -0.2); this.wheel = grp(g, 0, TOP + 2, 0.7); add(this.wheel, tor(0.75, 0.16), c.gold, 0, 0, 0); for (const r of [0, 1.57]) add(this.wheel, box(1.4, 0.16, 0.14, 0.04), c.gold, 0, 0, 0, [0, 0, r]); this.rule = grp(g); this.ore = grp(g, 3.4, 0, 0.2); for (const [x, y, s, r] of [[0, 0, 0.75, 0.2], [0.9, -0.2, 0.5, -0.5], [0.5, 0.6, 0.45, 0.7]]) add(this.ore, new T.OctahedronGeometry(s), GEM, x, y, 0, [0, r, r], [0.8, 1.3, 0.8]); add(this.ore, box(1.5, 0.16, 0.2, 0.05), '#FFD968', -1.3, 0, 0.1);
    this.cage = grp(g, 0, TOP, 0.4); add(this.cage, box(3.9, 0.3, 2, 0.1), c.gold, 0, 0, 0); add(this.cage, box(3.9, 0.24, 2, 0.1), c.gold, 0, 2.6, 0); for (const x of [-1.8, 1.8]) for (const z of [-0.85, 0.85]) add(this.cage, cyl(0.08, 0.08, 2.6, 8), c.gold, x, 1.3, z); this.rope = add(g, cyl(0.07, 0.07, 1, 8), '#FFEAC3', 0, 0, 0.4); this.pad();
  }
  set(q) { this.q ||= q; this.reset(); this.d = 0; this.layout(); }
  dep(v) { return v / (this.q.span * 1000) * this.H; }
  layout() { const q = this.q; if (!q) return; clear(this.rule); for (let i = 0; i <= 20; i++) { const y = TOP - i / 20 * this.H, b = i % 2 === 0; add(this.rule, box(b ? 0.9 : 0.5, 0.08, 0.1, 0.02), '#FFF8E9', -2.9 - (b ? 0 : -0.2), y, 0); if (this.narrow ? b : i % 4 === 0) tag(this.rule, q.span === 1 ? String(i / 20) : String(i / 20 * q.span), this.narrow ? -4.4 : -4.7, y, 0.1, this.narrow ? 0.68 : 1.1, { w: this.narrow ? 1.9 : 2.7 }); } this.ore.position.y = TOP - this.dep(q.want); }
  async go() {
    const q = this.q, v = Math.round(+this.val[0] * 1000); this.memo(false); this.act(); const to = Math.min(this.dep(v), this.H + 0.8), far = v > q.span * 1000; snd.tap(); slide(360, 150, 1.1, 'triangle', 0.06); await this.run(1.3, (k) => { this.d = to * (1 - (1 - k) ** 3); });
    if (v === q.want) { this.right(3.6, this.ore.position.y, 2); this.ar.shout(`${dc(v)}!`, '#FFE07A'); this.joy = 1; this.fx.burst(3.6, this.ore.position.y, 1.4, { n: 24, power: 7, up: 6, size: 0.32, colors: [0x4FC0B0, 0xFFD968, 0xFFFFFF] }); await this.run(1.2, () => {}); this.joy = 0; return this.next(); }
    await this.run(0.5, () => {}); this.sad = 1; this.reset(); this.wrong(far ? '너무 깊이 갔어요.' : v > q.want ? `${dc(v)}만큼 내려갔어요. 조금 지나쳤어요.` : `${dc(v)}만큼 내려갔어요. 더 내려가야 해요.`); await this.run(0.5, (k) => { this.d = ease(to, 0, k); }); this.ready();
  }
  tick(dt, t) { void dt; const y = TOP - (this.d || 0); this.cage.position.y = y; this.wheel.rotation.z = -(this.d || 0) * 1.3; this.rope.scale.y = TOP + 2 - y - 2.6; this.rope.position.y = (TOP + 2 + y + 2.6) / 2; this.rope.visible = this.rope.scale.y > 0.02; this.box.position.set(0, y + 0.15, 0.4); this.box.scale.setScalar(1.85); this.ry = 0; if (!this.ar.calm) this.ore.scale.setScalar(1 + Math.sin(t * (this.joy ? 14 : 3)) * (this.joy ? 0.2 : 0.06)); }
}
