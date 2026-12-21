// 세상에 없던 앱 발명 — 화면: 들어가기 → ① 기획 → ② 프롬프트 → ③ 만들기·고치기 → ④ 함께 해 보기
import * as I from './invent.js';
import * as S from './store.js';
import '../../../friends/friends.js';   // 말랑 떡 친구들: <ttok-friend> (열 때마다 무작위 친구)

const $ = (id) => document.getElementById(id);
const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const STEPS = [
  { id: 'plan', t: '① 앱 기획' }, { id: 'prompt', t: '② 프롬프트' },
  { id: 'build', t: '③ 만들기·고치기' }, { id: 'share', t: '④ 함께 해 보기' },
];
const GEM_HOME = 'https://gemini.google.com/app';

let cfg = { ok: false, gemUrl: '' };
let who = '';            // 로그인 아이디(번호·별명) 또는 'guest'
let W = blank();         // 기획서·프롬프트 (계정에 저장)
let code = '';           // 앱 코드 (이 노트북에 저장, 올리면 저장소에도)
let ranOk = false;       // 실행해서 화면이 떴는지
let sub = null;          // 내가 낸 앱 상태
let liveFrame = null;    // 작업대 미리보기 칸
let overApp = null;      // 크게 보기 중인 친구 앱 { f, cheer }

function blank() { return { mode: 'card', cards: null, redrawn: false, idea: '', sys: '', plan: {}, prompt: '', step: 'plan', at: 0 }; }
const lsKey = (k) => `app-invent.${I.C.lesson}.${k}.${who || 'guest'}`;   // 수업(내용 파일)마다 따로
function lsGet(k, d) { try { const v = localStorage.getItem(lsKey(k)); return v == null ? d : JSON.parse(v); } catch { return d; } }
function lsSet(k, v) { try { localStorage.setItem(lsKey(k), JSON.stringify(v)); } catch { /* 공간이 없으면 저장소 저장만 */ } }

let toastT = 0;
function toast(m) { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2200); }
function say(id, m, bad = false) { const e = $(id); e.textContent = m || ''; e.classList.toggle('bad', !!bad); }
async function copy(text, label = '복사했어요') {
  try { await navigator.clipboard.writeText(text); toast('📋 ' + label); }
  catch { const t = document.createElement('textarea'); t.value = text; document.body.append(t); t.select(); try { document.execCommand('copy'); toast('📋 ' + label); } catch { toast('복사가 안 돼요. 직접 골라서 복사해 주세요'); } t.remove(); }
}
function keep() { W.at = Date.now(); lsSet('work', W); }

// ---------- 단계 ----------
function done(step) {
  if (step === 'plan') return I.planDone(W.plan);
  if (step === 'prompt') return String(W.prompt || '').trim().length >= 20;
  if (step === 'build') return !!code && ranOk;
  if (step === 'share') return !!sub;
  return false;
}
function show(step) {
  if (!who) step = 'login';
  for (const s of ['login', ...STEPS.map((x) => x.id)]) $('p-' + s).hidden = s !== step;
  if (step !== 'login') { W.step = step; lsSet('work', W); }   // 화면 이동은 고친 시각(at)을 바꾸지 않아요 — 다른 노트북 기록을 덮지 않게
  $('steps').hidden = step === 'login';
  $('steps').innerHTML = STEPS.map((s) => `<button data-go="${s.id}" aria-current="${s.id === step}">${s.t}${done(s.id) ? ' ✅' : ''}</button>`).join('');
  if (step === 'plan') renderPlan();
  if (step === 'prompt') renderPrompt();
  if (step === 'build') renderBuild();
  if (step === 'share') renderShare();
  nextBar(step);
  scrollTo({ top: 0, behavior: 'smooth' });
}
function nextBar(step) {
  document.querySelectorAll('.nextbar').forEach((e) => e.remove());
  const i = STEPS.findIndex((s) => s.id === step);
  if (i < 0 || i >= STEPS.length - 1 || !done(step)) return;
  const bar = document.createElement('div');
  bar.className = 'nextbar';
  bar.innerHTML = `<button class="btn go big" data-go="${STEPS[i + 1].id}">✅ 다 했어요! 다음: ${STEPS[i + 1].t} ➜</button>`;
  $('p-' + step).append(bar);
}
const refreshNext = () => { const s = W.step; nextBar(s); $('steps').querySelectorAll('button').forEach((b, i) => { b.textContent = STEPS[i].t + (done(STEPS[i].id) ? ' ✅' : ''); }); };
document.addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) show(b.dataset.go); });

