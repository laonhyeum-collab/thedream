// 🪄 교안 만들기 — 선생님은 과목·학년·차시·주요 내용만 적고, AI가 쓴 교안을 살펴본 뒤 「넣기」
// 모양은 ../common/auto.js 템플릿, AI·저장은 hub/backend/Code.gs (AI 열쇠는 저장소 스크립트 속성에만 있어요)
import { hubPost, Account } from '../../hub/account.js';
import { HUB_APPS, FREE_APPS, SITE_ROOT } from '../../hub/apps.js';
import { SUBJECTS, subjectOf, normalize, buildPages, esc } from '../common/auto.js';

const $ = (s, el = document) => el.querySelector(s);
const TK = 'bb.teacherKey', DRAFT = 'lesson-make.draft', FORM = 'lesson-make.form';
const key = () => { try { return sessionStorage.getItem(TK) || ''; } catch { return ''; } };
const setKey = (v) => { try { v ? sessionStorage.setItem(TK, v) : sessionStorage.removeItem(TK); } catch { /* 이번 탭만 */ } };
const call = (p, t) => hubPost({ ...p, teacherKey: key() }, t);
const load = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const save = (k, v) => { try { v ? localStorage.setItem(k, JSON.stringify(v)) : localStorage.removeItem(k); } catch { /* 저장 못 해도 이번엔 돼요 */ } };
function say(el, t, kind = '') { el.textContent = t; el.className = 'say' + (kind ? ' ' + kind : ''); }

let D = null;      // 지금 살펴보는 초안 { id?, meta, topic, content }
let before = null; // 「되돌리기」용
let cur = 'cover', ready = false, hasAi = false;

// ---------- 화면 바꾸기 ----------
function screen(name) {
  ['gate', 'write', 'review', 'done'].forEach((x) => { $('#' + x).hidden = x !== name; });
  const i = ['write', 'review', 'done'].indexOf(name);
  $('#flow').hidden = i < 0; document.querySelectorAll('#flow li').forEach((l, j) => l.classList.toggle('on', j === i));
  scrollTo(0, 0);
}
let tick = 0;
async function waiting(title, fn) {
  const t0 = Date.now(), upd = () => { $('#waitS').textContent = `보통 10~40초쯤 걸려요 · ${Math.round((Date.now() - t0) / 1000)}초`; };
  $('#waitT').textContent = title; upd(); $('#wait').hidden = false; tick = setInterval(upd, 1000);
  try { return await fn(); } finally { clearInterval(tick); $('#wait').hidden = true; }
}

// ---------- 들어가기 ----------
const OLD = /반을 찾지 못했어요|모르는 요청/;   // 저장소가 예전 버전이면 새 요청을 몰라요
const human = (e) => (OLD.test(e.message) ? '저장소(Code.gs)를 새 버전으로 다시 배포해 주세요.' : e.message);
async function enter() {
  const r = await call({ action: 'lessonReady' });
  hasAi = r.ai; $('#noAi').hidden = hasAi; $('#make').disabled = !hasAi;
  screen('write'); paintMine();
  call({ action: 'hubState' }).then((d) => { $('#schools').innerHTML = (d.schools || []).map((s) => `<option>${esc(s.name)}`).join(''); }).catch(() => {});
}
async function gate() {
  if (key()) { try { return await enter(); } catch (e) { if (/열쇠/.test(e.message)) setKey(''); else say($('#gateSay'), human(e), 'bad'); } }
  screen('gate'); $('#tkey').focus();
}
$('#enter').onclick = async () => {
  if (!Account.configured()) return say($('#gateSay'), '저장소가 아직 연결되지 않았어요.', 'bad');
  setKey($('#tkey').value.trim()); say($('#gateSay'), '확인하는 중…');
  try { await enter(); } catch (e) { setKey(''); say($('#gateSay'), human(e), 'bad'); }
};
$('#tkey').onkeydown = (e) => { if (e.key === 'Enter') $('#enter').click(); };

