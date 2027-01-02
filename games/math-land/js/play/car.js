// 태엽 자동차: 두 단위(cm와 mm, 분과 초…)로 태엽을 감아요. 알맞게 감으면 깃발에 딱 멈춰요
import { add, grp, cyl, box, ball, label, tor } from '../../../../hub/3d/toy.js';
import { Play, clear, ease, smooth, CARD } from './kit.js';
import { c, POP } from '../tone.js';
import { slide } from '../chase/music.js';
import * as snd from '../sound.js';
export class CarGame extends Play {
  span = { w: 27, h: 14.6, y: 6.6, k: 0.24 }; spanN = { w: 19.4, h: 18, y: 7.8, k: 0.24 }; a = 0; b = 0; x = 0;
  cast = { me: [0, 0, 0, 2.5, 0.9], king: [12.6, 0, -4, 0.4, -0.4], kingN: [7.4, 0, -6, 0.3, -0.4] };
  build() {
    const g = this.g; this.road = add(g, box(28, 0.4, 5.4, 0.2), '#63717B', 0, 0.3, 3); this.dash = Array.from({ length: 9 }, (_, i) => add(g, box(1.5, 0.06, 0.3, 0.02), '#FFF5E1', (i - 4) * 3, 0.53, 3)); const C = (this.carG = grp(g)); add(C, box(5, 1.5, 3.1, 0.55), c.red, 0, 1.5, 0); add(C, box(2, 0.5, 2.5, 0.2), '#FFEED0', 1.5, 2.3, 0); this.wh = [-1.6, 1.6].flatMap((x) => [-1.5, 1.5].map((z) => { const w = grp(C, x, 0.8, z); add(w, cyl(0.8, 0.8, 0.5, 24), '#2A1B14', 0, 0, 0, [Math.PI / 2, 0, 0]); add(w, box(1, 0.22, 0.56, 0.05), c.gold); return w; })); const K = (this.key = grp(C, -3.1, 1.9, 0)); add(K, cyl(0.17, 0.17, 1.4), c.gold, 0.3, 0, 0, [0, 0, Math.PI / 2]); for (const s of [-1, 1]) add(K, tor(0.55, 0.2), c.gold, -0.4, s * 0.62, 0, [0, Math.PI / 2, 0]); C.add(this.box);
    this.flag = grp(g); add(this.flag, cyl(0.14, 0.14, 5), c.wood, 0, 2.5, 0); add(this.flag, box(2.6, 1.7, 0.2, 0.15), POP.go, 1.3, 4.1, 0); add(this.flag, ball(0.3), POP.star, 0, 5.1, 0);
    const D = (this.dial = grp(g)); add(D, cyl(4.5, 4.5, 0.8, 50), c.wood, 0, 0, 0, [Math.PI / 2, 0, 0]); add(D, cyl(4, 4, 0.3, 50), CARD, 0, 0, 0.35, [Math.PI / 2, 0, 0]); this.ticks = grp(D); this.hand = grp(D, 0, 0, 0.75); add(this.hand, box(0.3, 3, 0.16, 0.08), c.red, 0, 1.4, 0); add(this.hand, cyl(0.42, 0.42, 0.3, 20), c.dark, 0, 0, 0, [Math.PI / 2, 0, 0]); this.sign = grp(g); const q = this.set1[0]; this.u = '';
    this.dials([{ k: 'a', name: '큰 단위', get: () => this.txt(0) }, { k: 'b', name: '작은 단위', get: () => this.txt(1) }], '출발'); void q;
  }
  txt(i) { const q = this.q || this.set1[0], u = i ? q.b : q.a, v = i ? this.b : this.a; return `${v}${/[a-z]/.test(u) ? ' ' : ''}${u}`; }
  layout() { const n = this.narrow; this.X0 = n ? -6.4 : -9.4; this.len = n ? 11.4 : 17; this.flag.position.set(this.X0 + this.len + 2.6, 0.4, 0.9); this.dial.position.set(n ? -3.4 : -4.4, n ? 12 : 9.6, -3); this.dial.scale.setScalar(n ? 0.82 : 0.92); this.sign.position.set(n ? 4.4 : 5, n ? 12 : 9.6, -3); this.sign.scale.setScalar(n ? 0.8 : 1); this.box.position.set(-0.5, 2, 0); this.box.scale.setScalar(2.2); this.show(); }
  set(q) { this.q = this.q || q; this.a = this.b = 0; this.x = 0; const s = q.u; clear(this.ticks); const n = s === 'cm' || s === 'km' ? 10 : 12; for (let i = 0; i < n; i++) { const r = i / n * 6.283, v = s === 'cm' ? i : s === 'km' ? i * 100 : i * 5; label(this.ticks, String(v), s === 'km' ? 0.8 : 1, '#4A2A1A', Math.sin(r) * 3.05, Math.cos(r) * 3.05, 0.55); } this.layout(); this.dialShow(); }
  show() { clear(this.sign); add(this.sign, box(8, 4.6, 0.5, 0.5), CARD); label(this.sign, this.txt(0), 1.7, '#4A2A1A', 0, 1, 0.3); label(this.sign, this.txt(1), 1.7, '#F26512', 0, -1.1, 0.3); }
  press(k) { if (k === 'go') return this.ride(); const q = this.q, d = k[1] === '+' ? 1 : -1; if (k[0] === 'a') { const v = this.a + d; if (v < 0 || v > q.max) return snd.soft(); this.a = v; } else this.b = (this.b + d * q.step + q.n) % q.n; snd.pop(k[0] === 'a' ? 9 : 5); this.wind = (this.wind || 0) + d * 1.2; this.dialShow(); this.show(); }
  code(e) { return { ArrowUp: 'a+', ArrowDown: 'a-', ArrowRight: 'b+', ArrowLeft: 'b-', Enter: 'go', Space: 'go' }[e.code]; }
  async ride() {
    const q = this.q, v = this.a * q.n + this.b; if (!v) return this.ar.say('태엽을 먼저 감아요', '#F98F3F', 1500); this.act(); const k = Math.min(1.16, v / q.want), ok = v === q.want, end = ok ? 1 : k < 1 ? Math.min(0.9, k) : Math.max(1.1, k); slide(150, 420, 0.9, 'sawtooth', 0.035); await this.run(0.5 + end * 0.8, (u) => { this.x = end * smooth(u); this.key.rotation.x -= 0.2; if (Math.random() < 0.25) this.fx.burst(this.carG.position.x - 2.6, 1, 3.4, { n: 1, power: 2, size: 0.25, life: 0.4, colors: [0xE8CF9E] }); });
    if (ok) { this.right(this.flag.position.x, 5, 2); this.ar.shout(`${this.a ? this.txt(0) + ' ' : ''}${this.b ? this.txt(1) : ''}!`.replace(' !', '!'), '#FFE07A'); await this.run(1.3, () => {}); return this.next(); } this.sad = 1; await this.run(0.6, () => {}); const s = this.x; await this.run(0.6, (u) => { this.x = ease(s, 0, smooth(u)); }); this.wrong(v > q.want ? '깃발을 지나쳤어요.' : '깃발까지 못 갔어요.'); this.ready();
  }
  tick(dt, t) { const x = this.X0 + this.x * this.len, d = x - this.carG.position.x; this.carG.position.set(x, 0.5 + (this.ar.calm ? 0 : Math.abs(Math.sin(t * (Math.abs(d) > 0.01 ? 18 : 3))) * 0.06), 3); this.wh.forEach((w) => { w.rotation.z = -x / 0.8; }); this.key.rotation.x = ease(this.key.rotation.x, this.wind || 0, 1 - Math.exp(-8 * dt)); const q = this.q || this.set1[0], k = this.b / q.n * 6.283; let h = this.hand.rotation.z, w = -k; while (w - h > 3.1416) w -= 6.283; while (w - h < -3.1416) w += 6.283; this.hand.rotation.z = ease(h, w, 1 - Math.exp(-14 * dt)); }
}
