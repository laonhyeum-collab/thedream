// 우리 반 게임 월드 — 선생님 화면: 작품 올리기·링크 걸기·번호/제목 고치기·내리기
import { loadConfig, saveConfig, openStore, studentLink, guessFromName, assignNumbers, isValidEndpoint, MAX_BOOTHS } from './store.js';
import { docKind, DOC_TYPE } from './ent.js';
import { openEnt, play as playEnt, snapshot, stop as stopEnt } from './player.js';

const $ = (s) => document.querySelector(s);
let cfg = loadConfig();
let store = openStore(cfg);
let teacherKey = '';
try { teacherKey = sessionStorage.getItem('entry-playground.tkey') || ''; } catch { /* 없음 */ }
let current = [];
let pending = [];   // { file, no, title, bytes, check, ok }

$('#endpoint').value = cfg.endpoint; $('#classCode').value = cfg.classCode; $('#teacherKey').value = teacherKey;

$('#connect').onclick = async () => {
  const endpoint = $('#endpoint').value.trim(), classCode = $('#classCode').value.trim();
  teacherKey = $('#teacherKey').value.trim();
  if (endpoint && !isValidEndpoint(endpoint)) { $('#connState').textContent = '주소는 https:// 로 시작하는 Apps Script 웹 앱 주소(…/exec)예요'; return; }
  cfg = { endpoint, classCode }; saveConfig(cfg);
  await unlock();
};
$('#teacherKey').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('#connect').click(); });