// ---------- 1. 적기 ----------
$('#subs').innerHTML = SUBJECTS.map((s, i) => `<label data-cat="${s.cat}"><input type="radio" name="sub" value="${s.id}"${i ? '' : ' checked'}>${s.emoji} ${s.name}</label>`).join('');
const APPS = [...HUB_APPS, ...FREE_APPS];
$('#app').innerHTML = '<option value="">없음</option>' + APPS.map((a) => `<option value="${a.id}">${a.emoji} ${esc(a.name)}</option>`).join('');
const IN = ['grade', 'n', 'topic', 'course', 'school', 'minutes', 'app'];
const readForm = () => ({ subject: $('[name=sub]:checked').value, ...Object.fromEntries(IN.map((k) => [k, $('#' + k).value.trim()])) });
function fillForm(f) { if (!f) return; const r = $(`[name=sub][value="${f.subject}"]`); if (r) r.checked = true; IN.forEach((k) => { if (f[k] != null) $('#' + k).value = f[k]; }); if (f.course || f.school || f.app) $('#more').open = true; }
fillForm(load(FORM));
$('#form').oninput = () => save(FORM, readForm());
function metaOf(f) {
  const s = subjectOf(f.subject), a = APPS.find((x) => x.id === f.app);
  return { subject: s.id, subjectName: s.name, course: f.course || s.name, school: f.school, grade: f.grade, n: Math.max(1, Math.min(99, Math.floor(+f.n) || 1)), minutes: Math.max(10, Math.min(240, Math.floor(+f.minutes) || 40)),
    ...(a ? { app: { url: new URL(a.path, SITE_ROOT).href, label: a.name } } : {}) };
}
$('#form').onsubmit = async (e) => {
  e.preventDefault();
  const f = readForm(), sayEl = $('#makeSay');
  if (!f.grade) { say(sayEl, '학년을 적어 주세요.', 'bad'); return $('#grade').focus(); }
  if (!f.topic) { say(sayEl, '주요 내용을 적어 주세요.', 'bad'); return $('#topic').focus(); }
  say(sayEl, ''); const meta = metaOf(f);
  try {
    const r = await waiting('AI가 교안을 쓰고 있어요', () => call({ action: 'lessonDraft', meta, topic: f.topic }, 180000));
    before = null; open({ meta, topic: f.topic, content: normalize(r.content) });
  } catch (err) { say(sayEl, human(err), 'bad'); }
};

// ---------- 넣은 교안 ----------
async function paintMine() {
  const box = $('#mine'), d0 = load(DRAFT);
  const keep = d0?.content ? `<div class="it"><b>✏️ 살펴보던 교안</b><small>${esc(d0.content.title)} · 아직 안 넣었어요</small><button class="btn small" id="resume">이어서 보기</button></div>` : '';
  let list = [];
  try { list = (await call({ action: 'lessonCards' })).list; } catch (e) { box.innerHTML = keep + `<p class="hint">${esc(human(e))}</p>`; }
  if (list.length || !box.querySelector('.hint') || /불러오는/.test(box.textContent)) box.innerHTML = keep + (list.slice().reverse().map((c) => `<div class="it" data-id="${esc(c.id)}"><b>${esc(c.title)}</b><small>${esc([c.meta.course, c.meta.grade, c.meta.n + '차시'].filter(Boolean).join(' · '))}</small>
    <a class="btn small" href="../auto.html?id=${esc(c.id)}">열기</a><button class="btn small" data-do="edit">고치기</button><button class="btn small warn" data-do="del">지우기</button></div>`).join('') || '<p class="hint">아직 넣은 교안이 없어요.</p>');
  const rs = $('#resume'); if (rs) rs.onclick = () => open(d0);
  box.onclick = async (e) => {
    const b = e.target.closest('[data-do]'); if (!b) return;
    const it = b.closest('.it'), id = it.dataset.id; b.disabled = true;
    try {
      if (b.dataset.do === 'edit') { const r = await call({ action: 'lessonGet', id }); before = null; open({ id, meta: r.meta, topic: r.topic, content: normalize(r.content) }); }
      else if (confirm(`「${it.querySelector('b').textContent}」 교안을 지울까요?`)) { await call({ action: 'lessonRemove', id }); if (D?.id === id || d0?.id === id) save(DRAFT, null); await paintMine(); }
    } catch (err) { alert(human(err)); } finally { b.disabled = false; }
  };
}

