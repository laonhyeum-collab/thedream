// 캡슐 뽑기 한마당 5가지(와르르 버티기·블랙홀 탈출·두근두근 집게·슝 대포·번개 사다리) — 계산만, 그림 없이
// 결과는 미리 정하지 않아요. 모두 kind 'party', 이름은 race.game. 그림에 필요한 일은 race.fx에 적어요.
import { rng, targetsOf } from './race.js';
import { POWERS, power } from './items.js';

export const PARTY = {
  arena: { name: '와르르 버티기', theme: 'space' }, claw: { name: '두근두근 집게', theme: 'neon' }, hole: { name: '블랙홀 탈출', theme: 'space' },
  cannon: { name: '슝 대포', theme: 'neon' }, ladder: { name: '번개 사다리', theme: 'neon' },
};
export const CX = 360, CY = 450, GROUND = 760, LADDER = { top: 190, bottom: 730 };
const H = 1 / 120, TAU = Math.PI * 2, clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const fx = (race, k, o) => { if (race.fx.length > 500) race.fx.length = 0; race.fx.push({ k, ...o }); };
const shout = (race, text, color) => race.events.push({ t: race.t, kind: 'shout', text, color });
const alive = (race) => race.runners.filter((p) => !p.finished);

export function createParty(entrants, { seed = Date.now(), mode = 'win', k = 3, picks = [], game = 'arena', prizes = null } = {}) {
  const rand = rng(seed), n = entrants.length; for (let i = 0; i < 3; i++) rand();
  const id = PARTY[game] ? game : 'arena', rnd = (a, b) => a + rand() * (b - a), mix = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const race = { kind: 'party', game: id, mapId: PARTY[id].theme, map: { name: PARTY[id].name }, rand, rnd, mix, pick: (a) => a[Math.floor(rand() * a.length)], gate: CY, end: 900, obs: [], jellies: [], t: 0, acc: 0, order: [], finishedCount: 0, events: [], fx: [], mode, k, targets: targetsOf({ mode, k, picks, n, seed }), done: false,
    prizes: prizes && entrants.map((_, i) => String(prizes[i] || '').trim() || '꽝') };   // 사다리 아래 칸에 적은 내용(등수 자리에 하나씩)
  const slot = mix(entrants.map((_, i) => i));   // 출발 자리(순서)는 판마다 섞어요
  race.runners = entrants.map((e, i) => ({ ...e, r: 26, x: CX, y: CY, vx: 0, vy: 0, a: 0, sq: 0, rocket: 0, hook: 0, ruler: 0, ghost: 0, slot: slot[i], finished: false, place: 0, finishT: 0 }));
  GAMES[id].init(race, n); return race;
}
function put(race, p, place, extra) {
  p.finished = true; p.place = place; p.finishT = race.t; race.order[place - 1] = p.id; race.finishedCount++;
  race.events.push({ t: race.t, kind: 'finish', id: p.id, place }); fx(race, 'place', { id: p.id, x: p.x, y: p.y, place, hit: race.mode !== 'order' && race.targets.includes(place), ...extra });
}
// 버티기 게임: 떨어진 사람이 남은 등수 중 꼴찌. 알고 싶은 등수가 다 나오면 끝
function knock(race, p) {
  const left = race.runners.length - race.finishedCount; if (left < 2 || race.done) return; put(race, p, left, { out: true });
  if (left === 2) { put(race, alive(race)[0], 1); race.done = true; } else if (left === Math.min(...race.targets)) race.done = true;
}
function collide(race, list, e) {
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const a = list[i], b = list[j], dx = b.x - a.x, dy = b.y - a.y, m = a.r + b.r, q = dx * dx + dy * dy; if (q >= m * m || !q) continue;
    const l = Math.sqrt(q), x = dx / l, y = dy / l, o = (m - l) / 2; a.x -= x * o; a.y -= y * o; b.x += x * o; b.y += y * o;
    const v = (b.vx - a.vx) * x + (b.vy - a.vy) * y; if (v < 0) { const s = v * (1 + e) / 2; a.vx += s * x; a.vy += s * y; b.vx -= s * x; b.vy -= s * y; if (v < -200) fx(race, 'hit', { x: a.x + x * a.r, y: a.y + y * a.r, v: -v }); }
  }
}

