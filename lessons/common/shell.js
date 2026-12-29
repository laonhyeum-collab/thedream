// 수업 교안 공통 틀 — 선생님 TV 화면용
// 쪽 넘기기(버튼·키보드·리모컨) · 타이머 · 쪽별 선생님 메모 · 주목 · 진짜 엔트리 무대 · 자료 받기 QR
// 차시 폴더에는 lesson.json(제목·자료 목록)과 pages.js(쪽 내용)만 두고 이 틀을 함께 써요.
// 메모리: 지금 보는 쪽만 화면에 그리고, 엔트리 엔진은 무대가 있는 쪽에 처음 갈 때 한 번만 불러와 한 대를 다시 써요.
import { play, start, stop } from '../../games/entry-playground/js/player.js';

const $ = (s, el = document) => el.querySelector(s);
export const IMG = (n) => `img/${n}`;
export const ROOT = new URL('../', import.meta.url).href;            // …/lessons/
export const getUrl = (meta) => (meta.code ? `${ROOT}get.html?c=${meta.code}` : `${ROOT}get.html?id=${meta.id}`);
// 수업 카드의 연동 앱(lesson.json 의 app.url, 차시 폴더 기준) 주소. 엔트리가 아닌 수업(게임 공방·레고·PPT·바이브코딩)이 써요.
// 이 TV 가 선생님 화면에서 다른 반(반 추가)을 골라 두었으면 그 반 코드를 붙여, 아이 기기가 우리 반 저장소에 바로 이어져요.
export function appUrl(meta, path) {
  const u = new URL(path || (meta.app && meta.app.url) || './', location.href);
  // 교실 관리에서 「TV 교안」으로 열면 주소에 그 반이 있어요. 앱과 책장에도 그대로 넘겨요
  const here = new URLSearchParams(location.search), cls = here.get('class') || ''; if (/^[a-z0-9]{8}$/.test(cls)) { u.searchParams.set('class', cls); if (here.get('hub')) u.searchParams.set('hub', here.get('hub')); return u.href; }
  try {
    const saved = JSON.parse(localStorage.getItem('entry-playground.config') || '{}');
    if (saved.classCode && /^[A-Za-z0-9-]{1,30}$/.test(saved.classCode)) u.searchParams.set('class', saved.classCode);
  } catch { /* 없으면 config.js 의 첫 반 */ }
  return u.href;
}

const CHROME = `<div id="fit">
  <main id="stage" aria-live="polite"></main>
</div>

<nav id="bar">
  <button id="prev" class="nav">◀ 이전</button>
  <div id="dots"></div>
  <span id="count">1 / 1</span>
  <button id="next" class="nav">다음 ▶</button>
  <span class="gap"></span>
  <button id="timerBtn" title="활동 타이머">⏱ 타이머</button>
  <button id="memoBtn" title="선생님 메모">📝 메모</button>
  <button id="bell" title="모두 주목 (B 키)">🔔 주목</button>
  <button id="full" title="전체 화면 (F 키)">⛶</button>
</nav>

<div id="timerBox" hidden>
  <div id="timerPick">
    <b>활동 시간</b>
    <button data-min="1">1분</button><button data-min="3">3분</button><button data-min="5">5분</button><button data-min="10">10분</button>
    <button id="timerStop">끄기</button>
  </div>
</div>
<div id="timerShow" hidden><span id="timerNum">0:00</span></div>

<div id="memoBox" hidden>
  <div class="memoHead"><b>📝 선생님 메모</b> <small>이 쪽에만 저장돼요 (이 컴퓨터)</small> <button id="memoClose">닫기</button></div>
  <textarea id="memoText" placeholder="이 쪽에서 할 말, 반 아이들 반응 등을 적어 두세요"></textarea>
</div>

<div id="attn" hidden>
  <div class="attnIn">
    <div class="attnBell">🔔</div>
    <div class="attnT">모두 주목!</div>
    <div class="attnS">손은 무릎, 눈은 화면</div>
  </div>
</div>`;

