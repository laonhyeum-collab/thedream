// 🚶 나라 거리가 함께 쓰는 것: 땅과 길 · 항구와 우리 배 · 종이 등불. 나라마다 다른 것은 korea.js · japan.js 에만 있어요
import { THREE, mat, G, put, many, disc, terrain, clouds, trees, hills, flagPole, C } from '../scene.js';
import { makeShip } from '../ship.js';
import { prop } from '../lands.js';
import { rn, board, garland } from './models.js';
export { rn, board, garland, prop };
export function ground(S, { land, road, hill, h = 13, z = -96 }) {
  S.traverse((o) => { if (o.isHemisphereLight) { o.intensity = 1.9; o.color.set('#FFFFFF'); o.groundColor.set('#EADFC8'); } if (o.isDirectionalLight) { o.intensity = 1.9; o.color.set('#FFF0D8'); } });
  disc(S, 210, land); put(S, new THREE.PlaneGeometry(5.6, 54), mat(road, { roughness: 1 }), 0, 0.03, -14, { r: [-Math.PI / 2, 0, 0], cast: false }); put(S, new THREE.CircleGeometry(6.6, 36), mat(road, { roughness: 1 }), 0, 0.035, -36, { r: [-Math.PI / 2, 0, 0], cast: false });
  const stone = Array.from({ length: 34 }, (_, i) => i); many(S, G.cyl(0.42, 0.42, 0.05, 7), C(road).lerp(C('#8A7355'), 0.28).getStyle(), stone, (i, _, d) => { d.position.set((rn(i) - 0.5) * 4.4, 0.04, 9 - i * 1.4); d.rotation.y = i; d.scale.set(1 + rn(i + 7) * 0.6, 1, 0.8 + rn(i + 3) * 0.5); }).castShadow = false;
  if (hill) terrain(S, 260, 62, 52, 12, (x, q) => Math.max(0, 1 - Math.pow((q - z) / 28, 2)) * (h + Math.sin(x * 0.07 + 1) * h * 0.42 + Math.sin(x * 0.17) * 2) - 0.4, (x, y) => (y > h ? hill[0] : Math.sin(x * 0.23 + y * 0.5) > 0 ? hill[1] : hill[2]), 0, z);
  // 뒤를 돌아봐도 비어 있지 않게: 동네를 둘러싼 나무와 언덕(항구 쪽은 비워요)
  const L = Array.from({ length: 74 }, (_, i) => { const a = i * 2.4, r = 29 + rn(i) * 26; return [Math.sin(a) * r, -16 + Math.cos(a) * r]; }).filter(([x, q]) => q > -44 && !(x > 5 && q > -18 && q < 17 && x < 38)); trees(S, L, ['#7FA650', '#93B85E', '#6E9A4C']); hills(S, ['#B4C27C', '#A3B56C', '#C0CB88'], 9, 17, 118);
  const cl = clouds(S); cl.position.set(0, 6, -40); return cl;
}
// 항구: 길 오른쪽 앞, 물가에 우리 배가 서 있어요. 배에 오르면 배가 나가요
export function harbor(S, cc) {
  const w = put(S, new THREE.CircleGeometry(15, 48), mat('#4FA9B8', { roughness: 0.25 }), 21.5, 0.05, -1, { r: [-Math.PI / 2, 0, 0], cast: false }), rim = Array.from({ length: 24 }, (_, i) => Math.PI * 0.62 + i / 23 * Math.PI * 0.76);
  many(S, G.box(2, 0.5, 1), '#E2D0AC', rim, (a, _, d) => { d.position.set(21.5 + Math.cos(a) * 15, 0.2, -1 + Math.sin(a) * 15); d.rotation.y = Math.PI / 2 - a; }, ['#D8C5A0', '#E8D8B6']);
  const n = 9; many(S, G.box(0.62, 0.16, 2.1), '#B97B45', Array.from({ length: n }, (_, i) => i), (i, _, d) => d.position.set(4.2 + i * 0.66, 0.5, -2.2), ['#B97B45', '#A96D3B']); many(S, G.cyl(0.12, 0.14, 1, 8), '#6D4A30', [4.1, 6.7, 9.3].flatMap((x) => [[x, -1.1], [x, -3.3]]), ([x, z], _, d) => d.position.set(x, 0.5, z));
  const ship = makeShip(); ship.position.set(11.4, 0.45, -2.2); ship.rotation.y = 1.9; ship.scale.setScalar(0.5); S.add(ship); flagPole(S, cc, 6.2, 0, 3.4, 1.1);
  let out = 0, go = false; return { ship, leave() { go = true; }, tick(dt, T) { ship.userData.wave(T); if (go) { out += dt; ship.position.x = 11.4 + out * out * 0.75; ship.position.z = -2.2 - out * 0.9; } ship.position.y = 0.45 + Math.sin(T * 0.9) * 0.05; w.material.color.set('#4FA9B8').lerp(C('#6FBFC8'), 0.5 + 0.5 * Math.sin(T * 0.8)); } };
}
// 종이 등불: 켜지면 은은하게 빛나요. mid 몸통 · end 위아래 띠
export function lantern(S, x, z, mid, end, side = 1) {
  const g = new THREE.Group(), m = mat(mid, { emissive: mid, emissiveIntensity: 0 }), base = C(mid), lit = C(mid).lerp(C('#FFE9B8'), 0.16), pool = new THREE.MeshBasicMaterial({ color: '#FFD98A', transparent: true, opacity: 0, depthWrite: false }); g.position.set(x, 0, z); S.add(g); let on = 0, to = 0;
  put(g, G.cyl(0.07, 0.1, 3.1, 8), '#5A4030', 0, 1.55, 0); put(g, G.box(0.9, 0.09, 0.09), '#5A4030', side * 0.36, 3.02, 0); const l = new THREE.Group(); l.position.set(side * 0.7, 2.96, 0); g.add(l);
  put(l, G.cyl(0.3, 0.3, 0.72, 14), m, 0, -0.55, 0); for (const y of [-0.17, -0.93]) put(l, G.cyl(0.315, 0.315, 0.14, 14), end, 0, y, 0); put(l, G.cyl(0.025, 0.05, 0.34, 6), end, 0, -1.16, 0);
  put(g, new THREE.CircleGeometry(1.5, 24), pool, side * 0.7, 0.06, 0, { r: [-Math.PI / 2, 0, 0], cast: false });
  g.userData = { set(v, now) { to = v ? 1 : 0; if (now) on = to; }, tick(dt, T = 0) { on += (to - on) * Math.min(1, dt * 2.5); m.emissiveIntensity = on * 0.75; m.color.copy(base).lerp(lit, on); pool.opacity = on * 0.3; l.rotation.z = Math.sin(T * 1.3 + z) * 0.05; } }; return g;
}
export const LANTERNS = [[-3.1, 4.6, 1], [3.1, -5, -1], [-3.1, -13.8, 1], [3.1, -12.4, -1], [-3.1, -24.6, 1], [3.1, -18, -1], [-4.8, -33.5, 1], [3.1, -23, -1]];
// 걸을 수 있는 곳: 길 둘레의 동네 전체. 집·나무·물에는 부딪혀요
export const at2 = (x, z, ry, w, r) => [-1, 1].map((k) => ({ x: x + Math.cos(ry) * w * k, z: z - Math.sin(ry) * w * k, r }));   // 긴 집 하나 = 동그라미 둘
export const streetField = (solids) => ({ R: 26, cx: 0, cz: -16, high: () => 0, solids: [{ x: 21.5, z: -1, r: 14.2, low: true }, ...LANTERNS.map(([x, z]) => ({ x, z, r: 0.3 })), ...solids] });
export const OPEN = { open: true, spots: [[2.3, 2.4, -0.3], [-2.4, 1.4, 0.3], [2.4, -5.6, -0.5], [-2.6, -4.4, 0.6], [2, -14.6, -0.6], [-1.2, -15.6, 0.5], [2, -26, -0.6], [-1.6, -29.4, 0.6]] };
// 나라 거리의 자리: 볼거리 셋은 나라 파일에서, 공방·퍼즐 집·항구는 여기서 함께
export const COMMON = {
  port: { at: [6, -2.2], stand: [3.1, -1.6], tag: [8.2, 5.6, -2.2] },
  work: { at: [8.2, -11], stand: [3.4, -8.4], tag: [7.4, 6.6, -10] },
  puzzle: { at: [8.4, -23], stand: [3.4, -20.4], tag: [7.8, 6.8, -22] },
};
