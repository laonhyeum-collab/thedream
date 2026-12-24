// 데굴데굴 레이스 — 떨어지는 경주 계산(그림 없이, 시험하기 쉽게)
// 결과는 미리 정하지 않아요: 부딪히고 스킬이 터지면서 순서가 정해져요.
import { rng, targetsOf, needed } from './race.js';

export const DW = 720;                       // 경주장 너비
export const MAPS = {
  neon: { name: '네온 야시장', note: '회전 룰렛 · 튀어나오는 간판' },
  lava: { name: '용암 떡볶이 화산', note: '불기둥 · 움직이는 떡 다리' },
  ice: { name: '얼음 빙수 협곡', note: '깨지는 얼음판 · 눈보라' },
  space: { name: '블랙홀 우주 정거장', note: '블랙홀 · 도는 행성' },
};
export const LENGTHS = { 1: '짧게', 2: '보통', 3: '길게' };
export const SHAKE_WAIT = 3;                 // 흔들기는 3초에 한 번
const G = 620, H = 1 / 120, TIME_LIMIT = 150;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

// ---------- 코스 만들기: 함정 묶음을 위에서 아래로 쌓아요 ----------
export function makeCourse(map, len, rand, top) {
  const O = [], rnd = (a, b) => a + rand() * (b - a);
  let y = top;
  const part = {
    ramps(gap = 170) { const c = rnd(300, 420); O.push({ k: 'ramp', s: [0, y, c - gap / 2, y + 90] }, { k: 'ramp', s: [DW, y, c + gap / 2, y + 90] }); y += 230; },
    zig() { const l = rand() < 0.5; for (let i = 0; i < 2; i++) { O.push({ k: 'ramp', s: (l !== !!i) ? [0, y, 490, y + 125] : [DW, y, 230, y + 125] }); y += 225; } y += 40; },
    pins(n = 3) { for (let j = 0; j < n; j++) { for (let i = 0; i < (j % 2 ? 6 : 7); i++) O.push({ k: 'pin', x: 45 + i * 105 + (j % 2 ? 52 : 0), y, r: 11 }); y += 88; } y += 60; },
    bumps() { O.push({ k: 'bump', x: 170, y, r: 44 }, { k: 'bump', x: 550, y, r: 44 }, { k: 'bump', x: 360, y: y + 125, r: 58 }); y += 310; },
    mills() { for (const [x, w] of [[200, 2.1], [520, -2.1]]) O.push({ k: 'mill', x, y: y + 95, l: 118, a: rnd(0, 3), w, n: 2 }); y += 320; },
    boost() { O.push({ k: 'boost', x: rnd(100, 280), y, r: 40 }, { k: 'boost', x: rnd(440, 620), y: y + 30, r: 40 }); y += 140; },
    // 네온 야시장
    wheel() { O.push({ k: 'mill', x: 360, y: y + 200, l: 200, a: rnd(0, 3), w: rand() < 0.5 ? 1.3 : -1.3, n: 3, wheel: true }); y += 480; },
    signs() { for (let i = 0; i < 3; i++) O.push({ k: 'push', y: y + 40 + i * 130, side: i % 2 ? 1 : -1, t: i * 0.9, l: 60, word: ['뽑기', '분식', '오락실'][i] }); y += 430; },
    // 용암 떡볶이 화산
    geysers() { [130, 360, 590].forEach((x, i) => O.push({ k: 'geyser', x, y: y + 230, t: i * 1.1 })); O.push({ k: 'bump', x: 245, y: y + 60, r: 34 }, { k: 'bump', x: 475, y: y + 60, r: 34 }); y += 370; },
    bridges() { for (let i = 0; i < 3; i++) O.push({ k: 'float', x: 360, y: y + 20 + i * 120, w: 210, t: i * 2.1, v: i % 2 ? -1.1 : 1.1, amp: 210, px: 360, vx: 0 }); y += 400; },
    // 얼음 빙수 협곡
    panels() { O.push({ k: 'wind', y: y - 30, h: 480, d: rand() < 0.5 ? 1 : -1 }); for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) O.push({ k: 'ice', x: 14 + j * 142 + (i % 2) * 40, y: y + 40 + i * 135, w: 96, hp: 2 }); y += 490; },
    // 블랙홀 우주 정거장
    hole() { O.push({ k: 'hole', x: rnd(240, 480), y: y + 200, r: 60, to: y + 470 }); y += 540; },
    orbit() { const o = { x: 360, y: y + 190 }; for (let i = 0; i < 3; i++) O.push({ k: 'bump', x: o.x, y: o.y, r: 36, ox: o.x, oy: o.y, R: 165, a: i / 3 * Math.PI * 2, w: 0.9, planet: i }); O.push({ k: 'bump', x: o.x, y: o.y, r: 46, planet: 3 }); y += 440; },
  };
  const own = { neon: ['wheel', 'signs'], lava: ['geysers', 'bridges'], ice: ['panels', 'zig'], space: ['hole', 'orbit'] }[map];
  const plan = ['ramps', 'pins', own[0], 'boost', 'mills', own[1], 'bumps'];
  plan.push('ramps', own[0], 'boost', 'pins');
  if (len >= 2) plan.push('mills', own[1], 'zig', 'boost', 'bumps', own[0], 'ramps', 'pins');
  if (len >= 3) plan.push('boost', 'mills', own[0], 'bumps', 'zig', own[1], 'pins', 'ramps');
  for (const p of plan) part[p]();
  return { obs: O, end: y + 150 };
}

