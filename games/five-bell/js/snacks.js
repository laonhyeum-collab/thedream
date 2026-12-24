// 입체 간식 4가지. 조각을 하나로 합쳐서 간식 하나가 한 번에 그려져요.
import { THREE } from '../../../hub/3d/stage.js';
const C = (c) => new THREE.Color(c), M = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s));
/** [모양, 색 또는 (x,y,z)=>색, 위치] 목록을 하나로 */
function fuse(parts) {
  const P = [], N = [], K = [];
  for (const [geo, color, m] of parts) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone(), raw = g.attributes.position.clone();
    if (m) g.applyMatrix4(m);
    const p = g.attributes.position, n = g.attributes.normal, base = typeof color === 'function' ? null : C(color);
    for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); const c = base || color(raw.getX(i), raw.getY(i), raw.getZ(i)); K.push(c.r, c.g, c.b); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3));
  g.computeBoundingBox(); return g;
}
const bend = (g, fn) => { const p = g.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); fn(v); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; };

function donut() {
  const flat = (r, t, a, b) => { const g = new THREE.TorusGeometry(r, t, a, b); g.rotateX(-Math.PI / 2); return g; };
  const dough = C('#D9964E'), pale = C('#F3CF94');
  const parts = [[flat(0.5, 0.27, 22, 48), (x, y) => dough.clone().lerp(pale, Math.max(0, 1 - Math.abs(y + 0.02) * 9))]];
  // 아이싱: 위쪽만 덮고 가장자리가 물결로 흘러내려요
  const ic = new THREE.BufferGeometry(), P = [], I = [], A = 72, B = 14;
  for (let i = 0; i <= A; i++) { const a = (i / A) * Math.PI * 2, out = -0.12 - 0.2 * Math.sin(a * 7) - 0.12 * Math.sin(a * 4 + 1), inn = Math.PI + 0.1 + 0.16 * Math.sin(a * 5); for (let j = 0; j <= B; j++) { const v = out + (inn - out) * (j / B), e = Math.sin((j / B) * Math.PI), t = 0.27 + 0.05 * Math.min(1, e * 3.2); P.push(Math.cos(a) * (0.5 + t * Math.cos(v)), t * Math.sin(v), Math.sin(a) * (0.5 + t * Math.cos(v))); } }
  for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) { const a = i * (B + 1) + j, b = a + B + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  ic.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); ic.setIndex(I); ic.computeVertexNormals(); parts.push([ic, '#F0628F']);
  const cols = ['#FFF6DF', '#FFD23F', '#8CC63F', '#FF9A3C', '#FFFFFF'], cap = new THREE.CapsuleGeometry(0.022, 0.075, 3, 8);
  for (let i = 0; i < 34; i++) { const a = i * 2.399, v = Math.PI / 2 + Math.sin(i * 5.3) * 0.95, r = 0.5 + 0.33 * Math.cos(v); parts.push([cap, cols[i % 5], M(Math.cos(a) * r, 0.33 * Math.sin(v), Math.sin(a) * r, Math.PI / 2 + Math.cos(v) * Math.sin(a) * -0.8, i * 1.7, Math.cos(v) * Math.cos(a) * 0.4)]); }
  return fuse(parts);
}
function fish() {
  const s = new THREE.Shape(); s.moveTo(-0.86, 0.0); s.bezierCurveTo(-0.72, 0.42, -0.3, 0.52, 0.02, 0.46); s.bezierCurveTo(0.3, 0.4, 0.46, 0.26, 0.56, 0.13); s.bezierCurveTo(0.66, 0.26, 0.8, 0.38, 0.95, 0.4); s.bezierCurveTo(0.88, 0.2, 0.88, -0.16, 0.95, -0.36); s.bezierCurveTo(0.8, -0.34, 0.66, -0.24, 0.56, -0.11); s.bezierCurveTo(0.44, -0.28, 0.26, -0.42, 0, -0.46); s.bezierCurveTo(-0.34, -0.5, -0.74, -0.38, -0.86, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.09, bevelSegments: 6, curveSegments: 18 }), hi = C('#EDA84E'), lo = C('#A65E1F');
  const parts = [[g, (x, y, z) => lo.clone().lerp(hi, Math.min(1, Math.max(0, (z + 0.02) * 4.2)))]], top = 0.27, line = '#A9601F';
  const arc = (r, t = 0.022, len = 2.1) => new THREE.TorusGeometry(r, t, 7, 14, len);
  for (const [x, y] of [[-0.12, 0.2], [-0.12, -0.02], [-0.12, -0.24], [0.12, 0.13], [0.12, -0.1], [0.34, 0.04]]) parts.push([arc(0.125), line, M(x, y, top, 0, 0, -1.05)]);
  parts.push([arc(0.42, 0.026, 1.5), line, M(-0.72, 0, top, 0, 0, -0.75)]);
  for (const y of [0.12, 0.01, -0.1]) parts.push([new THREE.CapsuleGeometry(0.018, 0.15, 3, 7), line, M(0.77, y, top, 0, 0, Math.PI / 2 + y * 1.6)]);
  parts.push([new THREE.SphereGeometry(0.075, 18, 12), '#4A2812', M(-0.52, 0.11, top + 0.01, 0, 0, 0, [1, 1, 0.6])], [new THREE.SphereGeometry(0.024, 10, 8), '#FFFFFF', M(-0.54, 0.14, top + 0.05)]);
  parts.push([arc(0.09, 0.02, 1.7), line, M(-0.7, -0.08, top - 0.02, 0, 0, -2.3)]);
  const f = fuse(parts); f.rotateX(-Math.PI / 2); return f;
}
function songpyeon() {
  const hi = C('#A3C76B'), lo = C('#64913A');
  const body = bend(new THREE.SphereGeometry(1, 48, 28), (v) => { const r = v.x; v.x *= 0.82; v.z = v.z > 0 ? v.z * 0.3 : v.z * 0.62; v.y *= 0.4 * (1 - 0.12 * r * r); if (v.z > 0.1) v.y *= 1 - (v.z - 0.1) * 2.2; });
  const parts = [[body, (x, y) => lo.clone().lerp(hi, Math.min(1, Math.max(0, y * 2.4 + 0.45)))]];
  for (let i = 0; i < 9; i++) { const x = -0.6 + i * 0.15; parts.push([new THREE.SphereGeometry(0.095, 14, 10), hi, M(x, 0.03, 0.25 - x * x * 0.3, 0, 0, 0, [0.9, 1, 1.05])]); }
  const seed = new THREE.SphereGeometry(0.045, 10, 8); for (const [x, z, r] of [[-0.24, -0.12, 0.5], [0.06, -0.28, 1.4], [0.3, -0.06, -0.5], [-0.02, 0.0, 2.4], [0.42, -0.24, 0.9]]) parts.push([seed, '#FFF7DC', M(x, 0.41 - x * x * 0.32 - z * z * 0.42, z, 0, r, 0, [1.4, 0.55, 0.8])]);
  return fuse(parts);
}
function pudding() {
  const L = (pts) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 48), hi = C('#FFE08A'), lo = C('#F3B93C');
  const body = L([[0, 0], [0.58, 0], [0.63, 0.05], [0.62, 0.13], [0.47, 0.66], [0.42, 0.73], [0.3, 0.76], [0, 0.76]]);
  const caramel = L([[0.0, 0.8], [0.3, 0.805], [0.43, 0.77], [0.5, 0.69], [0.525, 0.56], [0.5, 0.5]]); bend(caramel, (v) => { const a = Math.atan2(v.z, v.x), drip = Math.max(0, Math.sin(a * 6 + 0.6)) * 0.2 + Math.max(0, Math.sin(a * 3 + 2)) * 0.09; if (v.y < 0.7) { const d = drip * ((0.7 - v.y) / 0.2); v.y -= d; const k = 1 + d * 0.27 / 0.5; v.x *= k; v.z *= k; } });
  const parts = [[new THREE.CylinderGeometry(0.74, 0.62, 0.07, 48), '#FFF6E2', M(0, -0.035)], [body, (x, y) => lo.clone().lerp(hi, y * 1.2)], [caramel, '#8A3F16']];
  for (const [y, r] of [[0.85, 0.2], [0.96, 0.14], [1.05, 0.07]]) parts.push([new THREE.TorusGeometry(r * 0.62, r * 0.5, 12, 24), '#FFFDF4', M(0, y, 0, Math.PI / 2)], [new THREE.SphereGeometry(r * 0.75, 16, 12), '#FFFDF4', M(0, y, 0)]);
  parts.push([new THREE.SphereGeometry(0.12, 20, 14), '#DB2F33', M(0, 1.17, 0)]);
  const g = fuse(parts); g.translate(0, 0.07, 0); return g;
}
const make = { donut, fish, songpyeon, pudding }, geo = {};
const gloss = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.3, side: THREE.DoubleSide });
const SIZE = { donut: 0.98, fish: 0.82, songpyeon: 1.0, pudding: 0.86 }, LEAN = { donut: 0.42, fish: 0.3, songpyeon: 0.22, pudding: 0 }, LIFT = { donut: 0.36, fish: 0.16, songpyeon: 0.34, pudding: 0 };
/** 간식 하나. 바닥이 y=0 이고 카메라 쪽으로 살짝 기울어 있어요. */
export function snack(kind, s = 1) {
  geo[kind] ||= make[kind](); const g = new THREE.Group(), m = new THREE.Mesh(geo[kind], gloss), k = SIZE[kind];
  m.castShadow = m.receiveShadow = true; m.scale.setScalar(k); m.rotation.x = LEAN[kind]; m.position.y = LIFT[kind]; g.add(m); g.scale.setScalar(s); return g;
}
// 카드 위 자리(카드 2.3 × 3.1) — [x, z, 크기]
export const SPOT = {
  1: [[0, 0, 1]],
  2: [[-0.4, -0.72, 0.8], [0.4, 0.72, 0.8]],
  3: [[-0.52, -0.92, 0.66], [0, 0, 0.66], [0.52, 0.92, 0.66]],
  4: [[-0.53, -0.76, 0.62], [0.53, -0.76, 0.62], [-0.53, 0.76, 0.62], [0.53, 0.76, 0.62]],
  5: [[-0.6, -0.98, 0.54], [0.6, -0.98, 0.54], [0, 0, 0.54], [-0.6, 0.98, 0.54], [0.6, 0.98, 0.54]],
};
