// 🎮 게임들이 같이 쓰는 3D 무대 — 화면 맞추기 · 느린 기기 자동 조절 · 바깥 풍경 · 관중 · 반짝이 · 색종이 · 그림표
import * as THREE from '../../games/entry-playground/vendor/three/three.module.min.js';
export { THREE };
export const lerp = (a, b, v) => a + (b - a) * v;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, metalness: 0, ...o });
export const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
export function rng(seed = 1) { let q = (seed * 7919) % 2147483647 || 1; return () => ((q = (q * 16807) % 2147483647) - 1) / 2147483646; }
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export function hasWebGL() { try { const g = document.createElement('canvas').getContext('webgl2'); if (!g) return false; g.getExtension('WEBGL_lose_context')?.loseContext(); return true; } catch { return false; } }

// 둥근 상자
export function rbox(w, h, d, r = 0.12) {
  const s = new THREE.Shape(), b = Math.min(r * 0.7, d * 0.3), x = w / 2 - r, y = h / 2 - r, q = r - b;
  s.absarc(x, y, q, 0, Math.PI / 2); s.absarc(-x, y, q, Math.PI / 2, Math.PI); s.absarc(-x, -y, q, Math.PI, Math.PI * 1.5); s.absarc(x, -y, q, Math.PI * 1.5, Math.PI * 2);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - b * 2, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 5 }); g.translate(0, 0, -d / 2 + b); return g;
}
// 캔버스에 그린 그림을 천에 입히기
export function paint(w, h, fn) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); let txt = ''; x.fillText = (s, ...a) => { txt += s; CanvasRenderingContext2D.prototype.fillText.call(x, s, ...a); };
  fn(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (txt && document.fonts && !document.fonts.check('40px Jua', txt)) document.fonts.load('40px Jua', txt).then((f) => { if (f.length) { x.clearRect(0, 0, w, h); fn(x, w, h); t.needsUpdate = true; } }).catch(() => {});   // 글꼴이 늦게 오면 다시 그려요
  return t;
}
export function board(str, { w = 3, h = 0.9, bg = '#FFF8EC', fg = '#4A3426', edge = 0x4A3426, post = 0 } = {}) {
  const t = paint(Math.round(w * 128), Math.round(h * 128), (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; const L = str.split('\n'); let f = (H * 0.68) / L.length; const set = () => { c.font = `${f}px Jua, sans-serif`; }; set(); while (Math.max(...L.map((l) => c.measureText(l).width)) > W * 0.9) { f *= 0.94; set(); } L.forEach((l, i) => c.fillText(l, W / 2, H / 2 + (i - (L.length - 1) / 2) * f * 1.2 + f * 0.05)); });
  const g = new THREE.Group(), p = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t }), 0, 0, 0.09); p.castShadow = false; g.add(mesh(rbox(w + 0.2, h + 0.2, 0.16, 0.12), mat(edge)), p);
  if (post) for (const x of w > 1.6 ? [-w * 0.34, w * 0.34] : [0]) g.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, post, 10), mat(0x9A6B3E), x, -h / 2 - post / 2, 0)); return g;
}
// 언제나 앞을 보는 이름·번호표
export function tag(str, bg = '#FFF8EC', fg = '#4A3426', size = 1) {
  const c0 = document.createElement('canvas').getContext('2d'); c0.font = '64px Jua, sans-serif'; const W = Math.max(96, Math.ceil(c0.measureText(str).width) + 44);
  const t = paint(W, 96, (c) => { c.fillStyle = bg; c.strokeStyle = '#4A3426'; c.lineWidth = 7; c.beginPath(); c.roundRect(5, 5, W - 10, 86, 36); c.fill(); c.stroke(); c.fillStyle = fg; c.font = '64px Jua, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(str, W / 2, 52); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthWrite: false })); s.scale.set((W / 96) * size, size, 1); return s;
}
export function icon(ch, size = 1) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: paint(128, 128, (c) => { c.font = '100px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ch, 64, 70); }), depthWrite: false })); s.scale.setScalar(size); return s; }

// 무대: 화면·빛·카메라. step(dt, t) 안에서 움직이고, 느리면 스스로 가볍게 그려요
export class Stage {
  constructor(canvas, { top = '#8FD0EE', bottom = '#FFF3D6', fog = [45, 130], sun = [18, 30, 20], area = 30, fov = 45, hemi = 1.8, sunPower = 2.1, sky = 0xffffff, floor = 0xF0D9B0 } = {}) {
    this.canvas = canvas; const R = (this.R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }));
    this.level = 0; this.slow = 0; this.shadowSize = 2048; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
    const S = (this.S = new THREE.Scene()); S.background = paint(4, 512, (c) => { const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, top); g.addColorStop(0.6, bottom); g.addColorStop(1, bottom); c.fillStyle = g; c.fillRect(0, 0, 4, 512); });
    if (fog) S.fog = new THREE.Fog(bottom, ...fog); this.hemi = new THREE.HemisphereLight(sky, floor, hemi); S.add(this.hemi);
    const L = (this.sun = new THREE.DirectionalLight(0xFFF0D8, sunPower)); this.off = new THREE.Vector3(...sun); L.castShadow = true; L.shadow.mapSize.set(2048, 2048); Object.assign(L.shadow.camera, { left: -area, right: area, top: area, bottom: -area, near: 1, far: this.off.length() * 2.4 }); L.shadow.bias = -0.0005; L.shadow.normalBias = 0.05; S.add(L, L.target); this.aim(0, 0);
    this.cam = new THREE.PerspectiveCamera(fov, 2, 0.1, 400); this.fov = fov; this.shake = 0; this.look = new THREE.Vector3(); this.fit();
    this.ro = new ResizeObserver(() => this.fit()); this.ro.observe(canvas);
  }
  ratio() { return Math.min(devicePixelRatio || 1, [1.75, 1.25, 1, 0.75][this.level]); }
  fit() { const w = this.canvas.clientWidth || 640, h = this.canvas.clientHeight || 360; this.R.setPixelRatio(this.ratio()); this.R.setSize(w, h, false); this.cam.aspect = w / h; this.cam.fov = w / h < 1.2 ? Math.min(74, this.fov * 1.35) : this.fov; this.baseFov = this.cam.fov; this.cam.updateProjectionMatrix(); if (this.on) this.R.render(this.S, this.cam); }   // 크기를 바꾸면 화면이 지워지니 바로 다시 그려요
  aim(x, z) { this.sun.target.position.set(x, 0, z); this.sun.position.copy(this.sun.target.position).add(this.off); }   // 그림자가 카메라를 따라오게
  cameraTo(p, l, k, dt) { const c = this.cam; if (!k || !this.placed) { c.position.copy(p); this.look.copy(l); this.placed = true; } else { const v = 1 - Math.exp(-k * dt); c.position.lerp(p, v); this.look.lerp(l, v); } c.lookAt(this.look); if (this.shake > 0.01 && !calm) { c.position.x += (Math.random() - 0.5) * this.shake; c.position.y += (Math.random() - 0.5) * this.shake; } this.shake *= Math.exp(-7 * dt); }
  zoom(f, dt) { const v = damp(this.cam.fov, this.baseFov * f, 5, dt); if (Math.abs(v - this.cam.fov) > 0.02) { this.cam.fov = v; this.cam.updateProjectionMatrix(); } }
  render(raw = 0.016) {   // raw: 진짜로 흐른 시간(초)
    this.on = true; this.R.render(this.S, this.cam); if (raw > 0.2 || document.hidden) return; this.slow = raw > 0.034 ? this.slow + raw : Math.max(0, this.slow - raw * 0.5);
    if (this.slow > 1.6 && this.level < 3) { this.level++; this.slow = 0; if (this.level === 2) { this.sun.shadow.mapSize.set(1024, 1024); this.sun.shadow.map?.dispose(); this.sun.shadow.map = null; } if (this.level === 3) { this.R.shadowMap.enabled = false; this.sun.castShadow = false; this.S.traverse((o) => { if (o.material) [].concat(o.material).forEach((m) => { m.needsUpdate = true; }); }); } this.fit(); }
  }
  clear() { const keep = new Set([this.hemi, this.sun, this.sun.target]); for (const o of [...this.S.children]) if (!keep.has(o)) { this.S.remove(o); o.traverse((m) => { m.geometry?.dispose(); if (m.material) [].concat(m.material).forEach((q) => { q.map?.dispose(); q.dispose(); }); m.dispose?.(); }); } this.placed = false; }
}
// 같은 모양 여러 개를 한 번에
export class Many {
  constructor(S, geo, m, n, shadow = true) { this.o = new THREE.InstancedMesh(geo, m, n); this.o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.o.castShadow = shadow; this.o.receiveShadow = shadow; this.o.frustumCulled = false; this.d = new THREE.Object3D(); this.c = new THREE.Color(); S.add(this.o); }
  set(i, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) { const d = this.d; d.position.set(x, y, z); d.rotation.set(rx, ry, rz); d.scale.set(sx, sy, sz); d.updateMatrix(); this.o.setMatrixAt(i, d.matrix); this.o.instanceMatrix.needsUpdate = true; }
  mat(i, m) { this.o.setMatrixAt(i, m); this.o.instanceMatrix.needsUpdate = true; }
  color(i, c) { this.o.setColorAt(i, this.c.set(c)); this.o.instanceColor.needsUpdate = true; }
}
// 풍경: 잔디 · 언덕 · 나무 · 구름. free(x, z)=true 인 곳에만 나무를 심어요
export function outdoors(S, { ground = 0x9CCB6B, seed = 3, trees = 46, spread = 60, near = 16, cx = 0, cz = 0, free = () => true, snow = false } = {}) {
  const r = rng(seed), gd = mesh(new THREE.CircleGeometry(260, 48), mat(ground, { roughness: 1 }), cx, -0.05, cz); gd.rotation.x = -Math.PI / 2; gd.castShadow = false; S.add(gd);
  const hs = new Many(S, new THREE.SphereGeometry(1, 28, 16), mat(0xffffff, { roughness: 1 }), 16, false); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2 + r() * 0.2, d = spread * 1.75 + r() * 22; hs.set(i, cx + Math.cos(a) * d, -2, cz + Math.sin(a) * d, 0, 0, 0, 20 + r() * 12, 9 + r() * 11, 20 + r() * 12); hs.color(i, snow ? [0xF4F8FA, 0xE6EEF2, 0xFFFFFF][i % 3] : [0x8CC261, 0xA9D47C, 0x7FB65A][i % 3]); }
  const tr = new Many(S, new THREE.CylinderGeometry(0.22, 0.34, 2, 8), mat(0x9A6B3E), trees), lf = new Many(S, new THREE.IcosahedronGeometry(1, 2), mat(0xffffff, { roughness: 0.9 }), trees * 4);
  for (let i = 0; i < trees; i++) { let x, z, k = 0; do { const a = r() * Math.PI * 2, d = near + r() * (spread - near); x = cx + Math.cos(a) * d; z = cz + Math.sin(a) * d; } while (!free(x, z) && ++k < 60); const s = k >= 60 ? 0.001 : 0.9 + r() * 0.8; tr.set(i, x, s, z, 0, 0, 0, s); const c = snow ? [0xF7FAFB, 0xDDE9E2, 0xCFE0D4][i % 3] : [0x5DA653, 0x76B85C, 0x4E9A57][i % 3]; [[0, 2.9, 0, 1.45], [-0.8, 2.35, 0.3, 1], [0.85, 2.45, 0.1, 1.05], [0.1, 3.8, 0, 0.95]].forEach(([a, b, d, q], j) => { lf.set(i * 4 + j, x + a * s, b * s, z + d * s, r() * 3, r() * 3, 0, q * s); lf.color(i * 4 + j, c); }); }
  const cw = new Many(S, new THREE.SphereGeometry(1, 18, 12), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), 40, false); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + r(), d = 120 + r() * 40, x = cx + Math.cos(a) * d, y = 36 + r() * 22, z = cz + Math.sin(a) * d; [[0, 0, 5], [5, -0.6, 3.6], [-5, -0.8, 3.4], [2, 2.2, 3.4]].forEach(([p, q, s], j) => cw.set(i * 4 + j, x + p * -Math.sin(a), y + q, z + p * Math.cos(a), 0, 0, 0, s, s * 0.75, s)); }
}
// 관중석: 줄마다 앉아서 통통 뛰어요
export class Crowd {
  constructor(S, seats) { const n = (this.n = seats.length); this.s = seats; this.b = new Many(S, new THREE.CapsuleGeometry(0.34, 0.5, 4, 10), mat(0xffffff), n, false); this.h = new Many(S, new THREE.SphereGeometry(0.33, 14, 10), mat(0xffffff), n, false); this.q = new Many(S, new THREE.SphereGeometry(0.36, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.52), mat(0xffffff), n, false); const r = rng(9), C = [0xE0573F, 0xF2B33D, 0x3E9B5F, 0xF08AA0, 0xFFF3DC, 0xC9792A, 0x3FA59B], H = [0x231E1F, 0x33261F, 0x46302A]; seats.forEach((_, i) => { this.b.color(i, C[Math.floor(r() * 7)]); this.h.color(i, [0xFCE2CC, 0xF5CDA8][i % 2]); this.q.color(i, H[Math.floor(r() * 3)]); }); this.move(0, 0); }
  move(t, joy = 0.3) { for (let i = 0; i < this.n; i++) { const [x, y, z, ry = 0] = this.s[i], j = Math.max(0, Math.sin(t * (5 + (i % 5) * 0.4) + i * 1.7)) * joy; this.b.set(i, x, y + 0.5 + j, z, 0, ry); this.h.set(i, x, y + 1.24 + j, z, 0, ry); this.q.set(i, x, y + 1.29 + j, z, -0.25 * Math.cos(ry), ry, 0); } }
}
// 알갱이(먼지·물방울·별) 한 덩어리
export class Bits {
  constructor(S, n = 160, geo = new THREE.IcosahedronGeometry(1, 1)) { this.m = new Many(S, geo, mat(0xffffff, { roughness: 0.8 }), n, false); this.p = Array.from({ length: n }, () => ({ l: 0 })); this.i = 0; for (let i = 0; i < n; i++) { this.m.set(i, 0, -99, 0, 0, 0, 0, 0.001); this.m.color(i, 0xffffff); } }
  add(x, y, z, { n = 8, color = 0xffffff, power = 4, up = 4, size = 0.18, life = 0.8, g = 12 } = {}) { for (let k = 0; k < n; k++) { const i = (this.i = (this.i + 1) % this.p.length), a = Math.random() * 6.28, v = Math.random() * power; Object.assign(this.p[i], { x, y, z, vx: Math.cos(a) * v, vy: up * (0.5 + Math.random() * 0.7), vz: Math.sin(a) * v, l: life * (0.7 + Math.random() * 0.5), L: life, s: size * (0.6 + Math.random() * 0.8), g }); this.m.color(i, Array.isArray(color) ? color[k % color.length] : color); } }
  move(dt) { this.p.forEach((q, i) => { if (q.l <= 0) return; q.l -= dt; q.vy -= q.g * dt; q.x += q.vx * dt; q.y = Math.max(0.05, q.y + q.vy * dt); q.z += q.vz * dt; const s = q.l > 0 ? q.s * Math.min(1, (q.l / q.L) * 2) : 0.0001; this.m.set(i, q.x, q.l > 0 ? q.y : -99, q.z, q.l * 9, q.l * 7, 0, s); }); }
}
export class Confetti {
  constructor(S, n = 260) { this.m = new Many(S, new THREE.PlaneGeometry(0.42, 0.26), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.6 }), n, false); this.n = n; this.on = false; const r = rng(4), C = [0xE0573F, 0xF2B33D, 0x3E9B5F, 0xF08AA0, 0xFFF8EC]; this.p = Array.from({ length: n }, (_, i) => { this.m.color(i, C[i % 5]); return [r() - 0.5, r(), r() - 0.5, 1.5 + r() * 2, r() * 6]; }); this.hide(); }
  hide() { this.on = false; for (let i = 0; i < this.n; i++) this.m.set(i, 0, -99, 0, 0, 0, 0, 0.001); }
  start(x, y, z, w = 26, t = 0) { this.sc = Math.min(1, w / 16); this.on = true; this.at = [x, y, z, w]; this.t0 = t; }
  move(t) { if (!this.on) return; const [x, y, z, w] = this.at; this.p.forEach(([a, b, c, v, q], i) => { const h = (b * 14 + (t - this.t0) * v) % 14; this.m.set(i, x + a * w + Math.sin(t * 2 + q) * 0.5, y + 13 - h, z + c * w * 0.7, t * 3 + q, t * 2 + q, q, this.sc); }); }
}
export function balloons(S, list) { const m = new Many(S, new THREE.SphereGeometry(1, 20, 16), mat(0xffffff, { roughness: 0.25 }), list.length), C = [0xE0573F, 0xF2B33D, 0x3E9B5F, 0xF08AA0]; list.forEach(([x, y, z, s = 0.7], i) => { m.set(i, x, y, z, 0, 0, 0, s, s * 1.15, s); m.color(i, C[i % 4]); }); return m; }
