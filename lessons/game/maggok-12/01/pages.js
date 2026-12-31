// 꼬마 그림책 작가 1차시 — 선생님을 움직이게 하기 놀이 → 블록 로봇 미로 → 그림책 앱에서 네 방향으로 움직이기
import { runLesson, drawQrs } from '../../../common/shell.js';
import QUIZ from './quiz.js';
import { STYLE, cover, promise, openApp, shotPage, missionPage, badgeRow, postPage, quizPage, endPage, icon, ico, line } from '../parts.js';

// 쉬운 길 first-steps: 묶음 1 = TV에서 같이, 묶음 2 = 아이들이 혼자
const MAZE = (n) => new URL(`../../../../games/robot-maze/?set=first-steps&group=${n}`, import.meta.url).href;

const pages = [
  cover(1, '말랑 친구에게<br>명령해요', '오늘부터 우리는 그림책 작가!', 'line.jpg'),
  { id: 'hello', html: () => `${STYLE}
    <section class="pg"><span class="tag">우리 반 출판사</span><h2>6번 수업이 끝나면, 내 그림책이 생겨요</h2>
      <div class="pb-mid"><div class="card say" style="font-size:38px;line-height:1.6">말랑 친구와 물건을 무대에 놓고, <b>하나하나 움직이게</b> 만드는 그림책이에요.<br>다 만들면 선생님께 내고, <b>우리 반 책장</b>에 꽂아요.</div>${badgeRow(1)}</div></section>` },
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
  openApp([
    '마을의 <b>만들기 공방</b>으로 들어가거나 QR로 앱을 열어요',
    '<b>놓기</b>를 눌러 말랑 친구를 하나 골라요',
    '아래 블록을 누르면 줄에 쏙 들어가요',
    '<b>해 보기</b>를 눌러요',
  ], '친구를 손가락으로 끌면 자리를 옮길 수 있어요.'),
  shotPage('same', '앱에서도', '미로랑 똑같아요', 'line.jpg', `<div class="card" style="font-size:34px;line-height:1.6">친구는 <b>블록 순서대로</b> 움직여요.</div>${line(['right*3', 'far*1', 'jump*1'])}<div class="card" style="font-size:32px;line-height:1.6">줄에 있는 블록을 누르면 <b>몇 칸</b> 갈지 바꾸고, 잘못 넣은 블록은 <b>빼기</b>를 눌러요.</div>`),
  shotPage('ways', '새 블록', '네 방향으로 움직여요', 'meet.jpg', `<div class="card" style="font-size:34px;line-height:1.7">${ico('right')} 오른쪽 ${ico('left')} 왼쪽<br>${ico('far')} 멀리 ${ico('near')} 가까이</div><div class="card" style="font-size:32px;line-height:1.6">선물이나 별을 놓고, 친구가 <b>만나러</b> 가게 해 봐요.<br>몇 칸이 필요할까요?</div>`),
  missionPage(1),
  postPage,
  quizPage,
  endPage(1, '명령은 순서대로!', [
    [icon('right'), '명령', '하라고 하는 말'], [icon('open'), '순서', '줄 선 차례대로 해요'], [icon('repeat'), '고치기', '틀린 블록 하나만 바꿔요'],
  ], '<b>내 주인공</b>과 무대를 꾸며요!'),
];

runLesson({ pages, quiz: QUIZ });
