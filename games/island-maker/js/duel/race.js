// 🏁 경주 계산(그림 없이): z 앞으로 간 거리 · x 옆 자리 · y 높이. 4명까지 함께 달려요
import { rng, SELF, GHOST_STEP, packGhost } from './kinds.js';
export const W = 6.2, GAP = 26;                       // 길 반쪽 너비 · 맨 앞과 맨 뒤 사이(한 화면에 다 보이게)
const TYPE = { car: { v: 21, turn: 10, grip: 11, L: 980 }, sled: { v: 22, turn: 11, grip: 2.6, L: 1030 }, run: { v: 11.5, turn: 7.5, grip: 14, L: 500 }, boat: { v: 18, turn: 10, grip: 3.4, L: 850 }, sky: { v: 20, turn: 10, grip: 5, L: 930 }, stone: { v: 11, turn: 7.5, grip: 14, L: 460 }, tap: { v: 13, L: 380, lane: 1 }, freeze: { v: 10.5, L: 125, lane: 1 } };
const LV = { easy: [0.88, 0.7], normal: [1, 1], hard: [1.13, 1.35] };   // 빠르기 · 방해물 수
const JUMP = { run: [8.4, 24], stone: [9.4, 24] };
export const typeOf = (g) => TYPE[g.duel];
export const laneX = (i, n) => (n === 1 ? 0 : (i / (n - 1) - 0.5) * Math.min(9.6, (n - 1) * 3.4));

export function makeTrack(g) {
  const T = TYPE[g.duel], r = rng(g.seed * 31 + Object.keys(TYPE).indexOf(g.duel) + 1), L = T.L, many = LV[g.level][1], box = [], obs = [], pad = [], pit = [];
  const spot = () => (r() * 2 - 1) * (W - 1.6);
  const every = T.v * 3.4; for (let z = T.v * 3; z < L - T.v * 1.5; z += every * (T.lane ? 1.35 : 1)) box.push({ z, id: box.length });
  const S = 30; let last = '';
  if (!T.lane) for (let z = 46; z < L - 26; z += S / Math.sqrt(many)) {
    const kinds = { car: ['cone', 'cone', 'pad', 'puddle'], sled: ['ramp', 'tree', 'tree', 'drift'], run: ['hurdle', 'hurdle', 'cone', 'pad'], boat: ['log', 'log', 'whirl', 'pad'], sky: ['ring', 'ring', 'storm', 'bird'], stone: ['pit', 'pit', 'stump'] }[g.duel];
    let k = kinds[Math.floor(r() * kinds.length)]; if (k === last && k !== 'pit' && r() < 0.6) k = kinds[Math.floor(r() * kinds.length)]; last = k;
    if (box.some((b) => Math.abs(b.z - z) < 7)) z += 8; if (z > L - 26) break;
    if (k === 'pad' || k === 'ramp') { const x = spot(); pad.push({ z, x, k }); if (r() < 0.4) pad.push({ z, x: x > 0 ? x - 6 : x + 6, k }); }
    else if (k === 'ring') { let x = spot() * 0.7, y = 1.6 + r() * 4; for (let i = 0; i < 2; i++) { pad.push({ z: z + i * 11, x, y, k }); x = Math.max(-4, Math.min(4, x + (r() - 0.5) * 4)); y = Math.max(1.4, Math.min(6, y + (r() - 0.5) * 3)); } }
    else if (k === 'hurdle') obs.push({ z, x: 0, k, r: 99 });
    else if (k === 'pit') { const len = 4.2 + r() * 1.6, side = r() < 0.5 ? -1 : 1; pit.push({ z0: z, z1: z + len, bx: side * (W - 1.5), bw: 1.5 }); }
    else { const n = k === 'cone' || k === 'tree' || k === 'log' ? 2 + (r() < many - 0.6 ? 1 : 0) : 1 + (r() < many - 0.5 ? 1 : 0), used = []; for (let i = 0; i < n; i++) { let x, c = 0; do { x = spot(); } while (used.some((u) => Math.abs(u - x) < 3.2) && ++c < 20); if (c >= 20) continue; used.push(x); obs.push({ z: z + r() * 5, x, k, y: k === 'bird' || k === 'storm' ? 1.4 + r() * 4.6 : 0, r: { cone: 0.9, puddle: 1.5, tree: 1, drift: 1.8, log: 1.2, whirl: 1.4, storm: 1.7, bird: 1.1, stump: 1 }[k] }); } }
  }
  return { L, box, obs, pad, pit };
}
export function setupRace(g, n, { solo = false, seed = 1 } = {}) {
  const T = TYPE[g.duel], S = { g, T, tr: makeTrack(g), t: 0, wait: true, solo, rand: rng(seed + 3), ev: [], traps: [], shots: [], over: false, first: 0, look: { on: 0, t: 2.2, say: 0 }, items: solo ? SELF : g.items, rec: [], recT: 0 };
  S.p = Array.from({ length: n }, (_, i) => ({ i, x: laneX(i, n), z: 0, y: g.duel === 'sky' ? 3 : 0, vx: 0, vy: 0, v: 0, item: '', boost: 0, star: 0, slow: 0, stun: 0, how: '', shield: 0, magnet: 0, safe: 0, foot: '', done: 0, got: new Set(), hits: 0 }));
  S.v = T.v * LV[g.level][0]; return S;
}
export const ranks = (S) => [...S.p].sort((a, b) => (a.done && b.done ? a.done - b.done : a.done ? -1 : b.done ? 1 : b.z - a.z) || a.i - b.i);
const ahead = (S, p) => S.p.filter((q) => q !== p && !q.done && q.z > p.z).sort((a, b) => a.z - b.z)[0];

