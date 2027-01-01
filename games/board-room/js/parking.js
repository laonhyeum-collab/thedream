// 🅿️ 「꽉 막힌 주차장」의 그림: 아스팔트 결과 흰 칸, 출구 차단기, 햇빛 드는 바깥 길. 규칙은 g/bus-out.js
import { THREE, paint, rng, rbox } from '../../../hub/3d/stage.js'; import { M, fuse } from '../../../hub/3d/boardgame.js'; import { car } from './cars.js';
const PI = Math.PI, U = 1.15, N = 6, FLOOR = -0.5, dot = (c, x, y, r, q = r, a = 0) => { c.beginPath(); c.ellipse(x, y, r, q, a, 0, 7); c.fill(); };
const soft = (c, x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
/** 아스팔트: 얼룩 → 자갈 알갱이 → 실금 */
function asphalt(c, W, H, base, r, n) {
  c.fillStyle = base; c.fillRect(0, 0, W, H); for (let i = 0; i < 46; i++) soft(c, r() * W, r() * H, W * (0.06 + r() * 0.13), i % 2 ? '255,246,226' : '34,30,34', i % 2 ? 0.1 : 0.12);
  for (let i = 0; i < n; i++) { c.fillStyle = i % 3 ? `rgba(38,34,36,${0.1 + r() * 0.2})` : `rgba(255,248,232,${0.1 + r() * 0.24})`; const q = 0.7 + r() * 1.7; c.fillRect(r() * W, r() * H, q, q); }
  c.lineWidth = 1.6; for (let i = 0; i < 7; i++) { c.strokeStyle = 'rgba(30,26,28,.3)'; let x = r() * W, y = r() * H, a = r() * 6; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 9; k++) { a += (r() - 0.5) * 1.3; x += Math.cos(a) * W * 0.018; y += Math.sin(a) * W * 0.018; c.lineTo(x, y); } c.stroke(); }
}
/** 오래된 흰 페인트: 그린 뒤 군데군데 벗겨요 */
const worn = (c, W, H, r, n, draw) => { const v = document.createElement('canvas'); v.width = W; v.height = H; const q = v.getContext('2d'); draw(q); q.globalCompositeOperation = 'destination-out'; for (let i = 0; i < n; i++) { q.fillStyle = `rgba(0,0,0,${0.3 + r() * 0.6})`; const s = 0.6 + r() * 2.2; q.fillRect(r() * W, r() * H, s * (1 + r() * 2), s); } c.drawImage(v, 0, 0); };
const flat = (map, w, d, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ map, roughness: 0.94, ...o })); m.receiveShadow = true; return m; };
export const PARK = {
  car,
  /** 여섯 칸 네모 주차장 바닥 */
  lot(g, it) {
    const K = 150, w = it.w, W = Math.round(w * K), s = U * K, r = rng(11), o = (W - s * N) / 2, map = paint(W, W, (c) => {
      asphalt(c, W, W, '#807C78', r, 26000);
      for (let i = 0; i < N * N; i++) if ((i + Math.floor(i / N)) % 2) { c.fillStyle = 'rgba(255,246,228,.055)'; c.fillRect(o + (i % N) * s, o + Math.floor(i / N) * s, s, s); }
      c.fillStyle = 'rgba(235,92,66,.30)'; c.fillRect(o, o + 2 * s + 9, W - o, s - 18);   // 빨간 차가 지나갈 길
      for (const [x, y, q] of [[1.4, 4.5, 0.34], [4.6, 1.4, 0.28], [3.5, 5.4, 0.22], [0.6, 0.7, 0.24]]) { soft(c, o + x * s, o + y * s, q * s, '40,34,36', 0.3); soft(c, o + (x + 0.16) * s, o + (y + 0.1) * s, q * s * 0.6, '40,34,36', 0.22); }
      c.lineWidth = 11; for (const [x, y, a, q] of [[0.3, 3.2, 0.5, 2.6], [2.5, 5.6, -0.4, 2.4], [3.9, 0.4, 1.2, 2.2]]) for (const d of [0, 34]) { c.strokeStyle = 'rgba(30,26,28,.16)'; c.beginPath(); c.arc(o + x * s, o + y * s, q * s * 0.6 + d, a, a + 1.1); c.stroke(); }
      worn(c, W, W, r, 15000, (q) => { q.strokeStyle = q.fillStyle = 'rgba(255,253,244,.92)'; q.lineCap = 'round'; q.lineWidth = 6; for (let y = 0; y <= N; y++) for (let x = 0; x <= N; x++) { const X = o + x * s, Y = o + y * s, k = 17; q.beginPath(); if (x > 0) q.moveTo(X - k, Y); else q.moveTo(X, Y); q.lineTo(x < N ? X + k : X, Y); q.moveTo(X, y > 0 ? Y - k : Y); q.lineTo(X, y < N ? Y + k : Y); q.stroke(); }
        q.lineWidth = 9; q.strokeRect(o - 2, o - 2, s * N + 4, s * N + 4); q.fillStyle = 'rgba(255,253,244,.8)'; for (const x of [2.5, 3.9, 5.3]) { const X = o + x * s, Y = o + 2.5 * s; q.beginPath(); q.moveTo(X - 34, Y - 9); q.lineTo(X + 6, Y - 9); q.lineTo(X + 6, Y - 28); q.lineTo(X + 40, Y); q.lineTo(X + 6, Y + 28); q.lineTo(X + 6, Y + 9); q.lineTo(X - 34, Y + 9); q.fill(); } });
    }), m = flat(map, w, w); m.position.y = 0.014; g.add(m); return 0.02;
  },
  /** 출구: 내리막길과 차단기. pk 'open' 이면 막대가 올라가요 */
  parkgate(g, it) {
    const r = rng(5), W = 2.3, D = 1.3, h = -FLOOR - 0.02, ramp = flat(paint(230, 130, (c, w, H) => { asphalt(c, w, H, '#807C78', r, 1500); c.fillStyle = 'rgba(235,92,66,.4)'; c.fillRect(0, 8, w, H - 16); c.fillStyle = 'rgba(255,253,244,.9)'; for (const x of [44, 104, 164]) { c.beginPath(); c.moveTo(x, 30); c.lineTo(x + 34, 65); c.lineTo(x, 100); c.lineTo(x + 14, 65); c.fill(); } }), Math.hypot(W, h), D); ramp.rotation.z = -Math.atan2(h, W); ramp.position.set(W / 2, 0.02 - h / 2, 0); g.add(ramp);
    const mt = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, ...o }), b = (w, hh, d, q = 0.05) => rbox(w, d, hh, q).rotateX(-PI / 2);
    g.add(new THREE.Mesh(fuse([[b(0.22, 0.72, 0.2, 0.03), '#E8B22E', M(0.3, 0.2, -0.82)], [b(0.3, 0.05, 0.28, 0.03), '#3A3B3D', M(0.3, -0.14, -0.82)], [b(0.24, 0.04, 0.22, 0.03), '#3A3B3D', M(0.3, 0.57, -0.82)], [b(0.14, 0.02, 0.16, 0.01), '#26282A', M(0.3, 0.36, -0.715, PI / 2)], [b(0.07, 0.56, 0.07, 0.02), '#8D9397', M(0.3, 0.12, 0.76)]]), mt()));
    const open = it.pk === 'open', lamp = new THREE.Mesh(new THREE.SphereGeometry(0.06, 18, 12), new THREE.MeshStandardMaterial({ color: open ? '#5FCB6B' : '#F0563F', emissive: open ? '#46C258' : '#F0432C', emissiveIntensity: 0.8, roughness: 0.3 })); lamp.position.set(0.3, 0.63, -0.82); g.add(lamp);
    const arm = new THREE.Mesh(fuse(Array.from({ length: 6 }, (_, i) => [b(0.05, 0.075, 0.27, 0.012), i % 2 ? '#FFFDF4' : '#E0473A', M(0, 0, 0.14 + i * 0.27)])), mt()); arm.position.set(0.3, 0.42, -0.8); arm.rotation.x = open ? -1.35 : 0; g.add(arm); return 1;
  },
};

