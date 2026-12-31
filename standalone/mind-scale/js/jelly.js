// 젤리 감정: 색·몸 모양·표정이 모두 달라요. happy 면 같은 몸 그대로 웃어요
import { THREE, mesh, rng } from '../../../hub/3d/stage.js';
import { FEELS } from './cards.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, pw = (v, n) => Math.sign(v) * Math.pow(Math.abs(v), n);
const BODY = {
  round: (x, y, z) => [x * 1.02, y * 0.92, z], pear: (x, y, z) => { const k = 1.08 - y * 0.24; return [x * k, y * 0.86, z * k * 0.95]; }, tall: (x, y, z) => [x * 0.8, y * 1.2, z * 0.8],
  drop: (x, y, z) => { const k = y > 0 ? 1 - Math.pow(y, 1.7) * 0.72 : 1; return [x * k * 1.02, y > 0 ? y * 1.36 : y * 0.86, z * k]; }, flame: (x, y, z) => { const a = Math.atan2(z, x), k = y > 0 ? 1 - Math.pow(y, 1.4) * 0.5 : 1.04; return [x * k * 1.06, y > 0 ? y * (1.06 + 0.26 * Math.max(0, Math.cos(a * 3)) * y) : y * 0.84, z * k]; },
  bean: (x, y, z) => { const k = 1 - 0.13 * Math.cos(y * 3.6); return [x * k * 1.02 + y * y * 0.07, y * 1.06, z * k]; }, box: (x, y, z) => [pw(x, 0.62) * 0.95, pw(y, 0.62) * 0.86, pw(z, 0.62) * 0.86], flat: (x, y, z) => { const k = 1.2 - y * 0.12; return [x * k, y * 0.66, z * k * 0.92]; },
  bump: (x, y, z) => { const a = Math.atan2(x, z), k = 1 + 0.075 * Math.cos(a * 8) * (1 - y * y) * (z > 0.35 ? 0.25 : 1) + (y > 0.4 ? 0.1 * Math.cos(a * 5) * (y - 0.4) * 2 : 0); return [x * k, y * 0.95 * (y > 0.4 ? 1 + 0.13 * Math.max(0, Math.cos(a * 5)) : 1), z * k]; },
};
const EYE = { round: 0.9, pear: 0.9, tall: 1.15, drop: 0.86, flame: 0.88, bean: 1.02, box: 0.96, flat: 0.72, bump: 0.92 };
const ink = new THREE.MeshPhysicalMaterial({ color: 0x2A1710, roughness: 0.12, clearcoat: 1 }), white = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), ball = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.2 }), wet = new THREE.MeshPhysicalMaterial({ color: 0xF2FFFA, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.92 });
const SHARE = new Set([ink, white, ball, wet]);
export function jelly(key, happy = false) {
  const f = { ...FEELS[key], ...(happy && { eye: 'arc', brow: 0, mouth: 'smile', tear: 0 }) }, g = new THREE.Group(), geo = new THREE.SphereGeometry(1, 64, 48), p = geo.attributes.position; g.userData = { key, happy };
  for (let i = 0; i < p.count; i++) { let [x, y, z] = BODY[f.b](p.getX(i), p.getY(i), p.getZ(i)); if (y < -0.72) y = -0.72 - (-0.72 - y) * 0.3; p.setXYZ(i, x, y + (f.b === 'flat' ? 0.66 : 0.86), z); } geo.computeVertexNormals();
  const skin = new THREE.MeshPhysicalMaterial({ color: f.c, emissive: f.c, emissiveIntensity: 0.1, roughness: 0.24, clearcoat: 1, clearcoatRoughness: 0.12, sheen: 0.6, sheenColor: new THREE.Color(0xffffff) }), b = mesh(geo, skin); g.add(b); b.updateMatrixWorld();
  const ray = new THREE.Raycaster(), at = (x, y, o = 0) => { ray.set(V(x, y, 5), V(0, 0, -1)); const h = ray.intersectObject(b)[0]; return V(x, y, (h ? h.point.z : 0.55) + o); }, add = (o) => { o.castShadow = false; g.add(o); return o; };
  const tube = (pts, r) => { add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, r, 8), ink)); for (const q of [pts[0], pts.at(-1)]) add(mesh(new THREE.SphereGeometry(r, 10, 8), ink, q.x, q.y, q.z)); }, dot = (r, v, m, sx = 1, sy = 1, sz = 1) => { const d = add(mesh(new THREE.SphereGeometry(r, 20, 14), m, v.x, v.y, v.z)); d.scale.set(sx, sy, sz); return d; };
  const fy = EYE[f.b];
  for (const q of [-1, 1]) {
    const x = q * 0.34;
    if (f.eye === 'arc' || f.eye === 'sleep') { const u = f.eye === 'arc' ? 0.12 : -0.07; tube([at(x - 0.14, fy, 0.01), at(x - 0.07, fy + u * 0.8, 0.01), at(x, fy + u, 0.01), at(x + 0.07, fy + u * 0.8, 0.01), at(x + 0.14, fy, 0.01)], 0.04); }
    else {
      const R = { wet: 0.145, wide: 0.1 }[f.eye] || 0.115, dx = f.eye === 'side' ? 0.05 : 0, z = at(x + dx, fy).z, w = f.eye === 'wide'; if (w) dot(0.19, at(x, fy, -0.05), ball, 1, 1.05, 0.6);
      dot(R, V(x + dx, fy, z + (w ? 0.06 : -0.02)), ink, 1, 1.18, 0.6); dot(R * 0.32, V(x + dx + 0.04, fy + 0.06, z + (w ? 0.12 : R * 0.5)), white); if (f.eye === 'wet') dot(R * 0.2, V(x - 0.05, fy - 0.07, z + 0.065), white);
    }
    if (f.brow) tube([at(x - q * 0.14, fy + (f.brow > 0 ? 0.33 : 0.2), 0.01), at(x + q * 0.13, fy + (f.brow > 0 ? 0.19 : 0.34), 0.01)], 0.036);
    dot(f.blush ? 0.17 : 0.13, at(q * 0.6, fy - 0.2, -0.05), new THREE.MeshStandardMaterial({ color: f.blush ? 0xFF4E6C : 0xFF4F3A, transparent: true, opacity: 0.42, roughness: 0.6 }), 1, 0.62, 0.45);
    const ft = mesh(new THREE.SphereGeometry(0.2, 18, 12), skin, q * 0.34, 0.08, 0.35); ft.scale.set(1, 0.55, 1.25); g.add(ft);
    const joy = f.mouth === 'smile', ax = { tall: 0.84, pear: 1.12, flat: 1.2, box: 0.98 }[f.b] || 1, arm = mesh(new THREE.CapsuleGeometry(0.09, 0.2, 6, 12), skin, q * ax, (joy ? 0.92 : 0.6) * (f.b === 'flat' ? 0.8 : 1), 0.2); arm.rotation.z = q * (joy ? -0.9 : 0.6); g.add(arm); (g.userData.arms ||= []).push([arm, arm.rotation.z, q]);
  }
  const my = fy - 0.27, M = { pout: [[-0.11, -0.03], [0, 0.05], [0.11, -0.03]], frown: [[-0.14, -0.05], [0, 0.05], [0.14, -0.05]], flat: [[-0.15, -0.01], [0, 0.0], [0.15, -0.01]], zig: [[-0.18, 0], [-0.09, 0.05], [0, -0.03], [0.09, 0.05], [0.18, 0]], small: [[-0.07, 0], [0, -0.035], [0.07, 0]], smile: [[-0.19, 0.05], [-0.1, -0.05], [0, -0.085], [0.1, -0.05], [0.19, 0.05]] }[f.mouth]; tube(M.map(([x, y]) => at(x, my + y, 0.01)), 0.036);
  if (f.tear) g.userData.tear = dot(0.075, at(0.47, fy - 0.2, 0.02), wet, 1, 1.35, 0.8);
  return g;
}
export const drop = (g) => g?.traverse((o) => { o.geometry?.dispose(); if (o.material && !SHARE.has(o.material)) { o.material.map?.dispose(); o.material.dispose(); } });
