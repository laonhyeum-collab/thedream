import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { BOXES } from '../js/units.js';
import { newLand, rollLand, canPut, spots, fits, put, skip, robotLand } from '../js/land.js';
import { newPath, moves, reason, step, robotPath, divisors } from '../js/path.js';
import { makeScale, newScale, tilt, level, solved, touch, both, divide, advise, doStep, stars, eq, robotStep, side } from '../js/scale.js';
import { fields, judge, hint, solution, solveSteps, makeSet, listNote } from '../js/quiz.js';
import { josa } from '../js/words.js';
const need = createRequire(import.meta.url), GEN = need('../../../math-drill/js/generators.js'), UNITS = need('../../../math-drill/js/units.js'), CON = need('../../../math-drill/js/concepts.js');
const rng = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };

test('단원 번호가 문제은행과 같고 개념도 있어요', () => {
  const ids = JSON.stringify(UNITS), con = JSON.stringify(CON);
  for (const b of BOXES) { assert.ok(ids.includes(`"${b.id}"`), b.id); assert.ok(con.includes(`"${b.id}"`)); assert.equal(b.set.length, 3); }
});
test('조사', () => { assert.equal(josa(3, '은', '는'), '3은'); assert.equal(josa(4, '은', '는'), '4는'); assert.equal(josa(20, '은', '는'), '20은'); assert.equal(josa(9, '을', '를'), '9를'); });

test('네모 땅: 겹치거나 밖으로 나가면 못 놓아요', () => {
  const g = newLand(BOXES[0].set[0], 2);
  assert.ok(put(g, 0, 0, 4, 6)); assert.equal(g.score[0], 24); assert.equal(g.turn, 1);
  assert.equal(put(g, 3, 5, 2, 2), null); assert.equal(canPut(g, 9, 9, 2, 1), false); assert.ok(put(g, 4, 0, 3, 3)); assert.equal(g.score[1], 9);
});
test('네모 땅: 로봇끼리 끝까지 — 점수는 칠한 칸 수와 같아요', () => {
  let turns = [];
  for (let s = 1; s <= 90; s++) {
    const r = rng(s), g = newLand(BOXES[0].set[s % 3], 1 + (s % 2), s % 5 === 0); let n = 0;
    while (!g.over) { const d = rollLand(g, r); assert.notEqual(d.opts[0], d.opts[1]); const m = robotLand(g, d, s % 3, r); if (m) { assert.ok([d.dan * m.b, m.spot[2] * m.spot[3]].every((v, _, a) => v === a[0])); assert.ok(put(g, ...m.spot)); } else { assert.ok(!d.opts.some((b) => fits(g, d.dan, b))); skip(g); } assert.ok(++n < 300); }
    assert.equal(g.score.reduce((a, b) => a + b), g.grid.filter((c) => c >= 0).length); turns.push(n);
  }
  console.log('땅 차례 수', Math.min(...turns), Math.max(...turns));
});

test('수 길: 갈 수 있는 돌과 설명이 언제나 같아요', () => {
  const g = newPath({ n: 30, cols: 6 }, 2); assert.deepEqual(moves(g), [2, 4, 6, 8, 10, 12, 14]);
  assert.ok(step(g, 12)); assert.deepEqual(moves(g), [1, 2, 3, 4, 6, 24]);
  for (let k = 1; k <= 30; k++) assert.equal(reason(g, k).ok, moves(g).includes(k), String(k));
  assert.equal(reason(g, 3).kind, '약수'); assert.equal(reason(g, 24).kind, '배수'); assert.match(reason(g, 5).text, /12 ÷ 5 = 2 ··· 2/);
  assert.equal(step(g, 5), false); assert.deepEqual(divisors(18), [1, 2, 3, 6, 9, 18]);
});
test('수 길: 어려운 로봇이 쉬운 로봇보다 잘해요', () => {
  let win = 0, len = 0; const N = 60;
  for (let s = 1; s <= N; s++) { const r = rng(s), g = newPath(BOXES[1].set[s % 3], 2), hard = s % 2; while (!g.over) assert.ok(step(g, robotPath(g, g.turn === hard ? 2 : 0, r))); if (g.loser !== hard) win++; len += g.used.length; }
  console.log('이긴 판', win, '/', N, '평균 길이', len / N); assert.ok(win > N * 0.75);
});
test('수 길: 쉬움·보통 로봇끼리는 길게 이어져요', () => { for (const lv of [0, 1]) { let len = 0; for (let s = 1; s <= 60; s++) { const r = rng(s), g = newPath(BOXES[1].set[s % 3], 2); while (!g.over) assert.ok(step(g, robotPath(g, lv, r))); len += g.used.length; } console.log('로봇', lv, '평균 길이', len / 60); assert.ok(len / 60 > 8); } });
test('수 길: 어려운 로봇도 금방 골라요', () => { const g = newPath(BOXES[1].set[2], 2); const t = performance.now(); let worst = 0; const r = rng(5); while (!g.over) { const a = performance.now(); step(g, robotPath(g, 2, r)); worst = Math.max(worst, performance.now() - a); } console.log('가장 오래 걸린 한 수', worst.toFixed(0), 'ms', performance.now() - t); assert.ok(worst < 1500); });

