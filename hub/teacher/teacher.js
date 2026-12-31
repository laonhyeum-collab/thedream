// 교실 관리(선생님 앱) — 학교·반 · 특강 · 학생 계정 · 제출함
// 학교·반·앱 목록은 내용 파일(../apps.js, presets.js)에 있어요. 수업이 바뀌어도 이 코드는 그대로예요.
import { Account, hubPost } from '../account.js';
import { HUB_APPS, appById, classLink, SITE_ROOT } from '../apps.js';
import { WEEKS } from '../course/world/index.js';
import { PRESETS } from './presets.js';
import { playPicker, playLine } from './plays.js';
import { homeTabs } from './home.js';
import { todayBox } from './today.js';

const $ = (s, el = document) => el.querySelector(s);
const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const TK = 'bb.teacherKey';
const API_RE = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/;
const key = () => { try { return sessionStorage.getItem(TK) || ''; } catch { return ''; } };
const setKey = (v) => { try { v ? sessionStorage.setItem(TK, v) : sessionStorage.removeItem(TK); } catch { /* 이번 탭만 */ } };
// 저장소 주소를 config.js 가 아니라 주소창(?hub=)으로 받았으면 아이 링크에도 붙여요
const hubParam = () => { const q = new URLSearchParams(location.search).get('hub'); return API_RE.test(q || '') ? q : ''; };
const call = (params) => hubPost({ ...params, teacherKey: key() });

let S = { schools: [], classes: [] };
const schoolName = (id) => (S.schools.find((s) => s.id === id) || {}).name || '';
const classOf = (code) => S.classes.find((c) => c.code === code);
const classLabel = (c) => `${schoolName(c.school)} ${c.name}${c.kind === 'special' ? ` · ${c.term || '특강'}` : ''}${c.hidden ? ' (숨김)' : ''}`;
const when = (iso) => (iso ? new Date(iso).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '');
function say(el, t, kind = '') { el.textContent = t; el.className = 'say' + (kind ? ' ' + kind : ''); }
function qrSvg(url) { const q = window.qrcode(0, 'M'); q.addData(url); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); }
function busy(btn, on) { if (btn) btn.disabled = on; }
async function act(btn, fn, sayEl) {
  busy(btn, true);
  try { await fn(); } catch (e) { if (sayEl) say(sayEl, e.message, 'bad'); else alert(e.message); } finally { busy(btn, false); }
}

const Today = todayBox({ $, esc, call, act, link: (path, c) => siteLink(path, c), see: (c) => seeClass(c), done: (d) => { S = d; paint(); } });   // 특강 반: 오늘 수업
const seasonOf = (c) => c.season || ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'][new Date().getMonth()];
const pickPlays = playPicker({ $, esc, act, label: (c) => `${schoolName(c.school)} ${c.name}`, classes: () => S.classes.filter((c) => !c.hidden), save: async (c, free) => { S = await call({ action: 'classEdit', classCode: c.code, free }); paint(); paintPlans(); } });   // 놀이터에 넣을 놀이
const Home = homeTabs({ $, esc, call, say, act, when });   // 공개용 홈페이지: 앱 관리 · 문의함

// ---------- 들어가기 ----------
function gate() {
  $('#hubWrap').hidden = Account.configured();
  $('#tkey').focus();
  const go = async () => {
    const url = $('#hubUrl').value.trim();
    if (!Account.configured()) {
      if (!API_RE.test(url)) return say($('#gateSay'), '저장소 주소를 확인해 주세요 (…/exec 로 끝나요)', 'bad');
      const u = new URL(location.href); u.searchParams.set('hub', url); history.replaceState(null, '', u);
    }
    setKey($('#tkey').value.trim());
    say($('#gateSay'), '확인하는 중…');
    try { await refresh(); open(); } catch (e) { setKey(''); say($('#gateSay'), e.message, 'bad'); }
  };
  $('#enter').onclick = go;
  $('#tkey').onkeydown = (e) => { if (e.key === 'Enter') go(); };
}
function open() {
  $('#gate').hidden = true; $('#tabs').hidden = false; $('#out').hidden = false;
  Home.badge(); countWaits();
  tab(location.hash.slice(1) || 'classes');
}
$('#out').onclick = () => { setKey(''); location.reload(); };

// ---------- 탭 ----------
const TABS = ['classes', 'home', 'ask', 'plan', 'special', 'accounts', 'inbox', 'msgs', 'files', 'later'];
function tab(name) {
  if (!TABS.includes(name)) name = 'classes';
  document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === name));
  TABS.forEach((t) => { $('#p-' + t).hidden = t !== name; });
  history.replaceState(null, '', '#' + name + '');
  if (name === 'accounts') { fillPick($('#accClass'), loadAccounts); loadTeacher(); }
  if (name === 'inbox') { fillPick($('#inClass'), () => { fillApps(); loadInbox(); }); if (!waits.size) countWaits(); paintWaits(); }
  if (name === 'msgs') fillPick($('#msgClass'), loadMsgs);
  if (name === 'files') fillPick($('#fileClass'), loadFiles);
  if (name === 'plan') paintPlans();
  if (name === 'home') Home.openApps();
  if (name === 'ask') Home.openAsk();
}
document.querySelectorAll('#tabs button').forEach((b) => { b.onclick = () => tab(b.dataset.tab); });

async function refresh() { const d = await call({ action: 'hubState' }); S = { schools: d.schools || [], classes: d.classes || [] }; paint(); }
function paint() { paintRegular(); paintSpecial(); if (!$('#p-plan').hidden) paintPlans(); }

