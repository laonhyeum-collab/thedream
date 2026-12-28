// 꼬마 그림책 작가 1차시 「로봇 친구에게 명령해요」 — 선생님을 움직이게 하기 놀이 → 블록 로봇 미로 → 그림책 앱에서 똑같이
import { runLesson, drawQrs } from '../../../common/shell.js';
import QUIZ from './quiz.js';
import { STYLE, cover, promise, openApp, shotPage, badgePage, quizPage, endPage, icon, ico, badgeRow } from '../parts.js';

// 쉬운 길 first-steps: 묶음 1 = TV에서 같이, 묶음 2 = 아이들이 혼자
const MAZE = (n) => new URL(`../../../../games/robot-maze/?set=first-steps&group=${n}`, import.meta.url).href;

const pages = [
  cover(1, '로봇 친구에게<br>명령해요', '오늘부터 우리는 그림책 작가!', 'line.png'),

  { id: 'hello', html: () => `${STYLE}
    <section class="pg"><span class="tag">우리 반 출판사</span><h2>6번 수업이 끝나면, 내 그림책이 생겨요</h2>
      <div class="card say" style="text-align:center">내가 만든 <b>주인공</b>이 내가 만든 <b>이야기</b>대로 움직이는 그림책!<br>다 만들면 선생님께 내고, <b>우리 반 책장</b>에 꽂아요 📚</div>
      <div style="margin-top:22px">${badgeRow(1)}</div>
      <div class="tip" style="margin-top:20px">💡 수업마다 <b>작가 배지</b>를 하나씩 모아요. 6개를 다 모으면 진짜 작가!</div>
    </section>` },

  promise,

  // 놀이 1: 선생님이 직접 진행해요(제목만)
  { id: 'move', html: () => `<section class="pg" style="align-items:center;justify-content:center;text-align:center"><span class="tag g" style="align-self:center">놀이 1</span><h1 style="font-size:100px;line-height:1.2;margin:26px 0 0">선생님을<br>움직이게 하기 놀이</h1></section>` },

  // 놀이 2: 블록 로봇 교실 미로: 선생님과 같이 → QR로 혼자
  { id: 'maze', keys: true, onShow: (root) => drawQrs(root), html: () => `${STYLE}
    <section class="pg"><span class="tag g">놀이 2</span><h2>블록 로봇 교실 미로 · 같이 해 봐요</h2>
      <div class="row" style="gap:22px">
        <iframe class="appframe" src="${MAZE(1)}" title="블록 로봇 교실 미로" style="flex:1;min-width:0"></iframe>
        <div class="card getcard" style="width:300px;flex:none;align-self:center;text-align:center"><b class="mid">이제 혼자<br>해 봐요</b><div class="qr" data-qr="${MAZE(2)}" style="width:230px;height:230px;margin:8px auto"></div><div class="url" style="font-size:17px;word-break:break-all">${MAZE(2).replace(/^https?:\/\//, '')}</div></div>
      </div></section>` },

  badgePage(1, `앱에서 ${ico('right')} 블록을 <b>3개</b> 넣고 <b>▶ 해 보기</b>를 누르면 🤖 <b>명령 배지</b>!`),

  openApp([
    'QR을 찍거나 주소를 입력해서 앱을 열어요',
    '위에서 <b>① 처음</b> 단추를 눌러요',
    '아래 블록을 누르면 줄에 <b>쏙</b> 들어가요',
    '<b>▶ 해 보기</b>를 눌러요',
  ], '💡 주인공 꾸미기는 다음 시간에 해요. 오늘은 ① 처음만!'),

  shotPage('same', '앱에서도', '미로랑 똑같아요', 'line.png', `
    <div class="card say">미로의 말랑 친구 = 그림책의 주인공<br><br>주인공은 블록 <b>순서대로</b> 움직여요.</div>
    <div class="tip">✔ 잘못 넣었으면 블록의 <b>✖</b> 를 눌러 빼요.</div>`),

  quizPage,
  endPage(1, '명령은 순서대로!', [
    [icon('right'), '명령', '하라고 하는 말'],
    ['🔢', '순서', '줄 선 차례대로 해요'],
    ['🔍', '고치기', '틀린 블록 하나만 바꿔요'],
  ], '나만의 <b>주인공</b>을 꾸미고 걸어가게 해요!'),
];

runLesson({ pages, quiz: QUIZ });
