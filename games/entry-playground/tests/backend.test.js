// Code.gs 를 가짜 Apps Script 로 돌려 보기(작품 올리기·바꾸기·👍 한 번·함께 보기)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

function load() {
  const props = new Map(), cache = new Map(), files = new Map();
  let fid = 0;
  const ctx = {
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => (props.has(k) ? props.get(k) : null), setProperty: (k, v) => props.set(k, String(v)), deleteProperty: (k) => props.delete(k), getProperties: () => Object.fromEntries(props) }) },
    CacheService: { getScriptCache: () => ({ get: (k) => cache.get(k) || null, put: (k, v) => cache.set(k, v) }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock: () => {} }) },
    DriveApp: {
      getFoldersByName: () => ({ hasNext: () => true, next: () => ({ createFile: (blob) => { const id = 'f' + ++fid; files.set(id, { blob, trashed: false }); return { getId: () => id }; } }) }),
      getFileById: (id) => ({ setTrashed: (t) => { files.get(id).trashed = t; }, getBlob: () => files.get(id).blob }),
    },
    Utilities: {
      base64Decode: (s) => [...Buffer.from(s, 'base64')], base64Encode: (b) => Buffer.from(b).toString('base64'),
      newBlob: (bytes, type, name) => ({ getBytes: () => bytes, name }), formatDate: () => '2026-11-29', getUuid: () => 'u' + Math.random().toString(36).slice(2),
    },
    ContentService: { createTextOutput: (t) => ({ setMimeType: () => t }), MimeType: { JSON: 'json' } },
  };
  vm.createContext(ctx);
  vm.runInContext(readFileSync(new URL('../backend/Code.gs', import.meta.url), 'utf8').replace("'CHANGE-ME-CLASS'", "'c1'").replace("'CHANGE-ME-TEACHER'", "'t1'"), ctx);
  const call = (p) => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify({ classCode: 'c1', ...p }) } }));
  // 아이 계정: 선생님이 만든 아이디로 로그인한 뒤에만 작품·함께 보기·👍
  const kid = (id) => { const a = call({ action: 'accounts', teacherKey: 't1' }).accounts.find((x) => x.loginId === id); const r = call({ action: 'login', loginId: id, pin: a.pin }); return { loginId: r.loginId, token: r.token }; };
  call({ action: 'createAccounts', teacherKey: 't1', prefix: '', from: 1, count: 3 });
  return { call, files, kid };
}

