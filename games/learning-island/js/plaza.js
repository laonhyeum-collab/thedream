// 광장 세 곳: 📋 오늘의 수업 · 🏆 오늘의 시상대 · 🥠 포춘쿠키 가게 (게임 월드 광장에서 누르면 창 안에서 열려요)
import { CLASS_CONFIG } from '../../entry-playground/js/config.js';
import { loadBank, NO_QUESTIONS } from './bank.js';
import { showCard } from './card.js';
import { whoAmI, getPodium, getStars, addStars, cookieCount, crackCookie, dailyCookie } from './progress.js';
import { backToPlaza } from './hud.js';
import { GATES, pickShow, boardLines, top3 } from './plaza-logic.js';
import { WINTER } from '../../entry-playground/js/winter.js';
import { cloudReady } from './cloud.js';
// 겨울(12~2월)에는 ‘눈송이 쿠키’
const CK = WINTER ? { icon: '❄️', name: '눈송이 쿠키' } : { icon: '🥠', name: '포춘쿠키' };
const ckTab = document.querySelector('[data-show="cookie"]'); if (ckTab) ckTab.textContent = `${CK.icon} ${CK.name} 가게`;

const $ = (s) => document.querySelector(s);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const who = whoAmI(location.search, CLASS_CONFIG.classCode);
await cloudReady(who);   // ☁ 계정의 별·기록을 먼저 받아요(어느 기기에서도 같게)
const view = $('#view');
let bank = [], bankLoaded = false;
let show = pickShow(location.search);

function list(title, items, empty) {
  const box = el('div', 'plist'); box.append(el('h3', '', title));
  if (!items.length) box.append(el('p', 'muted', empty));
  for (const t of items) box.append(el('p', '', t));
  return box;
}
function paintBoard() {
  const b = boardLines(bank);
  view.append(el('h2', '', '📋 오늘의 수업'));
  view.append(list('오늘 배우는 것', b.topics, bankLoaded ? `📭 ${NO_QUESTIONS}` : '문제를 불러오는 중이에요…'));
  // 이 반 과목 문제가 없으면 레이스·탐험도 못 해요 → 열린 게이트 없음
  const none = bankLoaded && !b.topics.length;
  view.append(list('열린 게이트', none ? [] : b.open, '🔒 오늘은 문제가 없어서 게이트가 쉬어요'));
  view.append(list('곧 열려요', b.soon, ''));
}
function paintPodium() {
  view.append(el('h2', '', '🏆 오늘의 시상대'));
  const cname = (new URLSearchParams(location.search).get('cname') || '').slice(0, 20);
  view.append(el('p', 'muted', `우리 반(${cname || who.cls}) 오늘 기록만 보여요`));
  for (const g of GATES.filter((x) => x.open)) {
    const t = top3(getPodium(who, g.id));
    view.append(list(`${g.icon} ${g.name}`, t.map((r) => `${r.medal} ${r.name} · ${r.total}문제 중 ${r.right}개`), '아직 기록이 없어요. 첫 번째 주인공이 되어 봐요!'));
  }
  view.append(el('p', '', `내가 모은 별 ★ ${getStars(who)}`));
}
function paintCookie() {
  const got = dailyCookie(who);
  view.append(el('h2', '', `${CK.icon} ${CK.name} 가게 · ${cookieCount(who)}개`));
  if (got) view.append(el('p', '', '오늘의 쿠키 1개를 받았어요! 날마다 1개씩 줘요'));
  if (!cookieCount(who)) { view.append(el('p', 'muted', '내일 오면 또 1개를 줘요! 지식 레이스나 보물 탐험을 한 판 끝내면 오늘도 더 받아요')); return; }
  const b = el('button', 'btn cookie-btn', '톡! 깨 보기'); b.type = 'button';
  b.onclick = () => {
    const c = crackCookie(who, bank);
    const slip = el('div', 'slip');
    if (!c) slip.textContent = '쿠키가 없어요';
    else if (c.kind === 'bonus') {
      slip.append(el('p', '', '보너스 문제! 맞히면 ★ +1'));
      const box = el('div', 'mini'); slip.append(box);
      showCard(box, c.q, { no: '보너스', onAnswer: ({ right }) => { if (right) addStars(who, 1); slip.append(el('p', 'muted', right ? '★ +1 받았어요!' : '다음에 또 도전해요!')); } });
    } else slip.textContent = c.text;
    view.replaceChildren(el('h2', '', `${CK.icon} ${CK.name}가 깨졌어요! (남은 쿠키 ${cookieCount(who)}개)`), slip);
    if (cookieCount(who)) { const more = el('button', 'btn out', '하나 더'); more.type = 'button'; more.onclick = paint; view.append(more); }
  };
  view.append(b);
}
function paint() {
  view.replaceChildren();
  document.querySelectorAll('[data-show]').forEach((b) => b.setAttribute('aria-current', b.dataset.show === show ? 'page' : 'false'));
  ({ board: paintBoard, podium: paintPodium, cookie: paintCookie })[show]();
}
document.querySelectorAll('[data-show]').forEach((b) => { b.onclick = () => { show = b.dataset.show; paint(); }; });
$('#home').onclick = backToPlaza;
paint();
loadBank().then((b) => { bank = b; bankLoaded = true; if (show === 'board') paint(); });
