// 풍선 팡팡: 알맞은 수가 되는 풍선을 골라 터뜨려요. 터지면 그 안의 색종이가 쏟아져요
import { add, grp, ball, cone, cyl, box, label, M } from '../../../../hub/3d/toy.js';
import { Play, clear } from './kit.js';
import { c } from '../tone.js';
import { slide } from '../chase/music.js';
import * as snd from '../sound.js';
const HUE = ['#E5553F', '#F2B632', '#4E9A5C', '#F0813A', '#2F857C', '#D9798C'];
export class PopGame extends Play {
  span = { w: 27, h: 15, y: 7.6, k: 0.16 }; spanN = { w: 19.4, h: 22, y: 10, k: 0.16 }; cast = { me: [-12, 0, 5, 3, 0.5], king: [12.6, 0, 3, 0.38, -0.4], meN: [-6.8, 0, 9, 2.7, 0.5], kingN: [7.2, 0, 9, 0.28, -0.4] }; sel = [];
  build() { this.sky = grp(this.g); this.stand = grp(this.g); }
  set(q) { this.q ||= q; this.sel = []; clear(this.sky); this.B = this.q.list.map((v, i) => { const g = grp(this.sky), k = HUE[i % 6]; add(g, ball(1.9, 34), M(k, { roughness: 0.2 }), 0, 0, 0, null, [1, 1.14, 1]); add(g, cone(0.3, 0.5, 12), k, 0, -2.35, 0); label(g, String(v), 2.3, '#FFFFFF', 0, 0, 1.95).renderOrder = 2; g.userData = { i, v }; g.cord = add(this.sky, cyl(0.04, 0.04, 1, 5), '#F4E3C4'); return g; }); const w = this.keys(this.q.list.map((v, i) => ({ k: String(i), t: String(v), go: 1, label: `${v} 풍선` }))); w.classList.add('tight'); this.layout(); }
  layout() { if (!this.B) return; const n = this.B.length, N = this.narrow; clear(this.stand); add(this.stand, box(N ? 16 : 20, 0.9, 3, 0.35), c.wood, 0, 0.45, 0); this.B.forEach((g, i) => { const r = N ? (i < 3 ? 0 : 1) : 0, m = N ? (r ? n - 3 : 3) : n, j = N ? (r ? i - 3 : i) : i, s = N ? 1 : n > 5 ? 0.9 : 1; const x = (j - (m - 1) / 2) * (N ? 5.6 : n > 5 ? 4 : 4.5), y = N ? 15.5 - r * 7.2 : 9 + (i % 2) * 2.4; g.userData.p = [x, y]; g.position.set(x, y, 0); g.scale.setScalar(s); const h = y - 2.3 * s - 0.9; g.cord.scale.y = h; g.cord.position.set(x, 0.9 + h / 2, N && !r ? -2.4 : 0); if (N && !r) g.cord.scale.y = 3.2, (g.cord.position.y = y - 2.3 - 1.6); }); }
  code(e) { const m = e.code.match(/^Digit([1-6])$/); return m && +m[1] <= this.q.list.length ? String(m[1] - 1) : undefined; }
  up(e) { if (this.state !== 'ask') return; const i = this.which(e, this.B.filter((g) => g.visible)); if (i >= 0) this.press(String(i)); }
  mark() { this.hud.querySelectorAll('.pl-keys button').forEach((b, i) => { b.setAttribute('aria-pressed', this.sel.includes(i)); b.style.outline = this.sel.includes(i) ? '4px solid #FFF6DC' : ''; }); }
  press(k) { const i = +k, q = this.q; if (this.sel.includes(i)) { this.sel = this.sel.filter((v) => v !== i); this.mark(); return snd.soft(); } this.sel.push(i); snd.pop(3 + this.sel.length * 3); if (q.need > 1) this.mark(); if (this.sel.length === q.need) this.check(); }
  async check() {
    const q = this.q, V = this.sel.map((i) => q.list[i]), ok = V.reduce((a, b) => a + b, 0) === q.sum; this.act(); this.face(6, 2); await this.run(0.35, () => {});
    if (ok) { for (const i of this.sel) { const g = this.B[i], [x, y] = g.userData.p; slide(900, 200, 0.12, 'square', 0.06); await this.run(0.14, (u) => g.scale.setScalar(1 + u * 0.35)); g.visible = g.cord.visible = false; this.fx.burst(x, y, 1, { n: 40, power: 10, up: 5, size: 0.34, colors: [0xFFD23D, 0xFFFFFF, 0x4FC788, 0xE5553F] }); await this.run(0.16, () => {}); } const [x, y] = this.B[this.sel[0]].userData.p; this.right(x, y, 2); this.ar.shout(q.need > 1 ? `${V.join(' + ')} = ${q.sum}!`.replace('= 10!', '= 10!') : '팡!', '#FFE07A'); await this.run(1.1, () => {}); return this.next(); }
    const S0 = this.sel; this.sad = 1; await this.run(0.6, (u) => { for (const i of S0) this.B[i].position.x = this.B[i].userData.p[0] + Math.sin(u * 22) * 0.3 * (1 - u); }); this.sel = []; this.mark(); this.wrong(q.need > 1 ? `${V.join(' + ')} = ${V.reduce((a, b) => a + b, 0)}.` : `${V[0]} 풍선이 아니에요.`); this.ready();
  }
  tick(dt, t) { this.B?.forEach((g, i) => { const [x, y] = g.userData.p; if (this.state !== 'act') { const s = this.sel.includes(i) ? 0.9 : 0; g.position.set(x, y + s * 0.6 + (this.ar.calm ? 0 : Math.sin(t * 1.6 + i) * 0.16), s * 1.6); } }); }
}
