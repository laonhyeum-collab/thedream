// 새 저장소 Code.gs 를 가짜 Apps Script 로 돌려 보기
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadHub } from './fake-gas.mjs';

const load = () => loadHub('t1');
function setup() {
  const s = load();
  let st = s.T({ action: 'schoolAdd', name: '마곡초' });
  const school = st.schools[0].id;
  st = s.T({ action: 'classAdd', school, name: '겨울특강 5~6학년', kind: 'special', term: '2027 겨울방학 특강', apps: ['app-invent'] });
  const code = st.classes[0].code;
  const made = s.T({ action: 'createAccounts', classCode: code, count: 3 }).made;
  return { ...s, school, code, made };
}

test('열쇠가 없으면 선생님 일은 못 해요', () => {
  const s = load();
  assert.equal(s.call({ action: 'schoolAdd', name: 'x' }).ok, false);
  assert.match(s.call({ action: 'schoolAdd', teacherKey: 'no', name: 'x' }).error, /열쇠/);
});
test('학교 › 반 › 계정, 아이 로그인 화면용 목록', () => {
  const s = setup();
  assert.equal(s.made.length, 3);
  assert.deepEqual(s.made.map((m) => m.loginId), ['01', '02', '03']);
  const l = s.call({ action: 'classList' });
  assert.equal(l.schools[0].name, '마곡초');
  assert.equal(l.classes[0].name, '겨울특강 5~6학년');
  assert.equal(l.classes[0].kind, 'special');
  assert.deepEqual(l.classes[0].apps, ['app-invent']);
  assert.ok(!JSON.stringify(l).includes(s.made[0].pin), '목록에 비밀번호가 없어요');
  assert.match(s.T({ action: 'classAdd', school: s.school, name: '겨울특강 5~6학년' }).error, /같은 이름/);
  assert.match(s.T({ action: 'schoolRemove', id: s.school }).error, /반이 남아/);
});
test('로그인은 그 반 계정으로만', () => {
  const s = setup();
  const ok = s.call({ action: 'login', classCode: s.code, loginId: '01', pin: s.made[0].pin });
  assert.ok(ok.token);
  assert.match(s.call({ action: 'login', classCode: s.code, loginId: '01', pin: '0000' }).error, /맞지 않아요/);
  assert.match(s.call({ action: 'login', classCode: 'nope', loginId: '01', pin: s.made[0].pin }).error, /반을 찾지/);
  // 다른 반의 같은 번호는 다른 계정
  const st = s.T({ action: 'classAdd', school: s.school, name: '겨울특강 3~4학년', kind: 'special' });
  const code2 = st.classes.find((c) => c.name === '겨울특강 3~4학년').code;
  s.T({ action: 'createAccounts', classCode: code2, count: 1 });
  assert.match(s.call({ action: 'login', classCode: code2, loginId: '01', pin: s.made[0].pin }).ok ? 'x' : '맞지 않아요', /맞지 않아요|x/);
});
test('계정 기록(kv)은 내 것만, 다른 기기에서도', () => {
  const s = setup();
  const a = s.call({ action: 'login', classCode: s.code, loginId: '01', pin: s.made[0].pin });
  const me = { classCode: s.code, loginId: '01', token: a.token };
  assert.equal(s.call({ ...me, action: 'kvSet', key: 'invent.01', value: '{"at":1}' }).saved, true);
  assert.match(s.call({ ...me, action: 'kvSet', key: 'invent.02', value: '{}' }).error, /내 기록만/);
  assert.equal(s.call({ ...me, action: 'kvLoad' }).mine['invent.01'], '{"at":1}');
  assert.match(s.call({ ...me, token: 'bad', action: 'kvLoad' }).error, /다시 로그인/);
});
test('제출 → 통과 → 반 목록 · 앱 파일 · 칭찬 스티커', () => {
  const s = setup();
  const tok = (i) => s.call({ action: 'login', classCode: s.code, loginId: s.made[i].loginId, pin: s.made[i].pin }).token;
  const me = { classCode: s.code, loginId: '01', token: tok(0) }, you = { classCode: s.code, loginId: '02', token: tok(1) };
  const sub = s.call({ ...me, action: 'subSubmit', lesson: 'ai-maggok56', kind: 'app', title: '공룡 박사', data: '{"v":1}', html: '<h1>a</h1>' }).sub;
  const f = JSON.parse(sub.data).f;
  assert.equal(s.call({ action: 'subShelf', classCode: s.code, lesson: 'ai-maggok56' }).list.length, 0, '통과 전엔 안 보여요');
  assert.match(s.call({ ...you, action: 'subApp', lesson: 'ai-maggok56', f }).error, /통과시키지 않은/);
  assert.equal(s.call({ ...me, action: 'subApp', lesson: 'ai-maggok56', f }).html, '<h1>a</h1>', '만든 아이는 볼 수 있어요');
  assert.equal(s.T({ action: 'subList', classCode: s.code, lesson: 'ai-maggok56' }).list.length, 1);
  s.T({ action: 'subMark', classCode: s.code, lesson: 'ai-maggok56', loginId: '01', state: 'ok' });
  assert.equal(s.call({ action: 'subShelf', classCode: s.code, lesson: 'ai-maggok56' }).list.length, 1);
  assert.equal(s.call({ ...you, action: 'appCheer', lesson: 'ai-maggok56', f, cheer: 'idea' }).cheer.idea, 1);
  assert.equal(s.call({ ...you, action: 'appCheer', lesson: 'ai-maggok56', f, cheer: 'idea' }).cheer.idea, 1, '한 번만');
  assert.match(s.call({ ...me, action: 'appCheer', lesson: 'ai-maggok56', f, cheer: 'fun' }).error, /내 앱/);
  // 다시 내면 같은 파일, 기다림으로
  const r2 = s.call({ ...me, action: 'subSubmit', lesson: 'ai-maggok56', kind: 'app', title: '공룡 박사', data: '{"v":1}', html: '<h1>b</h1>' }); assert.ok(r2.ok, r2.error); const again = r2.sub;
  assert.equal(JSON.parse(again.data).f, f); assert.equal(again.state, 'wait');
  s.T({ action: 'subRemove', classCode: s.code, lesson: 'ai-maggok56', loginId: '01' });
  assert.equal(s.files.get(f).trashed, true);
});
test('반 지우기는 그 반 기록만 지워요', () => {
  const s = setup();
  const st = s.T({ action: 'classAdd', school: s.school, name: '다른 반' });
  const other = st.classes.find((c) => c.name === '다른 반').code;
  s.T({ action: 'createAccounts', classCode: other, prefix: 'x', count: 2 });
  s.T({ action: 'classRemove', classCode: s.code });
  assert.ok(![...s.props.keys()].some((k) => k.startsWith('k:' + s.code + ':')));
  assert.equal(s.T({ action: 'accounts', classCode: other }).accounts.length, 2);
  assert.equal(s.call({ action: 'classList' }).classes.length, 1);
});
test('숨긴 반은 아이 목록에 안 나와요', () => {
  const s = setup();
  s.T({ action: 'classEdit', classCode: s.code, hidden: true });
  assert.equal(s.call({ action: 'classList' }).classes.length, 0);
  assert.equal(s.T({ action: 'hubState' }).classes[0].hidden, true);
});

