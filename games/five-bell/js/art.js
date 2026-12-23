// 간식·카드·종 그림. 모두 새로 그린 SVG예요.
const SPRINKLES = [[50, 19, 20], [72, 27, 70], [81, 48, 10], [74, 70, 130], [51, 80, 0], [28, 72, 50], [19, 50, 100], [28, 28, 140]];
const DROPS = ['#FFF3D6', '#F6C544', '#FFFFFF', '#8FBF5A'];
const ART = {
  donut: `<path fill-rule="evenodd" fill="#C98645" d="M50 14a43 41 0 1 0 0 82 43 41 0 1 0 0-82Zm0 24a13 12 0 1 1 0 24 13 12 0 1 1 0-24Z"/>
    <path fill-rule="evenodd" fill="#E8628A" d="M50 8c24 0 42 17 42 39 0 8-3 11-6 15-3 5-7 3-10 8-3 6-8 5-13 9-5 5-10 1-15 2-6 1-9-3-14-5-6-1-8-6-12-10-5-4-14-8-14-19C8 25 26 8 50 8Zm0 27a13 12 0 1 0 0 24 13 12 0 1 0 0-24Z"/>
    <path fill="none" stroke="#F7A3BC" stroke-width="5" stroke-linecap="round" d="M20 38c4-11 12-17 22-19"/>
    ${SPRINKLES.map(([x, y, r], i) => `<rect x="${x - 4.5}" y="${y - 2}" width="9" height="4" rx="2" fill="${DROPS[i % 4]}" transform="rotate(${r} ${x} ${y})"/>`).join('')}`,
  fish: `<path fill="#A85F22" d="M5 52c6-22 25-34 45-32 13 1 22 8 28 16 5-6 11-10 17-10-3 9-3 14-2 22 1 9 1 16 4 25-7 0-14-4-19-10-7 9-17 16-30 16C27 80 9 70 5 52Z"/>
    <path fill="#D98A3A" d="M9 49c6-18 23-28 41-26 13 1 22 9 28 18 4-5 8-8 13-10-2 6-2 11-1 17 1 7 1 13 3 19-6-2-11-6-15-11-7 10-16 17-29 17C29 73 12 65 9 49Z"/>
    <g fill="none" stroke="#A85F22" stroke-width="3.4" stroke-linecap="round"><path d="M37 28c6 13 6 27-1 40"/><path d="M46 38c5 2 7 5 7 9M46 53c5 2 7 5 7 9M58 33c5 2 7 5 7 9M59 47c5 2 7 5 7 9"/><path d="M83 42l6-3M83 50h6M83 57l7 4"/><path d="M12 55c4 3 8 3 11 1"/></g>
    <circle cx="26" cy="44" r="4.6" fill="#5B3115"/><circle cx="27.5" cy="42.4" r="1.5" fill="#fff"/>
    <path fill="none" stroke="#F2B56B" stroke-width="4" stroke-linecap="round" d="M19 36c6-6 12-8 18-9"/>`,
  songpyeon: `<path fill="#4F7F2E" d="M5 62C6 34 25 16 50 16s44 18 45 46c0 9-6 14-14 14H19C11 76 5 71 5 62Z"/>
    <path fill="#86B54A" d="M9 57C11 34 28 20 50 20s39 14 41 37c0 8-5 12-12 12H21c-7 0-12-4-12-12Z"/>
    <path fill="none" stroke="#4F7F2E" stroke-width="3.6" stroke-linecap="round" d="M17 58c9-6 14 5 23-1s13 5 22 0 13 4 21 0"/>
    <path fill="none" stroke="#C4DE93" stroke-width="5" stroke-linecap="round" d="M23 39c6-7 12-10 20-11"/>
    <g fill="#FFF6DC"><ellipse cx="63" cy="35" rx="2.6" ry="4" transform="rotate(35 63 35)"/><ellipse cx="73" cy="44" rx="2.6" ry="4" transform="rotate(-20 73 44)"/><ellipse cx="55" cy="44" rx="2.6" ry="4" transform="rotate(70 55 44)"/></g>`,
  pudding: `<ellipse cx="50" cy="80" rx="46" ry="9" fill="#E4D3B2"/>
    <path fill="#F4C64B" d="M27 24h46l13 48c1 6-15 11-36 11s-37-5-36-11Z"/>
    <path fill="#FBE08A" d="M31 34h9l-7 43c-8-1-15-3-17-5Z"/>
    <path fill="#7B3F1D" d="M25 24c0-7 11-11 25-11s25 4 25 11l3 12c1 6-6 7-8 2-1 11-10 11-11 1-2 5-7 5-9 0-1 13-12 13-13 0-2 6-9 6-10 1-2 2-6 1-5-4Z"/>
    <ellipse cx="50" cy="22" rx="21" ry="6" fill="#9E5A2C"/>
    <path fill="none" stroke="#C98A56" stroke-width="3" stroke-linecap="round" d="M37 21c4-2 8-3 12-3"/>`,
};
export const snack = (kind, x = 0, y = 0, s = 100, r = 0) => `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 100 100" overflow="visible"><g transform="rotate(${r} 50 50)">${ART[kind]}</g></svg>`;

