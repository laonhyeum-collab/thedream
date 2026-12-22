/**
 * 엔트리 게임 놀이마당 — 우리 반 저장소 (Google Apps Script 웹 앱)
 *
 * - 작품(.ent 파일)은 선생님 드라이브의 「엔트리 놀이마당 작품」 폴더에 저장해요.
 * - 작품 목록·👍 수는 스크립트 속성에, 지금 들어온 친구들(함께 보기)은 캐시에만 잠깐 둬요.
 * - 학생 이름·로그인·개인정보는 받지 않아요. 별명은 기기에서 자동으로 정해진 「주황 여우 7」 같은 것만 와요.
 * - 저장소 하나에 여러 반: 선생님 화면 「반 추가」로 반을 더해요. 반마다 계정·작품·👍·별명·꾸미기·함께 보기가 따로예요(다른 반은 안 보여요).
 *   첫 번째 반(CLASS_CODE)은 예전 그대로의 저장 이름을 써서 계정·작품이 그대로 남고, 더한 반은 저장 이름 앞에 「c:반코드:」가 붙어요.
 * 설치 방법은 backend/README.md 를 보세요.
 *
 * ▼ 선생님이 바꾸는 곳 (영문·숫자로, 서로 다르게)
 */
var CLASS_CODE = 'CHANGE-ME-CLASS';     // 첫 번째 반 코드 (학생 링크에 들어가요). 다른 반은 선생님 화면 「반 추가」로
var TEACHER_KEY = 'CHANGE-ME-TEACHER';  // 선생님 화면(작품 올리기) 전용 열쇠 — 학생에게 알려 주면 안 돼요

var FOLDER_NAME = '엔트리 놀이마당 작품';
var MAX_BOOTHS = 40;   // 작품 수(번호 = 보여 주는 순서)
var HALL_IDS = ['adventure', 'quiz', 'coding', 'create'];   // 게임관(비우면 자동으로 골고루)
var MAX_FILE = 20 * 1024 * 1024;   // 작품 하나 최대 20MB
var PRESENCE_KEY = 'pg_presence';
var PRESENCE_TTL = 20000;
var PRESENCE_MAX = 60;
var MAX_ACCOUNTS = 60;   // 아이들 계정 수
// 비밀번호를 여러 번 틀려도 잠그지 않아요(선생님 요청 2026-12-17: 아이들이 자주 틀려요)
var MAX_CLASSES = 10;   // 저장소 하나에 넣을 반 수
var CLASSES_KEY = 'pg_classes';   // 더한 반 목록 [{code}] — 반에 속하지 않은 저장소 전체 값
var CUR_ = null;   // 이번 요청의 반 { code, first }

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

function route_(p) {
  var a = String(p.action || '');
  if (CLASS_CODE.indexOf('CHANGE-ME') === 0 || TEACHER_KEY.indexOf('CHANGE-ME') === 0) throw new Error('선생님이 Code.gs 의 CLASS_CODE·TEACHER_KEY 를 아직 정하지 않았어요');
  CUR_ = classOf_(p.classCode);
  if (!CUR_) throw new Error('반 코드가 맞지 않아요');
  if (a === 'ping') return { time: new Date().toISOString(), className: className_(), subject: subject_() };
  var teacher = { upload: upload_, setLink: setLink_, edit: edit_, remove: remove_, checkKey: function () { return {}; },
    accounts: accounts_, createAccounts: createAccounts_, resetPin: resetPin_, removeAccount: removeAccount_, setFestival: setFestival_, setClassName: setClassName_, setSubject: setSubject_, classes: classes_, addClass: addClass_, teacherThumb: function (q) { return saveThumb_(q, true); },
    lessonList: lessonList_, lessonPick: lessonPick_, lessonView: lessonView_, roomState: roomState_, roomCmd: roomCmd_, roomReports: function () { return { reports: readJson_('pg_room_reports', []) }; },
    noteSend: noteSend_, noteList: noteList_, noteDelete: noteDelete_,
    subList: subList_, subMark: subMark_, subRemove: subRemove_,
    mkAll: function () { return { list: mkRead_('') }; }, mkHide: mkHide_ };
  if (teacher[a]) {
    if (String(p.teacherKey || '') !== TEACHER_KEY) throw new Error('선생님 열쇠가 맞지 않아요');
    return teacher[a](p);
  }
  if (a === 'login') return login_(p);
  if (a === 'subShelf') return subShelf_(p);   // 통과한 작품 목록: 반 코드만 있으면(폰에서 로그인 없이 받기)
  if (a === 'subApp') return subApp_(p);       // 앱 발명: 앱 파일 받기 — 통과한 앱은 누구나, 아직이면 만든 아이·선생님만
  if (a === 'lessonBank' && p.teacherKey && String(p.teacherKey) === TEACHER_KEY) return lessonBank_();
  // 선생님 화면 ④ 목록
  if (a === 'works' && p.teacherKey && String(p.teacherKey) === TEACHER_KEY) return { works: works_(), top: top_(), festival: festival_(), className: className_(), subject: subject_() };
  // 여기부터는 선생님이 만든 계정으로 로그인한 아이만
  var me = student_(p);
  if (a === 'me') return { loginId: me.id, look: lookOf_(me.id), nick: nickOf_(me.id) };
  if (a === 'saveNick') return saveNick_(p, me);
  if (a === 'saveLook') return saveLook_(p, me);
  if (a === 'saveThumb') return saveThumb_(p, false);
  if (a === 'works') return { works: works_(), top: top_(), festival: festival_() };
  if (a === 'work') return work_(p);
  if (a === 'presence') return presence_(p, me);
  if (a === 'like') return like_(p, me);
  if (a === 'kvLoad') return kvLoad_(me);
  if (a === 'kvSet') return kvSet_(p, me);
  if (a === 'kvShare') return kvShare_(p, me);
  if (a === 'lessonBank') return lessonBank_();
  if (a === 'roomPoll') return roomPoll_(p, me);
  if (a === 'roomAnswer') return roomAnswer_(p, me);
  if (a === 'roomCheer') return roomCheer_(p, me);
  if (a === 'noteRead') return noteRead_(p, me);
  if (a === 'subSubmit') return subSubmit_(p, me);
  if (a === 'subMine') return subMine_(p, me);
  if (a === 'appCheer') return appCheer_(p, me);
  if (a === 'mkList') return { list: mkRead_(me.id) };
  if (a === 'mkPut') return mkPut_(p, me);
  if (a === 'mkDel') return mkDel_(p, me);
  if (a === 'mkLike') return mkLike_(p, me);
  throw new Error('모르는 요청이에요: ' + a);
}

