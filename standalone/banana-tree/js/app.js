// 화면과 진행. 계산은 play.js, 그림은 scene.js, 문구는 cards.js
import { Arena } from '../../../hub/3d/arena.js';
import { Orchard } from './scene.js';
import { KINDS, WARM, ASK, ASK_NAME, CHEER, FEELS, feel, SIDES, QUESTIONS, SPECIAL, STYLES, STORIES, STEPS, ownStory } from './cards.js';
import { Deck, shuffle, roster, clampCount, lines, mix, Tally, toFile, fromFile, stopAt } from './play.js';
import { face, bananaCard, smileMark } from './face.js';
import { sfx, toggle, muted } from './sound.js';

const $ = (s) => document.querySelector(s), home = $('#home'), play = $('#play'), dock = $('#dock'), dlg = $('#dlg');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const TH = window.THUMBS || {};
// 이 창이 열려 있는 동안만 기억해요. 기기에는 아무것도 남기지 않아요
const S = { count: 24, away: [], real: false, topic: 'light', mine: { warm: [], ask: [], cheer: [] }, only: false, deck: 'all', mood: new Tally() };
let ar, sc, who, decks, now = null, timers = [], run = 0;
const later = (fn, ms) => { const id = run; timers.push(setTimeout(() => id === run && fn(), ms)); };
const J = (w) => { const c = (w.charCodeAt(w.length - 1) - 44032) % 28; return c > 0; };   // 받침이 있나

function reset() { who = new Deck(roster(S.count, S.away)); decks = { warm: new Deck(mix(WARM, S.mine.warm, S.only)), cheer: new Deck(mix(CHEER, S.mine.cheer, S.only)), side: new Deck(SIDES), q: new Deck(QUESTIONS), style: new Deck(STYLES), sp: new Deck(SPECIAL), feel: new Deck(FEELS) }; for (const k in ASK) decks[k] = new Deck(mix(ASK[k], S.mine.ask, S.only)); }
const DECKS = [['all', '골고루'], ['warm', KINDS.warm.name], ['cheer', KINDS.cheer.name]];
const deckOf = (kind) => decks[kind === 'ask' ? S.topic : kind];

const ACTS = {
  mood: { name: '오늘의 마음 바구니', desc: '지금 마음을 골라 바구니에 모아요.', fn: moodAct, how: ['한 명씩 지금 내 마음을 골라요.', '고른 마음이 바나나가 되어 바구니에 담겨요.', '마음이 여러 개면 가장 큰 것을 골라요.'] },
  pick: { name: '바나나 카드 뒤집기', desc: '질문에 카드로 답해요. 찰떡같은 답일까요, 엉뚱한 답일까요?', fn: pickAct, how: ['질문을 읽고 카드 한 장을 골라 뒤집어요. 그 카드가 내 답이에요!', '질문과 잘 어울리면 “찰떡!”, 이상하면 “엉뚱!”이라고 외쳐요.', '엉뚱하면 왜 어울리는지 15초 동안 우겨요. 바나나 8개를 모으면 성공!'] },
  pass: { name: '바나나 돌리기', desc: '멈추는 순간, 들고 있는 사람이 대답해요.', fn: passAct, how: ['둥글게 앉아 물건 하나를 준비해요.', '화면의 바나나처럼 옆 사람에게 건네요.', '“멈춰!”가 나오면 들고 있는 사람이 대답해요.'] },
  side: { name: '이쪽 저쪽', desc: '나와 가까운 쪽으로 걸어가요.', fn: sideAct, how: ['두 가지를 읽고 나와 가까운 쪽을 정해요.', '노란 쪽이나 연두 쪽으로 걸어가요.', '왜 골랐는지 옆 사람과 이야기해요.'] },
  mime: { name: '몸으로 말해요', desc: '말없이 표정과 몸짓으로 마음을 보여 줘요.', fn: mimeAct, how: ['한 명이 앞으로 나와요. 다른 사람은 눈을 감아요.', '앞에 나온 사람만 마음 카드를 봐요.', '표정과 몸짓으로만 보여 주면 모두 맞혀요.'] },
  coach: { name: '마음 살피기 다섯 걸음', desc: '친구의 마음을 알아차리고, 들어 주고, 함께 방법을 찾아요.', fn: coachAct },
  gift: { name: '힘나는 말 선물', desc: '한 사람에게 바나나 카드로 힘이 나는 말을 선물해요.', fn: giftAct, how: ['선물 받을 사람의 번호를 뽑아요.', '그 사람에게 어울리는 말을 골라요.', '그 사람을 보며 다 함께 읽어 줘요.'] },
};

