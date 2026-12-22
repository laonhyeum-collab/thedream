// ⚙️ 조립 게임 엔진: 움직임 × 이기는 법 × 방해꾼을 짜 맞춰 한 걸음씩 계산해요(그리기 없음).
// setup(g) → 상태 S · step(S, 입력, dt) → S 를 바꿔요. 무작위도 S.rng 로만 해서 똑같이 다시 돌릴 수 있어요.
export const VW = 800, VH = 480, GY = 420;   // 화면 크기 · 옆에서 보는 판의 땅 높이
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function rnd(S, a = 0, b = 1) { S.rng = (S.rng + 0x6d2b79f5) | 0; let t = Math.imul(S.rng ^ (S.rng >>> 15), 1 | S.rng); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return a + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (b - a); }
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const LV = { easy: { k: 0.72, n: 0, lives: 5 }, normal: { k: 1, n: 1, lives: 4 }, hard: { k: 1.25, n: 2, lives: 3 } };
const topView = (m) => m === 'walk' || m === 'drive';
const inRect = (x, y, r, pad = 0) => x > r.x - pad && x < r.x + r.w + pad && y > r.y - pad && y < r.y + r.h + pad;

export function setup(g) {
  const L = LV[g.level], top = topView(g.move), sc = g.twist.includes('giant') ? 1.45 : g.twist.includes('tiny') ? 0.66 : 1;
  const S = {
    g, top, sc, t: 0, k: L.k, n: L.n, lives: L.lives, maxLives: L.lives, rng: (g.seed + 1) * 7919, done: null, ev: [],
    w: g.goal === 'reach' && g.move !== 'run' ? (g.move === 'drive' ? 3600 : 2800) : g.move === 'jump' ? 1200 : VW,
    hw: 17 * sc, hh: (top ? 17 : 28) * sc,
    solids: [], plats: [], pits: [], foes: [], shots: [], balls: [], items: [], friends: [], home: null, flag: null, star: null,
    got: 0, need: 0, spawn: 1, cool: 0, starT: 5, scroll: 0, safe: 1.2, haz: 1.2, itemT: 1,
  };
  S.h = { x: 80, y: top ? VH / 2 : GY - S.hh, vx: 0, vy: 0, fx: 1, fy: 0, ground: true, jumps: 0, inv: 0, star: 0, ang: 0, carry: false, held: false };
  if (g.move === 'run') S.h.x = 180;
  if (g.move === 'shoot') S.h.x = VW / 2;
  build(S);
  const N = { collect: [10, 14, 18], survive: [25, 30, 40], hit: [6, 9, 12], deliver: [4, 5, 6], rescue: [3, 4, 5], reach: [1, 1, 1] }[g.goal][L.n];
  S.need = N;
  if (g.goal === 'reach') { S.flag = { x: S.w - 70, y: top ? VH / 2 : GY - 36 }; if (g.move === 'run') { S.far = [5000, 6000, 7000][L.n]; S.flag = null; } }
  if (g.goal === 'collect' && g.move !== 'run' && g.move !== 'shoot') for (let i = 0; i < N; i++) S.items.push({ ...spot(S, 90), a: i });
  if (g.goal === 'deliver') { S.home = homeSpot(S); S.items.push(spot(S, 150)); }
  if (g.goal === 'rescue' && g.move !== 'shoot') { S.home = top || g.move === 'fly' ? { x: 60, y: top ? VH / 2 : GY - 30 } : { x: 60, y: GY - 30 }; for (let i = 0; i < N; i++) S.friends.push({ ...spot(S, 170), st: 'wait', i }); }
  placeFoes(S);
  return S;
}

