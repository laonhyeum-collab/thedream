// 화면과 진행: 뽑기 → 무게 → 카드 올리기 → 수평 → 이야기. 계산은 play.js, 그림은 scene.js, 문구는 cards.js
import { Arena } from '../../../hub/3d/arena.js';
import { Scale } from './scene.js';
import { Flat } from './flat.js';
import { FEELS, WEIGH, josa } from './cards.js';
import { GOAL, dealFeels, dealCards, lean, clampCount, nextNo, lines, toFile, fromFile } from './play.js';
import { sfx, toggle, muted } from './sound.js';
const $ = (s) => document.querySelector(s), root = $('#play'), top = $('#top'), dock = $('#dock'), dlg = $('#dlg'), esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// 이 창이 열려 있는 동안만 기억해요. 기기에는 아무것도 남기지 않아요
const S = { who: 'student', count: 24, called: [], mine: [], only: false };
let ar, sc, G = null, run = 0, on = {}, timers = [];
const later = (f, ms) => { const id = run; timers.push(setTimeout(() => id === run && f(), ms)); }, halt = () => { run++; timers.forEach(clearTimeout); timers = []; dock.inert = false; };
const btn = (d, t, cls = 'sub', x = '') => `<button type="button" class="${cls}" data-do="${d}" ${x}>${t}</button>`;
/** 위 질문과 아래 판, 단추 줄에 끼우는 단추를 한 번에 바꿔요 */
function show(q, html = '', acts = {}, extra = '', cls = '') { top.innerHTML = q; dock.className = cls; dock.innerHTML = html; $('#extra').innerHTML = extra; on = acts; frame(); top.querySelector('h1, h2')?.focus({ preventScroll: true }); }
const Q = (t, sub = '') => `<h2 tabindex="-1">${t}</h2>${sub ? `<p>${sub}</p>` : ''}`, rows = (n) => ar.rows([['모은 마음', `${G.done.length} / ${GOAL}`, true], ...(n ? [['올린 카드', `${G.put.length} / ${G.need}장`]] : [])]);
function frame() { const R = root.getBoundingClientRect(), t = top.getBoundingClientRect(), d = dock.getBoundingClientRect(), b = ar.btns.getBoundingClientRect(), low = Math.min(d.height ? d.top : 1e9, b.height && b.top > R.height / 2 ? b.top : 1e9, R.bottom); sc.frame({ l: 0, r: 0, t: Math.max(0, t.bottom - R.top + 6), b: Math.max(0, R.bottom - low + 6) }); }
root.addEventListener('click', (e) => { const b = e.target.closest('[data-do]'); if (!b || b.disabled || b.closest('[inert]')) return; const [n, v] = b.dataset.do.split(':'); on[n]?.(v, b); });

// ---------- 처음 ----------
function home() {
  halt(); G = null; sc.reset(); sc.parade(true); sc.tint('#FFC53A'); root.classList.add('home'); ar.rows([]); const seg = (k, v, t) => btn(`set:${k}=${v}`, t, 'pill', `aria-pressed="${String(S[k]) === v}"`);
  show('<h1 tabindex="-1">마음 저울</h1><p>감정을 올리고, 말과 행동으로 수평을 맞춰요</p>', `<div class="panel"><div class="opts"><div class="row" role="group" aria-label="함께하는 사람"><span>함께하는 사람</span>${seg('who', 'student', '학생')}${seg('who', 'adult', '어른')}</div><div class="row"><span>인원</span>${btn('n:-1', '−', 'pill num', 'aria-label="한 명 줄이기"')}<output aria-live="polite">${S.count}명</output>${btn('n:1', '+', 'pill num', 'aria-label="한 명 늘리기"')}</div><div class="row">${btn('mine', `내 카드 넣기${S.mine.length ? ` (${S.mine.length}장)` : ''}`, 'pill')}${btn('guide', '진행 안내', 'pill')}</div></div>${btn('start', '시작하기', 'go big')}</div>`,
    { set: (kv) => { const [k, v] = kv.split('='); S[k] = v; home(); refocus(`set:${kv}`); }, n: (d) => { S.count = clampCount(S.count + Number(d)); S.called = []; home(); refocus(`n:${d}`); }, mine: mineDlg, guide: guideDlg, start: begin });
}
const pic = (k, h) => (sc.photo ? `<img src="${sc.photo(k, h)}" alt="" width="320" height="320">` : '');
const refocus = (d) => root.querySelector(`[data-do="${CSS.escape(d)}"]`)?.focus({ preventScroll: true });
function begin() { halt(); if (document.fullscreenEnabled && !document.fullscreenElement) root.requestFullscreen().catch(() => {}); root.classList.remove('home'); sc.reset(); sc.parade(false); ar.open(); G = { done: [], put: [], seen: [], need: 1 }; sfx('win'); pick(); }

