// 숫자 콩콩이 — 젤리 캐릭터 그림 (SVG, 이 앱에서 새로 그린 그림)
import { FLAVORS, flavorOf, starsOf } from './rules.js';

const INK = '#3b2418';
const eyes = (k, y = 47) => {
  const L = 36, R = 64;
  if (k === 'happy') return `<path d="M${L - 7} ${y + 2} q7 -10 14 0 M${R - 7} ${y + 2} q7 -10 14 0" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  const eye = (x) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="8.6" fill="${INK}"/><circle cx="${x + 2.4}" cy="${y - 3.4}" r="3" fill="#fff"/><circle cx="${x - 2.4}" cy="${y + 3}" r="1.4" fill="#fff"/>`;
  if (k === 'wink') return `${eye(L)}<path d="M${R - 7} ${y} q7 6 14 0" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  return eye(L) + eye(R);
};
const mouth = (k, y = 58) => ({
  smile: `<path d="M45 ${y} q5 6 10 0" stroke="${INK}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`,
  cat: `<path d="M43 ${y} q3.5 5 7 0 q3.5 5 7 0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  open: `<path d="M44 ${y - 1} q6 10 12 0 z" fill="#8a2c2c" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M47 ${y + 3} q3 3 6 0" fill="#ff8a8a"/>`,
  tongue: `<path d="M44 ${y} q6 6 12 0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M49 ${y + 3} q1 6 5 3.5 q1.5 -1.6 .5 -3.5" fill="#ff7b8f" stroke="${INK}" stroke-width="1.8"/>`,
  o: `<ellipse cx="50" cy="${y + 1}" rx="3.4" ry="4" fill="#8a2c2c" stroke="${INK}" stroke-width="2"/>`,
}[k]);
const cheeks = (y = 56) => `<ellipse cx="24" cy="${y}" rx="7" ry="4.4" fill="#ff6f8e" opacity=".5"/><ellipse cx="76" cy="${y}" rx="7" ry="4.4" fill="#ff6f8e" opacity=".5"/>`;

// 네모 젤리 몸: 그림자 + 몸 + 반짝이
const cube = (c) => `<rect x="11" y="23" width="78" height="74" rx="24" fill="${c.dark}"/>
  <rect x="10" y="18" width="80" height="74" rx="24" fill="${c.color}" stroke="${c.dark}" stroke-width="3"/>
  <path d="M22 30 q4 -6 14 -6 h8" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".75"/>
  <circle cx="20" cy="42" r="2.6" fill="#fff" opacity=".75"/>
  <path d="M80 74 l1.6 3.6 l3.6 1.6 l-3.6 1.6 l-1.6 3.6 l-1.6 -3.6 l-3.6 -1.6 l3.6 -1.6 z" fill="#fff" opacity=".85"/>`;
const LEAF = '#5cc96b', LEAF_D = '#2f9a40';

