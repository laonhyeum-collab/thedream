// 꼬마 그림책 작가 — 앱 화면. 규칙: book-logic.js · 그림·움직이기: scene.js · 저장소: pb.js
import * as B from './book-logic.js';
import * as S from './scene.js';
import * as PB from './pb.js';
import { icon, badgeIcon } from './art.js';

const $ = (s) => document.querySelector(s);
const esc = S.esc;
const KEY = 'picture-book.draft';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } };
let saved = read();
let book = B.cleanBook(saved?.book) || B.freshBook();
let st = { heroDone: false, ran: [false, false, false], sent: false, got: [], ...(saved?.st || {}) };
if (!Array.isArray(st.got)) st.got = [];
// 한 번 받은 배지는 블록을 지워도 그대로예요
const gotNow = (award = true) => { if (!award) return new Set(st.got); const s = new Set([...st.got, ...B.earned(book, st)]); st.got = B.BADGES.map((b) => b.id).filter((id) => s.has(id)); return new Set(st.got); };
let had = gotNow();
function save(award = true) { gotNow(award); try { localStorage.setItem(KEY, JSON.stringify({ book, st })); } catch { /* 이 기기에 저장이 안 돼도 만들기는 돼요 */ } badges(true, award); }

// ── 배지 ──
function badges(announce = true, award = true) {
  const got = gotNow(award);
  $('#badges').innerHTML = B.BADGES.map((b) => `<span class="bdg${got.has(b.id) ? ' on' : ''}" title="${b.name}: ${b.how}" aria-label="${b.name}${got.has(b.id) ? ' 받음' : ''}">${badgeIcon(b.id)}</span>`).join('');
  const fresh = B.BADGES.filter((b) => got.has(b.id) && !had.has(b.id));
  had = got;
  if (announce && fresh.length) popup(`<div class="big bigico">${fresh.map((b) => badgeIcon(b.id)).join('')}</div><h3>새 배지!</h3><p>${fresh.map((b) => b.name).join(', ')}를 받았어요.</p>`, [{ label: '좋아요!', cls: 'go' }]);
}
function popup(html, buttons) {
  $('#popCard').innerHTML = html + `<div class="btns">${buttons.map((b, i) => `<button class="btn ${b.cls || ''}" data-i="${i}">${b.label}</button>`).join('')}</div>`;
  $('#pop').hidden = false;
  $('#popCard').querySelectorAll('button[data-i]').forEach((el) => { el.onclick = () => { const b = buttons[+el.dataset.i]; if (b.keep && b.go?.() === false) return; $('#pop').hidden = true; if (!b.keep) b.go?.(); }; });
}

// ── 단계 ──
const STEPS = [
  { id: 'hero', label: '🧑 주인공' },
  { id: 's0', label: '① 처음' }, { id: 's1', label: '② 가운데' }, { id: 's2', label: '③ 끝' },
  { id: 'cover', label: '📕 표지' }, { id: 'read', label: '📖 책 보기' }, { id: 'send', label: '📮 출판하기' },
];
let cur = 'hero';
function go(id) {
  S.stop(); cur = id;
  $('#steps').innerHTML = STEPS.map((s) => `<button data-s="${s.id}" aria-current="${s.id === id}">${s.label}${doneStep(s.id) ? '<span class="ok">✔</span>' : ''}</button>`).join('');
  $('#steps').querySelectorAll('button').forEach((b) => { b.onclick = () => go(b.dataset.s); });
  for (const p of ['hero', 'scene', 'cover', 'read', 'send']) $('#p-' + p).hidden = true;
  if (id === 'hero') heroPanel();
  else if (id[0] === 's' && id !== 'send') scenePanel(+id[1]);
  else if (id === 'cover') coverPanel();
  else if (id === 'read') readPanel(0);
  else if (id === 'send') sendPanel();
  $('#steps').querySelector('[aria-current="true"]')?.scrollIntoView({ inline: 'nearest', block: 'nearest' });
}
function doneStep(id) {
  if (id === 'hero') return st.heroDone;
  if (/^s\d$/.test(id)) { const i = +id[1]; return st.ran[i] && book.scenes[i].blocks.length > 0; }
  if (id === 'cover') return !!(book.title.trim() && book.nick.trim());
  if (id === 'send') return st.sent;
  return false;
}

