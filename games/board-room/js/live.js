// ✨ 생동감: 하늘빛·햇빛·구름 그늘·흙먼지·바퀴 자국. looks.js 줄 끝에 live 라고 적은 게임만 써요. 부품은 hub/3d/alive.js
import { THREE, clamp } from '../../../hub/3d/stage.js';
import { NAMES } from './worlds.js';
const SCENES = { 'bus-out': () => import('./parking.js') }; for (const k of NAMES) SCENES[k] = () => import('./worlds.js');
let sky;   // 바깥 하늘이 물건에 비치게(파란 하늘 · 흰 구름 · 따뜻한 땅)
function heaven(R) {
  if (sky) return sky; const E = new THREE.Scene(), ball = (r, c, x = 0, y = 0, z = 0, sx = 1, sy = 1) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), side: THREE.DoubleSide })); m.position.set(x, y, z); m.scale.set(sx, sy, 1); E.add(m); return m; };
  const dome = ball(50, [1, 1, 1]), p = dome.geometry.attributes.position, C = []; for (let i = 0; i < p.count; i++) { const h = p.getY(i) / 50, k = h < 0 ? [0.5, 0.44, 0.36] : [0.95 - h * 0.55, 0.98 - h * 0.3, 1.02 - h * 0.02]; C.push(...k); } dome.geometry.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); dome.material.vertexColors = true;
  ball(5, [16, 13.5, 9], -20, 30, 14); for (const [x, y, z, s] of [[14, 26, -16, 8], [-6, 34, -14, 7], [26, 16, 12, 7], [-28, 18, -8, 6], [4, 22, 28, 8]]) ball(s, [2.1, 2.05, 1.95], x, y, z, 1.7, 0.6);
  const pm = new THREE.PMREMGenerator(R); sky = pm.fromScene(E, 0.02).texture; pm.dispose(); return sky;
}
export class Live {
  constructor(table) { this.v = table; this.cars = new Map(); }
  /** 게임을 열 때: 빛과 바깥 풍경을 바꿔요. 준비되면 true */
  async set(id, world) {
    if (this.id === id) return this.on; const v = this.v, st = v.st, S = st.S; this.off(); if (!SCENES[id] && !world) return false; this.id = id; v.place.fly.o.visible = v.place.g.visible = false; const [al, sc] = await Promise.all([import('../../../hub/3d/alive.js'), world ? import('./worlds.js') : SCENES[id]()]); if (this.id !== id) return false;
    this.was ||= { env: S.environment, k: S.environmentIntensity, off: st.off.clone(), sky: st.hemi.color.clone(), bg: S.background, fog: S.fog };
    S.environment = heaven(st.R); S.environmentIntensity = 0.5; st.off.set(-11, 17, 6.5); st.sun.color.set('#FFE7BE'); st.sun.intensity = 2.75; st.hemi.color.set('#E2F0F6'); st.hemi.groundColor.set('#D9C4A4'); st.hemi.intensity = 0.95;
    if (!this.g) {
      this.g = new THREE.Group(); this.puff = new al.Puff(this.g, 90); this.bit = new al.Puff(this.g, 24, 'leaf'); this.small = new THREE.Group(); this.small.scale.setScalar(0.25); this.g.add(this.small); this.marks = new al.Marks(this.small, { col: '#2A2523', life: 7, a: 0.17 }, 500);
      const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); for (const [a, b, r] of [[70, 80, 58], [120, 70, 62], [170, 96, 50], [110, 112, 54], [190, 190, 44], [150, 200, 40]]) { const q = x.createRadialGradient(a, b, r * 0.2, a, b, r); q.addColorStop(0, 'rgba(40,46,60,.75)'); q.addColorStop(1, 'rgba(40,46,60,0)'); x.fillStyle = q; x.fillRect(0, 0, 256, 256); }
      this.cloud = new THREE.Mesh(new THREE.PlaneGeometry(26, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: 0.26, depthWrite: false })); this.cloud.position.y = 1.6; this.cloud.renderOrder = 5; this.g.add(this.cloud);
    }
    this.scene = sc.outside(al, id, world); this.g.add(this.scene); S.add(this.g); this.on = true; const L = this.scene.userData.light, u = this.scene.userData; if (u.sky) { S.background = u.sky; S.fog = u.fog; st.off.set(...u.sun); this.cloud.visible = false; } if (L) { st.sun.intensity = L[0]; st.hemi.intensity = L[1]; if (L[2]) st.sun.color.set(L[2]); if (L[3]) S.environmentIntensity = L[3]; if (v.items.length && !v.cam) { v.box = null; v.bound(v.items); } } return true;
  }
  off() { this.id = null; this.v.place.fly.o.visible = this.v.place.g.visible = true; if (!this.on) return; this.on = false; const v = this.v, st = v.st, S = st.S, w = this.was; S.remove(this.g); this.g.remove(this.scene); this.scene.traverse((o) => { if (o.isMesh && !o.material.vertexColors) { o.geometry.dispose(); o.material.map?.dispose(); o.material.dispose(); } }); this.scene.userData.sky?.dispose(); S.background = w.bg; S.fog = w.fog; S.environment = w.env; S.environmentIntensity = w.k; st.off.copy(w.off); st.hemi.color.copy(w.sky); this.scene = null; this.cars.clear(); }
  /** 말이 내려앉은 자리: 모래·물·풀잎이 폴짝 */
  land(x, y, z, kind) { if (!this.on || this.v.calm) return; const m = Math.random, c = { sand: ['#F3DDB0', '#E2C48E'], water: ['#FFFFFF', '#C9F1EC'], leaf: ['#8DBB57', '#C9D77A'], dust: ['#EADCC2', '#D9C6A4'] }[kind]; for (let i = 0; i < 12; i++) { const a = m() * 6.28, p = kind === 'leaf' ? this.bit : this.puff; p.add(x + Math.cos(a) * 0.25, y + 0.06, z + Math.sin(a) * 0.25, Math.cos(a) * (0.8 + m()), 0.6 + m() * (kind === 'water' ? 1.6 : 0.6), Math.sin(a) * (0.8 + m()), { col: c[i % 2], life: 0.45 + m() * 0.35, size: kind === 'water' ? 0.11 : 0.2, a: 0.7, g: kind === 'dust' || kind === 'sand' ? 0.4 : 3, grow: kind === 'water' ? 0.4 : 1.6 }); } }
  /** 차가 달려요: 바퀴가 구르고, 출발할 때 뒤로 눌리고, 멈출 때 앞으로 쏠려요 */
  drive(e, to, done) {
    const g = e.g, a = g.position.clone(), b = new THREE.Vector3(to.x, to.y, to.z), far = Math.hypot(b.x - a.x, b.z - a.z), id = (e.run = (e.run || 0) + 1), dur = 0.42 + far * 0.13, ry = to.ry || 0, fx = Math.cos(ry), fz = -Math.sin(ry), sign = (b.x - a.x) * fx + (b.z - a.z) * fz < 0 ? -1 : 1; let last = 0, wait = 0;
    this.v.tween(dur, (k) => {
      if (e.run !== id) return; const s = k * k * (3 - 2 * k), d = far * s, step = d - last, c = g.userData.car || { L: 1.7 }, acc = Math.cos(k * Math.PI) * sign; last = d; g.position.lerpVectors(a, b, s); if (a.y !== b.y) { const ramp = (x) => a.y + (b.y - a.y) * clamp((x - 3.8) / 2.3), l = c.L * 0.31, p = ramp(g.position.x + l), q = ramp(g.position.x - l); g.position.y = (p + q) / 2; g.rotation.z = Math.atan2(p - q, l * 2); } g.rotation.y = ry; if (a.y === b.y) g.rotation.z = 0; if (!c.axles) return;
      for (const w of c.axles) w.rotation.z -= (step * sign) / c.r; c.body.rotation.z = acc * 0.05 * Math.min(1, k * 8, (1 - k) * 8 + 0.4); c.body.position.y = Math.abs(Math.sin(d * 9)) * 0.012;
      if (this.v.calm || !this.on) return; const back = (-sign * c.L) * 0.34, x = g.position.x, z = g.position.z;
      for (const q of [-1, 1]) this.marks.put(`${e.it?.id}${q}`, (x + fx * back - fz * q * 0.28) * 4, 0.05, (z + fz * back + fx * q * 0.28) * 4, -fz * 0.75, fx * 0.75, (k < 0.42 || k > 0.74) && g.position.y > -0.05, this.v.t);
      if ((wait += step) > 0.09 && k < 0.95) { wait = 0; for (const q of [-1, 1]) { const m = Math.random; this.puff.add(x + fx * back * 1.35 - fz * q * 0.27, g.position.y + 0.1, z + fz * back * 1.35 + fx * q * 0.27, -fx * sign * (0.5 + m()) + (m() - 0.5), 0.5 + m() * 0.7, -fz * sign * (0.5 + m()) + (m() - 0.5), { col: m() < 0.5 ? '#F3E6CE' : '#DCCBB0', life: 0.6 + m() * 0.5, size: 0.24 + m() * 0.2, a: 0.62, g: 0.2, grow: 2 }); } }
    }, () => { if (e.run !== id) return; this.cars.set(e, 1); if (!this.v.calm && this.on) this.stop(e, sign, fx, fz); done?.(); });
  }
  /** 끼익 멈춘 자리: 먼지가 앞으로 훅, 낙엽 몇 장 */
  stop(e, sign, fx, fz) { const c = e.g.userData.car, p = e.g.position; if (!c) return; for (let i = 0; i < 10; i++) { const s = Math.random() - 0.5, m = Math.random; this.puff.add(p.x + fx * sign * c.L * 0.5 - fz * s, p.y + 0.08, p.z + fz * sign * c.L * 0.5 + fx * s, fx * sign * (0.8 + m()) - fz * s * 2, 0.4 + m() * 0.5, fz * sign * (0.8 + m()) + fx * s * 2, { col: '#EADCC2', life: 0.5 + m() * 0.4, size: 0.22, a: 0.55, g: 0.3, grow: 1.8 }); if (i < 3) this.bit.add(p.x + fx * sign * c.L * 0.5 - fz * s, p.y + 0.1, p.z + fz * sign * c.L * 0.5 + fx * s, fx * sign * 1.4 - fz * s * 3, 1.6 + m(), fz * sign * 1.4 + fx * s * 3, { col: ['#E9A93C', '#D9803A', '#9DBB4A'][i], life: 1.3, size: 0.24, a: 1, g: 2.4, grow: 0, spin: 5, drag: 1.2 }); } e.sway = 0.45 * sign; }
  step(dt, t) {
    if (!this.on) return; const v = this.v, H = v.st.canvas.height; for (const e of this.cars.keys()) { const c = e.g.userData.car; e.sway = (e.sway || 0) * Math.exp(-5 * dt); if (!c || Math.abs(e.sway) < 0.01) { if (c) c.body.rotation.z = 0; this.cars.delete(e); continue; } c.body.rotation.z = -e.sway * 0.09 * Math.cos((e.wob = (e.wob || 0) + dt) * 16); }
    if (!v.calm) { this.cloud.position.x = ((t * 0.55 + 9) % 40) - 20; this.cloud.position.z = Math.sin(t * 0.05) * 3; if ((this.puffs = (this.puffs || 0) - dt) < 0) { this.puffs = 0.32; for (const e of v.map.values()) if (e.it?.on && e.g.userData.car) { const c = e.g.userData.car, r = e.g.rotation.y, x = -Math.cos(r), z = Math.sin(r); this.puff.add(e.g.position.x + x * c.L * 0.52, e.g.position.y + 0.18, e.g.position.z + z * c.L * 0.52, x * 0.6, 0.5, z * 0.6, { col: '#F1ECE2', life: 0.8, size: 0.16, a: 0.5, g: -0.2, grow: 2 }); c.body.position.y = 0.012; } } }
    this.scene.userData.move?.(t, v.calm); this.cloud.visible = v.st.level < 2 && !v.calm && !this.scene.userData.open; this.puff.tick(dt, H); this.bit.tick(dt, H); this.marks.tick(t);
  }
}
