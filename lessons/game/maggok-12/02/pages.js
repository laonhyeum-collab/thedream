// 꼬마 그림책 작가 2차시 「내 주인공과 무대」 — 주인공 이름 짓기 → 배경과 물건 놓기 → 크게·작게
import { runLesson } from '../../../common/shell.js';
import QUIZ from './quiz.js';
import { STYLE, cover, shotPage, missionPage, postPage, quizPage, endPage, icon, ico, line } from '../parts.js';

const pages = [
  cover(2, '내 주인공과 무대', '이야기 속 친구를 만나요', 'stage.jpg'),
  { id: 'review', html: () => `${STYLE}
    <section class="pg"><span class="tag">지난 시간</span><h2>이 블록 줄이면 친구가 어떻게 할까요?</h2>
      <div class="pb-list"><div class="card">${line(['right*2', 'far*1', 'jump*2'])}</div><div class="card">손가락으로 블록을 하나씩 짚으며 말해 봐요.<br>"오른쪽으로 두 칸, 멀리 한 칸, 폴짝 두 번!"</div></div></section>` },
  { id: 'who', html: () => `${STYLE}
    <section class="pg"><span class="tag">생각하기</span><h2>내 이야기의 주인공은 누구예요?</h2>
      <div class="pb-three"><div class="card"><b>누구?</b><span>말랑 친구일까요, 아이일까요?</span></div><div class="card"><b>어디?</b><span>눈 마을, 바닷가, 성 앞, 달나라…</span></div><div class="card"><b>무엇이 있어요?</b><span>집, 나무, 선물, 썰매, 모닥불…</span></div></div>
      <div class="tip">짝꿍에게 내 주인공을 말로 먼저 소개해요. 타이머 3분.</div></section>` },
  shotPage('stage', '앱에서', '무대를 꾸며요', 'stage.jpg', `<ul class="check"><li>왼쪽 위 그림 단추로 <b>배경</b>을 골라요</li><li><b>놓기</b>를 눌러 친구와 물건을 놓아요</li><li>손가락으로 끌어 <b>자리</b>를 옮겨요</li><li><b>이름</b>을 눌러 주인공 이름을 지어요</li></ul><div class="tip">아이를 고르면 「꾸미기」로 머리와 옷을 바꿀 수 있어요.</div>`),
  shotPage('size', '비밀 하나', '가까운 것은 크게, 먼 것은 작게', 'size.jpg', `<div class="card" style="font-size:34px;line-height:1.6">뒤에 있는 집은 <b>작게</b>, 앞에 있는 친구는 <b>크게</b>.<br>그러면 무대가 넓어 보여요!</div><div class="card" style="font-size:32px;line-height:1.6">무대에서 고르고 위의 <b>크게 · 작게</b>를 눌러요.</div>`),
  missionPage(2, '다 했으면 주인공이 집까지 걸어가게 해 봐요.'),
  { id: 'show', html: () => `${STYLE}
    <section class="pg"><span class="tag g">나누기</span><h2>짝꿍에게 내 무대를 소개해요</h2>
      <div class="pb-list"><div class="card">"내 주인공 <b>이름</b>은 ○○예요."</div><div class="card">"여기는 <b>○○</b>예요. ○○도 있어요."</div><div class="card">짝꿍은 재미있는 것을 <b>하나</b> 찾아 말해 줘요.</div></div></section>` },
  postPage,
  quizPage,
  endPage(2, '무대가 생겼어요!', [
    [icon('home'), '주인공', '이름이 있는 내 친구'], [icon('big'), '크게', '가까이 있는 것'], [icon('small'), '작게', '멀리 있는 것'],
  ], '같은 블록을 여러 번! <b>반복</b> 블록을 배워요.'),
];

runLesson({ pages, quiz: QUIZ });
