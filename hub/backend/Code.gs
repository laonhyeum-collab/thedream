/**
 * 블록앤비트 수업 저장소 (새 저장소, Google Apps Script 웹 앱)
 *
 * 선생님 교실 관리 앱(hub/teacher)과 수업 앱(꼬마 그림책 작가 · 우리 게임 회사 · 세상에 없던 앱 발명)이 같이 써요.
 * 게임 월드·배움섬이 쓰는 예전 저장소와는 따로예요(예전 저장소는 그대로 둬요).
 *
 * 구조: 학교 > 반 > 아이 계정 (반마다 쪽지·자료실도 따로)
 *  - 학교·반 목록은 저장소 전체에 하나(hub_schools, hub_classes)
 *  - 반마다 계정·기록·제출·칭찬 스티커가 따로(저장 이름 앞에 「k:반코드:」)
 *  - 아이 이름·사진 같은 개인정보는 받지 않아요. 아이디는 번호예요(예: 01).
 *  - 아이가 만든 앱(HTML)은 드라이브 「블록앤비트 수업 저장소」 폴더에 파일로 둬요.
 *
 *  - 「교안 만들기」는 Gemini AI 를 써요. 열쇠는 코드가 아니라 프로젝트 설정 → 스크립트 속성 → GEMINI_API_KEY 에 넣어요.
 *    넣은 뒤 위쪽 함수 고르기에서 aiTest 를 한 번 실행해 권한을 허용해 주세요.
 *
 * ▼ 선생님이 바꾸는 곳: 선생님 열쇠(학생에게 알려 주면 안 돼요)
 */
var TEACHER_KEY = 'CHANGE-ME-TEACHER';

var FOLDER_NAME = '블록앤비트 수업 저장소';
var MAX_SCHOOLS = 20, MAX_CLASSES = 40, MAX_ACCOUNTS = 60;
var KINDS = ['regular', 'special'];   // 정규 수업 · 특강
var SUB_KINDS = ['game', 'book', 'link', 'text', 'app'];
var SUB_MAX_DATA = 6000, SUB_MAX_APP = 200000;
var CHEERS = ['idea', 'fun', 'pretty', 'fix'];
var CUR_ = null;   // 이번 요청의 반 코드

function doGet(e) { return respond_(function () { return route_(e && e.parameter ? e.parameter : {}); }); }
function doPost(e) {
  return respond_(function () {
    var body = {};
    try { body = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) { throw new Error('요청을 읽지 못했어요'); }
    return route_(body);
  });
}
function respond_(fn) {
  var out;
  try { out = fn(); out.ok = true; } catch (err) { out = { ok: false, error: String(err && err.message || err) }; }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

var TEACHER_ = {
  hubState: hubState_, subWait: subWait_, teacherAcc: teacherAcc_, schoolAdd: schoolAdd_, schoolEdit: schoolEdit_, schoolRemove: schoolRemove_,
  classAdd: classAdd_, classEdit: classEdit_, classRemove: classRemove_,
  sheetGet: inClass_(sheetGet_), sheetSave: inClass_(sheetSave_),
  accounts: inClass_(accounts_), createAccounts: inClass_(createAccounts_), resetPin: inClass_(resetPin_), setAllPins: inClass_(setAllPins_), removeAccount: inClass_(removeAccount_),
  subList: inClass_(subList_), subMark: inClass_(subMark_), subRemove: inClass_(subRemove_),
  msgList: inClass_(msgList_), msgSend: inClass_(msgSend_), msgReadAll: inClass_(msgReadAll_), msgRemove: inClass_(msgRemove_),
  hereList: inClass_(hereList_),
  fileList: inClass_(fileList_), fileAdd: inClass_(fileAdd_), fileEdit: inClass_(fileEdit_), fileRemove: inClass_(fileRemove_), fileGetT: inClass_(fileGetT_),
  lessonReady: lessonReady_, lessonDraft: lessonDraft_, lessonSave: lessonSave_, lessonRemove: lessonRemove_,
  homeSave: homeSave_, askList: askList_, askMark: askMark_, askRemove: askRemove_,
};
var STUDENT_ = { kvLoad: kvLoad_, kvSet: kvSet_, draftLoad: draftLoad_, draftSave: draftSave_, subSubmit: subSubmit_, subMine: subMine_, appCheer: appCheer_,
  myPage: myPage_, mySeen: mySeen_, myMsgSend: myMsgSend_, myFile: myFile_, hello: hello_, myLook: myLook_, mySheet: sheetGet_ };

function route_(p) {
  var a = String(p.action || '');
  if (TEACHER_KEY.indexOf('CHANGE-ME') === 0) throw new Error('선생님이 Code.gs 의 TEACHER_KEY 를 아직 정하지 않았어요');
  CUR_ = null;
  if (a === 'ping') return { time: new Date().toISOString() };
  if (a === 'classList') return classList_();
  if (a === 'lessonCards') return lessonCards_();   // 수업 교안 목록·교안 열기(개인정보 없음, 열쇠 없이)
  if (a === 'lessonGet') return lessonGet_(p);
  if (a === 'homeList') return { home: rget_('hub_home', null), edu: rget_('hub_edu', null) };   // 공개용 홈페이지·에듀랜드에 보일 앱(숨긴 것은 앱 이름표만)
  if (a === 'admCode') return admCode_();      // 관리자 앱: 선생님 메일로 번호 보내기 → 번호로 들어가기 → 앱 목록만 고치기
  if (a === 'admIn') return admIn_(p);
  if (ADMIN_[a]) { admOk_(p.adminToken); return ADMIN_[a](p); }
  if (a === 'askSend') return askSend_(p);
  if (TEACHER_[a]) {
    if (String(p.teacherKey || '') !== TEACHER_KEY) throw new Error('선생님 열쇠가 맞지 않아요');
    return TEACHER_[a](p);
  }
  if (a === 'login' && !p.classCode) return loginAny_(p);   // 아이디·비밀번호만: 계정이 있는 반을 찾아요
  useClass_(p.classCode);
  if (a === 'login') return login_(p);
  if (a === 'subShelf') return subShelf_(p);   // 통과한 작품 목록: 반만 알면(폰에서 로그인 없이 받기)
  if (a === 'subApp') return subApp_(p);       // 앱 파일: 통과한 앱은 누구나, 아직이면 만든 아이·선생님만
  if (STUDENT_[a]) return STUDENT_[a](p, student_(p));
  throw new Error('모르는 요청이에요');
}

// ---------- 저장 도우미 ----------
function raw_() { return PropertiesService.getScriptProperties(); }
function rget_(k, d) { try { return JSON.parse(raw_().getProperty(k) || '') || d; } catch (e) { return d; } }
function rset_(k, v) { raw_().setProperty(k, JSON.stringify(v)); }
function pre_() { if (!CUR_) throw new Error('반을 먼저 골라 주세요'); return 'k:' + CUR_ + ':'; }
function get_(k, d) { return rget_(pre_() + k, d); }
function set_(k, v) { rset_(pre_() + k, v); }
function del_(k) { raw_().deleteProperty(pre_() + k); }
function keys_(start) { var p = pre_() + start; return Object.keys(raw_().getProperties()).filter(function (k) { return k.indexOf(p) === 0; }).map(function (k) { return k.slice(pre_().length); }); }
function withLock_(fn) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(8000)) throw new Error('잠시 붐벼요. 조금 뒤 다시 해 주세요');
  try { return fn(); } finally { lock.releaseLock(); }
}
var str_ = function (v, n) { return String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n); };
function folder_() { var it = DriveApp.getFoldersByName(FOLDER_NAME); return it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER_NAME); }
function newPin_() { return String(1000 + Math.floor(Math.random() * 9000)); }
function newTok_() { return Utilities.getUuid().replace(/-/g, ''); }
function newCode_() { var s = ''; while (s.length < 8) s += 'abcdefghjkmnpqrstuvwxyz23456789'.charAt(Math.floor(Math.random() * 31)); return s; }
function normId_(v) { return str_(v, 20).toLowerCase(); }

