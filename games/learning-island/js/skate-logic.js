// ⛸ 겨울 스케이트장 — 계산만(그림 없이, 시험하기 쉽게)
// 얼음판은 타원(가로 RX, 세로 RZ, 단위 미터). 미끄러지는 걸음: 손을 떼도 조금씩 느려지며 계속 가요.
export const RINK = { rx: 15, rz: 9 };
export const ICE = { accel: 16, friction: 0.5, max: 10 };
export const TIME_MS = 60000;      // 한 판 60초
export const GOAL = 15;            // 눈송이 점수 15점이면 오늘 스케이트 완료
export const PICK_R = 1.1;         // 이만큼 가까우면 주워요
export const ITEMS = { flake: { pts: 1 }, star: { pts: 3 } };

// 타원 안쪽 정도(1이면 가장자리)
export const inside = (x, z, pad = 0) => (x * x) / ((RINK.rx - pad) ** 2) + (z * z) / ((RINK.rz - pad) ** 2);

// 한 걸음: input {x,z}(길이 1 이하) → 새 위치·속도, 가장자리에 닿으면 통! 튕겨요(bump: true)
export function glide(p, input, dt, pad = 0.7) {
  let vx = p.vx, vz = p.vz;
  if (input && (input.x || input.z)) { const l = Math.max(1, Math.hypot(input.x, input.z)); vx += (input.x / l) * ICE.accel * dt; vz += (input.z / l) * ICE.accel * dt; }
  const k = Math.pow(ICE.friction, dt); vx *= k; vz *= k;
  const sp = Math.hypot(vx, vz); if (sp > ICE.max) { vx *= ICE.max / sp; vz *= ICE.max / sp; }
  let x = p.x + vx * dt, z = p.z + vz * dt, bump = false;
  if (inside(x, z, pad) > 1) {
    // 타원 바깥쪽 방향(법선)으로 튕기고 안으로 되돌려요
    const a = RINK.rx - pad, b = RINK.rz - pad;
    let nx = x / (a * a), nz = z / (b * b); const nl = Math.hypot(nx, nz) || 1; nx /= nl; nz /= nl;
    const dot = vx * nx + vz * nz;
    if (dot > 0) { vx -= 1.7 * dot * nx; vz -= 1.7 * dot * nz; }
    const s = 1 / Math.sqrt(inside(x, z, pad)); x *= s * 0.999; z *= s * 0.999;
    bump = dot > 2;
  }
  return { x, z, vx, vz, bump, moved: Math.hypot(x - p.x, z - p.z) };
}

// 아이템 놓을 자리: 가장자리·나와 너무 가깝지 않게. rnd() 는 0~1
export function spawnSpot(rnd, me, others = []) {
  for (let i = 0; i < 40; i++) {
    const x = (rnd() * 2 - 1) * (RINK.rx - 2), z = (rnd() * 2 - 1) * (RINK.rz - 1.6);
    if (inside(x, z, 1.4) > 1) continue;
    if (me && Math.hypot(x - me.x, z - me.z) < 3.5) continue;
    if (others.some((o) => Math.hypot(x - o.x, z - o.z) < 2.2)) continue;
    return { x, z };
  }
  return { x: 0, z: 0 };
}

// 가까운 아이템 주워 점수 더하기 → { score, got:[주운 것] , left:[남은 것] }
export function collect(me, items, score) {
  const got = [], left = [];
  for (const it of items) (Math.hypot(it.x - me.x, it.z - me.z) < PICK_R ? got : left).push(it);
  return { score: score + got.reduce((s, it) => s + (ITEMS[it.kind]?.pts || 0), 0), got, left };
}

// 펭귄과 부딪혔나(빙글 돌기)
export const hitPenguin = (me, pg, r = 1.2) => Math.hypot(me.x - pg.x, me.z - pg.z) < r;

// 내 기록(이 기기, 반·아이디별)
export const bestKey = (who) => ['island', who.cls || 'local', 'winter', 'skateBest', who.id].join('.');
