// 🧱 레고 스파이크 교안 3D 무대 — 회차 파일의 place(배경)·model(모델) 이름으로 그려요.
// 모델마다 act 목록이 있어서, 코드 블록을 실행하면 모델이 그대로 움직여요.
import * as THREE from '../../games/entry-playground/vendor/three/three.module.min.js';

const C = { white: 0xF6F3EC, yellow: 0xFFC91F, teal: 0x34B7C6, orange: 0xF58A1F, green: 0x2E9B57, red: 0xD9402E, pink: 0xC4257A, blue: 0x2C7BC0, black: 0x35302E, grey: 0xA9A59E, wood: 0xB98255, cream: 0xF6E7C8 };
const mats = new Map();
const mat = (c, o = {}) => { const k = c + JSON.stringify(o); if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, ...o })); return mats.get(k); };
const flat = (c) => mat(c, { flatShading: true, roughness: 0.9 });
const G = (x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); return g; };
function add(p, geo, m, x = 0, y = 0, z = 0, r) { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); if (r) o.rotation.set(...r); o.castShadow = o.receiveShadow = true; p.add(o); return o; }
const box = (p, c, w, h, d, x, y, z, r) => add(p, new THREE.BoxGeometry(w, h, d), typeof c === 'number' ? mat(c) : c, x, y, z, r);
const cyl = (p, c, r1, r2, h, x, y, z, r, seg = 24) => add(p, new THREE.CylinderGeometry(r1, r2, h, seg), typeof c === 'number' ? mat(c) : c, x, y, z, r);
const studG = new THREE.CylinderGeometry(0.29, 0.29, 0.2, 14);
// 돌기가 있는 블록: 가로 w칸 × 세로 d칸, 높이 h
function brick(p, c, w, d, x, y, z, h = 1.1) {
  const g = G(x, y, z); p.add(g);
  box(g, c, w - 0.04, h - 0.03, d - 0.04, 0, h / 2, 0);
  const n = new THREE.InstancedMesh(studG, mat(c), w * d), m = new THREE.Matrix4(); let i = 0;
  for (let a = 0; a < w; a++) for (let b = 0; b < d; b++) n.setMatrixAt(i++, m.makeTranslation(a - (w - 1) / 2, h + 0.08, b - (d - 1) / 2));
  n.castShadow = true; g.add(n); return g;
}
// 허브(노란 몸통 + 흰 뚜껑)
function hub(p, x, y, z, w = 5, d = 4) {
  const g = G(x, y, z); p.add(g);
  box(g, C.yellow, w, 2, d, 0, 1, 0); box(g, C.white, w + 0.1, 0.7, d + 0.1, 0, 2.35, 0);
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) cyl(g, C.black, 0.24, 0.24, 0.08, -w / 2 + 1 + i * (w - 2) / 2, 0.9, s * (d / 2 + 0.01), [Math.PI / 2, 0, 0], 14);
  g.userData.btn = cyl(g, mat(0xFFF6D8, { emissive: 0xFFE28A, emissiveIntensity: 0.5 }), 0.42, 0.42, 0.1, w * 0.28, 2.74, 0);
  return g;
}
function motor(p, x, y, z, r) { const g = G(x, y, z); if (r) g.rotation.set(...r); p.add(g); box(g, C.white, 2, 2, 2.4, 0, 1, 0); g.userData.disc = cyl(g, C.teal, 0.85, 0.85, 0.35, 0, 2.15, 0); return g; }
function wheel(p, r, x, y, z, c = C.teal, w = 0.8) {
  const g = G(x, y, z); p.add(g); const s = G(); g.add(s);
  const t = add(s, new THREE.TorusGeometry(r * 0.86, r * 0.17, 12, 34), mat(c), 0, 0, 0); t.scale.z = w / (r * 0.34);
  cyl(s, C.white, r * 0.24, r * 0.24, w * 0.9, 0, 0, 0, [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 3; i++) box(s, C.white, r * 1.5, r * 0.17, w * 0.45, 0, 0, 0, [0, 0, i * Math.PI / 3]);
  g.userData.spin = s; return g;
}
function wire(p, pts, r = 0.13) { add(p, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((a) => new THREE.Vector3(...a))), 40, r, 8), mat(C.white)); }
function person(p, c, x, y, z, hair = 0x5A3A28, s = 1) {
  const g = G(x, y, z); g.scale.setScalar(s); p.add(g);
  add(g, new THREE.CapsuleGeometry(0.5, 0.75, 6, 14), mat(c), 0, 0.85, 0);
  add(g, new THREE.SphereGeometry(0.5, 20, 16), mat(0xF3C9A2), 0, 2.05, 0);
  add(g, new THREE.SphereGeometry(0.54, 20, 12, 0, 7, 0, 1.45), mat(hair), 0, 2.13, -0.04, [-0.25, 0, 0]);
  for (const a of [-0.17, 0.17]) add(g, new THREE.SphereGeometry(0.06, 8, 8), mat(0x33251F), a, 2.05, 0.47);
  return g;
}
function eye(p, x, y, z, r = 0.55, ry = 0) { const g = G(x, y, z); g.rotation.y = ry; p.add(g); cyl(g, C.white, r, r, 0.3, 0, 0, 0, [Math.PI / 2, 0, 0]); cyl(g, C.black, r * 0.5, r * 0.5, 0.34, 0, -0.04, 0.02, [Math.PI / 2, 0, 0]); return g; }
function flag(p, x, z, c = C.red, h = 5) { const g = G(x, 0, z); p.add(g); cyl(g, C.white, 0.12, 0.12, h, 0, h / 2, 0); box(g, C.white, 1.6, 0.25, 1.6, 0, 0.12, 0); box(g, c, 1.9, 1.2, 0.1, 1, h - 0.7, 0); return g; }
const lamp = (c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0, roughness: 0.4 });

