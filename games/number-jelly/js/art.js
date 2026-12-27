// 숫자 콩콩이 — 젤리 캐릭터 그림 (이 앱에서 새로 그린 입체 그림 + 숫자표)
import { FLAVORS, flavorOf, starsOf } from './rules.js';

const INK = '#3b2418';
// 입체 젤리 사진: img/j0~j4.webp (맛 순서) · joy 신남 · sad 시무룩. 다시 그리기: tools/draw.mjs
const pic = (f, mood = '') => `<image href="./img/j${f}${mood}.webp" x="0" y="0" width="100" height="110"/>`;

// jelly(n) — 숫자 젤리, jelly(null, {flavor}) — 숫자를 모르는 젤리(?)
export function jelly(n, { flavor, size = 80, hidden = false, cls = '', mood = '' } = {}) {
  const f = n != null ? flavorOf(n) : flavor;
  const c = FLAVORS[f];
  const showNum = n != null && !hidden;
  const badge = showNum
    ? `<rect x="31" y="65" width="38" height="24" rx="10" fill="#fff" stroke="${c.dark}" stroke-width="2.4"/>
       <text x="50" y="82.5" text-anchor="middle" font-family="Jua, 'Noto Sans KR', sans-serif" font-size="17" fill="${INK}">${n}</text>
       <text x="50" y="108" text-anchor="middle" font-size="11" fill="#f2a900" stroke="#b07800" stroke-width=".6">${'★'.repeat(starsOf(n))}</text>`
    : `<rect x="36" y="65" width="28" height="23" rx="10" fill="#fff" stroke="${c.dark}" stroke-width="2.4" opacity=".95"/>
       <text x="50" y="82" text-anchor="middle" font-family="Jua, 'Noto Sans KR', sans-serif" font-size="17" fill="${c.dark}">?</text>`;
  return `<svg class="jelly ${cls}" viewBox="0 0 100 110" width="${size}" height="${size * 1.1}" role="img" aria-label="${c.name} 콩콩이${showNum ? ' ' + n : ''}">${pic(f, mood)}${badge}</svg>`;
}

// 표지·규칙용 큰 캐릭터 (숫자 없이)
export function mascot(f, size = 120, mood = '') {
  return `<svg class="jelly mascot" viewBox="-2 0 104 102" width="${size}" height="${size}" aria-label="${FLAVORS[f].name} 콩콩이">${pic(f, mood)}</svg>`;
}

// 맛 바구니
export const basket = (f, size = 88) => `<img class="basket" src="./img/b${f}.webp" width="${size}" height="${Math.round(size * 0.857)}" alt="">`;
