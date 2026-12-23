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
export const conf = { sky: ['#F0C48A', '#FFF3D8'], sun: [20, 38, 36], paint: ['#F4EBDA', '#F4EBDA'], mat1: { roughness: 0.7 }, mat2: { roughness: 0.75 }, kid: 1.15, count: 8, spot: [13.5, 21, 1.5, 0, 16], show: { d: 66, wide: 19, y: 5.6, el: 0.15, az: 0.6 }, focus: [{ ...cam, d: 30, x: -2 }, cam, cam], fall: { ...cam, d: 40, el: 0.16 }, guard: { ...cam, d: 44, y: 4.6, el: 0.13 }, fires: [[-5, 4, 14], [5, 4, 14], [0, 4, 5], [0, 4, -8]] };

export function scene(K) {
  const { E, c1: colM, c2: roofM } = K; let winM = null, clouds = null;
  const add = (g, geo, m, x, y, z) => { const k = new THREE.Mesh(geo, m); k.position.set(x, y, z); k.castShadow = k.receiveShadow = true; g.add(k); return k; };
  const place = (mesh, i, x, y, z, sx, sy = sx, sz = sx, ry = 0) => { dm.rotation.set(0, ry, 0); dm.position.set(x, y, z); dm.scale.set(sx, sy, sz); dm.updateMatrix(); mesh.setMatrixAt(i, dm.matrix); };
  // ───── 아테네 언덕: 바위 땅, 하얀 집, 올리브나무, 먼 산 ─────
  const home = (town) => {
  const im = (g, m, n, c = true) => E.im(g, m, n, c, town);
  const disc = (r, c, y) => { const k = add(town, new THREE.CircleGeometry(r, 48), mat(c), 0, y, 0); k.rotation.x = -Math.PI / 2; k.castShadow = false; };
  disc(260, '#C9BE82', -0.08); disc(42, '#E3CF9E', -0.04); disc(29, '#EEDDB2', 0);
  const around = (n, r0, r1) => Array.from({ length: n }, () => { const r = r0 + rnd() * (r1 - r0), open = r < 84, a = open ? 1.9 + rnd() * 3.6 : rnd() * 6.283; return [Math.sin(a) * r, Math.cos(a) * r]; });   // 앞쪽과 오른쪽은 카메라 길이라 비워요
  const homes = around(150, 48, 104), wallM = mat('#FFF8EA'), hw = im(unit, wallM, 150), winMat = winM = mat('#7A5A40', { emissive: '#FFB84D', emissiveIntensity: 0 }), win = im(unit, winM, 300, false);
  const rg = new THREE.CylinderGeometry(0.1, 0.78, 1, 4, 1); rg.rotateY(Math.PI / 4); const hr = im(rg, mat('#FFFFFF', { flatShading: true }), 150);
  homes.forEach(([x, z], i) => {
    const w = 3 + rnd() * 2.6, h = 2 + rnd() * 2.2, d = 3 + rnd() * 2, r = Math.round(rnd() * 4) * 0.3 + Math.atan2(x, z); place(hw, i, x, h / 2, z, w, h, d, r); hw.setColorAt(i, C(['#FFFFFF', '#FBE8CB', '#FFF3DE', '#F7DDBB'][i % 4])); place(hr, i, x, h + 0.55, z, w * 1.1, 1.1, d * 1.1, r); hr.setColorAt(i, C(['#CE7B50', '#C26A44', '#DB8E60'][i % 3]));
    for (const s of [0, 1]) place(win, i * 2 + s, x - Math.sin(r) * (d / 2 + 0.02) + Math.cos(r) * (s - 0.5) * w * 0.5, h * 0.55, z - Math.cos(r) * (d / 2 + 0.02) - Math.sin(r) * (s - 0.5) * w * 0.5, w * 0.18, h * 0.32, 0.08, r);
  });
  const olives = [...around(60, 24, 46), ...around(120, 46, 120)], tr = im(new THREE.CylinderGeometry(0.16, 0.34, 2, 7), mat('#8A6A48'), olives.length), cr = im(new THREE.IcosahedronGeometry(1.25, 1), mat('#FFFFFF', { flatShading: true }), olives.length * 3);
  olives.forEach(([x, z], i) => { const s = 0.8 + rnd() * 0.6; place(tr, i, x, s, z, s); [[0, 2.7, 0, 1], [0.9, 2.2, 0.3, 0.8], [-0.8, 2.3, -0.3, 0.75]].forEach(([a, y, b, k], j) => { place(cr, i * 3 + j, x + a * s, y * s, z + b * s, s * k, s * k * 0.85, s * k, rnd() * 6); cr.setColorAt(i * 3 + j, C(['#93A65C', '#A2B26A', '#849A55'][(i + j) % 3])); }); });
  const rocks = im(new THREE.IcosahedronGeometry(1, 0), mat('#D3BE92', { flatShading: true }), 90); [...Array(90)].map(() => { const a = rnd() * 6.283, r = 23 + rnd() * 36; return [Math.sin(a) * r, Math.cos(a) * r]; }).forEach(([x, z], i) => { const s = 0.3 + rnd() * 1.1; place(rocks, i, x, s * 0.25, z, s, s * 0.6, s, rnd() * 6); });
  const hills = im(new THREE.SphereGeometry(1, 20, 10), mat('#B7B57C'), 16, false); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, r = 150 + rnd() * 40; place(hills, i, Math.sin(a) * r, -4, Math.cos(a) * r, 40 + rnd() * 26, 14 + rnd() * 20, 34); hills.setColorAt(i, C(['#C9C28C', '#B9B87E', '#D3C796'][i % 3])); }
  clouds = new THREE.Group(); town.add(clouds); const cm = mat('#FFFFFF', { flatShading: true, emissive: '#FFE9CC', emissiveIntensity: 0.25 });
  for (let i = 0; i < 10; i++) { const c = new THREE.Group(); for (let j = 0; j < 5; j++) { const k = new THREE.Mesh(new THREE.IcosahedronGeometry(2.2 + rnd() * 1.8, 1), cm); k.position.set(j * 2.7 - 5, rnd(), rnd() * 2); c.add(k); } c.position.set(-100 + i * 23, 32 + rnd() * 18, -90 - rnd() * 30); c.scale.set(1.3, 0.6, 1); clouds.add(c); }

  };

  // ───── 신전 ─────
  const stone = mat('#EBDDC0'), dark = mat('#C9A877'), wrong = mat('#E0432B'), fig = mat('#FFF9EC');
  const steps = new THREE.Group(); K.solid.add(steps); [[18.6, 36.6, 0.2], [17.4, 35.4, 0.6], [16.2, 34.2, 1]].forEach(([w, d, y]) => add(steps, new THREE.BoxGeometry(w, 0.4, d), stone, 0, y, 0));
  const seam = E.im(unit, mat('#CDB98F'), 44, false, steps); let q = 0; for (const s of [-1, 1]) for (let i = 0; i < 11; i++) { place(seam, q++, -8 + i * 1.6, 0.6, s * 17.71, 0.05, 0.38, 0.02); place(seam, q++, -8.4 + i * 1.68, 0.2, s * 18.31, 0.05, 0.38, 0.02); }
  const colG = columnGeo();
  const column = (x, z, m = colM) => { const g = new THREE.Group(), k = new THREE.Mesh(colG, m); k.position.set(x, FLOOR, z); k.castShadow = k.receiveShadow = true; g.add(k); return g; };
  const frontX = (n) => Array.from({ length: n }, (_, i) => -X + i * 2 * X / (n - 1)), sideZ = Array.from({ length: 15 }, (_, i) => Z - 2 - i * 2);
  function cella() {                                 // 안쪽 방: 벽, 문, 아테나 여신상
    const g = new THREE.Group(), w = mat('#E2CFA8'); add(g, merge([box(0.5, TALL, 24, -4.4, 0, 0), box(0.5, TALL, 24, 4.4, 0, 0), box(9.3, TALL, 0.5, 0, 0, -12), box(3, TALL, 0.5, -3.15, 0, 12), box(3, TALL, 0.5, 3.15, 0, 12), box(3.4, 0.9, 0.5, 0, 2.15, 12)]), w, 0, FLOOR + TALL / 2, 0);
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
    home, high: 7, frame(T) { if (clouds && !calm) clouds.position.x = Math.sin(T * 0.02) * 14; }, night: (n) => { if (winM) winM.emissiveIntensity = n * 2.4; if (clouds) clouds.visible = n < 0.6; },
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