test('저울: 문제마다 처음에 평평하고, 도움말대로 하면 가장 적은 단계로 풀려요', () => {
  for (const kind of [1, 2, 3]) for (let s = 1; s <= 300; s++) {
    const g = makeScale(kind, rng(s * 7 + kind)); assert.equal(tilt(g), 0); assert.ok(!solved(g)); let n = 0; const e0 = eq(g);
    while (!solved(g)) { const a = advise(g); assert.ok(a, eq(g)); assert.ok(doStep(g, a).ok, `${e0} → ${eq(g)} ${JSON.stringify(a)}`); assert.ok(level(g) && tilt(g) === 0); assert.ok(++n < 6); }
    assert.equal(g.steps.length, g.min, e0); assert.equal(stars(g), 3); assert.equal(g.L.x ? g.R.n : g.L.n, g.sol);
  }
});
test('저울: 한쪽만 덜면 기울고, 다른 쪽도 덜면 한 단계로 적혀요', () => {
  const g = newScale({ x: 2, n: 3 }, { x: 0, n: 11 }, 4);
  for (let i = 0; i < 3; i++) touch(g, 'L', 'n'); assert.equal(tilt(g), -3); assert.equal(both(g, 'n', -1).ok, false); assert.equal(advise(g).op, 'touch');
  for (let i = 0; i < 3; i++) touch(g, 'R', 'n'); assert.ok(level(g)); assert.equal(g.steps.length, 1); assert.equal(g.steps[0].eq, '2x = 8'); assert.equal(g.steps[0].text, '양쪽에서 3 빼기');
  assert.equal(divide(g, 3).ok, false); assert.ok(divide(g, 2).ok); assert.ok(solved(g)); assert.equal(eq(g), 'x = 4'); assert.equal(stars(g), 3);
  assert.equal(side({ x: 1, n: -2 }), 'x − 2'); assert.equal(side({ x: 0, n: -2 }), '−2');
});
test('저울: 로봇은 언제나 끝까지 풀어요', () => { for (let s = 1; s < 200; s++) { const r = rng(s), g = makeScale(1 + (s % 3), r); let n = 0; while (!solved(g)) { const a = robotStep(g, s % 3, r); assert.ok(doStep(g, a).ok); assert.ok(++n < 20); } } });

test('문제 풀기: 모든 문제에 칸·힌트·풀이가 있고, 정답은 맞고 다른 답은 틀려요', () => {
  let n = 0;
  for (const b of BOXES) for (const lv of [1, 2, 3]) for (let s = 1; s <= 80; s++) {
    const set = makeSet(GEN, b.id, lv, 5, s); assert.equal(set.length, 5);
    for (const p of set) {
      const f = fields(p), right = f.map((q) => (q.list ? q.list.join(', ') : String(q.val).replace('-', '−'))); n++;
      assert.ok(judge(p, right).every(Boolean), p.q); assert.ok(judge(p, f.map((q) => (q.list ? '7, 8, 100' : String(q.val + 1)))).some((v) => !v), p.q); assert.ok(judge(p, f.map(() => '')).some((v) => !v));
      const h = hint(p), so = solution(p), all = h.text + h.html + so; assert.ok(h.text && so, p.q); assert.ok(!/NaN|undefined|Infinity|은\(는\)|null/.test(all), p.q + all);
      if (p.chk.t === 'eq' && b.id === 'm11_lineq') { const last = solveSteps(p.chk).at(-1)[1]; assert.equal(last, `x = ${p.chk.x.replace('-', '−')}`, p.q); }
    }
  }
  console.log('확인한 문제', n);
});
test('약수 쓰기: 순서는 달라도 되고, 빠지면 몇 개 남았는지 알려 줘요', () => {
  const p = { q: '', ans: '', chk: { t: 'divisors', n: 12, list: [1, 2, 3, 4, 6, 12] } };
  assert.deepEqual(judge(p, ['12 1 2 6 3 4']), [true]); assert.deepEqual(judge(p, ['1,2,3,4,6,6']), [false]); assert.match(listNote(p, '1, 2, 3'), /3개/); assert.match(listNote(p, '1, 5'), /12 ÷ 5는/);
});
