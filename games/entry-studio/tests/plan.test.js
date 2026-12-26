import test from 'node:test'; import assert from 'node:assert/strict';
import { THEMES, STYLES, CHECKS } from '../content/ideas.js'; import { CARDS } from '../content/cards.js'; import { LINT, MISSIONS } from '../content/bugs.js';
import { NAMES, BACKS, KIDS } from '../js/art.js'; import { B, walk, text } from '../js/blocks.js';
import { act, ask, hatOf, toCode, toFlow } from '../js/flow.js'; import { lint, matches } from '../js/lint.js';
import * as P from '../js/plan.js'; import { GROUPS, WORDS, BIG } from '../content/ways.js'; import { Sim } from '../js/sim.js';
const all = (S) => S.objs.flatMap((o) => (S.code[o.id] || { k: [] }).k);
const kinds = (S) => lint(S).map((l) => l.kind);

test('주제와 놀이 방식을 섞은 476가지가 모두 블록으로 바뀌고 버그가 없어요', () => {
  assert.equal(THEMES.length * STYLES.length, 476);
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
test('놀이 방식은 모두 한 묶음에 들어 있고 찾는 말이 있어요', () => {
  const l = GROUPS.flatMap(([, q]) => q); assert.deepEqual([...l].sort(), STYLES.map((y) => y.id).sort()); STYLES.forEach((y) => assert.ok(WORDS[y.id], y.id)); BIG.forEach(([, q]) => q.forEach((y) => assert.ok(P.styleOf(y), y)));
  STYLES.forEach((y) => Object.values(y.cast || {}).forEach(([, p]) => assert.ok(NAMES.includes(p), p)));
});
test('만들고 싶은 게임을 쓰면 비슷한 놀이 방식을 찾아요', () => {
  const top = (x) => P.match(x).ways[0]; for (const [x, y] of [['고양이가 물고기를 잡는 낚시 게임', 'fish'], ['두더지 잡기', 'click'], ['플래피버드', 'fly'], ['벽돌깨기', 'brick'], ['수학 퀴즈', 'quiz'], ['축구 골 넣기', 'goal'], ['미로 탈출', 'maze'], ['친구랑 탁구', 'duoball'], ['지렁이 게임', 'snake'], ['강아지 키우고 돌보기', 'care'], ['자동차 운전', 'drive'], ['오징어 게임 무궁화', 'still'], ['가위바위보', 'luck'], ['똥 피하기', 'dodge'], ['피아노 연주', 'music'], ['숨은그림찾기', 'hunt'], ['택배 배달', 'deliver']]) assert.equal(top(x), y, x);
  const c = P.match('고양이가 물고기를 잡는 낚시 게임'); assert.equal(c.who.h[0], '고양이'); assert.equal(c.who.i[0], '물고기'); const S = P.start('sea', 'collect', c.who); assert.equal(S.objs[0].n, '고양이'); assert.match(S.story, /물고기/);
  const big = P.match('마인크래프트 같은 게임'); assert.match(big.note, /어려워요/); assert.ok(big.ways.length); const no = P.match('음 글쎄'); assert.equal(no.sure, false); assert.equal(no.ways.length, 4);
  assert.match(P.match('좀비 총싸움').note, /대신/); assert.match(P.match('귀신 피해 도망가기').note, /대신/); assert.equal(P.match('귀신 피해 도망가기').ways[0], 'chase'); assert.match(P.match('마리오').note, /이름과 그림은 쓸 수 없지만/); assert.equal(P.match('마리오').ways[0], 'jump'); assert.ok(P.match('테트리스').ways.length); assert.ok(P.textCheck('마리오')); assert.equal(P.match('010-1234-5678').ways.length, 0); assert.ok(P.textCheck('010-1234-5678')); assert.equal(P.textCheck('상어를 피해요'), '');
});
test('놀이 방식마다 혼자 놀게 해 보면 정말 점수·체력·시간이 바뀌거나 끝까지 가요', () => {
  for (const Y of STYLES) { let r = 9; const s = new Sim(P.sample('space', Y.id), Y.auto, () => (r = (r * 16807) % 2147483647) / 2147483647), seen = new Set(); for (let i = 0; i < 1800 && !s.over; i++) { s.step(); seen.add(JSON.stringify(s.vars)); assert.ok(s.ents.length < 120, Y.id); } assert.ok(seen.size > 2 || s.over, Y.id); }
  const end = (id) => { let r = 9; const s = new Sim(P.sample('sea', id), P.styleOf(id).auto, () => (r = (r * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 3600 && !s.over; i++) s.step(); return s; }; assert.ok(end('maze').over); assert.ok(end('cross').vars.점수 > 0); assert.equal(end('quiz').vars.점수, 3); assert.ok(end('updown').over);
});
test('손대지 않은 예시는 내 게임으로 치지 않아요', () => {
  const S = P.sample(); assert.ok(P.untouched(P.clean(JSON.parse(JSON.stringify(P.slim(S)))))); assert.ok(P.untouched(P.start('sea', 'collect'))); S.title = '내 바다'; assert.ok(!P.untouched(S)); assert.ok(!P.untouched(P.sample('space', 'collect')));
  const F = P.sample(); F.flow.o1[0].k.pop(); assert.ok(!P.untouched(F));
});
test('블록 표: 칸 수와 자리가 맞아요', () => { for (const [t, d] of Object.entries(B)) { assert.equal(d.f.length, d.d.length, t); if (t !== 'todo') assert.equal(d.e.length, d.f.length, t); } });
test('버그 문제를 고치면 풀렸다고 해요', async () => { const { FIX } = await import('./fixes.js'); for (const M of MISSIONS) { const { S } = P.mission(M); assert.ok(!P.solved(M, S), M.id); FIX[M.id](S); assert.ok(P.solved(M, S), M.id + ' ' + kinds(S)); } });
