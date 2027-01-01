// 10개씩 상자(창고 앞 탁자)와 배달 수레(손님이 끄는 나무 수레) 그림. 열 개 든 상자와 낱개를 같이 써요
import { MallangView } from './mallang-view.js';
import { THREE, V } from './world.js';
import { add, grp, box, cyl, tor, label, rn } from '../../../hub/3d/toy.js';
import * as O from '../../../hub/3d/orchard.js';
const MAKE = { 사과: O.apple, 귤: O.tang, 배: O.pear }, TEN = {}, W = 1.72, D = 0.8;
class TensView extends MallangView {
  /** 열 개가 다섯씩 두 줄로 든 상자. full = false 면 빈 상자 */
  ten(f, full = true) {
    const key = f + full; const g = (TEN[key] ||= (() => { const q = new THREE.Group(); O.crate(q, 0, 0, 0, W, D, 0.44, 0, MAKE[f], 0, 0.34); if (full) for (let i = 0; i < 10; i++) MAKE[f](q, (i % 5 - 2) * 0.325, 0.2, i < 5 ? 0.18 : -0.18, f === '배' ? 0.29 : 0.34, i * 1.7); add(q, box(0.62, 0.3, 0.05, 0.02), '#FFF6E2', 0, 0.23, D / 2 + 0.05); label(q, '10', 0.27, '#7A3E1C', 0, 0.235, D / 2 + 0.085); return O.bake(q); })()).clone();
    g.userData = { v: 10, f }; return g;
  }
  one(f) { const g = new THREE.Group(); MAKE[f](g, 0, 0, 0, f === '배' ? 0.56 : 0.64, rn(this.seq = (this.seq || 0) + 1) * 6); O.shade(g, 0, 0, 0, 0.8, 0.7, 0.35); g.userData = { v: 1, f }; return g; }
  bring(g, to, list) { g.userData.k = 100 + this.items.length; g.userData.list = list; this.add(g); if (to) g.position.copy(to); return g; }
  get sum() { return this.boxes.length * 10 + this.ones.length; }
  clean() { super.clean(); this.boxes = []; this.ones = []; }
  /** 자리가 바뀐 것만 제자리로 */
  tidy() { this.boxes.forEach((g, i) => this.sit(g, this.slotB(i))); this.ones.forEach((g, i) => this.sit(g, this.slotS(i))); }
  sit(g, p) { if (g.userData.to?.equals(p)) return; this.move(g, p); }
  /** 가져오는 곳: 가득 찬 상자 더미와 낱개 바구니 */
  supply(f, z, x = 2.3, y = 0) {
    const a = new THREE.Group(), b = new THREE.Group(); for (const [dx, dy] of [[0, 0], [0.1, 0.46]]) { const t = this.ten(f); t.position.set(dx, dy, 0); a.add(t); } O.basket(b, 0, 0, 0, 0.82, 0.52, false); for (let i = 0; i < 7; i++) MAKE[f](b, i ? Math.cos(i * 1.047) * 0.47 : 0, i ? 0.34 : 0.46, i ? Math.sin(i * 1.047) * 0.47 : 0, f === '배' ? 0.48 : 0.54, i);
    [a, b].forEach((g, i) => { g.position.set(i ? x : -x, y, z); g.userData.k = i; this.work.add(g); this.hit.push(g); this.name(g, i ? '낱개 1개' : '10개 상자', i ? 0.05 : 0.02, 1); this.tags = []; }); this.sup = [a, b]; this.far = V(0, y, z);
  }
  /** i: 0 상자, 1 낱개를 하나 더 */
  more(i, f) { const L = i ? this.ones : this.boxes, g = i ? this.one(f) : this.ten(f); this.bring(g, this.sup[i].position.clone().setY(this.sup[i].position.y + 0.6), 'mine'); this.put(g); g.userData.mine = true; L.push(g); this.tidy(); return g; }
  put() {}
  byK(k) { return this.items.find((g) => g.userData.k === k); }
  drop(g) { const L = g.userData.v > 1 ? this.boxes : this.ones, i = L.indexOf(g); if (i < 0) return false; L.splice(i, 1); this.hit = this.hit.filter((h) => h !== g); this.move(g, this.sup[g.userData.v > 1 ? 0 : 1].position.clone(), 1.2, 0, () => g.removeFromParent()); this.tidy(); return true; }
  /** 10, 20, 30 … 31, 32 세기 */
  count(tick, done) { let n = 0; this.untag(); const B = this.boxes, S = this.ones; this.tell([...B.map((g) => [g, (n += 10), 0.95, 0.2]), ...S.map((g) => [g, (n += 1), 0.85, 0.2])], tick, done, 0.35, B.length + S.length > 9 ? 0.2 : 0.28); }
}

