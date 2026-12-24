// 반찬 조각 12가지. 칸을 이은 둥근 받침 위에 칸마다 작은 반찬이 하나씩 올라가요(칸 수를 셀 수 있게).
import { THREE } from '../../../hub/3d/stage.js';
import { C, M, fuse, bend } from '../../../hub/3d/boardgame.js';
import { SHAPES } from './game.js';
const PI = Math.PI, ball = (r, a = 20, b = 14) => new THREE.SphereGeometry(r, a, b), cyl = (r, h, n = 28, q = r) => new THREE.CylinderGeometry(r, q, h, n), ring = (r, t, len = PI * 2) => { const g = new THREE.TorusGeometry(r, t, 8, 26, len); g.rotateX(-PI / 2); return g; };

/** 칸 묶음의 테두리(여러 겹일 수 있음). 반시계 = 바깥, 시계 = 안쪽 구멍 */
export function outline(cells) {
  const has = new Set(cells.map(String)), E = new Map(), add = (a, b) => { const k = String(a); E.set(k, [...(E.get(k) || []), b]); };
  for (const [x, y] of cells) { if (!has.has(`${x},${y - 1}`)) add([x, y], [x + 1, y]); if (!has.has(`${x + 1},${y}`)) add([x + 1, y], [x + 1, y + 1]); if (!has.has(`${x},${y + 1}`)) add([x + 1, y + 1], [x, y + 1]); if (!has.has(`${x - 1},${y}`)) add([x, y + 1], [x, y]); }
  const loops = [];
  while (E.size) {
    const s = E.keys().next().value.split(',').map(Number); let p = s, d = null; const L = [];
    do { const k = String(p), o = E.get(k); let i = 0; if (o.length > 1 && d) i = o.findIndex(([x, y]) => (x - p[0]) * -d[1] + (y - p[1]) * d[0] > 0); const n = o.splice(Math.max(0, i), 1)[0]; if (!o.length) E.delete(k); const q = [n[0] - p[0], n[1] - p[1]]; if (!d || q[0] !== d[0] || q[1] !== d[1]) L.push(p); d = q; p = n; } while (String(p) !== String(s));
    if (L.length > 2) { const a = L[L.length - 1], b = L[0], c = L[1]; if ((b[0] - a[0]) * (c[1] - b[1]) === (b[1] - a[1]) * (c[0] - b[0])) L.shift(); } loops.push(L);
  } return loops;
}
export const area = (L) => L.reduce((s, [x, y], i) => { const [a, b] = L[(i + 1) % L.length]; return s + x * b - a * y; }, 0) / 2;
/** 테두리를 inset 만큼 안으로 줄이고 모서리를 둥글게 한 경로. y 는 뒤집어서 바닥에 눕혔을 때 화면 아래가 +z */
export function path(L, inset, r, P = THREE.Shape) {
  const n = L.length, sg = Math.sign, dir = (a, b) => [sg(b[0] - a[0]), sg(b[1] - a[1])], pts = L.map((p, i) => { const a = dir(L[(i + n - 1) % n], p), b = dir(p, L[(i + 1) % n]); return [p[0] + (-a[1] - b[1]) * inset, p[1] + (a[0] + b[0]) * inset]; }), s = new P();
  pts.forEach((p, i) => { const a = dir(pts[(i + n - 1) % n], p), b = dir(p, pts[(i + 1) % n]), q = [p[0] - a[0] * r, -(p[1] - a[1] * r)], e = [p[0] + b[0] * r, -(p[1] + b[1] * r)]; if (i) s.lineTo(...q); else s.moveTo(...q); s.quadraticCurveTo(p[0], -p[1], ...e); }); s.closePath(); return s;
}
const slab = (cells) => { const g = new THREE.ExtrudeGeometry(path(outline(cells)[0], 0.12, 0.16), { depth: 0.26, bevelEnabled: true, bevelThickness: 0.09, bevelSize: 0.085, bevelSegments: 4, curveSegments: 6 }); g.rotateX(-PI / 2); g.translate(0, 0.09, 0); return g; };

