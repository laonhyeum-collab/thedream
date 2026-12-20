// 꼬마 그림책 작가 3차시 「한 번 더! 반복」 — 율동 놀이로 반복 → 🔁 블록 · ❄️ 눈 내리기
import { runLesson } from '../../../common/shell.js';
import { STYLE, cover, shotPage, badgePage, quizPage, endPage, icon, ico, line } from '../parts.js';

const pages = [
  cover(3, '한 번 더!<br>반복', '여러 번 하는 걸 짧게 말해요', 'repeat.png'),

  { id: 'clap', html: () => `${STYLE}
    <section class="pg"><span class="tag g">율동 놀이</span><h2>다 같이 해 봐요</h2>
      <div class="row" style="flex:none">
        <div class="col"><div class="card big" style="text-align:center">"박수, 박수, 박수, 박수"<br><span style="color:var(--soft)">길어요…</span></div></div>
        <div class="col"><div class="card big" style="text-align:center">"<b style="color:var(--coral-d)">박수 4번!</b>"<br><span style="color:var(--soft)">짧아요!</span></div></div>
      </div>
      <div class="card say" style="margin-top:24px;text-align:center">같은 걸 여러 번 하는 것 = <b>반복</b></div>
    </section>` },

  { id: 'dance', html: () => `${STYLE}
    <section class="pg"><span class="tag g">율동 놀이</span><h2>카드를 보고 몸으로 해요</h2>
      <div class="pb-list">
        <div class="card" style="display:flex;align-items:center;gap:24px">${line(['repeat*3', 'jump'])}<span class="big">폴짝 · 폴짝 · 폴짝</span></div>
        <div class="card" style="display:flex;align-items:center;gap:24px">${line(['repeat*2', 'wave'])}<span class="big">안녕 · 안녕</span></div>
        <div class="card" style="display:flex;align-items:center;gap:24px">${line(['repeat*4', 'right'])}<span class="big">옆으로 4걸음</span></div>
      </div>
      <div class="tip" style="margin-top:18px">🔁 은 <b>바로 뒤에 있는 블록 하나</b>를 여러 번 해요.</div>
    </section>` },

  badgePage(3, `${ico('repeat')} 반복 블록 뒤에 블록을 하나 넣고 <b>▶ 해 보기</b>를 누르면 🔁 <b>반복 배지</b>!`),

  shotPage('repeat', '앱에서', '🔁 반복 블록', 'repeat.png', `
    <div class="card say">${ico('repeat')} 를 넣고, 바로 뒤에<br>여러 번 할 블록을 넣어요.<br><br>줄에 있는 🔁 를 <b>누르면</b><br>×2 → ×3 → ×4 로 바뀌어요.</div>`),

  { id: 'same', html: () => `${STYLE}
    <section class="pg"><span class="tag y">비교</span><h2>둘은 똑같이 움직여요</h2>
      <div class="pb-list">
        <div class="card">${line(['right', 'right', 'right', 'right'])}<div class="mid" style="margin-top:8px">블록 4개</div></div>
        <div class="card">${line(['repeat*4', 'right'])}<div class="mid" style="margin-top:8px">블록 2개 — <b style="color:var(--coral-d)">짧아졌어요!</b></div></div>
      </div>
      <div class="tip" style="margin-top:20px">💡 진짜 그런지 둘 다 ▶ 해 봐요.</div>
    </section>` },

  shotPage('snow', '새 블록', '❄️ 눈 내리기', 'snow.png', `
    <div class="card say">${ico('snow')} 를 넣으면<br>장면에 <b>눈이 펑펑</b> 내려요.<br><br>눈 오는 날, 주인공은 무얼 할까요?</div>`),

  { id: 'mission', html: () => `${STYLE}
    <section class="pg"><span class="tag y">미션</span><h2>반복 미션</h2>
      <div class="pb-list">
        <div class="card say">⭐ 폴짝 <b>3번</b> 하고 손 흔들기</div>
        <div class="card say">⭐⭐ 🔁 를 써서 장면 <b>끝까지</b> 걸어가기</div>
        <div class="card say">⭐⭐⭐ 눈이 내리면 신나서 폴짝 폴짝 폴짝 폴짝!</div>
      </div>
      <div class="tip" style="margin-top:20px">⏱ 타이머 10분. 다 하면 짝꿍에게 ▶ 보여 주기!</div>
    </section>` },

  quizPage,
  endPage(3, '반복은 짧게!', [
    [icon('repeat'), '반복', '같은 걸 여러 번'],
    ['👉', '바로 뒤 하나', '🔁 뒤 블록 하나만'],
    [icon('snow'), '눈 내리기', '장면에 눈이 펑펑'],
  ], '장면 3개로 <b>처음 · 가운데 · 끝</b> 이야기를 만들어요.'),
];

const QUIZ = [
  { q: '「🔁×3 🦘」 이면 주인공은 몇 번 폴짝 뛸까요?', opts: [[null, '1번'], [null, '3번'], [null, '4번']], a: 1, why: '🔁×3 은 바로 뒤 블록을 3번 해요.' },
  { q: '🔁 는 어떤 블록을 여러 번 할까요?', opts: [[null, '바로 뒤 블록 하나'], [null, '줄에 있는 모든 블록'], [null, '바로 앞 블록']], a: 0, why: '🔁 바로 뒤에 있는 블록 하나만 여러 번 해요.' },
  { q: '🔁 횟수를 바꾸려면?', opts: [[null, '🗑 다 지우기'], [null, '배경을 바꿔요'], [null, '줄에 있는 🔁 를 눌러요']], a: 2, why: '누를 때마다 ×2 → ×3 → ×4 로 바뀌어요.' },
];

runLesson({ pages, quiz: QUIZ });