export function stepPage(tag, title, img, anim, lbl, finds, checks, tip, say) {
  const imgs = Array.isArray(img) ? img : [img];
  return { id: tag, html: () => `
    <section class="pg"><span class="tag">${tag}</span><h2>${title}</h2>
      <div class="row">
        <div class="col" style="flex:1.15">
          <div class="blk" style="flex-direction:column;gap:16px">${imgs.map((f) => `<img src="${IMG(f)}" alt="">`).join('')}</div>
          <div class="find">🔎 찾는 곳: ${finds.map(([k, n, b]) => `<em class="${k}">${n}</em> ${b}`).join('<br>🔎 찾는 곳: ')}</div>
        </div>
        <div class="col">
          <div class="mini ${anim}"><span class="lbl">${lbl}</span><img src="${IMG('sled.png')}" alt="">${say ? '<span class="say">출발!</span>' : ''}</div>
          <ul class="check">${checks.map((c) => `<li>${c}</li>`).join('')}</ul>
          <div class="tip">💡 ${tip}</div>
        </div>
      </div></section>` };
}


export function keypad(space) {
  return `<div class="keys" style="${space ? 'grid-template-rows:repeat(3,auto)' : ''}">
    <button class="up" data-k="38">↑</button><button class="lf" data-k="37">←</button><button class="dn" data-k="40">↓</button><button class="rt" data-k="39">→</button>
    ${space ? '<button class="sp" data-k="32">스페이스</button>' : ''}</div>`;
}


// QR(자료 받기 주소)을 그릴 자리: <div class="qr" data-qr="주소"></div>
export function drawQrs(root) {
  root.querySelectorAll('[data-qr]').forEach((el) => {
    if (typeof window.qrcode !== 'function') { el.textContent = ''; return; }
    const q = window.qrcode(0, 'M'); q.addData(el.dataset.qr); q.make();
    el.innerHTML = q.createSvgTag({ cellSize: 8, margin: 2, scalable: true });
  });
}

let pages = [], QUIZ = [], META = {}, LS = '';

export async function runLesson(opts) {
  pages = opts.pages; QUIZ = opts.quiz || [];
  if (opts.meta) META = opts.meta;   // 「교안 만들기」로 만든 교안은 수업 카드를 바로 넘겨줘요
  else try { META = await (await fetch('lesson.json', { cache: 'no-cache' })).json(); } catch { META = { id: location.pathname, version: 1, files: [] }; }
  LS = `lesson:${META.id}:`;
  document.title = `${META.title || '수업 교안'} · ${META.course || ''} ${META.n ? META.n + '차시' : ''}`.trim();
  document.body.insertAdjacentHTML('afterbegin', CHROME);
  if (META.scene) document.documentElement.style.setProperty('--scene', `url("${new URL(META.scene, location.href).href}")`);
  return boot();
}

