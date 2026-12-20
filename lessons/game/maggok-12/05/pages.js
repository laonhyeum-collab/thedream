// 꼬마 그림책 작가 5차시 「말하고, 소리 내고, 표지」 — 💬 말하기 · 🔔 소리 · 📕 표지 · 📖 책 보기
import { runLesson } from '../../../common/shell.js';
import { STYLE, cover, shotPage, badgePage, quizPage, endPage, icon, ico, line } from '../parts.js';

const pages = [
  cover(5, '말하고, 소리 내고,<br>표지', '내 그림책이 거의 다 되었어요', 'talk.png'),

  badgePage(5, `${ico('say')} 말하기와 ${ico('ding')} 소리를 넣고, 표지에 <b>제목</b>을 쓰면 💬 <b>목소리 배지</b>!`),

  shotPage('say', '새 블록', '💬 말하기', 'say.png', `
    <div class="card say">${ico('say')} 를 넣으면 <b>뭐라고 말할까요?</b> 창이 떠요.<br><br>아래 말을 <b>골라도</b> 되고<br>직접 <b>써도</b> 돼요.</div>
    <div class="tip">💡 줄에 있는 💬 를 누르면 다시 고칠 수 있어요.</div>`),

  shotPage('ding', '새 블록', '🔔 소리', 'talk.png', `
    <div class="card say">${ico('ding')} 를 넣으면 <b>딩동♪</b> 소리가 나요.<br><br>깜짝 놀랄 때, 좋은 일이 생길 때<br>넣어 보세요!</div>
    ${line(['left', 'left', 'say', 'ding'])}`),

  shotPage('cover', '표지', '📕 표지 만들기', 'cover.png', `
    <div class="card say">위에서 <b>📕 표지</b>를 눌러요.<br><br>① 그림책 <b>제목</b><br>② 작가 <b>별명</b><br>③ 표지 <b>색</b></div>
    <div class="tip">🙅 작가 이름은 <b>진짜 이름 말고 별명</b>으로 써요.</div>`),

  { id: 'read', html: () => `${STYLE}
    <section class="pg"><span class="tag y">짝꿍과</span><h2>📖 책 보기로 바꿔 읽어요</h2>
      <div class="pb-list">
        <div class="card say">① 위에서 <b>📖 책 보기</b>를 눌러요</div>
        <div class="card say">② 짝꿍과 기기를 <b>바꿔서</b> 처음부터 끝까지 넘겨 봐요</div>
        <div class="card say">③ 다 보면 <b>칭찬 한 가지</b>! "이 장면이 재밌어!"</div>
      </div>
      <div class="tip" style="margin-top:20px">⏱ 타이머 5분. 고칠 곳이 보이면 그 장면으로 가서 고쳐요.</div>
    </section>` },

  quizPage,
  endPage(5, '내 그림책이 말을 해요', [
    [icon('say'), '말하기', '말풍선이 나와요'],
    [icon('ding'), '소리', '딩동♪'],
    ['📕', '표지', '제목 · 별명 · 색'],
  ], '선생님께 내고, <b>출판 기념회</b>를 해요!'),
];

const QUIZ = [
  { q: '주인공이 말을 하게 하는 블록은?', opts: [[null, '💬 말하기'], [null, '🔔 소리'], [null, '❄️ 눈 내리기']], a: 0, why: '💬 를 넣으면 말풍선이 나와요.' },
  { q: '표지에 작가 이름은 어떻게 써요?', opts: [[null, '진짜 이름'], [null, '별명'], [null, '안 써요']], a: 1, why: '내 진짜 이름 대신 별명으로 써요.' },
  { q: '내 그림책을 처음부터 넘겨 보려면?', opts: [[null, '🗑 다 지우기'], [null, '🧑 주인공'], [null, '📖 책 보기']], a: 2, why: '📖 책 보기에서 한 장씩 넘겨 봐요.' },
];

runLesson({ pages, quiz: QUIZ });
