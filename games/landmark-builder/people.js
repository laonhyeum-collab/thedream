// 앱에 나오는 친구들: 꼬마 건축가와 손님 4명. 얼굴은 +z 쪽을 봐요.
import { THREE, unit, V } from './stage.js';

const mats = {}, M = (c, o) => { const k = c + JSON.stringify(o || ''); return mats[k] ??= new THREE.MeshStandardMaterial({ color: c, roughness: 0.62, ...o }); };
const S = (r) => new THREE.SphereGeometry(r, 30, 22), CAP = (r, h) => new THREE.CapsuleGeometry(r, h, 6, 18), CYL = (a, b, h) => new THREE.CylinderGeometry(a, b, h, 28);
function put(g, geo, c, p, o = {}) { const k = new THREE.Mesh(geo, typeof c === 'string' ? M(c, o.m) : c); k.position.set(...p); if (o.r) k.rotation.set(...o.r); if (o.s) k.scale.set(...o.s); k.castShadow = !o.flat; k.receiveShadow = true; g.add(k); return k; }
const part = (g, p) => { const k = new THREE.Group(); k.position.set(...p); g.add(k); return k; };
const INK = '#33211A', SKIN = '#F6CBA8', BLUSH = '#F08F80';
// 반짝이는 눈 · 발그레한 볼 · 웃는 입
function eye(g, x, y, z, r) { put(g, S(r), INK, [x, y, z], { s: [0.85, 1.12, 0.45], m: { roughness: 0.2 } }); put(g, S(r * 0.36), '#FFFFFF', [x + r * 0.26, y + r * 0.42, z + r * 0.4], { flat: 1, m: { emissive: '#ffffff', emissiveIntensity: 0.5 } }); put(g, S(r * 0.17), '#FFFFFF', [x - r * 0.28, y - r * 0.35, z + r * 0.4], { flat: 1 }); }
const smile = (g, x, y, z, r, tilt = 0) => put(g, new THREE.TorusGeometry(r, r * 0.17, 8, 20, Math.PI * 0.8), '#A8433A', [x, y, z], { r: [tilt, 0, Math.PI * 1.1], flat: 1 });
const cheek = (g, x, y, z, r, ry) => put(g, S(r), BLUSH, [x, y, z], { s: [1, 0.68, 0.22], r: [0, ry, 0], flat: 1 });
function face(g, y, R, k = 1) {               // 사람 얼굴: 머리 반지름 R 에 맞춰요
  for (const s of [-1, 1]) { eye(g, s * R * 0.36, y - R * 0.02, R * 0.93, R * 0.145 * k); cheek(g, s * R * 0.6, y - R * 0.3, R * 0.76, R * 0.17, s * 0.62); put(g, CAP(R * 0.03, R * 0.15), '#6B4027', [s * R * 0.37, y + R * 0.27, R * 0.92], { r: [0, 0, Math.PI / 2 - s * 0.22], flat: 1 }); }
  put(g, S(R * 0.075), '#EDB08A', [0, y - R * 0.17, R * 1.0], { flat: 1 }); smile(g, 0, y - R * 0.26, R * 0.94, R * 0.17, 0.25);
}
const curve = (pts, r, c, g, m) => put(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), 24, r, 10), c, [0, 0, 0], { m });

