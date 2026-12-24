import test from 'node:test'; import assert from 'node:assert/strict';
import { FACES, ROWS, OPS, PACK, SIZE, calc, solve, text, newMatch, fill, roll, open, take, score, ranking } from '../js/game.js';
const seed = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
/** 식을 진짜로 계산해서 확인 */
const evaluate = (t) => { const [l, r] = t.split(' = '); return Function(`return (${l.replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/')}) === ${r}`)(); };
test('계산: 음수와 나누어떨어지지 않는 나눗셈은 안 돼요', () => { assert.equal(calc(8, '÷', 2), 4); assert.equal(calc(8, '÷', 3), null); assert.equal(calc(2, '−', 3), null); assert.equal(calc(3, '÷', 0), null); });
test('모든 주사위 960가지: 식이 답과 같고, 주사위를 한 번씩만 써요', () => {
  for (const k in OPS) for (let a = 1; a <= FACES[0]; a++) for (let b = 1; b <= FACES[1]; b++) for (let c = 1; c <= FACES[2]; c++) for (const [n, s] of solve([a, b, c], OPS[k])) {
    const t = text(s); assert.ok(evaluate(t), t); assert.equal(s.at(-1)[3], n); const used = t.split(' = ')[0].match(/\d+/g).map(Number), left = [a, b, c]; assert.ok(used.length >= 2); for (const u of used) { const i = left.indexOf(u); assert.ok(i >= 0, t); left.splice(i, 1); } for (const o of t.match(/[+−×÷]/g)) assert.ok(OPS[k].includes(o));
  }
});
test('괄호는 필요할 때만', () => { assert.equal(text([[2, '+', 3, 5], [5, '×', 4, 20, 0]]), '(2 + 3) × 4 = 20'); assert.equal(text([[2, '×', 3, 6], [6, '+', 4, 10, 0]]), '2 × 3 + 4 = 10'); assert.equal(text([[2, '×', 3, 6], [10, '−', 6, 4, 1]]), '10 − (2 × 3) = 4'.replace('(', '(')); });
test('별 더미: 모두 만들 수 있는 수이고 모자라지 않아요', () => { for (const k in PACK) { const can = new Set(); for (let a = 1; a <= 8; a++) for (let b = 1; b <= 10; b++) for (let c = 1; c <= 12; c++) for (const n of solve([a, b, c], OPS[k]).keys()) can.add(n); PACK[k].forEach((l, r) => { assert.ok(l.every((n) => can.has(n))); assert.ok(l.length >= SIZE.long[r]); }); } });
test('끝까지 해 보기: 굴릴 때마다 딸 별이 있고, 줄을 못 채우면 끝나요', () => {
  for (const ops in OPS) for (const size in SIZE) { let sum = 0; for (let s = 1; s <= 40; s++) { const rnd = seed(s * 77), g = newMatch(3, ops, size, rnd); assert.deepEqual(g.sky.map((r) => r.length), ROWS); while (!g.over) { const { can } = roll(g, rnd); assert.ok(can.length >= 1); assert.ok(g.round < 200); can.sort((a, b) => b.r - a.r).slice(0, 3).forEach((x, i) => take(g, i, x.r, x.c, true)); fill(g); } sum += g.round; } console.log(ops, size, '평균', sum / 40, '판'); }
});
test('맞으면 더하고 틀리면 빼요', () => { const g = newMatch(2, 'all', 'mid', seed(3)); take(g, 0, 3, 0, true); take(g, 1, 1, 0, false); assert.equal(score(g, 0), 4); assert.equal(score(g, 1), -2); assert.equal(take(g, 0, 3, 0, true), null); assert.deepEqual(ranking(g).map((x) => [x.who, x.rank]), [[0, 1], [1, 2]]); assert.equal(fill(g).length, 2); assert.ok(open(g, [2, 3, 4]).every((x) => x.n === x.steps.at(-1)[3])); });
