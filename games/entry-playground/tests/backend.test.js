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
      getFoldersByName: () => ({ hasNext: () => true, next: () => ({ createFile: (blob, text) => { const id = 'file' + String(++fid).padStart(8, '0'); files.set(id, { blob: typeof blob === 'string' ? { name: blob, text } : blob, trashed: false }); return { getId: () => id }; } }) }),
      getFileById: (id) => { if (!files.has(id)) throw new Error('no file'); return { setTrashed: (t) => { files.get(id).trashed = t; }, setContent: (t) => { files.get(id).blob.text = t; }, getId: () => id, getBlob: () => ({ ...files.get(id).blob, getDataAsString: () => files.get(id).blob.text }) }; },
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
  return { call, files, kid, props };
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
  assert.equal(files.get('file00000001').trashed, true);   // 예전 판은 휴지통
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
  for (const [no, t] of [[1, 'a'], [2, 'b'], [3, 'c'], [4, 'd']]) { call({ action: 'upload', teacherKey: 't1', no, title: t, data: 'AAA=' }); for (const t0 = Date.now(); Date.now() === t0;); }   // 작품 번호는 시각으로 만들어서, 같은 순간에 올리면 겹칠 수 있어요
  const ids = call({ ...a, action: 'works' }).works.map((x) => x.id);
  call({ ...a, action: 'like', id: ids[2], sid: 's1' }); call({ ...b, action: 'like', id: ids[2], sid: 's2' });
  const again = call({ ...a, action: 'like', id: ids[2], sid: 'other-window' });
  assert.equal(again.already, true); assert.equal(again.likes, 2);
  call({ ...a, action: 'like', id: ids[0] }); call({ ...a, action: 'like', id: ids[1] }); call({ ...c, action: 'like', id: ids[1] });
  const top = call({ ...a, action: 'works' }).top;
  assert.deepEqual(top.map((x) => [x.no, x.today]), [[2, 2], [3, 2], [1, 1]]);
});