export function createDrop(entrants, { seed = Date.now(), mode = 'win', k = 3, picks = [], map = 'neon', len = 2, skills = true } = {}) {
  const rand = rng(seed), n = entrants.length, r = n > 30 ? 23 : n > 20 ? 26 : 30;
  for (let i = 0; i < 3; i++) rand();
  const cols = Math.min(n > 30 ? 12 : n > 20 ? 10 : 9, n), gapX = (DW - 90) / Math.max(1, cols - 1), rows = Math.ceil(n / cols), gapY = r * 2 + 12;
  const slot = entrants.map((_, i) => i);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [slot[i], slot[j]] = [slot[j], slot[i]]; }   // 출발 자리 섞기
  const gate = 90 + rows * gapY, runners = entrants.map((e, i) => {
    const row = Math.floor(slot[i] / cols), inRow = Math.min(cols, n - row * cols), col = slot[i] % cols;
    return { ...e, r, r0: r, x: DW / 2 + (col - (inRow - 1) / 2) * gapX, y: gate - 30 - row * gapY, vx: 0, vy: 0, a: 0, sq: 0,
      rocket: 0, ghost: 0, giant: 0, bouncy: 0, slow: 0, ruler: 0, rulerV: 0, hook: 0, hookTo: 0, jelly: 0, jellyT: 0, stuck: 0, nudges: 0, mark: 0,
      finished: false, place: 0, finishT: 0 };
  });
  const { obs, end } = makeCourse(MAPS[map] ? map : 'neon', len, rand, gate + 90);
  return { kind: 'drop', mapId: MAPS[map] ? map : 'neon', map: { name: (MAPS[map] || MAPS.neon).name }, runners, obs, end, gate, rand, t: 0, acc: 0, order: [], finishedCount: 0,
    events: [], fx: [], jellies: [], mode, k, targets: targetsOf({ mode, k, picks, n, seed }), skills, nextSkill: 2.2, flipped: false, shakeAt: -9, done: false };
}

export function dropStandings(race) {
  return [...race.runners].sort((a, b) => (a.finished && b.finished ? a.place - b.place : a.finished ? -1 : b.finished ? 1 : b.y - a.y));
}
const fx = (race, k, o) => { if (race.fx.length > 500) race.fx.length = 0; race.fx.push({ k, ...o }); };