// ───── 꼬마 건축가: 안전모, 멜빵바지, 말아 쥔 설계도 (키 2.5쯤) ─────
export function makeBuilder() {
  const g = new THREE.Group(), legs = [], arms = [];
  for (const s of [-1, 1]) { const l = part(g, [s * 0.2, 0.62, 0]); put(l, CAP(0.17, 0.22), '#7A5236', [0, -0.2, 0]); put(l, S(0.21), '#E9A93A', [0, -0.47, 0.08], { s: [0.95, 0.68, 1.35] }); put(l, CYL(0.19, 0.19, 0.07), '#FFF3DC', [0, -0.36, 0.01]); legs.push(l); }
  put(g, CAP(0.38, 0.16), '#D9503C', [0, 1.06, 0]); put(g, S(0.42), '#7A5236', [0, 0.8, 0], { s: [1, 0.72, 0.98] }); put(g, unit, '#7A5236', [0, 1.02, 0.33], { s: [0.44, 0.36, 0.13], r: [-0.12, 0, 0] });
  put(g, unit, '#8F6344', [0, 0.98, 0.41], { s: [0.24, 0.16, 0.04], r: [-0.12, 0, 0] });
  for (const s of [-1, 1]) { curve([[s * 0.19, 1.17, 0.37], [s * 0.25, 1.36, 0.2], [s * 0.2, 1.3, -0.25], [s * 0.1, 0.95, -0.4]], 0.05, '#7A5236', g); put(g, S(0.055), '#F2C14E', [s * 0.17, 1.15, 0.41], { m: { metalness: 0.4, roughness: 0.3 } }); }
  put(g, new THREE.TorusGeometry(0.4, 0.06, 10, 28), '#4A2F20', [0, 0.72, 0], { r: [Math.PI / 2, 0, 0] }); put(g, unit, '#F2C14E', [0, 0.72, 0.42], { s: [0.15, 0.13, 0.05] });
  put(g, CYL(0.035, 0.035, 0.4), '#C98F55', [0.42, 0.62, 0.1], { r: [0.15, 0, 0.1] }); put(g, unit, '#8D8378', [0.42, 0.83, 0.12], { s: [0.12, 0.11, 0.28], m: { metalness: 0.5, roughness: 0.35 } });
  for (const s of [-1, 1]) { const a = part(g, [s * 0.4, 1.2, 0]); a.rotation.z = s * 0.38; put(a, CAP(0.115, 0.3), '#D9503C', [0, -0.18, 0]); put(a, CYL(0.13, 0.13, 0.07), '#FFF3DC', [0, -0.37, 0]); put(a, S(0.14), SKIN, [0, -0.48, 0.02]); arms.push(a); }
  const roll = part(arms[0], [0, -0.5, 0.12]); roll.rotation.set(1.2, 0, 0.3); put(roll, CYL(0.095, 0.095, 0.78), '#FFFDF4', [0, 0, 0]); put(roll, new THREE.TorusGeometry(0.1, 0.02, 8, 20), '#D9503C', [0, 0, 0], { r: [Math.PI / 2, 0, 0] });
  const h = part(g, [0, 1.92, 0]); put(h, S(0.56), SKIN, [0, 0, 0], { s: [1.04, 0.96, 0.98] }); face(h, -0.05, 0.55);
  for (const s of [-1, 1]) { put(h, S(0.12), SKIN, [s * 0.57, -0.06, 0], { s: [0.6, 1, 0.8] }); put(h, S(0.19), '#6B4027', [s * 0.47, 0.08, -0.03], { s: [0.55, 1.25, 1.1] }); }
  put(h, S(0.55), '#6B4027', [0, 0.02, -0.09], { s: [1.04, 0.98, 0.95] }); for (let i = -2; i <= 2; i++) put(h, S(0.13), '#6B4027', [i * 0.17, 0.24 - Math.abs(i) * 0.03, 0.44 - Math.abs(i) * 0.07], { s: [1, 0.75, 0.7], r: [0, 0, i * 0.3] });
  put(h, new THREE.SphereGeometry(0.62, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), '#F6C445', [0, 0.2, -0.02], { s: [1, 0.86, 1.02], m: { roughness: 0.35 } }); put(h, CYL(0.64, 0.66, 0.07), '#E5AB2C', [0, 0.22, -0.02], { m: { roughness: 0.35 } }); put(h, S(0.36), '#E5AB2C', [0, 0.24, 0.5], { s: [1.15, 0.14, 0.85], m: { roughness: 0.35 } });
  for (const x of [-0.2, 0, 0.2]) put(h, new THREE.TorusGeometry(0.6 - Math.abs(x) * 0.28, 0.04, 8, 28, Math.PI), '#FFDC7A', [x, 0.2, -0.02], { r: [0, Math.PI / 2, 0], s: [1.02, 0.88, 1], m: { roughness: 0.35 } });
  put(h, CYL(0.13, 0.13, 0.05), '#FFF8EC', [0, 0.45, 0.555], { r: [1.05, 0, 0] }); put(h, unit, '#D9503C', [0, 0.462, 0.582], { s: [0.13, 0.05, 0.04], r: [-0.5, 0, 0] });
  g.userData.move = (T, go) => { const k = go ? Math.sin(T * 15) : 0; legs[0].rotation.x = k * 0.75; legs[1].rotation.x = -k * 0.75; arms[0].rotation.x = -k * 0.6; arms[1].rotation.x = go ? k * 0.8 : 0; arms[1].rotation.z = go ? 0.38 : 0.45 + Math.sin(T * 2) * 0.05; h.rotation.z = go ? k * 0.05 : Math.sin(T * 1.6) * 0.04; h.position.y = 1.92 + (go ? Math.abs(k) * 0.04 : Math.sin(T * 2.2) * 0.012); };
  return g;
}