// ---------- 🏫 학교 · 반 ----------
function schools_() { return rget_('hub_schools', []); }
function classes_() { return rget_('hub_classes', []); }
function classOf_(code) { code = String(code || ''); return classes_().filter(function (c) { return c.code === code; })[0] || null; }
function useClass_(code) { var c = classOf_(code); if (!c) throw new Error('반을 찾지 못했어요. 학교·반을 다시 골라 주세요'); CUR_ = c.code; return c; }
function inClass_(fn) { return function (p) { useClass_(p.classCode); return fn(p); }; }
function cleanApps_(v) { return (Array.isArray(v) ? v : []).map(function (x) { return String(x); }).filter(function (x) { return /^[a-z0-9-]{1,30}$/.test(x); }).slice(0, 20); }

// 아이 로그인 화면용: 학교 이름 → 반 이름 (반 코드는 로그인 요청에 같이 보내요)
function classList_() {
  var sc = schools_(), sh = rget_('hub_sheets', {});
  return {
    schools: sc.map(function (s) { return { id: s.id, name: s.name }; }),
    classes: classes_().filter(function (c) { return !c.hidden; }).map(function (c) { return { code: c.code, school: c.school, name: c.name, kind: c.kind, term: c.term || '', apps: c.apps || [], week: c.week || 1, season: c.season || '', port: !!c.port, free: c.free || null, sheets: sh[c.code] || {} }; }),
  };
}
function hubState_() {
  var sh = rget_('hub_sheets', {}), list = classes_().map(function (c) {
    CUR_ = c.code;
    return { code: c.code, school: c.school, name: c.name, kind: c.kind, term: c.term || '', apps: c.apps || [], hidden: !!c.hidden, accounts: get_('acc', []).length, at: c.at, week: c.week || 1, season: c.season || '', port: !!c.port, free: c.free || null, sheets: sh[c.code] || {} };
  });
  CUR_ = null;
  return { schools: schools_(), classes: list };
}
function schoolAdd_(p) {
  var name = str_(p.name, 20);
  if (!name) throw new Error('학교 이름을 써 주세요');
  return withLock_(function () {
    var sc = schools_();
    if (sc.some(function (s) { return s.name === name; })) throw new Error('이미 있는 학교예요');
    if (sc.length >= MAX_SCHOOLS) throw new Error('학교는 ' + MAX_SCHOOLS + '곳까지예요');
    sc.push({ id: 's' + newCode_(), name: name });
    rset_('hub_schools', sc);
    return hubState_();
  });
}
function schoolEdit_(p) {
  var name = str_(p.name, 20); if (!name) throw new Error('학교 이름을 써 주세요');
  return withLock_(function () {
    var sc = schools_(), s = sc.filter(function (x) { return x.id === p.id; })[0];
    if (!s) throw new Error('학교를 찾지 못했어요');
    s.name = name; rset_('hub_schools', sc);
    return hubState_();
  });
}
function schoolRemove_(p) {
  return withLock_(function () {
    if (classes_().some(function (c) { return c.school === p.id; })) throw new Error('이 학교에 반이 남아 있어요. 반을 먼저 지워 주세요');
    rset_('hub_schools', schools_().filter(function (s) { return s.id !== p.id; }));
    return hubState_();
  });
}
function classAdd_(p) {
  var name = str_(p.name, 24), kind = KINDS.indexOf(p.kind) >= 0 ? p.kind : 'regular';
  if (!name) throw new Error('반 이름을 써 주세요');
  return withLock_(function () {
    if (!schools_().some(function (s) { return s.id === p.school; })) throw new Error('학교를 먼저 골라 주세요');
    var list = classes_();
    if (list.length >= MAX_CLASSES) throw new Error('반은 ' + MAX_CLASSES + '개까지예요');
    if (list.some(function (c) { return c.school === p.school && c.name === name; })) throw new Error('이 학교에 같은 이름의 반이 있어요');
    var code; do { code = newCode_(); } while (classOf_(code));
    list.push({ code: code, school: p.school, name: name, kind: kind, term: str_(p.term, 24), apps: cleanApps_(p.apps), at: new Date().toISOString() });
    rset_('hub_classes', list);
    return hubState_();
  });
}
function classEdit_(p) {
  return withLock_(function () {
    var list = classes_(), c = list.filter(function (x) { return x.code === p.classCode; })[0];
    if (!c) throw new Error('반을 찾지 못했어요');
    if (p.name != null) { var n = str_(p.name, 24); if (!n) throw new Error('반 이름을 써 주세요'); c.name = n; }
    if (p.kind != null && KINDS.indexOf(p.kind) >= 0) c.kind = p.kind;
    if (p.term != null) c.term = str_(p.term, 24);
    if (p.apps != null) c.apps = cleanApps_(p.apps);
    if (p.hidden != null) c.hidden = !!p.hidden;
    if (p.week != null) { var w = Math.floor(Number(p.week)); if (!(w >= 1 && w <= 60)) throw new Error('주차는 1~60이에요'); if (w !== (c.week || 1)) c.port = false; c.week = w; }
    if (p.season != null) { if (['', 'spring', 'summer', 'autumn', 'winter'].indexOf(String(p.season)) < 0) throw new Error('계절이 올바르지 않아요'); c.season = String(p.season); }
    if (p.port != null) c.port = !!p.port;
    if (p.free != null) c.free = p.free === 'all' ? null : cleanApps_(p.free);
    rset_('hub_classes', list);
    return hubState_();
  });
}
// 반 지우기: 계정·기록·제출이 모두 지워져요(선생님 앱에서 두 번 묻고 보내요)
function classRemove_(p) {
  return withLock_(function () {
    var c = classOf_(p.classCode); if (!c) throw new Error('반을 찾지 못했어요');
    CUR_ = c.code;
    var pre = pre_();
    accList_().forEach(function (a) { wipe_(a.id); });
    Object.keys(raw_().getProperties()).forEach(function (k) { if (k.indexOf(pre) === 0) raw_().deleteProperty(k); });
    CUR_ = null;
    var sh = rget_('hub_sheets', {}); if (sh[c.code]) { delete sh[c.code]; rset_('hub_sheets', sh); }
    rset_('hub_classes', classes_().filter(function (x) { return x.code !== c.code; }));
    return hubState_();
  });
}

// ---------- ✉️ 활동지 고쳐 넣기: 반마다, 차시마다 하나 ----------
// 고친 차시만 저장해요. 언제 고쳤는지는 hub_sheets { 반코드: { 차시: 고친 표시 } } 에 두어서, 아이 화면은 고친 차시만 받아 가요
var SHEET_MAX = 5;
function sheetN_(v) { var n = Math.floor(Number(v)); if (!(n >= 1 && n <= 60)) throw new Error('차시는 1~60이에요'); return n; }
function sheetGet_(p) { return { sheet: get_('sheet_' + sheetN_(p.n), null) }; }
function sheetText_(v, n) { return String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n); }   // 부등호도 그대로 둬요(화면에서 글자로만 보여요)
function sheetSave_(p) {
  var n = sheetN_(p.n), list = null;
  if (p.sheet != null) {   // 비우면(null) 처음 활동지로 돌아가요. 빈 목록은 「활동지 없음」
    if (!Array.isArray(p.sheet) || p.sheet.length > SHEET_MAX) throw new Error('문제는 ' + SHEET_MAX + '개까지예요');
    list = p.sheet.map(function (q, i) {
      var c = (Array.isArray(q && q.choices) ? q.choices : []).map(function (x) { return sheetText_(x, 40); }), a = q && q.answer != null ? Math.floor(Number(q.answer)) : NaN, t = sheetText_(q && q.q, 120), no = (i + 1) + '번 문제: ';
      if (!t) throw new Error(no + '문제 글을 써 주세요');
      if (c.length < 2 || c.length > 4 || c.some(function (x) { return !x; })) throw new Error(no + '보기는 2~4개, 빈칸 없이 써 주세요');
      if (c.some(function (x, k) { return c.indexOf(x) !== k; })) throw new Error(no + '똑같은 보기가 있어요');
      if (!(a >= -1 && a < c.length)) throw new Error(no + '정답을 골라 주세요');
      return { q: t, choices: c, answer: a, why: sheetText_(q.why, 80) };
    });
  }
  return withLock_(function () {
    var sh = rget_('hub_sheets', {}), my = sh[CUR_] || {};
    if (list) { set_('sheet_' + n, list); my[n] = new Date().getTime().toString(36); } else { del_('sheet_' + n); delete my[n]; }
    if (Object.keys(my).length) sh[CUR_] = my; else delete sh[CUR_];
    rset_('hub_sheets', sh);
    return hubState_();
  });
}

