// 꼬마 그림책 작가 3차시 「한 번 더! 반복」 — 율동 놀이로 반복 → 반복 블록 → 「처음부터 계속」 → 여럿이 함께
import { runLesson } from '../../../common/shell.js';
import QUIZ from './quiz.js';
import { STYLE, cover, shotPage, missionPage, postPage, quizPage, endPage, icon, ico, line } from '../parts.js';

const pages = [
  cover(3, '한 번 더! 반복', '여러 번 하는 걸 짧게 말해요', 'forever.jpg'),
  { id: 'clap', html: () => `${STYLE}
    <section class="pg"><span class="tag g">율동 놀이</span><h2>다 같이 해 봐요</h2>
      <div class="pb-list"><div class="card">"박수, 박수, 박수, 박수" <b>길어요…</b></div><div class="card">"<b>박수 4번!</b>" 짧아요!</div></div>
      <div class="tip">같은 걸 여러 번 하는 것을 <b>반복</b>이라고 해요.</div></section>` },
  { id: 'dance', html: () => `${STYLE}
    <section class="pg"><span class="tag g">율동 놀이</span><h2>블록을 보고 몸으로 해요</h2>
      <div class="pb-list"><div class="card pb-duo">${line(['repeat*3', 'spin*1'])}빙글 · 빙글 · 빙글</div><div class="card pb-duo">${line(['repeat*2', 'wave'])}인사 · 인사</div><div class="card pb-duo">${line(['repeat*4', 'jump*1', 'wave'])}폴짝 네 번, 인사 한 번</div></div></section>` },
  shotPage('repeat', '앱에서', '반복 블록', 'repeat.jpg', `<div class="card" style="font-size:34px;line-height:1.7">${ico('repeat')} 를 넣고, <b>바로 뒤에</b> 여러 번 할 블록을 넣어요.</div>${line(['repeat*3', 'jump*1'])}<div class="card" style="font-size:32px;line-height:1.6">줄에 있는 ${ico('repeat')} 를 누르면 몇 번 할지 바꿔요.</div>`),
  shotPage('forever', '새 블록', '처음부터 계속', 'forever.jpg', `<div class="card" style="font-size:34px;line-height:1.7">${ico('forever')} 를 줄 <b>맨 끝</b>에 넣으면 멈추지 않고 계속 해요.</div>${line(['spin*1', 'forever'])}<div class="card" style="font-size:32px;line-height:1.6">해는 빙글빙글, 친구들은 덩실덩실!<br>무엇이 계속 움직이면 좋을까요?</div>`),
  { id: 'together', html: () => `${STYLE}
    <section class="pg"><span class="tag">함께 움직이기</span><h2>친구마다 줄이 따로 있어요</h2>
      <div class="pb-list"><div class="card pb-duo"><span>토토</span>${line(['right*3', 'jump*1'])}</div><div class="card pb-duo"><span>곰곰</span>${line(['repeat*3', 'spin*1'])}</div><div class="card pb-duo"><span>별</span>${line(['dance*2', 'forever'])}</div></div>
      <div class="tip">해 보기를 누르면 <b>모두 한꺼번에</b> 시작해요.</div></section>` },
  missionPage(3),
  postPage,
  quizPage,
  endPage(3, '반복은 짧게!', [
    [icon('repeat'), '반복', '바로 뒤 블록 하나를 여러 번'], [icon('forever'), '처음부터 계속', '멈추지 않아요'], [icon('dance'), '함께', '친구마다 줄이 따로'],
  ], '쪽을 늘려 <b>처음 · 가운데 · 끝</b> 이야기를 만들어요.'),
];

runLesson({ pages, quiz: QUIZ });