// ---------- 🔑 들어가기 ----------
// 내용 파일 고르기: 주소 ?set=이름 → content/이름.js (없으면 기본 내용)
async function loadContent() {
  const name = I.setName(new URLSearchParams(location.search).get('set'));
  if (name) {
    try { I.useContent((await import(`../content/${name}.js`)).default); }
    catch { toast('내용 파일을 찾지 못해서 기본 내용으로 열었어요'); }
  }
  S.setLesson(I.C.lesson);
  document.querySelector('.top h1').textContent = I.C.title;
  document.title = I.C.title.replace(/^\P{L}+/u, '');
}
async function start() {
  await loadContent();
  cfg = await S.config();
  if (!cfg.gemUrl && /^https:\/\/(gemini\.google\.com|g\.co)\//.test(I.C.gemUrl || '')) cfg = { ...cfg, gemUrl: I.C.gemUrl };
  const a = await S.auth();
  if (a) { who = a.loginId; afterLogin(); return; }
  if (!cfg.ok) { say('loginSay', '우리 반 저장소가 아직 연결되지 않았어요. 연습은 아래 단추로 해요.'); $('guestBtn').hidden = false; }
  $('loginClass').value = cfg.classCode || ''; $('classNow').textContent = cfg.classCode || '';
  show('login');
}
$('loginBtn').onclick = async () => {
  const id = $('loginId').value.trim(), pin = $('loginPin').value.trim();
  if (!id || !pin) { say('loginSay', '아이디와 비밀번호를 넣어 주세요', true); return; }
  $('loginBtn').disabled = true; say('loginSay', '들어가는 중…');
  try {
    const cls = $('loginClass').value.trim();
    if (cls && cls !== cfg.classCode) { cfg = await S.setClass(cls); $('classNow').textContent = cls; }
    const a = await S.login(id, pin); who = a.loginId; say('loginSay', ''); afterLogin(); }
  catch (e) { say('loginSay', /맞지 않아요/.test(e.message) ? e.message + ` (반 코드 ${cfg.classCode || '-'} 의 아이디가 맞는지 확인해요)` : e.message, true); }
  finally { $('loginBtn').disabled = false; }
};
$('loginPin').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('loginBtn').click(); });
$('guestBtn').onclick = () => { who = 'guest'; afterLogin(); };
$('logoutBtn').onclick = () => { if (who !== 'guest') S.logout(); who = ''; W = blank(); code = ''; sub = null; ranOk = false; $('who').textContent = ''; $('logoutBtn').hidden = true; show('login'); };

async function afterLogin() {
  $('who').textContent = who === 'guest' ? '🧪 연습' : '🙂 ' + who;
  $('logoutBtn').hidden = false;
  W = { ...blank(), ...lsGet('work', {}) };
  code = lsGet('code', '') || '';
  ranOk = !!code;
  show(W.step || 'plan');
  if (who === 'guest') return;
  try {
    const r = await S.loadWork();
    if (r && (r.at || 0) > (W.at || 0)) { W = { ...blank(), ...r }; lsSet('work', W); show(W.step || 'plan'); toast('☁️ 내 기획서를 불러왔어요'); }
  } catch (e) { toast(e.message); }
  try { sub = await S.mine(); if (sub) refreshNext(); } catch { /* 나중에 */ }
}
async function saveCloud(sayId) {
  keep();
  if (who === 'guest') { say(sayId, '💾 이 노트북에 저장했어요'); return; }
  say(sayId, '저장하는 중…');
  try { await S.saveWork(W); say(sayId, '💾 내 계정에 저장했어요. 다른 노트북에서도 이어서 할 수 있어요'); }
  catch (e) { say(sayId, '이 노트북에는 저장했어요. ' + e.message, true); }
}

