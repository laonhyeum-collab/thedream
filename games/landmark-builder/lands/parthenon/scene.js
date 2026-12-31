// 아테네 언덕과 파르테논 신전. 1칸 = 진짜 2m
import { THREE, unit, dm, C, mat, rnd, calm } from '../../stage.js';

const FLOOR = 1.2, TALL = 5.2, X = 7, Z = 16;       // 바닥 높이, 기둥 높이, 기둥 줄의 절반 너비·길이
// 여러 모양을 하나로 합쳐서 빨리 그려요
function merge(list) {
  const p = [], n = []; list.forEach((g0) => { const g = g0.index ? g0.toNonIndexed() : g0; p.push(...g.attributes.position.array); n.push(...g.attributes.normal.array); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.userData.keep = true; return g;
}
function columnGeo() {                              // 골이 파인 도리스식 기둥: 아래가 살짝 굵어요
  const N = 40, sh = new THREE.CylinderGeometry(0.4, 0.52, TALL - 0.62, N, 6, true), a = sh.attributes.position;
  for (let i = 0; i < a.count; i++) { const k = i % (N + 1), y = a.getY(i) / (TALL - 0.62) + 0.5, s = (k % 2 ? 0.88 : 1) * (1 + Math.sin(y * Math.PI) * 0.035); a.setX(i, a.getX(i) * s); a.setZ(i, a.getZ(i) * s); }
  sh.translate(0, (TALL - 0.62) / 2, 0); const g = sh.toNonIndexed(); g.computeVertexNormals();
  return merge([g, new THREE.CylinderGeometry(0.66, 0.41, 0.36, 24).translate(0, TALL - 0.44, 0), new THREE.BoxGeometry(1.4, 0.26, 1.4).translate(0, TALL - 0.13, 0)]);
}
const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);

const cam = { az: 0.16, el: 0.1, d: 36, y: 3.8, x: 0, z: Z };
export const conf = {
  // 지중해의 맑은 오후: 바위 언덕 위 대리석 신전, 아래로 펼쳐진 하얀 도시
  toy: true, mood: { air: { n: 40, kind: 'leaf', cols: ['#A9B26A', '#C9C285', '#8F9C58'], size: 0.26, fall: 0.6, wind: [1.8, 0.4] }, puff: '#F2E4C8' },
  real: { flat: 0.76, sunDir: [-0.7, 0.3, -0.64], cloud: 0.3, glow: '#FFC078', lit: '#FFFFFF', dim: '#C9B8AC', sunC: '#FFE0B4', sun: 4.6, env: 0.9, hemi: 0.35, near: 120, far: 430, expo: 0.94, bloom: 0.4, floor: '#B8A67E', skin: [['marble', { s: 1.6, wear: 0.4 }], ['marble', { s: 1.6, wear: 0.4 }]] },
  sky: ['#3F8FBE', '#EFDCC0'], sun: [26, 30, 34], paint: ['#F2E6CF', '#F2E6CF'], kid: 1.15, count: 8, spot: [13.5, 21, 1.5, 0, 16], show: { d: 66, wide: 19, y: 5.6, el: 0.15, az: 0.6 }, focus: [{ ...cam, d: 30, x: -2 }, cam, cam], fall: { ...cam, d: 40, el: 0.16 }, guard: { ...cam, d: 44, y: 4.6, el: 0.13 }, fires: [[-5, 4, 14], [5, 4, 14], [0, 4, 5], [0, 4, -8]] };

export function scene(K) {
  const { E, c1: colM, c2: roofM, Real: L } = K; let winM = null;
  const add = (g, geo, m, x, y, z) => { const k = new THREE.Mesh(geo, m); k.position.set(x, y, z); k.castShadow = k.receiveShadow = true; g.add(k); return k; };
  const place = (mesh, i, x, y, z, sx, sy = sx, sz = sx, ry = 0) => { dm.rotation.set(0, ry, 0); dm.position.set(x, y, z); dm.scale.set(sx, sy, sz); dm.updateMatrix(); mesh.setMatrixAt(i, dm.matrix); };
  // ───── 아테네 언덕: 바위 언덕, 아래쪽 하얀 도시, 올리브나무와 사이프러스, 먼 산 ─────
  const home = (g) => {
    const n2 = L.noise, sf = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, edge = (x, z) => Math.hypot(x / 1.05, (z + 2) / 1.25) + (n2('fbm', x * 0.03 + 0.2, z * 0.03) - 0.5) * 12;
    const H = L.vista(g, { flat: 34, rise: 120, h: 40, low: 1.4, cols: ['#8E8E4C', '#B9A765', '#C3AD84', '#D9C294'], cz: -60, n: 200, cut: (x, z, y) => { const e = edge(x, z), k = sf(27, 40, e); return y * k - k * 12 + (n2('ridge', x * 0.05, z * 0.05) - 0.5) * 3.4 * sf(24, 30, e) * (1 - sf(40, 50, e)); }, mix: (x, y, z, s) => [Math.max((1 - sf(20, 29, edge(x, z))) * 0.9, 0.28), sf(0.1, 0.34, s)] });
    const S = K.Toy.scatter, up = (x, z) => edge(x, z) < 26 && !(Math.abs(x) < 11 && Math.abs(z) < 21) && !(z > 16 && Math.abs(x) < 13), low = (x, z) => edge(x, z) > 42;
    // 도시: 하얀 벽, 붉은 기와
    const homes = S(330, 260, 200, 5.2, (x, z) => low(x, z) && H(x, z) < -2 && Math.hypot(x, z) < 135 && !(z > 50 && Math.abs(x) < 30), 0, -30), wall = L.pbr('#FFFFFF', 'plain', { wear: 0.35 }), tileM = L.pbr('#C4714A', 'tile', { s: 1, wear: 0.4 }), box1 = K.Toy.Rb(1, 1, 1, 0.03, 1), rg = new THREE.CylinderGeometry(0.06, 0.76, 1, 4, 1); rg.rotateY(Math.PI / 4); const rq = rg.toNonIndexed(); rq.computeVertexNormals();
    const size = homes.map(([x, z], i) => [3 + rnd() * 2.8, 2 + rnd() * 2.6, 3 + rnd() * 2.4, Math.round(rnd() * 4) * 0.3 + Math.atan2(x, z)]); K.many(g, box1, wall, homes, ([x, z], i, d) => { const [w, h, e, r] = size[i]; d.position.set(x, H(x, z) + h / 2 - 0.4, z); d.scale.set(w, h + 0.8, e); d.rotation.y = r; }, ['#FFF8EC', '#F6E2C6', '#FFF1DC', '#EED3B0']); K.many(g, rq, tileM, homes, ([x, z], i, d) => { const [w, h, e, r] = size[i]; d.position.set(x, H(x, z) + h + 0.5, z); d.scale.set(w * 1.12, 1.1, e * 1.12); d.rotation.y = r; }, ['#FFFFFF', '#EBD3C2', '#FFE9D8']);
    winM = K.mat('#6B5444', { emissive: '#FFB84D', emissiveIntensity: 0.001 }); const W = homes.flatMap((p, i) => [0, 1, 2, 3].map((s) => [p, i, s])); K.many(g, box1, winM, W, ([[x, z], i, s], _, d) => { const [w, h, e, r] = size[i], a = (s % 2 - 0.5) * w * 0.5, b = (s < 2 ? 1 : -1) * (e / 2 + 0.02), c = Math.cos(r), n = Math.sin(r); d.position.set(x + a * c + b * n, H(x, z) + h * 0.55, z - a * n + b * c); d.scale.set(w * 0.16, h * 0.3, 0.08); d.rotation.y = r; });
    const olive = { hAt: H, fir: 0, cols: ['#8F9A66', '#A2AB78', '#7D8A58', '#97A36A'] }; L.trees(g, S(26, 60, 70, 4, up), { ...olive, s: 0.75 }); L.trees(g, S(190, 240, 190, 4, (x, z) => low(x, z) && homes.every((h) => Math.hypot(h[0] - x, h[1] - z) > 3.4), 0, -30), { ...olive, s: 0.95, cast: false, far: true }); L.slims(g, S(70, 220, 170, 5, (x, z) => low(x, z) || (up(x, z) && Math.abs(x) > 15), 0, -20), { hAt: H, s: 1 });
    L.rocks(g, S(120, 90, 100, 1.8, (x, z) => edge(x, z) > 14 && edge(x, z) < 44 && !(Math.abs(x) < 11 && Math.abs(z) < 20)).map(([x, z], i) => [x, z, i % 7 ? 0.4 + (i % 3) * 0.2 : 1.7]), { hAt: H, col: '#CDB991' }); L.tufts(g, S(900, 64, 76, 0.55, (x, z) => up(x, z) && n2('fbm', x * 0.05, z * 0.05) > 0.46), { hAt: H, s: 0.7, cols: ['#C4B468', '#A8A858', '#D8C680'] });
    // 부서진 기둥 토막과 주춧돌
    const old = L.pbr('#E6D6B8', 'marble', { s: 1.6, wear: 0.6 }); for (const [x, z, r] of [[-15, 12, 0.4], [-17, 4, 1.3], [16, -6, 0.9], [-16, -10, 2], [15, 15, 2.5]]) { const q = add(g, new THREE.CylinderGeometry(0.72, 0.76, 1.5, 24), old, x, 0.7, z); q.rotation.set(Math.PI / 2, 0, r); add(g, K.Toy.Rb(1.7, 0.7, 1.1, 0.08), old, x + 2.1, 0.3, z + 1).rotation.y = r; }
    L.mist(g, [[-60, -6, -90, 170, 16, 0.4], [60, -6, -100, 180, 18, 0.4], [0, 4, -150, 300, 34, 0.5]], '#F6E6CC'); K.fx.sky(g);
  };

  // ───── 신전 ─────
  const stone = L.pbr('#E8D8B8', 'marble', { s: 1.2, wear: 0.7 }), dark = L.pbr('#B88F62', 'plain', { wear: 0.5 }), fig = L.pbr('#FBF1DE', 'marble', { s: 3, wear: 0.4 });
  const steps = new THREE.Group(); K.solid.add(steps); [[18.6, 36.6, 0.2], [17.4, 35.4, 0.6], [16.2, 34.2, 1]].forEach(([w, d, y]) => add(steps, K.Toy.Rb(w, 0.42, d, 0.04, 1), stone, 0, y, 0));
  const seam = E.im(unit, mat('#CDB98F'), 44, false, steps); let q = 0; for (const s of [-1, 1]) for (let i = 0; i < 11; i++) { place(seam, q++, -8 + i * 1.6, 0.6, s * 17.71, 0.05, 0.38, 0.02); place(seam, q++, -8.4 + i * 1.68, 0.2, s * 18.31, 0.05, 0.38, 0.02); }
  const colG = columnGeo();
  const column = (x, z, m = colM) => { const g = new THREE.Group(), k = new THREE.Mesh(colG, m); k.position.set(x, FLOOR, z); k.castShadow = k.receiveShadow = true; g.add(k); return g; };
  const frontX = (n) => Array.from({ length: n }, (_, i) => -X + i * 2 * X / (n - 1)), sideZ = Array.from({ length: 15 }, (_, i) => Z - 2 - i * 2);
  function cella() {                                 // 안쪽 방: 벽, 문, 아테나 여신상
    const g = new THREE.Group(), w = L.pbr('#DEC9A0', 'block', { s: 0.9, wear: 0.5 }); add(g, merge([box(0.5, TALL, 24, -4.4, 0, 0), box(0.5, TALL, 24, 4.4, 0, 0), box(9.3, TALL, 0.5, 0, 0, -12), box(3, TALL, 0.5, -3.15, 0, 12), box(3, TALL, 0.5, 3.15, 0, 12), box(3.4, 0.9, 0.5, 0, 2.15, 12)]), w, 0, FLOOR + TALL / 2, 0);
    const gold = mat('#E3A72F', { metalness: 0.35, roughness: 0.4 }); add(g, new THREE.CylinderGeometry(0.5, 0.95, 2.4, 12), gold, 0, FLOOR + 1.3, 8); add(g, new THREE.SphereGeometry(0.42, 16, 12), gold, 0, FLOOR + 2.95, 8); add(g, new THREE.ConeGeometry(0.36, 0.6, 12), gold, 0, FLOOR + 3.45, 8); return g;
  }
  function roof() {
    const g = new THREE.Group(), y = FLOOR + TALL, tri = (w, h, y0 = 0) => { const s = new THREE.Shape(); s.moveTo(-w, y0); s.lineTo(w, y0); s.lineTo(0, h + y0); s.closePath(); return s; };
    add(g, merge([box(15.6, 0.5, 33.6, 0, 0.25, 0), box(15.3, 0.62, 33.3, 0, 0.8, 0), box(16.9, 0.26, 34.9, 0, 1.24, 0)]), roofM, 0, y, 0);
    const T = []; for (let i = 0; i < 15; i++) for (const s of [-1, 1]) T.push([-7.3 + i * 1.043, s * 16.68, 0]); for (let i = 0; i < 32; i++) for (const s of [-1, 1]) T.push([s * 7.68, -16.1 + i * 1.04, 1]);
    const tg = E.im(unit, dark, T.length * 3, false, g); T.forEach(([x, z, side], i) => { for (let k = 0; k < 3; k++) place(tg, i * 3 + k, x + (side ? 0 : (k - 1) * 0.17), y + 0.8, z + (side ? (k - 1) * 0.17 : 0), side ? 0.06 : 0.1, 0.6, side ? 0.1 : 0.06); });
    // 삼각 지붕(앞뒤는 움푹 들어가고 조각이 있어요)
    add(g, new THREE.ExtrudeGeometry(tri(7.9, 2.35), { depth: 32.6, bevelEnabled: false }), dark, 0, y + 1.36, -16.3);
    const sl = Math.hypot(8.75, 2.75), an = Math.atan2(2.75, 8.75), rib = E.im(unit, roofM, 2 * 24, true, g); let r = 0;
    for (const s of [-1, 1]) { const p = add(g, new THREE.BoxGeometry(sl, 0.26, 35.1), roofM, s * 4.3, y + 2.72, 0); p.rotation.z = -s * an; for (let i = 0; i < 24; i++) { dm.rotation.set(0, 0, -s * an); dm.position.set(s * 4.35, y + 2.88, -17.2 + i * 1.496); dm.scale.set(sl, 0.12, 0.22); dm.updateMatrix(); rib.setMatrixAt(r++, dm.matrix); } }
    add(g, new THREE.BoxGeometry(0.7, 0.4, 35.2), roofM, 0, y + 4.18, 0);
    for (const s of [-1, 1]) { for (let i = -4; i <= 4; i++) { const h = 1.75 - Math.abs(i) * 0.36, x = i * 1.2; if (h < 0.35) continue; add(g, new THREE.CapsuleGeometry(0.2, Math.max(0.05, h - 0.75), 3, 8), fig, x, y + 1.42 + h * 0.38, s * 16.55); add(g, new THREE.SphereGeometry(0.17, 10, 8), fig, x, y + 1.42 + h * 0.86, s * 16.55); }
      for (const [x, yy] of [[-8.3, 1.55], [8.3, 1.55], [0, 4.5]]) { add(g, new THREE.ConeGeometry(0.34, 0.95, 5), fig, x, y + yy + 0.3, s * 17.2); } }
    return g;
  }

  const px = (at) => -X + at / 2, side = (g) => { for (const x of [-X, X]) for (const z of sideZ) g.add(column(x, z)); g.add(cella()); };
  const kidAt = (c) => [px(Math.min(32, c.at)), 0, Z + 3.6];
  // 지진 받침: 기둥 옆에 받쳐 주는 나무 버팀목
  const prop = (it) => { const g = new THREE.Group(), w = K.m('#B5743F'), s = it.side, x = s ? X : px(it.at), z = s ? Z - it.at / 2 : Z, a = s ? 1 : 0; const p = add(g, new THREE.CylinderGeometry(0.2, 0.26, 4.8, 8), w, x + a * 1.35, FLOOR + 1.1, z + (1 - a) * 1.35); p.rotation.set(a ? 0 : -0.52, 0, a ? 0.52 : 0); add(g, new THREE.BoxGeometry(1.1, 0.35, 1.1), K.m('#E9A93A'), x + a * 2.7, 0.15, z + (1 - a) * 2.7); return g; };
  return {
    home, high: 7, night: (n) => { if (winM) winM.emissiveIntensity = n * 2.4; },
    kid: kidAt, dust: (it) => (it.k === 'roof' ? FLOOR + TALL : FLOOR), at: (it) => (it.k === 'col' ? [px(it.at), Z] : [0, 0]),
    make(it, v) { if (it.k === 'roof') { const g = new THREE.Group(); g.add(roof()); if (v === 'mine') side(g); return g; } const g = column(px(it.at), Z); if (v === 'mine') g.add(column(px(it.at), -Z)); return g; },
    ghost(it) { if (it.k === 'roof') return null; const x = px(it.at), g = column(x, Z, K.gm); g.children[0].castShadow = false; K.spotRing(x, Z, FLOOR + 0.03, 0.86); K.spotRing(x, Z + 3.6, 0.04, 0.86); return g; },
    base(g, v) { if (v === 'mine') return; side(g); const have = v * 3; for (let i = 0; i < have; i++) g.add(column(px(i * 4), Z)); for (const x of frontX(8)) g.add(column(x, -Z)); },
    ruin(big) { K.wipe(big); const g = new THREE.Group(); side(g); for (const x of frontX(8)) g.add(column(x, -Z)); big.add(g); for (let i = 0; i < 7; i++) { const c = column(0, 0).children[0]; c.position.set(-6 + i * 2.1, 0.6 + (i % 2) * 0.5, Z + 3.2 + (i % 3) * 1.2); c.rotation.set(0, i, Math.PI / 2); c.scale.y = 0.55; big.add(c); } },
    full() { const g = new THREE.Group(); side(g); for (const x of frontX(8)) g.add(column(x, Z), column(x, -Z)); g.add(roof()); return g; },
    guard: {
      daily: false,
      kid: (c) => (c.side ? [X + 5, 0, Z - Math.min(66, c.at) / 2, Math.PI / 2] : [px(Math.min(32, c.at)), 0, Z + 4.6]), make: prop, at: (it) => (it.side ? [X, Z - it.at / 2] : [px(it.at), Z]),
      base(g, m) { for (const it of m.goal || []) { if (it.side) K.spotRing(X + 2.7, Z - it.at / 2, 0.06, 0.8); else K.spotRing(px(it.at), Z + 2.7, 0.06, 0.8); } },
      day: (w) => K.quake(w === '강함' ? 1.3 : 0.8, { 약함: 0.1, 보통: 0.2, 강함: 0.32 }[w] || 0.3), harm: () => K.quake(1.2, 0.7),
    },
  };
}