// ---------- 반 카드 ----------
function classCard(c) {
  const el = document.createElement('div');
  el.className = 'cls' + (c.hidden ? ' hidden' : '');
  el.innerHTML = `
    <div class="cls-top"><ttok-friend size="46" key="${esc(c.code)}"></ttok-friend>
      <div><b>${esc(c.name)}</b> ${c.kind === 'special' ? `<span class="tag">${esc(c.term || '특강')}</span>` : ''}${c.hidden ? ' <span class="tag off">숨김</span>' : ''}
      <div class="meta">계정 ${c.accounts}개 · 반 코드 ${esc(c.code)}</div></div></div>
    <div class="apps">${HUB_APPS.map((a) => `<label title="${esc(a.grades)}"><input type="checkbox" value="${esc(a.id)}" ${c.apps.includes(a.id) ? 'checked' : ''}>${a.emoji} ${esc(a.name)}</label>`).join('')}</div>
    <div class="row">
      <button class="btn small" data-a="link">링크·QR</button>
      <button class="btn small" data-a="acc">학생 계정</button>
      ${c.kind === 'special' ? '' : '<button class="btn small" data-a="see">학생 화면 보기</button>'}
      <button class="btn small" data-a="plays">놀이 고르기</button>
      <button class="btn small" data-a="name">이름 바꾸기</button>
      ${c.kind === 'special' ? '<button class="btn small" data-a="term">기간 바꾸기</button>' : ''}
      <button class="btn small" data-a="hide">${c.hidden ? '다시 보이기' : '숨기기'}</button>
      <button class="btn small warn" data-a="del">지우기</button>
    </div>`;
  if (c.kind === 'special') $('.cls-top', el).after(Today(c));
  el.querySelectorAll('.apps input').forEach((i) => {
    i.onchange = () => act(null, async () => {
      const apps = [...el.querySelectorAll('.apps input:checked')].map((x) => x.value);
      const d = await call({ action: 'classEdit', classCode: c.code, apps }); S = d; paint();
    });
  });
  const A = {
    link: () => showLinks(c),
    see: () => seeClass(c),
    plays: () => pickPlays(c, seasonOf(c)),
    acc: () => { $('#accClass').dataset.want = c.code; tab('accounts'); },
    name: () => { const n = prompt('반 이름', c.name); if (n && n.trim() && n.trim() !== c.name) return call({ action: 'classEdit', classCode: c.code, name: n.trim() }).then((d) => { S = d; paint(); }); },
    term: () => { const n = prompt('특강 기간 (예: 2027년 1월 겨울방학)', c.term || ''); if (n !== null) return call({ action: 'classEdit', classCode: c.code, term: n.trim() }).then((d) => { S = d; paint(); }); },
    hide: () => call({ action: 'classEdit', classCode: c.code, hidden: !c.hidden }).then((d) => { S = d; paint(); }),
    del: () => {
      const n = prompt(`「${c.name}」 반을 지우면 계정·기록·제출한 작품이 모두 지워져요.\n정말 지우려면 반 이름을 똑같이 써 주세요.`);
      if (n === null) return;
      if (n.trim() !== c.name) return alert('반 이름이 달라서 지우지 않았어요');
      return call({ action: 'classRemove', classCode: c.code }).then((d) => { S = d; paint(); });
    },
  };
  el.querySelectorAll('[data-a]').forEach((b) => { b.onclick = () => act(b, async () => A[b.dataset.a]()); });
  return el;
}
function addCard(schoolId, kind, term) {
  const el = document.createElement('form');
  el.className = 'addcls';
  el.innerHTML = `<input maxlength="24" placeholder="${kind === 'special' ? '새 특강 반 (예: 3~4학년)' : '새 반 (예: 4학년 2반)'}" autocomplete="off"><button class="btn">반 더하기</button>`;
  el.onsubmit = (e) => {
    e.preventDefault();
    const name = $('input', el).value.trim(); if (!name) return;
    act($('button', el), async () => { const d = await call({ action: 'classAdd', school: schoolId, name, kind, term: term || '', apps: [] }); S = d; paint(); });
  };
  return el;
}
function schoolHead(s, note) {
  const h = document.createElement('div');
  h.className = 'school-head';
  h.innerHTML = `<h3>🏫 ${esc(s.name)}</h3><span class="hint">${esc(note || '')}</span><span class="grow"></span><button class="btn small" data-a="rename">이름 바꾸기</button><button class="btn small warn" data-a="remove">학교 지우기</button>`;
  $('[data-a=rename]', h).onclick = (e) => act(e.target, async () => { const n = prompt('학교 이름', s.name); if (n && n.trim()) { S = await call({ action: 'schoolEdit', id: s.id, name: n.trim() }); paint(); } });
  $('[data-a=remove]', h).onclick = (e) => act(e.target, async () => { if (confirm(`${s.name}을(를) 지울까요? (반이 남아 있으면 못 지워요)`)) { S = await call({ action: 'schoolRemove', id: s.id }); paint(); } });
  return h;
}

// ---------- 학교·반(정규) ----------
function paintRegular() {
  const box = $('#schools'); box.replaceChildren();
  if (!S.schools.length) { box.innerHTML = '<p class="hint">먼저 위에서 학교를 더해 주세요.</p>'; return; }
  for (const s of S.schools) {
    const list = S.classes.filter((c) => c.school === s.id && c.kind !== 'special');
    const sp = S.classes.filter((c) => c.school === s.id && c.kind === 'special').length;
    const sec = document.createElement('section'); sec.className = 'school';
    const cards = document.createElement('div'); cards.className = 'cards';
    list.forEach((c) => cards.append(classCard(c)));
    cards.append(addCard(s.id, 'regular'));
    sec.append(schoolHead(s, `정규 반 ${list.length}개${sp ? ` · 특강 반 ${sp}개는 「특강」 탭에` : ''}`), cards);
    box.append(sec);
  }
}
$('#schoolForm').onsubmit = (e) => {
  e.preventDefault();
  const name = $('#schoolName').value.trim(); if (!name) return;
  act($('#schoolForm button'), async () => { S = await call({ action: 'schoolAdd', name }); $('#schoolName').value = ''; paint(); });
};

