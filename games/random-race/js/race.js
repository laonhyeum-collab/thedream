// 랜덤뽑기 경주장 — 경주 계산(그림 없이, 시험하기 쉽게)
// 결과는 미리 정하지 않아요: 달리는 동안 무작위(속도 흔들림·장애물)로 순서가 정해져요.

export const FIELD = { w: 1600, h: 640, start: 70, finish: 1520, top: 40, bottom: 600 };
export const MAX_RUNNERS = 40;
export const MODES = { win: '1등 당첨', last: '꼴등 당첨', top: '앞 K명 당첨', order: '전체 순서 정하기', pick: '원하는 등수 당첨', lucky: '행운의 등수' };

export function rng(seed) {
  let s = (Math.floor(seed) % 2147483647) || 1; if (s < 0) s += 2147483646;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

// 별명 붙여넣기: 줄마다 하나, 빈 줄·꺾쇠 빼기, 최대 40명, 16글자까지
export function parseNames(text) {
  return String(text || '').split(/\r?\n|,|\t/).map((s) => s.replace(/[<>]/g, '').trim().slice(0, 16)).filter(Boolean).slice(0, MAX_RUNNERS);
}
export function makeEntrants({ count = 25, names = [] } = {}) {
  if (names.length >= 2) return names.slice(0, MAX_RUNNERS).map((label, i) => ({ id: i + 1, label, short: String(i + 1) }));
  const n = Math.max(2, Math.min(MAX_RUNNERS, Math.floor(Number(count) || 25)));
  return Array.from({ length: n }, (_, i) => ({ id: i + 1, label: `${i + 1}번`, short: String(i + 1) }));
}

// 장애물: 회전 막대 3개 + 웅덩이 3개 (운동장 맵)
export function makeMap(rand) {
  const bars = [
    { x: 520, y: 200 + rand() * 60, len: 190, w: 1.6 + rand() * 0.6, a: rand() * Math.PI },
    { x: 860, y: 400 + rand() * 60, len: 190, w: -(1.5 + rand() * 0.6), a: rand() * Math.PI },
    { x: 1200, y: 250 + rand() * 100, len: 210, w: 1.8 + rand() * 0.6, a: rand() * Math.PI },
  ];
  const puddles = [
    { x: 360, y: 470 + rand() * 50, rx: 80, ry: 46 },
    { x: 700, y: 150 + rand() * 60, rx: 90, ry: 50 },
    { x: 1050, y: 520 - rand() * 60, rx: 85, ry: 48 },
  ];
  return { name: '운동장', bars, puddles };
}

export function createRace(entrants, { seed = Date.now(), mode = 'win', k = 3, picks = [] } = {}) {
  const rand = rng(seed);
  const n = entrants.length;
  const r = n > 30 ? 15 : n > 20 ? 17 : 21;
  const lanes = FIELD.bottom - FIELD.top - 2 * r;
  // 출발 자리는 판마다 섞어요(가장자리·가운데 줄 차이가 누구에게도 유리하지 않게)
  const lane = entrants.map((_, i) => i);
  for (let i = lane.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [lane[i], lane[j]] = [lane[j], lane[i]]; }
  const runners = entrants.map((e, i) => ({
    ...e, r,
    x: FIELD.start,
    y: FIELD.top + r + (n === 1 ? lanes / 2 : (lanes * lane[i]) / (n - 1)),
    vx: 0, vy: 0,
    base: 44 + rand() * 10, pace: 1, nextPace: 0.5 + rand(),
    stun: 0, slow: 0, finished: false, finishT: 0, place: 0, splash: 0,
  }));
  return { runners, map: makeMap(rand), rand, t: 0, finishedCount: 0, order: [], events: [], mode, k: Math.max(1, Math.min(n - 1, Math.floor(k) || 1)), targets: targetsOf({ mode, k, picks, n, seed }), done: false };
}

function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
  let t = l2 ? ((px - ax) * dx + (py - ay) * dy) / l2 : 0; t = Math.max(0, Math.min(1, t));
  const cx = ax + t * dx, cy = ay + t * dy;
  return { d: Math.hypot(px - cx, py - cy), nx: px - cx, ny: py - cy };
}
export function barEnds(b) { const c = Math.cos(b.a) * b.len / 2, s = Math.sin(b.a) * b.len / 2; return [b.x - c, b.y - s, b.x + c, b.y + s]; }
export const inPuddle = (p, x, y) => ((x - p.x) / p.rx) ** 2 + ((y - p.y) / p.ry) ** 2 < 1;

// 당첨되는 등수들(작은 등수부터)
export function parsePicks(text, n = MAX_RUNNERS) {
  return [...new Set((String(text || '').match(/\d+/g) || []).map(Number).filter((v) => v >= 1 && v <= n))].sort((a, b) => a - b);
}
export function targetsOf({ mode, k = 3, picks = [], n, seed = 1 }) {
  const upTo = (m) => Array.from({ length: m }, (_, i) => i + 1);
  if (mode === 'last') return [n];
  if (mode === 'top') return upTo(Math.max(1, Math.min(n - 1, Math.floor(k) || 1)));
  if (mode === 'order') return upTo(n);
  if (mode === 'pick') { const p = parsePicks(picks.join(','), n); return p.length ? p : [1]; }
  if (mode === 'lucky') { const r = rng(seed); r(); r(); return [1 + Math.floor(r() * n)]; }   // 행운의 등수도 무작위
  return [1];
}
export function goalText(race) {
  if (race.mode === 'pick') return race.targets.map((v) => `${v}등`).join('·') + ' 당첨';
  if (race.mode === 'lucky') return `행운의 ${race.targets[0]}등 당첨`;
  return race.mode === 'top' ? `앞 ${race.targets.length}명 당첨` : MODES[race.mode];
}
// 이 경주에서 알고 싶은 결과가 다 나오려면 몇 명이 들어와야 하나?
export const needed = (race) => race.targets.at(-1);

