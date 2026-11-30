import { validateLesson, lessonImages, parseSeat, Progress, presencePayload, teacherPayload, roster, summary, HINT_LEVELS } from './core.js';
import { extractLesson } from './zip.js';
import { TEMPLATES, fromTemplate, emptyStep, buildLesson, packLesson, unpackLesson, newId, dataUrlToBlob } from './custom.js';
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
    const r = indexedDB.open('lesson-guide', 2);
    r.onupgradeneeded = () => { for (const st of ['images', 'custom']) if (!r.result.objectStoreNames.contains(st)) r.result.createObjectStore(st); };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
}
async function loadImages(id) {
  try { const db = await idb(); return await new Promise((res) => { const t = db.transaction('images').objectStore('images').get(id); t.onsuccess = () => res(t.result || null); t.onerror = () => res(null); }); } catch { return null; }
}
async function saveImages(id, images) {
  try { const db = await idb(); await new Promise((res) => { const t = db.transaction('images', 'readwrite'); t.objectStore('images').put(images, id); t.oncomplete = res; t.onerror = res; }); } catch { /* 저장 못 해도 이번 화면에서는 보여요 */ }
}
// 직접 만든 수업(이 기기 안): { lesson, draft }
async function customAll() {
  try { const db = await idb(); return await new Promise((res) => { const out = []; const c = db.transaction('custom').objectStore('custom').openCursor(); c.onsuccess = () => { const k = c.result; if (k) { out.push(k.value); k.continue(); } else res(out); }; c.onerror = () => res(out); }); } catch { return []; }
}
async function customGet(id) {
  try { const db = await idb(); return await new Promise((res) => { const t = db.transaction('custom').objectStore('custom').get(id); t.onsuccess = () => res(t.result || null); t.onerror = () => res(null); }); } catch { return null; }
}
async function customPut(rec, imagesDataUrls) {
  const db = await idb();
  await new Promise((res, rej) => { const t = db.transaction('custom', 'readwrite'); t.objectStore('custom').put(rec, rec.lesson.id); t.oncomplete = res; t.onerror = () => rej(t.error); });
  const blobs = {}; for (const [k, u] of Object.entries(imagesDataUrls)) blobs[k] = dataUrlToBlob(u);
  await saveImages(rec.lesson.id, blobs);
}
async function customDelete(id) {
  try { const db = await idb(); await new Promise((res) => { const t = db.transaction(['custom', 'images'], 'readwrite'); t.objectStore('custom').delete(id); t.objectStore('images').delete(id); t.oncomplete = res; t.onerror = res; }); } catch { /* 괜찮아요 */ }
}
function download(name, text) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
async function openLessonFile(file) {
  const { lesson, images, draft } = unpackLesson(await file.text());
  await customPut({ lesson, draft: draft || null }, images);
  return lesson;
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
  const mine = await customAll();
  idx.lessons = [...idx.lessons, ...mine.map((r) => ({ id: r.lesson.id, name: '✏️ ' + r.lesson.title, custom: true }))];
  let pick = q.get('pick') && idx.lessons.some((l) => l.id === q.get('pick')) ? q.get('pick') : idx.lessons[0]?.id;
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
        <p class="muted small">반 학생들이 몇 단계에 있는지 막대로 봐요(자리 번호만).</p>
        <button class="btn" id="teach">선생님 화면 열기</button>
      </div>
      <div class="card">
        <h2>강사 · 교안 없이 직접 만들기</h2>
        <p class="muted small">교안이 없는 수업도 단계 카드를 직접 적어 만들 수 있어요(할 일 한 줄 + 엔트리 화면 캡처 + 힌트). 만든 수업은 이 기기에 저장되고, '수업 파일'로 내려받아 학생 기기에서 한 번 열면 돼요.</p>
        <div class="row">
          <a class="btn main" href="?make=new">✏️ 새로 만들기</a>
          <label class="btn">📂 수업 파일 열기<input type="file" id="openFile" accept=".json,application/json" hidden></label>
          ${idx.lessons.find((l) => l.id === pick)?.custom ? `<a class="btn ghost" href="?make=${esc(pick)}">고치기</a><button class="btn ghost" id="dl">💾 수업 파일 내려받기</button><button class="btn ghost" id="del">지우기</button>` : ''}
        </div>
        <p id="mkmsg" class="muted small" role="status"></p>
      </div>`;
    $app.querySelectorAll('.lesson').forEach((b) => b.onclick = () => { pick = b.dataset.id; draw(); });
    $app.querySelector('#go').onclick = () => {
      const seat = parseSeat($app.querySelector('#seat').value);
      if (!seat) { $app.querySelector('#err').textContent = '자리 번호는 1~60 숫자로 적어 주세요.'; return; }
      location.search = `?lesson=${encodeURIComponent(pick)}&seat=${seat}`;
    };
    $app.querySelector('#teach').onclick = () => { location.search = `?lesson=${encodeURIComponent(pick)}&teacher=1`; };
    const msg = (t) => { $app.querySelector('#mkmsg').textContent = t; };
    $app.querySelector('#openFile').onchange = async (ev) => {
      const f = ev.target.files[0]; if (!f) return;
      try { const l = await openLessonFile(f); location.search = `?pick=${encodeURIComponent(l.id)}`; } catch (e) { msg(e.message); }
    };
    const dl = $app.querySelector('#dl');
    if (dl) dl.onclick = async () => {
      const rec = await customGet(pick); if (!rec) return;
      const images = {}; const blobs = await loadImages(pick) || {};
      for (const [k, b] of Object.entries(blobs)) images[k] = await new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(b); });
      try { download(`길잡이_${rec.lesson.title.replace(/[\\/:*?"<>|]/g, '')}.json`, packLesson(rec.lesson, images, rec.draft)); msg('내려받았어요. 학생 기기에서 「수업 파일 열기」로 한 번 열면 돼요.'); } catch (e) { msg(e.message); }
    };
    const del = $app.querySelector('#del');
    if (del) del.onclick = async () => { if (!confirm('이 기기에서 이 수업을 지울까요?')) return; await customDelete(pick); location.search = ''; };
  };
  draw();
}

async function loadLesson(id) {
  if (/^my-/.test(id)) { const rec = await customGet(id); if (!rec) throw new Error('이 기기에 없는 수업이에요. 강사가 준 수업 파일을 첫 화면 「수업 파일 열기」로 먼저 열어 주세요.'); return rec.lesson; }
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
    if (u) return `<img class="shot" src="${u}" alt="${esc(alt)}">`;
    if (lesson.custom || !name) return '';
    return `<div class="noimg small">교안 그림이 아직 없어요. 아래 '교안 그림 넣기'로 교안 파일을 열면 실제 엔트리 화면이 보여요.</div>`;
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
    if (lesson.source && (!images || !lessonImages(lesson).some((n) => images[n]))) $app.appendChild(fileBox(lesson, (im) => { images = im; draw(); }));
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

// ---------- 선생님 화면 ----------
async function teacher(lesson) {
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

// ---------- 강사: 단계 카드 직접 만들기 ----------
async function editor(makeId) {
  $where.textContent = '직접 만들기';
  let id = makeId === 'new' ? newId() : makeId;
  const rec = makeId === 'new' ? null : await customGet(makeId);
  let draft = rec && rec.draft ? rec.draft : null;
  const readFile = (f) => new Promise((res, rej) => { if (!/^image\/(png|jpeg)$/.test(f.type)) return rej(new Error('PNG·JPG 캡처만 넣을 수 있어요')); const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r.readAsDataURL(f); });
  const pick = () => {
    $app.innerHTML = `<h1>단계 카드 직접 만들기</h1><p class="muted">빈칸만 채우면 되는 예시로 시작하거나, 빈 카드로 시작해요.</p>
      <div class="lessons">${TEMPLATES.map((t, i) => `<button class="lesson" data-i="${i}"><b>${esc(t.name)}</b><br><span class="small muted">${t.steps.length}단계 · ${esc(t.goal)}</span></button>`).join('')}
      <button class="lesson" data-i="-1"><b>📄 빈 카드로 시작</b></button></div>`;
    $app.querySelectorAll('.lesson').forEach((b) => b.onclick = () => { const i = Number(b.dataset.i); draft = i >= 0 ? fromTemplate(TEMPLATES[i]) : { title: '', goal: '', steps: [emptyStep(), emptyStep(), emptyStep()], challenges: [{ title: '도전', text: '' }], finished: { text: '', img: '' } }; draw(); });
  };
  const shotBox = (path, url, label) => `<div class="paste" tabindex="0" data-path="${path}" aria-label="${esc(label)}: 눌러서 붙여넣기(Ctrl+V) 또는 파일 고르기">
      ${url ? `<img src="${url}" alt="${esc(label)}"><button class="btn ghost small x" data-clear="${path}">빼기</button>` : `<span>📋 ${esc(label)}<br><small>여기를 누르고 Ctrl+V로 엔트리 화면 캡처 붙여넣기</small></span>`}
      <label class="btn ghost small">파일<input type="file" accept="image/png,image/jpeg" hidden data-file="${path}"></label></div>`;
  const get = (path) => path.split('.').reduce((o, k) => o[k], draft);
  const set = (path, v) => { const ks = path.split('.'); const last = ks.pop(); ks.reduce((o, k) => o[k], draft)[last] = v; };
  const draw = () => {
    $app.innerHTML = `<h1>단계 카드 직접 만들기</h1>
      <div class="card"><label>작품 이름 <input class="wide" data-path="title" value="${esc(draft.title)}" maxlength="60" placeholder="예) 장애물 피하기 게임"></label>
      <label>오늘 목표 한 줄 <input class="wide" data-path="goal" value="${esc(draft.goal)}" maxlength="200"></label>
      <div class="small muted">완성 모습(선택)</div>${shotBox('finished.img', draft.finished?.img, '완성 모습 캡처')}</div>
      ${draft.steps.map((st, i) => `<div class="card step-edit"><div class="row"><span class="step-no">STEP ${i + 1}</span>
          <button class="btn ghost small" data-up="${i}" ${i ? '' : 'disabled'}>↑</button><button class="btn ghost small" data-down="${i}" ${i < draft.steps.length - 1 ? '' : 'disabled'}>↓</button><button class="btn ghost small" data-rm="${i}">단계 빼기</button></div>
        <label>할 일 한 줄 <input class="wide" data-path="steps.${i}.goal" value="${esc(st.goal)}" maxlength="120" placeholder="예) 방향키로 주인공을 움직여요"></label>
        ${shotBox(`steps.${i}.img`, st.img, '이 단계 엔트리 화면 캡처')}
        <label>힌트 1 <input class="wide" data-path="steps.${i}.hints.0" value="${esc(st.hints[0])}" maxlength="200"></label>
        <label>힌트 2 <input class="wide" data-path="steps.${i}.hints.1" value="${esc(st.hints[1])}" maxlength="200"></label>
        <label>정답 설명 <input class="wide" data-path="steps.${i}.answer.text" value="${esc(st.answer.text)}" maxlength="200"></label>
        ${shotBox(`steps.${i}.answer.img`, st.answer.img, '정답 블록 캡처(선택)')}</div>`).join('')}
      <div class="row"><button class="btn" id="add">+ 단계 더하기</button></div>
      <div class="card"><h2>도전 미션</h2>${draft.challenges.map((c, i) => `<div class="row"><input data-path="challenges.${i}.title" value="${esc(c.title)}" maxlength="40" style="width:120px"><input class="wide" data-path="challenges.${i}.text" value="${esc(c.text)}" maxlength="200" placeholder="빨리 끝난 학생에게 줄 미션"></div>`).join('')}
        <button class="btn ghost small" id="addc">+ 도전 더하기</button></div>
      <div class="row sticky"><button class="btn main" id="save">💾 저장하고 단계 카드 보기</button><a class="btn ghost" href="./">취소</a><span id="msg" class="small" role="status"></span></div>`;
    $app.querySelectorAll('input[data-path]').forEach((inp) => { inp.oninput = () => set(inp.dataset.path, inp.value); });
    $app.querySelectorAll('.paste').forEach((box) => {
      box.addEventListener('paste', async (ev) => { const it = [...(ev.clipboardData?.items || [])].find((x) => x.type.startsWith('image/')); if (!it) return; ev.preventDefault(); try { set(box.dataset.path, await readFile(it.getAsFile())); draw(); } catch (e) { $app.querySelector('#msg').textContent = e.message; } });
      box.addEventListener('click', (ev) => { if (ev.target === box || ev.target.tagName === 'SPAN' || ev.target.tagName === 'SMALL') box.focus(); });
    });
    $app.querySelectorAll('input[data-file]').forEach((inp) => { inp.onchange = async () => { try { set(inp.dataset.file, await readFile(inp.files[0])); draw(); } catch (e) { $app.querySelector('#msg').textContent = e.message; } }; });
    $app.querySelectorAll('[data-clear]').forEach((b) => b.onclick = (ev) => { ev.stopPropagation(); set(b.dataset.clear, ''); draw(); });
    const mv = (i, d) => { const a = draft.steps; [a[i], a[i + d]] = [a[i + d], a[i]]; draw(); };
    $app.querySelectorAll('[data-up]').forEach((b) => b.onclick = () => mv(Number(b.dataset.up), -1));
    $app.querySelectorAll('[data-down]').forEach((b) => b.onclick = () => mv(Number(b.dataset.down), 1));
    $app.querySelectorAll('[data-rm]').forEach((b) => b.onclick = () => { if (draft.steps.length > 1) { draft.steps.splice(Number(b.dataset.rm), 1); draw(); } });
    $app.querySelector('#add').onclick = () => { if (draft.steps.length < 30) { draft.steps.push(emptyStep()); draw(); } };
    $app.querySelector('#addc').onclick = () => { draft.challenges.push({ title: '도전', text: '' }); draw(); };
    $app.querySelector('#save').onclick = async () => {
      const m = $app.querySelector('#msg');
      try { const { lesson, images } = buildLesson(draft, id); await customPut({ lesson, draft }, images); location.search = `?pick=${encodeURIComponent(id)}`; }
      catch (e) { m.textContent = e.message; }
    };
  };
  if (draft) draw(); else pick();
}

(async () => {
  try {
    if (q.get('make')) return editor(q.get('make'));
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