test('계정: 선생님이 만든 아이디·비밀번호로만 들어오고, 여러 번 틀려도 잠기지 않고, 새 비밀번호면 다시 로그인', () => {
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
  const after = call({ action: 'login', loginId: '02', pin: list[1].pin });
  assert.ok(after.ok && after.token, '5번 틀린 뒤에도 맞는 비밀번호면 바로 들어와요');
  assert.equal(call({ action: 'accounts', teacherKey: 't1' }).accounts.find((x) => x.loginId === '02').locked, false);
  assert.ok(call({ action: 'resetPin', teacherKey: 't1', loginId: '01' }).ok);
  assert.equal(call({ action: 'works', loginId: '01', token: r.token }).ok, false, '비밀번호를 바꾸면 예전 로그인은 끝나요');
  assert.equal(call({ action: 'resetPin', teacherKey: 't1', loginId: '01', pin: '12a4' }).ok, false, '숫자만');
  assert.equal(call({ action: 'resetPin', teacherKey: 't1', loginId: '01', pin: '123' }).ok, false, '4자리 이상');
  assert.equal(call({ action: 'resetPin', teacherKey: 't1', loginId: '01', pin: '2580' }).pin, '2580');
  assert.ok(call({ action: 'login', loginId: '01', pin: '2580' }).token, '선생님이 정한 비밀번호로 로그인');
  assert.equal(call({ action: 'resetPin', loginId: '01', pin: '1111' }).ok, false, '선생님 키 없이는 못 바꿔요');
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

test('여러 반: 반 추가 · 반마다 계정·작품·👍·별명·꾸미기·함께 보기가 따로 · 첫 반 자료는 그대로', () => {
  const { call, kid, props } = load();
  // 반을 더하기 전에 첫 반(c1)에 자료가 있었어요
  const a1 = kid('01');
  call({ action: 'upload', teacherKey: 't1', no: 1, title: '첫반 작품', data: 'AAA=' });
  call({ ...a1, action: 'saveNick', nick: '첫반 토끼' });
  call({ ...a1, action: 'saveLook', look: 'blue:ldbac' });
  call({ action: 'setClassName', teacherKey: 't1', name: '5학년 1반' });
  assert.ok(props.has('pg_works') && props.has('pg_accounts'), '첫 반은 예전 저장 이름 그대로');
  // 반 추가는 선생님 열쇠로만, 코드 모양·겹침 확인
  assert.equal(call({ action: 'addClass', teacherKey: 'no', newCode: 'c2' }).ok, false);
  assert.equal(call({ action: 'addClass', teacherKey: 't1', newCode: 'a b' }).ok, false);
  assert.equal(call({ action: 'addClass', teacherKey: 't1', newCode: 'c1' }).ok, false, '이미 있는 반');
  assert.equal(call({ action: 'works', classCode: 'class-2', teacherKey: 't1' }).ok, false, '추가 전에는 없는 반');
  const added = call({ action: 'addClass', teacherKey: 't1', newCode: 'class-2', name: '5학년 2반' });
  assert.ok(added.ok, added.error);
  assert.deepEqual(added.classes.map((c) => [c.code, c.name, c.first]), [['c1', '5학년 1반', true], ['class-2', '5학년 2반', false]]);
  assert.equal(call({ action: 'addClass', teacherKey: 't1', newCode: 'class-2' }).ok, false);
  const c2 = (p) => call({ classCode: 'class-2', ...p });
  assert.equal(c2({ action: 'ping' }).className, '5학년 2반');
  // 2반: 계정이 따로 — 1반 아이디·표로는 못 들어가요
  assert.equal(c2({ ...a1, action: 'works' }).ok, false, '1반 표는 2반에서 안 돼요');
  c2({ action: 'createAccounts', teacherKey: 't1', prefix: '', from: 1, count: 2 });
  const pin2 = c2({ action: 'accounts', teacherKey: 't1' }).accounts[0].pin;
  const r = c2({ action: 'login', loginId: '01', pin: pin2 });
  assert.ok(r.ok, r.error);
  const b1 = { loginId: '01', token: r.token };
  assert.equal(call({ ...b1, action: 'works' }).ok, false, '2반 표는 1반에서 안 돼요');
  // 작품·👍 따로
  assert.equal(c2({ ...b1, action: 'works' }).works.length, 0, '1반 작품은 안 보여요');
  c2({ action: 'upload', teacherKey: 't1', no: 1, title: '둘째반 작품', data: 'QkJC' });
  assert.deepEqual(c2({ ...b1, action: 'works' }).works.map((w) => w.title), ['둘째반 작품']);
  assert.deepEqual(call({ ...a1, action: 'works' }).works.map((w) => w.title), ['첫반 작품']);
  const w2 = c2({ ...b1, action: 'works' }).works[0].id;
  assert.equal(call({ ...a1, action: 'work', id: w2 }).ok, false, '다른 반 작품은 열 수 없어요');
  assert.equal(call({ ...a1, action: 'like', id: w2 }).ok, false);
  assert.equal(c2({ ...b1, action: 'like', id: w2 }).likes, 1);
  // 별명·꾸미기 따로(같은 별명도 다른 반이면 괜찮아요)
  assert.equal(c2({ ...b1, action: 'me' }).look, '');
  assert.equal(c2({ ...b1, action: 'saveNick', nick: '첫반 토끼' }).nick, '첫반 토끼');
  // 함께 보기 따로
  call({ ...a1, action: 'presence', sid: 'A', x: 0, y: 0 });
  assert.equal(c2({ ...b1, action: 'presence', sid: 'B', x: 0, y: 0 }).others.length, 0, '1반 친구는 안 보여요');
  assert.equal(call({ ...a1, action: 'presence', sid: 'A', x: 0, y: 0 }).others.length, 0, '2반 친구는 안 보여요');
  // 축제·반 이름 따로
  c2({ action: 'setFestival', teacherKey: 't1', on: true });
  assert.equal(call({ ...a1, action: 'works' }).festival, false);
  assert.equal(c2({ ...b1, action: 'works' }).festival, true);
  // 첫 반 자료는 그대로
  assert.equal(call({ ...a1, action: 'me' }).nick, '첫반 토끼');
  assert.equal(call({ ...a1, action: 'me' }).look, 'blue:ldbac');
  assert.equal(call({ action: 'ping' }).className, '5학년 1반');
  assert.equal(call({ action: 'accounts', teacherKey: 't1' }).accounts.length, 3);
  assert.equal(c2({ action: 'accounts', teacherKey: 't1' }).accounts.length, 2);
  const list = call({ action: 'classes', teacherKey: 't1' }).classes;
  assert.deepEqual(list.map((c) => [c.code, c.accounts, c.works]), [['c1', 3, 1], ['class-2', 2, 1]]);
  assert.equal(call({ action: 'classes', teacherKey: 'no' }).ok, false);
});

test('⭐ 배움섬 기록은 아이 계정에: 내 것만 쓰고, 반 기록은 한 사람 한 칸', () => {
  const { call, kid } = load();
  const a = kid('01'), b = kid('02');
  assert.ok(call({ ...a, action: 'kvSet', key: 'stars.01', value: '7' }).ok);
  assert.equal(call({ ...a, action: 'kvSet', key: 'stars.02', value: '99' }).ok, false, '친구 별은 못 고쳐요');
  assert.equal(call({ ...a, action: 'kvSet', key: 'stars.01', value: 'x{' }).ok, false, 'JSON 만');
  assert.ok(call({ ...a, action: 'kvSet', key: 'winter.done.01.2026-11-29', value: '["cocoa"]' }).ok);
  assert.equal(call({ ...a, action: 'kvSet', key: 'winter.done.01.2026-11-28', value: '[]' }).saved, false, '지난 날은 안 받아요');
  assert.ok(call({ ...a, action: 'kvShare', key: 'podium.race.2026-11-29', value: JSON.stringify({ id: '01', right: 8, total: 10, ms: 9000 }) }).ok);
  assert.ok(call({ ...b, action: 'kvShare', key: 'podium.race.2026-11-29', value: JSON.stringify({ id: '02', right: 9, total: 10, ms: 9500 }) }).ok);
  assert.equal(call({ ...a, action: 'kvShare', key: 'stars.01', value: '1' }).ok, false, '반 기록 이름만');
  const la = call({ ...a, action: 'kvLoad' });
  assert.deepEqual(la.mine, { 'stars.01': '7', 'winter.done.01.2026-11-29': '["cocoa"]' });
  assert.equal(la.shared['podium.race.2026-11-29'].length, 2);
  assert.deepEqual(call({ ...b, action: 'kvLoad' }).mine, {}, '친구 기록은 안 보여요');
  assert.equal(call({ action: 'kvLoad', loginId: '01', token: 'bad' }).ok, false, '로그인해야 해요');
});

test('🎪 배움광장: 열기 → 퀴즈쇼(점수·다시 묻기·리포트) → 레이스(3초 멈춤·결승·응원) → 개인 활동', () => {
  const { call, kid } = load();
  const k1 = kid('01'), k2 = kid('02');
  const T = (cmd, more = {}) => call({ action: 'roomCmd', teacherKey: 't1', cmd, ...more });
  assert.equal(call({ action: 'roomCmd', teacherKey: 'no', cmd: 'open' }).ok, false);
  assert.equal(call({ ...k1, action: 'roomPoll' }).room.phase, 'closed');
  assert.equal(call({ ...k1, action: 'presence', sid: 's1' }).plaza, false);
  assert.ok(T('open').ok);
  assert.equal(call({ ...k1, action: 'presence', sid: 's1' }).plaza, true, '열면 아이들 월드에 알림');
  const qs = [
    { id: 'a-1', q: '1+1?', type: 'choice', options: ['1', '2', '3'], answer: 1, why: '하나 더하기 하나' },
    { id: 'a-2', q: '해는 동쪽?', type: 'ox', answer: true },
    { id: 'a-3', q: '빈칸', type: 'blank', answer: ['반복'] },
    { id: 'a-4', q: '<b>3</b>', type: 'choice', options: ['x', 'y'], answer: 0 },
  ];
  assert.equal(T('setup', { game: 'quiz', qs: qs.slice(0, 2) }).ok, false, '퀴즈쇼는 고르기·OX 3개 이상');
  let st = T('setup', { game: 'quiz', qs, secs: 15 });
  assert.ok(st.ok, st.error);
  assert.equal(st.qs.length, 3, '빈칸 문제는 퀴즈쇼에서 빠져요');
  assert.ok(!st.qs[2].q.includes('<'));
  call({ ...k1, action: 'roomPoll' }); call({ ...k2, action: 'roomPoll' });
  T('start');
  let p1 = call({ ...k1, action: 'roomPoll' });
  assert.equal(p1.room.phase, 'ask'); assert.equal(p1.room.q.answer, undefined, '정답은 설명 때만');
  const gid = p1.room.gid;
  assert.ok(call({ ...k1, action: 'roomAnswer', gid, qi: 0, v: 1 }).got);
  assert.ok(call({ ...k1, action: 'roomAnswer', gid, qi: 0, v: 0 }).already, '한 번만');
  call({ ...k2, action: 'roomAnswer', gid, qi: 0, v: 2 });
  st = call({ action: 'roomState', teacherKey: 't1' });
  assert.deepEqual(st.players.map((x) => x.ans && x.ans.v).sort(), [1, 2]);
  T('reveal');
  assert.equal(call({ ...k2, action: 'roomPoll' }).room.q.answer, 1);
  T('again');   // 🔁 다시 묻기
  assert.equal(call({ ...k2, action: 'roomPoll' }).mine.ans, null);
  call({ ...k2, action: 'roomAnswer', gid, qi: 0, v: 1 }); call({ ...k1, action: 'roomAnswer', gid, qi: 0, v: 0 });
  T('next'); call({ ...k1, action: 'roomAnswer', gid, qi: 1, v: true }); call({ ...k2, action: 'roomAnswer', gid, qi: 1, v: false });
  T('next'); T('next');
  st = call({ action: 'roomState', teacherKey: 't1' });
  assert.equal(st.room.phase, 'end');
  assert.equal(st.report.perQ.length, 3);
  assert.deepEqual(st.report.perQ.slice(0, 2).map((x) => [x.right, x.total]), [[1, 2], [1, 2]]);
  const r1 = call({ ...k1, action: 'roomPoll' });
  assert.equal(r1.result.length, 2); assert.ok(r1.result[0].score >= 100);
  assert.equal(call({ action: 'roomReports', teacherKey: 't1' }).reports.length, 1);

  // 🏁 함께 지식 레이스
  T('again-game');
  st = T('setup', { game: 'race', qs });
  assert.equal(st.qs.length, 4);
  T('start');
  let g = call({ ...k1, action: 'roomPoll' }).room;
  assert.equal(g.phase, 'run'); assert.equal(g.qs.length, 4);
  const wrong = call({ ...k1, action: 'roomAnswer', gid: g.gid, qi: 0, v: 0 });
  assert.equal(wrong.right, false); assert.equal(wrong.pen, 3000);
  assert.ok(call({ ...k1, action: 'roomAnswer', gid: g.gid, qi: 0, v: 1 }).pen > 0, '틀리면 3초 멈춤');
  const ans = [1, true, '반 복', 0];
  ans.forEach((v, i) => assert.equal(call({ ...k2, action: 'roomAnswer', gid: g.gid, qi: i, v }).right, true));
  const b = call({ ...k2, action: 'roomPoll' });
  assert.ok(b.mine.fin > 0); assert.equal(b.board[0].id, '02');
  assert.equal(call({ ...k1, action: 'roomCheer', to: '02' }).ok, false, '결승 전엔 응원 못 해요(오류)');
  assert.equal(call({ ...k2, action: 'roomCheer', to: '01' }).cheered, true);
  assert.equal(call({ ...k2, action: 'roomCheer', to: '01' }).cheered, false, '친구마다 한 번');
  assert.equal(call({ ...k1, action: 'roomPoll' }).mine.cheer, 1);
  T('end');
  T('solo');
  const s1 = call({ ...k1, action: 'roomPoll' });
  assert.equal(s1.room.phase, 'solo'); assert.deepEqual(s1.mine.wrong, ['a-1']);
  assert.equal(call({ ...k1, action: 'presence', sid: 's1' }).plaza, false, '개인 활동이면 광장이 닫혀요');
  const rr = call({ action: 'roomReports', teacherKey: 't1' }).reports[0];
  assert.equal(rr.game, 'race');
  assert.deepEqual([rr.perQ[0].right, rr.perQ[0].total], [1, 2], '레이스에서 처음 틀린 문제도 리포트에');
  T('close');
  assert.equal(call({ ...k1, action: 'roomPoll' }).room.phase, 'closed');
});

// 📖 이번 주 수업: 드라이브 「배움섬 교안/레고」의 문제 파일을 반마다 골라요
test('이번 주 수업: 고른 반에만, 고른 순서대로, 과목 폴더 밖 파일은 못 골라요', () => {
  const props = new Map(), cache = new Map();
  const lesson = (id, name, title) => ({ id, name, text: JSON.stringify({ title, questions: [{ type: 'ox', q: title, answer: true }] }) });
  const lego = [lesson('L31', '31차시_깃털, 모피, 가족_배움섬문제.json', '깃털·모피·가족'), lesson('L32', '32차시_트롤이 내 수프를 훔쳤다_배움섬문제.json', '트롤이 내 수프를 훔쳤다')];
  const all = [...lego, lesson('X9', 'x.json', '다른 폴더')];
  const iter = (arr) => { let i = 0; return { hasNext: () => i < arr.length, next: () => arr[i++] }; };
  const file = (f) => ({ getId: () => f.id, getName: () => f.name });
  const ctx = {
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => (props.has(k) ? props.get(k) : null), setProperty: (k, v) => props.set(k, String(v)), deleteProperty: (k) => props.delete(k), getProperties: () => Object.fromEntries(props) }) },
    CacheService: { getScriptCache: () => ({ get: (k) => cache.get(k) || null, put: (k, v) => cache.set(k, v) }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock: () => {} }) },
    DriveApp: {
      getFoldersByName: (n) => iter(n === '배움섬 교안' ? [{ getFoldersByName: (s) => iter(s === '레고' ? [{ getFiles: () => iter(lego.map(file)) }] : []) }] : []),
      getFileById: (id) => ({ getBlob: () => ({ getDataAsString: () => all.find((f) => f.id === id).text }) }),
    },
    Utilities: { formatDate: () => '2026-12-10', getUuid: () => 'u' + Math.random().toString(36).slice(2), base64Encode: (b) => Buffer.from(b).toString('base64') },
    ContentService: { createTextOutput: (t) => ({ setMimeType: () => t }), MimeType: { JSON: 'json' } },
  };
  vm.createContext(ctx);
  vm.runInContext(readFileSync(new URL('../backend/Code.gs', import.meta.url), 'utf8').replace("'CHANGE-ME-CLASS'", "'c1'").replace("'CHANGE-ME-TEACHER'", "'t1'"), ctx);
  const call = (p) => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify({ classCode: 'c1', ...p }) } }));
  const T = { teacherKey: 't1' };
  assert.equal(call({ ...T, action: 'lessonList' }).lessons.length, 0, '코딩 반은 레고 폴더를 안 봐요');
  call({ ...T, action: 'setSubject', subject: 'lego' });
  call({ ...T, action: 'addClass', newCode: 'cls2', name: '2반', subject: 'lego' });
  const l = call({ ...T, action: 'lessonList' });
  assert.deepEqual(l.lessons.map((x) => x.title), ['깃털·모피·가족', '트롤이 내 수프를 훔쳤다']);
  assert.equal(call({ ...T, action: 'lessonPick', id: 'X9', on: true }).ok, false, '폴더 밖 파일');
  assert.equal(call({ action: 'lessonPick', id: 'L32', on: true }).ok, false, '선생님 열쇠 필요');
  assert.equal(call({ ...T, action: 'lessonView', id: 'L31' }).questions.length, 1);
  assert.equal(call({ ...T, action: 'lessonView', id: 'X9' }).ok, false);
  call({ ...T, action: 'lessonPick', id: 'L32', on: true });
  call({ ...T, action: 'lessonPick', id: 'L31', on: true });
  assert.deepEqual(call({ ...T, action: 'lessonBank' }).lessons.map((x) => x.title), ['트롤이 내 수프를 훔쳤다', '깃털·모피·가족'], '고른 순서, 맨 끝 = 오늘');
  const r2 = call({ ...T, classCode: 'cls2', action: 'lessonBank' }); assert.ok(r2.ok, r2.error); assert.equal(r2.lessons.length, 0, '다른 반은 그대로');
  call({ ...T, action: 'lessonPick', id: 'L32', on: false });
  assert.deepEqual(call({ ...T, action: 'lessonBank' }).lessons.map((x) => x.id), ['L31']);
  call({ ...T, action: 'setSubject', subject: '' });
  assert.equal(call({ ...T, action: 'lessonBank' }).lessons.length, 0, '과목을 바꾸면 그 과목 것만');
});

