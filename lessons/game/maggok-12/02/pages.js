// 꼬마 그림책 작가 2차시 「내 주인공이 걸어요」 — 주인공 꾸미기 → 걸어가게 하기 → 끝에 닿으면?
import { runLesson } from '../../../common/shell.js';
import { STYLE, cover, openApp, shotPage, badgePage, quizPage, endPage, icon, ico, line } from '../parts.js';

const pages = [
  cover(2, '내 주인공이<br>걸어요', '이야기 속 친구를 만들어요', 'hero.png'),

  { id: 'review', html: () => `${STYLE}
    <section class="pg"><span class="tag g">지난 시간</span><h2>이 블록 줄이면 주인공이 어떻게 할까요?</h2>
      ${line(['right', 'right', 'right', 'wave'])}
      <div class="card say" style="margin-top:24px">손가락으로 블록을 하나씩 짚으며 말해 봐요.<br>"오른쪽, 오른쪽, 오른쪽, 그리고… <b>안녕!</b>"</div>
      <div class="tip" style="margin-top:20px">💡 주인공은 블록 <b>순서대로</b> 움직여요.</div>
    </section>` },

  badgePage(2, '주인공을 꾸미고 <b>✅ 주인공 완성!</b>을 누르면 🧑 <b>주인공 배지</b>!'),

  openApp([
    '앱을 열어요 (지난 시간에 만든 게 그대로 있어요)',
    '위에서 <b>🧑 주인공</b> 단추를 눌러요',
    '피부 · 머리 · 옷 · 모자를 골라요',
    '<b>✅ 주인공 완성!</b>을 눌러요',
  ]),

  shotPage('hero', '주인공 꾸미기', '나만의 주인공', 'hero.png', `
    <div class="card say">피부 · 머리 색 · 머리 모양<br>옷 · 모자를 골라요.<br><br>내 얼굴이 아니어도 괜찮아요.<br><b>이야기 속 친구</b>예요!</div>
    <div class="tip">💡 다 골랐으면 짝꿍에게 내 주인공을 소개해요.</div>`),

  shotPage('walk', '미션', '집 앞까지 걸어가요', 'walk.png', `
    <div class="card say">주인공이 <b>오른쪽 집 앞</b>까지 가서<br>손을 흔들어요.<br><br>${ico('right')} 블록이 몇 개 필요할까요?</div>
    <div class="tip">✔ 넣고 → <b>▶ 해 보기</b> → 다르면 ✖ 로 빼고 다시!</div>`),

  { id: 'wall', html: () => `${STYLE}
    <section class="pg"><span class="tag y">실험</span><h2>${ico('right')} 를 8개 넣으면 어떻게 될까요?</h2>
      ${line(['right', 'right', 'right', 'right', 'right', 'right', 'right', 'right'])}
      <div class="row" style="flex:none;margin-top:22px">
        <div class="col"><div class="card say">먼저 <b>생각</b>해 보고 → ▶ 해 보기!</div></div>
        <div class="col"><div class="card say">끝에 닿으면 <b>콩!</b> 하고 멈춰요.<br>장면 밖으로는 못 나가요.</div></div>
      </div>
    </section>` },

  { id: 'more', html: () => `${STYLE}
    <section class="pg"><span class="tag y">더 해 보기</span><h2>다 했으면 이것도 해 봐요</h2>
      <div class="pb-list">
        <div class="card say">⭐ 오른쪽에 있는 <b>배경</b>을 눌러 바꿔 봐요 (눈 마을 · 눈 숲 · 우리 집 · 놀이터)</div>
        <div class="card say">⭐⭐ 갔다가 돌아오기 ${line(['right', 'right', 'left', 'left'])}</div>
        <div class="card say">⭐⭐⭐ 가다가 ${ico('jump')} 폴짝! 하고 또 가기</div>
      </div>
    </section>` },

  quizPage,
  endPage(2, '주인공이 생겼어요!', [
    ['🧑', '주인공', '이야기 속 내 친구'],
    [icon('right'), '걷기', '블록 순서대로'],
    ['🧱', '끝', '닿으면 멈춰요'],
  ], '같은 블록을 여러 번! <b>🔁 반복 블록</b>을 배워요.'),
];

const QUIZ = [
  { q: '주인공을 다 꾸미면 무엇을 눌러요?', opts: [[null, '✅ 주인공 완성!'], [null, '🗑 다 지우기'], [null, '📮 출판하기']], a: 0, why: '「주인공 완성」을 누르면 주인공 배지를 받아요.' },
  { q: '잘못 넣은 블록은 어떻게 빼요?', opts: [[null, '앱을 껐다 켜요'], [null, '블록의 ✖ 를 눌러요'], [null, '화면을 흔들어요']], a: 1, why: '블록 오른쪽 위 ✖ 를 누르면 빠져요.' },
  { q: '주인공이 장면 끝에 닿으면?', opts: [[null, '밖으로 나가요'], [null, '사라져요'], [null, '멈춰요']], a: 2, why: '끝에 닿으면 콩! 하고 멈춰요.' },
];

runLesson({ pages, quiz: QUIZ });
