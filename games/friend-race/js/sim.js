// 🏎️ 말랑 경주 — 달리기 계산만(그림 없음). 차는 저절로 달리고, 아이는 왼쪽·오른쪽과 아이템만 눌러요
//   const R = makeRace(K, [{ id, name, human }], { seed, level }); step(R, dt, [{ steer: -1~1, use: true }]) → R.events
import { WIDTH } from './track.js';
export const rng = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const ITEMS = { star: '별 부스터', snow: '눈뭉치', bubble: '방울 방패', puddle: '물웅덩이' };
export const LEVELS = [['느긋하게', 0.86], ['보통', 0.94], ['빠르게', 1.0]];
const TOP = 27, W = WIDTH / 2, GRAV = 22, clamp = (a, b, v) => Math.max(a, Math.min(b, v));
export function makeRace(K, racers, { seed = 1, level = 1, laps = K.laps } = {}) {
  const rand = rng(seed), karts = racers.map((r, i) => ({ ...r, i, s: -5 - i * 4.2, d: i % 2 ? 2.8 : -2.8, v: 0, h: 0, vh: 0, air: false, side: 0, cut: null, u: 0, item: '', wait: 0, boost: 0, slow: 0, shield: 0, spin: 0, lap: 0, done: 0, place: i + 1, aim: 0, think: 0, power: 0, skill: r.human ? 1 : LEVELS[level][1] + (rand() - 0.5) * 0.06, steer: 0 }));
  return { K, karts, rand, t: 0, laps, order: [], events: [], balls: [], pools: [], boxes: K.boxes.map((b) => ({ ...b, off: 0 })), over: false };
}
// 한 바퀴를 넘는 거리(순위 계산용). 지름길 위에서는 그만큼 본길 자리로 바꿔요
export const dist = (R, k) => (k.cut ? k.base + R.K.cut.a + (R.K.cut.b - R.K.cut.a) * clamp(0, 1, k.u / R.K.cut.L) : k.s);
export const RAMP = 1.3;
export function pose(R, k) { const p = k.cut ? R.K.cut.at(k.u, k.d) : R.K.at(k.s, k.d); let y = p.y + k.h, tilt = p.slope; if (!k.cut && !k.air) for (const r of R.K.ramps) { const g = gap(R.K.L, k.s, r.s); if (g > -r.len && g < 0) { y += RAMP * (1 + g / r.len); tilt += RAMP / r.len; } } return { ...p, y, tilt }; }
const gap = (L, a, b) => { let d = (a - b) % L; if (d > L / 2) d -= L; if (d < -L / 2) d += L; return d; };
const hit = (R, k, how) => { if (k.shield > 0) { k.shield = 0; R.events.push({ k: 'pop', i: k.i }); return; } if (k.spin > 0 || k.done) return; k.spin = 0.9; k.boost = 0; R.events.push({ k: how, i: k.i }); };
function use(R, k) {
  const it = k.item; if (!it || k.done || k.spin > 0) return; k.item = ''; R.events.push({ k: 'use', i: k.i, it });
  if (it === 'star') k.boost = Math.max(k.boost, 2.1); else if (it === 'bubble') k.shield = 8; else if (it === 'snow') R.balls.push({ s: dist(R, k) + 3, d: k.cut ? 0 : k.d, by: k.i, life: 3.2 }); else R.pools.push({ s: dist(R, k) - 4, d: k.cut ? 0 : k.d, by: k.i, life: 14 });
}
// 힘: 길 위를 달리면 조금씩 차요. 꽉 차면 한 번 슝!
const CHARGE = 13;
function power(R, k) { if (k.power < 1 || k.done || k.spin > 0) return; k.power = 0; k.boost = Math.max(k.boost, 1.7); R.events.push({ k: 'power', i: k.i }); }
function drive(R, k, dt) {   // 말랑이가 운전할 때: 길 가운데를 고르고, 물웅덩이는 피하고, 상자와 빠른 발판은 노려요
  k.think -= dt; if (k.think <= 0) { k.think = 0.5 + R.rand() * 0.7; k.aim = (R.rand() - 0.5) * 7; const L = R.K.L, near = (o) => { const g = gap(L, o.s, k.s); return g > 4 && g < 34; }; const box = !k.item && R.boxes.filter((b) => !b.off && near(b)).sort((a, b) => Math.abs(a.d - k.d) - Math.abs(b.d - k.d))[0], pad = R.K.pads.find(near); if (box) k.aim = box.d; else if (pad) k.aim = pad.d; const w = R.pools.find((o) => near(o) && Math.abs(o.d - k.aim) < 2.2); if (w) k.aim = w.d > 0 ? w.d - 4 : w.d + 4; if (k.power >= 1 && R.rand() < 0.3) power(R, k); if (k.item && k.wait <= 0 && R.rand() < 0.45) { const ahead = R.karts.some((o) => o !== k && !o.done && dist(R, o) - dist(R, k) > 3 && dist(R, o) - dist(R, k) < 40); if (k.item !== 'snow' || ahead) use(R, k); } }
  return clamp(-1, 1, (k.aim - k.d) * 0.5);
}
export function step(R, dt, input = []) {
  R.events = []; R.t += dt; const { K, karts } = R, L = K.L; const lead = Math.max(...karts.filter((k) => k.human).map((k) => dist(R, k)), -99);
  for (const b of R.boxes) b.off = Math.max(0, b.off - dt);
  for (const k of karts) {
    const inp = (k.human && !k.done && input[k.i]) || {}, st = k.human && !k.done ? (inp.auto ? clamp(-1, 1, -k.d * 0.3) : clamp(-1, 1, inp.steer || 0)) : drive(R, k, dt); k.steer += (st - k.steer) * Math.min(1, dt * 9); k.wait = Math.max(0, k.wait - dt); if (inp.use) use(R, k); if (inp.power) power(R, k);
    k.boost = Math.max(0, k.boost - dt); k.shield = Math.max(0, k.shield - dt); k.slow = Math.max(0, k.slow - dt); k.spin = Math.max(0, k.spin - dt);
    const P = k.cut ? K.cut.at(k.u, 0) : K.at(k.s, 0), half = k.cut ? K.cut.w / 2 : W, off = Math.abs(k.d) > half; if (!off && k.spin <= 0 && !k.done && k.v > 6) k.power = Math.min(1, k.power + dt * k.v / TOP / CHARGE);
    let top = TOP * k.skill * (1 - P.slope * 0.32) * (1 - Math.abs(k.steer) * 0.05);
    if (!k.human && !k.done) { const g = dist(R, k) - lead; top *= g > 25 ? 0.93 : g < -45 ? 1.07 : 1; }   // 너무 앞서거나 뒤처지지 않게
    if (k.human && k.place > 2) top *= 1.03; if (off && !k.air) top *= 0.62; if (k.boost > 0) top *= 1.42; if (k.slow > 0) top *= 0.6; if (k.spin > 0) top *= 0.25; if (k.done) top = 15;
    k.v += (top - k.v) * Math.min(1, dt * (k.spin > 0 ? 5 : k.boost > 0 ? 3.2 : top < k.v ? 1.8 : 1.15));
    // 굽은 길에서는 바깥으로 밀려요. 핸들로 버텨요
    const grip = k.air ? 0.35 : 1; k.side += (k.steer * 10.5 * Math.min(1, k.v / 14) - k.side) * Math.min(1, dt * 8 * grip); const push = -P.bend * k.v * k.v * 0.17 * (k.human && !inp.auto ? 0.8 : 0.25); k.d += (k.side + push * grip) * dt;
    const wall = k.cut ? half + 0.8 : W + 3.2; if (Math.abs(k.d) > wall) { k.d = Math.sign(k.d) * wall; k.side *= -0.35; if (!k.cut) k.v *= 1 - dt * 0.9; }
    // 앞으로
    const s0 = k.s, go = k.v * dt;
    if (k.cut) { k.u += go; if (k.u >= K.cut.L) { k.s = k.base + K.cut.b; k.d = K.cut.d0 + k.d * 0.4; k.cut = null; } } else { const c = clamp(0.75, 1.3, 1 + P.bend * k.d); k.s += go * c; }
    if (!k.cut) {
      const base = Math.floor(k.s / L) * L, m = k.s - base, m0 = s0 - base;
      if (m0 < K.cut.a && m >= K.cut.a && k.d * K.cut.side > W * 0.42 && !k.air && (k.human || R.rand() < 0.5)) { k.cut = true; k.base = base; k.u = 0; k.d = k.d - K.cut.d0; R.events.push({ k: 'cut', i: k.i }); }
      for (const r of K.ramps) if (m0 < r.s && m >= r.s && !k.air) { k.air = true; k.vh = 6.2 + k.v * 0.13; k.h = RAMP; k.boost = Math.max(k.boost, 0.7); R.events.push({ k: 'jump', i: k.i }); }
      if (!k.air) for (const p of K.pads) if (m0 < p.s && m >= p.s && Math.abs(k.d - p.d) < 2.4) { k.boost = Math.max(k.boost, 1.25); R.events.push({ k: 'pad', i: k.i }); }
      if (!k.item && !k.done && k.h < 1.5) for (const b of R.boxes) if (!b.off && m0 < b.s && m >= b.s && Math.abs(k.d - b.d) < 1.7) { b.off = 5; const r = R.rand(), back = k.place > karts.length / 2; k.item = r < (back ? 0.5 : 0.22) ? 'star' : r < (back ? 0.75 : 0.45) ? 'snow' : r < 0.78 ? 'bubble' : 'puddle'; k.wait = 0.8 + R.rand() * 2; R.events.push({ k: 'box', i: k.i, it: k.item }); break; }
    }
    if (k.air) { k.vh -= GRAV * dt; k.h += k.vh * dt; if (k.h <= 0) { k.h = 0; k.air = false; R.events.push({ k: 'land', i: k.i }); } }
    const lap = Math.floor(dist(R, k) / L); if (lap > k.lap) { k.lap = lap; if (!k.done) { if (lap >= R.laps) { k.done = R.t; R.order.push(k.i); R.events.push({ k: 'goal', i: k.i, place: R.order.length }); } else R.events.push({ k: 'lap', i: k.i, lap }); } }
  }
  // 차끼리 부딪히면 옆으로 통
  for (let a = 0; a < karts.length; a++) for (let b = a + 1; b < karts.length; b++) { const p = karts[a], q = karts[b]; if (!!p.cut !== !!q.cut || Math.abs(p.h - q.h) > 1.4) continue; const g = p.cut ? p.u - q.u : gap(L, p.s, q.s), d = p.d - q.d; if (Math.abs(g) < 3 && Math.abs(d) < 2.1) { const w = Math.sign(d || (a % 2 ? 1 : -1)), o = 2.1 - Math.abs(d); p.d += w * o * 0.5; q.d -= w * o * 0.5; if (o > 0.35) { p.side += w * 3; q.side -= w * 3; R.events.push({ k: 'bump', i: p.i, j: q.i }); } } }
  for (const b of R.balls) { b.life -= dt; b.s += 46 * dt; const t = karts.filter((k) => k.i !== b.by && !k.done).map((k) => [k, dist(R, k) - b.s]).filter(([, g]) => g > -2 && g < 26).sort((x, y) => x[1] - y[1])[0]; if (t) { b.d += clamp(-9 * dt, 9 * dt, (t[0].cut ? 0 : t[0].d) - b.d); if (Math.abs(t[1]) < 2.2 && Math.abs((t[0].cut ? 0 : t[0].d) - b.d) < 1.9) { b.life = 0; hit(R, t[0], 'snowed'); } } }
  for (const o of R.pools) { o.life -= dt; for (const k of karts) if (!k.done && !k.cut && !k.air && !(k.i === o.by && o.life > 12.5) && Math.abs(gap(L, k.s, o.s)) < 1.5 && Math.abs(k.d - o.d) < 1.9) { o.life = 0; hit(R, k, 'splash'); } }
  R.balls = R.balls.filter((b) => b.life > 0); R.pools = R.pools.filter((o) => o.life > 0);
  [...karts].sort((a, b) => (a.done && b.done ? a.done - b.done : a.done ? -1 : b.done ? 1 : dist(R, b) - dist(R, a))).forEach((k, i) => { k.place = i + 1; });
  // 사람이 모두 들어오면 조금 뒤에 끝나요. 남은 차는 지금 순서대로
  if (!R.over && karts.filter((k) => k.human).every((k) => k.done)) { R.wait = (R.wait || 0) + dt; if (R.wait > 2.4 || karts.every((k) => k.done)) { R.over = true; R.order = [...karts].sort((a, b) => a.place - b.place).map((k) => k.i); } }
  return R.events;
}