test('📨 쪽지: 선생님이 반 전체·고른 아이에게 링크를 보내고, 받은 아이만 보고, 열면 읽음', () => {
  const { call, kid } = load();
  const a = kid('01'), b = kid('02');
  assert.equal(call({ action: 'noteSend', teacherKey: 'no', url: 'https://a.kr' }).ok, false, '선생님 열쇠가 있어야');
  assert.equal(call({ action: 'noteSend', teacherKey: 't1', title: 'x', url: 'javascript:alert(1)' }).ok, false, 'http/https 만');
  const all = call({ action: 'noteSend', teacherKey: 't1', title: '오늘 활동지', url: 'https://example.com/a' });
  assert.ok(all.ok, all.error); assert.equal(all.notes.length, 1);
  const one = call({ action: 'noteSend', teacherKey: 't1', title: '2번만', url: 'https://example.com/b', to: ['02', 'nobody'] });
  assert.deepEqual(one.notes[0].to, ['02'], '없는 아이디는 빼요');
  const pa = call({ ...a, action: 'presence', sid: 'sa' }), pb = call({ ...b, action: 'presence', sid: 'sb' });
  assert.deepEqual(pa.notes.map((n) => n.title), ['오늘 활동지'], '01은 반 전체 쪽지만');
  assert.deepEqual(pb.notes.map((n) => n.title), ['2번만', '오늘 활동지']);
  assert.equal(call({ ...a, action: 'noteRead', id: one.notes[0].id }).read, false, '내게 안 온 쪽지는 읽음 안 돼요');
  assert.ok(call({ ...b, action: 'noteRead', id: one.notes[0].id }).read);
  call({ ...b, action: 'noteRead', id: one.notes[0].id });
  assert.deepEqual(call({ action: 'noteList', teacherKey: 't1' }).notes[0].reads, ['02'], '두 번 열어도 한 번');
  for (let i = 0; i < 12; i++) call({ action: 'noteSend', teacherKey: 't1', title: 't' + i, url: 'https://example.com/' + i });
  assert.equal(call({ action: 'noteList', teacherKey: 't1' }).notes.length, 10, '최근 10개만');
  const left = call({ action: 'noteList', teacherKey: 't1' }).notes;
  assert.equal(call({ action: 'noteDelete', teacherKey: 't1', id: left[0].id }).notes.length, 9);
});