// ---------- 🙋 아이 계정 ----------
function accList_() { return get_('acc', []); }
function student_(p) {
  var id = normId_(p.loginId), t = String(p.token || ''), a = null, tc = teacher_();
  if (tc && t && tc.id === id && tc.tok === t) return { id: tc.id, teacher: true };   // 선생님 계정은 어느 반이든
  accList_().forEach(function (x) { if (x.id === id) a = x; });
  if (!a || !t || a.tok !== t) throw new Error('다시 로그인해 주세요');
  return a;
}
function login_(p) {
  var id = normId_(p.loginId), pin = str_(p.pin, 10);
  if (isTeacher_(id, pin)) return teacherIn_();
  return withLock_(function () {
    var list = accList_(), a = null;
    list.forEach(function (x) { if (x.id === id) a = x; });
    if (!a || a.pin !== pin) throw new Error('아이디 또는 비밀번호가 맞지 않아요');
    a.last = new Date().toISOString();
    set_('acc', list);
    var c = classOf_(CUR_) || {}, sch = schools_().filter(function (x) { return x.id === c.school; })[0];
    return { loginId: a.id, token: a.tok, classCode: CUR_, school: sch ? sch.name : '', className: c.name || '' };
  });
}
// 👩‍🏫 선생님 계정: 하나로 모든 학교·반의 학생 화면에 들어가요(선생님 열쇠와는 따로, 할 수 있는 일은 아이와 같아요)
// 선생님이 해 본 것은 제출함·접속한 아이·칭찬 스티커에 섞이지 않아요
function teacher_() { return rget_('hub_teacher', null); }
function isTeacher_(id, pin) { var tc = teacher_(); return !!(tc && id && pin && tc.id === id && tc.pin === pin); }
function teacherIn_() {
  var tc = teacher_(), sc = {}, c = CUR_ ? classOf_(CUR_) : null;
  schools_().forEach(function (s) { sc[s.id] = s.name; });
  return { teacher: true, loginId: tc.id, token: tc.tok, classCode: c ? c.code : '', school: c ? sc[c.school] || '' : '', className: c ? c.name : '',
    classes: classes_().map(function (x) { return { code: x.code, school: sc[x.school] || '', name: x.name }; }) };
}
// 선생님 앱: 아이디·비밀번호를 주면 정하고, 비우면 지금 것을 알려 줘요
function teacherAcc_(p) {
  if (p.loginId == null) { var t = teacher_(); return { account: t ? { loginId: t.id, pin: t.pin } : null, login: t ? teacherIn_() : null }; }
  var id = normId_(p.loginId), pin = cleanPin_(p.pin);
  if (!/^[a-z0-9가-힣-]{1,12}$/.test(id)) throw new Error('아이디는 한글·영어·숫자로 12자까지 써 주세요(띄어쓰기·기호 없이)');
  if (!pin) throw new Error('비밀번호를 숫자로 4자리 이상 써 주세요');
  return withLock_(function () {
    var old = teacher_(), have = allIds_();
    if (have[id] && !(old && old.id === id)) throw new Error('이미 학생이 쓰는 아이디예요');
    rset_('hub_teacher', { id: id, pin: pin, tok: newTok_() });
    return { account: { loginId: id, pin: pin }, login: teacherIn_() };
  });
}
// 아이디·비밀번호만으로 들어가기: 모든 반에서 계정을 찾아요(아이디는 전체에서 하나뿐)
function loginAny_(p) {
  var id = normId_(p.loginId), pin = str_(p.pin, 10);
  if (!id || !pin) throw new Error('아이디와 비밀번호를 넣어 주세요');
  if (isTeacher_(id, pin)) return teacherIn_();
  var cls = classes_().filter(function (c) { return !c.hidden; });
  for (var i = 0; i < cls.length; i++) {
    CUR_ = cls[i].code;
    var hit = accList_().some(function (x) { return x.id === id && x.pin === pin; });
    if (hit) return login_(p);
  }
  CUR_ = null;
  throw new Error('아이디 또는 비밀번호가 맞지 않아요');
}
// 모든 반의 아이디(계정 만들 때 겹치지 않게)
function allIds_() {
  var keep = CUR_, have = {};
  classes_().forEach(function (c) { CUR_ = c.code; accList_().forEach(function (a) { have[a.id] = true; }); });
  CUR_ = keep;
  var tc = teacher_(); if (tc) have[tc.id] = true;
  return have;
}
function accounts_() { return { accounts: accList_().map(function (a) { return { loginId: a.id, pin: a.pin, lastLoginAt: a.last || '' }; }) }; }
// 한꺼번에 만들기: 앞글자 + 번호 두 자리(01 …). 번호는 자동 — 모든 반을 살펴 이미 있는 아이디는 건너뛰고 이어서 만들어요
function createAccounts_(p) {
  var prefix = normId_(p.prefix), count = Math.floor(Number(p.count)) || 0;
  if (count < 1 || count > MAX_ACCOUNTS) throw new Error('한 번에 1~' + MAX_ACCOUNTS + '개까지 만들 수 있어요');
  if (prefix && !/^[a-z0-9가-힣-]{1,8}$/.test(prefix)) throw new Error('앞글자는 한글·영어·숫자로 8자까지 써 주세요(띄어쓰기·기호 없이)');
  var pin = cleanPin_(p.pin);   // 비우면 계정마다 자동
  return withLock_(function () {
    var list = accList_(), have = allIds_(), made = [], skipped = [];   // 아이디는 모든 반을 통틀어 하나뿐
    if (list.length + count > MAX_ACCOUNTS) throw new Error('한 반 계정은 ' + MAX_ACCOUNTS + '개까지예요(지금 ' + list.length + '개)');
    for (var n = 1; made.length < count && n < 1000; n++) {
      var id = prefix + (n < 10 ? '0' + n : String(n));
      if (have[id]) { skipped.push(id); continue; }
      var a = { id: id, pin: pin || newPin_(), tok: newTok_(), last: '' };
      list.push(a); made.push({ loginId: id, pin: a.pin }); have[id] = true;
    }
    set_('acc', list);
    return { made: made, skipped: skipped };
  });
}
function cleanPin_(v) {
  v = v == null ? '' : String(v).trim();
  if (v && !/^[0-9]{4,10}$/.test(v)) throw new Error('비밀번호는 숫자로 4자리 이상(10자리까지) 써 주세요');
  return v;
}
// 반 전체 비밀번호를 한 번에: 숫자를 주면 모두 같게, 비우면 계정마다 새로 자동
function setAllPins_(p) {
  var want = cleanPin_(p.pin);
  return withLock_(function () {
    var list = accList_();
    list.forEach(function (a) { a.pin = want || newPin_(); a.tok = newTok_(); });
    set_('acc', list);
    return accounts_();
  });
}
function resetPin_(p) {
  var want = cleanPin_(p.pin);
  return withLock_(function () {
    var list = accList_(), id = normId_(p.loginId), a = list.filter(function (x) { return x.id === id; })[0];
    if (!a) throw new Error('없는 아이디예요');
    a.pin = want || newPin_(); a.tok = newTok_();
    set_('acc', list);
    return { loginId: a.id, pin: a.pin };
  });
}
function removeAccount_(p) {
  return withLock_(function () {
    var id = normId_(p.loginId), list = accList_(), keep = list.filter(function (x) { return x.id !== id; });
    if (keep.length === list.length) throw new Error('없는 아이디예요');
    set_('acc', keep); del_('look_' + id); wipe_(id);
    return { loginId: id };
  });
}

// 계정을 지우면 그 아이의 기록과 만들던 것도 지워요: 나중에 같은 아이디를 새 아이에게 줘도 앞 아이 것이 보이지 않게(파일은 드라이브 휴지통에 30일 남아요)
function wipe_(id) {
  keys_('kv_').forEach(function (k) { if (kvMine_(k.slice(3), id)) del_(k); });
  keys_('draft_').forEach(function (k) { if (k.slice(-id.length - 1) !== '_' + id) return; try { DriveApp.getFileById(get_(k, {}).f).setTrashed(true); } catch (e) { /* 이미 없음 */ } del_(k); });
  del_('seen_' + id);
}

