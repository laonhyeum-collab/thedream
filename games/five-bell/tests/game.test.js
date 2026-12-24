import test from 'node:test';
import assert from 'node:assert/strict';
import { createDeck, newGame, flip, ring, fiveKind, totals, partsOf, counts, isOver, ranking, KINDS } from '../js/game.js';

const seeded = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const sum = (a) => a.reduce((x, y) => x + y, 0);
const c = (kind, n) => ({ kind, n });
const board = (decks, piles, turn = 0) => ({ decks, piles, turn, hits: decks.map(() => 0), misses: decks.map(() => 0) });

test('카드는 56장, 간식마다 14장', () => {
  const d = createDeck();
  assert.equal(d.length, 56);
  for (const k of KINDS) assert.equal(d.filter((x) => x.kind === k).length, 14);
});

test('2~4명에게 고르게 나눠요', () => {
  for (const n of [2, 3, 4]) {
    const got = counts(newGame(n, seeded(3)));
    assert.equal(sum(got), 56);
    assert.ok(Math.max(...got) - Math.min(...got) <= 1);
  }
  assert.throws(() => newGame(5));
});

test('맨 위 카드만 세고, 딱 5일 때만 다섯이에요', () => {
  const g = board([[], []], [[c('fish', 4), c('fish', 2)], [c('fish', 3)]]);
  assert.equal(totals(g).fish, 5);
  assert.equal(fiveKind(g), 'fish');
  assert.deepEqual(partsOf(g, 'fish'), [2, 3]);
  g.piles[1].push(c('fish', 4));
  assert.equal(fiveKind(g), null);
});

test('맞게 치면 펼친 카드를 모두 갖고 다음 차례가 돼요', () => {
  const g = board([[c('donut', 1)], [c('donut', 1)]], [[c('fish', 2)], [c('pudding', 1), c('fish', 3)]]);
  const r = ring(g, 1, seeded(1));
  assert.equal(r.ok, true);
  assert.equal(r.won, 3);
  assert.deepEqual(counts(g), [1, 4]);
  assert.equal(g.turn, 1);
});

test('틀리면 다른 사람에게 한 장씩, 모자라면 있는 만큼만', () => {
  const g = board([[c('fish', 1)], [c('fish', 1)], [c('fish', 1)]], [[], [], []]);
  const r = ring(g, 0);
  assert.deepEqual(r.gave, [1]);
  assert.deepEqual(counts(g), [0, 2, 1]);
  assert.equal(g.turn, 1);
});

test('카드를 다 쓴 사람은 건너뛰지만 종을 맞게 치면 돌아와요', () => {
  const g = board([[], [c('fish', 1), c('fish', 3)], [c('donut', 1)]], [[c('fish', 2)], [], []], 0);
  assert.equal(flip(g).who, 1);
  assert.equal(fiveKind(g), 'fish');
  ring(g, 0);
  assert.equal(g.decks[0].length, 2);
});

test('끝까지 해도 카드 56장이 그대로이고 판이 끝나요', () => {
  for (let s = 1; s <= 200; s++) {
    const rng = seeded(s * 97), n = 2 + (s % 3), g = newGame(n, rng);
    let steps = 0;
    while (!isOver(g) && steps++ < 20000) {
      flip(g);
      if (fiveKind(g) && rng() < 0.7) ring(g, Math.floor(rng() * n), rng);
      else if (rng() < 0.03) ring(g, Math.floor(rng() * n), rng);
      assert.equal(sum(counts(g)), 56);
    }
    assert.ok(isOver(g), `씨앗 ${s}`);
  }
});

test('카드 수가 같으면 같은 등수', () => {
  const g = board([[c('fish', 1)], [c('fish', 1), c('fish', 1)], [c('fish', 1)]], [[], [], []]);
  assert.deepEqual(ranking(g).map((r) => [r.who, r.rank]), [[1, 1], [0, 2], [2, 2]]);
});