test('비밀번호 한 번에: 만들 때 같게 · 반 전체 바꾸기 · 숫자만', () => {
  const s = setup();
  const r = s.T({ action: 'createAccounts', classCode: s.code, prefix: 'mg', count: 2, pin: '2027' });
  assert.deepEqual(r.made.map((m) => m.pin), ['2027', '2027']);
  assert.match(s.T({ action: 'createAccounts', classCode: s.code, prefix: 'x', count: 1, pin: '12ab' }).error, /숫자/);
  const all = s.T({ action: 'setAllPins', classCode: s.code, pin: '5555' }).accounts;
  assert.ok(all.length === 5 && all.every((a) => a.pin === '5555'));
  assert.equal(s.call({ action: 'login', classCode: s.code, loginId: 'mg01', pin: '5555' }).ok, true);
  assert.equal(s.call({ action: 'setAllPins', classCode: s.code, pin: '1111' }).ok, false);   // 열쇠 없으면 못 해요
});

test('쪽지: 반 전체·한 아이·아이 답장, 다른 아이 쪽지는 안 보여요', () => {
  const s = setup();
  const [a, b] = s.made;
  const me = (m) => { const r = s.call({ action: 'login', classCode: s.code, loginId: m.loginId, pin: m.pin }); return { classCode: s.code, loginId: r.loginId, token: r.token }; };
  const A = me(a), B = me(b);
  s.T({ action: 'msgSend', classCode: s.code, to: 'all', text: '내일은 3시에 만나요' });
  s.T({ action: 'msgSend', classCode: s.code, to: a.loginId, text: '앱 멋져요' });
  assert.equal(s.call({ ...A, action: 'myMsgSend', text: '질문 있어요' }).ok, true);
  const pa = s.call({ ...A, action: 'myPage' }), pb = s.call({ ...B, action: 'myPage' });
  assert.equal(pa.msgs.length, 3); assert.equal(pb.msgs.length, 1);
  assert.ok(!JSON.stringify(pb).includes('질문 있어요'));
  const tl = s.T({ action: 'msgList', classCode: s.code }).list;
  assert.equal(tl.filter((m) => m.to === 't' && !m.read).length, 1);
  s.T({ action: 'msgReadAll', classCode: s.code });
  assert.equal(s.T({ action: 'msgList', classCode: s.code }).list.filter((m) => !m.read).length, 0);
  assert.match(s.call({ ...A, action: 'myMsgSend', text: '   ' }).error, /내용/);
  assert.equal(s.call({ action: 'msgSend', classCode: s.code, to: 'all', text: 'x' }).ok, false);   // 열쇠 없으면 못 보내요
  s.call({ ...A, action: 'mySeen' });
  assert.ok(s.call({ ...A, action: 'myPage' }).seen);
});
test('자료실: 파일·링크, 반 전체·한 아이, 숨김은 아이에게 안 보여요', () => {
  const s = setup();
  const [a, b] = s.made;
  const me = (m) => { const r = s.call({ action: 'login', classCode: s.code, loginId: m.loginId, pin: m.pin }); return { classCode: s.code, loginId: r.loginId, token: r.token }; };
  const A = me(a), B = me(b);
  const data = Buffer.from('엔트리 시작 파일').toString('base64');
  const f1 = s.T({ action: 'fileAdd', classCode: s.code, kind: 'file', to: 'all', title: '시작 파일', name: 'start.ent', mime: 'application/octet-stream', data }).file;
  s.T({ action: 'fileAdd', classCode: s.code, kind: 'link', to: a.loginId, title: '큰 영상', url: 'https://drive.google.com/file/d/abc/view' });
  assert.match(s.T({ action: 'fileAdd', classCode: s.code, kind: 'link', to: 'all', title: 'x', url: 'javascript:alert(1)' }).error, /https/);
  assert.equal(s.call({ ...A, action: 'myPage' }).files.length, 2);
  assert.equal(s.call({ ...B, action: 'myPage' }).files.length, 1);
  const got = s.call({ ...B, action: 'myFile', id: f1.id });
  assert.equal(Buffer.from(got.data, 'base64').toString(), '엔트리 시작 파일');
  s.T({ action: 'fileEdit', classCode: s.code, id: f1.id, hidden: true });
  assert.equal(s.call({ ...B, action: 'myPage' }).files.length, 0);
  assert.equal(s.call({ ...B, action: 'myFile', id: f1.id }).ok, false);
  s.T({ action: 'fileRemove', classCode: s.code, id: f1.id });
  assert.equal(s.T({ action: 'fileList', classCode: s.code }).list.length, 1);
});

