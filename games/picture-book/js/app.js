// 꼬마 그림책 작가 — 만들기(쪽 · 무대 · 놓은 것 · 블록) → 책 보기 → 출판하기
//   책 모양·미션 book-logic.js · 블록 blocks.js · 움직임 engine.js · 입체 무대 stage3d.js · 저장은 아이 계정(hub/drafts.js)
import * as B from './book-logic.js';
import { BLOCKS, BLOCK, GROUPS, WHENS, WHEN, makeBlock } from './blocks.js';
import { SHELF, BGS, thingName, KIDS } from './things.js';
import { Stage, thumb, pageShot } from './stage3d.js';
import { Reader, coverHtml, fillCover, esc } from './reader.js';
import { ic, blockIcon } from './icons.js';
import { badgeIcon } from './art.js';
import { setMute, muted } from './sounds.js';
import * as PB from './pb.js';
import { openStore, flushAll } from '../../../hub/drafts.js';
import { Account } from '../../../hub/account.js';
import { isCalm, setCalm } from '../../../hub/voyage/scene.js';

const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)], KEY = 'picture-book.draft';
let store = await openStore('picture-book');
const load = () => { try { return JSON.parse(store.getItem(KEY) || 'null'); } catch { return null; } };
let kept = load(), book = B.cleanBook(kept?.book) || B.freshBook(), st = { ran: {}, met: 0, all: 0, sent: false, read: 0, got: [], ...(kept?.book?.v === 2 ? kept.st : {}) }, at = 0, sel = 0, line = 0, edit = -1, group = 'move', tab = 'make', past = [], lesson = 0;
const page = () => (at < 0 ? book.cover : book.pages[at]), thing = () => page().objs.find((o) => o.id === sel), shots = new WeakMap();
// ── 저장: 바꿀 때마다 계정에. 되돌리기는 30번까지 ──
function save() { try { store.setItem(KEY, JSON.stringify({ book, st })); } catch { /* 이번엔 못 해도 만들기는 돼요 */ } }
function change(fn, { draw = true, old = JSON.stringify(book) } = {}) { stop(); past.push([old, at]); if (past.length > 30) past.shift(); fn(); shots.delete(page()); save(); if (draw) paint(); later(); award(); }
let shotT = 0; function later() { clearTimeout(shotT); shotT = setTimeout(() => { const p = page(); if (!stage.playing && stage.page === p && stage.ready) { shots.set(p, stage.snap(192, 120)); paintPages(); } }, 700); }
// 연습하다가 로그인했을 때: 계정에 만들던 책이 있으면 어느 것으로 할지 물어봐요
async function joinAccount() { const now = JSON.stringify({ book, st }); store = await openStore('picture-book'); if (!store.account) return; if (store.getItem(KEY) && !confirm('내 계정에 만들던 책이 있어요. 지금 화면의 책으로 바꿀까요? 취소를 누르면 계정에 있던 책을 열어요')) return location.reload(); store.setItem(KEY, now); try { localStorage.removeItem(KEY); } catch { /* 괜찮아요 */ } }

// ── 창 ──
function sheet(html, cls = '') { const v = $('#veil'); v.hidden = false; v.innerHTML = `<div class="sheet ${cls}" role="dialog" aria-modal="true"><button class="btn sq shut" type="button" aria-label="닫기">${ic('x')}</button>${html}</div>`; const shut = () => { v.hidden = true; v.replaceChildren(); }; v.onclick = (e) => { if (e.target === v) shut(); }; $('.shut', v).onclick = shut; return { el: v.firstChild, shut }; }
function toast(t) { $$('.toast').forEach((x) => x.remove()); const p = Object.assign(document.createElement('p'), { className: 'toast', textContent: t }); p.setAttribute('role', 'status'); document.body.append(p); setTimeout(() => p.remove(), 2600); }

