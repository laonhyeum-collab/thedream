// 꼬마 그림책 작가 6차시 「출판 기념회」 — 고치기 → 출판하기 → 우리 반 책장 → 낭독회와 칭찬
import { runLesson } from '../../../common/shell.js';
import QUIZ from './quiz.js';
import { STYLE, cover, shotPage, missionPage, badgeRow, liveApp, postPage, quizPage, endPage, icon } from '../parts.js';

const pages = [
  cover(6, '출판 기념회', '내 그림책을 우리 반 책장에!', 'shelf.jpg'),
  { id: 'check', html: () => `${STYLE}
    <section class="pg"><span class="tag y">마지막 확인</span><h2>내기 전에 고칠 곳을 찾아요</h2>
      <ul class="check"><li>책 보기로 <b>끝까지</b> 넘겨 봤어요</li><li>쪽마다 친구가 있고 글이 있어요</li><li>너무 빠르거나 겹치는 말은 <b>기다리기</b>를 넣었어요</li><li>표지에 제목과 별명을 썼어요</li></ul></section>` },
  shotPage('send', '출판하기', '선생님께 내기', 'send.jpg', `<ul class="check"><li>위에서 <b>출판하기</b>를 눌러요</li><li><b>선생님께 내기</b>를 눌러요</li><li>빠진 것이 있으면 무엇인지 알려 줘요</li></ul><div class="tip">선생님이 통과시키면 우리 반 책장에 꽂혀요. 「다시 고쳐서 내 주세요」가 나오면 고치고 다시 내요.</div>`),
  missionPage(6),
  liveApp('우리 반 책장', '../../../../games/picture-book/shelf.html', '책을 누르면 열려요 · 쪽 넘기기: 아래 버튼'),
  { id: 'party', html: () => `${STYLE}
    <section class="pg"><span class="tag g">낭독회</span><h2>작가님, 책을 소개해 주세요!</h2>
      <div class="row"><div class="col card" style="font-size:36px;line-height:1.8"><div><b>작가</b><br>내 책 제목은 ○○예요<br>내 주인공은 ○○를 해요<br>제일 좋은 장면은 ○○예요</div></div>
      <div class="col card" style="font-size:36px;line-height:1.8"><div><b>친구들</b><br>다 들으면 박수!<br>그리고 칭찬 한 가지<br>"○○ 장면이 재밌었어!"</div></div></div></section>` },
  shotPage('praise', '친구 책 읽기', '읽고 나서 칭찬해요', 'praise.jpg', `<ul class="check"><li><b>출판하기</b> 아래 우리 반 책장에서 친구 책을 골라요</li><li>끝까지 읽고 칭찬 한마디를 골라요</li><li>작가 친구에게 <b>큰 소리로</b> 말해 줘요</li></ul>`),
  { id: 'all', html: () => `${STYLE}
    <section class="pg"><span class="tag y">축하해요</span><h2>이제 우리는 진짜 그림책 작가!</h2><div class="pb-mid">${badgeRow(7)}</div></section>` },
  postPage,
  quizPage,
  endPage(6, '6번 동안 배운 것', [
    [icon('right'), '명령', '순서대로 움직여요'], [icon('repeat'), '반복', '여러 번을 짧게'], [icon('open'), '이야기', '처음 · 가운데 · 끝'], [icon('send'), '신호', '주고받으며 함께'],
  ], ''),
];

runLesson({ pages, quiz: QUIZ });
