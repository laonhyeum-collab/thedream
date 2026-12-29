// 🌸 일본 거리: 벚꽃길 · 회전 초밥집 · 후지산 전망대. 글과 문제는 course/tour/japan.js
import { THREE, mat, G, put, many, bake } from '../scene.js';
import { ground, OPEN, streetField, at2, harbor, lantern, LANTERNS, COMMON, prop, rn, board } from './street.js';
const PINK = ['#FFC4D0', '#FFB0C2', '#FFDCE4'], WOOD = '#8A5A3C', DARK = '#5E4030';
function blossomTree(s = 1, n = 26) {   // 벚나무: 굽은 줄기와 뭉게뭉게 핀 꽃
  const g = new THREE.Group(), limb = (a, b, r) => { const v = new THREE.Vector3().subVectors(b, a), m = put(g, G.cyl(r * 0.6, r, v.length(), 9), '#6E4B3C', (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()); }, V = (x, y, z) => new THREE.Vector3(x, y, z);
  limb(V(0, 0, 0), V(0.2, 1.6, 0), 0.34); limb(V(0.2, 1.5, 0), V(-1.3, 3.1, 0.3), 0.21); limb(V(0.2, 1.5, 0), V(1.6, 3.2, 0.2), 0.2); limb(V(0.2, 1.5, 0), V(0.2, 3.6, -0.7), 0.2); limb(V(1.1, 2.6, 0.15), V(2.2, 2.7, 0.9), 0.1); limb(V(-0.8, 2.5, 0.2), V(-2, 2.6, 0.9), 0.1);
  const P = Array.from({ length: n }, (_, i) => { const a = i * 2.4, r = Math.sqrt((i + 0.5) / n) * 2.35; return [Math.cos(a) * r, 3.45 + (1 - r / 2.5) * 1.15 + rn(i) * 0.35, Math.sin(a) * r * 0.85, 0.62 + rn(i + 9) * 0.32]; }); many(g, G.rock(1, 2), mat('#fff', { emissive: '#FF9DB4', emissiveIntensity: 0.16 }), P, ([x, y, z, r], _, d) => { d.position.set(x, y, z); d.scale.set(r * 1.15, r * 0.9, r); }, PINK); g.scale.setScalar(s); return g;
}
function flower(s = 1) { const g = new THREE.Group(), m = mat('#FFE0E8', { side: THREE.DoubleSide, emissive: '#FFB9C8', emissiveIntensity: 0.25 }); for (let i = 0; i < 5; i++) { const p = new THREE.Group(); p.rotation.z = i / 5 * 6.283; put(p, G.ball(0.2, 12), m, 0, 0.24, 0, { s: [0.82, 1.1, 0.24] }); g.add(p); } put(g, G.ball(0.09, 10), '#E8809A', 0, 0, 0.05); many(g, G.ball(0.028, 6), '#F2C14E', Array.from({ length: 7 }, (_, i) => i), (i, _, d) => d.position.set(Math.cos(i * 0.9) * 0.13, Math.sin(i * 0.9) * 0.13, 0.12)); g.scale.setScalar(s); return g; }
function roof(g, w, d, h, y, c = '#4F5F66', over = 0.7) { const W = w / 2 + over, D = d / 2 + over, len = Math.hypot(D, h), a = Math.atan2(h, D); for (const s of [-1, 1]) { const r = new THREE.Group(); r.position.set(0, y + h, 0); r.rotation.x = s * a; put(r, G.box(W * 2, 0.16, len), c, 0, 0, s * len / 2); many(r, G.box(0.09, 0.09, len), '#66777E', Array.from({ length: 13 }, (_, i) => -W + 0.2 + i * (W * 2 - 0.4) / 12), (x, _, q) => q.position.set(x, 0.11, s * len / 2)); g.add(r); } put(g, G.box(W * 2 + 0.1, 0.24, 0.36), '#3E4B51', 0, y + h + 0.08, 0); }
function house(name, cloth = '#D9503C') {   // 나무 격자집과 천 가리개(노렌)
  const g = new THREE.Group(); put(g, G.box(6.4, 0.24, 4.6), '#CDBDA2', 0, 0.12, 0); put(g, G.box(6, 3, 4), '#F1E2C6', 0, 1.7, 0); many(g, G.box(0.2, 3, 0.2), DARK, [-3, -1.2, 1.2, 3], (x, _, d) => d.position.set(x, 1.7, 2.02)); put(g, G.box(6.2, 0.2, 0.2), DARK, 0, 3.15, 2.02);
  for (const s of [-1, 1]) { put(g, G.box(1.5, 1.7, 0.06), mat('#FFF3D6', { emissive: '#FFD98A', emissiveIntensity: 0.35 }), s * 2.1, 1.65, 2.02); for (let i = 0; i < 5; i++) put(g, G.box(0.05, 1.7, 0.1), WOOD, s * 2.1 - 0.6 + i * 0.3, 1.65, 2.06); for (const y of [1.1, 1.65, 2.2]) put(g, G.box(1.5, 0.05, 0.1), WOOD, s * 2.1, y, 2.06); } put(g, G.box(2, 2.3, 0.06), '#7A5238', 0, 1.35, 2.01);
  for (let i = 0; i < 4; i++) put(g, G.box(0.52, 0.85, 0.05), cloth, -0.83 + i * 0.555, 2.6, 2.2); put(g, G.cyl(0.04, 0.04, 2.4, 6), DARK, 0, 3.02, 2.2, { r: [0, 0, Math.PI / 2] }); roof(g, 6, 4, 1.5, 3.2); const b = board(name, 2.8); b.position.set(0, 3.85, 2.6); g.add(b); return bake(g);
}
const TOP = [['#F08A5D', 0], ['#E8574A', 0], ['#F6C945', 0], ['#FFD0B0', 1]];
function sushi(i) { const g = new THREE.Group(), [c, shrimp] = TOP[i % 4]; put(g, G.ball(0.15, 12), '#FFFDF4', 0, 0.07, 0, { s: [1.45, 0.7, 0.8] }); put(g, G.box(0.46, 0.09, 0.23), c, 0, 0.19, 0, { r: [0, 0, 0.03] }); if (shrimp) for (const x of [-0.14, 0, 0.14]) put(g, G.box(0.05, 0.1, 0.24), '#F0784E', x, 0.195, 0); else for (const x of [-0.12, 0.04]) put(g, G.box(0.025, 0.095, 0.235), '#FFE1CE', x, 0.195, 0, { r: [0, 0.4, 0] }); if (i % 4 === 2) put(g, G.box(0.09, 0.24, 0.27), '#33463C', 0, 0.12, 0); return g; }
function sushiBar() {   // 앞이 트인 가게: 접시가 길을 따라 돌아요
  const g = new THREE.Group(), A = 2.1, B = 0.62; put(g, G.box(7.2, 0.24, 5), '#CDBDA2', 0, 0.12, 0); put(g, G.box(6.8, 3.4, 0.2), '#F1E2C6', 0, 1.9, -2.2); for (const s of [-1, 1]) put(g, G.box(0.2, 3.4, 3.2), '#E9D7B6', s * 3.35, 1.9, -0.7); many(g, G.box(0.24, 3.4, 0.24), DARK, [-3.3, 3.3], (x, _, d) => d.position.set(x, 1.9, 1.7)); put(g, G.box(6.9, 0.28, 0.24), DARK, 0, 3.5, 1.7);
  many(g, G.box(0.95, 0.62, 0.05), '#fff', [0, 1, 2, 3, 4, 5], (i, _, d) => d.position.set(-2.5 + i, 3.05, 1.78), ['#D9503C', '#FFF3DC']); roof(g, 7, 4.6, 1.6, 3.6); const b = board('초밥집', 3); b.position.set(0, 4.3, 2.75); g.add(b);
  put(g, G.box(5.9, 1.12, 2.3), '#B97B45', 0, 0.78, 0.35); put(g, G.box(6.1, 0.12, 2.5), '#E2B06A', 0, 1.38, 0.35); const at = (t) => { const L = 2 * A, P = 2 * L + 2 * Math.PI * B, s = ((t % 1) + 1) % 1 * P; if (s < L) return [-A + s, B]; if (s < L + Math.PI * B) { const a = (s - L) / B; return [A + Math.sin(a) * B, Math.cos(a) * B]; } if (s < 2 * L + Math.PI * B) return [A - (s - L - Math.PI * B), -B]; const a = (s - 2 * L - Math.PI * B) / B; return [-A - Math.sin(a) * B, -Math.cos(a) * B]; };
  many(g, G.box(0.24, 0.05, 0.56), '#5F6B66', Array.from({ length: 58 }, (_, i) => i / 58), (t, _, d) => { const [x, z] = at(t), [x2, z2] = at(t + 0.004); d.position.set(x, 1.47, z + 0.35); d.rotation.y = -Math.atan2(z2 - z, x2 - x); });
  const plates = Array.from({ length: 11 }, (_, i) => { const p = new THREE.Group(); put(p, G.cyl(0.33, 0.24, 0.07, 20), ['#D9503C', '#F2C14E', '#3F9A6A', '#FFF8EC'][i % 4], 0, 0.04, 0); for (const s of [-1, 1]) { const q = sushi(i + (i > 5 ? 1 : 0)); q.position.set(0, 0.07, s * 0.13); q.scale.setScalar(0.78); p.add(q); } g.add(p); return p; });
  many(g, G.cyl(0.34, 0.28, 0.62, 14), '#C8573F', [-2.2, -0.75, 0.75, 2.2], (x, _, d) => d.position.set(x, 0.55, 2.15)); for (const x of [-1.6, 1.6]) put(g, G.ball(0.26, 14), mat('#FFE3A0', { emissive: '#FFC34D', emissiveIntensity: 0.8 }), x, 2.75, 0.4);
  let t = 0, fast = 0; g.userData = { spin() { fast = 5; }, tick(dt) { fast = Math.max(0, fast - dt); t += dt * (0.035 + Math.min(1, fast) * 0.26); plates.forEach((p, i) => { const [x, z] = at(t + i / 11); p.position.set(x, 1.5, z + 0.35); p.rotation.y = t * 3; }); } }; return g;
}
function fuji(S) {
  const N = 28, P = []; for (let i = 0; i <= N; i++) { const t = i / N; P.push(new THREE.Vector2(6.5 + 104 * Math.pow(t, 1.55), 47 * (1 - t))); }
  const geo = new THREE.LatheGeometry(P, 60).toNonIndexed(), a = geo.attributes.position, cs = []; for (let i = 0; i < a.count; i += 3) { const y = (a.getY(i) + a.getY(i + 1) + a.getY(i + 2)) / 3, w = Math.atan2(a.getX(i), a.getZ(i)), c = new THREE.Color(y > 27 + Math.sin(w * 9) * 4 + Math.sin(w * 23) * 2 ? '#FFFFFF' : y > 11 ? '#54798A' : '#6C9470'); for (let k = 0; k < 3; k++) cs.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3)); geo.computeVertexNormals(); put(S, geo, mat('#fff', { vertexColors: true, flatShading: true, fog: false, emissive: '#FFFFFF', emissiveIntensity: 0.3 }), 4, -1, -170, { cast: false }); many(S, G.rock(1, 1), mat('#FFFFFF', { fog: false, flatShading: true, emissive: '#FFFFFF', emissiveIntensity: 0.3 }), Array.from({ length: 11 }, (_, i) => i), (i, _, d) => { const a = i / 11 * 6.283; d.position.set(4 + Math.cos(a) * 5, 45.6 + rn(i + 2) * 0.9, -170 + Math.sin(a) * 5); d.scale.set(2.3, 1.5, 2.3); }).castShadow = false;   // 울퉁불퉁한 분화구 가장자리
  const m = mat('#FFFFFF', { fog: false, flatShading: true, emissive: '#FFF1E0', emissiveIntensity: 0.35 }), cl = [-1, 1].map((s) => { const g = new THREE.Group(); many(g, G.rock(1, 1), m, Array.from({ length: 9 }, (_, i) => i), (i, _, d) => { const r = 6 + rn(i + s) * 4; d.position.set(s * (2 + i * 6.5), 27 + rn(i + 4) * 4, -100 + rn(i) * 4); d.scale.set(r * 1.25, r * 0.55, r * 0.6); }).castShadow = false; S.add(g); return g; });
  let o = 0, to = 0; return { clear() { to = 1; }, tick(dt, T) { o += (to - o) * Math.min(1, dt * 0.9); cl.forEach((g, i) => { const s = i ? 1 : -1; g.position.x = s * (10 + o * 46) + Math.sin(T * 0.2 + i) * 1.5; }); } };
}
const TREES = [[5.3, -17.4, 0.92], [8.4, -31.4, 1], [-4.9, -27.4, 0.8], [-6.4, -38.6, 1.05], [7.4, -38.4, 1.1], [-13.6, -4, 1.4], [-13.6, -14.5, 1.5], [14.6, -18, 1.5], [15.2, -31, 1.5], [-15.4, -27, 1.5], [-15, -40, 1.6], [16, -42, 1.6], [-9.6, 3.4, 1.15]];
export default {
  scene: { sky: ['#F0BE92', '#FFF1DC'], sun: [-20, 36, 26], area: 46, near: 80, far: 260 }, start: [0.2, 6], ...OPEN,
  field: streetField([{ x: -5.8, z: -9, r: 0.8 }, ...at2(-7.9, -20.8, 0.68, 1.9, 2.4), ...at2(8.9, -12, -0.62, 1.7, 2.3), ...at2(9.2, -24.2, -0.68, 1.7, 2.3), ...at2(-9.4, -31.6, 0.85, 1.7, 2.3), ...[-0.9, -0.45, 0, 0.45, 0.9].map((a) => ({ x: Math.sin(a) * 6.6, z: -40.6 - Math.cos(a) * 6.6, r: 0.9 })), ...TREES.map(([x, z, s]) => ({ x, z, r: 0.5 * s }))]),
  stops: {
    sakura: { at: [-5.6, -8.6], stand: [-1.9, -10.8], tag: [-5.6, 7.6, -8.6], near: { az: 0.32, el: 0.04, d: 9.8, x: -4, y: 3.2, z: -7.8 }, t: { az: 0.3, el: 0.05, d: 13.5, x: -4, y: 1.7, z: -7.8 } },
    sushi: { at: [-7.6, -20.4], stand: [-2.2, -22.4], tag: [-6.8, 7.2, -18.6], near: { az: 0.55, el: 0.17, d: 8.4, x: -5.4, y: 2, z: -18.9 }, t: { az: 0.55, el: 0.16, d: 12, x: -5.6, y: 0.6, z: -18.9 } },
    fuji: { at: [0, -46], stand: [-0.9, -34.6], tag: [2, 14, -46], fix: true, near: { az: 0.03, el: -0.1, d: 12, x: 0.4, y: 5.6, z: -36 }, t: { az: 0.03, el: -0.07, d: 17, x: 0, y: 3.2, z: -36 }, shot: { az: 0.03, el: -0.07, d: 18, x: 0, y: 3.6, z: -36 } },
    ...COMMON,
  },
  build(S, E) {
    const cl = ground(S, { land: '#B9C97F', road: '#E6D3B4' }), sea = harbor(S, 'jp'), F = fuji(S); cl.visible = false;
    const M = blossomTree(1.35, 34); M.position.set(-5.8, 0, -9); S.add(M); const big = flower(1.15); big.position.set(-3.7, 3.75, -6.9); big.rotation.y = 0.35; S.add(big); const small = [[-4.9, 3.2, -6.7, 0.6], [-3, 4.6, -7.5, 0.55], [-4.6, 4.7, -6.9, 0.5]].map(([x, y, z, s]) => { const f = flower(s); f.position.set(x, y, z); f.rotation.y = 0.3; S.add(f); return f; });
    const Q = sushiBar(); Q.position.set(-7.9, 0, -20.8); Q.rotation.y = 0.68; S.add(Q); const A = house('만들기 공방'); A.position.set(8.9, 0, -12); A.rotation.y = -0.62; S.add(A); const B = house('퍼즐 집', '#3F8A66'); B.position.set(9.2, 0, -24.2); B.rotation.y = -0.68; S.add(B); const D = house('찻집', '#E0A03C'); D.position.set(-9.4, 0, -31.6); D.rotation.y = 0.85; S.add(D);
    for (const [x, z, s] of TREES) { const t = blossomTree(s, 18); t.position.set(x, 0, z); t.rotation.y = x * 1.7; S.add(t); }
    // 언덕과 전망대 난간
    many(S, G.rock(1, 2), mat('#fff'), Array.from({ length: 17 }, (_, i) => i), (i, _, d) => { const s = 5 + (i % 3) * 1.6; d.position.set(-72 + i * 9, -0.4, -66 - (i * 5 % 9)); d.scale.set(s * 1.7, s * 0.75, s); }, ['#93AE68', '#A2BC70', '#88A462']);
    put(S, new THREE.CylinderGeometry(6.2, 6.6, 0.3, 40), '#D8C5A0', 0, 0.02, -40.6); const R = Array.from({ length: 13 }, (_, i) => Math.PI * (0.06 + i / 12 * 0.88)); many(S, G.cyl(0.11, 0.12, 1.1, 8), '#A8553E', R, (a, _, d) => d.position.set(Math.cos(a) * 5.9, 0.7, -40.6 - Math.sin(a) * 5.9)); for (const y of [0.75, 1.2]) put(S, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(R.map((a) => new THREE.Vector3(Math.cos(a) * 5.9, y, -40.6 - Math.sin(a) * 5.9))), 40, 0.075, 8), '#C86A4E', 0, 0, 0);
    // 떨어진 꽃잎과 날리는 꽃잎
    many(S, G.ball(0.13, 6), '#F9C4D0', Array.from({ length: 110 }, (_, i) => i), (i, _, d) => { d.position.set((rn(i) - 0.5) * 15, 0.07, 8 - rn(i + 40) * 46); d.scale.set(1.3, 0.2, 0.9); d.rotation.y = i; }).castShadow = false;
    const n = 90, one = new THREE.Object3D(), fly = many(S, G.ball(0.1, 6), mat('#FFC4D0', { emissive: '#FF9DB4', emissiveIntensity: 0.25 }), Array.from({ length: n }, (_, i) => i), () => {}); fly.castShadow = false; let wind = 0;
    const lamps = LANTERNS.map(([x, z, s]) => lantern(S, x, z, '#F4EBDA', '#C8453B', s));
    return {
      lamps, turn: {}, sea: { az: 0.2, el: 0.14, d: 17, x: 8, y: 3, z: -3 }, leave(me) { me.visible = false; sea.leave(); },
      zoom: { sakura: { 꽃잎: [1.7, 3.8, 0.7], 나뭇가지: [0.6, 4.4], '피는 때': [0.8, 5.4] }, sushi: { 초밥: [0.6, 1.8, 0.55], '도는 벨트': [0.4, 1.9, 0.8], '접시 색': [0.2, 1.8, 0.5] } },
      act(k) { if (k === 'sakura') wind = 7; if (k === 'sushi') Q.userData.spin(); if (k === 'fuji') F.clear(); },
      tick(dt, T, p) {
        lamps.forEach((l) => l.userData.tick(dt, T)); sea.tick(dt, T); Q.userData.tick(dt); F.tick(dt, T); wind = Math.max(0, wind - dt); big.rotation.z = Math.sin(T * 0.8) * 0.1; small.forEach((f, i) => { f.rotation.z = Math.sin(T + i) * 0.15; });
        fly.visible = !E.quiet; if (fly.visible) { const m = wind ? n : 34; fly.count = m; for (let i = 0; i < m; i++) { const u = (T * (0.07 + rn(i) * 0.05) + rn(i + 20)) % 1; one.position.set((p?.[0] || 0) * 0.4 + (rn(i + 5) - 0.5) * 17 + Math.sin(T + i) * 0.7 + u * 3, 6.5 * (1 - u), (p?.[1] || 0) + 3 - rn(i + 70) * 17); one.rotation.set(T + i, T * 1.4 + i, 0); one.scale.set(1.3, 0.3, 0.9); one.updateMatrix(); fly.setMatrixAt(i, one.matrix); } fly.instanceMatrix.needsUpdate = true; }
      },
    };
  },
};