// ---------- 처음 화면 ----------
function drawHome() {
  const card = (k, big) => `<button type="button" class="act" data-act="${k}">${TH[k] ? `<img src="${TH[k]}" alt="" width="640" height="400">` : ''}${big ? '<div>' : ''}<b>${ACTS[k].name}</b><span>${ACTS[k].desc}</span>${big ? '</div>' : ''}</button>`;
  home.innerHTML = `<header class="hero">${TH.hero ? `<img src="${TH.hero}" alt="" width="1600" height="800">` : ''}<h1><span>속닥속닥</span> 바나나 나무</h1><p>바나나 카드를 따며 마음을 나눠요.</p></header>
  <div class="sec"><h2>카드로 이야기 나누기</h2><p>처음 만난 자리, 사전 OT에 좋아요</p></div><div class="acts wide">${card('pick', true)}</div>
  <div class="sec"><h2>몸풀기</h2><p>서먹할 때, 모임을 시작할 때</p></div><div class="acts four">${['mood', 'pass', 'side', 'mime'].map((k) => card(k)).join('')}</div>
  <div class="sec"><h2>감정 코칭</h2><p>마음을 깊이 들여다볼 때</p></div><div class="acts big">${['coach', 'gift'].map((k) => card(k, true)).join('')}</div>
  <section class="setup" aria-labelledby="set-h"><h2 id="set-h">시작 전 준비</h2>
    <div class="row"><strong>참가 인원</strong><button type="button" class="pill num" data-n="-1" aria-label="한 명 줄이기">−</button><output id="cnt" aria-live="polite">${S.count}명</output><button type="button" class="pill num" data-n="1" aria-label="한 명 늘리기">+</button></div>
    <div class="row"><strong>돌리기 질문</strong><div class="seg">${Object.entries(ASK_NAME).map(([k, v]) => `<button type="button" class="pill" data-topic="${k}" aria-pressed="${S.topic === k}">${v}</button>`).join('')}</div></div>
    <div class="row"><strong>카드</strong><div class="seg"><button type="button" class="pill" data-real="0" aria-pressed="${!S.real}">화면 카드</button><button type="button" class="pill" data-real="1" aria-pressed="${S.real}">손에 든 카드</button></div></div>
    <div class="row"><button type="button" class="pill" data-open="cards">내 카드 넣기${S.mine.warm.length + S.mine.ask.length + S.mine.cheer.length ? ` (${S.mine.warm.length + S.mine.ask.length + S.mine.cheer.length}장)` : ''}</button><button type="button" class="pill" data-open="guide">진행자 안내</button></div>
    <details${S.away.length ? ' open' : ''}><summary>오늘 없는 번호 고르기</summary><div class="seg" id="away">${roster(S.count).map((n) => `<button type="button" class="pill num${S.away.includes(n) ? ' off' : ''}" data-away="${n}" aria-pressed="${S.away.includes(n)}">${n}</button>`).join('')}</div></details>
    <p class="note">${S.real ? '가지고 있는 카드를 책상에 펼쳐 두세요. 화면은 번호와 카드 색을 정하고, 문구는 손에 든 카드로 읽어요.' : '이름은 넣지 않고 번호만 써요. 고른 마음과 적은 글은 이 창을 닫으면 사라져요.'}</p></section>`;
}
home.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.act) return start(d.act);
  if (d.n) { S.count = clampCount(S.count + Number(d.n)); S.away = S.away.filter((n) => n <= S.count); }
  if (d.topic) S.topic = d.topic; if (d.real) S.real = d.real === '1';
  if (d.away) { const n = Number(d.away); S.away = S.away.includes(n) ? S.away.filter((v) => v !== n) : S.count - S.away.length > 2 ? [...S.away, n] : S.away; }
  if (d.open) return d.open === 'cards' ? cardsDlg() : guideDlg();
  const key = Object.entries(d)[0], open = $('#home details').open; drawHome(); $('#home details').open = open; home.querySelector(`[data-${key[0]}="${key[1]}"]`)?.focus();
});

// ---------- 창: 내 카드 · 진행자 안내 ----------
function cardsDlg() {
  const f = (k) => `<label for="m-${k}">${KINDS[k].name} — ${KINDS[k].what}${k === 'ask' ? ' (바나나 돌리기에 나와요)' : ''}</label><textarea id="m-${k}" spellcheck="false" placeholder="한 줄에 한 장씩 적어요.">${esc(S.mine[k].join('\n'))}</textarea>`;
  dlg.innerHTML = `<h2 id="dlg-h">내 카드 넣기</h2><p>가지고 있는 카드의 문구나 우리 모임에 맞는 문구를 적어요.</p>${f('warm')}${f('ask')}${f('cheer')}<div class="btns"><button type="button" class="pill" id="only" aria-pressed="${S.only}">내 카드만 쓰기</button><button type="button" class="pill" id="save">파일로 간직하기</button><button type="button" class="pill" id="load">파일 열기</button><input type="file" id="file" accept=".json" hidden aria-label="카드 파일"></div><p id="msg" class="warn" role="status"></p><div class="btns"><button type="button" class="go" id="ok">카드 넣기</button><button type="button" class="sub" id="no">그만두기</button></div>`;
  const read = () => ({ count: S.count, only: $('#only').getAttribute('aria-pressed') === 'true', warm: lines($('#m-warm').value), ask: lines($('#m-ask').value), cheer: lines($('#m-cheer').value) });
  $('#only').onclick = (e) => e.currentTarget.setAttribute('aria-pressed', String(!read().only));
  $('#save').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([toFile(read())], { type: 'application/json' })); a.download = '바나나카드.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); $('#msg').textContent = '「바나나카드.json」 파일로 내려받았어요. 다음에 「파일 열기」로 불러와요.'; };
  $('#load').onclick = () => $('#file').click();
  $('#file').onchange = async (e) => { const x = e.target.files[0]; e.target.value = ''; if (!x) return; const d = fromFile(await x.text()); if (!d) { $('#msg').textContent = '이 앱에서 간직한 카드 파일이 아니에요. 「바나나카드.json」을 골라 주세요.'; return; } for (const k of ['warm', 'ask', 'cheer']) $('#m-' + k).value = d[k].join('\n'); $('#only').setAttribute('aria-pressed', String(d.only)); $('#msg').textContent = '카드를 불러왔어요. 「카드 넣기」를 눌러 주세요.'; };
  $('#ok').onclick = () => { const d = read(); S.only = d.only; for (const k of ['warm', 'ask', 'cheer']) S.mine[k] = d[k]; dlg.close(); drawHome(); };
  $('#no').onclick = () => dlg.close(); dlg.showModal();
}
function guideDlg() {
  const ul = (a) => `<ul>${a.map((t) => `<li>${t}</li>`).join('')}</ul>`;
  dlg.innerHTML = `<h2 id="dlg-h" tabindex="-1">진행자 안내</h2><h3>진행 흐름 예시</h3>${ul(['10분 아이스 브레이킹·사전 OT: 바나나 카드 뒤집기 → 이쪽 저쪽', '40분 감정 코칭: 오늘의 마음 바구니(5분) → 몸으로 말해요(10분) → 마음 살피기 다섯 걸음(15분) → 힘나는 말 선물(10분)', '그림책 수업: 책을 읽고 돌리기 질문을 「그림책 읽고」로 바꾼 뒤 바나나 돌리기'])}<h3>카드 세 가지</h3>${ul(Object.values(KINDS).map((k) => `${k.hint} ${k.name}: ${k.what}`))}<h3>가지고 있는 카드와 함께</h3>${ul(['「손에 든 카드」를 고르면 화면이 번호와 카드 색을 정하고, 문구는 손에 든 카드로 읽어요.', '카드 문구를 화면에 크게 띄우고 싶으면 「내 카드 넣기」에 적어요.'])}<h3>카드 뒤집기 요령</h3>${ul(['질문은 모두 「한마디」를 물어서 어떤 카드가 나와도 답이 돼요.', '카드 속에 깜짝 카드가 몇 장 숨어 있어요.', '「엉뚱해요」는 틀렸다는 뜻이 아니에요. 우기는 재미가 있는 카드라는 뜻이에요.', '처음 만난 자리에서는 답과 함께 이름이나 별명을 말하게 하면 자기소개가 돼요.'])}<h3>다섯 걸음과 감정 코칭 5단계</h3>${ul(['알아차려요: 표정과 몸짓에서 감정을 알아차리기', '다가가요: 감정이 보일 때를 가까워질 기회로 여기기', '들어 줘요: 공감하며 듣기', '이름 붙여요: 감정에 이름을 붙이도록 돕기', '방법을 찾아요: 감정은 받아들이고, 행동에는 한계를 정해 함께 방법 찾기'])}<h3>약속</h3>${ul(['말하고 싶지 않으면 「듣기만 할래요」를 골라요. 이유는 묻지 않아요.', '마음에는 맞고 틀림이 없어요. 들은 이야기는 놀리거나 퍼뜨리지 않아요.', '실제로 있었던 다툼은 당사자가 없는 이야기로 바꿔서 다뤄요.', '다치게 하거나 다칠까 걱정되는 이야기가 나오면 활동을 멈추고, 따로 이야기를 들은 뒤 학교의 상담·보호 절차를 따라요.'])}<div class="btns"><button type="button" class="go" id="no">안내 닫기</button></div>`;
  $('#no').onclick = () => dlg.close(); dlg.showModal(); $('#dlg-h').focus(); dlg.scrollTop = 0;
}