export function hit(S, p, how, by) {   // 막았으면 false
  if (p.done || p.safe > 0) return false;
  if (p.star > 0) { S.ev.push({ k: 'block', i: p.i }); return false; }
  if (p.shield) { p.shield = 0; p.safe = 0.8; S.ev.push({ k: 'block', i: p.i }); return false; }
  if (how === 'slow') p.slow = Math.max(p.slow, 2.6); else { p.stun = how === 'ice' ? 1.2 : how === 'splash' ? 0.8 : how === 'trip' ? 0.45 : 0.95; p.how = how; p.safe = p.stun + 1.3; p.boost = 0; p.v *= 0.35; }
  p.hits++; S.ev.push({ k: how, i: p.i, by }); return true;
}
function useItem(S, p) {
  const k = p.item; if (!k || p.stun > 0) return; p.item = ''; const q = ahead(S, p), rest = S.p.filter((o) => o !== p && !o.done);
  S.ev.push({ k: 'use', i: p.i, item: k });
  if (k === 'rocket') p.boost = 2.2; else if (k === 'star') { p.star = 4; p.slow = 0; } else if (k === 'shield') p.shield = 1; else if (k === 'magnet') p.magnet = 2.6;
  else if (k === 'banana' || k === 'gift') { const near = S.T.lane ? rest.filter((o) => o.z <= p.z).sort((a, b) => b.z - a.z)[0] : null; S.traps.push({ k, x: near ? near.x : p.x, y: p.y, z: p.z - 2.2, by: p.i, t: 0 }); }
  else if (k === 'snow') S.shots.push({ k, x: p.x, y: p.y, z: p.z + 1.5, to: q ? q.i : -1, by: p.i, t: 2.4 });
  else if (k === 'tornado') S.shots.push({ k, x: p.x, y: p.y, z: p.z + 2, x0: p.x, by: p.i, t: 3, hit: [p.i] });
  else if (k === 'cloud') { const l = rest.filter((o) => o.z > p.z); (l.length ? l : rest).forEach((o) => hit(S, o, 'slow', p.i)); }
  else if (k === 'swap' && q) { for (const f of S.T.lane ? ['z'] : ['z', 'x', 'y']) [p[f], q[f]] = [q[f], p[f]]; p.safe = q.safe = Math.max(1, p.safe, q.safe); [p.got, q.got] = [q.got, p.got]; S.ev.push({ k: 'swap', i: p.i, by: q.i }); }
}
function draw(S, p) {   // 뒤에 있을수록 따라잡는 아이템이 잘 나와요
  const rk = S.p.length > 1 ? S.p.filter((q) => q.z > p.z).length / (S.p.length - 1) : 0.5, w = { rocket: 0.5 + rk * 1.6, star: 0.3 + rk, swap: rk > 0 ? 0.3 + rk : 0, magnet: rk > 0 ? 0.6 + rk * 0.6 : 0, snow: rk > 0 ? 1 : 0.25, cloud: rk > 0 ? 0.8 : 0.1, tornado: rk > 0 ? 0.8 : 0.1, banana: 1.5 - rk, gift: 1.4 - rk, shield: 1.4 - rk * 0.6 };
  const l = S.items.map((k) => [k, w[k] || 0.05]); let v = S.rand() * l.reduce((s, x) => s + x[1], 0); for (const [k, q] of l) if ((v -= q) <= 0) return k; return l[0][0];
}
// inp[i] = { l, r, a: 누르고 있음, tap: 이번에 새로 누름, L, R: 이번에 누른 발, item: 이번에 누름 }
export function stepRace(S, inp, dt) {
  S.ev.length = 0; if (S.wait || S.over) return S.ev; S.t += dt; const { T, tr, g } = S, L = tr.L, live = S.p.filter((p) => !p.done), top = Math.max(...S.p.map((p) => Math.min(L, p.z)));
  if (g.duel === 'freeze') { const k = S.look; k.t -= dt; if (k.on === 0 && k.t <= 0) { k.on = 1; k.t = 0.55; S.ev.push({ k: 'turn' }); } else if (k.on === 1 && k.t <= 0) { k.on = 2; k.t = 1.3 + S.rand() * 0.9; S.ev.push({ k: 'look' }); } else if (k.on === 2 && k.t <= 0) { k.on = 0; k.t = k.len = 1.7 + S.rand() * 2.2; S.ev.push({ k: 'sing' }); } }
  for (const p of S.p) {
    const c = inp[p.i] || {}; for (const k of ['boost', 'star', 'slow', 'safe', 'magnet']) p[k] = Math.max(0, p[k] - dt);
    if (p.done) { p.v = Math.max(4, p.v - 9 * dt); p.z = Math.min(L + 13 - ranks(S).indexOf(p) * 2.2, p.z + p.v * dt); p.y = g.duel === 'sky' ? Math.max(1, p.y - dt * 2) : 0; continue; }
    if (p.stun > 0) { p.stun -= dt; if (p.stun <= 0) { p.stun = 0; p.how = ''; } } const ok = p.stun <= 0; if (c.item) useItem(S, p);
    // 빠르기
    const behind = Math.max(0, top - p.z), mul = (p.boost > 0 ? 1.55 : 1) * (p.star > 0 ? 1.28 : 1) * (p.slow > 0 ? 0.55 : 1) * (p.magnet > 0 && ahead(S, p) ? 1.35 : 1) * (1 + Math.min(0.14, behind * 0.007));
    if (g.duel === 'tap') { let hitFoot = 0; for (const f of ['L', 'R']) if (c[f] && f !== p.foot) { p.foot = f; hitFoot++; } if (ok && hitFoot) p.v = Math.min(S.v * 1.25, p.v + S.v * 0.17 * hitFoot); p.v *= Math.exp(-(ok ? 1.15 : 5) * dt); p.z += p.v * mul * dt; }
    else if (g.duel === 'freeze') { const go = ok && c.a; p.v = go ? Math.min(S.v, p.v + S.v * 3.2 * dt) : Math.max(0, p.v - S.v * 5.5 * dt); p.z += p.v * mul * dt; if (S.look.on === 2 && p.v > 0.8 && p.star <= 0 && p.safe <= 0) { if (p.shield) { p.shield = 0; p.safe = 1.2; S.ev.push({ k: 'block', i: p.i }); } else { p.z = Math.max(0, p.z - 10); p.v = 0; p.stun = 0.9; p.how = 'caught'; p.safe = 1.2; p.hits++; S.ev.push({ k: 'caught', i: p.i }); } } }
    else { p.v += (S.v * (ok ? 1 : 0.22) - p.v) * Math.min(1, dt * (ok ? 1.9 : 6)); p.z += p.v * mul * dt; const want = ok ? ((c.r ? 1 : 0) - (c.l ? 1 : 0)) * T.turn : 0; p.vx += (want - p.vx) * Math.min(1, dt * T.grip); if (g.duel === 'boat') p.x += Math.sin(p.z / 34 + g.seed) * 3.1 * dt; p.x += p.vx * dt; if (Math.abs(p.x) > W - 0.8) { p.x = Math.sign(p.x) * (W - 0.8); p.vx *= -0.25; } }
    if (p.z < top - GAP) p.z = top - GAP;   // 너무 멀어지면 바람이 밀어 줘요
    // 높이
    if (g.duel === 'sky') { p.vy += ((ok && c.a ? 6.2 : -4.6) - p.vy) * Math.min(1, dt * 3.4); p.y = Math.max(0.6, Math.min(7.2, p.y + p.vy * dt)); if (p.y <= 0.6 || p.y >= 7.2) p.vy = 0; }
    else { const J = JUMP[g.duel]; if (J && ok && c.a && p.y <= 0 && !p.held) { p.vy = J[0]; p.y = 0.01; p.held = true; S.ev.push({ k: 'jump', i: p.i }); } if (!c.a) p.held = false; if (p.y > 0) { p.vy -= (J ? J[1] : 20) * dt; p.y = Math.max(0, p.y + p.vy * dt); if (p.y <= 0) { p.vy = 0; S.ev.push({ k: 'land', i: p.i }); } } }
    // 길 위의 것
    for (const b of tr.box) if (!p.got.has(b.id) && Math.abs(p.z - b.z) < 1.4) { p.got.add(b.id); if (!p.item) { p.item = draw(S, p); S.ev.push({ k: 'box', i: p.i, id: b.id, item: p.item }); } }
    for (const q of tr.pad) if (Math.abs(p.z - q.z) < 1.5 && Math.abs(p.x - q.x) < (q.k === 'ring' ? 1.9 : 1.8) && (q.k === 'ring' ? Math.abs(p.y - q.y) < 1.9 : p.y < 0.6) && p.pad !== q) { p.pad = q; p.boost = Math.max(p.boost, q.k === 'ramp' ? 1.1 : 0.95); if (q.k === 'ramp') { p.vy = 8.5; p.y = 0.05; } S.ev.push({ k: 'pad', i: p.i, how: q.k }); }
    if (ok) for (const o of tr.obs) { if (Math.abs(p.z - o.z) > 1.1 || p.lastO === o) continue; if (o.k === 'hurdle') { if (p.y < 0.75) { p.lastO = o; hit(S, p, 'trip'); } } else if (Math.abs(p.x - o.x) < o.r + 0.45 && Math.abs(p.y - (o.y || 0)) < (o.y ? 1.5 : 1)) { p.lastO = o; if (o.k === 'puddle' || o.k === 'drift') { if (p.star <= 0) { p.slow = Math.max(p.slow, 1); S.ev.push({ k: 'puddle', i: p.i }); } } else hit(S, p, o.k === 'whirl' || o.k === 'storm' ? 'spin' : 'trip'); } }
    for (const q of tr.pit) if (p.y <= 0 && p.z > q.z0 + 0.3 && p.z < q.z1 - 0.2 && Math.abs(p.x - q.bx) > q.bw) { p.z = q.z1 + 0.3; p.v = 0; p.vy = 0; p.stun = 1; p.how = 'splash'; p.safe = 2; p.hits++; S.ev.push({ k: 'splash', i: p.i }); }
    if (p.z >= L) { p.done = Math.max(0.01, S.t - (p.z - L) / Math.max(1, p.v * mul)); p.item = ''; p.stun = 0; p.how = ''; if (!S.first) S.first = S.t; S.ev.push({ k: 'goal', i: p.i, place: S.p.filter((q) => q.done).length }); }
  }
  // 서로 부딪치면 살짝 밀려요
  if (!T.lane) for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) { const a = live[i], b = live[j], dx = b.x - a.x; if (Math.abs(b.z - a.z) < 1.7 && Math.abs(dx) < 1.5 && Math.abs(a.y - b.y) < 1.4) { const s = dx < 0 ? -1 : 1, f = (1.5 - Math.abs(dx)) * 5; a.vx -= s * f; b.vx += s * f; } }
  for (const q of S.traps) { q.t += dt; for (const p of live) if (!q.off && !(p.i === q.by && q.t < 1) && Math.abs(p.z - q.z) < 1.2 && Math.abs(p.x - q.x) < 1.35 && Math.abs(p.y - q.y) < 1.4 && !p.done) { q.off = true; hit(S, p, 'spin', q.by); } } S.traps = S.traps.filter((q) => !q.off && q.z > top - GAP - 30);
  for (const q of S.shots) {
    q.t -= dt; q.z += S.v * (q.k === 'snow' ? 2.3 : 1.7) * dt; const to = S.p[q.to]; if (q.k === 'snow' && to && !to.done) { q.x += (to.x - q.x) * Math.min(1, dt * 5); q.y += (to.y - q.y) * Math.min(1, dt * 5); } if (q.k === 'tornado') q.x = Math.max(-W + 1, Math.min(W - 1, q.x0 + Math.sin(q.t * 5) * 4.4));
    for (const p of live) { if (p.i === q.by || p.done || q.off || q.hit?.includes(p.i)) continue; if (Math.abs(p.z - q.z) < 1.7 && (Math.abs(p.x - q.x) < 1.9 || (S.T.lane && q.k === 'tornado')) && Math.abs(p.y - q.y) < 2.2) { hit(S, p, q.k === 'snow' ? 'ice' : 'spin', q.by); if (q.k === 'snow') q.off = true; else q.hit.push(p.i); } }
    if (q.t <= 0) q.off = true;
  } S.shots = S.shots.filter((q) => !q.off);
  if (S.solo) { S.recT -= dt; if (S.recT <= 0 && !S.p[0].done) { S.recT += GHOST_STEP; S.rec.push([S.p[0].z, S.p[0].x, S.p[0].y]); } }
  if (S.p.every((p) => p.done) || (S.first && S.t - S.first > 14) || S.t > 170) S.over = true;
  return S.ev;
}
export const ghostOf = (S) => packGhost([...S.rec, [S.tr.L, S.p[0].x, S.p[0].y]], W);
export function ghostAt(pts, time, total) { const n = pts.length - 1, q = time / GHOST_STEP, i = Math.floor(q); if (i >= n) return pts[n]; const f = i === n - 1 ? Math.min(1, (time - i * GHOST_STEP) / Math.max(0.02, total - i * GHOST_STEP)) : q - i, a = pts[i], b = pts[i + 1]; return [0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * f); }

