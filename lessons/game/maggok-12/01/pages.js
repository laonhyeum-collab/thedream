// 꼬마 그림책 작가 1차시 「로봇 친구에게 명령해요」 — 짝꿍 로봇 카드 놀이(언플러그드) → 앱에서 똑같이
import { runLesson } from '../../../common/shell.js';
import { STYLE, cover, promise, openApp, shotPage, badgePage, quizPage, endPage, icon, ico, line, badgeRow } from '../parts.js';

const tiles = (me, goal) => `<div class="pb-tiles">${[0, 1, 2, 3, 4, 5, 6].map((i) => `<i class="${i === me ? 'me' : i === goal ? 'goal' : ''}">${i === me ? '🤖' : i === goal ? '⭐' : ''}</i>`).join('')}</div>`;

const pages = [
  cover(1, '로봇 친구에게<br>명령해요', '오늘부터 우리는 그림책 작가!', 'line.png'),

  { id: 'hello', html: () => `${STYLE}
    <section class="pg"><span class="tag">우리 반 출판사</span><h2>6번 수업이 끝나면, 내 그림책이 생겨요</h2>
      <div class="card say" style="text-align:center">내가 만든 <b>주인공</b>이 내가 만든 <b>이야기</b>대로 움직이는 그림책!<br>다 만들면 선생님께 내고, <b>우리 반 책장</b>에 꽂아요 📚</div>
      <div style="margin-top:22px">${badgeRow(1)}</div>
      <div class="tip" style="margin-top:20px">💡 수업마다 <b>작가 배지</b>를 하나씩 모아요. 6개를 다 모으면 진짜 작가!</div>
    </section>` },

  promise,

  { id: 'cards', html: () => `${STYLE}
    <section class="pg"><span class="tag g">놀이</span><h2>로봇 친구 카드 4장</h2>
      <div class="pb-cards">
        <div class="card">${icon('right')}<b>오른쪽으로</b><span>한 칸 가요</span></div>
        <div class="card">${icon('left')}<b>왼쪽으로</b><span>한 칸 가요</span></div>
        <div class="card">${icon('jump')}<b>폴짝</b><span>제자리에서 뛰어요</span></div>
        <div class="card">${icon('wave')}<b>손 흔들기</b><span>안녕~ 해요</span></div>
      </div>
      <div class="tip" style="margin-top:26px">🤖 로봇은 <b>카드에 있는 것만</b> 해요. 말로 "저기로 가!" 하면 못 알아들어요.
        <a href="cards.html" target="_blank" style="float:right;font-size:20px;color:var(--coral-d)">🖨 카드 인쇄</a></div>
    </section>` },

  { id: 'how', html: () => `${STYLE}
    <section class="pg"><span class="tag g">놀이</span><h2>이렇게 놀아요</h2>
      ${tiles(1, 5)}
      <div class="row" style="flex:none;margin-top:18px">
        <div class="col"><div class="card say">① 짝꿍 한 명은 <b>🤖 로봇</b>, 한 명은 <b>✏️ 작가</b><br>② 작가는 카드를 <b>한 줄로</b> 놓아요<br>③ 로봇은 카드 <b>순서대로</b> 움직여요<br>④ ⭐ 에 도착하면 바꿔서 또 해요</div></div>
        <div class="col" style="justify-content:center"><div class="mid" style="margin-bottom:8px">⭐ 까지 가서 인사하려면?</div>${line(['right', 'right', 'right', 'right', 'wave'])}</div>
      </div>
    </section>` },

  { id: 'mission', html: () => `${STYLE}
    <section class="pg"><span class="tag y">미션</span><h2>로봇 친구 미션 3개</h2>
      <div class="pb-list">
        <div class="card say">⭐ 미션 1. 🤖 가 <b>오른쪽으로 2칸</b> 가서 손 흔들기</div>
        <div class="card say">⭐⭐ 미션 2. 🤖 가 <b>오른쪽으로 3칸</b> 가서 <b>폴짝 2번</b></div>
        <div class="card say">⭐⭐⭐ 미션 3. 🤖 가 <b>2칸 갔다가 다시 돌아와서</b> 손 흔들기</div>
      </div>
      <div class="tip" style="margin-top:20px">⏱ 아래 <b>타이머</b>로 5분! 다 하면 로봇과 작가를 바꿔요.</div>
    </section>` },

  { id: 'bug', html: () => `${STYLE}
    <section class="pg"><span class="tag">앗!</span><h2>로봇이 엉뚱한 데로 갔어요</h2>
      <div class="row" style="flex:none">
        <div class="col">${tiles(3, 2)}<div class="mid" style="margin-top:10px">⭐ 에 가고 싶었는데…</div>${line(['right', 'right', 'wave'])}</div>
        <div class="col"><div class="card say">카드를 <b>하나씩 손가락으로 짚으며</b><br>로봇이 어디로 가는지 따라가 봐요.<br><br>틀린 카드를 찾았나요?<br>→ 카드 <b>하나만 고치면</b> 돼요!</div></div>
      </div>
      <div class="tip" style="margin-top:20px">💡 틀린 곳을 찾아 고치는 것도 작가의 일이에요. 틀려도 괜찮아요!</div>
    </section>` },

  badgePage(1, `앱에서 ${ico('right')} 블록을 <b>3개</b> 넣고 <b>▶ 해 보기</b>를 누르면 🤖 <b>명령 배지</b>!`),

  openApp([
    'QR을 찍거나 주소를 입력해서 앱을 열어요',
    '위에서 <b>① 처음</b> 단추를 눌러요',
    '아래 블록을 누르면 줄에 <b>쏙</b> 들어가요',
    '<b>▶ 해 보기</b>를 눌러요',
  ], '💡 주인공 꾸미기는 다음 시간에 해요. 오늘은 ① 처음만!'),

  shotPage('same', '앱에서도', '카드 놀이랑 똑같아요', 'line.png', `
    <div class="card say">블록 줄 = 카드 줄<br>주인공 = 로봇 친구<br><br>주인공은 블록 <b>순서대로</b> 움직여요.</div>
    <div class="tip">✔ 잘못 넣었으면 블록의 <b>✖</b> 를 눌러 빼요.</div>`),

  quizPage,
  endPage(1, '명령은 순서대로!', [
    [icon('right'), '명령', '하라고 하는 말'],
    ['🔢', '순서', '줄 선 차례대로 해요'],
    ['🔍', '고치기', '틀린 카드 하나만 바꿔요'],
  ], '나만의 <b>주인공</b>을 꾸미고 걸어가게 해요!'),
];

const QUIZ = [
  { q: '로봇이 ⭐ 까지 오른쪽으로 2칸 가려면 어떤 카드가 필요할까요?', opts: [[null, '➡️ ➡️'], [null, '⬅️ ⬅️'], [null, '🦘 🦘']], a: 0, why: '오른쪽으로 가는 카드 2장이에요.' },
  { q: '로봇 친구는 어떻게 움직일까요?', opts: [[null, '마음대로'], [null, '카드 순서대로'], [null, '말로 한 대로']], a: 1, why: '로봇은 카드에 있는 것만, 순서대로 해요.' },
  { q: '로봇이 엉뚱한 데로 갔어요. 어떻게 할까요?', opts: [[null, '처음부터 다 버려요'], [null, '울어요'], [null, '틀린 카드를 찾아 바꿔요']], a: 2, why: '카드를 하나씩 짚어 보며 틀린 곳만 고치면 돼요.' },
];

runLesson({ pages, quiz: QUIZ });