// ---------- 배경 ----------
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function many(p, geo, m, list) { const n = new THREE.InstancedMesh(geo, m, list.length), q = new THREE.Object3D(), c = new THREE.Color(); list.forEach((o, i) => { q.position.set(o.x, o.y, o.z); q.rotation.set(0, o.r || 0, 0); q.scale.set(...(o.s || [1, 1, 1])); q.updateMatrix(); n.setMatrixAt(i, q.matrix); if (o.c) n.setColorAt(i, c.set(o.c)); }); n.castShadow = n.receiveShadow = true; p.add(n); return n; }
function trees(p, spots, snow) {
  const wm = new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.9 });
  many(p, new THREE.CylinderGeometry(0.3, 0.45, 2.2, 6), flat(0x7A5238), spots.map((s) => ({ ...s, y: 1.1 * s.k, s: [s.k, s.k, s.k] })));
  if (snow) { many(p, new THREE.ConeGeometry(2.3, 5, 7), wm, spots.map((s, i) => ({ ...s, y: 4.2 * s.k, s: [s.k, s.k, s.k], c: [0x3E7F5C, 0x4C8E67, 0x35704F][i % 3] }))); many(p, new THREE.ConeGeometry(1.75, 2.8, 7), flat(0xFBF7EF), spots.map((s) => ({ ...s, y: 5.6 * s.k, s: [s.k, s.k, s.k] }))); }
  else many(p, new THREE.IcosahedronGeometry(2.1, 1), wm, spots.map((s, i) => ({ ...s, y: 3.9 * s.k, s: [s.k, s.k * 1.1, s.k], c: [0x7FA84A, 0x93B655, 0xE0A33E, 0x6E9A44][i % 4] })));
}
// 앞(카메라 쪽)은 비우고 뒤쪽 반원에만 세워요
const arc = (n, r1, r2, k1 = 0.8, k2 = 1.5) => Array.from({ length: n }, () => { const a = Math.PI + (rnd() - 0.5) * 3.7, r = r1 + rnd() * (r2 - r1); return { x: Math.sin(a) * r * 1.35, z: Math.cos(a) * r, r: rnd() * 6, k: k1 + rnd() * (k2 - k1) }; });
function houses(p, n, r1, r2, snow) {
  const L = arc(n, r1, r2, 0.9, 1.4), wm = new THREE.MeshStandardMaterial({ roughness: 0.9 }), W = [0xE9C98E, 0xF0DDB4, 0xDDAF76, 0xEBD3A4], R = snow ? [0xFBF7EF] : [0xB5623F, 0x9A6A4C, 0xC47A48];
  L.forEach((o) => { o.r = Math.atan2(-o.x, -o.z); });
  many(p, new THREE.BoxGeometry(5, 4.4, 4.4), wm, L.map((o, i) => ({ ...o, y: 2.2 * o.k, s: [o.k, o.k, o.k], c: W[i % 4] })));
  const roof = new THREE.CylinderGeometry(0.01, 3.9, 2.8, 4); roof.rotateY(Math.PI / 4);
  many(p, roof, new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.9 }), L.map((o, i) => ({ ...o, y: 5.75 * o.k, s: [o.k, o.k, o.k], c: R[i % R.length] })));
  const win = []; L.forEach((o) => { for (const dx of [-1.3, 1.3]) win.push({ x: o.x + (Math.cos(o.r) * dx + Math.sin(o.r) * 2.22) * o.k, z: o.z + (-Math.sin(o.r) * dx + Math.cos(o.r) * 2.22) * o.k, y: 2.7 * o.k, r: o.r, s: [o.k, o.k, 1] }); });
  many(p, new THREE.BoxGeometry(0.9, 1.1, 0.08), mat(0x6A5140), win);
}
function hills(p, c1, c2) { for (let i = 0; i < 11; i++) { const a = Math.PI + (i - 5) * 0.33; const h = add(p, new THREE.IcosahedronGeometry(15 + rnd() * 9, 1), flat(i % 2 ? c1 : c2), Math.sin(a) * 100, -6, Math.cos(a) * 85); h.scale.y = 0.62; h.castShadow = false; } }
function clouds(p, c = 0xFFF6E2) { const gs = []; for (let i = 0; i < 7; i++) { const g = G(-60 + i * 21, 27 + rnd() * 10, -48 - rnd() * 20); p.add(g); for (let j = 0; j < 4; j++) { const m = add(g, new THREE.IcosahedronGeometry(2 + rnd() * 1.6, 1), flat(c), j * 2.7 - 4, rnd() * 0.8, rnd() * 2); m.scale.y = 0.55; m.castShadow = false; } gs.push(g); } return (t) => gs.forEach((g, i) => { g.position.x += 0.004 + i * 0.0006; if (g.position.x > 75) g.position.x = -75; }); }
function balloon(p, x, y, z, c) { const g = G(x, y, z); p.add(g); const b = add(g, new THREE.SphereGeometry(2.6, 20, 16), mat(c), 0, 0, 0); b.scale.y = 1.12; for (let i = 0; i < 4; i++) { const s = add(g, new THREE.SphereGeometry(2.63, 5, 16, i * Math.PI / 2, Math.PI / 5), mat(C.cream), 0, 0, 0); s.scale.y = 1.12; } box(g, C.wood, 1, 0.8, 1, 0, -4.4, 0); for (const a of [-0.45, 0.45]) cyl(g, 0x6A5140, 0.03, 0.03, 2, a, -3.1, 0); return g; }
function ferris(p, x, z, k = 1) {
  const g = G(x, 0, z); g.scale.setScalar(k); p.add(g); const w = G(0, 13, 0); g.add(w);
  for (const s of [-1, 1]) { box(g, C.cream, 0.5, 14.5, 0.5, -3.3, 6.5, s * 1.6, [0, 0, -0.48]); box(g, C.cream, 0.5, 14.5, 0.5, 3.3, 6.5, s * 1.6, [0, 0, 0.48]); add(w, new THREE.TorusGeometry(10, 0.22, 8, 60), mat(C.red), 0, 0, s); }
  const cab = []; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; box(w, C.cream, 20, 0.14, 0.14, 0, 0, i % 2 ? 1 : -1, [0, 0, a]); const c = G(Math.cos(a) * 10, Math.sin(a) * 10, 0); w.add(c); box(c, [C.yellow, C.red, 0x3E9A6B, C.orange][i % 4], 2, 1.5, 1.8, 0, -1.2, 0); add(c, new THREE.ConeGeometry(1.5, 0.8, 4), mat(C.cream), 0, 0, 0, [0, Math.PI / 4, 0]); cab.push(c); }
  return (t) => { w.rotation.z = t * 0.12; cab.forEach((c) => { c.rotation.z = -w.rotation.z; }); };
}
function tent(p, x, z, c, k = 1) { const g = G(x, 0, z); g.scale.setScalar(k); p.add(g); cyl(g, C.cream, 3, 3, 3.2, 0, 1.6, 0, null, 12); add(g, new THREE.ConeGeometry(3.8, 2.8, 12), flat(c), 0, 4.6, 0); add(g, new THREE.SphereGeometry(0.3), mat(C.yellow), 0, 6.1, 0); box(g, 0x6A5140, 1.4, 2.2, 0.1, 0, 1.1, 3); }
const ground = (p, c) => { const m = add(p, new THREE.CircleGeometry(170, 60), mat(c, { roughness: 1 }), 0, 0, 0, [-Math.PI / 2, 0, 0]); m.castShadow = false; return m; };
const patch = (p, c, w, d, x, z, y = 0.02) => { const m = add(p, new THREE.PlaneGeometry(w, d), mat(c, { roughness: 1 }), x, y, z, [-Math.PI / 2, 0, 0]); m.castShadow = false; return m; };
const WARM = { sky: ['#F7CF9E', '#FFF1D6'], sun: 0xFFE3B8, hemi: 0xFFF3DD, low: 0xC9A878 };
const PLACE = {
  lake(p) {
    ground(p, 0xC9CF86); const w = add(p, new THREE.PlaneGeometry(220, 26, 60, 10), mat(0x7CC4BD, { roughness: 0.25, flatShading: true }), 0, 0.06, 15.5, [-Math.PI / 2, 0, 0]); w.castShadow = false;
    const pos = w.geometry.attributes.position, base = pos.array.slice();
    patch(p, 0xEBD9AB, 220, 3, 0, 1.5, 0.04);
    for (let i = 0; i < 6; i++) box(p, C.wood, 1.2, 0.3, 5, 13 + i * 1.3, 0.7, 9); for (const a of [12.6, 20]) for (const b of [7, 11]) cyl(p, 0x8A5F40, 0.3, 0.3, 2, a, 0.6, b);
    trees(p, arc(46, 22, 60)); houses(p, 9, 30, 50); hills(p, 0xA9B96E, 0xBBC57F); const c = clouds(p);
    return (t) => { c(t); for (let i = 0; i < pos.count; i++) pos.array[i * 3 + 2] = base[i * 3 + 2] + Math.sin(t * 1.3 + base[i * 3] * 0.7 + base[i * 3 + 1]) * 0.09; pos.needsUpdate = true; };
  },
  park(p, big) {
    ground(p, 0xE6CE9C); patch(p, 0xF1E0B8, 7, 60, 0, 34, 0.03); const r = add(p, new THREE.CircleGeometry(13, 40), mat(0xF1E0B8, { roughness: 1 }), 0, 0.03, 0, [-Math.PI / 2, 0, 0]); r.castShadow = false;
    const f = big ? null : ferris(p, 20, -32, 1.15); tent(p, -17, -14, C.red, 1.15); tent(p, -25, -8, C.orange); tent(p, 22, -11, 0x3E9A6B, 1.1); tent(p, 9, -21, C.yellow);
    trees(p, arc(40, 26, 62)); hills(p, 0xD9BE86, 0xCDB077); const c = clouds(p), b = [balloon(p, -20, 21, -28, C.red), balloon(p, 36, 24, -36, C.yellow)];
    for (let i = 0; i < 8; i++) person(p, [C.red, C.orange, 0x3E9A6B, C.yellow][i % 4], -11 + i * 3.4, 0, -10 - (i % 3) * 1.6, i % 2 ? 0x33251F : 0x7A4A2C, 0.8);
    return (t) => { c(t); f && f(t); b.forEach((x, i) => { x.position.y += Math.sin(t * 0.7 + i * 2) * 0.006; }); };
  },
  snow(p) {
    ground(p, 0xF7F3EA); for (let i = 0; i < 26; i++) { const o = arc(1, 16, 60)[0]; const m = add(p, new THREE.IcosahedronGeometry(2 + rnd() * 2, 1), flat(0xFFFBF3), o.x, 0, o.z); m.scale.y = 0.35; }
    trees(p, arc(60, 20, 62), true); houses(p, 7, 30, 48, true); hills(p, 0xEDE7DA, 0xF8F3E8);
    const ice = mat(0x9FDCE0, { transparent: true, opacity: 0.85, roughness: 0.15 }); [[0, 0], [1.6, 0], [-1.6, 0], [0.8, 1.4], [-0.8, 1.4], [0, 2.8]].forEach(([x, y]) => box(p, ice, 1.5, 1.4, 1.5, 13.5 + x, y + 0.7, -5)); flag(p, 13, 0);
    const b = G(17, 0, -2); b.rotation.y = -0.9; p.add(b); const w = flat(0xFFFDF6); const bd = add(b, new THREE.IcosahedronGeometry(1.7, 2), w, 0, 2, 0); bd.scale.set(1.35, 1, 0.95); add(b, new THREE.IcosahedronGeometry(0.95, 2), w, -2.4, 2.9, 0); for (const s of [-0.5, 0.5]) { add(b, new THREE.SphereGeometry(0.3, 10, 8), w, -2.3, 3.75, s); add(b, new THREE.SphereGeometry(0.1), mat(C.black), -3.15, 3.15, s * 0.7); } add(b, new THREE.SphereGeometry(0.2), mat(C.black), -3.35, 2.8, 0); for (const x of [-1.2, 1.2]) for (const z of [-0.8, 0.8]) cyl(b, w, 0.5, 0.55, 1.6, x, 0.8, z);
    const n = 500, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = rnd() * 90 - 45; a[i * 3 + 1] = rnd() * 35; a[i * 3 + 2] = rnd() * 60 - 40; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); p.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xFFFFFF, size: 0.24 })));
    return () => { for (let i = 0; i < n; i++) { a[i * 3 + 1] -= 0.035; if (a[i * 3 + 1] < 0) a[i * 3 + 1] = 35; } g.attributes.position.needsUpdate = true; };
  },
  cave(p) {
    ground(p, 0x8A6A52); const rk = [flat(0x7A5B47), flat(0x8F6C54), flat(0x6B4E3D)];
    for (let j = 0; j < 4; j++) for (let i = 0; i < 15; i++) { const a = (i / 14) * Math.PI, r = 15 + j * 1.5; add(p, new THREE.IcosahedronGeometry(3 + rnd() * 1.6, 1), rk[(i + j) % 3], Math.cos(a) * r + 4, Math.sin(a) * r * 0.95, -9 - j * 5); }
    for (let i = 0; i < 26; i++) { const o = arc(1, 24, 44)[0]; add(p, new THREE.IcosahedronGeometry(5 + rnd() * 4, 1), rk[i % 3], o.x, rnd() * 12, o.z); }
    const cr = []; [[10, -2, C.red], [12, -3, 0x3FB56B], [-9, -6, C.orange], [15, 2, C.yellow], [-12, 0, 0x3FB56B]].forEach(([x, z, c], i) => { const g = G(x, 0, z); p.add(g); const m = lamp(c); m.emissiveIntensity = 0.25; cr.push(m); for (let k = 0; k < 4; k++) add(g, new THREE.OctahedronGeometry(0.8), m, (k - 1.5) * 0.8, 1 + (k % 2) * 0.7, (k % 3) * 0.5, [0, k, (k - 1.5) * -0.2]).scale.y = 2; });
    return (t, L) => cr.forEach((m) => { m.emissiveIntensity = 0.2 + (L ? L.glow || 0 : 0) * 0.9; });
  },
  yard(p) { ground(p, 0xB9C877); patch(p, 0xEAD7A8, 5, 70, 14, 20); houses(p, 12, 26, 44); trees(p, arc(44, 22, 60)); hills(p, 0xA9B96E, 0xBBC57F);
    for (let i = 0; i < 16; i++) box(p, C.cream, 0.7, 2.6, 0.25, -14 + i * 1.7, 1.3, -11); box(p, C.cream, 27, 0.35, 0.2, -1.2, 1.7, -11.1);
    const d = G(-9, 0, -6); d.rotation.y = 0.5; p.add(d); box(d, C.wood, 5, 3.6, 4.4, 0, 1.8, 0); cyl(d, flat(C.red), 0.01, 4.1, 2.6, 0, 4.9, 0, [0, Math.PI / 4, 0], 4); cyl(d, 0x4A3426, 1.1, 1.1, 0.1, 0, 1.6, 2.2, [Math.PI / 2, 0, 0]); box(d, 0x4A3426, 2.2, 1.6, 0.1, 0, 0.8, 2.2); return clouds(p); },
  track(p) { ground(p, 0xB9C877); patch(p, 0xD98A5C, 60, 15, 2, 0, 0.03); for (const z of [-7.3, -2.5, 2.5, 7.3]) patch(p, 0xFFF6E2, 60, 0.25, 2, z, 0.05); for (let i = 0; i < 2; i++) for (let j = 0; j < 15; j++) patch(p, (i + j) % 2 ? 0xFFF6E2 : 0x4A3426, 1, 1, 13 + i, j - 7, 0.06);
    for (const z of [-8, 8]) cyl(p, C.cream, 0.22, 0.22, 8, 13.5, 4, z); box(p, C.red, 0.3, 1.8, 16, 13.5, 7.4, 0); trees(p, arc(44, 24, 60)); hills(p, 0xA9B96E, 0xBBC57F); for (let i = 0; i < 14; i++) person(p, [C.red, C.orange, 0x3E9A6B, C.yellow, C.cream][i % 5], -14 + i * 2.4, 0, -10.5 - (i % 2) * 1.6, i % 3 ? 0x33251F : 0x7A4A2C, 0.85); return clouds(p); },
  room(p) { ground(p, 0xD9AE78); for (let i = -14; i < 15; i++) patch(p, 0xC99B66, 0.12, 80, i * 3.2, 0, 0.03); const w = box(p, 0xF6E3BE, 110, 34, 1, 0, 17, -22); w.castShadow = false; box(p, 0xB98255, 110, 1.4, 1.3, 0, 0.7, -21.7);
    box(p, 0x47694F, 26, 10, 0.5, 12, 13, -21.3); box(p, C.wood, 27, 0.7, 0.9, 12, 7.8, -21); for (let i = 0; i < 4; i++) { const g = G(-26 + i * 15, 0, -14); p.add(g); box(g, 0xE3B97F, 7, 0.4, 4, 0, 4, 0); for (const a of [-3, 3]) box(g, 0x8A6A52, 0.35, 4, 3, a, 2, 0); }
    [[9, 5, C.red], [11.5, 3, C.yellow], [13, 6.5, 0x3E9A6B], [15, 4, C.orange], [8, 8, C.teal], [-6, 7, C.orange], [17, 7, C.red]].forEach(([x, z, c], i) => { const b = brick(p, c, 2, 1 + (i % 2), x, 0, z); b.rotation.y = i; }); const b = G(18, 0, -3); p.add(b); for (const s of [-1, 1]) { box(b, 0xC98F55, 5, 3, 0.3, 0, 1.5, s * 2); box(b, 0xC98F55, 0.3, 3, 4, s * 2.4, 1.5, 0); } return null; },
  shop(p) { ground(p, 0xE6CE9C); houses(p, 12, 28, 44); trees(p, arc(36, 26, 60)); hills(p, 0xCDB077, 0xD9BE86); const g = G(0, 0, -7); p.add(g); box(g, C.wood, 22, 3, 3, 0, 1.5, 0); box(g, 0xE3B97F, 23, 0.5, 3.8, 0, 3.2, 0); for (const x of [-10.5, 10.5]) cyl(g, C.cream, 0.25, 0.25, 10, x, 5, 0); for (let i = 0; i < 11; i++) box(g, i % 2 ? C.cream : C.red, 2.1, 0.25, 5, -10.5 + i * 2.1, 9.6, 0.8, [0.35, 0, 0]);
    [C.red, C.pink, 0x3E9A6B, C.yellow, C.orange].forEach((c, i) => { brick(g, c, 2, 2, -8 + i * 4, 3.45, 0); if (i % 2) brick(g, c, 2, 2, -8 + i * 4, 4.55, 0); }); return clouds(p); },
  town(p) { ground(p, 0xD8C894); patch(p, 0xA59A8C, 90, 13, 0, 0, 0.03); for (let i = 0; i < 16; i++) patch(p, 0xFFF6E2, 2.6, 0.35, -38 + i * 5, -3.6, 0.05); houses(p, 20, 20, 42); trees(p, arc(34, 20, 58)); hills(p, 0xA9B96E, 0xBBC57F);
    const h = G(17, 0, 0); p.add(h); for (const z of [-2.4, 2.4]) { brick(h, C.yellow, 2, 1, 0, 0, z); brick(h, C.orange, 2, 1, 0, 1.1, z); brick(h, C.yellow, 2, 1, 0, 2.2, z); } box(h, C.pink, 1.6, 3.2, 5.6, 0, 3.9, 0); cyl(h, flat(C.red), 0.01, 4.6, 2.6, 0, 6.8, 0, [0, Math.PI / 4, 0], 4); return clouds(p); },
};
PLACE.opening = (p) => PLACE.park(p, true);