// ---------- 활동 틀 ----------
function halt() { run++; play.querySelector('.big-wrap')?.remove(); dock.inert = false; timers.forEach(clearTimeout); timers = []; clearInterval(now?.iv); clearTimeout(now?.hop); }
function start(k) {
  halt(); reset(); home.hidden = true; play.hidden = false; scrollTo(0, 0); now = { k }; ar.open(); ar.goal(ACTS[k].name); ar.rows([]); ar.time(''); dock.className = ''; sc.empty(); dock.replaceChildren();
  if (k === 'coach') return coachAct(); sc.set({ mood: 'mood', pick: 'board', pass: 'pass', side: 'side', mime: 'mime', gift: 'gift' }[k]); sc.poseAll?.('idle');
  show(`<div class="panel"><h2 tabindex="-1">이렇게 해요</h2><ol class="how">${ACTS[k].how.map((t) => `<li>${t}</li>`).join('')}</ol>${k === 'pick' ? `<div class="btns" role="group" aria-label="펼칠 카드">${DECKS.map(([d, n]) => `<button type="button" class="pill" data-do="deck:${d}" aria-pressed="${S.deck === d}">${n}</button>`).join('')}</div>` : ''}<div class="btns"><button type="button" class="go" data-do="begin">${k === 'pick' ? '카드 펼치기' : '시작하기'}</button></div></div>`, { begin: () => { if (k === 'pick' && document.fullscreenEnabled && !document.fullscreenElement) play.requestFullscreen().catch(() => {}); ACTS[k].fn(); }, deck: (d) => { S.deck = d; dock.querySelectorAll('.pill').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.do === 'deck:' + d))); } });
}
function leave() { halt(); now = null; play.hidden = true; home.hidden = false; drawHome(); home.querySelector('.act')?.focus({ preventScroll: true }); }
/** 아래 판을 바꿔요. on: data-do 이름마다 할 일 */
function show(html, on = {}, focus = true) {
  const id = document.activeElement?.dataset?.do, inside = dock.contains(document.activeElement); dock.innerHTML = html; now.on = on; measure(); if (focus) dock.querySelector('h2')?.focus({ preventScroll: true }); else if (inside && id) dock.querySelector(`[data-do="${CSS.escape(id)}"]`)?.focus({ preventScroll: true });
}
dock.addEventListener('click', (e) => { const b = e.target.closest('[data-do]'); if (!b || b.disabled) return; const [n, v] = b.dataset.do.split(':'); sfx('tick'); now?.on?.[n]?.(v, b); });
function measure() { if (!sc.ok || play.hidden) return; const W = play.clientWidth, H = play.clientHeight, r = dock.getBoundingClientRect(), right = dock.classList.contains('right') && r.left > W * 0.3, btn = ar.btns.getBoundingClientRect(); sc.inset(right ? { r: W - r.left, b: H - btn.top } : { b: H - Math.min(r.top, btn.top), t: 54 }); }
new ResizeObserver(() => measure()).observe(dock); addEventListener('resize', () => { now?.fit?.(); if (now && sc.ok) { sc.view(false); measure(); } });