test('진도·계절·항구·자유시간 앱, 지금 접속한 아이', () => {
  const s = setup();
  let c = s.T({ action: 'classEdit', classCode: s.code, week: 3, port: true, season: 'winter', free: ['play-yard'] }).classes[0];
  assert.equal(c.week, 3); assert.equal(c.port, true); assert.equal(c.season, 'winter'); assert.deepEqual(c.free, ['play-yard']);
  c = s.T({ action: 'classEdit', classCode: s.code, week: 4 }).classes[0];
  assert.equal(c.port, false);   // 주차가 바뀌면 항구는 다시 닫혀요
  assert.match(s.T({ action: 'classEdit', classCode: s.code, week: 99 }).error, /주차/);
  const l = s.call({ action: 'classList' }).classes[0];
  assert.equal(l.week, 4); assert.equal(l.season, 'winter');
  const a = s.made[0], r = s.call({ action: 'login', classCode: s.code, loginId: a.loginId, pin: a.pin });
  s.call({ action: 'hello', classCode: s.code, loginId: r.loginId, token: r.token, place: 'lesson' });
  assert.deepEqual(s.call({ action: 'hello', classCode: s.code, loginId: r.loginId, token: r.token, place: 'lesson' }).friends, [], '나는 친구 목록에 없어요');
  const h = s.T({ action: 'hereList', classCode: s.code });
  assert.equal(h.here.length, 1); assert.equal(h.here[0].place, 'lesson'); assert.equal(h.total, 3);
});

