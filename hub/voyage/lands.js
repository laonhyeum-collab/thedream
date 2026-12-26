// 🏞️ 항구 뒤로 보이는 나라 풍경. 나라마다 랜드마크 1 · 특징 한두 개만. 새 나라는 여기에 한 칸 더해요
//   LAND[나라] = { sky:[위, 아래], sea, draw(g) } · 아직 없는 나라는 other() 가 국기와 언덕으로 그려요
import { THREE, mat, G, put, many, disc, terrain, trees, clouds } from './scene.js';
import { B as PARTS } from '../world/scene3d.js';
import { rng } from '../3d/stage.js';
const set = (g, kind, x, z, s = 1, ry = 0, o = {}) => { const m = PARTS[kind]({ kind, ...o }); m.position.set(x, o.y || 0, z); m.scale.setScalar(s); m.rotation.y = ry; m.traverse((q) => { if (q.isMesh) q.castShadow = q.receiveShadow = true; }); g.add(m); return m; };
// 섬 위 물건 하나. light: 등대
export const prop = (g, kind, x, z, s = 1, ry = 0, o = {}) => { if (kind !== 'light') return set(g, kind, x, z, s, ry, o); const t = lighthouse(g, x, z); t.scale.setScalar(s); return t; };
export function ferris(g, x, z, k = 1) {   // 놀이 섬의 대관람차
  const t = new THREE.Group(), w = mat('#FFF8EC'), C = ['#D9503C', '#F2B632', '#3F9A6A', '#E8803E', '#E88CA0', '#2F8A84']; t.position.set(x, 0.9, z); t.scale.setScalar(k); g.add(t);
  for (const s of [-1, 1]) for (const q of [-1, 1]) put(t, G.cyl(0.14, 0.18, 5, 8), '#8A5A3B', s * 1.1, 2.3, q * 0.6, { r: [0, 0, s * 0.45] }); put(t, new THREE.TorusGeometry(3.3, 0.16, 8, 40), '#D9503C', 0, 4.5, 0); put(t, new THREE.TorusGeometry(2.2, 0.1, 8, 36), w, 0, 4.5, 0); put(t, G.cyl(0.4, 0.4, 1.5, 14), '#F2B632', 0, 4.5, 0, { r: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; put(t, G.cyl(0.07, 0.07, 3.3, 6), w, Math.cos(a) * 1.65, 4.5 + Math.sin(a) * 1.65, 0, { r: [0, 0, a - Math.PI / 2] }); put(t, G.box(0.95, 0.8, 0.95), C[i % 6], Math.cos(a) * 3.3, 4.2 + Math.sin(a) * 3.3, 0); } return t;
}
const ring = (n, r0, r1, seed = 11, a0 = 1.7, a1 = 5.7) => { const r = rng(seed); return Array.from({ length: n }, () => { const a = a0 + r() * (a1 - a0), q = r0 + r() * (r1 - r0); return [Math.sin(a) * q, Math.cos(a) * q]; }); };
const ridge = (g, cols, h = 13) => terrain(g, 210, 60, 42, 12, (x, z) => { const t = Math.max(0, 1 - Math.pow((z + 60) / 28, 2)); return t * (h + Math.sin(x * 0.075 + 1) * h * 0.46 + Math.sin(x * 0.16) * 2) - 0.4; }, (x, y) => (y > h ? cols[0] : Math.sin(x * 0.23 + y * 0.5) > 0 ? cols[1] : cols[2]), 0, -60);
// 부산타워(용두산): 하얀 몸통에 기와 처마 모양 전망대
function busanTower(g, x, z) {
  const t = new THREE.Group(), w = mat('#F7F2E8'), d = mat('#4F5D63'); t.position.set(x, 5, z); g.add(t);
  put(t, G.cyl(2.6, 3.2, 2.2, 8), w, 0, 1, 0); put(t, G.cone(3.9, 1.3, 8), d, 0, 2.7, 0); put(t, G.cyl(0.95, 1.35, 20, 16), w, 0, 12, 0);
  for (const [y, r] of [[21.4, 2.5], [23.2, 2.2]]) { put(t, G.cyl(r, r * 0.82, 1.3, 8), w, 0, y, 0); put(t, G.cyl(r * 1.01, r * 0.97, 0.55, 8), mat('#7FB4BD', { roughness: 0.25 }), 0, y + 0.05, 0); put(t, G.cone(r * 1.42, 0.85, 8), d, 0, y + 1.05, 0); }
  put(t, G.cyl(0.12, 0.2, 4.2, 8), '#D9503C', 0, 26.2, 0); return t;
}
// 인천대교: 뒤집은 Y 모양 탑 두 개와 줄
function incheonBridge(g, z) {
  const deck = mat('#EFE6D6'), leg = mat('#F7F2E8'), rope = [], y0 = 6.5;
  put(g, G.box(230, 0.9, 3.2), deck, 0, y0, z); many(g, G.box(1.3, y0, 2), mat('#D9CDB8'), Array.from({ length: 21 }, (_, i) => -110 + i * 11).filter((x) => Math.abs(Math.abs(x) - 22) > 6 && Math.abs(x) > 12), (x, _, d) => d.position.set(x, y0 / 2, z));
  for (const x of [-22, 22]) {
    for (const s of [-1, 1]) { put(g, G.box(1.3, 15.5, 1.2), leg, x, 13.8, z + s * 1.9, { r: [-s * 0.24, 0, 0] }); put(g, G.box(1.3, 7, 1.2), leg, x, 3, z + s * 3.2, { r: [s * 0.18, 0, 0] }); }
    put(g, G.box(1.3, 9, 1.4), leg, x, 25, z);
    for (let i = 1; i <= 8; i++) for (const s of [-1, 1]) rope.push([x, 21 + i, x + s * i * 2.5, y0 + 0.4]);
  }
  many(g, G.cyl(0.06, 0.06, 1, 5), '#FFFDF6', rope, ([a, b, c, e], _, d) => { d.position.set((a + c) / 2, (b + e) / 2, z); d.rotation.z = Math.atan2(a - c, b - e) * -1; d.scale.y = Math.hypot(a - c, b - e); });
}
function lighthouse(g, x, z, c = '#D9503C') { const t = new THREE.Group(); t.position.set(x, 0, z); g.add(t); put(t, G.cyl(1.5, 1.9, 1.2, 14), '#D8C5A0', 0, 0.6, 0); put(t, G.cyl(0.95, 1.35, 7, 14), '#FFF8EC', 0, 4.6, 0); put(t, G.cyl(1.1, 1.22, 1.5, 14), c, 0, 4.4, 0); put(t, G.cyl(1.35, 1.35, 0.3, 14), c, 0, 8.2, 0); put(t, G.cyl(0.75, 0.75, 1.3, 12), mat('#FFE9B0', { emissive: '#F7B84A', emissiveIntensity: 0.5 }), 0, 9, 0); put(t, G.cone(1.15, 1.1, 14), c, 0, 10.2, 0); return t; }

export const LAND = {
  busan: { sky: ['#EDC493', '#FFF2DA'], ground: '#A9C276', deco(g, i, k) { if (k === 'puzzle') { const q = set(g, 'gate', 0, -1.6, 1.55); put(q, G.box(1.5, 0.56, 2.43), '#6D5A48', 0, 0.28, 0); return; } if (k === 'port') return void set(g, 'pine', -3.9, -1.6, 1.3); set(g, 'hanok', k === 'together' ? 0 : -2.8, -3, 1.35, 0.15); set(g, 'pine', 3.6, -2.2, 1.35); if (k === 'together') set(g, 'pine', -4, -1.6, 1.2); }, draw(g) {   // 1주: 한국 부산항에서 출발
    disc(g, 260, '#B4C077', -0.05); disc(g, 27, '#E3CD9A', -0.02); ridge(g, ['#A9B56E', '#94A95E', '#A3B469']); busanTower(g, -15, -42);
    const q = set(g, 'gate', 0.5, 0, 3.3); put(q, G.box(1.5, 0.56, 2.43), '#6D5A48', 0, 0.28, 0); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) put(g, G.box(4.6, 3 - i * 0.5, 3), '#CFC1A6', 0.5 + s * (10.2 + i * 4.6), 1.5 - i * 0.25, -0.5);
    for (const [x, z, r, s] of [[-19, 4, 0.35, 2.5], [-27, -5, 0.6, 2.6], [20, 4, -0.3, 2.5], [28, -4, -0.6, 2.7], [38, 4, -0.8, 2.6], [-37, 3, 0.8, 2.6]]) set(g, 'hanok', x, z, s, r);
    for (const [x, z] of [[-10, -8], [12, -8], [-24, 8], [24, 8], [-33, -10], [33, -12], [44, -4], [-44, -6]]) set(g, 'pine', x, z, 2.5); trees(g, ring(46, 34, 62), ['#E2A24A', '#D98B4E', '#C9B45C', '#B9A24E']); } },
  incheon: { sky: ['#F0B98C', '#FFF0D6'], ground: '#B4C077', deco(g, i, k) { LAND.busan.deco(g, i, k); }, draw(g) {   // 30주: 한국 인천항으로 돌아와요
    disc(g, 260, '#5FB0B8', -0.6); put(g, G.box(190, 1.2, 34), '#B4C077', 0, -0.55, 4); put(g, G.box(60, 0.1, 22), '#E3CD9A', 0, 0.06, 8); incheonBridge(g, -44); ridge(g, ['#B9C08A', '#A9B77C', '#B4BF84'], 7).position.z = -112;
    for (const [x, z, r, s] of [[-9, 2, 0.2, 2.7], [4, -4, 0, 2.6], [17, 2, -0.3, 2.6], [30, -3, -0.5, 2.6], [-24, -3, 0.5, 2.6], [42, 3, -0.7, 2.5], [-39, 3, 0.7, 2.6]]) set(g, 'hanok', x, z, s, r); lighthouse(g, 24.5, 9);
    for (const [x, z] of [[-16, 6], [10.5, 5], [36, 4], [-31, 6], [-4, -7], [23, -7], [48, -4], [-47, -3]]) set(g, 'pine', x, z, 2.4); } },
  japan: { sky: ['#F0BE92', '#FFF1DC'], ground: '#AFC276', deco(g, i, k) { const c = { colors: ['#FFB9C8', '#FF9FB5', '#FFD3DC'] }; if (k === 'puzzle') { put(g, G.cone(4.3, 6.2, 9), mat('#5F8790', { flatShading: true }), 0, 3, -1.6); put(g, G.cone(1.75, 2.5, 9), mat('#FFFFFF', { flatShading: true, emissive: '#fff', emissiveIntensity: 0.2 }), 0, 4.98, -1.6); set(g, 'blossom', 4, 0.2, 1, 1, c); return; } set(g, 'blossom', -3.6, -2.2, 1.5, i, c); if (k !== 'port') set(g, 'blossom', 3.4, -2.8, 1.75, i + 2, c); }, draw(g) {
    disc(g, 260, '#AFC276', -0.05); const N = 28, P = []; for (let i = 0; i <= N; i++) { const t = i / N; P.push(new THREE.Vector2(3 + 50 * Math.pow(t, 1.75), 31 * (1 - t))); }   // 눈 덮인 후지산
    const geo = new THREE.LatheGeometry(P, 56).toNonIndexed(), a = geo.attributes.position, cs = []; for (let i = 0; i < a.count; i += 3) { const y = (a.getY(i) + a.getY(i + 1) + a.getY(i + 2)) / 3, w = Math.atan2(a.getX(i), a.getZ(i)), c = new THREE.Color(y > 17 + Math.sin(w * 9) * 2.4 + Math.sin(w * 23) * 1.2 ? '#FFFFFF' : y > 8 ? '#4F7480' : '#5E8560'); for (let k = 0; k < 3; k++) cs.push(c.r, c.g, c.b); }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3)); geo.computeVertexNormals(); put(g, geo, mat('#fff', { vertexColors: true, flatShading: true, fog: false, emissive: '#FFFFFF', emissiveIntensity: 0.3 }), 4, -0.5, -68, { cast: false }); put(g, new THREE.CircleGeometry(3, 30), mat('#FFFFFF', { fog: false }), 4, 30.4, -68, { r: [-Math.PI / 2, 0, 0], cast: false });
    many(g, G.rock(1, 1), mat('#fff', { flatShading: true }), Array.from({ length: 15 }, (_, i) => i), (i, _, d) => { const s = 2.6 + (i % 3) * 0.7; d.position.set(-48 + i * 7, 0.6, -24 - (i * 5 % 7)); d.scale.set(s * 1.7, s * 0.9, s); }, ['#8CA865', '#9CB56C', '#7F9C5C']);
    for (const [x, z, s] of [[-24, 4, 3.6], [-14, -4, 3.3], [-33, -4, 3.5], [16, 0, 3.4], [26, 5, 3.7], [36, -3, 3.4], [-43, 5, 3.6], [45, 5, 3.6], [7, -11, 2.8], [-5, -13, 2.7]]) set(g, 'blossom', x, z, s, x, { colors: ['#FFB9C8', '#FF9FB5', '#FFD3DC'] });
    many(g, G.ball(0.16, 6), '#F6BFC8', Array.from({ length: 90 }, (_, i) => [((i * 37) % 96) - 48, 8 + ((i * 53) % 70) / 10]), ([x, z], _, d) => { d.position.set(x, 0.05, z); d.scale.set(1.4, 0.3, 1); }); } },
};
// 풍경을 아직 만들지 않은 나라: 따뜻한 나라는 야자수, 나머지는 숲
const WARM = 'vietnam thailand singapore indonesia australia brazil mexico morocco egypt kenya india peru greece'.split(' ');
const other = (id) => ({ sky: ['#EDC493', '#FFF2DA'], ground: WARM.includes(id) ? '#D9C58A' : '#A9C276', deco(g, i, k) { const t = WARM.includes(id) ? 'palm' : 'pine'; set(g, t, -3.8, -2, 1.25, i); if (k !== 'port') set(g, t, 3.5, -2.8, 1.45, i + 2); }, draw(g) {
  const warm = WARM.includes(id); disc(g, 260, warm ? '#D9C58A' : '#A9C276', -0.05); ridge(g, warm ? ['#C9B878', '#B7B56C', '#C2B974'] : ['#A9B56E', '#8FA95E', '#9DB469'], 10);
  if (warm) for (const [x, z] of [[-24, 4], [-14, -4], [-33, -4], [16, 0], [26, 5], [36, -3], [-43, 5], [45, 5], [6, -8]]) set(g, 'palm', x, z, 2.2, x); else trees(g, [...ring(40, 20, 60), [-20, 6], [-29, 4], [20, 5], [30, 6], [39, 2]], ['#7FA85A', '#93B565', '#6E9A54']); lighthouse(g, -5, 6); } });
