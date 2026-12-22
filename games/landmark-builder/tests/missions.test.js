import test from 'node:test';
import assert from 'node:assert/strict';
import { MISSIONS, TYPES, flatten, judge, count, nextStep } from '../missions.js';
const b = (type, v, body) => ({ type, v, body });
const j = (i, l) => judge(MISSIONS[i], flatten(l));

test('예시 답은 통과하고 별 3개 기준 안이에요', () => MISSIONS.forEach((m, i) => { assert.equal(j(i, m.answer).ok, true, m.id); assert.ok(count(m.answer) <= m.par); }));
test('처음 주는 코드는 아직 통과하지 않아요', () => MISSIONS.forEach((m, i) => assert.ok(j(i, m.start).why, m.id)));
test('빈 코드도 안내가 나와요', () => MISSIONS.forEach((m, i) => assert.ok(j(i, []).why, m.id)));
test('다르게 풀어도 통과해요', () => {
  assert.ok(j(0, [0, 1, 2, 3].flatMap(() => [b('leg'), b('turn', 90)])).ok);
  assert.ok(j(1, [0, 1, 2].flatMap(() => [b('floor'), b('change', 10)])).ok);
  assert.ok(j(3, [b('repeat', 3, [b('on'), b('off')]), b('top')]).ok);
});
test('틀린 까닭을 알려 줘요', () => {
  assert.match(j(0, [b('leg'), b('leg')]).why, /겹쳤/);
  assert.match(j(0, MISSIONS[0].start).why, /2개 더/);
  assert.match(j(1, [b('repeat', 3, [b('change', 10), b('floor')])]).why, /먼저/);
  assert.match(j(2, MISSIONS[2].start).why, /0m/);
  assert.match(j(3, [b('top'), b('repeat', 5, [b('on')])]).why, /반짝이지/);
});
test('힌트만 따라가도 모든 단계를 끝낼 수 있어요', () => {
  let id = 1; const mk = (x) => ({ id: id++, type: x.type, v: x.v, ...(x.type === 'repeat' ? { body: (x.body || []).map(mk) } : {}) });
  const find = (l, k) => { for (const x of l) { if (x.id === k) return [l, x]; const r = x.body && find(x.body, k); if (r) return r; } };
  for (const m of MISSIONS) for (const start of [m.start, [], [...m.start, ...m.start], [b('repeat', 2, [])]]) {
    const prog = start.map(mk); let n = 0, h;
    while ((h = nextStep(m, prog)).do !== 'run') {
      assert.ok(++n < 30, m.id);
      if (h.do === 'add') { assert.ok(m.palette.includes(h.type)); h.list.splice(h.i, 0, mk(b(h.type, TYPES[h.type].def, []))); }
      if (h.do === 'val') { assert.ok(TYPES[find(prog, h.id)[1].type].opts.includes(h.v)); find(prog, h.id)[1].v = h.v; }
      if (h.do === 'del') { const [l, x] = find(prog, h.id); l.splice(l.indexOf(x), 1); }
    }
    assert.ok(judge(m, flatten(prog)).ok, m.id);
  }
});
