// 우리 게임 회사 4차시 「출시 날」 — 친구 테스트 → 고치기 → 🚀 출시 → 📮 선생님께 내기 → 📱 폰으로 받기 → 게임 박람회
import { runLesson, appUrl, drawQrs } from '../../../common/shell.js';
import { cover, promise, openApp, shotPage } from '../parts.js';

const SHOP = '../../../../games/game-workshop/games.html';

const pages = [
  cover(4, '출시 날', '친구가 해 보고, 고치고, 세상에 내놓아요', 'poster.png'),
  promise,

  { id: 'order', html: () => `
    <section class="pg"><span class="tag">오늘의 순서</span><h2>게임 회사의 출시 순서</h2>
      <div class="steps">
        ${[['1', '🧪', '친구 테스트', '친구가 해 보고 한마디'], ['2', '🔧', '고치기', '숫자·빠르기 바꾸기'], ['3', '🚀', '출시', '개발자 별명 정하기'],
           ['4', '📮', '선생님께 내기', '우리 반 아이디로'], ['5', '📱', '폰으로 받기', '우리 반 게임 가게'], ['★', '🎪', '게임 박람회', '친구 게임 해 보기']]
          .map(([n, ic, b, s], i) => `<div class="st${i === 5 ? ' ch' : ''}"><div class="n">${n}</div><div class="ic">${ic}</div><b>${b}</b><span>${s}</span></div>`).join('')}
      </div></section>` },

  openApp([
    '<b>내 아이디</b>로 들어와서 앱을 열어요 (다른 컴퓨터여도 괜찮아요)',
    '내 게임이 그대로 있는지 확인해요',
    '위쪽 <b>④ 고치고 출시</b> 단추를 눌러요',
  ], '💡 게임이 안 보이면? 내 아이디가 맞는지 먼저 봐요. 💾 저장한 파일이 있으면 ① 칸의 <b>📂 저장한 파일 열기</b>로 다시 열어요. 없으면 손을 들어요.'),

  shotPage('test', '1 친구 테스트', '짝꿍 자리로 가서 해 봐요', 'fb.png', `
    <div class="card say">짝꿍 게임을 <b>두 번</b> 해 봐요.<br>그리고 짝꿍 화면에서 <b>한마디</b>를 눌러 줘요.<br><br>😀 재밌어요 · 😴 너무 쉬워요<br>😵 너무 어려워요 · 🐞 이상한 곳이 있어요</div>
    <div class="tip">👏 칭찬부터! "여기가 재밌었어" 하고 말해 줘요.</div>`),

  { id: 'fix', html: () => `
    <section class="pg"><span class="tag g">2 고치기</span><h2>친구 한마디를 듣고 고쳐요</h2>
      <div class="wrap4">
        <div class="card"><div class="em">😴</div><b>너무 쉬워요</b><span>빠르기 ↑<br>목표 ↑ · 목숨 ↓</span></div>
        <div class="card"><div class="em">😵</div><b>너무 어려워요</b><span>빠르기 ↓<br>목표 ↓ · 목숨 ↑</span></div>
        <div class="card"><div class="em">🐞</div><b>이상한 곳</b><span>기획서에서<br>⬜ 줄 찾기</span></div>
        <div class="card"><div class="em">😀</div><b>재밌어요</b><span>그대로<br>출시해도 OK!</span></div>
      </div>
      <div class="tip" style="margin-top:26px">✔ 고친 다음에는 꼭 <b>▶ 해 보기</b>로 내가 먼저 확인해요.</div>
    </section>` },

  shotPage('launch', '3 출시', '개발자 별명을 짓고 🚀', 'poster.png', `
    <div class="card say"><b>개발자 별명</b>을 적어요.<br>진짜 이름 말고 <b>별명</b>! 예) 별빛 스튜디오<br><br><b>🚀 내 게임 출시하기</b>를 누르면<br>출시 포스터가 나와요.</div>`),

  shotPage('send', '4 선생님께 내기', '📮 우리 반 아이디로 들어가서 내요', 'login.png', `
    <div class="card say">선생님이 준 <b>아이디·비밀번호</b>를 넣고<br><b>들어가기</b> → <b>📮 선생님께 내기</b><br><br>⏳ 선생님이 보는 동안 기다려요.<br>가끔 <b>🔄 결과 다시 보기</b>를 눌러요.</div>
    <div class="tip">↩️ "한 번 더 고쳐 보래요"가 나오면 선생님 말을 읽고 고친 다음 다시 내요.</div>`, { g: true }),

  shotPage('ok', '4 선생님께 내기', '✅ 통과!', 'ok.png', `
    <div class="card say">✅ 가 나오면 내 게임이<br><b>🎮 우리 반 게임 가게</b>에 올라간 거예요.<br><br>이제 폰으로 받을 수 있어요!</div>
    <div class="tip">💡 통과한 다음에 또 고치면, 한 번 더 내야 가게에 고친 게임이 올라가요.</div>`),

  { id: 'phone', onShow: (root) => drawQrs(root), html: (m) => `
    <section class="pg"><span class="tag">5 폰으로 받기</span><h2>🎮 우리 반 게임 가게</h2>
      <div class="row">
        <div class="col">
          <ul class="check">
            <li>폰 카메라로 <b>QR</b>을 찍어요</li>
            <li>내 게임을 찾아 <b>▶ 바로 하기</b></li>
            <li>📥 <b>받기</b>: 게임 파일이 폰에 저장돼요 (안드로이드)</li>
            <li>아이폰은 ▶ 바로 하기 → <b>공유 → 홈 화면에 추가</b></li>
          </ul>
          <div class="tip">💡 폰이 없으면 집에서 가족 폰으로 같은 QR(주소)을 열어도 돼요.</div>
        </div>
        <div class="col card getcard">
          <b class="big">🎮 우리 반 게임 가게</b>
          <div class="qr" data-qr="${appUrl(m, SHOP)}"></div>
          <div class="url">${appUrl(m, SHOP).replace(/^https?:\/\//, '').replace(/\?.*$/, '')}</div>
        </div>
      </div></section>` },

  shotPage('phoneshot', '5 폰으로 받기', '폰에서는 이렇게 보여요', 'shop.png', `
    <div class="card say">친구 게임도 다 있어요!<br>집에서 가족에게 보여 주고<br><b>내가 만든 게임</b>이라고 자랑해요. 🎉</div>`),

  { id: 'fair', html: () => `
    <section class="pg"><span class="tag g">★ 게임 박람회</span><h2>친구 게임을 해 봐요</h2>
      <div class="wrap3">
        <div class="card"><div class="em">🚶</div><b>자리를 돌며</b><span>친구 컴퓨터에서<br>게임을 해 봐요</span></div>
        <div class="card"><div class="em">👏</div><b>칭찬 한마디</b><span>"○○가 재밌었어!"<br>꼭 말해 줘요</span></div>
        <div class="card"><div class="em">🏆</div><b>나의 최고 게임</b><span>가장 재밌던 게임을<br>마음속으로 골라요</span></div>
      </div></section>` },

  { id: 'end', html: () => `
    <section class="pg"><span class="tag">4차시 동안</span><h2>우리는 진짜 게임 회사였어요!</h2>
      <div class="wrap4">
        <div class="card"><div class="em">🧩</div><b>코딩</b><span>이벤트·반복<br>조건·변수</span></div>
        <div class="card"><div class="em">🃏</div><b>기획</b><span>카드 3장으로<br>내 게임 정하기</span></div>
        <div class="card"><div class="em">🧪</div><b>테스트</b><span>친구 의견 듣고<br>고치기</span></div>
        <div class="card"><div class="em">🚀</div><b>출시</b><span>폰에서 하는<br>내 게임 앱</span></div>
      </div>
      <div class="card" style="margin-top:24px;display:flex;align-items:center;gap:24px">
        <span class="big"><b>내 게임 회사 점수는?</b></span><span class="stars5" id="stars5">☆☆☆☆☆</span>
      </div>
    </section>` },
];

runLesson({ pages });
