// 네모 땅 채우기 그림: 텃밭 · 씨앗 땅 · 채소 · 주사위
import { World, THREE, V, rbox, mat, mesh, tag, label, SEAT, clamp, ease } from './world.js';
import { fuse, M } from '../../../hub/3d/boardgame.js';
import { Many } from '../../../hub/3d/stage.js';
const S1 = new THREE.SphereGeometry(1, 14, 10), CONE = new THREE.ConeGeometry(1, 1, 10);
// 자리마다 다른 채소: 토마토 · 상추 (위에서 봐도 색이 달라요)
const CROPS = [
  () => fuse([[S1, '#6FAE4B', M(0, 0.1, 0, 0, 0, 0, [0.33, 0.12, 0.33])], [S1, '#E8452F', M(-0.12, 0.26, 0.08, 0, 0, 0, 0.17)], [S1, '#F0563C', M(0.14, 0.24, 0.1, 0, 0, 0, 0.15)], [S1, '#E8452F', M(0.02, 0.28, -0.14, 0, 0, 0, 0.16)], [CONE, '#3F8A3A', M(0, 0.4, 0, 0, 0, 0, [0.05, 0.16, 0.05])]]),
  () => fuse([...[0, 1, 2, 3, 4, 5].map((k) => [S1, k % 2 ? '#A6D66A' : '#8CC653', M(Math.cos(k * 1.05) * 0.2, 0.15, Math.sin(k * 1.05) * 0.2, 0.5 * Math.sin(k * 1.05), 0, -0.5 * Math.cos(k * 1.05), [0.18, 0.14, 0.18])]), [S1, '#D3EE9B', M(0, 0.26, 0, 0, 0, 0, 0.17)]]),
];
const TILE = ['#F3C1A5', '#CFE6A2'];