// 맛마다 모자(꼭지) · 무늬 · 표정
const BODY = [
  { // 딸기: 잎 왕관 + 씨
    hat: () => `<path d="M50 22 l-16 -6 l9 -3 l-4 -8 l11 5 l11 -5 l-4 8 l9 3 z" fill="${LEAF}" stroke="${LEAF_D}" stroke-width="2.4" stroke-linejoin="round"/>`,
    pat: () => [[22, 70], [32, 82], [68, 82], [78, 70], [80, 34], [62, 28]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.8" ry="2.7" fill="#ffe9a8"/>`).join(''),
    face: ['dot', 'smile'],
  },
  { // 귤: 꼭지 + 잎 + 점
    hat: () => `<path d="M50 20 v-7" stroke="#8a5a2e" stroke-width="4" stroke-linecap="round"/><path d="M51 14 q14 -12 25 -2 q-12 10 -25 2z" fill="${LEAF}" stroke="${LEAF_D}" stroke-width="2.4"/>`,
    pat: (c) => [[70, 30], [78, 40], [22, 80], [76, 84]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.5" fill="${c.dark}" opacity=".45"/>`).join(''),
    face: ['dot', 'cat'],
  },
  { // 레몬: 잎 + 양쪽 뾰족
    hat: (c) => `<path d="M10 55 l-7 -4 l1 10 z M90 55 l7 -4 l-1 10 z" fill="${c.color}" stroke="${c.dark}" stroke-width="2.4" stroke-linejoin="round"/><path d="M50 19 q8 -12 20 -8 q-6 10 -20 8z" fill="${LEAF}" stroke="${LEAF_D}" stroke-width="2.2"/>`,
    pat: () => '',
    face: ['happy', 'open'],
  },
  { // 멜론: 그물 + T 꼭지
    hat: () => '<path d="M42 18 h16 M50 18 v-9" stroke="#8a5a2e" stroke-width="4.4" stroke-linecap="round"/>',
    pat: (c) => `<g stroke="${c.light}" stroke-width="2" opacity=".55" fill="none"><path d="M12 36 q38 14 76 0"/><path d="M12 80 q38 -14 76 0"/><path d="M30 20 q-8 36 0 70"/><path d="M70 20 q8 36 0 70"/></g>`,
    face: ['dot', 'tongue'],
  },
  { // 복숭아: 잎 + 가운데 홈 + 볼 빛
    hat: () => `<path d="M50 20 q-5 -14 -18 -14 q3 14 18 14z" fill="${LEAF}" stroke="${LEAF_D}" stroke-width="2.2"/><path d="M50 20 q5 -10 15 -10 q-3 10 -15 10z" fill="${LEAF}" stroke="${LEAF_D}" stroke-width="2.2"/>`,
    pat: (c) => `<path d="M50 22 q-4 8 0 14" stroke="${c.dark}" stroke-width="2.4" fill="none" opacity=".5" stroke-linecap="round"/>`,
    face: ['wink', 'o'],
  },
];
const feet = (c) => `<ellipse cx="32" cy="95" rx="8" ry="4.5" fill="${c.dark}"/><ellipse cx="68" cy="95" rx="8" ry="4.5" fill="${c.dark}"/>`;
const char = (f) => { const c = FLAVORS[f], b = BODY[f]; return `${feet(c)}${cube(c)}${b.pat(c)}${b.hat(c)}${eyes(b.face[0])}${cheeks()}${mouth(b.face[1])}`; };

// jelly(n) — 숫자 젤리, jelly(null, {flavor}) — 숫자를 모르는 젤리(?)
export function jelly(n, { flavor, size = 80, hidden = false, cls = '' } = {}) {
  const f = n != null ? flavorOf(n) : flavor;
  const c = FLAVORS[f];
  const showNum = n != null && !hidden;
  const badge = showNum
    ? `<rect x="31" y="65" width="38" height="24" rx="10" fill="#fff" stroke="${c.dark}" stroke-width="2.4"/>
       <text x="50" y="82.5" text-anchor="middle" font-family="Jua, 'Noto Sans KR', sans-serif" font-size="17" fill="${INK}">${n}</text>
       <text x="50" y="108" text-anchor="middle" font-size="11" fill="#f2a900" stroke="#b07800" stroke-width=".6">${'★'.repeat(starsOf(n))}</text>`
    : `<rect x="36" y="65" width="28" height="23" rx="10" fill="#fff" stroke="${c.dark}" stroke-width="2.4" opacity=".95"/>
       <text x="50" y="82" text-anchor="middle" font-family="Jua, 'Noto Sans KR', sans-serif" font-size="17" fill="${c.dark}">?</text>`;
  return `<svg class="jelly ${cls}" viewBox="0 0 100 110" width="${size}" height="${size * 1.1}" role="img" aria-label="${c.name} 콩콩이${showNum ? ' ' + n : ''}">${char(f)}${badge}</svg>`;
}

// 표지·규칙용 큰 캐릭터 (숫자 없이)
export function mascot(f, size = 120) {
  return `<svg class="jelly mascot" viewBox="-2 0 104 102" width="${size}" height="${size}" aria-label="${FLAVORS[f].name} 콩콩이">${char(f)}</svg>`;
}
