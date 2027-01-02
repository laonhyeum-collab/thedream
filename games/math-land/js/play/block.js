// 블록 공장: 십 모형과 낱개가 여러 줄 있어요. 모두 모으면 얼마인지 셈해요. 낱개 10개는 십 모형 하나로 바뀌어요
import { add, grp, cyl, box, label } from '../../../../hub/3d/toy.js';
import { clear, smooth, ease, CARD } from './kit.js';
import { PadPlay } from './pad.js';
import { c } from '../tone.js';
import * as snd from '../sound.js';
const S = 1.12;
export class BlockGame extends PadPlay {
  GO = '만들기'; span = { w: 27, h: 14.6, y: 7.6, k: 0.12 }; spanN = { w: 19.8, h: 16.5, y: 8, k: 0.12 };
  cast = { me: [-12, 0, 4, 2.9, 0.5], king: [12.6, 0, 3, 0.4, -0.4], meN: [-7.4, 0, 7, 2.2, 0.5], kingN: [7.8, 0, 7, 0.26, -0.4] };
  build() { const m = (this.mac = grp(this.g)); add(m, box(20.4, 14, 1.4, 0.8), '#936142', 0, 0, -1.1); add(m, box(19, 12.6, 0.4, 0.4), '#FFF8E9', 0, 0, -0.35); this.gear = [-1, 1].map((s) => { const g = grp(m, s * 9.8, 6.4, 0); add(g, cyl(1.5, 1.5, 0.8, 30), c.gold, 0, 0, 0, [Math.PI / 2, 0, 0]); for (let i = 0; i < 8; i++) add(g, box(0.7, 0.8, 0.76, 0.1), c.gold, Math.cos(i * 0.785) * 1.7, Math.sin(i * 0.785) * 1.7, 0, [0, 0, i * 0.785 - Math.PI / 2]); add(g, cyl(0.5, 0.5, 1, 20), c.dark, 0, 0, 0, [Math.PI / 2, 0, 0]); return g; }); this.head = grp(m); for (const [x, t, k] of [[-4.5, '10', c.gold], [4.9, '1', c.leaf]]) { const h = grp(this.head, x, 5.3, 0.1); add(h, box(t === '10' ? 2.3 : 1.5, 1.4, 0.6, 0.2), k); label(h, t, 1.05, '#FFFDF5', 0, 0, 0.34); } add(m, box(0.1, 11, 0.1, 0.03), '#E7BD91', 0.5, -0.4, -0.1); this.rows = grp(m); this.pad(); }
  layout() { const n = this.narrow; this.mac.position.set(0, n ? 9 : 7.8, 0); this.mac.scale.setScalar(n ? 0.92 : 0.96); }
  set(q) { this.q ||= q; this.reset(); clear(this.rows); const tn = (q.a / 10) | 0, o = q.a % 10; this.row = Array.from({ length: q.b }, (_, r) => { const g = grp(this.rows, 0, 3.6 - r * 1.2 - (9 - q.b) * 0.3, 0); g.userData.r = r; g.userData.t = Array.from({ length: tn }, (_, i) => add(g, box(0.92, 1, 0.9, 0.16), c.gold, -9 + 0.5 + i * 1.03, 0, 0.3)); g.userData.o = Array.from({ length: o }, (_, i) => add(g, box(0.72, 0.72, 0.7, 0.14), c.leaf, 1.4 + i * 0.94, 0, 0.3)); return g; }); void S; }
  up(e) { if (this.state !== 'ask') return; let o = this.hit(e, this.row)?.object; while (o && o.userData.r === undefined) o = o.parent; if (!o) return; o.userData.up = !o.userData.up; snd.pop(this.row.filter((r) => r.userData.up).length * 2); }
  async go() {
    const q = this.q, v = +this.val[0]; this.memo(false); this.act(); this.turn = 1; snd.tap(); await this.run(0.6, () => {}); if (v !== q.want) { this.turn = 0; this.sad = 1; this.shake = 0.25; this.reset(); this.wrong(`${v}${/[2459]$/.test(v) ? '가' : '이'} 아니에요.`); return this.ready(); }
    const O = this.row.flatMap((r) => r.userData.o), k10 = (O.length / 10) | 0; for (let i = 0; i < k10; i++) { const L = O.slice(i * 10, i * 10 + 10), P = L.map((m) => [m.position.x, m.position.y]); snd.pop(4 + i * 2); await this.run(0.26, (k) => L.forEach((m, j) => { m.position.x = ease(P[j][0], -1, smooth(k)); m.scale.setScalar(1 - k * 0.95); })); const g = this.row[i % q.b]; add(g, box(0.92, 1, 0.9, 0.16), c.orange, -0.35 - 0.1, 0, 0.4); }
    this.right(0, this.mac.position.y, 4); this.ar.shout(`${q.a} × ${q.b} = ${v}`, '#FFE07A'); await this.run(1.3, (k) => this.row.forEach((r, i) => { r.position.z = Math.max(0, Math.sin(k * 9.4 - i * 0.4)) * 0.8; })); this.turn = 0; this.next();
  }
  tick(dt, t) { this.row?.forEach((r) => { if (this.state === 'ask') r.position.z = ease(r.position.z, r.userData.up ? 0.9 : 0, 1 - Math.exp(-12 * dt)); }); this.gear.forEach((g, i) => { g.rotation.z += dt * (i ? -1 : 1) * (this.turn ? 5 : this.ar.calm ? 0 : 0.3); }); void CARD; void t; }
}
