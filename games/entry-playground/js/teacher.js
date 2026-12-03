// 우리 반 게임 월드 — 선생님 화면: 작품 올리기·링크 걸기·번호/제목 고치기·내리기
import { loadConfig, saveConfig, openStore, studentLink, guessFromName, assignNumbers, isValidEndpoint, MAX_BOOTHS } from './store.js';
import { openEnt } from './player.js';
import { HALLS, assignHalls, hallById } from './world.js';

// 게임관 고르기: 비우면 자동(골고루)
function hallSelect(value = '', autoLabel = '자동') {
  const s = document.createElement('select');
  s.append(new Option(`🔀 ${autoLabel}`, ''));
  for (const h of HALLS) s.append(new Option(`${h.icon} ${h.short}`, h.id));
  s.value = value || ''; s.setAttribute('aria-label', '게임관');
  return s;
}

const $ = (s) => document.querySelector(s);
let cfg = loadConfig();
let store = openStore(cfg);
let teacherKey = '';
try { teacherKey = sessionStorage.getItem('entry-playground.tkey') || ''; } catch { /* 없음 */ }
let current = [];
let pending = [];   // { file, no, title, hall, bytes, check, ok }

$('#endpoint').value = cfg.endpoint; $('#classCode').value = cfg.classCode; $('#teacherKey').value = teacherKey;

function connState() {
  $('#connState').textContent = store.mode === 'server' ? '🟢 우리 반 저장소에 연결돼 있어요' : '💻 이 기기 미리 보기 (이 컴퓨터에만 저장돼요)';
}
$('#connect').onclick = async () => {
  const endpoint = $('#endpoint').value.trim(), classCode = $('#classCode').value.trim();
  teacherKey = $('#teacherKey').value.trim();
  if (endpoint && !isValidEndpoint(endpoint)) { $('#connState').textContent = '주소는 https:// 로 시작하는 Apps Script 웹 앱 주소(…/exec)예요'; return; }
  cfg = { endpoint, classCode }; saveConfig(cfg); store = openStore(cfg);
  try { sessionStorage.setItem('entry-playground.tkey', teacherKey); } catch { /* 괜찮아요 */ }
  if (store.mode === 'server') {
    try { await store.checkKey(teacherKey); } catch (e) { $('#connState').textContent = '연결 실패: ' + e.message; return; }
  }
  connState(); await refresh(); paintLink();
};

// ---------- 걸린 작품 ----------
async function refresh() {
  try { current = (await store.works()).works; } catch (e) { $('#upState').textContent = '목록을 불러오지 못했어요: ' + e.message; current = []; }
  const tb = $('#current tbody'); tb.replaceChildren();
  if (!current.length) { const tr = document.createElement('tr'); tr.innerHTML = '<td colspan="6" class="muted">아직 걸린 작품이 없어요</td>'; tb.append(tr); }
  const auto = assignHalls(current);
  for (const w of current) {
    const tr = document.createElement('tr');
    const no = Object.assign(document.createElement('input'), { type: 'number', min: 1, max: MAX_BOOTHS, value: w.no });
    const title = Object.assign(document.createElement('input'), { type: 'text', maxLength: 40, value: w.title });
    const hall = hallSelect(w.hall, `자동(${(hallById(auto.get(w.no)) || HALLS[0]).short})`);
    const save = Object.assign(document.createElement('button'), { type: 'button', className: 'btn ghost', textContent: '고치기' });
    const del = Object.assign(document.createElement('button'), { type: 'button', className: 'btn ghost', textContent: '내리기' });
    save.onclick = async () => { try { await store.edit(teacherKey, { id: w.id, no: Number(no.value), title: title.value.trim(), hall: hall.value }); await refresh(); } catch (e) { alert(e.message); } };
    del.onclick = async () => { if (!confirm(`${w.no}번 「${w.title}」을 내릴까요?`)) return; try { await store.remove(teacherKey, w.id); await refresh(); } catch (e) { alert(e.message); } };
    const td = (...k) => { const c = document.createElement('td'); c.append(...k); return c; };
    tr.append(td(no), td(title), td(hall), td(w.kind === 'link' ? '링크' : `파일 ${(w.size / 1024 / 1024).toFixed(1)}MB`), td(String(w.likes || 0)), td(save, ' ', del));
    tb.append(tr);
  }
}