// 통 흔들기: 모두 무작위로 튀어 올라요
export function shakeDrop(race) {
  if (race.done || race.t - race.shakeAt < SHAKE_WAIT) return false;
  race.shakeAt = race.t; const { rand } = race;
  for (const p of race.runners) if (!p.finished) { p.vx += (rand() - 0.5) * 900; p.vy -= rand() * 320; }
  fx(race, 'shake', {}); return true;
}

// ---------- 스킬 ----------
function swap(race, a, b) {
  [a.x, b.x] = [b.x, a.x]; [a.y, b.y] = [b.y, a.y]; [a.mark, b.mark] = [a.y, b.y];
  for (const p of [a, b]) { p.vx = 0; p.vy = 60; p.stuck = 0; p.hook = p.ruler = 0; }
}
export function useSkill(race, p, id) {
  const { rand } = race, live = dropStandings(race).filter((q) => !q.finished), at = live.indexOf(p);
  const near = (R) => live.filter((q) => q !== p && Math.hypot(q.x - p.x, q.y - p.y) < R);
  const ev = { id: p.id, skill: id, x: p.x, y: p.y };
  if (id === 0) p.rocket = 1.5;
  if (id === 1) p.ghost = 2;
  if (id === 2) p.giant = 3;
  if (id === 3) p.jelly = 2.5;
  if (id === 4) { const q = near(270).slice(0, 7); for (const o of q) { const d = Math.hypot(o.x - p.x, o.y - p.y) || 1; o.vx += (p.x - o.x) / d * 420; o.vy += (p.y - o.y) / d * 420; } ev.to = q.map((o) => [o.x, o.y]); }
  if (id === 5 || id === 11) { const q = id === 5 ? live[at - 1] : live[0]; if (!q || q === p) return false; ev.to = [[q.x, q.y]]; ev.target = q.id; swap(race, p, q); }
  if (id === 6) for (const o of near(240)) { const d = Math.hypot(o.x - p.x, o.y - p.y) || 1; o.vx += (o.x - p.x) / d * 620; o.vy += (o.y - p.y) / d * 620; }
  if (id === 7) { const q = live[at - 1]; if (!q) return false; p.hook = 1.6; p.hookTo = q.id; ev.target = q.id; }
  if (id === 8) p.bouncy = 3;
  if (id === 9) for (const o of live.slice(0, at)) o.slow = 2;
  if (id === 10) { p.ruler = 1; p.rulerV = (p.x > DW / 2 ? -1 : 1) * (120 + rand() * 160); ev.dir = p.rulerV; }
  race.events.push({ t: race.t, kind: 'skill', ...ev }); fx(race, 'skill', ev); return true;
}
function autoSkill(race) {
  const { rand } = race, live = dropStandings(race).filter((q) => !q.finished);
  race.nextSkill = race.t + 1.6 + rand() * 1;
  if (live.length < 2) return;
  const lead = live[0].y / race.end;
  if (lead > 0.93) return;                                                   // 결승 바로 앞에서는 스킬이 안 터져요
  if (!race.flipped && race.finishedCount === 0 && lead > 0.35 && lead < 0.8 && rand() < 0.3) { race.flipped = true; useSkill(race, live.at(-1), 11); return; }
  useSkill(race, live[1 + Math.floor(rand() * (live.length - 1))], Math.floor(rand() * 11));
}

