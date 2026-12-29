// 「꼬마 그림책 작가」 6차시가 함께 쓰는 쪽 조각 (표지 · 약속 · 앱 열기 · 앱 띄우기 · 오늘의 배지 · 마무리)
// 블록 그림과 미션은 그림책 앱의 것을 그대로 불러와요(앱을 고치면 교안도 같이 바뀌어요).
import { IMG, appUrl, drawQrs } from '../../common/shell.js';
import { badgeIcon } from '../../../games/picture-book/js/art.js';
import { ic } from '../../../games/picture-book/js/icons.js';
import { BLOCK, WHEN } from '../../../games/picture-book/js/blocks.js';
import { LESSONS } from '../../../games/picture-book/js/book-logic.js';

export { badgeIcon };
export const icon = (id) => (BLOCK[id] ? `<span class="pb-b g-${BLOCK[id].g}">${ic(id)}</span>` : `<span class="pb-b g-when">${ic(id)}</span>`);
const BADGES = [
  ['cmd', '명령 배지', 1], ['hero', '주인공 배지', 2], ['loop', '반복 배지', 3],
  ['story', '이야기 배지', 4], ['voice', '목소리 배지', 5], ['author', '작가 배지', 6],
];
export const STYLE = `<style>
  .pb-list { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 26px; min-height: 0; }
  .pb-list > .card { font-size: 36px; line-height: 1.5; padding: 26px 34px; }
  .pb-list > .card .pb-line { margin-top: 10px; }
  .pb-mid { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 30px; }
  .pb-ico svg { width: 1.6em; height: 1.6em; vertical-align: -0.45em; }
  .pb-bdgs { display: flex; gap: 18px; justify-content: center; flex-wrap: wrap; }
  .pb-bdg { width: 210px; text-align: center; background: #fff; border: 3px solid var(--line); border-radius: 26px; padding: 16px 10px; }
  .pb-bdg svg { width: 116px; height: 116px; display: block; margin: 0 auto 6px; }
  .pb-bdg b { font-size: 26px; display: block; } .pb-bdg span { font-size: 20px; color: var(--soft); }
  .pb-bdg.on { border-color: var(--yellow); background: var(--yellow-l); box-shadow: 0 6px 0 #f0c35a; }
  .pb-bdg.off { opacity: .45; filter: grayscale(1); }
  .pb-cards { display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; flex: 1; align-content: center; }
  .pb-cards .card { text-align: center; padding: 40px 12px; }
  .pb-cards svg { width: 180px; height: 180px; display: block; margin: 0 auto 8px; }
  .pb-cards b { font-size: 40px; display: block; } .pb-cards span { font-size: 26px; color: var(--soft); }
  .pb-tiles { display: grid; grid-template-columns: repeat(7, 1fr); gap: 10px; margin: 8px 0 4px; }
  .pb-tiles i { aspect-ratio: 1; border-radius: 18px; background: #fff; border: 3px dashed #e6c9a6; display: grid; place-items: center; font-style: normal; font-size: 46px; }
  .pb-tiles i.me { background: #ffe3d6; border-style: solid; border-color: var(--coral); }
  .pb-tiles i.goal { background: var(--yellow-l); border-style: solid; border-color: var(--yellow); }
  .pb-tiles svg { width: 74%; height: auto; }
  .pb-line { display: flex; gap: 12px; flex-wrap: wrap; align-items: center; background: #fff1dc; border: 3px dashed #e9cfa8; border-radius: 22px; padding: 14px 18px; }
  .pb-b { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-width: 76px; height: 72px; padding: 0 12px; border: 4px solid #4a3426; border-radius: 18px; background: var(--g); color: #fff; font-size: 30px; font-weight: 400; vertical-align: middle; }
  .pb-b svg { width: 42px; height: 42px; } .pb-b i { font-style: normal; background: #fff; color: #4a3426; border-radius: 10px; padding: 2px 12px; }
  .g-move { --g: #4e8f45; } .g-look { --g: #d45f7e; } .g-talk { --g: #d87423; } .g-flow { --g: #b7812a; } .g-when { --g: #c98a1b; }
  .pb-when { display: inline-flex; align-items: center; gap: 10px; height: 72px; padding: 0 18px; border: 4px solid #4a3426; border-radius: 18px; background: #ffe7a3; font-size: 28px; } .pb-when svg { width: 38px; height: 38px; }
  .pb-ico .pb-b { min-width: 0; height: 1.7em; padding: 0 .3em; border-width: 3px; border-radius: .4em; } .pb-ico .pb-b svg { width: 1.2em; height: 1.2em; vertical-align: 0; }
  .em .pb-b { color: #fff !important; height: 104px; min-width: 120px; border-width: 4px; border-radius: 24px; } .em .pb-b svg { width: 64px; height: 64px; }
  .pb-list > .card.pb-duo { display: flex; align-items: center; gap: 28px; padding: 18px 30px; } .pb-duo .pb-line { margin: 0 !important; flex: 1; } .pb-duo > span { min-width: 120px; }
  .pb-goals { list-style: none; margin: 0; padding: 0; flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 26px; } .pb-goals li { display: flex; align-items: center; gap: 28px; background: #fff; border: 4px solid var(--line); border-radius: 28px; padding: 26px 34px; font-size: 40px; line-height: 1.4; } .pb-goals b { flex: none; width: 76px; height: 76px; border-radius: 50%; background: var(--yellow-l); display: grid; place-items: center; font-size: 40px; }
  .pb-three { display: grid; grid-template-columns: repeat(3, 1fr); gap: 22px; flex: 1; min-height: 0; }
  .pb-three .card { display: flex; flex-direction: column; gap: 10px; padding: 16px; }
  .pb-three img { width: 100%; border-radius: 16px; }
  .pb-three b { font-size: 30px; } .pb-three span { font-size: 24px; color: var(--soft); line-height: 1.45; }
</style>`;
export const ico = (id) => `<span class="pb-ico">${icon(id)}</span>`;
// 블록 줄: 'right*3' 은 3칸, 'say:안녕!' 은 말, '@tap' 은 언제
export const line = (ids) => `<div class="pb-line">${ids.map((x) => {
  if (x[0] === '@') return `<span class="pb-when">${ic(x.startsWith('@got') ? 'got' : x.slice(1))}${WHEN[x.slice(1)].name}</span>`;
  const [, id, sep, v] = /^(\w+)([*:]?)(.*)$/.exec(x); return `<span class="pb-b g-${BLOCK[id].g}">${ic(id)}${sep ? `<i>${v}</i>` : ''}</span>`;
}).join('')}</div>`;
// 앱에 있는 오늘의 미션 3개
export const missionPage = (n, tip = '') => ({ id: 'mission', html: () => `${STYLE}
  <section class="pg"><span class="tag y">만들기 시간</span><h2>오늘의 미션 3개</h2>
    <ol class="pb-goals">${LESSONS[n - 1].goals.map(([t], i) => `<li><b>${i + 1}</b>${t}</li>`).join('')}</ol>
    <div class="tip">앱 위쪽의 「미션」을 누르면 무엇을 했는지 볼 수 있어요. 3개를 모두 하면 배지를 받아요! ${tip}</div></section>` });

