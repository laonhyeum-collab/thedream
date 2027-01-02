// 숫자 문 달리기: 세 개의 문 가운데 하나를 눌러야 달려가요. 문을 지나면 병아리 수가 바뀌어요
import { T, add, grp, box, label, ball, cone } from '../../../../hub/3d/toy.js';
import { Play, clear, smooth, ease, CARD } from './kit.js';
import { c } from '../tone.js';
import { slide } from '../chase/music.js';
import * as snd from '../sound.js';
const Z = -7, HUE = ['#C9543A', '#2F857C', '#D79B2E'];
export class GateGame extends Play {
  span = { w: 26, h: 15, y: 5.6, k: 0.42 }; spanN = { w: 19.4, h: 20, y: 6, k: 0.5 }; v0 = 0; now = 0;
  cast = { me: [0, 0, -0.6, 2.9, 0], king: [12.2, 0, 2, 0.4, -0.4], meN: [0, 0, -0.6, 2.7, 0], kingN: [7.4, 0, 9, 0.28, -0.4] };
  build() { this.rows = grp(this.g); this.crowd = grp(this.g); this.chick = Array.from({ length: 99 }, (_, i) => { const q = grp(this.crowd, ((i % 10) - 4.5) * 1.18 + (i % 10 > 4 ? 0.4 : 0), 0, ((i / 10) | 0) * 1.16); add(q, ball(0.48, 12), '#FFD21F', 0, 0.45, 0); add(q, cone(0.13, 0.3, 8), c.orange, 0, 0.5, 0.52, [Math.PI / 2, 0, 0]); q.visible = false; q.userData = { s: 0, i }; return q; }); this.sign = grp(this.g); this.keys([0, 1, 2].map((i) => ({ k: String(i), t: `${i + 1}번 문`, go: 1 }))); this.texts(); }
  texts(row) { const q = this.q || this.set1[0], r = row || q.steps[0]; this.hud.querySelectorAll('.pl-keys button').forEach((b, i) => { b.textContent = r[i].t; }); }
  set(q) { this.q ||= q; clear(this.rows); this.at2 = 0; this.now = q.start; this.R2 = q.steps.map((row, r) => { const g = grp(this.rows, 0, 0, Z - r * 11); row.forEach((o, i) => { const d = grp(g, (i - 1) * (this.narrow ? 6 : 7.4), 0, 0), k = HUE[(i + r) % 3]; d.userData.i = i; const s = this.narrow ? 0.82 : 1; d.scale.setScalar(s); for (const x of [-2.9, 2.9]) add(d, box(1, 7, 1.4, 0.3), k, x, 3.5, 0); add(d, box(7, 3.1, 1.6, 0.5), k, 0, 8, 0); add(d, box(6, 2.3, 0.3, 0.3), CARD, 0, 8, 0.8); label(d, o.t, 2, '#4A2A1A', 0, 8, 1); add(d, box(5, 6.4, 0.16, 0.05), new T.MeshStandardMaterial({ color: '#FFE7A8', transparent: true, opacity: 0.28, depthWrite: false }), 0, 3.3, 0); }); g.userData.r = r; return g; }); this.rows.position.z = 0; this.texts(); this.home(); this.show(); }
  layout() { if (this.R2) { this.R2.forEach((g) => g.children.forEach((d, i) => { d.position.x = (i - 1) * (this.narrow ? 6 : 7.4); d.scale.setScalar(this.narrow ? 0.82 : 1); })); this.home(); } this.crowd.position.set(0, 0, 2.6); }
  home() { this.seats(); this.ry = Math.PI - 0.5; this.crowd.position.x = 0; }
  show() { clear(this.sign); add(this.sign, box(4.4, 2, 0.3, 0.3), CARD); label(this.sign, `${this.now}명`, 1.5, '#4A2A1A', 0, 0, 0.2); }
  code(e) { return { Digit1: '0', Digit2: '1', Digit3: '2', ArrowLeft: '0', ArrowUp: '1', ArrowRight: '2' }[e.code]; }
  up(e) { if (this.state !== 'ask') return; let o = this.hit(e, [this.R2[this.at2]])?.object; while (o && o.userData.i === undefined) o = o.parent; if (o) this.press(String(o.userData.i)); }
  async press(k) {
    const q = this.q, r = this.at2, o = q.steps[r][k], b = this.box.position; this.act(); snd.tap(); const x = (k - 1) * (this.narrow ? 6 : 7.4), z0 = b.z; slide(260, 520, 0.5, 'triangle', 0.06); this.face(x - b.x, Z - b.z); const X0 = b.x; await this.run(0.55, (u) => { b.x = ease(X0, x, smooth(u)); b.z = ease(z0, Z, u); b.y = Math.abs(Math.sin(u * 12.5)) * 0.8; this.crowd.position.x = ease(0, x * 0.5, smooth(u)); });
    this.now = q.as === 'sum' ? o.v : o.op[0] === '+' ? this.now + o.op[1] : this.now - o.op[1]; snd.plop(); this.fx.burst(x, 3, Z + 1, { n: 14, power: 6, up: 5, size: 0.25, colors: [0xFFD23D, 0xFFFFFF] }); this.show(); const last = r === q.steps.length - 1, ok = last && this.now === q.want;
    if (!last && this.now > 0 && this.now < 100) { const s = this.rows.position.z; await this.run(0.6, (u) => { this.rows.position.z = s + 11 * smooth(u); b.z = ease(Z, z0, smooth(u)); b.x = ease(x, 0, smooth(u)); b.y = Math.abs(Math.sin(u * 12.5)) * 0.8; this.crowd.position.x = ease(x * 0.5, 0, u); }); b.y = 0; this.R2[r].visible = false; this.at2++; this.texts(q.steps[r + 1]); this.home(); return this.ready(); }
    if (ok) { this.right(x, 7, Z + 3); this.ar.shout(`${q.as === 'sum' ? q.ask + ' = ' : ''}${q.want}!`, '#FFE07A'); await this.run(1.2, (u) => { b.y = Math.abs(Math.sin(u * 9.4)) * 1.6; }); b.y = 0; return this.next(); }
    const was = this.now; this.sad = 1; this.shake = 0.3; await this.run(0.6, () => {}); this.R2.forEach((g) => { g.visible = true; }); this.rows.position.z = 0; this.at2 = 0; this.now = q.start; this.texts(); await this.run(0.4, (u) => { b.x = ease(x, 0, u); b.z = ease(Z, z0, u); b.y = Math.sin(u * 3.14) * 3; }); this.home(); this.show(); this.wrong(q.as === 'sum' ? `${was}번 문이 아니에요.`.replace('번 문이', /[2459]$/.test(was) ? '가' : '이') : `${was}명이 되었어요.`); this.ready();
  }
  tick(dt, t) { const k = 1 - Math.exp(-10 * dt), b = this.box.position; this.sign.position.set(b.x, b.y + 5.1, b.z + 0.6); this.sign.rotation.x = -0.2; this.chick.forEach((q) => { const u = q.userData; u.s = ease(u.s, u.i < this.now ? 1 : 0, k); q.visible = u.s > 0.05; if (q.visible) { q.scale.setScalar(u.s); q.position.y = this.ar.calm ? 0 : Math.abs(Math.sin(t * (this.state === 'act' ? 12 : 3) + u.i)) * 0.16; q.rotation.y = Math.PI * 0; } }); }
}
