// 꼬마 그림책 작가 5차시 「말하고, 소리 내고, 표지」 — 말하기 · 신호로 주고받기 · 소리와 날씨 · 표지 꾸미기
import { runLesson } from '../../../common/shell.js';
import QUIZ from './quiz.js';
import { STYLE, cover, shotPage, missionPage, postPage, quizPage, endPage, icon, ico, line } from '../parts.js';

const pages = [
  cover(5, '말하고,<br>소리 내고, 표지', '내 그림책이 거의 다 되었어요', 'signal.jpg'),
  { id: 'play', html: () => `${STYLE}
    <section class="pg"><span class="tag g">몸으로 먼저</span><h2>신호를 받으면 말해요</h2>
      <div class="pb-list"><div class="card">두 사람이 짝이 돼요. 한 사람이 "안녕!" 하고 <b>손을 번쩍</b> 들어요.</div><div class="card">손을 본 짝꿍이 "반가워!" 하고 대답해요.</div><div class="card">손을 드는 것이 바로 <b>신호</b>예요!</div></div></section>` },
  shotPage('signal', '새 블록', '신호로 말을 주고받아요', 'signal.jpg', `<div class="card" style="font-size:30px">토토 ${line(['say:같이 놀자!', 'send:빨강'])}</div><div class="card" style="font-size:30px">나나 ${line(['@got0', 'say:좋아!'])}</div><div class="card" style="font-size:30px;line-height:1.6">토토가 말하고 <b>빨강 신호</b>를 보내면, 같은 색 신호를 기다리던 친구가 대답해요.</div>`),
  shotPage('sound', '새 블록', '소리 · 날씨 · 표정', 'sound.jpg', `<div class="card" style="font-size:32px;line-height:1.8">${ico('sound')} 딩동, 뿅, 쿵, 짝짝짝…<br>${ico('sky')} 눈, 비, 꽃잎, 별<br>${ico('mood')} 웃어요, 신나요, 속상해요</div><div class="card" style="font-size:30px;line-height:1.6">깜짝 놀랄 때는 어떤 소리가 어울릴까요?</div>`),
  shotPage('cover', '표지', '표지를 꾸며요', 'cover.jpg', `<ul class="check"><li>쪽 맨 앞의 <b>표지</b>를 눌러요</li><li>친구와 물건을 <b>3개</b> 놓아요</li><li><b>제목과 별명 쓰기</b>를 눌러 제목, 별명, 색을 정해요</li></ul><div class="tip">작가 이름은 진짜 이름 말고 <b>별명</b>으로 써요.</div>`),
  missionPage(5),
  { id: 'read', html: () => `${STYLE}
    <section class="pg"><span class="tag g">짝꿍과</span><h2>책 보기로 바꿔 읽어요</h2>
      <div class="pb-list"><div class="card">위에서 <b>책 보기</b>를 눌러요. 「읽어 주기」를 누르면 글을 읽어 줘요.</div><div class="card">짝꿍과 기기를 바꿔서 처음부터 끝까지 넘겨 봐요.</div><div class="card">다 보면 <b>칭찬 한 가지</b>! "이 장면이 재밌어!"</div></div>
      <div class="tip">타이머 5분. 고칠 곳이 보이면 그 쪽으로 가서 고쳐요.</div></section>` },
  postPage,
  quizPage,
  endPage(5, '내 그림책이 말을 해요', [
    [icon('say'), '말하기', '말풍선이 나와요'], [icon('send'), '신호', '같은 색을 기다려요'], [icon('sound'), '소리', '딩동! 쿵!'],
  ], '선생님께 내고, <b>출판 기념회</b>를 해요!'),
];

runLesson({ pages, quiz: QUIZ });
