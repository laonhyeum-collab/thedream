// 탐사차 출발: 답을 적으면 말랑이가 탄 탐사차가 그만큼 달려요. 깃발 앞에 멈춰요
import { add, grp, box, cyl, ball, cone, rn } from '../../../../hub/3d/toy.js';
import { clear, ease } from './kit.js';
import { PadPlay } from './pad.js';
import { tag } from './pick.js';
import { dc } from './problems4b.js';
import { c } from '../tone.js';
import { slide } from '../chase/music.js';
import * as snd from '../sound.js';
export class RoverGame extends PadPlay {
  GO = '출발'; side = 340; dot = true; span = { w: 23, h: 8.8, y: 2.9, k: 0.34 }; spanN = { w: 17, h: 13, y: 3.2, k: 0.34 }; cast = { king: [11.4, 0, -4.6, 0.34, -0.4], kingN: [7, 0, -4, 0.28, -0.4] };
  boxes(q) { return q.want.length > 1 ? ['도막', '남는 m'] : ['답']; }
  build() { const g = this.g; for (let i = 0; i < 12; i++) { const x = -18 + i * 3.3, z = -7 - rn(i) * 5, s = 1 + rn(i + 4) * 1.3; add(g, i % 3 ? ball(1.5 * s, 16) : cone(1.7 * s, 4.4 * s, 9), i % 2 ? '#B4623C' : '#C97B4A', x, i % 3 ? 0.2 : 2 * s, z, null, [1.2, 0.8, 1]); } this.road = grp(g); this.flag = grp(g, 0, 0, -1.7); add(this.flag, cyl(0.1, 0.1, 4.6, 8), c.dark, 0, 2.3, 0); add(this.flag, box(2, 1.3, 0.16, 0.25), c.gold, 1, 3.9, 0); tag(this.flag, '?', 1, 3.9, 0.15, 0.9); const r = (this.car = grp(g)); add(r, box(3.4, 0.9, 2, 0.35), c.teal, 0, 1, 0); add(r, box(1, 0.7, 1.7, 0.25), '#FFF1D2', 1.2, 1.6, 0); add(r, cyl(0.06, 0.06, 1.9, 8), c.dark, -1.4, 2.3, -0.6); add(r, ball(0.22, 12), c.red, -1.4, 3.3, -0.6); this.W4 = [-1.15, 1.15].flatMap((x) => [-1.05, 1.05].map((z) => { const w = grp(r, x, 0.62, z); add(w, cyl(0.62, 0.62, 0.4, 22), c.dark, 0, 0, 0, [Math.PI / 2, 0, 0]); add(w, box(0.9, 0.16, 0.46, 0.05), '#E8CF9E', 0, 0, 0); return w; })); this.pad(); }
  set(q) { this.q ||= q; this.reset(); this.layout(); this.x = this.px(0); }
  px(v) { return this.X0 + v / (this.q.span * 1000) * this.WW; }
  layout() { const q = this.q; if (!q) return; const N = this.narrow, W = (this.WW = N ? 12.8 : 18.4); this.X0 = -W / 2 - (N ? 0 : 0.6); const G = this.road; clear(G); add(G, box(W + 4, 0.3, 4.6, 0.12), '#8A4E34', this.X0 + W / 2, 0.05, 0); add(G, box(W + 3.6, 0.1, 3.4, 0.04), '#D89A62', this.X0 + W / 2, 0.24, -0.3); for (let i = 0; i <= 20; i++) { const x = this.X0 + i / 20 * W, b = i % 2 === 0; add(G, box(b ? 0.12 : 0.07, 0.06, b ? 1.1 : 0.6, 0.02), '#FFF1D2', x, 0.32, 1.7); if (b && !(N && i % 4)) tag(G, q.span === 1 ? String(i / 20) : String(i / 20 * q.span), x, 0.75, 3, N ? 1 : 0.95, { rx: -0.45, w: N ? 2 : 1.6 }); } this.flag.position.x = this.px(q.want[0]); this.x = this.px(0); }
  async go() {
    const q = this.q, v = Math.round(+this.val[0] * 1000), two = q.want.length > 1, r = Math.round(+(this.val[1] || 0) * 1000); if (two && this.val[1] === '') return this.ar.say('남는 길이도 적어요', '#F98F3F', 1700); this.memo(false); this.act(); const ok = v === q.want[0], to = Math.min(this.px(v), this.X0 + this.WW + 1.4), x0 = this.px(0); snd.tap(); slide(120, 260, 1.2, 'sawtooth', 0.03); await this.run(1.4, (k) => { this.x = ease(x0, to, k * k * (3 - 2 * k)); if (!this.ar.calm && k > 0.05 && k < 0.9) this.fx.burst(this.x - 1.8, 0.4, 0.6, { n: 1, power: 2, up: 1.5, size: 0.3, life: 0.5, g: 2, colors: [0xD89A62, 0xE8CF9E] }); });
    if (ok && (!two || r === q.want[1])) { this.right(this.x, 3, 0); this.ar.shout(two ? `${v / 1000}도막, ${dc(r)}m!` : `${dc(v)}!`, '#FFE07A'); this.joy = 1; await this.run(1.2, () => {}); this.joy = 0; return this.next(); } await this.run(0.5, () => {}); this.sad = 1; this.reset(); this.wrong(ok ? '도막 수는 맞아요. 남는 길이를 다시 셈해요.' : v > q.span * 1000 ? '너무 멀리 갔어요.' : v > q.want[0] ? `${dc(v)}만큼 갔어요. 조금 지나쳤어요.` : `${dc(v)}만큼 갔어요. 아직 못 닿았어요.`); await this.run(0.5, (k) => { this.x = ease(to, x0, k); }); this.ready();
  }
  tick(dt, t) { void dt; const calm = this.ar.calm, mv = Math.abs((this.x || 0) - (this.lx ?? this.x)) > 0.002; this.lx = this.x; this.car.position.set(this.x ?? 0, mv && !calm ? Math.abs(Math.sin(t * 22)) * 0.12 : 0, -0.3); for (const w of this.W4) w.rotation.z = -(this.x || 0) / 0.62; this.box.position.set((this.x ?? 0) - 0.3, this.car.position.y + 1.4, -0.3); this.box.scale.setScalar(1.75); this.ry = 0.7; if (!calm) this.flag.rotation.z = Math.sin(t * (this.joy ? 12 : 2)) * (this.joy ? 0.16 : 0.03); }
}