const GAMES = {
  // ---------- 와르르 버티기: 바깥 타일부터 무너져요 ----------
  arena: {
    init(race, n) {
      const { rnd } = race, S = 52; race.tiles = []; race.lim = 372; race.next = 4.5; race.meteor = race.wind = null;
      for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) { const d = Math.hypot(i * S, j * S); if (d < 350) race.tiles.push({ i, j, x: CX + i * S, y: CY + j * S, d: d + rnd(-22, 22), s: 0, w: 0, v: 0, h: 0 }); }
      race.grid = new Map(race.tiles.map((t) => [t.i * 50 + t.j, t]));
      for (const p of race.runners) { const ring = n > 14 ? p.slot % 2 : 0, a = p.slot / n * TAU, q = ring ? 140 : 235; p.r = n > 30 ? 21 : n > 20 ? 24 : 27; p.x = CX + Math.cos(a) * q; p.y = CY + Math.sin(a) * q; p.tx = CX; p.ty = CY; p.think = rnd(0, 0.8); }
    },
    tile(race, p) { return race.grid.get(Math.round((p.x - CX) / 52) * 50 + Math.round((p.y - CY) / 52)); },
    step(race, d) {
      const { rand, rnd } = race, al = alive(race); if (race.t > 2.2) race.lim -= d * (race.lim > 60 ? 13.5 : 3);
      for (const t of race.tiles) { if (!t.s && t.d > race.lim) { t.s = 1; t.w = 1.4; } else if (t.s === 1 && (t.w -= d) < 0) { t.s = 2; fx(race, 'crack', { x: t.x, y: t.y }); } if (t.s === 2 && t.v < 2) t.v += d * 2.4; t.h = Math.max(0, t.h - d * 2.5); }
      if (race.t > race.next && al.length > 2) {
        race.next = race.t + rnd(3, 4.2); if (rand() < 0.5) { const q = race.pick(al); race.meteor = { x: q.x, y: q.y, t: 0.9 }; } else { const a = rand() * TAU; race.wind = { x: Math.cos(a), y: Math.sin(a), t: 1.2 }; shout(race, '돌풍!', '#5AF0FF'); fx(race, 'gust', {}); }
      }
      const m = race.meteor; if (m && (m.t -= d) < 0) {
        race.meteor = null; shout(race, '운석 쾅!', '#FF8A2A'); fx(race, 'boom', { x: m.x, y: m.y });
        for (const q of al) { const x = q.x - m.x, y = q.y - m.y, l = Math.hypot(x, y) || 1; if (l < 220) { const v = 820 * (1 - l / 260); q.vx += x / l * v; q.vy += y / l * v; } }
        for (const t of race.tiles) if (!t.s && t.d > 100 && Math.hypot(t.x - m.x, t.y - m.y) < 40) { t.s = 1; t.w = 0.5; }
      }
      const w = race.wind; if (w) { for (const q of al) { q.vx += w.x * 480 * d; q.vy += w.y * 480 * d; } if ((w.t -= d) < 0) race.wind = null; }
      for (const p of al) {
        if ((p.think -= d) < 0) { p.think = rnd(0.5, 1.2); const q = race.pick(al); if (rand() < 0.62 && q !== p) { const x = q.x - p.x, y = q.y - p.y, l = Math.hypot(x, y) || 1; p.vx += x / l * 330; p.vy += y / l * 330; if (l < 130) fx(race, 'push', { id: p.id, x: p.x, y: p.y }); } const a = rand() * TAU, r = rand() * Math.max(20, race.lim) * 0.6; p.tx = CX + Math.cos(a) * r; p.ty = CY + Math.sin(a) * r; }
        p.vx += ((p.tx - p.x) * 1.5 - p.vx * 1.5) * d; p.vy += ((p.ty - p.y) * 1.5 - p.vy * 1.5) * d; p.x += p.vx * d; p.y += p.vy * d; p.a += p.vx * d / 40;
      }
      collide(race, al, 0.95); race.danger = false; const fall = [];
      for (const p of al) { const t = this.tile(race, p); if (t && t.s < 2) { t.h = 1; if (t.s === 1 && t.w < 0.45) race.danger = true; } else fall.push(p); }
      for (const p of race.mix(fall)) knock(race, p);   // 같은 순간에 떨어지면 순서는 무작위
    },
  },
  // ---------- 블랙홀 탈출: 빨려 들어가면 탈락 ----------
  hole: {
    init(race, n) { race.next = 1.6; race.gap = clamp(24 / n, 0.45, 1.8); for (const p of race.runners) { p.r = n > 30 ? 21 : n > 20 ? 24 : 27; p.th = p.slot / n * TAU; p.d = race.rnd(270, 335); p.dv = 0; } this.place(race, 0); },
    place(race, d) { for (const p of race.runners) if (!p.finished) { p.th += d * 17 / Math.sqrt(p.d); p.x = CX + Math.cos(p.th) * p.d; p.y = CY + Math.sin(p.th) * p.d * 1.05; p.a = p.th; } },
    step(race, d) {
      const { rand, rnd } = race; let al = alive(race);
      if (race.t > race.next) {
        race.next = race.t + race.gap * rnd(0.8, 1.2); for (const p of al) p.dv = rnd(-95, 46);
        const low = [...al].sort((a, b) => a.d - b.d), p = race.pick(low.slice(0, Math.ceil(low.length / 2))); p.dv = rnd(120, 190); p.boost = 0.7; fx(race, 'dash', { id: p.id, x: p.x, y: p.y });
        if (rand() < 0.2 * Math.min(1, race.gap)) { shout(race, '중력 파도!', '#D8B8FF'); fx(race, 'wave', {}); for (const q of al) q.dv += rnd(-120, 90); }
      }
      const pull = 13 + Math.max(0, race.t - 12) * 2.5; race.danger = false; const fall = [];
      for (const p of al) { p.boost = Math.max(0, (p.boost || 0) - d); p.safe = Math.max(0, (p.safe || 0) - d); p.d = Math.min(338, p.d + (p.safe ? Math.max(0, p.dv) : p.dv - pull) * d); p.dv *= 1 - 1.1 * d; if (p.d < 135) race.danger = true; if (p.d < 98) fall.push(p); }
      this.place(race, d); for (const p of race.mix(fall)) knock(race, p);
    },
  },
  // ---------- 두근두근 집게: 당첨 등수는 집게가, 나머지는 관으로 쏙 ----------
  claw: {
    init(race, n) {
      const cols = n > 24 ? 9 : 6, r = n > 30 ? 34 : n > 20 ? 38 : 44; race.claw = { x: CX, y: 150, open: 1, s: 'mix', t: 0 }; race.grabs = race.targets.length > 5 ? race.targets.slice(0, 3) : race.targets; race.slip = race.rand() < 0.4 ? race.pick(race.grabs) : 0; race.held = race.aim = 0;
      for (const p of race.runners) { p.r = r; p.x = 105 + (p.slot % cols) * (510 / (cols - 1)); p.y = 740 - Math.floor(p.slot / cols) * r * 1.9; }
    },
    step(race, d) {
      const c = race.claw, { rand, rnd } = race, al = alive(race), next = race.finishedCount + 1; c.t += d; const q = race.runners.find((p) => p.id === race.aim);
      const toss = c.s === 'mix' && c.t < (race.finishedCount ? 0.5 : 2.3); if (toss) for (const p of al) if (p.y > 470 && rand() < d * 7) { p.vy -= rnd(450, 950); p.vx += rnd(-420, 420); }
      if (c.s === 'mix') { c.x += (CX + Math.sin(race.t * 3) * 220 - c.x) * Math.min(1, d * 4); c.y += (150 - c.y) * Math.min(1, d * 5); c.open = Math.min(1, c.open + d * 3); if (c.t > (race.finishedCount ? 1.1 : 3)) this.turn(race); }
      else if (c.s === 'tube') { if (c.t > 0.26) { const p = race.pick(al); put(race, p, next, { out: true }); this.after(race); } }
      else if (c.s === 'go') { c.x += clamp((q.x - c.x) * 5, -380, 380) * d; if (c.t > 1 && Math.abs(c.x - q.x) < 10) { c.s = 'down'; fx(race, 'down', {}); } }
      else if (c.s === 'down') { c.x += (q.x - c.x) * 9 * d; c.y += 360 * d; if (c.y > q.y - 62) { c.s = 'grab'; c.t = 0; race.held = q.id; fx(race, 'grab', { x: q.x, y: q.y }); } }
      else if (c.s === 'grab') { c.open = Math.max(0, c.open - d * 3.5); if (c.t > 0.5) c.s = 'up'; }
      else if (c.s === 'up') {
        c.y -= 220 * d; if (race.slip === next && c.y < 430) { race.slip = 0; race.held = race.aim = 0; q.vy = 80; c.s = 'mix'; c.t = 0; shout(race, '앗, 놓쳤다!', '#FF8AD8'); fx(race, 'slip', { x: q.x, y: q.y }); }   // 놓치면 처음부터 다시 무작위로 골라요
        else if (c.y < 190) { race.held = race.aim = 0; put(race, q, next, { claw: true }); this.after(race); }
      }
      for (const p of al) {
        if (p.id === race.held) { p.x = c.x; p.y = c.y + 62; p.vx = p.vy = 0; p.a *= 0.96; continue; }
        p.vy += 1100 * d; p.vx *= 1 - 0.8 * d; p.vy *= 1 - 0.4 * d; if (c.s === 'down' && p !== q) { const x = p.x - c.x, l = Math.hypot(x, p.y - c.y - 20); if (l < 84) p.vx += (x < 0 ? -1 : 1) * 2600 * d; }
        p.x += p.vx * d; p.y += p.vy * d; p.a += p.vx * d / p.r;
      }
      const free = al.filter((p) => !p.finished && p.id !== race.held); for (let i = 0; i < 2; i++) collide(race, free, 0.15);
      for (const p of free) { if (p.x < 60 + p.r) { p.x = 60 + p.r; p.vx = Math.abs(p.vx) * 0.4; } if (p.x > 660 - p.r) { p.x = 660 - p.r; p.vx = -Math.abs(p.vx) * 0.4; } if (p.y > 800 - p.r) { p.y = 800 - p.r; p.vy = -Math.abs(p.vy) * 0.3; p.vx *= 1 - 4 * d; } if (p.y < 215) { p.y = 215; p.vy = Math.abs(p.vy) * 0.3; } }
    },
    turn(race) { const c = race.claw; c.t = 0; if (race.grabs.includes(race.finishedCount + 1)) { c.s = 'go'; race.aim = race.pick(alive(race)).id; } else c.s = 'tube'; },
    after(race) {
      if (race.finishedCount >= race.targets.at(-1)) { race.done = true; return; }
      const c = race.claw; if (c.s === 'up') { c.s = 'mix'; c.t = 0; } else this.turn(race);
    },
  },
  // ---------- 슝 대포: 가장 멀리 날아가면 1등 ----------
  cannon: {
    init(race, n) {
      const { rnd } = race; race.next = 3.6; race.things = []; race.tail = 0; let run = 0; for (let x = 820; x < 20000; x += rnd(190, 330)) { const k = run > 1 ? 'box' : race.pick(['jump', 'ring', 'cloud', 'box', 'box']); run = k === 'box' ? 0 : run + 1; race.things.push({ k, x, y: rnd(250, 650), h: 0, it: k === 'box' ? race.pick(['rocket', 'rocket', 'wing', 'wing', 'spring', 'spring', 'star', 'star', 'weight']) : '' }); }
      const gap = Math.min(0.12, 3 / n); for (const p of race.runners) { p.r = 26; p.x = 120; p.y = 640; p.wait = 0.5 + p.slot * gap; p.fire = 0; p.stop = 0; p.wing = p.spring = 0; p.seen = new Set(); }
      race.last = 0.5 + n * gap;
    },
    step(race, d) {
      const { rnd } = race; for (const o of race.things) if (o.h) o.h = Math.max(0, o.h - d * 3);
      if (race.t > race.next && race.t < 14) { race.next = race.t + rnd(1.3, 2); const a = race.runners.filter((p) => p.fire && !p.stop && p.vx > 60); if (a.length > 2) { const p = race.pick(a); p.rocket = 0.8; p.vx += 400; p.vy -= 260; race.events.push({ t: race.t, kind: 'rocket', id: p.id }); fx(race, 'rocket', { x: p.x, y: p.y }); } }
      race.tail = Math.max(0, race.tail - d);
      for (const p of race.runners) {
        p.wing = Math.max(0, p.wing - d); p.rocket = Math.max(0, p.rocket - d); p.sq *= 1 - 6 * d;
        if (!p.fire) { if (race.t > p.wait) { p.fire = 1; p.x = 205; p.y = 560; const a = rnd(0.65, 0.95), v = rnd(980, 1280); p.vx = Math.cos(a) * v; p.vy = -Math.sin(a) * v; fx(race, 'fire', { id: p.id, x: 205, y: 560 }); } continue; }
        if (p.stop) continue; if (race.tail) p.vx += 210 * d; p.vy += (p.wing > 0 && p.vy > -60 ? 150 : 760) * d; if (p.wing > 0) p.vy = Math.min(p.vy, 130); p.vx *= 1 - 0.05 * d; p.x += p.vx * d; p.y += p.vy * d; p.a += p.vx * d / 80; if (p.y < 40 && p.vy < 0) p.vy *= 1 - 2 * d;
        for (const o of race.things) {
          const x = p.x - o.x; if (x > 75 || x < -75) continue;
          if (o.k === 'jump') { if (Math.abs(x) < 62 && p.y > GROUND - 52 && p.vy > 0 && !p.seen.has(o)) { p.seen.add(o); p.vy = -Math.abs(p.vy) * 0.75 - 330; p.vx += 70; p.sq = 0.8; o.h = 1; fx(race, 'jump', { x: p.x, y: GROUND - 20 }); } }
          else if (Math.hypot(x, p.y - o.y) < 66 && !p.seen.has(o)) { p.seen.add(o); if (o.took) continue; o.h = 1; if (o.k === 'box') { o.took = true; power(race, p, o.it); fx(race, 'box', { x: o.x, y: o.y, id: p.id }); race.events.push({ t: race.t, kind: 'item', id: p.id, it: o.it, name: POWERS[o.it] }); } else if (o.k === 'ring') { p.vx += 240; p.vy -= 90; fx(race, 'ring', { x: p.x, y: p.y }); } else { p.vy = -rnd(120, 420); p.vx *= 0.82; fx(race, 'cloud', { x: p.x, y: p.y }); } }
        }
        if (p.y > GROUND - p.r) { p.y = GROUND - p.r; if (p.vy > 90) fx(race, 'land', { x: p.x, y: GROUND }); if (p.spring > 0) { p.spring--; p.vy = -640; p.vx += 130; p.sq = 1; fx(race, 'jump', { x: p.x, y: GROUND - 20 }); continue; } p.vy *= -0.56; p.vx *= 0.8; if (Math.abs(p.vy) < 60) { p.vy = 0; p.vx *= 1 - 1.6 * d; if (p.vx < 14) { p.stop = 1; p.vx = 0; } } }
      }
      if (race.t > race.last && (race.runners.every((p) => p.stop) || race.t > 45)) { for (const [i, p] of [...race.runners].sort((a, b) => b.x - a.x).entries()) put(race, p, i + 1, { quiet: !race.targets.includes(i + 1) }); race.done = true; }
    },
  },
  // ---------- 번개 사다리: 도착 칸의 등수는 마지막에 열려요 ----------
  ladder: {
    init(race, n) {
      const { rand } = race, gap = clamp(640 / (n - 1), 42, 130); race.gap = gap; race.width = gap * (n - 1); race.rungs = []; race.goals = race.mix(race.runners.map((_, i) => i + 1)); race.open = 0;
      for (let r = 0; r < 17; r++) { let i = Math.floor(rand() * 2); while (i < n - 1) { if (rand() < 0.46) { race.rungs.push({ i, y: LADDER.top + 26 + r * 30, h: 0 }); i += 2; } else i++; } }
      race.runners.forEach((p, i) => { p.r = Math.min(26, gap * 0.42); p.c = i; p.x = i * gap; p.y = LADDER.top; p.path = [[p.x, p.y]]; p.go = null; p.arrived = false; });
    },
    step(race, d) {
      for (const r of race.rungs) if (r.h) r.h = Math.max(0, r.h - d * 2);
      if (race.open) { race.open += d; if (race.open > 1.7) { for (const p of race.runners) put(race, p, race.goals[p.c], { quiet: !race.targets.includes(race.goals[p.c]), strike: race.targets.length <= 5 }); race.done = true; } return; }
      const near = race.runners.every((p) => p.y > LADDER.bottom - 140), v = near ? 66 : 100;
      for (const p of race.runners) {
        if (p.arrived) continue;
        if (p.go) { const tx = p.go.to * race.gap, s = Math.sign(tx - p.x), m = Math.max(330, race.gap * 6) * d; if (Math.abs(tx - p.x) <= m) { p.x = tx; p.c = p.go.to; p.go = null; p.path.push([p.x, p.y]); } else p.x += s * m; }
        else {
          const y0 = p.y; p.y += v * d; const r = race.rungs.find((q) => q.y > y0 && q.y <= p.y && (q.i === p.c || q.i === p.c - 1));
          if (r) { p.y = r.y; p.path.push([p.x, r.y]); p.go = { to: r.i === p.c ? r.i + 1 : r.i }; r.h = 0.8; fx(race, 'cross', { id: p.id, x: p.x, y: p.y }); }
          else if (p.y >= LADDER.bottom) { p.y = LADDER.bottom; p.arrived = true; p.path.push([p.x, p.y]); }
        }
      }
      if (race.runners.every((p) => p.arrived)) { race.open = 0.001; fx(race, 'drum', {}); shout(race, '두구두구…', '#FFE45C'); }
    },
  },
};

export function stepParty(race, dt) {
  if (race.done) return race; race.acc += Math.min(dt, 0.1);
  while (race.acc >= H && !race.done) { race.acc -= H; race.t += H; GAMES[race.game].step(race, H); if (race.t > 150) throw new Error('끝나지 않아요'); }
  if (race.done) race.acc = 0; return race;
}
export function partyStandings(race) {
  const up = race.game === 'arena' || race.game === 'hole', live = race.game === 'cannon' ? (a, b) => b.x - a.x : race.game === 'hole' ? (a, b) => b.d - a.d : (a, b) => a.id - b.id;
  return [...race.runners].sort((a, b) => (a.finished && b.finished ? a.place - b.place : a.finished !== b.finished ? (a.finished === up ? 1 : -1) : live(a, b)));
}
export function simulateParty(entrants, opts) { const race = createParty(entrants, opts); while (!race.done) { race.fx.length = 0; stepParty(race, 0.05); } return race; }