/** 바깥: 햇빛 드는 길, 잔디, 물웅덩이, 나무와 세워 둔 차들 */
export function outside(alive) {
  const g = new THREE.Group(), r = rng(29), SZ = 46, P = 2048, K = P / SZ, X = (v) => (v + SZ / 2) * K, R = (c, x, z, w, d) => c.fillRect(X(x), X(z), w * K, d * K), map = paint(P, P, (c) => {
    asphalt(c, P, P, '#A39A8E', r, 30000);
    // 보도블록(주차장 둘레)
    c.fillStyle = '#D9CDB8'; R(c, -5.6, -5.4, 10.6, 11.2); for (let y = -5.4; y < 5.7; y += 0.45) for (let x = -5.6, k = 0; x < 4.9; x += 0.9, k++) { c.fillStyle = ['#E3D8C4', '#D6C8B0', '#DDD0BA', '#CFC0A8'][Math.floor(r() * 4)]; const q = Math.round(y / 0.45) % 2 ? 0.45 : 0; c.beginPath(); c.roundRect(X(x + q) + 1.5, X(y) + 1.5, Math.min(0.9, 5 - x - q) * K - 3, 0.45 * K - 3, 3); c.fill(); }
    // 잔디띠
    for (const [x, z, w, d] of [[-23, -23, 28, 17.3], [-23, -5.7, 13.4, 30], [-9.7, 6.2, 15.2, 17], [11.6, -23, 12, 46]]) { c.fillStyle = '#EFE6D4'; R(c, x - 0.22, z - 0.22, w + 0.44, d + 0.44); c.fillStyle = '#8DBB57'; R(c, x, z, w, d); c.save(); c.beginPath(); c.rect(X(x), X(z), w * K, d * K); c.clip(); for (let i = 0; i < 26; i++) soft(c, X(x + r() * w), X(z + r() * d), 60 + r() * 120, i % 2 ? '214,232,120' : '58,110,48', 0.3); for (let i = 0; i < w * d * 26; i++) { const a = X(x + r() * w), b = X(z + r() * d), h = 5 + r() * 9; c.strokeStyle = ['rgba(52,108,42,.5)', 'rgba(206,230,120,.6)', 'rgba(98,152,62,.6)'][i % 3]; c.lineWidth = 1.6; c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(a + 1, b - h * 0.6, a + (r() - 0.5) * 7, b - h); c.stroke(); } c.restore(); }
    // 출구에서 이어지는 길: 오른쪽 큰길
    worn(c, P, P, r, 9000, (q) => { q.fillStyle = 'rgba(255,253,244,.9)'; for (let z = -8; z < 9; z += 1.9) R(q, 9.6, z, 0.16, 1.1); R(q, 5.7, -8.2, 0.12, 6.3); R(q, 5.7, 0.9, 0.12, 8.1); R(q, 5.7, -1.9, 0.12, 0.1); });
    c.lineWidth = 7; for (const d of [-0.33, 0.33]) { c.strokeStyle = 'rgba(48,40,38,.2)'; c.beginPath(); c.moveTo(X(5), X(-0.58 + d)); c.quadraticCurveTo(X(7.9 - d), X(-0.58 + d), X(7.9 - d), X(9)); c.stroke(); }
    for (let i = 0; i < 90; i++) { c.save(); c.translate(X(-14 + r() * 22), X(-9 + r() * 18)); c.rotate(r() * 6); c.fillStyle = ['#E9A93C', '#D9803A', '#A9BE4C'][i % 3]; alive.leaf(c, 4 + r() * 3); c.restore(); }
  }), floor = flat(map, SZ, SZ); alive.fine(floor.material, 13, 0.9); floor.position.y = FLOOR; g.add(floor);
  // 물웅덩이: 하늘이 비쳐요
  const wet = new THREE.MeshStandardMaterial({ map: paint(256, 256, (c) => { const s = c.createLinearGradient(0, 0, 200, 256); s.addColorStop(0, '#7FA6B4'); s.addColorStop(1, '#B9D6DA'); c.fillStyle = s; c.fillRect(0, 0, 256, 256); for (const [x, y, q] of [[70, 90, 46], [116, 78, 54], [160, 96, 40], [190, 190, 44], [150, 204, 34]]) soft(c, x, y, q, '255,255,250', 0.85); }), roughness: 0.04, metalness: 0.15, envMapIntensity: 1.2, transparent: true, opacity: 0.86 }), damp = new THREE.MeshBasicMaterial({ color: '#5A5048', transparent: true, opacity: 0.2, depthWrite: false }); for (const [x, z, a, b] of [[7.2, -4.4, 1.2, 0.62], [-8, 5.6, 0.95, 0.5], [6.9, 5.4, 0.8, 0.42]]) { const q = new THREE.Shape(); for (let i = 0; i <= 40; i++) { const t = (i / 40) * PI * 2, k = 1 + 0.16 * Math.sin(t * 3 + x) + 0.09 * Math.cos(t * 5); q[i ? 'lineTo' : 'moveTo'](Math.cos(t) * a * k, Math.sin(t) * b * k); } const geo = new THREE.ShapeGeometry(q).rotateX(-PI / 2), uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / a / 2.6 + 0.5, uv.getY(i) / b / 2.6 + 0.5); const m = new THREE.Mesh(geo, wet), e = new THREE.Mesh(geo, damp); m.position.set(x, FLOOR + 0.03, z); e.position.set(x, FLOOR + 0.02, z); e.scale.set(1.14, 1, 1.2); m.receiveShadow = true; g.add(e, m); }
  const blob = new THREE.IcosahedronGeometry(1, 3), cy = (a, b, h) => new THREE.CylinderGeometry(a, b, h, 16), L = [], S = [], clump = new THREE.IcosahedronGeometry(1, 1), tint = (c, k) => new THREE.Color(c).multiplyScalar(k), tree = (x, z, s, c) => {
    L.push([cy(0.09 * s, 0.17 * s, 1.5 * s), '#6F5238', M(x, FLOOR + 0.7 * s, z)]); for (const a of [0.4, 2.5, 4.6]) L.push([cy(0.04 * s, 0.07 * s, 0.9 * s), '#6F5238', M(x + Math.cos(a) * 0.26 * s, FLOOR + 1.5 * s, z + Math.sin(a) * 0.26 * s, Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6)]);
    for (let i = 0; i < 95; i++) { const y = 1 - (2 * (i + 0.5)) / 95, a = i * 2.39996, q = Math.sqrt(1 - y * y), d = 0.72 + r() * 0.34, k = 0.72 + 0.3 * ((y + 1) / 2) + r() * 0.16; L.push([clump, tint(c[i % 3], k), M(x + Math.cos(a) * q * 1.02 * d * s, FLOOR + (2.1 + y * 0.82 * d) * s, z + Math.sin(a) * q * 1.02 * d * s, r() * 6, r() * 6, 0, [0.23 * s, 0.17 * s, 0.23 * s])]); }
    L.push([blob, tint(c[2], 0.55), M(x, FLOOR + 2.05 * s, z, 0, 0, 0, [0.8 * s, 0.66 * s, 0.8 * s])]); S.push([x, z, 1.4 * s, FLOOR - 0.12]); };
  const A = ['#6F9C48', '#82AF56', '#5D8A3C'], B = ['#CF9238', '#DDA94C', '#B97A30']; tree(-6.9, -6.6, 1.3, A); tree(-2.7, -8.2, 1.4, B); tree(1.6, -8.6, 1.3, A); tree(4.2, -7.4, 1.1, B); tree(-11, -3.6, 1.4, B); tree(-6.6, 4.4, 1.15, A); tree(-11.2, 5.6, 1.5, B); tree(12.6, -3.4, 1.4, A); tree(12.8, 5.6, 1.3, B); tree(-3.5, 8.4, 1.1, B); tree(3.2, 8.8, 1.2, A);
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) { const p = -3.85 + i * 1.1, k = i % 3 === 1 ? '#E8B22E' : '#D9D3C6', b = rbox(0.62, 0.17, 0.16, 0.04).rotateX(-PI / 2); L.push([b, k, M(p, FLOOR + 0.08, s * 4.45)], [b, k, M(-4.45, FLOOR + 0.08, p, 0, PI / 2)].slice(0, s > 0 ? 3 : 0)); if (s > 0 && Math.abs(p + 0.58) > 1) L.push([b, k, M(4.45, FLOOR + 0.08, p, 0, PI / 2)]); }
  L.push([rbox(9.6, 0.42, 0.4, 0.1).rotateX(-PI / 2), '#4E7A3A', M(-0.4, FLOOR + 0.2, -6)]); for (let i = 0; i < 230; i++) L.push([clump, tint(['#6C9A48', '#7DAA55', '#5C8A3E'][i % 3], 0.85 + r() * 0.3), M(-5.2 + r() * 9.6, FLOOR + 0.2 + r() * 0.26, -6 + (r() - 0.5) * 0.52, r() * 6, r() * 6, 0, 0.09 + r() * 0.05)]);
  for (const [x, z] of [[5.35, -2], [5.35, 1.05], [-5.15, -4.9], [5.2, 5.1]]) { L.push([rbox(0.26, 0.26, 0.03, 0.03).rotateX(-PI / 2), '#2E2D2D', M(x, FLOOR + 0.02, z)], [new THREE.ConeGeometry(0.1, 0.4, 20), '#E8602B', M(x, FLOOR + 0.22, z)], [cy(0.044, 0.067, 0.09), '#F7F7F2', M(x, FLOOR + 0.22, z)]); S.push([x, z, 0.24, FLOOR - 0.12]); }
  const o = new THREE.Mesh(fuse(L.filter((v) => v.length)), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 })); o.castShadow = o.receiveShadow = true; g.add(o); alive.shade(g, S, () => FLOOR, 0.5);
  for (const [x, z, a, c, k, w] of [[-7.6, -2.6, 0.06, '#D9DCDD', 'mini', 2.14], [-7.5, 1.7, 0, '#3E5F7D', 'pickup', 2.14], [8, -6.4, -PI / 2, '#2F6F62', 'bus', 3.29], [10.6, 3.5, PI / 2, '#8A5238', 'sedan', 2.14]]) { const q = new THREE.Group(); car(q, { w, c, pk: k }); q.traverse((m) => { if (m.isMesh && m.renderOrder !== 2) m.castShadow = m.receiveShadow = true; }); q.position.set(x, FLOOR, z); q.rotation.y = a; q.scale.setScalar(1); g.add(q); }
  return g;
}
export { FLOOR };