// ⭐ 배움섬 기록(별·쿠키·겨울 놀이·꾸미기·시상대 …): 아이 계정에 저장 — 어느 기기로 들어와도 이어져요
// 내 것: 키 안에 내 아이디가 있는 것만(예 stars.magok01, winter.done.magok01.2026-12-08)
// 반이 같이 보는 것: 아래 목록의 키에 한 사람당 한 칸(키@아이디) — 서로 덮어쓰지 않아요
var KV_SHARED_ = /^(podium\.(race|treasure)\.\d{4}-\d{2}-\d{2}|winter\.(snowmen|fireworks|giftwall))$/;
var KV_DATE_ = /\d{4}-\d{2}-\d{2}/;
function kvKey_(k) { k = String(k || ''); if (!/^[A-Za-z0-9가-힣_.-]{1,90}$/.test(k)) throw new Error('기록 이름이 올바르지 않아요'); return k; }
function kvVal_(v) { v = String(v == null ? '' : v); if (v.length > 8000) throw new Error('기록이 너무 커요'); try { JSON.parse(v); } catch (e) { throw new Error('기록이 올바르지 않아요'); } return v; }
function kvOld_(k) { var m = KV_DATE_.exec(k); return !!m && m[0] !== today_(); }
function kvMine_(k, id) { return k.split('.').indexOf(id) >= 0; }
function kvLoad_(me) {
  var all = props_().getProperties(), mine = {}, shared = {}, old = [];
  Object.keys(all).forEach(function (pk) {
    if (pk.indexOf('kv_') !== 0) return;
    var k = pk.slice(3), at = k.lastIndexOf('@');
    if (kvOld_(k)) { old.push(pk); return; }
    if (at > 0) { var lk = k.slice(0, at); try { (shared[lk] = shared[lk] || []).push(JSON.parse(all[pk])); } catch (e) { /* 건너뛰어요 */ } }
    else if (kvMine_(k, me.id)) mine[k] = all[pk];
  });
  old.slice(0, 50).forEach(function (pk) { props_().deleteProperty(pk); });   // 지난 날 기록은 조금씩 치워요
  return { mine: mine, shared: shared, today: today_() };
}
function kvSet_(p, me) {
  var k = kvKey_(p.key);
  if (!kvMine_(k, me.id)) throw new Error('내 기록만 저장할 수 있어요');
  if (kvOld_(k)) return { saved: false };
  if (p.value == null) props_().deleteProperty('kv_' + k); else props_().setProperty('kv_' + k, kvVal_(p.value));
  return { saved: true };
}
function kvShare_(p, me) {
  var k = kvKey_(p.key);
  if (!KV_SHARED_.test(k)) throw new Error('반 기록 이름이 올바르지 않아요');
  if (kvOld_(k)) return { saved: false };
  props_().setProperty('kv_' + k + '@' + me.id, kvVal_(p.value));
  return { saved: true };
}

// 🏫 우리 반 이름: 선생님이 정해요(예: 마곡초 5학년 3반). 배움섬 로그인 화면·제목·시상대에 나와요
function className_() { return props_().getProperty('className') || ''; }
function setClassName_(p) {
  var v = String(p.name || '').replace(/[<>]/g, '').trim().slice(0, 20);
  if (v) props_().setProperty('className', v); else props_().deleteProperty('className');
  return { className: v };
}

// 📚 이 반 수업 과목(예: coding, itq-ppt): 배움섬 게이트는 이 과목 문제만 내요. 비우면 코딩
function subject_() { return props_().getProperty('subject') || ''; }
function cleanSubject_(v) { v = String(v || '').trim(); if (v && !/^[a-z0-9-]{1,20}$/.test(v)) throw new Error('과목이 올바르지 않아요'); return v; }
function setSubject_(p) {
  var v = cleanSubject_(p.subject);
  if (v) props_().setProperty('subject', v); else props_().deleteProperty('subject');
  return { subject: v };
}

// 🏷 내 별명: 아이 계정에 저장(어느 기기에서도 같은 별명). 비우면 아이디로 보여요. 반에서 겹치면 안 돼요
function nickOf_(id) { return props_().getProperty('pg_nick_' + id) || ''; }
function saveNick_(p, me) {
  var v = String(p.nick || '').replace(/\s+/g, ' ').trim();
  if (v && !/^[A-Za-z0-9가-힣 ]{1,8}$/.test(v)) throw new Error('별명은 한글·영문·숫자로 8자까지 써요');
  return withLock_(function () {
    var all = props_().getProperties();
    if (v) Object.keys(all).forEach(function (k) {
      if (k.indexOf('pg_nick_') === 0 && k !== 'pg_nick_' + me.id && all[k] === v) throw new Error('친구가 이미 쓰는 별명이에요. 다른 별명을 써요');
    });
    if (v) props_().setProperty('pg_nick_' + me.id, v); else props_().deleteProperty('pg_nick_' + me.id);
    return { nick: v };
  });
}

// 🖼 게임 선택 카드 그림: 작품 첫 화면(시작 화면)을 작게 찍은 것. 선생님이 올릴 때 찍고, 없으면 처음 연 아이가 찍어요
function saveThumb_(p, force) {
  var id = String(p.id || ''), data = String(p.data || '');
  if (!find_(id)) throw new Error('작품을 찾지 못했어요');
  if (!/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(data) || data.length > 8500) throw new Error('그림이 올바르지 않아요');
  if (!force && props_().getProperty('pg_thumb_' + id)) return { saved: false };
  props_().setProperty('pg_thumb_' + id, data);
  return { saved: true };
}

// 🎨 내 캐릭터 꾸미기: 아이 계정에 저장(어느 기기에서 들어와도 같은 모습). 값 예) 'orange:labca'
function lookOf_(id) { return props_().getProperty('pg_look_' + id) || ''; }
function saveLook_(p, me) {
  var v = String(p.look || '');
  if (!/^[a-z]{1,12}:l[a-j]{4}$/.test(v)) throw new Error('캐릭터 값이 올바르지 않아요');
  props_().setProperty('pg_look_' + me.id, v);
  return { look: v };
}

// 🎪 축제 무대: 선생님이 열면 아이들 월드에서 불이 켜지고 들어갈 수 있어요(오늘 하루만)
function festival_() { return props_().getProperty('festival') === today_(); }
function setFestival_(p) { if (String(p.on) === 'true' || p.on === true) props_().setProperty('festival', today_()); else props_().deleteProperty('festival'); return { festival: festival_() }; }

// ---------- 🏫 여러 반: 반 코드로 저장 이름을 나눠요 ----------
function rawProps_() { return PropertiesService.getScriptProperties(); }
function extraClasses_() { try { return JSON.parse(rawProps_().getProperty(CLASSES_KEY) || '[]') || []; } catch (e) { return []; } }
function classOf_(code) {
  code = String(code || '');
  if (!code) return null;
  if (code === CLASS_CODE) return { code: code, first: true };
  var hit = extraClasses_().filter(function (c) { return c.code === code; })[0];
  return hit ? { code: code, first: false } : null;
}
function prefixOf_(cls) { return cls.first ? '' : 'c:' + cls.code + ':'; }
// 반 하나만 보이는 저장 창구: 같은 이름(pg_works 등)을 써도 반마다 따로 저장돼요
function props_() {
  var raw = rawProps_(), pre = prefixOf_(CUR_);
  return {
    getProperty: function (k) { return raw.getProperty(pre + k); },
    setProperty: function (k, v) { return raw.setProperty(pre + k, v); },
    deleteProperty: function (k) { return raw.deleteProperty(pre + k); },
    getProperties: function () {
      var all = raw.getProperties(), out = {};
      Object.keys(all).forEach(function (k) {
        if (pre) { if (k.indexOf(pre) === 0) out[k.slice(pre.length)] = all[k]; }
        else if (k.indexOf('c:') !== 0 && k !== CLASSES_KEY) out[k] = all[k];
      });
      return out;
    },
  };
}
function classes_() {
  var keep = CUR_, out = [];
  [{ code: CLASS_CODE, first: true }].concat(extraClasses_().map(function (c) { return { code: c.code, first: false }; })).forEach(function (c) {
    CUR_ = c;
    out.push({ code: c.code, name: className_(), subject: subject_(), first: c.first, accounts: accList_().length, works: list_().length });
  });
  CUR_ = keep;
  return { classes: out };
}
function addClass_(p) {
  var code = String(p.newCode || '').trim(), name = String(p.name || '').replace(/[<>]/g, '').trim().slice(0, 20), subject = cleanSubject_(p.subject);
  if (!/^[A-Za-z0-9-]{3,20}$/.test(code)) throw new Error('반 코드는 영문·숫자·- 로 3~20자예요');
  if (code.indexOf('CHANGE-ME') === 0) throw new Error('다른 반 코드를 써 주세요');
  return withLock_(function () {
    var list = extraClasses_();
    if (classOf_(code)) throw new Error('이미 있는 반 코드예요');
    if (list.length + 1 >= MAX_CLASSES) throw new Error('반은 ' + MAX_CLASSES + '개까지예요');
    list.push({ code: code, at: new Date().toISOString() });
    rawProps_().setProperty(CLASSES_KEY, JSON.stringify(list));
    var keep = CUR_; CUR_ = { code: code, first: false };
    if (name) props_().setProperty('className', name);
    if (subject) props_().setProperty('subject', subject);
    CUR_ = keep;
    return classes_();
  });
}

