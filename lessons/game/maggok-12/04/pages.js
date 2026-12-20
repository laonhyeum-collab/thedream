// 꼬마 그림책 작가 4차시 「처음·가운데·끝」 — 말로 먼저 이야기 → 장면 3개에 블록
import { runLesson } from '../../../common/shell.js';
import { STYLE, cover, shotPage, badgePage, quizPage, endPage, line } from '../parts.js';
import { IMG } from '../../../common/shell.js';

const pages = [
  cover(4, '처음 ·<br>가운데 · 끝', '장면 3개로 이야기를 만들어요', 'scene2.png'),

  { id: 'three', html: () => `${STYLE}
    <section class="pg"><span class="tag g">이야기 순서</span><h2>예: 「눈 오는 날 산책」</h2>
      <div class="pb-three">
        <div class="card"><b>① 처음</b><img src="${IMG('scene1.png')}" alt=""><span>어디에서 시작해요?<br>→ 마을에서 걸어가요</span></div>
        <div class="card"><b>② 가운데</b><img src="${IMG('scene2.png')}" alt=""><span>무슨 일이 생겼어요?<br>→ 숲에 눈이 와요! 폴짝 폴짝</span></div>
        <div class="card"><b>③ 끝</b><img src="${IMG('scene3.png')}" alt=""><span>어떻게 되었어요?<br>→ 집에 와서 안녕~</span></div>
      </div>
    </section>` },

  { id: 'talk', html: () => `${STYLE}
    <section class="pg"><span class="tag y">짝꿍과</span><h2>만들기 전에, 말로 먼저!</h2>
      <div class="pb-list">
        <div class="card say">① <b>처음</b>: 내 주인공은 <b>어디</b>에 있어요?</div>
        <div class="card say">② <b>가운데</b>: 그런데 <b>무슨 일</b>이 생겼어요?</div>
        <div class="card say">③ <b>끝</b>: 그래서 <b>어떻게</b> 되었어요?</div>
      </div>
      <div class="tip" style="margin-top:20px">⏱ 타이머 3분. 짝꿍에게 내 이야기를 들려주고, 짝꿍 이야기도 들어요.</div>
    </section>` },

  badgePage(4, '장면 <b>① ② ③ 모두</b> 블록을 넣고 <b>▶ 해 보기</b>를 하면 📖 <b>이야기 배지</b>!'),

  shotPage('how', '앱에서', '장면을 옮겨 다니며 만들어요', 'scene3.png', `
    <div class="card say">위의 <b>① 처음 · ② 가운데 · ③ 끝</b><br>단추로 장면을 옮겨요.<br><br>장면마다 <b>배경</b>을 고르고<br>블록을 넣고 <b>▶ 해 보기</b>!</div>
    <div class="tip">💡 장면 3개를 다 만들면 단추에 ✔ 가 생겨요.</div>`),

  { id: 'idea', html: () => `${STYLE}
    <section class="pg"><span class="tag">생각이 안 나면</span><h2>이런 이야기는 어때요?</h2>
      <div class="pb-list">
        <div class="card say">⛄ <b>놀이터</b>에서 눈사람 친구를 만나요 → 같이 폴짝 → 손 흔들며 헤어져요</div>
        <div class="card say">🏠 <b>우리 집</b>에서 심심해요 → 밖에 눈이 와요! → 숲으로 뛰어가요</div>
        <div class="card say">🌲 <b>눈 숲</b>에서 길을 잃어요 → 왔다 갔다 찾아요 → 집을 찾았어요!</div>
      </div>
    </section>` },

  { id: 'check', html: () => `${STYLE}
    <section class="pg"><span class="tag g">확인</span><h2>내 이야기 확인</h2>
      <ul class="check">
        <li>① 처음 장면에 블록을 넣고 ▶ 해 봤어요</li>
        <li>② 가운데 장면에 블록을 넣고 ▶ 해 봤어요</li>
        <li>③ 끝 장면에 블록을 넣고 ▶ 해 봤어요</li>
        <li>장면마다 어울리는 배경을 골랐어요</li>
      </ul>
      <div class="tip" style="margin-top:20px">💡 위에서 <b>📖 책 보기</b>를 누르면 내 이야기를 처음부터 볼 수 있어요.</div>
    </section>` },

  quizPage,
  endPage(4, '이야기에는 순서가 있어요', [
    ['①', '처음', '어디에서?'],
    ['②', '가운데', '무슨 일이?'],
    ['③', '끝', '어떻게 됐어요?'],
  ], '주인공이 <b>말</b>하고 <b>소리</b>도 내고, <b>표지</b>도 만들어요.'),
];

const QUIZ = [
  { q: '이야기 순서로 맞는 것은?', opts: [[null, '끝 → 처음 → 가운데'], [null, '처음 → 가운데 → 끝'], [null, '가운데 → 끝 → 처음']], a: 1, why: '처음, 가운데, 끝 순서예요.' },
  { q: '「무슨 일이 생겼어요?」는 어느 장면일까요?', opts: [[null, '가운데'], [null, '처음'], [null, '끝']], a: 0, why: '가운데에서 일이 생겨요.' },
  { q: '다른 장면으로 가려면?', opts: [[null, '앱을 새로 열어요'], [null, '🗑 다 지우기'], [null, '위의 ① ② ③ 단추를 눌러요']], a: 2, why: '위에 있는 장면 단추로 옮겨요.' },
];

runLesson({ pages, quiz: QUIZ });