// ─────────── 판: 장소와 판 모양(seed)에 따라 나무·책상·발판·구덩이 ───────────
function build(S) {
  const { g } = S, many = g.place === '숲' ? 7 : g.place === '교실' ? 6 : 3, scale = S.w / VW;
  if (S.top) {
    const cells = [];
    for (let c = 1; c < Math.floor(S.w / 160); c++) for (let r = 0; r < 3; r++) if (!(S.g.goal === 'reach' && c === Math.floor(S.w / 160) - 1 && r === 1)) cells.push([c, r]);
    for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(rnd(S, 0, i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
    for (const [c, r] of cells.slice(0, Math.round(many * scale))) S.solids.push({ x: c * 160 + 52 + rnd(S, -8, 8), y: r * 160 + 52 + rnd(S, -8, 8), w: 56, h: 52 });
    return;
  }
  if (g.move === 'jump') {
    // 아래에서 뛰어 올라갈 수 있는 발판(한 층 90), 층마다 엇갈리게
    for (let x = 170; x < S.w - 220; x += 250) {
      const o = rnd(S, -30, 30); S.plats.push({ x: x + o, y: GY - 90, w: 150 });
      if (rnd(S) < 0.75) S.plats.push({ x: x + 110 + rnd(S, -20, 20), y: GY - 180, w: 130 });
      if (rnd(S) < 0.4) S.plats.push({ x: x + 10 + rnd(S, -20, 20), y: GY - 270, w: 120 });
    }
    if (g.goal === 'reach') for (let i = 0; i < 4; i++) S.pits.push({ x: 430 + i * 560 + rnd(S, -50, 50), w: 100 });
    if (many > 3) for (let x = 330; x < S.w - 200; x += many > 6 ? 330 : 400) { const b = { x: x + rnd(S, -30, 30), y: GY - 48, w: 50, h: 48 }; if (!S.pits.some((p) => b.x < p.x + p.w + 60 && b.x + b.w > p.x - 60)) S.solids.push(b); }
  }
  if (g.move === 'fly') for (let i = 0; i < Math.round((many > 3 ? 3 : 1) * scale); i++) { const h = rnd(S, 90, 190); S.solids.push({ x: 230 + i * (many > 3 ? 210 : 420) + rnd(S, -30, 30), y: GY - h, w: 52, h }); }
}
const free = (S, x, y, pad) => !S.solids.some((r) => inRect(x, y, r, pad)) && !S.pits.some((p) => x > p.x - 40 && x < p.x + p.w + 40);
// 닿을 수 있는 빈자리
function spot(S, far = 0) {
  let q = null;
  for (let i = 0; i < 80; i++) {
    if (S.g.move === 'jump') {
      if (S.plats.length && rnd(S) < 0.6) { const p = S.plats[Math.floor(rnd(S, 0, S.plats.length))]; q = { x: p.x + rnd(S, 25, p.w - 25), y: p.y - 26 }; } else q = { x: rnd(S, 60, S.w - 60), y: GY - 28 };
    } else if (S.g.move === 'fly') q = { x: rnd(S, 60, S.w - 60), y: rnd(S, 60, GY - 40) };
    else q = { x: rnd(S, 50, S.w - 50), y: rnd(S, 50, VH - 50) };
    if (free(S, q.x, q.y, 34) && dist(q, S.h) > far && !S.items.some((o) => dist(o, q) < 46) && !S.friends.some((o) => dist(o, q) < 60) && !(S.home && dist(S.home, q) < 90) && !(S.g.foe === 'throw' && S.foes.some((o) => dist(o, q) < 120))) return q;
  }
  return q;
}
function homeSpot(S) {
  if (S.top) return spot(S, 200);
  for (let i = 0; i < 60; i++) { const x = rnd(S, 70, S.w - 70); if (free(S, x, GY - 30, 50) && Math.abs(x - S.h.x) > 180 && !(S.g.foe === 'throw' && S.foes.some((o) => dist(o, { x, y: GY - 30 }) < 190))) return { x, y: GY - 30 }; }
  return { x: S.w - 70, y: GY - 30 };
}

// ─────────── 방해꾼 자리 ───────────
const R = 17;   // 방해꾼 몸 크기
function placeFoes(S) {
  const { move: m, foe: f } = S.g, many = Math.round((2 + S.n) * Math.min(2, S.w / VW));
  if (m === 'run') return;   // 달리기는 앞에서 하나씩 나와요
  const farSpot = () => { for (let i = 0; i < 60; i++) { const q = { x: rnd(S, 220, S.w - 40), y: S.top ? rnd(S, 50, VH - 50) : rnd(S, 60, GY - 60) }; if (free(S, q.x, q.y, 26) && dist(q, S.h) > 240) return q; } return { x: S.w - 60, y: 80 }; };
  if (f === 'patrol') for (let i = 0; i < many + (m === 'shoot' ? 2 : 0); i++) {
    if (m === 'shoot') { S.foes.push({ x: 120 + i * 130, y: 70 + (i % 2) * 60, vx: 90 + i * 8 }); continue; }
    if (m === 'jump') {
      const p = i % 2 ? S.plats[Math.floor(rnd(S, 0, S.plats.length))] : null;
      if (p) S.foes.push({ x: p.x + p.w / 2, y: p.y - R, vx: 55, a: p.x + 14, b: p.x + p.w - 14 });
      else { const x = 260 + ((i * 310) % (S.w - 340)); S.foes.push({ x, y: GY - R, vx: 75, a: x - 90, b: x + 110 }); }
    } else if (m === 'fly') { const x = 260 + ((i * 270) % (S.w - 300)); S.foes.push({ x, y: 70 + ((i * 97) % 300), vx: 95, a: x - 140, b: x + 140 }); } else if (i % 2) { const x = 240 + ((i * 230) % (S.w - 280)); S.foes.push({ x, y: VH / 2, vy: 110, vx: 0, a: 40, b: VH - 40, v: 1 }); } else { const x = 320 + ((i * 260) % (S.w - 380)); S.foes.push({ x, y: 80 + ((i * 130) % 330), vx: 115, a: x - 150, b: x + 170 }); }
  }
  if (f === 'chase') for (let i = 0; i < Math.min(2, 1 + S.n); i++) S.foes.push(m === 'shoot' ? { x: 150 + i * 220, y: 30 - i * 120 } : { ...farSpot() });
  if (f === 'bounce') for (let i = 0; i < Math.round((2 + S.n) * Math.min(1.7, S.w / VW)); i++) { const a = rnd(S, 0.5, 1.1) * (i % 2 ? 1 : -1), q = m === 'shoot' ? { x: 130 + i * 160, y: 80 } : farSpot(); S.foes.push({ ...q, vx: Math.cos(a) * 140 * (i % 2 ? 1 : -1), vy: Math.sin(a) * 140 }); }
  if (f === 'throw') for (let i = 0; i < Math.round((1 + S.n * 0.6) * Math.min(2, S.w / VW)); i++) {
    if (m === 'shoot') S.foes.push({ x: 200 + i * 220, y: 70, vx: 60, cd: 1 + i * 0.7 });
    else if (m === 'jump') { const ok = S.plats.filter((q) => q.x > 300 && ![...S.items, ...S.friends, ...S.foes, ...(S.home ? [S.home] : [])].some((o) => dist(o, { x: q.x + q.w / 2, y: q.y - R }) < 170)), p = ok[Math.floor(rnd(S, 0, ok.length))] || S.plats[S.plats.length - 1]; S.foes.push({ x: p.x + p.w / 2, y: p.y - R, cd: 1.4 + i * 0.8 }); } else S.foes.push({ ...farSpot(), cd: 1.4 + i * 0.8 });
  }
}

// ─────────── 한 걸음 ───────────
export function step(S, inp, dt) {
  if (S.done) return S;
  const { g, h } = S; S.ev.length = 0;
  S.t += dt; S.safe -= dt; h.inv -= dt; h.star -= dt; S.cool -= dt;
  const k = S.k * (g.twist.includes('fast') ? 1 + Math.min(1, S.t / 50) * 0.55 : 1);
  moveHero(S, inp, dt, k);
  if (g.move === 'run') runWorld(S, dt, k); else foesMove(S, dt, k);
  if (inp.fire && S.cool <= 0 && (g.goal === 'hit' || g.move === 'shoot')) {
    S.cool = 0.34; S.ev.push('shoot');
    const up = g.move === 'shoot', fx = up ? 0 : h.fx, fy = up ? -1 : h.fy;
    S.shots.push({ x: h.x + fx * 22, y: h.y + fy * 22, vx: fx * 440, vy: fy * 440, t: up || g.move === 'run' ? 1.4 : 1.15 });
  }
  shots(S, dt); touch(S); goals(S, dt); starTwist(S, dt);
  if (S.lives <= 0) S.done = 'lose';
  return S;
}
function hitSolid(S, x, y) { return S.solids.find((r) => x + S.hw > r.x && x - S.hw < r.x + r.w && y + S.hh > r.y && y - S.hh < r.y + r.h); }
function moveHero(S, inp, dt, k) {
  const { g, h } = S, m = g.move, ice = g.place === '눈 덮인 산', moon = g.place === '우주', boost = g.place === '운동장' ? 1.18 : 1;
  const ix = (inp.r ? 1 : 0) - (inp.l ? 1 : 0), iy = (inp.d ? 1 : 0) - (inp.u ? 1 : 0);
  if (S.top) {
    const len = ix && iy ? 0.7071 : 1, sp = (m === 'drive' ? 285 : 195) * boost, acc = (m === 'drive' ? 3.2 : ice ? 2.6 : moon ? 4 : 14) * (m === 'drive' && ice ? 0.6 : 1);
    h.vx += (ix * len * sp - h.vx) * Math.min(1, acc * dt); h.vy += (iy * len * sp - h.vy) * Math.min(1, acc * dt);
    if (ix || iy) { h.fx = ix * len; h.fy = iy * len; }
    if (Math.hypot(h.vx, h.vy) > 25) h.ang = Math.atan2(h.vy, h.vx);
    const nx = clamp(h.x + h.vx * dt, S.hw, S.w - S.hw); if (hitSolid(S, nx, h.y)) h.vx = 0; else h.x = nx;
    const ny = clamp(h.y + h.vy * dt, S.hh, VH - S.hh); if (hitSolid(S, h.x, ny)) h.vy = 0; else h.y = ny;
    return;
  }
  if (ix) { h.fx = ix; h.fy = 0; }
  const sp = (m === 'shoot' ? 290 : 215) * boost, acc = ice ? 3 : 14;
  if (m === 'run') { h.vx = 0; h.fx = 1; } else h.vx += (ix * sp - h.vx) * Math.min(1, acc * dt);
  if (m === 'fly') {
    h.vy = clamp(h.vy + (inp.u ? -900 : moon ? 330 : 560) * dt, -250, 270);
  } else if (m !== 'shoot') {
    const grav = moon ? 1000 : 1650, j = moon ? 540 : 640;
    if (inp.u && !h.held && (h.ground || h.jumps < 2)) { h.vy = -j; h.jumps = h.ground ? 1 : 2; h.ground = false; S.ev.push('jump'); }
    h.vy = Math.min(700, h.vy + grav * dt);
  } else h.vy = 0;
  h.held = !!inp.u;
  const nx = clamp(h.x + h.vx * dt, S.hw, S.w - S.hw); if (hitSolid(S, nx, h.y)) h.vx = 0; else h.x = nx;
  let ny = h.y + h.vy * dt; const feet0 = h.y + S.hh, feet = ny + S.hh; h.ground = false;
  const land = (y) => { ny = y - S.hh; h.vy = 0; h.ground = true; h.jumps = 0; };
  const so = hitSolid(S, h.x, ny); if (so) { if (h.vy >= 0) land(so.y - 0.01); else { ny = h.y; h.vy = 0; } }
  if (h.vy > 0 && !inp.d) for (const p of S.plats) if (h.x > p.x - 8 && h.x < p.x + p.w + 8 && feet0 <= p.y + 1 && feet >= p.y) { land(p.y); break; }
  const pit = S.pits.some((p) => h.x > p.x + 6 && h.x < p.x + p.w - 6);
  if (!pit && ny + S.hh >= GY) { if (feet0 <= GY + 12) land(GY); else h.x = h.x; }
  if (ny < S.hh) { ny = S.hh; h.vy = Math.max(0, h.vy); }
  h.y = ny;
  if (h.y > VH + 60) { // 구덩이: 가까운 땅에서 다시
    hurt(S, true); const p = S.pits.find((q) => h.x > q.x - 40 && h.x < q.x + q.w + 40) || S.pits[0]; h.x = p.x - 50; h.y = GY - S.hh; h.vx = h.vy = 0;
  }
}
function hurt(S, force) {
  const h = S.h; if (!force && (h.inv > 0 || h.star > 0 || S.safe > 0)) return false;
  S.lives--; h.inv = 1.7; S.ev.push('hurt');
  for (const f of S.friends) if (f.st === 'follow') { f.st = 'wait'; f.y = S.g.move === 'jump' ? GY - 28 : f.y; if (S.pits.some((p) => f.x > p.x - 20 && f.x < p.x + p.w + 20)) f.x = 60 + f.i * 30; }
  return true;
}
const viewX = (S) => clamp(S.h.x - VW / 2, 0, S.w - VW);

function foesMove(S, dt, k) {
  const { foe: f, move: m } = S.g, h = S.h, cam = viewX(S), bottom = S.top ? VH : GY;
  for (const o of S.foes) if (o.off > 0) { o.off -= dt; if (o.off <= 0 && o.back) { Object.assign(o, o.back); o.back = null; } }
  const on = S.foes.filter((o) => !(o.off > 0));
  if (f === 'fall') {
    S.spawn -= dt; if (S.spawn <= 0) { S.spawn = (m === 'shoot' ? 0.72 : 0.62) / k * (S.w > VW ? 0.9 : 1); S.foes.push({ x: rnd(S, cam + 25, cam + VW - 25), y: -26, vy: rnd(S, 130, 185) * k }); }
    for (const o of S.foes) o.y += o.vy * dt;
    S.foes = S.foes.filter((o) => !o.dead && o.y < bottom + (S.top ? 30 : -6));
  }
  if (f === 'patrol') for (const o of on) {
    if (m === 'shoot') { o.x += o.vx * k * dt; if (o.x < 30 || o.x > VW - 30) { o.vx *= -1; o.x = clamp(o.x, 30, VW - 30); o.y += 42; if (o.y > GY - 6) o.y = 60; } continue; }
    if (o.v) { o.y += o.vy * k * dt; if (o.y < o.a || o.y > o.b) { o.vy *= -1; o.y = clamp(o.y, o.a, o.b); } } else { o.x += o.vx * k * dt; const a = Math.max(24, o.a), b = Math.min(S.w - 24, o.b); if (o.x < a || o.x > b) { o.vx *= -1; o.x = clamp(o.x, a, b); } }
  }
  if (f === 'chase') for (const o of on) {
    const sp = (m === 'drive' ? 115 : m === 'shoot' ? 105 : 74) * Math.min(1.45, k), d = dist(o, h) || 1;
    if (m === 'shoot') { o.y += sp * dt; o.x += clamp(h.x - o.x, -1, 1) * sp * 0.62 * dt; if (o.y > GY - 4) { o.y = -30; o.x = rnd(S, 60, VW - 60); } continue; }
    o.x += (h.x - o.x) / d * sp * dt; o.y += (h.y - o.y) / d * sp * dt;
    for (const q of on) if (q !== o && dist(o, q) < 70) { const e = dist(o, q) || 1; o.x += (o.x - q.x) / e * 60 * dt; o.y += (o.y - q.y) / e * 60 * dt; }
  }
  if (f === 'bounce') for (const o of on) {
    o.x += o.vx * k * dt; o.y += o.vy * k * dt; const x0 = 20, x1 = S.w - 20, y1 = bottom - R;
    if (o.x < x0 || o.x > x1) { o.vx *= -1; o.x = clamp(o.x, x0, x1); } if (o.y < 20 || o.y > y1) { o.vy *= -1; o.y = clamp(o.y, 20, y1); }
  }
  if (f === 'pop') {
    S.spawn -= dt; if (S.spawn <= 0) {
      S.spawn = 1.25 / k;
      for (let i = 0; i < 12; i++) {
        let q = { x: clamp(h.x + rnd(S, -230, 230), 30, S.w - 30), y: S.top ? clamp(h.y + rnd(S, -190, 190), 30, VH - 30) : m === 'fly' ? clamp(h.y + rnd(S, -170, 170), 40, GY - 20) : m === 'shoot' ? (rnd(S) < 0.4 ? GY - R : rnd(S, 90, 300)) : GY - R };
        if (m === 'jump' && rnd(S) < 0.5) { const p = S.plats.find((p2) => Math.abs(p2.x + p2.w / 2 - h.x) < 260 && Math.abs(p2.y - h.y) < 130); if (p) q = { x: p.x + rnd(S, 20, p.w - 20), y: p.y - R }; }
        if (free(S, q.x, q.y, 14) && dist(q, h) > 60) { S.foes.push({ ...q, warn: 0.9, t: 2.5 }); break; }
      }
    }
    for (const o of S.foes) { o.warn -= dt; o.t -= dt; }
    S.foes = S.foes.filter((o) => !o.dead && o.t > 0);
  }
  if (f === 'throw') for (const o of on) {
    if (m === 'shoot') { o.x += o.vx * k * dt; if (o.x < 40 || o.x > VW - 40) { o.vx *= -1; o.x = clamp(o.x, 40, VW - 40); } }
    o.cd -= dt; if (o.cd <= 0 && Math.abs(o.x - h.x) < 560) { o.cd = 2 / k; const d = dist(o, h) || 1, sp = 175 * k; S.balls.push({ x: o.x, y: o.y, vx: (h.x - o.x) / d * sp, vy: (h.y - o.y) / d * sp, t: 5 }); }
  }
  balls(S, dt);
}
function balls(S, dt) {
  for (const b of S.balls) { b.x += b.vx * dt; b.y += b.vy * dt; b.t -= dt; if (S.solids.some((r) => inRect(b.x, b.y, r))) b.t = 0; }
  S.balls = S.balls.filter((b) => b.t > 0 && b.x > -30 && b.x < S.w + 400 && b.y > -30 && b.y < (S.top ? VH + 30 : GY));
}
// 달리기: 판이 왼쪽으로 흘러요. 땅에 놓인 것·날아오는 것이 하나씩 나와요
function runWorld(S, dt, k) {
  const { foe: f, place } = S.g, h = S.h, v = 235 * (0.72 + 0.28 * k) * (place === '운동장' ? 1.1 : 1); S.scroll += v * dt;
  for (const o of S.solidsRun || (S.solidsRun = [])) o.x -= v * dt;
  S.solidsRun = S.solidsRun.filter((o) => o.x > -60);
  const far = (q) => h.x + (660 / v) * q;   // 무엇이 나오든 같은 시간 뒤에 닿게(겹쳐서 못 피하는 일이 없게)
  S.haz -= dt; if (S.haz <= 0) {
    const foeTurn = S.turn = !S.turn; S.haz = rnd(S, 1.3, 1.8) / (0.75 + 0.25 * k);
    if (!foeTurn && (place === '숲' || place === '교실' || f !== 'patrol')) S.solidsRun.push({ x: far(v), y: GY - 21, r: 19 });
    else if (f === 'fall') S.foes.push({ x: rnd(S, 420, 760), y: -26, vy: 210 * k, vx: -v * 0.55 });
    else if (f === 'patrol') S.foes.push({ x: far(v + 75 * k), y: GY - R, vx: -v - 75 * k });
    else if (f === 'chase') S.foes.push({ x: far(v + 20), y: rnd(S, 260, GY - 30), vx: -v - 20 });
    else if (f === 'bounce') S.foes.push({ x: far(v + 40), y: GY - 60, vx: -v - 40, vy: -430 });
    else if (f === 'pop') S.foes.push({ x: far(v), y: GY - R, vx: -v, warn: 660 / v - 1.15, t: 9 });
    else if (f === 'throw') { S.foes = [{ x: VW - 50, y: GY - R, vx: 0, thrower: 1 }]; S.balls.push({ x: far(v + 90 * k), y: rnd(S) < 0.65 ? GY - 24 : GY - 130, vx: -v - 90 * k, vy: 0, t: 6 }); }
  }
  for (const o of S.foes) {
    o.x += (o.vx || 0) * dt; if (o.warn > 0) o.warn -= dt;
    if (f === 'fall') o.y += o.vy * dt;
    if (f === 'chase') o.y += clamp(h.y - o.y, -1, 1) * 55 * k * dt;
    if (f === 'bounce') { o.vy += 900 * dt; o.y += o.vy * dt; if (o.y > GY - R) { o.y = GY - R; o.vy = -430; } }
    if (o.off > 0) o.off -= dt;
  }
  S.foes = S.foes.filter((o) => !o.dead && o.x > -40 && (f !== 'fall' || o.y < GY - 6));
  balls(S, dt);
}

const heroHit = (S, o, r) => Math.hypot(Math.max(0, Math.abs(o.x - S.h.x) - S.hw * 0.45), Math.max(0, Math.abs(o.y - S.h.y) - S.hh * 0.6)) < r + 5 * S.sc;
function away(S, o) { // 부딪힌 뒤엔 멀리 보내 줘요
  if (S.g.foe === 'chase' && S.g.move !== 'run') { o.x = S.h.x > S.w / 2 ? S.h.x - 330 : S.h.x + 330; o.y = S.top ? (S.h.y > VH / 2 ? 50 : VH - 50) : 70; } else if (S.g.foe === 'fall' || S.g.foe === 'pop') o.dead = 1;
}
function touch(S) {
  for (const o of S.foes) if (!(o.off > 0) && !(o.warn > 0) && heroHit(S, o, R)) { const st = S.h.star > 0; if (hurt(S)) away(S, o); else if (st) away(S, o); }
  for (const b of S.balls) if (heroHit(S, b, 10)) { if (hurt(S) || S.h.star > 0) b.t = 0; }
  for (const o of S.solidsRun || []) if (heroHit(S, o, o.r * 0.8)) hurt(S);
}
function kill(S, o) {
  S.ev.push('pop'); S.boom = { x: o.x, y: o.y, t: S.t }; if (S.g.goal === 'hit') S.got++;
  if (S.g.foe === 'fall' || S.g.foe === 'pop' || (S.g.move === 'run' && !o.thrower)) { o.dead = 1; return; }
  if (S.g.move === 'run') { o.off = 0.8; return; }
  const q = { x: o.x, y: o.y }; o.off = 1.6;
  if (S.g.move === 'shoot') { q.y = S.g.foe === 'chase' ? -30 : 60; q.x = rnd(S, 80, VW - 80); }
  else if (S.g.foe === 'chase') q.x = S.h.x > S.w / 2 ? 60 : S.w - 60;
  o.back = q;
}
function shots(S, dt) {
  for (const s of S.shots) {
    s.x += s.vx * dt; s.y += s.vy * dt; s.t -= dt;
    if (S.solids.some((r) => inRect(s.x, s.y, r))) s.t = 0;
    for (const o of S.foes) if (s.t > 0 && !o.dead && !(o.off > 0) && !(o.warn > 0) && Math.hypot(o.x - s.x, o.y - s.y) < R + 13) { s.t = 0; kill(S, o); }
    if (S.g.move === 'shoot' && S.g.goal === 'rescue') for (const f of S.friends) if (s.t > 0 && f.st === 'bubble' && Math.hypot(f.x - s.x, f.y - s.y) < 40) { s.t = 0; f.st = 'drop'; S.ev.push('pop'); }
  }
  S.shots = S.shots.filter((s) => s.t > 0 && s.x > -20 && s.x < S.w + 20 && s.y > -20); S.foes = S.foes.filter((o) => !o.dead);
}
function got(S) { S.got++; S.ev.push('get'); }
function goals(S, dt) {
  const { g, h } = S, near = (o, r) => Math.hypot(Math.max(0, Math.abs(o.x - h.x) - S.hw * 0.6), Math.max(0, Math.abs(o.y - h.y) - S.hh * 0.7)) < r;
  if (g.goal === 'collect') {
    if (g.move === 'run' || g.move === 'shoot') {
      S.itemT -= dt; if (S.itemT <= 0) { S.itemT = g.move === 'run' ? 1.15 : 1.05; S.items.push(g.move === 'run' ? { x: VW + 20, y: [GY - 30, GY - 100, GY - 165][Math.floor(rnd(S, 0, 3))] } : { x: rnd(S, 40, VW - 40), y: -20 }); }
      for (const o of S.items) if (g.move === 'run') o.x -= 235 * (0.72 + 0.28 * S.k) * dt; else o.y += 135 * dt;
    }
    S.items = S.items.filter((o) => { if (near(o, 24)) { got(S); return false; } return o.x > -30 && o.y < GY + 20 + (S.top ? 60 : 0); });
  }
  if (g.goal === 'deliver') {
    if (!h.carry && S.items[0] && near(S.items[0], 24)) { h.carry = true; S.items = []; S.ev.push('get'); } else if (h.carry && near(S.home, 32)) { h.carry = false; got(S); if (S.got < S.need) { S.home = homeSpot(S); S.items = [spot(S, 150)]; } }
  }
  if (g.goal === 'rescue') {
    if (g.move === 'shoot') {
      S.itemT -= dt; if (S.itemT <= 0 && S.friends.filter((f) => f.st === 'bubble').length < 2) { S.itemT = 2.2; const l = rnd(S) < 0.5; S.friends.push({ x: l ? -30 : VW + 30, y: rnd(S, 70, 210), vx: (l ? 1 : -1) * rnd(S, 60, 95), st: 'bubble', i: S.friends.length }); }
      for (const f of S.friends) { if (f.st === 'bubble') { f.x += f.vx * dt; if (f.x < -40 || f.x > VW + 40) f.st = 'gone'; } else if (f.st === 'drop') { f.y += 210 * dt; if (f.y > GY - 28) { f.st = 'gone'; got(S); } } }
      S.friends = S.friends.filter((f) => f.st !== 'gone');
    } else {
      let lead = h, n = 0;
      for (const f of S.friends) {
        if (f.st === 'wait' && near(f, 28)) { f.st = 'follow'; S.ev.push('get'); }
        if (f.st === 'follow') { const d = dist(f, lead), gap = n ? 34 : 44; if (d > gap) { const q = Math.min(1, (d - gap) * 7 * dt / d); f.x += (lead.x - f.x) * q; f.y += (lead.y - f.y) * q; } lead = f; n++; }
      }
      if (near(S.home, 40)) for (const f of S.friends) if (f.st === 'follow') { f.st = 'home'; got(S); }
    }
  }
  if (g.goal === 'reach' && (g.move === 'run' ? S.scroll >= S.far : near(S.flag, 34))) S.got = S.need;
  if (g.goal === 'survive') S.got = Math.min(S.need, S.t);
  if (S.got >= S.need) S.done = 'win';
}
function starTwist(S, dt) {
  if (!S.g.twist.includes('star')) return;
  const h = S.h; S.starT -= dt;
  if (!S.star && S.starT <= 0) { S.starT = 11; S.star = S.g.move === 'run' ? { x: VW + 20, y: GY - 110, t: 9 } : S.g.move === 'shoot' ? { x: rnd(S, 60, VW - 60), y: GY - 28, t: 7 } : { ...spot(S, 60), t: 9 }; if (S.g.move !== 'run' && Math.abs(S.star.x - h.x) > 420) S.star.x = clamp(S.star.x, h.x - 300, h.x + 300); }
  if (!S.star) return;
  S.star.t -= dt; if (S.g.move === 'run') S.star.x -= 235 * dt;
  if (Math.hypot(S.star.x - h.x, (S.star.y - h.y) * 0.8) < 38) { h.star = 5; S.star = null; S.ev.push('star'); } else if (S.star.t <= 0 || S.star.x < -30) S.star = null;
}
