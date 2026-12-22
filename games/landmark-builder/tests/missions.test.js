import test from 'node:test';
import assert from 'node:assert/strict';
import { TYPES, flatten, judge, count, nextStep, b } from '../core.js';
import { MISSIONS } from '../lands/eiffel/missions.js';
import { MISSIONS as PAR } from '../lands/parthenon/missions.js';
const ALL = [...MISSIONS, ...PAR];
const j = (i, l) => judge(MISSIONS[i], flatten(l));

test('예시 답은 통과하고 별 3개 기준 안이에요', () => ALL.forEach((m) => { assert.equal(judge(m, flatten(m.answer)).ok, true, m.id); assert.ok(count(m.answer) <= m.par); }));
test('처음 주는 코드는 아직 통과하지 않아요', () => ALL.forEach((m) => assert.ok(judge(m, flatten(m.start)).why, m.id)));
test('빈 코드도 안내가 나와요', () => ALL.forEach((m) => assert.ok(judge(m, []).why, m.id)));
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
  let id = 1; const mk = (x) => ({ id: id++, type: x.type, v: x.v, ...(TYPES[x.type].body ? { body: (x.body || []).map(mk) } : {}) });
  const find = (l, k) => { for (const x of l) { if (x.id === k) return [l, x]; const r = x.body && find(x.body, k); if (r) return r; } };
  for (const m of ALL) for (const start of [m.start, [], [...m.start, ...m.start], [b('repeat', 2, [])]]) {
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

test('파르테논: 틀린 까닭을 알려 줘요', () => {
  const p = (i, l) => judge(PAR[i], flatten(l)).why;
  assert.match(p(0, [b('col'), b('col')]), /겹쳤/); assert.match(p(1, PAR[1].start), /6개 더/); assert.match(p(1, [b('repeat', 16, [b('col'), b('go', 4)])]), /지나쳤/);
  assert.match(p(2, PAR[2].start), /4걸음마다/); assert.match(p(3, PAR[3].start), /지붕/); assert.match(p(4, [b('secret', undefined, [b('boom')])]), /하나만 더/);
});
test('비밀 장치 안의 블록은 지을 때 바로 움직이지 않아요', () => { const o = flatten([b('secret', undefined, [b('guest', '물고기'), b('boom')])]); assert.equal(o.length, 1); assert.deepEqual(o[0].todo.map((x) => x.type), ['guest', 'boom']); });

test('작품 탭은 모두 16개이고 이름표가 겹치지 않아요', async () => {
  const { SOON } = await import('../lands/soon.js'); const { readFileSync } = await import('node:fs');
  const ids = [...readFileSync(new URL('../lands/index.js', import.meta.url), 'utf8').matchAll(/^    id: '(\w+)'/gm)].map((m) => m[1]);
  const all = [...ids, ...SOON.map((s) => s.id)];
  assert.equal(all.length, 16); assert.equal(new Set(all).size, 16);
  for (const s of SOON) assert.ok(s.name && s.where && s.lead && s.learn && s.art && [1, 2, 3].includes(s.star));
});