var str_ = function (v, n) { return String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, '').slice(0, n); };
function readJson_(key, dflt) { try { return JSON.parse(props_().getProperty(key) || '') || dflt; } catch (e) { return dflt; } }
function writeJson_(key, v) { props_().setProperty(key, JSON.stringify(v)); }
function withLock_(fn) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(8000)) throw new Error('잠시 붐벼요. 조금 뒤 다시 해 주세요');
  try { return fn(); } finally { lock.releaseLock(); }
}
function folder_() {
  var name = CUR_.first ? FOLDER_NAME : FOLDER_NAME + ' (' + CUR_.code + ')';   // 반마다 폴더 따로
  var it = DriveApp.getFoldersByName(name);
  return it.hasNext() ? it.next() : DriveApp.createFolder(name);
}
function today_() { return Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd'); }

// ---------- 작품 목록 ----------
// works = [{ id, no(1~16), title, kind:'file'|'link', link, fileId, size, at }]
function list_() { return readJson_('pg_works', []); }
function works_() {
  var day = today_();
  return list_().map(function (w) {
    var l = readJson_('pg_like_' + w.id, { s: [], d: day, t: 0 });
    return { id: w.id, no: w.no, title: w.title, hall: w.hall || '', kind: w.kind, link: w.kind === 'link' ? w.link : '', size: w.size || 0, likes: l.s.length, today: l.d === day ? l.t : 0, thumb: props_().getProperty('pg_thumb_' + w.id) || '' };
  }).sort(function (a, b) { return a.no - b.no; });
}
function top_() {
  return works_().filter(function (w) { return w.today > 0; })
    .sort(function (a, b) { return b.today - a.today || a.no - b.no; }).slice(0, 3)
    .map(function (w) { return { id: w.id, no: w.no, title: w.title, today: w.today }; });
}
function find_(id) { var all = list_(); for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i]; return null; }
function newId_() { return 'w' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36); }
function cleanHall_(h) { h = String(h || ''); return HALL_IDS.indexOf(h) >= 0 ? h : ''; }
function cleanNo_(no) { var n = Math.floor(Number(no)); if (!(n >= 1 && n <= MAX_BOOTHS)) throw new Error('번호는 1~' + MAX_BOOTHS + ' 사이로 정해 주세요'); return n; }

