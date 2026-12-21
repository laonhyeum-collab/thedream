// 우리 게임 회사 1차시 「다 같이 첫 게임」 — 모두 같은 게임(소방관 · 불꽃 피하기)을 만들며 이벤트·반복·조건·변수를 배워요
import { runLesson } from '../../../common/shell.js';
import { cover, promise, openApp, liveApp, shotPage } from '../parts.js';

const pages = [
  cover(1, '다 같이<br>첫 게임', '오늘부터 우리는 게임 회사 신입 개발자!', 'game.png'),
  promise,

  shotPage('today', '오늘 만들 게임', '소방관이 불꽃을 피하는 게임', 'game.png', `
    <div class="card say">위에서 <b>불꽃</b>이 계속 떨어져요.<br>소방관은 <b>← →</b> 키로 피해요.<br><br>❤️ 목숨은 3개.<br>⏰ <b>30초</b> 버티면 이겨요!</div>
    <div class="tip">💡 오늘은 반 친구 모두가 <b>같은 게임</b>을 만들어요. 다음 시간부터는 내가 고른 게임이에요.</div>`),

  openApp([
    'QR을 찍거나 주소를 입력해서 앱을 열어요',
    '<b>👥 1차시는 다 같이</b> 칸에서 <b>🛷 같이 만들기</b>를 눌러요',
    '아래에 <b>「마을에서 소방관이 불꽃을 피하는 게임」</b>이 보이면 준비 끝!',
  ], '💡 게임 아이템·주인공·장소 카드가 저절로 골라져요. 오늘은 바꾸지 않아요.'),

  shotPage('rule', '이것만 기억해요', '기획서 한 줄 = 블록 하나', 'code0.png', `
    <div class="card say">📄 <b>내 기획서</b>에 할 일이 한 줄씩 있어요.<br>🧰 <b>블록 상자</b>에서 블록을 누르면<br>📜 <b>내 코드</b>로 쏙 들어가요.</div>
    <div class="card say">블록을 넣으면 기획서 줄이 ⬜ → ✅<br>그리고 바로 <b>▶ 해 보기</b>!</div>`),

  shotPage('s1', '① 카드 뽑고 움직이기', '<span class="blkc ev">이벤트</span> ~키를 누르면', 's1.png', `
    <div class="card say">"<b>← 키를 누르면</b> 왼쪽으로"<br>"<b>→ 키를 누르면</b> 오른쪽으로"<br><br>무슨 일이 생기면(키를 누르면)<br>실행되는 블록을 <b>이벤트</b>라고 해요.</div>
    <div class="tip">✔ ▶ 해 보기에서 ← → 를 눌러 소방관이 움직이면 성공!<br>그다음 <b>✅ 다 했어요! 다음</b> 단추를 눌러 ② 로 가요.</div>`),

  shotPage('s2', '② 나오기 · 닿으면', '<span class="blkc lp">반복</span> 과 <span class="blkc if">조건</span>', 's2.png', `
    <div class="card say"><b>계속 반복</b>: 불꽃이 위에서 계속 떨어져요.<br><b>만약 불꽃에 닿으면</b>: 그때만 목숨이 줄어요.</div>
    <div class="tip">🔍 실험! 「계속 반복」 블록을 <b>빼기</b> 해 보고 ▶ 해 보기. 무엇이 달라졌나요? 다시 넣어요.</div>`, { g: true }),

  shotPage('s3', '③ 이기고 지기', '<span class="blkc vr">변수</span> 바뀌는 수', 's3.png', `
    <div class="card say">⏰ 시간, ❤️ 목숨처럼<br>게임하면서 <b>바뀌는 수</b>를 <b>변수</b>라고 해요.<br><br>30초가 되면 → 이겼다 🏆<br>목숨이 다 없어지면 → 졌다 😢</div>
    <div class="tip">💡 블록 안의 숫자(30, 3)를 눌러 바꿀 수 있어요.</div>`),

  shotPage('done', '확인', '기획서가 모두 ✅ 인가요?', 'plan_done.png', `
    <ul class="check">
      <li>← → 로 소방관이 움직여요</li>
      <li>불꽃이 계속 떨어져요</li>
      <li>불꽃에 닿으면 ❤️ 가 줄어요</li>
      <li>30초 버티면 🏆, 목숨이 없으면 😢</li>
    </ul>
    <div class="tip">⬜ 인 줄이 있으면 그 차시(① ② ③) 단추를 눌러 블록을 넣어요.</div>`),

  // 🎯 미션 코너: 기획서가 모두 ✅ 인 친구가 도전해요(앱에 이미 있는 단추만 써요)
  { id: 'mission', html: () => `
    <section class="pg"><span class="tag g">미션 코너</span><h2>🎯 다 한 친구는 미션 도전!</h2>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:28px;margin-top:12px">
        <div class="card" style="padding:26px 30px">
          <div style="font-size:84px">🔥</div>
          <b style="font-size:42px;display:block;margin:8px 0 16px">미션 1 · 불꽃 비를 버텨라</b>
          <ol style="font-size:34px;line-height:1.8;margin:0;padding-left:1.2em">
            <li>위쪽 <b>② 나오기 · 닿으면</b> 단추</li>
            <li><b>🏃 빠르기</b>를 <b>빠르게</b>로 바꾸기</li>
            <li>▶ 해 보기에서 <b>30초</b> 버티면 성공!</li>
          </ol>
        </div>
        <div class="card" style="padding:26px 30px">
          <div style="font-size:84px">🏆</div>
          <b style="font-size:42px;display:block;margin:8px 0 16px">미션 2 · 최강 소방관</b>
          <ol style="font-size:34px;line-height:1.8;margin:0;padding-left:1.2em">
            <li>위쪽 <b>③ 이기고 지기</b> 단추</li>
            <li><b>⏰ 시간 60초</b>, <b>❤️ 목숨 1개</b>로 바꾸기</li>
            <li>▶ 해 보기에서 끝까지 버티면 성공!</li>
          </ol>
        </div>
      </div>
      <div class="tip" style="margin-top:24px">💡 미션을 성공하면 손을 들어요. 다 하고 나면 숫자를 원래대로(30초 · 목숨 3개 · 보통) 돌려놓아도 좋아요.</div>
    </section>` },

  liveApp('선생님 화면으로 같이 해 봐요'),

  { id: 'quiz', html: () => `<section class="pg"><span class="tag g">퀴즈</span><div id="quiz" class="quiz"></div></section>` },

  { id: 'end', html: () => `
    <section class="pg"><span class="tag">오늘 배운 것</span><h2>블록 색깔 4가지</h2>
      <div class="wrap4">
        <div class="card"><div class="em">⌨️</div><b><span class="blkc ev">이벤트</span></b><span>~키를 누르면</span></div>
        <div class="card"><div class="em">🔁</div><b><span class="blkc lp">반복</span></b><span>계속 반복</span></div>
        <div class="card"><div class="em">❓</div><b><span class="blkc if">조건</span></b><span>만약 ~에 닿으면</span></div>
        <div class="card"><div class="em">🔢</div><b><span class="blkc vr">변수</span></b><span>시간·목숨·점수</span></div>
      </div>
      <div class="card" style="margin-top:24px;display:flex;align-items:center;gap:24px">
        <span class="big"><b>오늘 내 실력은?</b></span><span class="stars5" id="stars5">☆☆☆☆☆</span>
      </div>
      <div class="next">⏭ 다음 시간: 12가지 게임 중에 <b>내가 고른 게임</b>을 코딩해요!</div>
    </section>` },
];

const QUIZ = [
  { q: '「→ 키를 누르면 오른쪽으로」 같은 블록을 무엇이라고 할까요?', opts: [[null, '이벤트'], [null, '변수'], [null, '반복']], a: 0, why: '키를 누르는 일이 생기면 실행돼서 이벤트예요.' },
  { q: '불꽃이 한 번만 떨어지고 끝났어요. 어떤 블록이 빠졌을까요?', opts: [[null, '만약 불꽃에 닿으면'], [null, '계속 반복'], [null, '→ 키를 누르면']], a: 1, why: '「계속 반복」이 있어야 불꽃이 계속 떨어져요.' },
  { q: '목숨·시간·점수처럼 게임하면서 바뀌는 수는?', opts: [[null, '조건'], [null, '이벤트'], [null, '변수']], a: 2, why: '바뀌는 수를 변수라고 해요.' },
];

runLesson({ pages, quiz: QUIZ });