test('📮 제출함: 아이가 내고, 선생님이 통과·돌려보내기, 통과한 것만 반 가게에', () => {
  const { call, kid } = load();
  const a = kid('01'), b = kid('02');
  const game = JSON.stringify({ ver: 1, item: 'dodge', hero: '소방관', place: '마을', name: '불꽃 피하기', dev: '별빛', roles: { bad: '불꽃' }, v: { time: 30, lives: 3, speed: '보통' }, script: ['L', 'R'] });
  assert.equal(call({ action: 'subSubmit', lesson: 'gw-maggok34', kind: 'game', data: game }).ok, false, '로그인해야 내요');
  assert.equal(call({ ...a, action: 'subSubmit', lesson: 'Bad Name', kind: 'game', data: game }).ok, false);
  assert.equal(call({ ...a, action: 'subSubmit', lesson: 'gw-maggok34', kind: 'exe', data: game }).ok, false, '모르는 종류');
  assert.equal(call({ ...a, action: 'subSubmit', lesson: 'gw-maggok34', kind: 'game', data: '{oops' }).ok, false);
  assert.equal(call({ ...a, action: 'subSubmit', lesson: 'gw-maggok34', kind: 'link', data: 'javascript:alert(1)' }).ok, false);
  assert.equal(call({ ...a, action: 'subSubmit', lesson: 'gw-maggok34', kind: 'game', data: 'x'.repeat(7000) }).ok, false, '너무 큼');
  const s = call({ ...a, action: 'subSubmit', lesson: 'gw-maggok34', kind: 'game', title: '<b>불꽃</b> 피하기', data: game });
  assert.ok(s.ok, s.error); assert.equal(s.sub.state, 'wait'); assert.ok(!s.sub.title.includes('<'));
  assert.equal(call({ ...b, action: 'subMine', lesson: 'gw-maggok34' }).sub, null, '남의 것은 안 보여요');
  assert.equal(call({ action: 'subShelf', lesson: 'gw-maggok34' }).list.length, 0, '통과 전에는 가게에 없어요');
  assert.equal(call({ action: 'subList', teacherKey: 'no', lesson: 'gw-maggok34' }).ok, false, '선생님 열쇠');
  assert.equal(call({ action: 'subList', teacherKey: 't1', lesson: 'gw-maggok34' }).list.length, 1);
  call({ action: 'subMark', teacherKey: 't1', lesson: 'gw-maggok34', loginId: '01', state: 'back', msg: '시간 블록을 넣어 봐요' });
  assert.equal(call({ ...a, action: 'subMine', lesson: 'gw-maggok34' }).sub.msg, '시간 블록을 넣어 봐요');
  assert.equal(call({ action: 'subMark', teacherKey: 't1', lesson: 'gw-maggok34', loginId: '01', state: 'gone' }).ok, false);
  assert.equal(call({ action: 'subMark', teacherKey: 't1', lesson: 'gw-maggok34', loginId: '03', state: 'ok' }).ok, false, '안 낸 아이');
  call({ action: 'subMark', teacherKey: 't1', lesson: 'gw-maggok34', loginId: '01', state: 'ok' });
  const shelf = call({ action: 'subShelf', lesson: 'gw-maggok34' }).list;
  assert.equal(shelf.length, 1); assert.equal(shelf[0].data, game); assert.equal(shelf[0].id, undefined, '가게에는 아이디가 안 나가요');
  assert.equal(call({ action: 'subShelf', lesson: 'gw-maggok34', classCode: 'zz' }).ok, false, '반 코드가 맞아야');
  call({ ...a, action: 'subSubmit', lesson: 'gw-maggok34', kind: 'game', data: game });
  assert.equal(call({ ...a, action: 'subMine', lesson: 'gw-maggok34' }).sub.state, 'wait', '다시 내면 다시 기다림');
  assert.equal(call({ action: 'subShelf', lesson: 'gw-maggok34' }).list.length, 0);
  assert.ok(call({ ...b, action: 'subSubmit', lesson: 'lego-31', kind: 'link', data: 'https://example.com/x' }).ok, '다른 과목·수업도 같은 틀');
  assert.ok(call({ ...b, action: 'subSubmit', lesson: 'pb-maggok12', kind: 'book', title: '눈 오는 날', data: JSON.stringify({ v: 1, scenes: [] }) }).ok, '그림책도 내요');
  assert.equal(call({ ...b, action: 'subSubmit', lesson: 'pb-maggok12', kind: 'book', data: '[1]' }).ok, false, '그림책 모양이 아니면 안 받아요');
  assert.equal(call({ action: 'subList', teacherKey: 't1', lesson: 'gw-maggok34' }).list.length, 1, '수업마다 따로');
  call({ action: 'subRemove', teacherKey: 't1', lesson: 'gw-maggok34', loginId: '01' });
  assert.equal(call({ ...a, action: 'subMine', lesson: 'gw-maggok34' }).sub, null);
});

