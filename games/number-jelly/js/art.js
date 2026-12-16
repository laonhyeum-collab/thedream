// 숫자 콩콩이 — 젤리 캐릭터 그림 (SVG, 이 앱에서 새로 그린 그림)
import { FLAVORS, flavorOf, starsOf } from './rules.js';

const eyes = (k) => {
  const L = 38, R = 62, y = 50;
  if (k === 'happy') return `<path d="M${L - 6} ${y + 2} q6 -9 12 0 M${R - 6} ${y + 2} q6 -9 12 0" stroke="#3b2418" stroke-width="3.6" fill="none" stroke-linecap="round"/>`;
  const eye = (x) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="7.5" fill="#3b2418"/><circle cx="${x + 2.2}" cy="${y - 3}" r="2.4" fill="#fff"/><circle cx="${x - 2}" cy="${y + 2.6}" r="1.1" fill="#fff"/>`;
  if (k === 'wink') return `${eye(L)}<path d="M${R - 6} ${y} q6 5 12 0" stroke="#3b2418" stroke-width="3.6" fill="none" stroke-linecap="round"/>`;
  return eye(L) + eye(R);
};
const mouth = (k) => ({
  smile: '<path d="M44 62 q6 7 12 0" stroke="#3b2418" stroke-width="3.2" fill="none" stroke-linecap="round"/>',
  cat: '<path d="M43 61 q3.5 5 7 0 q3.5 5 7 0" stroke="#3b2418" stroke-width="3" fill="none" stroke-linecap="round"/>',
  open: '<path d="M44 60 q6 10 12 0 z" fill="#8a2c2c" stroke="#3b2418" stroke-width="2.4" stroke-linejoin="round"/><path d="M47 64 q3 3 6 0" fill="#ff8a8a"/>',
  tongue: '<path d="M44 61 q6 7 12 0" stroke="#3b2418" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M49 64 q1 6 5 3.5 q1.5-1.6 .5-3.5" fill="#ff7b8f" stroke="#3b2418" stroke-width="1.8"/>',
  o: '<ellipse cx="50" cy="63" rx="3.6" ry="4.2" fill="#8a2c2c" stroke="#3b2418" stroke-width="2"/>',
}[k]);
const cheeks = '<ellipse cx="28" cy="60" rx="6.5" ry="4" fill="#ff7f9a" opacity=".55"/><ellipse cx="72" cy="60" rx="6.5" ry="4" fill="#ff7f9a" opacity=".55"/>';

// 맛마다 몸 모양 · 장식 · 표정
const BODY = [
  { // 딸기
    body: (c) => `<path d="M50 96 C22 86 10 60 14 42 C18 24 34 20 50 26 C66 20 82 24 86 42 C90 60 78 86 50 96 Z" fill="${c.color}" stroke="${c.dark}" stroke-width="3"/>`,
    deco: (c) => `${[[30, 74], [44, 84], [58, 84], [70, 74], [24, 44], [76, 44]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.7" ry="2.6" fill="#ffe9a8"/>`).join('')}
      <path d="M50 26 l-14 -9 l9 -1 l-3 -8 l8 6 l8 -6 l-3 8 l9 1 z" fill="#5cc96b" stroke="#2f9a40" stroke-width="2.4" stroke-linejoin="round"/>`,
    face: ['dot', 'smile'],
  },
  { // 귤
    body: (c) => `<circle cx="50" cy="58" r="38" fill="${c.color}" stroke="${c.dark}" stroke-width="3"/>`,
    deco: () => `<path d="M50 21 v-7" stroke="#8a5a2e" stroke-width="4" stroke-linecap="round"/><path d="M51 16 q14 -12 24 -2 q-12 10 -24 2z" fill="#5cc96b" stroke="#2f9a40" stroke-width="2.4"/>
      ${[[30, 36], [68, 34], [76, 70], [24, 76]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="#d06a14" opacity=".5"/>`).join('')}`,
    face: ['dot', 'cat'],
  },
  { // 레몬
    body: (c) => `<path d="M8 58 C8 36 28 20 50 20 C72 20 92 36 92 58 C92 80 72 96 50 96 C28 96 8 80 8 58 Z" fill="${c.color}" stroke="${c.dark}" stroke-width="3"/>
      <path d="M8 58 l-6 -4 l1 9 z M92 58 l6 -4 l-1 9 z" fill="${c.color}" stroke="${c.dark}" stroke-width="2.4" stroke-linejoin="round"/>`,
    deco: () => '<path d="M52 21 q8 -10 18 -6 q-6 9 -18 6z" fill="#5cc96b" stroke="#2f9a40" stroke-width="2.2"/>',
    face: ['happy', 'open'],
  },
  { // 멜론
    body: (c) => `<circle cx="50" cy="58" r="38" fill="${c.color}" stroke="${c.dark}" stroke-width="3"/>`,
    deco: (c) => `<g stroke="${c.light}" stroke-width="2" opacity=".5" fill="none"><path d="M22 34 q28 22 56 0"/><path d="M15 54 q35 24 70 0"/><path d="M18 76 q32 18 64 0"/><path d="M34 22 q-10 36 0 72"/><path d="M66 22 q10 36 0 72"/></g>
      <path d="M44 20 h12 M50 20 v-8" stroke="#8a5a2e" stroke-width="4" stroke-linecap="round"/>`,
    face: ['dot', 'tongue'],
  },
  { // 복숭아
    body: (c) => `<path d="M50 30 C40 18 14 22 12 52 C10 80 30 96 50 96 C70 96 90 80 88 52 C86 22 60 18 50 30 Z" fill="${c.color}" stroke="${c.dark}" stroke-width="3"/>`,
    deco: (c) => `<path d="M50 32 q-7 26 -2 46" stroke="${c.dark}" stroke-width="2.2" fill="none" opacity=".45" stroke-linecap="round"/>
      <path d="M50 29 q-4 -14 -16 -16 q2 14 16 16z" fill="#5cc96b" stroke="#2f9a40" stroke-width="2.2"/>`,
    face: ['wink', 'o'],
  },
];

// jelly(n) — 숫자 젤리, jelly(null, {flavor}) — 숫자를 모르는 젤리(?)
export function jelly(n, { flavor, size = 80, hidden = false, cls = '' } = {}) {
  const f = n != null ? flavorOf(n) : flavor;
  const c = FLAVORS[f], b = BODY[f];
  const showNum = n != null && !hidden;
  const badge = showNum
    ? `<rect x="30" y="70" width="40" height="27" rx="10" fill="#fff" stroke="${c.dark}" stroke-width="2.4"/>
       <text x="50" y="88" text-anchor="middle" font-family="Jua, 'Noto Sans KR', sans-serif" font-size="17" fill="#3b2418">${n}</text>
       <text x="50" y="106" text-anchor="middle" font-size="11" fill="#f2a900" stroke="#b07800" stroke-width=".6">${'★'.repeat(starsOf(n))}</text>`
    : `<rect x="34" y="70" width="32" height="25" rx="10" fill="#fff" stroke="${c.dark}" stroke-width="2.4" opacity=".95"/>
       <text x="50" y="88" text-anchor="middle" font-family="Jua, 'Noto Sans KR', sans-serif" font-size="17" fill="${c.dark}">?</text>`;
  return `<svg class="jelly ${cls}" viewBox="0 0 100 110" width="${size}" height="${size * 1.1}" role="img" aria-label="${c.name} 콩콩이${showNum ? ' ' + n : ''}">
    ${b.body(c)}${b.deco(c)}
    <ellipse cx="32" cy="36" rx="9" ry="5.5" fill="#fff" opacity=".55" transform="rotate(-28 32 36)"/>
    ${eyes(b.face[0])}${cheeks}${mouth(b.face[1])}${badge}
  </svg>`;
}

// 표지·규칙용 큰 캐릭터 (숫자 없이)
export function mascot(f, size = 120) {
  const c = FLAVORS[f], b = BODY[f];
  return `<svg class="jelly mascot" viewBox="0 0 100 100" width="${size}" height="${size}" aria-label="${c.name} 콩콩이">
    ${b.body(c)}${b.deco(c)}<ellipse cx="32" cy="36" rx="9" ry="5.5" fill="#fff" opacity=".55" transform="rotate(-28 32 36)"/>${eyes(b.face[0])}${cheeks}${mouth(b.face[1])}</svg>`;
}