test('작품 올리기·같은 번호 바꾸기·링크·내리기', () => {
  const { call, files, kid } = load();
  const k1 = kid('01');
  assert.equal(call({ action: 'upload', teacherKey: 'no', no: 1, data: 'AAA=' }).ok, false);
  assert.equal(call({ action: 'works', classCode: 'zz' }).ok, false);
  const a = call({ action: 'upload', teacherKey: 't1', no: 1, title: '피하기', data: Buffer.from('hello').toString('base64') });
  assert.ok(a.ok, a.error);
  assert.equal(call({ action: 'upload', teacherKey: 't1', no: 41, data: 'AAA=' }).ok, false);
  const b = call({ action: 'upload', teacherKey: 't1', no: 1, title: '피하기2', data: Buffer.from('bye').toString('base64') });
  assert.ok(b.ok);
  assert.equal(files.get('f1').trashed, true);   // 예전 판은 휴지통
  assert.equal(call({ action: 'setLink', teacherKey: 't1', no: 2, link: 'http://evil.com/x' }).ok, false);
  assert.equal(call({ action: 'setLink', teacherKey: 't1', no: 2, link: 'javascript:alert(1)' }).ok, false);
  const app = call({ action: 'setLink', teacherKey: 't1', no: 3, title: '내 앱', link: 'https://laonhyeum-collab.github.io/thedream/myappmaker/' });
  assert.ok(app.ok);   // 학생 웹앱 주소도 걸려요
  assert.equal(call({ ...k1, action: 'works' }).works.find((x) => x.no === 3).hall, '');
  assert.ok(call({ action: 'edit', teacherKey: 't1', id: app.work.id, hall: 'quiz' }).ok);
  assert.equal(call({ ...k1, action: 'works' }).works.find((x) => x.no === 3).hall, 'quiz');
  assert.ok(call({ action: 'edit', teacherKey: 't1', id: app.work.id, hall: 'evil' }).ok);
  assert.equal(call({ ...k1, action: 'works' }).works.find((x) => x.no === 3).hall, '', '모르는 관은 자동으로');
  assert.ok(call({ action: 'setLink', teacherKey: 't1', no: 40, link: 'https://playentry.org/project/zz' }).ok, '40번까지');
  assert.equal(call({ action: 'setLink', teacherKey: 't1', no: 41, link: 'https://playentry.org/project/zz' }).ok, false);
  call({ action: 'remove', teacherKey: 't1', id: call({ ...k1, action: 'works' }).works.find((x) => x.no === 40).id });
  assert.ok(call({ action: 'remove', teacherKey: 't1', id: app.work.id }).ok);
  assert.ok(call({ action: 'setLink', teacherKey: 't1', no: 2, title: '미로', link: 'https://playentry.org/project/abc123' }).ok);
  let w = call({ ...k1, action: 'works' });
  assert.deepEqual(w.works.map((x) => [x.no, x.title, x.kind]), [[1, '피하기2', 'file'], [2, '미로', 'link']]);
  const got = call({ ...k1, action: 'work', id: w.works[0].id });
  assert.equal(Buffer.from(got.data, 'base64').toString(), 'bye');
  assert.ok(call({ action: 'edit', teacherKey: 't1', id: w.works[0].id, no: 2 }).ok);   // 자리 맞바꾸기
  w = call({ ...k1, action: 'works' });
  assert.deepEqual(w.works.map((x) => [x.no, x.title]), [[1, '미로'], [2, '피하기2']]);
  assert.ok(call({ action: 'remove', teacherKey: 't1', id: w.works[0].id }).ok);
  assert.equal(call({ ...k1, action: 'works' }).works.length, 1);
  // 🎪 축제 무대: 처음엔 닫힘 → 선생님 열쇠로만 열고 닫기
  assert.equal(call({ ...k1, action: 'works' }).festival, false);
  // 🏫 우리 반 이름: 선생님만 정하고, 로그인 전(ping)에도 보여요
  assert.equal(call({ action: 'setClassName', teacherKey: 'nope', name: 'x' }).ok, false);
  assert.equal(call({ action: 'setClassName', teacherKey: 't1', name: ' 마곡초 <5학년> 3반 ' }).className, '마곡초 5학년 3반');
  assert.equal(call({ action: 'ping' }).className, '마곡초 5학년 3반');
  assert.equal(call({ action: 'works', teacherKey: 't1' }).className, '마곡초 5학년 3반');
  assert.equal(call({ action: 'setFestival', teacherKey: 'nope', on: true }).ok, false);
  assert.equal(call({ action: 'setFestival', teacherKey: 't1', on: true }).festival, true);
  assert.equal(call({ ...k1, action: 'works' }).festival, true);
  assert.equal(call({ action: 'setFestival', teacherKey: 't1', on: false }).festival, false);
  // 🎨 캐릭터는 아이 계정에 저장 — 다른 기기에서 me 로 다시 받아요
  assert.equal(call({ ...k1, action: 'me' }).look, '');
  assert.equal(call({ ...k1, action: 'saveLook', look: 'blue:ldbac' }).look, 'blue:ldbac');
  assert.equal(call({ ...k1, action: 'me' }).look, 'blue:ldbac');
  assert.equal(call({ ...k1, action: 'saveLook', look: '<script>' }).ok, false);
  assert.equal(call({ action: 'saveLook', look: 'blue:ldbac' }).ok, false, '로그인 없이는 못 바꿈');
  // 🖼 카드 그림(시작 화면): 처음 한 번만 아이가, 선생님은 언제든, 작품을 바꾸거나 내리면 지워져요
  const wid = call({ ...k1, action: 'works' }).works[0].id;
  const pic = 'data:image/jpeg;base64,AAAA';
  assert.equal(call({ ...k1, action: 'saveThumb', id: wid, data: 'data:image/png;base64,AA' }).ok, false);
  assert.equal(call({ ...k1, action: 'saveThumb', id: wid, data: pic }).saved, true);
  assert.equal(call({ ...k1, action: 'saveThumb', id: wid, data: pic + 'BBBB' }).saved, false, '이미 있으면 아이는 못 바꿈');
  assert.equal(call({ ...k1, action: 'works' }).works[0].thumb, pic);
  assert.equal(call({ action: 'teacherThumb', teacherKey: 't1', id: wid, data: pic + 'BBBB' }).saved, true);
  assert.equal(call({ action: 'saveThumb', id: wid, data: pic }).ok, false, '로그인 없이는 못 바꿈');
  // 🏷 별명도 아이 계정에 저장, 반에서 겹치면 안 돼요, 비우면 아이디로
  const k2 = kid('02');
  assert.equal(call({ ...k1, action: 'saveNick', nick: ' 별빛  토끼 ' }).nick, '별빛 토끼');
  assert.equal(call({ ...k1, action: 'me' }).nick, '별빛 토끼');
  assert.equal(call({ ...k2, action: 'saveNick', nick: '별빛 토끼' }).ok, false, '겹치는 별명');
  assert.equal(call({ ...k2, action: 'saveNick', nick: '<b>' }).ok, false);
  call({ ...k1, action: 'presence', sid: 'aaa', x: 0, y: 0 });
  assert.equal(call({ ...k2, action: 'presence', sid: 'bbb', x: 0, y: 0 }).others[0].nick, '별빛 토끼');
  assert.equal(call({ action: 'accounts', teacherKey: 't1' }).accounts.find((a) => a.loginId === '01').nick, '별빛 토끼');
  assert.equal(call({ ...k1, action: 'saveNick', nick: '' }).nick, '');
  assert.equal(call({ ...k1, action: 'me' }).nick, '');
});