const cardHTML = (kind, text, cls = 'in') => `<div class="bcard ${cls}">${bananaCard(KINDS[kind])}<div><small>${KINDS[kind].name}</small><p class="t${text.length > 24 ? ' long' : ''}">${esc(text)}</p></div></div>`;
const backHTML = (kind) => `<span class="bcard backside">${bananaCard(KINDS[kind])}${smileMark}</span>`;
const realText = { warm: '마음을 알아주는 카드를 한 장 뽑아 읽어요.', ask: '질문 카드를 한 장 뽑아 읽어요.', cheer: '힘을 주는 카드를 한 장 뽑아 읽어요.' };
const draw = (kind) => (S.real ? realText[kind] : deckOf(kind).next());

// ---------- 1. 오늘의 마음 바구니 ----------
function moodAct() {
  const T = S.mood, list = () => { ar.rows([['모인 마음', `${T.total}개`, true]]); };
  const grid = () => { show(`<div class="panel"><h2 tabindex="-1">지금 내 마음은 어떤가요?</h2><div class="faces" style="margin-top:8px">${FEELS.map((f) => `<button type="button" class="fc" data-do="add:${f.id}">${face(f)}<span>${f.name}</span>${T.count(f.id) ? `<i>${T.count(f.id)}</i>` : ''}</button>`).join('')}</div><div class="btns"><button type="button" class="go" data-do="done"${T.total ? '' : ' disabled'}>모은 마음 보기</button><button type="button" class="sub" data-do="undo"${T.total ? '' : ' disabled'}>하나 빼기</button></div></div>`, on, false); list(); };
  const on = { add: (id) => { T.add(id); sc.drop('warm', feel(id).color); sfx('pop'); grid(); }, undo: () => { T.undo(); sc.undrop(); grid(); }, done: result,
    more: () => { sc.poseAll('idle'); grid(); }, clear: () => { show(`<div class="panel"><h2 tabindex="-1">모은 마음 ${T.total}개를 비울까요?</h2><div class="btns"><button type="button" class="sub" data-do="more">그대로 두기</button><button type="button" class="go" data-do="wipe">비우고 새로 모으기</button></div></div>`, on); }, wipe: () => { S.mood = new Tally(); sc.empty(); moodAct(); } };
  function result() { const s = T.sorted(), top = s[0][1]; sc.poseAll('cheer'); sc.party(); sfx('win'); later(() => { sc.poseAll('idle'); sc.fx?.stop(); }, 4500);
    show(`<div class="panel"><h2 tabindex="-1">여기에는 ${s.length}가지 마음이 있어요</h2><p class="lead">어떤 마음이든 모두 괜찮아요.</p><ul class="bars">${s.map(([id, n]) => { const f = feel(id); return `<li>${face(f)}<b style="font-weight:400">${f.name}</b><span style="--c:${f.color};width:${(n / top) * 100}%"></span><em style="font-style:normal">${n}명</em></li>`; }).join('')}</ul><div class="btns"><button type="button" class="go" data-do="more">더 모으기</button><button type="button" class="sub" data-do="clear">새로 모으기</button></div></div>`, on); }
  if (T.total && sc.ok && !sc.pile.length) T.log.slice(-48).forEach((id) => sc.drop('warm', feel(id).color)); grid();
}

