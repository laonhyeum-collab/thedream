// 🏮 한국 부산 거리: 한옥(마루·온돌) · 생선 시장 · 성문. 글과 문제는 course/tour/korea.js
import { THREE, mat, G, put, many, bake } from '../scene.js';
import { ground, OPEN, streetField, at2, harbor, lantern, LANTERNS, COMMON, prop, rn, garland, board } from './street.js';
const WOOD = '#8A5A3C', DARK = '#6B432B', TILE = '#59646C';
// 기와지붕: 용마루에서 처마까지 부드럽게 휘고 네 귀가 살짝 들려요. 앞쪽이 +z
function giwa(g, w, d, h, y, over = 0.9) {
  const W = w / 2 + over, D = d / 2 + over, nx = 24, nz = 16, p = new THREE.PlaneGeometry(W * 2, D * 2, nx, nz); p.rotateX(-Math.PI / 2); const a = p.attributes.position;
  for (let i = 0; i < a.count; i++) { const u = Math.abs(a.getX(i)) / W, v = Math.abs(a.getZ(i)) / D; a.setY(i, h * Math.pow(1 - v, 1.45) + 0.42 * Math.pow(u, 3) * (0.35 + v)); } p.computeVertexNormals();
  const top = put(g, p, mat(TILE, { side: THREE.DoubleSide }), 0, y, 0), line = []; for (let i = 0; i <= 22; i++) for (let j = 0; j < 9; j++) for (const s of [-1, 1]) line.push([-W + i * W / 11, (j + 0.5) / 9, s]);
  const at = (x, v) => h * Math.pow(1 - v, 1.45) + 0.42 * Math.pow(Math.abs(x) / W, 3) * (0.35 + v);
  many(g, G.cyl(0.075, 0.075, 1, 7), '#6E7A82', line, ([x, v, s], _, q) => { const L = D / 9, y0 = at(x, v - 0.5 / 9), y1 = at(x, v + 0.5 / 9); q.position.set(x, y + (y0 + y1) / 2 + 0.05, s * v * D); q.rotation.x = s * (Math.PI / 2 + Math.atan2(y0 - y1, L)); q.scale.y = Math.hypot(L, y0 - y1) * 1.03; });
  many(g, G.cyl(0.13, 0.13, 0.12, 10), '#8D979C', Array.from({ length: 23 }, (_, i) => -W + i * W / 11), (x, _, q) => { q.position.set(x, y + at(x, 1) + 0.03, D); q.rotation.x = Math.PI / 2; });
  const ridge = new THREE.CatmullRomCurve3([-1, -0.5, 0, 0.5, 1].map((u) => new THREE.Vector3(u * W, y + h + 0.42 * Math.pow(Math.abs(u), 3) * 0.35 + 0.1, 0))); put(g, new THREE.TubeGeometry(ridge, 30, 0.2, 8), '#444E55', 0, 0, 0); return top;
}
// 한옥: 왼쪽 온돌방(아궁이 · 굴뚝), 가운데 마루, 오른쪽 방
function hanok() {
  const g = new THREE.Group(), wall = '#F6EBD6'; put(g, G.box(9.6, 0.55, 5.4), '#CDBDA2', 0, 0.27, 0.2); put(g, G.box(2, 0.28, 0.7), '#BCAA8C', 0, 0.14, 3.2);
  put(g, G.box(3.3, 0.2, 4.2), '#C98F58', 0, 0.98, 0.35); many(g, G.box(3.3, 0.02, 0.05), DARK, [-1.4, -0.7, 0, 0.7, 1.4, 2.1], (z, _, d) => d.position.set(0, 1.09, z)); many(g, G.cyl(0.13, 0.16, 0.45, 8), '#A79678', [-1.4, 0, 1.4], (x, _, d) => d.position.set(x, 0.72, 2.2));
  put(g, G.box(3.2, 2.5, 0.12), '#EADBBD', 0, 2.3, -1.65);
  const warm = mat('#E8C98E', { emissive: '#FF8A3A', emissiveIntensity: 0 });
  for (const s of [-1, 1]) {
    put(g, G.box(2.9, 2.75, 3.6), wall, s * 3.1, 1.92, -0.05); put(g, G.box(2.98, 0.3, 3.72), s < 0 ? warm : '#C98F58', s * 3.1, 0.72, 0); put(g, G.box(2.96, 0.14, 3.66), WOOD, s * 3.1, 2.98, -0.05);
    for (const x of [-0.42, 0.42]) { put(g, G.box(0.78, 1.72, 0.06), mat('#FFF8E6', { emissive: '#FFE2A8', emissiveIntensity: 0.35 }), s * 3.1 + x, 1.9, 1.78); put(g, G.box(0.86, 0.08, 0.1), WOOD, s * 3.1 + x, 2.78, 1.8); put(g, G.box(0.86, 0.08, 0.1), WOOD, s * 3.1 + x, 1.03, 1.8); for (const k of [-0.4, -0.13, 0.13, 0.4]) put(g, G.box(0.045, 1.72, 0.08), WOOD, s * 3.1 + x + k, 1.9, 1.81); for (const k of [-0.5, -0.1, 0.3, 0.65]) put(g, G.box(0.8, 0.045, 0.08), WOOD, s * 3.1 + x, 1.95 + k, 1.81); }
  }
  many(g, G.cyl(0.15, 0.16, 2.95, 12), WOOD, [-4.55, -1.65, 1.65, 4.55].flatMap((x) => [[x, 2.3], [x, -1.75]]), ([x, z], _, d) => d.position.set(x, 1.95, z)); put(g, G.box(9.5, 0.26, 0.24), WOOD, 0, 3.36, 2.3); put(g, G.box(9.5, 0.26, 0.24), WOOD, 0, 3.36, -1.75);
  many(g, G.cyl(0.07, 0.07, 1.3, 7), '#A9764A', Array.from({ length: 19 }, (_, i) => -5.1 + i * 0.567), (x, _, d) => { d.position.set(x, 3.5, 2.75); d.rotation.x = Math.PI / 2 + 0.12; }); giwa(g, 9.4, 4.4, 1.75, 3.56, 1.05);
  // 아궁이와 솥, 굴뚝
  put(g, G.box(1.5, 0.95, 0.9), '#A89078', -3.1, 0.52, 2.35); put(g, G.box(0.62, 0.5, 0.12), '#3A2A22', -3.1, 0.38, 2.78); put(g, G.cyl(0.42, 0.34, 0.24, 18), '#3F3A38', -3.1, 1.1, 2.35); put(g, G.cyl(0.44, 0.44, 0.06, 18), '#57504C', -3.1, 1.24, 2.35);
  const fire = new THREE.Group(); fire.position.set(-3.1, 0.2, 2.86); g.add(fire); for (const [x, s, c] of [[-0.13, 0.8, '#F0862E'], [0.13, 0.85, '#F0862E'], [0, 1.15, '#FFC34D']]) put(fire, G.cone(0.13, 0.42, 8), mat(c, { emissive: c, emissiveIntensity: 1 }), x, 0.2 * s, 0, { s: [1, s, 1], cast: false }); fire.visible = false;
  put(g, G.box(0.7, 4.7, 0.7), '#B58F73', -5.35, 2.35, -1.6); put(g, G.box(0.9, 0.18, 0.9), TILE, -5.35, 4.75, -1.6); const puff = Array.from({ length: 6 }, () => put(g, G.ball(0.34, 10), mat('#FFFFFF', { transparent: true, opacity: 0 }), -5.35, 5, -1.6, { cast: false }));
  let t = 0; g.userData = { heat() { t = 9; }, tick(dt, T) { t = Math.max(0, t - dt); const k = Math.min(1, t, (9 - t) * 1.2); fire.visible = t > 0; fire.children.forEach((f, i) => { f.scale.y = 0.9 + Math.sin(T * 11 + i * 2) * 0.2; }); warm.emissiveIntensity = k * 0.75; puff.forEach((p, i) => { const u = (T * 0.35 + i / 6) % 1; p.position.set(-5.35 - u * 0.8, 5 + u * 2.6, -1.6); p.scale.setScalar(0.5 + u); p.material.opacity = k * (1 - u) * 0.75; }); } }; return g;
}
function fish(c = '#8FB7C2') { const g = new THREE.Group(); put(g, G.ball(0.22, 14), c, 0, 0, 0, { s: [1.7, 0.62, 0.8] }); put(g, G.ball(0.2, 12), '#F4F1E6', 0.02, -0.035, 0, { s: [1.5, 0.5, 0.8] }); put(g, G.cone(0.17, 0.26, 4), c, -0.44, 0, 0, { r: [0, 0, -Math.PI / 2], s: [1, 1, 0.4] }); for (const s of [-1, 1]) { put(g, G.ball(0.05, 8), '#fff', 0.24, 0.05, s * 0.13); put(g, G.ball(0.03, 8), '#2E1E14', 0.255, 0.055, s * 0.165); } return g; }
// 시장 가게: 줄무늬 천막 · 생선 상자
function stall(cols, k = 0) {
  const g = new THREE.Group(); many(g, G.cyl(0.07, 0.07, 3, 8), WOOD, [[-1.9, 1.1], [1.9, 1.1], [-1.9, -1.1], [1.9, -1.1]], ([x, z], _, d) => d.position.set(x, 1.5, z)); many(g, G.box(0.56, 0.08, 3.1), '#fff', Array.from({ length: 8 }, (_, i) => i), (i, _, d) => { d.position.set(-1.96 + i * 0.56, 3.12, 0.15); d.rotation.x = 0.2; }, cols); many(g, G.cyl(0.28, 0.28, 0.08, 14), '#fff', Array.from({ length: 8 }, (_, i) => i), (i, _, d) => { d.position.set(-1.96 + i * 0.56, 2.8, 1.66); d.rotation.x = Math.PI / 2; }, cols);
  put(g, G.box(4, 0.75, 1.5), '#C98F58', 0, 0.5, 0.35); for (const x of [-1.3, 0, 1.3]) { put(g, G.box(1.18, 0.18, 1.3), '#EDE4D0', x, 0.98, 0.4, { r: [0.2, 0, 0] }); many(g, G.rock(0.13), mat('#F4FBFB', { flatShading: true }), Array.from({ length: 12 }, (_, i) => i), (i, _, d) => d.position.set(x - 0.42 + (i % 4) * 0.28, 1.1 - ((i / 4) | 0) * 0.07, 0.08 + ((i / 4) | 0) * 0.32)); }
  [['#7FAEBB', '#9CC3CB'], ['#E58A6A', '#EFA184'], ['#B9BFC2', '#D3D7D6']].forEach((c, i) => { for (let j = 0; j < 4; j++) { const f = fish(c[j % 2]); f.position.set(-1.56 + i * 1.3 + (j % 2) * 0.54, 1.24 - (j >> 1) * 0.1, 0.18 + (j >> 1) * 0.42); f.rotation.set(0.2, -0.35 + rn(i * 4 + j + k) * 0.4, 0); f.scale.setScalar(0.66); g.add(f); } }); return g;
}
function basket() { const g = new THREE.Group(); put(g, G.cyl(0.62, 0.46, 0.5, 18, 1), mat('#D9A65C', { side: THREE.DoubleSide }), 0, 0.27, 0); for (const y of [0.16, 0.34, 0.52]) put(g, new THREE.TorusGeometry(0.5 + y * 0.22, 0.045, 8, 26), '#B98340', 0, y, 0, { r: [Math.PI / 2, 0, 0] }); put(g, G.cyl(0.55, 0.5, 0.06, 18), '#A97838', 0, 0.36, 0); return g; }
// 성문: 돌벽 · 무지개 문 · 문루
function gate() {
  const g = new THREE.Group(), H = 5.2, R = 1.9, s = new THREE.Shape(); s.moveTo(-6.4, 0); s.lineTo(-5.9, H); s.lineTo(5.9, H); s.lineTo(6.4, 0); s.lineTo(R, 0); s.lineTo(R, 1.9); s.absarc(0, 1.9, R, 0, Math.PI, false); s.lineTo(-R, 0); s.closePath();
  put(g, new THREE.ExtrudeGeometry(s, { depth: 3.4, bevelEnabled: false, curveSegments: 20 }), '#C7BAA0', 0, 0, -1.7);
  const B = []; for (let r = 0; r < 7; r++) for (let i = 0; i < 11; i++) { const x = -5.6 + i * 1.12 + (r % 2) * 0.56, y = 0.38 + r * 0.74; if (Math.abs(x) > 5.7 || Math.hypot(Math.max(0, Math.abs(x) - 0.4), Math.max(0, y - 1.9)) < R + 0.75 && Math.abs(x) < R + 0.95) continue; B.push([x, y]); } many(g, G.box(1.04, 0.66, 0.1), '#fff', B, ([x, y], _, d) => d.position.set(x, y, 1.72), ['#D5C9B0', '#C2B498', '#CDBFA4', '#B9AB90']);
  many(g, G.box(0.52, 0.62, 0.3), '#fff', Array.from({ length: 11 }, (_, i) => (i + 0.5) / 11 * Math.PI), (a, _, d) => { d.position.set(Math.cos(a) * (R + 0.3), 1.9 + Math.sin(a) * (R + 0.3), 1.72); d.rotation.z = a - Math.PI / 2; }, ['#E3D8C0', '#D2C5AA']);
  const door = [-1, 1].map((k) => { const d = new THREE.Group(); d.position.set(k * R, 0, 0.9); g.add(d); const q = new THREE.Shape(); q.moveTo(0, 0); q.lineTo(-k * R, 0); q.lineTo(-k * R, 1.9 + R); for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI / 2; q.lineTo(-k * (R - R * Math.sin(a)), 1.9 + R * Math.cos(a)); } q.closePath(); put(d, new THREE.ExtrudeGeometry(q, { depth: 0.16, bevelEnabled: false }), mat('#A8453A', { side: THREE.DoubleSide }), 0, 0, 0); many(d, G.ball(0.08, 8), '#E9B949', [0.5, 1.2, 1.9, 2.6].flatMap((y) => [0.45, 0.95, 1.45].map((x) => [x, y])), ([x, y], _, e) => e.position.set(-k * x, y, 0.2)); return d; });
  many(g, G.box(1, 0.75, 0.45), '#D5C9B0', Array.from({ length: 10 }, (_, i) => -5.4 + i * 1.2), (x, _, d) => d.position.set(x, H + 0.36, 1.45));
  const y = H + 0.1, P = [-3.7, -1.25, 1.25, 3.7]; put(g, G.box(8.4, 0.3, 3), '#B08A62', 0, y, -0.1); many(g, G.cyl(0.19, 0.2, 2.5, 12), '#B5483A', P.flatMap((x) => [[x, 1.05], [x, -1.25]]), ([x, z], _, d) => d.position.set(x, y + 1.35, z)); put(g, G.box(8, 0.3, 0.24), '#3F7D5C', 0, y + 2.62, 1.05); put(g, G.box(8, 0.2, 0.26), '#D9A441', 0, y + 2.38, 1.05); many(g, G.box(0.36, 0.3, 0.6), '#fff', Array.from({ length: 13 }, (_, i) => -3.9 + i * 0.65), (x, _, d) => d.position.set(x, y + 2.9, 1.15), ['#3F7D5C', '#D9654A', '#E9C16A']);
  put(g, G.box(7.6, 0.12, 0.12), '#8A5A3C', 0, y + 1.05, 1.05); many(g, G.box(0.1, 0.8, 0.1), '#8A5A3C', Array.from({ length: 15 }, (_, i) => -3.6 + i * 0.514), (x, _, d) => d.position.set(x, y + 0.62, 1.05)); giwa(g, 8.2, 3.2, 2, y + 3.05, 1.25);
  const S = []; for (const k of [-1, 1]) for (let i = 0; i < 9; i++) for (let r = 0; r < 4; r++) S.push([k * (6.9 + i * 1.7 + (r % 2) * 0.8), 0.5 + r * 0.95, -0.5 - i * 0.55]); many(g, G.box(1.66, 0.92, 1.8), '#fff', S, ([x, yy, z], _, d) => { d.position.set(x, yy, z); d.rotation.y = Math.sign(x) * 0.3; }, ['#C7BAA0', '#BDAF94', '#D0C3AA']); many(g, G.box(1.1, 0.7, 0.6), '#D5C9B0', [-1, 1].flatMap((k) => Array.from({ length: 9 }, (_, i) => [k * (7 + i * 1.7), -0.1 - i * 0.55])), ([x, z], _, d) => { d.position.set(x, 4.2, z); d.rotation.y = Math.sign(x) * 0.3; });
  let o = 0, to = 0, hold = 0; g.userData = { open() { to = 1; hold = 14; }, tick(dt) { hold = Math.max(0, hold - dt); if (!hold) to = 0; o += (to - o) * Math.min(1, dt * 1.6); door[0].rotation.y = -o * 1.75; door[1].rotation.y = o * 1.75; } }; return g;
}
const PINES = [[-13.6, -8, 2.2], [13.8, -16.6, 2.2], [5.4, -16.6, 1.2], [7.6, -30, 1.4], [-5.4, -36.5, 1.3], [6.6, -37.5, 1.5], [15, -28, 2.3], [-15, -19, 2.4], [-14, -37, 2.6], [15, -40, 2.7], [-10.5, 4, 1.7], [-20, -12, 2.6], [21, -20, 2.6], [-21, -30, 2.7]];
export default {
  scene: { sky: ['#EDC493', '#FFF2DA'], sun: [-20, 36, 26], area: 46, near: 70, far: 230 }, start: [0.2, 6], ...OPEN,
  field: streetField([...at2(-8.2, -10.6, 0.62, 2.9, 2.6), ...at2(-6.7, -19.6, 0.72, 1, 1.4), ...at2(-9.2, -25.4, 0.95, 1, 1.4), ...at2(-8.2, -31.2, 1.05, 1, 1.4), ...at2(9, -12, -0.62, 2, 2), ...at2(9.3, -24, -0.68, 2, 2), { x: -3.9, z: -18.3, r: 0.6 }, { x: -13, z: -5, r: 1.4 }, ...PINES.map(([x, z, s]) => ({ x, z, r: 0.4 * s }))]),
  stops: {
    hanok: { at: [-8, -10], stand: [-1.8, -11.2], tag: [-6.6, 6.6, -8], near: { az: 0.42, el: 0.1, d: 11.5, x: -5.2, y: 2.7, z: -8.5 }, t: { az: 0.42, el: 0.1, d: 17, x: -6.4, y: 0.9, z: -8.5 } },
    market: { at: [-6.6, -19.5], stand: [-2.3, -21.6], tag: [-6, 5.8, -18.6], near: { az: 0.5, el: 0.13, d: 8.4, x: -4.4, y: 1.9, z: -18.6 }, t: { az: 0.5, el: 0.12, d: 11.5, x: -5, y: 0.5, z: -18.6 } },
    gate: { at: [0, -45], stand: [-1.5, -34.5], tag: [0, 11.6, -44], fix: true, near: { az: 0.03, el: -0.03, d: 13, x: 0.4, y: 5, z: -37 }, t: { az: 0.03, el: -0.02, d: 21, x: 0, y: 2.6, z: -37 }, shot: { az: 0.03, el: -0.02, d: 20, x: 0, y: 3.6, z: -37 } },
    ...COMMON,
  },
  build(S, E) {
    const cl = ground(S, { land: '#C5C783', road: '#E8D6AE', hill: ['#A9B56E', '#94A95E', '#A3B469'] }), sea = harbor(S, 'kr');
    const H = hanok(); H.position.set(-8.2, 0, -10.6); H.rotation.y = 0.62; S.add(H); const G1 = gate(); G1.position.set(0, 0, -46); S.add(G1);
    const A = stall(['#D9503C', '#FFF3DC'], 0); A.position.set(-6.7, 0, -19.6); A.rotation.y = 0.72; S.add(A); const B1 = stall(['#3F9A6A', '#FFF3DC'], 5); B1.position.set(-9.2, 0, -25.4); B1.rotation.y = 0.95; S.add(B1); const B2 = stall(['#F2B632', '#FFF3DC'], 9); B2.position.set(-8.2, 0, -31.2); B2.rotation.y = 1.05; S.add(B2);
    const K = basket(); K.position.set(-3.9, 0, -18.3); S.add(K); const hop = [0, 1, 2].map((i) => { const f = fish(['#7FAEBB', '#E58A6A', '#B9BFC2'][i]); f.visible = false; S.add(f); return f; });
    for (const [name, x, z, ry] of [['만들기 공방', 9, -12, -0.62], ['퍼즐 집', 9.3, -24, -0.68]]) { const h = bake(hanok()); h.position.set(x, 0, z); h.rotation.y = ry; h.scale.setScalar(0.72); const b = board(name, 3.4); b.position.set(0, 3.95, 3.5); h.add(b); S.add(h); }
    for (const [x, z, s] of PINES) prop(S, 'pine', x, z, s, x);
    // 장독대
    many(S, G.ball(0.42, 14), '#7A4A32', [[-13, -5.6, 1], [-13.9, -5.2, 1.25], [-12.2, -4.8, 1.05], [-13.1, -4.3, 0.85]], ([x, z, s], _, d) => { d.position.set(x, 0.42 * s, z); d.scale.set(s, s * 1.05, s); }); many(S, G.cyl(0.36, 0.32, 0.1, 14), '#5E3826', [[-13, -5.6, 1], [-13.9, -5.2, 1.25], [-12.2, -4.8, 1.05], [-13.1, -4.3, 0.85]], ([x, z, s], _, d) => { d.position.set(x, 0.84 * s, z); d.scale.setScalar(s); });
    garland(S, [-5.6, 6, -14.2], [5.6, 6, -14.8]); garland(S, [-5.6, 6.2, -25.6], [5.6, 6.2, -26]); const lamps = LANTERNS.map(([x, z, s]) => lantern(S, x, z, '#2F6F9A', '#D9503C', s)); let put3 = -1;
    return {
      lamps, turn: {}, sea: { az: 0.2, el: 0.14, d: 17, x: 8, y: 3, z: -3 }, leave(me) { me.visible = false; sea.leave(); },
      zoom: { hanok: { 온돌: [-0.6, 1.5, 0.7], 마루: [1.6, 2], 처마: [2, 4], '창호지 문': [2.6, 2.4, 0.75] }, market: { 생선: [0.6, 1.5, 0.75], '시장 이름': [0.6, 2.4], 천막: [0.6, 3], 바구니: [2.4, 1, 0.75] }, gate: { '무지개 문': [0, 3], 문루: [0, 8.2], 성벽: [-5.6, 3.8] } },
      act(k) { if (k === 'hanok') H.userData.heat(); if (k === 'market') put3 = 0; if (k === 'gate') G1.userData.open(); },
      tick(dt, T) {
        lamps.forEach((l) => l.userData.tick(dt, T)); sea.tick(dt, T); H.userData.tick(dt, T); G1.userData.tick(dt); cl.position.x = Math.sin(T * 0.02) * 12;
        if (put3 >= 0) { put3 += dt; hop.forEach((f, i) => { const t = Math.max(0, Math.min(1, (put3 - i * 0.45) / 0.8)); f.visible = put3 > i * 0.45; f.position.set(-5.6 + (1.5 + i * 0.2) * t, 1.3 + Math.sin(t * Math.PI) * 1.5 - t * 0.75, -18.9 + (0.35 + i * 0.22) * t); f.rotation.set(0, i * 1.1, t < 1 ? t * 6.28 : 0.35); }); }
      },
    };
  },
};
