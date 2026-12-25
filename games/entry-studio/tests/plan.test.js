import test from 'node:test'; import assert from 'node:assert/strict';
import { THEMES, STYLES, CHECKS } from '../content/ideas.js'; import { CARDS } from '../content/cards.js'; import { LINT, MISSIONS } from '../content/bugs.js';
import { NAMES, BACKS, KIDS } from '../js/art.js'; import { B, walk, text } from '../js/blocks.js';
import { act, ask, hatOf, toCode, toFlow } from '../js/flow.js'; import { lint, matches } from '../js/lint.js';
import * as P from '../js/plan.js';
const all = (S) => S.objs.flatMap((o) => (S.code[o.id] || { k: [] }).k);
const kinds = (S) => lint(S).map((l) => l.kind);

test('추천 84가지가 모두 블록으로 바뀌고 버그가 없어요', () => {
  assert.equal(THEMES.length * STYLES.length, 84);
  for (const T of THEMES) for (const Y of STYLES) {
    const S = P.sample(T.id, Y.id), at = `${T.id}/${Y.id}`;
    all(S).forEach((h) => walk(h.k, (b) => assert.ok(b.t !== 'todo' && !b.miss, `${at}: ${text(b, S)} ${b.miss || ''}`)));
    assert.deepEqual(lint(S), [], at);
    for (const c of CHECKS) if (S.checks.includes(c.id)) assert.ok(P.used(S, c), `${at}: ${c.name}`);
    assert.doesNotMatch(JSON.stringify([S.objs, S.rule, S.story, S.flow]), /\{\w(:.)?\}|undefined/, at);
  }
});
test('내용에 쓴 그림이 모두 있어요', () => {
  for (const T of THEMES) { for (const [, p] of [T.h, T.f, T.i, ...T.more]) assert.ok(NAMES.includes(p) || KIDS.includes(p), p); assert.ok(BACKS[T.bg], T.bg); }
  for (const M of MISSIONS) { assert.ok(BACKS[M.bg]); M.objs.forEach((o) => assert.ok(NAMES.includes(o.pic), o.pic)); }
});
test('문장 카드는 모두 블록으로 바뀌어요', () => {
  const S = P.start('sea', 'collect'), m = (s) => s.replace('{o}', '상어').replace('○○', '출발');
  CARDS.proc.forEach(([, l]) => l.forEach((x) => { const r = act(S, 'o1', m(x)); assert.ok(r.length && r.every((b) => b.t !== 'todo'), x); }));
  CARDS.dec.forEach(([, l]) => l.forEach((x) => assert.ok(ask(S, 'o1', m(x)), x)));
  const h = CARDS.hat[0][1].map((x) => hatOf(S, m(x)).t); assert.equal(new Set(h).size, h.length);
});
test('순서도 → 코드 → 순서도 → 코드가 그대로예요', () => {
  const bare = (l) => JSON.stringify(l, (k, v) => (k === 'id' || k === 'n' ? undefined : v));
  for (const Y of STYLES) { const S = P.sample('space', Y.id); S.objs.forEach((o) => { if (!S.flow[o.id]) return; const c = S.code[o.id].k; S.flow[o.id] = toFlow(S, o.id, c); assert.equal(bare(toCode(S, o.id)), bare(c)); }); }
});
test('말을 바꾸면 블록도 바뀌어요', () => {
  const S = P.sample('sea', 'collect'), one = (x, oid = 'o1') => act(S, oid, x).map((b) => text(b, S, oid)).join(' / ');
  assert.equal(one('체력을 7 줄이기'), '체력 에 -7 만큼 더하기'); assert.equal(one('점수를 0으로 정하기'), '점수 를 0 (으)로 정하기');
  assert.equal(one('산호 쪽 바라보기'), '반짝이는 산호 쪽 바라보기'); assert.equal(one('오른쪽으로 8만큼 움직이기'), 'x 좌표를 8 만큼 바꾸기'); assert.equal(one('아래쪽으로 3만큼 움직이기'), 'y 좌표를 -3 만큼 바꾸기');
  assert.equal(act(S, 'o1', '얍얍 뿅뿅뿅')[0].t, 'todo');
});
test('버그 문제: 처음엔 그 버그가 있고, 문제 여덟 가지가 서로 달라요', () => {
  assert.equal(MISSIONS.length, 8); assert.equal(new Set(MISSIONS.map((m) => m.kind)).size, 8);
  for (const M of MISSIONS) { const { S, at } = P.mission(M); assert.ok(at.length, M.id); assert.ok(kinds(S).includes(M.kind), `${M.id}: ${kinds(S)}`); assert.ok(LINT[M.kind]); assert.ok(M.no.includes(M.kind)); }
});
test('「만일」을 반복 안에 넣으면 첫 문제가 풀려요', () => {
  const M = MISSIONS[0], { S } = P.mission(M), h = S.code.a.k[0], iff = h.k[0];
  h.k = [{ id: 'z', t: 'repeat_inf', p: [], k: [iff] }]; assert.deepEqual(kinds(S), []); assert.ok(M.fix.every((f) => matches(S, f)));
});
test('저장하고 불러와도 같고, 이상한 자료는 버려요', () => {
  const S = P.sample('robot', 'throw'), R = P.clean(JSON.parse(JSON.stringify(P.slim(S)))); assert.deepEqual(R.flow, S.flow); assert.deepEqual(kinds(R), []);
  const X = P.clean({ title: 'a'.repeat(99), objs: [{ id: 'o1', r: '해커', n: 1, pic: '"><script>' }, null], pics: { a: 'javascript:1' }, code: { o1: { ed: true, k: [{ t: 'eval', k: [{ t: 'constructor', p: [] }] }] } }, link: 'javascript:alert(1)' });
  assert.equal(X.title.length, 40); assert.equal(X.objs[0].pic, ''); assert.deepEqual(X.pics, {}); assert.equal(X.link, ''); assert.equal(X.code.o1.k[0].k.length, 0);
});
test('추천: 좋아하는 것·알맞지 않은 말·개인정보', () => {
  assert.ok(P.suggest('공룡이 좋아요').list.every((i) => i.tid === 'dino')); assert.equal(new Set(P.suggest('공룡').list.map((i) => i.sid)).size, 6); assert.equal(P.suggest('').list.length, 6);
  const bad = P.suggest('좀비 총싸움'); assert.match(bad.note, /쓰지 않아요/); assert.equal(P.suggest('010-1234-5678').list.length, 0); assert.ok(P.textCheck('010-1234-5678')); assert.equal(P.textCheck('상어를 피해요'), '');
});
test('블록 표: 칸 수와 자리가 맞아요', () => { for (const [t, d] of Object.entries(B)) { assert.equal(d.f.length, d.d.length, t); if (t !== 'todo') assert.equal(d.e.length, d.f.length, t); } });
test('버그 문제를 고치면 풀렸다고 해요', async () => { const { FIX } = await import('./fixes.js'); for (const M of MISSIONS) { const { S } = P.mission(M); assert.ok(!P.solved(M, S), M.id); FIX[M.id](S); assert.ok(P.solved(M, S), M.id + ' ' + kinds(S)); } });