// ---------- 2. 바나나 카드 뒤집기: 질문 → 카드로 답하기 → 찰떡/엉뚱 → 15초 우기기. 바나나 8개를 모으면 한 송이 완성 ----------
function pickAct() {
  const D3 = sc.ok, GOAL = 8; let cards = [], got = 0, open = null, busy = false, n = null, big = null, q = decks.q.next();
  const count = () => ar.rows([['모은 바나나', `${got} / ${GOAL}`, true]]), tall = () => play.clientWidth < play.clientHeight;
  const look = (c) => c.sp || KINDS[c.k];
  const sign = (o = '') => `<div class="sign">${n ? `<b>${n}번</b>` : ''}<h2 tabindex="-1">${esc(q)}</h2>${o}</div>`;
  const deal = () => {
    const N = tall() ? 12 : 15, ks = S.deck === 'all' ? ['warm', 'cheer'] : [S.deck], per = Math.ceil(N / ks.length), sp = decks.sp.take(tall() ? 2 : 3);
    const all = shuffle(ks.flatMap((k) => { const list = S.real ? Array(per).fill(realText[k]) : deckOf(k).take(per); return list.map((t) => ({ k, t })); })).slice(0, N);
    if (all.length > sp.length * 2) sp.forEach((v, i) => { Object.assign(all[i], { sp: v, t: v.t }); });
    cards = shuffle(all).map((c) => ({ ...c, used: false })); open = null; sfx('pop'); if (D3) sc.deal(cards); board(true);
  };
  const board = (fresh) => {
    dock.className = 'board' + (D3 ? ' solid' : ''); show(`${sign('<button type="button" class="pill" data-do="other">다른 질문</button>')}<div class="spread${fresh ? ' deal' : ''}">${cards.map((c, i) => `<button type="button" class="bk${c.used ? ' used' : ''}" data-do="flip:${i}" aria-label="${i + 1}번째 ${KINDS[c.k].name}${c.used ? ', 이미 본 카드' : ''}">${D3 ? '' : backHTML(c.k)}</button>`).join('')}</div><div class="btns"><button type="button" class="sub" data-do="num">번호 뽑기</button><button type="button" class="sub" data-do="deal">새로 펼치기</button></div>`, on); fit(); count();
  };
  const fit = () => { const g = dock.querySelector('.spread'); if (!g || D3) return; const W = g.clientWidth, H = g.clientHeight; let best = 0, col = 3; for (let c = 1; c <= cards.length; c++) { const w = Math.min(W / c, (H / Math.ceil(cards.length / c)) * 1.72); if (w > best) { best = w; col = c; } } g.style.gridTemplateColumns = `repeat(${col}, ${Math.floor(Math.min(best, 330)) - 8}px)`; };
  const bar = (html) => { const e = big.querySelector('.act-bar'); e.innerHTML = html; };
  const flip = async (i) => {
    if (busy) return; busy = true; open = Number(i); const c = cards[open], id = run; sfx('pop'); dock.inert = true;
    big = document.createElement('div'); big.className = 'big-wrap' + (D3 ? ' solid' : ''); big.innerHTML = `${sign()}<div class="hole">${D3 ? '' : `<div class="bcard">${bananaCard(look(c))}<div><small>${look(c).name}</small><p class="t">${esc(c.t)}</p></div></div>`}</div><p class="ar-sr" role="status"></p><div class="act-bar"></div>`; play.append(big);
    if (D3) await sc.open(open, look(c), c.t); else await new Promise((f) => setTimeout(f, 300)); if (id !== run) return;
    busy = false; big.classList.add('on'); big.querySelector('[role=status]').textContent = `${look(c).name}: ${c.t}`; sfx(c.sp ? 'win' : 'ding'); if (c.sp) ar.flash('#FFD23D');
    bar(c.sp ? '<div class="btns"><button type="button" class="go" data-b="did">했어요! 바나나 받기</button><button type="button" class="sub" data-b="pass">넘어가기</button></div>' : '<p class="hint">이 답, 질문과 잘 어울리나요?</p><div class="btns"><button type="button" class="go" data-b="fit">찰떡이에요!</button><button type="button" class="sub odd" data-b="odd">엉뚱해요!</button><button type="button" class="sub" data-b="pass">넘어가기</button></div>'); big.querySelector('.go').focus({ preventScroll: true });
    big.addEventListener('click', (e) => { const b = e.target.closest('[data-b]'); if (!b || busy) return; const v = b.dataset.b; if (v === 'odd') return argue(); close(v !== 'pass', { fit: '찰떡!', did: '좋아요!', ok: '인정!' }[v]); });
  };
  const argue = () => { let left = 15; sfx('stop'); bar(`<p class="hint big">${decks.style.next()} 우겨 보세요!</p><div class="btns"><button type="button" class="go" data-b="ok">인정해요!</button><button type="button" class="sub" data-b="pass">넘어가기</button></div>`); big.querySelector('.go').focus({ preventScroll: true }); const tick = () => { ar.time(`${left}초`, left <= 5); if (left <= 5 && left > 0) sfx('tick'); if (left-- <= 0) { clearInterval(now.iv); sfx('stop'); ar.time('끝!', true); } }; tick(); now.iv = setInterval(tick, 1000); };
  const close = async (ok, word) => {
    busy = true; clearInterval(now.iv); ar.time(''); const id = run, w = big; big = null; w.remove(); cards[open].used = true; if (ok) { got++; count(); ar.shout(word); sfx('win'); if (D3) sc.drop(cards[open].k); }
    if (D3) await sc.shut(open); if (id !== run) return; busy = false; dock.inert = false; n = null; q = decks.q.next(); if (ok) { sc.poseAll('cheer'); later(() => sc.poseAll('idle'), 1600); }
    if (got >= GOAL) return done(); if (cards.every((c) => c.used)) return deal(); board(false);
  };
  const done = () => { dock.className = ''; if (D3) sc.clearCards(); sc.set('mood'); sc.poseAll('cheer'); sc.party(); sfx('win'); ar.shout('한 송이 완성!'); later(() => { sc.poseAll('idle'); sc.fx?.stop(); }, 6000); show(`<div class="panel"><h2 tabindex="-1">바나나 ${GOAL}개를 모았어요!</h2><p class="lead">가장 기억에 남는 답은 무엇이었나요? 하나, 둘, 셋에 그 사람을 가리켜 봐요.</p><div class="btns"><button type="button" class="go" data-do="again">한 판 더 하기</button></div></div>`, on); };
  const on = { flip, deal: () => { if (!busy) deal(); }, other: () => { q = decks.q.next(); board(false); }, num: () => { n = who.next(); ar.shout(`${n}번!`); sfx('ding'); board(false); }, again: () => { got = 0; q = decks.q.next(); sc.empty(); sc.set('board'); deal(); } };
  now.fit = fit; if (D3) { sc.place = (i, x, y, w, h) => { const b = dock.querySelector(`[data-do="flip:${i}"]`); if (b) b.style.cssText = `left:${x - w / 2}px;top:${y - h / 2}px;width:${w}px;height:${h}px`; }; } deal();
}
dock.addEventListener('pointerover', (e) => { if (sc.ok) sc.hot = Number(e.target.closest('.bk')?.dataset.do.slice(5) ?? -1); });
dock.addEventListener('focusin', (e) => { if (sc.ok && e.target.matches?.('.bk:focus-visible')) sc.hot = Number(e.target.dataset.do.slice(5)); });

