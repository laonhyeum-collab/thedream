import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeEntrants, winners } from '../js/race.js';
import { simulateKart, trackPoint, LAP, TRACK, lapOf, createKart, stepKart } from '../js/kart.js';

test('트랙: 한 바퀴 돌면 제자리, 길은 이어져요', () => {
  const a = trackPoint(0), b = trackPoint(LAP);
  assert.ok(Math.hypot(a.x - b.x, a.y - b.y) < 1e-6);
  for (let s = 0; s < LAP; s += 10) { const p = trackPoint(s), q = trackPoint(s + 10); assert.ok(Math.hypot(p.x - q.x, p.y - q.y) < 11, `s=${s}`); }
});

test('카트 레이스: 3바퀴, 20~40초, 당첨 방식 그대로', () => {
  for (const n of [2, 25, 40]) for (const seed of [4, 77]) {
    const r = simulateKart(makeEntrants({ count: n }), { seed, mode: 'order' });
    assert.ok(r.t >= 18 && r.t <= 42, `${n}명 ${r.t.toFixed(1)}초`);
    assert.equal(new Set(r.order).size, n);
    assert.ok(r.runners.every((p) => p.prog >= TRACK.laps * LAP));
  }
  const w = simulateKart(makeEntrants({ count: 10 }), { seed: 3, mode: 'top', k: 3 });
  assert.deepEqual(winners(w).map((p) => p.place), [1, 2, 3]);
  const r = simulateKart(makeEntrants({ count: 20 }), { seed: 8, mode: 'win' });
  assert.ok(r.events.some((e) => e.kind === 'boost') && r.events.some((e) => e.kind === 'snow'), '부스터·눈뭉치 사건');
});

test('카트 공정: 출발 칸이 섞여 누구나 1등이 될 수 있어요', () => {
  const ent = makeEntrants({ count: 8 });
  const wins = new Map();
  for (let s = 1; s <= 300; s++) { const r = simulateKart(ent, { seed: s * 7919, mode: 'win' }, 1 / 30); wins.set(r.order[0], (wins.get(r.order[0]) || 0) + 1); }
  for (const e of ent) { const c = wins.get(e.id) || 0; assert.ok(c >= 15 && c <= 70, `${e.id}번 ${c}/300`); }
  const race = createKart(ent, { seed: 1 });
  for (let i = 0; i < 60; i++) stepKart(race, 1 / 30);
  assert.equal(lapOf(race.runners[0]), 1);
});
