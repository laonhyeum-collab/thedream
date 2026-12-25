// 가게마다 다른 음식 모양과 조리대(어묵 냄비 · 핫초코 자리). view3d.js 가 써요.
import { THREE, Many, rbox, mat, mesh } from '../../../hub/3d/stage.js';
import { parseLength } from './shops2.js';

/** 색이 다른 여러 조각을 한 덩어리로 (조각마다 꼭짓점 색) */
function fuse(parts) {
  const pos = [], nor = [], col = [];
  for (const [geo, color] of parts) {
    const g = geo.index ? geo.toNonIndexed() : geo, c = new THREE.Color(color), p = g.attributes.position, n = g.attributes.normal;
    pos.push(...p.array); nor.push(...n.array); for (let i = 0; i < p.count; i++) col.push(c.r, c.g, c.b);
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return out;
}
/** 지그재그로 접어 꼬치에 꿴 어묵 */
function skewer() {
  const N = 90, W = 0.42, T = 0.05, top = [], bot = [];
  for (let i = 0; i <= N; i++) { const u = i / N, x = -0.5 + u * 0.82, y = Math.sin(u * Math.PI * 7) * 0.13, s = Math.cos(u * Math.PI * 7) * 1.6, l = Math.hypot(1, s); top.push([x - (s / l) * T, y + (1 / l) * T]); bot.push([x + (s / l) * T, y - (1 / l) * T]); }
  const sh = new THREE.Shape(); [...top, ...bot.reverse()].forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
  const cake = new THREE.ExtrudeGeometry(sh, { depth: W, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2, curveSegments: 1 }); cake.translate(0, 0, -W / 2);
  const stick = new THREE.CylinderGeometry(0.03, 0.03, 1.25, 10); stick.rotateZ(Math.PI / 2); stick.translate(0.06, 0, 0);
  const g = fuse([[cake, 0xF0C27A], [stick, 0xC89858]]); g.rotateZ(0.12); g.rotateY(0.32); return g;
}
/** 핫초코 컵: 크림색 컵, 빨간 띠, 초코, 마시멜로 */
function mug() {
  const at = (g, x, y, z) => { g.translate(x, y, z); return g; }, h = 0.5;
  const handle = new THREE.TorusGeometry(0.15, 0.045, 10, 22); handle.scale(1, 1.15, 1);
  const parts = [[at(new THREE.CylinderGeometry(0.36, 0.29, h, 36), 0, h / 2, 0), 0xFFF6E4], [at(new THREE.CylinderGeometry(0.352, 0.335, 0.13, 36), 0, h * 0.55, 0), 0xE0573F], [at(handle, 0.4, h / 2, 0), 0xFFF6E4], [at(new THREE.CylinderGeometry(0.31, 0.31, 0.03, 32), 0, h + 0.005, 0), 0x6B3A22]];
  const rim = new THREE.TorusGeometry(0.335, 0.03, 10, 36); rim.rotateX(Math.PI / 2); parts.push([at(rim, 0, h + 0.005, 0), 0xFFFDF6]);
  for (const [x, z, a] of [[-0.12, 0.05, 0.3], [0.09, 0.12, 1.1], [0.05, -0.11, 2]]) { const m = new THREE.CylinderGeometry(0.075, 0.075, 0.09, 14); m.rotateX(0.35); m.rotateY(a); parts.push([at(m, x, h + 0.05, z), 0xFFFFFF]); }
  parts[1][0].scale(1.0, 1, 1.0); return fuse(parts);
}
const SIZE = { 0.5: 0.62, 1: 0.74, 2: 0.88, 3: 0.97, 4: 1.08 };
// raw→rawTo 익는 색 · hot→hotTo 다 된 뒤 색 · bad 늦었을 때 · lift 놓이는 높이 · step 접시에 쌓이는 높이
export const FOOD = {
  hotteok: { raw: 0xFFF1D6, rawTo: 0xEBB65E, hot: 0xE3982F, hotTo: 0x8A4A18, bad: 0x33211A, stack: 0xDB9238, lift: 0.14, step: 0.19, up: 0.17, smoke: true, spin: true },
  goguma: { raw: 0xB9566A, rawTo: 0x9A4A3C, hot: 0xC26A3A, hotTo: 0x8A4A18, bad: 0x33211A, stack: 0xA5563A, lift: 0.4, step: 0.3, up: 0.17, smoke: true, spin: true },
  eomuk: { make: skewer, raw: 0xFFF4E2, rawTo: 0xFFE2B4, hot: 0xFFD08A, hotTo: 0xF2B878, bad: 0xB9AC9C, stack: 0xFFD08A, lift: 0.24, step: 0.2, up: 0.22, spin: true },
  choco: { make: mug, raw: 0xE6DCD2, rawTo: 0xFFFFFF, hot: 0xFFFFFF, hotTo: 0xF2E2D2, bad: 0x9FA6AA, stack: 0xFFFFFF, lift: 0.07, step: 0.5, up: 0.08, size: (q) => SIZE[parseLength(q).beats] || 1 },
};
/** 어묵 냄비: 맑은 국물에 무와 파 */
export function buildPot(S, TOP, r) {
  const steel = mat(0xE3E6E3, { roughness: 0.3, metalness: 0.15 });
  S.add(mesh(rbox(5.5, 0.16, 2.9, 0.06), steel, -0.25, TOP + 0.02, 1.75));
  for (const z of [0.34, 3.16]) S.add(mesh(rbox(5.7, 0.42, 0.14, 0.06), steel, -0.25, TOP + 0.2, z)); for (const x of [-3.03, 2.53]) { S.add(mesh(rbox(0.14, 0.42, 2.9, 0.06), steel, x, TOP + 0.2, 1.75)); }
  const soup = mesh(new THREE.BoxGeometry(5.45, 0.14, 2.74), new THREE.MeshStandardMaterial({ color: 0xE8AE55, roughness: 0.12, transparent: true, opacity: 0.86 }), -0.25, TOP + 0.17, 1.75); soup.castShadow = false; S.add(soup);
  const onion = new Many(S, new THREE.TorusGeometry(0.055, 0.022, 6, 12), mat(0x5FA646), 34, false); for (let i = 0; i < 34; i++) onion.set(i, -2.85 + r() * 5.2, TOP + 0.255, 0.55 + r() * 2.4, Math.PI / 2, 0, 0, 0.8 + r() * 0.6);
  for (const [x, z] of [[-2.72, 2.85], [2.2, 0.65], [2.25, 2.8]]) { const m = mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.1, 26), mat(0xFFF6DC, { roughness: 0.4 }), x, TOP + 0.24, z); S.add(m); }
}
/** 핫초코 자리: 크림색 따뜻한 판과 컵 받침, 옆에는 초코 냄비 */
export function buildCafe(S, TOP, slotAt) {
  S.add(mesh(rbox(5.3, 0.2, 2.7, 0.1), mat(0x8A5638, { roughness: 0.55 }), -0.25, TOP + 0.02, 1.75));
  for (let i = 0; i < 8; i++) { const p = slotAt(i), c = mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.04, 40), mat(i % 2 ? 0xF5C9A8 : 0xFFF0D8, { roughness: 0.7 }), p.x, TOP + 0.14, p.z); c.castShadow = false; S.add(c); }
  const copper = mat(0xC8713F, { roughness: 0.3, metalness: 0.5 }), x = -3.75, z = 1.5;
  S.add(mesh(new THREE.CylinderGeometry(0.56, 0.5, 0.62, 36), copper, x, TOP + 0.31, z), mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.03, 32), mat(0x5B2F1B, { roughness: 0.2 }), x, TOP + 0.63, z));
  const ladle = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.95, 10), mat(0x9A6238), x + 0.2, TOP + 0.95, z - 0.1); ladle.rotation.z = -0.45; S.add(ladle);
}