// 같은 번호에 이미 작품이 있으면 바꿔 걸어요(예전 파일은 휴지통으로)
function put_(entry) {
  return withLock_(function () {
    var all = list_();
    var keep = [];
    all.forEach(function (w) {
      if (w.no === entry.no) { if (w.fileId) { try { DriveApp.getFileById(w.fileId).setTrashed(true); } catch (e) { /* 이미 없음 */ } } props_().deleteProperty('pg_like_' + w.id); props_().deleteProperty('pg_thumb_' + w.id); }
      else keep.push(w);
    });
    keep.push(entry);
    writeJson_('pg_works', keep);
    return { work: { id: entry.id, no: entry.no, title: entry.title, kind: entry.kind } };
  });
}
function upload_(p) {
  var no = cleanNo_(p.no);
  var title = str_(p.title, 40) || (no + '번 마당');
  var b64 = String(p.data || '');
  if (!b64) throw new Error('파일 내용이 없어요');
  var bytes = Utilities.base64Decode(b64);
  if (bytes.length > MAX_FILE) throw new Error('작품 파일이 너무 커요(20MB까지)');
  var file = folder_().createFile(Utilities.newBlob(bytes, 'application/octet-stream', no + '_' + title.replace(/[\\/:*?"<>|]/g, '') + '.ent'));
  return put_({ id: newId_(), no: no, title: title, hall: cleanHall_(p.hall), kind: 'file', link: '', fileId: file.getId(), size: bytes.length, at: new Date().toISOString() });
}
function setLink_(p) {
  var no = cleanNo_(p.no);
  var link = String(p.link || '').trim();
  if (!/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}(\/|$)/i.test(link)) throw new Error('작품 주소(https://…)를 붙여 넣어 주세요 — 엔트리·스크래치 공유 링크나 학생 앱 주소');
  return put_({ id: newId_(), no: no, title: str_(p.title, 40) || (no + '번 작품'), hall: cleanHall_(p.hall), kind: 'link', link: link.slice(0, 300), fileId: '', size: 0, at: new Date().toISOString() });
}
function edit_(p) {
  return withLock_(function () {
    var all = list_();
    var w = null; all.forEach(function (x) { if (x.id === p.id) w = x; });
    if (!w) throw new Error('작품을 찾지 못했어요');
    if (p.title != null) w.title = str_(p.title, 40) || w.title;
    if (p.hall != null) w.hall = cleanHall_(p.hall);
    if (p.no != null) {
      var no = cleanNo_(p.no);
      all.forEach(function (x) { if (x !== w && x.no === no) x.no = w.no; });   // 자리 맞바꾸기
      w.no = no;
    }
    writeJson_('pg_works', all);
    return {};
  });
}
function remove_(p) {
  return withLock_(function () {
    var all = list_(), keep = [];
    all.forEach(function (w) {
      if (w.id === p.id) { if (w.fileId) { try { DriveApp.getFileById(w.fileId).setTrashed(true); } catch (e) { /* 없음 */ } } props_().deleteProperty('pg_like_' + w.id); props_().deleteProperty('pg_thumb_' + w.id); }
      else keep.push(w);
    });
    writeJson_('pg_works', keep);
    return {};
  });
}
function work_(p) {
  var w = find_(String(p.id || ''));
  if (!w) throw new Error('작품을 찾지 못했어요');
  if (w.kind === 'link') return { kind: 'link', link: w.link, title: w.title };
  var blob = DriveApp.getFileById(w.fileId).getBlob();
  return { kind: 'file', title: w.title, data: Utilities.base64Encode(blob.getBytes()) };
}

// ---------- 📖 이번 주 수업: 드라이브 「배움섬 교안」/<과목 폴더>/ 의 문제 파일(.json)을 반마다 골라요 ----------
// 선생님이 고른 수업만 그 반에 하나씩 쌓여요(다른 반은 그대로). 배움섬 게이트·오늘의 수업·배움광장이 이 문제를 써요.
var LESSON_ROOT = '배움섬 교안';
var LESSON_DIRS = { '': '코딩', coding: '코딩', lego: '레고', itq: 'ITQ', ppt: '파워포인트', vibe: '바이브코딩', etc: '기타' };
var LESSON_MAX = 40;
function lessonDir_() {
  var name = LESSON_DIRS[subject_()]; if (!name) return null;
  var roots = DriveApp.getFoldersByName(LESSON_ROOT);
  while (roots.hasNext()) { var sub = roots.next().getFoldersByName(name); if (sub.hasNext()) return sub.next(); }
  return null;
}
function lessonRead_(id) {
  var cache = CacheService.getScriptCache(), ck = 'lsn_' + id, hit = cache.get(ck);
  if (hit) return JSON.parse(hit);
  var txt = DriveApp.getFileById(id).getBlob().getDataAsString('UTF-8'), d = JSON.parse(txt);
  if (!d || !Array.isArray(d.questions)) throw new Error('문제 파일이 올바르지 않아요');
  var out = { title: String(d.title || '').slice(0, 40), questions: d.questions.slice(0, 30) }, s = JSON.stringify(out);
  if (s.length < 90000) cache.put(ck, s, 1800);
  return out;
}
function lessonPicked_() { var sub = subject_() || 'coding'; return readJson_('pg_lessons', []).filter(function (l) { return (l.subject || 'coding') === sub; }); }
function lessonList_() {
  var dir = lessonDir_(), out = [];
  if (dir) {
    var fs = dir.getFiles();
    while (fs.hasNext()) {
      var f = fs.next(); if (!/\.json$/i.test(f.getName())) continue;
      try { var d = lessonRead_(f.getId()); out.push({ id: f.getId(), name: f.getName(), title: d.title, n: d.questions.length }); } catch (e) { /* 읽을 수 없는 파일은 건너뛰어요 */ }
    }
  }
  out.sort(function (a, b) { return a.name.localeCompare(b.name, 'ko', { numeric: true }); });
  return { lessons: out, picked: lessonPicked_(), folder: LESSON_ROOT + ' / ' + (LESSON_DIRS[subject_()] || '?'), found: !!dir };
}
function lessonPick_(p) {
  var id = String(p.id || '').replace(/[^A-Za-z0-9_-]/g, ''), sub = subject_() || 'coding';
  return withLock_(function () {
    var all = readJson_('pg_lessons', []).filter(function (l) { return l.id !== id; });
    if (p.on !== false) {
      if (!lessonList_().lessons.some(function (l) { return l.id === id; })) throw new Error('이 반 과목 폴더에 없는 수업이에요');
      if (all.length >= LESSON_MAX) all.shift();
      all.push({ id: id, title: lessonRead_(id).title, subject: sub, at: today_() });
    }
    writeJson_('pg_lessons', all);
    return { picked: lessonPicked_() };
  });
}
// 선생님 미리 보기: 이 반 과목 폴더에 있는 파일만
function lessonView_(p) {
  var id = String(p.id || '').replace(/[^A-Za-z0-9_-]/g, '');
  if (!lessonList_().lessons.some(function (l) { return l.id === id; })) throw new Error('이 반 과목 폴더에 없는 수업이에요');
  return lessonRead_(id);
}
function lessonBank_() {
  var out = [];
  lessonPicked_().forEach(function (l) { try { var d = lessonRead_(l.id); out.push({ id: l.id, title: d.title, questions: d.questions }); } catch (e) { /* 지워진 파일은 건너뛰어요 */ } });
  return { lessons: out, subject: subject_() || 'coding' };
}

// ---------- 📮 제출함: 어느 과목이든 같은 틀 (수업 이름 lesson 마다, 아이 한 명에 한 칸) ----------
// kind: game(게임 공방 게임 정보) · link(만든 앱·작품 주소) · text(글). 파일·사진은 나중에 같은 틀로 더해요.
// 아이가 다시 내면 「기다림」으로 돌아가요. 선생님이 ✅ 통과시킨 것만 subShelf 로 반 아이들에게 보여요.
var SUB_KINDS = ['game', 'book', 'link', 'text', 'app'];
var SUB_MAX_DATA = 6000;
var SUB_MAX_APP = 200000;   // 앱 발명: 아이가 만든 HTML 한 파일(글자 수). 스크립트 속성에 안 들어가서 드라이브 폴더에 파일로 둬요
function subLesson_(v) { v = String(v || ''); if (!/^[a-z0-9-]{1,20}$/.test(v)) throw new Error('수업 이름이 올바르지 않아요'); return v; }
function subKey_(lesson, id) { return 'sub_' + lesson + '_' + id; }
function subAll_(lesson) {
  var pre = 'sub_' + lesson + '_', all = props_().getProperties(), out = [];
  Object.keys(all).forEach(function (k) { if (k.indexOf(pre) === 0) { try { out.push(JSON.parse(all[k])); } catch (e) { /* 깨진 칸은 건너뛰어요 */ } } });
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
    var s = { lesson: lesson, id: me.id, kind: kind, title: str_(p.title, 30).trim() || '내 작품', data: data, state: 'wait', msg: '', at: new Date().toISOString() };
    writeJson_(subKey_(lesson, me.id), s);
    return { sub: s };
  });
}
function subMine_(p, me) { return { sub: readJson_(subKey_(subLesson_(p.lesson), me.id), null) }; }
function subShelf_(p) {
  var lesson = subLesson_(p.lesson);
  return { list: subAll_(lesson).filter(function (s) { return s.state === 'ok'; }).map(function (s) {
    var o = { title: s.title, kind: s.kind, data: s.data, at: s.okAt || s.at };
    if (s.kind === 'app') o.cheer = cheerCount_(lesson, appFile_(s));
    return o;
  }) };
}

// 💡 앱 발명(5~6학년): 앱 HTML은 반 폴더에 아이마다 파일 하나(다시 내면 같은 파일을 새 내용으로 바꿔요)
function appFile_(s) { try { return JSON.parse(s.data).f || ''; } catch (e) { return ''; } }
function appSave_(lesson, me, data, html) {
  html = String(html == null ? '' : html);
  if (!html.trim()) throw new Error('앱 코드가 비어 있어요');
  if (html.length > SUB_MAX_APP) throw new Error('앱 코드가 너무 길어요(20만 글자까지)');
  var d = JSON.parse(data), old = readJson_(subKey_(lesson, me.id), null), file = null, fid = old && old.kind === 'app' ? appFile_(old) : '';
  if (fid) { try { file = DriveApp.getFileById(fid); file.setContent(html); } catch (e) { file = null; } }
  if (!file) file = folder_().createFile('app_' + lesson + '_' + me.id + '.html', html, 'text/plain');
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
// 칭찬 스티커: 아이 한 명이 앱 하나에 스티커 종류마다 한 번(글은 받지 않아요). 내 앱에는 못 붙여요
var CHEERS = ['idea', 'fun', 'pretty', 'fix'];
function cheerKey_(lesson, f) { return 'cheer_' + lesson + '_' + f; }
function cheerCount_(lesson, f) {
  var c = f ? readJson_(cheerKey_(lesson, f), {}) : {}, out = {};
  CHEERS.forEach(function (k) { out[k] = (c[k] || []).length; });
  return out;
}
function appCheer_(p, me) {
  var lesson = subLesson_(p.lesson), f = String(p.f || ''), k = String(p.cheer || ''), hit = null;
  if (CHEERS.indexOf(k) < 0) throw new Error('스티커가 올바르지 않아요');
  subAll_(lesson).forEach(function (s) { if (s.kind === 'app' && s.state === 'ok' && appFile_(s) === f) hit = s; });
  if (!hit) throw new Error('앱을 찾지 못했어요');
  if (hit.id === me.id) throw new Error('내 앱에는 스티커를 붙일 수 없어요');
  return withLock_(function () {
    var c = readJson_(cheerKey_(lesson, f), {});
    c[k] = c[k] || [];
    if (c[k].indexOf(me.id) < 0) c[k].push(me.id);
    writeJson_(cheerKey_(lesson, f), c);
    return { cheer: cheerCount_(lesson, f) };
  });
}
function subList_(p) {
  var lesson = subLesson_(p.lesson);
  return { lesson: lesson, list: subAll_(lesson).map(function (s) { s.nick = nickOf_(s.id); return s; }) };
}
function subMark_(p) {
  var lesson = subLesson_(p.lesson), id = normId_(p.loginId), state = String(p.state || '');
  if (['ok', 'back', 'wait'].indexOf(state) < 0) throw new Error('상태가 올바르지 않아요');
  return withLock_(function () {
    var s = readJson_(subKey_(lesson, id), null); if (!s) throw new Error('낸 작품을 찾지 못했어요');
    s.state = state; s.msg = str_(p.msg, 80).trim(); if (state === 'ok') s.okAt = new Date().toISOString();
    writeJson_(subKey_(lesson, id), s);
    return { sub: s };
  });
}
function subRemove_(p) {
  var lesson = subLesson_(p.lesson), id = normId_(p.loginId);
  return withLock_(function () { props_().deleteProperty(subKey_(lesson, id)); return { removed: id }; });
}

// ---------- 👍 재미있어요: 아이 한 명이 작품 하나에 한 번 ----------
function like_(p, me) {
  var id = String(p.id || ''), sid = 'id:' + me.id;   // 아이 한 명이 작품 하나에 한 번
  if (!find_(id)) throw new Error('작품을 찾지 못했어요');
  return withLock_(function () {
    var day = today_(), key = 'pg_like_' + id;
    var l = readJson_(key, { s: [], d: day, t: 0 });
    if (l.d !== day) { l.d = day; l.t = 0; }
    var already = l.s.indexOf(sid) >= 0;
    if (!already) { l.s.push(sid); if (l.s.length > 300) l.s = l.s.slice(-300); l.t++; writeJson_(key, l); }
    return { already: already, likes: l.s.length, top: top_() };
  });
}

// ---------- 🕹️ 우리 반 오락실: 아이가 주문서로 만든 게임(games/island-maker) ----------
// 게임 하나 = 속성 하나(mk_아이디_1~3), 👍는 따로(mkl_…). 우리 반만 보이고 댓글은 없어요.
var MK_MAX = 3;   // 아이 한 명이 걸 수 있는 게임 수
var MK_ID_ = /^mk_([^_]+)_([1-3])$/;
function mkErase_(gid) { props_().deleteProperty(gid); props_().deleteProperty('mkl_' + gid); }
function mkRead_(myId) {
  var all = props_().getProperties(), day = today_(), out = [];
  Object.keys(all).forEach(function (k) {
    var m = MK_ID_.exec(k); if (!m) return;
    var g, l; try { g = JSON.parse(all[k]); } catch (e) { return; }
    try { l = JSON.parse(all['mkl_' + k] || ''); } catch (e) { l = { s: [] }; }
    out.push({ id: k, by: all['pg_nick_' + m[1]] || m[1], title: g.t, data: g.d, at: g.at, likes: l.s.length, today: l.d === day ? l.t : 0, mine: m[1] === myId, liked: l.s.indexOf(myId) >= 0 });
  });
  return out;
}
function mkPut_(p, me) {
  var title = str_(p.title, 16).trim(), data = String(p.data || ''), g = null;
  if (!title) throw new Error('게임 이름을 써 주세요');
  if (data.length > 5000) throw new Error('게임이 너무 커요. 주인공 그림을 조금 줄여 주세요');
  try { g = JSON.parse(data); } catch (e) { g = null; }
  if (!g || typeof g !== 'object' || Array.isArray(g)) throw new Error('게임이 올바르지 않아요');
  return withLock_(function () {
    var gid = String(p.id || ''), m = MK_ID_.exec(gid);
    if (!m || m[1] !== me.id || !props_().getProperty(gid)) {   // 새로 걸기: 빈자리 찾기
      gid = '';
      for (var n = 1; n <= MK_MAX && !gid; n++) if (!props_().getProperty('mk_' + me.id + '_' + n)) gid = 'mk_' + me.id + '_' + n;
      if (!gid) throw new Error('게임은 ' + MK_MAX + '개까지 걸 수 있어요. 「내 게임」에서 하나를 내리고 다시 걸어 주세요');
    }
    try { writeJson_(gid, { t: title, d: data, at: new Date().toISOString() }); }
    catch (e) { throw new Error('오락실이 꽉 찼어요. 선생님께 말해 주세요'); }
    return { id: gid };
  });
}
function mkDel_(p, me) {
  var gid = String(p.id || ''), m = MK_ID_.exec(gid);
  if (!m || m[1] !== me.id) throw new Error('내 게임만 내릴 수 있어요');
  return withLock_(function () { mkErase_(gid); return { id: gid }; });
}
function mkHide_(p) {
  var gid = String(p.id || '');
  if (!MK_ID_.test(gid)) throw new Error('게임을 찾지 못했어요');
  return withLock_(function () { mkErase_(gid); return { id: gid }; });
}
function mkLike_(p, me) {
  var gid = String(p.id || ''), m = MK_ID_.exec(gid);
  if (!m || !props_().getProperty(gid)) throw new Error('이 게임은 내려갔어요');
  if (m[1] === me.id) throw new Error('내 게임에는 누를 수 없어요');
  return withLock_(function () {
    var day = today_(), l = readJson_('mkl_' + gid, { s: [], d: day, t: 0 });
    if (l.d !== day) { l.d = day; l.t = 0; }
    var already = l.s.indexOf(me.id) >= 0;
    if (!already) { l.s.push(me.id); l.t++; writeJson_('mkl_' + gid, l); }
    return { already: already, likes: l.s.length };
  });
}

// ---------- 함께 보기: 지금 놀이마당에 들어와 있는 친구들 ----------
// 몇 초마다 「내 위치·동물·별명·들어간 마당 번호」를 보내면, 최근 20초 안에 보낸 다른 친구들을 돌려줘요.
function presence_(p, me) {
  var sid = str_(p.sid, 40).replace(/[^A-Za-z0-9_-]/g, '');
  if (!sid) throw new Error('기기 구분 값이 없어요');
  var cache = CacheService.getScriptCache(), pkey = prefixOf_(CUR_) + PRESENCE_KEY;   // 함께 보기도 반마다 따로
  var now = Date.now();
  var read = function () { var all = {}; try { all = JSON.parse(cache.get(pkey) || '{}') || {}; } catch (e) { all = {}; } return all; };
  var prune = function (all) { Object.keys(all).forEach(function (k) { if (!all[k] || now - Number(all[k].t) > PRESENCE_TTL) delete all[k]; }); return all; };
  var all;
  var lock = LockService.getScriptLock();
  if (lock.tryLock(4000)) {
    try {
      all = prune(read());
      if (p.leave) delete all[sid];
      else {
        var booth = Math.floor(Number(p.booth) || 0);
        all[sid] = { n: nickOf_(me.id) || me.id, a: str_(p.animal, 12).replace(/[^a-z]/g, ''), c: str_(p.color, 12).replace(/[^a-z]/g, ''),
          x: Math.round(Number(p.x) || 0), y: Math.round(Number(p.y) || 0), b: booth >= 1 && booth <= MAX_BOOTHS ? booth : 0, t: now,
          e: ['wave', 'laugh', 'good', 'dance', 'here'].indexOf(String(p.emo || '')) >= 0 ? String(p.emo) : '' };
        var ids = Object.keys(all);
        if (ids.length > PRESENCE_MAX) ids.sort(function (a, b) { return all[a].t - all[b].t; }).slice(0, ids.length - PRESENCE_MAX).forEach(function (k) { delete all[k]; });
      }
      cache.put(pkey, JSON.stringify(all), 600);
    } finally { lock.releaseLock(); }
  } else all = prune(read());
  var others = Object.keys(all).filter(function (k) { return k !== sid; }).map(function (k) {
    var o = all[k]; return { sid: k, nick: o.n, animal: o.a, color: o.c, x: o.x, y: o.y, booth: o.b, emo: o.e || '', age: now - o.t };
  });
  return { others: others, interval: 3000, plaza: roomOpen_(), notes: notesFor_(me.id) };
}

// ---------- 📨 쪽지: 선생님이 아이들에게 링크를 보내요(반마다 따로, 최근 NOTE_MAX개) ----------
// pg_notes = [{ id, title, url, to:[아이디…](비면 반 전체), at }], 읽음은 쪽지마다 pg_note_r_<id> = [아이디…]
var NOTE_MAX = 10;
function noteList_() {
  var notes = readJson_('pg_notes', []);
  return { notes: notes.map(function (n) { return { id: n.id, title: n.title, url: n.url, to: n.to || [], at: n.at, reads: readJson_('pg_note_r_' + n.id, []) }; }) };
}
function notesFor_(id) {
  return readJson_('pg_notes', []).filter(function (n) { return !n.to || !n.to.length || n.to.indexOf(id) >= 0; })
    .map(function (n) { return { id: n.id, title: n.title, url: n.url, at: n.at }; });
}
function noteSend_(p) {
  var title = str_(p.title, 40).trim(), url = str_(p.url, 500).trim();
  if (!/^https?:\/\/[^\s<>"']+$/i.test(url)) throw new Error('링크는 http:// 또는 https:// 로 시작해야 해요');
  if (!title) title = '선생님 쪽지';
  var ids = {}; accList_().forEach(function (a) { ids[a.id] = 1; });
  var to = (Array.isArray(p.to) ? p.to : []).map(normId_).filter(function (x) { return ids[x]; });
  return withLock_(function () {
    var notes = readJson_('pg_notes', []);
    var n = { id: newTok_().slice(0, 10), title: title, url: url, to: to, at: new Date().toISOString() };
    notes.unshift(n);
    notes.slice(NOTE_MAX).forEach(function (o) { props_().deleteProperty('pg_note_r_' + o.id); });
    writeJson_('pg_notes', notes.slice(0, NOTE_MAX));
    return noteList_();
  });
}
function noteDelete_(p) {
  var id = str_(p.id, 20);
  return withLock_(function () {
    writeJson_('pg_notes', readJson_('pg_notes', []).filter(function (n) { return n.id !== id; }));
    props_().deleteProperty('pg_note_r_' + id);
    return noteList_();
  });
}
function noteRead_(p, me) {
  var id = str_(p.id, 20);
  if (!notesFor_(me.id).some(function (n) { return n.id === id; })) return { read: false };
  return withLock_(function () {
    var r = readJson_('pg_note_r_' + id, []);
    if (r.indexOf(me.id) < 0) { r.push(me.id); writeJson_('pg_note_r_' + id, r); }
    return { read: true };
  });
}

// ---------- 아이들 계정: 선생님이 아이디·4자리 비밀번호를 만들어 줘요 ----------
// 이름 같은 개인정보 대신 번호·모둠 이름으로 만들어요(예: 01, 02 … / 5-2-01).
function accList_() { return readJson_('pg_accounts', []); }
function accSave_(list) { writeJson_('pg_accounts', list); }
function normId_(v) { return str_(v, 20).trim().toLowerCase(); }
function newPin_() { return String(1000 + Math.floor(Math.random() * 9000)); }
function newTok_() { return Utilities.getUuid().replace(/-/g, ''); }
function student_(p) {
  var id = normId_(p.loginId), t = String(p.token || ''), a = null;
  accList_().forEach(function (x) { if (x.id === id) a = x; });
  if (!a || !t || a.tok !== t) throw new Error('다시 로그인해 주세요');
  return a;
}
function login_(p) {
  var id = normId_(p.loginId), pin = str_(p.pin, 10).trim();
  return withLock_(function () {
    var list = accList_(), a = null;
    list.forEach(function (x) { if (x.id === id) a = x; });
    if (!a) throw new Error('아이디 또는 비밀번호가 맞지 않아요');
    if (a.pin !== pin) throw new Error('아이디 또는 비밀번호가 맞지 않아요');
    a.fails = 0; a.lock = 0; a.last = new Date().toISOString();
    accSave_(list);
    return { loginId: a.id, token: a.tok };
  });
}
function accounts_() {
  return { accounts: accList_().map(function (a) { return { loginId: a.id, pin: a.pin, nick: nickOf_(a.id), lastLoginAt: a.last || '', locked: false }; }) };
}
// 한꺼번에 만들기: 앞글자 + 번호(두 자리). 예) 앞글자 없음 · 1부터 25개 → 01 … 25
function createAccounts_(p) {
  var prefix = normId_(p.prefix);
  var from = Math.max(1, Math.floor(Number(p.from)) || 1), count = Math.floor(Number(p.count)) || 0;
  if (count < 1 || count > MAX_ACCOUNTS) throw new Error('한 번에 1~' + MAX_ACCOUNTS + '개까지 만들 수 있어요');
  if (prefix && !/^[a-z0-9가-힣-]{1,12}$/.test(prefix)) throw new Error('앞글자는 영문·숫자·한글·- 로 12자까지 써 주세요');
  return withLock_(function () {
    var list = accList_(), have = {}, made = [], skipped = [];
    list.forEach(function (a) { have[a.id] = true; });
    for (var n = from; n < from + count; n++) {
      var id = prefix + (n < 10 ? '0' + n : String(n));
      if (have[id]) { skipped.push(id); continue; }
      if (list.length >= MAX_ACCOUNTS) throw new Error('계정은 ' + MAX_ACCOUNTS + '개까지예요');
      var a = { id: id, pin: newPin_(), tok: newTok_(), fails: 0, lock: 0, last: '' };
      list.push(a); made.push({ loginId: id, pin: a.pin });
    }
    accSave_(list);
    return { made: made, skipped: skipped };
  });
}
// 비밀번호 바꾸기: pin을 주면 선생님이 정한 숫자로(4~8자리), 없으면 새로 만들어요. 그 아이의 다른 기기 로그인도 끝나요
function resetPin_(p) {
  var want = p.pin == null ? '' : String(p.pin).trim();
  if (want && !/^[0-9]{4,8}$/.test(want)) throw new Error('비밀번호는 숫자 4~8자리로 써 주세요');
  return withLock_(function () {
    var list = accList_(), a = null, id = normId_(p.loginId);
    list.forEach(function (x) { if (x.id === id) a = x; });
    if (!a) throw new Error('없는 아이디예요');
    a.pin = want || newPin_(); a.tok = newTok_(); a.fails = 0; a.lock = 0;
    accSave_(list);
    return { loginId: a.id, pin: a.pin };
  });
}
function removeAccount_(p) {
  return withLock_(function () {
    var id = normId_(p.loginId), list = accList_(), keep = list.filter(function (x) { return x.id !== id; });
    if (keep.length === list.length) throw new Error('없는 아이디예요');
    accSave_(keep);
    for (var n = 1; n <= MK_MAX; n++) mkErase_('mk_' + id + '_' + n);   // 오락실에 건 게임도 함께 치워요
    props_().deleteProperty('kv_maker.draft.' + id);
    return { loginId: id };
  });
}

// ---------- 🎪 배움광장: 수업 끝에 반 전체가 같이 하는 놀이(선생님이 열고 진행) ----------
// 진행 상태·참가자는 캐시에만(한 판 동안), 수업 리포트는 최근 5개만 스크립트 속성에 둬요. 반마다 따로예요.
// game: quiz(🎤 선생님 퀴즈쇼) · race(🏁 함께 지식 레이스)
// phase: wait(열림·놀이 고르는 중) → ready(놀이 정함) → ask/reveal(퀴즈쇼) · run(레이스) → end(결과) → solo(개인 활동, 광장 닫힘)
var ROOM_TTL = 21600, ROOM_MAX = 30, ROOM_QS = 12, ROOM_PEN = 3000, ROOM_REPORTS = 5;
function roomKey_(k) { return prefixOf_(CUR_) + 'pg_room' + (k || ''); }
function roomRead_(k, dflt) { try { return JSON.parse(CacheService.getScriptCache().get(roomKey_(k)) || '') || dflt; } catch (e) { return dflt; } }
function roomWrite_(k, v) { CacheService.getScriptCache().put(roomKey_(k), JSON.stringify(v), ROOM_TTL); }
function roomOpen_() { var s = roomRead_('', null); return !!(s && s.open); }
function roomClean_(v) { return String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, '').slice(0, 200); }
// 선생님이 고른 문제(배움섬 문제 은행 형식)만 받아요
function roomQ_(q) {
  q = q || {};
  var o = { id: roomClean_(q.id).slice(0, 40), tag: roomClean_(q.tag).slice(0, 30), q: roomClean_(q.q), why: roomClean_(q.why), type: String(q.type || '') };
  if (o.type === 'choice' && Array.isArray(q.options) && q.options.length >= 2 && q.options.length <= 6) { o.options = q.options.map(roomClean_); o.answer = Math.floor(Number(q.answer)); if (!(o.answer >= 0 && o.answer < o.options.length)) return null; }
  else if (o.type === 'ox' && typeof q.answer === 'boolean') o.answer = q.answer;
  else if (o.type === 'blank' && Array.isArray(q.answer) && q.answer.length) o.answer = q.answer.slice(0, 5).map(roomClean_);
  else if (o.type === 'order' && Array.isArray(q.items) && q.items.length > 1 && q.items.length <= 8) o.items = q.items.map(roomClean_);
  else return null;
  if (Array.isArray(q.map) && q.map.length <= 8) o.map = q.map.map(function (r) { return String(r).slice(0, 8); });
  return o.q ? o : null;
}
function roomRight_(q, v) {
  var c = function (s) { return String(s).replace(/\s+/g, '').toLowerCase(); };
  if (q.type === 'choice') return Number(v) === q.answer;
  if (q.type === 'ox') return v === q.answer;
  if (q.type === 'blank') return q.answer.some(function (a) { return c(a) === c(v); });
  if (q.type === 'order') return Array.isArray(v) && v.length === q.items.length && v.every(function (x, i) { return String(x) === q.items[i]; });
  return false;
}
function roomNow_(s) { return s.paused || Date.now(); }   // 일시정지 동안은 시간이 멈춰요
// 순위: 퀴즈쇼는 점수, 레이스는 먼저 들어온 순 → 많이 간 순
function roomRank_(s, ps) {
  var ids = Object.keys(ps).filter(function (k) { return ps[k].g === s.gid; });
  ids.sort(function (a, b) {
    var x = ps[a], y = ps[b];
    if (s.game === 'race') return (x.fin ? 0 : 1) - (y.fin ? 0 : 1) || (x.fin && y.fin ? x.fin - y.fin : 0) || y.pos - x.pos || (x.last || 0) - (y.last || 0);
    return y.score - x.score || (x.ms || 0) - (y.ms || 0);
  });
  return ids.map(function (k, i) { var x = ps[k]; return { id: k, n: x.n, rank: i + 1, score: x.score || 0, pos: x.pos || 0, fin: x.fin || 0, right: x.right || 0, cheer: x.cheer || 0, look: x.look || '' }; });
}
function roomPublic_(s) {
  var out = { open: !!s.open, gid: s.gid || '', game: s.game || '', phase: s.phase || 'wait', paused: !!s.paused, n: (s.qs || []).length, qi: s.qi, secs: s.secs || 15 };
  if (s.phase === 'ask' || s.phase === 'reveal') {
    var q = s.qs[s.qi], pub = { id: q.id, tag: q.tag, q: q.q, type: q.type, options: q.options, map: q.map };
    if (s.phase === 'reveal') { pub.answer = q.answer; pub.why = q.why; }
    out.q = pub; out.left = Math.max(0, s.secs * 1000 - (roomNow_(s) - s.qAt));
  }
  if (s.phase === 'run' || s.phase === 'ready' && s.game === 'race') out.qs = s.qs;   // 레이스: 같은 문제 묶음을 각자 속도로
  if (s.phase === 'run') out.ms = roomNow_(s) - s.startAt;
  return out;
}
function roomPlayer_(ps, me) {
  var x = ps[me.id];
  if (!x) x = ps[me.id] = { n: nickOf_(me.id) || me.id, g: '', score: 0, pos: 0, right: 0, ans: {}, wrong: [], cheer: 0, cheered: [] };
  return x;
}
function roomJoin_(s, x) { if (x.g !== s.gid) { x.g = s.gid; x.score = 0; x.pos = 0; x.right = 0; x.ans = {}; x.wrong = []; x.cheer = 0; x.cheered = []; x.fin = 0; x.pen = 0; x.ms = 0; } }
function roomPoll_(p, me) {
  var s = roomRead_('', null);
  if (!s) return { room: { open: false, phase: 'closed' } };
  var ps = roomRead_('_p', {}), x = ps[me.id], now = Date.now();
  if (!x || now - (x.t || 0) > 6000 || p.look && x.look !== String(p.look).slice(0, 40)) {   // 6초마다 한 번만 「왔어요」를 적어요(서버 부담 줄이기)
    withLock_(function () {
      ps = roomRead_('_p', {});
      if (!ps[me.id] && Object.keys(ps).length >= ROOM_MAX) throw new Error('배움광장이 꽉 찼어요');
      x = roomPlayer_(ps, me); x.t = now; if (p.look) x.look = str_(p.look, 40);
      if (s.gid && s.phase !== 'end' && s.phase !== 'solo') roomJoin_(s, x);
      roomWrite_('_p', ps);
    });
  }
  var out = { room: roomPublic_(s), now: now };
  if (x && x.g === s.gid) {
    out.mine = { score: x.score, pos: x.pos, right: x.right, pen: Math.max(0, (x.pen || 0) - now), fin: x.fin || 0, wrong: x.wrong, cheer: x.cheer, cheered: x.cheered, ans: s.phase === 'ask' || s.phase === 'reveal' ? x.ans[s.qi] || null : null };
  }
  if (s.game === 'race' && (s.phase === 'run' || s.phase === 'end')) out.board = roomRank_(s, ps).map(function (r) { return { id: r.id, n: r.n, pos: r.pos, fin: r.fin, rank: r.rank, cheer: r.cheer, look: r.look }; });
  if (s.phase === 'end' || s.phase === 'solo') out.result = roomRank_(s, ps).slice(0, 25);
  return out;
}
function roomAnswer_(p, me) {
  return withLock_(function () {
    var s = roomRead_('', null), ps = roomRead_('_p', {}), now = Date.now();
    if (!s || String(p.gid) !== s.gid) throw new Error('지금 하는 놀이가 아니에요');
    if (s.paused) return { wait: true };
    var x = roomPlayer_(ps, me); roomJoin_(s, x); x.t = now;
    var qi = Math.floor(Number(p.qi)), out;
    if (s.game === 'quiz') {
      if (s.phase !== 'ask' || qi !== s.qi) return { late: true };
      if (x.ans[qi]) return { already: true };
      var ms = now - s.qAt; if (ms > s.secs * 1000 + 1500) return { late: true };
      var q = s.qs[qi], r = roomRight_(q, p.v);
      x.ans[qi] = { v: q.type === 'choice' ? Math.floor(Number(p.v)) : !!p.v, r: r ? 1 : 0, ms: ms };
      if (r) { x.score += 100 + Math.round(50 * Math.max(0, 1 - ms / (s.secs * 1000))); x.right++; x.ms = (x.ms || 0) + ms; } else if (x.wrong.indexOf(q.id) < 0) x.wrong.push(q.id);
      out = { got: true };
    } else if (s.game === 'race') {
      if (s.phase !== 'run') return { late: true };
      if (x.fin || qi !== x.pos) return { already: true, pos: x.pos };
      if (now < (x.pen || 0)) return { pen: x.pen - now, pos: x.pos };
      var rq = s.qs[qi], ok = roomRight_(rq, p.v);
      x.ans[qi] = x.ans[qi] || { tries: 0 }; x.ans[qi].tries++;
      if (ok) { x.ans[qi].r = x.ans[qi].tries === 1 ? 1 : 0; x.pos++; x.right++; x.last = now; if (x.pos >= s.qs.length) x.fin = Math.max(1, now - s.startAt); }
      else { x.pen = now + ROOM_PEN; if (x.ans[qi].r == null) x.ans[qi].r = 0; if (x.wrong.indexOf(rq.id) < 0) x.wrong.push(rq.id); }   // 처음에 틀리면 리포트에선 「틀림」
      out = { right: ok, pos: x.pos, fin: x.fin || 0, pen: ok ? 0 : ROOM_PEN };
    } else return { late: true };
    roomWrite_('_p', ps);
    return out;
  });
}
// 👏 응원: 결승에 들어온 아이가 아직 달리는 친구에게(친구마다 한 번)
function roomCheer_(p, me) {
  return withLock_(function () {
    var s = roomRead_('', null), ps = roomRead_('_p', {}), to = normId_(p.to), x = ps[me.id], y = ps[to];
    if (!s || !x || !y || x.g !== s.gid || y.g !== s.gid || to === me.id) return { cheered: false };
    if (!x.fin) throw new Error('결승에 들어오면 응원할 수 있어요');
    if (x.cheered.indexOf(to) >= 0) return { cheered: false };
    x.cheered.push(to); y.cheer = (y.cheer || 0) + 1;
    roomWrite_('_p', ps);
    return { cheered: true };
  });
}
// 선생님 화면: 지금 상태 + 참가자 전부(이름은 선생님 화면에만)
function roomState_() {
  var s = roomRead_('', null), ps = roomRead_('_p', {}), now = Date.now();
  if (!s) return { room: { open: false, phase: 'closed' }, players: [] };
  var players = Object.keys(ps).map(function (k) {
    var x = ps[k], cur = s.qi >= 0 && x.g === s.gid ? x.ans[s.qi] || null : null;
    return { id: k, n: x.n, on: now - (x.t || 0) < 12000, inGame: x.g === s.gid, score: x.score || 0, pos: x.pos || 0, right: x.right || 0, fin: x.fin || 0, pen: Math.max(0, (x.pen || 0) - now), ans: cur, look: x.look || '', cheer: x.cheer || 0 };
  });
  var out = { room: roomPublic_(s), players: players, now: now };
  if (s.qs) out.qs = s.qs;
  if (s.gid) out.rank = roomRank_(s, ps);
  if (s.report) out.report = s.report;
  return out;
}
function roomCmd_(p) {
  return withLock_(function () {
    var s = roomRead_('', null), ps = roomRead_('_p', {}), cmd = String(p.cmd || ''), now = Date.now();
    if (cmd === 'open') { s = { open: true, phase: 'wait', game: '', gid: '', qi: -1, at: now }; roomWrite_('', s); return roomState_(); }
    if (cmd === 'close') { roomWrite_('', null); roomWrite_('_p', null); return roomState_(); }
    if (!s) throw new Error('배움광장을 먼저 열어 주세요');
    if (cmd === 'setup') {
      var game = String(p.game || ''); if (['quiz', 'race'].indexOf(game) < 0) throw new Error('놀이를 골라 주세요');
      var qs = (Array.isArray(p.qs) ? p.qs : []).slice(0, ROOM_QS).map(roomQ_).filter(Boolean);
      if (game === 'quiz') qs = qs.filter(function (q) { return q.type === 'choice' || q.type === 'ox'; });
      if (qs.length < 3) throw new Error('문제를 3개 이상 골라 주세요');
      var secs = Math.floor(Number(p.secs) || 15); secs = Math.max(5, Math.min(60, secs));
      s = { open: true, phase: 'ready', game: game, gid: 'g' + now.toString(36), qs: qs, qi: -1, secs: secs, at: now };
    } else if (cmd === 'start') {
      if (s.phase !== 'ready') throw new Error('놀이를 먼저 골라 주세요');
      s.paused = 0;
      if (s.game === 'quiz') { s.phase = 'ask'; s.qi = 0; s.qAt = now; } else { s.phase = 'run'; s.startAt = now; }
    } else if (cmd === 'next') {
      if (s.game !== 'quiz' || ['ask', 'reveal'].indexOf(s.phase) < 0) throw new Error('퀴즈쇼에서만 써요');
      if (s.qi + 1 >= s.qs.length) return roomEnd_(s, ps);
      s.qi++; s.phase = 'ask'; s.qAt = now; s.paused = 0;
    } else if (cmd === 'reveal') {
      if (s.game !== 'quiz' || s.phase !== 'ask') throw new Error('문제를 내는 중에만 써요');
      s.phase = 'reveal'; s.paused = 0;
    } else if (cmd === 'again') {   // 🔁 다시 묻기: 이번 문제 답을 지우고 처음부터
      if (s.game !== 'quiz' || s.qi < 0) throw new Error('퀴즈쇼에서만 써요');
      var q = s.qs[s.qi];
      Object.keys(ps).forEach(function (k) {
        var x = ps[k], a = x.g === s.gid && x.ans[s.qi]; if (!a) return;
        if (a.r) { x.right--; x.score -= 100 + Math.round(50 * Math.max(0, 1 - a.ms / (s.secs * 1000))); x.ms -= a.ms; }
        delete x.ans[s.qi];
      });
      s.phase = 'ask'; s.qAt = now; s.paused = 0;
      roomWrite_('_p', ps);
    } else if (cmd === 'pause') {
      if (s.paused) { var d = now - s.paused; if (s.qAt) s.qAt += d; if (s.startAt) s.startAt += d; s.paused = 0; }
      else if (['ask', 'run'].indexOf(s.phase) >= 0) s.paused = now;
    } else if (cmd === 'end') {
      if (!s.gid || s.phase === 'end' || s.phase === 'solo') throw new Error('지금 하는 놀이가 없어요');
      return roomEnd_(s, ps);
    } else if (cmd === 'again-game') {   // 같은 놀이 한 번 더 / 다른 놀이 고르기
      s = { open: true, phase: 'wait', game: '', gid: '', qi: -1, at: now };
    } else if (cmd === 'solo') {   // 🎒 개인 활동 시작: 광장을 닫고, 아이들에게 틀린 문제 수를 알려요
      s.phase = 'solo'; s.open = false; s.paused = 0;
    } else throw new Error('모르는 명령이에요');
    roomWrite_('', s);
    return roomState_();
  });
}
// 끝내기: 결과 + 수업 리포트(문제별 정답률, 많이 틀린 문제, 도움이 필요한 친구 수)를 남겨요
function roomEnd_(s, ps) {
  var ids = Object.keys(ps).filter(function (k) { return ps[k].g === s.gid; });
  var perQ = s.qs.map(function (q, i) {
    var tot = 0, ok = 0;
    ids.forEach(function (k) { var a = ps[k].ans[i]; if (a && (a.r != null)) { tot++; if (a.r) ok++; } });
    return { q: q.q.slice(0, 60), tag: q.tag, right: ok, total: tot };
  });
  var weak = ids.filter(function (k) {
    var x = ps[k], tried = Object.keys(x.ans).filter(function (i) { return x.ans[i].r != null; }).length;
    return tried >= 2 && x.right / Math.max(1, s.game === 'race' ? x.right + x.wrong.length : tried) < 0.5;
  }).map(function (k) { return ps[k].n; });
  var rep = { at: new Date().toISOString(), game: s.game, players: ids.length, perQ: perQ, weak: weak };
  s.phase = 'end'; s.paused = 0; s.report = rep; s.endAt = Date.now();
  roomWrite_('', s);
  var list = readJson_('pg_room_reports', []); list.unshift(rep);
  while (list.length > ROOM_REPORTS || JSON.stringify(list).length > 8500 && list.length > 1) list.pop();
  writeJson_('pg_room_reports', list);
  return roomState_();
}
