// 🏁 말랑 경주 — 경주길 계산만(그림 없음). 길은 점 몇 개를 부드럽게 이은 고리예요
//   const K = makeCourse(COURSES[0]); K.at(s, d) → { x, y, z, ax, az(앞 방향), rx, rz(오른쪽) } · K.L 한 바퀴 길이
export const WIDTH = 13;
// 점: [x, 높이, z]. 지름길(cut)은 from~to 사이를 가로질러요 · side: 어느 쪽으로 빠지나(1 오른쪽, -1 왼쪽)
export const COURSES = [
  { id: 'island', name: '섬 한 바퀴', say: '바닷가를 도는 쉬운 길', laps: 3, look: 'island',
    pts: [[0, 1, 92], [-46, 1, 90], [-88, 2, 66], [-104, 5, 22], [-92, 9, -22], [-58, 11, -46], [-26, 8, -34], [0, 5, -12], [28, 5, -10], [44, 8, -36], [70, 10, -62], [104, 6, -48], [114, 3, -4], [100, 1, 42], [58, 1, 78]],
    cut: { from: 0.4, to: 0.585, side: -1, mid: [[11, 9, -44]] }, ramps: [0.2, 0.83], pads: [[0.06, -3], [0.3, 3], [0.56, 0], [0.72, -3], [0.93, 2]], boxes: [0.12, 0.34, 0.6, 0.78] },
  { id: 'snow', name: '눈꽃 언덕', say: '높은 언덕을 슝 내려와요', laps: 2, look: 'snow',
    pts: [[0, 2, 104], [-54, 3, 100], [-98, 8, 70], [-88, 15, 28], [-52, 20, 14], [-40, 24, -18], [-74, 26, -48], [-72, 24, -92], [-26, 18, -108], [8, 13, -82], [16, 12, -44], [48, 14, -26], [84, 17, -52], [116, 12, -28], [104, 7, 12], [66, 5, 26], [62, 3, 58], [44, 2, 90]],
    cut: { from: 0.19, to: 0.369, side: -1, mid: [[-84, 20, -14]] }, ramps: [0.115, 0.47, 0.83], pads: [[0.05, 3], [0.25, -2], [0.42, 0], [0.58, 3], [0.9, -3]], boxes: [0.09, 0.3, 0.52, 0.72, 0.87] },
  { id: 'maple', name: '단풍 골짜기', say: '구불구불 신나는 길', laps: 2, look: 'maple',
    pts: [[0, 2, 100], [-40, 2, 108], [-84, 4, 92], [-92, 8, 54], [-60, 11, 34], [-66, 14, 0], [-104, 14, -22], [-96, 11, -64], [-54, 9, -76], [-30, 12, -44], [2, 15, -40], [18, 12, -78], [58, 9, -96], [98, 11, -72], [86, 15, -32], [48, 13, -14], [54, 9, 20], [96, 6, 36], [92, 3, 78], [44, 2, 88]],
    cut: { from: 0.67, to: 0.845, side: -1, mid: [[97, 10, -2]] }, ramps: [0.34, 0.765], pads: [[0.04, 0], [0.18, 3], [0.29, -3], [0.5, 0], [0.74, 2], [0.94, -2]], boxes: [0.1, 0.25, 0.45, 0.72, 0.88] },
];
// 부드러운 곡선(양 끝을 지나는 캣멀롬)
const cr = (a, b, c, d, t) => { const u = t * t, v = u * t; return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * u + (3 * b - a - 3 * c + d) * v); };
function curve(P, closed, step = 1) {
  const n = P.length, at = (i) => (closed ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))]), fine = []; for (let i = 0; i < (closed ? n : n - 1); i++) for (let k = 0; k < 48; k++) fine.push([0, 1, 2].map((j) => cr(at(i - 1)[j], at(i)[j], at(i + 1)[j], at(i + 2)[j], k / 48))); if (!closed) fine.push([...P[n - 1]]);
  const m = fine.length, acc = [0]; for (let i = 1; i <= (closed ? m : m - 1); i++) { const a = fine[i - 1], b = fine[i % m]; acc.push(acc[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])); }
  const L = acc.at(-1), N = Math.max(8, Math.round(L / step)), out = []; let j = 0; for (let i = 0; i < (closed ? N : N + 1); i++) { const s = (i / N) * L; while (j < acc.length - 2 && acc[j + 1] < s) j++; const t = (s - acc[j]) / (acc[j + 1] - acc[j] || 1), a = fine[j], b = fine[(j + 1) % m]; out.push([0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * t)); }
  const len = out.length, nx = (i) => (closed ? (i + len) % len : Math.max(0, Math.min(len - 1, i))), dir = out.map((_, i) => { const a = out[nx(i - 1)], b = out[nx(i + 1)], h = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1; return [(b[0] - a[0]) / h, (b[2] - a[2]) / h, (b[1] - a[1]) / h]; });
  const bend = dir.map((_, i) => { const a = dir[nx(i - 4)], b = dir[nx(i + 4)]; return Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]) / (8 * L / N); });   // + 오른쪽으로 굽음
  const ds = L / N;
  return { L, N: len, pts: out, dir, at(s, d = 0) { let q = s / ds; if (closed) q = ((q % len) + len) % len; else q = Math.max(0, Math.min(len - 1.0001, q)); const i = Math.floor(q), t = q - i, a = out[i], b = out[nx(i + 1)], u = dir[i], w = dir[nx(i + 1)], ax = u[0] + (w[0] - u[0]) * t, az = u[1] + (w[1] - u[1]) * t; return { x: a[0] + (b[0] - a[0]) * t - az * d, y: a[1] + (b[1] - a[1]) * t, z: a[2] + (b[2] - a[2]) * t + ax * d, ax, az, rx: -az, rz: ax, slope: u[2] + (w[2] - u[2]) * t, bend: bend[i] + (bend[nx(i + 1)] - bend[i]) * t }; } };
}
export function makeCourse(def) {
  const main = curve(def.pts, true), W = WIDTH / 2, L = main.L, c = def.cut, A = c.from * L, B = c.to * L, lane = c.side * (W + 0.5), a0 = main.at(A, lane * 0.55), a1 = main.at(A + 12, lane * 1.35), b1 = main.at(B - 12, lane * 1.35), b0 = main.at(B, lane * 0.55), p = (q) => [q.x, q.y, q.z];
  const cut = curve([p(a0), p(a1), ...c.mid, p(b1), p(b0)], false);
  return { ...def, L, main, cut: { ...c, a: A, b: B, side: c.side, L: cut.L, at: cut.at, pts: cut.pts, w: 7, d0: lane * 0.55 }, at: main.at, ramps: def.ramps.map((f) => ({ s: f * L, len: 7 })), pads: def.pads.map(([f, d]) => ({ s: f * L, d })), boxes: def.boxes.flatMap((f) => [-4.2, -1.4, 1.4, 4.2].map((d) => ({ s: f * L, d }))) };
}