test('👍는 아이 한 명당 한 번(창을 여러 개 열어도), 오늘 인기 3개', () => {
  const { call, kid } = load();
  const [a, b, c] = ['01', '02', '03'].map(kid);
  for (const [no, t] of [[1, 'a'], [2, 'b'], [3, 'c'], [4, 'd']]) call({ action: 'upload', teacherKey: 't1', no, title: t, data: 'AAA=' });
  const ids = call({ ...a, action: 'works' }).works.map((x) => x.id);
  call({ ...a, action: 'like', id: ids[2], sid: 's1' }); call({ ...b, action: 'like', id: ids[2], sid: 's2' });
  const again = call({ ...a, action: 'like', id: ids[2], sid: 'other-window' });
  assert.equal(again.already, true); assert.equal(again.likes, 2);
  call({ ...a, action: 'like', id: ids[0] }); call({ ...a, action: 'like', id: ids[1] }); call({ ...c, action: 'like', id: ids[1] });
  const top = call({ ...a, action: 'works' }).top;
  assert.deepEqual(top.map((x) => [x.no, x.today]), [[2, 2], [3, 2], [1, 1]]);
});

test('계정: 선생님이 만든 아이디·비밀번호로만 들어오고, 틀리면 잠기고, 새 비밀번호면 다시 로그인', () => {
  const { call } = load();
  assert.equal(call({ action: 'works' }).ok, false, '로그인 없이는 못 봐요');
  assert.ok(call({ action: 'works', teacherKey: 't1' }).ok, '선생님 화면 목록은 열쇠로');
  assert.equal(call({ action: 'works', teacherKey: 'no' }).ok, false);
  assert.equal(call({ action: 'accounts', teacherKey: 'no' }).ok, false);
  const list = call({ action: 'accounts', teacherKey: 't1' }).accounts;
  assert.deepEqual(list.map((x) => x.loginId), ['01', '02', '03']);
  assert.ok(list.every((x) => /^\d{4}$/.test(x.pin)));
  const again = call({ action: 'createAccounts', teacherKey: 't1', prefix: '', from: 3, count: 2 });
  assert.ok(again.ok); assert.equal(call({ action: 'accounts', teacherKey: 't1' }).accounts.length, 4, '이미 있는 03은 건너뛰고 04만');
  assert.equal(call({ action: 'login', loginId: '99', pin: '1234' }).ok, false);
  const pin = list[0].pin, bad = pin === '0000' ? '1111' : '0000';
  const r = call({ action: 'login', loginId: '01', pin });
  assert.ok(r.ok && r.token);
  assert.equal(call({ action: 'me', loginId: '01', token: r.token }).loginId, '01');
  assert.equal(call({ action: 'works', loginId: '01', token: 'fake' }).ok, false, '가짜 표는 안 돼요');
  for (let i = 0; i < 5; i++) call({ action: 'login', loginId: '02', pin: bad === list[1].pin ? '2222' : bad });
  const locked = call({ action: 'login', loginId: '02', pin: list[1].pin });
  assert.equal(locked.ok, false); assert.match(locked.error, /잠/);
  assert.ok(call({ action: 'accounts', teacherKey: 't1' }).accounts.find((x) => x.loginId === '02').locked);
  assert.ok(call({ action: 'resetPin', teacherKey: 't1', loginId: '01' }).ok);
  assert.equal(call({ action: 'works', loginId: '01', token: r.token }).ok, false, '비밀번호를 바꾸면 예전 로그인은 끝나요');
  assert.ok(call({ action: 'removeAccount', teacherKey: 't1', loginId: '03' }).ok);
  assert.equal(call({ action: 'accounts', teacherKey: 't1' }).accounts.length, 3);
  assert.equal(call({ action: 'createAccounts', teacherKey: 't1', from: 1, count: 61 }).ok, false);
});