// ---------- 2. 살펴보기 ----------
function open(d) {
  D = d; cur = 'cover'; ready = false; keepDraft(); screen('review'); say($('#reSay'), ''); $('#ask').disabled = !hasAi;
  $('#view').src = '../auto.html?draft=1&p=1'; paintReview();
}
const keepDraft = () => save(DRAFT, D);
const pagesNow = () => buildPages(D.content, D.meta).pages;
function sendView() {
  if (!ready) return;
  const p = Math.max(0, pagesNow().findIndex((x) => x.id === cur));
  $('#view').contentWindow.postMessage({ lessonDraft: { content: D.content, meta: D.meta, p } }, location.origin);
}
addEventListener('message', (e) => { if (e.origin === location.origin && e.source === $('#view').contentWindow && e.data?.lessonReady) { ready = true; sendView(); } });
function fitView() { const tv = $('.tv'); if (tv.clientWidth) $('#view').style.transform = `scale(${tv.clientWidth / 1600}, ${tv.clientHeight / 900})`; }
new ResizeObserver(fitView).observe($('.tv'));
$('#undo').onclick = () => { if (!before) return; D.content = before; before = null; keepDraft(); paintReview(); say($('#reSay'), '되돌렸어요.', 'good'); };

const NAMES = { cover: '표지', goal: '목표', open: '앱 열기', mission: '미션', quiz: '확인 문제', end: '배운 것' };
function paintReview() {
  D.content = normalize(D.content);   // 비운 칸을 정리해서 쪽 번호와 칸이 어긋나지 않게
  const ids = pagesNow().map((p) => p.id); if (!ids.includes(cur)) cur = ids[0];
  $('#undo').hidden = !before;
  $('#tabs').innerHTML = ids.map((id) => `<button data-id="${id}" class="${id === cur ? 'on' : ''}">${NAMES[id] || '활동 ' + id.slice(3)}</button>`).join('');
  $('#tabs').onclick = (e) => { const b = e.target.closest('button'); if (b) { cur = b.dataset.id; paintReview(); } };
  paintEdit(); sendView();
}
// 고치는 칸: data-p 는 내용 안의 자리(예: acts.0.title), data-lines 는 한 줄에 하나씩
const get = (path) => path.split('.').reduce((o, k) => o?.[k], D.content);
const set = (path, v) => { const ks = path.split('.'), last = ks.pop(); ks.reduce((o, k) => o[k], D.content)[last] = v; };
const inp = (label, path, max) => `<label>${label}<input data-p="${path}" maxlength="${max}" value="${esc(get(path))}" autocomplete="off"></label>`;
const area = (label, path, max, rows = 2) => `<label>${label}<textarea data-p="${path}" maxlength="${max}" rows="${rows}">${esc(get(path))}</textarea></label>`;
const lns = (label, path) => `<label>${label} <small>한 줄에 하나씩</small><textarea data-p="${path}" data-lines rows="${Math.max(4, get(path).length * 2)}">${esc(get(path).join('\n'))}</textarea></label>`;
const emo = (path, rest) => `<div class="em">${inp('그림', path + '.emoji', 8)}${rest}</div>`;
function paintEdit() {
  const c = D.content, i = +cur.slice(3) - 1; let h = '';
  if (cur === 'cover') h = `<h3>표지</h3>${emo0()}${area('한 줄 소개', 'sub', 60)}${area('선생님 메모 (📝 를 눌러야 보여요)', 'memo', 600, 4)}`;
  else if (cur === 'goal') h = `<h3>목표</h3>${c.goals.map((_, j) => emo(`goals.${j}`, area(`목표 ${j + 1}`, `goals.${j}.text`, 60))).join('')}`;
  else if (cur === 'open') h = '<h3>앱 열기</h3><p class="hint">고른 앱의 QR이 저절로 들어가요.</p>';
  else if (cur === 'mission') h = `<h3>미션</h3>${c.missions.map((_, j) => `<div class="box">${emo(`missions.${j}`, inp(`미션 ${j + 1}`, `missions.${j}.title`, 30))}${lns('하는 방법', `missions.${j}.steps`)}</div>`).join('')}`;
  else if (cur === 'quiz') h = `<h3>확인 문제</h3><p class="hint">동그라미가 정답이에요.</p>${c.quiz.map((q, j) => `<div class="box">${area(`문제 ${j + 1}`, `quiz.${j}.q`, 120)}${q.opts.map((_, k) => `<div class="opt"><input type="radio" name="a${j}" data-a="${j}" value="${k}" aria-label="${k + 1}번이 정답"${q.a === k ? ' checked' : ''}><input type="text" data-p="quiz.${j}.opts.${k}" maxlength="40" value="${esc(q.opts[k])}" aria-label="보기 ${k + 1}"></div>`).join('')}${area('까닭', `quiz.${j}.why`, 120)}</div>`).join('')}`;
  else if (cur === 'end') h = `<h3>배운 것</h3>${c.learned.map((_, j) => `<div class="box">${emo(`learned.${j}`, inp('낱말', `learned.${j}.word`, 20))}${area('풀이', `learned.${j}.text`, 50)}</div>`).join('')}`;
  else h = `<h3>활동 ${i + 1}</h3>${emo(`acts.${i}`, inp('제목', `acts.${i}.title`, 30))}${lns('하는 방법', `acts.${i}.steps`)}${inp('핵심 한마디', `acts.${i}.point`, 60)}${area('도움말', `acts.${i}.tip`, 120)}<label>시간(분)<input type="number" min="0" max="90" data-p="acts.${i}.minutes" data-num value="${c.acts[i].minutes}"></label>${area('선생님 메모 (📝 를 눌러야 보여요)', `acts.${i}.memo`, 600, 4)}${c.acts.length > 1 ? '<button class="btn small warn" id="cut">이 활동 빼기</button>' : ''}`;
  $('#edit').innerHTML = h;
  const cut = $('#cut'); if (cut) cut.onclick = () => { before = structuredClone(D.content); D.content.acts.splice(i, 1); keepDraft(); paintReview(); say($('#reSay'), '활동을 뺐어요. 「되돌리기」로 되살릴 수 있어요.', 'good'); };
}
function emo0() { return `<div class="em">${inp('그림', 'emoji', 8)}${inp('제목', 'title', 30)}</div>`; }
let later = 0;
$('#edit').oninput = (e) => {
  const t = e.target;
  if (t.dataset.a != null) D.content.quiz[t.dataset.a].a = +t.value;
  else if (t.dataset.p) set(t.dataset.p, 'lines' in t.dataset ? t.value.split('\n').map((x) => x.trim()).filter(Boolean) : 'num' in t.dataset ? Math.max(0, Math.min(90, +t.value || 0)) : t.value);
  keepDraft(); clearTimeout(later); later = setTimeout(sendView, 200);
};
$('#edit').onkeydown = (e) => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') e.preventDefault(); };
$('#askForm').onsubmit = async (e) => {
  e.preventDefault(); const ask = $('#ask').value.trim(); if (!ask) return;
  try {
    const r = await waiting('AI가 고치고 있어요', () => call({ action: 'lessonDraft', meta: D.meta, topic: D.topic || D.content.title, prev: D.content, ask }, 180000));
    before = D.content; D.content = normalize(r.content); $('#ask').value = ''; keepDraft(); paintReview(); say($('#reSay'), '고쳤어요. 마음에 안 들면 「되돌리기」를 눌러요.', 'good');
  } catch (err) { say($('#reSay'), human(err), 'bad'); }
};
$('#big').onclick = () => { const p = Math.max(0, pagesNow().findIndex((x) => x.id === cur)); window.open(`../auto.html?draft=1&p=${p + 1}`, '_blank'); };
$('#back').onclick = () => { screen('write'); paintMine(); };

