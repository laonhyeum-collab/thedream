// 장난감 자동차: 반짝이는 몸 · 유리 · 무광 바퀴 · 전조등을 따로 만들어 재질이 달라 보이게 해요. 앞은 +x
import { THREE, rbox, paint } from '../../../hub/3d/stage.js'; import { M, fuse } from '../../../hub/3d/boardgame.js';
const PI = Math.PI, memo = new Map(), keep = (k, fn) => { let v = memo.get(k); if (!v) memo.set(k, (v = fn())); return v; };
/** 모서리 빛이 부드럽게 흐르도록 이웃한 면의 방향을 섞어요 */
export function smooth(g, lim = 0.45) {
  const p = g.attributes.position, n = g.attributes.normal, at = new Map(), key = (i) => [p.getX(i), p.getY(i), p.getZ(i)].map((v) => Math.round(v * 500)).join(), src = n.array.slice(); for (let i = 0; i < p.count; i++) { const k = key(i); at.has(k) ? at.get(k).push(i) : at.set(k, [i]); }
  for (const L of at.values()) for (const i of L) { let x = 0, y = 0, z = 0; const a = i * 3; for (const j of L) { const b = j * 3; if (src[a] * src[b] + src[a + 1] * src[b + 1] + src[a + 2] * src[b + 2] > lim) { x += src[b]; y += src[b + 1]; z += src[b + 2]; } } const q = Math.hypot(x, y, z) || 1; n.setXYZ(i, x / q, y / q, z / q); } return g;
}
/** 둥근 상자(가로 x, 높이 y, 폭 z). kx·kz: 위로 갈수록 좁아지는 정도 */
const box = (w, h, d, r = 0.1, kx = 1, kz = 1, lean = 0) => keep([w, h, d, r, kx, kz, lean].join(), () => { let g = rbox(w, d, h, r).rotateX(-PI / 2); if (g.index) g = g.toNonIndexed(); if (kx !== 1 || kz !== 1 || lean) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = p.getY(i) / h + 0.5; p.setX(i, p.getX(i) * (1 + (kx - 1) * v) + lean * v); p.setZ(i, p.getZ(i) * (1 + (kz - 1) * v)); } g.computeVertexNormals(); } return smooth(g); });
const cyl = (r, d, n = 22) => keep(`c${r},${d},${n}`, () => new THREE.CylinderGeometry(r, r, d, n).rotateX(PI / 2)), ball = (r) => keep(`b${r}`, () => new THREE.SphereGeometry(r, 18, 12));
const GLASS = '#54757C', DARK = '#3A3634', WHITE = '#FFFDF4', HEAD = '#FFF6D2', TAIL = '#D8392E', R = 0.18;
const mix = (c, t, k) => `#${new THREE.Color(c).lerp(new THREE.Color(t), k).getHexString()}`;