// ---------- 1. 뒤집힌 카드에서 감정 뽑기 ----------
function pick() {
  G.put = []; G.seen = []; const six = dealFeels(G.done.map((d) => d.key)); rows(); let busy = false;
  const draw = (no) => show(Q(no ? `${no}번, 마음 카드를 한 장 뒤집어요` : '마음 카드를 한 장 뒤집어요'), `<div class="deck">${six.map((k, i) => `<button type="button" class="flip" data-do="flip:${i}" style="--i:${i}" aria-label="${i + 1}번째 카드 뒤집기"><span class="in"><span class="bk">?</span><span class="fr" style="--c:${'#' + FEELS[k].c.toString(16).padStart(6, '0')}"></span></span></button>`).join('')}</div>`, { num: () => { if (busy) return; const n = nextNo(S.count, S.called); ar.shout(`${n}번!`); sfx('ding'); draw(n); },
    flip: (i, b) => { if (busy) return; busy = true; const k = six[i], f = FEELS[k]; b.querySelector('.fr').innerHTML = `${pic(k)}<b>${f.n}</b>`; { const r = b.getBoundingClientRect(), w = dock.getBoundingClientRect(); b.style.setProperty('--dx', `${w.left + w.width / 2 - r.left - r.width / 2}px`); b.style.setProperty('--dy', `${(w.top + w.bottom - r.top - r.bottom) / 2 - 46}px`); }; b.classList.add('on'); dock.classList.add('picked'); sfx('pop'); $('#extra').innerHTML = ''; top.querySelector('h2').textContent = f.n; sc.tint(f.bg); later(() => weight(k), 1350); } }, btn('num', '번호 뽑기', 'ex'), 'low'); draw();
}
// ---------- 2. 쿵! 얼마나 무거울까 ----------
async function weight(k) {
  const id = run, f = (G.f = FEELS[k]); G.key = k; show(Q(f.n), '', {}); await sc.land(k); if (id !== run) return; ar.shout(f.up ? '둥실!' : '쿵!'); sfx(f.up ? 'win' : 'stop');
  later(() => show(Q(`${josa(f.n, '이', '가')} ${f.up ? '저울을 얼마나 들어 올릴까요?' : '얼마나 무거울까요?'}`, `이럴 때 느껴요: ${S.who === 'adult' ? f.a : f.s}`), `<p class="talk">이런 적이 있나요? 지어낸 이야기도 좋아요.</p><div class="three">${WEIGH[f.up ? 'up' : 'down'].map((t, i) => btn(`w:${i + 1}`, `<i aria-hidden="true">${'<u></u>'.repeat(i + 1)}</i>${t}`, 'kg')).join('')}</div>`, { w: (n) => { G.need = Number(n); dock.inert = true; sc.weigh(lean(f.up, G.need, 0), G.need); sfx('pop'); later(() => { dock.inert = false; choose(true); }, 900); }, again: () => { sc.take(); sc.weigh(0, 1); pick(); } }, btn('again', '다른 마음 뽑기', 'ex')), 900);
}
// ---------- 3. 카드 열 장에서 골라 올리기 ----------
function choose(fresh) {
  const f = G.f, up = !!f.up, left = G.need - G.put.length; if (fresh) { G.ten = dealCards({ up, who: S.who, mine: S.mine, only: S.only, seen: G.seen, on: G.put.map((c) => c.t) }); G.seen = [...G.ten.map((c) => c.t)]; } rows(true);
  const place = async (c) => { const id = run; G.put.push(c); rows(true); dock.inert = true; $('#extra').inert = true; top.innerHTML = Q(esc(c.own ? c.t : `“${c.t}”`), c.own ? '손에 든 카드나 내 말을 크게 들려줘요' : c.kind === 'do' ? '언제, 누구와 해 볼까요?' : '다 함께 소리 내어 읽어요'); sfx('pop'); await sc.card(c.own ? '내 말' : c.t, c.kind, up, lean(up, G.need, G.put.length)); if (id !== run) return; sfx('ding'); $('#extra').inert = false; later(() => { dock.inert = false; G.put.length >= G.need ? level() : choose(); }, G.put.length >= G.need ? 1300 : 1500); };
  const ask = G.put.length ? `저울이 수평이 되려면 ${left}장 더 필요해요` : up ? `${josa(f.n, '을', '를')} 어떻게 나누면 저울이 수평이 될까요?` : '저울이 다시 수평이 되려면 어떤 말이나 행동이 필요할까요?';
  show(Q(ask, G.put.length ? '다른 사람이 골라도 좋아요' : `카드 ${G.need}장을 골라요`), `<div class="ten${fresh ? ' deal' : ''}">${G.ten.map((c, i) => `<button type="button" class="k ${c.kind}" data-do="put:${i}" style="--i:${i}"${G.put.includes(c) ? ' disabled' : ''}>${c.kind === 'mine' ? '' : `<small>${c.kind === 'say' ? '말' : '행동'}</small>`}<span>${esc(c.t)}</span></button>`).join('')}</div>`,
    { put: (i) => place(G.ten[i]), own: () => place({ kind: 'mine', t: '직접 들려준 말', own: true }), mix: () => { sfx('pop'); choose(true); }, back: () => { G.put.pop(); sc.uncard(lean(up, G.need, G.put.length)); sfx('tick'); choose(); } }, `${btn('mix', '카드 다시 섞기', 'ex')}${btn('own', '내 말로 하기', 'ex')}${G.put.length ? btn('back', '한 장 내리기', 'ex') : ''}`, 'low');
}
// ---------- 4. 수평! ----------
function level() {
  const f = G.f, last = G.done.length + 1 >= GOAL; sc.happy(); sfx('win'); ar.shout('수평!'); ar.flash('#FFFFFF'); const say = f.up ? '마음이 나눠졌어요!' : '마음이 가벼워졌어요!', next = (c) => { G.done.push({ key: G.key, n: f.n, t: c.t }); sc.keep(); sfx('pop'); rows(); if (last) { sc.tint('#FFC53A'); show('', ''); later(finish, 900); } else later(pick, 500), show('', ''); }, go = last ? '모은 마음 보기' : '다음 마음 뽑기';
  if (G.put.length === 1) return show(Q(say, '이 카드가 왜 힘이 될까요?'), btn('next', go, 'go'), { next: () => next(G.put[0]) });
  const pickOne = (sel) => show(Q(say, sel === undefined ? '가장 와닿은 카드는 무엇인가요?' : '왜 이 카드가 와닿았나요?'), `<div class="ten few">${G.put.map((c, i) => `<button type="button" class="k ${c.kind}${i === sel ? ' best' : ''}" data-do="best:${i}" aria-pressed="${i === sel}"><span>${esc(c.t)}</span></button>`).join('')}</div>${sel === undefined ? '' : btn('next', go, 'go')}`, { best: (i) => { sfx('ding'); pickOne(Number(i)); refocus(`best:${i}`); }, next: () => next(G.put[sel]) }); pickOne();
}
function finish() { sc.finale(true); sfx('win'); ar.rows([]); show(Q('마음 여섯 개를 모두 모았어요!', '오늘 가장 기억에 남는 카드를 옆 사람에게 말해 줘요'), `<ul class="sum">${G.done.map((d) => `<li>${pic(d.key, true)}<b>${d.n}</b><span>${esc(d.t)}</span></li>`).join('')}</ul>`, { again: begin }, btn('again', '한 판 더 하기', 'ex')); }

