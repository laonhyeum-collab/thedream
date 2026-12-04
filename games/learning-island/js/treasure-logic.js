// 🗺 보물 탐험 계산 — 상자 자리·걷기(그림 없이, 시험하기 쉽게)
export const ISLAND_R = 15;
export const CHESTS = 6;
export const SPEED = 6;
// 상자 6개: 섬 둘레에 고르게(가운데는 큰 보물 상자)
export function chestSpots(n = CHESTS, r = 9.5) {
  return Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + 0.3; return { x: Math.sin(a) * r, z: Math.cos(a) * r * 0.8 }; });
}
// 한 걸음: 목표 쪽으로, 상자 바로 앞(1.4m)에서 멈춰요
export function walk(pos, target, dt, stopAt = 1.4) {
  const dx = target.x - pos.x, dz = target.z - pos.z, d = Math.hypot(dx, dz);
  if (d <= stopAt + 1e-6) return { x: pos.x, z: pos.z, arrived: true, ang: Math.atan2(dx, dz) };
  const m = Math.min(d - stopAt, SPEED * dt);
  return { x: pos.x + (dx / d) * m, z: pos.z + (dz / d) * m, arrived: d - m <= stopAt + 1e-6, ang: Math.atan2(dx, dz) };
}
export const inIsland = (x, z) => Math.hypot(x, z / 0.8) < ISLAND_R - 1;
