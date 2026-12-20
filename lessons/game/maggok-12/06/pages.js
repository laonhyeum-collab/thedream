// 꼬마 그림책 작가 6차시 「출판 기념회」 — 마지막 확인 → 📮 출판하기 → 선생님 통과 → TV 우리 반 책장
import { runLesson } from '../../../common/shell.js';
import { STYLE, cover, shotPage, badgePage, liveApp, quizPage, endPage, badgeRow, badgeIcon } from '../parts.js';

const pages = [
  cover(6, '출판 기념회', '내 그림책을 우리 반 책장에!', 'shelf.png'),

  { id: 'check', html: () => `${STYLE}
    <section class="pg"><span class="tag g">마지막 확인</span><h2>내기 전에 확인해요</h2>
      <ul class="check">
        <li>🧑 주인공을 완성했어요</li>
        <li>① ② ③ 장면에 모두 ✔ 가 있어요</li>
        <li>📕 표지에 제목과 별명을 썼어요</li>
        <li>📖 책 보기로 끝까지 넘겨 봤어요</li>
      </ul>
    </section>` },

  badgePage(6, '<b>📮 출판하기</b>에서 선생님께 내면 🏅 <b>작가 배지</b>!'),

  shotPage('login', '출판하기', '우리 반 아이디로 들어가요', 'login.png', `
    <div class="card say">위에서 <b>📮 출판하기</b>를 눌러요.<br><br>선생님이 알려 준<br><b>아이디(번호)</b>와 <b>비밀번호</b>를 써요.</div>
    <div class="tip">🙋 비밀번호를 모르면 손을 들어요.</div>`),

  shotPage('send', '출판하기', '📮 선생님께 내기', 'send.png', `
    <div class="card say"><b>📮 선생님께 내기</b>를 누르면 끝!<br><br>🏅 <b>작가 배지</b>를 받아요.</div>`),

  shotPage('wait', '출판하기', '선생님이 보고 있어요', 'wait.png', `
    <div class="card say">⏳ 선생님이 보고 있어요<br>✅ 통과! → 우리 반 책장에 꽂혀요<br>↩️ 다시 고쳐서 내 주세요 → 고치고 <b>🔄 다시 내기</b></div>`),

  liveApp('🎉 우리 반 책장', '../../../../games/picture-book/shelf.html', '책을 누르면 열려요 · 쪽 넘기기: 아래 버튼'),

  { id: 'party', html: () => `${STYLE}
    <section class="pg"><span class="tag y">출판 기념회</span><h2>작가님, 책을 소개해 주세요!</h2>
      <div class="row" style="flex:none">
        <div class="col"><div class="card say">🎤 <b>작가</b><br>① 내 책 <b>제목</b>은 ○○예요<br>② 내 주인공은 ○○를 해요<br>③ 제일 좋은 장면은 ○○예요</div></div>
        <div class="col"><div class="card say">👏 <b>친구들</b><br>다 들으면 박수!<br>그리고 <b>칭찬 한 가지</b><br>"○○ 장면이 재밌었어!"</div></div>
      </div>
    </section>` },

  { id: 'all', html: () => `${STYLE}
    <section class="pg" style="text-align:center"><span class="tag" style="align-self:center">축하해요</span><h2>이제 우리는 진짜 그림책 작가!</h2>
      ${badgeRow(7)}
      <div class="card say" style="margin-top:28px">명령 · 주인공 · 반복 · 이야기 · 목소리 · 작가<br>배지 <b>6개</b>를 다 모았어요! ${badgeIcon('author').replace('<svg', '<svg style="width:56px;height:56px;vertical-align:middle"')}</div>
    </section>` },

  quizPage,
  endPage(6, '6번 동안 배운 것', [
    ['🤖', '명령', '순서대로 움직여요'],
    ['🔁', '반복', '여러 번을 짧게'],
    ['📖', '이야기', '처음 · 가운데 · 끝'],
    ['📮', '출판', '선생님께 내요'],
  ], ''),
];

const QUIZ = [
  { q: '그림책을 선생님께 내는 곳은?', opts: [[null, '📮 출판하기'], [null, '📕 표지'], [null, '① 처음']], a: 0, why: '📮 출판하기에서 선생님께 내요.' },
  { q: '「↩️ 다시 고쳐서 내 주세요」가 나오면?', opts: [[null, '그만해요'], [null, '고치고 🔄 다시 내기'], [null, '새 책을 만들어요']], a: 1, why: '고친 다음 다시 내면 돼요.' },
  { q: '친구 책을 보고 먼저 할 말은?', opts: [[null, '"이상해"'], [null, '"내 게 더 좋아"'], [null, '"이 장면이 재밌어!"']], a: 2, why: '친구 책은 칭찬부터!' },
];

runLesson({ pages, quiz: QUIZ });