// ---------- 3. 넣기 ----------
$('#put').onclick = async () => {
  const b = $('#put'); b.disabled = true; say($('#reSay'), '넣는 중…');
  try {
    if (!D.content.title.trim()) throw new Error('표지 제목을 써 주세요.');
    const r = await call({ action: 'lessonSave', id: D.id, meta: D.meta, topic: D.topic, content: normalize(D.content) }, 60000);
    save(DRAFT, null); say($('#reSay'), '');
    $('#doneT').textContent = `${r.card.meta.course} ${r.card.meta.n}차시 「${r.card.title}」`;
    $('#doneOpen').href = `../auto.html?id=${r.card.id}`;
    $('#nextN').textContent = `${r.card.meta.n + 1}차시 만들기`;
    screen('done');
  } catch (err) { say($('#reSay'), human(err), 'bad'); } finally { b.disabled = false; }
};
$('#nextN').onclick = () => {
  const m = D.meta, a = m.app && APPS.find((x) => x.name === m.app.label);
  fillForm({ subject: m.subject, grade: m.grade, n: m.n + 1, topic: '', course: m.course === m.subjectName ? '' : m.course, school: m.school, minutes: m.minutes, app: a ? a.id : '' });
  save(FORM, readForm()); screen('write'); paintMine(); $('#topic').focus();
};
$('#newOne').onclick = () => { screen('write'); paintMine(); };
gate();
