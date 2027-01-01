// 쌓기나무 세계의 땅: 칸마다 높이를 정하고 길·강·절벽을 깎아요. 그림을 모르는 계산만 있어요
export const X0 = -84, X1 = 84, Z0 = -84, Z1 = 58, W = X1 - X0 + 1, D = Z1 - Z0 + 1, id = (x, z) => (z - Z0) * W + x - X0, inside = (x, z) => x >= X0 && x <= X1 && z >= Z0 && z <= Z1;
const hash = (x, z) => { const q = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return q - Math.floor(q); }, sm = (t) => t * t * (3 - 2 * t);
export const noise = (x, z) => { const a = Math.floor(x), b = Math.floor(z), u = sm(x - a), v = sm(z - b); return (hash(a, b) * (1 - u) + hash(a + 1, b) * u) * (1 - v) + (hash(a, b + 1) * (1 - u) + hash(a + 1, b + 1) * u) * v; }, rnd = hash;
// 구역: 가운데, 반지름, 땅 높이, 땅 재료. tier = 바깥으로 내려가는 계단 [넓이, 높이]
export const ZONES = [
  { k: 'hub', name: '첫 블록 마을', at: [0, 20], r: [15, 12], y: 6, m: 'grass' },
  { k: 1, grade: 1, name: '물가 마을', at: [-39, 27], r: [13, 9], y: 3, m: 'sand' },
  { k: 2, grade: 2, name: '계단 숲', at: [-45, -5], r: [14, 12], y: 11, m: 'grass' },
  { k: 3, grade: 3, name: '동굴 광산', at: [-31, -35], r: [13, 9], y: 21, m: 'rock' },
  { k: 4, grade: 4, name: '폭포 협곡', at: [30, -6], r: [10, 9], y: 20, m: 'red' },
  { k: 5, grade: 5, name: '절벽 성', at: [47, -32], r: [14, 11], y: 31, m: 'stone' },
  { k: 6, grade: 6, name: '구름 위 꼭대기', at: [4, -48], r: [12, 9], y: 46, m: 'snow' },
];
const E = (x, z, c, r, j = 0.16) => Math.hypot((x - c[0]) / r[0], (z - c[1]) / r[1]) + (noise(x * 0.22 + 9, z * 0.22) - 0.5) * j * 2;
// 큰 산덩이: [가운데, 반지름, 높이, 재료]
const MASS = [
  [[4, -50], [42, 26], 16, 'grass'], [[4, -50], [31, 20], 25, 'rock'], [[4, -49], [24, 15], 33, 'rock'], [[4, -48], [17, 12], 40, 'snow'],
  [[-31, -40], [22, 15], 21, 'rock'], [[-33, -50], [19, 9], 29, 'rock'], [[-34, -54], [13, 7], 35, 'snow'],
  [[-46, -6], [20, 17], 7, 'grass'], [[-50, -12], [18, 12], 11, 'grass'], [[-54, -20], [15, 9], 16, 'grass'],
  [[2, -8], [17, 10], 17, 'grass'], [[32, -10], [17, 15], 14, 'red'], [[32, -9], [13, 12], 20, 'red'], [[48, -34], [21, 17], 24, 'stone'], [[48, -33], [16, 13], 31, 'stone'], [[38, 14], [17, 9], 9, 'grass'], [[46, 9], [14, 9], 14, 'grass'],
];
// 길: [x, z, 높이] 를 이어요. 계단은 한 칸씩 저절로 생겨요
export const MAIN = [[0, 24, 6], [-14, 23, 6], [-26, 27, 4], [-38, 28, 3], [-49, 23, 4], [-54, 17, 5], [-54, 11, 5], [-53, 6, 8], [-46, -2, 11], [-52, -14, 14], [-44, -25, 18], [-31, -32, 21], [-18, -31, 23], [-9, -21, 21], [-5, -10, 20], [6, -8, 20], [20, -8, 20], [31, -6, 20], [42, -10, 23], [48, -20, 28], [46, -31, 31], [34, -37, 33], [25, -45, 37], [15, -41, 43], [5, -46, 46]];
export const SIDE = [[[0, 24, 6], [1, 34, 5], [2, 45, 4], [3, 58, 3]], [[0, 20, 6], [14, 22, 6], [26, 19, 8], [38, 15, 9], [47, 9, 14]]];
const spline = (P) => { const O = []; for (let i = 0; i < P.length - 1; i++) { const p = [P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(P.length - 1, i + 2)]], n = Math.ceil(Math.hypot(p[2][0] - p[1][0], p[2][1] - p[1][1]) * 2); for (let j = 0; j < n; j++) { const t = j / n, c = [0, 1].map((a) => 0.5 * (2 * p[1][a] + (p[2][a] - p[0][a]) * t + (2 * p[0][a] - 5 * p[1][a] + 4 * p[2][a] - p[3][a]) * t * t + (3 * p[1][a] - p[0][a] - 3 * p[2][a] + p[3][a]) * t ** 3)); O.push([c[0], c[1], p[1][2] + (p[2][2] - p[1][2]) * t]); } } O.push(P.at(-1)); return O; };
export const route = spline(MAIN);
// 강: 꼭대기 샘 → 큰 폭포 → 협곡 → 작은 폭포 → 마을 옆 → 물가
export const RIVER = spline([[13, -37, 38], [13, -31, 38], [13, -29.9, 15], [13, -18, 15], [13, -6, 15], [14, 2.5, 15], [14.5, 3.5, 4], [18, 12, 4], [20, 24, 3], [13, 33, 2], [-6, 40, 1], [-26, 44, 1]]);
export function build() {
  const h = new Int16Array(W * D), m = new Array(W * D).fill('grass'), water = new Int16Array(W * D).fill(-99), lock = new Uint8Array(W * D), near = new Float32Array(W * D).fill(99);
  for (let z = Z0; z <= Z1; z++) for (let x = X0; x <= X1; x++) {
    const i = id(x, z), e = Math.hypot(x / 64, (z + 14) / 56), rim = z < 40 ? Math.max(0, e - 1) * 46 : Math.max(0, Math.abs(x) / 70 - 1) * 30; let y = 4 + Math.round(noise(x * 0.09, z * 0.09) * 2.2 + rim * (0.55 + noise(x * 0.07 + 30, z * 0.07) * 0.9)), k = 'grass';
    for (const [c, r, q, a] of MASS) if (q > y && E(x, z, c, r) < 1) { y = q; k = a; } for (const q of ZONES) if (E(x, z, q.at, q.r, 0.08) < 1) { y = q.y; k = q.m; }
    const lag = E(x, z, [-42, 46], [32, 15], 0.1); if (lag < 1) { y = lag < 0.9 ? -1 : 1; k = 'sand'; if (lag < 0.93) water[i] = 1; } else if (lag < 1.18 && y < 6) { y = Math.min(y, 2); k = 'sand'; } h[i] = y; m[i] = k;
  }
  const carve = (P, w, f) => { for (const p of P) for (let z = Math.floor(p[1] - w - 1); z <= p[1] + w + 1; z++) for (let x = Math.floor(p[0] - w - 1); x <= p[0] + w + 1; x++) if (inside(x, z)) f(id(x, z), Math.hypot(x - p[0], z - p[1]), p, x, z); };
  near.fill(99); carve(RIVER, 5, (i, d, p, x, z) => { const w = 3.1 + (noise(x * 0.3, z * 0.3) - 0.5) * 1.6; if (d < w && d < near[i]) { near[i] = d; water[i] = Math.round(p[2]); h[i] = water[i] - 2; m[i] = 'rock'; } });
  const wet = water.slice(); near.fill(99); for (const P of [route, ...SIDE.map(spline)]) carve(P, 2.1, (i, d, p) => { if (d < 1.9 && d < near[i] && wet[i] < 0) { near[i] = d; h[i] = Math.round(p[2]); m[i] = 'path'; lock[i] = 1; water[i] = -99; } });
  for (let z = 13; z <= 15; z++) for (let x = -74; x <= -43; x++) { const i = id(x, z); h[i] = -1; water[i] = 1; m[i] = 'sand'; lock[i] = 1; }
  for (let z = 11; z <= 17; z++) if (z < 13 || z > 15) for (let x = -56; x <= -52; x++) { const i = id(x, z); h[i] = 5; m[i] = 'path'; lock[i] = 1; water[i] = -99; }
  return { h, m, water, lock };
}