/* 칸 위 반찬: [모양, 색, 자리] 목록 (바닥 y=0, 반지름 0.38 안) */
const TOP = {
  sausage: () => { const L = [[bend(ball(0.23), (v) => { v.y *= 1.25; }), '#E8604A', M(0, 0.3, 0)]]; for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2; L.push([new THREE.CapsuleGeometry(0.065, 0.12, 4, 10), '#D94E3A', M(Math.cos(a) * 0.23, 0.07, Math.sin(a) * 0.23, Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1)]); } for (const x of [-0.08, 0.08]) L.push([ball(0.035, 10, 8), '#3A2015', M(x, 0.42, 0.17)]); return L; },
  egg: () => [[cyl(0.35, 0.2), '#FFD75E', M(0, 0.1)], [cyl(0.29, 0.04), '#FFF0AE', M(0, 0.2)], [ring(0.2, 0.026), '#E9A92E', M(0, 0.22)], [ring(0.1, 0.026, 4.9), '#E9A92E', M(0, 0.22)], [ball(0.035, 8, 6), '#4E8F3A', M(0.12, 0.23, 0.13)], [ball(0.035, 8, 6), '#E8604A', M(-0.14, 0.23, -0.05)]],
  broccoli: () => { const L = [[cyl(0.1, 0.22, 14, 0.13), '#B7D77E', M(0, 0.1)]]; for (let i = 0; i < 9; i++) { const a = i * 2.4, r = i ? 0.2 : 0; L.push([new THREE.IcosahedronGeometry(i ? 0.14 : 0.2, 2), i % 2 ? '#3F9142' : '#57A84C', M(Math.cos(a) * r, i ? 0.27 : 0.36, Math.sin(a) * r)]); } return L; },
  cucumber: () => { const L = [[cyl(0.36, 0.16), '#3F8A3C', M(0, 0.08)], [cyl(0.31, 0.03), '#DDF0B4', M(0, 0.165)], [cyl(0.17, 0.02), '#C4E492', M(0, 0.18)]]; for (let i = 0; i < 7; i++) { const a = (i / 7) * PI * 2; L.push([ball(0.032, 8, 6), '#FFFBE6', M(Math.cos(a) * 0.15, 0.19, Math.sin(a) * 0.15, 0, -a, 0, [1.7, 0.5, 0.8])]); } return L; },
  carrot: () => { const L = [[cyl(0.13, 0.2), '#FFB45E', M(0, 0.12)]]; for (let i = 0; i < 5; i++) { const a = (i / 5) * PI * 2 - PI / 2; L.push([cyl(0.155, 0.17), '#F58A2E', M(Math.cos(a) * 0.2, 0.085, Math.sin(a) * 0.2)]); } return L; },
  tomato: () => { const L = [[bend(ball(0.32), (v) => { v.y *= 0.86; }), '#E23E30', M(0, 0.25)]]; for (let i = 0; i < 5; i++) { const a = (i / 5) * PI * 2; L.push([new THREE.CapsuleGeometry(0.03, 0.13, 3, 8), '#4E9A3C', M(Math.cos(a) * 0.09, 0.52, Math.sin(a) * 0.09, Math.sin(a) * 1.4, 0, -Math.cos(a) * 1.4)]); } return L; },
  rice: () => { const s = new THREE.Shape(); s.moveTo(-0.1, 0.27); s.quadraticCurveTo(0, 0.37, 0.1, 0.27); s.lineTo(0.29, -0.13); s.quadraticCurveTo(0.33, -0.27, 0.18, -0.27); s.lineTo(-0.18, -0.27); s.quadraticCurveTo(-0.33, -0.27, -0.29, -0.13); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 4 }); g.rotateX(-PI / 2); g.translate(0, 0.06, 0); return [[g, '#FFFDF6'], [new THREE.BoxGeometry(0.24, 0.05, 0.2), '#33402E', M(0, 0.225, 0.22)], ...[-0.08, 0.08].map((x) => [ball(0.03, 10, 8), '#4A2C1C', M(x, 0.245, 0)]), ...[-0.15, 0.15].map((x) => [ball(0.034, 10, 8), '#FFA8A0', M(x, 0.235, 0.05, 0, 0, 0, [1, 0.5, 1])])]; },
  cheese: () => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + (i / 10) * PI * 2, r = i % 2 ? 0.17 : 0.32; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 4 }); g.rotateX(-PI / 2); g.translate(0, 0.05, 0); return [[g, '#FFC928']]; },
  berry: () => { const L = [[bend(ball(0.28, 24, 18), (v) => { v.y *= 1.12; const k = 1 - Math.max(0, v.y) * 1.15; v.x *= k; v.z *= k; }), '#EE4266', M(0, 0.24)]]; for (let i = 0; i < 16; i++) { const y = -0.12 + (i / 16) * 0.34, r = 0.275 * Math.sqrt(1 - (y / 0.31) ** 2) * (1 - Math.max(0, y) * 1.15), a = i * 2.4; L.push([ball(0.02, 6, 5), '#FFE7A0', M(Math.cos(a) * r, 0.24 + y, Math.sin(a) * r)]); } return L; },
  kimbap: () => [[cyl(0.36, 0.24), '#2F3B30', M(0, 0.12)], [cyl(0.31, 0.03), '#FFFDF4', M(0, 0.24)], [cyl(0.085, 0.03), '#F58A2E', M(-0.08, 0.255, -0.08)], [cyl(0.085, 0.03), '#FFD75E', M(0.1, 0.255, -0.06)], [cyl(0.085, 0.03), '#57A84C', M(-0.05, 0.255, 0.11)], [cyl(0.06, 0.03), '#E8604A', M(0.12, 0.255, 0.1)]],
  corn: () => { const L = [[cyl(0.33, 0.18), '#F4B92C', M(0, 0.09)], [cyl(0.15, 0.03), '#FFF3C4', M(0, 0.19)]]; for (let i = 0; i < 11; i++) { const a = (i / 11) * PI * 2; L.push([ball(0.085, 12, 10), '#FFD84A', M(Math.cos(a) * 0.27, 0.15, Math.sin(a) * 0.27)]); } return L; },
  meatball: () => [[new THREE.IcosahedronGeometry(0.31, 3), '#93522D', M(0, 0.26, 0)], [bend(ball(0.29), (v) => { v.y = Math.max(v.y, 0.04) * 1.12; }), '#6E3517', M(0, 0.28)], ...[[0.05, 0.1], [-0.12, -0.02], [0.1, -0.09], [-0.02, -0.16]].map(([x, z], i) => [ball(0.024, 8, 6), '#FFF0CE', M(x, 0.585 - (x * x + z * z) * 1.6, z, 0, i, 0, [1.7, 0.7, 1])])],
};
export const FOOD = { I2: ['sausage', '#FBCFC2'], I3: ['egg', '#FBE3A2'], V3: ['broccoli', '#CDE5B8'], I4: ['cucumber', '#B5D9A6'], L4: ['carrot', '#FCD3A9'], T4: ['tomato', '#F6B5A9'], S4: ['rice', '#E9D6BC'], O4: ['cheese', '#FFF0BA'], P5: ['berry', '#FBCBD6'], L5: ['kimbap', '#CBDDC6'], Y5: ['corn', '#F3D07C'], V5: ['meatball', '#DDBB9E'] };
const geo = {};
/** 조각 하나. 가운데가 원점, 바닥 y=0 */
export function food(id) {
  if (!geo[id]) { const cs = SHAPES[id], [top, color] = FOOD[id], w = Math.max(...cs.map((c) => c[0])) + 1, h = Math.max(...cs.map((c) => c[1])) + 1, parts = [[slab(cs), color, M(-w / 2, 0, -h / 2)]]; const t = fuseTop(top); for (const [x, y] of cs) parts.push([t, null, M(x + 0.5 - w / 2, 0.42, y + 0.5 - h / 2)]); geo[id] = fuse(parts); }
  const m = new THREE.Mesh(geo[id], new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.45, clearcoat: 0.4, clearcoatRoughness: 0.35, emissive: 0xFFE3A0, emissiveIntensity: 0 })); m.castShadow = m.receiveShadow = true; return m;
}
const SOFT = C('#FFF6EA'), soft = (c) => C(c).lerp(SOFT, 0.2), tops = {}, fuseTop = (k) => (tops[k] ||= fuse(TOP[k]().map(([g, c, m]) => [g, `#${soft(c).getHexString()}`, m])));
