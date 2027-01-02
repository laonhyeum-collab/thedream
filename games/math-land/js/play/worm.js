// 쭉쭉 애벌레: 내 말랑이가 애벌레 머리예요. 자 위에서 몸을 늘여 길이를 맞춰요
import { T, add, grp, cyl, ball, box, label, tor, cone } from '../../../../hub/3d/toy.js';
import { Play, clear, ease } from './kit.js';
import { c, POP } from '../tone.js';
import { slide } from '../chase/music.js';
import * as snd from '../sound.js';
const MAX = 15;
export class WormGame extends Play {
  span = { w: 27, h: 13, y: 6, k: 0.3 }; spanN = { w: 19.6, h: 15, y: 6, k: 0.3 };
  cast = { me: [0, 2, 0, 2.6, 0.9], king: [11, 0, -12, 0.44, -0.3], kingN: [6.2, 0, -12, 0.34, -0.3] }; len = 1; show1 = 1;
  build() { this.rule = grp(this.g); this.above = grp(this.g); this.body = Array.from({ length: 30 }, (_, i) => { const m = add(this.g, ball(1, 20), i % 2 ? '#F7D06A' : '#8DB255'); m.scale.setScalar(0.01); return m; }); this.tail = add(this.g, ball(0.7, 16), '#F0A33A'); this.feet = [0, 1].map(() => add(this.g, box(0.12, 4, 0.12, 0.04), '#E5553F')); this.keys([{ k: '-', t: '− 줄이기', hold: 1 }, { k: 'go', t: '다 됐어요', go: 1 }, { k: '+', t: '늘이기 +', hold: 1 }]); }
  get u() { return this.narrow ? 1.17 : 1.58; } x(v) { return (v - MAX / 2) * this.u; }
  set(q) { this.q ||= q; this.len = 1; this.show1 = 1; this.layout(); }
  layout() {
    const q = this.q || this.set1[0], u = this.u, g = this.rule; clear(g); clear(this.above); const R = grp(g, 0, 1.1, 4); R.rotation.x = -0.45; add(R, box(MAX * u + 1.6, 3.4, 0.5, 0.25), c.gold); for (let i = 0; i <= MAX; i++) { add(R, box(0.13, i % 5 ? 0.9 : 1.3, 0.1, 0.03), '#4A2A1A', this.x(i), 1.6 - (i % 5 ? 0.45 : 0.65), 0.28); if (q.unit === 'cm') label(R, String(i), this.narrow ? 0.86 : 1.05, '#4A2A1A', this.x(i), -0.5, 0.3); } if (q.unit === 'cm') label(R, 'cm', 0.7, '#7A4A20', this.x(MAX) - u / 2, -1.25, 0.3);
    const A = this.above, y = 6.2; if (q.unit !== 'cm') { const n = Math.floor(MAX / q.size); for (let i = 0; i < n; i++) { const k = i % 2 ? '#F2B632' : '#D9452E', L = q.size * u, b = grp(A, this.x(i * q.size) + L / 2, y, 0); if (q.size > 1) { add(b, box(L - 0.14, 1.5, 1.2, 0.3), '#FFF1D2'); add(b, box(L * 0.5, 1.56, 1.26, 0.2), c.teal, L * 0.15, 0, 0); } else { add(b, tor(0.34, 0.09), k, -L / 2 + 0.42, 0, 0); add(b, tor(0.34, 0.09), k, L / 2 - 0.42, 0, 0); for (const s of [-0.34, 0.34]) add(b, cyl(0.09, 0.09, L - 0.84, 10), k, 0, s, 0, [0, 0, Math.PI / 2]); } } add(A, box(MAX * u + 1, 0.3, 1.6, 0.12), c.wood, 0, y - 1, 0); }
    if (q.obj) { const L = q.obj * u, a = this.x(q.at), b = grp(A, a, y, 0); add(b, cyl(0.75, 0.75, L - 1.4, 6), '#E5553F', (L - 1.4) / 2, 0, 0, [0, 0, Math.PI / 2]); add(b, cone(0.75, 1.4, 6), '#F9DDB2', L - 0.7, 0, 0, [0, 0, -Math.PI / 2]); add(b, cyl(0.78, 0.78, 0.5, 6), POP.king, 0.25, 0, 0, [0, 0, Math.PI / 2]); for (const v of [q.at, q.at + q.obj]) for (let k = 0; k < 7; k++) add(A, box(0.1, 0.5, 0.1, 0.03), '#FFF1D2', this.x(v), y - 1 - k * 0.78, 1.2); }
  }
  press(k) { if (k === 'go') return this.check(); this.to(this.len + (k === '+' ? 1 : -1)); }
  to(n) { const q = this.q; n = Math.max(1, Math.min(MAX - q.from, n)); if (n === this.len) return; slide(n > this.len ? 360 : 560, n > this.len ? 560 : 360, 0.1, 'sine', 0.06); this.len = n; }
  code(e) { return { ArrowRight: '+', ArrowUp: '+', ArrowLeft: '-', ArrowDown: '-', Enter: 'go', Space: 'go' }[e.code]; }
  at3(e) { const p = this.plane(e, 1.5); if (p[1] > -3 && p[1] < 9) this.to(Math.round(p[0] / this.u + MAX / 2) - this.q.from); }
  down(e) { if (this.state === 'ask') { this.hold = 1; this.at3(e); } } moveTo(e) { if (this.hold && this.state === 'ask') this.at3(e); } up() { this.hold = 0; }
  async check() { const q = this.q, n = this.len, s = q.unit === 'cm' ? `${n} cm` : q.size > 1 ? `눈금 ${n}칸` : `클립 ${n}개만큼`; this.act(); this.hold = 0; await this.run(0.4, () => {}); if (n === q.want) { this.right(this.x(q.from + n / 2), 4, 3); this.ar.shout(q.unit === 'cm' ? `${n} cm!` : '딱 맞아요!', '#FFE07A'); this.wave = 1; await this.run(1.3, () => {}); this.wave = 0; return this.next(); } this.sad = 1; await this.run(0.5, () => {}); this.wrong(q.unit !== 'cm' && q.size > 1 ? '아직 길이가 달라요.' : `지금은 ${s}${q.unit === 'cm' ? '예요' : '이에요'}.`); this.ready(); }
  tick(dt, t) { const q = this.q || this.set1[0]; if (!q) return; this.show1 = ease(this.show1, this.len, 1 - Math.exp(-11 * dt)); const L = this.show1, a = this.x(q.from), w = L * this.u, n = Math.max(2, Math.round(w / 1.15)), hx = a + w, r = 0.98; this.body.forEach((m, i) => { m.visible = i < n; if (!m.visible) return; const f = (i + 0.5) / n, x = a + 0.5 + f * (w - 0.6), sw = this.ar.calm ? 0 : Math.sin(t * (this.wave ? 12 : 2.2) - i * 0.9) * (this.wave ? 0.5 : 0.13); m.position.set(x, 2.1 + sw, 0.6); m.scale.set(Math.max(0.62, w / n * 0.72), r - (i === 0 ? 0.2 : 0), r - (i === 0 ? 0.2 : 0)); }); this.tail.position.set(a + 0.35, 2.1, 0.6); this.tail.scale.set(0.5, 0.9, 0.9); this.box.position.set(hx - 0.9, 1.9, 1); this.box.scale.setScalar(this.narrow ? 2.2 : 2.6); this.feet.forEach((m, i) => m.position.set(i ? hx : a, 2.6, 2.4)); void T; }
}