// ---------- 특강 ----------
function paintSpecial() {
  const pre = $('#presets'); pre.replaceChildren();
  for (const p of PRESETS) {
    const s = S.schools.find((x) => x.name === p.school);
    const have = s ? p.classes.filter((pc) => S.classes.some((c) => c.school === s.id && c.kind === 'special' && c.name === pc.name)).length : 0;
    const el = document.createElement('div'); el.className = 'preset';
    el.innerHTML = `<b>${esc(p.title)}</b><p>${esc(p.term)} · ${p.classes.map((c) => `${esc(c.name)} ${c.apps.map((a) => (appById(a) || {}).emoji || '').join('')}`).join(' · ')}</p>`
      + (have === p.classes.length ? '<span class="tag">반 준비 끝</span>' : `<button class="btn main small">${have ? '남은 반 만들기' : '반 한꺼번에 만들기'}</button>`);
    const b = $('button', el);
    if (b) b.onclick = () => act(b, () => makePreset(p));
    pre.append(el);
  }
  const box = $('#specials'); box.replaceChildren();
  const sp = S.classes.filter((c) => c.kind === 'special');
  for (const s of S.schools) {
    const list = sp.filter((c) => c.school === s.id);
    const sec = document.createElement('section'); sec.className = 'school';
    const cards = document.createElement('div'); cards.className = 'cards';
    list.forEach((c) => cards.append(classCard(c)));
    cards.append(addCard(s.id, 'special', list.length ? list[list.length - 1].term : ''));
    sec.append(schoolHead(s, `특강 반 ${list.length}개`), cards);
    box.append(sec);
  }
  if (!S.schools.length) box.innerHTML = '<p class="hint">위 특강 묶음의 버튼을 누르면 학교와 반이 한꺼번에 생겨요.</p>';
}
async function makePreset(p) {
  let s = S.schools.find((x) => x.name === p.school);
  if (!s) { S = await call({ action: 'schoolAdd', name: p.school }); s = S.schools.find((x) => x.name === p.school); }
  for (const pc of p.classes) {
    if (S.classes.some((c) => c.school === s.id && c.kind === 'special' && c.name === pc.name)) continue;
    S = await call({ action: 'classAdd', school: s.id, name: pc.name, kind: 'special', term: p.term, apps: pc.apps });
  }
  paint();
}

// ---------- 링크·QR ----------
function linksHtml(c) {
  const apps = c.apps.map(appById).filter(Boolean);
  const list = [...(c.kind === 'special' ? [['🎄', '아이 마을 (특강 첫 화면)', siteLink('hub/voyage/', c)]] : []), ...apps.map((a) => [a.emoji, a.name, classLink(a, c.code, hubParam())])];
  if (!list.length) return '<p class="hint">이 반에 연 앱이 없어요. 반 카드에서 앱을 골라 주세요.</p>';
  return list.map(([em, name, url]) => `<div class="link">${qrSvg(url)}<div><b>${em} ${esc(name)}</b><input readonly value="${esc(url)}"><button class="btn small" data-copy="${esc(url)}">주소 복사</button></div></div>`).join('');
}
function showLinks(c) {
  $('#linkTitle').textContent = `${schoolName(c.school)} ${c.name} — 아이들이 여는 주소`;
  $('#linkList').innerHTML = `<p class="hint">이 주소(QR)로 열면 바로 그 반 앱이 열려요. 아이는 아이디·비밀번호만 넣어요.</p>${linksHtml(c)}`;
  $('#linkList').querySelectorAll('[data-copy]').forEach((b) => { b.onclick = async () => { try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = '복사했어요'; } catch { prompt('주소를 복사해 주세요', b.dataset.copy); } }; });
  $('#linkPrint').onclick = () => { $('#print').innerHTML = `<h2>${esc($('#linkTitle').textContent)}</h2><div class="plinks">${linksHtml(c)}</div>`; window.print(); };
  $('#linkBox').showModal();
}
$('#linkClose').onclick = () => $('#linkBox').close();

// ---------- 반 고르기 칸 ----------
let curClass = '';   // 탭을 옮겨도 고른 반을 기억해요
function fillPick(sel, onPick) {
  const keep = sel.dataset.want || curClass || sel.value; delete sel.dataset.want;
  sel.replaceChildren();
  for (const s of S.schools) {
    const g = document.createElement('optgroup'); g.label = s.name;
    S.classes.filter((c) => c.school === s.id).forEach((c) => g.append(Object.assign(document.createElement('option'), { value: c.code, textContent: `${c.name}${c.kind === 'special' ? ` · ${c.term || '특강'}` : ''}${c.hidden ? ' (숨김)' : ''}` })));
    if (g.children.length) sel.append(g);
  }
  if (!sel.options.length) sel.append(Object.assign(document.createElement('option'), { value: '', textContent: '반이 없어요' }));
  if (keep && classOf(keep)) sel.value = keep;
  curClass = sel.value;
  sel.onchange = () => { curClass = sel.value; onPick(); };
  onPick();
}

