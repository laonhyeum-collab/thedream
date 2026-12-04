// 랜덤뽑기 경주장 — 모드 B '우리 반 카트 레이스' 계산 (위에서 본 둥근 트랙 3바퀴)
// 특정 게임의 캐릭터·트랙·이름·소리는 쓰지 않고, 단색 카트와 우리 식 아이템(⭐부스터 별·❄눈뭉치·💧물웅덩이)만 써요.
import { rng } from './race.js';

export const TRACK = { cx: 800, cy: 320, half: 450, R: 210, width: 150, laps: 3 };
const ARC = Math.PI * TRACK.R;
export const LAP = 4 * TRACK.half + 2 * ARC; // 한 바퀴 길이

// s(0=결승선, 위쪽 직선 가운데) → 자리·진행 방향·커브인지
export function trackPoint(s, lane = 0) {
  const { cx, cy, half, R } = TRACK;
  let d = ((s % LAP) + LAP) % LAP;
  let x, y, ang, curve = false;
  if (d < half) { x = cx + d; y = cy - R; ang = 0; }
  else if ((d -= half) < ARC) { const a = -Math.PI / 2 + d / R; x = cx + half + Math.cos(a) * R; y = cy + Math.sin(a) * R; ang = a + Math.PI / 2; curve = true; }
  else if ((d -= ARC) < 2 * half) { x = cx + half - d; y = cy + R; ang = Math.PI; }
  else if ((d -= 2 * half) < ARC) { const a = Math.PI / 2 + d / R; x = cx - half + Math.cos(a) * R; y = cy + Math.sin(a) * R; ang = a + Math.PI / 2; curve = true; }
  else { d -= ARC; x = cx - half + d; y = cy - R; ang = 0; }
  // 바깥쪽(왼손 방향 반대) 법선으로 줄 옮기기
  const nx = Math.sin(ang), ny = -Math.cos(ang);
  return { x: x + nx * lane, y: y + ny * lane, ang, curve };
}

export const ITEM_BOXES = [0.18, 0.43, 0.68, 0.9].map((f) => f * LAP);
export const PUDDLES = [{ s: 0.56 * LAP, len: 110, lane: -30 }, { s: 0.08 * LAP, len: 100, lane: 35 }];

export function createKart(entrants, { seed = Date.now(), mode = 'win', k = 3 } = {}) {
  const rand = rng(seed);
  const n = entrants.length;
  const grid = entrants.map((_, i) => i);
  for (let i = grid.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [grid[i], grid[j]] = [grid[j], grid[i]]; }
  const cols = 4;
  const runners = entrants.map((e, i) => {
    const g = grid[i], row = Math.floor(g / cols), col = g % cols;
    return { ...e, r: 16, prog: -20 - row * 34, lane: -54 + col * 36, laneT: -54 + col * 36, base: 300 + rand() * 24, pace: 1, nextPace: rand(),
      boost: 0, stun: 0, spin: 0, finished: false, finishT: 0, place: 0, x: 0, y: 0, ang: 0, lastBox: -1, item: '' };
  });
  for (const p of runners) Object.assign(p, trackPoint(p.prog, p.lane));
  return { kind: 'kart', runners, rand, t: 0, finishedCount: 0, order: [], events: [], skids: [], mode, k: Math.max(1, Math.min(n - 1, Math.floor(k) || 1)), done: false, map: { name: '카트 레이스' } };
}

const GOAL = TRACK.laps * LAP;
export function needed(race) { return race.mode === 'win' ? 1 : race.mode === 'top' ? race.k : race.runners.length; }

export function stepKart(race, dt) {
  if (race.done) return race;
  race.t += dt;
  const { rand, runners } = race;
  const live = runners.filter((q) => !q.finished);
  const lead = Math.max(...live.map((q) => q.prog), 0);
  for (const p of runners) {
    if (p.finished) { p.prog += 120 * dt; Object.assign(p, trackPoint(p.prog, p.lane)); continue; }
    p.nextPace -= dt;
    if (p.nextPace <= 0) { p.pace = 0.82 + rand() * 0.3; p.nextPace = 0.8 + rand() * 1.2; p.laneT = -60 + rand() * 120; }
    const catchUp = race.t > 12 ? 1 + Math.min(0.45, Math.max(0, (lead - p.prog) / 2200)) : 1;
    let v = p.base * p.pace * catchUp;
    const here = trackPoint(p.prog, p.lane);
    if (here.curve) v *= 0.9;
    if (p.boost > 0) { p.boost -= dt; v *= 1.6; }
    if (PUDDLES.some((q) => { const d = ((p.prog - q.s) % LAP + LAP) % LAP; return d < q.len && Math.abs(p.lane - q.lane) < 34; })) {
      v *= 0.55; if (!p.splashT || race.t - p.splashT > 1.5) { p.splashT = race.t; race.events.push({ t: race.t, kind: 'puddle', id: p.id }); }
    }
    if (p.stun > 0) { p.stun -= dt; v *= 0.15; p.spin += dt * 14; }
    // 아이템 상자
    const lapPos = ((p.prog % LAP) + LAP) % LAP;
    ITEM_BOXES.forEach((b, bi) => {
      const key = Math.floor(p.prog / LAP) * 10 + bi;
      if (p.prog > 0 && lapPos >= b && lapPos - b < v * dt + 1 && p.lastBox !== key) {
        p.lastBox = key;
        const roll = rand();
        if (roll < 0.45) { p.boost = 1.3; race.events.push({ t: race.t, kind: 'boost', id: p.id }); }
        else if (roll < 0.75) {
          const ahead = live.filter((q) => q !== p && q.prog > p.prog).sort((a, b) => a.prog - b.prog)[0];
          if (ahead && ahead.stun <= 0) { ahead.stun = 0.8; race.events.push({ t: race.t, kind: 'snow', id: p.id, target: ahead.id }); }
        }
      }
    });
    p.lane += (p.laneT - p.lane) * Math.min(1, dt * 1.5);
    const before = p.prog;
    p.prog += v * dt;
    const pt = trackPoint(p.prog, p.lane + (here.curve ? 18 : 0)); // 커브에선 바깥으로 미끄러지며(드리프트)
    if (here.curve && race.t % 0.1 < dt) race.skids.push({ x: pt.x, y: pt.y, a: pt.ang, t: race.t });
    p.x = pt.x; p.y = pt.y; p.ang = pt.ang; p.drift = here.curve;
    if (before < GOAL && p.prog >= GOAL) {
      p.finished = true; p.finishT = race.t; p.place = ++race.finishedCount; race.order.push(p.id);
      race.events.push({ t: race.t, kind: 'finish', id: p.id, place: p.place });
    }
  }
  if (race.skids.length > 400) race.skids.splice(0, race.skids.length - 400);
  if (race.finishedCount >= needed(race)) race.done = true;
  if (race.t > 70) { for (const p of kartStandings(race)) if (!p.finished) { p.finished = true; p.place = ++race.finishedCount; race.order.push(p.id); } race.done = true; }
  return race;
}

export function kartStandings(race) {
  return [...race.runners].sort((a, b) => (a.finished && b.finished ? a.place - b.place : a.finished ? -1 : b.finished ? 1 : b.prog - a.prog));
}
export const lapOf = (p) => Math.min(TRACK.laps, Math.max(1, Math.floor(p.prog / LAP) + 1));

export function simulateKart(entrants, opts, dt = 1 / 60) {
  const race = createKart(entrants, opts);
  while (!race.done) stepKart(race, dt);
  return race;
}