// ── 무대 ──
const stage = new Stage($('#stage'), { edit: true, onPick(id) { if (id !== sel) { sel = id; line = 0; edit = -1; } stage.sel = sel; paint(false); }, onMove(id, x, z) { change(() => { const o = page().objs.find((q) => q.id === id); o.x = x; o.z = z; }, { draw: false }); stage.sync(); }, onTap: (id, has) => { if (!has) toast('「나를 누르면」 줄에 블록을 넣으면 여기를 눌렀을 때 움직여요'); } });
function stop() { if (!stage.playing) return; stage.stop(); $$('.b.now').forEach((b) => b.classList.remove('now')); paintPlay(); }
function play() {
  if (stage.playing) return stop(); const p = page(), n = p.objs.flatMap((o) => o.sc).reduce((k, s) => k + s.b.length, 0); if (!n) return toast(p.objs.length ? '친구를 고르고 아래 블록을 눌러 넣어요' : '＋ 를 눌러 친구를 먼저 놓아요'); if (edit >= 0) { edit = -1; paintCode(); }
  stage.play({ onStep: ({ id, script, at: k }) => { if (id === sel && script === line) $$('#line .b').forEach((b) => b.classList.toggle('now', +b.dataset.i === k)); }, onMeet: () => { if (!st.met) { st.met = 1; save(); award(); } }, onEnd: () => { if (!p.objs.some((o) => o.sc.some((s) => s.w !== 'open' && s.b.length))) setTimeout(() => { if (stage.playing && stage.show3?.done) stop(); }, 900); } }); st.ran[at] = 1; save(); paintPlay(); award();
}
const paintPlay = () => { const on = stage.playing; $('#play').innerHTML = `${ic(on ? 'stop' : 'play')}<b>${on ? '멈추기' : '해 보기'}</b>`; $('#play').classList.toggle('on', on); document.body.classList.toggle('playing', on); };

// ── 그리기 ──
function paint(all = true) { const O = page().objs; if (all && at >= 0 && !thing() && O.length) { sel = O[0].id; line = 0; edit = -1; } $('#make').classList.toggle('nocode', at < 0 || !O.length); if (all) { if (stage.page !== page() || stage.bg !== page().bg) stage.show(page()); else stage.sync(); stage.sel = sel; } paintPages(); paintThings(); paintCode(); paintTools(); paintPlay(); }
function paintPages() {
  const N = book.pages.length, item = (i, name, sub) => { const p = i < 0 ? book.cover : book.pages[i], u = shots.get(p); return `<button class="pg ${i === at ? 'on' : ''}" data-p="${i}" type="button">${u ? `<img src="${u}" alt="">` : '<i></i>'}<b>${name}</b>${sub ? `<small>${sub}</small>` : ''}</button>`; };
  $('#pages').innerHTML = item(-1, '표지', '') + book.pages.map((_, i) => item(i, `${i + 1}쪽`, N >= 3 ? B.placeName(i, N) : '')).join('') + (N < B.MAX_PAGES ? `<button class="pg add" id="addPage" type="button">${ic('plus')}<b>새 쪽</b></button>` : '');
  $$('#pages [data-p]').forEach((b) => { b.onclick = () => { const i = +b.dataset.p; if (i === at) return pageMenu(i); stop(); at = i; sel = 0; line = 0; edit = -1; paint(); }; }); const a = $('#addPage'); if (a) a.onclick = () => pickBg((bg) => { change(() => { book.pages.splice(at < 0 ? N : at + 1, 0, B.freshPage(bg)); at = at < 0 ? N : at + 1; sel = 0; line = 0; }); }, '새 쪽은 어디인가요?');
  $('#pages .on')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}
