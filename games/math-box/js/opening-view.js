// 가게 문 열기 그림: 커다란 시계탑과 셔터가 내려진 과일 가게. 시각이 맞으면 셔터가 드르륵 올라가요
import { MallangView } from './mallang-view.js';
import { THREE, V, paint, clamp } from './world.js';
import { add, grp, box, cyl, ball, label, glow } from '../../../hub/3d/toy.js';
import * as O from '../../../hub/3d/orchard.js';
const R = 1.72, X = 2.55, Z = -2.4;
export class OpeningView extends MallangView {
  scene() {
    this.field({ stall: null, road: [[-22, 4], [-8, 2.6], [0, 2], [8, 2.4], [22, 4]], free: (x, z) => (z < -5 || z > 5) || (Math.abs(x) > 6 && z < -1), trees: [[-8, -6, 1.35, 0], [-13.5, -8, 1.3, 1], [-3.2, -9, 1.3, 1], [9.4, -6.2, 1.35, 1], [14.6, -8, 1.3, 0], [3, -13, 1.35, 0], [-8, -14, 1.3, 1]], rope: [[-8, 6.9, -3.6], [-1.4, 4.5, -3.2], [9, 6.9, -4]], more: (q) => {
      const g = grp(q, X, 0, Z), wall = '#FFF1D6', d = O.wood('#8E5F38', 0.5, 0.5), w = O.wood('#D9A363', 1, 0.4); add(g, box(0.6, 4, 2.2, 0.08), wall, -2.35, 2, -0.9); add(g, box(0.6, 4, 2.2, 0.08), wall, 2.35, 2, -0.9); add(g, box(5.3, 0.9, 2.2, 0.08), wall, 0, 3.9, -0.9); add(g, box(5.3, 4, 0.2, 0.05), '#F3D9A8', 0, 2, -2); for (const s of [-1, 1]) { add(g, box(0.16, 3.5, 0.2, 0.04), d, s * 2, 1.75, 0.2); add(g, box(0.7, 1, 0.12, 0.03), '#5E9E5B', s * 2.35, 0.55, 0.22); }
      for (const [y, z] of [[0.95, -1.15], [1.95, -1.5]]) { add(g, box(3.9, 0.12, 1, 0.04), w, 0, y, z); for (let i = 0; i < 3; i++) O.crate(g, (i - 1) * 1.28, y + 0.06, z, 1.15, 0.85, 0.32, 0, [O.apple, O.tang, O.pear][(i + (y > 1 ? 1 : 0)) % 3], 1, 0.3); } for (let i = 0; i < 6; i++) add(g, box(0.62, 0.8, 0.08, 0.03), i % 2 ? '#FFF6E4' : '#5E9E5B', (i - 2.5) * 0.64, 0.42, -0.6); add(g, ball(0.2), glow('#FFE9B0', 0.9), 0, 3.1, -0.9);
      for (let i = 0; i < 11; i++) { const c = i % 2 ? '#FFF6E4' : '#5E9E5B', x = (i - 5) * 0.52; add(g, box(0.525, 0.07, 1.5, 0.02), c, x, 3.75, 0.85, [0.32, 0, 0]); add(g, cyl(0.26, 0.26, 0.07, 20), c, x, 3.48, 1.56, [Math.PI / 2, 0, 0]); } add(g, box(3.2, 0.82, 0.16, 0.07), d, 0, 4.55, 0.35); add(g, box(2.98, 0.62, 0.18, 0.06), O.wood('#F6E3BF', 1, 0.3), 0, 4.55, 0.37); label(g, '과일 가게', 0.5, '#5A3A22', 0, 4.56, 0.48); O.shade(q, X, 0, Z + 0.3, 9, 5, 0.4); O.basket(q, X + 2.5, 0, 0.3, 0.55, 0.45, false); for (let i = 0; i < 5; i++) O.apple(q, X + 2.5 + Math.cos(i * 1.26) * 0.28, 0.36, 0.3 + Math.sin(i * 1.26) * 0.28, 0.42, i);
      // 시계 기둥
      const c = grp(q, -2.75, 0, 0); add(c, cyl(0.24, 0.34, 1.6), d, 0, 0.8, -0.2); add(c, cyl(0.9, 1.05, 0.3), O.wood('#C98F55', 1, 0.3), 0, 0.15, -0.2); for (let i = 0; i < 7; i++) add(c, ball(0.24), ['#6DA845', '#85BC55'][i % 2], Math.cos(i * 0.9) * 0.85, 0.42, Math.sin(i * 0.9) * 0.85 - 0.2); O.shade(q, -2.75, 0, 0, 4.4, 3, 0.4);
    } });
    const S = this.st.S, g = (this.dial = grp(S, -2.75, 3, 0)); g.rotation.x = -0.1; const f = paint(768, 768, (c) => { c.fillStyle = '#FFFDF6'; c.beginPath(); c.arc(384, 384, 384, 0, 7); c.fill(); c.translate(384, 384); for (let i = 0; i < 60; i++) { const a = (i * Math.PI) / 30, l = i % 5 ? 14 : 32; c.strokeStyle = '#6B4A35'; c.lineWidth = i % 5 ? 4 : 10; c.beginPath(); c.moveTo(Math.sin(a) * 368, -Math.cos(a) * 368); c.lineTo(Math.sin(a) * (368 - l), -Math.cos(a) * (368 - l)); c.stroke(); } c.fillStyle = '#4A2418'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '96px Jua, sans-serif'; for (let i = 1; i < 13; i++) { const a = (i * Math.PI) / 6; c.fillText(String(i), Math.sin(a) * 282, -Math.cos(a) * 282 + 8); } });
    add(g, cyl(R + 0.16, R + 0.16, 0.34, 48), O.wood('#9A6840', 1, 0.5), 0, 0, -0.2, [Math.PI / 2, 0, 0]); add(g, new THREE.TorusGeometry(R + 0.08, 0.17, 14, 64), '#E0573F', 0, 0, 0); const face = new THREE.Mesh(new THREE.CircleGeometry(R, 64), new THREE.MeshBasicMaterial({ map: f })); g.add(face); for (const s of [-1, 1]) { const b = add(g, ball(0.42), '#F2B33D', s * 1.05, R + 0.28, -0.1, null, [1, 0.8, 0.8]); b.rotation.z = -s * 0.5; } add(g, box(0.12, 0.5, 0.12, 0.03), '#8A5A34', 0, R + 0.35, -0.1);
    const hand = (L, w, c, z) => { const h = new THREE.Group(); add(h, box(w, L, 0.08, w * 0.4), c, 0, L / 2 - 0.16, z); g.add(h); return h; }; this.hands = [hand(0.98, 0.2, '#4A2418', 0.1), hand(1.5, 0.12, '#E0573F', 0.18)]; add(g, ball(0.14), '#F2B33D', 0, 0, 0.22);
    // 셔터: 위에서부터 접혀요
    this.slat = Array.from({ length: 12 }, (_, i) => { const m = add(S, box(3.96, 0.3, 0.1, 0.04), i % 2 ? '#F7D9A4' : '#F2C67E', X, 0, Z + 0.1); m.userData.y = 3.3 - i * 0.285; return m; }); this.bar = add(S, box(3.96, 0.14, 0.16, 0.05), '#E0573F', X, 0.1, Z + 0.14); this.note = grp(S, X, 1.75, Z + 0.24); add(this.note, box(1.7, 0.66, 0.08, 0.06), '#8E5F38'); label(this.note, '준비 중', 0.44, '#FFF6E4', 0, 0, 0.055); this.up = 0; this.shutter(0);
  }
  start(kind, total) { super.start(kind, total); this.pitch = 0.2; this.shutter(0); }
  spot(i) { return i ? V((this.tall ? -7.2 : -5.7) - i * 1.5, 0, -0.8 - i * 0.7) : V(0.35, 0, 1.3); }
  frame() { const w = this.tall ? 4.9 : 5.3; return [[-w, 0, 1.9], [w, 0, 1.9], [-w, 4.8, -1], [w, 4.8, -1], [0, this.tall ? 5.2 : 6, -3.3]]; }
  shutter(v) { this.up = v; const lift = v * 3.3; for (const m of this.slat) { const y = Math.min(3.42, m.userData.y + lift); m.position.y = y; m.visible = m.userData.y + lift < 3.5; } this.bar.position.y = 0.1 + Math.min(3.2, lift); this.note.position.y = 1.75 + lift; this.note.visible = 1.75 + lift < 3.3; }
  opening(o) { this.clean(); this.o = o; const from = this.up; if (from) this.tween(0.5, (v) => this.shutter(from * (1 - v))); this.setHands(this.hands, o.mode === 'read' ? o.t : o.from); }
  /** 화면에서 시계의 반지름(픽셀) */
  dialSize() { const c = this.dial.position, a = this.at(c.x, c.y, c.z), b = this.at(c.x + R, c.y, c.z); return Math.hypot(a[0] - b[0], a[1] - b[1]); }
  open(tick, done) { let n = 0; this.tween(1.1, (v) => { this.shutter(v); const k = Math.floor(v * 6); if (k > n) { n = k; tick(); } }, () => { this.fx.burst(X, 2.2, Z + 1, { n: 26, colors: [0xFFD23D, 0xE0573F, 0x4E9A57, 0xffffff], power: 3.5, up: 3 }); done(); }); }
  turn(from, to) { let d = to - from; if (d > 360) d -= 720; if (d < -360) d += 720; const id = (this.turnId = (this.turnId || 0) + 1); this.tween(0.28, (v) => { if (id === this.turnId) this.setHands(this.hands, from + d * clamp(v)); }); }
}