// ---------- 선생님 계정 ----------
const teaErr = (e) => (/모르는 요청/.test(e.message) ? new Error('저장소(Code.gs)를 새 버전으로 배포하면 쓸 수 있어요') : e);
async function loadTeacher() {
  try { const r = await call({ action: 'teacherAcc' }); if (r.account) { $('#teaId').value = r.account.loginId; $('#teaPin').value = r.account.pin; say($('#teaSay'), ''); } else say($('#teaSay'), '아직 없어요. 비밀번호를 정하고 저장해 주세요'); }
  catch (e) { say($('#teaSay'), teaErr(e).message, 'bad'); }
}
$('#teaForm').onsubmit = (e) => {
  e.preventDefault();
  act($('#teaForm .btn.main'), async () => {
    const pin = $('#teaPin').value.trim(), loginId = $('#teaId').value.trim();
    if (!/^[0-9]{4,10}$/.test(pin)) throw new Error('비밀번호는 숫자로 4자리 이상(10자리까지) 써 주세요');
    const r = await call({ action: 'teacherAcc', loginId, pin }).catch((x) => { throw teaErr(x); });
    say($('#teaSay'), `저장했어요. 아이디 「${r.account.loginId}」로 모든 반에 들어갈 수 있어요`, 'good');
  }, $('#teaSay'));
};
if (hubParam()) $('#teaGo').href = '../voyage/?hub=' + encodeURIComponent(hubParam());
// 반 카드의 「학생 화면 보기」: 로그인 없이 그 반 학생 화면이 바로 열려요
async function seeClass(c) {
  const w = window.open('about:blank', '_blank');   // 누른 그때 열어야 창이 막히지 않아요
  try {
    const r = await call({ action: 'teacherAcc' });
    if (!r.login) { if (w) w.close(); $('#accClass').dataset.want = c.code; tab('accounts'); return; }
    Account.handTeacher(r.login, c.code);
    const u = new URL('hub/voyage/', SITE_ROOT); u.searchParams.set('class', c.code); if (hubParam()) u.searchParams.set('hub', hubParam());
    if (w) w.location = u.href; else location.href = u.href;
  } catch (e) { if (w) w.close(); throw teaErr(e); }
}