// ---------- 부딪히기 ----------
function hit(race, p, nx, ny, x, y, e, sx = 0, sy = 0, kind = 'hit') {
  const v = (p.vx - sx) * nx + (p.vy - sy) * ny; if (v >= 0) return 0;
  const b = p.bouncy > 0 ? Math.max(e, 1.05) : e; p.vx -= (1 + b) * v * nx; p.vy -= (1 + b) * v * ny;
  if (v < -150) { p.sq = Math.min(1, -v / 500); fx(race, kind, { x, y, v: -v, id: p.id }); }
  return -v;
}
function seg(race, p, x1, y1, x2, y2, w, e, sx, sy, kind) {
  const dx = x2 - x1, dy = y2 - y1, u = clamp(((p.x - x1) * dx + (p.y - y1) * dy) / (dx * dx + dy * dy || 1), 0, 1), cx = x1 + u * dx, cy = y1 + u * dy;
  let nx = p.x - cx, ny = p.y - cy; const d = Math.hypot(nx, ny) || 0.01, m = p.r + w; if (d >= m) return 0;
  nx /= d; ny /= d; p.x += nx * (m - d); p.y += ny * (m - d); return hit(race, p, nx, ny, cx, cy, e, sx, sy, kind) + 1;
}
export const pushLen = (o) => { const c = o.t % 2.6; return o.l + (c < 0.18 ? c / 0.18 : c < 0.9 ? 1 : c < 1.5 ? 1 - (c - 0.9) / 0.6 : 0) * 260; };
export const geyserState = (o) => { const c = o.t % 3.2; return c > 2.2 ? 'on' : c > 1.6 ? 'warn' : 'off'; };

function moveObs(race, d) {
  for (const o of race.obs) {
    if (o.k === 'mill') o.a += o.w * d;
    else if (o.k === 'geyser') o.t += d;
    else if (o.k === 'push') { const a = pushLen(o); o.t += d; o.v = (pushLen(o) - a) / d * -o.side; }
    else if (o.k === 'float') { o.t += d; const x = o.px + Math.sin(o.t * o.v) * o.amp; o.vx = (x - o.x) / d; o.x = x; }
    else if (o.R) { o.a += o.w * d; o.x = o.ox + Math.cos(o.a) * o.R; o.y = o.oy + Math.sin(o.a) * o.R; }
    if (o.f) o.f = Math.max(0, o.f - d * 4);
  }
}
function collide(race, p, o, d) {
  const { rand } = race;
  switch (o.k) {
    case 'boost': if (Math.abs(p.x - o.x) < 52 && Math.abs(p.y - o.y) < 34) { if (p.vy < 660) fx(race, 'boost', { x: p.x, y: p.y, id: p.id }); p.vy = Math.max(p.vy, 680); o.f = 1; } return;
    case 'wind': if (p.y > o.y && p.y < o.y + o.h) p.vx += o.d * Math.sin(race.t * 1.3) * 480 * d; return;
    case 'geyser': if (geyserState(o) === 'on' && Math.abs(p.x - o.x) < 46 && p.y < o.y && p.y > o.y - 250) { p.vy -= 2300 * d; p.vx += (p.x - o.x) * 6 * d; } return;
    case 'hole': {
      if (p.ghost > 0) return; const x = o.x - p.x, y = o.y - p.y, l = Math.hypot(x, y) || 1;
      if (l < 250) { const f = 1500 * (1 - l / 250) * d; p.vx += (x - y * 0.7) / l * f; p.vy += (y + x * 0.7) / l * f; }
      if (l < 34) { fx(race, 'warp', { x: o.x, y: o.y, id: p.id }); p.x = 120 + rand() * 480; p.y = o.to + rand() * 40; p.vy = 200 + rand() * 220; p.vx = (rand() - 0.5) * 400; fx(race, 'pop', { x: p.x, y: p.y, id: p.id }); }
      return;
    }
  }
  if (p.ghost > 0 || p.ruler > 0) return;
  switch (o.k) {
    case 'ramp': seg(race, p, ...o.s, 9, race.mapId === 'ice' ? 0.08 : 0.3); return;
    case 'pin': if (seg(race, p, o.x, o.y, o.x + 0.1, o.y, o.r, 0.6) > 60) o.f = 1; return;
    case 'bump': if (seg(race, p, o.x, o.y, o.x + 0.1, o.y, o.r, 1.1, 0, 0, 'bump') > 40) o.f = 1; return;
    case 'mill': for (let n = 0; n < o.n; n++) { const a = o.a + n * Math.PI / o.n, c = Math.cos(a) * o.l, s = Math.sin(a) * o.l; seg(race, p, o.x - c, o.y - s, o.x + c, o.y + s, 8, 0.45, -(p.y - o.y) * o.w, (p.x - o.x) * o.w); } return;
    case 'push': { const l = pushLen(o), x0 = o.side < 0 ? 0 : DW; if (seg(race, p, x0, o.y, x0 - o.side * l, o.y, 18, 0.5, o.v || 0, 0, 'bump') > 120) o.f = 1; return; }
    case 'float': seg(race, p, o.x - o.w / 2, o.y, o.x + o.w / 2, o.y, 13, 0.3, o.vx * 0.5, 0); return;
    case 'ice': if (o.hp > 0 && seg(race, p, o.x, o.y, o.x + o.w, o.y, 8, 0.35) > 90) { o.hp--; o.f = 1; if (!o.hp) fx(race, 'break', { x: o.x + o.w / 2, y: o.y }); }
  }
}
const reach = (o) => (o.k === 'ramp' ? 130 : o.k === 'mill' ? o.l + 60 : o.k === 'hole' || o.k === 'geyser' ? 300 : 100);
function pairs(live) {
  for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
    const a = live[i], b = live[j], m = a.r + b.r, dx = b.x - a.x, dy = b.y - a.y; if (Math.abs(dx) > m || Math.abs(dy) > m || a.ghost > 0 || b.ghost > 0) continue;
    const d = Math.hypot(dx, dy) || 0.01; if (d >= m) continue;
    const nx = dx / d, ny = dy / d, A = a.giant > 0 && b.giant <= 0 ? 0.1 : b.giant > 0 && a.giant <= 0 ? 0.9 : 0.5, k = m - d;
    a.x -= nx * k * A; a.y -= ny * k * A; b.x += nx * k * (1 - A); b.y += ny * k * (1 - A);
    const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v < 0) { const q = v * 1.75; a.vx += q * A * nx; a.vy += q * A * ny; b.vx -= q * (1 - A) * nx; b.vy -= q * (1 - A) * ny; }
  }
}
const TIMERS = ['rocket', 'ghost', 'giant', 'bouncy', 'slow', 'ruler', 'hook', 'jelly'];