function pageMenu(i) {
  if (i < 0) return coverForm(); const N = book.pages.length, s = sheet(`<h2>${i + 1}쪽</h2><div class="menu"><button class="btn" data-m="copy">${ic('copy')}한 장 더</button><button class="btn" data-m="up" ${i ? '' : 'disabled'}>${ic('prev')}앞으로</button><button class="btn" data-m="down" ${i < N - 1 ? '' : 'disabled'}>${ic('next')}뒤로</button><button class="btn" data-m="del" ${N > 1 ? '' : 'disabled'}>${ic('trash')}이 쪽 빼기</button></div>`);
  $$('[data-m]', s.el).forEach((b) => { b.onclick = () => { s.shut(); const L = book.pages, m = b.dataset.m; if (m === 'copy' && N >= B.MAX_PAGES) return toast(`쪽은 ${B.MAX_PAGES}장까지 만들 수 있어요`); change(() => { if (m === 'copy') { L.splice(i + 1, 0, JSON.parse(JSON.stringify(L[i]))); at = i + 1; } if (m === 'up') { L.splice(i - 1, 0, L.splice(i, 1)[0]); at = i - 1; } if (m === 'down') { L.splice(i + 1, 0, L.splice(i, 1)[0]); at = i + 1; } if (m === 'del') { L.splice(i, 1); at = Math.min(i, L.length - 1); sel = 0; } }); }; });
}
function paintThings() {
  const p = page(); $('#things').innerHTML = p.objs.map((o) => `<button class="th ${o.id === sel ? 'on' : ''}" data-o="${o.id}" type="button"><span class="im"></span><b>${esc(o.name || thingName(o.k))}</b></button>`).join('') + (p.objs.length < B.MAX_OBJS ? `<button class="th add" id="add" type="button">${ic('plus')}<b>놓기</b></button>` : '');
  $$('#things [data-o]').forEach((b) => { const o = p.objs.find((q) => q.id === +b.dataset.o); thumb(o.k).then((u) => { $('.im', b).innerHTML = u ? `<img src="${u}" alt="">` : ''; }); b.onclick = () => { stop(); if (sel !== o.id) { line = 0; edit = -1; } sel = o.id; stage.sel = sel; paint(false); }; }); if ($('#add')) $('#add').onclick = pickThing;
  const e = $('#empty'); e.hidden = !!p.objs.length; e.innerHTML = `${ic('plus')}<span>${at < 0 ? '친구와 물건을 놓아 표지를 꾸며요' : '친구와 물건을 무대에 놓아요'}</span>`; e.onclick = pickThing; $('#story').innerHTML = at < 0 ? `${ic('pen')}<span>${book.title ? '제목과 별명 고치기' : '제목과 별명 쓰기'}</span>` : `${ic('pen')}<span>${esc(p.text) || '이야기 글을 써요'}</span>`; $('#story').classList.toggle('none', at < 0 ? !book.title : !p.text);
  const c = $('#ctitle'); c.hidden = at >= 0 || !!thing(); c.style.setProperty('--cv', B.COVERS[book.color]); c.innerHTML = at < 0 ? `<b>${esc(book.title || '제목')}</b><span>글·그림 ${esc(book.nick || '별명')}</span>` : ''; $('.stagebox').classList.toggle('iscover', at < 0); $('.stagebox').style.setProperty('--cv', B.COVERS[book.color]); $('#play').hidden = at < 0;
}
function paintTools() {
  const o = thing(), t = $('#tools'); $('#undo').disabled = !past.length; t.hidden = !o || stage.playing; if (!o) return;
  t.innerHTML = [['big', 'plusbig', '크게'], ['small', 'minus', '작게'], ['flip', 'flip', '뒤집기'], ['name', 'name', '이름'], ...(o.k[0] === 'k' ? [['look', 'kid', '꾸미기']] : []), ['copy', 'copy', '하나 더'], ['del', 'trash', '빼기']].map(([k, i, n]) => `<button class="btn tl" data-t="${k}" type="button">${ic(i)}<b>${n}</b></button>`).join('');
  $$('[data-t]', t).forEach((b) => { b.onclick = () => tool(b.dataset.t, o); }); $('[data-t=big]', t).disabled = o.s >= 4; $('[data-t=small]', t).disabled = o.s <= 0;
}
async function tool(k, o) {
  if (k === 'copy' && page().objs.length >= B.MAX_OBJS) return toast(`한 쪽에 ${B.MAX_OBJS}개까지 놓을 수 있어요`); if (k === 'name') return nameForm(o); if (k === 'look') { const { openMaker } = await import('../../../hub/look.js'), c = await openMaker(Account.current() || {}, o.k.slice(2), { keep: false }); if (c && c !== o.k.slice(2)) change(() => { o.k = 'k:' + c; }); return; }
  change(() => { const L = page().objs; if (k === 'big') o.s = Math.min(4, o.s + 1); if (k === 'small') o.s = Math.max(0, o.s - 1); if (k === 'flip') o.f = o.f ? 0 : 1; if (k === 'del') { L.splice(L.indexOf(o), 1); sel = 0; } if (k === 'copy') { const n = JSON.parse(JSON.stringify(o)); n.id = Math.max(...L.map((q) => q.id)) + 1; n.x = Math.min(6.5, o.x + 1.25); L.push(n); sel = n.id; } });
}
function nameForm(o) { const s = sheet(`<h2>이름을 지어 줘요</h2><p class="tip">진짜 사람 이름은 쓰지 않아요</p><form class="form"><input maxlength="${B.MAX_NAME}" value="${esc(o.name)}" placeholder="${esc(thingName(o.k))}" autocomplete="off" aria-label="이름"><button class="btn go">좋아요</button></form>`), i = $('input', s.el); i.focus(); $('form', s.el).onsubmit = (e) => { e.preventDefault(); change(() => { o.name = i.value.trim().slice(0, B.MAX_NAME); }); s.shut(); }; }
$('#story').onclick = () => { if (at < 0) return coverForm(); stop(); const p = page(), s = sheet(`<h2>${at + 1}쪽 이야기 글</h2><form class="form col"><textarea maxlength="${B.MAX_TEXT}" rows="3" placeholder="예: 눈 오는 날, 토토가 길을 떠났어요." aria-label="이야기 글">${esc(p.text)}</textarea><p class="tip">책을 볼 때 그림 아래에 나와요. ${B.MAX_TEXT}글자까지 쓸 수 있어요.</p><button class="btn go">좋아요</button></form>`), i = $('textarea', s.el); i.focus(); $('form', s.el).onsubmit = (e) => { e.preventDefault(); change(() => { p.text = i.value.replace(/\s+/g, ' ').trim(); }); s.shut(); }; };
function coverForm() {
  stop(); let c = book.color; const s = sheet(`<h2>표지</h2><form class="form col"><label>그림책 제목<input id="ct" maxlength="${B.MAX_TITLE}" value="${esc(book.title)}" placeholder="예: 눈 오는 날" autocomplete="off"></label><label>작가 별명<input id="cn" maxlength="${B.MAX_NICK}" value="${esc(book.nick)}" placeholder="진짜 이름 말고 별명" autocomplete="off"></label><div class="cols" role="group" aria-label="표지 색">${B.COVERS.map((x, i) => `<button type="button" data-c="${i}" style="--c:${x}" aria-label="표지 색 ${i + 1}"></button>`).join('')}</div><button class="btn go">좋아요</button></form>`), mark = () => $$('[data-c]', s.el).forEach((b) => b.setAttribute('aria-pressed', +b.dataset.c === c)); mark();
  $$('[data-c]', s.el).forEach((b) => { b.onclick = () => { c = +b.dataset.c; mark(); }; }); $('form', s.el).onsubmit = (e) => { e.preventDefault(); change(() => { book.title = $('#ct').value.trim(); book.nick = $('#cn').value.trim(); book.color = c; }); s.shut(); };
}