export function stepRace(race, dt) {
  if (race.done) return race;
  race.t += dt;
  const { rand, runners, map } = race;
  for (const b of map.bars) b.a += b.w * dt;
  const leader = Math.max(...runners.filter((q) => !q.finished).map((q) => q.x), FIELD.start);
  for (const p of runners) {
    if (p.finished) { p.x += 30 * dt; continue; }
    p.nextPace -= dt;
    if (p.nextPace <= 0) { p.pace = 0.6 + rand() * 0.9; p.nextPace = 0.6 + rand() * 1.2; p.vy += (rand() - 0.5) * 70; }
    // 너무 뒤처지면 살짝 힘내기(한 판 20~40초)
    const catchUp = race.t > 18 ? 1 + Math.min(1.2, Math.max(0, (leader - p.x) / 500)) : 1;
    let speed = p.base * p.pace * catchUp;
    if (p.zoom > 0) { p.zoom -= dt; speed = Math.max(speed, p.base) * 2.3; }   // 부스터 별(직접 쓰는 아이템)
    p.splash = Math.max(0, p.splash - dt);
    if (map.puddles.some((q) => inPuddle(q, p.x, p.y))) { speed *= 0.42; if (p.splash <= 0) { p.splash = 1.2; race.events.push({ t: race.t, kind: 'puddle', id: p.id }); } }
    if (p.stun > 0) { p.stun -= dt; speed = 0; }
    p.vx += (speed - p.vx) * Math.min(1, dt * 3);
    p.vy *= Math.pow(0.4, dt);
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.y < FIELD.top + p.r) { p.y = FIELD.top + p.r; p.vy = Math.abs(p.vy); }
    if (p.y > FIELD.bottom - p.r) { p.y = FIELD.bottom - p.r; p.vy = -Math.abs(p.vy); }
    if (p.x < FIELD.start - 60) { p.x = FIELD.start - 60; p.vx = Math.max(0, p.vx); }
    for (const b of map.bars) {
      const [ax, ay, bx, by] = barEnds(b);
      const s = segDist(p.x, p.y, ax, ay, bx, by);
      if (s.d < p.r + 6) {
        const l = s.d || 1, nx = s.nx / l, ny = s.ny / l;
        p.x += nx * (p.r + 6 - s.d); p.y += ny * (p.r + 6 - s.d);
        if (p.stun <= 0) { p.stun = 0.7; p.vx = -70 - rand() * 50; p.vy = ny * 160 + (rand() - 0.5) * 80; race.events.push({ t: race.t, kind: 'bar', id: p.id }); }
      }
    }
    if (p.x >= FIELD.finish) {
      p.finished = true; p.finishT = race.t; p.place = ++race.finishedCount; race.order.push(p.id);
      race.events.push({ t: race.t, kind: 'finish', id: p.id, place: p.place });
    }
  }
  // 공끼리 겹치지 않게
  for (let i = 0; i < runners.length; i++) for (let j = i + 1; j < runners.length; j++) {
    const a = runners[i], b = runners[j];
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), m = a.r + b.r;
    if (d > 0 && d < m) { const push = (m - d) / 2, nx = dx / d, ny = dy / d; a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push; }
  }
  if (race.finishedCount >= needed(race)) race.done = true;
  if (race.t > 70) { // 안전장치: 남은 공은 지금 자리 순서대로
    for (const p of standings(race)) if (!p.finished) { p.finished = true; p.place = ++race.finishedCount; race.order.push(p.id); }
    race.done = true;
  }
  return race;
}

// 지금 순위: 들어온 순서 → 앞에 있는 순서
export function standings(race) {
  return [...race.runners].sort((a, b) => (a.finished && b.finished ? a.place - b.place : a.finished ? -1 : b.finished ? 1 : b.x - a.x));
}

// 결과: 당첨자 목록
export function winners(race) {
  const byId = new Map(race.runners.map((p) => [p.id, p]));
  return race.targets.map((v) => byId.get(race.order[v - 1])).filter(Boolean);
}

// 중계 문구
export function commentary(ev, label) {
  if (ev.kind === 'bar') return `💥 ${label}, 회전 막대에 맞고 날아가요~!`;
  if (ev.kind === 'puddle') return `💦 ${label}, 웅덩이에 빠져 첨벙첨벙!`;
  if (ev.kind === 'boost') return `⭐ ${label}, 부스터 별을 먹고 쌩~!`;
  if (ev.kind === 'snow') return `❄️ ${label}의 눈뭉치! ${ev.targetLabel || '앞 카트'}가 빙글빙글~`;
  if (ev.kind === 'rocket') return `🚀 ${label}, 깜짝 로켓으로 슝~!`;
  if (ev.kind === 'item') return `${label} ${ev.name}!`;
  if (ev.kind === 'skill') return `✨ ${label}, 스킬 발동!`;
  if (ev.kind === 'finish') return ev.place === 1 ? `🏁 ${label} 1등으로 들어와요!` : `🏁 ${label} ${ev.place}등!`;
  return '';
}

// 끝까지 돌려 보기(시험용·결과 확인용)
export function simulate(entrants, opts, dt = 1 / 60) {
  const race = createRace(entrants, opts);
  while (!race.done) stepRace(race, dt);
  return race;
}
