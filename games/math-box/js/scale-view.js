// 흔들흔들 저울 그림: 시장 앞마당의 큰 저울. 상자 = x, 금색 추 = 1, 빨간 풍선 = −1
import { World, THREE, V, rbox, mat, mesh, paint, tag, SEAT, clamp, ease } from './world.js';
import { lathe } from '../../../hub/3d/boardgame.js';
import { tilt } from './scale.js';
const ARM = 4.6, TOP = 6.3, ROPE = 4.6;
const face = () => paint(256, 256, (c) => { c.fillStyle = '#F2A033'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#FFF3D8'; c.fillRect(0, 104, 256, 48); c.fillRect(104, 0, 48, 256); c.fillStyle = '#FFFBF2'; c.beginPath(); c.arc(128, 128, 82, 0, 7); c.fill(); c.fillStyle = '#4A2418'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'italic 700 132px Georgia, "Times New Roman", serif'; c.fillText('x', 128, 120); });
export class ScaleView extends World {
  constructor(canvas) {
    super(canvas, { top: '#A9DDEE', bottom: '#FFF1D2', ground: 0xEBD9B4, near: 22, seed: 8, free: (x, z) => z < -14 }); const S = this.st.S; this.pitch = 0.3; this.ang = 0; this.vel = 0;
    const brass = mat(0xD99A2B, { roughness: 0.3, metalness: 0.45 }), wood = mat(0x9A5F38, { roughness: 0.6 }); this.brass = brass;
    S.add(lathe([[0, 0], [2, 0], [1.9, 0.35], [1.5, 0.55], [0, 0.55]], wood), mesh(new THREE.CylinderGeometry(0.2, 0.3, TOP, 20), brass, 0, TOP / 2 + 0.3, 0), mesh(new THREE.SphereGeometry(0.42, 24, 18), brass, 0, TOP + 0.45, 0));
    this.beam = new THREE.Group(); this.beam.position.y = TOP; this.beam.add(mesh(rbox(ARM * 2 + 0.5, 0.34, 0.34, 0.15), brass)); S.add(this.beam);
    this.pan = {}; for (const [k, s] of [['L', -1], ['R', 1]]) { const p = new THREE.Group(); p.add(lathe([[0, -0.08], [1.9, 0], [2.2, 0.4], [2.1, 0.42], [1.75, 0.16], [0, 0.1]], brass)); for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5, x = Math.cos(a) * 2.08, z = Math.sin(a) * 2.08, L = Math.hypot(ROPE - 0.4, 2.08), r = mesh(new THREE.CylinderGeometry(0.035, 0.035, L, 6), wood, x / 2, (ROPE + 0.4) / 2, z / 2); r.quaternion.setFromUnitVectors(V(0, 1, 0), V(-x, ROPE - 0.4, -z).normalize()); p.add(r); } p.userData.s = s; S.add(p); this.pan[k] = p; }
    this.stalls(); this.items = { L: [], R: [] }; this.boxM = new THREE.MeshStandardMaterial({ map: face(), roughness: 0.55 }); this.boxG = new THREE.BoxGeometry(1.2, 1.2, 1.2); this.ballG = new THREE.CylinderGeometry(0.27, 0.31, 0.34, 20); this.airG = new THREE.SphereGeometry(0.36, 20, 16); this.airM = mat(0xE8452F, { roughness: 0.25 });
  }
  /** 뒤쪽 과일 가게 */
  stalls() {
    const S = this.st.S; [-10.5, 0, 10.5].forEach((x, i) => { const g = new THREE.Group(), c = [0xE0573F, 0x4E9A57, 0xF2B33D][i]; for (let k = 0; k < 8; k++) { const a = mesh(rbox(0.98, 0.14, 2.6, 0.05), mat(k % 2 ? 0xFFF8EC : c), (k - 3.5) * 0.98, 4.5, 0.4); a.rotation.x = 0.35; g.add(a); } for (const s of [-1, 1]) g.add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 4.6, 8), mat(0x9A6B3E), s * 3.7, 2.2, 0.8)); g.add(mesh(rbox(7.6, 1.5, 1.8, 0.1), mat(0xC58E58), 0, 0.75, 0.4));
      const f = new THREE.InstancedMesh(new THREE.SphereGeometry(0.34, 14, 10), mat([0xF07A3A, 0x8CC653, 0xE8452F][i], { roughness: 0.4 }), 30), d = new THREE.Object3D(); for (let k = 0; k < 30; k++) { d.position.set(((k % 10) - 4.5) * 0.7, 1.75 + (k > 19 ? 0.4 : 0), 0.1 + Math.floor(k / 10) * 0.45 - (k > 19 ? 0.6 : 0)); d.updateMatrix(); f.setMatrixAt(k, d.matrix); } f.castShadow = true; g.add(f); g.position.set(x, 0, -10); S.add(g); });
  }
  open(g, bots, players, scene = true) {
    this.g = g; for (const k of ['L', 'R']) { this.items[k].forEach((q) => q.o.parent?.remove(q.o)); this.items[k] = []; } this.ang = this.vel = 0; if (this.prize) { this.st.S.remove(this.prize); this.prize = null; }
    if (scene) { this.fx.stop(); this.tw = []; const tall = innerHeight > innerWidth * 0.9; this.cast(Array.from({ length: players }, (_, i) => ({ robot: bots.includes(i), x: (i ? 1 : -1) * (tall ? 4.4 : 7.9), z: tall ? 3.6 : 0.6, s: tall ? 1.3 : 1.5, ry: i ? -0.4 : 0.4 }))); this.cur = null; } this.sync();
  }
  frame() { const n = this.who.length > 1, tall = this.st.cam.aspect < 1.1; const W = tall ? 6.8 : 9.3; return [...(tall ? [[0, 0, 4.4]] : []), [-W, 0, 1.5], [n || tall ? W : 7, 0, 1.5], [-6.6, 8.2, 0], [6.6, 8.2, 0]]; }
  make(k) { const o = new THREE.Group(); if (k === 'x') o.add(mesh(this.boxG, this.boxM, 0, 0.6, 0)); else if (k === '+') o.add(mesh(this.ballG, this.brass2 ||= mat(0xF7C948, { roughness: 0.28, metalness: 0.25 }), 0, 0.17, 0), mesh(new THREE.SphereGeometry(0.1, 10, 8), this.brass2, 0, 0.4, 0)); else { const b = mesh(this.airG, this.airM, 0, 2.0, 0); b.scale.y = 1.15; o.add(b, mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.7, 4), mat(0x7A5C46), 0, 0.85, 0)); } return o; }
  /** 접시 위 자리: 상자는 뒤, 추는 앞, 풍선은 양옆 */
  place(kind, i, c) {
    if (kind === 'x') { const row = Math.floor(i / 3), n = Math.min(3, c.x - row * 3); return V(((i % 3) - (n - 1) / 2) * 1.26, 0.2 + row * 1.22, -0.6); }
    if (kind === '+') { const per = 5, layer = Math.floor(i / 10), j = i % 10, r = Math.floor(j / per), n = Math.min(per, c.p - layer * 10 - r * per); return V(((j % per) - (n - 1) / 2) * 0.62, 0.2 + layer * 0.46, c.x ? 0.45 + r * 0.62 : -0.2 + r * 0.66); }
    const n = Math.min(6, c.m - Math.floor(i / 6) * 6); return V(((i % 6) - (n - 1) / 2) * 0.72, 0.3 + Math.floor(i / 6) * 0.85, 0.2 + Math.floor(i / 6) * 0.3);
  }
  /** 식과 똑같이 물건을 맞춰요. 없어지는 것은 톡 튀어 나가고 새 것은 떨어져요 */
  sync() {
    for (const side of ['L', 'R']) { const s = this.g[side], want = { x: s.x, p: Math.max(0, s.n), m: Math.max(0, -s.n) }, list = this.items[side];
      for (const [kind, n] of [['x', want.x], ['+', want.p], ['-', want.m]]) { const mine = list.filter((q) => q.kind === kind); while (mine.length > n) { const q = mine.pop(); list.splice(list.indexOf(q), 1); this.out(q, side); } for (let i = mine.length; i < n; i++) { const o = this.make(kind); this.pan[side].add(o); const q = { kind, o, side }; o.traverse((m) => { m.userData.q = q; }); o.position.copy(this.place(kind, i, want)); o.position.y += 2.4; list.push(q); mine.push(q); } mine.forEach((q, i) => { q.to = this.place(kind, i, want); }); } }
  }
  out(q, side) { const p = V(0, 0, 0); q.o.getWorldPosition(p); this.pan[side].remove(q.o); this.st.S.add(q.o); q.o.position.copy(p); const d = side === 'L' ? -1 : 1; this.fx.burst(p.x, p.y + (q.kind === '-' ? 2 : 0.5), p.z, { n: 7, colors: [q.kind === '-' ? 0xE8452F : 0xF7C948, 0xffffff], power: 2, up: 3, size: 0.12 }); this.tween(0.5, (v) => { q.o.position.set(p.x + d * v * 1.6, p.y + Math.sin(v * 2.6) * 1.6 + (q.kind === '-' ? v * 2 : -v * v), p.z + v * 1.8); q.o.scale.setScalar(Math.max(0.001, 1 - v)); }, () => this.st.S.remove(q.o)); }
  /** 누른 물건: { side, kind } 또는 누른 접시 */
  pick(px, py) { this.aimRay(px, py); const h = this.ray.intersectObjects([...this.items.L, ...this.items.R].map((q) => q.o), true)[0]; return h ? h.object.userData.q : null; }
  /** 상자 열기: 안에서 추 sol 개가 나와요 */
  reveal(done) {
    const side = this.g.L.x ? 'L' : 'R', q = this.items[side].find((k) => k.kind === 'x'), p = V(0, 0, 0); q.o.getWorldPosition(p); this.fx.ring(p.x, p.y + 0.5, p.z + 0.8, 3, 0xFFD23D, { stand: true, life: 0.7 }); this.fx.burst(p.x, p.y + 1, p.z + 0.5, { n: 60, colors: [0xFFD23D, 0xE0573F, 0x4E9A57, 0xffffff], power: 5, up: 7, size: 0.17, life: 1.1 });
    const s = tag(`x = ${String(this.g.sol).replace('-', '−')}`, '#FFFBF2', '#B4322A', 1.7); s.position.set(p.x, p.y + 2.2, 1.2); s.material.depthTest = false; s.renderOrder = 9; this.st.S.add(s); this.prize = s; this.tween(0.35, (v) => { const k = 1 + 2.7 * (v - 1) ** 3 + 1.7 * (v - 1) ** 2; q.o.scale.setScalar(1 + Math.sin(v * Math.PI) * 0.35); s.scale.set(Math.max(0.01, k) * s.scale.x / (s.userData.k || 1), Math.max(0.01, k) * s.scale.y / (s.userData.k || 1), 1); s.userData.k = Math.max(0.01, k); }); this.tween(1.5, () => {}, done);
  }
  live(dt, t) {
    if (!this.g) return; const d = tilt(this.g), want = clamp(d * 0.045, -0.24, 0.24) + (d ? Math.sign(d) * 0.035 : 0); this.vel += (want - this.ang) * 42 * dt; this.vel *= Math.exp(-(this.fx.calm ? 12 : 2.6) * dt); this.ang += this.vel * dt; this.beam.rotation.z = this.ang;
    for (const k of ['L', 'R']) { const p = this.pan[k], s = p.userData.s; p.position.set(Math.cos(this.ang) * ARM * s, TOP + Math.sin(this.ang) * ARM * s - ROPE, 0); p.rotation.z = -this.vel * 0.12; for (const q of this.items[k]) { q.o.position.lerp(q.to, 1 - Math.exp(-11 * dt)); if (q.kind === '-' && !this.fx.calm) q.o.rotation.z = Math.sin(t * 2 + q.to.x * 3) * 0.05; } }
  }
}