export const cover = (n, title, sub, img) => ({ id: 'cover', html: () => `${STYLE}
  <section class="pg"><div class="row" style="align-items:center">
    <div class="col" style="flex:1;justify-content:center">
      <span class="tag">꼬마 그림책 작가 · ${n}차시</span>
      <h1 style="font-size:84px;margin:18px 0 10px;line-height:1.15">${title}</h1>
      <div class="big" style="color:var(--coral-d);font-weight:800">${sub}</div>
      <div class="mid" style="color:var(--soft);margin-top:14px">1~2학년 · 겨울방학 특강</div>
    </div>
    <div class="shotbox" style="flex:1"><img class="shot" src="${IMG(img)}" alt=""></div>
  </div></section>` });

export const promise = { id: 'promise', html: () => `
  <section class="pg"><span class="tag g">시작하기 전에</span><h2>우리 반 출판사 약속</h2>
    <div class="promise">
      <div class="card"><div class="em">🔔</div><b>종이 울리면 멈춤</b><span>손은 무릎, 눈은 화면</span></div>
      <div class="card"><div class="em">👏</div><b>친구 책은 칭찬부터</b><span>"이거 재밌다!" 먼저 말해요</span></div>
      <div class="card"><div class="em">🙋</div><b>막히면 짝꿍에게 먼저</b><span>그래도 어려우면 손 들기</span></div>
    </div></section>` };

