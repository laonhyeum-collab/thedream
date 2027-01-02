// 찰칵 쌓기나무: 쌓기나무를 돌려 보며 앞, 옆, 위에서 본 모습을 찾고 몇 개인지 세어요
import { T, add, grp, box, cyl, label } from '../../../../hub/3d/toy.js';
import { clear, ease, CARD } from './kit.js';
import { PickPlay, tag } from './pick.js';
import { c } from '../tone.js';
import * as snd from '../sound.js';
const LV = ['#F47C36', '#FFC12F', '#34A99C'], CC = ['#F47C36', '#309C90', '#59B54D'];
export class PhotoGame extends PickPlay {
  span = { w: 28, h: 11.6, y: 5.2, k: 0.26 }; spanN = { w: 17.4, h: 16.4, y: 7, k: 0.26 }; cast = { me: [-12, 0, 5, 2.5, 0.5], king: [11.6, 0, 5, 0.28, -0.4], meN: [-6.8, 0, 8.4, 2, 0.5], kingN: [7, 0, 8.4, 0.22, -0.4] }; spin = -0.5; tilt = 0.5;
  build() {
    const g = this.g, k = (this.cam1 = grp(g, 0, 0, 0)); add(k, box(2.2, 1.6, 1, 0.35), c.red, 0, 2.5, 0); add(k, box(0.8, 0.4, 0.6, 0.12), c.dark, -0.4, 3.4, 0); add(k, cyl(0.62, 0.62, 0.6, 26), '#FFFAF0', 0, 2.5, 0.6, [Math.PI / 2, 0, 0]); add(k, cyl(0.4, 0.4, 0.66, 24), c.dark, 0, 2.5, 0.62, [Math.PI / 2, 0, 0]); for (const a of [-0.35, 0, 0.35]) add(k, cyl(0.1, 0.1, 2, 10), '#C98D5C', a * 2, 0.9, 0, [0, 0, a]); this.pile = grp(g); this.shot = grp(g);
  }
  set(q) { this.q ||= q; this.spin = -0.5; this.tilt = this.q.plan ? 0.95 : 0.5; this.bare = 0; this.picks(); this.layout(); }
  layout() {
    const q = this.q; if (!q) return; const N = this.narrow, G = this.pile, pick = q.as === 'pick', H = q.H, d = H.length, w = H[0].length, s = (N ? (pick ? 1.9 : 2.4) : pick ? 2 : 2.2); clear(G); clear(this.shot); G.position.set(pick && !N ? -6.4 : 0, pick ? (N ? 9.4 : 3.8) : N ? 5.6 : 3.2, 0); const M = (this.hub = grp(G)); add(M, box(w * s + 1.6, 0.5, d * s + 1.6, 0.25), '#9B6646', 0, -0.25, 0); add(M, box(w * s + 0.2, 0.1, d * s + 0.2, 0.05), '#FFEAC5', 0, 0.02, 0); this.cubes = grp(M); this.nums = grp(M);
    H.forEach((r, z) => r.forEach((v, x) => { const X = (x - (w - 1) / 2) * s, Z = (z - (d - 1) / 2) * s; if (!v) return; if (q.plan) { const k = grp(this.nums, X, 0.1, Z); k.rotation.x = -Math.PI / 2; add(k, box(s - 0.2, s - 0.2, 0.1, 0.1), CARD, 0, 0, 0); label(k, String(v), s * 0.62, '#4A2A1A', 0, 0, 0.08); } for (let y = 0; y < v; y++) add(this.cubes, box(s - 0.08, s - 0.08, s - 0.08, 0.16), LV[y], X, (y + 0.5) * s + 0.06, Z); }));
    for (const [t, x, z, ry] of [['앞', 0, d * s / 2 + 1.1, 0], ['오른쪽', w * s / 2 + 1.1, 0, Math.PI / 2]]) { const k = grp(M, x, 0.05, z); k.rotation.y = ry; const f = grp(k); f.rotation.x = -Math.PI / 2; add(f, box(t.length * 0.9 + 0.9, 1.2, 0.2, 0.25), c.red, 0, 0, 0); label(f, t, 0.9, '#FFFFFF', 0, 0, 0.13); } this.cubes.position.y = 0;
    this.cam1.position.set(N ? -4.6 : -9.6, 0, N ? 8.6 : 6.4); this.cam1.rotation.y = N ? 2.4 : 2.2; this.cam1.scale.setScalar(N ? 0.8 : 1); this.L = []; if (pick) q.cards.forEach((a, i) => { const st = N ? 5.5 : 4.7, k = grp(this.shot, N ? (i - 1) * st : 0.9 + i * st, N ? 3.1 : 5, N ? 2 : 1); k.userData.i = i; add(k, box(st * 0.92, N ? 5 : 5.6, 0.3, 0.3), CARD, 0, 0, 0); tag(k, String(i + 1), 0, N ? -2.1 : -2.2, 0.2, 0.8, { col: '#FFD968' }); const top = Array.isArray(a[0]), R = top ? a.length : Math.max(...a), C = top ? a[0].length : a.length, u = N ? 1.15 : 1.2, pt = (x, y) => add(k, box(u - 0.07, u - 0.07, 0.2, 0.1), CC[i], (x - (C - 1) / 2) * u, y * u + (N ? -0.9 : -0.9), 0.2); if (top) a.forEach((r, z) => r.forEach((v, x) => { if (v) pt(x, R - 1 - z); })); else a.forEach((v, x) => { for (let y = 0; y < v; y++) pt(x, y); }); this.L.push(k); }); this.show(); this.pose(1);
  }
  show() { const q = this.q, on = !q.plan || this.bare; this.cubes.visible = !!on; this.nums.visible = !on; }
  pose(k) { if (!this.hub) return; this.yy = ease(k === 1 ? this.spin : this.yy, this.spin, k); this.xx = ease(k === 1 ? this.tilt : this.xx, this.tilt, k); this.hub.rotation.set(this.xx - 0.25, 0, 0); this.hub.rotation.order = 'XYZ'; this.hub.rotation.y = this.yy; }
  down(e) { this.touch = [e.clientX, e.clientY, 0]; }
  moveTo(e) { const a = this.touch; if (!a || this.state !== 'ask') return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; a[2] += Math.abs(dx) + Math.abs(dy); a[0] = e.clientX; a[1] = e.clientY; this.spin += dx * 0.011; this.tilt = Math.max(0.2, Math.min(1.75, this.tilt + dy * 0.011)); }
  up(e) { const a = this.touch; this.touch = null; if (!a || a[2] > 8 || this.state !== 'ask' || this.q.as !== 'pick') return; const i = this.which(e, this.L); if (i >= 0) this.press('p' + i); }
  code(e) { return { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd' }[e.code] || super.code(e); }
  async press(k) {
    const q = this.q; if ('lrud'.includes(k)) { if (k === 'l' || k === 'r') this.spin += k === 'l' ? -0.4 : 0.4; else this.tilt = Math.max(0.2, Math.min(1.75, this.tilt + (k === 'u' ? -0.3 : 0.3))); return; }
    const p = q.as === 'pick', g = p ? this.L[+k[1]] : this.pile; this.act(); snd.tap(); await this.run(0.4, (u) => { g.scale.setScalar(1 + Math.sin(u * 3.14) * 0.06); }); if (!this.ok(k)) { this.sad = 1; this.wrong(this.nope(k)); if (this.tries > 1 && q.plan) { this.bare = 1; this.show(); this.tilt = 0.5; } return this.ready(); }
    this.bare = 1; this.show(); if (p) { const turns = Math.round(this.spin / 6.2832) * 6.2832; this.spin = turns + (q.v === 'side' ? -Math.PI / 2 : 0); this.tilt = q.v === 'top' ? Math.PI / 2 + 0.25 : 0.25; await this.run(0.9, () => {}); snd.pop(14); this.fx.ring(this.pile.position.x, this.pile.position.y + 2, 4, 9, '#FFFFFF', { stand: true, life: 0.4 }); } else { this.tilt = 0.5; } this.right(this.pile.position.x, this.pile.position.y + 2, 3); this.ar.shout(p ? '찰칵!' : `${q.want}개!`, '#FFE07A'); if (!p && !this.ar.calm) this.spin += Math.PI * 2; await this.run(1.3, () => {}); this.next();
  }
  tick(dt) { this.pose(1 - Math.exp(-8 * dt)); void T; void cyl; }
}
