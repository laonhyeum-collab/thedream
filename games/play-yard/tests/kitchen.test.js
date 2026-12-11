import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rng } from '../js/logic.js';
import { ING, BUTTONS, KLEVELS, KGROUPS, kGroup, codeOrder, mathOrder, doneLines, judge, orderScore, shiftStars, maxCustomers, patience } from '../js/kitchen-logic.js';

test('키친: 단계 9개 · 묶음 3개(순서·반복·조건)', () => {
  assert.equal(KLEVELS, 9);
  assert.deepEqual(KGROUPS.map((g) => g.name), ['순서', '반복', '조건']);
  assert.equal(kGroup(0).name, '순서'); assert.equal(kGroup(5).name, '반복'); assert.equal(kGroup(8).name, '조건');
});

test('코딩 키친: 모든 주문은 아래 빵 ~ 위 빵, 재료 단추가 있고, 주문서대로 쌓으면 통과', () => {
  const r = rng(7);
  for (let lv = 0; lv < KLEVELS; lv++) for (let k = 0; k < 40; k++) {
    const o = codeOrder(lv, r);
    assert.equal(o.stack[0], 'bunB'); assert.equal(o.stack.at(-1), 'bunT');
    assert.ok(o.stack.every((id) => BUTTONS.includes(id)), `${lv}: ${o.stack}`);
    assert.ok(o.stack.length >= 3 && o.stack.length <= 9, `${lv}: ${o.stack.length}`);
    assert.ok(o.stack.filter((id) => ING[id].cook).length <= 4, '철판 4칸 안');
    assert.equal(o.lines.at(-1).to, o.stack.length);
    assert.ok(judge(o, o.stack).ok);
    assert.ok(doneLines(o, o.stack).every(Boolean));
    if (lv >= 6) assert.ok(o.say, '조건 단계는 손님 말이 있어요');
    if (lv >= 3 && lv <= 5) assert.ok(o.lines.some((l) => l.text.includes('×')), '반복 단계는 × 줄');
  }
});

test('코딩 키친: 순서가 틀리면 몇 번째인지 알려 줘요', () => {
  const o = { ordered: true, stack: ['bunB', 'patty', 'cheese', 'bunT'], lines: [] };
  assert.match(judge(o, ['bunB', 'cheese', 'patty', 'bunT']).msg, /2번째/);
  assert.match(judge(o, ['bunB', 'patty']).msg, /덜 쌓았어요/);
  assert.match(judge(o, ['bunB', 'patty', 'cheese', 'bunT', 'hot']).msg, /너무 많이/);
  assert.match(judge(o, []).msg, /비었어요/);
});

test('조건: 손님 말에 따라 재료가 달라요', () => {
  const r = rng(3); const seen = new Set();
  for (let k = 0; k < 60; k++) { const o = codeOrder(6, r); seen.add(o.stack.includes('hot') + ':' + /매운 거|맵게/.test(o.say)); }
  assert.deepEqual([...seen].sort(), ['false:false', 'true:true']);
});

test('수학 키친 1~2학년: 계산한 수만큼 쌓으면 통과, 가운데 순서는 상관없어요', () => {
  const r = rng(11);
  for (let k = 0; k < 200; k++) {
    const o = mathOrder(1, r);
    assert.equal(o.ordered, false);
    assert.ok(judge(o, o.stack).ok);
    const mid = o.stack.slice(1, -1).reverse();
    assert.ok(judge(o, ['bunB', ...mid, 'bunT']).ok, '가운데 순서 바꿔도 통과');
    assert.ok(o.stack.length <= 10);
    const ml = o.lines.find((l) => l.math);
    assert.ok(ml);
    const n = ml.to - ml.from; assert.equal(n, ml.math.op === '+' ? ml.math.a + ml.math.b : ml.math.a - ml.math.b);
    assert.ok(n >= 1 && n <= 6);
    const less = [...o.stack]; less.splice(ml.from, 1);
    const bad = judge(o, less); assert.equal(bad.ok, false); assert.match(bad.msg, /수가 달라요.*●/);
    if (o.money) {
      assert.equal(o.money.ans, o.money.paid - o.money.price); assert.ok(o.money.ans > 0);
      assert.equal(new Set(o.money.opts).size, 3); assert.ok(o.money.opts.includes(o.money.ans));
    }
  }
});

