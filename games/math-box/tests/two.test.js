import test from 'node:test';
import assert from 'node:assert/strict';
import { order, check, answer, talk, tip, line } from '../js/two.js';
const rng = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const each = (L, f) => { let prev = null; for (let s = 1; s <= 500; s++) { const o = order('two', L, rng(s * 7 + L), prev); f(o, prev); prev = o; } };

test('모든 주문은 풀 수 있고 말과 힌트에 빈 곳이 없어요', () => { for (const L of [0, 1, 2]) each(L, (o) => { const r = check('two', o, answer('two', o)); assert.ok(r.ok, JSON.stringify(o)); for (const t of [talk('two', o), tip('two', o), r.say]) assert.ok(t && !/undefined|NaN| 개예요\. 많|  /.test(t), t); }); });
test('수는 모두 9까지. 세 단계의 놀이가 골고루 나와요', () => {
  const seen = new Set(), zero = new Set(); each(0, (o) => { seen.add(o.mode); assert.ok(o.n >= 3 && o.n <= 9); if (o.a) assert.ok(o.a >= 1 && o.a < o.n); });
  for (const L of [1, 2]) each(L, (o) => { seen.add(o.mode); assert.ok(o.a <= 9 && o.b >= 0 && o.ans >= 0 && o.ans <= 9); assert.equal(o.ans, L === 1 ? o.a + o.b : o.a - o.b); assert.equal(new Set(o.cards).size, 3); assert.ok(o.cards.includes(o.ans) && o.cards.every((c) => c >= 0 && c <= 9)); assert.equal(line(o, o.ans), `${o.a} ${L === 1 ? '+' : '−'} ${o.b} = ${o.ans}`); if (o.b === 0 || o.ans === 0) zero.add(L); if (o.g) assert.notEqual(o.f, o.g); });
  assert.deepEqual([...seen].sort(), ['add', 'free', 'join', 'more', 'split', 'take']); assert.equal(zero.size, 2);
});
test('답이 아니면 모두 틀려요', () => { for (const L of [1, 2]) each(L, (o) => { for (const c of o.cards) assert.equal(check('two', o, c).ok, c === o.ans); }); each(0, (o) => { if (o.mode === 'split') for (let a = 0; a <= o.n; a++) assert.equal(check('two', o, [a, o.n - a]).ok, a === o.a); if (o.mode === 'join') for (let b = 1; b <= 9; b++) assert.equal(check('two', o, [o.a, b]).ok, o.a + b === o.n); }); });
test('말: 받침에 맞게 읽어요', () => {
  const f = '사과', say = (o, g) => check('two', o, g).say;
  assert.equal(say({ mode: 'split', f, n: 7, a: 4 }, [4, 3]), '7은 4와 3으로 가를 수 있어요'); assert.equal(say({ mode: 'free', f, n: 5 }, [3, 2]), '5는 3과 2로 가를 수 있어요'); assert.equal(say({ mode: 'join', f, n: 8, a: 5 }, [5, 3]), '5와 3을 모으면 8이 돼요');
  assert.equal(say({ mode: 'split', f, n: 7, a: 4 }, [2, 5]), '빨간 바구니에 두 개 있어요. 둘 더 담아 주세요'); assert.equal(say({ mode: 'split', f, n: 7, a: 4 }, [0, 7]), '빨간 바구니에 하나도 없어요. 네 개를 담아 주세요'); assert.equal(say({ mode: 'join', f, n: 6, a: 2 }, [2, 5]), '모으면 일곱 개예요. 하나 많아요. 덜어 주세요');
  assert.equal(talk('two', { mode: 'more', f: '귤', g: '배' }), '귤은 배보다 <b>몇 개 더 많아요</b>?');
});
