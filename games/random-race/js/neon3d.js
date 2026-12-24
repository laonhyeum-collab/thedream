// 밤 풍경과 빛 효과(입체): 별·달·불빛 점·빛 꼬리·불꽃놀이·충격파·조명탑·네온 간판
import { THREE, Many, mat, mesh, paint, rbox, rng } from '../../../hub/3d/stage.js';

export const NEON = ['#22E6FF', '#FF3DA5', '#FFD23D', '#7CFF8A', '#B98CFF', '#FF8A3D'];
export const glowMat = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
const add = { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false };
let soft; const softTex = () => (soft ||= paint(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.25, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }));

// 불빛 점 한 덩어리
export class Lights {
  constructor(S, n, size, { fog = true } = {}) {
    this.n = n; this.pos = new Float32Array(n * 3).fill(-999); this.col = new Float32Array(n * 3); const g = (this.g = new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(this.col, 3));
    this.o = new THREE.Points(g, new THREE.PointsMaterial({ size, map: softTex().clone(), vertexColors: true, fog, ...add })); this.o.frustumCulled = false; this.c = new THREE.Color(); S.add(this.o);
  }
  set(i, x, y, z, col, k = 1) { this.pos.set([x, y, z], i * 3); if (col !== undefined) { this.c.set(col); this.col.set([this.c.r * k, this.c.g * k, this.c.b * k], i * 3); } }
  push() { this.g.attributes.position.needsUpdate = true; this.g.attributes.color.needsUpdate = true; }
}
// 튀는 불꽃(빛나는 알갱이)
export class Sparks extends Lights {
  constructor(S, n, size) { super(S, n, size); this.p = Array.from({ length: n }, () => ({ l: 0 })); this.i = 0; }
  burst(x, y, z, { n = 16, colors = ['#FFE45C'], power = 7, up = 4, life = 0.8, g = 9 } = {}) {
    for (let k = 0; k < n; k++) { const a = Math.random() * 6.283, b = Math.acos(2 * Math.random() - 1), v = power * (0.35 + Math.random() * 0.65), i = (this.i = (this.i + 1) % this.n), l = life * (0.6 + Math.random() * 0.5); this.p[i] = { x, y, z, vx: Math.sin(b) * Math.cos(a) * v, vy: Math.cos(b) * v + up, vz: Math.sin(b) * Math.sin(a) * v, l, L: l, g, c: colors[k % colors.length] }; }
  }
  move(dt) { this.p.forEach((q, i) => { if (q.l <= 0) return; q.l -= dt; q.vy -= q.g * dt; q.x += q.vx * dt; q.y = Math.max(0.05, q.y + q.vy * dt); q.z += q.vz * dt; if (q.l > 0) this.set(i, q.x, q.y, q.z, q.c, Math.min(1, (q.l / q.L) * 1.6)); else this.set(i, 0, -999, 0); }); this.push(); }
}
// 달린 자리에 남는 빛 꼬리(모두 한 번에 그려요)
export class Trails {
  constructor(S, colors, { len = 16, low = 0.15, high = 1.1 } = {}) {
    const n = colors.length; this.len = len; this.low = low; this.high = high; this.h = colors.map(() => []); this.c = colors.map((c) => new THREE.Color(c)); this.t = 0; this.pos = new Float32Array(n * len * 6); this.col = new Float32Array(n * len * 6); const id = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < len - 1; j++) { const a = (i * len + j) * 2; id.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const g = (this.g = new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(this.col, 3)); g.setIndex(id); this.o = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, ...add })); this.o.frustumCulled = false; S.add(this.o);
  }
  move(dt, at, power) {   // at(i) → 지금 자리, power(i) → 밝기
    this.t += dt; const keep = this.t > 0.035; if (keep) this.t = 0;
    this.h.forEach((h, i) => { const p = at(i), k = power(i); if (!h.length || Math.hypot(h[0][0] - p[0], h[0][2] - p[2]) > 8) { h.length = 0; h.push([...p], [...p]); } else if (keep) { h.splice(1, 0, [...h[0]]); if (h.length > this.len) h.pop(); } h[0] = [...p];
      for (let j = 0; j < this.len; j++) { const q = h[Math.min(j, h.length - 1)], a = (i * this.len + j) * 6, f = k * (1 - j / (this.len - 1)) ** 1.5, c = this.c[i]; this.pos.set([q[0], q[1] + this.low, q[2], q[0], q[1] + this.high, q[2]], a); this.col.set([c.r * f, c.g * f, c.b * f, c.r * f * 0.35, c.g * f * 0.35, c.b * f * 0.35], a); } });
    this.g.attributes.position.needsUpdate = this.g.attributes.color.needsUpdate = true;
  }
}
// 바닥에 퍼지는 충격파
export class Rings {
  constructor(S, n = 10) { this.r = Array.from({ length: n }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.82, 1, 48), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, ...add })); m.rotation.x = -Math.PI / 2; m.visible = false; S.add(m); return { m, l: 0 }; }); this.i = 0; }
  add(x, z, size, color, life = 0.6) { const q = this.r[(this.i = (this.i + 1) % this.r.length)]; Object.assign(q, { l: life, L: life, size }); q.m.position.set(x, 0.15, z); q.m.material.color.set(color); q.m.visible = true; }
  move(dt) { for (const q of this.r) if (q.l > 0) { q.l -= dt; const k = 1 - Math.max(0, q.l) / q.L; q.m.scale.setScalar(0.3 + q.size * (1 - (1 - k) ** 3)); q.m.material.opacity = 1 - k; q.m.visible = q.l > 0; } }
}
// 불꽃놀이
export class Fireworks {
  constructor(S, places) { this.s = new Sparks(S, 420, 2.2); this.places = places; this.next = 1; }
  move(dt, on = true) { this.next -= dt; if (on && this.next <= 0) { this.next = 0.9 + Math.random() * 1.1; const [x, y, z] = this.places[Math.floor(Math.random() * this.places.length)], c = NEON[Math.floor(Math.random() * 5)]; this.s.burst(x + Math.random() * 16 - 8, y + Math.random() * 8, z, { n: 60, colors: [c, c, '#FFFFFF'], power: 13, up: 1.5, life: 1.7, g: 5 }); } this.s.move(dt); }
}
// 밤하늘·달·별·먼 산
export function nightSky(st, { top, mid, low, ground, hills, seed = 3, moon = [70, 62, -130] }) {
  const S = st.S, r = rng(seed); S.background = paint(4, 512, (c) => { const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, top); g.addColorStop(0.42, mid); g.addColorStop(0.62, low); g.addColorStop(1, low); c.fillStyle = g; c.fillRect(0, 0, 4, 512); }); S.fog = new THREE.Fog(low, 60, 230);
  st.hemi.color.set(0xE4DBFF); st.hemi.groundColor.set(0x8A6BB8); st.hemi.intensity = 1.9; st.sun.color.set(0xFFF2DC); st.sun.intensity = 2;
  const gd = mesh(new THREE.CircleGeometry(260, 48), mat(ground, { roughness: 1 }), 0, -0.05, 0); gd.rotation.x = -Math.PI / 2; gd.castShadow = false; S.add(gd);
  const stars = new Lights(S, 420, 1.5, { fog: false }); for (let i = 0; i < 420; i++) { const a = r() * 6.283, e = 0.12 + r() * 1.2, d = 190; stars.set(i, Math.cos(a) * Math.cos(e) * d, Math.sin(e) * d, Math.sin(a) * Math.cos(e) * d, ['#FFFFFF', '#BFE4FF', '#FFE9A8', '#FFD6F4'][i % 4], 0.35 + r() * 0.65); } stars.push();
  const m = new THREE.Mesh(new THREE.SphereGeometry(9, 28, 20), new THREE.MeshBasicMaterial({ color: 0xFFF3C8, fog: false })); m.position.set(...moon); S.add(m); const halo = new Lights(S, 1, 70, { fog: false }); halo.set(0, ...moon, '#FFD98A', 0.5); halo.push();
  const hs = new Many(S, new THREE.SphereGeometry(1, 28, 16), mat(0xffffff, { roughness: 1 }), 16, false); for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283, d = 150 + r() * 20; hs.set(i, Math.cos(a) * d, -2, Math.sin(a) * d, 0, 0, 0, 22 + r() * 12, 9 + r() * 10, 22 + r() * 12); hs.color(i, hills[i % hills.length]); }
}
// 낮·노을 하늘: 해·구름·먼 산
export function daySky(st, { top, mid, low, ground, hills, cloud = 0xffffff, sun = '#FFF6C8', at = [70, 62, -130], hemi = 0xffffff, under = 0xE8D9B0, light = 0xFFF2DC, seed = 3, size = 9 }) {
  const S = st.S, r = rng(seed); S.background = paint(4, 512, (c) => { const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, top); g.addColorStop(0.42, mid); g.addColorStop(0.62, low); g.addColorStop(1, low); c.fillStyle = g; c.fillRect(0, 0, 4, 512); }); S.fog = new THREE.Fog(low, 80, 260);
  st.hemi.color.set(hemi); st.hemi.groundColor.set(under); st.hemi.intensity = 1.9; st.sun.color.set(light); st.sun.intensity = 2.2;
  const gd = mesh(new THREE.CircleGeometry(260, 48), mat(ground, { roughness: 1 }), 0, -0.05, 0); gd.rotation.x = -Math.PI / 2; gd.castShadow = false; S.add(gd);
  const m = new THREE.Mesh(new THREE.SphereGeometry(size, 28, 20), new THREE.MeshBasicMaterial({ color: sun, fog: false })); m.position.set(...at); S.add(m);
  const hs = new Many(S, new THREE.SphereGeometry(1, 28, 16), mat(0xffffff, { roughness: 1 }), 16, false); for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283, d = 150 + r() * 20; hs.set(i, Math.cos(a) * d, -2, Math.sin(a) * d, 0, 0, 0, 22 + r() * 12, 9 + r() * 10, 22 + r() * 12); hs.color(i, hills[i % hills.length]); }
  const cl = new Many(S, new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ color: cloud, fog: false }), 80, false); for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283 + r() * 0.2, y = 34 + r() * 40, d = 165, k = 0.7 + r() * 0.7; for (let j = 0; j < 5; j++) { const b = a + (j - 2) * 0.045 * k, s = [4, 6, 7.5, 5.5, 3.6][j] * k; cl.set(i * 5 + j, Math.cos(b) * d, y + s * 0.3, Math.sin(b) * d, 0, 0, 0, s, s * 0.62, s); } }
}
// 조명탑: 기둥 + 밝은 판 + 아래로 비추는 빛줄기
export function lightTower(S, x, z, h, toX, toZ, color = '#FFF3C8') {
  S.add(mesh(new THREE.CylinderGeometry(0.22, 0.36, h, 10), mat(0x4B3F86), x, h / 2, z)); const p = new THREE.Group(); p.position.set(x, h, z); p.lookAt(toX, 0, toZ); p.add(mesh(rbox(4.4, 2.6, 0.4, 0.2), mat(0x2A2358), 0, 0, 0));
  for (let i = 0; i < 6; i++) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.55, 18), glowMat(color)); d.position.set(-1.35 + (i % 3) * 1.35, i < 3 ? 0.6 : -0.6, 0.23); p.add(d); } S.add(p);
  const from = new THREE.Vector3(x, h, z), to = new THREE.Vector3(toX, 0, toZ), L = from.distanceTo(to), g = new THREE.CylinderGeometry(1.2, 7, L, 28, 1, true); g.rotateX(-Math.PI / 2); g.translate(0, 0, L / 2); const c = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, opacity: 0.045, side: THREE.DoubleSide, fog: false, ...add })); c.position.copy(from); c.lookAt(to); S.add(c);
}
// 네온 간판(짙은 바탕 + 빛나는 글자)
export function neonSign(txt, w, h, color, { tall = false, back = '#2A120C', board = 0x7A3A1E } = {}) {
  const t = paint(Math.round(w * 72), Math.round(h * 72), (c, W, H) => { c.fillStyle = back; c.fillRect(0, 0, W, H); c.strokeStyle = color; c.lineWidth = 10; c.shadowColor = color; c.shadowBlur = 26; c.beginPath(); c.roundRect(12, 12, W - 24, H - 24, 22); c.stroke(); c.stroke(); c.fillStyle = '#FFFFFF'; c.textAlign = 'center'; c.textBaseline = 'middle'; const L = tall ? [...txt] : [txt]; let f = tall ? Math.min(W * 0.68, (H * 0.86) / L.length) : H * 0.62; c.font = `${f}px Jua, sans-serif`; while (Math.max(...L.map((s) => c.measureText(s).width)) > W * 0.86) { f *= 0.94; c.font = `${f}px Jua, sans-serif`; } L.forEach((s, i) => c.fillText(s, W / 2, H / 2 + (i - (L.length - 1) / 2) * f * 1.12 + f * 0.05)); });
  const g = new THREE.Group(), face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t })); face.position.z = 0.14; g.add(mesh(rbox(w + 0.25, h + 0.25, 0.2, 0.14), mat(board)), face); return g;
}