// ---------- 걸린 작품 ----------
const subjectName = (v) => [...$('#classSubject').options].find((o) => o.value === (v || ''))?.textContent || v;
$('#subjectSave').onclick = async () => {
  $('#subjectSave').disabled = true; $('#subjectState').textContent = '저장하는 중…';
  try { const r = await store.setSubject(teacherKey, $('#classSubject').value); $('#classSubject').value = r.subject; $('#subjectState').textContent = `✅ 「${subjectName(r.subject)}」(으)로 저장했어요`; paintClasses(); paintLessons(); }
  catch (e) { $('#subjectState').textContent = '저장하지 못했어요(Code.gs 를 새 버전으로 배포했는지 확인): ' + e.message; }
  finally { $('#subjectSave').disabled = false; }
};
$('#classNameSave').onclick = async () => {
  $('#classNameSave').disabled = true; $('#classNameState').textContent = '저장하는 중…';
  try { const r = await store.setClassName(teacherKey, $('#className').value); $('#className').value = r.className; $('#classNameState').textContent = r.className ? `✅ 「${r.className}」(으)로 저장했어요` : '✅ 반 이름을 지웠어요'; }
  catch (e) { $('#classNameState').textContent = '저장하지 못했어요: ' + e.message; }
  finally { $('#classNameSave').disabled = false; }
};
let festival = false;
function paintFest() { $('#festBtn').textContent = festival ? '축제 무대 닫기' : '축제 무대 열기'; $('#festState').textContent = festival ? '🟢 지금 열려 있어요' : '닫혀 있어요'; }
$('#festBtn').onclick = async () => { try { festival = !!(await store.setFestival(teacherKey, !festival)).festival; paintFest(); } catch (e) { alert(e.message); } };
// ---------- 📖 이번 주 수업(반마다 고르기) ----------
async function paintLessons() {
  const box = $('#lessonBox'); if (!box) return;
  let r;
  try { r = await store.lessonList(teacherKey); }
  catch (e) { box.replaceChildren(Object.assign(document.createElement('p'), { className: 'muted', textContent: /모르는 요청/.test(e.message) ? '저장소(Code.gs)를 새 버전으로 배포하면 쓸 수 있어요.' : '수업 목록을 불러오지 못했어요: ' + e.message })); return; }
  const picked = r.picked || [], last = picked.length ? picked[picked.length - 1].id : '';
  box.replaceChildren();
  if (!r.lessons.length) { box.append(Object.assign(document.createElement('p'), { className: 'muted', textContent: r.found ? `「${r.folder}」 폴더에 아직 문제 파일이 없어요.` : `드라이브에 「${r.folder}」 폴더가 없어요.` })); return; }
  const tb = document.createElement('table'); tb.className = 'lessons';
  for (const l of r.lessons) {
    const on = picked.some((x) => x.id === l.id);
    const tr = tb.insertRow();
    const t = tr.insertCell(); t.textContent = `${l.title} (${l.n}문제)`;
    const st = tr.insertCell(); st.className = 'small'; st.textContent = l.id === last ? '⭐ 오늘의 수업' : on ? '✅ 골랐어요' : '';
    const c = tr.insertCell(); const b = document.createElement('button'); b.type = 'button'; b.className = 'btn' + (on ? ' ghost' : '');
    b.textContent = on ? '빼기' : '이번 주 수업으로 고르기';
    b.onclick = async () => {
      if (on && !confirm(`「${l.title}」을 이 반 수업에서 뺄까요?`)) return;
      b.disabled = true; $('#lessonState').textContent = '저장하는 중…';
      try { await store.lessonPick(teacherKey, l.id, !on); $('#lessonState').textContent = on ? `「${l.title}」을 뺐어요` : `✅ 「${l.title}」을 이 반 이번 주 수업으로 골랐어요`; await paintLessons(); }
      catch (e) { $('#lessonState').textContent = '저장하지 못했어요: ' + e.message; b.disabled = false; }
    };
    const v = document.createElement('button'); v.type = 'button'; v.className = 'btn ghost'; v.textContent = '👀 문제 보기';
    const row = tb.insertRow(); row.hidden = true; const cell = row.insertCell(); cell.colSpan = 3;
    v.onclick = async () => {
      if (!row.hidden) { row.hidden = true; v.textContent = '👀 문제 보기'; return; }
      v.disabled = true;
      try { cell.replaceChildren(lessonPreview(await store.lessonView(teacherKey, l.id))); row.hidden = false; v.textContent = '접기'; }
      catch (e) { alert('문제를 불러오지 못했어요: ' + e.message); }
      finally { v.disabled = false; }
    };
    c.append(v, ' ', b);
  }
  box.append(tb);
}
// 미리 보기: 아이들이 보는 문제 + 정답·해설(선생님만)
function lessonPreview(d) {
  const ol = document.createElement('ol'); ol.className = 'lprev';
  const KO = { choice: '고르기', ox: 'OX', blank: '빈칸', order: '순서' };
  for (const q of d.questions || []) {
    const li = document.createElement('li');
    const h = document.createElement('p'); h.innerHTML = '<b></b> '; h.firstChild.textContent = `[${KO[q.type] || q.type}]`; h.append(String(q.q || '')); li.append(h);
    if (q.type === 'choice' && Array.isArray(q.options)) {
      const ul = document.createElement('ul');
      q.options.forEach((o, i) => { const x = document.createElement('li'); x.textContent = `${i + 1}. ${o}${i === q.answer ? '  ✅' : ''}`; if (i === q.answer) x.className = 'ans'; ul.append(x); });
      li.append(ul);
    } else {
      const a = document.createElement('p'); a.className = 'ans';
      a.textContent = '정답: ' + (q.type === 'ox' ? (q.answer ? 'O' : 'X') : q.type === 'order' ? (q.items || []).join(' → ') : [].concat(q.answer || []).join(' / '));
      li.append(a);
    }
    if (q.why) { const w = document.createElement('p'); w.className = 'small muted'; w.textContent = '해설: ' + q.why; li.append(w); }
    ol.append(li);
  }
  return ol;
}
async function refresh() {
  try { const r = await store.works(teacherKey); current = r.works; festival = !!r.festival; paintFest(); $('#className').value = r.className; $('#classSubject').value = r.subject; if ($('#classSubject').selectedIndex < 0) $('#classSubject').value = ''; paintLessons(); } catch (e) { $('#upState').textContent = '목록을 불러오지 못했어요: ' + e.message; current = []; }
  const tb = $('#current tbody'); tb.replaceChildren();
  if (!current.length) { const tr = document.createElement('tr'); tr.innerHTML = '<td colspan="5" class="muted">아직 걸린 작품이 없어요</td>'; tb.append(tr); }
  for (const w of current) {
    const tr = document.createElement('tr');
    const no = Object.assign(document.createElement('input'), { type: 'number', min: 1, max: MAX_BOOTHS, value: w.no });
    const title = Object.assign(document.createElement('input'), { type: 'text', maxLength: 40, value: w.title });
    const save = Object.assign(document.createElement('button'), { type: 'button', className: 'btn ghost', textContent: '고치기' });
    const del = Object.assign(document.createElement('button'), { type: 'button', className: 'btn ghost', textContent: '내리기' });
    save.onclick = async () => { try { await store.edit(teacherKey, { id: w.id, no: Number(no.value), title: title.value.trim() }); await refresh(); } catch (e) { alert(e.message); } };
    del.onclick = async () => { if (!confirm(`${w.no}번 「${w.title}」을 내릴까요?`)) return; try { await store.remove(teacherKey, w.id); await refresh(); } catch (e) { alert(e.message); } };
    const td = (...k) => { const c = document.createElement('td'); c.append(...k); return c; };
    tr.append(td(no), td(title), td(w.kind === 'link' ? '링크' : `파일 ${(w.size / 1024 / 1024).toFixed(1)}MB`), td(String(w.likes || 0)), td(save, ' ', del));
    tb.append(tr);
  }
}