function sub(race, d) {
  race.t += d; const { rand } = race;
  moveObs(race, d);
  if (race.skills && race.t > race.nextSkill) autoSkill(race);
  race.jellies = race.jellies.filter((j) => j.until > race.t);
  const live = race.runners.filter((p) => !p.finished), late = race.finishedCount > 0 ? 1.45 : 1;
  const ys = live.map((p) => p.y).sort((a, b) => b - a), lead = ys[0], mid = ys[ys.length >> 1];
  for (const p of race.runners) if (p.finished && p.y > race.end && p.y < race.end + 700) { p.vy += G * d; p.x = clamp(p.x + p.vx * d, p.r, DW - p.r); p.y += p.vy * d; }
  for (const p of live) {
    for (const k of TIMERS) p[k] = Math.max(0, p[k] - d);
    p.sq = Math.max(0, p.sq - d * 5); p.r += ((p.giant > 0 ? p.r0 * 1.75 : p.r0) - p.r) * Math.min(1, d * 9);
    let drag = 0.5, g = p.rocket > 0 ? 1700 : G * late;
    // 무리가 너무 흩어지지 않게: 많이 뒤처지면 힘을 내고, 혼자 멀리 앞서면 살짝 천천히(번호와 상관없이 똑같이)
    const gap = Math.min(1, (lead - p.y) / 1100); if (p.rocket <= 0) g *= 1 + gap * 0.9; if (p.y === lead && lead - mid > 500) drag = 1.1;
    if (p.slow > 0) { g *= 0.45; drag = 2.6; }
    for (const j of race.jellies) if (j.id !== p.id && Math.abs(j.x - p.x) < 40 && Math.abs(j.y - p.y) < 30) { drag = 6; j.f = 1; break; }
    p.vy += g * d; p.vx *= 1 - 0.3 * d; p.vy *= 1 - drag * d;
    if (p.ruler > 0) { p.vx = p.rulerV; p.vy = 640; }
    if (p.hook > 0) { const q = race.runners.find((o) => o.id === p.hookTo); if (!q || q.finished || q.y < p.y + 30) p.hook = 0; else { const x = q.x - p.x, y = q.y - p.y, l = Math.hypot(x, y) || 1; p.vx += x / l * 1500 * d; p.vy += y / l * 1500 * d; } }
    if (p.jelly > 0 && race.t > p.jellyT) { p.jellyT = race.t + 0.16; race.jellies.push({ x: p.x, y: p.y, id: p.id, until: race.t + 3.2 }); if (race.jellies.length > 60) race.jellies.shift(); }
    const s = Math.hypot(p.vx, p.vy), top = p.rocket > 0 ? 980 : (late > 1 ? 820 : 700) + gap * 160; if (s > top) { p.vx *= top / s; p.vy *= top / s; }
    p.x += p.vx * d; p.y += p.vy * d; p.a += p.vx * d / p.r;
    for (const o of race.obs) { if (o.k !== 'wind' && Math.abs((o.s ? (o.s[1] + o.s[3]) / 2 : o.y) - p.y) > reach(o)) continue; collide(race, p, o, d); }
    if (p.x < p.r + 8) { p.x = p.r + 8; p.vx = Math.abs(p.vx) * 0.6; } if (p.x > DW - p.r - 8) { p.x = DW - p.r - 8; p.vx = -Math.abs(p.vx) * 0.6; }
    if (p.y < 20) { p.y = 20; p.vy = Math.abs(p.vy) * 0.3; }
    // 오래 못 내려가면 톡 튀겨 주고, 그래도 안 되면 잠깐 유령이 돼요
    if (p.y > p.mark + 30) { p.mark = p.y; p.stuck = 0; p.nudges = 0; } else p.stuck += d;
    if (p.stuck > 2) { p.vx += (rand() - 0.5) * 840; p.vy -= 120 + rand() * 200; p.stuck = 1.2; if (++p.nudges > 3) { p.ghost = 0.9; p.nudges = 0; p.mark = p.y; } }
  }
  pairs(live);
  // 같은 순간에 들어오면 더 아래 있는 캡슐이 먼저예요
  for (const p of live.filter((q) => q.y > race.end).sort((a, b) => b.y - a.y)) {
    p.finished = true; p.finishT = race.t; p.place = ++race.finishedCount; race.order.push(p.id);
    race.events.push({ t: race.t, kind: 'finish', id: p.id, place: p.place }); fx(race, 'finish', { x: p.x, y: race.end, id: p.id, place: p.place });
  }
  // 한 명만 남으면 마지막 등수는 정해진 거예요
  if (needed(race) === race.runners.length && race.finishedCount === race.runners.length - 1) {
    const p = race.runners.find((q) => !q.finished); p.finished = true; p.finishT = race.t; p.place = ++race.finishedCount; race.order.push(p.id);
  }
  if (race.finishedCount >= needed(race)) race.done = true;
  else if (race.t > TIME_LIMIT) {
    for (const p of dropStandings(race)) if (!p.finished) { p.finished = true; p.place = ++race.finishedCount; race.order.push(p.id); }
    race.done = true;
  }
}
export function stepDrop(race, dt) {
  if (race.done) return race;
  race.acc += dt;
  while (race.acc >= H && !race.done) { race.acc -= H; sub(race, H); }
  return race;
}
export function simulateDrop(entrants, opts) { const race = createDrop(entrants, opts); while (!race.done) { race.fx.length = 0; stepDrop(race, 0.05); } return race; }
