// 엔트리 게임 메이커 캠프 1차시 「눈썰매 씽씽!」 — 선생님 TV 화면용 교안 앱
// 블록 그림은 엔트리 엔진으로 그린 진짜 블록이에요(img/*.svg). 「해 보기」 쪽은 진짜 엔트리 작품이 돌아가요.
import { play, start, stop } from '../../js/player.js';

const $ = (s, el = document) => el.querySelector(s);
const IMG = (n) => `img/${n}`;
const LS = 'lesson-snow-1:';

// ───────── 쪽 내용 ─────────
const pages = [
  { id: 'cover', html: () => `
    <section class="pg cover"><div class="in">
      <span class="tag">엔트리 게임 메이커 캠프 · 1차시</span>
      <h1>눈썰매 씽씽!</h1>
      <div class="sub">키보드로 눈썰매를 움직여요</div>
      <div class="who">3~4학년 · 겨울방학 특강</div>
    </div><img class="sled" src="${IMG('sled.png')}" alt="눈썰매"></section>` },

  { id: 'promise', html: () => `
    <section class="pg"><span class="tag g">시작하기 전에</span><h2>우리 반 코딩 약속</h2>
      <div class="promise">
        <div class="card"><div class="em">🔔</div><b>종이 울리면 멈춤</b><span>손은 무릎, 눈은 화면</span></div>
        <div class="card"><div class="em">👏</div><b>친구 작품은 칭찬부터</b><span>"이거 멋지다!" 먼저 말해요</span></div>
        <div class="card"><div class="em">🙋</div><b>막히면 짝꿍에게 먼저</b><span>그래도 어려우면 손 들기</span></div>
      </div></section>` },

  { id: 'today', play: 'ent/snow.ent', html: () => `
    <section class="pg"><span class="tag">오늘 만들 게임</span><h2>화살표 키로 눈썰매를 움직여요</h2>
      <div class="playwrap">
        <div class="playbox" id="pbox"><div class="loading">엔트리 불러오는 중…</div></div>
        <div class="col">
          <div class="card mid">▶ <b>시작</b>을 누르면 눈썰매가 출발 자리로 가요.<br>그다음 <b>화살표 키</b>를 눌러 봐요!</div>
          ${keypad()}
        </div>
      </div><div class="hint">이 쪽에서는 쪽 넘기기: 아래 버튼 또는 PageUp/PageDown</div></section>` },

  { id: 'cast', html: () => `
    <section class="pg"><span class="tag g">등장인물</span><h2>오늘 무대에 나오는 친구들</h2>
      <div class="row">
        <div class="col card" style="align-items:center;justify-content:center;text-align:center">
          <img src="${IMG('sled.png')}" style="width:340px" alt="">
          <div class="big"><b>눈썰매</b> (오브젝트)</div><div class="mid" style="color:var(--soft)">코드를 넣어 움직일 주인공</div>
        </div>
        <div class="col card" style="align-items:center;justify-content:center;text-align:center">
          <img src="${IMG('bg.png')}" style="width:520px;border-radius:16px" alt="">
          <div class="big"><b>눈밭</b> (배경)</div><div class="mid" style="color:var(--soft)">움직이지 않는 무대 그림</div>
        </div>
      </div></section>` },

  { id: 'order', html: () => `
    <section class="pg"><span class="tag">오늘의 순서</span><h2>한 단계씩 만들어요</h2>
      <div class="steps">
        ${[['0', '📂', '준비', '시작 파일 열기'], ['1', '➡️', '오른쪽', '→ 키로 오른쪽'], ['2', '⬅️', '왼쪽', '← 키로 왼쪽'],
           ['3', '↕️', '위·아래', '↑ ↓ 키로 위아래'], ['4', '🚩', '출발 자리', '시작하면 제자리로'], ['★', '🏆', '도전', '더 빠르게, 점프!']]
          .map(([n, ic, b, s], i) => `<div class="st${i === 5 ? ' ch' : ''}"><div class="n">${n}</div><div class="ic">${ic}</div><b>${b}</b><span>${s}</span></div>`).join('')}
      </div></section>` },

  { id: 'cats', html: () => `
    <section class="pg"><span class="tag g">블록 꾸러미</span><h2>블록 색깔 = 블록이 사는 집</h2>
      <p class="lead">색깔만 보면 어느 꾸러미에서 찾을지 알 수 있어요. 오늘은 <b style="color:#00a000">시작</b>과 <b style="color:#ad3efb">움직임</b>을 가장 많이 써요.</p>
      <div class="cats">
        ${[['시작', '#00b400', 'cat_start.svg', '언제 시작할까?'], ['흐름', '#19baea', 'cat_flow.svg', '기다리기, 반복하기'],
           ['움직임', '#ad3efb', 'cat_move.svg', '오브젝트를 움직여요'], ['생김새', '#ff3a61', 'cat_look.svg', '말하기, 모양 바꾸기'],
           ['판단', '#4f80ff', 'cat_judge.svg', '~에 닿았는가?'], ['계산', '#f4af18', 'cat_calc.svg', '숫자 계산, 무작위 수']]
          .map(([n, c, f, s]) => `<div class="card"><div class="nm"><i style="background:${c}"></i>${n}</div><img src="${IMG(f)}" alt=""><small>${s}</small></div>`).join('')}
      </div></section>` },

  { id: 'ready', html: () => `
    <section class="pg"><span class="tag">단계 0 · 준비</span><h2>시작 파일을 열어요</h2>
      <div class="row">
        <div class="col">
          <ul class="check">
            <li>엔트리 만들기 화면을 열어요</li>
            <li>왼쪽 위 <b>작품 불러오기</b>(내 컴퓨터)를 눌러요</li>
            <li><b>snow_start.ent</b> 파일을 골라요</li>
            <li>무대에 눈썰매와 눈밭이 보이면 준비 끝!</li>
          </ul>
          <div class="tip">💡 눈썰매는 아직 코드가 없어서 움직이지 않아요. 지금부터 코드를 넣어 줄 거예요.</div>
        </div>
        <div class="col card" style="align-items:center;justify-content:center;gap:14px">
          <img src="${IMG('bg.png')}" style="width:100%;border-radius:14px" alt="">
          <a href="ent/snow_start.ent" download class="mid" style="color:var(--coral-d);font-weight:900">⬇ 시작 파일 받기 (snow_start.ent)</a>
        </div>
      </div></section>` },

  { id: 'xy', keys: true, html: () => `
    <section class="pg"><span class="tag g">알고 가요</span><h2>x는 옆으로, y는 위아래로</h2>
      <div class="playwrap">
        <div class="coord" id="coord">
          <div class="ax x"></div><div class="ax y"></div>
          <span class="lb" style="right:8px;top:calc(50% + 6px)">x +240 →</span><span class="lb" style="left:8px;top:calc(50% + 6px)">← x -240</span>
          <span class="lb" style="left:calc(50% + 8px);top:6px">↑ y +135</span><span class="lb" style="left:calc(50% + 8px);bottom:6px">↓ y -135</span>
          <img src="${IMG('sled.png')}" id="cs" alt="">
          <div class="read">x: <span class="xv">0</span> &nbsp; y: <span class="yv">0</span></div>
        </div>
        <div class="col">
          <div class="card mid">화살표 키를 눌러 눈썰매를 움직여 봐요.<br>숫자가 어떻게 바뀌나요?</div>
          ${keypad()}
          <div class="tip">➡ 오른쪽은 x가 <b>커지고</b>, ⬅ 왼쪽은 x가 <b>작아져요</b>.<br>⬆ 위는 y가 <b>커지고</b>, ⬇ 아래는 y가 <b>작아져요</b>.</div>
        </div>
      </div><div class="hint">이 쪽에서는 쪽 넘기기: 아래 버튼 또는 PageUp/PageDown</div></section>` },

  stepPage('단계 1', '→ 키를 누르면 오른쪽으로', 's1.svg', 'go-r', '→ 누르면',
    [['k-start', '시작', '「오른쪽 화살표 키를 눌렀을 때」'], ['k-move', '움직임', '「x 좌표를 10 만큼 바꾸기」']],
    ['시작 블록을 끌어와 키를 <b>오른쪽 화살표</b>로 바꿔요', '움직임 블록을 아래에 딱! 붙여요', '▶ 시작 누르고 → 키로 확인'],
    '키 목록(▼)을 눌러 「오른쪽 화살표」를 골라야 해요. 처음엔 다른 키로 되어 있어요.'),

  stepPage('단계 2', '← 키를 누르면 왼쪽으로', 's2.svg', 'go-l', '← 누르면',
    [['k-start', '시작', '「왼쪽 화살표 키를 눌렀을 때」'], ['k-move', '움직임', '「x 좌표를 -10 만큼 바꾸기」']],
    ['단계 1 블록을 <b>복사·붙여넣기</b> 해요', '키를 <b>왼쪽 화살표</b>로 바꿔요', '숫자 10 앞에 <b>-</b>(빼기)를 붙여요'],
    '왼쪽으로 가려면 x가 작아져야 해요. 그래서 <b>-10</b>!'),

  stepPage('단계 3', '↑ ↓ 키로 위아래로', ['s3a.svg', 's3b.svg'], 'go-ud', '↑ ↓ 누르면',
    [['k-start', '시작', '「위쪽 / 아래쪽 화살표 키를 눌렀을 때」'], ['k-move', '움직임', '「y 좌표를 10 / -10 만큼 바꾸기」']],
    ['블록 묶음을 2개 더 만들어요', '위쪽은 <b>y 10</b>, 아래쪽은 <b>y -10</b>', 'x 블록이 아니라 <b>y</b> 블록인지 확인!'],
    '자주 하는 실수: x 블록을 그대로 두면 위를 눌러도 옆으로 가요.'),

  stepPage('단계 4', '시작하면 출발 자리로', 's4.svg', 'go-st', '▶ 시작하면',
    [['k-start', '시작', '「시작하기 버튼을 클릭했을 때」'], ['k-move', '움직임', '「x: -150 y: -60 위치로 이동하기」'], ['k-look', '생김새', '「출발! 을(를) 1 초 동안 말하기」']],
    ['시작 블록 아래에 <b>위치로 이동하기</b>를 붙여요', 'x에 <b>-150</b>, y에 <b>-60</b>을 넣어요', '<b>말하기</b> 블록에 "출발!"을 적어요'],
    '이 블록이 없으면 다시 시작해도 눈썰매가 멈춘 자리에 그대로 있어요.', true),

  { id: 'code', html: () => `
    <section class="pg"><span class="tag g">완성 코드</span><h2>블록 묶음 5개면 완성!</h2>
      <div class="code">
        <div class="blk"><img src="${IMG('s4.svg')}" alt=""></div>
        <div class="blk"><img src="${IMG('s1.svg')}" alt=""></div>
        <div class="blk"><img src="${IMG('s2.svg')}" alt=""></div>
        <div class="blk" style="flex-direction:column;gap:14px"><img src="${IMG('s3a.svg')}" alt=""><img src="${IMG('s3b.svg')}" alt=""></div>
      </div></section>` },

  { id: 'try', play: 'ent/snow.ent', html: () => `
    <section class="pg"><span class="tag">해 보기</span><h2>선생님 작품으로 확인해 봐요</h2>
      <div class="playwrap">
        <div class="playbox" id="pbox"><div class="loading">엔트리 불러오는 중…</div></div>
        <div class="col">
          ${keypad()}
          <ul class="check">
            <li>→ ← 키로 옆으로 가요</li>
            <li>↑ ↓ 키로 위아래로 가요</li>
            <li>▶ 다시 시작하면 출발 자리로 가요</li>
          </ul>
        </div>
      </div><div class="hint">이 쪽에서는 쪽 넘기기: 아래 버튼 또는 PageUp/PageDown</div></section>` },

  { id: 'challenge', play: 'ent/snow_challenge.ent', html: () => `
    <section class="pg"><span class="tag y">도전!</span><h2>다 만든 친구는 도전해요</h2>
      <div class="chal">
        ${[['c1.svg', '★', '더 빠르게', '10을 20으로 바꾸면?'], ['c2.svg', '★★', '스페이스로 점프', '위로 40, 0.3초 쉬고, 아래로 40'], ['c3.svg', '★★★', '1 키로 커지기', '생김새 꾸러미에서 찾아봐요']]
          .map(([f, s, b, t]) => `<div class="card"><div class="stars">${s}</div><b>${b}</b><span>${t}</span><img src="${IMG(f)}" alt=""><div class="peek">👀 눌러서 블록 보기</div></div>`).join('')}
      </div>
      <div class="playwrap" style="margin-top:18px">
        <div class="playbox" id="pbox" style="width:592px;height:333px"><div class="loading">엔트리 불러오는 중…</div></div>
        <div class="col">${keypad(true)}<div class="tip">이 작품은 ★, ★★ 도전이 들어 있어요. 스페이스를 눌러 보세요!</div></div>
      </div><div class="hint">이 쪽에서는 쪽 넘기기: 아래 버튼 또는 PageUp/PageDown</div></section>` },

  { id: 'quiz', html: () => `<section class="pg"><span class="tag g">퀴즈</span><div id="quiz" class="quiz"></div></section>` },

  { id: 'end', html: () => `
    <section class="pg"><span class="tag">오늘 배운 것</span><h2>오늘도 멋진 게임 개발자!</h2>
      <div class="wrap3">
        <div class="card"><div class="em">⌨️</div><b>키를 눌렀을 때</b><span>키보드로 오브젝트를 움직여요</span></div>
        <div class="card"><div class="em">↔️</div><b>x는 옆, y는 위아래</b><span>+는 오른쪽·위, -는 왼쪽·아래</span></div>
        <div class="card"><div class="em">🚩</div><b>출발 자리 정하기</b><span>시작하면 늘 같은 자리에서</span></div>
      </div>
      <div class="card" style="margin-top:24px;display:flex;align-items:center;gap:24px">
        <span class="big"><b>오늘 내 실력은?</b></span><span class="stars5" id="stars5">☆☆☆☆☆</span>
      </div>
      <div class="next">⏭ 다음 시간: <b>떨어지는 눈송이</b>를 피하고 <b>점수</b>를 모아요!</div>
    </section>` },
];

