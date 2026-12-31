// 🎡 관리자 앱: 메일 번호로 들어가기 · 앱 목록 저장
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadHub } from './fake-gas.mjs';
const code = (s) => s.mails.at(-1).subject.match(/\d{6}/)[0], back = (s, k, f) => { const v = JSON.parse(s.props.get(k)); f(v); s.props.set(k, JSON.stringify(v)); };
const enter = (s) => { assert.ok(s.call({ action: 'admCode' }).ok); return s.call({ action: 'admIn', code: code(s) }).adminToken; };
test('번호는 정해 둔 메일로만 가고, 답에는 번호가 들어 있지 않아요', () => { const s = loadHub('t1'), r = s.call({ action: 'admCode', to: 'x@example.com' }); assert.deepEqual(r, { sent: true, ok: true }); assert.equal(s.mails[0].to, 'blockbitedu@gmail.com'); assert.ok(!s.props.get('adm_code').includes(code(s))); });
test('맞는 번호로만, 한 번만 들어가요', () => { const s = loadHub('t1'), t = enter(s); assert.ok(t.length >= 64); assert.match(s.call({ action: 'admIn', code: code(s) }).error, /다시 받아/); assert.ok(s.call({ action: 'admGet', adminToken: t }).ok); assert.ok(!s.props.get('adm_tok').includes(t)); });
test('틀린 번호 다섯 번이면 막히고, 10분이 지나도 막혀요', () => { const s = loadHub('t1'); s.call({ action: 'admCode' }); const right = code(s), bad = right === '111111' ? '222222' : '111111'; for (let i = 0; i < 5; i++) assert.match(s.call({ action: 'admIn', code: bad }).error, /맞지 않아요/); assert.match(s.call({ action: 'admIn', code: right }).error, /다시 받아/); back(s, 'adm_code', (c) => { c.sent = [1]; }); s.call({ action: 'admCode' }); back(s, 'adm_code', (c) => { c.until = 1; }); assert.match(s.call({ action: 'admIn', code: code(s) }).error, /다시 받아/); });
test('번호는 1분에 한 번, 하루 20번까지만 보내요', () => { const s = loadHub('t1'); s.call({ action: 'admCode' }); assert.match(s.call({ action: 'admCode' }).error, /1분/); back(s, 'adm_code', (c) => { c.sent = Array(20).fill(Date.now() - 100000); }); assert.match(s.call({ action: 'admCode' }).error, /내일/); });
test('들어오지 않았거나 시간이 지났으면 아무것도 못 고쳐요. 선생님 열쇠와도 섞이지 않아요', () => {
  const s = loadHub('t1'); for (const action of ['admGet', 'admEdu', 'admHome', 'admOut']) for (const adminToken of [undefined, '', 'x', 't1']) assert.match(s.call({ action, adminToken, teacherKey: 't1' }).error, /다시 들어와/);
  const t = enter(s); for (const action of ['hubState', 'accounts', 'askList', 'homeSave']) assert.match(s.call({ action, adminToken: t }).error, /열쇠/); assert.equal(s.call({ action: 'hubState', teacherKey: t }).ok, false); back(s, 'adm_tok', (o) => { for (const k in o) o[k] = 1; }); assert.match(s.call({ action: 'admGet', adminToken: t }).error, /다시 들어와/);
});
test('에듀랜드 목록을 저장하고 공개 목록으로 나와요. 이상한 값은 버려요', () => {
  const s = loadHub('t1'), t = enter(s); assert.equal(s.call({ action: 'homeList' }).edu, null); s.call({ action: 'admEdu', adminToken: t, edu: { open: 1, list: ['star-sum|math|2', 'star-sum|math|1', '<b>|math|1', 'yut|fest|1', 'camel|math|9'] } }); assert.deepEqual(s.call({ action: 'homeList' }).edu, { open: true, list: ['star-sum|math|2', 'yut|fest|1'] }); assert.match(s.call({ action: 'admEdu', adminToken: t, edu: {} }).error, /비어/);
  s.call({ action: 'admOut', adminToken: t }); assert.match(s.call({ action: 'admGet', adminToken: t }).error, /다시 들어와/);
});