// ---------- 파일 올리기 ----------
const drop = $('#drop');
['dragenter', 'dragover'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add('over'); }));
['dragleave', 'drop'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
drop.addEventListener('drop', (e) => addFiles([...e.dataTransfer.files]));
$('#files').addEventListener('change', (e) => { addFiles([...e.target.files]); e.target.value = ''; });

// 그림 작품의 카드 그림(PDF는 카드 그림 없이 📄로 보여요)
async function docThumb(bytes, kind) {
  if (kind === 'pdf') return '';
  const url = URL.createObjectURL(new Blob([bytes], { type: DOC_TYPE[kind] }));
  try {
    const img = new Image(); img.src = url; await img.decode();
    const c = Object.assign(document.createElement('canvas'), { width: 192, height: 108 });
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 192, 108);
    const k = Math.min(192 / img.naturalWidth, 108 / img.naturalHeight), w = img.naturalWidth * k, h = img.naturalHeight * k;
    g.drawImage(img, (192 - w) / 2, (108 - h) / 2, w, h);
    for (const q of [0.7, 0.5, 0.35]) { const d = c.toDataURL('image/jpeg', q); if (d.length <= 8400) return d; }
    return '';
  } finally { URL.revokeObjectURL(url); }
}
async function addFiles(files) {
  const ents = files.filter((f) => /\.(ent|pdf|png|jpe?g)$/i.test(f.name));
  if (files.length && !ents.length) { $('#upState').textContent = '.ent · PDF · 그림(PNG·JPG) 파일만 올릴 수 있어요'; return; }
  for (const f of ents.slice(0, MAX_BOOTHS)) {
    const g = guessFromName(f.name);
    const item = { file: f, no: g.no, title: g.title, bytes: null, check: '확인 중…', ok: false };
    pending.push(item);
  }
  pending = pending.slice(0, MAX_BOOTHS);
  // 이미 걸린 작품 번호·앞서 고른 번호는 피해서 빈 번호부터(따로 올려도 덮어쓰지 않아요)
  assignNumbers(pending.filter((p) => !p.fixed), [...current.map((w) => w.no), ...pending.filter((p) => p.fixed).map((p) => p.no)]);
  pending.forEach((p) => { p.fixed = true; });
  paintPending();
  for (const p of pending.filter((x) => !x.bytes)) {
    try {
      p.bytes = new Uint8Array(await p.file.arrayBuffer());
      // 파워포인트 작품: PDF나 그림으로 저장한 파일은 엔트리 확인 없이 걸어요
      const dk = docKind(p.bytes);
      if (dk) { p.ok = true; p.doc = dk; p.check = `✅ ${dk === 'pdf' ? 'PDF 문서' : '그림'} · ${p.bytes.length >= 1048576 ? (p.bytes.length / 1048576).toFixed(1) + 'MB' : Math.max(1, Math.round(p.bytes.length / 1024)) + 'KB'}`; paintPending(); continue; }
      if (!/\.ent$/i.test(p.file.name)) throw new Error('파일이 망가졌거나 PDF·그림이 아니에요');
      const info = await openEnt(p.bytes);
      info.urls.forEach((u) => URL.revokeObjectURL(u));
      p.ok = true;
      p.check = `✅ 오브젝트 ${info.project.objects.length}개` + (info.missing ? ` · 그림·소리 ${info.missing}개 없음` : '') + (info.risky.length ? ` · ⚠ ${info.risky.join('·')}` : '');
    } catch (e) { p.ok = false; p.check = '❌ ' + e.message + ' → ③ 링크로 걸어 주세요'; }
    paintPending();
  }
}
// 예시 작품: samples/examples 의 완료 작품을 올리기 목록에 넣어요(올리기 전 확인은 똑같이)
$('#examples').onclick = async () => {
  $('#examples').disabled = true; $('#upState').textContent = '예시 작품을 불러오는 중…';
  try {
    const list = await (await fetch('samples/examples/index.json')).json();
    const files = [];
    for (const ex of list) {
      const res = await fetch('samples/examples/' + ex.file);
      if (!res.ok) throw new Error(ex.title + ' 파일을 찾지 못했어요');
      files.push(new File([await res.arrayBuffer()], `${String(ex.no).padStart(2, '0')}_${ex.title}.ent`));
    }
    $('#upState').textContent = '';
    await addFiles(files);
  } catch (e) { $('#upState').textContent = '예시 작품을 불러오지 못했어요: ' + e.message; }
  $('#examples').disabled = false;
};
function paintPending() {
  const t = $('#pending'), tb = t.querySelector('tbody');
  t.hidden = !pending.length; $('#uploadAll').hidden = !pending.some((p) => p.ok);
  tb.replaceChildren();
  pending.forEach((p, i) => {
    const tr = document.createElement('tr');
    const no = Object.assign(document.createElement('input'), { type: 'number', min: 1, max: MAX_BOOTHS, value: p.no || '' });
    no.onchange = () => { p.no = Number(no.value) || 0; };
    const title = Object.assign(document.createElement('input'), { type: 'text', maxLength: 40, value: p.title });
    title.oninput = () => { p.title = title.value; };
    const x = Object.assign(document.createElement('button'), { type: 'button', className: 'btn ghost', textContent: '빼기' });
    x.onclick = () => { pending.splice(i, 1); paintPending(); };
    const td = (...k) => { const c = document.createElement('td'); c.append(...k); return c; };
    const chk = document.createElement('span'); chk.className = p.ok ? 'ok' : (p.bytes ? 'bad' : 'muted'); chk.textContent = p.check;
    tr.append(td(no), td(title), td(chk), td(x));
    tb.append(tr);
  });
}
$('#uploadAll').onclick = async () => {
  const todo = pending.filter((p) => p.ok);
  const nos = todo.map((p) => p.no);
  if (todo.some((p) => !(p.no >= 1 && p.no <= MAX_BOOTHS))) { $('#upState').textContent = `번호를 1~${MAX_BOOTHS}으로 정해 주세요`; return; }
  if (new Set(nos).size !== nos.length) { $('#upState').textContent = '같은 번호가 두 번 있어요. 번호를 고쳐 주세요'; return; }
  const replace = current.filter((w) => nos.includes(w.no));
  if (replace.length && !confirm(`${replace.map((w) => w.no + '번').join(', ')}에는 이미 작품이 있어요. 새 파일로 바꿀까요?`)) return;
  $('#uploadAll').disabled = true;
  let done = 0; const fails = [];
  for (const p of todo) {
    $('#upState').textContent = `올리는 중… ${done + 1}/${todo.length} (${p.no}번 ${p.title})`;
    try {
      // 아이들이 접속해 붐비면 잠깐 거절될 수 있어요 → 3번까지 쉬었다가 다시 올려요
      let r = null;
      for (let k = 1; ; k++) {
        try { r = await store.upload(teacherKey, { no: p.no, title: p.title.trim() || `${p.no}번 작품`, bytes: p.bytes }); break; }
        catch (e) {
          if (k >= 4 || !/붐벼|늦어|연결하지/.test(e.message)) throw e;
          $('#upState').textContent = `붐벼서 잠깐 쉬었다가 다시 올려요… (${p.no}번 ${p.title}, ${k + 1}번째)`;
          await new Promise((ok) => setTimeout(ok, 3000 * k));
        }
      }
      done++; pending.splice(pending.indexOf(p), 1);
      // 게임 선택 카드에 보일 시작 화면 찍기(안 되면 처음 연 아이가 찍어요)
      $('#upState').textContent = `시작 화면 찍는 중… (${p.no}번 ${p.title})`;
      try {
        let shot = '';
        if (p.doc) shot = await docThumb(p.bytes, p.doc);
        else { await playEnt($('#thumbBox'), p.bytes); await new Promise((ok) => setTimeout(ok, 1500)); shot = snapshot(); stopEnt(); }
        if (shot && r && r.work) await store.teacherThumb(teacherKey, r.work.id, shot);
      } catch { /* 카드 그림 없이 */ }
    }
    catch (e) { fails.push(`${p.no}번 ${p.title}: ${e.message}`); }   // 하나가 안 돼도 나머지는 계속 올려요
  }
  $('#uploadAll').disabled = false;
  if (done === todo.length) $('#upState').textContent = `✅ ${done}개를 게임 월드에 걸었어요`;
  else $('#upState').textContent = `${done}개 걸었어요 · ${fails.length}개 실패(아래 목록에 남아 있어요. 「모두 올리기」를 다시 눌러요) — ${fails.join(' / ')}`;
  paintPending(); await refresh();
};