// ---------- 학생 계정 ----------
let accs = [];
async function loadAccounts() {
  const code = $('#accClass').value, tb = $('#accTable tbody'); tb.replaceChildren(); accs = [];
  if (!code) return say($('#accSay'), '먼저 반을 만들어 주세요');
  say($('#accSay'), '불러오는 중…');
  try { accs = (await call({ action: 'accounts', classCode: code })).accounts || []; paintAccounts(); say($('#accSay'), accs.length ? `계정 ${accs.length}개` : '아직 계정이 없어요. 위에서 만들어 주세요'); }
  catch (e) { say($('#accSay'), e.message, 'bad'); }
}
function paintAccounts() {
  const code = $('#accClass').value, tb = $('#accTable tbody'); tb.replaceChildren();
  for (const a of accs) {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td><b>${esc(a.loginId)}</b></td><td class="pin">${esc(a.pin)}</td><td>${esc(when(a.lastLoginAt)) || '<span class="hint">아직</span>'}</td><td><div class="row"><button class="btn small" data-a="pin">비밀번호 새로</button><button class="btn small warn" data-a="del">지우기</button></div></td>`;
    $('[data-a=pin]', tr).onclick = (e) => act(e.target, async () => {
      if (!confirm(`${a.loginId} 비밀번호를 새로 정할까요? (이 아이는 다시 로그인해야 해요)`)) return;
      const r = await call({ action: 'resetPin', classCode: code, loginId: a.loginId }); a.pin = r.pin; paintAccounts(); say($('#accSay'), `${a.loginId} 새 비밀번호: ${r.pin}`, 'good');
    }, $('#accSay'));
    $('[data-a=del]', tr).onclick = (e) => act(e.target, async () => {
      if (!confirm(`${a.loginId} 계정을 지울까요? 이 아이의 기록은 더 이상 열 수 없어요.`)) return;
      await call({ action: 'removeAccount', classCode: code, loginId: a.loginId }); accs = accs.filter((x) => x !== a); paintAccounts(); refresh();
    }, $('#accSay'));
    tb.append(tr);
  }
}
$('#makeForm').onsubmit = (e) => {
  e.preventDefault();
  const code = $('#accClass').value; if (!code) return;
  act($('#makeForm .btn.main'), async () => {
    const prefix = $('#makePrefix').value.trim().toLowerCase();
    if (prefix && !/^[a-z0-9가-힣-]{1,8}$/.test(prefix)) throw new Error('앞글자는 한글·영어·숫자로 8자까지 써 주세요(띄어쓰기·기호 없이)');
    try { localStorage.setItem('bb.teacher.prefix', prefix); } catch { /* 괜찮아요 */ }
    const pin = $('#makePin').value.trim();
    if (pin && !/^[0-9]{4,10}$/.test(pin)) throw new Error('비밀번호는 숫자로 4자리 이상(10자리까지) 써 주세요');
    const r = await call({ action: 'createAccounts', classCode: code, prefix, pin, count: +$('#makeCount').value || 0 });
    await loadAccounts(); refresh();
    say($('#accSay'), r.made.length ? `${r.made.length}개 만들었어요: ${r.made[0].loginId}${r.made.length > 1 ? ' ~ ' + r.made[r.made.length - 1].loginId : ''}` : '만들지 못했어요', 'good');
  }, $('#accSay'));
};
$('#allPins').onclick = (e) => {
  const code = $('#accClass').value; if (!code || !accs.length) return say($('#accSay'), '바꿀 계정이 없어요', 'bad');
  const pin = $('#makePin').value.trim();
  act(e.target, async () => {
    if (pin && !/^[0-9]{4,10}$/.test(pin)) throw new Error('비밀번호는 숫자로 4자리 이상(10자리까지) 써 주세요');
    if (!confirm(`이 반 계정 ${accs.length}개의 비밀번호를 ${pin ? `모두 「${pin}」(으)로` : '아이마다 새로(자동)'} 바꿀까요?\n들어와 있던 아이들은 다시 로그인해야 해요.`)) return;
    accs = (await call({ action: 'setAllPins', classCode: code, pin })).accounts || []; paintAccounts();
    say($('#accSay'), `비밀번호를 ${pin ? `모두 「${pin}」(으)로` : '새로'} 바꿨어요`, 'good');
  }, $('#accSay'));
};
$('#printCards').onclick = () => {
  const c = classOf($('#accClass').value); if (!c || !accs.length) return say($('#accSay'), '인쇄할 계정이 없어요', 'bad');
  const app = c.apps.map(appById).filter(Boolean)[0];
  const url = app ? classLink(app, c.code, hubParam()) : new URL('hub/', SITE_ROOT).href;
  const qr = qrSvg(url);
  $('#print').innerHTML = `<h3>${esc(classLabel(c))} 로그인 카드</h3><div class="pcards">${accs.map((a) => `<div class="pcard">${qr}<div>${esc(schoolName(c.school))} ${esc(c.name)}<br>${app ? `${app.emoji} ${esc(app.name)}<br>` : ''}아이디 <span class="big">${esc(a.loginId)}</span><br>비밀번호 <span class="big">${esc(a.pin)}</span></div></div>`).join('')}</div>`;
  window.print();
};

// ---------- 제출함 ----------
const STATE = { wait: '기다림', ok: '통과', back: '돌려보냄' };
const KIND = { game: '게임', book: '그림책', link: '주소', text: '글', app: '앱' };
const b64u = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
let subs = [];
// 제출함에서 고른 앱(수업이 여러 칸이면 고른 칸의 수업 이름으로)
function inApp() { const [id, lesson] = $('#inApp').value.split('|'), a = appById(id); return a && lesson ? { ...a, lesson } : a; }
function fillApps() {
  const c = classOf($('#inClass').value), sel = $('#inApp'), keep = sel.value;
  const list = c && c.apps.length ? c.apps.map(appById).filter(Boolean) : HUB_APPS;
  const opts = list.flatMap((a) => (a.lessons ? a.lessons.map(([l, n]) => [`${a.id}|${l}`, `${a.emoji} ${a.name} ${n}`]) : [[a.id, `${a.emoji} ${a.name}`]]));
  sel.replaceChildren(...opts.map(([value, textContent]) => Object.assign(document.createElement('option'), { value, textContent })));
  if (opts.some(([v]) => v === keep)) sel.value = keep;
}
$('#inApp').onchange = () => loadInbox();
$('#inLoad').onclick = () => { loadInbox(); countWaits(); };
// 기다리는 작품: 탭에 숫자, 제출함 위에 어느 반의 어느 앱인지. 누르면 바로 그 반·앱으로 가요
let waits = new Map(), counting = false;   // '반코드|수업' → 몇 개
const lessonsOf = (c) => (c.apps.length ? c.apps.map(appById).filter(Boolean) : HUB_APPS).flatMap((a) => (a.lessons ? a.lessons.map(([l, n]) => ({ value: `${a.id}|${l}`, lesson: l, name: `${a.emoji} ${a.name} ${n}` })) : [{ value: a.id, lesson: a.lesson, name: `${a.emoji} ${a.name}` }]));
async function countWaits() {
  if (counting) return; counting = true; const list = S.classes.flatMap((c) => lessonsOf(c).map((l) => [c, l])), out = new Map();
  try {
    let w = null; try { w = (await call({ action: 'subWait' })).wait; } catch { /* 저장소가 옛 버전이면 아래에서 하나씩 세요 */ }
    if (w) { for (const [c, l] of list) if (w[c.code]?.[l.lesson]) out.set(`${c.code}|${l.lesson}`, w[c.code][l.lesson]); }
    else { const todo = list.filter(([c]) => !c.hidden && c.accounts); await Promise.all([0, 1, 2, 3].map(async () => { while (todo.length) { const [c, l] = todo.shift(), n = ((await call({ action: 'subList', classCode: c.code, lesson: l.lesson })).list || []).filter((s) => s.state === 'wait').length; if (n) out.set(`${c.code}|${l.lesson}`, n); } })); }
    waits = out; paintWaits();
  } catch { /* 다음에 다시 세요 */ } finally { counting = false; }
}
function paintWaits() {
  const all = [...waits.values()].reduce((a, b) => a + b, 0), tabBtn = $('#inTab'); tabBtn.innerHTML = '제출함' + (all ? ` <span class="num">${all}</span>` : ''); tabBtn.setAttribute('aria-label', all ? `제출함, 기다리는 작품 ${all}개` : '제출함');
  const L = S.classes.flatMap((c) => lessonsOf(c).map((l) => [c, l, waits.get(`${c.code}|${l.lesson}`) || 0])).filter((x) => x[2]); $('#inWaits').replaceChildren(...L.map(([c, l, n]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn small' + ($('#inClass').value === c.code && $('#inApp').value === l.value ? ' on' : ''); b.innerHTML = `${esc(schoolName(c.school))} ${esc(c.name)} · ${esc(l.name)} <span class="num">${n}</span>`; b.onclick = () => { $('#inClass').value = c.code; fillApps(); $('#inApp').value = l.value; loadInbox(); }; return b; }));
}
setInterval(() => { if (!document.hidden && !$('#tabs').hidden) countWaits(); }, 180000);
async function loadInbox() {
  const code = $('#inClass').value, app = inApp(); subs = []; paintInbox();
  if (!code || !app) return say($('#inSay'), '반과 앱을 골라 주세요'); paintWaits();
  say($('#inSay'), '불러오는 중…');
  try { subs = (await call({ action: 'subList', classCode: code, lesson: app.lesson })).list || []; recount(); paintInbox(); }
  catch (e) { say($('#inSay'), e.message, 'bad'); }
}
function viewLink(s, app, code) {
  const site = (p) => new URL(p, SITE_ROOT);
  if (s.kind === 'game') return site('games/game-workshop/play.html#g=' + b64u(s.data)).href;
  if (s.kind === 'book') return site('games/picture-book/read.html#b=' + b64u(s.data)).href;
  if (s.kind === 'link' && /^https:\/\//.test(s.data)) return s.data;
  if (s.kind === 'app') {
    let f = ''; try { f = JSON.parse(s.data).f || ''; } catch { /* 없음 */ }
    if (!f) return '';
    if (app.view === 'note') { const n = site('hub/spike/note.html'); n.searchParams.set('id', app.lesson.replace('lego-', '')); n.searchParams.set('f', f); n.searchParams.set('class', code); if (hubParam()) n.searchParams.set('hub', hubParam()); return n.href; }
    const u = site('games/app-invent/play.html'); u.searchParams.set('l', app.lesson); u.searchParams.set('f', f); u.searchParams.set('class', code); u.searchParams.set('t', '1');
    if (hubParam()) u.searchParams.set('hub', hubParam());
    return u.href;
  }
  return '';
}
async function mark(s, state, msg = '') {
  const app = inApp();
  await call({ action: 'subMark', classCode: $('#inClass').value, lesson: app.lesson, loginId: s.id, state, msg });
  s.state = state; s.msg = msg; recount(); paintInbox();
}
function recount() { const n = subs.filter((s) => s.state === 'wait').length, k = `${$('#inClass').value}|${inApp().lesson}`; if (n) waits.set(k, n); else waits.delete(k); paintWaits(); }
function paintInbox() {
  const tb = $('#inTable tbody'); tb.replaceChildren();
  const code = $('#inClass').value, app = inApp();
  const n = { wait: 0, ok: 0, back: 0 }; subs.forEach((s) => (n[s.state] = (n[s.state] || 0) + 1));
  const shelf = $('#inShelf'), shelfOn = app?.id === 'picture-book' && classOf(code); shelf.hidden = !shelfOn; if (shelfOn) shelf.href = siteLink('games/picture-book/shelf.html', classOf(code));
  say($('#inSay'), subs.length ? `모두 ${subs.length}개 · 기다림 ${n.wait} · 통과 ${n.ok} · 돌려보냄 ${n.back}` : '아직 낸 작품이 없어요');
  for (const s of subs) {
    const tr = document.createElement('tr'), href = viewLink(s, app, code);
    tr.innerHTML = `<td><b>${esc(s.id)}</b></td><td>${esc(app.view === 'note' ? '활동지' : KIND[s.kind] || s.kind)} · ${esc(s.title)}${s.kind === 'text' ? `<div class="hint">${esc(s.data)}</div>` : ''}</td><td>${esc(when(s.at))}</td><td>${esc(STATE[s.state] || s.state)}${s.msg ? ` · ${esc(s.msg)}` : ''}</td>
      <td><div class="row">${href ? `<a class="btn small" target="_blank"${app.view === 'note' ? ' rel="opener"' : ''} href="${esc(href)}">열어 보기</a>` : ''}${s.state !== 'ok' ? '<button class="btn small main" data-a="ok">통과</button>' : ''}<button class="btn small" data-a="back">돌려보내기</button><button class="btn small warn" data-a="del">지우기</button></div></td>`;
    const ok = $('[data-a=ok]', tr); if (ok) ok.onclick = () => act(ok, () => mark(s, 'ok'), $('#inSay'));
    $('[data-a=back]', tr).onclick = (e) => act(e.target, async () => { const m = prompt('아이에게 한마디 (비워도 돼요)', s.msg || ''); if (m !== null) await mark(s, 'back', m.slice(0, 80)); }, $('#inSay'));
    $('[data-a=del]', tr).onclick = (e) => act(e.target, async () => {
      if (!confirm(`${s.id} 작품을 제출함에서 지울까요?`)) return;
      await call({ action: 'subRemove', classCode: code, lesson: app.lesson, loginId: s.id }); subs = subs.filter((x) => x !== s); recount(); paintInbox();
    }, $('#inSay'));
    tb.append(tr);
  }
}
$('#inAllOk').onclick = (e) => act(e.target, async () => {
  const wait = subs.filter((s) => s.state === 'wait'); if (!wait.length) return say($('#inSay'), '기다리는 작품이 없어요');
  if (!confirm(`기다리는 작품 ${wait.length}개를 모두 통과시킬까요?`)) return;
  for (const s of wait) await mark(s, 'ok');
}, $('#inSay'));

// ---------- 진도·테마 ----------
const SEASONS = [['', '자동(지금 계절)'], ['spring', '봄'], ['summer', '여름'], ['autumn', '가을'], ['winter', '겨울']];
const COUNTRY = { korea: '한국' };
const weekName = {};   // 주차 → 나라 이름(내용 파일이 있는 주차만)
Promise.all(Object.entries(WEEKS).map(async ([w, f]) => { try { weekName[w] = COUNTRY[(await f()).default.country] || ''; } catch { /* 없음 */ } })).then(() => { if (!$('#p-plan').hidden) paintPlans(); });
function siteLink(path, c) { const u = new URL(path, SITE_ROOT); u.searchParams.set('class', c.code); if (hubParam()) u.searchParams.set('hub', hubParam()); return u.href; }
const worldLink = (page, c) => siteLink('hub/world/' + page, c);
function paintPlans() {
  const box = $('#plans'); box.replaceChildren();
  if (!S.classes.length) { box.innerHTML = '<p class="hint">먼저 반을 만들어 주세요.</p>'; return; }
  for (const c of S.classes.filter((x) => !x.hidden)) {
    const el = document.createElement('div'); el.className = 'cls';
    const reg = c.kind !== 'special';
    const weeks = Array.from({ length: 30 }, (_, i) => i + 1).map((w) => `<option value="${w}" ${w === (c.week || 1) ? 'selected' : ''}>${w}주차${weekName[w] ? ' · ' + weekName[w] : ' (내용 없음)'}</option>`).join('');
    el.innerHTML = `<div class="cls-top"><ttok-friend size="46" key="${esc(c.code)}"></ttok-friend><div><b>${esc(schoolName(c.school))} ${esc(c.name)}</b> <span class="tag">${reg ? '정규 · 세계여행' : esc(c.term || '특강') + ' · 계절'}</span></div></div>
      ${reg ? `<div class="inline"><span>진도</span><select data-a="week">${weeks}</select>
        <button class="btn small ${c.port ? '' : 'main'}" data-a="port">${c.port ? '⛵ 항구 닫기' : '⛵ 수업 마침 (항구 열기)'}</button></div>`
      : `<div class="inline"><span>계절 배경</span><select data-a="season">${SEASONS.map(([v, t]) => `<option value="${v}" ${v === (c.season || '') ? 'selected' : ''}>${t}</option>`).join('')}</select></div>`}
      <div class="playline"><div><b>놀이터</b><span>${playLine(c, seasonOf(c), esc)}</span></div><button class="btn small" data-a="plays">놀이 고르기</button></div>
      <div class="row">${reg ? `<a class="btn small" target="_blank" href="${esc(worldLink('tv.html', c))}">📺 교안</a>` : ''}<a class="btn small" target="_blank" href="${esc(worldLink('together.html', c))}">🧑‍🏫 함께 하기</a>${reg ? `<a class="btn small" target="_blank" href="${esc(worldLink('../voyage/', c))}">🙂 아이 화면</a>` : ''}</div>`;
    if (!reg) $('.cls-top', el).after(Today(c));
    const edit = (p) => act(null, async () => { S = await call({ action: 'classEdit', classCode: c.code, ...p }); paint(); paintPlans(); });
    if (reg) { const w = $('[data-a=week]', el), pt = $('[data-a=port]', el); w.onchange = () => edit({ week: +w.value }); pt.onclick = () => edit({ port: !c.port }); }
    const se = $('[data-a=season]', el); if (se) se.onchange = () => edit({ season: se.value });
    $('[data-a=plays]', el).onclick = () => pickPlays(c, seasonOf(c));
    box.append(el);
  }
}

// ---------- 받는 사람 칸(반 전체 · 아이 한 명) ----------
function fillTo(sel, ids, keep) {
  sel.replaceChildren(Object.assign(document.createElement('option'), { value: 'all', textContent: '반 전체' }), ...ids.map((id) => Object.assign(document.createElement('option'), { value: id, textContent: id })));
  if (keep && [...sel.options].some((o) => o.value === keep)) sel.value = keep;
}
const toLabel = (to) => (to === 'all' ? '반 전체' : to === 't' ? '선생님' : to);

// ---------- 쪽지함 ----------
let msgs = [], replyTo = '';
async function loadMsgs() {
  const code = $('#msgClass').value; msgs = []; $('#msgList').replaceChildren();
  if (!code) return say($('#msgSay'), '먼저 반을 만들어 주세요');
  say($('#msgSay'), '불러오는 중…');
  try {
    const d = await call({ action: 'msgList', classCode: code });
    msgs = d.list || []; fillTo($('#msgTo'), d.accounts || [], $('#msgTo').value);
    const fresh = new Set(msgs.filter((m) => m.to === 't' && !m.read).map((m) => m.id));
    paintMsgs(fresh);
    say($('#msgSay'), msgs.length ? `쪽지 ${msgs.length}개${fresh.size ? ` · 새로 온 쪽지 ${fresh.size}개` : ''}` : '아직 쪽지가 없어요');
    if (fresh.size) call({ action: 'msgReadAll', classCode: code }).catch(() => {});
  } catch (e) { say($('#msgSay'), e.message, 'bad'); }
}
function paintMsgs(fresh = new Set()) {
  const box = $('#msgList'); box.replaceChildren();
  const byId = new Map(msgs.map((m) => [m.id, m]));
  for (const m of msgs) {
    const kid = m.from !== 't', el = document.createElement('div');
    el.className = 'msg' + (kid ? ' kid' : '') + (fresh.has(m.id) ? ' new' : '');
    const re = m.re && byId.get(m.re);
    el.innerHTML = `<div class="head">${kid ? `<b>${esc(m.from)}</b> → 선생님` : `<b>선생님</b> → ${esc(toLabel(m.to))}`}<span>${esc(when(m.at))}</span>${fresh.has(m.id) ? '<span class="tag new">새</span>' : ''}</div>
      ${re ? `<div class="hint">↪ 「${esc(re.text.slice(0, 40))}」에 답장</div>` : ''}<div class="text">${esc(m.text)}</div>
      <div class="row">${kid ? '<button class="btn small" data-a="re">답장</button>' : ''}<button class="btn small warn" data-a="del">지우기</button></div>`;
    const r = $('[data-a=re]', el);
    if (r) r.onclick = () => { $('#msgTo').value = m.from; replyTo = m.id; $('#msgReTip').textContent = `${m.from}에게 답장 중 · 「${m.text.slice(0, 20)}」`; $('#msgText').focus(); };
    $('[data-a=del]', el).onclick = (e) => act(e.target, async () => {
      if (!confirm('이 쪽지를 지울까요? 아이 마이페이지에서도 사라져요.')) return;
      await call({ action: 'msgRemove', classCode: $('#msgClass').value, id: m.id }); msgs = msgs.filter((x) => x !== m); paintMsgs();
    }, $('#msgSay'));
    box.append(el);
  }
}
$('#msgTo').onchange = () => { replyTo = ''; $('#msgReTip').textContent = ''; };
$('#msgLoad').onclick = () => loadMsgs();
$('#msgForm').onsubmit = (e) => {
  e.preventDefault();
  const code = $('#msgClass').value, text = $('#msgText').value.trim(); if (!code || !text) return;
  act($('#msgForm .btn.main'), async () => {
    const r = await call({ action: 'msgSend', classCode: code, to: $('#msgTo').value, text, re: replyTo });
    msgs.unshift(r.msg); $('#msgText').value = ''; replyTo = ''; $('#msgReTip').textContent = ''; paintMsgs();
    say($('#msgSay'), `${toLabel(r.msg.to)}에게 쪽지를 보냈어요`, 'good');
  }, $('#msgSay'));
};

// ---------- 자료실 ----------
let files = [];
const kb = (n) => (n >= 1048576 ? (n / 1048576).toFixed(1) + 'MB' : Math.max(1, Math.round(n / 1024)) + 'KB');
async function loadFiles() {
  const code = $('#fileClass').value; files = []; paintFiles();
  if (!code) return say($('#fileSay'), '먼저 반을 만들어 주세요');
  say($('#fileSay'), '불러오는 중…');
  try { const d = await call({ action: 'fileList', classCode: code }); files = d.list || []; fillTo($('#fileTo'), d.accounts || [], $('#fileTo').value); paintFiles(); say($('#fileSay'), files.length ? `자료 ${files.length}개` : '아직 올린 자료가 없어요'); }
  catch (e) { say($('#fileSay'), e.message, 'bad'); }
}
function saveBlob(name, mime, b64) {
  const bin = atob(b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  const url = URL.createObjectURL(new Blob([u8], { type: mime || 'application/octet-stream' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name || '자료' }); document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
function paintFiles() {
  const tb = $('#fileTable tbody'); tb.replaceChildren();
  for (const f of files) {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td><b>${f.kind === 'link' ? '🔗' : '📄'} ${esc(f.title)}</b>${f.hidden ? ' <span class="tag off">숨김</span>' : ''}<div class="hint">${esc(f.note || '')}${f.kind === 'file' ? ` ${esc(f.name)} · ${kb(f.size || 0)}` : ''}</div></td><td>${esc(toLabel(f.to))}</td><td>${esc(when(f.at))}</td>
      <td><div class="row">${f.kind === 'link' ? `<a class="btn small" target="_blank" rel="noopener noreferrer" href="${esc(f.url)}">열기</a>` : '<button class="btn small" data-a="get">받기</button>'}<button class="btn small" data-a="hide">${f.hidden ? '보이기' : '숨기기'}</button><button class="btn small warn" data-a="del">지우기</button></div></td>`;
    const code = $('#fileClass').value, g = $('[data-a=get]', tr);
    if (g) g.onclick = () => act(g, async () => { const r = await call({ action: 'fileGetT', classCode: code, id: f.id }); saveBlob(r.name, r.mime, r.data); }, $('#fileSay'));
    $('[data-a=hide]', tr).onclick = (e) => act(e.target, async () => { const r = await call({ action: 'fileEdit', classCode: code, id: f.id, hidden: !f.hidden }); Object.assign(f, r.file); paintFiles(); }, $('#fileSay'));
    $('[data-a=del]', tr).onclick = (e) => act(e.target, async () => {
      if (!confirm(`「${f.title}」 자료를 지울까요?`)) return;
      await call({ action: 'fileRemove', classCode: code, id: f.id }); files = files.filter((x) => x !== f); paintFiles();
    }, $('#fileSay'));
    tb.append(tr);
  }
}
document.querySelectorAll('[name=fkind]').forEach((r) => { r.onchange = () => { const link = $('[name=fkind]:checked').value === 'link'; $('#fileOne').hidden = link; $('#linkOne').hidden = !link; }; });
$('#fileLoad').onclick = () => loadFiles();
const readB64 = (file) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = () => no(new Error('파일을 읽지 못했어요')); r.readAsDataURL(file); });
$('#fileForm').onsubmit = (e) => {
  e.preventDefault();
  const code = $('#fileClass').value; if (!code) return;
  act($('#fileForm .btn.main'), async () => {
    const kind = $('[name=fkind]:checked').value, title = $('#fileTitle').value.trim(), base = { action: 'fileAdd', classCode: code, kind, to: $('#fileTo').value, title, note: $('#fileNote').value.trim() };
    let p;
    if (kind === 'link') {
      const url = $('#fileUrl').value.trim();
      if (!/^https:\/\//.test(url)) throw new Error('https:// 로 시작하는 주소를 넣어 주세요');
      p = { ...base, url, title: title || '링크 자료' };
    } else {
      const file = $('#filePick').files[0]; if (!file) throw new Error('올릴 파일을 골라 주세요');
      if (file.size > 10 * 1024 * 1024) throw new Error('10MB가 넘어요. 구글 드라이브에 올리고 「링크 붙이기」로 넣어 주세요');
      say($('#fileSay'), '올리는 중… (파일이 크면 조금 걸려요)');
      p = { ...base, title: title || file.name, name: file.name, mime: file.type || 'application/octet-stream', data: await readB64(file) };
    }
    const r = await hubPost({ ...p, teacherKey: key() }, 120000);
    files.unshift(r.file); paintFiles();
    $('#fileTitle').value = ''; $('#fileNote').value = ''; $('#fileUrl').value = ''; $('#filePick').value = '';
    say($('#fileSay'), `「${r.file.title}」을(를) ${toLabel(r.file.to)}에게 올렸어요`, 'good');
  }, $('#fileSay'));
};

// 지난번 앞글자를 기억해요
try { $('#makePrefix').value = localStorage.getItem('bb.teacher.prefix') || ''; } catch { /* 없음 */ }
// 비밀번호 칸: 숫자만 들어가요
$('#makePin').addEventListener('input', (e) => { const v = e.target.value.replace(/[^0-9]/g, ''); if (v !== e.target.value) e.target.value = v; });
// 앞글자 칸: 띄어쓰기·기호를 쓰면 바로 알려 줘요
$('#makePrefix').addEventListener('input', (e) => { if (/[^a-zA-Z0-9가-힣ㄱ-ㅎㅏ-ㅣ-]/.test(e.target.value)) say($('#accSay'), '앞글자는 띄어쓰기·기호 없이 써 주세요', 'bad'); else say($('#accSay'), ''); });

// ---------- 시작 ----------
if (key() && Account.configured()) refresh().then(open).catch(() => { setKey(''); gate(); });
else gate();