// ── 고르기 창 ──
let shelf = 'friend'; const mineLook = import('../../../hub/look.js').then(async (L) => { const m = Account.current(); return m ? L.loadLook(m) : ''; }).catch(() => '');
async function pickThing() {
  stop(); const s = sheet('<h2>무대에 무엇을 놓을까요?</h2><div class="chips" id="kinds"></div><div class="grid" id="grid"></div>', 'wide'), my = await mineLook; const draw = () => {
    $('#kinds').innerHTML = SHELF.map((k) => `<button class="btn ${k.id === shelf ? 'go' : ''}" data-k="${k.id}" type="button">${k.name}</button>`).join(''); $$('#kinds [data-k]').forEach((b) => { b.onclick = () => { shelf = b.dataset.k; draw(); }; }); const L = [...(shelf === 'kid' && my ? ['k:' + my] : []), ...SHELF.find((k) => k.id === shelf).list];
    $('#grid').innerHTML = L.map((k, i) => `<button class="cell" data-g="${k}" type="button"><span class="im"></span><b>${shelf === 'kid' ? (my && !i ? '나' : '아이 ' + (my ? i : i + 1)) : thingName(k)}</b></button>`).join(''); $$('#grid [data-g]').forEach((b) => { thumb(b.dataset.g).then((u) => { const im = $('.im', b); if (im && u) im.innerHTML = `<img src="${u}" alt="">`; }); b.onclick = () => { s.shut(); put(b.dataset.g); }; });
  }; if ($('#kinds')) draw();
}
const SPOT = [[-3, 0.5], [2.5, 0.5], [0, -1.25], [-5, -1.5], [4.75, -1.5], [-1, 1.75], [3.75, 2], [-4.5, 1.75], [1, -2.75], [-2.25, -2.75]];
function put(k) { const p = page(), [x, z] = SPOT.find(([a, b]) => !p.objs.some((o) => Math.hypot(o.x - a, o.z - b) < 1)) || [0, 0]; change(() => { const o = B.addThing(p, k, x, z); if (o) { sel = o.id; line = 0; edit = -1; } }); }
function pickBg(done, title = '어디로 할까요?') { stop(); const s = sheet(`<h2>${title}</h2><div class="grid bgs">${BGS.map((g) => `<button class="cell" data-g="${g.id}" type="button"><img src="img/bg-${g.id}.webp" alt=""><b>${g.name}</b></button>`).join('')}</div>`, 'wide'); $$('[data-g]', s.el).forEach((b) => { b.onclick = () => { s.shut(); done(b.dataset.g); }; }); }
$('#bg').onclick = () => pickBg((bg) => change(() => { page().bg = bg; }));
$('#undo').onclick = () => { const q = past.pop(); if (!q) return; stop(); const was = [book.cover, ...book.pages].map((p) => [JSON.stringify(p), shots.get(p)]); book = JSON.parse(q[0]); for (const p of [book.cover, ...book.pages]) { const u = was.find(([j]) => j === JSON.stringify(p))?.[1]; if (u) shots.set(p, u); } at = Math.min(q[1], book.pages.length - 1); if (!thing()) sel = 0; line = 0; edit = -1; save(); paint(); later(); toast('한 번 되돌렸어요'); };
$('#play').onclick = play;