// ── 🧑 주인공 ──
function heroPanel() {
  $('#p-hero').hidden = false;
  const h = book.hero, rows = [
    ['skin', '피부', 'dot', B.LOOK.skin], ['hair', '머리 색', 'dot', B.LOOK.hair], ['style', '머리 모양', 'chip', B.LOOK.style],
    ['shirt', '옷', 'dot', B.LOOK.shirt], ['hat', '모자', 'chip', B.LOOK.hat],
  ];
  const paint = () => {
    $('#heroView').innerHTML = S.heroBadge(h, 180);
    $('#looks').innerHTML = rows.map(([k, label, kind, opts]) => `<div class="lrow"><span>${label}</span>${opts.map((o, i) => kind === 'dot'
      ? `<button class="dot" style="background:${o}" data-k="${k}" data-i="${i}" aria-label="${label} ${i + 1}" aria-pressed="${h[k] === i}"></button>`
      : `<button class="chip" data-k="${k}" data-i="${i}" aria-pressed="${h[k] === i}">${o}</button>`).join('')}</div>`).join('');
    $('#looks').querySelectorAll('button').forEach((b) => { b.onclick = () => { h[b.dataset.k] = +b.dataset.i; save(); paint(); }; });
  };
  paint();
  $('#heroDone').onclick = () => { st.heroDone = true; save(); go('s0'); };
}

// ── 🎬 장면 ──
let sc = 0, svg = null;
function scenePanel(i) {
  sc = i; $('#p-scene').hidden = false;
  const s = book.scenes[i];
  svg = S.drawScene($('#stage'), s, book.hero, `${i + 1}. ${B.SCENE_NAMES[i]}`);
  $('#bgs').innerHTML = B.BGS.map((g) => `<button data-bg="${g.id}" aria-pressed="${s.bg === g.id}">${S.bgThumb(g.id)}${g.name}</button>`).join('');
  $('#bgs').querySelectorAll('button').forEach((b) => { b.onclick = () => { s.bg = b.dataset.bg; save(false); scenePanel(i); }; });
  $('#palette').innerHTML = B.BLOCKS.map((b) => `<button data-b="${b.id}" class="${b.id === 'repeat' ? 'rep' : ''}" aria-label="${b.name} 블록 넣기"><b>${icon(b.id)}</b><span>${b.name}</span></button>`).join('');
  $('#palette').querySelectorAll('button').forEach((b) => { b.onclick = () => addBlock(b.dataset.b); });
  drawLine();
  $('#playBtn').onclick = run;
  $('#clearBtn').onclick = () => { if (!s.blocks.length) return; popup('<h3>블록을 다 지울까요?</h3>', [{ label: '다 지우기', cls: 'go', go: () => { S.stop(); s.blocks = []; save(false); scenePanel(i); } }, { label: '아니요' }]); };
}
function drawLine(now = -1) {
  const s = book.scenes[sc];
  $('#line').innerHTML = s.blocks.map((b, j) => {
    const d = B.BLOCK[b.t], extra = b.t === 'repeat' ? `<small>×${b.n}</small>` : b.t === 'say' ? `<small>${esc(b.text)}</small>` : '';
    return `<div class="blk${b.t === 'repeat' ? ' rep' : ''}${j === now ? ' now' : ''}" data-j="${j}" role="button" tabindex="0" aria-label="${d.name}${b.t === 'repeat' ? ` ${b.n}번` : ''}">${icon(b.t)}${extra}<button class="x" data-x="${j}" aria-label="빼기">✖</button></div>`;
  }).join('');
  $('#line').querySelectorAll('.x').forEach((x) => { x.onclick = (e) => { e.stopPropagation(); S.stop(); s.blocks.splice(+x.dataset.x, 1); save(false); drawLine(); }; });
  $('#line').querySelectorAll('.blk').forEach((el) => { el.onclick = () => editBlock(+el.dataset.j); });
  const last = s.blocks[s.blocks.length - 1];
  $('#sceneTip').textContent = last?.t === 'repeat' ? '🔁 뒤에 여러 번 할 블록을 하나 넣어요. 🔁를 누르면 횟수가 바뀌어요.' : '블록을 누르면 줄에 들어가요. 줄에 있는 블록의 ✖를 누르면 빠져요.';
}
function addBlock(id) {
  const s = book.scenes[sc];
  if (s.blocks.length >= B.MAX_BLOCKS) { popup(`<h3>줄이 꽉 찼어요</h3><p>블록은 ${B.MAX_BLOCKS}개까지 넣을 수 있어요.</p>`, [{ label: '알았어요', cls: 'go' }]); return; }
  const b = B.makeBlock(id); s.blocks.push(b); save(false); drawLine();
  if (id === 'say') editBlock(s.blocks.length - 1);
}
function editBlock(j) {
  const s = book.scenes[sc], b = s.blocks[j];
  if (b.t === 'repeat') { b.n = B.nextCount(b.n); save(false); drawLine(); return; }
  if (b.t !== 'say') return;
  const picks = ['안녕!', '와, 눈이다!', '같이 놀자!', '고마워!', '신난다!'];
  popup(`<div class="big bigico">${icon('say')}</div><h3>뭐라고 말할까요?</h3><div class="chips">${picks.map((p) => `<button class="chip" data-p="${esc(p)}">${esc(p)}</button>`).join('')}</div><input id="sayIn" maxlength="${B.MAX_SAY}" value="${esc(b.text)}" aria-label="말할 내용">`,
    [{ label: '좋아요', cls: 'go', go: () => { b.text = ($('#sayIn').value || '').replace(/[<>]/g, '').trim().slice(0, B.MAX_SAY) || '안녕!'; save(false); drawLine(); } }]);
  $('#popCard').querySelectorAll('[data-p]').forEach((c) => { c.onclick = () => { $('#sayIn').value = c.dataset.p; }; });
}
async function run() {
  const s = book.scenes[sc];
  if (!s.blocks.length) { $('#sceneTip').textContent = '먼저 아래에서 블록을 눌러 줄에 넣어요.'; return; }
  st.ran[sc] = true;
  const done = await S.play(svg, s, { onStep: (j) => drawLine(j) });
  if (done) save();
}

