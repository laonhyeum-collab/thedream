import test from 'node:test';
import assert from 'node:assert/strict';
import { MISSIONS, flatten, judge, count } from '../missions.js';
const b = (type, v, body) => ({ type, v, body });
const j = (i, l) => judge(MISSIONS[i], flatten(l));

test('예시 답은 통과하고 별 3개 기준 안이에요', () => MISSIONS.forEach((m, i) => { assert.equal(j(i, m.answer).ok, true, m.id); assert.ok(count(m.answer) <= m.par); }));
test('처음 주는 코드는 아직 통과하지 않아요', () => MISSIONS.forEach((m, i) => assert.ok(j(i, m.start).why, m.id)));
test('빈 코드도 안내가 나와요', () => MISSIONS.forEach((m, i) => assert.ok(j(i, []).why, m.id)));
test('반복 없이 하나씩 놓아도 통과해요', () => {
  assert.ok(j(0, [0, 1, 2, 3].flatMap(() => [b('leg'), b('turn', 90)])).ok);
  assert.ok(j(1, [0, 1, 2].flatMap(() => [b('floor'), b('change', -10)])).ok);
});
test('틀린 까닭을 알려 줘요', () => {
  assert.match(j(0, [b('repeat', 4, [b('leg'), b('turn', 45)])]).why, /비켜났/);
  assert.match(j(0, [b('repeat', 5, [b('leg'), b('turn', 90)])]).why, /겹쳤/);
  assert.match(j(1, [b('repeat', 3, [b('change', -10), b('floor')])]).why, /먼저/);
  assert.match(j(3, [b('top'), b('repeat', 5, [b('on'), b('off')])]).why, /반짝이지/);
});
