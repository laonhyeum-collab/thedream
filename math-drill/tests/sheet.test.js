const test = require('node:test'), assert = require('node:assert'); const { plan, pack, blanks, WORK } = require('../js/sheet.js');
const CAP = [225, 262], GAP = 3, high = (rows, work, p) => p.reduce((s, i) => s + rows[i] + work, 0) + GAP * (p.length - 1);
test('문제가 빠지거나 겹치지 않고, 어느 쪽도 종이를 넘지 않아요', () => {
  let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 3000; k++) {
    const rows = Array.from({ length: [5, 8, 10, 15][k % 4] }, () => 13 + rnd() * 50), sp = 'sml'[k % 3], du = k % 2 === 0, q = plan(rows, sp, CAP, GAP, du);
    assert.deepEqual(q.pages.flat(), rows.map((_, i) => i));
    q.pages.forEach((p, i) => assert.ok(high(rows, q.work, p) <= (i ? CAP[1] : CAP[0]) + 0.01));
    assert.ok(q.work >= WORK[sp][1] - 0.11); assert.ok(q.pages.length <= pack(rows, WORK[sp][0], CAP, GAP).length);
  }
});
test('20문제가 3쪽으로 조금 넘치면 앞뒤 2쪽으로 맞춰요', () => {
  const rows = [15, 28, 15, 25, 15, 48, 15, 48, 15, 48];
  assert.equal(pack(rows, 22, CAP, GAP).length, 3); assert.equal(plan(rows, 'm', CAP, GAP, true).pages.length, 2);
});
test('쪽 수가 홀수면 정답지 앞에 빈 쪽을 한 장 넣고, 한 면 인쇄면 넣지 않아요', () => { assert.deepEqual([blanks(1, true), blanks(2, true), blanks(3, true), blanks(3, false)], [1, 0, 1, 0]); });