// ── 📕 표지 ──
function coverPanel() {
  $('#p-cover').hidden = false;
  const paint = () => { $('#coverView').innerHTML = S.coverHtml(book); };
  $('#title').value = book.title; $('#nick').value = book.nick;
  $('#title').oninput = () => { book.title = $('#title').value.replace(/[<>]/g, '').slice(0, B.MAX_TITLE); if ($('#title').value !== book.title) $('#title').value = book.title; save(); paint(); };
  $('#nick').oninput = () => { book.nick = $('#nick').value.replace(/[^A-Za-z0-9가-힣ㄱ-ㅎㅏ-ㅣ ]/g, '').slice(0, B.MAX_NICK); if ($('#nick').value !== book.nick) $('#nick').value = book.nick; save(); paint(); };
  $('#coverColors').innerHTML = '<span>표지 색</span>' + B.COVERS.map((c, i) => `<button class="dot" style="background:${c}" data-c="${i}" aria-label="표지 색 ${i + 1}" aria-pressed="${book.cover === i}"></button>`).join('');
  $('#coverColors').querySelectorAll('button').forEach((b) => { b.onclick = () => { book.cover = +b.dataset.c; save(); coverPanel(); }; });
  paint();
}

// ── 📖 책 보기 ──
function readPanel(pg) {
  $('#p-read').hidden = false;
  const last = 4;
  let body = '';
  if (pg === 0) body = `<div class="page">${S.coverHtml(book)}</div>`;
  else if (pg <= 3) body = `<div class="page"><h2>${pg}. ${B.SCENE_NAMES[pg - 1]}</h2><div id="readStage"></div></div>`;
  else body = `<div class="page endpage">🌟 끝 🌟<small>지은이 ${esc(book.nick || '작가')}</small></div>`;
  $('#reader').innerHTML = body + `<div class="pnav"><button class="btn" id="rPrev" ${pg === 0 ? 'disabled' : ''}>◀</button><span>${pg + 1} / ${last + 1}</span>${pg >= 1 && pg <= 3 ? '<button class="btn sm" id="rAgain">▶ 다시</button>' : ''}<button class="btn" id="rNext" ${pg === last ? 'disabled' : ''}>▶</button></div>`;
  $('#rPrev').onclick = () => readPanel(pg - 1); $('#rNext').onclick = () => readPanel(pg + 1);
  if (pg >= 1 && pg <= 3) {
    const v = S.drawScene($('#readStage'), book.scenes[pg - 1], book.hero);
    const again = () => S.play(v, book.scenes[pg - 1]);
    $('#rAgain').onclick = again; again();
  }
}