function boot() {
function drawQuiz(i = 0) {
  const box = $('#quiz'); if (!box) return;
  const it = QUIZ[i];
  box.className = 'quiz';
  box.innerHTML = `
    <div class="qnav">${QUIZ.map((_, j) => `<button data-q="${j}" class="${j === i ? 'on' : ''}">문제 ${j + 1}</button>`).join('')}</div>
    <div class="q">Q${i + 1}. ${it.q}</div>
    <div class="opts">${it.opts.map(([img, t], j) => `<button class="opt" data-o="${j}"><span class="no">${j + 1}</span>${img ? `<img src="${IMG(img)}" alt="">` : ''}${t ? `<span>${t}</span>` : ''}</button>`).join('')}</div>
    <div class="why">✅ 정답은 ${it.a + 1}번! ${it.why}</div>`;
  box.querySelectorAll('[data-q]').forEach((b) => b.onclick = () => drawQuiz(+b.dataset.q));
  box.querySelectorAll('.opt').forEach((b) => b.onclick = () => {
    box.classList.add('shown');
    box.querySelectorAll('.opt').forEach((o, j) => o.classList.add(j === it.a ? 'right' : 'wrong'));
    if (+b.dataset.o === it.a) chime([660, 880]); else chime([300]);
  });
}


// ───────── 쪽 넘기기 ─────────
let cur = Math.min(Math.max(0, +(new URLSearchParams(location.search).get('p') || 1) - 1), pages.length - 1);
const stage = $('#stage');
const isInteractive = () => !!(pages[cur].play || pages[cur].keys);

function go(n) {
  n = Math.max(0, Math.min(pages.length - 1, n));
  if (pages[cur].play) stop();
  saveMemo();
  cur = n;
  stage.innerHTML = pages[cur].html(META);
  const u = new URL(location.href); u.searchParams.set('p', cur + 1); history.replaceState(null, '', u);
  $('#count').textContent = `${cur + 1} / ${pages.length}`;
  $('#dots').innerHTML = pages.map((_, i) => `<i class="${i === cur ? 'on' : i < cur ? 'done' : ''}" data-i="${i}" title="${i + 1}쪽"></i>`).join('');
  $('#prev').disabled = cur === 0; $('#next').disabled = cur === pages.length - 1;
  loadMemo();
  wire();
}

function wire() {
  stage.querySelectorAll('.check li').forEach((li) => li.onclick = () => li.classList.toggle('ok'));
  stage.querySelectorAll('.chal .card').forEach((c) => c.onclick = () => c.classList.toggle('open'));
  stage.querySelectorAll('.keys button').forEach((b) => {
    const k = +b.dataset.k;
    const down = (e) => { e.preventDefault(); b.classList.add('on'); press(k, true); };
    const up = () => { b.classList.remove('on'); press(k, false); };
    b.addEventListener('pointerdown', down); b.addEventListener('pointerup', up); b.addEventListener('pointerleave', up);
  });
  const st = $('#stars5');
  if (st) st.onclick = (e) => { const r = st.getBoundingClientRect(); const n = Math.ceil(((e.clientX - r.left) / r.width) * 5); st.textContent = '★'.repeat(n) + '☆'.repeat(5 - n); chime([523, 659, 784].slice(0, Math.min(3, n))); };
  if (pages[cur].id === 'quiz') drawQuiz(0);
  if (pages[cur].id === 'xy') coordInit();
  if (pages[cur].onShow) pages[cur].onShow(stage, META);
  if (pages[cur].play) loadPlay(pages[cur].play);
}

// 화면 버튼 → 키보드 (엔트리 무대와 좌표 연습에 같이 보내요)
const KEYNAME = { 37: 'ArrowLeft', 38: 'ArrowUp', 39: 'ArrowRight', 40: 'ArrowDown', 32: ' ' };
const held = new Map();
function press(k, isDown) {
  if (pages[cur].id === 'xy') { if (isDown) coordMove(k); return; }
  clearInterval(held.get(k)); held.delete(k);
  const fire = (type) => {
    const ev = new KeyboardEvent(type, { key: KEYNAME[k], code: k === 32 ? 'Space' : KEYNAME[k], bubbles: true });
    Object.defineProperty(ev, 'keyCode', { get: () => k }); Object.defineProperty(ev, 'which', { get: () => k });
    ev.fromPad = true;
    document.dispatchEvent(ev);
  };
  if (isDown) { fire('keydown'); held.set(k, setInterval(() => fire('keydown'), 90)); } else fire('keyup');
}

// ───────── 좌표 연습 ─────────
let cx = 0, cy = 0;
function coordInit() { cx = 0; cy = 0; coordDraw(); }
function coordMove(k) {
  if (k === 39) cx += 20; if (k === 37) cx -= 20; if (k === 38) cy += 15; if (k === 40) cy -= 15;
  cx = Math.max(-240, Math.min(240, cx)); cy = Math.max(-135, Math.min(135, cy)); coordDraw();
}
function coordDraw() {
  const s = $('#cs'); if (!s) return;
  s.style.left = `${((cx + 240) / 480) * 100}%`; s.style.top = `${((135 - cy) / 270) * 100}%`;
  $('#coord .xv').textContent = cx; $('#coord .yv').textContent = cy;
}

// ───────── 진짜 엔트리 무대 ─────────
const entCache = {};
async function loadPlay(url) {
  const box = $('#pbox'); const myPage = cur;
  try {
    if (!entCache[url]) { const r = await fetch(`${url}?v=${META.version || 1}`); if (!r.ok) throw new Error(`파일이 없어요 (${r.status})`); entCache[url] = new Uint8Array(await r.arrayBuffer()); }
    await play(box, entCache[url]);
    if (cur !== myPage) return;
    box.querySelector('.loading')?.remove();
    const btn = document.createElement('button');
    btn.className = 'startBtn'; btn.innerHTML = '<span>▶ 시작</span>';
    btn.onclick = () => { btn.remove(); start(); };
    box.appendChild(btn);
  } catch (e) {
    const l = box.querySelector('.loading'); if (l) l.textContent = '작품을 열지 못했어요: ' + e.message;
  }
}

// ───────── 키보드·리모컨 ─────────
document.addEventListener('keydown', (e) => {
  if (e.fromPad || e.target.closest?.('textarea,input')) return;
  const k = e.key;
  if (k === 'PageDown') { e.preventDefault(); go(cur + 1); return; }
  if (k === 'PageUp') { e.preventDefault(); go(cur - 1); return; }
  if (k === 'b' || k === 'B' || k === 'ㅠ') { toggleAttn(); return; }
  if (k === 'f' || k === 'F' || k === 'ㄹ') { toggleFull(); return; }
  if (k === 'Escape') { $('#attn').hidden = true; return; }
  if (pages[cur].id === 'xy' && [37, 38, 39, 40].includes(e.keyCode)) { e.preventDefault(); coordMove(e.keyCode); return; }
  if (isInteractive()) return; // 엔트리 무대 쪽: 화살표·스페이스는 게임에 써요
  if (k === 'ArrowRight' || k === ' ') { e.preventDefault(); go(cur + 1); }
  if (k === 'ArrowLeft') { e.preventDefault(); go(cur - 1); }
}, true);
$('#prev').onclick = () => go(cur - 1);
$('#next').onclick = () => go(cur + 1);
$('#dots').onclick = (e) => { const i = e.target.dataset?.i; if (i != null) go(+i); };

// ───────── 주목 ─────────
let ac;
function chime(freqs = [880, 660]) {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    freqs.forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain(); const t = ac.currentTime + i * 0.22;
      o.frequency.value = f; o.type = 'sine'; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.65);
    });
  } catch { /* 소리 없이 */ }
}
function toggleAttn() { const a = $('#attn'); a.hidden = !a.hidden; if (!a.hidden) chime([988, 784, 988]); }
$('#bell').onclick = toggleAttn; $('#attn').onclick = () => { $('#attn').hidden = true; };
function toggleFull() { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.(); }
$('#full').onclick = toggleFull;

