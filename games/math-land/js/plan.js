// 맵에서 정해진 자리들: 학년 문, 끊긴 곳, 지름길. 그림을 모르는 숫자만 있어요
/** at: 승강기로 내리는 곳(문 앞) · gate: 학년 문 자리. 문은 늘 오는 길 쪽을 보고 서 있어요 */
export const STOPS = {
  1: { at: [-24, 26.4], gate: [-31, 27.6], name: '물가 마을' },
  2: { at: [-53.4, 7.4], gate: [-49.4, 1.4], name: '계단 숲' },
  3: { at: [-46.5, -21.5], gate: [-41, -27], dist: 10, name: '동굴 광산' },
  4: { at: [-5, -11], gate: [1.5, -8.6], name: '폭포 협곡' },
  5: { at: [44.6, -14], gate: [48, -20.5], name: '절벽 성' },
  6: { at: [21, -43.4], gate: [14, -41.4], name: '구름 위 꼭대기' },
};
for (const k in STOPS) { const q = STOPS[k]; q.ry = q.see = Math.atan2(q.at[0] - q.gate[0], q.at[1] - q.gate[1]); }
const row = (f, n) => Array.from({ length: n }, (_, i) => f(i));
/** 끊긴 곳: cells[블록 번째] = 채울 칸들. 미션 하나에 한 줄씩 채워요 */
export const GAPS = {
  1: { unit: '9까지의 수', game: '몇 마리 낚시', stand: [-54, 18.6], look: [-54, 14], cells: [15, 14, 13].map((z) => row((i) => [-56 + i, 5, z], 5)) },
  4: { unit: '각도', game: '각도 다리', stand: [6, -8], look: [15, -8], cells: [14, 15, 16].map((x) => row((i) => [x, 20, -10 + i], 5)) },
};
export const bridge = (put) => { for (let x = 7; x <= 20; x++) for (let z = -10; z <= -6; z++) if (x < 14 || x > 16) put(x, 20, z, (x + z) % 2 ? '#F2B13A' : '#FFD469'); };
export const SLIDE = [[-3, 47.6, -41], [-9, 43, -36], [-15, 37, -27], [-13, 30, -18], [-17, 24, -8], [-20, 16, 3], [-17, 10, 12], [-9, 7.4, 17]], SLIDE_IN = [-1, -42];
export const START = [0, 29], LIFT = [-7, 11];