// ---------- 링크 ----------
$('#linkAdd').onclick = async () => {
  const no = Number($('#linkNo').value), title = $('#linkTitle').value.trim(), link = $('#linkUrl').value.trim();
  if (!(no >= 1 && no <= MAX_BOOTHS)) { alert(`번호는 1~${MAX_BOOTHS}`); return; }
  if (!/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}(\/|$)/i.test(link)) { alert('작품 주소(https://…)를 붙여 넣어 주세요 — 엔트리·스크래치 공유 링크나 학생 앱 주소'); return; }
  if (current.some((w) => w.no === no) && !confirm(`${no}번 작품을 이 주소로 바꿀까요?`)) return;
  try { await store.setLink(teacherKey, { no, title: title || `${no}번 작품`, link }); $('#linkUrl').value = ''; $('#linkTitle').value = ''; await refresh(); } catch (e) { alert(e.message); }
};

// ---------- 학생 주소 + QR ----------
let qrReady = null;
function loadQr() {
  if (!qrReady) qrReady = new Promise((ok) => { const s = document.createElement('script'); s.src = '../../myappmaker/shared/vendor/qrcode.js'; s.onload = () => ok(window.qrcode); s.onerror = () => ok(null); document.body.append(s); });
  return qrReady;
}
async function paintLink() {
  const link = studentLink(cfg);
  $('#studentLink').textContent = store.mode === 'server' ? link : link + '  (미리 보기: 이 기기에서만 작품이 보여요)';
  const qr = await loadQr();
  const box = $('#qr'); box.replaceChildren();
  if (qr && store.mode === 'server') { const q = qr(0, 'M'); q.addData(link); q.make(); box.innerHTML = q.createImgTag(4, 8); }
}
$('#copy').onclick = async () => { try { await navigator.clipboard.writeText(studentLink(cfg)); $('#copy').textContent = '복사했어요'; } catch { /* 직접 복사 */ } };

