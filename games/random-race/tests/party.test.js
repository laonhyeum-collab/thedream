import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeEntrants, winners } from '../js/race.js';
import { PARTY, simulateParty } from '../js/party.js';

for (const game of Object.keys(PARTY)) {
  test(`${game}: 2·18·40명이 끝까지, 모두 등수가 하나씩`, () => {
    for (const n of [2, 3, 18, 40]) for (const seed of [3, 77, 2024, 991]) {
      const r = simulateParty(makeEntrants({ count: n }), { seed, mode: 'order', game });
      assert.equal(new Set(r.order).size, n); assert.equal(r.finishedCount, n); assert.ok(r.t < 60, `${n}명 ${r.t.toFixed(1)}초`);
      for (const p of r.runners) { assert.equal(r.order[p.place - 1], p.id); assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y)); }
    }
  });
  test(`${game}: 당첨 방식 6가지`, () => {
    const ent = makeEntrants({ count: 20 }), go = (o) => simulateParty(ent, { seed: 8, game, ...o }), places = (o) => winners(go(o)).map((p) => p.place);
    assert.deepEqual(places({ mode: 'win' }), [1]); assert.deepEqual(places({ mode: 'last' }), [20]); assert.deepEqual(places({ mode: 'top', k: 3 }), [1, 2, 3]);
    assert.equal(places({ mode: 'top', k: 12 }).length, 12); assert.deepEqual(places({ mode: 'pick', picks: [15, 3, 7] }), [3, 7, 15]); assert.equal(places({ mode: 'order' }).length, 20);
    const l = go({ mode: 'lucky' }); assert.equal(winners(l)[0].place, l.targets[0]);
  });
  test(`${game}: 번호에 상관없이 고르게 뽑혀요(1등·꼴등)`, () => {
    const n = 8, N = 400, ent = makeEntrants({ count: n }), first = Array(n + 1).fill(0), last = Array(n + 1).fill(0);
    for (let s = 1; s <= N; s++) { const r = simulateParty(ent, { seed: s * 7919, mode: 'order', game }); first[r.order[0]]++; last[r.order[n - 1]]++; }
    for (const c of [first, last]) { const chi = c.slice(1).reduce((a, v) => a + (v - N / n) ** 2 / (N / n), 0); assert.ok(chi < 24.3, `치우침 ${chi.toFixed(1)}: ${c.slice(1)}`); }
  });
}
