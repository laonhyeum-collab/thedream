// ❄️💰🏝️ 배틀 계산(그림 없이): 위에서 본 판, x 오른쪽 · z 아래쪽. 60초 동안 점수가 높으면 이겨요
import { rng } from './kinds.js';
export const TIME = 60, HX = 12.5, HZ = 8, ISLE = 9.6;
const LV = { easy: 0.9, normal: 1, hard: 1.12 };
const cl = (v, m) => Math.max(-m, Math.min(m, v)), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const isle = (t) => ISLE - Math.max(0, t - 12) / (TIME - 12) * 3.4;   // 섬이 조금씩 작아져요
const HOME = [[-1, 1], [1, 1], [-1, -1], [1, -1]];
export function setupBattle(g, n, { seed = 1 } = {}) {
  const r = rng(g.seed * 17 + 5), S = { g, t: 0, wait: true, rand: rng(seed + 9), ev: [], traps: [], shots: [], coins: [], picks: [], walls: [], pickT: 4, over: false, v: 7.4 * LV[g.level] };
  if (g.duel === 'snow') { const q = r() * 0.8; S.walls = [[0, 0, 1.3], ...[0, 1, 2, 3].map((i) => { const a = q + i * Math.PI / 2; return [Math.cos(a) * 6.6, Math.sin(a) * 4.3, 1.1]; })].map(([x, z, k]) => ({ x, z, r: k })); }
  const s = g.duel === 'push' ? 0.55 : 1; S.p = Array.from({ length: n }, (_, i) => { const x = HOME[i][0] * 8.6 * s, z = HOME[i][1] * 5.4 * s; return { i, x, z, y: 0, vx: 0, vz: 0, fx: -HOME[i][0], fz: 0, n: 0, boost: 0, star: 0, slow: 0, stun: 0, how: '', shield: 0, magnet: 0, safe: 1, cd: 0, dash: 0, out: 0, last: -1, lastT: 0 }; });
  if (g.duel === 'coin') for (let i = 0; i < 14; i++) coin(S); return S;
}
const free = (S, m = 1.2) => { let q, c = 0; do { q = S.g.duel === 'push' ? (() => { const a = S.rand() * 6.28, d = S.rand() * (isle(S.t) - 2); return { x: Math.cos(a) * d, z: Math.sin(a) * d }; })() : { x: (S.rand() * 2 - 1) * (HX - 1), z: (S.rand() * 2 - 1) * (HZ - 1) }; } while ((S.walls.some((w) => dist(w, q) < w.r + m) || S.p?.some((p) => dist(p, q) < 2.4)) && ++c < 30); return q; };
function coin(S, at) { const q = at ? { x: at.x, z: at.z, vx: (S.rand() - 0.5) * 13, vz: (S.rand() - 0.5) * 13, t: 0.45, big: 0 } : { ...free(S), vx: 0, vz: 0, t: 0, big: S.rand() < 0.14 ? 1 : 0 }; S.coins.push(q); }
export const ranks = (S) => [...S.p].sort((a, b) => b.n - a.n || a.i - b.i);
export const placeOf = (S, p) => 1 + S.p.filter((q) => q.n > p.n).length;
export function hit(S, p, how, by, dir) {
  if (p.safe > 0 || p.out > 0) return false;
  if (p.star > 0) { S.ev.push({ k: 'block', i: p.i }); return false; }
  if (p.shield) { p.shield = 0; p.safe = 0.7; S.ev.push({ k: 'block', i: p.i }); return false; }
  if (how === 'slow') { p.slow = 3.2; S.ev.push({ k: how, i: p.i, by }); return true; }
  const push = S.g.duel === 'push'; p.stun = how === 'ice' ? 1 : how === 'bump' ? (push ? 0.32 : 0.55) : 0.9; p.how = how; p.safe = p.stun + (push ? 0.25 : 0.9);
  if (dir) { const f = push ? 17 : 9; p.vx = dir[0] * f; p.vz = dir[1] * f; } if (by >= 0) { p.last = by; p.lastT = S.t; }
  if (S.g.duel === 'coin' && p.n > 0) { const n = Math.min(3, p.n); p.n -= n; for (let i = 0; i < n; i++) coin(S, p); }
  S.ev.push({ k: how, i: p.i, by }); return true;
}
function pick(S, p, k) {   // 배틀에서는 주우면 바로 써요
  const rest = S.p.filter((q) => q !== p && q.out <= 0), near = rest.sort((a, b) => dist(a, p) - dist(b, p))[0]; S.ev.push({ k: 'use', i: p.i, item: k });
  if (k === 'rocket') p.boost = 4.5; else if (k === 'star') { p.star = 5; p.slow = 0; } else if (k === 'shield') p.shield = 1; else if (k === 'magnet') p.magnet = 5;
  else if (k === 'banana' || k === 'gift') for (const a of [-0.7, 0.7]) S.traps.push({ k, x: p.x - p.fx * 1.6 + p.fz * a, z: p.z - p.fz * 1.6 - p.fx * a, by: p.i, t: 0 });
  else if (k === 'snow' && near) S.shots.push({ k: 'ice', x: p.x, z: p.z, vx: 0, vz: 0, to: near.i, by: p.i, t: 2.2 });
  else if (k === 'tornado') S.shots.push({ k, x: p.x, z: p.z, vx: p.fx * 8, vz: p.fz * 8, by: p.i, t: 3.4, hit: [p.i] });
  else if (k === 'cloud') rest.forEach((q) => hit(S, q, 'slow', p.i));
  else if (k === 'swap' && rest.length) { const q = rest[Math.floor(S.rand() * rest.length)]; [p.x, p.z, q.x, q.z] = [q.x, q.z, p.x, p.z]; p.safe = q.safe = 0.8; S.ev.push({ k: 'swap', i: p.i, by: q.i }); }
}
const point = (S, i, n = 1) => { if (i >= 0 && S.p[i]) { S.p[i].n += n; S.ev.push({ k: 'point', i }); } };
// inp[i] = { x, z: -1~1 움직이는 쪽, tap: 이번에 누름 }
export function stepBattle(S, inp, dt) {
  S.ev.length = 0; if (S.wait || S.over) return S.ev; S.t += dt; const d = S.g.duel, R = isle(S.t);
  for (const p of S.p) {
    const c = inp[p.i] || {}; for (const k of ['boost', 'star', 'slow', 'safe', 'magnet', 'cd', 'dash']) p[k] = Math.max(0, p[k] - dt);
    if (p.out > 0) { p.out -= dt; p.y -= 14 * dt; if (p.out <= 0) { const q = free(S); Object.assign(p, { x: q.x * 0.4, z: q.z * 0.4, y: 0, vx: 0, vz: 0, out: 0, safe: 1.6, stun: 0, how: '' }); S.ev.push({ k: 'back', i: p.i }); } continue; }
    if (p.stun > 0) { p.stun -= dt; if (p.stun <= 0) { p.stun = 0; p.how = ''; } }
    let x = c.x || 0, z = c.z || 0; const m = Math.hypot(x, z); if (m > 1) { x /= m; z /= m; } if (m > 0.2 && p.stun <= 0) { p.fx = x / Math.min(1, m); p.fz = z / Math.min(1, m); const q = Math.hypot(p.fx, p.fz); p.fx /= q; p.fz /= q; }
    if (c.tap && p.cd <= 0 && p.stun <= 0) {
      if (d === 'snow') { p.cd = 0.5; const to = S.p.filter((q) => q !== p && q.out <= 0).map((q) => { const l = dist(p, q) || 1, dx = (q.x - p.x) / l, dz = (q.z - p.z) / l; return { l, dx, dz, a: dx * p.fx + dz * p.fz }; }).filter((q) => q.a > 0.72 && q.l < 13).sort((a, b) => a.l - b.l)[0], fx = to ? to.dx : p.fx, fz = to ? to.dz : p.fz; S.shots.push({ k: 'ball', x: p.x + fx, z: p.z + fz, vx: fx * 17, vz: fz * 17, by: p.i, t: 0.95 }); S.ev.push({ k: 'throw', i: p.i }); }
      else { p.cd = 1; p.dash = 0.24; S.ev.push({ k: 'dash', i: p.i }); }
    }
    const v = p.stun > 0 ? 0 : S.v * (p.boost > 0 ? 1.5 : 1) * (p.star > 0 ? 1.2 : 1) * (p.slow > 0 ? 0.5 : 1), g = p.dash > 0 ? 40 : p.stun > 0 ? (d === 'push' ? 2.4 : 4) : d === 'push' ? 5 : 11, wx = p.dash > 0 ? p.fx * 21 : x * v, wz = p.dash > 0 ? p.fz * 21 : z * v;
    p.vx += (wx - p.vx) * Math.min(1, g * dt); p.vz += (wz - p.vz) * Math.min(1, g * dt); p.x += p.vx * dt; p.z += p.vz * dt;
    if (d === 'push') { if (Math.hypot(p.x, p.z) > R + 0.25) { p.out = 1.5; p.y = 0; S.ev.push({ k: 'fall', i: p.i, by: S.t - p.lastT < 3 ? p.last : -1 }); if (S.t - p.lastT < 3 && p.last !== p.i) point(S, p.last); p.last = -1; } } else { p.x = cl(p.x, HX - 0.7); p.z = cl(p.z, HZ - 0.7); }
    for (const w of S.walls) { const l = dist(p, w), k = w.r + 0.7; if (l < k && l > 0) { p.x = w.x + (p.x - w.x) / l * k; p.z = w.z + (p.z - w.z) / l * k; } }
    for (const q of S.picks) if (!q.off && dist(p, q) < 1.35) { q.off = true; pick(S, p, q.k); }
    for (const q of S.traps) { if (!q.off && !(q.by === p.i && q.t < 1) && dist(p, q) < 1.1) { q.off = true; hit(S, p, 'spin', q.by); } }
    if (d === 'coin') for (const q of S.coins) { if (q.off || q.t > 0) continue; const l = dist(p, q); if (p.magnet > 0 && l < 5.5) { q.x += (p.x - q.x) / l * 11 * dt; q.z += (p.z - q.z) / l * 11 * dt; } if (l < 1.15) { q.off = true; p.n += q.big ? 3 : 1; S.ev.push({ k: 'coin', i: p.i, big: q.big, x: q.x, z: q.z }); } }
  }
  for (let i = 0; i < S.p.length; i++) for (let j = i + 1; j < S.p.length; j++) { const a = S.p[i], b = S.p[j], l = dist(a, b) || 0.01; if (l > 1.5 || a.out > 0 || b.out > 0) continue; const nx = (b.x - a.x) / l, nz = (b.z - a.z) / l, k = (1.5 - l) / 2; a.x -= nx * k; a.z -= nz * k; b.x += nx * k; b.z += nz * k; const A = a.dash > 0 || a.star > 0, B = b.dash > 0 || b.star > 0; if (d !== 'snow') { if (A && !(b.star > 0)) { if (hit(S, b, 'bump', a.i, [nx, nz])) a.dash = 0; } if (B && !(a.star > 0)) { if (hit(S, a, 'bump', b.i, [-nx, -nz])) b.dash = 0; } } if (d === 'push' && p2(a, b)) { a.vx -= nx * 2; a.vz -= nz * 2; b.vx += nx * 2; b.vz += nz * 2; if (S.t - a.lastT > 1) { a.last = b.i; a.lastT = S.t; } if (S.t - b.lastT > 1) { b.last = a.i; b.lastT = S.t; } } }
  for (const q of S.shots) {
    q.t -= dt; const to = S.p[q.to]; if (q.k === 'ice' && to) { const l = dist(q, to) || 1; q.vx = (to.x - q.x) / l * 15; q.vz = (to.z - q.z) / l * 15; } if (q.k === 'tornado') { const lim = d === 'push' ? R : HX; if (Math.abs(q.x) > lim - 1) q.vx = -Math.sign(q.x) * Math.abs(q.vx || 5); if (Math.abs(q.z) > (d === 'push' ? R : HZ) - 1) q.vz = -Math.sign(q.z) * Math.abs(q.vz || 5); }
    q.x += q.vx * dt; q.z += q.vz * dt; if (q.k === 'ball' && S.walls.some((w) => dist(w, q) < w.r + 0.2)) { q.off = true; S.ev.push({ k: 'puff', x: q.x, z: q.z }); continue; }
    for (const p of S.p) { if (q.off || p.i === q.by || q.hit?.includes(p.i) || p.out > 0 || dist(p, q) > (q.k === 'tornado' ? 1.7 : 1.05)) continue; const l = Math.hypot(q.vx, q.vz) || 1, done = hit(S, p, q.k === 'tornado' ? 'spin' : 'ice', q.by, d === 'push' ? [q.vx / l * 0.6, q.vz / l * 0.6] : null); if (done && d === 'snow') point(S, q.by); if (q.k === 'tornado') q.hit.push(p.i); else q.off = true; }
    if (q.t <= 0) q.off = true;
  }
  for (const q of S.coins) if (q.t > 0) { q.t -= dt; q.x = cl(q.x + q.vx * dt, HX - 1); q.z = cl(q.z + q.vz * dt, HZ - 1); }
  for (const q of S.traps) q.t += dt; for (const k of ['shots', 'traps', 'coins', 'picks']) S[k] = S[k].filter((q) => !q.off && !(d === 'push' && (k === 'traps' || k === 'picks') && Math.hypot(q.x, q.z) > R));
  while (d === 'coin' && S.coins.length < 14) coin(S);
  S.pickT -= dt; if (S.pickT <= 0) { S.pickT = 3.4 + S.rand() * 1.6; if (S.picks.length < 3) { S.picks.push({ ...free(S), k: S.g.items[Math.floor(S.rand() * S.g.items.length)] }); S.ev.push({ k: 'drop' }); } }
  if (S.t >= TIME) S.over = true; return S.ev;
}
const p2 = (a, b) => a.stun <= 0 && b.stun <= 0 && a.dash <= 0 && b.dash <= 0;
export function battleBot(S, p, m, dt) {
  const sk = { easy: 0.5, normal: 0.75, hard: 1 }[S.g.level], c = { x: 0, z: 0 }, d = S.g.duel; if (p.out > 0) return c;
  m.re = (m.re ?? 0) - dt; if (m.re <= 0 || !m.to) { m.re = 0.35 + S.rand() * 0.5; const foes = S.p.filter((q) => q !== p && q.out <= 0).sort((a, b) => dist(a, p) - dist(b, p)); m.foe = foes[S.rand() < 0.75 ? 0 : foes.length - 1]; const it = S.picks[0]; m.to = it && S.rand() < 0.5 ? it : d === 'coin' ? [...S.coins].sort((a, b) => dist(a, p) - dist(b, p))[0] : d === 'snow' ? free(S) : m.foe || { x: 0, z: 0 }; }
  const to = m.to || { x: 0, z: 0 }; let x = to.x - p.x, z = to.z - p.z; const l = Math.hypot(x, z) || 1; x /= l; z /= l;
  if (d === 'push') { const q = Math.hypot(p.x, p.z), e = q / isle(S.t); if (e > 0.72) { x = x * 0.3 - p.x / q; z = z * 0.3 - p.z / q; } } for (const t of S.traps) if (dist(t, p) < 2.2 && S.rand() < sk) { x += (p.x - t.x); z += (p.z - t.z); }
  const k = Math.hypot(x, z) || 1; c.x = x / k * (0.7 + sk * 0.3); c.z = z / k * (0.7 + sk * 0.3); m.a = (m.a ?? 1) - dt;
  if (m.foe && m.a <= 0 && m.foe.out <= 0) { const f = dist(m.foe, p); if (d === 'snow' ? f < 11 : f < 3.6) { c.x = (m.foe.x - p.x) / f; c.z = (m.foe.z - p.z) / f; if (d !== 'push' || Math.hypot(p.x, p.z) < isle(S.t) * 0.8) c.tap = true; m.a = 0.7 + (1 - sk) * 1.6 + S.rand() * 0.9; } else m.a = 0.2; }
  return c;
}