// 배지 6개. today: 오늘 받을 배지 차시 번호
export const badgeRow = (today) => `<div class="pb-bdgs">${BADGES.map(([id, name, n]) =>
  `<div class="pb-bdg${n === today || today > 6 ? ' on' : n > today ? ' off' : ''}">${badgeIcon(id)}<b>${name}</b><span>${n}차시</span></div>`).join('')}</div>`;
export const badgePage = (n, how) => ({ id: 'badge', html: () => `${STYLE}
  <section class="pg"><span class="tag y">오늘의 배지</span><h2>오늘은 이 배지를 받아요!</h2>
    <div class="pb-mid">${badgeRow(n)}
    <div class="card say" style="text-align:center;font-size:36px">${how}</div></div></section>` });

export const openApp = (steps, tip) => ({ id: 'open', onShow: (root) => drawQrs(root), html: (m) => `${STYLE}
  <section class="pg"><span class="tag">준비</span><h2>그림책 앱을 열어요</h2>
    <div class="row">
      <div class="col">
        <ul class="check">${steps.map((s) => `<li>${s}</li>`).join('')}</ul>
        ${tip ? `<div class="tip">${tip}</div>` : ''}
      </div>
      <div class="col card getcard">
        <b class="big">꼬마 그림책 작가</b>
        <div class="qr" data-qr="${appUrl(m)}"></div>
        <div class="url">${appUrl(m).replace(/^https?:\/\//, '').replace(/\?.*$/, '')}</div>
      </div>
    </div></section>` });

export const liveApp = (title, path, note) => ({ id: 'live', keys: true, html: (m) => `
  <section class="pg"><span class="tag g">선생님과 같이</span><h2>${title}</h2>
    <iframe class="appframe" src="${appUrl(m, path)}" title="꼬마 그림책 작가 앱"></iframe>
    <div class="hint">${note || '이 쪽에서는 쪽 넘기기: 아래 버튼 또는 PageUp/PageDown'}</div></section>` });

export const shotPage = (id, tag, title, img, body, opt = {}) => ({ id, html: () => `${STYLE}
  <section class="pg"><span class="tag${opt.g ? ' g' : ''}">${tag}</span><h2>${title}</h2>
    <div class="row">
      <div class="col" style="justify-content:center">${body}</div>
      <div class="shotbox"><img class="shot" src="${IMG(img)}" alt=""></div>
    </div></section>` });

// 퀴즈 앞: 산타 마을 우체국으로 가요. 말은 선생님이 하고, 화면은 어디를 누르는지만 보여요
const POST = new URL('./img/post.jpg', import.meta.url).href;
export const postPage = { id: 'post', html: () => `
  <section class="pg" style="align-items:center"><h2 style="font-size:60px;margin:0 0 16px">산타 마을 <b style="color:var(--coral-d)">우체국</b>으로 가요</h2>
    <img src="${POST}" alt="산타 마을 화면. 아래 노란 「우체국으로 가기」 단추에 빨간 동그라미" style="flex:1;min-height:0;max-width:100%;object-fit:contain;border-radius:24px"></section>` };

export const quizPage = { id: 'quiz', html: () => `<section class="pg"><span class="tag g">퀴즈</span><div id="quiz" class="quiz"></div></section>` };

export const endPage = (n, title, cards, next) => ({ id: 'end', html: () => `${STYLE}
  <section class="pg"><span class="tag">오늘 배운 것</span><h2>${title}</h2>
    <div class="wrap4" style="grid-template-columns:repeat(${cards.length},1fr)">${cards.map(([ic, b, s]) => `<div class="card"><div class="em">${ic}</div><b>${b}</b><span>${s}</span></div>`).join('')}</div>
    <div class="card" style="margin-top:24px;display:flex;align-items:center;gap:24px">
      <span class="big"><b>오늘 내 실력은?</b></span><span class="stars5" id="stars5">☆☆☆☆☆</span>
    </div>
    ${next ? `<div class="next">⏭ 다음 시간: ${next}</div>` : ''}
  </section>` });
