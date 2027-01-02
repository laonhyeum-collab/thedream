// 통통 배 태우기: 답만큼 배에 태워 봐요. 남거나 모자라면 눈으로 알 수 있어요
import { T, add, grp, cyl, ball, box, cone, label, shape } from '../../../../hub/3d/toy.js';
import { clear, follow, sendTo, CARD } from './kit.js';
import { PadPlay } from './pad.js';
import { c, COL } from '../tone.js';
import { slide } from '../chase/music.js';
import * as snd from '../sound.js';
export class ShipGame extends PadPlay {
  GO = '태우기'; span = { w: 27, h: 15, y: 3.4, k: 0.62 }; spanN = { w: 19.2, h: 21, y: 2, k: 0.7 };
  cast = { me: [-12, 1.2, 6.6, 2.8, 0.5], king: [12.4, 0, -6, 0.4, -0.4], meN: [-7.4, 1.2, 9.8, 2.1, 0.5], kingN: [8, 0, -12, 0.3, -0.4] };
  boxes(q) { return [q.by === 'boat' ? '몇 명씩' : '몇 척']; }
  build() {
    const g = this.g, w = (this.sea = add(g, box(60, 0.5, 21, 0.1), new T.MeshStandardMaterial({ color: '#2F9A9C', roughness: 0.25 }), 0, 0.2, -7.6)); void w; this.foam = [0, 1, 2, 3, 4].map((i) => add(g, box(9, 0.08, 0.3, 0.03), '#BFE6DC', (i - 2) * 9, 0.5, -2 - i * 3.1)); this.dock = add(g, box(26, 1.2, 7.4, 0.4), c.wood, 0, 0.6, 6.8); for (let i = 0; i < 9; i++) add(g, box(0.1, 0.06, 7, 0.02), '#5A3322', (i - 4) * 2.9, 1.22, 6.8);
    this.boats = Array.from({ length: 9 }, (_, i) => { const b = grp(g), k = COL[i % 6]; add(b, cyl(2.5, 1.9, 1.5, 26), k, 0, 0.9, 0, null, [1.12, 1, 0.86]); add(b, cyl(2.15, 2.15, 0.16, 26), '#F4E3C4', 0, 1.62, 0, null, [1.12, 1, 0.84]); add(b, cyl(0.1, 0.1, 3.4, 8), c.wood, 0, 3, -1.7); const s = new T.Shape([new T.Vector2(0, 0), new T.Vector2(1.7, 0.7), new T.Vector2(0, 1.5)]); add(b, shape(s, 0.14, 0.03), k, 0.1, 3.1, -1.7); b.visible = false; return b; });
    this.P = Array.from({ length: 81 }, (_, i) => { const q = grp(g), k = ['#FFD23D', '#F4F0E4', '#F0A0A0', '#9CC66B'][i % 4]; add(q, ball(0.5, 12), k, 0, 0.5, 0); add(q, cone(0.1, 0.26, 8), c.orange, 0, 0.54, 0.52, [Math.PI / 2, 0, 0]); q.visible = false; return q; }); this.cap = grp(g); this.pad();
  }
  set(q) { this.q ||= q; this.reset(); this.load1 = null; this.go0 = 0; this.layout(true); }
  place(i, n) { const N = this.narrow, r = N ? 14 : 18, s = N ? 1.06 : 1.12, col = i % r, row = (i / r) | 0, m = Math.min(r, n - row * r); void m; return [(col - (r - 1) / 2) * s + (N ? 0 : 0.8), 1.2, 4 + row * 1.15]; }
  spot(i, n) { const N = this.narrow, cols = n <= 4 ? Math.min(n, N ? 3 : 4) : n === 5 || n > 8 || N ? 3 : 4, r = Math.ceil(n / cols), row = (i / cols) | 0, m = Math.min(cols, n - row * cols), X = N ? 6 : 6.4; return [((i % cols) - (m - 1) / 2) * X, 0.1, -1.6 - row * (N ? 5.2 : 4.9) + (r < 2 ? -3 : 0)]; }
  layout(now) { const q = this.q || this.set1[0], L = this.load1, n = L ? L.boats : q.by === 'boat' ? q.b : 1, cap = L ? L.each : q.by === 'boat' ? 0 : q.b; this.boats.forEach((b, i) => { b.visible = i < n; if (b.visible) b.position.set(...this.spot(i, n)); }); this.P.forEach((p, i) => { p.visible = i < q.n; if (!p.visible) return; const a = L && i < L.take ? (L.turn ? [i % n, (i / n) | 0] : [(i / cap) | 0, i % cap]) : null; if (a) { const b = this.spot(a[0], n); sendTo(p, b[0] + ((a[1] % 3) - 1) * 1.15, 1.75, b[2] + (((a[1] / 3) | 0) - 1) * 0.95, now === true); } else sendTo(p, ...this.place(i, q.n), now === true); }); clear(this.cap); if (q.by === 'each' && !L) { const b = this.spot(0, 1); const t = grp(this.cap, b[0], 1.4, b[2] + 2.6); add(t, box(4.4, 1.7, 0.3, 0.3), CARD); label(t, `${q.b}명씩`, 1.1, '#4A2A1A', 0, 0, 0.2); } }
  async go() {
    const q = this.q, v = +this.val[0], by = q.by === 'boat'; if (v < 1 || v > (by ? 9 : 9)) { this.act(); await this.run(0.3, () => {}); this.sad = 1; this.reset(); this.wrong(v ? '너무 많아요.' : '0은 아니에요.'); return this.ready(); } this.memo(false); this.act(); const boats = by ? q.b : v, each = by ? v : q.b, take = Math.min(q.n, boats * each); this.load1 = { boats, each, take, turn: by }; if (!by) { this.load1 = null; this.boats.forEach((b, i) => { b.visible = i < v; if (b.visible) b.position.set(...this.spot(i, v)); }); clear(this.cap); await this.run(0.35, () => {}); this.load1 = { boats, each, take, turn: false }; } const all = this.load1;
    for (let k = 1; k <= (by ? v : v); k++) { this.load1 = { ...all, take: Math.min(take, k * q.b) }; this.layout(); snd.pop(2 + k); await this.run(0.16, () => {}); } this.load1 = all; await this.run(0.6, () => {});
    if (v === q.want) { this.right(0, 5, 0); this.ar.shout(`${q.n} ÷ ${q.b} = ${v}`, '#FFE07A'); await this.run(0.8, () => {}); this.sail = 1; slide(180, 360, 0.7, 'triangle', 0.07); await this.run(0.9, (k) => { const x = k * k * 44; this.boats.forEach((b, i) => { if (b.visible) b.position.x = this.spot(i, boats)[0] + x; }); this.P.forEach((p) => { if (p.visible) p.position.x = p.userData.to[0] + x; }); }); this.sail = 0; return this.next(); }
    this.sad = 1; const left = q.n - take, lack = boats * each - q.n; await this.run(0.9, () => {}); this.reset(); this.load1 = null; this.layout(); this.wrong(left ? `${left}명이 못 탔어요.` : `자리가 ${lack}개 남아요.`); this.ready();
  }
  tick(dt, t) { if (!this.sail) this.P.forEach((p) => p.visible && follow(p, dt, 9, 0.4)); if (!this.ar.calm) { this.boats.forEach((b, i) => { b.rotation.z = Math.sin(t * 1.5 + i) * 0.03; }); this.foam.forEach((f, i) => { f.position.x = (i - 2) * 9 + Math.sin(t * 0.5 + i) * 2; }); } }
}
