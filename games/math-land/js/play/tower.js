// 뛰어 올라 탑: 100층·10층·1층씩 뛰어 알맞은 층에 서요. 옆의 블록이 백·십·일의 자리를 보여 줘요
import { add, grp, cyl, ball, box, label } from '../../../../hub/3d/toy.js';
import { Play, clear, ease, CARD } from './kit.js';
import { c } from '../tone.js';
import { slide } from '../chase/music.js';
import * as snd from '../sound.js';
const P = { h: 100, t: 10, o: 1 }, H = 6.4;
export class TowerGame extends Play {
  span = { w: 27, h: 16, y: 7.6, k: 0.2 }; spanN = { w: 19.4, h: 22, y: 9.6, k: 0.2 }; n = 0; lift = 0; turn = 0;
  cast = { me: [-6.6, 4.2, 5, 2.7, 0.3], king: [12.6, 0, -4, 0.4, -0.4], meN: [-3.6, 9.9, 4.9, 2.4, 0.3], kingN: [7.4, 9.5, -5, 0.28, -0.4] };
  build() {
    const g = this.g, w = (this.tw = grp(g)); this.core = grp(w); this.rings = Array.from({ length: 9 }, (_, i) => { const r = grp(this.core); add(r, cyl(3.7, 3.7, H / 2 - 0.1, 40), i % 2 ? '#FFE2A0' : '#C9543A'); add(r, cyl(4.15, 4.15, 0.5, 40), c.wood, 0, -H / 4, 0); for (let k = 0; k < 4; k++) { const a = k * 1.57 + i * 0.4; add(r, box(1.3, 1.7, 0.4, 0.3), '#4A2A1A', Math.sin(a) * 3.6, 0.3, Math.cos(a) * 3.6, [0, a, 0]); } return r; }); this.step = add(w, box(5.4, 0.8, 4, 0.35), c.gold, 0, 0, 0); this.sign = grp(w); this.cols = grp(g); add(this.cols, box(12.4, 0.8, 4.4, 0.3), c.wood, 0, 0.4, 0);
    this.B = Object.keys(P).map((k, i) => Array.from({ length: 9 }, (_, j) => { const s = [3.2, 2.2, 1.2][i], m = add(this.cols, box(s, 1.05, s, 0.22), [c.red, c.gold, c.leaf][i], (i - 1) * 4, 1.4 + j * 1.14, 0); m.userData = { i, j, y: 1.4 + j * 1.14 }; return m; })).flat(); ['백', '십', '일'].forEach((t, i) => label(this.cols, t, 1.3, '#FFF1D2', (i - 1) * 4, 0.45, 2.3));
    this.dials([['h', 100], ['t', 10], ['o', 1]].map(([k, v]) => ({ k, name: `${v}층`, get: () => `${v}층씩` })), '다 왔어요');
  }
  layout() { const n = this.narrow; this.tw.position.set(n ? -3.6 : -6.6, n ? 9 : 3.4, 0); this.cols.position.set(n ? 0 : 5.4, 0, n ? 3 : 1); this.cols.scale.setScalar(n ? 0.68 : 1.02); if (n) this.cols.position.x = 1; this.step.position.set(0, 0.2, 5); this.sign.position.set(n ? 7.6 : -0.1, n ? 1 : 7.2, n ? 3 : 4.3); this.sign.scale.setScalar(n ? 0.84 : 1); this.show(); }
  set(q) { this.q ||= q; this.n = q.have; this.show(); this.dialShow(); }
  show() { clear(this.sign); add(this.sign, box(5.6, 2.9, 0.4, 0.4), CARD); label(this.sign, `${this.n}층`, 2, '#4A2A1A', 0, 0, 0.25); }
  press(k) { if (k === 'go') return this.check(); const d = P[k[0]] * (k[1] === '+' ? 1 : -1), n = this.n + d; if (n < 0 || n > 999) return snd.soft(); this.n = n; const big = { h: 2.4, t: 1.3, o: 0.6 }[k[0]] * Math.sign(d); this.lift += big; this.air0 = Math.abs(big); this.sq = 1; slide(d > 0 ? 300 : 620, d > 0 ? 680 : 300, 0.12, 'sine', 0.06); this.show(); }
  code(e) { return { ArrowUp: 't+', ArrowDown: 't-', ArrowRight: 'o+', ArrowLeft: 'o-', PageUp: 'h+', PageDown: 'h-', Enter: 'go', Space: 'go' }[e.code]; }
  async check() { const q = this.q; this.act(); await this.run(0.45, () => {}); if (this.n === q.want) { const p = this.box.position; this.right(p.x, p.y + 2, p.z); this.ar.shout(`${q.want}층 도착!`, '#FFE07A'); const y = p.y; await this.run(1.2, (k) => { p.y = y + Math.abs(Math.sin(k * 9.4)) * 1.6; }); p.y = y; return this.next(); } this.sad = 1; await this.run(0.4, () => {}); this.wrong(`지금은 ${this.n}층이에요.`); this.ready(); }
  tick(dt) { const k = 1 - Math.exp(-9 * dt), m = this.lift * k; this.lift -= m; this.off = ((this.off || 0) + m * 3) % H; this.turn += m * 0.5; this.core.rotation.y = this.turn; this.rings.forEach((r, i) => { r.position.y = (i - 2.5) * H / 2 - this.off; r.visible = r.position.y > (this.narrow ? -3 : -2) && r.position.y < (this.narrow ? 9 : 10.5); }); this.air0 = (this.air0 || 0) * (1 - k); this.step.position.y = 0.2 - this.air0 * 0.3; const y = (this.narrow && this.cast.meN ? this.cast.meN : this.cast.me)[1]; if (this.state === 'ask') this.box.position.y = y + this.air0 * 0.9; const D = [(this.n / 100) | 0, ((this.n / 10) | 0) % 10, this.n % 10]; this.B.forEach((b) => { const u = b.userData; u.s = ease(u.s ?? 0, u.j < D[u.i] ? 1 : 0, 1 - Math.exp(-14 * dt)); b.visible = u.s > 0.04; b.scale.setScalar(Math.max(0.01, u.s)); b.position.y = u.y + (1 - u.s) * 3; }); void ball; }
}