// ---------- 파일 올리기 ----------
const drop = $('#drop');
['dragenter', 'dragover'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add('over'); }));
['dragleave', 'drop'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
drop.addEventListener('drop', (e) => addFiles([...e.dataTransfer.files]));
$('#files').addEventListener('change', (e) => { addFiles([...e.target.files]); e.target.value = ''; });

async function addFiles(files) {
  const ents = files.filter((f) => /\.ent$/i.test(f.name));
  if (files.length && !ents.length) { $('#upState').textContent = '.ent 파일만 올릴 수 있어요'; return; }
  for (const f of ents.slice(0, MAX_BOOTHS)) {
    const g = guessFromName(f.name);
    const item = { file: f, no: g.no, title: g.title, hall: '', bytes: null, check: '확인 중…', ok: false };
    pending.push(item);
  }
  pending = pending.slice(0, MAX_BOOTHS);
  assignNumbers(pending.filter((p) => !p.fixed), []);
  pending.forEach((p) => { p.fixed = true; });
  paintPending();
  for (const p of pending.filter((x) => !x.bytes)) {
    try {
      p.bytes = new Uint8Array(await p.file.arrayBuffer());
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
    const hall = hallSelect(p.hall); hall.onchange = () => { p.hall = hall.value; };
    const x = Object.assign(document.createElement('button'), { type: 'button', className: 'btn ghost', textContent: '빼기' });
    x.onclick = () => { pending.splice(i, 1); paintPending(); };
    const td = (...k) => { const c = document.createElement('td'); c.append(...k); return c; };
    const chk = document.createElement('span'); chk.className = p.ok ? 'ok' : (p.bytes ? 'bad' : 'muted'); chk.textContent = p.check;
    tr.append(td(no), td(title), td(hall), td(chk), td(x));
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
  let done = 0;
  for (const p of todo) {
    $('#upState').textContent = `올리는 중… ${done + 1}/${todo.length} (${p.no}번 ${p.title})`;
    try { await store.upload(teacherKey, { no: p.no, title: p.title.trim() || `${p.no}번 작품`, hall: p.hall, bytes: p.bytes }); done++; pending.splice(pending.indexOf(p), 1); }
    catch (e) { $('#upState').textContent = `${p.no}번 올리기 실패: ${e.message}`; break; }
  }
  $('#uploadAll').disabled = false;
  if (done === todo.length) $('#upState').textContent = `✅ ${done}개를 게임 월드에 걸었어요`;
  paintPending(); await refresh();
};

// ---------- 링크 ----------
$('#linkAdd').onclick = async () => {
  const no = Number($('#linkNo').value), title = $('#linkTitle').value.trim(), link = $('#linkUrl').value.trim();
  if (!(no >= 1 && no <= MAX_BOOTHS)) { alert(`번호는 1~${MAX_BOOTHS}`); return; }
  if (!/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}(\/|$)/i.test(link)) { alert('작품 주소(https://…)를 붙여 넣어 주세요 — 엔트리·스크래치 공유 링크나 학생 앱 주소'); return; }
  if (current.some((w) => w.no === no) && !confirm(`${no}번 작품을 이 주소로 바꿀까요?`)) return;
  try { await store.setLink(teacherKey, { no, title: title || `${no}번 작품`, hall: $('#linkHall').value, link }); $('#linkUrl').value = ''; $('#linkTitle').value = ''; await refresh(); } catch (e) { alert(e.message); }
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

{ const s = hallSelect(); s.id = 'linkHall'; $('#linkHallBox').append(s); }
connState(); refresh(); paintLink();