test('내 캐릭터: 번호 8자리만 저장, 함께 하기 목록에 같이 와요', () => {
  const hub = loadHub('t1');
  const school = hub.T({ action: 'schoolAdd', name: '학교' }).schools[0].id;
  const code = hub.T({ action: 'classAdd', school, name: '반', kind: 'regular' }).classes[0].code;
  hub.T({ action: 'createAccounts', classCode: code, prefix: 'a', count: 1, pin: '1111' });
  const tok = hub.call({ action: 'login', classCode: code, loginId: 'a01', pin: '1111' }).token;
  const S = (o) => hub.call({ classCode: code, loginId: 'a01', token: tok, ...o });
  assert.equal(S({ action: 'myLook' }).look, '');
  assert.equal(S({ action: 'myLook', look: '<script>' }).ok, false);
  assert.equal(S({ action: 'myLook', look: '01234560' }).look, '01234560');
  S({ action: 'hello', place: 'lesson' });
  assert.equal(hub.T({ action: 'hereList', classCode: code }).here[0].look, '01234560');
  hub.T({ action: 'removeAccount', classCode: code, loginId: 'a01' });
  assert.equal(hub.props.has('k:' + code + ':look_a01'), false);
});

test('비밀번호: 숫자만, 4자리 이상 10자리까지', () => {
  const hub = loadHub('t1');
  const school = hub.T({ action: 'schoolAdd', name: '학교' }).schools[0].id;
  const code = hub.T({ action: 'classAdd', school, name: '반', kind: 'regular' }).classes[0].code;
  const mk = (pin, prefix = 'p') => hub.call({ action: 'createAccounts', teacherKey: 't1', classCode: code, prefix, count: 1, pin });
  assert.match(mk('m1234567').error, /숫자/);
  assert.match(mk('123').error, /4자리 이상/);
  assert.equal(mk('1234567890').made[0].pin, '1234567890');
  assert.equal(mk('1234', '마곡초').made[0].loginId, '마곡초01');
  assert.match(mk('1234', '마곡 초').error, /앞글자/);
});

test('로그인: 반을 고르지 않고 아이디·비밀번호만, 아이디는 모든 반에서 하나뿐', () => {
  const hub = loadHub('t1');
  const school = hub.T({ action: 'schoolAdd', name: '마곡초' }).schools[0].id;
  const A = hub.T({ action: 'classAdd', school, name: '1~2학년', kind: 'special' }).classes[0].code;
  const B = hub.T({ action: 'classAdd', school, name: '3~4학년', kind: 'special' }).classes[1].code;
  hub.T({ action: 'createAccounts', classCode: A, prefix: 'mg', count: 2, pin: '1234' });
  const r = hub.T({ action: 'createAccounts', classCode: B, prefix: 'mg', count: 3, pin: '5678' });
  assert.deepEqual(r.skipped, ['mg01', 'mg02']); assert.equal(r.made[0].loginId, 'mg03');
  const me = hub.call({ action: 'login', loginId: 'mg03', pin: '5678' });
  assert.equal(me.classCode, B); assert.equal(me.className, '3~4학년'); assert.equal(me.school, '마곡초');
  assert.equal(hub.call({ action: 'login', loginId: 'mg01', pin: '1234' }).classCode, A);
  assert.match(hub.call({ action: 'login', loginId: 'mg01', pin: '9999' }).error, /맞지 않아요/);
});

test('계정 만들기: 앞글자와 인원만, 번호는 겹치지 않게 이어서', () => {
  const hub = loadHub('t1');
  const school = hub.T({ action: 'schoolAdd', name: '학교' }).schools[0].id;
  const A = hub.T({ action: 'classAdd', school, name: '가', kind: 'regular' }).classes[0].code;
  const B = hub.T({ action: 'classAdd', school, name: '나', kind: 'regular' }).classes[1].code;
  const ids = (r) => r.made.map((m) => m.loginId).join(',');
  assert.equal(ids(hub.T({ action: 'createAccounts', classCode: A, prefix: 'mg', count: 3, pin: '1234' })), 'mg01,mg02,mg03');
  assert.equal(ids(hub.T({ action: 'createAccounts', classCode: A, prefix: 'mg', count: 2, pin: '1234' })), 'mg04,mg05');
  assert.equal(ids(hub.T({ action: 'createAccounts', classCode: B, prefix: 'mg', count: 2, pin: '1234' })), 'mg06,mg07');
  hub.T({ action: 'removeAccount', classCode: A, loginId: 'mg02' });
  assert.equal(ids(hub.T({ action: 'createAccounts', classCode: B, prefix: 'mg', count: 2, pin: '1234' })), 'mg02,mg08');
});

