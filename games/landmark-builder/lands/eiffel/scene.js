// 파리 풍경과 에펠탑. 1칸 = 진짜 10m
import { THREE, createStage, unit, dm, UP, C, V, mat, rnd, calm } from '../../stage.js';
import { addWorlds } from '../../worlds.js';
import { PAINT, UMBRELLA, SECTION } from './missions.js';
import * as L from '../../real.js';
import { createFx } from '../../effects.js';
import { Rb, scatter } from '../../toy.js';

// 해 질 무렵의 파리: 센강, 잔디 광장, 석회암 건물과 회색 함석지붕
const LOOK = { real: { flat: 0.8, sunDir: [-0.62, 0.17, -0.76], cloud: 0.5, glow: '#FFA45A', lit: '#FFF0DC', dim: '#B7968C', sunC: '#FFCE9A', sun: 4.6, env: 0.85, hemi: 0.4, near: 110, far: 380, expo: 1.05, floor: '#A09668' },
  mood: { air: { n: 60, kind: 'leaf', cols: ['#E9A84A', '#D98A3C', '#F2CB72'], size: 0.24, fall: 0.8, wind: [2, 0.5] }, puff: '#E9D8B4' } };

// ───── 철골: 막대 목록 [시작, 끝, 굵기] 을 만들어 한 번에 그려요 ─────
function tube(out, A, B, t, n = 1) {        // A·B = 네모 네 꼭짓점(아래·위), 옆면마다 X자
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    out.push([A[i], B[i], t], [B[i], B[j], t * 0.7]);
    for (let k = 0; k < n; k++) {
      const p = (a, b, u) => a.clone().lerp(b, u);
      const a0 = p(A[i], A[j], k / n), a1 = p(A[i], A[j], (k + 1) / n), b0 = p(B[i], B[j], k / n), b1 = p(B[i], B[j], (k + 1) / n);
      out.push([a0, b1, t * 0.45], [a1, b0, t * 0.45]);
    }
  }
}
const sq = (cx, cz, s, y) => [V(cx - s, y, cz - s), V(cx + s, y, cz - s), V(cx + s, y, cz + s), V(cx - s, y, cz + s)];
const legHalf = (y) => 3.5 + 2.75 * Math.pow(1 - y / 6, 1.35);     // 다리 바깥 너비 절반
function legSticks() {
  const out = [], ys = [0, 1.2, 2.4, 3.6, 4.8, 6];
  for (let i = 0; i < 5; i++) {
    const f = (y) => { const h = legHalf(y), s = 1.25 - y * 0.05; return sq(h - s, h - s, s, y); };
    tube(out, f(ys[i]), f(ys[i + 1]), 0.17, 2);
  }
  return out;
}
function floorSticks(w0, w1, y, h = 2) {
  const out = [], a = w0 / 20, b = w1 / 20;
  if (w0 > 40) {                                      // 아래쪽은 기둥 넷
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const f = (u, yy) => { const s = u * 0.3; return sq(sx * (u - s), sz * (u - s), s, yy); };
      const mid = (a + b) / 2;
      tube(out, f(a, y), f(mid, y + h / 2), 0.14); tube(out, f(mid, y + h / 2), f(b, y + h), 0.14);
    }
    const B = sq(0, 0, b, y + h); for (let i = 0; i < 4; i++) out.push([B[i], B[(i + 1) % 4], 0.1]);
  } else {
    const m = (a + b) / 2;
    tube(out, sq(0, 0, a, y), sq(0, 0, m, y + h / 2), 0.13, a > 1.2 ? 2 : 1);
    tube(out, sq(0, 0, m, y + h / 2), sq(0, 0, b, y + h), 0.13, a > 1.2 ? 2 : 1);
  }
  return out;
}
function sticks(list, m) {
  const im = new THREE.InstancedMesh(unit, m, list.length);
  list.forEach(([a, b, t], i) => {
    const d = b.clone().sub(a), len = d.length();
    dm.position.copy(a).addScaledVector(d, 0.5); dm.quaternion.setFromUnitVectors(UP, d.normalize()); dm.scale.set(t, len, t);
    dm.updateMatrix(); im.setMatrixAt(i, dm.matrix);
  });
  im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; return im;
}
function ghostLines(list, m) {
  const p = []; list.forEach(([a, b, t]) => { if (t > 0.06) p.push(a.x, a.y, a.z, b.x, b.y, b.z); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  return new THREE.LineSegments(g, m);
}

// ───── 건물 벽 그림: 창문·발코니 (낮 그림 + 밤에 빛나는 창) ─────
function facade() {
  const mk = () => { const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); g.scale(4, 4); return [c, g]; }, [c, g] = mk(), [e, h] = mk();
  g.fillStyle = '#E9D9BC'; g.fillRect(0, 0, 256, 256); h.fillStyle = '#000'; h.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${rnd() > 0.5 ? '255,248,230' : '130,100,66'},${rnd() * 0.09})`; g.fillRect(rnd() * 256, rnd() * 256, 3 + rnd() * 14, 2 + rnd() * 5); }
  g.fillStyle = 'rgba(120,92,60,.28)'; for (let y = 205; y < 256; y += 8) g.fillRect(0, y, 256, 0.8);           // 1층 돌 줄눈
  for (let r = 0; r < 5; r++) { const y0 = r * 51; g.fillStyle = '#F6EAD2'; g.fillRect(0, y0, 256, 4); g.fillStyle = 'rgba(90,66,42,.42)'; g.fillRect(0, y0 + 4, 256, 1.8); }
  for (let r = 0; r < 5; r++) for (let k = 0; k < 6; k++) {
    const x = 12 + k * 42, y = 11 + r * 51, hh = r === 4 ? 37 : 33;
    g.fillStyle = '#F8EDD8'; g.fillRect(x - 4, y - 4, 26, hh + 5); g.fillStyle = 'rgba(90,66,42,.4)'; g.fillRect(x - 4, y - 4.5, 26, 1.2); g.fillRect(x + 21.4, y - 3, 1.4, hh + 4);
    const q = g.createLinearGradient(0, y, 0, y + hh); q.addColorStop(0, '#2E2A26'); q.addColorStop(0.45, '#6E6A5E'); q.addColorStop(1, '#3E3831'); g.fillStyle = r === 4 && k % 2 ? '#7C3F30' : q; g.fillRect(x, y, 18, hh);
    g.fillStyle = '#F1E6D0'; g.fillRect(x + 8.3, y, 1.4, hh); g.fillRect(x, y + hh * 0.36, 18, 1); g.fillRect(x, y + hh * 0.68, 18, 0.8); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, y, 18, 2.4);
    if (r < 4) { g.fillStyle = 'rgba(60,44,30,.35)'; g.fillRect(x - 5, y + hh + 1, 28, 2.4); g.fillStyle = '#2E2520'; g.fillRect(x - 5, y + hh - 10, 28, 1); g.fillRect(x - 5, y + hh - 0.6, 28, 1); for (let u = 0; u < 10; u++) g.fillRect(x - 4.6 + u * 3, y + hh - 10, 0.6, 10); }
    if (rnd() > 0.4) { h.fillStyle = rnd() > 0.5 ? '#FFC766' : '#FFB04A'; h.fillRect(x, y, 8, hh); h.fillRect(x + 10, y, 8, hh); }
  }
  return [c, e].map((x) => { const t = new THREE.CanvasTexture(x); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; return t; });
}

export function createParis(box) {
  const E = createStage(box, { day: ['#4F93B4', '#FFD6A6'], night: ['#120B08', '#6B3620'], view: { az: 0.42, el: 0.2, d: 60, y: 13 } });
  const real = L.createReal(E, LOOK), fx = createFx(E, LOOK.mood); E.flat = LOOK.real.flat; E.swing = [0.42, 0.35];
  const { S, spark, anim, dirty, drop, wipe } = E, im = (g, m, n, c = true) => E.im(g, m, n, c, town);
  const glow = new THREE.PointLight('#FFB550', 0, 60, 1.2); glow.position.set(0, 8, 0); S.add(glow);

  const town = new THREE.Group(); S.add(town);
  // 땅 · 잔디밭 · 길 · 센강
  const plane = (w, d, m, x, z, y) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); o.rotation.x = -Math.PI / 2; o.position.set(x, y, z); o.receiveShadow = true; town.add(o); return o; }, solid = (geo, m, x, y, z, ry = 0, into = town) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = o.receiveShadow = true; into.add(o); return o; };
  const gravel = L.pbr('#CDB88E', 'soil', { s: 2.4, wear: 0.5 }), lawn = L.pbr('#7F9A46', 'grass', { s: 1.2, wear: 0.6 }), stone = L.pbr('#C9B48E', 'block', { s: 2, wear: 0.6 }), pave = L.pbr('#D9C7A2', 'tile', { s: 1.6, k: 0.4, wear: 0.5 });
  for (const [z, d] of [[140, 319], [-153.4, 241.4]]) plane(520, d, gravel, 0, z, -0.06);
  plane(20, 20, pave, 0, 0, 0); plane(3, 46, pave, 0, 34, 0.015);
  for (let i = 0; i < 4; i++) for (const x of [-6, 6]) { const z = 17 + i * 11.4; plane(8.4, 10, lawn, x, z, 0.02); for (const [w, d, a, b] of [[8.6, 0.12, 0, 5], [8.6, 0.12, 0, -5], [0.12, 10, 4.25, 0], [0.12, 10, -4.25, 0]]) solid(Rb(w, 0.12, d, 0.03, 1), stone, x + a, 0.04, z + b); }
  const edge = []; for (let i = 0; i < 4; i++) for (const x of [-6, 6]) for (let k = 0; k < 15; k++) for (const s of [-1, 1]) edge.push([x + s * 3.7, 12.7 + i * 11.4 + k * 0.62]); L.flowers(town, edge, { s: 0.42, y: 0.12, cols: ['#E8664E', '#F6C455', '#FFF1E0', '#F0909C'] }); L.tufts(town, scatter(1500, 22, 46, 0.34, (x, z) => Math.abs(Math.abs(x) - 6) < 4 && Math.abs(((z - 17) % 11.4 + 11.4 + 5.7) % 11.4 - 5.7) < 4.7, 0, 34), { s: 0.2, cols: ['#A9BC5C', '#BFCB6E', '#94AC4E'] });
  const water = L.water(520, 14, { col: '#6E9E8E', deep: '#33635A', flow: [0.03, 0.008] }); water.position.set(0, -0.32, -26); town.add(water);
  for (const z of [-19.2, -32.8]) { solid(new THREE.BoxGeometry(520, 1.5, 0.7), stone, 0, -0.32, z); solid(new THREE.BoxGeometry(520, 0.12, 0.95), pave, 0, 0.48, z); }
  // 다리: 돌 아치 다섯 개
  { const s = new THREE.Shape(); s.moveTo(-7.4, -1.2); s.lineTo(-7.4, 0.95); s.quadraticCurveTo(0, 1.55, 7.4, 0.95); s.lineTo(7.4, -1.2); for (let i = 0; i < 4; i++) { const h = new THREE.Path(), c = -5.1 + i * 3.4; h.moveTo(c - 1.4, -1.19); h.lineTo(c + 1.4, -1.19); h.lineTo(c + 1.4, -0.5); h.absellipse(c, -0.5, 1.4, 1.15, 0, Math.PI, false); s.holes.push(h); } const q = new THREE.ExtrudeGeometry(s, { depth: 4, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 1 }); q.translate(0, 0, -2); solid(q, stone, 0, 0, -26, Math.PI / 2); for (const x of [-1.95, 1.95]) for (let i = 0; i < 24; i++) solid(Rb(0.1, 0.42, 0.1, 0.02, 1), pave, x, 1.4 + 0.3 * (1 - ((i - 11.5) / 11.5) ** 2), -33.1 + i * 0.62); for (const x of [-1.95, 1.95]) for (let i = 0; i < 12; i++) solid(new THREE.BoxGeometry(0.16, 0.1, 1.26), pave, x, 1.62 + 0.3 * (1 - ((i - 5.5) / 6) ** 2), -32.8 + i * 1.236); }

  // 파리 건물: 석회암 벽, 경사 급한 함석지붕, 지붕창, 굴뚝
  const [wallT, litT] = facade();
  const wallM = mat('#FFFFFF', { map: wallT, emissive: '#FFFFFF', emissiveMap: litT, emissiveIntensity: 0, roughness: 0.9 });
  const spots = [];
  const row = (x0, z0, dx, dz, n, ry) => { for (let i = 0; i < n; i++) spots.push([x0 + dx * i, z0 + dz * i, ry]); };
  for (const s of [-1, 1]) { row(s * 19, 11, 0, 5.2, 10, s * Math.PI / 2); row(s * 25.5, 8, 0, 5.6, 9, s * Math.PI / 2); row(s * 14, -14.5, s * 5.2, 0, 14, 0); row(s * 32, 4, 0, 6, 10, 0); row(s * 38.5, 2, 0, 6, 10, 0); row(s * 24, -4, s * 5.4, 0, 9, 0); }
  row(-86, -38, 5.3, 0, 33, 0); row(-92, -44, 5.7, 0, 33, 0); row(-96, -51, 6, 0, 33, 0); for (let r = 0; r < 9; r++) row(-150 + (r % 3) * 2, -59 - r * 8, 7.4 + (r % 2) * 0.6, 0, 40, (r % 3) * 0.12 - 0.12);
  const cols = ['#FFF4E0', '#F1DCC0', '#FBE9CF', '#E9D2B2', '#FFFFFF'], N = spots.length, zinc = L.pbr('#77726A', 'plain', { wear: 0.6 }), pot = L.pbr('#A9603F', 'brick', { s: 3 });
  const roofG = new THREE.LatheGeometry([[0.72, -0.5], [0.735, -0.44], [0.6, 0.18], [0.57, 0.24], [0.3, 0.42], [0.001, 0.5]].map(([a, b]) => new THREE.Vector2(a, b)), 4).toNonIndexed(); roofG.rotateY(Math.PI / 4); roofG.computeVertexNormals();
  const wall = im(unit, wallM, N), roof = im(roofG, zinc, N), corn = im(unit, pave, N), chim = im(unit, pot, N * 3), dorm = im(Rb(1, 1, 1, 0.08, 1), pave, N * 4), pane = im(unit, mat('#3E3831', { roughness: 0.25 }), N * 4, false);
  spots.forEach(([x, z, ry], i) => {
    const far = z < -56, h = 2.3 + rnd() * 0.9 + (Math.abs(z) > 36 ? rnd() * 1.2 : 0), w = far ? 6.6 : 5.05, d = far ? 5 : 3.7, rh = 1.15 + rnd() * 0.3, c = Math.cos(ry), s = Math.sin(ry), at = (a, y, b, sx, sy, sz, m, k) => { dm.position.set(x + a * c + b * s, y, z - a * s + b * c); dm.scale.set(sx, sy, sz); dm.updateMatrix(); m.setMatrixAt(k, dm.matrix); };
    dm.rotation.set(0, ry, 0); at(0, h / 2, 0, w, h, d, wall, i); wall.setColorAt(i, C(cols[(i * 7) % 5])); at(0, h + 0.02, 0, w + 0.18, 0.1, d + 0.2, corn, i); at(0, h + rh / 2, 0, w * 0.98, rh, d * 0.98, roof, i);
    for (let k = 0; k < 3; k++) at((k - 1) * w * 0.33, h + rh + 0.12, (k - 1) * 0.3, 0.26, 0.62, 0.55, chim, i * 3 + k);
    for (let k = 0; k < 4; k++) { const a = (k % 2 - 0.5) * w * 0.42, b = (k < 2 ? 1 : -1) * d * 0.4; at(a, h + rh * 0.36, b, 0.56, 0.56, 0.5, dorm, i * 4 + k); at(a, h + rh * 0.34, b * 1.17, 0.32, 0.36, 0.05, pane, i * 4 + k); }
  });
  // 멀리 언덕과 하얀 성당
  { const H = (x, z) => 13 * Math.exp(-(((x + 38) / 44) ** 2) - ((z + 152) / 26) ** 2) + (L.noise('fbm', x * 0.012, 0.3) - 0.35) * 16 * Math.max(0, Math.min(1, (-z - 150) / 40)) - 0.4; town.add(L.ground(460, 130, 120, 50, H, () => [0, 0], { cz: -175, cols: ['#7E9048', '#A9A05A', '#94887A', '#C9B48E'] })); L.trees(town, scatter(260, 330, 90, 3, (x, z) => H(x, z) > 2.5 && Math.hypot(x + 38, z + 142) > 9, 0, -160), { hAt: H, s: 0.7, fir: 0.1, cast: false, far: true });
    const b = new THREE.Group(), w = L.pbr('#F6EEDF', 'marble', { wear: 0.3 }), dome = (r, h) => new THREE.LatheGeometry([[r, 0], [r * 1.02, h * 0.25], [r * 0.86, h * 0.6], [r * 0.45, h * 0.9], [0.001, h]].map(([p, q]) => new THREE.Vector2(p, q)), 28); town.add(b); b.position.set(-38, H(-38, -140) - 0.6, -140); b.scale.setScalar(1.25); solid(Rb(8, 4, 7, 0.1), w, 0, 2, 0, 0, b); solid(new THREE.CylinderGeometry(1.7, 1.8, 2.6, 28), w, 0, 5.2, 0, 0, b); solid(dome(1.8, 4), w, 0, 6.4, 0, 0, b); for (const [x, z] of [[-3, 2.4], [3, 2.4], [-3, -2.4], [3, -2.4]]) { solid(new THREE.CylinderGeometry(0.8, 0.85, 1.6, 20), w, x, 4.6, z, 0, b); solid(dome(0.85, 2), w, x, 5.3, z, 0, b); } }
  // 가로수
  const trees = [];
  for (const s of [-1, 1]) { for (let i = 0; i < 22; i++) trees.push([s * 11.6, 13 + i * 2.1], [s * 13.8, 12.4 + i * 2.1]); for (let i = 0; i < 34; i++) trees.push([s * (4.5 + i * 2.3), -17.6], [s * (4.5 + i * 2.3), -34.6]); for (let i = 0; i < 12; i++) trees.push([s * (11.5 + rnd() * 5), -10 + rnd() * 19]); }
  L.trees(town, trees, { s: 0.42, fir: 0, cols: ['#8A9A44', '#A3A84E', '#C9A03E', '#7A8E42', '#D98F3C'] });
  // 가로등 · 소풍 나온 사람들
  const lamps = []; for (const s of [-1, 1]) for (let i = 0; i < 9; i++) lamps.push([s * 1.9, 13 + i * 5]);
  const pole = im(new THREE.CylinderGeometry(0.04, 0.06, 1.5, 6), mat('#2E2822', { roughness: 0.5, metalness: 0.4 }), lamps.length), bulbM = mat('#FFF3D0', { emissive: '#FFC04D', emissiveIntensity: 0 }), bulb = im(new THREE.SphereGeometry(0.16, 18, 12), bulbM, lamps.length, false);
  lamps.forEach(([x, z], i) => { dm.rotation.set(0, 0, 0); dm.scale.set(1, 1, 1); dm.position.set(x, 0.75, z); dm.updateMatrix(); pole.setMatrixAt(i, dm.matrix); dm.position.y = 1.6; dm.updateMatrix(); bulb.setMatrixAt(i, dm.matrix); });
  const NP = 46, bodyI = im(new THREE.CapsuleGeometry(0.13, 0.26, 6, 14), mat('#FFFFFF'), NP), headI = im(new THREE.SphereGeometry(0.13, 16, 12), mat('#F3C7A5'), NP);
  const ppl = Array.from({ length: NP }, (_, i) => ({ x: (rnd() - 0.5) * (i < 22 ? 2.4 : 17), z: 12 + rnd() * 34, v: i < 22 ? (rnd() > 0.5 ? 1 : -1) * (0.25 + rnd() * 0.3) : 0 }));
  ppl.forEach((_, i) => bodyI.setColorAt(i, C(['#D9604C', '#F2C14E', '#5F9A6A', '#FFF8EC', '#E07C95', '#9C6B4A'][i % 6])));
  function people(t) { ppl.forEach((p, i) => { const z = p.v ? 12 + ((p.z - 12 + p.v * t) % 34 + 34) % 34 : p.z, j = p.v ? Math.abs(Math.sin(t * 6 + i)) * 0.05 : 0; dm.rotation.set(0, 0, 0); dm.scale.set(1, 1, 1); dm.position.set(p.x, 0.27 + j, z); dm.updateMatrix(); bodyI.setMatrixAt(i, dm.matrix); dm.position.y = 0.66 + j; dm.updateMatrix(); headI.setMatrixAt(i, dm.matrix); }); bodyI.instanceMatrix.needsUpdate = headI.instanceMatrix.needsUpdate = true; }
  people(0);
  // 유람선 · 열기구
  const boat = new THREE.Group(); town.add(boat); boat.position.set(-20, 0.15, -24.5);
  { const s = new THREE.Shape(); s.moveTo(-2.7, -0.75); s.lineTo(1.9, -0.75); s.quadraticCurveTo(2.9, -0.4, 3.2, 0); s.quadraticCurveTo(2.9, 0.4, 1.9, 0.75); s.lineTo(-2.7, 0.75); s.closePath(); const q = new THREE.ExtrudeGeometry(s, { depth: 0.55, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2 }); q.rotateX(-Math.PI / 2); const wh = L.pbr('#F8F0E0', 'plain', { wear: 0.25 }), red = L.pbr('#B8432E', 'plain', { wear: 0.3 }); solid(q, red, 0, -0.3, 0, 0, boat); solid(Rb(4, 0.5, 1.15, 0.08), wh, -0.4, 0.6, 0, 0, boat); solid(Rb(3.7, 0.28, 1.2, 0.03), mat('#3A4A48', { roughness: 0.15 }), -0.4, 0.66, 0, 0, boat); solid(Rb(4.3, 0.1, 1.35, 0.04), wh, -0.4, 0.9, 0, 0, boat); for (let i = 0; i < 6; i++) solid(Rb(0.3, 0.2, 0.9, 0.04), red, -2 + i * 0.62, 1.05, 0, 0, boat); }
  const balloons = [[-25, 21, -30, '#D9604C', '#FFF3DC'], [30, 26, -42, '#E9A93A', '#FFF8EC']].map(([x, y, z, a, b]) => {
    const g = new THREE.Group(); g.position.set(x, y, z); g.userData.y = y;
    for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(2.6, 8, 26, i * Math.PI / 5, Math.PI / 5), L.pbr(i % 2 ? a : b, 'plain', { wear: 0.2 })); m.scale.y = 1.15; g.add(m); }
    const k = new THREE.Mesh(Rb(0.9, 0.7, 0.9, 0.1), L.pbr('#8E6038', 'thatch', { s: 4 })); k.position.y = -4.3; g.add(k);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(sticks([[V(sx * 0.4, -4, sz * 0.4), V(sx * 1.4, -2.2, sz * 1.4), 0.05]], mat('#4A3426')));
    town.add(g); return g;
  });
  L.mist(town, [[-50, 5, -70, 160, 12, 0.4], [50, 6, -80, 170, 14, 0.4], [0, 14, -130, 330, 34, 0.5]], '#FFDDB4'); fx.sky(town);

  // 크레인(탑 옆에서 함께 자라요)
  const craneM = mat('#EDB02F'), crane = new THREE.Group(); crane.position.set(-10.2, 0, -6.5); S.add(crane);
  const mast = []; for (let i = 0; i < 20; i++) tube(mast, sq(0, 0, 0.32, i * 2), sq(0, 0, 0.32, i * 2 + 2), 0.09); const mastM = sticks(mast, craneM); crane.add(mastM);
  const jib = new THREE.Group(); crane.add(jib);
  const jl = []; for (let i = 0; i < 8; i++) { const a = i * 1.7 - 2.6, b = a + 1.7; tube(jl, [V(a, 0, -0.28), V(a, 0, 0.28), V(a, 0.6, 0.28), V(a, 0.6, -0.28)], [V(b, 0, -0.28), V(b, 0, 0.28), V(b, 0.6, 0.28), V(b, 0.6, -0.28)], 0.08); } jib.add(sticks(jl, craneM));
  const cab = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), mat('#C8442F')); cab.position.y = -0.4; jib.add(cab);
  const rope = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1, 0.05), mat('#4A3426')); jib.add(rope);
  const craneAim = Math.atan2(6.5, 10.2); let craneY = 14, craneTo = 14;
  function setCrane(y) { mastM.scale.y = y / 40; jib.position.y = y; const L = Math.min(5, y * 0.3); rope.scale.y = L; rope.position.set(10.2, -L / 2, 0); }
  setCrane(craneY); jib.rotation.y = -craneAim;

  // ───── 탑 ─────
  const iron = L.pbr(PAINT.갈색, 'plain', { s: 2, wear: 0.35 }, { roughness: 0.55, metalness: 0.25 }), wrong = mat('#E0432B', { roughness: 0.6 });
  const tower = new THREE.Group(), base = new THREE.Group(), now = new THREE.Group(), ghost = new THREE.Group(), wreck = new THREE.Group(), gear = new THREE.Group(); tower.add(base, now); S.add(tower, ghost, wreck, gear);
  const gm = new THREE.LineBasicMaterial({ color: '#C98500', transparent: true, opacity: 0.6, depthWrite: false });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const m = new THREE.Mesh(Rb(3.4, 0.9, 3.4, 0.1), stone); m.position.set(sx * 5, 0.2, sz * 5); m.receiveShadow = m.castShadow = true; S.add(m); }
  const legMesh = (m = iron) => { const g = new THREE.Group(); g.add(sticks(legSticks(), m)); return g; };
  function platform(w, y, arches) {
    const g = new THREE.Group(), h = w / 2 + 0.35;
    const add = (geo, yy) => { const m = new THREE.Mesh(geo, iron); m.position.y = yy; m.castShadow = m.receiveShadow = true; g.add(m); };
    add(new THREE.BoxGeometry(h * 2, 0.32, h * 2), y + 0.1); add(new THREE.BoxGeometry(h * 2 + 0.3, 0.1, h * 2 + 0.3), y + 0.3);
    const L = [], n = Math.round(h * 5);
    const A = sq(0, 0, h + 0.05, y + 0.35), B = sq(0, 0, h + 0.05, y + 0.75);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; L.push([B[i], B[j], 0.07]); for (let k = 0; k <= n; k++) L.push([A[i].clone().lerp(A[j], k / n), B[i].clone().lerp(B[j], k / n), 0.035]); }
    if (arches) for (let i = 0; i < 4; i++) {            // 다리 사이 둥근 아치
      const q = new THREE.Quaternion().setFromAxisAngle(UP, i * Math.PI / 2), pt = (a, r) => { const yy = 1.9 + Math.sin(a) * r * 0.98; return V(Math.cos(a) * r, yy, legHalf(Math.min(6, yy)) - 0.12).applyQuaternion(q); };
      for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI, b = (k + 1) / 18 * Math.PI; L.push([pt(a, 3.35), pt(b, 3.35), 0.13], [pt(a, 3.85), pt(b, 3.85), 0.11], [pt(a, 3.35), pt(b, 3.85), 0.05], [pt(b, 3.35), pt(a, 3.85), 0.05]); }
    }
    g.add(sticks(L, iron)); return g;
  }
  function crownTop(y = 28) {
    const g = new THREE.Group(), add = (geo, yy) => { const m = new THREE.Mesh(geo, iron); m.position.y = yy; m.castShadow = true; g.add(m); };
    add(new THREE.BoxGeometry(2, 0.25, 2), y + 0.1); add(new THREE.BoxGeometry(1.4, 0.75, 1.4), y + 0.6); add(new THREE.BoxGeometry(1.75, 0.14, 1.75), y + 1.03);
    add(new THREE.CylinderGeometry(0.42, 0.55, 0.6, 12), y + 1.4); add(new THREE.SphereGeometry(0.44, 12, 8, 0, 7, 0, 1.6), y + 1.7);
    add(new THREE.CylinderGeometry(0.05, 0.15, 2.9, 8), y + 3.5); return g;
  }
  // 꼭대기를 탑 너비에 맞춰요
  const hat = (y, w) => { const g = crownTop(y), k = Math.min(3, Math.max(1, w / 16)); g.children.forEach((m, i) => { if (i < 3) m.scale.set(k, 1, k); }); return g; };
  // 무너져 떨어진 녹슨 철골
  const rust = L.pbr('#A2522B', 'rock', { s: 3, wear: 0.8 });
  function debris(n) { wipe(wreck); [[10.5, 8, 0.5], [-9, 9.5, 2.1], [4, 12.5, 1.1]].slice(0, n).forEach(([x, z, r], i) => { const g = new THREE.Group(); g.add(sticks(floorSticks(34 - i * 4, 30 - i * 4, 0), rust)); g.position.set(x, 1.3, z); g.rotation.set(1.25, r, 0.35 + i * 0.3); wreck.add(g); }); }
  // 전구
  const LP = []; for (let i = 0; i < 900; i++) {
    const y = Math.pow(rnd(), 1.5) * 29, i4 = Math.floor(rnd() * 4), u = rnd() * 2 - 1;
    const pts = [[0, 6.25], [6, 3.5], [12, 2], [20, 1], [28, 0.6], [29, 0.6]]; let k = 0; while (y > pts[k + 1][0]) k++;
    const h = y < 6 ? legHalf(y) : pts[k][1] + (pts[k + 1][1] - pts[k][1]) * (y - pts[k][0]) / (pts[k + 1][0] - pts[k][0]);
    const v = y < 12 ? Math.sign(u) * (1 - Math.abs(u) * (y < 6 ? 0.36 : 0.55)) : u, a = h * v, b = h + 0.12;
    LP.push(...[[a, y, b], [b, y, a], [a, y, -b], [-b, y, a]][i4]);
  }
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(LP, 3));
  const phase = Float32Array.from({ length: 900 }, () => rnd() * 6.28); lg.setAttribute('ph', new THREE.BufferAttribute(phase, 1));
  const LU = { t: { value: 0 }, k: { value: 0 }, px: { value: 1 } }, additive = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
  const bulbs = new THREE.Points(lg, new THREE.ShaderMaterial({ ...additive, uniforms: LU,
    vertexShader: 'attribute float ph; uniform float t,px; varying float a; void main(){ a=.55+.45*sin(t*2.2+ph); vec4 p=modelViewMatrix*vec4(position,1.); gl_PointSize=px*(330.*(.5+a*.5)/-p.z); gl_Position=projectionMatrix*p; }',
    fragmentShader: 'uniform float k; varying float a; void main(){ float d=length(gl_PointCoord-.5)*2.; float s=pow(max(0.,1.-d),2.4); gl_FragColor=vec4(vec3(1.,.82,.42)*(s*1.7), s*a*k); }' }));
  bulbs.frustumCulled = false; bulbs.visible = false; tower.add(bulbs);

  addWorlds(E, { home: town, homeLook: ['#4F93B4', '#FFD6A6'], spot: [9.5, 9, 2.4, 0, 30] });
  const FOCUS = { mine: [66, 15, 0.12, 37], fix1: [42, 7, 0.24, 17], fix2: [50, 11, 0.18, 25], fix3: [58, 16, 0.12, 37], show: [70, 16, 0.1, 37], end: [104, 13, 0.1, 37], guard: [92, 18, 0.1, 37] };
  // ───── 날씨와 지킴 장치 ─────
  const lines = (n, f, c, o) => { const p = new Float32Array(n * 6); for (let i = 0; i < n; i++) p.set(f(), i * 6); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false })); l.frustumCulled = false; l.visible = false; S.add(l); return l; };
  const rain = [0, 46].map(() => lines(420, () => { const x = (rnd() - 0.5) * 70, y = rnd() * 46, z = (rnd() - 0.5) * 60; return [x, y, z, x - 0.25, y + 1.7, z]; }, '#F4FBEF', 0.62));
  const gust = [0, 90].map(() => lines(70, () => { const x = (rnd() - 0.5) * 90, y = 1 + rnd() * 34, z = (rnd() - 0.5) * 44, l = 3 + rnd() * 6; return [x, y, z, x + l, y + 0.2, z]; }, '#FFFDF2', 0.75));
  const leaf = E.im(new THREE.IcosahedronGeometry(0.34, 0), mat('#C98A3A', { flatShading: true }), 60, false), lp = Array.from({ length: 60 }, () => [rnd() * 90, 1 + rnd() * 26, (rnd() - 0.5) * 40, rnd() * 6]); leaf.visible = false;
  const flash = new THREE.PointLight('#FFF3C4', 0, 160, 0.8); flash.position.set(8, 44, 14); S.add(flash);
  const gold = mat('#EDB93C', { emissive: '#7A5200', emissiveIntensity: 0.5 }); let sky = '맑은', H = 28, hue = PAINT.갈색, sway = 0, swayTo = 0, lean = 0, turn = 0, calmSky = null, pieces = [];
  const tip = () => H + 5;
  function dim(on) {                              // 흐린 하늘 ↔ 원래 하늘
    if (on && !calmSky) calmSky = { top: E.look.top.clone(), bot: E.look.bot.clone(), hemi: E.look.hemi, sun: E.look.sun };
    if (!calmSky) return; const k = calmSky, g = C('#7D7468'), h = C('#C9BCA6'); E.look.top.copy(k.top).lerp(g, on ? 0.75 : 0); E.look.bot.copy(k.bot).lerp(h, on ? 0.7 : 0); E.look.hemi = k.hemi * (on ? 0.72 : 1); E.look.sun = k.sun * (on ? 0.35 : 1); E.light(); if (!on) calmSky = null;
  }
  function fair() { sky = '맑은'; swayTo = 0; for (const l of [...rain, ...gust, leaf]) l.visible = false; flash.intensity = 0; dim(false); dirty(); }
  function calmDown() { turn++; fair(); wipe(gear); sway = lean = 0; tower.rotation.z = 0; iron.color.set(hue); iron.emissive.copy(iron.color); }
  const Y1 = () => Math.min(20, H * 0.72);
  function umbrella(name) {
    const g = new THREE.Group(), r = 13; g.position.y = tip() + 1.6; gear.add(g);
    for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 4, 8, i * Math.PI / 6, Math.PI / 6, 0, 1.25), mat(i % 2 ? '#FFF6E4' : UMBRELLA[name], { side: THREE.DoubleSide })); m.scale.y = 0.62; m.position.y = -r * 0.62; m.castShadow = true; g.add(m); }
    const k = new THREE.Mesh(new THREE.SphereGeometry(0.6, 12, 8), gold); g.add(k); return anim(0.75, (q) => { const e = 1 - Math.pow(1 - q, 3); g.scale.set(0.06 + 0.94 * e, 0.5 + 0.5 * e, 0.06 + 0.94 * e); dirty(); }).then(() => E.onHit?.());
  }
  function wires() {
    const g = new THREE.Group(), L = []; gear.add(g);
    for (const x of [-1, 1]) for (const z of [-1, 1]) { L.push([V(x * 1.2, Y1(), z * 1.2), V(x * 13, 0.4, z * 13), 0.26]); const m = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.1, 1.6), mat('#C8442F')); m.position.set(x * 13, 0.5, z * 13); m.castShadow = true; g.add(m); }
    g.add(sticks(L, gold)); swayTo = 0.004; return anim(0.6, (q) => { g.scale.setScalar(0.02 + 0.98 * (1 - Math.pow(1 - q, 3))); dirty(); }).then(() => E.onHit?.());
  }
  function rod() {
    const g = new THREE.Group(); gear.add(g); g.add(sticks([[V(0, tip() - 0.5, 0), V(0, tip() + 3.6, 0), 0.34]], gold)); for (const [y, r] of [[3.8, 0.75], [1.4, 0.5]]) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), gold); m.position.y = tip() + y; g.add(m); }
    return drop(g, 8, tip(), 1);
  }
  async function strike(safe) {                   // 번개: 피뢰침이 있으면 땅으로 흘러가요
    const g = new THREE.Group(), y0 = tip() + (safe ? 4.4 : 0), P = [V(9, y0 + 20, -3)]; for (let i = 1; i < 6; i++) P.push(V(9 - i * 1.6 + (i % 2 ? 1.8 : -1.8), y0 + 20 - i * 3.4, -3 + i * 0.5)); P.push(V(0, y0, 0));
    const lit = mat('#FFF6C8', { emissive: '#FFD84A', emissiveIntensity: 3 }); g.add(sticks(P.slice(1).map((p, i) => [P[i], p, 0.42]), lit)); gear.add(g); E.onHit?.();
    await anim(0.6, (k) => { flash.intensity = calm ? 40 : 260 * (1 - k); g.visible = k < 0.75; }); gear.remove(g); flash.intensity = 0;
    if (safe) for (const x of [-5, 5]) spark(x, 0.6, 5, 26, 4, '#FFD84A', 0.8, 2);
  }
  E.onSize = (px) => { LU.px.value = px; }; E.size();
  E.onNight = (n) => { wallM.emissiveIntensity = n * 0.95; bulbM.emissiveIntensity = n * 3; glow.intensity = n * 170; iron.emissive.copy(iron.color); iron.emissiveIntensity = 0.16 + n * 0.22; fx.night(n); real.night(n); };
  E.onFrame = (dt, T, e) => {
    craneY += (craneTo - craneY) * e; setCrane(craneY);
    LU.t.value = calm ? 0 : T; LU.k.value += ((bulbs.userData.on ? 1 : 0) - LU.k.value) * (1 - Math.pow(0.0001, dt)); bulbs.visible = LU.k.value > 0.01;
    E.tick(T); fx.tick(dt, T); real.tick(dt, T, town.visible);
    if (sky === '비 오는' && !calm) rain.forEach((r, i) => { r.position.y = 46 - ((T * 34 + i * 46) % 92); });
    if (sky === '바람 부는' && !calm) { gust.forEach((g, i) => { g.position.x = ((T * 42 + i * 90) % 180) - 90; }); lp.forEach(([x, y, z, a], i) => { dm.rotation.set(T * 4 + a, T * 3, a); dm.scale.set(1.5, 0.35, 1); dm.position.set((x + T * 24) % 90 - 45, y + Math.sin(T * 3 + a) * 1.4, z); dm.updateMatrix(); leaf.setMatrixAt(i, dm.matrix); }); leaf.instanceMatrix.needsUpdate = true; }
    sway += (swayTo - sway) * e; const tz = (calm ? 0 : Math.sin(T * 3.2) * sway) - lean; if (Math.abs(tz - tower.rotation.z) > 1e-5) { tower.rotation.z = tz; dirty(); }
    if (!calm && town.visible) { people(T); boat.position.x = -45 + (T * 1.6 + 25) % 90; balloons.forEach((g, i) => { g.position.y = g.userData.y + Math.sin(T * 0.5 + i * 2) * 0.8; }); }
  };
  E.light();
  const api = Object.assign(E, {
    show(id, spin) { const f = FOCUS[id] || FOCUS[id === 'story1' ? 'show' : 'guard']; craneTo = f[3]; E.focus({ d: f[0], y: f[1], el: f[2], az: 0.42 }, spin); },
    quality: (n) => real.quality(n),
    crane(v) { crane.visible = v; dirty(); },
    // 앞에서 고친 곳까지 지어 놓기 + 이번에 고칠 곳의 설계도.  own: 1차시에 지은 내 탑
    build(m, own) {
      for (const g of [base, now, ghost, wreck]) wipe(g); hue = PAINT.갈색; calmDown(); pieces = []; H = 28; bulbs.userData.on = false;
      const have = !m ? 3 : m.story ? 3 : m.have, into = (y, g) => { const p = new THREE.Group(); p.userData.y = y; base.add(p); pieces.push(p); g.forEach((k) => p.add(k)); };
      for (let i = 0; i < 4; i++) { const l = legMesh(); l.rotation.y = -i * Math.PI / 2; base.add(l); } base.add(platform(7, 6, true));
      if (own) {
        hue = PAINT[own.paint] || PAINT.갈색; own.W.slice(1).forEach((w, i) => into(6 + i * 2, [sticks(floorSticks(own.W[i], w, 6 + i * 2), iron)])); H = 6 + (own.W.length - 1) * 2; into(H, [hat(H, own.W.at(-1))]); iron.color.set(hue); iron.emissive.copy(iron.color); if (own.place) E.place(own.place, true);
      } else SECTION.forEach((s, k) => {
        const L = s.goal.slice(1).map((w, i) => [s.goal[i], w, s.y + i * 2]); if (k < have) into(s.y, [...L.map((l) => sticks(floorSticks(...l), iron)), k === 0 ? platform(4, 12) : k === 2 ? crownTop() : new THREE.Group()]);
        else if (k === have) L.forEach((l) => ghost.add(ghostLines(floorSticks(...l), gm)));
      });
      if (m?.goal) debris(3 - have); if (m?.guard) crane.visible = false; dirty();
    },
    sunny() { fair(); wipe(gear); dirty(); },
    clear() { wipe(now); ghost.visible = true; bulbs.userData.on = false; calmDown(); },
    // 이야기 장면: 무너지기 · 폭풍
    async page(act) {
      calmDown(); if (act === 'storm') { E.device('wire'); const my = turn; await E.weather('비 오는'); if (my !== turn) return; gust.forEach((g) => { g.visible = true; }); wipe(gear); swayTo = 0.035; return; }
      if (act !== 'fall') return; const P = pieces, old = C('#A9562B'), was = iron.color.clone();
      await anim(1, (k) => { iron.color.copy(was).lerp(old, k); tower.position.x = calm ? 0 : Math.sin(k * 60) * 0.14; }); tower.position.x = 0; if (P !== pieces) return;
      for (const p of [...P].reverse()) { const s = p.userData.y % 4 ? 1 : -1; await anim(0.55, (k) => { p.position.set(s * k * 9, -k * k * p.userData.y * 0.9, k * 5); p.rotation.z = -s * k * 0.9; dirty(); }); if (P !== pieces) return; p.visible = false; E.onHit?.(); spark(s * 8, 1.5, 5, 40, 5, '#E8D3AC', 1, 3); }
      debris(3); iron.color.set(hue); dirty();
    },
    async weather(w) { wipe(gear); fair(); sky = w; if (w === '맑은') { await E.pause(0.45); return; } dim(true); if (w === '비 오는') rain.forEach((r) => { r.visible = true; }); if (w === '바람 부는') { [...gust, leaf].forEach((g) => { g.visible = true; }); swayTo = 0.035; } dirty(); await E.pause(0.7); },
    pause: (t) => anim(t, () => {}),
    device: (k, v) => (k === 'umb' ? umbrella(v) : k === 'wire' ? wires() : rod()),
    async dayEnd(w) { if (w === '번개 치는') await strike(true); else await E.pause(0.8); spark(0, H + 3, 3, 24, 4, '#FFD25A', 0.8, 1); },
    async harm(w) {
      if (!w) return E.pause(0.7);                 // 필요 없는 날에 장치가 나왔어요
      if (w === '비 오는') { const a = iron.color.clone(), r = C('#A64A1E'); return anim(1, (k) => { iron.color.copy(a).lerp(r, k); iron.emissive.copy(iron.color); }); }
      if (w === '바람 부는') { swayTo = 0.07; await E.pause(0.8); return anim(0.6, (k) => { lean = 0.13 * k; dirty(); }); }
      await strike(false); const a = iron.color.clone(), r = C('#3B2A22'); for (let i = 0; i < 4; i++) spark(0, H - i * 4, 2, 24, 3, '#8A7A6A', 1.4, -1.5); return anim(0.5, (k) => { iron.color.copy(a).lerp(r, k); iron.emissive.copy(iron.color); });
    },
    layer(y, w0, w1, bad) { const g = new THREE.Group(); g.add(sticks(floorSticks(w0, Math.max(0.5, w1), y), bad ? wrong : iron)); now.add(g); craneTo = Math.max(craneTo, Math.min(40, y + 9)); return drop(g, 8, y, w0 / 20); },
    bonus(id) { ghost.visible = false; const g = id === 'fix1' ? platform(4, 12) : id === 'fix3' ? crownTop() : null; if (!g) return Promise.resolve(); now.add(g); return drop(g, 9, id === 'fix1' ? 12 : 28, 3).then(() => { if (id === 'fix3') { wipe(wreck); E.boom(); } }); },
    top(y, w) { const g = hat(y, w); now.add(g); return drop(g, 8, y, 1); },
    paint(name) { const a = iron.color.clone(), b = C(PAINT[name]); hue = PAINT[name]; return anim(0.7, (k) => { iron.color.copy(a).lerp(b, k); iron.emissive.copy(iron.color); }); },
    reset() { hue = PAINT.갈색; calmDown(); E.place('원래 자리', true); E.noGuest(); },
    lights(v) { bulbs.userData.on = v; },
  });
  return api;
}
