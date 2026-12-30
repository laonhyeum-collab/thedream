// 장난감 그림체: 둥근 모서리, 매끈한 나무와 언덕, 맑은 색과 부드러운 빛 (에듀랜드·말랑 경주와 같은 느낌)
// 나라의 scene.js 에서 conf.toy = true 로 켜요. 모양은 한 번만 만들어 돌려 써요
import { THREE as T } from './stage.js';
const memo = {}, keep = (k, f) => { if (!memo[k]) { memo[k] = f(); memo[k].userData.keep = true; } return memo[k]; };
export const tm = (c, o) => new T.MeshStandardMaterial({ color: c, roughness: 0.55, ...o });
const rr = (w, h, r) => { const s = new T.Shape(), a = w / 2, b = h / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); return s; };
// 모서리가 둥근 상자
export const Rb = (w, h, d, r = 0.12, n = 2) => keep(`r${w},${h},${d},${r}`, () => { r = Math.min(r, w / 2.2, h / 2.2, d / 2.2); const g = new T.ExtrudeGeometry(rr(w - 2 * r, h - 2 * r, r * 0.8), { depth: Math.max(0.001, d - 2 * r), bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: n, curveSegments: 3 }); g.translate(0, 0, -d / 2 + r); return g; });
export const Ball = (r = 1, n = 22) => keep(`b${r},${n}`, () => new T.SphereGeometry(r, n, n >> 1));
// 처마 끝이 살짝 들린 기와지붕: 반너비 w, 높이 h
export const Eave = (w, h, lift = 0.35) => keep(`e${w},${h},${lift}`, () => {
  const R = 10, N = 48, P = [], I = []; for (let i = 0; i <= R; i++) for (let j = 0; j <= N; j++) { const t = i / R, a = j / N * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), q = Math.pow(Math.pow(Math.abs(s), 6) + Math.pow(Math.abs(c), 6), -1 / 6), k = (q - 1) / 0.26, r = w * (0.1 + 0.9 * t) * q; P.push(s * r, h * Math.pow(1 - t, 1.7) + lift * Math.max(0, k) * t ** 3, c * r); if (i < R && j < N) { const o = i * (N + 1) + j; I.push(o, o + N + 1, o + 1, o + 1, o + N + 1, o + N + 2); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
});
// 맑은 빛과 부드러운 반사
export function toyLight(R, S, hemi) {
  R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1.05; hemi.color.set('#F4FBFF'); hemi.groundColor.set('#F0DDB0');
  const e = new T.Scene(), p = new T.PMREMGenerator(R); e.add(new T.Mesh(new T.SphereGeometry(50, 16, 8), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float h;void main(){gl_FragColor=vec4(mix(vec3(.75,.68,.5),vec3(.95,1.,1.05),smoothstep(-.3,.5,h))*.55,1.);}' }))); S.environment = p.fromScene(e, 0.04).texture; S.environmentIntensity = 0.55; p.dispose();
}
// 고르게 흩어 놓기: 서로 gap 만큼 떨어져요. ok(x, z)가 참인 자리만
let sd = 5; const rs = () => { const s = Math.sin(++sd * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
export function scatter(n, w, d, gap, ok, cx = 0, cz = 0) { const L = []; for (let i = 0; i < n * 40 && L.length < n; i++) { const x = cx + (rs() - 0.5) * w, z = cz + (rs() - 0.5) * d; if (ok(x, z) && L.every((p) => Math.hypot(p[0] - x, p[1] - z) > gap)) L.push([x, z]); } return L; }
export const LEAF = { 초록: ['#6DBB55', '#83CC62'], 연두: ['#8CCB5B', '#A6DA6B'], 주황: ['#F39A4B', '#F9B25E'], 노랑: ['#F6C445', '#FAD468'], 분홍: ['#F6B2C3', '#FBC7D3'], 진초록: ['#4FA45F', '#62B56C'] };
const two = {}, leaf = (n) => LEAF[n] || (two[n] ||= [n, '#' + new T.Color(n).lerp(new T.Color('#FFF3B0'), 0.22).getHexString()]);
// 몽실몽실한 나무. list: [[x, z]], names: LEAF 이름이나 색
export function toyTrees(many, g, list, names, hAt = () => 0, s0 = 1) {
  const s = list.map((_, i) => s0 * (0.85 + (i * 37 % 10) * 0.06)), put = (geo, c, at) => { const L = list.flatMap((p, i) => at.map((q) => [p, i, q])); many(g, geo, c, L, ([[x, z], i, [a, y, b, r]], j, dm) => { const t = i * 2.4, X = Math.cos(t) * a + Math.sin(t) * b, Z = Math.cos(t) * b - Math.sin(t) * a; dm.position.set(x + X * s[i], hAt(x, z) + y * s[i], z + Z * s[i]); dm.scale.setScalar(r * s[i]); }, (p) => (p[2][4] === undefined ? '#FFFFFF' : leaf(names[p[1] % names.length])[p[2][4]])); };
  put(keep('trunk', () => new T.CylinderGeometry(0.2, 0.34, 2, 10)), tm('#B97F4C'), [[0, 1, 0, 1]]);
  put(Ball(1, 14), tm('#fff', { roughness: 0.6 }), [[0, 3, 0, 1.35, 0], [0.95, 2.5, 0.25, 0.95, 1], [-0.9, 2.45, -0.15, 0.95, 0], [0.1, 2.5, 0.95, 0.85, 1], [-0.15, 3.85, 0.1, 0.9, 1], [0.1, 2.4, -0.9, 0.85, 0]]);
}
// 매끈한 땅: 높이 함수 hy(x, z), 색 col(x, y, z) → THREE.Color
export function toyLand(w, d, nx, nz, hy, col) {
  const p = new T.PlaneGeometry(w, d, nx, nz); p.rotateX(-Math.PI / 2); const a = p.attributes.position, cs = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i), y = hy(x, z); a.setY(i, y); const c = col(x, y, z); cs.set([c.r, c.g, c.b], i * 3); }
  p.computeVertexNormals(); p.setAttribute('color', new T.BufferAttribute(cs, 3)); const m = new T.Mesh(p, tm('#fff', { vertexColors: true, roughness: 0.75 })); m.receiveShadow = m.castShadow = true; return m;
}
// 봉긋한 먼 산: list [[x, z, 너비, 높이, 색]]
export function toyPeaks(many, g, list) {
  const geo = keep('peak', () => new T.LatheGeometry(Array.from({ length: 19 }, (_, i) => { const t = i / 18; return new T.Vector2(Math.pow(Math.sin((1 - t) * Math.PI / 2), 0.75) * (1 - 0.12 * Math.sin(t * Math.PI)), t); }), 26)); many(g, geo, tm('#fff', { roughness: 0.8 }), list, ([x, z, w, h], i, dm) => { dm.position.set(x, -1, z); dm.scale.set(w, h, w * 0.8); dm.rotation.y = i; }, (p) => p[4]).castShadow = false;
}
// 풀 포기
export function toyTufts(many, g, list, hAt = () => 0) {
  const L = list.flatMap(([x, z], i) => [-1, 0, 1].map((k) => [x + k * 0.2, z, k, i])); many(g, keep('tuft', () => { const q = new T.ConeGeometry(0.12, 0.75, 6); q.translate(0, 0.37, 0); return q; }), tm('#fff'), L, ([x, z, k, i], j, dm) => { dm.position.set(x, hAt(x, z) - 0.03, z); dm.rotation.set(0, i, -k * 0.45); dm.scale.setScalar(k ? 0.8 : 1.1); }, (p) => ['#6DBB55', '#7CC75E', '#5FAE4E'][p[3] % 3]);
}
// 꽃 무더기: list [[x, z]]
export function toyFlowers(many, g, list, hAt = () => 0) {
  const P = list.flatMap(([x, z], i) => Array.from({ length: 7 }, (_, k) => { const a = rs() * 6.28, r = Math.sqrt(rs()) * 1.3; return [x + Math.sin(a) * r, z + Math.cos(a) * r, i + k]; }));
  many(g, keep('stem', () => new T.CylinderGeometry(0.035, 0.035, 0.5, 5)), tm('#5FAE4E'), P, ([x, z], i, dm) => dm.position.set(x, hAt(x, z) + 0.22, z)); many(g, Ball(0.19, 8), tm('#fff'), P, ([x, z], i, dm) => { dm.position.set(x, hAt(x, z) + 0.5, z); dm.scale.y = 0.7; }, (p) => ['#FFFFFF', '#F7A1B5', '#FFC53D', '#EE5A43', '#F98F3F'][p[2] % 5]); many(g, Ball(0.09, 6), tm('#FFE07A'), P, ([x, z], i, dm) => dm.position.set(x, hAt(x, z) + 0.63, z));
}