// ---------- 아이들 계정 ----------
function accRow(text) { const tb = $('#accTable tbody'); tb.replaceChildren(); const tr = document.createElement('tr'); const c = document.createElement('td'); c.colSpan = 6; c.className = 'muted'; c.textContent = text; tr.append(c); tb.append(tr); }
// made: 방금 만든 계정 — 저장소가 목록을 늦게 돌려줘도 표에 바로 보여요
async function paintAccounts(made = []) {
  accRow('계정 목록을 불러오는 중…');
  let list = [];
  for (let i = 0; i < 3; i++) {
    try { list = (await store.accounts(teacherKey)).accounts || []; } catch (e) { accRow('계정 목록을 불러오지 못했어요: ' + e.message + ' (새로 고침해 보세요)'); return; }
    if (made.every((m) => list.some((a) => a.loginId === m.loginId))) break;
    await new Promise((ok) => setTimeout(ok, 1500));
  }
  for (const m of made) if (!list.some((a) => a.loginId === m.loginId)) list.push({ loginId: m.loginId, pin: m.pin, lastLoginAt: '', locked: false });
  list.sort((a, b) => a.loginId.localeCompare(b.loginId, 'ko', { numeric: true }));
  const tb = $('#accTable tbody'); tb.replaceChildren();
  if (!list.length) accRow('아직 계정이 없어요. 위에서 만들어 주세요');
  for (const a of list) {
    const tr = document.createElement('tr');
    const td = (...k) => { const c = document.createElement('td'); c.append(...k); return c; };
    const pin = document.createElement('b'); pin.textContent = a.pin;
    const last = a.lastLoginAt ? new Date(a.lastLoginAt).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';
    const re = Object.assign(document.createElement('button'), { type: 'button', className: 'btn ghost', textContent: '비밀번호 새로' });
    const del = Object.assign(document.createElement('button'), { type: 'button', className: 'btn ghost', textContent: '삭제' });
    const set = Object.assign(document.createElement('button'), { type: 'button', className: 'btn ghost', textContent: '✏️ 비밀번호 바꾸기' });
    re.onclick = async () => { if (!confirm(`${a.loginId}의 비밀번호를 아무 숫자로 새로 만들까요?`)) return; try { await store.resetPin(teacherKey, a.loginId); await paintAccounts(); } catch (e) { alert(e.message); } };
    set.onclick = async () => {
      const v = prompt(`${a.loginId}의 새 비밀번호를 숫자 4~8자리로 써 주세요\n(바꾸면 다른 기기의 로그인은 끝나요)`, a.pin || '');
      if (v == null) return;
      const pinNew = v.trim();
      if (!/^[0-9]{4,8}$/.test(pinNew)) { alert('비밀번호는 숫자 4~8자리로 써 주세요'); return; }
      try { await store.resetPin(teacherKey, a.loginId, pinNew); await paintAccounts(); } catch (e) { alert(e.message); }
    };
    del.onclick = async () => { if (!confirm(`${a.loginId} 계정을 지울까요?`)) return; try { await store.removeAccount(teacherKey, a.loginId); await paintAccounts(); } catch (e) { alert(e.message); } };
    tr.append(td(a.loginId), td(pin), td(a.nick || '—'), td(last), td(set, ' ', re, ' ', del));
    tb.append(tr);
  }
}
$('#accMake').onclick = async () => {
  const prefix = $('#accPrefix').value.trim(), from = Number($('#accFrom').value) || 1, count = Number($('#accCount').value) || 0;
  $('#accMake').disabled = true; $('#accState').textContent = '만드는 중…';
  let made = [];
  try {
    const r = await store.createAccounts(teacherKey, { prefix, from, count });
    made = r.made || [];
    $('#accState').textContent = `✅ ${made.length}개 만들었어요` + (r.skipped && r.skipped.length ? ` · 이미 있어서 건너뜀: ${r.skipped.join(', ')}` : '');
  } catch (e) { $('#accState').textContent = '만들지 못했어요: ' + e.message; }
  $('#accMake').disabled = false; await paintAccounts(made);
};
$('#accPrint').onclick = () => { document.body.classList.add('print-acc'); window.print(); document.body.classList.remove('print-acc'); };

