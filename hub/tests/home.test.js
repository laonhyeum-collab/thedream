// 🏠 공개용 홈페이지: 앱 관리 · 문의함 저장
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadHub } from './fake-gas.mjs';
const Q = { action: 'askSend', who: '학교 선생님', app: '눈송이 짝 맞추기', text: '태블릿에서 되나요?', mail: 'a@example.com' };

test('저장과 문의 보기는 선생님 열쇠가 있어야 해요', () => {
  const s = loadHub('t1'); for (const action of ['homeSave', 'askList', 'askMark', 'askRemove']) assert.match(s.call({ action, id: 'x' }).error, /열쇠/);
});
test('앱 묶음·순서·숨김과 유튜브 번호를 저장하고, 이상한 값은 버려요', () => {
  const s = loadHub('t1'); assert.equal(s.call({ action: 'homeList' }).home, null);
  assert.match(s.T({ action: 'homeSave', home: { apps: [] } }).error, /비어/);
  s.T({ action: 'homeSave', home: { apps: [{ id: 'math-box', on: true, k: ['play', 'math', 'zz'] }, { id: '<b>', on: true, k: [] }, { id: 'math-box', on: false }, null], vids: { e11_num1: { yt: '6lHnxYyavA4' }, e11_num2: { yt: 'javascript:' }, e11_num3: { off: 1 }, 'BAD ID': { off: true } } } });
  assert.deepEqual(s.call({ action: 'homeList' }).home, { apps: [{ id: 'math-box', on: true, k: ['math', 'play'] }], vids: { e11_num1: { yt: '6lHnxYyavA4' }, e11_num3: { off: true } } });
});
test('문의를 받고, 답장 표시하고, 지워요', () => {
  const s = loadHub('t1'); assert.equal(s.call(Q).ok, true); assert.equal(s.call(Q).ok, true);
  let l = s.T({ action: 'askList' }).list; assert.equal(l.length, 1); assert.equal(l[0].text, Q.text);
  s.T({ action: 'askMark', id: l[0].id, done: true }); assert.equal(s.T({ action: 'askList' }).list[0].done, true);
  assert.equal(s.T({ action: 'askRemove', id: l[0].id }).ok, true); assert.equal(s.T({ action: 'askList' }).list.length, 0);
  assert.match(s.T({ action: 'askRemove', id: 'hub_home' }).error, /찾지 못/);
  assert.match(s.call({ ...Q, mail: 'x' }).error, /메일/); assert.match(s.call({ ...Q, text: ' ' }).error, /내용/);
  assert.ok(!JSON.stringify(s.call({ action: 'homeList' })).includes('example.com'));
});
test('하루 50개까지 받고, 90일이 지난 문의는 저절로 지워요', () => {
  const s = loadHub('t1'); for (let i = 0; i < 50; i++) assert.equal(s.call({ ...Q, text: 't' + i }).ok, true);
  assert.match(s.call({ ...Q, text: 'more' }).error, /많아요/);
  for (const [k, v] of s.props) if (k.startsWith('hub_ask_')) s.props.set(k, JSON.stringify({ ...JSON.parse(v), at: '2020-01-01T00:00:00.000Z' }));
  assert.equal(s.T({ action: 'askList' }).list.length, 0); assert.equal([...s.props.keys()].filter((k) => k.startsWith('hub_ask_')).length, 0);
});
