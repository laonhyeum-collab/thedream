// 꼬마 그림책 작가 4차시 「처음·가운데·끝」 — 말로 먼저 이야기 → 쪽 늘리고 글 쓰기 → 「나를 누르면」「누구를 만나면」
import { runLesson, IMG } from '../../../common/shell.js';
import QUIZ from './quiz.js';
import { STYLE, cover, shotPage, missionPage, postPage, quizPage, endPage, icon, ico, line } from '../parts.js';

const pages = [
  cover(4, '처음 · 가운데 · 끝', '쪽을 늘려 이야기를 만들어요', 'pages.jpg'),
  { id: 'three', html: () => `${STYLE}
    <section class="pg"><span class="tag">이야기 순서</span><h2>예: 「토토의 겨울 소풍」</h2>
      <div class="pb-three">${[['b1.jpg', '처음', '눈 오는 날, 토토가 썰매를 끌고 나왔어요.'], ['b2.jpg', '가운데', '숲에서 선물을 찾았어요!'], ['b3.jpg', '끝', '모닥불 옆에서 다 같이 춤을 췄어요.']].map(([i, b, t]) => `<div class="card"><img src="${IMG(i)}" alt=""><b>${b}</b><span>${t}</span></div>`).join('')}</div></section>` },
  { id: 'talk', html: () => `${STYLE}
    <section class="pg"><span class="tag g">짝꿍과</span><h2>만들기 전에, 말로 먼저!</h2>
      <div class="pb-list"><div class="card"><b>처음</b> 내 주인공은 어디에 있어요?</div><div class="card"><b>가운데</b> 그런데 무슨 일이 생겼어요?</div><div class="card"><b>끝</b> 그래서 어떻게 되었어요?</div></div>
      <div class="tip">타이머 3분. 짝꿍에게 내 이야기를 들려주고, 짝꿍 이야기도 들어요.</div></section>` },
  shotPage('pages', '앱에서', '쪽을 늘리고 글을 써요', 'pages.jpg', `<ul class="check"><li><b>새 쪽</b>을 눌러 어디인지 골라요</li><li>쪽을 한 번 더 누르면 <b>한 장 더 · 앞으로 · 뒤로 · 빼기</b>를 할 수 있어요</li><li>무대 아래 <b>이야기 글을 써요</b>를 눌러 한 줄 써요</li></ul><div class="tip">쪽은 10장까지 만들 수 있어요.</div>`),
  shotPage('when', '새로 배워요', '언제 움직일까요?', 'tap.jpg', `<div class="card" style="font-size:32px;line-height:1.6"><b>＋ 언제</b>를 누르면 줄을 하나 더 만들어요.</div>${line(['@tap', 'big', 'spin*1'])}${line(['@meet', 'say:우와!'])}<div class="card" style="font-size:30px;line-height:1.6">책을 읽는 사람이 <b>누르면</b> 움직이고,<br>다른 친구를 <b>만나면</b> 말해요!</div>`),
  missionPage(4),
  { id: 'check', html: () => `${STYLE}
    <section class="pg"><span class="tag y">확인</span><h2>책 보기로 처음부터 넘겨 봐요</h2>
      <ul class="check"><li>쪽마다 친구가 움직여요</li><li>쪽마다 글이 한 줄 있어요</li><li>누르거나 만나면 움직이는 것이 있어요</li><li>처음, 가운데, 끝이 이어져요</li></ul></section>` },
  postPage,
  quizPage,
  endPage(4, '이야기에는 순서가 있어요', [
    [icon('open'), '처음', '어디에서?'], [icon('meet'), '가운데', '무슨 일이?'], [icon('tap'), '끝', '어떻게 됐어요?'],
  ], '친구들이 <b>말</b>을 주고받고, <b>표지</b>도 만들어요.'),
];

runLesson({ pages, quiz: QUIZ });