/** 네 재질의 부품 목록: b 반짝이는 몸, g 유리, m 무광, l 불빛 */
const base = (L, c, { h = 0.3, r = 0.24 } = {}) => ({
  b: [[box(L, h, 0.86, r), c, M(0, 0.15 + h / 2, 0)], ...[-1, 1].map((s) => [box(L * 0.8, 0.05, 0.05, 0.02), mix(c, '#000000', 0.12), M(0, 0.2, s * 0.43)])], g: [],
  m: [...[-1, 1].map((s) => [box(0.12, 0.12, 0.8, 0.05), '#CFCBC2', M(s * (L / 2 - 0.01), 0.21, 0)]), ...[-1, 1].map((s) => [cyl(0.235, 0.9), DARK, M(s * L * 0.31, 0.2, 0)])],
  l: [...[-1, 1].map((s) => [ball(1), HEAD, M(L / 2 - 0.07, 0.36, s * 0.29, 0, 0, 0, [0.08, 0.075, 0.1])]), ...[-1, 1].map((s) => [box(0.05, 0.08, 0.18, 0.02), TAIL, M(-L / 2 + 0.005, 0.35, s * 0.29)])],
});
const cabin = (P, c, x, w, h, kx, y = 0.42, d = 0.76, lean = 0) => { P.g.push([box(w, h, d, 0.16, kx, 0.86, lean), GLASS, M(x, y + h / 2, 0)]); P.b.push([box(w * kx * 1.05, 0.07, d * 0.9, 0.14), c, M(x + lean, y + h + 0.01, 0)], [box(0.07, h, d + 0.03, 0.02, 1, 0.86), c, M(x + lean * 0.5, y + h / 2, 0)]); for (const s of [-1, 1]) P.b.push([ball(0.06), c, M(x + w * 0.36, 0.5, s * 0.47)]); };
const KINDS = {
  hero(L, c) { const P = base(L, c); cabin(P, c, -0.12, 1.12, 0.32, 0.7); for (const s of [-1, 1]) P.b.push([box(0.62, 0.012, 0.09, 0.03), WHITE, M(0.7, 0.453, s * 0.1)], [box(0.66, 0.014, 0.09, 0.03), WHITE, M(-0.12, 0.789, s * 0.1)], [box(0.24, 0.012, 0.09, 0.03), WHITE, M(-0.86, 0.453, s * 0.1)]); P.b.push([box(0.14, 0.04, 0.8, 0.04), c, M(-L / 2 + 0.12, 0.62, 0)], ...[-1, 1].map((s) => [box(0.06, 0.16, 0.05, 0.02), c, M(-L / 2 + 0.14, 0.53, s * 0.3)])); return P; },
  sedan(L, c) { const P = base(L, c); cabin(P, c, -0.06, 1.24, 0.32, 0.7); P.b.push([box(0.5, 0.02, 0.5, 0.1), mix(c, '#FFFFFF', 0.16), M(0.76, 0.455, 0)]); return P; },
  mini(L, c) { const P = base(L, c, { h: 0.32, r: 0.36 }); cabin(P, mix(c, '#FFFFFF', 0.86), -0.08, 1.2, 0.36, 0.76, 0.44); return P; },
  taxi(L, c) { const P = KINDS.sedan(L, c); P.l.push([box(0.16, 0.12, 0.4, 0.05), HEAD, M(-0.06, 0.86, 0)]); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) P.m.push([box(0.09, 0.07, 0.02, 0.01), i % 2 ? '#2F2B29' : WHITE, M(-0.44 + i * 0.09, 0.36, s * 0.436)]); return P; },
  pickup(L, c) { const P = base(L, c); cabin(P, c, 0.26, 0.74, 0.34, 0.76); P.m.push([box(0.92, 0.03, 0.7, 0.06), '#4A4541', M(-0.56, 0.46, 0)]); for (const [x, z, s, k] of [[-0.78, -0.16, 0.3, '#D9A05E'], [-0.42, 0.14, 0.34, '#E5B473'], [-0.8, 0.2, 0.24, '#F0C98C']]) P.m.push([box(s, s * 0.8, s, 0.03), k, M(x, 0.47 + s * 0.4, z, 0, x)]); for (const s of [-1, 1]) P.b.push([box(0.98, 0.13, 0.07, 0.03), c, M(-0.56, 0.5, s * 0.39)]); P.b.push([box(0.07, 0.13, 0.8, 0.03), c, M(-1.03, 0.5, 0)]); return P; },
  camp(L, c) { const P = base(L, c); cabin(P, c, -0.14, 1.36, 0.34, 0.82); for (const [x, w, k] of [[-0.42, 0.34, '#B9793F'], [-0.02, 0.36, '#E9B24A']]) P.m.push([box(w, 0.18, 0.5, 0.05), k, M(x - 0.02, 0.9, 0)], [box(0.05, 0.19, 0.52, 0.02), '#6B4A30', M(x, 0.9, 0)]); return P; },
  bus(L, c) { const P = base(L, c, { h: 0.34, r: 0.2 }); P.g.push([box(L * 0.95, 0.34, 0.8, 0.16, 0.985, 0.95), GLASS, M(0, 0.64, 0)]); P.b.push([box(L * 0.95, 0.12, 0.8, 0.16), WHITE, M(0, 0.86, 0)]); for (let i = 0; i < 6; i++) P.b.push([box(0.07, 0.34, 0.83, 0.02, 1, 0.95), c, M(-1.36 + i * 0.5, 0.64, 0)]); for (const x of [-0.85, 0.35]) P.m.push([box(0.5, 0.07, 0.44, 0.08), '#D5D9D2', M(x, 0.94, 0)], [box(0.36, 0.075, 0.3, 0.05), '#A9B2AE', M(x, 0.945, 0)]); for (const s of [-1, 1]) P.b.push([ball(0.06), c, M(1.36, 0.66, s * 0.48)]); return P; },
  truck(L, c) { const P = base(L, mix(c, '#000000', 0.25), { h: 0.22, r: 0.12 }); P.b.push([box(0.86, 0.36, 0.84, 0.16), c, M(1.16, 0.42, 0)], [box(2.28, 0.46, 0.86, 0.09), WHITE, M(-0.46, 0.55, 0)]); cabin(P, c, 1.1, 0.7, 0.26, 0.82, 0.58); for (const s of [-0.24, 0.24]) P.b.push([box(2.1, 0.02, 0.12, 0.03), c, M(-0.46, 0.785, s)]); for (let i = 0; i < 4; i++) P.m.push([box(0.03, 0.015, 0.8, 0.01), '#D9D3C4', M(-1.3 + i * 0.56, 0.783, 0)]); return P; },
  logs(L, c) { const P = base(L, mix(c, '#000000', 0.25), { h: 0.22, r: 0.12 }); P.b.push([box(0.86, 0.36, 0.84, 0.16), c, M(1.16, 0.42, 0)]); cabin(P, c, 1.1, 0.7, 0.26, 0.82, 0.58); const log = keep('log', () => new THREE.CylinderGeometry(0.15, 0.15, 2.1, 16).rotateZ(PI / 2)), end = keep('logend', () => new THREE.CylinderGeometry(0.125, 0.125, 2.12, 16).rotateZ(PI / 2)); [[-0.3, 0.5], [0, 0.5], [0.3, 0.5], [-0.15, 0.75], [0.15, 0.75]].forEach(([z, y], i) => P.m.push([log, ['#9A6A44', '#A8764C', '#8C5D3A'][i % 3], M(-0.48, y, z)], [end, '#E8C48E', M(-0.48, y, z)])); for (const x of [-1.1, 0.1]) P.m.push([box(0.06, 0.05, 0.62, 0.02), '#E9B24A', M(x, 0.91, 0)], ...[-1, 1].map((s) => [box(0.07, 0.4, 0.05, 0.02), DARK, M(x, 0.5, s * 0.46)])); return P; },
};