// ───────── 타이머 ─────────
let tEnd = 0, tTick = 0;
$('#timerBtn').onclick = () => { $('#timerBox').hidden = !$('#timerBox').hidden; $('#memoBox').hidden = true; };
$('#timerBox').addEventListener('click', (e) => {
  const m = e.target.dataset?.min;
  if (m) { tEnd = Date.now() + m * 60000; clearInterval(tTick); tTick = setInterval(tDraw, 250); tDraw(); $('#timerShow').hidden = false; $('#timerBox').hidden = true; }
});
$('#timerStop').onclick = () => { clearInterval(tTick); $('#timerShow').hidden = true; $('#timerBox').hidden = true; };
function tDraw() {
  const left = Math.max(0, Math.ceil((tEnd - Date.now()) / 1000));
  $('#timerNum').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  $('#timerShow').classList.toggle('low', left <= 10);
  if (left === 0) { clearInterval(tTick); chime([784, 659, 523, 784]); setTimeout(() => { $('#timerShow').hidden = true; }, 4000); }
}

// ───────── 선생님 메모 (이 컴퓨터에만) ─────────
$('#memoBtn').onclick = () => { $('#memoBox').hidden = !$('#memoBox').hidden; $('#timerBox').hidden = true; if (!$('#memoBox').hidden) $('#memoText').focus(); };
$('#memoClose').onclick = () => { saveMemo(); $('#memoBox').hidden = true; };
$('#memoText').addEventListener('input', saveMemo);
let memoReady = false;
function saveMemo() { if (!memoReady) return; const v = $('#memoText').value; try { if (v === (pages[cur].memo || '')) localStorage.removeItem(LS + pages[cur].id); else localStorage.setItem(LS + pages[cur].id, v); } catch { /* 저장 못 함 */ } }
function loadMemo() { let v = null; try { v = localStorage.getItem(LS + pages[cur].id); } catch { /* */ } if (v == null) v = pages[cur].memo || ''; $('#memoText').value = v; memoReady = true; $('#memoBtn').textContent = v.trim() ? '📝 메모 ●' : '📝 메모'; }

// ───────── 화면 크기 맞추기 ─────────
function fit() {
  const f = $('#fit'); const s = Math.min(f.clientWidth / 1600, f.clientHeight / 900) * 0.98;
  stage.style.transform = `scale(${s})`;
}
addEventListener('resize', fit); fit();
go(cur);
addEventListener('pagehide', () => { try { stop(); } catch { /* 무대 없음 */ } });
// 미리보기: 고친 내용을 바로 다시 그려요
return { update(o) { memoReady = false; pages = o.pages; QUIZ = o.quiz || []; cur = Math.min(cur, pages.length - 1); go(o.p ?? cur); } };
}