// ---------- 3. 바나나 돌리기 ----------
function passAct() {
  let i = 0, told = 0; const ready = () => { ar.rows([['나눈 이야기', `${told}개`, true]]); sc.set('pass'); sc.hold(i); show(`<div class="panel"><h2 tabindex="-1">물건을 들고 준비해요</h2><div class="btns"><button type="button" class="go" data-do="go">돌리기 시작</button></div></div>`, on); };
  const go = async () => { show('<h2 class="ar-sr" tabindex="-1">바나나를 돌리고 있어요</h2>', on); const id = run; if (!(await ar.count({ beep: (g) => sfx(g ? 'ding' : 'tick'), go: '돌려요!' })) || id !== run) return; const end = performance.now() + stopAt() * 1000, t0 = performance.now(); show(`<p class="who">옆 사람에게 건네요</p>`, on, false);
    const hop = () => { if (id !== run) return; const t = performance.now(); if (t >= end) return stop(); const v = (t - t0) / (end - t0); sc.hopTime = 0.62 - v * 0.34; i = (i + 1) % 6; sc.hold(i); sfx('tick'); now.hop = setTimeout(hop, sc.hopTime * 1000 + 60); }; hop(); };
  const stop = () => { ar.shout('멈춰!', '#FFE45C'); ar.flash('#FFD23D'); sfx('stop'); sc.pose(i, 'cheer'); later(() => card(), 1150); };
  const card = () => { const t = draw('ask'); sfx('ding'); show(`<h2 class="ar-sr" tabindex="-1">${esc(t)}</h2>${cardHTML('ask', t)}<div class="btns"><button type="button" class="go" data-do="told">이야기했어요</button><button type="button" class="sub" data-do="card">다른 카드 보기</button><button type="button" class="sub" data-do="skip">듣기만 할래요</button></div>`, on); };
  const on = { go, card, skip: ready, told: () => { told++; ar.say('들려줘서 고마워요!', '#A5D13A', 2000); sfx('win'); ready(); sc.poseAll('cheer'); sc.pop(0, 3, 4, { n: 28 }); later(() => sc.hold(i), 1400); } }; ready();
}

// ---------- 4. 이쪽 저쪽 ----------
function sideAct() {
  let pair, T; const next = () => { pair = decks.side.next(); T = new Tally(); sc.resetSide(); sfx('pop'); paint(true); };
  const paint = (f) => { const [a, b] = [T.count(0), T.count(1)]; show(`<h2 class="ar-sr" tabindex="-1">${pair[0]}, ${pair[1]} 중 나와 가까운 쪽은?</h2><p class="who">나와 가까운 쪽은?</p><div class="two"><button type="button" data-do="to:0">${pair[0]}${a ? `<b>${a}명</b>` : ''}</button><button type="button" data-do="to:1">${pair[1]}${b ? `<b>${b}명</b>` : ''}</button></div><div class="btns"><button type="button" class="go" data-do="why">이유 듣기</button><button type="button" class="sub" data-do="next">다음 문제</button>${T.total ? '<button type="button" class="sub" data-do="undo">하나 빼기</button>' : ''}</div>`, on, f); };
  const on = { to: (s) => { T.add(Number(s)); sc.goSide(Number(s)); sfx('pop'); paint(); }, undo: () => { T.undo(); const l = [...T.log]; sc.resetSide(); l.slice(-6).forEach((s) => sc.goSide(s)); paint(); }, next, why: () => { const n = who.next(); ar.shout(`${n}번!`); sfx('ding'); ar.say(`${n}번은 왜 그쪽을 골랐나요?`, '#FFD23D', 5000); } }; next();
}

// ---------- 5. 몸으로 말해요 ----------
function mimeAct() {
  let f, ok = 0, left; const SEC = 60, score = () => ar.rows([['맞힌 마음', `${ok}개`, true]]);
  const next = () => { clearInterval(now.iv); ar.time(''); sc.set('mime'); f = decks.feel.next(); score(); show(`<div class="panel"><h2 tabindex="-1">앞에 나온 사람만 봐요</h2><p class="lead">다른 사람은 눈을 감아요.</p><div class="btns"><button type="button" class="go" data-do="peek">마음 카드 보기</button></div></div>`, on); };
  const on = { next, peek: () => { sfx('pop'); show(`<div class="panel bigface">${face(f)}<h2 tabindex="-1">${f.name}</h2><p class="lead">${f.tip}</p><div class="btns"><button type="button" class="go" data-do="hide">다 봤어요. 가리기</button><button type="button" class="sub" data-do="next">다른 마음으로</button></div></div>`, on); },
    hide: () => { left = SEC; sc.pose(0, 'talk'); const tick = () => { ar.time(`${left}초`, left <= 10); if (left <= 0) { clearInterval(now.iv); sfx('stop'); open(false); } left--; }; show(`<div class="panel"><h2 tabindex="-1">눈을 뜨고 어떤 마음인지 맞혀 봐요!</h2><p class="lead">앞에 나온 사람은 말하지 않아요.</p><div class="btns"><button type="button" class="go" data-do="hit">맞혔어요</button><button type="button" class="sub" data-do="give">카드 열어 보기</button></div></div>`, on); tick(); now.iv = setInterval(tick, 1000); },
    hit: () => { ok++; score(); ar.shout('딩동댕!', '#FFE45C'); sc.poseAll('cheer'); sc.pop(0, 3, 4, { n: 36 }); sfx('win'); open(true); }, give: () => open(false) };
  const open = (win) => { clearInterval(now.iv); ar.time(''); if (!win) sc.pose(0, 'idle'); later(() => sc.poseAll('idle'), 2200); show(`<div class="panel bigface">${face(f)}<h2 tabindex="-1">${f.name}</h2><p class="lead">언제 이런 마음이 들었나요?</p><div class="btns"><button type="button" class="go" data-do="next">다음 사람</button></div></div>`, on); };
  next();
}

