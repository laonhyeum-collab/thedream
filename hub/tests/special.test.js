// 특강 과정: 차시 목록 · 활동지 · 여는 앱 · 교안 주소가 진짜로 있는지, 선생님이 고친 활동지 저장
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { loadHub } from './fake-gas.mjs';
import { COURSES, courseOf, lessonNo, lessonName, toolOf, sheetOf, totalOf } from '../course/special/index.js';
import { PRESETS } from '../teacher/presets.js';
import { merge } from '../voyage/state.js';
const root = new URL('../../', import.meta.url), cls = (app, week = 1) => ({ kind: 'special', apps: [app], week });

test('두 학교 1월 특강: 반마다 과정이 있고 차시 수가 맞아요', () => {
  const want = { 'picture-book': 6, 'game-workshop': 4, 'app-invent': 4, 'lego-note-e': 10, 'lego-note-p': 10 };
  for (const p of PRESETS.filter((x) => /2027년 1월/.test(x.term))) for (const c of p.classes) assert.equal(totalOf({ kind: 'special', apps: c.apps }), want[c.apps[0]], p.school + c.name);
  assert.equal(courseOf({ kind: 'regular', apps: ['picture-book'] }), null); assert.equal(courseOf(cls('entry-studio')), null);
  assert.equal(lessonNo(cls('game-workshop', 12)), 4); assert.equal(lessonNo(cls('entry-studio', 12)), 12); assert.equal(lessonName(courseOf(cls('lego-note-e')), 3), '3회차 · 1/15 · 빙글빙글 회전목마');
});
test('차시마다 활동지나 앱이 있고, 답 자리와 교안 주소가 맞아요', async () => {
  for (const co of COURSES) for (let n = 1; n <= co.lessons.length; n++) {
    const L = co.lessons[n - 1], S = await sheetOf(co, n), T = toolOf(co, n), at = `${co.title} ${n}`; assert.ok(L.title && (S.length || T), at);
    if (L.sheet) { assert.equal(S.length, 3, at); assert.equal(new Set(S.map((q) => q.answer)).size, 3, at + ' 답 자리가 골고루'); }
    for (const q of S) { assert.ok(q.q && q.why && q.choices[q.answer], at); assert.equal(new Set(q.choices).size, q.choices.length, at); assert.ok(q.q.length <= 120 && q.why.length <= 80 && q.choices.every((c) => typeof c === 'string' && c.length <= 40), at + ' 고치기 창에 들어가는 길이'); }
    if (L.tv) assert.ok(existsSync(new URL(L.tv.split('?')[0] + 'index.html', root)), at + ' 교안');
    if (L.tv?.startsWith('lessons/')) assert.equal(JSON.parse(readFileSync(new URL(L.tv + 'lesson.json', root), 'utf8')).title, L.title, at + ' 제목이 교안과 같아요');
    if (L.make) { const M = await L.make(); assert.ok(!T && M.name && M.parts.length && M.checks.length, at + ' 공방'); assert.ok(existsSync(new URL(M.img, root)), at + ' 공방 그림'); }
    if (T) { assert.ok(T.name && T.path, at); const f = T.path.split('?')[0]; assert.ok(existsSync(new URL(f.endsWith('/') ? f + 'index.html' : f, root)), at + ' 앱'); }
  }
  const e = courseOf(cls('lego-note-e')); assert.equal(toolOf(e, 1), null); assert.match(toolOf(e, 2).path, /note\.html\?id=e02$/); assert.equal(e.lessons[1].tv, 'hub/spike/?id=e02');
});
test('활동지 고쳐 넣기: 그 반 그 차시만, 되돌리기, 잘못 쓰면 알려 줘요', () => {
  const hub = loadHub('t1'), school = hub.T({ action: 'schoolAdd', name: '학교' }).schools[0].id; hub.T({ action: 'classAdd', school, name: 'A', kind: 'special' }); const L = hub.T({ action: 'classAdd', school, name: 'B', kind: 'special' }).classes, [a, b] = L.map((c) => c.code);
  hub.T({ action: 'createAccounts', classCode: a, prefix: 'a', count: 1, pin: '1111' }); const me = hub.call({ action: 'login', loginId: 'a01', pin: '1111' }), kid = (p) => hub.call({ classCode: a, loginId: 'a01', token: me.token, ...p });
  const q = { q: '3 < 5 일까요?', choices: ['네', '아니요'], answer: 0, why: '5가 더 커요' }, save = (p) => hub.T({ action: 'sheetSave', classCode: a, n: 2, sheet: [q], ...p });
  assert.equal(hub.call({ action: 'sheetSave', classCode: a, n: 2, sheet: [q] }).ok, false, '열쇠 없이는 못 고쳐요'); assert.equal(kid({ action: 'sheetSave', n: 2, sheet: [q] }).ok, false);
  const st = save({}); assert.ok(st.classes[0].sheets[2]); assert.deepEqual(st.classes[1].sheets, {}); assert.ok(hub.call({ action: 'classList' }).classes[0].sheets[2]);
  assert.deepEqual(kid({ action: 'mySheet', n: 2 }).sheet, [q]); assert.equal(kid({ action: 'mySheet', n: 3 }).sheet, null); assert.equal(hub.call({ action: 'mySheet', classCode: a, n: 2 }).ok, false, '로그인한 아이만');
  assert.match(save({ sheet: [{ ...q, choices: ['네'] }] }).error, /보기/); assert.match(save({ sheet: [{ ...q, answer: null }] }).error, /정답/); assert.match(save({ sheet: [{ ...q, answer: 2 }] }).error, /정답/); assert.match(save({ sheet: Array(6).fill(q) }).error, /5개/); assert.match(save({ sheet: [{ ...q, q: ' ' }] }).error, /문제 글/);
  const long = { q: '가'.repeat(200), choices: [0, 1, 2, 3].map((i) => i + '나'.repeat(99)), answer: -1, why: '다'.repeat(200) }; save({ n: 9, sheet: Array(5).fill(long) }); assert.ok(Buffer.byteLength(hub.props.get(`k:${a}:sheet_9`)) < 9000, '저장 칸 하나에 들어가요');
  assert.deepEqual(save({ n: 4, sheet: [] }).classes[0].sheets[4] != null, true); assert.deepEqual(kid({ action: 'mySheet', n: 4 }).sheet, []);
  assert.equal(save({ sheet: null }).classes[0].sheets[2], undefined); assert.equal(kid({ action: 'mySheet', n: 2 }).sheet, null);
  hub.T({ action: 'classRemove', classCode: a }); assert.equal((hub.props.get('hub_sheets') || '').includes(a), false); assert.ok(hub.T({ action: 'hubState' }).classes[0].code === b);
});
test('차시별 기록: 활동지를 바꾸면 새로 푼 것만, 앱을 연 기록은 그대로', () => {
  assert.deepEqual(merge({ w2: { answers: [0, 1, 2], done: true, app: true } }, { w2: { v: 'x1', answers: [1], done: false }, w3: { answers: [2] } }).w2, { v: 'x1', answers: [1], done: false, app: true });
  assert.deepEqual(merge({ w2: { answers: [0, null], v: 'x' } }, { w2: { answers: [null, 1], v: 'x', done: true } }).w2, { answers: [0, 1], v: 'x', done: true });
});
