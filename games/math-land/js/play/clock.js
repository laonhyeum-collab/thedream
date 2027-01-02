// 뻐꾸기 시계: 바늘을 돌려 시각을 맞추면 뻐꾸기가 나와요. 모양 찾기는 선반의 물건을 골라요
import { T, add, grp, box, cyl, ball, cone, tor, shape, label, rr } from '../../../../hub/3d/toy.js';
import { Play, clear, CARD, ease, smooth } from './kit.js';
import { c, POP } from '../tone.js';
import * as snd from '../sound.js';
const DARK = '#3A2218', tri = (w, h) => { const s = new T.Shape(); s.moveTo(-w / 2, -h / 2); s.lineTo(w / 2, -h / 2); s.lineTo(0, h / 2); s.closePath(); return s; };
/** 둘레에서 보이는 모양이 □ △ ○인 물건 */
const OBJ = {
  책(g) { add(g, box(3.4, 4.4, 0.9, 0.08), '#2F857C'); add(g, box(2.4, 0.9, 0.1, 0.04), '#F6E7C8', 0, 0.9, 0.5); add(g, box(0.3, 4.4, 0.95, 0.05), '#F2B632', -1.4, 0, 0.02); },
  액자(g) { add(g, box(4.6, 3.8, 0.7, 0.1), c.wood); add(g, box(3.6, 2.8, 0.2, 0.05), '#F6E7C8', 0, 0, 0.36); add(g, cyl(0.5, 0.5, 0.1, 20), c.orange, 0.9, 0.6, 0.5, [Math.PI / 2, 0, 0]); add(g, shape(tri(2.2, 1.3), 0.1, 0.02), c.leaf, -0.5, -0.6, 0.5); },
  문(g) { add(g, box(3, 4.8, 0.7, 0.08), '#C4593A'); for (const y of [1.1, -1.1]) add(g, box(2, 1.7, 0.15, 0.06), '#E08A5A', 0, y, 0.36); add(g, ball(0.22), c.gold, 1.1, 0, 0.5); },
  지우개(g) { add(g, box(4.4, 2.6, 1, 0.1), '#FFF6E2'); add(g, box(2.4, 2.64, 1.06, 0.06), c.orange, 0.9, 0, 0); },
  샌드위치(g) { for (const [z, k] of [[0.55, '#F1D9A8'], [0.15, '#7FB45A'], [-0.15, '#E5553F'], [-0.55, '#F1D9A8']]) add(g, shape(tri(4.6, 3.9), 0.38, 0.05), k, 0, 0, z); },
  삼각자(g) { const s = tri(4.6, 4), h = tri(2, 1.7); h.getPoints(); const hole = new T.Path(h.getPoints().map((p) => new T.Vector2(p.x, p.y - 0.35))); s.holes.push(hole); add(g, shape(s, 0.5, 0.05), '#F2A23A'); },
  고깔(g) { add(g, shape(tri(3.8, 4.6), 0.6, 0.05), '#D9603F'); for (const [x, y] of [[-0.5, -1.2], [0.7, -0.9], [0, 0.4]]) add(g, cyl(0.3, 0.3, 0.1, 16), '#FFF6E2', x, y, 0.32, [Math.PI / 2, 0, 0]); add(g, ball(0.34), c.gold, 0, 2.4, 0); },
  깃발(g) { const q = add(g, shape(tri(4, 3.8), 0.35, 0.04), '#4E9A5C', 0.3, 0, 0, [0, 0, -Math.PI / 2]); void q; add(g, cyl(0.16, 0.16, 5, 10), c.wood, -1.7, -0.3, 0); },
  동전(g) { add(g, cyl(2, 2, 0.5, 44), c.gold, 0, 0, 0, [Math.PI / 2, 0, 0]); add(g, tor(1.6, 0.1), '#B97F1E', 0, 0, 0.28); label(g, '100', 1.2, '#7A4A10', 0, 0, 0.34); },
  접시(g) { add(g, cyl(2.2, 2.2, 0.4, 44), '#F6EBD6', 0, 0, 0, [Math.PI / 2, 0, 0]); add(g, tor(1.9, 0.14), '#2F857C', 0, 0, 0.22); add(g, tor(1.1, 0.08), '#D9C9A4', 0, 0, 0.22); },
  단추(g) { add(g, cyl(1.9, 1.9, 0.6, 44), '#D9603F', 0, 0, 0, [Math.PI / 2, 0, 0]); add(g, tor(1.6, 0.2), '#E88A62', 0, 0, 0.3); for (const x of [-0.45, 0.45]) for (const y of [-0.45, 0.45]) add(g, cyl(0.2, 0.2, 0.1, 14), DARK, x, y, 0.32, [Math.PI / 2, 0, 0]); },
  피자(g) { add(g, cyl(2.2, 2.2, 0.4, 44), '#D99A4A', 0, 0, 0, [Math.PI / 2, 0, 0]); add(g, cyl(1.9, 1.9, 0.1, 44), '#F7C948', 0, 0, 0.24, [Math.PI / 2, 0, 0]); for (let i = 0; i < 6; i++) add(g, cyl(0.34, 0.34, 0.1, 18), '#C9402C', Math.cos(i * 1.05) * 1.15, Math.sin(i * 1.05) * 1.15, 0.32, [Math.PI / 2, 0, 0]); },
};
export class ClockGame extends Play {
  span = { w: 27, h: 17.4, y: 8.4, k: 0.14 }; spanN = { w: 19.4, h: 22, y: 9.4, k: 0.14 }; cast = { me: [-10.6, 0, 5, 3, 0.5], king: [11.8, 0, 3, 0.38, -0.4], meN: [-6.6, 0, 9, 2.7, 0.5], kingN: [7.2, 0, 9, 0.28, -0.4] }; m0 = 0; vis = 0;
  build() {
    const C = (this.wall = grp(this.g, 0, 7.6, -1)); add(C, box(12.6, 13, 2, 0.6), '#8A5230', 0, 0, -1); add(C, shape(tri(17, 4.4), 2.6, 0.2), '#B5512F', 0, 8.3, -1); add(C, box(3.2, 2.4, 0.4, 0.1), '#3A2218', 0, 8, 0.3); this.door = [-1, 1].map((s) => { const d = grp(C, s * 1.6, 8, 0.6); add(d, box(1.5, 2.3, 0.2, 0.06), '#F2B632', -s * 0.8, 0, 0); return d; }); this.bird = grp(C, 0, 7.5, -0.4); add(this.bird, ball(0.95, 22), '#F2B632', 0, 0.2, 0); add(this.bird, cone(0.3, 0.8, 10), '#E5553F', 0, 0.2, 1.1, [Math.PI / 2, 0, 0]); for (const x of [-0.38, 0.38]) add(this.bird, ball(0.14, 10), DARK, x, 0.55, 0.82);
    this.dial1 = add(C, cyl(5.6, 5.6, 0.5, 64), CARD, 0, 0, 0.1, [Math.PI / 2, 0, 0]); add(C, tor(5.7, 0.36), c.gold, 0, 0, 0.3); for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; label(C, String(i), 1.5, '#4A2A1A', Math.sin(a) * 4.5, Math.cos(a) * 4.5, 0.42); } for (let i = 0; i < 60; i++) if (i % 5) { const a = i * Math.PI / 30; add(C, box(0.07, 0.3, 0.05, 0.02), '#8A6038', Math.sin(a) * 5.25, Math.cos(a) * 5.25, 0.37, [0, 0, -a]); }
    this.hh = grp(C, 0, 0, 0.75); add(this.hh, box(0.72, 3, 0.25, 0.1), '#C9402C', 0, 1.3, 0); add(this.hh, shape(tri(1.5, 1.1), 0.25, 0.03), '#C9402C', 0, 3.1, 0); this.mh = grp(C, 0, 0, 1.1); add(this.mh, box(0.4, 4.7, 0.22, 0.08), DARK, 0, 2, 0); add(C, cyl(0.5, 0.5, 0.6, 24), c.gold, 0, 0, 1.1, [Math.PI / 2, 0, 0]); this.shelf = grp(this.g); add(C, box(15, 1, 5, 0.3), c.wood, 0, -7.1, 0);
  }
  set(q) {
    this.q ||= q; q = this.q; const sh = q.as === 'shape'; this.wall.visible = !sh; clear(this.shelf); this.L = []; this.hour(false);
    if (sh) { this.L = q.names.map((w, i) => { const g = grp(this.shelf); OBJ[w](g); g.userData = { i }; const t = grp(g, 0, -3.3, 0.6); add(t, cyl(0.85, 0.85, 0.3, 28), POP.go, 0, 0, 0, [Math.PI / 2, 0, 0]); label(t, String(i + 1), 1.2, '#43210A', 0, 0, 0.18); return g; }); this.keys(q.names.map((w, i) => ({ k: 's' + i, t: `${i + 1}번`, go: 1, label: `${i + 1}번 ${w}` }))); }
    else if (q.as === 'read') { this.m0 = this.vis = q.m; this.keys(q.list.map((w, i) => ({ k: 'a' + i, t: w, go: 1 }))); } else { this.m0 = this.vis = (q.want + [4, 20, 5, 19][q.want % 4]) % 24; this.keys([{ k: '-', t: '◀ 뒤로', hold: 1, label: '바늘을 30분 뒤로' }, { k: '+', t: '앞으로 ▶', hold: 1, label: '바늘을 30분 앞으로' }, { k: 'go', t: '다 됐어요', go: 1 }]); } this.layout();
  }
  layout() { const n = this.narrow, L = this.L || []; if (!L.length) return; add(this.shelf, box(n ? 17 : 24, 0.7, 4, 0.25), c.wood, 0, n ? 9.6 : 3.2, -0.6).userData.keep = 1; if (n) add(this.shelf, box(17, 0.7, 4, 0.25), c.wood, 0, 1.4, -0.6); L.forEach((g, i) => { const m = L.length, r = n ? (i < 2 ? 0 : 1) : 0, k = n ? (r ? m - 2 : 2) : m, j = r ? i - 2 : i, x = (j - (k - 1) / 2) * (n ? 7.6 : m > 3 ? 5.6 : 7), y = n ? (r ? 6.4 : 14.6) : 7.4, s = n ? 0.95 : 1; g.scale.setScalar(s); g.position.set(x, y, 1.6); g.userData.p = [x, y]; }); }
  hour(open) { this.open = open; }
  code(e) { const q = this.q, m = e.code.match(/^Digit([1-4])$/); if (m) return q.as === 'shape' && m[1] <= q.names.length ? 's' + (m[1] - 1) : q.as === 'read' && m[1] < 4 ? 'a' + (m[1] - 1) : undefined; return q.as === 'set' ? { ArrowLeft: '-', ArrowDown: '-', ArrowRight: '+', ArrowUp: '+', Enter: 'go', Space: 'go' }[e.code] : undefined; }
  up(e) { if (this.state !== 'ask') return; if (this.q.as === 'shape') { const i = this.which(e, this.L); if (i >= 0) this.press('s' + i); return; } if (this.q.as !== 'set') return; const h = this.hit(e, [this.dial1]); if (!h) return; const p = this.wall.worldToLocal(h.point.clone()), d = Math.round(Math.atan2(p.x, p.y) / (Math.PI / 12)), to = (d + 24) % 24; const k = ((to - this.m0) % 24 + 36) % 24 - 12; this.m0 += k; snd.pop(4); }
  press(k) { if (k === '-' || k === '+') { this.m0 += k === '+' ? 1 : -1; return snd.pop(3 + (this.m0 & 1) * 3); } return this.check(k); }
  async check(k) {
    const q = this.q; this.act(); snd.tap(); let ok, say;
    if (q.as === 'shape') { const i = +k[1], g = this.L[i]; ok = i === q.want; say = `${q.names[i]}은 그 모양이 아니에요.`.replace(/([가-힣])은 그/, (m, w) => w + ((w.charCodeAt(0) - 0xac00) % 28 ? '은' : '는') + ' 그'); await this.run(0.5, (u) => g.scale.setScalar((this.narrow ? 0.95 : 1) * (1 + Math.sin(u * 3.14) * 0.2))); } else { const v = ((this.m0 % 24) + 24) % 24; ok = q.as === 'read' ? q.list[k[1]] === q.want : v === q.want; say = q.as === 'read' ? `${q.list[k[1]]}이 아니에요.`.replace('시이', '시가') : `지금은 ${((v / 2) | 0) || 12}시${v % 2 ? ' 30분이' : '예'}에요.`.replace('시예에요', '시예요'); await this.run(0.4, () => {}); }
    if (ok) { const p = q.as === 'shape' ? this.L[q.want].userData.p : [0, 15]; this.hour(q.as !== 'shape'); this.right(p[0], p[1], 3); this.ar.shout(q.as === 'shape' ? '찾았어요!' : '뻐꾹!', '#FFE07A'); await this.run(1.4, () => {}); return this.next(); }
    this.sad = 1; await this.run(0.4, () => {}); this.wrong(say); this.ready();
  }
  tick(dt, t) { const k = 1 - Math.exp(-9 * dt); this.vis = ease(this.vis, this.m0, k); this.hh.rotation.z = -this.vis * Math.PI / 12; this.mh.rotation.z = -this.vis * Math.PI; this.o = ease(this.o || 0, this.open ? 1 : 0, k); this.door.forEach((d, i) => { d.rotation.y = (i ? 1 : -1) * this.o * 1.9; }); this.bird.position.z = -0.9 + this.o * 2.8; this.bird.visible = this.o > 0.05; this.bird.position.y = 7.5 + (this.open && !this.ar.calm ? Math.abs(Math.sin(t * 8)) * 0.4 : 0); void smooth; void rr; }
}