// 개수별 자리 [가운데 x, 가운데 y, 크기, 기울기] — 카드 200×272
const SPOTS = {
  1: [[100, 136, 118, -8]],
  2: [[72, 80, 86, -10], [128, 192, 86, 12]],
  3: [[62, 68, 76, -10], [100, 136, 76, 6], [138, 204, 76, 14]],
  4: [[58, 78, 72, -8], [142, 78, 72, 10], [58, 194, 72, 8], [142, 194, 72, -10]],
  5: [[54, 62, 66, -8], [146, 62, 66, 10], [100, 136, 66, 0], [54, 210, 66, 8], [146, 210, 66, -10]],
};
export const face = ({ kind, n }) => `<svg viewBox="0 0 200 272" aria-hidden="true">${SPOTS[n].map(([x, y, s, r]) => snack(kind, x - s / 2, y - s / 2, s, r)).join('')}</svg>`;

const check = Array.from({ length: 6 }, (_, r) => Array.from({ length: 4 }, (_, c) => `<circle cx="${40 + c * 40}" cy="${36 + r * 40}" r="${(r + c) % 2 ? 4 : 9}"/>`).join('')).join('');
export const back = `<svg viewBox="0 0 200 272" aria-hidden="true"><rect x="12" y="12" width="176" height="248" rx="14" fill="none" stroke="#F4DDA6" stroke-width="3"/><g fill="#F4DDA6" opacity=".5">${check}</g><circle cx="100" cy="136" r="42" fill="#A93A2A" stroke="#F4DDA6" stroke-width="3"/><path fill="#F4DDA6" d="M100 108c14 0 23 11 24 28h5v8H71v-8h5c1-17 10-28 24-28Zm-6-8h12v7H94Zm-26 48h64v6H68Z"/></svg>`;

let bells = 0;
export const bell = () => { const k = ++bells; return `<svg viewBox="0 0 240 200" aria-hidden="true">
  <defs>
    <radialGradient id="dome${k}" cx=".34" cy=".25" r=".95"><stop offset="0" stop-color="#FFF6D2"/><stop offset=".22" stop-color="#F6D27A"/><stop offset=".6" stop-color="#D39B34"/><stop offset="1" stop-color="#8A5A17"/></radialGradient>
    <linearGradient id="rim${k}" x1="0" x2="1"><stop offset="0" stop-color="#A9731F"/><stop offset=".3" stop-color="#FBE3A0"/><stop offset=".7" stop-color="#C98F2E"/><stop offset="1" stop-color="#7C4F13"/></linearGradient>
    <linearGradient id="base${k}" y2="1" x2="0"><stop offset="0" stop-color="#6B4426"/><stop offset="1" stop-color="#3B2414"/></linearGradient>
  </defs>
  <ellipse cx="120" cy="184" rx="108" ry="13" fill="#000" opacity=".28"/>
  <path fill="url(#base${k})" d="M22 158h196l8 18c2 6-2 10-8 10H22c-6 0-10-4-8-10Z"/>
  <g class="dome"><rect x="110" y="22" width="20" height="20" rx="4" fill="url(#rim${k})"/><ellipse cx="120" cy="22" rx="20" ry="11" fill="url(#dome${k})"/>
  <path fill="url(#dome${k})" d="M32 146c0-62 38-108 88-108s88 46 88 108Z"/><path fill="none" stroke="#FFFBE8" stroke-width="8" stroke-linecap="round" opacity=".75" d="M58 118c4-26 17-45 36-54"/></g>
  <rect x="22" y="143" width="196" height="16" rx="8" fill="url(#rim${k})"/></svg>`; };