test('💡 앱 발명: 앱 코드는 드라이브 파일로, 통과한 앱만 반 친구가 받고, 칭찬 스티커는 한 번씩', () => {
  const { call, kid, files } = load();
  const a = kid('01'), b = kid('02'), L = 'ai-maggok56';
  const meta = JSON.stringify({ v: 1, formula: '퀴즈 + 성장 + 공룡', one: '퀴즈를 맞혀 공룡 박사가 돼요' });
  const html = '<!doctype html><html><body><h1>공룡 박사</h1></body></html>';
  assert.equal(call({ ...a, action: 'subSubmit', lesson: L, kind: 'app', data: meta, html: '' }).ok, false, '빈 코드');
  assert.equal(call({ ...a, action: 'subSubmit', lesson: L, kind: 'app', data: meta, html: 'x'.repeat(200001) }).ok, false, '너무 긴 코드');
  assert.equal(call({ ...a, action: 'subSubmit', lesson: L, kind: 'app', data: '[1]', html }).ok, false, '정보 모양');
  const s = call({ ...a, action: 'subSubmit', lesson: L, kind: 'app', title: '공룡 박사 RPG', data: meta, html });
  assert.ok(s.ok, s.error);
  const f = JSON.parse(s.sub.data).f;
  assert.ok(f && files.get(f).blob.text === html, '드라이브 파일에 저장');
  assert.equal(call({ action: 'subApp', lesson: L, f }).ok, false, '통과 전에는 아무나 못 받아요');
  assert.equal(call({ ...b, action: 'subApp', lesson: L, f }).ok, false, '다른 아이도 못 받아요');
  assert.equal(call({ ...a, action: 'subApp', lesson: L, f }).html, html, '만든 아이는 받아요');
  assert.equal(call({ teacherKey: 't1', action: 'subApp', lesson: L, f }).html, html, '선생님은 받아요');
  assert.equal(call({ ...b, action: 'appCheer', lesson: L, f, cheer: 'fun' }).ok, false, '통과 전 스티커 안 돼요');
  call({ action: 'subMark', teacherKey: 't1', lesson: L, loginId: '01', state: 'ok' });
  assert.equal(call({ action: 'subApp', lesson: L, f }).html, html, '통과하면 반 친구 누구나');
  assert.equal(call({ action: 'subApp', lesson: L, f: 'file99999999' }).ok, false, '없는 파일');
  assert.equal(call({ action: 'subApp', lesson: 'gw-maggok34', f }).ok, false, '다른 수업 이름으로는 못 받아요');
  assert.equal(call({ ...a, action: 'appCheer', lesson: L, f, cheer: 'fun' }).ok, false, '내 앱에는 못 붙여요');
  assert.equal(call({ ...b, action: 'appCheer', lesson: L, f, cheer: 'boo' }).ok, false, '없는 스티커');
  call({ ...b, action: 'appCheer', lesson: L, f, cheer: 'fun' });
  assert.equal(call({ ...b, action: 'appCheer', lesson: L, f, cheer: 'fun' }).cheer.fun, 1, '한 사람 한 번');
  const shelf = call({ action: 'subShelf', lesson: L }).list;
  assert.equal(shelf.length, 1); assert.equal(shelf[0].cheer.fun, 1); assert.equal(shelf[0].cheer.idea, 0);
  const html2 = html.replace('공룡 박사', '공룡 박사 2');
  const s2 = call({ ...a, action: 'subSubmit', lesson: L, kind: 'app', title: '공룡 박사 RPG', data: meta, html: html2 });
  assert.equal(JSON.parse(s2.sub.data).f, f, '다시 내면 같은 파일을 새 내용으로');
  assert.equal(files.get(f).blob.text, html2);
  assert.equal(s2.sub.state, 'wait');
  assert.equal(call({ action: 'subApp', lesson: L, f }).ok, false, '다시 내면 다시 통과 기다림');
});

