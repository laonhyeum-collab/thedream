// 땅굴 쏙쏙: 땅 한 덩이가 1이에요. 똑같이 나눈 칸을 분수나 소수만큼 파요
import { T, add, grp, ball, box, cone, label, shape } from '../../../../hub/3d/toy.js';
import { Play, clear, ease } from './kit.js';
import { dug } from './problems3.js';
import { star } from '../props.js';
import { c, POP } from '../tone.js';
import * as snd from '../sound.js';
export class DigGame extends Play {
  span = { w: 27, h: 12.6, y: 5.6, k: 0.12 }; spanN = { w: 19.8, h: 13, y: 5.6, k: 0.12 }; n = 1; k = 0; show1 = 0;
  cast = { me: [0, 0, 0, 2.5, 0.7], king: [10.4, 8.2, -1.4, 0.34, -0.3], kingN: [6.6, 8.2, -1.4, 0.3, -0.3] };
  build() { this.land = grp(this.g); this.soil = grp(this.land); this.hole = add(this.land, box(1, 3.7, 0.5, 0.18), '#483935', 0, 4, 2.1); this.lines = grp(this.land); this.pad = add(this.land, new T.PlaneGeometry(1, 9), new T.MeshBasicMaterial({ visible: false }), 0, 4, 2.7); this.gem = grp(this.land); add(this.gem, shape(star(1.1), 0.5, 0.12), POP.star); this.gem.visible = false; }
  get W() { return this.narrow ? 18 : 23.4; }
  set(q) { this.q ||= q; this.n = q.free ? 1 : q.n; this.k = 0; this.gem.visible = false; const L = q.dec && q.one > 1 ? [{ k: 'K', name: '1씩', get: () => '1씩' }, { k: 'k', name: '0.1씩', get: () => '0.1씩' }] : [...(q.free ? [{ k: 'n', name: '나눈 칸 수', get: () => `${this.n}칸으로 나누기` }] : []), { k: 'k', name: '판 칸 수', get: () => `${this.k}칸 파기` }]; this.dials(L, '다 팠어요'); this.layout(); }
  layout() {
    const q = this.q || this.set1[0], W = this.W; clear(this.soil); add(this.soil, box(W + 0.9, 7.4, 4, 0.5), '#A26C49', 0, 3.8, 0); add(this.soil, box(W + 1.1, 1.1, 4.3, 0.45), c.leaf, 0, 7.6, 0); for (let i = 0; i < 12; i++) { const x = (i - 5.5) * W / 12.4; add(this.soil, cone(0.2, 0.8, 6), i % 2 ? '#61B956' : c.leaf, x, 8.4, 1.2 + (i % 3) * 0.3); if (i % 3 === 0) add(this.soil, ball(0.34, 12), '#E7BD91', x, 1.1, 1.95); } this.pad.scale.x = W; this.cells(); void q;
  }
  cells() { const q = this.q || this.set1[0], W = this.W, N = this.n * q.one; clear(this.lines); for (let i = 0; i <= N; i++) { const big = i % this.n === 0; add(this.lines, box(big ? 0.22 : 0.13, big ? 4.9 : 3.9, 0.16, 0.04), big ? '#FFF8E9' : '#FFEAC3', -W / 2 + i * W / N, 4, 2.5); } for (let i = 0; i <= q.one; i++) label(this.lines, String(i), 1.1, '#FFF8E9', -W / 2 + i * W / q.one + (i === 0 ? 0.3 : i === q.one ? -0.3 : 0), 0.95, 2.15); }
  setK(k) { const m = this.n * (this.q || this.set1[0]).one; k = Math.max(0, Math.min(m, k)); if (k === this.k) return snd.soft(); this.k = k; snd.pop((k * 2) % 15); this.fx.burst(-this.W / 2 + k * this.W / m, 4, 3, { n: 6, power: 4, up: 3, size: 0.28, colors: [0x8A5A3C, 0xB98A5C] }); this.dialShow(); }
  press(k) { if (k === 'go') return this.check(); const d = k[1] === '+' ? 1 : -1; if (k[0] === 'n') { const n = this.n + d; if (!(this.q || this.set1[0]).free || n < 1 || n > 10) return snd.soft(); this.n = n; this.k = Math.min(this.k, n); snd.tap(); this.cells(); return this.dialShow(); } this.setK(this.k + d * (k[0] === 'K' ? 10 : 1)); }
  code(e) { const b = this.q?.dec ? 'K' : 'n'; return { ArrowRight: 'k+', ArrowLeft: 'k-', ArrowUp: b + '+', ArrowDown: b + '-', Enter: 'go', Space: 'go' }[e.code]; }
  spot(e) { const h = this.hit(e, [this.pad]); if (!h) return; const q = this.q, k = Math.round((h.point.x / this.W + 0.5) * this.n * q.one + 0.25); if (k !== this.k) this.setK(k); }
  down(e) { if (this.state === 'ask') { this.hold = 1; this.spot(e); } } moveTo(e) { if (this.hold && this.state === 'ask') this.spot(e); } up() { this.hold = 0; }
  async check() { const q = this.q; if (!this.k) return this.ar.say('먼저 땅굴을 파요', '#F98F3F', 1500); this.hold = 0; this.act(); await this.run(0.45, () => {}); const now = q.dec ? String(this.k / 10) : `{${this.k}/${this.n}}`, x = -this.W / 2 + this.k * this.W / (this.n * q.one); if (dug(q, this.n, this.k)) { this.gem.visible = true; this.right(x, 5, 4); this.ar.shout('보물을 찾았어요!', '#FFE07A'); await this.run(1.3, (u) => { this.gem.position.set(x - 1, 5 + Math.sin(u * 1.57) * 5.4, 3); this.gem.rotation.y = u * 6.28; this.gem.scale.setScalar(Math.min(1.3, u * 5)); }); return this.next(); } this.sad = 1; this.shake = 0.2; this.wrong(`지금은 ${now}${/[2459]\}?$/.test(q.dec ? now : now.replace(/\/\d+/, '')) ? '예요' : '이에요'}.`); this.ready(); }
  tick(dt, t) { const q = this.q || this.set1[0], W = this.W, w = this.k * W / (this.n * q.one); this.show1 = ease(this.show1, w, 1 - Math.exp(-11 * dt)); const s = Math.max(0.01, this.show1); this.hole.visible = s > 0.05; this.hole.scale.x = s; this.hole.position.x = -W / 2 + s / 2; this.box.position.set(-W / 2 + Math.max(0.2, s - 1.1), 2.3 + (this.ar.calm ? 0 : Math.abs(Math.sin(t * 3)) * 0.1), 3.4); this.box.scale.setScalar(2.3); }
}
