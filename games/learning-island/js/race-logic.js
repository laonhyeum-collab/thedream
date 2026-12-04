// 지식 레이스 계산(그림 없이) — 시험하기 쉽게
export const LEN = 100;       // 트랙 길이(m)
export const BOOST = 1.2;     // 부스트 시간(초)
export const BOOST_V = 6;     // 부스트 때 더 빠른 속도(초당)
export const SLIP_S = 1.0;    // 미끄러지면 멈추는 시간(초)
// r: { d, v, boost, slip, done } — dt 초 지나기. 결승에 닿으면 done = 시각(ms)
export function raceStep(r, dt, go, nowMs = 0) {
  if (!go || r.done) return r;
  if (r.slip > 0) { r.slip = Math.max(0, r.slip - dt); return r; }
  let v = r.v;
  if (r.boost > 0) { v += BOOST_V; r.boost = Math.max(0, r.boost - dt); }
  r.d = Math.min(LEN, r.d + v * dt);
  if (r.d >= LEN && !r.done) r.done = Math.max(1, nowMs);
  return r;
}
