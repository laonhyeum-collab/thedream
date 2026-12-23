import test from 'node:test';
import assert from 'node:assert/strict';
import { TYPES, flatten, judge, count, nextStep, b } from '../core.js';
import { MISSIONS, STEPS, week, L1, L2 } from '../lands/eiffel/missions.js';
import { stones, jump } from '../warm/stones.js';
const IDS = ['parthenon', 'wall', 'canyon', 'pyramid', 'star', 'taj', 'mill', 'jeju', 'geyser', 'savanna', 'reef', 'henge', 'suwon', 'iguazu', 'causeway'];
const NEW = await Promise.all(IDS.map(async (k) => (await import(`../lands/${k}/missions.js`)).default));
const WARM = stones({ to: '성벽', go: '가기' }).missions, code = (l) => l.filter((m) => !m.story);
const ALL = [...WARM.map((m) => ({ ...m, id: `연습/${m.id}` })), ...MISSIONS];
const LAND = NEW.flatMap((d) => code(d.missions).map((m) => [`${d.id}/${m.id}`, m]));     // 답이 위험 칸을 따라 바뀌는 단계가 있어서 복사하지 않아요
const EVERY = [...ALL.map((m) => [m.id, m]), ...LAND];
const ok = (m, l) => m.judge(flatten(l)), clean = (w) => typeof w === 'string' && w.length > 3 && !/undefined|NaN|null|\[object/.test(w);

test('작품은 모두 16개이고 두 차시씩이에요', () => {
  assert.equal(new Set([...IDS, 'eiffel']).size, 16);
  for (const d of [{ id: 'eiffel', L1, L2 }, ...NEW]) {
    assert.deepEqual(d.L1.map((m) => m.id), ['story1', 'fix1', 'fix2', 'fix3', 'mine'], d.id);
    assert.deepEqual(d.L2.map((m) => m.id), ['story2', 'keep1', 'keep2', 'keep3', 'own'], d.id);
  }
  for (const d of NEW) assert.ok(d.name && d.where && d.lead && d.learn1 && d.learn2 && [1, 2, 3].includes(d.star), d.id);
});
test('예시 답은 통과하고 별 3개 기준 안이에요', () => EVERY.forEach(([id, m]) => { const r = ok(m, m.answer); assert.equal(r.ok, true, `${id}: ${r.why}`); assert.ok(count(m.answer) <= m.par, id); }));
test('처음 주는 코드와 빈 코드에는 까닭이 나와요', () => EVERY.forEach(([id, m]) => { assert.ok(clean(ok(m, m.start).why), id); assert.ok(clean(ok(m, []).why), id); }));
test('답에 쓰는 블록은 모두 고를 수 있어요', () => EVERY.forEach(([id, m]) => (function walk(l) {
  for (const x of l) { assert.ok(m.palette.includes(x.type), `${id} ${x.type}`); const o = TYPES[x.type].opts; if (o && x.v !== undefined) assert.ok(o.includes(x.v), `${id} ${x.type} ${x.v}`); if (x.body) walk(x.body); }
})([...m.answer, ...m.start])));
test('단계마다 예상과 까닭 문제가 있어요', () => {
  for (const [id, m] of [...LAND, ...MISSIONS.map((m) => [m.id, m])]) {
    assert.ok(m.name && m.title && m.say && m.tip && m.think, id); if (!/(fix|keep)\d$/.test(id)) continue;
    for (const q of [m.guess, m.why]) assert.ok(q && q.q && q.o[q.a], id); assert.ok(m.done && (m.guess.strict || m.guess.run), id);
  }
  for (const m of [...STEPS, ...NEW.flatMap((d) => d.missions)].filter((x) => x.story)) for (const p of m.pages) assert.ok(p.title && p.say && (!p.quiz || (p.quiz.o[p.quiz.a] && p.quiz.no && p.quiz.yes)), p.title);
});
test('힌트만 따라가도 모든 단계를 끝낼 수 있어요', () => {
  let id = 1; const mk = (x) => ({ id: id++, type: x.type, v: x.v ?? TYPES[x.type].def, ...(TYPES[x.type].body ? { body: (x.body || []).map(mk) } : {}) });
  const find = (l, k) => { for (const x of l) { if (x.id === k) return [l, x]; const r = x.body && find(x.body, k); if (r) return r; } };
  for (const [name, m] of EVERY) for (const start of [m.start, [], [...m.start, ...m.start], [b('repeat', 2, [])]]) {
    const prog = start.map(mk); let n = 0, h;
    while ((h = nextStep(m, prog)).do !== 'run') {
      assert.ok(++n < 60, name);
      if (h.do === 'add') { assert.ok(m.palette.includes(h.type), name); h.list.splice(h.i, 0, mk(b(h.type, TYPES[h.type].def, []))); }
      if (h.do === 'val') { assert.ok(TYPES[find(prog, h.id)[1].type].opts.includes(h.v), name); find(prog, h.id)[1].v = h.v; }
      if (h.do === 'del') { const [l, x] = find(prog, h.id); l.splice(l.indexOf(x), 1); }
    }
    const r = ok(m, prog); assert.ok(r.ok, `${name}: ${r.why}`);
  }
});
test('답에서 블록을 하나 빼면 통과하거나 까닭을 알려 줘요', () => {
  for (const [id, m] of LAND) {
    const ans = m.answer, all = []; (function walk(l) { l.forEach((x, i) => { all.push([l, i]); if (x.body) walk(x.body); }); })(ans);
    for (const [l, i] of all) { const [x] = l.splice(i, 1), r = ok(m, ans); l.splice(i, 0, x); if (!r.ok) assert.ok(clean(r.why), `${id} ${x.type}: ${r.why}`); }
  }
});
test('재난 시험: 친구가 위험을 바꿔도 알맞은 답이 있어요', () => {
  for (const d of NEW) {
    const m = d.missions.at(-1); if (!m.chips) { assert.equal(d.id, 'wall'); continue; }     // 만리장성은 위험 칸 없이 빈틈을 바꿔요
    const kinds = Object.keys(m.chips).map((k) => (typeof m.days[0] === 'number' ? Number(k) : k)), keep = [...m.days];
    assert.ok(kinds.length > 1, d.id);
    for (let t = 0; t < 200; t++) { m.days.forEach((_, i) => { m.days[i] = kinds[(t * 7 + i * (3 + (t % 5)) + (t >> (i % 6))) % kinds.length]; }); const r = ok(m, m.answer); assert.ok(r.ok || clean(r.why), d.id); if (!r.ok) (d.tough ||= []).push(`${m.days}: ${r.why}`); }
    keep.forEach((x, i) => { m.days[i] = x; }); assert.ok((d.tough || []).length < 200, `${d.id} ${d.tough?.[0]}`);
    if (d.tough) console.log(`# ${d.id}: ${d.tough.length}/200 — ${d.tough[0]}`);
  }
});
test('재난 시험: 날씨를 어떻게 바꿔도 에펠탑 예시 답은 탑을 지켜요', () => {
  const kinds = ['비 오는', '바람 부는', '번개 치는', '맑은'], ops = flatten(MISSIONS.at(-1).answer);
  for (let n = 0; n < 4 ** 5; n++) { const days = [0, 1, 2, 3, 4].map((i) => kinds[Math.floor(n / 4 ** i) % 4]); assert.ok(week(ops, days).every((o) => o.type !== 'end' || (!o.miss && !o.extra && !o.over))); }
});
test('손님을 맨 앞에 놓아도 위험 칸을 헛되이 쓰지 않아요', () => {
  for (const id of ['henge', 'causeway']) { const m = NEW.find((d) => d.id === id).missions.at(-1), a = m.answer; assert.ok(ok(m, [a.at(-1), ...a.slice(0, -1)]).ok, id); }
});
test('징검다리: 어디서 멈추는지에 따라 까닭이 달라요', () => {
  const [a, c, d] = WARM, r = (n, l) => [b('repeat', n, l)], end = (m, l) => jump(m, flatten(l)).end;
  assert.equal(end(c, r(7, [b('hop')])), 'stone'); assert.equal(end(c, r(9, [b('hop')])), 'mud'); assert.equal(end(a, []), 'none');
  assert.equal(end(d, r(3, [b('hop')])), 'water'); assert.equal(end(d, r(4, [b('hop'), b('leap')])), 'mud'); assert.equal(end(d, r(3, [b('hop'), b('leap')])), 'ok');
  assert.ok(judge(d, flatten([1, 2, 3].flatMap(() => [b('hop'), b('leap')]))).ok); assert.match(judge(c, flatten(c.start)).why, /2번 뛰고/);
});
