// 배 여행 규칙: 뱃길 순서 · 퍼즐이 풀리는지 · 기록 합치기 · 도장과 출항
import { test } from 'node:test';
import { layout, route, GAP } from '../voyage/route.js';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { MAP, PORTS, dots, px, pz } from '../voyage/map-data.js';
import { ROUTE } from '../course/world/route.js';
import * as T from '../voyage/puzzle-logic.js';
import { PUZZLES, KINDS } from '../voyage/puzzle-data.js';
import { merge, solve, solved, sail, canSail, hasPuzzle, stamped } from '../voyage/state.js';
test('30주: 순서가 뱃길과 같고 부산에서 떠나 인천에 도착, 국기 파일이 있어요', () => {
  assert.deepEqual(PORTS.map((p) => p.id), ROUTE.map((r) => r.id)); PORTS.forEach((p, i) => { assert.equal(p.week, i + 1); assert.ok(existsSync(new URL(`../voyage/flags/${p.cc}.webp`, import.meta.url)), p.cc); });
  assert.equal(PORTS[0].port, '부산'); assert.equal(PORTS[29].port, '인천');
});
test('바닷길은 땅을 길게 가로지르지 않아요(항구 앞과 운하만)', () => {
  const land = (x, z) => MAP.rows[Math.floor(z + 25)]?.[Math.floor(x + 60)] === '#';
  for (let i = 1; i < 30; i++) { const D = dots(i, 0.25), ends = [PORTS[i - 1], PORTS[i]].map((p) => [px(p.at[1]), pz(p.at[0])]); let run = 0, max = 0; for (const [x, z] of D) { run = land(x, z) && ends.every(([a, b]) => Math.hypot(a - x, b - z) > 2) ? run + 0.25 : 0; max = Math.max(max, run); } assert.ok(max <= 3, `${PORTS[i].name}(${i + 1}주) 가는 길이 땅 위로 ${max}칸`); }
});
test('나라 퍼즐이 모두 풀려요', () => {
  for (const [id, L] of Object.entries(PUZZLES)) {
    assert.ok(ROUTE.some((r) => r.id === id)); for (const k of KINDS) assert.ok(L[k.id]?.title && L[k.id].say, id + k.id);
    assert.ok(T.boardSolution(L.board.w, L.board.h, L.board.pieces), id + ' 판'); assert.ok(T.slideBest(L.slide.boats) > 0, id + ' 배');
    for (let i = 0; i < 40; i++) { const r = T.makeRound(L.number.max); assert.equal(T.matches(r, L.number.max).length, 1, id + ' 숫자 답은 하나'); }
  }
});
test('기록 합치기: 한 번 한 일은 사라지지 않아요', () => {
  const m = merge({ w1: { answers: [1, null, 2], done: true }, stamps: ['korea'], pz: { korea: { board: 1 } }, nick: '바다' }, { w1: { answers: [null, 0] }, w2: { sailed: true }, stamps: ['japan'], pz: { korea: { slide: 1 }, japan: { number: 1 } } });
  assert.deepEqual(m.w1, { answers: [1, 0, 2], done: true }); assert.deepEqual(m.stamps, ['korea', 'japan']); assert.deepEqual(m.pz, { korea: { board: 1, slide: 1 }, japan: { number: 1 } }); assert.equal(m.nick, '바다'); assert.equal(m.w2.sailed, true);
  assert.ok(JSON.stringify(PORTS.reduce((a, p) => ({ ...a, ['w' + p.week]: { answers: [0, 1, 2, 0, 1], done: true, sailed: true, app: true }, pz: { ...a.pz, [p.id]: { tangram: 1, board: 1, slide: 1, number: 1 } }, stamps: [...a.stamps, p.id] }), { pz: {}, stamps: [] })).length < 8000, '30주를 다 해도 저장 칸에 들어가요');
});
test('도장과 출항: 퍼즐 네 개면 도장, 수업 마침이면 누구나 출발', () => {
  const t = {}, k = PORTS[0]; assert.equal(canSail(t, k, false), false); assert.equal(canSail(t, k, true), true);
  KINDS.slice(0, 3).forEach((q) => assert.equal(solve(t, k, q.id), false)); assert.equal(solve(t, k, 'number'), true); assert.equal(solve(t, k, 'number'), false); assert.equal(solved(t, 'korea'), 4); assert.ok(canSail(t, k, false));
  assert.equal(sail({}, k), false, '퍼즐을 안 풀고 떠나면 도장은 아직'); const c = PORTS[2]; if (!hasPuzzle(c)) { assert.equal(sail(t, c), true); assert.ok(stamped(t, c)); }
  const end = PORTS[29]; assert.equal(hasPuzzle(end), false); assert.equal(stamped(t, end), false); sail(t, end); assert.ok(stamped(t, end));
});