// ---------- 💾 아이 기록(계정에 저장: 어느 기기에서도 같아요) ----------
// key 는 「이름.아이디」(예: invent.07). 값은 JSON 8000자까지
function kvKey_(k) { k = String(k || ''); if (!/^[a-z0-9-]{1,30}(\.[a-z0-9가-힣-]{1,20})+$/.test(k)) throw new Error('기록 이름이 올바르지 않아요'); return k; }
function kvMine_(k, id) { return k.split('.').indexOf(id) >= 0; }
function kvVal_(v) { v = String(v == null ? '' : v); if (v.length > 8000) throw new Error('기록이 너무 커요'); try { JSON.parse(v); } catch (e) { throw new Error('기록이 올바르지 않아요'); } return v; }
function kvLoad_(p, me) {
  var mine = {}, pre = pre_();
  var all = raw_().getProperties();
  Object.keys(all).forEach(function (pk) {
    if (pk.indexOf(pre + 'kv_') !== 0) return;
    var k = pk.slice((pre + 'kv_').length);
    if (kvMine_(k, me.id)) mine[k] = all[pk];
  });
  return { mine: mine };
}
function kvSet_(p, me) {
  var k = kvKey_(p.key);
  if (!kvMine_(k, me.id)) throw new Error('내 기록만 저장할 수 있어요');
  if (p.value == null) del_('kv_' + k); else raw_().setProperty(pre_() + 'kv_' + k, kvVal_(p.value));
  return { saved: true };
}

// ---------- ✏️ 만들던 것(계정에 저장): 앱(name)마다, 아이 한 명에 파일 하나 ----------
// 어느 태블릿에서 로그인해도 자기 것이 이어져요. 크기가 커서 드라이브 폴더의 파일에 두고, 여기에는 파일 번호와 몇 번째 저장인지(rev)만 둬요
var DRAFT_MAX = 1500000;
function draftKey_(name, me) { name = String(name || ''); if (!/^[a-z0-9-]{1,20}$/.test(name)) throw new Error('앱 이름이 올바르지 않아요'); return 'draft_' + name + '_' + me.id; }
function draftLoad_(p, me) {
  var d = get_(draftKey_(p.name, me), null);
  return d ? { rev: d.rev, data: DriveApp.getFileById(d.f).getBlob().getDataAsString('UTF-8') } : { rev: 0, data: null };
}
function draftSave_(p, me) {
  var k = draftKey_(p.name, me), v = String(p.data == null ? '' : p.data);
  if (v.length > DRAFT_MAX) throw new Error('만든 것이 너무 커서 저장하지 못했어요');
  try { JSON.parse(v); } catch (e) { throw new Error('만든 것이 올바르지 않아요'); }
  // 아이마다 칸이 달라서 잠그지 않아요(여러 아이가 한꺼번에 저장해도 서로 기다리지 않게)
  var d = get_(k, null), file = null;
  if (d) { try { file = DriveApp.getFileById(d.f); file.setContent(v); } catch (e) { file = null; } }
  if (!file) file = folder_().createFile('draft_' + CUR_ + '_' + p.name + '_' + me.id + '.json', v, 'text/plain');
  var rev = (d ? d.rev : 0) + 1; set_(k, { f: file.getId(), rev: rev, at: new Date().toISOString() });
  return { rev: rev };
}

