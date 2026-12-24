// 두뇌 보드게임 대결 — 3D 말판. 규칙과 주사위 수는 board.js 가 정하고, 여기는 보여 주기만 해요.
import { THREE, Stage, Bits, outdoors, balloons, board, tag, paint, rbox, mat, mesh, damp, clamp, ease } from '../../../hub/3d/stage.js';
import { kid, act } from '../../../hub/3d/kid.js';
import { Arena } from '../../../hub/3d/arena.js';
import { Fx } from '../../../hub/3d/fx.js';
import { BOARD, CELL_INFO, cellGrid } from './board.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), SX = 3.3, SZ = 3.1, TRAY = V(0, 0.32, 8.4), Q = THREE.Quaternion;
const COL = { start: '#8CC261', goal: '#E0573F', 국어: '#F4A79D', 수학: '#F7C56B', 사회: '#E3B27A', 과학: '#A9D47C', memory: '#F6B7C6', reflex: '#FFE07A', think: '#A5DAD2', bonus: '#FFD23F' };
const UP = { 1: [0, 1, 0], 2: [0, 0, 1], 3: [1, 0, 0], 4: [-1, 0, 0], 5: [0, 0, -1], 6: [0, -1, 0] }, PIP = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]] };
export const ROLL_MS = 2100, HOP_MS = 420;
const at = (i) => { const { row, col } = cellGrid(i); return V((col - 2.5) * SX, 0.62, (row - 1.5) * SZ); };