// ── 📮 출판하기 ──
const STATE = { wait: '⏳ 선생님이 보고 있어요', ok: '✅ 통과! 우리 반 책장에 꽂혔어요', back: '↩️ 다시 고쳐서 내 주세요' };
async function sendPanel() {
  $('#p-send').hidden = false;
  const box = $('#sendBox'), need = B.readyToSend(book);
  if (need) { box.innerHTML = `<h2>📮 출판하기</h2><p>아직 낼 수 없어요.</p><p class="state">${esc(need)}</p>`; return; }
  box.innerHTML = '<h2>📮 출판하기</h2><p>잠깐만요…</p>';
  const c = await PB.config();
  if (!c.ok) { box.innerHTML = '<h2>📮 출판하기</h2><p>우리 반 저장소가 아직 연결되지 않았어요.<br>선생님께 말해 주세요.</p><p class="tip">그림책은 이 기기에 저장되어 있어요.</p>'; return; }
  const a = await PB.auth();
  if (!a) {
    box.innerHTML = `<h2>📮 출판하기</h2><p>우리 반 아이디로 들어와요.</p>
      <input id="lid" placeholder="아이디 (번호)" autocomplete="off" inputmode="numeric"><input id="lpin" placeholder="비밀번호" type="password" inputmode="numeric" autocomplete="new-password">
      <details class="classbox"><summary>🏫 반 코드 ${esc(c.classCode)}</summary><input id="lcls" placeholder="반 코드" autocomplete="off" spellcheck="false" value="${esc(c.classCode)}"></details>
      <p class="err" id="lerr"></p><button class="btn go big" id="lgo">들어가기</button>`;
    $('#lgo').onclick = async () => {
      $('#lgo').disabled = true; $('#lerr').textContent = '';
      try { const cls = $('#lcls').value.trim(); if (cls && cls !== c.classCode) await PB.setClass(cls); await PB.login($('#lid').value.trim(), $('#lpin').value.trim()); sendPanel(); }
      catch (e) { $('#lerr').textContent = e.message; $('#lgo').disabled = false; }
    };
    return;
  }
  let mine = null; try { mine = await PB.mine(); } catch { /* 못 읽어도 낼 수는 있어요 */ }
  const changed = mine && mine.data !== B.packBook(book);
  box.innerHTML = `<h2>📮 출판하기</h2><div class="sendcover">${S.coverHtml(book)}</div>
    ${mine ? `<p class="state">${STATE[mine.state] || ''}${mine.msg ? ` · ${esc(mine.msg)}` : ''}</p>` : '<p>다 만들었으면 선생님께 내요!</p>'}
    ${changed ? '<p class="tip">낸 뒤에 고친 곳이 있어요. 다시 내면 고친 책이 가요.</p>' : ''}
    <p class="err" id="serr"></p><div class="row center"><button class="btn go big" id="sgo">${mine ? '🔄 다시 내기' : '📮 선생님께 내기'}</button><button class="btn sm" id="sout">나가기</button></div>`;
  $('#sgo').onclick = async () => {
    $('#sgo').disabled = true; $('#serr').textContent = '';
    try { await PB.submit(book); st.sent = true; save(); sendPanel(); }
    catch (e) { $('#serr').textContent = e.message; $('#sgo').disabled = false; }
  };
  $('#sout').onclick = () => { PB.logout(); sendPanel(); };
}

badges(false);
go(st.heroDone ? 's0' : 'hero');
