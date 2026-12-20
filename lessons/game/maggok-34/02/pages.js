// 우리 게임 회사 2차시 「내가 고른 게임」 — 12가지 중 하나를 골라 ① ② ③ 블록을 혼자 넣어 봐요
import { runLesson } from '../../../common/shell.js';
import { cover, promise, openApp, liveApp, shotPage } from '../parts.js';

const pages = [
  cover(2, '내가 고른<br>게임', '12가지 중에 하고 싶은 게임을 골라요', 'items.png'),
  promise,

  { id: 'recap', html: () => `
    <section class="pg"><span class="tag g">지난 시간</span><h2>블록 색깔, 기억나요?</h2>
      <div class="wrap4">
        <div class="card"><div class="em">⌨️</div><b><span class="blkc ev">이벤트</span></b><span>~키를 누르면</span></div>
        <div class="card"><div class="em">🔁</div><b><span class="blkc lp">반복</span></b><span>계속 반복</span></div>
        <div class="card"><div class="em">❓</div><b><span class="blkc if">조건</span></b><span>만약 ~에 닿으면</span></div>
        <div class="card"><div class="em">🔢</div><b><span class="blkc vr">변수</span></b><span>시간·목숨·점수</span></div>
      </div>
      <div class="tip" style="margin-top:28px">💡 오늘 고르는 게임에도 이 4가지 색깔 블록이 똑같이 나와요. 모양만 조금 달라요.</div>
    </section>` },

  shotPage('pick', '오늘 할 일', '게임 아이템 12가지 중 하나!', 'items.png', `
    <div class="card say">🧺 받아라! 🏃 점프 달리기 🌀 미로 탈출<br>🏓 탁구 🧱 벽돌 깨기 🐍 꼬리 길게 …<br><br>하고 싶은 게임을 <b>하나</b> 골라요.<br>주인공·장소는 아무거나 괜찮아요.</div>
    <div class="tip">💡 친구랑 달라도 돼요. 다 만들면 하나 더 골라도 돼요!</div>`),

  openApp([
    '앱을 열어요 (지난 시간 게임이 그대로 있어요)',
    '<b>🎮 게임 아이템</b>에서 오늘 만들 게임을 눌러요',
    '"블록이 다 빠져요" 하고 물으면 <b>바꾸기</b>',
    '주인공·장소를 고르면 내 게임 한 문장이 생겨요',
  ], '💡 1차시 게임이 아까우면 바꾸기 전에 짝꿍에게 한 번 보여 줘요.'),

  { id: 'how', html: () => `
    <section class="pg"><span class="tag">혼자 해 봐요</span><h2>① ② ③ 차례로 블록 넣기</h2>
      <div class="steps">
        ${[['①', '⌨️', '움직이기', '이벤트 블록'], ['②', '🔁', '나오기 · 닿으면', '반복 · 조건 블록'], ['③', '🔢', '이기고 지기', '변수 블록'], ['▶', '🎮', '해 보기', '넣을 때마다!']]
          .map(([n, ic, b, s], i) => `<div class="st${i === 3 ? ' ch' : ''}"><div class="n">${n}</div><div class="ic">${ic}</div><b>${b}</b><span>${s}</span></div>`).join('')}
      </div>
      <div class="tip" style="margin-top:24px">✔ 차시 블록을 다 넣으면 <b>✅ 다 했어요! 다음</b> 단추가 나와요. 위쪽 <b>① ② ③</b> 단추로도 옮겨요. 다 넣으면 단추에 ✅ 가 붙어요.</div>
    </section>` },

  { id: 'stuck', html: () => `
    <section class="pg"><span class="tag g">막혔을 때</span><h2>이렇게 해 봐요</h2>
      <div class="wrap3">
        <div class="card"><div class="em">📄</div><b>기획서 보기</b><span>⬜ 인 줄이<br>아직 안 넣은 블록이에요</span></div>
        <div class="card"><div class="em">🔍</div><b>빼고 해 보기</b><span>블록을 하나 빼 보면<br>그 블록이 하는 일을 알아요</span></div>
        <div class="card"><div class="em">🙋</div><b>짝꿍에게</b><span>"이거 어떻게 했어?"<br>먼저 물어봐요</span></div>
      </div>
    </section>` },

  liveApp('선생님 게임으로 같이 해 봐요'),

  { id: 'more', html: () => `
    <section class="pg"><span class="tag">다 했으면</span><h2>더 해 보기</h2>
      <ul class="check" style="max-width:1200px">
        <li>짝꿍에게 내 게임을 해 보라고 해요</li>
        <li>블록 안 숫자(시간·목표·목숨)를 바꿔 더 어렵게 / 더 쉽게</li>
        <li>빠르기를 <b>느리게 · 보통 · 빠르게</b> 바꿔 보기</li>
        <li>다른 게임 아이템을 골라 하나 더 만들기</li>
      </ul></section>` },

  { id: 'quiz', html: () => `<section class="pg"><span class="tag g">퀴즈</span><div id="quiz" class="quiz"></div></section>` },

  { id: 'end', html: () => `
    <section class="pg"><span class="tag">오늘 배운 것</span><h2>게임은 달라도 블록은 같아요</h2>
      <div class="wrap3">
        <div class="card"><div class="em">🎮</div><b>게임 고르기</b><span>12가지 중 내가 하고 싶은 것</span></div>
        <div class="card"><div class="em">🧩</div><b>혼자 코딩</b><span>기획서 한 줄 = 블록 하나</span></div>
        <div class="card"><div class="em">🔍</div><b>고쳐 보기</b><span>빼 보고, 숫자 바꿔 보고</span></div>
      </div>
      <div class="card" style="margin-top:24px;display:flex;align-items:center;gap:24px">
        <span class="big"><b>오늘 내 실력은?</b></span><span class="stars5" id="stars5">☆☆☆☆☆</span>
      </div>
      <div class="next">⏭ 다음 시간: 카드 3장으로 <b>진짜 내 게임</b>을 기획하고 만들어요!</div>
    </section>` },
];

const QUIZ = [
  { q: '기획서에 ⬜ 가 남아 있어요. 무슨 뜻일까요?', opts: [[null, '게임이 고장 났어요'], [null, '아직 안 넣은 블록이 있어요'], [null, '다 만들었어요']], a: 1, why: '블록을 넣으면 그 줄이 ✅ 로 바뀌어요.' },
  { q: '「만약 ~에 닿으면」 블록은 무슨 색깔일까요?', opts: [[null, '🟧 주황 (이벤트)'], [null, '🟩 초록 (반복)'], [null, '🟥 빨강 (조건)']], a: 2, why: '「만약 ~하면」은 조건 블록, 빨간색이에요.' },
  { q: '게임이 너무 쉬워요. 어떻게 고칠까요?', opts: [[null, '빠르기를 빠르게'], [null, '목숨을 더 많이'], [null, '목표를 더 낮게']], a: 0, why: '빠르기를 올리면 어려워져요. 목숨을 늘리거나 목표를 낮추면 오히려 쉬워져요.' },
];

runLesson({ pages, quiz: QUIZ });