// ---------- 📨 쪽지(링크) 보내기 ----------
let noteAccs = [];
const noteWhen = (t) => (t ? new Date(t).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '');
async function paintNotePick() {
  const box = $('#notePick');
  try { noteAccs = ((await store.accounts(teacherKey)).accounts || []).sort((a, b) => a.loginId.localeCompare(b.loginId, 'ko', { numeric: true })); } catch { noteAccs = []; }
  box.replaceChildren();
  if (!noteAccs.length) { box.textContent = '아직 아이 계정이 없어요(⑥에서 만들어요)'; return; }
  for (const a of noteAccs) {
    const l = document.createElement('label'); const c = document.createElement('input'); c.type = 'checkbox'; c.value = a.loginId;
    l.append(c, ` ${a.loginId}${a.nick ? ' · ' + a.nick : ''}`); box.append(l);
  }
}
document.querySelectorAll('input[name="noteTo"]').forEach((r) => r.addEventListener('change', () => {
  const pick = document.querySelector('input[name="noteTo"]:checked').value === 'pick';
  $('#notePick').hidden = !pick; if (pick && !$('#notePick').children.length) paintNotePick();
}));
function noteRows(list) {
  const tb = $('#noteTable tbody'); tb.replaceChildren();
  if (!list.length) { const tr = document.createElement('tr'); const c = document.createElement('td'); c.colSpan = 5; c.className = 'muted'; c.textContent = '보낸 쪽지가 없어요'; tr.append(c); tb.append(tr); return; }
  const total = noteAccs.length;
  for (const n of list) {
    const tr = document.createElement('tr'); const td = (...k) => { const c = document.createElement('td'); c.append(...k); return c; };
    const t = document.createElement('div'); const b = document.createElement('b'); b.textContent = n.title;
    const a = document.createElement('a'); a.href = n.url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = n.url.length > 60 ? n.url.slice(0, 60) + '…' : n.url; a.className = 'small';
    t.append(b, document.createElement('br'), a);
    const to = n.to && n.to.length ? n.to.join(', ') : '우리 반 전체';
    const want = n.to && n.to.length ? n.to.length : total;
    const rd = document.createElement('span'); rd.textContent = `✓ ${n.reads.length}${want ? ' / ' + want : ''}`; rd.title = n.reads.length ? '읽은 아이: ' + n.reads.join(', ') : '아직 아무도 안 열었어요';
    const del = Object.assign(document.createElement('button'), { type: 'button', className: 'btn ghost', textContent: '지우기' });
    del.onclick = async () => { if (!confirm(`「${n.title}」 쪽지를 지울까요? 아이들 쪽지함에서도 사라져요`)) return; try { noteRows((await store.noteDelete(teacherKey, n.id)).notes || []); } catch (e) { alert(e.message); } };
    tr.append(td(noteWhen(n.at)), td(t), td(to), td(rd), td(del)); tb.append(tr);
  }
}
async function paintNotes() {
  if (!noteAccs.length) await paintNotePick();
  try { noteRows((await store.noteList(teacherKey)).notes || []); }
  catch (e) { $('#noteState').textContent = '쪽지 목록을 불러오지 못했어요(Code.gs 를 새 버전으로 배포했는지 확인): ' + e.message; }
}
$('#noteSend').onclick = async () => {
  const title = $('#noteTitle').value.trim(), url = $('#noteUrl').value.trim();
  if (!/^https?:\/\/\S+$/i.test(url)) { $('#noteState').textContent = '링크는 http:// 또는 https:// 로 시작해야 해요'; $('#noteUrl').focus(); return; }
  const pick = document.querySelector('input[name="noteTo"]:checked').value === 'pick';
  const to = pick ? [...$('#notePick').querySelectorAll('input:checked')].map((c) => c.value) : [];
  if (pick && !to.length) { $('#noteState').textContent = '받을 아이를 골라 주세요'; return; }
  $('#noteSend').disabled = true; $('#noteState').textContent = '보내는 중…';
  try {
    noteRows((await store.noteSend(teacherKey, { title, url, to })).notes || []);
    $('#noteState').textContent = `✅ ${pick ? to.length + '명에게' : '우리 반 전체에'} 보냈어요`; $('#noteTitle').value = ''; $('#noteUrl').value = '';
  } catch (e) { $('#noteState').textContent = '보내지 못했어요: ' + e.message; }
  $('#noteSend').disabled = false;
};

