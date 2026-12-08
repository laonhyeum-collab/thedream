import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CODE_LEVELS, bubbleQ, bubbleStars, rng, ROBOT_STAGES, parseMap, run, shortest, robotStars } from '../js/logic.js';

const solve = (text) => {
  const t = text.replace('−', '-').replace('×', '*').replace('÷', '/');
  if (t.includes('□')) { const [a, s] = t.split('+ □ ='); return String(Number(s) - Number(a)); }
  const f = /^(\d+)\/(\d+) ([+-]) (\d+)\/(\d+)$/.exec(t);
  if (f) return `${f[3] === '+' ? +f[1] + +f[4] : f[1] - f[4]}/${f[2]}`;
  const v = Function(`return (${t})`)();
  return t.includes('.') ? v.toFixed(1) : String(v);
};
test('버블팡: 학년마다 정답이 맞고 보기 4개(겹침 없음)', () => {
  for (const band of [1, 2, 3]) {
    const r = rng(band * 7);
    for (let i = 0; i < 300; i++) {
      const q = bubbleQ(band, r);
      assert.equal(q.opts.length, 4, q.text); assert.equal(new Set(q.opts).size, 4, q.text);
      assert.ok(q.opts.includes(q.ans), q.text); assert.equal(solve(q.text), q.ans, q.text);
      if (band === 1) assert.ok(Number(q.ans) <= 20 && Number(q.ans) >= 0);
      if (band === 3) assert.ok(/[./]/.test(q.ans));
    }
  }
  assert.deepEqual([0, 1, 2, 3, 4, 9].map(bubbleStars), [3, 3, 2, 2, 1, 1]);
});
test('로봇 길 찾기: 모든 판은 풀 수 있고, 학년이 올라갈수록 길어요', () => {
  for (const band of [1, 2, 3]) {
    ROBOT_STAGES[band].forEach((rows, i) => {
      const m = parseMap(rows); assert.ok(m.start && m.goal, `${band}-${i + 1}`);
      const n = shortest(m, band); assert.ok(Number.isFinite(n), `${band}-${i + 1} 풀 수 없음`);
      if (band === 1) assert.ok(n <= 8, `${band}-${i + 1}: ${n}`);
      if (band === 3) assert.ok(m.hasKey);
    });
  }
});
test('로봇: 벽·잠긴 문·도착', () => {
  const m = parseMap(['S#G']);
  assert.equal(run(m, ['right']).end, 'wall');
  const d = parseMap(['SDG']);
  assert.equal(run(d, ['fwd']).end, 'locked');
  const k = parseMap(['KSDG']);
  assert.equal(run(k, ['turnL', 'turnL', 'fwd', 'turnR', 'turnR', 'fwd', 'fwd', 'fwd']).end, 'goal');
  assert.equal(shortest(k, 2), 8);
  assert.equal(run(parseMap(['S.G']), ['right']).end, 'short');
  assert.deepEqual([robotStars(5, 5), robotStars(7, 5), robotStars(8, 5)], [3, 2, 1]);
});

test('코딩: 학년 없이 15단계(화살표 5 · 돌기 5 · 열쇠 5)', () => {
  assert.equal(CODE_LEVELS.length, 15);
  assert.deepEqual(CODE_LEVELS.map((l) => l.mode).join(','), 'arrow,arrow,arrow,arrow,arrow,' + 'turn,'.repeat(10).slice(0, -1));
});
