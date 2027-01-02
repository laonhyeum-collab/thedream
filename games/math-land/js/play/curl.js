// 구름 컬링: 답을 적으면 돌이 그만큼 미끄러져 가요. 과녁 한가운데에 멈춰 봐요
import { T, add, grp, box, cyl, tor, ball, label, cloud } from '../../../../hub/3d/toy.js';
import { clear, CARD, ease } from './kit.js';
import { PadPlay } from './pad.js';
import { dc } from './problems4b.js';
import { c } from '../tone.js';
import { slide } from '../chase/music.js';
import * as snd from '../sound.js';
export class CurlGame extends PadPlay {
  GO = '밀기'; side = 340; dot = true; span = { w: 23.4, h: 8.4, y: 2.6, k: 0.62 }; spanN = { w: 17.4, h: 13, y: 3, k: 0.62 }; cast = { me: [-11.6, 0.4, 0.4, 2.8, 1.5], king: [11.4, 0, -4.6, 0.34, -0.4], meN: [-7.6, 0.4, 5, 2.2, 1.2], kingN: [7.2, 0, -5, 0.28, -0.4] };
  build() { const g = this.g; this.ice = grp(g); for (const [x, y, z, s] of [[-9, 0.4, -7, 1.2], [1, 0.2, -8.4, 1.5], [10, 0.4, -8, 1.1]]) cloud(g, x, y, z, s); this.tar = grp(g); for (const [r, k] of [[2, '#F47C36'], [1.4, '#FFF6E2'], [0.8, '#309C90']]) add(this.tar, cyl(r, r, 0.06, 44), k, 0, 0.5 + (2 - r) * 0.04, 0); this.flag = grp(this.tar, 0, 0, -2.5); add(this.flag, cyl(0.09, 0.09, 4, 8), c.dark, 0, 2, 0); add(this.flag, box(1.9, 1.5, 0.2, 0.25), c.gold, 0, 3.7, 0.1); label(this.flag, '?', 1.3, '#FFFFFF', 0, 3.7, 0.24); const s = (this.stone = grp(g)); add(s, cyl(0.95, 1.05, 0.7, 32), '#ECC184', 0, 0.35, 0); add(s, cyl(0.62, 0.62, 0.25, 28), c.red, 0, 0.8, 0); add(s, tor(0.34, 0.11), c.red, 0, 1.2, 0); this.pad(); }
  set(q) { this.q ||= q; this.reset(); this.layout(); this.x = this.px(0); }
  px(v) { return this.X0 + v / (this.q.span * 1000) * this.W; }
  layout() { const q = this.q; if (!q) return; const N = this.narrow; this.W = N ? 13.4 : 19; this.X0 = -this.W / 2 + (N ? 0.6 : 0.8); const G = this.ice; clear(G); add(G, box(this.W + 3.4, 0.5, 5.4, 0.25), '#FFF7E7', this.X0 + this.W / 2, 0.1, 0); add(G, box(this.W + 2.6, 0.1, 4.5, 0.05), new T.MeshStandardMaterial({ color: '#58CCBF', roughness: 0.2 }), this.X0 + this.W / 2, 0.38, 0); for (let i = 0; i <= 20; i++) { const x = this.X0 + i / 20 * this.W, b = i % 2 === 0; add(G, box(b ? 0.1 : 0.06, 0.05, b ? 1.3 : 0.7, 0.01), '#4CA899', x, 0.46, b ? 1.6 : 1.9); if (b) { const k = grp(G, x, 0.75, 3.35); k.rotation.x = -0.5; add(k, box(N ? 1.18 : 1.6, 1, 0.2, 0.2), CARD); const t = q.span === 1 ? (i / 20).toFixed(1).replace(/^1\.0$/, '1').replace(/^0\.0$/, '0') : String(i / 20 * q.span); label(k, t, N ? 0.68 : 0.84, '#4A2A1A', 0, 0, 0.12); } } this.tar.position.x = this.px(q.want); this.x = this.px(0); }
  async go() {
    const q = this.q, v = Math.round(+this.val[0] * 1000); this.memo(false); this.act(); const to = Math.min(this.px(v), this.X0 + this.W + 1.4), x0 = this.px(0), far = v > q.span * 1000; slide(420, 180, 1.1, 'sine', 0.06); snd.tap(); await this.run(1.3, (k) => { const e = 1 - (1 - k) ** 3; this.x = ease(x0, to, e); if (!this.ar.calm && k > 0.1 && k < 0.8) this.fx.burst(this.x - 0.9, 0.7, 0, { n: 1, power: 1, up: 1, size: 0.18, life: 0.4, g: 2, colors: [0xFFFFFF] }); });
    if (v === q.want) { this.right(this.x, 2, 0); this.ar.shout(`${dc(v)}!`, '#FFE07A'); this.joy = 1; await this.run(1.2, () => {}); this.joy = 0; return this.next(); } await this.run(0.6, () => {}); this.sad = 1; this.reset(); this.wrong(far ? '너무 멀리 갔어요.' : v > q.want ? `${dc(v)}만큼 갔어요. 조금 지나쳤어요.` : `${dc(v)}만큼 갔어요. 아직 못 닿았어요.`); await this.run(0.4, (k) => { this.x = ease(to, x0, k); }); this.ready();
  }
  tick(dt, t) { void dt; void ball; this.stone.position.set(this.x ?? 0, 0.45, 0); this.stone.rotation.y = (this.x || 0) * 0.5; if (!this.ar.calm) this.flag.rotation.z = Math.sin(t * (this.joy ? 12 : 2)) * (this.joy ? 0.2 : 0.04); }
}