// 🤖 연습 상대: 어려울수록 재빨라요
export function raceBot(S, p, m, dt) {
  const g = S.g, sk = { easy: 0.55, normal: 0.75, hard: 0.95 }[g.level], c = {}, tr = S.tr; if (p.done) return c;
  m.it = p.item ? (m.it ?? 0.6 + S.rand() * 2.2) - dt : undefined; if (p.item && m.it <= 0) c.item = true;
  if (g.duel === 'tap') { m.f = (m.f ?? 0) - dt; if (m.f <= 0) { m.f = 0.27 - sk * 0.12 + S.rand() * 0.05; m.s = m.s === 'L' ? 'R' : 'L'; c[m.s] = true; } return c; }
  if (g.duel === 'freeze') { if (S.look.on !== m.on) { m.on = S.look.on; m.r = m.on === 0 ? 0.2 + S.rand() * 0.5 : 0.1 + S.rand() * (0.75 - sk * 0.4); } m.r -= dt; const go = m.on === 0 ? m.r <= 0 : m.r > 0; c.a = go; return c; }
  m.re = (m.re ?? 0) - dt; const see = S.v * 1.05;
  if (m.re <= 0) { m.re = 0.16 + (1 - sk) * 0.25; const next = tr.pad.find((q) => q.z > p.z + 2 && q.z < p.z + see * 1.6); m.x = next && S.rand() < sk + 0.2 ? next.x : m.x ?? p.x; m.y = next && next.k === 'ring' ? next.y : 3;
    for (const o of [...tr.obs.filter((q) => q.k !== 'hurdle'), ...S.traps]) if (o.z > p.z && o.z < p.z + see && Math.abs(o.x - m.x) < (o.r || 1) + 1.2 && (!o.y || Math.abs(o.y - p.y) < 2.2) && S.rand() < sk) m.x = o.x > 0 ? o.x - (o.r || 1) - 1.7 : o.x + (o.r || 1) + 1.7; }
  if (Math.abs(m.x - p.x) > 0.5) c[m.x < p.x ? 'l' : 'r'] = true;
  if (g.duel === 'sky') c.a = p.y < m.y;
  if (JUMP[g.duel]) { const h = tr.obs.find((q) => q.k === 'hurdle' && q.z > p.z && q !== m.no) || null, w = tr.pit.find((q) => q.z0 > p.z - 0.5 && q !== m.no); for (const [o, z, lead] of [[h, h?.z, 2.2], [w, w?.z0, 0.9]]) if (o && z - p.z < lead + 0.4 && z - p.z > -0.4) { if (S.rand() < (1 - sk) * 0.16) m.no = o; else c.a = true; } }
  return c;
}