// 잠금: 저장소에서 선생님 열쇠가 맞다고 해야 열려요
async function unlock(quiet = false) {
  if (!cfg.endpoint || !isValidEndpoint(cfg.endpoint) || !teacherKey) { if (!quiet) $('#connState').textContent = '저장소 주소(…/exec)·반 코드·선생님 열쇠를 모두 넣어 주세요'; return; }
  store = openStore(cfg);
  $('#connState').textContent = '확인하는 중…';
  try { await store.checkKey(teacherKey); }
  catch (e) { $('#connState').textContent = '열리지 않아요: ' + e.message; $('#unlocked').hidden = true; try { sessionStorage.removeItem('entry-playground.tkey'); } catch { /* 괜찮아요 */ } return; }
  try { sessionStorage.setItem('entry-playground.tkey', teacherKey); } catch { /* 괜찮아요 */ }
  $('#connState').textContent = '🟢 선생님 확인 완료 · 우리 반 저장소에 연결돼 있어요';
  $('#unlocked').hidden = false;
  await refresh(); paintLink(); paintAccounts(); paintClasses(); paintNotes();
}

// ---------- 🏫 반 고르기 · 반 추가 ----------
async function paintClasses(list) {
  const tb = $('#classList tbody');
  try { list = list || await store.classes(teacherKey); }
  catch (e) { $('#classState').textContent = '반 목록을 불러오지 못했어요(Code.gs 를 새 버전으로 배포했는지 확인): ' + e.message; tb.replaceChildren(); return; }
  tb.replaceChildren();
  for (const c of list) {
    const tr = document.createElement('tr');
    const td = (...k) => { const x = document.createElement('td'); x.append(...k); return x; };
    let act;
    if (c.code === cfg.classCode) act = Object.assign(document.createElement('b'), { textContent: '✅ 지금 고른 반' });
    else {
      act = Object.assign(document.createElement('button'), { type: 'button', className: 'btn ghost', textContent: '이 반 고르기' });
      act.onclick = async () => { cfg = { ...cfg, classCode: c.code }; saveConfig(cfg); $('#classCode').value = c.code; $('#classState').textContent = ''; await unlock(); };
    }
    tr.append(td(c.code + (c.first ? ' (첫 반)' : '')), td(c.name || '—'), td(subjectName(c.subject)), td(String(c.accounts)), td(String(c.works)), td(act));
    tb.append(tr);
  }
}
$('#addClass').onclick = async () => {
  const code = $('#newClassCode').value.trim(), name = $('#newClassName').value.trim();
  if (!/^[A-Za-z0-9-]{3,20}$/.test(code)) { $('#classState').textContent = '반 코드는 영문·숫자·- 로 3~20자예요'; return; }
  $('#addClass').disabled = true; $('#classState').textContent = '반을 더하는 중…';
  try {
    const list = await store.addClass(teacherKey, code, name, $('#newClassSubject').value);
    $('#newClassCode').value = ''; $('#newClassName').value = ''; $('#newClassSubject').value = '';
    $('#classState').textContent = `✅ 「${code}」 반을 더했어요. 「이 반 고르기」를 누르고 ⑥에서 계정을 만들어요`;
    await paintClasses(list);
  } catch (e) { $('#classState').textContent = '더하지 못했어요: ' + e.message; }
  finally { $('#addClass').disabled = false; }
};
unlock(true);
