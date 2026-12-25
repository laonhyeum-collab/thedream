import test from 'node:test';
import assert from 'node:assert/strict';
import { order, check, answer, talk, tip, SHAPE } from '../js/stack.js';
const rng = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const each = (L, f) => { let prev = null; for (let s = 1; s <= 400; s++) { const o = order('stack', L, rng(s * 7 + L), prev); f(o, prev); prev = o; } };

test('모든 주문은 풀 수 있고 물건은 여섯, 말에 빈 곳이 없어요', () => { for (const L of [0, 1, 2]) each(L, (o, p) => {
  assert.equal(o.items.length, 6); const a = answer('stack', o); assert.ok(a.every((i) => i >= 0) && new Set(a).size === a.length); const r = check('stack', o, a); assert.ok(r.ok, JSON.stringify(o));
  for (const t of [talk('stack', o), tip('stack', o), r.say]) assert.ok(t && !/undefined|NaN/.test(t), t); if (p) assert.notDeepEqual([o.want, o.n, o.only, o.pic], [p.want, p.n, p.only, p.pic]);
}); });
test('단계: 같은 모양 2~3개, 2~4층, 그림 3~4층. 쌓기에는 늘 공이 섞여요', () => {
  each(0, (o) => { assert.equal(o.items.filter((w) => w.s === o.want).length, o.n); assert.ok(o.n >= 2 && o.n <= 3 && new Set(o.items.map((w) => w.s)).size === 3); });
  each(1, (o) => { assert.ok(o.n >= 2 && o.n <= 4 && o.items.some((w) => w.s === 'ball')); }); each(2, (o) => { assert.ok(o.pic.length >= 3 && o.pic.length <= 4 && !o.pic.includes('ball') && o.items.some((w) => w.s === 'ball')); });
});
test('틀리면 무엇이 다른지 말해요', () => {
  const items = ['box', 'box', 'can', 'can', 'ball', 'ball'].map((s, i) => ({ s, i: i % 2 })), say = (o, g) => check('stack', { items, ...o }, g).say;
  assert.equal(say({ mode: 'find', want: 'can', n: 2 }, [2]), '둥근 기둥 모양이 하나 더 있어요'); assert.equal(say({ mode: 'find', want: 'can', n: 2 }, [2, 4]), '수박은 공 모양이에요');
  assert.equal(say({ mode: 'tall', n: 3 }, [0, 1]), '지금 2층이에요. 하나 더 쌓아요'); assert.equal(say({ mode: 'tall', n: 2, only: 'box' }, [0, 2]), '둥근 기둥 모양이 섞였어요. 상자 모양만 쌓아요');
  assert.equal(say({ mode: 'copy', n: 3, pic: ['box', 'can', 'box'] }, [0, 1, 2]), `2층을 다시 봐요. 그림은 ${SHAPE.can}이에요`); assert.equal(say({ mode: 'copy', n: 3, pic: ['box', 'can', 'box'] }, [0, 2]), '그림은 3층이에요. 하나 더 쌓아요');
});
