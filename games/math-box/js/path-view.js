// 수 길 막기 그림: 시냇물 위 징검다리
import { World, THREE, V, rbox, mat, mesh, paint, label, SEAT, clamp, ease } from './world.js';
import { lathe } from '../../../hub/3d/boardgame.js';
const G = 1.62;
export class PathView extends World {
  constructor(canvas) {
    super(canvas, { top: '#A4DBEE', bottom: '#FFF6DA', ground: 0x9FCB6E, near: 19, seed: 11 }); const S = this.st.S; this.stones = []; this.trail = [];
    const tex = paint(512, 512, (c) => { c.fillStyle = '#8FD3E4'; c.fillRect(0, 0, 512, 512); c.lineCap = 'round'; for (let i = 0; i < 60; i++) { const x = (i * 197) % 512, y = (i * 83) % 512; c.strokeStyle = i % 3 ? 'rgba(255,255,255,.55)' : 'rgba(70,160,190,.4)'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 22, y - 9, x + 46, y); c.stroke(); } }); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(9, 4); this.water = tex;
    this.brook = mesh(new THREE.PlaneGeometry(120, 1), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35 }), 0, 0.02, 0); this.brook.rotation.x = -Math.PI / 2; this.brook.castShadow = false; S.add(this.brook);
    this.bank = [-1, 1].map((s) => { const b = mesh(new THREE.BoxGeometry(120, 0.36, 0.7), mat(0xE6D3A3, { roughness: 1 }), 0, 0.02, 0); b.userData.s = s; S.add(b); return b; });
    this.ring = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.07, 10, 40), new THREE.MeshBasicMaterial({ color: 0xFFD23D })); this.ring.rotation.x = Math.PI / 2; this.ring.visible = false; S.add(this.ring);
  }
  spot(k) { const c = (k - 1) % this.cols, r = Math.floor((k - 1) / this.cols); return V((c - (this.cols - 1) / 2) * G, 0, (r - (this.rows - 1) / 2) * G); }
  open(g, bots, cols) {
    this.g = g; this.pitch = innerHeight > innerWidth ? 1.15 : 0.8; this.cols = cols; this.rows = Math.ceil(g.n / cols); this.stones.forEach((s) => { this.st.S.remove(s.o); s.num.material.map.dispose(); s.num.material.dispose(); s.skin.dispose(); }); this.fx.stop(); this.tw = []; this.ring.visible = false;
    this.shape ||= lathe([[0, -0.1], [0.7, -0.1], [0.72, 0.16], [0.66, 0.34], [0.5, 0.42], [0, 0.42]], mat(0xffffff)).geometry;
    this.stones = Array.from({ length: g.n }, (_, i) => { const o = new THREE.Group(), skin = mat([0xFFF6E3, 0xF6E8CF, 0xFBEFDA][i % 3], { roughness: 0.75 }), b = mesh(this.shape, skin), num = label(String(i + 1), 1.12, '#4A2E1E'); num.rotation.x = -Math.PI / 2; num.position.y = 0.44; b.rotation.y = i; o.add(b, num); o.position.copy(this.spot(i + 1)); this.st.S.add(o); return { o, num, skin, base: skin.color.getHex(), k: i + 1, hot: 0 }; });
    const D = this.rows * G + 0.8; this.brook.scale.y = D; this.water.repeat.set(9, Math.max(1, D / 13)); this.bank.forEach((b) => { b.position.z = b.userData.s * (D / 2 + 0.3); }); this.D = D;
    const n = g.players, X = Math.min((cols - 1) * G * 0.32, 4); this.home = Array.from({ length: n }, (_, i) => V(n === 1 ? 0 : (i ? 1 : -0.3) * X, 0.2, -D / 2 - 1)); this.cast(this.home.map((p, i) => ({ robot: bots.includes(i), x: p.x, y: p.y, z: p.z, s: 0.92 }))); this.at0 = Array(n).fill(0); this.cur = null;
  }
  frame() { const w = (this.cols * G) / 2 + 0.2, d = this.D / 2; return [[-w, 0, d + 0.2], [w, 0, d + 0.2], [-w, 0, -d], [w, 0, -d], [0, 2.6, -d - 1]]; }
  /** 누른 자리의 돌 번호 */
  pick(px, py) { const p = this.floor(px, py, 0.4); if (!p) return 0; const c = Math.round(p.x / G + (this.cols - 1) / 2), r = Math.round(p.z / G + (this.rows - 1) / 2); if (c < 0 || r < 0 || c >= this.cols || r >= this.rows) return 0; const k = r * this.cols + c + 1; return k <= this.g.n && this.spot(k).setY(0).distanceTo(p.setY(0)) < G * 0.6 ? k : 0; }
  /** who 가 k 번 돌로 폴짝 */
  hop(k, who, done) {
    const w = this.who[who], a = w.o.position.clone(), b = this.spot(k).add(V(0, 0.42, -0.34)), s = this.stones[k - 1]; w.busy = true; const small = w.robot ? 0.4 : 0.66, s0 = w.o.scale.x;
    const others = this.who.filter((q) => q !== w && this.at0[q.i]); others.forEach((q) => this.back(q.i)); this.at0[who] = k;
    this.tween(0.62, (v) => { const e = ease(v); w.o.position.lerpVectors(a, b, e); w.o.position.y += Math.sin(v * Math.PI) * 2.1; w.o.scale.setScalar(s0 + (small - s0) * e); w.o.userData.y = w.o.position.y; w.how = 'jump'; w.until = this.t + 0.1; }, () => {
      w.o.userData.y = b.y; w.busy = false; s.skin.color.set((s.base = who ? 0x9AD08A : 0xF7A78F)); s.num.position.z = 0.26; s.num.scale.setScalar(0.72); this.fx.ring(b.x, 0.5, b.z + 0.3, 1.5, SEAT[who]); this.fx.burst(b.x, 0.5, b.z + 0.3, { n: 18, colors: [0xffffff, 0x9EDFF0, SEAT[who]], power: 2.6, up: 4, size: 0.13 });
      this.tween(0.3, (v) => { s.o.position.y = -Math.sin(v * Math.PI) * 0.22; }); this.ring.visible = true; this.ring.position.set(s.o.position.x, 0.4, s.o.position.z); done?.(); });
  }
  back(i) { const w = this.who[i], a = w.o.position.clone(), b = this.home[i], s0 = w.o.scale.x, s1 = 0.92 * (w.robot ? 0.62 : 1); this.at0[i] = 0; this.tween(0.6, (v) => { const e = ease(v); w.o.position.lerpVectors(a, b, e); w.o.position.y += Math.sin(v * Math.PI) * 1.6; w.o.userData.y = w.o.position.y; w.o.scale.setScalar(s0 + (s1 - s0) * e); }); }
  /** 안 되는 돌: 흔들흔들 */
  no(k) { const s = this.stones[k - 1], x = this.spot(k).x; this.tween(0.45, (v) => { s.o.position.x = x + Math.sin(v * 25) * 0.12 * (1 - v); s.o.rotation.z = Math.sin(v * 25) * 0.12 * (1 - v); }); this.fx.burst(x, 0.6, s.o.position.z, { n: 6, colors: [0xffffff, 0x9EDFF0], power: 1.6, up: 2, size: 0.1 }); }
  show(list) { this.stones.forEach((s) => { s.hot = list.includes(s.k) ? 1 : 0; }); this.hotT = this.t; }
  live(dt, t) {
    if (!this.fx.calm) this.water.offset.x = (t * 0.02) % 1; const on = this.hotT !== undefined && t - this.hotT < 4;
    for (const s of this.stones) { const lit = on && s.hot; if (lit || s.lit) { s.skin.color.set(lit ? 0xFFC21A : s.base); s.o.scale.setScalar(lit && !this.fx.calm ? 1.04 + Math.sin(t * 6) * 0.05 : 1); s.lit = lit; } }
    if (this.ring.visible) this.ring.scale.setScalar(1.12 + (this.fx.calm ? 0 : Math.sin(t * 5) * 0.05));
  }
}
