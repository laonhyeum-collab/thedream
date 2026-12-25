// 두 바구니 그림: 과일 담기와 같은 과일 가게. 빨간 바구니와 초록 바구니, 앞에는 과일 줄이나 수 카드
import { FruitView } from './fruit-view.js';
import { THREE, V, rbox, mat, mesh, paint, tag } from './world.js';
import { SIDE } from './two.js';
const X = 2.5, TILT = 0.42, Z0 = -0.62, Y0 = 0.72, STEP = 0.88, LOW = 0.7;
export class TwoView extends FruitView {
  start(kind, total) { super.start(kind, total); this.pitch = 0.6; }
  spot(i) { const p = super.spot(i); if (!i) p.y = 0.95; return p; }
  frame() { const f = super.frame(); f[0][2] = f[1][2] = 4.7; return f; }
  basket(c, dark) {   // 띠를 엮은 바구니와 손잡이
    const g = new THREE.Group(), a = mat(c, { roughness: 0.6 }), b = mat(dark, { roughness: 0.65 }), W = 3.3, D = 3; g.add(mesh(rbox(W, 0.1, D, 0.04), mat(0xFFF1D0, { roughness: 0.9 }), 0, 0, 0));
    for (let r = 0; r < 2; r++) for (const s of [-1, 1]) g.add(mesh(rbox(W + r * 0.08, 0.2, 0.14, 0.06), r ? a : b, 0, 0.1 + r * 0.2, s * (D / 2 + r * 0.03)), mesh(rbox(0.14, 0.2, D + r * 0.08, 0.06), r ? a : b, s * (W / 2 + r * 0.03), 0.1 + r * 0.2, 0));
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) g.add(mesh(rbox(0.16, 0.42, 0.1, 0.04), b, (i - 2.5) * 0.58, 0.2, s * (D / 2 + 0.07)));
    const h = mesh(new THREE.TorusGeometry(W / 2 - 0.1, 0.09, 10, 36, Math.PI), a, 0, 0.2, -D / 2); h.scale.y = 0.55; h.rotation.x = -TILT; g.add(h); return g;
  }
  two(o) {
    this.clean(); this.tags = []; this.paired = null; this.bask = [[], []]; this.pool = []; this.fruits = [];
    this.box = SIDE.map((name, i) => { const g = this.basket(i ? 0x4FA65A : 0xE2523C, i ? 0x37803F : 0xB93A28); g.position.set(i ? X : -X, Y0, Z0); g.rotation.x = TILT; g.userData.k = i; this.work.add(g, mesh(rbox(2.7, 0.9, 1, 0.08), this.wood, i ? X : -X, 0.42, Z0 - 0.7)); if (!o.cards) this.hit.push(g); this.sign(g, name, 0.1, 1.74, false, o.cards ? 0.52 : 0.62); if (o.cards) g.children[g.children.length - 1].position.x = i ? -1.2 : 1.2; return g; });   // 카드가 있으면 이름표는 카드 사이로
    const add = (name, to) => { const f = this.fruit(name); f.userData.k = 2 + this.fruits.length; f.rotation.y = this.fruits.length * 2.1; this.fruits.push(f); to.push(f); this.work.add(f); if (!o.cards) this.hit.push(f); return f; };
    if (o.cards) { for (let i = 0; i < o.a; i++) add(o.f, this.bask[0]); if (o.mode !== 'take') for (let i = 0; i < o.b; i++) add(o.g, this.bask[1]); this.card = o.cards.map((n, i) => this.numCard(n, i)); }
    else { if (o.mode === 'join') for (let i = 0; i < o.a; i++) add(o.f, this.bask[0]); const n = o.mode === 'join' ? 9 : o.n; for (let i = 0; i < n; i++) add(o.f, this.pool); this.work.add(mesh(rbox(8.9, 0.16, 1.15, 0.07), this.wood, 0, 0.08, 3.2)); }
    this.bask.forEach((l, s) => l.forEach((f, i) => { f.position.copy(this.at(s, i)); f.userData.to = `${s}${i}`; })); this.pool.forEach((f, i) => { f.position.copy(this.row(i, this.pool.length)); f.userData.to = `p${i}`; f.userData.home = f.position.clone(); }); this.fruits.forEach((f, i) => this.pop(f, 0.1 + i * 0.03));
  }
  numCard(n, i) {
    const g = new THREE.Group(), face = (bg) => paint(256, 256, (c) => { c.fillStyle = bg; c.fillRect(0, 0, 256, 256); c.fillStyle = '#4A2418'; c.font = '190px Jua, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), 128, 140); }), m = new THREE.MeshStandardMaterial({ map: face('#FFFBF2'), roughness: 0.8 });
    g.userData = { k: i, m, off: m.map, on: face('#FFD23D') }; const p = mesh(new THREE.PlaneGeometry(1.42, 1.42), m, 0, 0, 0.09); p.castShadow = false; g.add(mesh(rbox(1.72, 1.72, 0.16, 0.12), this.wood), p); g.rotation.x = -0.75; g.position.set((i - 1) * 2.6, LOW, 3.75); this.work.add(this.pop(g, 0.2 + i * 0.07)); this.hit.push(g); return g;
  }
  choose(o, v) { this.card.forEach((g, i) => { const on = o.cards[i] === v; g.userData.m.map = on ? g.userData.on : g.userData.off; g.userData.y = LOW; if (!on) g.position.y = LOW; }); this.part.hop = this.card.filter((g, i) => o.cards[i] === v); }
  /** 바구니 속 자리: 뒤에서부터 세 칸씩 세 줄 */
  at(s, i) { const z = (Math.floor(i / 3) - 1) * STEP, y = 0.06; return V((s ? X : -X) + (i % 3 - 1) * 0.98, Y0 + y * Math.cos(TILT) - z * Math.sin(TILT), Z0 + y * Math.sin(TILT) + z * Math.cos(TILT)); }
  row(i, n) { return V((i - (n - 1) / 2) * 0.96, 0.16, 3.2); }
  /** 담긴 대로 놓기 */
  lay() { this.untag(); this.bask.forEach((l, s) => l.forEach((f, i) => { const to = `${s}${i}`; if (f.userData.to === to) return; f.userData.to = to; this.fly(f, this.at(s, i), 0.38, 0, 1.4); })); this.pool.forEach((f) => { if (f.userData.to[0] === 'p') return; f.userData.to = 'p'; this.fly(f, f.userData.home, 0.35, 0, 1.2); }); }
  mark(p, text, bg = '#FFD23D') { const t = tag(String(text), bg, '#4A2418', 0.6); t.position.set(p.x, p.y + 0.42, p.z + 0.6); t.material.depthTest = false; t.renderOrder = 7; this.work.add(t); this.tags.push(t); }
  /** 과일을 차례로 짚으며 세기. list: [과일, 자리, 붙일 수] */
  say(list, tick, done, wait = 0.35) { list.forEach(([f, p, n], i) => { let on = false; this.tween(0.3, (v) => { if (!on) { on = true; tick(); if (n) this.mark(p, n); } f.position.y = p.y + Math.sin(v * Math.PI) * 0.5; }, null, wait + i * 0.3); }); this.tween(0.1, () => {}, done, wait + 0.35 + list.length * 0.3); }
  /** through: 두 바구니를 이어서 세기. 아니면 바구니마다 하나부터 */
  count(through, tick, done) { this.untag(); let n = 0; const list = this.bask.flatMap((l, s) => { if (!through) n = 0; return l.map((f, i) => [f, this.at(s, i), ++n]); }); this.say(list, tick, done); }
  /** 덧셈: 이어 세기 / 남은 수: 산 만큼 초록 바구니로 옮기고 남은 것 세기 / 차이: 하나씩 짝짓고 남은 것 세기 */
  solve(o, tick, done) {
    if (o.mode === 'add') return this.count(true, tick, done); this.untag(); const [a, b] = this.bask, at = (l, s) => l.map((f, i) => [f, this.at(s, i)]);
    if (o.mode === 'take') { const gone = a.slice(o.ans); gone.forEach((f, i) => { f.userData.to = ''; this.fly(f, this.at(1, i), 0.4, i * 0.16, 1.5); }); return this.say(at(a.slice(0, o.ans), 0).map((q, i) => [...q, i + 1]), tick, done, 0.6 + gone.length * 0.16); }
    b.forEach((f, i) => { for (const [g, s] of [[a[i], 0], [f, 1]]) { const p = this.at(s, i); let on = false; this.tween(0.3, (v) => { if (!on) { on = true; if (s) tick(); this.mark(p, '짝', '#FFFBF2'); } g.position.y = p.y + Math.sin(v * Math.PI) * 0.5; }, null, 0.3 + i * 0.26); } });
    this.say(at(a, 0).slice(o.b).map((q, i) => [...q, i + 1]), tick, done, 0.6 + o.b * 0.26);
  }
  restore(o) { this.untag(); if (o.mode === 'take') this.lay(); }
}
