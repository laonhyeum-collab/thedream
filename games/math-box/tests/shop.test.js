import test from 'node:test';
import assert from 'node:assert/strict';
import { BOXES } from '../js/units.js';
import { order, check, answer, talk, tip, clockText, carries, ring, rights } from '../js/shop.js';
const rng = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, KINDS = ['market', 'cut', 'share', 'box', 'clock', 'slice'];
const each = (kind, L, f) => { for (let s = 1; s <= 300; s++) f(order(kind, L, rng(s * 7 + L))); };

test('김밥집: 단원 순서대로 여섯 게임', () => assert.deepEqual(BOXES.filter((b) => b.shop === '초3-1 김밥집').map((b) => b.game), KINDS));
test('모든 주문은 풀 수 있고 말과 힌트에 빈 곳이 없어요', () => { for (const k of KINDS) for (const L of [0, 1, 2]) each(k, L, (o) => { const r = check(k, o, answer(k, o)); assert.ok(r.ok, `${k} ${L} ${JSON.stringify(o)}`); for (const t of [talk(k, o), tip(k, o), r.say]) assert.ok(t && !/undefined|NaN|Infinity/.test(t), t); }); });
test('장보기: 단계마다 받아올림이 달라요', () => {
  each('market', 0, (o) => { assert.equal(carries(...o.pair), 0); assert.ok(o.items.every((v) => v % 10 === 0)); });
  each('market', 1, (o) => assert.equal(carries(...o.pair), 1)); each('market', 2, (o) => assert.ok(carries(...o.pair) >= 1 && o.want < 1000));
  each('market', 2, (o) => { assert.equal(new Set(o.items).size, 6); const [a, b] = o.items.filter((v) => !o.pair.includes(v)); assert.equal(check('market', o, [a, b]).ok, a + b === o.want); });
});
test('김 자르기: 직각을 바르게 찾아요', () => {
  assert.equal(rights(ring([[0, 0], [2, 0], [2, 2], [0, 2]])).length, 4); assert.equal(rights(ring([[0, 0], [2, 0], [3, 2], [0, 2]])).length, 2);
  const sq = { shape: '정사각형', given: [[0, 0], [2, 0]] }; assert.ok(check('cut', sq, [[2, 2], [0, 2]]).ok); assert.ok(!check('cut', sq, [[2, 1], [0, 1]]).ok);
  const tri = { shape: '직각삼각형', given: [[0, 0], [2, 0]] }; assert.ok(check('cut', tri, [[2, 3]]).ok); assert.ok(check('cut', tri, [[1, 1]]).ok); assert.ok(!check('cut', tri, [[1, 2]]).ok); assert.ok(!check('cut', tri, [[4, 0]]).ok);
});
test('나누기: 구구단 안에서, 남거나 모자라면 알려 줘요', () => { each('share', 1, (o) => { assert.ok(o.n <= 48 && o.ans <= 9 && o.by <= 9); assert.match(check('share', o, o.ans - 1).say, /남아요/); assert.match(check('share', o, o.ans + 1).say, /모자라요/); }); });
test('단체 주문: 2단계는 올림이 없고 3단계는 있어요', () => { each('box', 1, ({ sol: [a, k] }) => assert.ok((a % 10) * k < 10)); each('box', 2, ({ sol: [a, k], sizes }) => { assert.ok((a % 10) * k > 9 && a * k <= 120); assert.equal(sizes.length, 3); }); });
test('시계: 말하는 시각', () => { assert.equal(clockText(0), '12시'); assert.equal(clockText(165), '2시 45분'); assert.equal(clockText(-10), '11시 50분'); each('clock', 0, (o) => assert.equal(Math.floor(o.ans / 60), Math.floor(o.from / 60))); each('clock', 1, (o) => assert.notEqual(Math.floor(o.ans / 60), Math.floor(o.from / 60))); });
test('썰기: 크기가 같은 분수도 맞아요', () => { assert.ok(check('slice', { n: 1, d: 4 }, [8, 2]).ok); assert.ok(!check('slice', { n: 1, d: 4 }, [8, 3]).ok); each('slice', 2, (o) => assert.equal(o.d, 10)); });