export const landOf = (stop) => LAND[stop.home ? 'incheon' : stop.id === 'korea' ? 'busan' : stop.id] || other(stop.id);

// 🍁 특강과 자유 놀이: 계절 바닷가
export const SEASON = {
  winter: { sky: ['#C9DCDD', '#F6F3E6'], sea: '#6FB3BD', snow: '#FFFFFF', ground: '#FBFAF3', tree: 'snowpine' },
  spring: { sky: ['#F3CDB6', '#FFF4E2'], sea: '#62B5B5', snow: '#F8BECB', ground: '#B7CB82', tree: 'blossom' },
  summer: { sky: ['#9AD3D6', '#FFF4DA'], sea: '#3FA9B5', snow: '', ground: '#EBD49C', tree: 'palm' },
  autumn: { sky: ['#EFBD85', '#FFF0D4'], sea: '#5AA9AE', snow: '#E08A45', ground: '#CDBB74', tree: 'blossom', colors: ['#E08A45', '#D9654A', '#F0B64E'] },
};
for (const s of Object.values(SEASON)) s.deco = (g, i, k) => { const o = s.colors ? { colors: s.colors } : {}; set(g, s.tree, -3.9, -1.8, 1.3, i, o); if (k !== 'port' && k !== 'free') set(g, s.tree, 3.6, -2.7, 1.55, i + 2, o); };
// 계절 바닷가 마을(섬 지도 뒤로 보이는 풍경)
export function seasonTown(g, id) {
  const s = SEASON[id] || SEASON.winter, o = s.colors ? { colors: s.colors } : {}, hill = { winter: ['#FFFFFF', '#EFF1EA', '#E3EBE4'], spring: ['#C3D28C', '#A9C276', '#B7CB82'], summer: ['#9CC46A', '#86B65C', '#B5CE7A'], autumn: ['#E0A25A', '#D9A75A', '#D9B85E'] }[id] || ['#A9B56E', '#94A95E', '#A3B469'];
  disc(g, 260, s.ground, -0.05); ridge(g, hill, 12); const home = id === 'winter' ? 'cabin' : 'hanok';
  for (const [x, z, r] of [[-17, 2, 0.4], [3, -2, 0], [21, 3, -0.4], [-35, 2, 0.6], [39, 1, -0.6]]) set(g, home, x, z, home === 'cabin' ? 3 : 2.5, r);
  for (const [x, z, k] of [[-26, 6, 1], [-9, 4, 1.15], [12, 5, 1.1], [30, 6, 1], [-44, 5, 1], [48, 5, 1], [-5, -9, 1.2], [13, -10, 1.2], [-25, -9, 1.2], [30, -9, 1.2]]) set(g, s.tree, x, z, (s.tree === 'palm' ? 2.3 : 2.9) * k, x, o);
  if (id === 'winter') { set(g, 'snowman', -4, 8, 2.4); set(g, 'snowman', 17, 9, 2); } if (id === 'summer') { set(g, 'parasol', -3, 9, 2.4); set(g, 'parasol', 20, 9, 2.4); } if (id === 'autumn') { set(g, 'haystack', -4, 8, 2.4); set(g, 'pumpkin', 18, 9, 2.4); } if (id === 'spring') { set(g, 'flowerbed', -4, 8, 2.4); set(g, 'flowerbed', 19, 9, 2.4); }
}
export function seasonShore(g, id) {   // 배 뒤로 보이는 섬들
  const s = SEASON[id] || SEASON.winter, isl = [[-24, -34, 17], [20, -40, 20], [46, -30, 13]]; for (const [x, z, r] of isl) put(g, G.ball(r, 24), s.ground, x, -r * 0.62, z, { s: [1.6, 0.9, 1], cast: false });
  const L = []; for (const [x, z, r] of isl) for (let i = 0; i < 7; i++) { const u = (i / 6 - 0.5) * 1.9, dx = u * r, dz = r * (0.25 + (i % 3) * 0.17), y = -r * 0.62 + r * 0.9 * Math.sqrt(Math.max(0, 1 - (dx / (r * 1.6)) ** 2 - (dz / r) ** 2)); L.push([x + dx, Math.max(-0.3, y - 0.2), z + dz, i]); }
  L.forEach(([x, y, z, i]) => set(g, s.tree, x, z, s.tree === 'palm' ? 1.5 + (i % 3) * 0.2 : 1.7 + (i % 3) * 0.35, i * 1.3, { y, ...(s.colors ? { colors: s.colors } : {}) })); clouds(g);
}
export function falling(g, id) {   // 눈 · 꽃잎 · 낙엽
  const s = SEASON[id] || SEASON.winter; if (!s.snow) return null; const n = 260, P = Array.from({ length: n }, (_, i) => [(i * 61 % 90) - 40, (i * 29 % 310) / 10, (i * 47 % 50) - 22, i % 7]), m = many(g, id === 'winter' ? G.rock(0.13, 0) : new THREE.PlaneGeometry(0.34, 0.24), mat(s.snow, { side: THREE.DoubleSide, emissive: s.snow, emissiveIntensity: 0.25 }), P, () => {}); m.castShadow = false; const d = new THREE.Object3D();
  return (T) => { P.forEach(([x, y, z, k], i) => { d.position.set(x + Math.sin(T * 0.6 + k) * 1.2, 31 - ((31 - y + T * (0.9 + k * 0.12)) % 31), z); d.rotation.set(T + k, T * 0.7 + k, 0); d.updateMatrix(); m.setMatrixAt(i, d.matrix); }); m.instanceMatrix.needsUpdate = true; };
}
