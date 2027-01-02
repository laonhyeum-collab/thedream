// 종이비행기 날리기: m와 cm를 맞춰 줄자 위의 딱 그만큼 날려요
import { T, add, grp, box, cyl, ball, cone, label } from '../../../../hub/3d/toy.js';
import { Play, clear, CARD, ease, smooth } from './kit.js';
import { c } from '../tone.js';
import { slide } from '../chase/music.js';
import { mcm } from './problems2b.js';
import * as snd from '../sound.js';
export class FlyGame extends Play {
  span = { w: 29, h: 13.5, y: 5.4, k: 0.3 }; spanN = { w: 19.6, h: 18, y: 5, k: 0.34 }; cast = { me: [-12.2, 1.2, -0.6, 2.7, 1.2], king: [11, 0, -6, 0.38, -0.4], meN: [-7.6, 1.2, -1.4, 1.9, 1.2], kingN: [6.4, 0, -6, 0.34, -0.4] }; mm = 0; cc = 0; lx = 0;
  build() { this.tape = grp(this.g); const p = (this.jet = grp(this.g)), s = new T.Shape(); s.moveTo(2, 0); s.lineTo(-1.5, 1.35); s.lineTo(-1, 0); s.lineTo(-1.5, -1.35); s.closePath(); const wing = new T.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false }); add(p, wing, CARD, 0, 0.25, 0, [-Math.PI / 2, 0, 0]); add(p, box(3, 0.7, 0.12, 0.05), '#E5553F', 0.1, -0.05, 0); this.pin = grp(this.g); add(this.pin, cone(0.7, 1.3, 20), '#E5553F', 0, 0.65, 0, [Math.PI, 0, 0]); add(this.pin, ball(0.5), '#FFF6E2', 0, 1.5, 0); this.flag = grp(this.g); this.dials([{ k: 'm', name: 'm', get: () => `${this.mm}m` }, { k: 'c', name: 'cm', get: () => `${this.cc}cm` }], '날리기'); }
  x0() { return this.narrow ? -5.6 : -8.4; } len() { return this.narrow ? 14.4 : 20; } px(n) { return this.x0() + n / 700 * this.len(); }
  set(q) { this.q ||= q; this.mm = this.cc = 0; this.flag.visible = false; this.layout(); this.dialShow(); }
  layout() { const N = this.narrow, L = this.len(), x0 = this.x0(), t = this.tape; clear(t); add(t, box(L + (N ? 4.8 : 9), 1.2, 5, 0.3), c.wood, x0 + L / 2 - (N ? 1.4 : 2.6), 0.5, -0.6); add(t, box(L + 0.6, 0.16, 2.4, 0.05), '#F7D26A', x0 + L / 2, 1.16, 0); for (let i = 0; i <= 70; i++) { const big = i % 10 === 0, mid = i % 5 === 0; if (N && !mid) continue; add(t, box(big ? 0.13 : 0.06, 0.05, big ? 1.3 : mid ? 0.9 : 0.55, 0.01), '#4A2A1A', this.px(i * 10), 1.26, 1.1 - (big ? 0.65 : mid ? 0.45 : 0.28)); } for (let i = 0; i <= 7; i++) { const g = grp(t, this.px(i * 100), 1.1, 2.9); g.rotation.x = -0.35; add(g, box(N ? 1.75 : 2.2, 1.2, 0.3, 0.2), CARD); label(g, `${i}m`, N ? 0.85 : 0.95, '#4A2A1A', 0, 0, 0.2); } this.home(); this.lx = this.px(this.mm * 100 + this.cc); this.pin.position.set(this.lx, 1.3, -0.4); }
  home() { this.jet.position.set(this.x0() - 0.6, this.narrow ? 4.8 : 5.2, -0.4); this.jet.rotation.set(0, 0, 0.25); this.jet.scale.setScalar(this.narrow ? 0.8 : 1); }
  code(e) { return { ArrowUp: 'm+', ArrowDown: 'm-', ArrowRight: 'c+', ArrowLeft: 'c-', Enter: 'go', Space: 'go' }[e.code]; }
  put(n) { if (n < 0 || n > 700) return snd.soft(); this.mm = (n / 100) | 0; this.cc = n % 100; this.lx = this.px(n); snd.pop(2 + this.mm * 2 + this.cc / 20); this.dialShow(); }
  up(e) { if (this.state !== 'ask') return; const h = this.hit(e, [this.tape]); if (h) this.put(Math.max(0, Math.min(700, Math.round((h.point.x - this.x0()) / this.len() * 70) * 10))); }
  press(k) { if (k === 'go') return this.check(); const n = this.mm * 100 + this.cc; this.put(n + (k[1] === '+' ? 1 : -1) * (k[0] === 'm' ? 100 : 10)); }
  async check() {
    const q = this.q, n = this.mm * 100 + this.cc, j = this.jet.position, a = j.x, h = j.y, b = this.px(n); this.act(); if (!n) { await this.run(0.2, () => {}); this.wrong('아직 0이에요. 얼마나 날릴지 맞춰요.'); return this.ready(); } snd.tap(); slide(300, 760, 0.7, 'sine', 0.07); await this.run(0.7 + n / 900, (u) => { const s = smooth(u); j.x = ease(a, b - 1.6, s); j.y = ease(h, 1.9, u) + Math.sin(u * Math.PI) * 5; this.jet.rotation.z = Math.cos(u * 3) * 0.5; this.jet.rotation.x = this.ar.calm ? 0 : Math.sin(u * 9) * 0.25; }); this.jet.rotation.set(0, 0, 0); this.fx.burst(b, 2, 0, { n: 10, power: 4, up: 3, size: 0.24, colors: [0xFFF1D2, 0xFFD23D] }); snd.plop(); this.flag.visible = true; clear(this.flag); this.flag.position.set(Math.min(b, this.narrow ? 6.4 : 11), 1.2, -1.6); add(this.flag, cyl(0.1, 0.1, 5, 8), c.dark, 0, 2.5, 0); add(this.flag, box(5.6, 1.8, 0.25, 0.25), CARD, 0, 5.4, 0); label(this.flag, mcm(n), 1.15, '#4A2A1A', 0, 5.4, 0.16);
    if (n === q.want) { this.right(b, 5, 1); this.ar.shout(`${mcm(n)}!`, '#FFE07A'); await this.run(1.2, () => {}); return this.next(); } this.sad = 1; await this.run(0.8, () => {}); this.home(); this.flag.visible = false; this.wrong(`${mcm(n)}를 날았어요.`); this.ready();
  }
  tick(dt, t) { const k = 1 - Math.exp(-14 * dt); this.pin.position.x = ease(this.pin.position.x, this.lx, k); this.pin.position.y = 1.3 + (this.ar.calm ? 0 : Math.abs(Math.sin(t * 3)) * 0.2); this.pin.visible = this.state !== 'act'; }
}