test('점수 · 별 · 손님 수', () => {
  assert.equal(orderScore(20, 0), 120); assert.equal(orderScore(20, 5), 132); assert.equal(orderScore(-3, 0), 100);
  assert.deepEqual([shiftStars(3, 3, 0), shiftStars(4, 3, 0), shiftStars(4, 3, 2), shiftStars(9, 3, 5), shiftStars(6, 5, 0)], [0, 3, 2, 1, 0]);
  assert.deepEqual([0, 2, 5, 9].map((s) => maxCustomers(s, 'code', 0)), [1, 2, 2, 2]);
  assert.deepEqual([0, 2, 5, 9].map((s) => maxCustomers(s, 'math', 1)), [1, 2, 3, 3]);
  assert.ok(patience(codeOrder(0, rng(1))) >= 40);
});

test('주문 이름에 「버거」가 한 번만', () => {
  const r = rng(5);
  for (let lv = 0; lv < KLEVELS; lv++) for (let k = 0; k < 20; k++) assert.equal(codeOrder(lv, r).title.split('버거').length, 2);
});

import { CAFE_ING, CAFE_BUTTONS, cafeCode, cafeMath } from '../js/cafe-logic.js';
import { cupSvg, cafeIcon } from '../js/cafe-art.js';

test('카페: 모든 주문은 컵 ~ 뚜껑, 단추가 있고, 주문서대로 담으면 통과', () => {
  const r = rng(9);
  for (let lv = 0; lv < KLEVELS; lv++) for (let k = 0; k < 40; k++) {
    const o = cafeCode(lv, r);
    assert.equal(o.stack[0], 'cup'); assert.equal(o.stack.at(-1), 'lid');
    assert.ok(o.stack.every((id) => CAFE_BUTTONS.includes(id)), `${lv}: ${o.stack}`);
    assert.ok(o.stack.length >= 4 && o.stack.length <= 9, `${lv}: ${o.stack.length}`);
    assert.ok(o.stack.filter((id) => CAFE_ING[id].cook).length <= 4, '기계 4칸 안');
    assert.ok(judge(o, o.stack, CAFE_ING).ok);
    assert.ok(doneLines(o, o.stack).every(Boolean));
    if (lv >= 6) assert.ok(o.say);
    if (lv >= 3 && lv <= 5) assert.ok(o.lines.some((l) => l.text.includes('×')));
    assert.ok(cupSvg(o.stack).includes('<svg'));
  }
  const o = cafeCode(0, rng(2));
  assert.match(judge(o, ['cup', 'lid'], CAFE_ING).msg, /2번째/);
  assert.match(judge(o, ['cup', ...o.stack.slice(1), 'ice'], CAFE_ING).msg, /얼음은 주문서에 없어요/);
  for (const id of CAFE_BUTTONS) assert.ok(cafeIcon(id).startsWith('<svg'));
});

test('카페 조건: 따뜻하게면 스팀 우유, 시원하게면 얼음', () => {
  const r = rng(4); const seen = new Set();
  for (let k = 0; k < 60; k++) { const o = cafeCode(6, r); seen.add(o.stack.includes('foam') + ':' + /따뜻/.test(o.say)); }
  assert.deepEqual([...seen].sort(), ['false:false', 'true:true']);
});

test('수학 카페: 센 만큼 담으면 통과, 틀리면 ● 힌트', () => {
  const r = rng(12);
  for (let k = 0; k < 200; k++) {
    const o = cafeMath(1, r);
    assert.ok(judge(o, o.stack, CAFE_ING).ok);
    assert.ok(judge(o, ['cup', ...o.stack.slice(1, -1).reverse(), 'lid'], CAFE_ING).ok);
    assert.ok(o.stack.length <= 10);
    const ml = o.lines.find((l) => l.math); const less = [...o.stack]; less.splice(ml.from, 1);
    assert.match(judge(o, less, CAFE_ING).msg, /수가 달라요.*●/);
    assert.match(judge(o, o.stack.slice(1), CAFE_ING).msg, /맨 처음에는 컵이 와야/);
  }
});