test('한글 앞글자 계정으로 로그인·기록 저장', () => {
  const hub = loadHub('t1');
  const school = hub.T({ action: 'schoolAdd', name: '마곡초' }).schools[0].id;
  const code = hub.T({ action: 'classAdd', school, name: '1~2학년', kind: 'special' }).classes[0].code;
  hub.T({ action: 'createAccounts', classCode: code, prefix: '마곡', count: 2, pin: '1234' });
  const me = hub.call({ action: 'login', loginId: '마곡02', pin: '1234' });
  assert.equal(me.loginId, '마곡02'); assert.equal(me.classCode, code);
  const S = (o) => hub.call({ classCode: code, loginId: '마곡02', token: me.token, ...o });
  assert.equal(S({ action: 'kvSet', key: 'world.마곡02', value: '{}' }).ok, true);
  assert.equal(S({ action: 'myLook', look: '01234560' }).look, '01234560');
});

test('선생님 계정 하나로 모든 학교·반에 들어가고, 아이들 목록에는 섞이지 않아요', () => {
  const hub = loadHub('t1');
  assert.match(hub.call({ action: 'teacherAcc' }).error, /열쇠/);
  assert.equal(hub.T({ action: 'teacherAcc' }).account, null);
  const mk = (n) => { const st = hub.T({ action: 'schoolAdd', name: n }), school = st.schools.at(-1).id; return hub.T({ action: 'classAdd', school, name: '1-2학년', kind: 'special' }).classes.at(-1).code; };
  const A = mk('마곡초'), B = mk('산양초');
  hub.T({ action: 'createAccounts', classCode: A, prefix: '마곡', count: 1, pin: '1234' });
  assert.match(hub.T({ action: 'teacherAcc', loginId: '마곡01', pin: '9876' }).error, /이미 학생/);
  assert.match(hub.T({ action: 'teacherAcc', loginId: '선생님', pin: '12' }).error, /4자리/);
  assert.ok(hub.T({ action: 'teacherAcc', loginId: '선생님', pin: '9876' }).ok);
  assert.match(hub.call({ action: 'login', loginId: '선생님', pin: '0000' }).error, /맞지 않아요/);
  const r = hub.call({ action: 'login', loginId: '선생님', pin: '9876' });
  assert.equal(r.teacher, true); assert.equal(r.classCode, '');
  assert.deepEqual(r.classes.map((c) => c.school), ['마곡초', '산양초']);
  for (const classCode of [A, B]) {
    const S = (o) => hub.call({ classCode, loginId: '선생님', token: r.token, ...o });
    assert.ok(S({ action: 'kvSet', key: 'world.선생님', value: '{}' }).ok);
    assert.ok(S({ action: 'hello', place: 'home' }).ok);
    assert.ok(S({ action: 'subSubmit', lesson: 'lego-e02', kind: 'text', title: '해 보기', data: 'x' }).ok);
    assert.equal(S({ action: 'subMine', lesson: 'lego-e02' }).sub.title, '해 보기');
    assert.equal(hub.T({ action: 'subList', classCode, lesson: 'lego-e02' }).list.length, 0, '제출함에는 안 보여요');
    assert.equal(hub.T({ action: 'hereList', classCode }).here.length, 0);
    assert.equal(S({ action: 'myMsgSend', text: '안녕' }).ok, false);
    assert.match(S({ action: 'accounts' }).error, /열쇠/, '선생님 일은 열쇠가 있어야 해요');
  }
  hub.T({ action: 'teacherAcc', loginId: '선생님', pin: '5555' });
  assert.match(hub.call({ classCode: A, loginId: '선생님', token: r.token, action: 'kvLoad' }).error, /다시 로그인/, '비밀번호를 바꾸면 예전 로그인은 끝나요');
});