// ---------- ① 기획 ----------
function renderPlan() {
  $('modeCard').setAttribute('aria-checked', W.mode === 'card');
  $('modeFree').setAttribute('aria-checked', W.mode === 'free');
  $('cardArea').hidden = W.mode !== 'card';
  $('freeArea').hidden = W.mode !== 'free';
  renderCards();
  $('examples').innerHTML = I.EXAMPLES.map((x) => `<div><b>${esc(x.name)}</b>${esc(I.genre(x.g).name)} + ${esc(I.system(x.s).name)} + ${esc(I.topic(x.t).name)}<br>${esc(x.one)}</div>`).join('');
  $('idea').value = W.idea || '';
  $('sysPick').innerHTML = I.SYSTEMS.map((s) => `<button data-sys="${s.id}" aria-pressed="${W.sys === s.id}"><b>${s.icon} ${esc(s.name)}</b>${esc(s.how)}</button>`).join('');
  const p = I.cleanPlan(W.plan);
  $('planForm').innerHTML = I.PLAN_FIELDS.map((f) => `<label>${f.label}<input data-plan="${f.k}" maxlength="${f.max}" placeholder="${esc(f.ph)}" value="${esc(p[f.k])}"></label>`).join('');
}
function renderCards() {
  const c = W.cards;
  if (!c) {
    $('cards3').innerHTML = ['기본 장르', '특별 시스템', '소재'].map(() => '<div class="icard back">❔</div>').join('');
    $('drawRow').hidden = false; $('formula').textContent = ''; $('redrawTip').textContent = ''; return;
  }
  const g = I.genre(c.g), s = I.system(c.s), t = I.topic(c.t);
  const re = (k) => (W.redrawn ? '' : `<button class="btn sm" data-redraw="${k}">🔄 이 카드만 다시</button>`);
  $('cards3').innerHTML =
    `<div class="icard g"><span class="kind">기본 장르</span><span class="ic">${g.icon}</span><b>${esc(g.name)}</b><p>${esc(g.mean)}</p>${re('g')}</div>`
    + `<div class="icard s"><span class="kind">특별 시스템</span><span class="ic">${s.icon}</span><b>${esc(s.name)}</b><p>${esc(s.how)}</p>${re('s')}</div>`
    + `<div class="icard t"><span class="kind">소재</span><span class="ic">${t.icon}</span><b>${esc(t.name)}</b>${re('t')}</div>`;
  $('drawRow').hidden = true;
  $('formula').innerHTML = `${g.icon} ${esc(g.name)} ＋ ${s.icon} ${esc(s.name)} ＋ ${t.icon} ${esc(t.name)}`;
  $('redrawTip').textContent = W.redrawn ? '다시 뽑기 찬스를 썼어요. 이 카드로 기획해요!' : '🎁 다시 뽑기 찬스: 마음에 안 드는 카드 한 장을 한 번만 바꿀 수 있어요';
}
$('modeCard').onclick = () => { W.mode = 'card'; if (W.cards) W.sys = W.cards.s; keep(); renderPlan(); };
$('modeFree').onclick = () => { W.mode = 'free'; keep(); renderPlan(); };
$('drawBtn').onclick = () => { W.cards = I.draw(); W.redrawn = false; W.sys = W.cards.s; keep(); renderCards(); };
$('cards3').addEventListener('click', (e) => {
  const b = e.target.closest('[data-redraw]'); if (!b || W.redrawn) return;
  W.cards = I.redraw(W.cards, b.dataset.redraw); W.redrawn = true; W.sys = W.cards.s; keep(); renderCards();
});
$('idea').addEventListener('input', () => { W.idea = $('idea').value; keep(); });
$('sysPick').addEventListener('click', (e) => {
  const b = e.target.closest('[data-sys]'); if (!b) return;
  W.sys = W.sys === b.dataset.sys ? '' : b.dataset.sys; keep();
  $('sysPick').querySelectorAll('[data-sys]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.sys === W.sys));
});
$('planForm').addEventListener('input', (e) => {
  const k = e.target.dataset.plan; if (!k) return;
  W.plan = { ...W.plan, [k]: e.target.value }; keep(); refreshNext();
});
$('planSave').onclick = async () => {
  if (!I.planDone(W.plan)) { say('planSay', '📛 앱 이름, 👆 하는 일, 💬 한 문장 소개는 꼭 써 주세요', true); return; }
  W.plan = I.cleanPlan(W.plan); await saveCloud('planSay'); refreshNext();
};
$('toPrompt').onclick = () => show('prompt');

// ---------- ② 프롬프트 ----------
const gemHref = () => cfg.gemUrl || GEM_HOME;
function renderPrompt() {
  $('draft').value = I.promptDraft(W);
  $('gemOpen1').href = gemHref(); $('gemOpen2').href = gemHref();
  const what = W.mode === 'card' && W.cards ? I.formula(W.cards) : (String(W.idea || '').trim() || I.cleanPlan(W.plan).one || '내 아이디어');
  $('searchAsk').textContent = I.searchAsk(what);
  const sys = W.sys ? [I.system(W.sys)] : I.SYSTEMS;
  $('sysEx').innerHTML = sys.map((s) => `<li>${s.icon} ${esc(s.name)}: “${esc(s.ex)}”</li>`).join('');
  $('prompt').value = W.prompt || '';
  $('promptCount').textContent = `${(W.prompt || '').length} / 3000`;
}
$('copyDraft').onclick = () => copy($('draft').value, '초안을 복사했어요. Gem에 붙여 넣어요');
$('copyAsk').onclick = () => copy($('searchAsk').textContent);
$('prompt').addEventListener('input', () => { W.prompt = $('prompt').value; $('promptCount').textContent = `${W.prompt.length} / 3000`; keep(); refreshNext(); });
$('promptSave').onclick = async () => {
  if (String(W.prompt || '').trim().length < 20) { say('promptSay', 'Gem이 만들어 준 프롬프트를 붙여 넣어 주세요', true); return; }
  await saveCloud('promptSay'); refreshNext();
};

// ---------- ③ 만들기·고치기 ----------
function renderBuild() {
  $('code').value = code;
  $('codeInfo').textContent = code ? `(${code.length.toLocaleString()}글자)` : '';
  $('help').innerHTML = I.HELP.map((h) => `<li>${esc(h)}</li>`).join('');
  $('undoCode').disabled = !lsGet('prev', '');
  renderFix();
  if (code && !liveFrame) run(false);
  if (!code && who !== 'guest' && sub && sub.kind === 'app') offerMine();
}
async function offerMine() {
  say('codeSay', '');
  const b = document.createElement('button');
  b.className = 'btn sm'; b.textContent = '☁️ 내가 올린 앱 코드 불러오기';
  b.onclick = async () => {
    b.disabled = true;
    try { const f = JSON.parse(sub.data).f; const r = await S.getApp(f); code = r.html || ''; lsSet('code', code); renderBuild(); run(); }
    catch (e) { say('codeSay', e.message, true); b.disabled = false; }
  };
  $('codeSay').append(b);
}
function frameFor(html) {
  const f = document.createElement('iframe');
  f.setAttribute('sandbox', I.SANDBOX);
  f.setAttribute('title', '내 앱');
  f.srcdoc = I.previewDoc(html);
  return f;
}
function run(scroll = true) {
  const raw = $('code').value;
  const html = I.extractHtml(raw);
  if (!html) { say('codeSay', 'Gem이 준 코드를 먼저 붙여 넣어 주세요', true); return; }
  if (!I.looksLikeHtml(html)) { say('codeSay', '코드가 아닌 것 같아요. Gem에게 “HTML 한 파일로 줘”라고 해 봐요', true); return; }
  if (html.length > I.MAX_CODE) { say('codeSay', '코드가 너무 길어요(20만 글자까지). Gem에게 더 짧게 만들어 달라고 해요', true); return; }
  if (html !== raw) { $('code').value = html; toast('✂️ 설명 글은 빼고 코드만 골랐어요'); }
  code = html; lsSet('code', code);
  $('codeInfo').textContent = `(${code.length.toLocaleString()}글자)`;
  $('bug').hidden = true; $('fixErr').value = ''; renderFix();
  $('frameWrap').innerHTML = ''; liveFrame = frameFor(code); $('frameWrap').append(liveFrame);
  ranOk = true; say('codeSay', '▶ 실행했어요. 오른쪽에서 해 봐요'); refreshNext();
  if (scroll && innerWidth < 760) $('frameWrap').scrollIntoView({ behavior: 'smooth' });
}
$('runBtn').onclick = () => run();
$('saveCode').onclick = () => {
  const html = I.extractHtml($('code').value);
  if (!html) { say('codeSay', '저장할 코드가 없어요', true); return; }
  const old = lsGet('code', '');
  if (old && old !== html) lsSet('prev', old);
  code = html; lsSet('code', code); $('undoCode').disabled = !lsGet('prev', '');
  say('codeSay', '💾 이 노트북에 저장했어요. ④에서 올리면 선생님께도 가요');
};
$('undoCode').onclick = () => {
  const prev = lsGet('prev', ''); if (!prev) return;
  if (!confirm('바로 전 저장본으로 되돌릴까요? 지금 코드는 사라져요')) return;
  $('code').value = prev; run(); say('codeSay', '↩️ 이전 저장본으로 되돌렸어요');
};
$('clearCode').onclick = () => {
  if (!$('code').value || !confirm('코드 칸을 비울까요? (저장본은 남아요)')) return;
  $('code').value = ''; $('frameWrap').innerHTML = '<p class="empty"><ttok-friend size="90" key="app" mood="open"></ttok-friend><br>▶ 실행을 누르면 여기에 앱이 떠요</p>'; liveFrame = null;
};
$('code').addEventListener('paste', () => setTimeout(() => run(), 30));
$('copyPrompt').onclick = () => (W.prompt ? copy(W.prompt, '내 프롬프트를 복사했어요. Gem에 붙여 넣어요') : toast('② 에서 프롬프트를 먼저 저장해요'));
$('bigView').onclick = () => { if (!code) { toast('먼저 ▶ 실행해요'); return; } openOver(code, I.cleanPlan(W.plan).name || '내 앱', null); };

// 미리보기 칸에서 오는 오류 알림 (내 작업대 칸에서 온 것만)
addEventListener('message', (e) => {
  const d = e.data; if (!d || d.aiw !== 1) return;
  const fromLive = liveFrame && e.source === liveFrame.contentWindow;
  const fromOver = $('overFrame').firstChild && e.source === $('overFrame').firstChild.contentWindow && !overApp;
  if (!fromLive && !fromOver) return;
  $('bugText').textContent = '⚠️ 앱 오류: ' + String(d.msg || '').slice(0, 200);
  $('bug').hidden = false;
});
$('bugUse').onclick = () => { $('fixErr').value = $('bugText').textContent.replace(/^⚠️ 앱 오류: /, ''); renderFix(); toast('고치기 주문에 넣었어요'); };
function renderFix() { $('fixOut').value = I.fixOrder({ what: $('fixWhat').value, got: $('fixGot').value, want: $('fixWant').value, error: $('fixErr').value }); }
['fixWhat', 'fixGot', 'fixWant', 'fixErr'].forEach((id) => $(id).addEventListener('input', renderFix));
$('copyFix').onclick = () => copy($('fixOut').value, '고치기 주문을 복사했어요. Gem에 보내요');

// ---------- ④ 올리기 · 함께 하기 ----------
const STATE = { wait: '⏳ 선생님이 보는 중이에요', ok: '✅ 통과! 우리 반 앱 모음에 나와요', back: '↩️ 다시 고쳐서 내 주세요' };
function renderShare() {
  const p = I.cleanPlan(W.plan);
  $('myTitle').textContent = p.name || '내 앱';
  $('myFormula').textContent = (W.mode === 'card' && W.cards ? I.formula(W.cards) : '자유 아이디어') + (p.one ? ' · ' + p.one : '');
  renderMyState();
  $('sendBtn').disabled = who === 'guest';
  if (who === 'guest') say('sendSay', '연습 중에는 올릴 수 없어요. 배움섬 아이디로 들어와 주세요');
  loadShelf();
}
function renderMyState() {
  if (!sub) { $('myState').textContent = code ? '아직 안 올렸어요' : '③ 에서 앱을 먼저 만들어요'; return; }
  $('myState').textContent = (STATE[sub.state] || '') + (sub.msg ? ` — 선생님: ${sub.msg}` : '');
}
$('sendBtn').onclick = async () => {
  if (!code) { say('sendSay', '③ 에서 앱을 먼저 만들고 ▶ 실행해 봐요', true); return; }
  const p = I.cleanPlan(W.plan);
  if (!p.name) { say('sendSay', '① 기획서에 앱 이름을 먼저 써 주세요', true); return; }
  $('sendBtn').disabled = true; say('sendSay', '올리는 중…');
  try { sub = await S.submit(p.name, I.appMeta(W), code); renderMyState(); say('sendSay', '📤 선생님께 올렸어요!'); refreshNext(); }
  catch (e) { say('sendSay', e.message, true); }
  finally { $('sendBtn').disabled = false; }
};
async function loadShelf() {
  const box = $('shelf');
  if (who === 'guest' || !cfg.ok) { box.innerHTML = '<p class="tip">저장소에 연결되면 친구 앱이 여기에 나와요</p>'; return; }
  box.innerHTML = '<p class="tip">불러오는 중…</p>';
  try {
    const list = await S.shelf();
    if (!list.length) { box.innerHTML = '<p class="tip">아직 통과한 앱이 없어요. 조금 뒤에 🔄 새로고침 해 봐요</p>'; return; }
    box.innerHTML = list.map((a, i) => {
      let m = {}; try { m = JSON.parse(a.data); } catch { /* 없음 */ }
      const c = a.cheer || {};
      return `<div class="app"><b>${esc(a.title)}</b><p>${esc(m.formula || '')}</p><p>${esc(m.one || '')}</p>`
        + `<span class="cnt">${I.CHEERS.map((k) => `${k.icon}${c[k.id] || 0}`).join(' ')}</span>`
        + `<button class="btn go" data-open="${i}">▶ 해 보기</button></div>`;
    }).join('');
    box.onclick = (e) => { const b = e.target.closest('[data-open]'); if (b) openFriend(list[+b.dataset.open], b); };
  } catch (e) { box.innerHTML = `<p class="say bad">${esc(e.message)}</p>`; }
}
$('shelfLoad').onclick = loadShelf;
async function openFriend(a, btn) {
  let f = ''; try { f = JSON.parse(a.data).f; } catch { /* 없음 */ }
  if (!f) return;
  btn.disabled = true;
  try { const r = await S.getApp(f); openOver(r.html, a.title, { f, cheer: a.cheer || {} }); }
  catch (e) { toast(e.message); }
  finally { btn.disabled = false; }
}

// ---------- 크게 보기 ----------
function openOver(html, title, app) {
  overApp = app;
  $('overTitle').textContent = title;
  $('overFrame').innerHTML = ''; $('overFrame').append(frameFor(html));
  $('overCheers').innerHTML = app ? I.CHEERS.map((k) => `<button data-cheer="${k.id}" aria-pressed="false">${k.icon} ${esc(k.name)} <span>${app.cheer[k.id] || 0}</span></button>`).join('') : '';
  $('over').hidden = false; document.body.style.overflow = 'hidden';
}
$('overClose').onclick = () => { $('over').hidden = true; $('overFrame').innerHTML = ''; document.body.style.overflow = ''; if (overApp) loadShelf(); overApp = null; };
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('over').hidden) $('overClose').click(); });
$('overCheers').addEventListener('click', async (e) => {
  const b = e.target.closest('[data-cheer]'); if (!b || !overApp || b.getAttribute('aria-pressed') === 'true') return;
  b.disabled = true;
  try {
    const c = await S.cheer(overApp.f, b.dataset.cheer);
    overApp.cheer = c; b.setAttribute('aria-pressed', 'true');
    $('overCheers').querySelectorAll('[data-cheer]').forEach((x) => { x.querySelector('span').textContent = c[x.dataset.cheer] || 0; });
    toast('스티커를 붙였어요!');
  } catch (err) { toast(err.message); }
  finally { b.disabled = false; }
});

start();