// ── 블록 줄 ──
const face = (b) => { const d = BLOCK[b.t]; return `${blockIcon(d.id)}${d.n ? `<i>${b.n}</i>` : d.v ? `<i class="w">${d.v[b.v]}</i>` : d.text ? `<i class="w">${esc(b.text)}</i>` : ''}`; };
function paintCode() {
  const c = $('#code'), o = thing(); if (at < 0) { c.innerHTML = ''; return; } if (!o) { c.innerHTML = '<p class="hint">무대에서 움직이게 할 친구를 눌러요</p>'; return; }
  line = Math.min(line, o.sc.length - 1); const s = o.sc[line], d = edit >= 0 && s.b[edit] ? BLOCK[s.b[edit].t] : null;
  c.innerHTML = `<div class="whens">${o.sc.map((q, i) => `<button class="when ${i === line ? 'on' : ''}" data-w="${i}" type="button">${whenIcon(q.w)}<span>${WHEN[q.w].name}</span></button>`).join('')}${o.sc.length < B.MAX_LINES ? `<button class="when add" id="addLine" type="button">${ic('plus')}<span>언제</span></button>` : ''}</div>
  <div class="line" id="line">${s.b.map((b, i) => `<button class="b g-${BLOCK[b.t].g} ${i === edit ? 'on' : ''}" data-i="${i}" type="button" aria-label="${BLOCK[b.t].name}">${face(b)}</button>`).join('') || `<p class="hint">아래 블록을 누르면 「${esc(o.name || thingName(o.k))}」의 줄에 들어가요</p>`}</div>
  ${d ? editor(s.b[edit], d) : `<div class="palette"><div class="groups">${GROUPS.map((g) => `<button class="gp g-${g.id} ${g.id === group ? 'on' : ''}" data-g="${g.id}" type="button">${g.name}</button>`).join('')}</div><div class="blocks">${BLOCKS.filter((b) => b.g === group).map((b) => `<button class="pb" data-b="${b.id}" type="button"><span class="b g-${b.g}">${blockIcon(b.id)}</span><b>${b.name}</b></button>`).join('')}</div></div>`}`;
  $$('[data-w]', c).forEach((b) => { b.onclick = () => { const i = +b.dataset.w; stop(); if (i === line) return lineMenu(o, i); line = i; edit = -1; paintCode(); }; }); if ($('#addLine')) $('#addLine').onclick = () => pickWhen('언제 움직일까요?', (w) => change(() => { o.sc.push({ w, b: [] }); line = o.sc.length - 1; edit = -1; }));
  $$('#line [data-i]').forEach((b) => { b.onclick = () => { stop(); edit = edit === +b.dataset.i ? -1 : +b.dataset.i; paintCode(); }; }); $$('[data-g]', c).forEach((b) => { b.onclick = () => { group = b.dataset.g; paintCode(); }; });
  $$('[data-b]', c).forEach((b) => { b.onclick = () => { if (s.b.length >= B.MAX_BLOCKS) return toast(`한 줄에 ${B.MAX_BLOCKS}개까지 넣을 수 있어요`); change(() => { s.b.push(makeBlock(b.dataset.b)); if (BLOCK[b.dataset.b].text || BLOCK[b.dataset.b].v) edit = s.b.length - 1; }); const L = $('#line'); L.scrollTo?.({ left: L.scrollWidth, top: L.scrollHeight }); if (edit >= 0) $('.ed input')?.select(); }; }); if (d) wireEditor(s, d);
}
const whenIcon = (w) => (w.startsWith('got') ? `<span class="sig s${w[3]}">${ic('got')}</span>` : `<span class="sig">${ic(w)}</span>`);
const SAYS = ['안녕!', '같이 놀자!', '우와!', '고마워!', '어디 있어?', '여기야!', '미안해', '잘 가!'];
function editor(b, d) {
  const vals = d.n ? Array.from({ length: d.n.max - d.n.min + 1 }, (_, i) => d.n.min + i).map((n) => `<button class="btn ${b.n === n ? 'go' : ''}" data-n="${n}" type="button">${n}</button>`).join('') + `<span class="unit">${d.unit}</span>` : d.v ? d.v.map((v, i) => `<button class="btn ${b.v === i ? 'go' : ''}" data-v="${i}" type="button">${d.id === 'send' ? `<span class="sig s${i}">${ic('send')}</span>` : ''}${v}</button>`).join('') : d.text ? `<form class="form"><input maxlength="${B.MAX_SAY}" value="${esc(b.text)}" aria-label="할 말" autocomplete="off" enterkeyhint="done"><button class="btn go">좋아요</button></form>${SAYS.map((t) => `<button class="btn" data-s="${t}" type="button">${t}</button>`).join('')}` : '';
  return `<div class="ed"><div class="edtop"><p><span class="b g-${d.g}">${blockIcon(d.id)}</span><b>${d.name}</b>${d.id === 'repeat' ? '<small>바로 뒤 블록 하나를 여러 번 해요</small>' : d.id === 'forever' ? '<small>이 줄을 처음부터 계속 해요</small>' : d.id === 'send' ? '<small>같은 색 신호를 받는 친구가 움직여요</small>' : ''}</p><div class="acts"><button class="btn" data-a="l" type="button" ${edit ? '' : 'disabled'}>${ic('prev')}<b>앞으로</b></button><button class="btn" data-a="r" type="button">${ic('next')}<b>뒤로</b></button><button class="btn" data-a="x" type="button">${ic('trash')}<b>빼기</b></button><button class="btn go" data-a="ok" type="button">${ic('ok')}다 했어요</button></div></div><div class="vals">${vals}</div></div>`;
}
function wireEditor(s, d) {
  const b = s.b[edit], E = $('.ed'), say = (t) => change(() => { b.text = t.trim().slice(0, B.MAX_SAY) || '안녕!'; }); $$('[data-n]', E).forEach((x) => { x.onclick = () => change(() => { b.n = +x.dataset.n; }); }); $$('[data-v]', E).forEach((x) => { x.onclick = () => { change(() => { b.v = +x.dataset.v; }); if (d.id === 'sound') import('./sounds.js').then((q) => q.play(b.v)); }; }); $$('[data-s]', E).forEach((x) => { x.onclick = () => say(x.dataset.s); }); if ($('form', E)) $('form', E).onsubmit = (e) => { e.preventDefault(); const t = $('input', E).value; edit = -1; say(t); };
  $$('[data-a]', E).forEach((x) => { x.onclick = () => { const a = x.dataset.a, i = edit; if (a === 'ok') { const t = $('input', E)?.value; edit = -1; if (t !== undefined && t !== b.text) say(t); else paintCode(); return; } if (a === 'r' && i >= s.b.length - 1) return; change(() => { if (a === 'x') { s.b.splice(i, 1); edit = -1; } else { const j = i + (a === 'l' ? -1 : 1); s.b.splice(j, 0, s.b.splice(i, 1)[0]); edit = j; } }); }; });
}
function pickWhen(title, done) { const s = sheet(`<h2>${title}</h2><div class="menu">${WHENS.map((w) => `<button class="btn" data-w="${w.id}" type="button">${whenIcon(w.id)}${w.name}</button>`).join('')}</div>`); $$('[data-w]', s.el).forEach((b) => { b.onclick = () => { s.shut(); done(b.dataset.w); }; }); }
function lineMenu(o, i) { const s = sheet(`<h2>${WHEN[o.sc[i].w].name}</h2><div class="menu"><button class="btn" data-m="w">${ic('open')}언제 할지 바꾸기</button><button class="btn" data-m="c">${ic('trash')}블록 모두 빼기</button><button class="btn" data-m="x" ${o.sc.length > 1 ? '' : 'disabled'}>${ic('x')}이 줄 없애기</button></div>`); $$('[data-m]', s.el).forEach((b) => { b.onclick = () => { s.shut(); const m = b.dataset.m; if (m === 'w') return pickWhen('언제로 바꿀까요?', (w) => change(() => { o.sc[i].w = w; })); change(() => { edit = -1; if (m === 'c') o.sc[i].b = []; else { o.sc.splice(i, 1); line = 0; } }); }; }); }