// ---------- 창 ----------
function mineDlg() {
  dlg.innerHTML = `<h2 id="dlg-h">내 카드 넣기</h2><label for="m">가지고 있는 카드의 문구나 우리끼리 쓰는 말을 한 줄에 한 장씩 적어요.</label><textarea id="m" spellcheck="false" placeholder="예: 오늘도 애썼어">${esc(S.mine.join('\n'))}</textarea><div class="btns"><button type="button" class="pill" id="only" aria-pressed="${S.only}">내 카드만 쓰기</button><button type="button" class="pill" id="save">파일로 간직하기</button><button type="button" class="pill" id="load">파일 열기</button><input type="file" id="file" accept=".json" hidden aria-label="카드 파일"></div><p id="msg" role="status"></p><div class="btns"><button type="button" class="go" id="ok">카드 넣기</button><button type="button" class="sub" id="no">그만두기</button></div>`;
  const only = () => $('#only').getAttribute('aria-pressed') === 'true', msg = (t) => { $('#msg').textContent = t; };
  $('#only').onclick = () => $('#only').setAttribute('aria-pressed', String(!only())); $('#load').onclick = () => $('#file').click(); $('#no').onclick = () => dlg.close();
  $('#save').onclick = () => { const l = lines($('#m').value); if (!l.length) return msg('카드를 한 장이라도 적은 뒤에 눌러 주세요.'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([toFile(l, only())], { type: 'application/json' })); a.download = '마음저울_내카드.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); msg('「마음저울_내카드.json」 파일로 내려받았어요. 다음에 「파일 열기」로 불러와요.'); };
  $('#file').onchange = async (e) => { const x = e.target.files[0]; e.target.value = ''; const d = x && fromFile(await x.text()); if (!d) return msg('이 앱에서 간직한 카드 파일이 아니에요. 「마음저울_내카드.json」을 골라 주세요.'); $('#m').value = d.mine.join('\n'); $('#only').setAttribute('aria-pressed', String(d.only)); msg(`카드 ${d.mine.length}장을 불러왔어요. 「카드 넣기」를 눌러 주세요.`); };
  $('#ok').onclick = () => { const l = lines($('#m').value); if (only() && l.length && l.length < 3) return msg('내 카드만 쓰려면 세 장보다 많이 적어 주세요. 가장 무거운 마음에는 카드가 세 장 필요해요.'); S.mine = l; S.only = only() && l.length > 0; dlg.close(); home(); }; dlg.showModal();
}
function guideDlg() {
  dlg.innerHTML = `<h2 id="dlg-h" tabindex="-1">진행 안내</h2><ol><li><b>뽑기</b> 한 명이 카드를 뒤집어요. 「번호 뽑기」로 사람을 정할 수 있어요.</li><li><b>무게</b> 뽑은 사람이 얼마나 무거운지 정해요. 무게만큼 카드가 한 장에서 세 장까지 필요해요.</li><li><b>올리기</b> 카드 열 장에서 골라요. 두 장, 세 장일 때는 다른 사람이 한 장씩 골라요.</li><li><b>이야기</b> 가장 와닿은 카드와 까닭을 나눠요.</li></ol><p>정답 카드는 없어요. 엉뚱한 카드가 나오면 왜 힘이 될지 들어 봐요. 말하고 싶지 않은 사람은 「다른 마음 뽑기」를 하거나 듣기만 해도 괜찮아요.</p><p>가지고 있는 카드는 「내 말로 하기」를 누르고 읽어요. 화면에도 띄우고 싶으면 「내 카드 넣기」에 적어요.</p><p>한 판은 마음 여섯 개예요. 시간이 짧으면 세 개만 하고 「그만하기」를 눌러요.</p><div class="btns"><button type="button" class="go" id="no">알겠어요</button></div>`; $('#no').onclick = () => dlg.close(); dlg.showModal(); $('#dlg-h').focus();
}

// ---------- 켜기 ----------
ar = new Arena(root, $('#stage'), { stop: home, sound: toggle, muted }); const ex = document.createElement('span'); ex.id = 'extra'; ar.btns.prepend(ex); sc = new Scale($('#stage')); if (!sc.ok) sc = new Flat($('#stage'));
new ResizeObserver(frame).observe(dock); new ResizeObserver(frame).observe(top); addEventListener('resize', frame); document.fonts?.ready.then(frame); home();
let last = 0; const loop = (t) => { requestAnimationFrame(loop); const raw = (t - last) / 1000; last = t; sc.calm = ar.calm; sc.step(raw); }; requestAnimationFrame(loop);
addEventListener('beforeunload', (e) => { if (G?.done.length || S.mine.length) e.preventDefault(); });
if (window.TEST) window.app = { S, sc, ar, get G() { return G; } };
