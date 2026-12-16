import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, reveal, clueSort, clueCompare, guess, flavorOf, starsOf, sortPos, supplyLeft, alive, useHint } from '../js/rules.js';

const seeded = (s = 7) => () => ((s = (s * 16807) % 2147483647) / 2147483647);

test('젤리 맛·별은 숫자로 정해져요', () => {
  assert.equal(flavorOf(1), 0); assert.equal(flavorOf(5), 4); assert.equal(flavorOf(6), 0); assert.equal(flavorOf(60), 4);
  assert.equal(starsOf(1), 1); assert.equal(starsOf(6), 2); assert.equal(starsOf(11), 3); assert.equal(starsOf(16), 1); assert.equal(starsOf(60), 3);
  for (let f = 0; f < 5; f++) assert.equal(Array.from({ length: 60 }, (_, i) => i + 1).filter((n) => flavorOf(n) === f).length, 12);
});

test('새 게임: 모둠마다 맛별 하나씩 5개, 작은 수부터, 겹치지 않아요', () => {
  const g = newGame(['가', '나', '다', '라', '마', '바'], seeded());
  const all = [...g.teams.flatMap((t) => t.rack), ...g.center, ...g.supply.flat()];
  assert.equal(all.length, 60); assert.equal(new Set(all).size, 60);
  for (const t of g.teams) {
    assert.deepEqual(t.rack.map(flavorOf).sort(), [0, 1, 2, 3, 4]);
    assert.deepEqual(t.rack, t.rack.slice().sort((a, b) => a - b));
  }
  assert.deepEqual(g.center.map(flavorOf), [0, 1, 2, 3, 4]);
  assert.equal(supplyLeft(g), 60 - 30 - 5);
  assert.throws(() => newGame(['혼자']));
});

test('차례: 뒤집기 → 단서(줄 세우기) → 다음 모둠', () => {
  const g = newGame(['가', '나'], seeded(3));
  assert.throws(() => clueSort(g, g.center[0]));
  const n = reveal(g, 2);
  assert.equal(flavorOf(n), 2); assert.equal(g.center.length, 6); assert.equal(g.phase, 'clue');
  assert.throws(() => reveal(g, 1));
  const pos = clueSort(g, n);
  assert.equal(pos, sortPos(g.teams[0].rack, n));
  assert.deepEqual(g.teams[0].sorts[pos], [n]);
  assert.equal(g.center.length, 5); assert.equal(g.turn, 1); assert.equal(g.phase, 'reveal');
});

test('비교하기: 별 개수가 같은지', () => {
  const g = newGame(['가', '나'], seeded(5));
  reveal(g, 0); const n = g.center[0]; const same = clueCompare(g, n, 3);
  assert.equal(same, starsOf(n) === starsOf(g.teams[0].rack[3]));
  assert.deepEqual(g.teams[0].cmps[3], [{ n, same }]);
});

test('알았다!: 맞히면 승리, 틀리면 탈락, 마지막 남은 모둠 승리', () => {
  let g = newGame(['가', '나', '다'], seeded(9));
  assert.deepEqual(guess(g, 1, g.teams[1].rack), { ok: true, winner: 1 });
  assert.throws(() => reveal(g, 0));
  g = newGame(['가', '나', '다'], seeded(9));
  assert.equal(guess(g, 0, [1, 2, 3, 4, 5]).ok, false);
  assert.equal(g.turn, 1); assert.deepEqual(alive(g), [1, 2]);
  const r = guess(g, 2, [1, 2, 3, 4, 5]);
  assert.equal(r.winner, 1); assert.equal(r.last, true);
});

test('젤리가 다 떨어지면 단서 없이 맞히기만', () => {
  const g = newGame(['가', '나'], seeded(11));
  let guard = 0;
  while (g.phase !== 'done' && guard++ < 200) {
    if (g.phase === 'reveal') { const f = g.supply.findIndex((s) => s.length); reveal(g, f); }
    clueSort(g, g.center[0]);
  }
  assert.equal(g.phase, 'done'); assert.equal(supplyLeft(g), 0); assert.equal(g.center.length, 0);
  const total = g.teams.reduce((a, t) => a + t.sorts.flat().length, 0);
  assert.equal(total, 60 - 10);
});

test('힌트: 모둠마다 2번, 서로 다른 젤리, 범위 안에 진짜 숫자', () => {
  const g = newGame(['가', '나'], seeded(3));
  const a = useHint(g, 0, seeded(5)), b = useHint(g, 0, seeded(9));
  assert.notEqual(a.k, b.k);
  for (const h of [a, b]) { const n = g.teams[0].rack[h.k]; assert.ok(n >= h.lo && n <= h.hi); assert.equal(h.hi - h.lo, 19); }
  assert.throws(() => useHint(g, 0), /2번까지/);
  assert.equal(useHint(g, 1).k >= 0, true);
});
