// 딸기밭: 밭을 누르거나 끌어서 한 줄에 몇 개씩 몇 줄로 심어요
import { T, add, grp, ball, box, cone, label } from '../../../../hub/3d/toy.js';
import { Play, clear, ease, CARD } from './kit.js';
import { planted } from './problems2.js';
import { c } from '../tone.js';
import * as snd from '../sound.js';
const U = 1.52, N = 9;
export class FieldGame extends Play {
  span = { w: 27, h: 15.6, y: 7.8, k: 0.16 }; spanN = { w: 19.4, h: 20, y: 9.6, k: 0.16 };
  cast = { me: [-11, 0, 4, 3, 0.5], king: [11.8, 0, 3, 0.4, -0.4], meN: [-6.8, 0, 7, 2.7, 0.5], kingN: [7, 0, 6.6, 0.3, -0.4] }; a = 1; b = 1;
  build() {
    const g = (this.bed = grp(this.g)); g.rotation.x = 0.95; add(g, box(N * U + 1.2, 1.2, N * U + 1.2, 0.5), '#9A6B42', 0, -0.7, 0); for (let i = 0; i < N; i++) add(g, box(N * U, 0.5, U * 0.78, 0.22), i % 2 ? '#6E4630' : '#7A4E35', 0, 0, (i - 4) * U); this.pad = add(g, new T.PlaneGeometry(N * U + 2, N * U + 2).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ visible: false }), 0, 0.6, 0);
    const red = new T.MeshStandardMaterial({ color: '#E5392E', roughness: 0.35 }), leaf = new T.MeshStandardMaterial({ color: '#5E9A46', roughness: 0.7 }), C = cone(0.5, 0.95, 18), B = ball(0.5, 16), F = ball(0.42, 12); this.S2 = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const q = grp(g, (x - 4) * U, 0.3, (y - 4) * U), m = grp(q, 0, 0.35, 0); m.rotation.x = -0.75; m.scale.setScalar(1.3); add(m, C, red, 0, -0.1, 0, [Math.PI, 0, 0]); add(m, B, red, 0, 0.36, 0, null, [1, 0.6, 1]); add(m, F, leaf, 0, 0.68, 0, null, [1.1, 0.34, 1.1]); q.userData = { x, y, s: 0 }; q.visible = false; this.S2.push(q); } this.tag = grp(this.g);
    this.dials([{ k: 'a', name: '한 줄에 심는 수', get: () => `한 줄에 ${this.a}개` }, { k: 'b', name: '줄 수', get: () => `${this.b}줄` }], '다 심었어요');
  }
  layout() { const n = this.narrow; this.bed.position.set(0, n ? 10 : 7.6, 0); this.bed.scale.setScalar(n ? 1.1 : 1); this.tag.position.set(n ? 0 : 0, n ? 18.4 : 14.7, -4); }
  set(q) { this.q ||= q; this.a = this.b = 1; this.upd(); }
  upd() { this.dialShow(); clear(this.tag); }
  to(a, b) { a = Math.max(1, Math.min(N, a)); b = Math.max(1, Math.min(N, b)); if (a === this.a && b === this.b) return; snd.pop((a + b) % 14); this.a = a; this.b = b; this.upd(); }
  press(k) { if (k === 'go') return this.check(); const d = k[1] === '+' ? 1 : -1; this.to(this.a + (k[0] === 'a' ? d : 0), this.b + (k[0] === 'b' ? d : 0)); }
  code(e) { return { ArrowRight: 'a+', ArrowLeft: 'a-', ArrowDown: 'b+', ArrowUp: 'b-', Enter: 'go', Space: 'go' }[e.code]; }
  spot(e) { const h = this.hit(e, [this.pad]); if (!h) return; const p = this.bed.worldToLocal(h.point.clone()); this.to(Math.round(p.x / U + 4) + 1, Math.round(p.z / U + 4) + 1); }
  down(e) { if (this.state === 'ask') { this.hold = 1; this.spot(e); } } moveTo(e) { if (this.hold && this.state === 'ask') this.spot(e); } up() { this.hold = 0; }
  async check() { const q = this.q, { a, b } = this; this.act(); this.hold = 0; await this.run(0.3, () => {}); if (planted(q, a, b)) { clear(this.tag); this.right(0, this.bed.position.y + 2, 5); this.ar.shout(`${a} × ${b} = ${a * b}`, '#FFE07A'); this.joy = 1; await this.run(1.5, () => {}); this.joy = 0; return this.next(); } this.sad = 1; await this.run(0.4, (k) => { this.bed.position.x = Math.sin(k * 20) * 0.25 * (1 - k); }); this.bed.position.x = 0; this.wrong(`지금은 ${a}개씩 ${b}줄이에요.`); this.ready(); }
  tick(dt, t) { const k = 1 - Math.exp(-14 * dt); this.S2.forEach((q) => { const u = q.userData; u.s = ease(u.s, u.x < this.a && u.y < this.b ? 1 : 0, k); q.visible = u.s > 0.05; if (q.visible) { q.scale.setScalar(u.s); q.position.y = 0.3 + (this.joy && !this.ar.calm ? Math.max(0, Math.sin(t * 9 - u.y * 0.6)) * 0.7 : 0); } }); void CARD; void label; void c; }
}
