// 칠판지우개 썰매: 답을 적으면 말랑이가 탄 칠판지우개가 그만큼 미끄러져요. 깃발 앞에 멈춰요
import { add, grp, box, cyl } from '../../../../hub/3d/toy.js';
import { clear, ease } from './kit.js';
import { PadPlay } from './pad.js';
import { tag } from './pick.js';
import { chalkboard } from './sides.js';
import { dc } from './problems4b.js';
import { c } from '../tone.js';
import { slide } from '../chase/music.js';
import * as snd from '../sound.js';
export class SledGame extends PadPlay {
  GO = '출발'; side = 340; dot = true; span = { w: 23, h: 8.8, y: 2.9, k: 0.34 }; spanN = { w: 17, h: 13, y: 3.2, k: 0.34 }; cast = { king: [11.4, 0, -4.6, 0.34, -0.4], kingN: [7, 0, -4, 0.28, -0.4] };
  boxes(q) { return q.want.length > 1 ? ['도막', '남는 m'] : ['답']; }
  build() {
    const g = this.g; chalkboard(g, 0, -7.4, 25, 8.6); this.road = grp(g); this.flag = grp(g, 0, 0, -1.7); add(this.flag, cyl(0.16, 0.16, 4.6, 12), '#FFFAF0', 0, 2.3, 0); add(this.flag, box(2, 1.3, 0.16, 0.25), c.red, 1, 3.9, 0); tag(this.flag, '?', 1, 3.9, 0.15, 0.9);
    const r = (this.car = grp(g)); add(r, box(4, 0.9, 2.2, 0.35), c.dark, 0, 0.55, 0); add(r, box(3.9, 0.9, 2.1, 0.4), '#E2B07C', 0, 1.3, 0); add(r, box(1.3, 0.12, 2.16, 0.05), c.red, -0.2, 1.72, 0); this.pad();
  }
  set(q) { this.q ||= q; this.reset(); this.layout(); this.x = this.px(0); }
  px(v) { return this.X0 + v / (this.q.span * 1000) * this.WW; }
  layout() { const q = this.q; if (!q) return; const N = this.narrow, W = (this.WW = N ? 12.8 : 18.4); this.X0 = -W / 2 - (N ? 0 : 0.6); const G = this.road; clear(G); add(G, box(W + 4, 0.3, 4.6, 0.12), '#9E6947', this.X0 + W / 2, 0.05, 0); add(G, box(W + 3.6, 0.1, 3.4, 0.04), '#E6BA8C', this.X0 + W / 2, 0.24, -0.3); for (let i = 0; i <= 20; i++) { const x = this.X0 + i / 20 * W, b = i % 2 === 0; add(G, box(b ? 0.12 : 0.07, 0.06, b ? 1.1 : 0.6, 0.02), '#FFF8E9', x, 0.32, 1.7); if (b && !(N && i % 4)) tag(G, q.span === 1 ? String(i / 20) : String(i / 20 * q.span), x, 0.75, 3, N ? 1 : 0.95, { rx: -0.45, w: N ? 2 : 1.6 }); } this.flag.position.x = this.px(q.want[0]); this.x = this.px(0); }
  async go() {
    const q = this.q, v = Math.round(+this.val[0] * 1000), two = q.want.length > 1, r = Math.round(+(this.val[1] || 0) * 1000); if (two && this.val[1] === '') return this.ar.say('남는 길이도 적어요', '#F98F3F', 1700); this.memo(false); this.act(); const ok = v === q.want[0], to = Math.min(this.px(v), this.X0 + this.WW + 1.4), x0 = this.px(0); snd.tap(); slide(420, 260, 1.2, 'sine', 0.05); await this.run(1.4, (k) => { this.x = ease(x0, to, k * k * (3 - 2 * k)); if (!this.ar.calm && k > 0.05 && k < 0.9) this.fx.burst(this.x - 1.8, 0.4, 0.6, { n: 1, power: 2, up: 1.5, size: 0.3, life: 0.5, g: 2, colors: [0xFFFFFF, 0xFFE3BC] }); });
    if (ok && (!two || r === q.want[1])) { this.right(this.x, 3, 0); this.ar.shout(two ? `${v / 1000}도막, ${dc(r)}m!` : `${dc(v)}!`, '#FFE07A'); this.joy = 1; await this.run(1.2, () => {}); this.joy = 0; return this.next(); } await this.run(0.5, () => {}); this.sad = 1; this.reset(); this.wrong(ok ? '도막 수는 맞아요. 남는 길이를 다시 셈해요.' : v > q.span * 1000 ? '너무 멀리 갔어요.' : v > q.want[0] ? `${dc(v)}만큼 갔어요. 조금 지나쳤어요.` : `${dc(v)}만큼 갔어요. 아직 못 닿았어요.`); await this.run(0.5, (k) => { this.x = ease(to, x0, k); }); this.ready();
  }
  tick(dt, t) { void dt; const calm = this.ar.calm, mv = Math.abs((this.x || 0) - (this.lx ?? this.x)) > 0.002; this.lx = this.x; this.car.position.set(this.x ?? 0, mv && !calm ? Math.abs(Math.sin(t * 22)) * 0.12 : 0, -0.3); this.box.position.set((this.x ?? 0) - 0.3, this.car.position.y + 1.65, -0.3); this.box.scale.setScalar(1.75); this.ry = 0.7; if (!calm) this.flag.rotation.z = Math.sin(t * (this.joy ? 12 : 2)) * (this.joy ? 0.16 : 0.03); }
}