/* ── 창고 앞 탁자 ── */
const TOP = 1.02;
export class PackView extends TensView {
  scene() {
    this.field({ stall: null, road: [[-22, 7], [-8, 5], [2, 5.4], [22, 8]], free: (x, z) => Math.abs(x) > 6.4 && z > -5, trees: [[-10, -7, 1.35, 0], [-15, -10, 1.3, 1], [10.4, -7.4, 1.35, 1], [15.5, -9.5, 1.3, 0], [-6, -14, 1.3, 1], [6.5, -14.5, 1.3, 0]], rope: [[-5.6, 5.5, -2.9], [0, 4.6, -2.9], [5.6, 5.5, -2.9]], more: (q) => {
      // 나무 창고: 선반마다 과일 상자
      const w = O.wood('#D9A363', 1, 0.5), d = O.wood('#9A6840', 0.5, 0.5), n = O.wood('#E8C08A', 0.4, 1); for (let i = 0; i < 12; i++) add(q, box(0.94, 5, 0.14, 0.03), i % 2 ? w : n, (i - 5.5) * 0.96, 2.5, -6.4); for (const x of [-5.8, 5.8]) { add(q, box(0.34, 5.6, 0.34, 0.06), d, x, 2.8, -3.1); add(q, box(0.34, 5.2, 0.34, 0.06), d, x, 2.6, -6.3); for (let i = 0; i < 4; i++) add(q, box(0.12, 0.9, 3, 0.03), w, x, 0.5 + i * 0.96, -4.7); }
      add(q, box(12.2, 0.36, 0.36, 0.06), d, 0, 5.55, -3.1); for (let i = 0; i < 14; i++) add(q, box(0.9, 0.14, 5, 0.04), i % 2 ? '#5E9E5B' : '#FFF6E4', (i - 6.5) * 0.9, 6, -4.6, [0.16, 0, 0]);
      for (const [y, z] of [[1.9, -5.7], [3.5, -5.9]]) { add(q, box(11, 0.14, 1.3, 0.04), d, 0, y, z); for (let i = 0; i < 5; i++) { const t = this.ten(['사과', '귤', '배'][(i + (y > 3 ? 1 : 0)) % 3]); t.scale.setScalar(1.12); t.position.set((i - 2) * 2.15, y + 0.07, z); this.st.S.add(t); } }
      // 탁자와 손님이 서는 단
      const top = O.wood('#E3B577', 2, 1); add(q, box(10.6, 0.22, 5.5, 0.08), top, 0, TOP - 0.11, 1.5); for (let i = 0; i < 11; i++) add(q, box(0.93, 0.78, 0.12, 0.03), i % 2 ? '#FFF6E4' : '#5E9E5B', (i - 5) * 0.95, 0.42, 4.1); add(q, box(3, 0.9, 1.3, 0.08), d, 0, 0.45, -2.3); O.shade(q, 0, 0.01, 1.6, 15, 8, 0.4); for (const x of [-7.4, 7.4]) O.crate(q, x, 0, 1.4, 1.5, 1.2, 0.8, x > 0 ? 0.3 : -0.3, x > 0 ? O.tang : O.apple, 2, 0.4);
    } });
  }
  start(kind, total) { super.start(kind, total); this.pitch = 0.5; }
  spot(i) { return i ? V((this.tall ? -7.5 : -5.9) - i * 1.5, 0, -0.6 - i * 0.9) : V(0, 0.92, -2.15); }
  frame() { const w = this.tall ? 4.9 : 5.2; return [[-w, TOP, 4.1], [w, TOP, 4.1], [-w, 3.4, -1.6], [w, 3.4, -1.6], [0, 5, -2.9]]; }
  slotB(i) { return V((i - 2) * 1.9, TOP, -0.35); }
  slotS(i) { return V((i % 10 - 4.5) * 0.9, TOP, 0.95 + Math.floor(i / 10) * 0.8); }
  plate(g, text, y = 0.05, z = 0.9) { if (g.userData.sign) g.remove(g.userData.sign); g.userData.sign = this.name(g, text, y, z, text === '?' ? '#FFD23D' : '#FFFBF2', 0.86); this.tags = []; }
  pack(o) {
    this.clean(); this.o = o;
    if (o.mode === 'bundle') { for (let i = 0; i < o.n; i++) { const g = this.one(o.f); this.bring(g, this.slotS(i).add(V((rn(i) - 0.5) * 0.18, 0, (rn(i + 5) - 0.5) * 0.16))); g.userData.k = 0; this.ones.push(g); this.pop(g, 0.1 + i * 0.015); } const e = (this.empty = this.ten(o.f, false)); e.position.set(0, TOP, 3.5); e.scale.setScalar(1.15); e.userData.k = 0; this.work.add(e); this.hit.push(e); this.name(e, '빈 상자', -0.02, 0.9); this.tags = []; return; }
    if (o.mode === 'make') return this.supply(o.f, 2.95, 2.3, TOP);
    o.row.forEach((n, i) => { const g = new THREE.Group(), m = o.row.length; g.userData.k = i; if (o.mode === 'gap') { g.add(this.ten(o.f)); g.scale.setScalar(1.18); g.position.set((i - (m - 1) / 2) * 2.45, TOP, 1); this.plate(g, i === o.hole ? '?' : n, 0.02, 0.9); } else { const t = Math.floor(n / 10), u = n % 10; for (let k = 0; k < t; k++) { const b = this.ten(o.f); b.scale.setScalar(0.74); b.position.set((k % 2 ? 1 : -1) * 0.68, k > 1 ? 0.36 : 0, -0.55); g.add(b); } for (let k = 0; k < u; k++) MAKE[o.f](g, (k % 5 - 2) * 0.46, 0, 0.35 + Math.floor(k / 5) * 0.46, o.f === '배' ? 0.34 : 0.4, k); g.position.set((i - 1) * 3.15, TOP, 1.1); this.plate(g, n, -0.05, 2); } this.add(g); this.pop(g, 0.1 + i * 0.08); });
  }
  /** 낱개 열 개를 상자에. 담을 수 없으면 false */
  bundle(done) {
    if (this.ones.length < 10) return false; const o = this.o, b = this.ten(this.ones[0].userData.f), to = this.slotB(this.boxes.length), ten = this.ones.splice(0, 10); this.boxes.push(b); b.userData.to = to; this.bring(b, to); b.userData.to = to; b.userData.mine = true; b.visible = false; if (o.mode === 'bundle') b.userData.k = 50;
    ten.forEach((g, i) => { this.hit = this.hit.filter((h) => h !== g); this.move(g, V(to.x + (i % 5 - 2) * 0.33, TOP + 0.25, to.z + (i < 5 ? 0.18 : -0.18)), 1.1, i * 0.05, () => { g.removeFromParent(); }); }); this.tween(0.1, () => {}, () => { b.visible = true; this.pop(b); this.fx.ring(to.x, TOP + 0.4, to.z + 0.7, 1.5, 0xFFB52E, { stand: true }); this.tidy(); done?.(); }, 0.95); return true;
  }
  choose(o, v) { this.items.forEach((g, i) => { g.userData.on = o.mode === 'most' && o.row[i] === v; if (g.userData.sign && o.mode === 'most') { const t = g.userData.sign; t.material.color.set(g.userData.on ? 0xFFD98A : 0xffffff); } }); if (o.mode === 'gap') this.plate(this.items[o.hole], v ?? '?'); }
  solve(o, tick, done) { if (o.mode === 'bundle') return this.count(tick, done); if (o.mode === 'gap') { this.items.forEach((g, i) => { const y = g.position.y; let on = false; this.tween(0.3, (v) => { if (!on) { on = true; tick(); } g.position.y = y + Math.sin(Math.PI * v) * 0.45; }, null, 0.2 + i * 0.3); }); return this.tween(0.1, () => {}, done, 1.7); } const g = this.items[o.row.indexOf(o.ans)]; this.fx.ring(g.position.x, TOP + 0.5, 2.6, 1.9, 0xFFB52E, { stand: true }); tick(); this.tween(0.5, (v) => { g.position.y = TOP + Math.sin(Math.PI * v) * 0.5; }, done); }
}