// ── 미션과 배지 ──
let awardT = 0;
function award() { paintQuest(); clearTimeout(awardT); awardT = setTimeout(cheer, 350); }
function cheer() { if (!$('#veil').hidden || stage.playing || edit >= 0) { awardT = setTimeout(cheer, 500); return; } const got = B.earned(book, st), fresh = got.filter((g) => !st.got.includes(g)); paintQuest(); if (!fresh.length) return; st.got.push(...fresh); save(); paintQuest(); const s = sheet(`<div class="newb">${fresh.map((g) => badgeIcon(g)).join('')}</div><h2>${fresh.map((g) => B.BADGES.find((b) => b.id === g).name).join(', ')}를 받았어요!</h2><button class="btn go big" type="button" id="yay">좋아요</button>`, 'center'); $('#yay').onclick = s.shut; stage.party(); }
function paintQuest() { const n = B.goalsDone(book, st)[lesson].filter(Boolean).length; $('#quest').innerHTML = `${ic('flag')}<b>미션</b><i>${n}/3</i>`; }
$('#quest').onclick = () => { stop(); const draw = () => { const done = B.goalsDone(book, st), L = B.LESSONS[lesson]; s.el.querySelector('.q').innerHTML = `<div class="chips">${B.LESSONS.map((l, i) => `<button class="btn ${i === lesson ? 'go' : ''}" data-l="${i}" type="button">${i + 1}차시${done[i].every(Boolean) ? ' ✓' : ''}</button>`).join('')}</div><h2>${lesson + 1}차시 · ${L.title}</h2><ol class="goals">${L.goals.map(([t], i) => `<li class="${done[lesson][i] ? 'ok' : ''}"><span>${done[lesson][i] ? ic('ok') : i + 1}</span>${t}</li>`).join('')}</ol><div class="mybadges">${B.BADGES.map((b) => `<span class="${st.got.includes(b.id) ? 'on' : ''}">${badgeIcon(b.id)}<b>${b.name}</b></span>`).join('')}</div>`; $$('[data-l]', s.el).forEach((b) => { b.onclick = () => { lesson = +b.dataset.l; paintQuest(); draw(); }; }); }; const s = sheet('<div class="q"></div>', 'wide'); draw(); };
$('#more').onclick = () => { stop(); const s = sheet(`<h2>더 보기</h2><div class="menu"><button class="btn" data-m="snd" aria-pressed="${!muted()}">${ic('sound')}소리 ${muted() ? '꺼짐' : '켜짐'}</button><button class="btn" data-m="calm" aria-pressed="${isCalm()}">${ic('mood')}편안한 화면 ${isCalm() ? '켜짐' : '꺼짐'}</button><button class="btn" data-m="new">${ic('trash')}새 책으로 시작하기</button></div>`); $$('[data-m]', s.el).forEach((b) => { b.onclick = () => { const m = b.dataset.m; s.shut(); if (m === 'snd') { setMute(!muted()); toast(muted() ? '소리를 껐어요' : '소리를 켰어요'); } if (m === 'calm') { setCalm(!isCalm()); if (stage.E) stage.E.quiet = isCalm(); toast(isCalm() ? '편안한 화면이에요' : '원래 화면이에요'); } if (m === 'new') fresh(); }; }); };
function fresh() { const s = sheet('<h2>새 책으로 시작할까요?</h2><p class="tip">지금 만들던 책은 지워져요. 선생님께 낸 책은 그대로 있어요.</p><div class="menu"><button class="btn" id="fy">새 책으로 시작하기</button><button class="btn go" id="fn">계속 만들기</button></div>'); $('#fn').onclick = s.shut; $('#fy').onclick = () => { s.shut(); change(() => { book = B.freshBook(); at = 0; sel = 0; line = 0; edit = -1; st = { ...st, ran: {}, met: 0, all: 0, sent: false }; }); }; }