function stepPage(tag, title, img, anim, lbl, finds, checks, tip, say) {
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

function keypad(space) {
  return `<div class="keys" style="${space ? 'grid-template-rows:repeat(3,auto)' : ''}">
    <button class="up" data-k="38">↑</button><button class="lf" data-k="37">←</button><button class="dn" data-k="40">↓</button><button class="rt" data-k="39">→</button>
    ${space ? '<button class="sp" data-k="32">스페이스</button>' : ''}</div>`;
}

// ───────── 퀴즈 ─────────
const QUIZ = [
  { q: '눈썰매를 오른쪽으로 움직이는 블록은?', opts: [['q_mxm.svg'], ['q_mx.svg'], ['q_my.svg']], a: 1, why: 'x 좌표를 +10 바꾸면 오른쪽으로 가요. y는 위아래예요.' },
  { q: '눈썰매를 위로 올리려면 y 좌표를?', opts: [[null, '10 만큼 바꾸기'], [null, '-10 만큼 바꾸기'], [null, '그대로 두기']], a: 0, why: 'y가 커지면 위로, 작아지면 아래로 가요.' },
  { q: '▶ 시작할 때마다 같은 자리에서 출발하게 하는 블록은?', opts: [[null, '말하기'], [null, '위치로 이동하기'], [null, '기다리기']], a: 1, why: '「x: -150 y: -60 위치로 이동하기」가 출발 자리를 정해요.' },
];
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
  stage.innerHTML = pages[cur].html();
  history.replaceState(null, '', `?p=${cur + 1}`);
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
    entCache[url] = entCache[url] || new Uint8Array(await (await fetch(url)).arrayBuffer());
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
function saveMemo() { if (!memoReady) return; try { localStorage.setItem(LS + pages[cur].id, $('#memoText').value); } catch { /* 저장 못 함 */ } }
function loadMemo() { let v = ''; try { v = localStorage.getItem(LS + pages[cur].id) || ''; } catch { /* */ } $('#memoText').value = v; memoReady = true; $('#memoBtn').textContent = v.trim() ? '📝 메모 ●' : '📝 메모'; }

// ───────── 화면 크기 맞추기 ─────────
function fit() {
  const f = $('#fit'); const s = Math.min(f.clientWidth / 1600, f.clientHeight / 900) * 0.98;
  stage.style.transform = `scale(${s})`;
}
addEventListener('resize', fit); fit();
go(cur);
