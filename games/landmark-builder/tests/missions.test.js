import test from 'node:test';
import assert from 'node:assert/strict';
import { TYPES, flatten, judge, count, nextStep, b } from '../core.js';
import { MISSIONS, STEPS, week } from '../lands/eiffel/missions.js';
import { MISSIONS as PAR } from '../lands/parthenon/missions.js';
import { stones, jump } from '../warm/stones.js';
const IDS = ['wall', 'canyon', 'pyramid', 'star', 'taj', 'mill', 'jeju', 'geyser', 'savanna', 'reef', 'henge', 'suwon', 'iguazu', 'causeway'];
const NEW = await Promise.all(IDS.map(async (k) => (await import(`../lands/${k}/missions.js`)).default));
const WARM = stones({ to: '성벽', go: '가기' }).missions;
const ALL = [...WARM.map((m) => ({ ...m, id: `연습/${m.id}` })), ...MISSIONS, ...PAR, ...NEW.flatMap((d) => d.missions.map((m) => ({ ...m, id: `${d.id}/${m.id}` })))];
const j = (i, l) => judge(MISSIONS[i], flatten(l));

test('예시 답은 통과하고 별 3개 기준 안이에요', () => ALL.forEach((m) => { assert.equal(judge(m, flatten(m.answer)).ok, true, m.id); assert.ok(count(m.answer) <= m.par); }));
test('처음 주는 코드는 아직 통과하지 않아요', () => ALL.forEach((m) => assert.ok(judge(m, flatten(m.start)).why, m.id)));
test('빈 코드도 안내가 나와요', () => ALL.forEach((m) => assert.ok(judge(m, []).why, m.id)));
test('다르게 풀어도 통과해요', () => {
  assert.ok(j(0, [b('repeat', 2, [b('floor'), b('change', 10)]), b('floor'), b('change', 10)]).ok);
  assert.ok(j(5, [b('repeat', 5, [b('ask', '바람 부는', [b('wire')]), b('ask', '비 오는', [b('umb', '노란')])])]).ok);
});
test('틀린 까닭을 알려 줘요', () => {
  const why = (i, l, re) => assert.match(j(i, l).why, re);
  why(0, MISSIONS[0].start, /3층인데 2층/); why(0, [b('repeat', 3, [b('change', 10), b('floor')])], /먼저/); why(1, MISSIONS[1].start, /1층부터/);
  why(2, [b('floor'), b('change', 2), b('floor'), b('change', 2), b('floor'), b('change', 2), b('floor'), b('change', 2)], /반복하기/); why(2, [b('repeat', 4, [b('floor'), b('change', 10)])], /0m/);
  why(3, [b('repeat', 5, [b('floor')]), b('change', 5), b('top')], /함께/); why(3, [b('top'), b('repeat', 5, [b('floor'), b('grow', 5)])], /맨 마지막/); why(3, [b('repeat', 7, [b('floor'), b('grow', 10)]), b('top')], /넓어/);
  why(4, MISSIONS[4].start, /1번째 날은 비 오는 날이 아닌데 우산/); why(4, [b('ask', '비 오는', [b('umb')])], /1일만/); why(4, [b('repeat', 5, [b('ask', '비 오는', [b('umb')])])], /5번 반복/);
  why(5, [b('repeat', 5, [b('ask', '비 오는', [b('umb')])])], /2번째 날 탑이 바람/); why(7, MISSIONS[7].start, /맑은/);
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

test('작품은 모두 16개이고 다섯 단계씩이에요', () => {
  assert.equal(new Set([...IDS, 'eiffel', 'parthenon']).size, 16);
  for (const d of NEW) { assert.equal(d.missions.length, 5, d.id); assert.ok(d.name && d.where && d.lead && d.learn && d.finish && [1, 2, 3].includes(d.star), d.id); for (const m of d.missions) assert.ok(m.name && m.title && m.say && m.tip && m.think && m.fact, `${d.id}/${m.id}`); }
});
test('새 작품: 블록을 하나 빼거나 숫자를 바꾸면 까닭을 알려 줘요', () => {
  for (const d of NEW) for (const m of d.missions.slice(0, 3)) {
    const all = []; (function walk(l) { l.forEach((x, i) => { all.push([l, i]); if (x.body) walk(x.body); }); })(m.answer);
    for (const [l, i] of all) { const [x] = l.splice(i, 1), r = judge(m, flatten(m.answer)); l.splice(i, 0, x); if (!r.ok) assert.ok(typeof r.why === 'string' && !/undefined|NaN/.test(r.why), `${d.id}/${m.id}`); }
  }
});
test('신호·조건·약속은 부를 때만 움직여요', () => {
  assert.deepEqual(flatten([b('repeat', 4, [b('ifk', '짝수 번째', [b('col')])])]).filter((o) => o.type === 'col').length, 2);
  assert.equal(flatten([b('jeju_recv', '쉬기', [b('jeju_flower')]), b('jeju_send', '폭발')]).filter((o) => o.type === 'jeju_flower').length, 0);
  assert.equal(flatten([b('jeju_recv', '폭발', [b('jeju_send', '폭발'), b('jeju_grow')]), b('jeju_send', '폭발')]).length < 20, true);
  assert.equal(flatten([b('causeway_call'), b('causeway_call'), b('causeway_fn', undefined, [b('causeway_hex'), b('causeway_up')])]).filter((o) => o.type === 'causeway_up').length, 2);
});
test('징검다리: 어디서 멈추는지에 따라 까닭이 달라요', () => {
  const [a, c, d] = WARM, r = (n, l) => [b('repeat', n, l)], end = (m, l) => jump(m, flatten(l)).end;
  assert.equal(end(c, r(7, [b('hop')])), 'stone'); assert.equal(end(c, r(9, [b('hop')])), 'mud'); assert.equal(end(a, []), 'none');
  assert.equal(end(d, r(3, [b('hop')])), 'water'); assert.equal(end(d, r(4, [b('hop'), b('leap')])), 'mud'); assert.equal(end(d, r(3, [b('hop'), b('leap')])), 'ok');
  assert.ok(judge(d, flatten([1, 2, 3].flatMap(() => [b('hop'), b('leap')]))).ok); assert.match(judge(c, flatten(c.start)).why, /2번 뛰고/);
});
test('에펠탑: 두 차시, 단계마다 예상과 까닭이 하나씩이에요', () => {
  for (const m of MISSIONS.filter((x) => /^(fix|keep)/.test(x.id))) { for (const q of [m.guess, m.why]) assert.ok(q.o[q.a] && q.q, m.id); assert.ok(m.guess.strict || m.guess.run); }
  for (const p of STEPS.filter((m) => m.story).flatMap((m) => m.pages)) assert.ok(p.title && p.say && (!p.quiz || p.quiz.o[p.quiz.a]));
});
test('재난 시험: 날씨를 어떻게 바꿔도 예시 답은 탑을 지켜요', () => {
  const own = MISSIONS.at(-1), kinds = ['비 오는', '바람 부는', '번개 치는', '맑은'], ops = flatten(own.answer);
  for (let n = 0; n < 4 ** 5; n++) { const days = [0, 1, 2, 3, 4].map((i) => kinds[Math.floor(n / 4 ** i) % 4]); assert.ok(week(ops, days).every((o) => o.type !== 'end' || (!o.miss && !o.extra && !o.over))); }
});