test('함께 보기: 친구는 아이디로 보이고, 마당 번호만 돌려주고, 나가면 사라짐', () => {
  const { call, kid } = load();
  const [a, b] = ['01', '02'].map(kid);
  call({ ...a, action: 'presence', sid: 'A', nick: '아무 이름', animal: 'fox', color: 'orange', x: 10, y: 20, booth: 3 });
  const r = call({ ...b, action: 'presence', sid: 'B', animal: 'bear', color: 'mint', x: 1, y: 2, booth: 99 });
  assert.deepEqual(r.others.map((o) => [o.sid, o.nick, o.animal, o.booth]), [['A', '01', 'fox', 3]]);
  const r2 = call({ ...a, action: 'presence', sid: 'A', x: 0, y: 0 });
  assert.equal(r2.others[0].nick, '02');
  assert.equal(r2.others[0].booth, 0);
  call({ ...b, action: 'presence', sid: 'B', leave: true });
  assert.equal(call({ ...a, action: 'presence', sid: 'A' }).others.length, 0);
  assert.equal(call({ action: 'presence', sid: 'X' }).ok, false, '로그인 없이는 안 보여요');
});

test('이모션: 정해진 5개만 친구에게 전해지고, 글은 못 보내요', () => {
  const { call, kid } = load();
  const [a, b] = ['01', '02'].map(kid);
  call({ ...a, action: 'presence', sid: 'A', x: 10, y: 20, emo: 'wave' });
  assert.equal(call({ ...b, action: 'presence', sid: 'B', x: 1, y: 2 }).others[0].emo, 'wave');
  call({ ...a, action: 'presence', sid: 'A', x: 10, y: 20, emo: '<b>안녕</b>' });
  assert.equal(call({ ...b, action: 'presence', sid: 'B', x: 1, y: 2 }).others[0].emo, '');
});