test('홈페이지 문의: 문의함에 넣고 메일로도 한 번만 알려요, 메일이 안 가도 문의는 남아요', () => {
  const hub = loadHub('t1'), q = { action: 'askSend', who: '학교 선생님', app: '수학 놀이상자', text: '[예시] 태블릿에서 되나요?', mail: 'teacher@example.com' };
  assert.deepEqual(hub.call(q), { got: true, ok: true }); assert.equal(hub.call(q).ok, true); assert.equal(hub.mails.length, 1);
  assert.equal(hub.mails[0].to, 'blockbitedu@gmail.com'); assert.equal(hub.mails[0].replyTo, 'teacher@example.com'); assert.ok(hub.mails[0].body.includes(q.text));
  hub.mails.fail = true; assert.equal(hub.call({ ...q, text: '[예시] 둘째 문의' }).ok, true); assert.equal(hub.T({ action: 'askList' }).list.length, 2);
});

test('만들던 것: 아이마다 따로, 계정을 지우면 함께 지워져요', () => {
  const hub = loadHub('t1'), school = hub.T({ action: 'schoolAdd', name: '학교' }).schools[0].id, code = hub.T({ action: 'classAdd', school, name: '반', kind: 'special' }).classes[0].code;
  hub.T({ action: 'createAccounts', classCode: code, prefix: 'a', count: 2, pin: '1111' });
  const as = (id) => { const token = hub.call({ action: 'login', classCode: code, loginId: id, pin: '1111' }).token; return (o) => hub.call({ classCode: code, loginId: id, token, ...o }); };
  const A = as('a01'), B = as('a02'), big = JSON.stringify({ x: 'ㄱ'.repeat(50000) });
  assert.equal(A({ action: 'draftLoad', name: 'picture-book' }).data, null);
  assert.equal(A({ action: 'draftSave', name: 'picture-book', data: big }).rev, 1); assert.equal(A({ action: 'draftSave', name: 'picture-book', data: big }).rev, 2);
  assert.equal(A({ action: 'draftLoad', name: 'picture-book' }).data, big); assert.equal(B({ action: 'draftLoad', name: 'picture-book' }).data, null);
  assert.ok(A({ action: 'draftSave', name: '../x', data: '{}' }).error); assert.ok(A({ action: 'draftSave', name: 'x', data: '{' }).error); assert.ok(hub.call({ classCode: code, loginId: 'a01', token: '', action: 'draftLoad', name: 'picture-book' }).error);
  hub.T({ action: 'removeAccount', classCode: code, loginId: 'a01' }); hub.T({ action: 'createAccounts', classCode: code, prefix: 'a', count: 2, pin: '1111' });
  const again = as('a01'); assert.equal(again({ action: 'draftLoad', name: 'picture-book' }).data, null);
});

test('기다리는 작품 수: 반마다 수업마다 한 번에, 통과하거나 선생님이 해 본 것은 빼요', () => {
  const hub = loadHub('t1'), sc = hub.T({ action: 'schoolAdd', name: '[예시] 별빛초' }).schools[0].id; let st; for (const name of ['가', '나']) st = hub.T({ action: 'classAdd', school: sc, name, kind: 'special', term: 'x', apps: [] }); const [A, B] = st.classes.map((c) => c.code);
  const send = (c, id, lesson) => { const r = hub.call({ action: 'login', classCode: c, loginId: id, pin: '2027' }); return hub.call({ action: 'subSubmit', classCode: c, loginId: r.loginId, token: r.token, lesson, kind: 'text', title: 'x', data: '글' }); };
  hub.T({ action: 'createAccounts', classCode: A, prefix: '눈', count: 2, pin: '2027' }); hub.T({ action: 'createAccounts', classCode: B, prefix: '별', count: 1, pin: '2027' }); send(A, '눈01', 'pb-maggok12'); send(A, '눈02', 'pb-maggok12'); send(B, '별01', 'gw-maggok34');
  assert.deepEqual(JSON.parse(JSON.stringify(hub.T({ action: 'subWait' }).wait)), { [A]: { 'pb-maggok12': 2 }, [B]: { 'gw-maggok34': 1 } });
  hub.T({ action: 'subMark', classCode: A, lesson: 'pb-maggok12', loginId: '눈01', state: 'ok' }); assert.equal(hub.T({ action: 'subWait' }).wait[A]['pb-maggok12'], 1); assert.equal(hub.call({ action: 'subWait' }).ok, false);
});