test('뱃길: 어느 섬에서 어느 섬으로 가도 섬에 부딪히지 않고 닿아요', () => {
  for (const tall of [true, false]) for (let n = 1; n <= 8; n++) {
    const P = layout(n, tall); for (const a of P) for (const p of P) assert.ok(Math.hypot(p.x - a.dock[0], p.z - a.dock[1]) >= p.r + GAP - 0.01, `배 대는 곳이 섬과 겹쳐요 ${tall} ${n}`);
    for (const a of P) for (const b of P) if (a !== b) { let q = a.dock, len = 0; const way = route(a.dock, b.dock, P); assert.deepEqual(way.at(-1), b.dock);
      for (const w of way) { const d = Math.hypot(w[0] - q[0], w[1] - q[1]); len += d; for (let i = 0; i <= 40; i++) for (const p of P) assert.ok(Math.hypot(p.x - q[0] - (w[0] - q[0]) * i / 40, p.z - q[1] - (w[1] - q[1]) * i / 40) >= p.r + GAP - 0.6, `길이 섬을 지나요 ${tall} ${n}`); q = w; }
      assert.ok(len < 130, `너무 돌아가요 ${len}`); }
  }
});
test('마을 관광: 걷는 길, 등불, 학년 단계, 할 일 순서, 문제 답', async () => {
  const { walk, onRoad, lampsOn, level, nextStop, ROAD } = await import('../voyage/tour/path.js'), F = (await import('../course/tour/finland.js')).default;
  const at = { deer: [-0.35, -4.9], work: [3.6, -9.6], post: [-2.2, -16.4], play: [3.4, -24], aurora: [-0.6, -33.6] };
  for (const a of Object.values(at)) for (const b of Object.values(at)) { const w = walk(a, b); assert.deepEqual(w.at(-1), b); for (const [x] of w.slice(0, -1)) assert.ok(Math.abs(x) <= ROAD); }
  assert.deepEqual(onRoad(30, -90), [ROAD, -36]);
  for (const n of [4, 6]) { assert.equal(lampsOn({ week: 1 }, n), 0); assert.equal(lampsOn({ week: n, port: true }, n), 8); assert.equal(lampsOn({ week: 12 }, n), 8); let last = -1; for (let w = 1; w <= n; w++) { const v = lampsOn({ week: w, port: true }, n); assert.ok(v > last); last = v; } }
  assert.equal(level('1~2학년'), 'low'); assert.equal(level('3~4학년'), 'high'); assert.equal(level('5·6학년 A'), 'high'); assert.equal(level('토요반'), 'high');
  assert.equal(nextStop({ sheet: 1, app: 1 }), 'post'); assert.equal(nextStop({ sheet: 1, sheetDone: 1, app: 1 }), 'work'); assert.equal(nextStop({ app: 1, appDone: 1, seen: { deer: 1 } }), 'post'); assert.equal(nextStop({ seen: { deer: 1, post: 1, aurora: 1 } }), '');
  for (const s of Object.values(F.sights)) for (const L of [s.low, s.high]) { assert.equal(L.length, 3); for (const q of L) assert.ok(q.choices[q.answer]); }
  assert.deepEqual(merge({ tour: { finland: { deer: 1 } } }, { tour: { finland: { post: 1 } } }).tour, { finland: { deer: 1, post: 1 } });
});
test('나라 거리: 글과 풍경 자리, 할 일 순서, 등불', async () => {
  const { nextStop, lampsFor } = await import('../voyage/tour/path.js'), { STREETS } = await import('../voyage/tour/places.js'), { PORTS } = await import('../voyage/map-data.js'), fs = await import('node:fs');
  for (const id of Object.keys(STREETS)) {
    assert.ok(PORTS.some((p) => p.id === id)); const T = (await STREETS[id].text()).default, K = Object.keys(T.sights), src = fs.readFileSync(new URL(`../voyage/tour/${id}.js`, import.meta.url), 'utf8'); assert.equal(T.id, id); assert.equal(K.length, 3); assert.ok(K.includes(T.letter));
    for (const k of K) { const s = T.sights[k]; assert.ok(new RegExp(`\\b${k}: \\{ at:`).test(src), `${id} ${k} 자리가 없어요`); assert.ok(T.why[k] && s.after && s.act && s.look.length >= 3); assert.ok(fs.existsSync(new URL(`../voyage/tour/img/${id}-${k}.webp`, import.meta.url))); for (const L of [s.low, s.high]) { assert.equal(L.length, 3); assert.equal(new Set(L.map((q) => q.answer)).size, 3, '답 자리가 골고루'); for (const q of L) { assert.ok(q.choices[q.answer]); assert.equal(new Set(q.choices).size, q.choices.length); } } }
  }
  const S = ['a', 'b', 'c'], d = { sheet: 1, app: 1, puzzle: 1, port: 1, seen: {} }; assert.equal(nextStop(d, S, 'a'), 'a'); d.sheetDone = 1; assert.equal(nextStop(d, S, 'a'), 'work'); d.appDone = 1; assert.equal(nextStop(d, S, 'a'), 'puzzle'); d.puzzleDone = 1; assert.equal(nextStop(d, S, 'a'), 'a'); assert.equal(lampsFor(d, S), 4);
  d.seen = { a: 1, b: 1, c: 1 }; assert.equal(nextStop(d, S, 'a'), ''); assert.equal(lampsFor(d, S), 8); d.canGo = true; assert.equal(nextStop(d, S, 'a'), 'port'); d.sailed = 1; assert.equal(nextStop(d, S, 'a'), '');
});
