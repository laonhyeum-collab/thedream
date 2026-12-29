// 우리 게임 회사 3차시 「내 게임 기획하기」 — 카드 3장으로 내 게임을 정하고, 나올 것·숫자를 정한 뒤 블록으로 만들어요
import { runLesson } from '../../../common/shell.js';
import { cover, promise, openApp, liveApp, shotPage, postPage } from '../parts.js';

const pages = [
  cover(3, '내 게임<br>기획하기', '게임 회사 회의 시간! 무슨 게임을 만들까?', 'formula.png'),
  promise,

  { id: 'formula', html: () => `
    <section class="pg"><span class="tag">게임 만드는 공식</span><h2>카드 3장 = 내 게임 한 문장</h2>
      <div class="row" style="align-items:center;flex:none;gap:20px;margin-top:20px">
        <div class="card big" style="text-align:center;flex:1">🎮<br><b>게임 아이템</b><br><span class="mid" style="color:var(--soft)">12가지 중 하나</span></div>
        <div class="big">＋</div>
        <div class="card big" style="text-align:center;flex:1">🧑<br><b>주인공</b><br><span class="mid" style="color:var(--soft)">사람 10명 중 하나</span></div>
        <div class="big">＋</div>
        <div class="card big" style="text-align:center;flex:1">🗺️<br><b>장소</b><br><span class="mid" style="color:var(--soft)">6곳 중 하나</span></div>
      </div>
      <div class="card say" style="margin-top:28px">예) 🧺 받아라! ＋ 요리사 ＋ 숲<br>→ 📄 "<b>숲에서 요리사가 떨어지는 사과를 받는 게임</b>"</div>
    </section>` },

  openApp([
    '앱을 열고 <b>🆕 새 게임</b>을 눌러요',
    '<b>🎲 카드 3장 뽑기</b> 또는 직접 골라요',
    '📄 내 게임 한 문장을 소리 내어 읽어 봐요',
    '<b>✏️ 게임 이름</b>을 지어요',
  ], '💡 뽑은 카드가 마음에 안 들면 다시 뽑거나 하나만 바꿔도 돼요.'),

  shotPage('sentence', '① 기획', '내 게임 한 문장 + 게임 이름', 'formula.png', `
    <div class="card say">카드를 다 고르면<br>📄 <b>내 게임 한 문장</b>이 생겨요.<br><br>그다음 <b>게임 이름</b>을 지어요.<br>예) 사과 받기 대작전</div>
    <div class="tip">🗣 짝꿍에게 "내 게임은 ○○에서 ○○가 ○○하는 게임이야!" 하고 말해 봐요.</div>`),

  shotPage('roles', '② 기획', '무엇이 나올까? 얼마나 빠를까?', 'roles.png', `
    <div class="card say">② 단추를 누르면<br>게임에 <b>나올 것</b>을 고를 수 있어요.<br>(떨어지는 것, 피할 것, 모을 것 …)<br><br>🏃 <b>빠르기</b>도 정해요.</div>
    <div class="tip">💡 고른 그림이 블록 안에 그대로 들어가요.</div>`, { g: true }),

  shotPage('numbers', '③ 기획', '이기고 지는 숫자 정하기', 'numbers.png', `
    <div class="card say">⏰ 몇 초? 🎯 몇 개? ❤️ 목숨 몇 개?<br><br>숫자에 따라<br>쉬운 게임도, 어려운 게임도 돼요.</div>
    <div class="tip">💡 처음엔 조금 쉽게! 다음 시간에 친구 의견을 듣고 고쳐요.</div>`),

  { id: 'build', html: () => `
    <section class="pg"><span class="tag">코딩</span><h2>이제 기획서대로 블록을 넣어요</h2>
      <div class="steps">
        ${[['①', '⌨️', '움직이기', '이벤트'], ['②', '🔁', '나오기 · 닿으면', '반복 · 조건'], ['③', '🔢', '이기고 지기', '변수'], ['✅', '📄', '기획서 다 ✅', '내 게임 완성!']]
          .map(([n, ic, b, s], i) => `<div class="st${i === 3 ? ' ch' : ''}"><div class="n">${n}</div><div class="ic">${ic}</div><b>${b}</b><span>${s}</span></div>`).join('')}
      </div>
      <div class="tip" style="margin-top:24px">✔ 블록 하나 넣을 때마다 <b>▶ 해 보기</b>. 기획서와 똑같이 움직이나요?</div>
    </section>` },

  liveApp('선생님 게임으로 같이 기획해 봐요'),

  { id: 'save', html: () => `
    <section class="pg"><span class="tag g">끝나기 전에</span><h2>내 게임은 이 컴퓨터에 저장돼요</h2>
      <ul class="check" style="max-width:1250px">
        <li>다음 시간에도 <b>오늘 앉은 자리, 같은 컴퓨터</b>에서 열어요</li>
        <li>앱 창은 그냥 닫아도 돼요. 다시 열면 그대로 있어요</li>
        <li><b>🆕 새 게임</b>은 누르지 않아요 (다 지워져요)</li>
      </ul>
      <div class="tip" style="margin-top:20px">💡 걱정되면 ④ 칸의 <b>💾 내 게임 파일로 저장</b>을 눌러 두어도 좋아요.</div>
    </section>` },

  postPage,
  { id: 'end', html: () => `
    <section class="pg"><span class="tag">오늘 배운 것</span><h2>나도 게임 기획자!</h2>
      <div class="wrap3">
        <div class="card"><div class="em">🃏</div><b>카드 3장</b><span>아이템 + 주인공 + 장소</span></div>
        <div class="card"><div class="em">📄</div><b>기획서</b><span>한 문장 · 나올 것 · 숫자</span></div>
        <div class="card"><div class="em">🧩</div><b>기획서대로 코딩</b><span>한 줄 = 블록 하나</span></div>
      </div>
      <div class="card" style="margin-top:24px;display:flex;align-items:center;gap:24px">
        <span class="big"><b>오늘 내 실력은?</b></span><span class="stars5" id="stars5">☆☆☆☆☆</span>
      </div>
      <div class="next">⏭ 다음 시간: 친구 테스트 → 고치기 → <b>🚀 출시하고 폰으로 받기!</b></div>
    </section>` },
];

runLesson({ pages });