function dice() {
  const g = new THREE.Group(), s = 1.5; g.add(mesh(rbox(s, s, s, 0.22), mat(0xFFFDF6, { roughness: 0.22 })));
  for (const [n, d] of Object.entries(UP)) { const f = new THREE.Group(); f.quaternion.setFromUnitVectors(V(0, 0, 1), V(...d)); for (const [x, y] of PIP[n]) { const c = new THREE.Mesh(new THREE.CircleGeometry(n === '1' ? 0.24 : 0.15, 28), new THREE.MeshStandardMaterial({ color: n === '1' ? 0xE0573F : 0x4A3426, roughness: 0.3 })); c.position.set(x * 0.36, y * 0.36, s / 2 + 0.004); f.add(c); } g.add(f); } return g;
}
export class BoardView {
  constructor(canvas) { this.canvas = canvas; this.st = new Stage(canvas, { area: 17, fov: 36, fog: [60, 190], sun: [12, 24, 14] }); this.on = false; this.calm = false; this.pad = { l: 0, r: 0, t: 0, b: 0 }; this.t = 0; }
  build(teams) {
    const st = this.st, S = st.S; st.clear(); this.t = 0; outdoors(S, { seed: 21, spread: 70, near: 17, trees: 50, cz: -2, free: (x, z) => z < 1 || Math.abs(x) > 20 });
    const base = mesh(rbox(SX * 6 + 1.6, 0.5, SZ * 4 + 1.4, 0.24), mat(0xE8C48C, { roughness: 0.8 }), 0, 0.02, 0); S.add(base, mesh(rbox(SX * 6 + 0.9, 0.1, SZ * 4 + 0.7, 0.04), mat(0xF6DDB0), 0, 0.27, 0));
    this.tiles = BOARD.map((type, i) => {
      const p = at(i), g = new THREE.Group(), info = CELL_INFO[type], c = COL[type]; g.position.set(p.x, 0, p.z); g.add(mesh(rbox(2.75, 0.42, 2.5, 0.16), mat(c, { roughness: 0.45 }), 0, 0.42, 0));
      const tx = paint(300, 270, (k) => { k.fillStyle = c; k.fillRect(0, 0, 300, 270); k.fillStyle = 'rgba(255,253,246,.88)'; k.beginPath(); k.roundRect(10, 10, 280, 250, 34); k.fill(); k.textAlign = 'center'; k.textBaseline = 'middle'; k.font = '100px sans-serif'; k.fillText(info.icon, 150, 102); k.fillStyle = '#4A3426'; k.font = '58px Jua, sans-serif'; k.fillText(info.name, 150, 208); k.font = '34px Jua, sans-serif'; k.fillStyle = '#8A6A4A'; k.fillText(String(i), 42, 42); });
      const f = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 2.25), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.6 })); f.rotation.x = -Math.PI / 2; f.position.y = 0.636; f.receiveShadow = true; g.add(f); S.add(g);
      if (i + 1 < BOARD.length) { const q = at(i + 1), m = mesh(rbox(p.x === q.x ? 0.8 : 1, 0.2, p.x === q.x ? 1 : 0.8, 0.07), mat(0xC98B4F), (p.x + q.x) / 2, 0.36, (p.z + q.z) / 2); S.add(m); } return { g, dip: 0 };
    });
    const post = (i, txt, c) => { const p = at(i), z = p.z - 1.05; for (const s of [-1, 1]) S.add(mesh(new THREE.CylinderGeometry(0.13, 0.15, 2.9, 16), mat(c), p.x + s * 1.25, 1.9, z), mesh(new THREE.SphereGeometry(0.22, 16, 12), mat(0xF2C14E), p.x + s * 1.25, 3.45, z)); const b = board(txt, { w: 2.3, h: 0.75, edge: c }); b.position.set(p.x, 3.0, z + 0.05); S.add(b); }; post(0, '출발', 0x5B8C1A); post(BOARD.length - 1, '도착', 0xCF4430);
    balloons(S, [[-11.4, 4.2, -6, 0.6], [-12.1, 3.5, -5.2, 0.5], [11.4, 4.2, -6, 0.6], [12.1, 3.4, -5.3, 0.5], [-9.9, 4.5, 3.4, 0.45], [-6.6, 4.5, 3.4, 0.45]]);
    const tray = mesh(rbox(9, 0.36, 4, 0.16), mat(0xB57B42), TRAY.x, 0.06, TRAY.z), felt = mesh(rbox(8.4, 0.12, 3.4, 0.05), mat(0x5E9A5A, { roughness: 1 }), TRAY.x, 0.24, TRAY.z); S.add(tray, felt); this.die = dice(); this.die.position.copy(TRAY).y += 0.75; this.die.rotation.y = 0.5; S.add(this.die);
    this.ring = mesh(new THREE.TorusGeometry(0.72, 0.08, 10, 44), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.2 })); this.ring.rotation.x = Math.PI / 2; this.ring.castShadow = false; this.arrow = mesh(new THREE.ConeGeometry(0.3, 0.5, 4), mat(0xffffff, { roughness: 0.3 })); this.arrow.rotation.x = Math.PI; S.add(this.ring, this.arrow);
    this.kids = teams.map((t, i) => { const k = kid(i, t.color), g = tag(t.name, t.color, '#FFFFFF', 0.62); k.scale.setScalar(0.62); S.add(k, g); return { k, g, pos: 0, p: V(0, 0, 0), a: null, b: null, v: 1, how: 'idle', until: 0, yaw: 0 }; }); this.now = 0; this.bits = new Bits(S, 140); this.fx = new Fx(S); this.rolling = null; this.mode = 'all'; this.sync(teams, 0); this.kids.forEach((k) => { k.p.copy(k.b); k.v = 1; });
  }
  spot(i) { const n = this.kids.filter((k) => k.pos === this.kids[i].pos).sort((a, b) => (a === this.kids[this.now]) - (b === this.kids[this.now])), j = n.indexOf(this.kids[i]), m = n.length, p = at(this.kids[i].pos).setY(0.64); if (m > 1) { p.x += [-0.68, 0.68, -0.68, 0.68][j]; p.z += m > 2 ? [-0.45, -0.45, 0.55, 0.55][j] : 0; } p.z += 0.15; return p; }
  // 팀 자리를 맞춰요(바뀐 팀만 폴짝)
  sync(teams, now) { this.now = now; teams.forEach((t, i) => { this.kids[i].pos = t.pos; }); this.kids.forEach((k, i) => { const b = this.spot(i); if (!k.b || k.b.distanceTo(b) > 0.02) { k.a = k.p.clone(); k.b = b; k.v = 0; k.high = k.a.distanceTo(b) > 1.6; } }); }
  roll(n) {   // n 이 위로 오게 굴러요
    this.face = n;
    const end = new Q().setFromAxisAngle(V(0, 1, 0), Math.random() * 1.2 - 0.6).multiply(new Q().setFromUnitVectors(V(...UP[n]), V(0, 1, 0))); this.rolling = { t: 0, end, axis: V(-1, 0.3, -0.9 + Math.random() * 0.6).normalize(), x: Math.random() * 2 - 1, hit: 0 }; this.mode = 'dice';
  }
  cheer(i, ok) { const k = this.kids[i]; k.how = ok ? 'cheer' : 'sad'; k.until = this.t + 3; if (ok) { this.fx.burst(k.p.x, 2.2, k.p.z, { n: 60, colors: [0xFFD23D, 0xFFFFFF, 0xE0573F, 0x5BC46C, 0xF08AA0], power: 6, size: 0.17, life: 1.2 }); this.fx.ring(k.p.x, 0.75, k.p.z, 2.6, 0xFFD23D); } else this.fx.ring(k.p.x, 0.75, k.p.z, 1.4, 0xC9B9A6); }
  win(i) { const k = this.kids[i]; k.how = 'cheer'; k.until = 1e9; this.mode = 'win'; this.now = i; this.fx.party(this.t, { x: k.p.x, y: 0, z: k.p.z, w: 14 }); this.fx.ring(k.p.x, 0.8, k.p.z, 5, 0xFFD23D, { life: 0.9 }); }
  start() { if (this.on) return; this.on = true; this.last = 0; this.st.fit(); requestAnimationFrame((n) => this.tick(n)); }
  stop() { this.on = false; }
  tick(ms) {
    if (!this.on) return; requestAnimationFrame((n) => this.tick(n)); const raw = this.last ? (ms - this.last) / 1000 : 0.016, dt = Math.min(raw, 0.25), t = (this.t += Math.min(raw, 0.06)); this.last = ms; if (!this.kids || document.hidden) return;
    const st = this.st, d = this.die, r = this.rolling;
    if (r) { r.t += dt; const T = [0, 0.46, 0.84, 1.1, 1.26], H = [3.6, 1.7, 0.65, 0.2], k = clamp(r.t / 1.26), e = 1 - (1 - k) ** 1.7; let y = 0; for (let i = 0; i < 4; i++) if (r.t >= T[i] && r.t < T[i + 1]) { const q = (r.t - T[i]) / (T[i + 1] - T[i]); y = i ? 4 * q * (1 - q) * H[i] : (1 - q * q) * H[0]; if (i > r.hit) { r.hit = i; if (!this.calm) this.st.shake = 0.22 / i; this.fx.ring(d.position.x, 0.4, d.position.z, 2 / i, 0xFFF3DC, { life: 0.4 }); this.bits.add(d.position.x, 0.5, d.position.z, { n: 8, color: 0xFFF3DC, power: 2.4, up: 1.6, size: 0.12, life: 0.5 }); } }
      d.quaternion.setFromAxisAngle(r.axis, (1 - k) ** 1.25 * 17).multiply(r.end); const m = new THREE.Matrix4().makeRotationFromQuaternion(d.quaternion).elements, h = 0.75 * (Math.abs(m[1]) + Math.abs(m[5]) + Math.abs(m[9])) - 0.14 * (Math.abs(m[1]) + Math.abs(m[5]) + Math.abs(m[9]) - 1); d.position.set(7 * (1 - e) + r.x * e, 0.3 + h + y, TRAY.z + 2.4 * (1 - e)); if (r.t > ROLL_MS / 1000 - 0.1) { this.rolling = null; this.fx.burst(d.position.x, 1.8, d.position.z, { n: 40, colors: [0xFFD23D, 0xFFFFFF, 0xE0573F], power: 4.5, size: 0.13 }); this.fx.ring(d.position.x, 0.4, d.position.z, 3, 0xFFD23D); this.onDice?.(this.face); } }
    this.kids.forEach((k, i) => {
      const go = k.v < 1; if (go) { k.v = Math.min(1, k.v + dt / (HOP_MS / 1000 * 0.92)); k.p.lerpVectors(k.a, k.b, ease(k.v)); if (k.high) k.p.y += Math.sin(k.v * Math.PI) * 1.25; if (k.v >= 1 && k.high) { this.tiles[k.pos].dip = 1; this.fx.ring(k.p.x, 0.68, k.p.z, 1.5, COL[BOARD[k.pos]], { life: 0.45 }); this.bits.add(k.p.x, 0.75, k.p.z, { n: 7, color: 0xFFF8EC, power: 2, up: 1.4, size: 0.11, life: 0.45 }); } }
      const dx = go && k.high ? k.b.x - k.a.x : 0, dz = go && k.high ? k.b.z - k.a.z : 1; k.yaw = damp(k.yaw, go && k.high ? Math.atan2(dx, dz) * 0.8 : 0, 12, dt); k.k.position.copy(k.p); k.k.userData.y = k.p.y; act(k.k, t, go && k.high ? 'jump' : t < k.until ? k.how : 'idle'); k.k.rotation.y = k.yaw; k.g.position.set(k.k.position.x, k.k.position.y + 2.05, k.k.position.z);
    });
    for (const q of this.tiles) if (q.dip > 0) { q.dip = Math.max(0, q.dip - dt * 4); q.g.position.y = -Math.sin(q.dip * Math.PI) * 0.14; }
    const c = this.kids[this.now]; this.ring.position.set(c.p.x, 0.7, c.p.z); this.ring.scale.setScalar(1 + Math.sin(t * 5) * 0.08); this.arrow.position.set(c.k.position.x, c.k.position.y + 2.75 + Math.sin(t * 5) * 0.12, c.k.position.z); this.arrow.rotation.y = t * 2; this.arrow.material.color.set(0xFFD23F); this.ring.material.color.set(0xFFD23F); this.ring.material.emissive.set(0xFFB000);
    this.bits.move(Math.min(dt, 0.06)); this.fx.calm = this.calm; this.fx.move(Math.min(dt, 0.06), t); if (this.mode === 'win' && !this.calm && Math.random() < dt * 4) this.fx.burst(c.p.x + (Math.random() - 0.5) * 6, 3 + Math.random() * 1.6, c.p.z - 1.5, { n: 30, colors: [[0xFFD23D, 0xE0573F, 0x5BC46C, 0xF08AA0][Math.floor(Math.random() * 4)], 0xFFFFFF], power: 4, size: 0.12, life: 1 }); this.camera(Math.min(dt, 0.1), c, d); st.render(raw);
  }
  camera(dt, c, d) {
    const W = this.canvas.clientWidth || 1, H = this.canvas.clientHeight || 1, w = Math.max(120, W - this.pad.l - this.pad.r), h = Math.max(120, H - this.pad.t - this.pad.b), tan = Math.tan((this.st.baseFov * Math.PI) / 360), far = Math.max(16.6 * H / h, ((SX * 6 + 1.5) / 2 / tan) * (H / w) + 4.2) / 18.5; let p = V(0, 15.6 * far, 2 + 13 * far), l = V(0, 0, 1.9), k = 2.6;
    if (this.mode === 'dice') { const near = this.rolling && this.rolling.t > 1.15; p = near ? V(d.position.x * 0.6, 6, TRAY.z + 5.2) : V(1.5, 6.5, TRAY.z + 10); l = near ? V(d.position.x, 1, TRAY.z) : V(0.6, 1.2, TRAY.z - 1.5); k = near ? 5 : 4.5; }
    if (this.mode === 'walk') { p = V(c.p.x * 0.75, 6.6, c.p.z + 9.4); l = V(c.p.x, 1.3, c.p.z - 0.4); k = 3.6; } if (this.mode === 'win') { p = V(c.p.x + Math.sin(this.t * 0.7) * 1.6, 3.3, c.p.z + 6.4); l = V(c.p.x, 1.7, c.p.z); }
    if (this.calm && this.mode !== 'win') { p = V(0, 15.6 * far, 2 + 13 * far); l = V(0, 0, 1.9); } Arena.aim(this.st.cam, W, H, this.pad); this.st.cameraTo(p, l, k, dt);
  }
}