// ---------- 📮 제출함: 수업(lesson)마다, 아이 한 명에 한 칸 ----------
// 다시 내면 「기다림」으로 돌아가요. 선생님이 ✅ 통과시킨 것만 subShelf 로 반 아이들에게 보여요.
function subLesson_(v) { v = String(v || ''); if (!/^[a-z0-9-]{1,20}$/.test(v)) throw new Error('수업 이름이 올바르지 않아요'); return v; }
function subKey_(lesson, id) { return 'sub_' + lesson + '_' + id; }
function subAll_(lesson) {
  var out = [];
  keys_('sub_' + lesson + '_').forEach(function (k) { var s = get_(k, null); if (s) out.push(s); });
  out.sort(function (a, b) { return String(a.id).localeCompare(String(b.id), 'ko', { numeric: true }); });
  return out;
}
function subData_(kind, data) {
  data = String(data == null ? '' : data);
  if (data.length > SUB_MAX_DATA) throw new Error('작품 정보가 너무 커요');
  if (kind === 'game' || kind === 'book' || kind === 'app') { var d; try { d = JSON.parse(data); } catch (e) { throw new Error('작품 정보가 올바르지 않아요'); } if (!d || typeof d !== 'object' || Array.isArray(d)) throw new Error('작품 정보가 올바르지 않아요'); }
  if (kind === 'link' && !/^https:\/\/[^\s<>"']+$/.test(data)) throw new Error('https:// 로 시작하는 주소만 낼 수 있어요');
  return data;
}
function subSubmit_(p, me) {
  var lesson = subLesson_(p.lesson), kind = String(p.kind || '');
  if (SUB_KINDS.indexOf(kind) < 0) throw new Error('낼 수 없는 종류예요');
  var data = subData_(kind, p.data);
  if (kind === 'app') data = appSave_(lesson, me, data, p.html);
  return withLock_(function () {
    var s = { lesson: lesson, id: me.id, kind: kind, title: str_(p.title, 30) || '내 작품', data: data, state: 'wait', msg: '', at: new Date().toISOString() };
    if (me.teacher) s.demo = true;   // 선생님이 해 본 것
    set_(subKey_(lesson, me.id), s);
    return { sub: s };
  });
}
function subMine_(p, me) { return { sub: get_(subKey_(subLesson_(p.lesson), me.id), null) }; }
function subShelf_(p) {
  var lesson = subLesson_(p.lesson);
  return { list: subAll_(lesson).filter(function (s) { return s.state === 'ok' && !s.demo; }).map(function (s) {
    var o = { title: s.title, kind: s.kind, data: s.data, at: s.okAt || s.at };
    if (s.kind === 'app') o.cheer = cheerCount_(lesson, appFile_(s));
    return o;
  }) };
}
function subList_(p) { var lesson = subLesson_(p.lesson); return { lesson: lesson, list: subAll_(lesson).filter(function (s) { return !s.demo; }) }; }
// 기다리는 작품 수: 모든 반을 한 번에 → { 반코드: { 수업: 몇 개 } }
function subWait_() {
  var all = raw_().getProperties(), out = {};
  Object.keys(all).forEach(function (k) {
    var m = /^k:([a-z0-9]{8}):sub_([a-z0-9-]{1,20})_/.exec(k); if (!m) return;
    var s = null; try { s = JSON.parse(all[k]); } catch (e) { return; }
    if (!s || s.state !== 'wait' || s.demo) return;
    if (!out[m[1]]) out[m[1]] = {};
    out[m[1]][m[2]] = (out[m[1]][m[2]] || 0) + 1;
  });
  return { wait: out };
}
function subMark_(p) {
  var lesson = subLesson_(p.lesson), id = normId_(p.loginId), state = String(p.state || '');
  if (['ok', 'back', 'wait'].indexOf(state) < 0) throw new Error('상태가 올바르지 않아요');
  return withLock_(function () {
    var s = get_(subKey_(lesson, id), null); if (!s) throw new Error('낸 작품을 찾지 못했어요');
    s.state = state; s.msg = str_(p.msg, 80); if (state === 'ok') s.okAt = new Date().toISOString();
    set_(subKey_(lesson, id), s);
    return { sub: s };
  });
}
function subRemove_(p) {
  var lesson = subLesson_(p.lesson), id = normId_(p.loginId);
  return withLock_(function () {
    var s = get_(subKey_(lesson, id), null); if (!s) throw new Error('낸 작품을 찾지 못했어요');
    if (s.kind === 'app') { var f = appFile_(s); if (f) { try { DriveApp.getFileById(f).setTrashed(true); } catch (e) { /* 이미 없음 */ } del_('cheer_' + lesson + '_' + f); } }
    del_(subKey_(lesson, id));
    return { removed: true };
  });
}

// 💡 앱 발명: 앱 HTML은 드라이브 폴더에 아이마다 파일 하나(다시 내면 같은 파일을 새 내용으로)
function appFile_(s) { try { return JSON.parse(s.data).f || ''; } catch (e) { return ''; } }
function appSave_(lesson, me, data, html) {
  html = String(html == null ? '' : html);
  if (!html.trim()) throw new Error('앱 코드가 비어 있어요');
  if (html.length > SUB_MAX_APP) throw new Error('앱 코드가 너무 길어요(20만 글자까지)');
  var d = JSON.parse(data), old = get_(subKey_(lesson, me.id), null), file = null, fid = old && old.kind === 'app' ? appFile_(old) : '';
  if (fid) { try { file = DriveApp.getFileById(fid); file.setContent(html); } catch (e) { file = null; } }
  if (!file) file = folder_().createFile('app_' + CUR_ + '_' + lesson + '_' + me.id + '.html', html, 'text/plain');
  d.f = file.getId(); d.n = html.length;
  return JSON.stringify(d);
}
function subApp_(p) {
  var lesson = subLesson_(p.lesson), f = String(p.f || ''), hit = null;
  if (!/^[A-Za-z0-9_-]{10,80}$/.test(f)) throw new Error('앱을 찾지 못했어요');
  subAll_(lesson).forEach(function (s) { if (s.kind === 'app' && appFile_(s) === f) hit = s; });
  if (!hit) throw new Error('앱을 찾지 못했어요');
  var allowed = hit.state === 'ok' || (p.teacherKey && String(p.teacherKey) === TEACHER_KEY);
  if (!allowed && p.token) { try { allowed = student_(p).id === hit.id; } catch (e) { allowed = false; } }
  if (!allowed) throw new Error('선생님이 아직 통과시키지 않은 앱이에요');
  return { title: hit.title, html: DriveApp.getFileById(f).getBlob().getDataAsString('UTF-8') };
}
// 칭찬 스티커: 아이 한 명이 앱 하나에 스티커 종류마다 한 번. 내 앱에는 못 붙여요
function cheerCount_(lesson, f) {
  var c = f ? get_('cheer_' + lesson + '_' + f, {}) : {}, out = {};
  CHEERS.forEach(function (k) { out[k] = (c[k] || []).length; });
  return out;
}
function appCheer_(p, me) {
  var lesson = subLesson_(p.lesson), f = String(p.f || ''), k = String(p.cheer || ''), hit = null;
  if (CHEERS.indexOf(k) < 0) throw new Error('스티커가 올바르지 않아요');
  subAll_(lesson).forEach(function (s) { if (s.kind === 'app' && s.state === 'ok' && appFile_(s) === f) hit = s; });
  if (!hit) throw new Error('앱을 찾지 못했어요');
  if (me.teacher) return { cheer: cheerCount_(lesson, f) };
  if (hit.id === me.id) throw new Error('내 앱에는 스티커를 붙일 수 없어요');
  return withLock_(function () {
    var c = get_('cheer_' + lesson + '_' + f, {});
    c[k] = c[k] || [];
    if (c[k].indexOf(me.id) < 0) c[k].push(me.id);
    set_('cheer_' + lesson + '_' + f, c);
    return { cheer: cheerCount_(lesson, f) };
  });
}

// ---------- 💌 쪽지 ----------
// 쪽지 하나가 저장 이름 하나(m_아이디). from: 't'(선생님) 또는 아이 아이디 · to: 'all'(반 전체) · 아이 아이디 · 't'(선생님께)
var MSG_MAX = 200, MSG_KEEP = 300;
function msgId_() { return new Date().getTime().toString(36) + Math.floor(Math.random() * 1296).toString(36); }
function msgAll_() {
  var out = [];
  keys_('m_').forEach(function (k) { var m = get_(k, null); if (m) out.push(m); });
  out.sort(function (a, b) { return a.at < b.at ? 1 : a.at > b.at ? -1 : 0; });
  return out;
}
function msgText_(v) { var t = String(v == null ? '' : v).replace(/[\u0000-\u0009\u000b-\u001f<>]/g, '').trim().slice(0, MSG_MAX); if (!t) throw new Error('쪽지 내용을 써 주세요'); return t; }
function msgPut_(m) {
  if (keys_('m_').length >= MSG_KEEP) throw new Error('쪽지가 너무 많아요. 선생님이 지난 쪽지를 지워 주세요');
  set_('m_' + m.id, m); return m;
}
function msgList_() { return { list: msgAll_(), accounts: accList_().map(function (a) { return a.id; }) }; }
function msgSend_(p) {
  var to = String(p.to || 'all');
  if (to !== 'all' && !accList_().some(function (a) { return a.id === normId_(to); })) throw new Error('보낼 아이를 찾지 못했어요');
  if (to !== 'all') to = normId_(to);
  var text = msgText_(p.text);
  return withLock_(function () { return { msg: msgPut_({ id: msgId_(), from: 't', to: to, text: text, re: str_(p.re, 20), at: new Date().toISOString(), read: true }) }; });
}
function msgReadAll_() {
  return withLock_(function () {
    msgAll_().forEach(function (m) { if (m.to === 't' && !m.read) { m.read = true; set_('m_' + m.id, m); } });
    return { done: true };
  });
}
function msgRemove_(p) {
  var id = str_(p.id, 20); if (!get_('m_' + id, null)) throw new Error('쪽지를 찾지 못했어요');
  return withLock_(function () { del_('m_' + id); return { removed: true }; });
}
// 아이: 선생님께 쪽지(질문·답장)
function myMsgSend_(p, me) {
  if (me.teacher) throw new Error('선생님 쪽지는 교실 관리의 「쪽지함」에서 보내 주세요');
  var text = msgText_(p.text);
  return withLock_(function () { return { msg: msgPut_({ id: msgId_(), from: me.id, to: 't', text: text, re: str_(p.re, 20), at: new Date().toISOString(), read: false }) }; });
}

// ---------- 📂 자료실 ----------
// 자료 하나가 저장 이름 하나(f_아이디). kind: 'file'(드라이브 폴더에 둔 파일) · 'link'(https 주소)
var FILE_MAX = 10 * 1024 * 1024;
function fileAll_() {
  var out = [];
  keys_('f_').forEach(function (k) { var f = get_(k, null); if (f) out.push(f); });
  out.sort(function (a, b) { return a.at < b.at ? 1 : a.at > b.at ? -1 : 0; });
  return out;
}
function fileList_() { return { list: fileAll_(), accounts: accList_().map(function (a) { return a.id; }) }; }
function fileAdd_(p) {
  var kind = p.kind === 'link' ? 'link' : 'file', to = String(p.to || 'all');
  if (to !== 'all') { to = normId_(to); if (!accList_().some(function (a) { return a.id === to; })) throw new Error('받을 아이를 찾지 못했어요'); }
  var title = str_(p.title, 40); if (!title) throw new Error('자료 이름을 써 주세요');
  var f = { id: msgId_(), kind: kind, to: to, title: title, note: str_(p.note, 80), at: new Date().toISOString(), hidden: false };
  if (kind === 'link') {
    var url = String(p.url || '').trim();
    if (!/^https:\/\/[^\s<>"']{4,500}$/.test(url)) throw new Error('https:// 로 시작하는 주소를 넣어 주세요');
    f.url = url;
  } else {
    var name = String(p.name || '').replace(/[\\/:*?"<>|\u0000-\u001f]/g, '').trim().slice(0, 80) || '자료';
    var b64 = String(p.data || '');
    if (!b64 || b64.length > Math.ceil(FILE_MAX / 3) * 4 + 8) throw new Error('파일은 10MB까지 올릴 수 있어요. 큰 자료는 구글 드라이브 링크로 올려 주세요');
    var bytes = Utilities.base64Decode(b64);
    var mime = /^[\w.+-]+\/[\w.+-]+$/.test(String(p.mime || '')) ? String(p.mime) : 'application/octet-stream';
    f.fileId = folder_().createFile(Utilities.newBlob(bytes, mime, name)).getId();
    f.name = name; f.mime = mime; f.size = bytes.length;
  }
  return withLock_(function () { set_('f_' + f.id, f); return { file: f }; });
}
function fileEdit_(p) {
  return withLock_(function () {
    var f = get_('f_' + str_(p.id, 20), null); if (!f) throw new Error('자료를 찾지 못했어요');
    if (p.hidden != null) f.hidden = !!p.hidden;
    set_('f_' + f.id, f); return { file: f };
  });
}
function fileRemove_(p) {
  var f = get_('f_' + str_(p.id, 20), null); if (!f) throw new Error('자료를 찾지 못했어요');
  if (f.fileId) { try { DriveApp.getFileById(f.fileId).setTrashed(true); } catch (e) { /* 이미 없음 */ } }
  return withLock_(function () { del_('f_' + f.id); return { removed: true }; });
}
function fileBytes_(f) {
  if (f.kind !== 'file') throw new Error('링크 자료예요');
  return { name: f.name, mime: f.mime, data: Utilities.base64Encode(DriveApp.getFileById(f.fileId).getBlob().getBytes()) };
}
function fileGetT_(p) { var f = get_('f_' + str_(p.id, 20), null); if (!f) throw new Error('자료를 찾지 못했어요'); return fileBytes_(f); }

// ---------- 🙂 마이페이지(아이) ----------
var mineFor_ = function (x, id) { return x.to === 'all' || x.to === id; };
function myPage_(p, me) {
  var seen = get_('seen_' + me.id, '');
  var msgs = msgAll_().filter(function (m) { return mineFor_(m, me.id) || m.from === me.id; });
  var files = fileAll_().filter(function (f) { return !f.hidden && mineFor_(f, me.id); }).map(function (f) {
    return { id: f.id, kind: f.kind, title: f.title, note: f.note, at: f.at, url: f.url || '', name: f.name || '', size: f.size || 0, mine: f.to !== 'all' };
  });
  return { seen: seen, msgs: msgs.map(function (m) { return { id: m.id, from: m.from === 't' ? 't' : 'me', to: m.to === 'all' ? 'all' : 'me', text: m.text, re: m.re || '', at: m.at }; }), files: files };
}
function mySeen_(p, me) { set_('seen_' + me.id, new Date().toISOString()); return { done: true }; }
function myFile_(p, me) {
  var f = get_('f_' + str_(p.id, 20), null);
  if (!f || f.hidden || !mineFor_(f, me.id)) throw new Error('자료를 찾지 못했어요');
  return fileBytes_(f);
}

// ---------- 🧒 내 캐릭터 ----------
// 아이가 직접 꾸민 사람 캐릭터: 고른 번호 8자리(피부·머리·머리색·눈·입·옷·옷색·소품). 사진·이름은 없어요
function myLook_(p, me) {
  if (p.look != null && p.look !== '') {
    var look = String(p.look);
    if (!/^[0-9]{8}$/.test(look)) throw new Error('캐릭터를 저장하지 못했어요');
    set_('look_' + me.id, look);
  }
  return { look: get_('look_' + me.id, '') };
}

// ---------- 👋 지금 접속한 아이(함께 하기) ----------
// 아이 화면이 1분마다 「여기 있어요」를 보내요. 선생님 함께 하기 화면은 2분 안에 온 아이만 보여 줘요
var PLACES = ['home', 'lesson', 'plaza', 'me'];
// 돌려주는 friends = 지금 같이 들어와 있는 같은 반 친구. 아이디는 주지 않고 별명과 꾸민 모습만 줘요. 나갈 때(place: 'out')는 바로 지워요
function hello_(p, me) {
  if (me.teacher) return { done: true, friends: mates_('') };
  if (p.place === 'out') return withLock_(function () { var o = get_('here', {}); delete o[me.id]; set_('here', o); return { done: true }; });
  var place = PLACES.indexOf(String(p.place)) >= 0 ? String(p.place) : 'home';
  return withLock_(function () { var h = get_('here', {}); h[me.id] = { at: new Date().toISOString(), place: place }; set_('here', h); return { done: true, friends: mates_(me.id) }; });
}
function mates_(mine) {
  var ids = accList_().map(function (a) { return a.id; });
  return hereList_().here.filter(function (x) { return x.id !== mine; }).slice(0, 8).map(function (x) {
    var nick = ''; try { nick = JSON.parse(raw_().getProperty(pre_() + 'kv_world.' + x.id) || '{}').nick || ''; } catch (e) { /* 별명 없이 */ }
    return { k: ids.indexOf(x.id), look: x.look, nick: str_(nick, 8) };
  });
}
function hereList_() {
  var h = get_('here', {}), now = new Date().getTime(), out = [];
  Object.keys(h).forEach(function (id) { if (now - new Date(h[id].at).getTime() < 120000) out.push({ id: id, place: h[id].place, at: h[id].at, look: get_('look_' + id, '') }); });
  out.sort(function (a, b) { return String(a.id).localeCompare(String(b.id), 'ko', { numeric: true }); });
  return { here: out, total: accList_().length };
}

// ---------- 🪄 교안 만들기(선생님) ----------
// AI 가 교안 내용을 모두 쓰고, 선생님은 살펴보고 고친 뒤 「넣기」. 모양은 사이트의 템플릿(lessons/common/auto.js)이 맡아요.
// 카드 하나 = 저장 이름 하나(hub_les:번호), 내용은 드라이브 폴더의 파일
var LES = 'hub_les:', MAX_LESSONS = 200, LES_MAX = 40000;
var AI_MODELS = ['gemini-flash-latest', 'gemini-3.5-flash-lite', 'gemini-flash-lite-latest'];   // 앞에서부터 써 보고, 없어졌거나 바쁘면 다음 것
function aiKey_() { return raw_().getProperty('GEMINI_API_KEY') || ''; }
function aiTest() { Logger.log(aiKey_() ? ai_({ contents: [{ role: 'user', parts: [{ text: '「준비 됐어요」라고만 답해 줘' }] }] }) : 'GEMINI_API_KEY 가 아직 없어요'); }
function ai_(body) {
  var last;
  for (var i = 0; i < AI_MODELS.length; i++) {
    var res = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models/' + AI_MODELS[i] + ':generateContent', {
      method: 'post', contentType: 'application/json', muteHttpExceptions: true, headers: { 'x-goog-api-key': aiKey_() }, payload: JSON.stringify(body),
    });
    var code = res.getResponseCode(), d = {};
    try { d = JSON.parse(res.getContentText() || '{}'); } catch (e) { /* 아래에서 알려요 */ }
    if (code < 300) {
      var c = d.candidates && d.candidates[0], parts = (c && c.content && c.content.parts) || [];
      var t = parts.filter(function (x) { return !x.thought; }).map(function (x) { return x.text || ''; }).join('');
      if (t) return t;
      last = 'AI가 답을 쓰지 못했어요. 주요 내용을 조금 바꿔서 다시 해 주세요';
    } else if (code === 400 || code === 401 || code === 403) {
      throw new Error('Gemini 열쇠를 확인해 주세요 (' + code + ') ' + str_(d.error && d.error.message, 120));
    } else last = code === 429 ? 'AI를 오늘 쓸 만큼 다 썼거나 잠깐 바빠요. 조금 뒤에 다시 해 주세요' : 'AI가 잠깐 쉬고 있어요 (' + code + '). 조금 뒤에 다시 해 주세요';
  }
  throw new Error(last);
}
var S_ = { type: 'STRING' }, N_ = { type: 'INTEGER' };
function obj_(props) { return { type: 'OBJECT', properties: props, required: Object.keys(props) }; }
function arr_(x) { return { type: 'ARRAY', items: x }; }
var LES_SCHEMA = obj_({
  title: S_, sub: S_, emoji: S_, memo: S_,
  goals: arr_(obj_({ emoji: S_, text: S_ })),
  acts: arr_(obj_({ title: S_, emoji: S_, minutes: N_, steps: arr_(S_), point: S_, tip: S_, memo: S_ })),
  missions: arr_(obj_({ title: S_, emoji: S_, steps: arr_(S_) })),
  quiz: arr_(obj_({ q: S_, opts: arr_(S_), a: N_, why: S_ })),
  learned: arr_(obj_({ emoji: S_, word: S_, text: S_ })),
});
function lessonMeta_(m) {
  m = m || {};
  var o = { subject: /^[a-z]{1,12}$/.test(String(m.subject)) ? String(m.subject) : 'etc', subjectName: str_(m.subjectName, 20), course: str_(m.course, 40), school: str_(m.school, 30), grade: str_(m.grade, 20),
    n: Math.max(1, Math.min(99, Math.floor(Number(m.n) || 1))), minutes: Math.max(10, Math.min(240, Math.floor(Number(m.minutes) || 40))) };
  if (m.app && /^https:\/\/[^\s<>"']{4,300}$/.test(String(m.app.url || ''))) o.app = { url: String(m.app.url), label: str_(m.app.label, 30) };
  return o;
}
function lessonReady_() { return { ai: !!aiKey_() }; }
function lessonDraft_(p) {
  if (!aiKey_()) throw new Error('AI 열쇠가 아직 없어요. 스크립트 속성에 GEMINI_API_KEY 를 넣어 주세요');
  var m = lessonMeta_(p.meta), topic = String(p.topic || '').trim().slice(0, 3000), ask = String(p.ask || '').trim().slice(0, 500);
  if (!topic) throw new Error('주요 내용을 적어 주세요');
  var t = [
    '너는 초등·중학생을 오래 가르친 수업 설계 전문가야. 선생님이 교실 TV에 띄울 교안의 내용을 한국어로 써.',
    '과목: ' + (m.subjectName || m.subject) + (m.course ? ' · 과정 이름: ' + m.course : ''), '학년: ' + (m.grade || '초등학생'), '차시: ' + m.n + '차시', '수업 시간: ' + m.minutes + '분',
    m.app ? '수업에서 여는 앱: ' + m.app.label + ' (앱을 여는 쪽은 따로 있으니 활동에 다시 쓰지 마)' : '',
    '선생님이 적은 주요 내용(여기에 근거해서만 써):', '"""', topic, '"""', '',
    '규칙:',
    '- 주요 내용에 없는 날짜·학교·사람·앱 이름·버튼 이름·블록 코드·조립 순서·통계는 지어내지 마. 자세히 모르면 "선생님 화면을 보고 따라 해요"처럼 안전하게 써.',
    '- 선생님이 적은 순서를 바꾸지 마. 사실과 계산은 두 번 확인해.',
    '- 그 학년 아이가 혼자 읽을 수 있는 쉬운 말, 짧은 문장, "~해요"체. 글에 HTML 이나 별표 같은 기호는 쓰지 마.',
    '- title: 표지 제목(14자 안). sub: 오늘 무엇을 하는지 한 줄. emoji: 주제를 나타내는 이모지 1개. memo: 수업을 여는 선생님 말 2~3문장.',
    '- goals: 꼭 3개. "~할 수 있어요"로 끝나는 짧은 문장(25자 안).',
    '- acts: 3~5개. minutes 를 모두 더하면 ' + Math.max(5, m.minutes - 10) + '분쯤. steps 는 아이가 바로 따라 할 수 있는 행동 3~5개(한 줄 35자 안). point 는 핵심 한마디(20자 안). tip 은 막힐 때 도움말. memo 는 선생님이 할 말·물어볼 질문·살필 점.',
    '- missions: 꼭 2개. 먼저 끝낸 아이가 하는 도전. 하나는 쉬운 것, 하나는 어려운 것. steps 2~3개이고 마지막은 성공 조건.',
    '- quiz: 꼭 3개. 오늘 배운 것만 물어봐. opts 는 꼭 3개, a 는 정답 번호(0, 1, 2 가운데 하나)이고 자리가 골고루 섞이게. 정답은 하나뿐이어야 해. why 는 까닭 한 줄.',
    '- learned: 꼭 3개. word 는 배운 낱말, text 는 쉬운 풀이.',
  ];
  if (p.prev && ask) t.push('', '아래는 지금 교안이야. 선생님이 고쳐 달라는 곳만 고치고 나머지는 글자 그대로 둬.', '고칠 것: ' + ask, JSON.stringify(p.prev).slice(0, LES_MAX));
  var out = ai_({ contents: [{ role: 'user', parts: [{ text: t.filter(function (x, i) { return x || i > 5; }).join('\n') }] }], generationConfig: { responseMimeType: 'application/json', responseSchema: LES_SCHEMA, temperature: 0.6 } });
  var c; try { c = JSON.parse(out); } catch (e) { throw new Error('AI가 쓰다가 멈췄어요. 한 번 더 눌러 주세요'); }
  return { content: c };
}
function lessonKeys_() { return Object.keys(raw_().getProperties()).filter(function (k) { return k.indexOf(LES) === 0; }); }
function lessonCard_(id) { id = String(id || ''); var c = /^[a-z0-9]{8}$/.test(id) ? rget_(LES + id, null) : null; if (!c) throw new Error('교안을 찾지 못했어요. 지워진 교안일 수 있어요'); return c; }
function lessonPub_(c) { return { id: c.id, title: c.title, meta: c.meta, at: c.at }; }
function lessonCards_() {
  var out = lessonKeys_().map(function (k) { return rget_(k, null); }).filter(Boolean).map(lessonPub_);
  out.sort(function (a, b) { return a.at < b.at ? -1 : a.at > b.at ? 1 : 0; });
  return { list: out };
}
function lessonGet_(p) {
  var c = lessonCard_(p.id), d = JSON.parse(DriveApp.getFileById(c.fileId).getBlob().getDataAsString());
  return { id: c.id, meta: c.meta, content: d.content, topic: d.topic || '' };
}
function lessonSave_(p) {
  var c = p.content, m = lessonMeta_(p.meta), title = c && typeof c === 'object' ? str_(c.title, 30) : '';
  if (!title) throw new Error('교안 제목을 써 주세요');
  var text = JSON.stringify({ content: c, topic: String(p.topic || '').slice(0, 3000) });
  if (text.length > LES_MAX) throw new Error('교안 글이 너무 길어요. 조금 줄여 주세요');
  return withLock_(function () {
    var old = p.id ? lessonCard_(p.id) : null, card;
    if (old) { DriveApp.getFileById(old.fileId).setContent(text); card = old; }
    else {
      if (lessonKeys_().length >= MAX_LESSONS) throw new Error('교안은 ' + MAX_LESSONS + '개까지 넣을 수 있어요. 안 쓰는 교안을 지워 주세요');
      card = { id: newCode_(), at: new Date().toISOString(), fileId: folder_().createFile('교안-' + title.replace(/[\\/:*?"<>|]/g, '') + '.json', text).getId() };
    }
    card.title = title; card.meta = m;
    rset_(LES + card.id, card);
    return { card: lessonPub_(card) };
  });
}
function lessonRemove_(p) {
  return withLock_(function () {
    var c = lessonCard_(p.id);
    try { DriveApp.getFileById(c.fileId).setTrashed(true); } catch (e) { /* 이미 없음 */ }
    raw_().deleteProperty(LES + c.id); return { removed: true };
  });
}

// ---------- 🏠 공개용 홈페이지: 앱 관리 · 문의함 ----------
var ASK = 'hub_ask_', ASK_MAX = 200, ASK_DAY = 50, ASK_DAYS = 90;
var ASK_MAIL = 'blockbitedu@gmail.com';   // 새 문의를 알려 줄 메일(비우면 문의함에만 와요). 처음 한 번 mailTest 를 실행해 메일 권한을 허용해 주세요
function homeSave_(p) {
  var h = p.home || {}, seen = {}, vids = {};
  var apps = (Array.isArray(h.apps) ? h.apps : []).filter(function (a) { return a && /^[a-z0-9-]{1,30}$/.test(String(a.id || '')) && !seen[a.id] && (seen[a.id] = 1); }).slice(0, 60).map(function (a) {
    return { id: String(a.id), on: !!a.on, k: ['math', 'class', 'play'].filter(function (k) { return (Array.isArray(a.k) ? a.k : []).indexOf(k) >= 0; }) };
  });
  if (!apps.length) throw new Error('앱 목록이 비어 있어요');
  Object.keys(h.vids && typeof h.vids === 'object' ? h.vids : {}).slice(0, 400).forEach(function (id) {
    var v = h.vids[id] || {}, o = {}; if (!/^[a-z0-9_]{1,30}$/.test(id)) return;
    if (/^[A-Za-z0-9_-]{11}$/.test(String(v.yt || ''))) o.yt = String(v.yt);
    if (v.off) o.off = true;
    if (o.yt || o.off) vids[id] = o;
  });
  var home = { apps: apps, vids: vids };
  if (JSON.stringify(home).length > 8500) throw new Error('저장할 내용이 너무 많아요');
  return withLock_(function () { rset_('hub_home', home); return { home: home }; });
}
// ---------- 🎡 관리자 앱(에듀랜드·홈페이지의 앱 목록) ----------
// 열쇠나 비밀번호가 없어요. ASK_MAIL 로 번호를 보내고, 그 번호로만 들어가요. 여기서는 앱 목록만 고칠 수 있고 학교·학생 자료에는 닿지 않아요
var ADMIN_ = { admGet: function () { return { home: rget_('hub_home', null), edu: rget_('hub_edu', null) }; }, admEdu: admEdu_, admHome: homeSave_, admOut: function (p) { return withLock_(function () { var t = rget_('adm_tok', {}); delete t[admHash_(p.adminToken)]; rset_('adm_tok', t); return { out: true }; }); } };
var ADM_CODE_MIN = 10, ADM_TRY = 5, ADM_DAY = 20, ADM_HOURS = 12;
function admHash_(v) { return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, 'adm:' + String(v || ''), Utilities.Charset.UTF_8)); }
function admCode_() {
  if (!ASK_MAIL) throw new Error('Code.gs 의 ASK_MAIL 에 메일 주소를 적어 주세요');
  return withLock_(function () {
    var now = new Date().getTime(), c = rget_('adm_code', {}), sent = (c.sent || []).filter(function (t) { return t > now - 86400000; });
    if (sent.length && now - sent[sent.length - 1] < 60000) throw new Error('방금 보냈어요. 1분 뒤에 다시 눌러 주세요');
    if (sent.length >= ADM_DAY) throw new Error('오늘은 번호를 너무 많이 보냈어요. 내일 다시 해 주세요');
    var code = String(parseInt(Utilities.getUuid().replace(/-/g, '').slice(0, 10), 16) % 1000000); while (code.length < 6) code = '0' + code;
    try { MailApp.sendEmail({ to: ASK_MAIL, subject: '[에듀랜드 관리자] 들어가는 번호 ' + code, body: '들어가는 번호: ' + code + '\n\n' + ADM_CODE_MIN + '분 안에 넣어 주세요.\n직접 누르지 않았다면 이 메일을 지우면 돼요. 번호를 다른 사람에게 알려 주지 마세요.' }); } catch (e) { throw new Error('메일을 보내지 못했어요. 편집기에서 mailTest 를 한 번 실행해 주세요'); }
    sent.push(now); rset_('adm_code', { h: admHash_(code), until: now + ADM_CODE_MIN * 60000, left: ADM_TRY, sent: sent }); return { sent: true };
  });
}
function admIn_(p) {
  return withLock_(function () {
    var now = new Date().getTime(), c = rget_('adm_code', {});
    if (!c.h || c.until < now || c.left < 1) throw new Error('번호를 다시 받아 주세요');
    if (admHash_(String(p.code || '').replace(/\D/g, '')) !== c.h) { c.left--; rset_('adm_code', c); throw new Error(c.left ? '번호가 맞지 않아요. ' + c.left + '번 더 넣어 볼 수 있어요' : '번호가 맞지 않아요. 번호를 다시 받아 주세요'); }
    var t = rget_('adm_tok', {}), keep = {}, tok = newTok_() + newTok_(); Object.keys(t).filter(function (k) { return t[k] > now; }).sort(function (a, b) { return t[b] - t[a]; }).slice(0, 4).forEach(function (k) { keep[k] = t[k]; });
    keep[admHash_(tok)] = now + ADM_HOURS * 3600000; rset_('adm_tok', keep); rset_('adm_code', { sent: c.sent }); return { adminToken: tok };
  });
}
function admOk_(tok) { var until = rget_('adm_tok', {})[admHash_(tok)]; if (!tok || !until || until < new Date().getTime()) throw new Error('다시 들어와 주세요'); }
function admEdu_(p) {
  var e = p.edu || {}, seen = {}, list = (Array.isArray(e.list) ? e.list : []).map(String).filter(function (r) { var m = r.match(/^([a-z0-9-]{1,30})\|[a-z]{1,10}\|[012]$/); return m && !seen[m[1]] && (seen[m[1]] = 1); }).slice(0, 260);
  if (!list.length) throw new Error('놀이 목록이 비어 있어요');
  var edu = { open: !!e.open, list: list }; if (JSON.stringify(edu).length > 8500) throw new Error('저장할 내용이 너무 많아요');
  return withLock_(function () { rset_('hub_edu', edu); return { edu: edu }; });
}
function askAll_() {   // 90일이 지난 문의는 읽거나 받을 때 저절로 지워요
  var old = new Date(new Date().getTime() - ASK_DAYS * 86400000).toISOString(), all = raw_().getProperties(), out = [];
  Object.keys(all).forEach(function (k) {
    if (k.indexOf(ASK) !== 0) return;
    var q = null; try { q = JSON.parse(all[k]); } catch (e) { /* 망가진 것 */ }
    if (!q || q.at < old) raw_().deleteProperty(k); else out.push(q);
  });
  return out.sort(function (a, b) { return a.at < b.at ? 1 : -1; });
}
function askSend_(p) {
  var clean = function (v, n) { return String(v == null ? '' : v).replace(/[\u0000-\u0009\u000b-\u001f]/g, '').trim().slice(0, n); };
  var q = { who: clean(p.who, 20), app: clean(p.app, 40), text: clean(p.text, 800), mail: clean(p.mail, 100) };
  if (!q.text) throw new Error('내용을 적어 주세요');
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(q.mail)) throw new Error('답장 받을 메일을 확인해 주세요');
  var out = withLock_(function () {
    var list = askAll_(), day = new Date(new Date().getTime() - 86400000).toISOString();
    if (list.some(function (x) { return x.mail === q.mail && x.text === q.text; })) return { got: true, again: true };   // 두 번 눌러도 하나만
    if (list.length >= ASK_MAX || list.filter(function (x) { return x.at > day; }).length >= ASK_DAY) throw new Error('지금은 문의가 많아요. 내일 다시 보내 주세요');
    q.id = newCode_(); q.at = new Date().toISOString(); q.done = false; rset_(ASK + q.id, q); return { got: true };
  });
  if (!out.again) askMail_(q);
  return { got: true };
}
// 문의함에 넣은 다음 메일로도 알려요. 메일이 안 가도 문의함에는 남아요. 메일에서 「답장」을 누르면 보낸 분에게 가요
function askMail_(q) {
  if (!ASK_MAIL) return;
  try { MailApp.sendEmail({ to: ASK_MAIL, replyTo: q.mail, subject: '[홈페이지 문의] ' + (q.app || '앱') + ' · ' + q.who, body: q.text + '\n\n보낸 분: ' + q.who + '\n궁금한 앱: ' + q.app + '\n답장 받을 메일: ' + q.mail + '\n\n답장이 끝나면 이 메일과 교실 관리의 문의함에서 지워 주세요(늦어도 90일 안).' }); } catch (e) { /* 문의함에는 있어요 */ }
}
// 편집기에서 한 번 실행: 메일 권한 허용 + 시험 메일
function mailTest() { MailApp.sendEmail(ASK_MAIL, '[시험] 홈페이지 문의 메일', '이 메일이 보이면 문의가 이 메일함으로 와요.'); }
function askOne_(id) { var q = /^[a-z0-9]{8}$/.test(String(id || '')) ? rget_(ASK + id, null) : null; if (!q) throw new Error('문의를 찾지 못했어요'); return q; }
function askList_() { return { list: askAll_() }; }
function askMark_(p) { return withLock_(function () { var q = askOne_(p.id); q.done = !!p.done; rset_(ASK + q.id, q); return { ask: q }; }); }
function askRemove_(p) { return withLock_(function () { var q = askOne_(p.id); raw_().deleteProperty(ASK + q.id); return { removed: true }; }); }
