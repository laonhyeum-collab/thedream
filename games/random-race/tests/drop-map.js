// 맵 하나를 끝까지 여러 번 돌려 보는 시험(맵마다 파일이 따로라 동시에 돌아요)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeEntrants } from '../js/race.js';
import { simulateDrop, DW } from '../js/drop.js';

export function checkMap(map) {
  test(`${map}: 2·18·40명, 코스 길이마다 끝까지 달리고 모두 한 번씩 들어와요`, () => {
    for (const n of [2, 18, 40]) for (const len of [1, 2, 3]) for (const seed of [3, 77, 2024]) {
      const r = simulateDrop(makeEntrants({ count: n }), { seed, mode: 'order', map, len });
      assert.equal(new Set(r.order).size, n);
      assert.ok(r.t < 140, `${n}명 길이${len} ${r.t.toFixed(1)}초(시간 끝까지 감)`);
      for (const p of r.runners) assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y) && p.x > -60 && p.x < DW + 60);
    }
  });
  test(`${map}: 번호에 상관없이 고르게 뽑혀요(1등·꼴등)`, () => {
    const n = 8, N = 240, ent = makeEntrants({ count: n }), first = Array(n + 1).fill(0), last = Array(n + 1).fill(0);
    for (let s = 1; s <= N; s++) { const r = simulateDrop(ent, { seed: s * 7919, mode: 'order', map, len: 1 }); first[r.order[0]]++; last[r.order[n - 1]]++; }
    for (const c of [first, last]) { const chi = c.slice(1).reduce((a, v) => a + (v - N / n) ** 2 / (N / n), 0); assert.ok(chi < 24.3, `치우침 ${chi.toFixed(1)}: ${c.slice(1)}`); }   // 카이제곱 7, p=0.001
  });
}