// ── 책 보기 · 출판하기 ──
let reader = null; const TABS = [['make', '만들기'], ['read', '책 보기'], ['send', '출판하기']];
function go(t) { stop(); reader?.end(); reader = null; tab = t; $('#tabs').innerHTML = TABS.map(([k, n]) => `<button class="${k === t ? 'on' : ''}" data-tab="${k}" type="button">${n}</button>`).join(''); $$('[data-tab]').forEach((b) => { b.onclick = () => go(b.dataset.tab); }); for (const [k] of TABS) $('#' + k).hidden = k !== t; if (t === 'make') paint(); else { stage.end(); stage.page = null; } if (t === 'read') reader = new Reader($('#read'), book, { onAll: () => { if (!st.all) { st.all = 1; save(); award(); } } }); if (t === 'send') sendPanel(); }
const STATE = { wait: '선생님이 보고 있어요', ok: '통과! 우리 반 책장에 꽂혔어요', back: '다시 고쳐서 내 주세요' };
async function sendPanel() {
  const box = $('#send'); box.innerHTML = '<p class="hint">여는 중이에요</p>'; if (!(await PB.config()).ok) { box.innerHTML = '<div class="sendbox"><h2>출판하기</h2><p>우리 반 저장소가 아직 연결되지 않았어요. 선생님께 말해 주세요.</p></div>'; return; }
  if (!(await PB.auth())) { box.innerHTML = '<div class="sendbox"><h2>출판하기</h2><p>내 아이디로 들어와야 책을 낼 수 있어요.</p><button class="btn go big" id="lgo" type="button">들어가기</button></div>'; $('#lgo').onclick = async () => { const r = await PB.login(); if (r && !r.cancel) await joinAccount(); sendPanel(); }; return; }
  let mine = null, list = []; try { mine = await PB.mine(); } catch { /* 못 읽어도 낼 수는 있어요 */ } try { list = (await PB.shelf()).filter((s) => s.kind === 'book').map((s) => B.openBook(s.data)).filter(Boolean); } catch { /* 책장은 다음에 */ } if (tab !== 'send') return;
  const why = B.readyToSend(book), changed = mine && mine.data !== B.packBook(book); box.innerHTML = `<div class="sendbox"><div class="mybook">${coverHtml(book)}<div><h2>내 책</h2>${mine ? `<p class="state">${STATE[mine.state] || ''}${mine.msg ? ` · ${esc(mine.msg)}` : ''}</p>` : '<p>다 만들었으면 선생님께 내요!</p>'}${changed ? '<p class="tip">낸 뒤에 고친 곳이 있어요. 다시 내면 고친 책이 가요.</p>' : ''}${why ? `<p class="need">${why}</p>` : ''}<p class="err" id="serr"></p><button class="btn go big" id="sgo" type="button" ${why ? 'disabled' : ''}>${mine ? '다시 내기' : '선생님께 내기'}</button></div></div><h2>우리 반 책장</h2><div class="shelf" id="shelf">${list.map((b, i) => `<button type="button" data-r="${i}">${coverHtml(b)}</button>`).join('') || '<p class="hint">선생님이 통과시킨 책이 여기에 꽂혀요</p>'}</div></div>`;
  fillCover($('.mybook', box), book); $$('[data-r]', box).forEach((b) => { const k = list[+b.dataset.r]; fillCover(b, k); b.onclick = () => { reader = new Reader(box, k, { praise: () => { st.read = (st.read || 0) + 1; save(); award(); }, onOut: () => { reader = null; sendPanel(); } }); }; });
  $('#sgo').onclick = async () => { $('#sgo').disabled = true; $('#serr').textContent = '내는 중이에요'; try { await PB.submit(book); st.sent = true; save(); award(); if (tab === 'send') sendPanel(); toast('선생님께 냈어요!'); } catch (e) { $('#serr').textContent = e.message; $('#sgo').disabled = false; } };
}

// ── 시작 ──
$('#bg').innerHTML = ic('bg'); $('#undo').innerHTML = ic('undo'); $('#more').innerHTML = ic('more');
(async () => { try { const c = ((await Account.classList()).classes || []).find((x) => x.code === Account.classCode()); if (c?.kind === 'special' && (c.apps || []).includes('picture-book')) lesson = Math.max(0, Math.min(5, (c.week || 1) - 1)); } catch { /* 1차시부터 */ } paintQuest(); })();
paintQuest(); go('make'); (async () => { for (const p of [...book.pages, book.cover]) if (p.objs.length && !shots.get(p)) { const u = await pageShot(p, 192, 120); if (u) { shots.set(p, u); paintPages(); } } })();
window.__pb = { get book() { return book; }, get st() { return st; }, stage, change, B };   // 시험용