// ---------- 6. 마음 살피기 다섯 걸음 ----------
function coachAct() {
  let st, step, got; const bar = () => `<ol class="steps" aria-label="다섯 걸음 중 ${step + 1}번째">${STEPS.map((s, i) => `<li data-n="${i + 1}" class="${i === step ? 'on' : i < step ? 'done' : ''}"${i === step ? ' aria-current="step"' : ''}>${s}</li>`).join('')}</ol>`;
  const list = () => { dock.className = 'right'; ar.rows([]); sc.set('coach', { kid: 0 }); sc.calmFace(0, null); sc.pose(0, 'idle'); show(`<div class="panel"><h2 tabindex="-1">어떤 친구의 마음을 살펴볼까요?</h2><div class="stories">${STORIES.map((s) => `<button type="button" data-do="story:${s.id}">${s.title}</button>`).join('')}<button type="button" data-do="own">우리 이야기 쓰기</button></div></div>`, on); };
  const begin = (s) => { st = s; step = 0; got = {}; sc.set('coach', { kid: st.kid }); see(); };
  const opts = (key, arr) => `<div class="opts">${arr.map((o, i) => `<button type="button" class="${got[key]?.includes(i) ? (o.ok === false ? 'hm' : 'ok') : ''}" aria-pressed="${!!got[key]?.includes(i)}" data-do="${key}:${i}">${esc(o.t || o)}</button>`).join('')}</div>`;
  const why = (o) => (o?.why ? `<p class="why${o.ok ? '' : ' hm'}" role="status">${o.why}</p>` : '');
  const nav = (ok, label = '다음 걸음') => `<div class="btns"><button type="button" class="sub" data-do="back">${step ? '앞 걸음' : '다른 이야기'}</button><button type="button" class="go" data-do="next"${ok ? '' : ' disabled'}>${label}</button></div>`;
  const good = (key, arr) => got[key]?.some((i) => arr[i].ok !== false);
  let last = null;
  const see = (f = true) => {
    const k = st.kid; let h = '';
    if (step === 0) h = `<p class="story">${esc(st.text)}</p><h2 tabindex="-1" style="margin-top:10px">어디에서 마음이 보이나요?</h2>${opts('sign', st.signs)}${nav(got.sign?.length)}`;
    if (step === 1) h = `<h2 tabindex="-1">어떻게 다가갈까요?</h2>${opts('way', st.ways)}${why(last)}${nav(good('way', st.ways))}`;
    if (step === 2) h = `<h2 tabindex="-1">이 말을 들으면 친구 마음이 어떨까요?</h2>${opts('say', st.says)}${why(last)}${good('say', st.says) ? `<p class="lead">${S.real ? '손에 든 카드에서도 친구에게 읽어 줄 말을 찾아봐요.' : `<button type="button" class="pill" data-do="warm">토닥 카드도 뽑아 보기</button>`}</p>` : ''}${nav(good('say', st.says))}`;
    if (step === 3) h = `<h2 tabindex="-1">친구의 마음에 이름을 붙여요</h2><p class="lead">세 개까지 골라요. 마음은 여러 개일 수 있어요.</p><div class="faces" style="margin-top:8px">${FEELS.map((q) => `<button type="button" class="fc" aria-pressed="${!!got.feel?.includes(q.id)}" data-do="feel:${q.id}">${face(q)}<span>${q.name}</span></button>`).join('')}</div>${got.feel?.length ? `<div class="sizes"><span class="lead">마음의 크기는?</span>${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="${n <= (got.size || 0) ? 'on' : ''}" aria-pressed="${got.size === n}" style="height:${44 + n * 4}px" data-do="size:${n}">${n}</button>`).join('')}</div>` : ''}${nav(got.feel?.length && got.size)}`;
    if (step === 4) h = `<h2 tabindex="-1">마음은 모두 괜찮아요. 행동은 골라요.</h2>${opts('act', st.acts)}${why(last)}${nav(good('act', st.acts), '마음 편지 보기')}`;
    show(`<div class="panel">${bar()}${h}</div>`, on, f);
    if (sc.ok) { if (step >= 3) sc.calmFace(k, null); sc.pose(k, good('act', st.acts) ? 'cheer' : step >= 3 ? 'idle' : good('say', st.says) ? 'look' : 'sad'); if (step < 3) sc.calmFace(k, 'line'); }
  };
  const tog = (key, arr) => (i) => { i = Number(i); const a = (got[key] ||= []); if (a.includes(i)) { got[key] = a.filter((v) => v !== i); last = null; } else { a.push(i); last = arr()[i]; if (last.ok !== false) { sc.pop(0.9, 2.6, 4.6, { n: 10, power: 2 }); sfx('pop'); } } see(false); if (last?.why) dock.querySelector('.why')?.scrollIntoView({ block: 'nearest' }); };
  const end = () => { const ok = (key, arr) => got[key].map((i) => arr[i]).filter((o) => o.ok !== false).map((o) => o.t); sc.pose(st.kid, 'cheer'); sc.party(); sfx('win'); later(() => sc.fx?.stop(), 5000); const F = got.feel.map((id) => feel(id).name);
    show(`<div class="panel"><h2 tabindex="-1">친구에게 전하는 마음 편지</h2><ul class="sum"><li><small>이런 말로 마음을 알아줄게요</small>${ok('say', st.says).map(esc).join('<br>')}${got.warm ? `<br>${esc(got.warm)}` : ''}</li><li><small>이런 마음이었을 것 같아요 (크기 ${got.size})</small>${F.join(', ')}</li><li><small>이렇게 해 볼 수 있어요</small>${ok('act', st.acts).map(esc).join('<br>')}</li></ul><p class="lead">나에게도 이런 일이 있었나요? 그때 어떤 말이 듣고 싶었나요?</p><div class="btns"><button type="button" class="sub" data-do="edit">다시 고르기</button><button type="button" class="go" data-do="list">다른 친구 살펴보기</button></div></div>`, on); };
  const own = () => { show(`<div class="panel"><h2 tabindex="-1">어떤 일이 있었나요?</h2><label for="own" class="lead" style="display:block">이름은 쓰지 말고 「친구」라고 적어요.</label><textarea id="own" maxlength="160" rows="3" style="width:100%;margin-top:8px;padding:12px;border:3px solid #C9A766;border-radius:18px;font-size:20px" placeholder="예: 친구가 빌려준 색연필이 부러졌어요."></textarea><p id="own-m" class="warn" role="status"></p><div class="btns"><button type="button" class="sub" data-do="list">다른 이야기 고르기</button><button type="button" class="go" data-do="ownok">이 이야기로 하기</button></div></div>`, on); };
  const on = { story: (id) => begin(STORIES.find((s) => s.id === id)), list, own, ownok: () => { const v = $('#own').value.trim(); if (!v) { $('#own-m').textContent = '있었던 일을 한 문장만 적어 주세요.'; $('#own').focus(); return; } begin(ownStory(v)); },
    sign: tog('sign', () => st.signs.map((t) => ({ t }))), way: tog('way', () => st.ways), say: tog('say', () => st.says), act: tog('act', () => st.acts),
    feel: (id) => { const a = (got.feel ||= []); if (a.includes(id)) got.feel = a.filter((v) => v !== id); else if (a.length < 3) { a.push(id); sfx('pop'); } else ar.say('세 개까지 고를 수 있어요. 고른 마음을 다시 누르면 빠져요.', '#FFD23D', 2600); see(false); }, size: (n) => { got.size = Number(n); sfx('pop'); see(false); },
    warm: () => { got.warm = decks.warm.next(); last = { ok: true, why: `토닥 카드: ${esc(got.warm)}` }; sfx('ding'); see(false); },
    back: () => { last = null; if (step) { step--; see(); } else list(); }, next: () => { last = null; if (step < 4) { step++; see(); } else end(); }, edit: () => { sc.fx?.stop(); see(); } };
  list();
}

// ---------- 7. 힘나는 말 선물 ----------
function giftAct() {
  let n, kid = 0, three = []; const given = [], rows = () => ar.rows([['선물한 말', `${given.length}개`, true]]);
  const ask = () => { rows(); sc.set('gift', { kid }); show(`<div class="panel"><h2 tabindex="-1">누구에게 선물할까요?</h2><div class="btns"><button type="button" class="go" data-do="num">번호 뽑기</button>${given.length ? '<button type="button" class="sub" data-do="all">선물한 말 모아 보기</button>' : ''}</div></div>`, on); };
  const choose = () => { three = decks.cheer.take(3); fan(); };
  const fan = () => { show(S.real ? `<p class="who">${n}번에게</p><div class="panel"><h2 tabindex="-1">손에 든 카드에서 어울리는 말을 골라요</h2><div class="btns"><button type="button" class="go" data-do="real">골랐어요. 읽어 줄게요</button></div></div>` : `<p class="who">${n}번에게</p><h2 class="ar-sr" tabindex="-1">${n}번에게 어울리는 말을 골라요</h2><div class="fan">${three.map((t, i) => `<button type="button" data-do="take:${i}" aria-label="${esc(t)}">${cardHTML('cheer', t, '')}</button>`).join('')}</div><div class="btns"><button type="button" class="sub" data-do="again">다른 말 보기</button><button type="button" class="sub" data-do="mine">내 말로 하기</button></div>`, on); };
  const give = (t, keep) => { given.push([n, keep]); rows(); sc.give(); sc.pose(kid, 'cheer'); sfx('win'); show(`<p class="who">${n}번에게</p><h2 class="ar-sr" tabindex="-1">${esc(t)}</h2>${cardHTML('cheer', t)}<div class="btns"><button type="button" class="go" data-do="ask">다음 사람</button></div>`, on); ar.say('받는 사람을 보며 다 함께 읽어요!', '#5CCBB6', 3000); };
  const on = { ask, again: choose, num: () => { n = who.next(); kid = (n - 1) % 6; if (sc.ok && innerWidth < innerHeight && (kid === 0 || kid === 5)) kid = kid ? 4 : 1; sc.set('gift', { kid }); ar.shout(`${n}번!`); sfx('ding'); choose(); }, take: (i) => give(three[i], three[i]), mine: () => give('내 말로 한마디 해 주세요.', '직접 한 말'), real: () => give('카드를 크게 읽어 주세요.', '손에 든 카드'),
    all: () => { sc.poseAll('cheer'); sc.party(); later(() => { sc.poseAll('idle'); sc.fx?.stop(); }, 4500); show(`<div class="panel"><h2 tabindex="-1">우리가 선물한 말</h2><ul class="sum">${given.map(([a, t]) => `<li>${a}번 — ${esc(t)}</li>`).join('')}</ul><div class="btns"><button type="button" class="go" data-do="ask">더 선물하기</button></div></div>`, on); } };
  ask();
}

// ---------- 켜기 ----------
ar = new Arena(play, $('#stage'), { stop: leave, sound: toggle, muted }); reset(); sc = new Orchard($('#stage'));
if (!sc.ok) { const none = () => {}; sc = new Proxy({ ok: false }, { get: (o, k) => (k in o ? o[k] : k === 'fx' || k === 'pile' ? undefined : none), set: () => true }); }
drawHome(); let last = 0; const loop = (t) => { requestAnimationFrame(loop); const raw = (t - last) / 1000; last = t; if (now && sc.ok) { sc.calm = ar.calm; sc.step(raw); } }; requestAnimationFrame(loop);
addEventListener('beforeunload', (e) => { if (S.mood.total || S.mine.warm.length + S.mine.ask.length + S.mine.cheer.length) e.preventDefault(); });
if (window.TEST) window.app = { S, start, sc, leave, ar };
