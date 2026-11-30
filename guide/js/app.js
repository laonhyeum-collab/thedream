import { validateLesson, lessonImages, parseSeat, Progress, presencePayload, teacherPayload, roster, summary, HINT_LEVELS } from './core.js';
import { extractLesson } from './zip.js';
import { loadConfig, createApi } from '../../myappmaker/shared/api.js';

const $app = document.getElementById('app');
const $where = document.getElementById('where');
const q = new URLSearchParams(location.search);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SID = 'g' + Math.random().toString(36).slice(2, 12);

let cfg = { endpoint: '', classCode: '' }, api = null;
try { cfg = loadConfig('guide'); api = createApi(cfg); } catch { api = null; }
const online = () => !!(api && cfg.endpoint && cfg.classCode);

async function getJSON(url) { const r = await fetch(url, { cache: 'no-cache' }); if (!r.ok) throw new Error(url); return r.json(); }

// ---------- 교안 그림: 이 기기 안(IndexedDB)에만 보관 ----------
function idb() {
  return new Promise((res, rej) => {
    const r = indexedDB.open('lesson-guide', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('images');
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
}
async function loadImages(id) {
  try { const db = await idb(); return await new Promise((res) => { const t = db.transaction('images').objectStore('images').get(id); t.onsuccess = () => res(t.result || null); t.onerror = () => res(null); }); } catch { return null; }
}
async function saveImages(id, images) {
  try { const db = await idb(); await new Promise((res) => { const t = db.transaction('images', 'readwrite'); t.objectStore('images').put(images, id); t.oncomplete = res; t.onerror = res; }); } catch { /* 저장 못 해도 이번 화면에서는 보여요 */ }
}
const urls = {};
function imgURL(images, name) {
  if (!images || !name || !images[name]) return '';
  return urls[name] || (urls[name] = URL.createObjectURL(images[name]));
}

// ---------- 시작 화면 ----------
async function start() {
  $where.textContent = '';
  const idx = await getJSON('lessons/index.json');
  let pick = idx.lessons[0]?.id;
  const draw = () => {
    $app.innerHTML = `
      <h1>오늘 수업 고르기</h1>
      <div class="lessons">${idx.lessons.map((l) => `<button class="lesson" data-id="${esc(l.id)}" aria-pressed="${l.id === pick}"><b>${esc(l.name)}</b></button>`).join('')}</div>
      <div class="card">
        <h2>학생</h2>
        <p class="muted small">내 자리 번호만 적어요. 이름은 적지 않아요.</p>
        <div class="row"><label for="seat">자리 번호</label><input id="seat" class="seat" inputmode="numeric" maxlength="2" placeholder="7">
        <button class="btn main" id="go">시작하기</button></div>
        <p id="err" class="muted small"></p>
      </div>
      <div class="card">
        <h2>선생님</h2>
        <p class="muted small">반 학생들이 몇 단계에 있는지 막대로 봐요(자리 번호만). MY APP MAKER 관리자 로그인이 필요해요.</p>
        <button class="btn" id="teach">🔒 선생님 화면 (로그인)</button>
      </div>`;
    $app.querySelectorAll('.lesson').forEach((b) => b.onclick = () => { pick = b.dataset.id; draw(); });
    $app.querySelector('#go').onclick = () => {
      const seat = parseSeat($app.querySelector('#seat').value);
      if (!seat) { $app.querySelector('#err').textContent = '자리 번호는 1~60 숫자로 적어 주세요.'; return; }
      location.search = `?lesson=${encodeURIComponent(pick)}&seat=${seat}`;
    };
    $app.querySelector('#teach').onclick = () => { location.search = `?lesson=${encodeURIComponent(pick)}&teacher=1`; };
  };
  draw();
}

async function loadLesson(id) {
  const idx = await getJSON('lessons/index.json');
  const item = idx.lessons.find((l) => l.id === id);
  if (!item) throw new Error('없는 교안이에요');
  const lesson = await getJSON('lessons/' + item.file);
  const v = validateLesson(lesson);
  if (!v.ok) throw new Error('교안 파일 오류: ' + v.errors.join(', '));
  return lesson;
}

function fileBox(lesson, onDone) {
  const wrap = document.createElement('div');
  wrap.className = 'notice';
  wrap.innerHTML = `<b>교안 그림 넣기 (이 기기에서 한 번만)</b>
    <p class="small">${esc(lesson.source?.note || '')}</p>
    <label class="btn">📂 '${esc(lesson.source?.file || '교안 파일')}' 열기<input type="file" accept=".ppsx,.pptx" hidden></label>
    <span class="small muted" role="status"></span>`;
  const inp = wrap.querySelector('input'), st = wrap.querySelector('[role=status]');
  inp.onchange = async () => {
    const f = inp.files[0]; if (!f) return;
    st.textContent = ' 꺼내는 중…';
    try {
      const images = await extractLesson(await f.arrayBuffer(), lessonImages(lesson), lesson.source?.check);
      if (!Object.keys(images).length) throw new Error('교안 그림을 찾지 못했어요');
      await saveImages(lesson.id, images);
      onDone(images);
    } catch (e) { st.textContent = ' ' + e.message; }
  };
  return wrap;
}

// ---------- 학생 화면 ----------
async function student(lesson, seat) {
  $where.textContent = `${lesson.title} · 자리 ${seat}`;
  let images = await loadImages(lesson.id);
  const key = `guide.${lesson.id}.${seat}`;
  let saved = null; try { saved = JSON.parse(sessionStorage.getItem(key) || 'null'); } catch { /* 없음 */ }
  const p = new Progress(lesson.steps.length, saved);
  let showFinished = false;
  const persist = () => { try { sessionStorage.setItem(key, JSON.stringify(p)); } catch { /* 괜찮아요 */ } };

  const img = (name, alt) => {
    const u = imgURL(images, name);
    return u ? `<img class="shot" src="${u}" alt="${esc(alt)}">` : `<div class="noimg small">교안 그림이 아직 없어요. 아래 '교안 그림 넣기'로 교안 파일을 열면 실제 엔트리 화면이 보여요.</div>`;
  };

  const draw = () => {
    const total = lesson.steps.length;
    const dots = lesson.steps.map((_, i) => `<span class="dot ${i < p.step ? 'done' : i === p.step ? 'now' : ''}">${i + 1}</span>`).join('');
    let body;
    if (p.finished) {
      body = `<div class="card"><p class="step-no">모두 끝! 🎉</p><p class="goal">${total}단계를 모두 해냈어요</p>
        ${img(lesson.finished?.img, '완성 모습')}<p class="small muted">${esc(lesson.finished?.text || '')}</p></div>
        <h2>도전 미션</h2>${lesson.challenges.map((c) => `<div class="chal"><b>${esc(c.title)}</b><br>${esc(c.text)}</div>`).join('')}
        <div class="row"><button class="btn ghost" id="back">← 마지막 단계 다시 보기</button></div>`;
    } else {
      const s = lesson.steps[p.step];
      const hints = [];
      if (p.hint >= 1) hints.push(`<div class="hintbox"><b>💡 힌트 1</b>${esc(s.hints[0])}</div>`);
      if (p.hint >= 2) hints.push(`<div class="hintbox"><b>💡 힌트 2</b>${esc(s.hints[1])}</div>`);
      if (p.hint >= 3) hints.push(`<div class="hintbox answer"><b>✅ 정답</b>${esc(s.answer.text)}${s.answer.img && s.answer.img !== s.img ? img(s.answer.img, '정답 화면') : ''}</div>`);
      const hintLabel = ['💡 힌트 1 보기', '💡 힌트 2 보기', '✅ 정답 보기'][p.hint] || '';
      body = `<div class="card">
        <span class="step-no">STEP ${p.step + 1} / ${total}</span>
        <p class="goal">${esc(s.goal)}</p>
        ${img(s.img, s.goal)}
        ${hints.join('')}
        <div class="row" style="margin-top:14px">
          <button class="btn main" id="done">다 했어요 ✔</button>
          ${p.hint < HINT_LEVELS ? `<button class="btn hint" id="hint">${hintLabel}</button>` : ''}
          <button class="btn ghost" id="back" ${p.step === 0 ? 'disabled' : ''}>← 이전</button>
          <button class="btn ghost" id="fin">${showFinished ? '완성 모습 닫기' : '완성 모습 보기'}</button>
        </div>
        ${showFinished ? `<div style="margin-top:12px">${img(lesson.finished?.img, '완성 모습')}<p class="small muted">${esc(lesson.finished?.text || '')}</p></div>` : ''}
      </div>`;
    }
    $app.innerHTML = `<p class="muted small">${esc(lesson.course || '')} ${esc(lesson.chapter || '')} · ${esc(lesson.goal)}</p><div class="dots">${dots}</div>${body}`;
    if (!images || !lessonImages(lesson).some((n) => images[n])) $app.appendChild(fileBox(lesson, (im) => { images = im; draw(); }));
    const on = (id, fn) => { const b = $app.querySelector('#' + id); if (b) b.onclick = () => { fn(); persist(); draw(); send(); window.scrollTo(0, 0); }; };
    on('done', () => { p.done(); showFinished = false; });
    on('hint', () => p.openHint());
    on('back', () => p.back());
    on('fin', () => { showFinished = !showFinished; });
  };

  let busy = false;
  async function send(leave) {
    if (!online() || busy) return;
    busy = true;
    try { await api.presence({ sid: SID, ...presencePayload(lesson, seat, p), ...(leave ? { leave: true } : {}) }); } catch { /* 연결 안 돼도 혼자 쓰기는 돼요 */ } finally { busy = false; }
  }
  draw(); send();
  setInterval(() => { if (!document.hidden) send(); }, 5000);
}

// ---------- 선생님만: MY APP MAKER 관리자 로그인(같은 출입증) ----------
const TKEY = 'myappmaker.teacher.key';
const getToken = () => { try { return localStorage.getItem(TKEY) || ''; } catch { return ''; } };
async function teacherGate(lesson) {
  $where.textContent = `${lesson.title} · 선생님`;
  if (!online()) {
    $app.innerHTML = '<h1>🔒 선생님만 볼 수 있어요</h1><div class="notice">우리 반 저장소가 연결되지 않았어요. MY APP MAKER 선생님 화면에서 저장소를 먼저 연결해 주세요(myappmaker/shared/config.js 와 같은 설정을 써요).</div>';
    return false;
  }
  const tok = getToken();
  if (tok) { try { await api.whoami(tok); return true; } catch { /* 다시 로그인 */ } }
  return new Promise((done) => {
    $app.innerHTML = `<h1>🔒 선생님 로그인</h1>
      <div class="card"><p class="muted small">MY APP MAKER 관리자 아이디·비밀번호로 로그인해요. 학생은 이 화면을 볼 수 없어요.</p>
        <div class="row"><label for="aid">아이디</label><input id="aid" autocomplete="username"></div>
        <div class="row"><label for="apw">비밀번호</label><input id="apw" type="password" autocomplete="current-password"> <button class="btn main" id="login">로그인</button></div>
        <p id="err" class="muted small"></p></div>`;
    $app.querySelector('#login').onclick = async () => {
      const err = $app.querySelector('#err');
      err.textContent = '확인 중…';
      try {
        const r = await api.adminLogin($app.querySelector('#aid').value.trim(), $app.querySelector('#apw').value);
        try { localStorage.setItem(TKEY, r.token); localStorage.setItem('myappmaker.teacher.admin', r.adminId || ''); } catch { /* 이번 화면만 */ }
        done(true);
      } catch (e) { err.textContent = e.message; }
    };
  });
}

// ---------- 선생님 화면 ----------
async function teacher(lesson) {
  if (!(await teacherGate(lesson))) return;
  $where.textContent = `${lesson.title} · 선생님`;
  const total = lesson.steps.length;
  let rows = [], err = '';
  const draw = () => {
    const sm = summary(lesson, rows);
    $app.innerHTML = `<h1>${esc(lesson.title)} · 반 진행</h1>
      ${online() ? '' : '<div class="notice">우리 반 저장소가 연결되지 않아 학생 진행을 받을 수 없어요. MY APP MAKER와 같은 설정(myappmaker/shared/config.js)을 써요.</div>'}
      ${err ? `<div class="notice small">${esc(err)}</div>` : ''}
      <div class="stats">
        <div class="stat"><b>${sm.count}</b>지금 들어온 자리</div>
        <div class="stat"><b>${sm.finished}</b>모두 끝(도전 미션 중)</div>
        <div class="stat"><b>${sm.stuck}</b>힌트 2개 이상 연 자리</div>
      </div>
      <div class="card"><h2>단계별 인원</h2>
        ${lesson.steps.map((s, i) => `<div class="small">STEP ${i + 1} · ${esc(s.goal)} — <b>${sm.perStep[i]}</b>명</div>`).join('')}
        <div class="small">끝 · 도전 미션 — <b>${sm.perStep[total]}</b>명</div>
      </div>
      <div class="card"><h2>자리별 진행</h2>
        ${rows.length ? rows.map((r) => `<div class="bar-row ${r.finished ? 'finished' : r.stuck ? 'stuck' : ''}">
          <span class="seatno">${r.seat}번</span><span class="bar"><i style="width:${Math.max(4, r.percent)}%"></i></span>
          <span class="small">${r.finished ? '끝 🎉' : `STEP ${r.step + 1}${r.hint ? ` · 힌트 ${r.hint}` : ''}`}</span></div>`).join('')
          : '<p class="muted">아직 들어온 학생이 없어요. 학생은 첫 화면에서 자리 번호를 적고 시작해요.</p>'}
        <p class="small muted">5초마다 새로 고쳐져요. 주황 막대 = 힌트를 2개 이상 연 자리(도움이 필요할 수 있어요).</p>
      </div>
      <div class="card small"><b>학생 주소</b><br><code>${esc(location.origin + location.pathname)}?lesson=${esc(lesson.id)}</code></div>`;
  };
  async function poll() {
    if (!online()) { draw(); return; }
    try { const r = await api.presence({ sid: SID, ...teacherPayload(lesson) }); rows = roster(lesson, r.others); err = ''; }
    catch (e) { err = e.message; }
    draw();
  }
  draw(); poll();
  setInterval(() => { if (!document.hidden) poll(); }, 5000);
}

(async () => {
  try {
    const id = q.get('lesson');
    if (!id) return start();
    const lesson = await loadLesson(id);
    if (q.get('teacher')) return teacher(lesson);
    const seat = parseSeat(q.get('seat'));
    if (!seat) {
      $where.textContent = lesson.title;
      $app.innerHTML = `<h1>${esc(lesson.title)}</h1><div class="card"><label for="seat">자리 번호</label> <input id="seat" class="seat" inputmode="numeric" maxlength="2"> <button class="btn main" id="go">시작하기</button><p id="err" class="muted small"></p></div>`;
      $app.querySelector('#go').onclick = () => { const s = parseSeat($app.querySelector('#seat').value); if (!s) { $app.querySelector('#err').textContent = '자리 번호는 1~60 숫자로 적어 주세요.'; return; } location.search = `?lesson=${encodeURIComponent(id)}&seat=${s}`; };
      return;
    }
    return student(lesson, seat);
  } catch (e) { $app.innerHTML = `<div class="notice">${esc(e.message)}</div><p><a class="btn" href="./">처음으로</a></p>`; }
})();
