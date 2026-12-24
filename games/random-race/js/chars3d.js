// 캐릭터 24종을 입체로: 둥근 머리(얼굴 그림을 입힌 공) + 귀·뿔·갈기. 앞쪽은 +x
import { THREE } from '../../../hub/3d/stage.js';
import { CHARS, charOf, capColor, faceUrl } from './chars.js';

const ball = (r) => new THREE.SphereGeometry(r, 16, 12), cone = (r, h, n = 14) => new THREE.ConeGeometry(r, h, n);
// 여러 조각을 색까지 넣어 하나로(그리는 횟수를 줄여요)
function join(parts) {
  const P = [], N = [], C = [], c = new THREE.Color(), o = new THREE.Object3D();
  for (const [g, col, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx] of parts) {
    o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.set(sx, sy, sz); o.updateMatrix();
    const q = (g.index ? g.toNonIndexed() : g).clone().applyMatrix4(o.matrix); P.push(...q.attributes.position.array); N.push(...q.attributes.normal.array); c.set(col); for (let i = 0; i < q.attributes.position.count; i++) C.push(c.r, c.g, c.b);
  }
  const g = new THREE.BufferGeometry(); for (const [k, a] of [['position', P], ['normal', N], ['color', C]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, 3)); return g;
}
const two = (f) => [...f(1), ...f(-1)], PINK = '#FFB0B8', DARK = '#33201A';
const EARS = {
  long: (c) => two((s) => [[new THREE.CapsuleGeometry(0.22, 0.7, 6, 14), c, -0.05, 1.42, s * 0.42, s * 0.14, 0, 0.08], [new THREE.CapsuleGeometry(0.12, 0.55, 5, 10), PINK, 0.09, 1.42, s * 0.42, s * 0.14, 0, 0.08]]),
  round: (c) => two((s) => [[ball(0.38), c, 0, 0.8, s * 0.72], [ball(0.22), PINK, 0.24, 0.82, s * 0.74]]),
  big: (c) => two((s) => [[ball(0.54), c, -0.05, 0.5, s * 0.98, 0, 0, 0, 0.5, 1, 1], [ball(0.32), '#FFD9D0', 0.14, 0.5, s * 1.0, 0, 0, 0, 0.5, 1, 1]]),
  tri: (c) => two((s) => [[cone(0.36, 0.75), c, 0, 1.0, s * 0.56, s * 0.35, 0, 0, 0.6, 1, 1], [cone(0.2, 0.45), PINK, 0.15, 0.97, s * 0.56, s * 0.35, 0, 0, 0.6, 1, 1]]),
  top: (c) => [[ball(0.2), c, 0, 1.12, -0.16, 0.5, 0, 0, 0.8, 1.5, 0.8], [ball(0.24), c, 0, 1.18, 0.02, 0, 0, 0, 0.8, 1.6, 0.8], [ball(0.2), c, 0, 1.12, 0.2, -0.5, 0, 0, 0.8, 1.5, 0.8]],
  eye: (c) => two((s) => [[ball(0.42), c, 0.2, 0.8, s * 0.5], [ball(0.3), '#FFFFFF', 0.42, 0.88, s * 0.5], [ball(0.18), DARK, 0.62, 0.9, s * 0.5], [ball(0.06), '#FFFFFF', 0.78, 0.98, s * 0.46]]),
  spike: () => [0.5, 0.95, 1.45, 1.95, 2.45].map((a) => [cone(0.24, 0.5, 8), '#FFD23D', Math.cos(a) * 1.12, Math.sin(a) * 1.12, 0, 0, 0, a - Math.PI / 2, 1, 1, 0.5]),
  mane: () => Array.from({ length: 13 }, (_, i) => { const a = i / 13 * Math.PI * 2; return [ball(0.36), i % 2 ? '#C8642A' : '#DE7A34', -0.18, Math.sin(a) * 0.95, Math.cos(a) * 0.95]; }),
  wool: () => [...Array.from({ length: 9 }, (_, i) => { const a = i / 9 * Math.PI * 2; return [ball(0.34), '#FFFFFF', Math.cos(a) * 0.55 - 0.1, 0.82, Math.sin(a) * 0.68]; }), [ball(0.45), '#FFFFFF', -0.1, 0.95, 0], ...two((s) => [[ball(0.26), '#FFC9B0', 0, 0.35, s * 1.05, 0, 0, 0, 0.6, 0.6, 1.2]])],
  horn: (c) => two((s) => [[cone(0.17, 0.55), '#FFF0C8', 0, 1.12, s * 0.42, s * 0.5], [ball(0.28), c, 0, 0.62, s * 0.98, s * -0.3, 0, 0, 0.6, 0.6, 1.3]]),
  uni: (c) => [...two((s) => [[cone(0.26, 0.55), c, -0.05, 1.0, s * 0.52, s * 0.3, 0, 0, 0.6, 1, 1]]), [cone(0.17, 0.95), '#FFD23D', 0.42, 1.28, 0, 0, 0, -0.35], ...[0.7, 1.15, 1.6, 2.05, 2.5].map((a, i) => [ball(0.3), i % 2 ? '#FF8AD8' : '#C58BFF', Math.cos(a + 0.45) * 0.95, Math.sin(a + 0.45) * 0.95, 0])],
  drop: (c) => two((s) => [[ball(0.42), c, 0, 0.25, s * 1.0, s * -0.25, 0, 0, 0.55, 1.25, 0.6]]),
  ant: () => [[new THREE.CylinderGeometry(0.06, 0.06, 0.5, 8), DARK, 0, 1.2, 0], [ball(0.2), '#FF5A5A', 0, 1.5, 0], ...two((s) => [[new THREE.CylinderGeometry(0.24, 0.24, 0.2, 16), '#7E90A8', 0, 0.1, s * 1.02, Math.PI / 2]])],
  spout: () => [[ball(0.12), '#5AC8FF', 0, 1.1, 0], [ball(0.14), '#5AC8FF', 0, 1.32, 0], ...two((s) => [[ball(0.16), '#8ADCFF', 0, 1.5, s * 0.2], [ball(0.13), '#8ADCFF', 0, 1.46, s * 0.42]])],
  tuft: (c) => two((s) => [[cone(0.26, 0.6), c, 0.05, 1.0, s * 0.62, s * 0.6]]),
};
const skins = new Map(), earGeo = new Map();
function skin(id) {
  if (skins.has(id)) return skins.get(id);
  const W = 1024, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), base = CHARS[charOf(id)][1];
  g.fillStyle = base; g.fillRect(0, 0, W, H); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const lid = () => { g.fillStyle = capColor(id); g.fillRect(0, 372, W, H - 372); g.fillStyle = '#4A2418'; g.fillRect(0, 366, W, 12); }; lid();
  const m = new Image(); m.onload = () => { g.drawImage(m, W / 2 - 215, 52, 430, 370); lid(); t.needsUpdate = true; }; m.src = faceUrl(id); skins.set(id, t); return t;
}
const headGeo = new THREE.SphereGeometry(1, 30, 22);
export function makeRacer(id) {
  const o = new THREE.Mesh(headGeo, new THREE.MeshStandardMaterial({ map: skin(id), roughness: 0.4 })); o.castShadow = true;
  const k = charOf(id), [, face, kind, ear] = CHARS[k]; if (EARS[kind]) { if (!earGeo.has(k)) earGeo.set(k, join(EARS[kind](ear || face))); const e = new THREE.Mesh(earGeo.get(k), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 })); e.castShadow = true; o.add(e); }
  return o;
}