const std = (k, o) => keep(k, () => new THREE.MeshStandardMaterial({ vertexColors: true, ...o }));
const MAT = { b: () => std('mb', { roughness: 0.24, metalness: 0.08, envMapIntensity: 1.5 }), g: () => std('mg', { roughness: 0.05, metalness: 0.45, envMapIntensity: 2.4 }), m: () => std('mm', { roughness: 0.92 }), l: () => std('ml', { roughness: 0.2, envMapIntensity: 1.6 }), on: () => std('mo', { roughness: 0.2, emissive: '#FFE9A8', emissiveIntensity: 0.75 }) };
const wheels = () => keep('wheels', () => fuse([-1, 1].flatMap((s) => [[cyl(R, 0.15, 26), '#2E2B2A', M(0, 0, s * 0.385)], [cyl(R * 0.62, 0.16, 20), '#E6E2D8', M(0, 0, s * 0.388)], ...[0, 1, 2].map((k) => [box(R * 1.1, 0.045, 0.02, 0.01), '#8F8B84', M(0, 0, s * 0.47, 0, 0, (k * PI) / 3)])])));
const beam = () => keep('beam', () => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, map: paint(128, 128, (c) => { for (const y of [38, 90]) { const g = c.createRadialGradient(0, y, 2, 0, y, 124); g.addColorStop(0, 'rgba(255,226,140,.8)'); g.addColorStop(1, 'rgba(255,226,140,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, y - 14); c.lineTo(128, y - 44); c.lineTo(128, y + 44); c.lineTo(0, y + 14); c.fill(); } }) }));
/** 차 밑에 까는 부드러운 그늘 */
const under = () => keep('under', () => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: 0.72, map: paint(128, 64, (c) => { c.filter = 'blur(7px)'; c.fillStyle = '#1E1B1A'; c.beginPath(); c.roundRect(15, 13, 98, 38, 12); c.fill(); }) }));
/** it: w 길이, c 색, pk 모양 이름, on 고른 차 */
export function car(g, it) {
  const L = it.w, kind = String(it.pk || 'sedan'), parts = keep(`p${kind},${it.c},${L}`, () => { const P = (KINDS[kind] || KINDS.sedan)(L, it.c); return Object.fromEntries(Object.entries(P).map(([k, v]) => [k, fuse(v)])); }), body = new THREE.Group(), axles = [];
  for (const k of ['b', 'g', 'm', 'l']) body.add(new THREE.Mesh(parts[k], k === 'l' && it.on ? MAT.on() : MAT[k]()));
  for (const s of [-1, 1]) { const w = new THREE.Mesh(wheels(), MAT.m()); w.position.set(s * L * 0.31, R, 0); axles.push(w); }
  const sh = new THREE.Mesh(keep('flat', () => new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2)), under()); sh.scale.set(L * 1.27, 1, 1.42); sh.position.y = 0.012; sh.renderOrder = 2; g.add(body, ...axles, sh);
  if (it.on) { const b = new THREE.Mesh(keep('flat', () => null), beam()); b.scale.set(1.7, 1, 1.15); b.position.set(L / 2 + 0.8, 0.03, 0); b.renderOrder = 2; g.add(b); }
  g.userData.car = { body, axles, L, r: R }; return 0.8;
}
