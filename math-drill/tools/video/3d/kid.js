// 영상 속 아이들 — 통통한 찰흙 장난감 느낌: 크고 동그란 눈, 벌려 웃는 입, 발그레한 볼, 덩어리 머리, 짧고 통통한 팔다리
// 키 약 2.6 · userData.{armL, armR, legL, legR, head, mood} — mood: smile · talk · cheer · blink
import * as THREE from '../../../../games/entry-playground/vendor/three/three.module.min.js';
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, metalness: 0, ...o });
const add = (g, geo, m, x = 0, y = 0, z = 0, s, r) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); if (s) o.scale.set(...s); if (r) o.rotation.set(...r); o.castShadow = true; g.add(o); return o; };
const ball = (r) => new THREE.SphereGeometry(r, 32, 24), cap = (r, l) => new THREE.CapsuleGeometry(r, l, 10, 24), ring = (R, r) => new THREE.TorusGeometry(R, r, 12, 32);
const lathe = (p) => new THREE.LatheGeometry(new THREE.SplineCurve(p.map((q) => new THREE.Vector2(...q))).getPoints(28), 36);
const HX = 0.535, HY = 0.54, HZ = 0.52, FACE = 1.36, HEAD = 0.88;   // FACE 클수록 눈·입이 커져요 · HEAD 머리 크기
// 볼이 통통한 머리
const headGeo = (k = 1, front = 0) => {
  const g = front ? new THREE.SphereGeometry(1, 48, 48, Math.PI * 0.5 - 1.2, 2.4, 0.5, 2.1) : new THREE.SphereGeometry(1, 48, 36), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const c = 1 + 0.07 * Math.exp(-(((y + 0.38) / 0.36) ** 2)); x *= c * HX; z *= HZ * (1 + 0.03 * Math.exp(-(((y + 0.3) / 0.4) ** 2))); y *= HY; p.setXYZ(i, x * k, y * k, z * k); if (front) uv.setXY(i, 0.5 + x / FACE, 0.5 + y / FACE); }
  g.computeVertexNormals(); return g;
};
const tex = {};
function face(mood, brow) {   // 앞에서 곧게 비춘 얼굴 그림 (가운데 = 코 자리)
  const key = mood + brow; if (tex[key]) return tex[key]; const W = 1024, cv = document.createElement('canvas'); cv.width = cv.height = W; const g = cv.getContext('2d'), INK = '#2B1A14';
  const el = (x, y, a, b, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); }, line = (w, c, f) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); f(); g.stroke(); };
  for (const x of [244, 780]) { const b = g.createRadialGradient(x, 622, 10, x, 622, 76); b.addColorStop(0, 'rgba(255,112,100,.62)'); b.addColorStop(0.55, 'rgba(255,112,100,.42)'); b.addColorStop(1, 'rgba(255,112,100,0)'); g.fillStyle = b; g.fillRect(x - 90, 532, 180, 180); }
  for (const s of [-1, 1]) {
    const x = 512 + s * 138, y = 524;
    if (mood === 'cheer') line(24, INK, () => { g.moveTo(x - 62, y + 24); g.quadraticCurveTo(x, y - 74, x + 62, y + 24); });
    else if (mood === 'blink') line(22, INK, () => { g.moveTo(x - 58, y + 4); g.quadraticCurveTo(x, y + 40, x + 58, y + 4); });
    else { el(x, y, 82, 92, '#fff'); el(x - s * 9, y + 5, 60, 70, INK); el(x - s * 9 + 20, y - 24, 23, 25, '#fff'); el(x - s * 9 - 20, y + 32, 11, 12, 'rgba(255,255,255,.9)'); }
    line(22, brow, () => { g.moveTo(x - 46, y - 134 + (s < 0 ? 10 : 0)); g.quadraticCurveTo(x, y - 160, x + 46, y - 134 + (s > 0 ? 10 : 0)); });
  }
  const m = { smile: [82, 78], blink: [82, 78], talk: [66, 100], cheer: [104, 124] }[mood], y = 628, mouth = () => { g.beginPath(); g.moveTo(512 - m[0], y); g.quadraticCurveTo(512, y + 22, 512 + m[0], y); g.bezierCurveTo(512 + m[0], y + m[1] * 0.85, 512 + m[0] * 0.5, y + m[1], 512, y + m[1]); g.bezierCurveTo(512 - m[0] * 0.5, y + m[1], 512 - m[0], y + m[1] * 0.85, 512 - m[0], y); g.closePath(); };
  g.save(); mouth(); g.fillStyle = '#8E2F2B'; g.fill(); g.clip(); el(512, y + m[1] + 6, m[0] * 0.66, m[1] * 0.45, '#FF8F86'); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(512 - m[0] * 0.66, y - 14, m[0] * 1.32, 38, 14); g.fill(); g.restore(); mouth(); g.strokeStyle = '#7A2723'; g.lineWidth = 8; g.lineJoin = 'round'; g.stroke();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return (tex[key] = t);
}
// 덩어리 머리카락: edge(각도) = 어디까지 내려올지, n = 덩어리 수
function hair(m, edge, n = 9, long = 0) {
  const A = 180, N = 28, pos = [], idx = [];
  for (let i = 0; i <= A; i++) { const a = (i / A) * Math.PI * 2 - Math.PI, w = Math.abs(a), end = edge(a, w), lump = Math.abs(Math.sin((a * n) / 2));
    for (let j = 0; j <= N + 3; j++) { const v = Math.min(1, j / N), d = end * v, in_ = j > N ? (j - N) / 3 : 0, k = (1.13 + 0.05 * lump * Math.min(1, d) - 0.03 * v ** 6) * (1 - in_ * 0.13), low = long * Math.max(0, (d - 1.45) / 0.9);
      const sd = d > 1.57 && long ? 1 : Math.sin(d); pos.push(Math.sin(a) * sd * HX * k * (1 + 0.13 * Math.sin(Math.min(1, low) * 2.6) - 0.1 * low ** 3), (d > 1.57 && long ? -(d - 1.57) * 0.85 : Math.cos(d)) * HY * k + 0.02, Math.cos(a) * sd * HZ * k * (1 + 0.08 * Math.sin(Math.min(1, low) * 2.6) - 0.1 * low ** 3) - 0.02); } }
  const R = N + 4; for (let i = 0; i < A; i++) for (let j = 0; j < R - 1; j++) { const p = i * R + j; idx.push(p, p + 1, p + R, p + 1, p + R + 1, p + R); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const o = new THREE.Mesh(g, m); o.castShadow = true; return o;
}
const st = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
const KIDS = [
  { main: 0xF0553D, dark: 0xC93F2B, hair: 0x33231D, skin: 0xFFCDA8, low: 0x5B4636, wear: 'hood', style: 'short' },
  { main: 0xFFB62E, dark: 0xE4951A, hair: 0x3B2720, skin: 0xFFD3B2, low: 0xFFB62E, wear: 'dress', style: 'tails' },
  { main: 0x35A565, dark: 0x25824C, hair: 0x5A3524, skin: 0xFFC9A0, low: 0x4F5D4A, wear: 'stripe', style: 'bob' },
  { main: 0xF58A4B, dark: 0xD66C2E, hair: 0x33231D, skin: 0xF8BE92, low: 0x6B5140, wear: 'zip', style: 'cap' },
];
export function makeKid(i) {
  const q = KIDS[i % 4], g = new THREE.Group(), sk = mat(q.skin, { emissive: q.skin, emissiveIntensity: 0.14, roughness: 0.8 }), M = mat(q.main), D = mat(q.dark), W = mat(0xFFF6E4), H = mat(q.hair, { roughness: 0.5, side: THREE.DoubleSide }), L = mat(q.low), dress = q.wear === 'dress';
  // 다리와 큰 운동화
  const legs = [-1, 1].map((s) => { const l = new THREE.Group(); l.position.set(s * 0.17, 0.68, 0); g.add(l);
    if (dress) add(l, cap(0.105, 0.3), W, 0, -0.32); else { add(l, cap(0.15, 0.16), L, 0, -0.14); add(l, cap(q.wear === 'hood' ? 0.1 : 0.14, 0.24), q.wear === 'hood' ? sk : L, 0, -0.36); if (q.wear !== 'hood') add(l, ring(0.12, 0.035), W, 0, -0.5, 0, null, [Math.PI / 2, 0, 0]); }
    add(l, ball(0.17), M, 0, -0.55, 0.06, [0.95, 0.72, 1.3]); add(l, cap(0.155, 0.14), W, 0, -0.63, 0.06, [1, 1.05, 0.3], [Math.PI / 2, 0, 0]); add(l, cap(0.022, 0.12), W, 0, -0.46, 0.17, null, [0, 0, Math.PI / 2]); return l; });
  // 콩 모양 몸
  const b = new THREE.Group(); b.scale.z = 0.85; g.add(b); const shirt = dress ? W : M;
  add(b, lathe([[0.001, 0.56], [0.24, 0.57], [0.335, 0.68], [0.34, 0.86], [0.3, 1.12], [0.22, 1.36], [0.1, 1.47], [0.001, 1.49]]), shirt);
  if (dress) { add(b, lathe([[0.001, 0.62], [0.46, 0.5], [0.475, 0.55], [0.38, 0.78], [0.335, 0.96], [0.3, 1.04]]), M); add(b, new THREE.CylinderGeometry(0.29, 0.335, 0.26, 32, 1, true, -0.62, 1.24), M, 0, 1.12, 0.012); for (const s of [-1, 1]) { add(b, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.16, 1.22, 0.24], [0.165, 1.38, 0.15], [0.16, 1.43, 0], [0.15, 1.3, -0.2], [0.13, 1.05, -0.31]].map(([x, y, z]) => new THREE.Vector3(s * x, y, z))), 24, 0.035, 10), M); add(b, ball(0.045), W, s * 0.165, 1.2, 0.285, [1, 1, 0.5]); } add(b, new THREE.CylinderGeometry(0.318, 0.335, 0.12, 20, 1, true, -0.32, 0.64), D, 0, 1.06, 0.014); }
  if (q.wear === 'hood') { add(b, ring(0.2, 0.09), M, 0, 1.4, -0.01, null, [Math.PI / 2 + 0.15, 0, 0]); add(b, ball(0.22), M, 0, 1.28, -0.26, [1.1, 0.8, 0.6]); for (const s of [-1, 1]) { add(b, cap(0.018, 0.13), W, s * 0.075, 1.21, 0.3, null, [-0.18, 0, 0]); add(b, ball(0.028), W, s * 0.075, 1.12, 0.325); } add(b, new THREE.CylinderGeometry(0.338, 0.35, 0.2, 24, 1, true, -0.55, 1.1), D, 0, 0.84, 0.004); add(b, ring(0.31, 0.045), D, 0, 0.62, 0, null, [Math.PI / 2, 0, 0]); }
  if (q.wear === 'stripe') { for (const [y, r] of [[0.76, 0.345], [0.96, 0.33], [1.15, 0.297]]) add(b, ring(r - 0.012, 0.038), W, 0, y, 0, [1, 1, 1.1], [Math.PI / 2, 0, 0]); add(b, ring(0.15, 0.04), W, 0, 1.43, 0, null, [Math.PI / 2, 0, 0]); }
  if (q.wear === 'zip') { add(b, cap(0.016, 0.62), W, 0, 0.98, 0.322, null, [-0.1, 0, 0]); add(b, ring(0.17, 0.06), W, 0, 1.42, 0, null, [Math.PI / 2, 0, 0]); add(b, ring(0.31, 0.045), D, 0, 0.62, 0, null, [Math.PI / 2, 0, 0]); add(b, ball(0.075), W, 0.16, 1.1, 0.27, [1, 1, 0.3], [0, 0.5, 0]); }
  // 통통한 팔과 동그란 손
  const arms = [-1, 1].map((s) => { const a = new THREE.Group(); a.position.set(s * 0.25, 1.28, 0); a.rotation.z = s * 0.42; g.add(a); add(a, cap(0.105, 0.26), shirt, 0, -0.18); add(a, ring(0.088, 0.034), dress || q.wear === 'stripe' ? W : D, 0, -0.38, 0, null, [Math.PI / 2, 0, 0]); add(a, ball(0.12), sk, 0, -0.48, 0, [1, 1.05, 0.95]); add(a, cap(0.036, 0.05), sk, -s * 0.09, -0.45, 0.06, null, [0.3, 0, -s * 0.8]); return a; });
  // 머리
  const head = new THREE.Group(); head.position.y = 1.88; head.scale.setScalar(HEAD); g.add(head); add(head, headGeo(), sk);
  const brow = '#' + new THREE.Color(q.hair).getHexString(), fm = new THREE.MeshStandardMaterial({ map: face('smile', brow), transparent: true, roughness: 0.55, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), f = add(head, headGeo(1.006, 1), fm); f.castShadow = false;
  add(head, ball(0.036), mat(0xF7A583, { emissive: 0xF7A583, emissiveIntensity: 0.15 }), 0, -0.1, HZ + 0.004, [1.25, 0.9, 0.7]).castShadow = false;
  for (const s of [-1, 1]) { add(head, ball(0.125), sk, s * 0.545, -0.1, -0.02, [0.6, 1, 0.85]); add(head, ball(0.065), mat(0xF39A7C), s * 0.6, -0.1, 0.025, [0.4, 1, 0.8]).castShadow = false; }
  const short = (a, w) => { const fr = 1.06 + 0.12 * Math.abs(Math.sin(a * 2.9 + 0.55)); return fr * (1 - st(0.85, 1.15, w)) + (1.42 + 0.72 * st(1.7, 2.3, w)) * st(0.85, 1.15, w); };
  if (q.style === 'short') { head.add(hair(H, short, 9)); for (const [x, r, s] of [[-0.05, 0.5, 1], [0.1, -0.35, 0.8]]) add(head, cap(0.075, 0.12), H, x, 0.66, 0.02, [s, s, s], [0, 0, r]); }
  if (q.style === 'tails') { head.add(hair(H, (a, w) => (1.1 + 0.09 * Math.abs(Math.sin(a * 3.2))) * (1 - st(0.9, 1.2, w)) + (1.5 + 0.55 * st(1.7, 2.3, w)) * st(0.9, 1.2, w), 8)); for (const s of [-1, 1]) { add(head, ball(0.075), mat(0xFF6F8E), s * 0.6, 0.2, -0.1); add(head, ball(0.2), H, s * 0.75, 0.12, -0.1, [0.95, 1.1, 0.95]); add(head, ball(0.15), H, s * 0.79, -0.1, -0.08, [0.9, 1.15, 0.9], [0, 0, s * 0.15]); }
    const b2 = new THREE.Group(), P = mat(0xFF6F8E); b2.position.set(0.27, 0.53, 0.3); b2.rotation.set(-0.5, 0.25, -0.4); head.add(b2); for (const s of [-1, 1]) add(b2, ball(0.115), P, s * 0.115, 0, 0, [1.05, 0.8, 0.5], [0, 0, s * 0.3]); add(b2, ball(0.055), mat(0xE24F70), 0, 0, 0.03); }
  if (q.style === 'bob') { head.add(hair(H, (a, w) => (1.14 + 0.03 * Math.cos(a * 9)) * (1 - st(0.8, 1.02, w)) + 2.28 * st(0.8, 1.02, w), 10, 1)); add(head, cap(0.035, 0.13), mat(0xFFC83D), 0.42, 0.27, 0.42, null, [0, 0.6, 1.0]); }
  if (q.style === 'cap') { head.add(hair(H, short, 9)); const c = new THREE.Group(); c.position.y = 0.09; c.rotation.x = -0.2; head.add(c); add(c, new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.47), mat(q.main, { side: THREE.DoubleSide }), 0, 0, 0, [HX * 1.3, HY * 1.2, HZ * 1.32]); add(c, ball(0.06), D, 0, HY * 1.2, 0, [1, 0.6, 1]); const v = add(c, ball(0.42), D, 0, 0.12, 0.62, [1.05, 0.1, 0.72], [0.12, 0, 0]); v.castShadow = false; add(c, ball(0.13), W, 0, 0.36, 0.55, [1, 1, 0.25], [-0.55, 0, 0]); }
  const sh = new THREE.Mesh(new THREE.CircleGeometry(0.46, 28), new THREE.MeshBasicMaterial({ color: 0x3E4B3A, transparent: true, opacity: 0.2, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.02; g.add(sh);
  g.userData = { i, now: '', legL: legs[0], legR: legs[1], armL: arms[0], armR: arms[1], head, mood: (m) => { fm.map = face(m, brow); } }; return g;
}