export class LandView extends World {
  constructor(canvas) {
    super(canvas, { top: '#A9DDF0', bottom: '#FFF3D0', ground: 0x93C06A, near: 14, seed: 5 }); const S = this.st.S;
    this.bed = new THREE.Group(); S.add(this.bed); this.plates = []; this.pop = []; this.skinV = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 });
    this.crop = CROPS.map((f) => { const m = new Many(S, f(), this.skinV, 260); m.n = 0; m.o.count = 0; return m; });
    this.ghost = new THREE.Group(); this.ghost.visible = false; S.add(this.ghost); this.dice = []; this.makeDice();
  }
  /** 판 새로 깔기 */
  open(g, bots) {
    this.g = g; this.bed.traverse((o) => { if (o.geometry) { o.geometry.dispose(); o.material.dispose?.(); } }); this.bed.clear(); this.plates.forEach((p) => this.st.S.remove(p)); this.plates = []; this.pop = []; this.crop.forEach((m) => { m.n = 0; m.o.count = 0; }); this.fx.stop(); this.tw = [];
    const { w, h } = g, k = (this.k = 14 / Math.max(w, h * 1.15)), W = w * k, H = h * k, wood = mat(0xB9814E, { roughness: 0.75 });
    const soil = new THREE.InstancedMesh(rbox(k * 0.94, k * 0.94, 0.16, k * 0.12), mat(0xffffff, { roughness: 0.95 }), w * h), d = new THREE.Object3D(), c = new THREE.Color(); soil.receiveShadow = true;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const [a, b] = this.at2(x, y); d.position.set(a, 0.06, b); d.rotation.x = -Math.PI / 2; d.updateMatrix(); soil.setMatrixAt(y * w + x, d.matrix); soil.setColorAt(y * w + x, c.set((x + y) % 2 ? 0xA9744B : 0xB58155)); }
    this.bed.add(soil, mesh(new THREE.BoxGeometry(W + 0.5, 0.1, H + 0.5), mat(0x8A5A38, { roughness: 1 }), 0, 0.02, 0));
    for (const s of [-1, 1]) { this.bed.add(mesh(rbox(W + 1.0, 0.5, 0.42, 0.12), wood, 0, 0.2, s * (H / 2 + 0.28)), mesh(rbox(0.42, 0.5, H + 0.3, 0.12), wood, s * (W / 2 + 0.28), 0.2, 0)); }
    this.W = W; this.H = H; const tall = h > w, n = g.players, z = tall ? -H / 2 - 1.5 : -H / 2 + 1.2;
    this.cast(Array.from({ length: n }, (_, i) => ({ robot: bots.includes(i), x: tall ? (i ? 1 : -1) * W * 0.3 : (i ? 1 : -1) * (W / 2 + 1.7), z, s: 1.05, ry: tall ? 0 : (i ? -0.35 : 0.35) }))); this.hold(null); this.dice.forEach((o) => { o.visible = false; }); this.cur = null;
  }
  at2(x, y) { return [(x + 0.5 - this.g.w / 2) * this.k, (y + 0.5 - this.g.h / 2) * this.k]; }
  frame() { const { W, H } = this, t = H > W; return [[-W / 2 - (t ? 0.6 : 2.3), 0, H / 2 + 0.6], [W / 2 + (t ? 0.6 : this.g.players > 1 ? 2.3 : 0.6), 0, H / 2 + 0.6], [-W / 2, 0, -H / 2 - 0.5], [W / 2, 0, -H / 2 - 0.5], ...this.who.map((q) => [q.o.position.x, 2.5, q.o.position.z])]; }
  /** 화면 픽셀 → 칸 (판 밖이어도 가까운 칸을 돌려줘요) */
  cell(px, py) { const p = this.floor(px, py, 0.2); return p ? [p.x / this.k + this.g.w / 2, p.z / this.k + this.g.h / 2] : null; }
  /** 들고 있는 땅 보여 주기 */
  hold(q, ok) {
    const G = this.ghost; G.visible = !!q; if (!q) { this.held = null; return; } const key = `${q.w}x${q.h}x${q.who}`;
    if (this.held !== key) { this.held = key; G.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); }); G.clear(); this.gm = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.94 }); const k = this.k; for (let j = 0; j < q.h; j++) for (let i = 0; i < q.w; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(k * 0.9, 0.2, k * 0.9), this.gm); m.position.set((i + 0.5 - q.w / 2) * k, 0, (j + 0.5 - q.h / 2) * k); G.add(m); } }
    const [x, z] = this.at2(q.x + q.w / 2 - 0.5, q.y + q.h / 2 - 0.5); this.gTo = V(x, 0.45, z); if (!this.gWas) G.position.copy(this.gTo); this.gWas = 1; this.gm.color.set(ok ? (q.who ? 0xB6EC62 : 0xFFD84D) : 0xE5533D);
  }
  /** 땅 놓기: 줄마다 채소가 쏙쏙 자라요. b = 한 줄에 몇 칸씩 세는지 */
  plant(l, dan, done) {
    this.hold(null); this.gWas = 0; const k = this.k, [x, z] = this.at2(l.x + l.w / 2 - 0.5, l.y + l.h / 2 - 0.5), p = mesh(rbox(l.w * k - 0.08, l.h * k - 0.08, 0.18, k * 0.16), mat(TILE[l.who], { roughness: 0.9 }), x, 1.6, z); p.rotation.x = -Math.PI / 2; this.st.S.add(p); this.plates.push(p);
    this.tween(0.28, (v) => { p.position.y = 1.6 - v * v * 1.42; }, () => { this.fx.ring(x, 0.3, z, Math.max(l.w, l.h) * k * 0.7, SEAT[l.who]); if (!this.fx.calm) this.st.shake = 0.12;
      const rows = l.w === dan, n = l.w * l.h / dan, m = this.crop[l.who], gap = Math.min(0.16, 1.5 / n);
      for (let r = 0; r < n; r++) for (let c = 0; c < dan; c++) { const [a, b] = this.at2(l.x + (rows ? c : r), l.y + (rows ? r : c)), i = m.n++; m.o.count = m.n; m.set(i, a, 0.2, b, 0, 0, 0, 0.001); this.pop.push({ m, i, a, b, t: -(r * gap + c * 0.012), ry: (i * 1.7) % 6 }); }
      this.tween(0.7, () => {}, () => { this.fx.burst(x, 0.8, z, { n: 26, colors: [SEAT[l.who], 0xFFD23D, 0xffffff], power: 3.4, size: 0.15 }); const s = tag(`${l.w * l.h}`, '#FFFBF2', '#4A2418', 1.5); s.position.set(x, 1, z); s.material.depthTest = false; s.renderOrder = 9; this.st.S.add(s); this.tween(1.3, (v) => { s.position.y = 1 + v * 2; s.material.opacity = 1 - Math.max(0, v - 0.6) / 0.4; }, () => { this.st.S.remove(s); s.material.map.dispose(); s.material.dispose(); }); done?.(); }, n * gap); });
  }
  makeDice() { for (let i = 0; i < 3; i++) { const o = new THREE.Group(), b = mesh(rbox(1.5, 1.5, 1.5, 0.26), mat([0xF2A033, 0xFFFBF2, 0xFFFBF2][i], { roughness: 0.35 })); o.add(b); o.visible = false; this.st.S.add(o); this.dice.push(o); } }
  roll(nums, done) {
    this.dice.forEach((o, i) => { o.children.slice(1).forEach((q) => { o.remove(q); q.material.map.dispose(); q.material.dispose(); }); const F = [[0, 0.76, 0, -Math.PI / 2, 0], [0, 0, 0.76, 0, 0], [0.76, 0, 0, 0, Math.PI / 2], [-0.76, 0, 0, 0, -Math.PI / 2]]; F.forEach(([x, y, z, rx, ry], f) => { const q = label(String(f === 0 ? nums[i] : ((nums[i] + f * 2 + i) % 9) + 1), 1.2, i ? '#4A3426' : '#4A2418'); q.position.set(x, y, z); q.rotation.set(rx, ry, 0); o.add(q); });
      o.visible = true; o.scale.setScalar(1.25); const to = V((i - 1) * 2.5, 1.2, this.H * 0.12); this.tween(0.85 + i * 0.12, (v) => { const e = 1 - (1 - v) ** 2; o.position.set(to.x - 9 * (1 - e), to.y + Math.abs(Math.sin(v * Math.PI * 2.5)) * (1 - v) * 4, to.z + 4 * (1 - e)); o.rotation.set(0.74 + (1 - e) * 11, (1 - e) * 5, (1 - e) * -9); }, () => { this.fx.ring(to.x, 0.3, to.z, 1.4, i ? 0xFFFBF2 : 0xF2A033); if (i === 2) done?.(); }); });
  }
  hideDice() { this.dice.forEach((o) => { if (!o.visible) return; this.tween(0.25, (v) => o.scale.setScalar(1.25 * (1 - v) + 0.001), () => { o.visible = false; }); }); }
  live(dt, t) {
    if (this.ghost.visible && this.gTo) { this.ghost.position.lerp(this.gTo, 1 - Math.exp(-18 * dt)); this.ghost.position.y = 0.45 + (this.fx.calm ? 0 : Math.sin(t * 4) * 0.08); }
    this.pop = this.pop.filter((p) => { p.t += dt; if (p.t < 0) return true; const v = clamp(p.t / 0.35), s = this.k * (1 + 2.7 * (v - 1) ** 3 + 1.7 * (v - 1) ** 2); p.m.set(p.i, p.a, 0.26, p.b, 0, p.ry, 0, Math.max(0.001, s)); return v < 1; });
  }
}