test('📮 제출함: 30명이 한꺼번에 내도 서로 안 덮어써요', () => {
  const { call } = load();
  call({ action: 'createAccounts', teacherKey: 't1', prefix: 'k', from: 1, count: 30 });
  const accs = call({ action: 'accounts', teacherKey: 't1' }).accounts.filter((x) => x.loginId.startsWith('k'));
  assert.equal(accs.length, 30);
  for (const x of accs) {
    const r = call({ action: 'login', loginId: x.loginId, pin: x.pin });
    const g = JSON.stringify({ ver: 1, item: 'catch', hero: '의사', place: '숲', name: x.loginId + ' 게임', roles: {}, v: {}, script: ['L'] });
    assert.ok(call({ loginId: r.loginId, token: r.token, action: 'subSubmit', lesson: 'gw-maggok34', kind: 'game', title: x.loginId, data: g }).ok);
  }
  const list = call({ action: 'subList', teacherKey: 't1', lesson: 'gw-maggok34' }).list;
  assert.equal(list.length, 30);
  assert.deepEqual(list.map((s) => s.title), accs.map((x) => x.loginId).sort((p, q) => p.localeCompare(q, 'ko', { numeric: true })));
});

test('🕹️ 우리 반 오락실: 걸기·3개까지·바꾸기·👍·내리기·계정 지우면 함께', () => {
  const { call, kid, props } = load(), a = kid('01'), b = kid('02'), data = JSON.stringify({ kind: 'mix' });
  const put = (k, x = {}) => call({ ...k, action: 'mkPut', title: '번개 대작전', data, ...x });
  assert.equal(call({ action: 'mkList' }).ok, false, '로그인해야 해요');
  const g = put(a); assert.equal(g.id, 'mk_01_1');
  assert.ok(put(a).ok && put(a).ok); assert.match(put(a).error, /3개까지/);
  assert.equal(put(a, { id: g.id, title: '바꾼 이름' }).id, g.id);
  assert.equal(put(b, { id: g.id, title: '남의 것' }).id, 'mk_02_1', '남의 게임은 못 바꾸고 내 자리에 걸려요');
  for (const bad of [{ title: ' ' }, { data: 'x' }, { data: '[]' }, { data: JSON.stringify({ x: 'a'.repeat(6000) }) }]) assert.equal(put(b, bad).ok, false);
  assert.equal(call({ ...a, action: 'mkLike', id: g.id }).ok, false, '내 게임에는 못 눌러요');
  assert.equal(call({ ...b, action: 'mkLike', id: g.id }).likes, 1); assert.equal(call({ ...b, action: 'mkLike', id: g.id }).likes, 1);
  const x = call({ ...b, action: 'mkList' }).list.find((q) => q.id === g.id);
  assert.deepEqual([x.title, x.by, x.likes, x.today, x.mine, x.liked], ['바꾼 이름', '01', 1, 1, false, true]);
  assert.equal(call({ ...b, action: 'mkDel', id: g.id }).ok, false); assert.equal(call({ ...b, action: 'mkHide', id: g.id }).ok, false);
  assert.ok(call({ action: 'mkHide', teacherKey: 't1', id: g.id }).ok); assert.equal(props.has('mkl_' + g.id), false);
  assert.equal(call({ action: 'mkHide', teacherKey: 't1', id: 'pg_accounts' }).ok, false);
  assert.equal(call({ action: 'mkAll', teacherKey: 't1' }).list.length, 3);
  assert.ok(call({ ...a, action: 'mkDel', id: 'mk_01_2' }).ok);
  call({ action: 'addClass', teacherKey: 't1', newCode: 'c-two', name: '다른 반' });
  assert.equal(call({ classCode: 'c-two', action: 'mkAll', teacherKey: 't1' }).list.length, 0, '다른 반에는 안 보여요');
  call({ action: 'removeAccount', teacherKey: 't1', loginId: '01' });
  assert.deepEqual([...props.keys()].filter((k) => k.startsWith('mk')), ['mk_02_1']);
});