// ───── 손님 ─────
const GUEST = {
  올빼미(g) {                                  // 아테나 여신의 지혜 올빼미: 월계관과 두루마리
    const B = '#B07A4A', D = '#865632', L = '#F7E2BD';
    put(g, S(1), B, [0, 1.15, 0], { s: [1, 1.1, 0.9] }); put(g, S(0.8), L, [0, 0.95, 0.3], { s: [0.9, 0.98, 0.8] });
    for (let r = 0; r < 4; r++) for (let i = 0; i < 4 - (r % 2); i++) { const x = (i - (3 - (r % 2)) / 2) * 0.32, y = 1.18 - r * 0.24, z = 0.3 + 0.64 * Math.sqrt(Math.max(0.05, 1 - (x / 0.72) ** 2 - ((y - 0.95) / 0.78) ** 2)); put(g, new THREE.TorusGeometry(0.095, 0.026, 6, 14, Math.PI), D, [x, y, z + 0.01], { r: [0, x * 0.8, Math.PI], flat: 1 }); }
    const h = part(g, [0, 1.95, 0]); put(h, S(0.86), B, [0, 0.05, 0], { s: [1.12, 0.86, 0.92] });
    for (const s of [-1, 1]) {
      put(h, S(0.5), L, [s * 0.37, 0.04, 0.5], { s: [1, 1.02, 0.55] }); put(h, S(0.36), '#FFFFFF', [s * 0.37, 0.06, 0.68], { s: [1, 1, 0.45] }); put(h, S(0.3), '#F2A93B', [s * 0.36, 0.06, 0.735], { s: [1, 1, 0.42] }); eye(h, s * 0.35, 0.06, 0.83, 0.205);
      put(h, new THREE.ConeGeometry(0.24, 0.62, 16), D, [s * 0.66, 0.72, 0.05], { r: [0.05, 0, -s * 0.5] }); put(h, new THREE.ConeGeometry(0.13, 0.4, 14), L, [s * 0.63, 0.7, 0.16], { r: [0.05, 0, -s * 0.5] }); cheek(h, s * 0.72, -0.28, 0.52, 0.15, s * 0.7);
      for (let i = 0; i < 6; i++) { const a = 0.35 + i * 0.27; put(h, S(0.12), i % 2 ? '#7FA650' : '#94BC5E', [s * Math.sin(a) * 0.86, 0.5 + Math.cos(a) * 0.13, Math.cos(a) * 0.76], { s: [0.5, 1.25, 0.4], r: [0, s * a, -s * 0.9] }); }
      put(g, S(0.2), '#F2A541', [s * 0.33, 0.09, 0.42], { s: [1, 0.5, 1.3] }); for (const t of [-0.12, 0, 0.12]) put(g, S(0.085), '#F2A541', [s * 0.33 + t, 0.07, 0.68], { s: [0.8, 0.8, 1.3] });
    }
    put(h, S(0.09), '#E3A72F', [0, 0.63, 0.77], { m: { metalness: 0.5, roughness: 0.3 } }); put(h, new THREE.ConeGeometry(0.14, 0.36, 18), '#F2A541', [0, -0.14, 0.9], { r: [2.7, 0, 0] });
    const wings = [-1, 1].map((s) => { const w = part(g, [s * 0.9, 1.5, 0]); w.rotation.z = s * 0.18; for (let i = 0; i < 3; i++) put(w, S(0.46 - i * 0.07), i % 2 ? '#9A6840' : D, [s * i * 0.03, -0.4 - i * 0.16, 0.05 - i * 0.13], { s: [0.36, 1.2, 0.8] }); return w; });
    const sc = part(g, [0.98, 0.8, 0.5]); sc.rotation.set(0.2, 0, 1.2); put(sc, CYL(0.13, 0.13, 0.8), '#FFF6DE', [0, 0, 0]); for (const y of [-0.43, 0.43]) { put(sc, CYL(0.17, 0.17, 0.07), '#C98F55', [0, y, 0]); put(sc, S(0.08), '#C98F55', [0, y * 1.22, 0]); } put(sc, new THREE.TorusGeometry(0.14, 0.03, 8, 20), '#D9503C', [0, 0, 0], { r: [Math.PI / 2, 0, 0] });
    return (T) => { wings.forEach((w, i) => { const s = i ? 1 : -1; w.rotation.z = s * (0.18 + (i ? 0 : Math.max(0, Math.sin(T * 5)) * 0.7)); }); h.rotation.z = Math.sin(T * 1.7) * 0.1; };
  },
  관광객(g) {                                  // 밀짚모자, 사진기, 배낭, 손에 든 지도
    for (const s of [-1, 1]) { put(g, CAP(0.17, 0.34), SKIN, [s * 0.25, 0.48, 0]); put(g, CYL(0.19, 0.19, 0.16), '#FFFFFF', [s * 0.25, 0.24, 0]); put(g, S(0.24), '#D9503C', [s * 0.25, 0.12, 0.1], { s: [0.95, 0.62, 1.4] }); put(g, CYL(0.27, 0.29, 0.32), '#C99A5E', [s * 0.23, 0.76, 0]); }
    put(g, CAP(0.48, 0.3), '#5DA981', [0, 1.34, 0]); put(g, S(0.5), '#C99A5E', [0, 0.98, 0], { s: [1.02, 0.62, 1.02] }); for (const [x, y, a] of [[-0.3, 1.5, 0.3], [0.28, 1.58, 1], [0.34, 1.05, 2], [-0.33, 1.02, 0.8]]) for (let i = 0; i < 5; i++) put(g, S(0.07), '#FFE9A8', [x + Math.cos(a + i * 1.257) * 0.08, y + Math.sin(a + i * 1.257) * 0.08, 0.4 - Math.abs(x) * 0.18], { s: [1, 1, 0.35], flat: 1 });
    put(g, CAP(0.38, 0.35), '#E9A93A', [0, 1.35, -0.48], { s: [1.05, 1, 0.75] }); put(g, unit, '#C98524', [0, 1.2, -0.76], { s: [0.46, 0.34, 0.14] });
    for (const s of [-1, 1]) curve([[s * 0.3, 1.72, -0.25], [s * 0.36, 1.68, 0.25], [s * 0.42, 1.3, 0.3], [s * 0.36, 1.0, -0.2]], 0.055, '#C98524', g);
    curve([[-0.24, 1.78, 0.18], [-0.2, 1.5, 0.46], [0, 1.3, 0.52], [0.2, 1.5, 0.46], [0.24, 1.78, 0.18]], 0.03, INK, g); put(g, new THREE.BoxGeometry(0.52, 0.34, 0.2, 1, 1, 1), '#4A3426', [0, 1.24, 0.57]); put(g, unit, '#E8DCC6', [0, 1.4, 0.57], { s: [0.52, 0.07, 0.205] }); put(g, CYL(0.13, 0.15, 0.17), '#2B1D15', [0, 1.22, 0.72], { r: [Math.PI / 2, 0, 0] }); put(g, S(0.1), '#8ED0B8', [0, 1.22, 0.79], { s: [1, 1, 0.4], m: { roughness: 0.1 } }); put(g, S(0.035), '#D9503C', [0.19, 1.45, 0.6]);
    const arms = [-1, 1].map((s) => { const a = part(g, [s * 0.5, 1.62, 0]); put(a, CAP(0.15, 0.18), '#5DA981', [0, -0.12, 0]); put(a, CAP(0.105, 0.35), SKIN, [0, -0.42, 0]); put(a, S(0.15), SKIN, [0, -0.7, 0]); return a; }); arms[0].rotation.set(-0.8, 0, -0.35);
    const map = part(arms[0], [0, -0.78, 0.12]); map.rotation.set(1.35, 0, 0); for (const i of [-1, 0, 1]) put(map, unit, i ? '#FFF3D6' : '#F7E2B0', [i * 0.2, 0.02, 0], { s: [0.21, 0.46, 0.02], r: [0, i * 0.35, 0] }); put(map, S(0.05), '#D9503C', [0.05, 0.08, 0.03], { flat: 1 });
    const h = part(g, [0, 2.3, 0]); put(h, S(0.6), SKIN, [0, 0, 0], { s: [1.04, 0.97, 0.98] }); face(h, -0.05, 0.59); put(h, S(0.61), '#8A4B2A', [0, 0.05, -0.1], { s: [1.05, 0.98, 0.95] }); for (const s of [-1, 1]) { put(h, S(0.13), SKIN, [s * 0.62, -0.08, 0], { s: [0.6, 1, 0.8] }); put(h, S(0.24), '#8A4B2A', [s * 0.62, -0.36, -0.12], { s: [0.8, 1.35, 0.8] }); put(h, S(0.09), '#D9503C', [s * 0.61, -0.13, -0.08]); } for (let i = -2; i <= 2; i++) put(h, S(0.15), '#8A4B2A', [i * 0.19, 0.25 - Math.abs(i) * 0.04, 0.46 - Math.abs(i) * 0.07], { s: [1, 0.7, 0.7] });
    put(h, CYL(1.02, 1.06, 0.07), '#F0CE7E', [0, 0.3, 0], { r: [-0.08, 0, 0] }); put(h, new THREE.TorusGeometry(1.04, 0.045, 8, 40), '#DDB45C', [0, 0.3, 0], { r: [Math.PI / 2 - 0.08, 0, 0] }); put(h, new THREE.SphereGeometry(0.6, 30, 14, 0, 6.3, 0, 1.57), '#F0CE7E', [0, 0.32, -0.01], { s: [1, 0.88, 1] }); put(h, CYL(0.605, 0.615, 0.14), '#D9503C', [0, 0.4, -0.01]);
    return (T) => { arms[1].rotation.z = 2.5 + Math.sin(T * 6) * 0.3; h.rotation.z = Math.sin(T * 2) * 0.07; };
  },
  물고기(g) {                                  // 통통한 흰동가리: 줄무늬, 하늘거리는 지느러미
    const O = '#F68F35', b = part(g, [0, 1.6, 0]); b.rotation.y = -0.75; put(b, S(1.05), O, [0, 0, 0], { s: [1.18, 1, 0.82] });
    for (const [x, k] of [[0.3, 0.985], [-0.42, 0.955]]) { const R = Math.sqrt(1 - (x / 1.24) ** 2) * 1.055; put(b, CYL(R, R, 0.27), '#FFFFFF', [x, 0, 0], { r: [0, 0, Math.PI / 2], s: [k, 1, 0.82] }); for (const s of [-1, 1]) put(b, CYL(R * 0.99, R * 0.99, 0.05), INK, [x + s * 0.15, 0, 0], { r: [0, 0, Math.PI / 2], s: [k, 1, 0.82] }); }
    const fin = (p, s, r) => { const f = part(b, p); f.rotation.set(...(r || [0, 0, 0])); put(f, S(0.5), INK, [0, 0, 0], { s: [s[0] * 1.09, s[1] * 1.09, 0.13] }); put(f, S(0.5), O, [0, 0, 0], { s: [s[0], s[1], 0.17] }); return f; };
    const tail = part(b, [-1.12, 0, 0]); for (const s of [-1, 1]) { put(tail, S(0.5), INK, [-0.32, s * 0.27, 0], { s: [1.08, 0.68, 0.15], r: [0, 0, -s * 0.55] }); put(tail, S(0.5), O, [-0.32, s * 0.27, 0], { s: [0.98, 0.58, 0.2], r: [0, 0, -s * 0.55] }); }
    fin([-0.1, 1.05, 0], [1.25, 0.8], [0, 0, -0.12]); fin([-0.25, -1, 0], [0.7, 0.6], [0, 0, 0.3]); const side = [-1, 1].map((s) => fin([-0.05, -0.2, s * 0.92], [0.75, 0.55], [0, s * 0.6, -0.4]));
    for (const s of [-1, 1]) { put(b, S(0.31), '#FFFFFF', [0.79, 0.24, s * 0.5], { s: [0.75, 1, 0.75] }); const e = part(b, [0.94, 0.25, s * 0.62]); e.rotation.y = Math.PI / 2 - s * 0.75; eye(e, 0, 0, 0, 0.2); put(b, S(0.15), BLUSH, [0.93, -0.17, s * 0.5], { s: [0.4, 0.7, 0.9], flat: 1 }); }
    put(b, new THREE.TorusGeometry(0.17, 0.05, 10, 22, Math.PI * 0.85), '#A8433A', [1.18, -0.1, 0], { r: [0, Math.PI / 2, Math.PI * 1.075] });
    const bub = [0, 1, 2].map((i) => put(b, S(0.12 + i * 0.05), '#FFFFFF', [1.5, 0.4, 0], { flat: 1, m: { transparent: true, opacity: 0.55, roughness: 0.1 } }));
    return (T) => { b.position.y = 1.6 + Math.sin(T * 2.4) * 0.18; tail.rotation.y = Math.sin(T * 8) * 0.5; side.forEach((f, i) => { f.rotation.z = -0.4 + Math.sin(T * 6 + i) * 0.35; }); bub.forEach((k, i) => { const q = (T * 0.5 + i / 3) % 1; k.position.set(1.4 + Math.sin(q * 9 + i) * 0.12, -0.05 + q * 2, 0); k.scale.setScalar(0.4 + q * 0.8); }); };
  },
  우주인(g) {                                  // 둥근 헬멧 속 웃는 얼굴, 단추, 산소통, 안테나
    const W = '#FFF9EE', G = '#D8CDBD', R = '#D9503C';
    for (const s of [-1, 1]) { put(g, CAP(0.26, 0.28), W, [s * 0.32, 0.55, 0]); put(g, new THREE.TorusGeometry(0.26, 0.06, 10, 24), R, [s * 0.32, 0.42, 0], { r: [Math.PI / 2, 0, 0] }); put(g, S(0.31), G, [s * 0.32, 0.17, 0.08], { s: [0.95, 0.62, 1.3] }); }
    put(g, CAP(0.58, 0.34), W, [0, 1.3, 0]); put(g, new THREE.TorusGeometry(0.56, 0.07, 10, 30), G, [0, 1.0, 0], { r: [Math.PI / 2, 0, 0] }); for (const s of [-1, 1]) { put(g, CAP(0.24, 0.62), '#E9A93A', [s * 0.27, 1.42, -0.62]); put(g, CYL(0.09, 0.09, 0.14), G, [s * 0.27, 2.0, -0.62]); }
    put(g, new THREE.BoxGeometry(0.62, 0.42, 0.16), G, [0, 1.36, 0.55], { r: [-0.05, 0, 0] }); ['#D9503C', '#F2C14E', '#5DA981'].forEach((c, i) => put(g, S(0.065), c, [-0.18 + i * 0.18, 1.45, 0.64], { m: { emissive: c, emissiveIntensity: 0.4 } })); put(g, unit, '#4A3426', [0, 1.27, 0.635], { s: [0.42, 0.09, 0.03] });
    put(g, S(0.12), '#F2C14E', [0.38, 1.68, 0.38], { s: [1, 1, 0.4], r: [0, 0.6, 0] });
    const arms = [-1, 1].map((s) => { const a = part(g, [s * 0.6, 1.6, 0]); put(a, CAP(0.2, 0.42), W, [0, -0.24, 0]); put(a, new THREE.TorusGeometry(0.19, 0.055, 10, 22), R, [0, -0.45, 0], { r: [Math.PI / 2, 0, 0] }); put(a, S(0.22), G, [0, -0.66, 0]); put(a, S(0.1), G, [-s * 0.18, -0.6, 0.1]); return a; }); arms[0].rotation.set(-0.3, 0, -0.45);
    const h = part(g, [0, 2.45, 0]); put(h, new THREE.TorusGeometry(0.5, 0.1, 12, 30), G, [0, -0.62, 0], { r: [Math.PI / 2, 0, 0] }); put(h, S(0.84), W, [0, 0, -0.08], { m: { roughness: 0.35 } }); put(h, S(0.7), '#3A2A21', [0, -0.01, 0.24], { s: [1, 0.87, 0.78], flat: 1 });
    put(h, S(0.57), SKIN, [0, -0.06, 0.38], { s: [1, 0.9, 0.78], flat: 1 }); const f = part(h, [0, -0.03, 0.3]); face(f, -0.05, 0.55); for (let i = -2; i <= 2; i++) put(f, S(0.12), '#4A2F20', [i * 0.15, 0.36 - Math.abs(i) * 0.04, 0.35 - Math.abs(i) * 0.05], { s: [1, 0.7, 0.7], flat: 1 });
    put(h, new THREE.TorusGeometry(0.68, 0.075, 12, 40), G, [0, -0.01, 0.42], { s: [1, 0.87, 1] }); put(h, S(0.72), '#FFFFFF', [0, -0.01, 0.26], { s: [1, 0.87, 0.95], flat: 1, m: { transparent: true, opacity: 0.12, roughness: 0.05, depthWrite: false } }); put(h, CAP(0.045, 0.2), '#FFFFFF', [-0.4, 0.32, 0.77], { r: [0.3, 0, -0.75], flat: 1, m: { transparent: true, opacity: 0.8 } });
    for (const s of [-1, 1]) put(h, CYL(0.2, 0.2, 0.16), R, [s * 0.86, 0, -0.08], { r: [0, 0, Math.PI / 2] }); put(h, CYL(0.03, 0.03, 0.45), G, [0.86, 0.38, -0.08]); const tip = put(h, S(0.1), '#F2C14E', [0.86, 0.65, -0.08], { m: { emissive: '#F2B030', emissiveIntensity: 0.8 } });
    return (T) => { arms[1].rotation.z = 2.35 + Math.sin(T * 5) * 0.35; h.rotation.z = Math.sin(T * 1.8) * 0.07; tip.scale.setScalar(1 + Math.sin(T * 6) * 0.2); g.position.y = Math.abs(Math.sin(T * 1.6)) * 0.25; };
  },
};
export function makeGuest(name) { const h = new THREE.Group(), g = new THREE.Group(); h.add(g); h.userData.move = GUEST[name](g); return h; }
