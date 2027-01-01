import test from 'node:test';
import assert from 'node:assert/strict';
import { BOXES } from '../js/units.js';
import { order, check, answer, talk, tip, FRUITS } from '../js/fruit.js';
const rng = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const each = (L, f) => { let prev = null; for (let s = 1; s <= 300; s++) { const o = order('pick', L, rng(s * 7 + L), prev); f(o, prev); prev = o; } };

test('과일 가게는 초1-1 단원 순서대로 놓여요', () => assert.deepEqual(BOXES.filter((b) => b.shop === '초1-1 과일 가게').map((b) => b.game), ['pick', 'stack', 'two', 'seesaw', 'pack']));
test('모든 주문은 풀 수 있고 말과 힌트에 빈 곳이 없어요', () => { for (const L of [0, 1, 2]) each(L, (o) => { const r = check('pick', o, answer('pick', o)); assert.ok(r.ok); assert.ok(o.crates.includes(o.want) && new Set(o.crates).size === 3); for (const t of [talk('pick', o), tip('pick', o), r.say]) assert.ok(t && !/undefined|NaN| 개예요\. 많/.test(t), t); }); });
test('단계: 1~5, 5~9, 하나 더 · 적게(1~9). 앞 손님과 다른 수예요', () => {
  each(0, (o, p) => { assert.ok(o.n >= 1 && o.n <= 5); assert.notEqual(o.n, p?.n); }); each(1, (o) => assert.ok(o.n >= 5 && o.n <= 9));
  each(2, (o) => { assert.ok(o.n >= 1 && o.n <= 9 && o.base >= 1 && o.base <= 9); assert.equal(Math.abs(o.n - o.base), 1); });
});
test('틀리면 무엇이 다른지 말해요', () => {
  const o = { crates: FRUITS.slice(0, 3), want: '사과', n: 3, word: true }, a = (n, f = '사과') => Array(n).fill(f);
  assert.equal(check('pick', o, a(1)).say, '모두 한 개예요. 둘 더 담아 주세요'); assert.equal(check('pick', o, a(4)).say, '모두 네 개예요. 하나 많아요. 덜어 주세요');
  assert.equal(check('pick', o, [...a(2), '귤']).say, '귤이 들어 있어요. 사과만 담아 주세요'); assert.equal(talk('pick', o), '사과 <b>세 개</b> 주세요!');
});