// ---------- 모델 (공식 수업 모델의 움직임을 우리 그림으로) ----------
const ease = (k) => k * k * (3 - 2 * k);
const MODEL = {
  boat(p, S) { // 모터 팔이 보트를 물 쪽으로 밀어요
    const b = G(0, 0, -3); p.add(b); box(b, C.white, 13, 0.4, 8, 1, 0.2, 0); hub(b, 5, 0.4, -1.4); brick(b, C.green, 5, 2, -3.6, 0.4, 2.4); const m = motor(b, -3.6, 0.4, -1); wire(b, [[-2.6, 1.6, -1.6], [0, 4.6, -3.4], [3, 4.4, -3.4], [3, 1.9, -3.2]]);
    const arm = G(-3.6, 2.9, -1); b.add(arm); box(arm, C.pink, 6.6, 0.8, 0.9, 2.6, 0, 0); cyl(arm, C.red, 0.35, 0.35, 0.9, 0, 0.5, 0); box(arm, C.pink, 0.8, 2, 0.9, 5.6, -0.8, 0); arm.rotation.y = -0.15;
    const boat = G(0.8, 0.2, 3.4); p.add(boat); brick(boat, C.orange, 6, 4, 0, 0, 0); for (const z of [-1.5, 1.5]) box(boat, C.teal, 4, 0.9, 1, 0, 1.6, z); for (const x of [-2.5, 2.5]) brick(boat, C.green, 1, 4, x, 1.1, 0); person(boat, C.pink, -0.8, 1.1, 0); person(boat, C.green, 0.9, 1.1, 0, 0x2B201C);
    const z0 = boat.position.z; S.bob.push((t) => { if (boat.position.z > 5) { boat.position.y = 0.1 + Math.sin(t * 2) * 0.12; boat.rotation.z = Math.sin(t * 1.6) * 0.03; } });
    return { reset() { arm.rotation.y = -0.15; boat.position.set(0.8, 0.2, z0); boat.rotation.set(0, 0, 0); }, act: { motor: (n = 1) => S.tween(1500 * n, (k) => { arm.rotation.y = -0.15 - ease(k) * Math.PI * 2 * n; boat.position.z = z0 + Math.min(1, ease(k) * 3) * (4 + n); boat.position.x = 0.8 + Math.min(1, ease(k) * 3) * 3 * n; }) } };
  },
  carousel(p, S) {
    box(p, C.white, 14, 0.4, 9, 0, 0.2, 0); hub(p, 4, 0.4, -2); motor(p, 0, 0.4, 1.2); wire(p, [[1, 1.6, 0.6], [2.4, 2.4, -0.4], [2, 1.4, -1.6]]);
    const r = G(0, 2.9, 1.2); p.add(r); brick(r, C.green, 2, 2, 0, 0, 0, 0.9); add(r, new THREE.ConeGeometry(1, 2.6, 20), mat(C.orange), 0, 2.2, 0); cyl(r, C.white, 0.14, 0.14, 2.6, 0, 4.4, 0); box(r, C.red, 1.9, 1.2, 0.1, 1, 5.1, 0);
    [[C.green, 0], [C.blue, Math.PI]].forEach(([c, a], i) => { const g = G(); g.rotation.y = a; r.add(g); box(g, C.green, 4.4, 0.5, 1.6, 2, 0.5, 0); box(g, C.orange, 2, 0.6, 1.8, 3, 0.95, 0, [0, 0, 0.12]); cyl(g, C.pink, 1.7, 1.7, 0.45, 5.6, 1, 0); person(g, c, 5.6, 1.2, 0, i ? 0xB5673A : 0x2B201C); });
    let v = 1; return { reset() { r.rotation.y = 0; v = 1; }, act: { speed: (n) => { v = n || 1; return S.wait(500); }, motor: (n = 2) => { const a = r.rotation.y; return S.tween(Math.abs(n) * 1500 / v, (k) => { r.rotation.y = a - ease(k) * Math.PI * 2 * n; }); } } };
  },
  sled(p, S) {
    const c = G(-5, 0, 0); p.add(c); box(c, C.orange, 9, 1, 4, 1.4, 1.5, 0); hub(c, -1.2, 2, 0); person(c, C.blue, 2.6, 1.9, 0, 0xB5673A); box(c, C.red, 0.5, 1.8, 1.8, 1.7, 2.7, 0); brick(c, C.blue, 2, 3, 4.8, 2, 0, 0.8); for (const z of [-1.5, 1.5]) { box(c, C.orange, 4, 0.3, 0.9, 5.6, 0.3, z); box(c, C.orange, 1.2, 0.3, 0.9, 7.9, 0.65, z, [0, 0, 0.6]); box(c, C.orange, 0.7, 1, 0.7, 4.8, 0.8, z); }
    const w = [wheel(c, 2, -2.8, 2, -2.9), wheel(c, 2, -2.8, 2, 2.9)]; wire(c, [[-3, 3, 1], [-5, 6.5, 0.6], [-3.4, 8, 0], [-1.6, 5, 0]]); const x0 = -9;
    const go = (d, ms) => { const x = c.position.x, z = c.position.z, a = c.rotation.y; return S.tween(ms, (k) => { const e = ease(k); c.position.x = x + Math.cos(a) * d * e; c.position.z = z - Math.sin(a) * d * e; w.forEach((q) => { q.userData.spin.rotation.z = -(d * e) / 2; }); }); };
    c.position.x = x0; return { cam: { at: () => c.position.x + 4 }, reset() { c.position.set(x0, 0, 0); c.rotation.y = 0; }, act: { go: (n) => go(n * 4.2, 700 + Math.abs(n) * 800) } };
  },
  cavecar(p, S) {
    const c = G(-3, 0, 0); p.add(c); brick(c, C.green, 9, 4, 0.6, 1.2, 0, 0.7); for (const z of [-1.7, 1.7]) box(c, C.orange, 7, 0.9, 0.7, -0.4, 2.2, z); hub(c, -1.6, 2.1, 0); person(c, C.red, 1.9, 1.9, 0, 0x2B201C); box(c, C.pink, 2.2, 1, 1.2, 3.8, 2.4, 0);
    [[-3, -2.6], [-3, 2.6], [3, -2.6], [3, 2.6]].forEach(([x, z]) => wheel(c, 1.3, x, 1.3, z, C.teal, 0.6)); box(c, C.teal, 1.3, 3, 3, 5.4, 2.7, 0); wire(c, [[-2, 4.6, 0], [0, 9, 0.4], [3.6, 8, 0.4], [5, 4.2, 0]]);
    const m = lamp(0xFFE87A); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) box(c, m, 0.15, 0.82, 0.82, 6.12, 1.8 + i * 0.9, (j - 1) * 0.9);
    const L = new THREE.SpotLight(0xFFDF8A, 0, 60, 0.75, 0.6, 0.6); L.position.set(6.6, 3, 0); L.target.position.set(16, 1, 0); c.add(L, L.target); const cone = new THREE.Mesh(new THREE.ConeGeometry(5, 15, 30, 1, true), new THREE.MeshBasicMaterial({ color: 0xFFE28A, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); cone.rotation.z = Math.PI / 2; cone.position.set(13.6, 2.7, 0); c.add(cone);
    const set = (v, c = 0xFFE87A) => { for (const q of [m.color, m.emissive, L.color, cone.material.color]) q.set(c); m.emissiveIntensity = v * 1.6; L.intensity = v * 90; cone.material.opacity = v * 0.2; S.glow = v; };
    return { reset() { set(0); }, show() { set(1); }, act: { on: (c) => { set(1, c === 'green' ? 0x4FD07A : undefined); return S.wait(250); }, off: () => { set(0); return S.wait(250); } } };
  },
  wheel(p, S) { const f = ferris(p, 0, -4, 0.92); person(p, C.red, -5, 0, 5); person(p, C.blue, -2.2, 0, 6, 0xB5673A); person(p, C.green, 0.6, 0, 6, 0x2B201C); person(p, C.pink, 3.4, 0, 5); S.bob.push((t) => f(t * 1.6)); return { cam: { k: 1.55, y: 11, el: 0.12 }, reset() {}, act: {} }; },
  kiki(p, S) {
    const c = G(-1, 0, 0); p.add(c); hub(c, -1, 1.2, 0, 7, 4); for (const z of [-2.2, 2.2]) box(c, C.teal, 7, 1.4, 0.6, -0.6, 0.9, z); const h = G(2.6, 1.4, 0); c.add(h); box(h, C.white, 1.4, 2, 2, 0.9, 0.7, 0); cyl(h, C.black, 0.72, 0.72, 0.2, 1.62, 0.7, 0, [0, 0, Math.PI / 2]); const e = mat(C.grey); cyl(h, e, 0.4, 0.4, 0.24, 1.64, 0.7, 0, [0, 0, Math.PI / 2]);
    for (const z of [-1.35, 1.35]) eye(h, 0.6, 2.7, z, 0.6, Math.PI / 2); box(h, C.pink, 0.9, 2.4, 1.2, -0.3, 2.7, 0); const cap = box(h, C.teal, 1.6, 1.1, 4.4, -1, 4, 0, [0, 0, 0.25]); wire(c, [[2.6, 2, 1.4], [0, 4.8, 2.6], [-3, 4.6, 2], [-4.4, 2.4, 1]]); const tail = box(c, C.teal, 2.2, 0.5, 0.5, -5.4, 3, 0, [0, 0, -0.5]);
    const base = G(6.6, 0, 0); p.add(base); const col = { blue: C.blue, yellow: C.yellow, green: C.green }, bs = {}; Object.keys(col).forEach((k, i) => { bs[k] = brick(base, col[k], 2, 3, 0, 0, (i - 1) * 4.2, 1.8); }); const home = Object.fromEntries(Object.entries(bs).map(([k, b]) => [k, b.position.clone()]));
    return { reset() { Object.entries(bs).forEach(([k, b]) => b.position.copy(home[k])); h.rotation.z = 0; }, act: { see: async (k) => { const b = bs[k], a = b.position.clone(); await S.tween(700, (t) => { b.position.lerpVectors(a, new THREE.Vector3(-3, 0.3, 0), ease(t)); b.position.y += Math.sin(t * Math.PI) * 1.4; }); }, say: async (s) => { S.say(s); await S.tween(1100, (t) => { h.rotation.z = Math.sin(t * Math.PI * 6) * 0.1; tail.rotation.y = Math.sin(t * Math.PI * 8) * 0.6; }); Object.entries(bs).forEach(([k, b]) => b.position.copy(home[k])); } } };
  },
  hopper(p, S) {
    const c = G(-9, 0, 0); p.add(c); const b = G(0, 1.7, 0); c.add(b); hub(b, 0, 0, 0, 6, 4.2); for (const z of [-1.2, 1.2]) eye(b, 3.1, 1.6, z, 0.85, Math.PI / 2); wire(b, [[-3, 1, 1], [-5.4, 2.6, 1.6], [-6, 1.4, 0], [-3, 1, -1]]); for (const z of [-1, 1]) wire(b, [[2.6, 2.7, z], [3.4, 5.2, z * 1.6], [5.6, 6.2, z * 2.2]], 0.12);
    const legs = []; for (const z of [-2.6, 2.6]) { const l = G(1, 0.9, z); b.add(l); cyl(l, C.teal, 1, 1, 0.8, 0, 0, 0, [Math.PI / 2, 0, 0]); box(l, C.black, 0.6, 2.8, 0.6, 0.5, -1.2, 0, [0, 0, 0.35]); box(l, C.black, 1.4, 0.5, 0.7, 1.2, -2.4, 0); legs.push(l); const l2 = G(-2, 0.6, z); b.add(l2); box(l2, C.black, 0.6, 2.4, 0.6, -0.4, -1, 0, [0, 0, -0.35]); box(l2, C.black, 1.3, 0.5, 0.7, -0.4, -2, 0); }
    let v = 50; const disp = (...a) => S.say(...a); return { cam: { k: 0.9, at: () => c.position.x + 1 }, reset() { c.position.set(-9, 0, 0); b.position.y = 1.7; b.rotation.z = 0; v = 50; }, act: { pair: () => S.wait(400), speed: (n) => { v = n; return S.wait(400); }, count: (n) => { disp(String(n), 800); return S.wait(900); }, hop: (n = 10) => { const d = Math.min(24, v * n / 22), hops = Math.max(3, Math.round(d / 2)); return S.tween(Math.min(6000, n * 420), (k) => { c.position.x = -9 + d * k; const q = (k * hops) % 1; b.position.y = 1.7 + Math.sin(q * Math.PI) * 0.9; b.rotation.z = Math.sin(q * Math.PI * 2) * 0.08; legs.forEach((l) => { l.rotation.z = Math.sin(q * Math.PI * 2) * 0.5; }); }); } } };
  },
  grabber(p, S) {
    const c = G(-4, 4.4, 1); c.rotation.z = -0.22; p.add(c); hub(c, 0, -1, 0, 6, 3.6); box(c, C.pink, 0.9, 1.3, 2, -2.3, 2.3, 0); box(c, C.black, 0.9, 5, 1, -3, 2.6, 0); const s = box(c, C.white, 1.6, 1.4, 1.6, -2, 4.6, 0); const key = cyl(c, C.black, 0.6, 0.6, 0.7, -0.9, 4.6, 0, [0, 0, Math.PI / 2]);
    box(c, C.teal, 4, 1.4, 1.6, 4.6, 0.3, 0); box(c, C.white, 2, 2, 2, 7, 0.3, 0); box(c, C.pink, 1.3, 1.3, 2.4, 8.5, 0.3, 0); wire(c, [[-2.4, 4, 0.8], [-4.6, 2, 1.6], [-2, -1.8, 1.6], [6.6, -0.8, 1.1]]);
    const J = [G(9, 1, 0), G(9, -0.4, 0)]; J.forEach((j, i) => { c.add(j); const f = i ? -1 : 1; for (const z of [-0.8, 0.8]) { box(j, C.black, 3, 0.5, 0.4, 1.3, f * 0.6, z, [0, 0, f * 0.4]); box(j, C.black, 2.2, 0.5, 0.4, 3.3, f * 0.75, z, [0, 0, f * -0.5]); } });
    const t = brick(p, C.red, 2, 2, 8.6, 0, 1, 1.4), t0 = t.position.clone(); const set = (o) => { J[0].rotation.z = o; J[1].rotation.z = -o; }; set(0.45); let y0 = c.position.y;
    return { reset() { set(0); c.position.y = y0; c.rotation.z = -0.22; key.position.x = -0.9; t.position.copy(t0); t.rotation.z = 0; }, show() { set(0.45); }, act: { open: async () => { key.position.x = -1.2; await S.tween(700, (k) => set(ease(k) * 0.5)); await S.tween(800, (k) => { c.position.y = y0 - ease(k) * 0.9; }); }, close: async () => { key.position.x = -0.9; await S.tween(500, (k) => set(0.5 - ease(k) * 0.34)); const ty = t.position.y; await S.tween(1100, (k) => { const e = ease(k); c.position.y = y0 - 0.9 + e * 3.2; t.position.y = ty + e * 3.2; }); await S.wait(500); } } };
  },
  robot(p, S) {
    box(p, C.yellow, 13, 0.6, 8, 0, 0.3, 0); const hb = G(3.4, 0.6, -2.4); p.add(hb); box(hb, C.yellow, 4.6, 7, 1.6, 0, 3.5, 0); const scr = box(hb, C.white, 4.2, 6.6, 0.3, 0, 3.5, 0.9); const px = lamp(0xFFB52E); const D = { heart: ['01010', '11111', '11111', '01110', '00100'], smile: ['00000', '01010', '00000', '10001', '01110'], sad: ['00000', '01010', '00000', '01110', '10001'] }, cells = []; for (let i = 0; i < 25; i++) cells.push(box(hb, px.clone(), 0.55, 0.55, 0.12, (i % 5 - 2) * 0.68, 5 - Math.floor(i / 5) * 0.68, 1.1)); const show = (n) => cells.forEach((m, i) => { const on = D[n] && D[n][Math.floor(i / 5)][i % 5] === '1'; m.material.emissiveIntensity = on ? 1.3 : 0; m.material.color.set(on ? 0xFFB52E : 0xE9E4D8); });
    box(p, C.white, 1.8, 1.6, 1.6, 3.4, 1.4, 1.4); cyl(p, C.black, 0.6, 0.6, 0.2, 3.4, 1.5, 2.25, [Math.PI / 2, 0, 0]); for (const s of [-1, 1]) box(p, C.teal, 3, 0.7, 1.8, 3.4 + s * 2.6, 1, 2, [0, s * -0.5, 0]);
    const base = G(-3.6, 0.6, 0); p.add(base); box(base, C.white, 4, 2, 3.4, 0, 1, 0); cyl(base, C.teal, 1.2, 1.2, 0.4, 0, 2.2, 0); const n = G(0, 2.4, 0); base.add(n); box(n, C.pink, 1.4, 1.2, 1.4, 0, 0.6, 0); const hd = G(0, 1.2, 0); n.add(hd); box(hd, C.teal, 1.8, 4, 1.8, 0, 2, -0.3); box(hd, C.white, 4.6, 2, 1.8, 0, 4.9, 0.3); const el = [lamp(0xFFFFFF), lamp(0xFFFFFF)]; [-1.2, 1.2].forEach((x, i) => { cyl(hd, C.black, 0.8, 0.8, 0.2, x, 4.9, 1.25, [Math.PI / 2, 0, 0]); cyl(hd, el[i], 0.36, 0.36, 0.24, x, 4.9, 1.28, [Math.PI / 2, 0, 0]); }); wire(p, [[-3.4, 5, -1.4], [-1, 8, -2.6], [1, 6, -3], [1.4, 4, -3]]);
    const card = { magenta: brick(p, C.pink, 2, 2, 8, 0, 3.4), red: brick(p, C.red, 2, 2, 10.4, 0, 3.4), green: brick(p, C.green, 2, 2, 12.8, 0, 3.4) }, home = Object.fromEntries(Object.entries(card).map(([k, b]) => [k, b.position.clone()])); show('heart');
    const swing = (o, ax, d) => { const a = o.rotation[ax]; return S.tween(260 + Math.abs(d) * 5, (k) => { o.rotation[ax] = a + ease(k) * d * Math.PI / 180; }); };
    return { reset() { hd.rotation.x = 0; n.rotation.y = 0; show('heart'); el.forEach((m) => { m.emissiveIntensity = 0.8; }); Object.entries(card).forEach(([k, b]) => b.position.copy(home[k])); }, act: { see: (k) => { const b = card[k], a = b.position.clone(); return S.tween(800, (t) => { b.position.lerpVectors(a, new THREE.Vector3(3.4, 0.7, 3.6), ease(t)); b.position.y += Math.sin(t * Math.PI) * 2; }); }, nod: (d) => swing(hd, 'x', d), shake: (d) => swing(n, 'y', d), show: (k) => { show(k); return S.wait(450); }, say: (s) => { S.say(s); return S.wait(800); } } };
  },
  cart(p, S) {
    const c = G(-12, 0, 0); p.add(c); box(c, C.yellow, 9, 0.8, 5, 0, 2, 0); hub(c, -1.6, 2.3, 0, 4.6, 4); for (const z of [-2.3, 2.3]) box(c, C.black, 5, 1.6, 0.5, 2.6, 3.2, z); box(c, C.black, 0.5, 1.6, 4.6, 5, 3.2, 0); box(c, C.pink, 2.4, 0.6, 0.6, 2.6, 4.1, 2.35); const par = brick(c, C.orange, 3, 3, 2.6, 2.4, 0, 1.6);
    const w = [wheel(c, 2, 2.6, 2, -3.3), wheel(c, 2, 2.6, 2, 3.3)]; const bk = G(-4, 0, 0); c.add(bk); [-0.5, 0.5].forEach((z) => w.push(wheel(bk, 0.9, 0, 0.9, z, C.black, 0.6))); box(c, C.white, 0.8, 1, 3, 5.1, 1.7, 0); for (const z of [-0.8, 0.8]) cyl(c, C.black, 0.4, 0.4, 0.1, 5.55, 1.7, z, [0, 0, Math.PI / 2]);
    const go = (d, ms, bump) => { const x = c.position.x, z = c.position.z, a = c.rotation.y, st = bk.rotation.y; return S.tween(ms, (k) => { const e = bump ? k : ease(k); c.position.x = x + d * e * Math.cos(a); c.position.z = z - d * e * Math.sin(a); c.rotation.y = a - st * e * (d > 0 ? 1 : -1); w.forEach((q, i) => { q.userData.spin.rotation.z = -d * e / (i < 2 ? 2 : 0.9); }); }); };
    return { cam: { k: 0.95, at: () => c.position.x + 2 }, reset() { c.position.set(-12, 0, 0); c.rotation.set(0, 0, 0); bk.rotation.y = 0; par.position.set(2.6, 2.4, 0); par.rotation.z = 0; }, act: { set: () => S.wait(350), steer: (d) => { bk.rotation.y = d * Math.PI / 180; return S.wait(500); }, wait: () => S.wait(900),
      until: async (cm) => { if (cm > 0) return go(16.6, 2200); await go(21.6, 2300, true); S.say('쿵!'); await S.tween(500, (k) => { c.rotation.z = Math.sin(k * Math.PI * 3) * 0.05 * (1 - k); par.position.x = 2.6 + k * 1.6; par.rotation.z = -k * 0.3; }); }, back: (d) => go(-d * 0.18, 1500), fwd: (d) => go(d * 0.18, 1500) } };
  },
};

// ---------- 무대 ----------
export function createStage(el, { place, model }) {
  const r = new THREE.WebGLRenderer({ antialias: true }); r.setPixelRatio(Math.min(devicePixelRatio, 1.75)); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.12; el.append(r.domElement);
  const s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, 0.5, 400), dark = place === 'cave', cold = place === 'snow', L = { ...WARM, ...(dark ? { sky: ['#5C4335', '#8A6A52'], sun: 0xE8B98A, hemi: 0xC9A184, low: 0x4A3426 } : cold ? { sky: ['#CFE3E2', '#FFF7E8'], sun: 0xFFF0D8, hemi: 0xFFFFFF, low: 0xD8D2C4 } : {}) };
  const cv = document.createElement('canvas'); cv.width = 4; cv.height = 256; const x = cv.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, L.sky[0]); gr.addColorStop(0.75, L.sky[1]); x.fillStyle = gr; x.fillRect(0, 0, 4, 256); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; s.background = tx; s.fog = new THREE.Fog(L.sky[1], dark ? 40 : 55, dark ? 90 : 135);
  s.add(new THREE.HemisphereLight(L.hemi, L.low, dark ? 1.3 : 1.5)); const sun = new THREE.DirectionalLight(L.sun, dark ? 0.8 : 2.5); sun.position.set(-16, 30, 20); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -38, right: 38, top: 34, bottom: -30, far: 100 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04; s.add(sun);
  seed = 7; const world = G(); s.add(world); let gen = 0, disposed = false; const jobs = new Set(), S = { bob: [], glow: 0, say() {}, wait: (ms) => S.tween(ms, () => {}), tween: (ms, f) => new Promise((ok, no) => { jobs.add({ ms, f, ok, no, g: gen, t0: performance.now() }); }) };
  const tick = (PLACE[place] || PLACE.park)(world), mg = G(); s.add(mg); const M = MODEL[model](mg, S); M.reset(); M.show && M.show();
  let view = { dist: 34, el: 0.33, az: 0.35, shift: 0.2, y: 3 }, cur = null, fx = 0, last = 0, drag = null, off = 0;
  const cv2 = r.domElement; cv2.addEventListener('pointerdown', (e) => { drag = e.clientX; }); addEventListener('pointermove', (e) => { if (drag != null) { off -= (e.clientX - drag) * 0.006; drag = e.clientX; } }); addEventListener('pointerup', () => { drag = null; });
  let W = 0, H = 0; const size = () => { W = el.clientWidth; H = el.clientHeight; r.setSize(W, H); cam.aspect = W / H; }; size(); addEventListener('resize', size);
  const t0 = performance.now(); (function loop() {
    if (disposed) return; requestAnimationFrame(loop); const now = performance.now(), t = (now - t0) / 1000;
    for (const j of [...jobs]) { if (j.g !== gen) { jobs.delete(j); j.no(new Error('stop')); continue; } const k = Math.min(1, (now - j.t0) / j.ms); j.f(k); if (k >= 1) { jobs.delete(j); j.ok(); } }
    tick && tick(t, S); S.bob.forEach((f) => f(t)); const at = M.cam && M.cam.at ? M.cam.at() : 0, e = 1 - Math.exp(-(now - last) / 330); last = now; if (!cur) { cur = { ...view }; fx = at; } for (const k in view) cur[k] += (view[k] - cur[k]) * e; fx += (at - fx) * e;
    const wide = W > 760, a = cur.az + off + Math.sin(t * 0.16) * 0.1, d = cur.dist * (wide ? 1 : 1.35); cam.position.set(fx + Math.sin(a) * Math.cos(cur.el) * d, Math.sin(cur.el) * d + 2, Math.cos(a) * Math.cos(cur.el) * d); cam.lookAt(fx, cur.y, 0); if (wide) cam.setViewOffset(W, H, -W * cur.shift, 0, W, H); else cam.setViewOffset(W, H, 0, H * 0.24, W, H); r.render(s, cam);
  })();
  return {
    view(v) { const w = { dist: 34, el: 0.33, az: 0.35, shift: 0.2, y: 3, ...v }, m = M.cam || {}; view = { ...w, dist: w.dist * (m.k || 1), y: m.y || w.y, el: m.el || w.el, az: m.az != null ? m.az + (w.az - 0.35) * 0.35 : w.az }; off = 0; },
    onSay(f) { S.say = f; }, reset() { gen++; M.reset(); }, idle() { gen++; M.reset(); M.show && M.show(); },
    act(name, v) { return name === 'pause' ? S.wait(Math.min(3000, v * 1000)) : M.act[name] ? M.act[name](v) : S.wait(350); },
  };
}