/* ── 배달 수레 ── */
const BED = 1.05;
export class CartView extends TensView {
  scene() {
    this.field({ stall: [6.6, -7.4, -0.28, 1.15], road: [[-26, 1.6], [-9, 0.9], [0, 1.1], [9, 0.8], [26, 1.8]], free: (x, z) => z < -3.4 || z > 5.2, trees: [[-7.4, -6.2, 1.35, 1], [-13.5, -8, 1.35, 0], [-1.4, -9.5, 1.25, 0], [14, -8, 1.35, 1], [-8, -14, 1.3, 0], [3, -14, 1.2, 1], [20, -12, 1.3, 0]] });
    const S = this.st.S, w = O.wood('#D9A363', 2, 0.6), d = O.wood('#9A6840', 1, 0.4), c = (this.cart = grp(S)); add(c, box(7.5, 0.2, 3.2, 0.06), w, 0.95, BED - 0.1, -0.05); add(c, box(7.1, 0.45, 0.86, 0.05), d, 0.95, BED + 0.22, -1.12); for (const z of [-1.62, 1.5]) add(c, box(7.5, z < 0 ? 0.95 : 0.26, 0.12, 0.04), z < 0 ? w : '#5E9E5B', 0.95, BED + (z < 0 ? 0.4 : 0.05), z); for (const x of [-2.75, 4.65]) add(c, box(0.12, 0.4, 3.1, 0.04), '#5E9E5B', x, BED + 0.1, -0.05); for (const z of [-0.75, 1]) add(c, cyl(0.07, 0.07, 3.1), d, -4, BED - 0.25, z, [0, 0, Math.PI / 2 - 0.05]);
    this.wheel = [[-1.1, 1.75], [3, 1.75], [-1.1, -1.75], [3, -1.75]].map(([x, z]) => { const g = grp(c, x, 0.66, z); add(g, tor(0.58, 0.1), '#8A5A34'); add(g, cyl(0.16, 0.16, 0.24), '#E0573F', 0, 0, 0, [Math.PI / 2, 0, 0]); for (let i = 0; i < 4; i++) add(g, box(1.1, 0.09, 0.08, 0.02), '#B98750', 0, 0, 0, [0, 0, (i * Math.PI) / 4]); return g; }); this.half = O.shade(c, 0.9, 0, 0, 11, 5, 0.38); this.load = new THREE.Group();
  }
  start(kind, total) { super.start(kind, total); this.pitch = 0.4; }
  spot(i) { return i ? V(-7.4 - i * 1.6, 0, -2.8 - i * 0.6) : V(-4.15, 0, 0.15); }
  toward(i) { return i ? 0.5 : -0.55; }
  frame() { const w = this.tall ? 5 : 5.3; return [[-w, 0, 4.5], [w, 0, 4.5], [-w, 3.3, -1], [w, 3.3, -1], [0, this.tall ? 4.9 : 6.2, -4.4]]; }
  slotB(i) { return i < 4 ? V(-1.75 + i * 1.8, BED, -0.25) : V(-1.75 + (i - 4) * 1.8, BED + 0.45, -1.12); }
  slotS(i) { return V(-2.3 + i * 0.81, BED, 0.88); }
  put(g) { this.load.add(g); }
  clean() { super.clean(); this.load.clear(); this.work.add(this.load); this.out = [[], []]; }
  roll(x) { const d = x - this.cart.position.x; this.cart.position.x = this.load.position.x = x; for (const w of this.wheel) w.rotation.z -= d / 0.68; }
  leave() { super.leave(); this.sup?.forEach((g) => { g.visible = false; }); this.tween(1.25, (v) => { this.roll(-15 * v * v); if (!this.fx.calm && Math.random() < 0.35) this.fx.burst(this.cart.position.x + 4, 0.2, 1.6, { n: 2, colors: [0xE3C18C, 0xF3E0B8], power: 1, up: 0.9, size: 0.13, life: 0.5 }); }); }
  cartIn() { this.tween(0.75, (v) => this.roll(13 * (1 - v) ** 2)); }
  cartLoad(o) { for (let i = 0; i < Math.floor(o.a / 10); i++) this.seat(this.ten(o.f), this.boxes, this.slotB(i)); for (let i = 0; i < o.a % 10; i++) this.seat(this.one(o.f), this.ones, this.slotS(i)); }
  seat(g, L, p) { this.bring(g, p); g.userData.to = p; this.load.add(g); L.push(g); }
  delivery(o) { this.clean(); this.o = o; this.cartLoad(o); if (o.mode !== 'take') this.supply(o.f, 3.5); this.cartIn(); }
  /** 내리기 / 도로 싣기 */
  unload(g) { const s = g.userData.v > 1 ? 0 : 1, L = s ? this.ones : this.boxes, Q = this.out[s], i = Q.indexOf(g); if (i >= 0) { Q.splice(i, 1); this.load.add(g); L.push(g); } else { if (Q.length >= (s ? 5 : 3)) return false; L.splice(L.indexOf(g), 1); this.work.add(g); Q.push(g); } this.tidy(); this.out.forEach((q, k) => q.forEach((f, n) => this.sit(f, V(k ? 1.1 + n * 0.85 : -3.9 + n * 1.85, 0, 3.4)))); return true; }
  get off() { return this.out ? this.out[0].length * 10 + this.out[1].length : 0; }
}
