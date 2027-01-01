// 초1-1 과일 가게 그림: 과수원 옆 길가 가게. 손님·등불·움직임은 김밥집(shop-view.js)과 같은 것을 써요
import { ShopView } from './shop-view.js';
import { THREE, V, rbox, mat, mesh, paint, tag } from './world.js';
import { FULL } from './fruit.js';
const TOP = 2.6, SKIN = { 사과: 0xE23B32, 귤: 0xF7931E, 배: 0xE2B860, 복숭아: 0xF7A6A0 }, R = 0.42;
export class FruitView extends ShopView {
  constructor(canvas, look) { super(canvas, look || { top: '#A6DDF2', bottom: '#FFF8E0', ground: 0xA5D271, near: 24, seed: 9, free: (x, z) => z < -17 }); }
  scene() {
    const S = this.st.S, leaf = mat(0x4E9A57, { roughness: 0.7 }); this.leafM = leaf; this.stem = mat(0x7A5230); this.skin = Object.fromEntries(Object.entries(SKIN).map(([k, c]) => [k, mat(c, { roughness: k === '사과' ? 0.32 : 0.55 })])); this.pale = mat(0xF3D9A8, { roughness: 0.75 });
    const pts = (l) => l.flatMap((p, i) => (i ? [new THREE.Vector2((l[i - 1][0] + p[0]) / 2, (l[i - 1][1] + p[1]) / 2), new THREE.Vector2(...p)] : [new THREE.Vector2(...p)]));
    this.apple = new THREE.LatheGeometry(pts([[0, 0.04], [0.14, 0], [0.3, 0.06], [0.41, 0.24], [0.45, 0.46], [0.4, 0.68], [0.26, 0.8], [0.1, 0.78], [0, 0.7]]), 32); this.round = new THREE.SphereGeometry(0.43, 30, 22); this.leafG = new THREE.SphereGeometry(0.14, 12, 8);
    // 가게 앞 판
    S.add(mesh(rbox(30, 0.5, 6.6, 0.14), mat(0xF1CF97, { roughness: 0.55 }), 0, TOP - 0.25, 1.3)); for (let i = 0; i < 30; i++) S.add(mesh(new THREE.BoxGeometry(1, TOP, 5.6), mat(i % 2 ? 0xFFF6E2 : 0x6DB06A, { roughness: 0.8 }), i - 14.5, TOP / 2 - 0.3, 1.3));
    // 과수원: 사과나무와 울타리
    const bark = mat(0x9A6A42), green = [mat(0x6FB24F), mat(0x82C25B)], red = mat(0xE23B32, { roughness: 0.4 }), ball = new THREE.SphereGeometry(1, 20, 16);
    [[-17, -13], [-10.5, -15], [-4.6, -13.4], [4.6, -13.8], [10.5, -14.6], [17, -13]].forEach(([x, z], i) => { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.35, 0.5, 3.4, 12), bark, 0, 1.7, 0)); for (const [a, b, c, s] of [[0, 5.2, 0, 2.3], [-1.6, 4.3, 0.3, 1.6], [1.6, 4.4, 0.2, 1.7]]) { const m = mesh(ball, green[i % 2], a, b, c); m.scale.setScalar(s); g.add(m); } for (let k = 0; k < 11; k++) { const a = k * 2.4 + i, m = mesh(ball, red, Math.cos(a) * (0.7 + (k % 4) * 0.6), 4.9 + Math.sin(a) * 1.4, 2 + (k % 3) * 0.15 - Math.abs(Math.cos(a)) * 0.5); m.scale.setScalar(0.27); g.add(m); } g.position.set(x, 0, z); S.add(g); });
    const fence = mat(0xFFF8EC); S.add(mesh(rbox(44, 0.24, 0.16, 0.05), fence, 0, 1.5, -9.6), mesh(rbox(44, 0.24, 0.16, 0.05), fence, 0, 0.8, -9.6)); for (let i = 0; i < 30; i++) S.add(mesh(rbox(0.34, 2.1, 0.2, 0.08), fence, (i - 14.5) * 1.5, 1.05, -9.5));
    // 줄무늬 천막과 매달린 사과(손님 한 명마다 빨갛게 익어요)
    this.eave = new THREE.Group(); S.add(this.eave); this.eave.add(mesh(rbox(27, 0.3, 0.5, 0.1), mat(0xC98F55))); for (let k = 0; k < 24; k++) { const c = mat(k % 2 ? 0xFFFBF2 : 0x5FAE63, { roughness: 0.8 }), x = (k - 11.5) * 1.12; this.eave.add(mesh(rbox(1.12, 0.9, 0.12, 0.02), c, x, 0.55, 0.3), mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.12, 20, 1, false, Math.PI / 2, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI), c, x, 0.1, 0.3)); }
    this.lamps = Array.from({ length: 8 }, (_, i) => { const g = new THREE.Group(), b = mesh(this.round, mat(0xCFE3A2, { roughness: 0.45 }), 0, -1.15, 0.3); b.scale.set(1.1, 1, 1.1); g.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.6, 6), this.stem, 0, -0.45, 0.3), b, this.leaf(0.16, -0.66, 0.3)); this.eave.add(g); return { g, b: b.material, o: b }; });
  }
  leaf(x, y, z) { const l = mesh(this.leafG, this.leafM, x, y, z); l.scale.set(1.25, 0.3, 0.7); l.rotation.z = 0.5; return l; }
  lampOff(l) { l.b.color.set(0xCFE3A2); l.b.emissive.set(0); }
  lampOn(l) { l.b.color.set(0xE23B32); l.b.emissive.set(0x7A1010); l.b.emissiveIntensity = 0.25; }
  start(kind, total) { super.start(kind, total); this.pitch = 0.58; }
  spot(i) { const p = super.spot(i); if (!i) p.y = 0.75; return p; }
  frame() { return [[-4.9, TOP, 4.5], [4.9, TOP, 4.5], [-4.9, 8.3, -2], [4.9, 8.3, -2]]; }
  /** 과일 하나. 바닥에 놓는 점이 0 */
  fruit(name) {
    const g = new THREE.Group(), m = this.skin[name], f = new THREE.Group(); g.add(f); g.userData.name = name;
    if (name === '사과') f.add(mesh(this.apple, m)); else { const b = mesh(this.round, m, 0, 0.4, 0); b.scale.set(name === '배' ? 1.08 : 1, name === '귤' ? 0.82 : name === '배' ? 0.95 : 0.98, name === '배' ? 1.08 : 1); f.add(b); }
    if (name === '복숭아') { const c = mesh(this.round, mat(0xFBD9B8, { roughness: 0.6 }), 0.05, 0.36, 0.03); c.scale.set(0.93, 0.9, 0.95); const s = mesh(new THREE.TorusGeometry(0.4, 0.025, 8, 28, Math.PI), mat(0xE27F7C), 0, 0.42, 0.03); s.rotation.y = Math.PI / 2 - 0.35; f.add(s); }
    const y = name === '귤' ? 0.74 : 0.8; if (name === '배') f.add(mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.3, 8), this.stem, 0, 0.88, 0)); else if (name === '귤') { const c = mesh(this.leafG, this.leafM, 0, y, 0); c.scale.set(0.6, 0.25, 0.6); f.add(c, this.leaf(0.14, y + 0.03, 0)); } else f.add(mesh(new THREE.CylinderGeometry(0.03, 0.025, 0.24, 8), this.stem, 0, y + 0.02, 0), this.leaf(0.16, y + 0.06, 0));
    f.scale.setScalar(R / 0.43); return g;
  }
  /** 나무 상자. 앞쪽에 과일 이름 */
  crate(w, d, h, c = 0xD9A466) { const g = new THREE.Group(), m = mat(c, { roughness: 0.65 }), dark = mat(0xB9824A, { roughness: 0.8 }); g.add(mesh(rbox(w, 0.1, d, 0.03), dark, 0, 0.06, 0)); for (const s of [-1, 1]) g.add(mesh(rbox(w, h, 0.12, 0.04), m, 0, h / 2, s * d / 2), mesh(rbox(0.12, h, d, 0.04), m, s * w / 2, h / 2, 0)); return g; }
  /* ── 과일 담기 ── */
  pick(o) {   // 손님 쪽 큰 상자는 다섯 칸씩 두 줄, 앞에는 과일 상자 셋
    if (typeof o === 'number') return super.pick(o, arguments[1]);
    this.clean(); this.tags = []; const box = this.crate(6.3, 2.5, 0.34, 0xF0B75E); box.position.set(0, 0.52, -0.72); box.rotation.x = 0.42; this.work.add(box, mesh(rbox(5.8, 0.75, 0.9, 0.06), mat(0xB9824A), 0, 0.36, -1.25));   // 아랫줄도 잘 보이게 비스듬히
    for (let i = 0; i < FULL; i++) { const p = this.slot(i), s = mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.03, 32), mat(i < 5 ? 0xFFF1D0 : 0xFBE3B4, { roughness: 0.9 }), p.x, p.y - 0.03, p.z); s.rotation.x = 0.42; s.castShadow = false; this.work.add(s); }
    this.stock = o.crates.map((name, i) => { const g = this.crate(2.9, 2, 0.5), x = (i - 1) * 3.2; g.position.set(x, 0, 3.05); g.userData.k = i; this.work.add(this.pop(g, i * 0.06)); this.sign(g, name, 0.2, 1.12, false, 0.72); this.hit.push(g);
      return Array.from({ length: FULL }, (_, k) => { const f = this.fruit(name), up = k > 5, c = up ? (k - 6) % 2 : k % 3, r = up ? Math.floor((k - 6) / 2) : Math.floor(k / 3); f.userData.home = V(x + (up ? c - 0.5 : c - 1) * 0.86, up ? 0.72 : 0.14, 3.05 + (up ? (r - 0.5) * 0.6 : (r - 0.5) * 0.86)); f.position.copy(f.userData.home); f.rotation.y = k * 2.1; f.userData.k = f.userData.i = i; this.work.add(this.pop(f, 0.1 + i * 0.06 + k * 0.015)); this.hit.push(f); return f; }); });
  }
  slot(i) { const r = i < 5 ? -0.56 : 0.56; return V((i % 5 - 2) * 1.16, 0.67 - r * 0.41, -0.66 + r * 0.91); }
  /** 상자에서 맨 위 과일 하나 꺼내기 */
  take(i) { const l = this.stock[i]; return l.pop(); }
  back(f) { this.stock[f.userData.i].push(f); f.userData.k = f.userData.i; f.userData.to = ''; this.fly(f, f.userData.home, 0.35, 0, 1.2); }
  /** 담은 과일을 다섯 칸씩 차례로 놓기 */
  lay(L) { this.untag(); L.forEach((f, i) => { f.userData.k = FULL + i; if (f.userData.to === i) return; f.userData.to = i; this.fly(f, this.slot(i), 0.38, 0, 1.5); }); }
  untag() { this.tags?.forEach((t) => t.parent?.remove(t)); this.tags = []; }
  /** 하나씩 짚으며 세기 */
  count(L, tick, done) { this.untag(); L.forEach((f, i) => { const p = this.slot(i); let on = false; this.tween(0.3, (v) => { if (!on) { on = true; tick(); const t = tag(String(i + 1), '#FFD23D', '#4A2418', 0.62); t.position.set(p.x, p.y + 0.42, p.z + 0.62); t.material.depthTest = false; t.renderOrder = 6; this.work.add(t); this.tags.push(t); } f.position.y = p.y + Math.sin(v * Math.PI) * 0.5; }, null, 0.45 + i * 0.3); }); this.tween(0.1, () => {}, done, 0.75 + L.length * 0.3); }
  /** 다른 과일이 섞였을 때 도리도리 */
  shy(L) { L.forEach((f) => { const x = f.position.x; this.tween(0.6, (v) => { f.position.x = x + Math.sin(v * Math.PI * 6) * 0.12 * (1 - v); }); }); }
}
