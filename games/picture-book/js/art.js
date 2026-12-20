// 꼬마 그림책 작가 — 그림(둥글둥글 스티커 느낌): 흰 테두리 + 진한 갈색 선 + 반짝이
// 주인공·배경 4가지·블록 그림 8개·배지 그림 6개. 화면 코드는 없어요.
import { LOOK } from './book-logic.js';

const NS = 'http://www.w3.org/2000/svg';
const O = '#5B3F33';                       // 선 색(진한 갈색)
const ln = (w = 1.6) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

// 스티커 테두리: 모양을 부풀려 흰 테두리 + 아래로 살짝 그림자. r = 테두리 두께
export const stickerDefs = (r = 2.6, id = 'stk') => `<defs><filter id="${id}" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB">
  <feMorphology in="SourceAlpha" operator="dilate" radius="${r}" result="d"/>
  <feGaussianBlur in="d" stdDeviation="${r * 0.55}" result="b"/><feOffset in="b" dy="${r * 0.7}" result="o"/>
  <feFlood flood-color="#7A5340" flood-opacity=".28"/><feComposite in2="o" operator="in" result="s"/>
  <feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="w"/>
  <feMerge><feMergeNode in="s"/><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`;
const st = (body, id = 'stk') => `<g filter="url(#${id})">${body}</g>`;
const spark = (x, y, s = 1, c = '#FFD35C') => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -6 Q1 -1 6 0 Q1 1 0 6 Q-1 1 -6 0 Q-1 -1 0 -6 Z" fill="${c}"/>`;

// ── 주인공(2.5등신). 발 끝이 (0,0), 어깨 (11,-30) ──
export function heroSvg(h = {}) {
  const sk = LOOK.skin[h.skin | 0], hr = LOOK.hair[h.hair | 0], sh = LOOK.shirt[h.shirt | 0];
  const back = [
    '',
    `<g ${ln()}><circle cx="-22" cy="-50" r="7.5" fill="${hr}"/><circle cx="22" cy="-50" r="7.5" fill="${hr}"/></g><circle cx="-17" cy="-53" r="2.6" fill="#FF8FA8" ${ln(1.2)}/><circle cx="17" cy="-53" r="2.6" fill="#FF8FA8" ${ln(1.2)}/>`,
    `<path d="M-21 -56 Q-23 -34 -14 -33 H14 Q23 -34 21 -56 Z" fill="${hr}" ${ln()}/>`,
  ][h.style | 0];
  const hat = [
    '',
    `<g ${ln()}><path d="M-19 -66 Q-18 -88 0 -88 Q18 -88 19 -66 Z" fill="#F26B5B"/><rect x="-21" y="-70" width="42" height="8" rx="4" fill="#FFF8EE"/><circle cy="-90" r="5" fill="#FFF8EE"/></g>`,
    `<g ${ln(1.3)} transform="translate(12 -70) rotate(18)"><path d="M0 0 L-11 -7 Q-13 0 -11 7 Z M0 0 L11 -7 Q13 0 11 7 Z" fill="#FF9CB4"/><circle r="3.4" fill="#F26B5B"/></g>`,
    `<path d="M-13 -68 L-14 -82 L-7 -76 L0 -86 L7 -76 L14 -82 L13 -68 Z" fill="#FFD35C" ${ln(1.4)}/><circle cy="-75" r="2" fill="#F26B5B"/>`,
  ][h.hat | 0];
  return `<g class="legs" ${ln(1.4)}><rect x="-9" y="-14" width="7" height="12" rx="3.5" fill="#6E5348"/><rect x="2" y="-14" width="7" height="12" rx="3.5" fill="#6E5348"/>
    <path d="M-12 -1 Q-12 -6 -6 -6 Q-1 -6 -1 -1 Z" fill="#4A3329"/><path d="M1 -1 Q1 -6 6 -6 Q12 -6 12 -1 Z" fill="#4A3329"/></g>
  <g class="armL" ${ln(1.4)}><rect x="-17" y="-31" width="7" height="15" rx="3.5" fill="${sh}"/><circle cx="-13.5" cy="-15" r="3.6" fill="${sk}"/></g>
  <path d="M-12 -12 Q-14 -33 0 -33 Q14 -33 12 -12 Q0 -9 -12 -12 Z" fill="${sh}" ${ln()}/>
  <path d="M-5 -32 Q0 -27 5 -32" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/>
  <g class="armR" ${ln(1.4)}><rect x="10" y="-31" width="7" height="15" rx="3.5" fill="${sh}"/><circle cx="13.5" cy="-15" r="3.6" fill="${sk}"/></g>
  ${back}
  <circle cy="-52" r="20" fill="${sk}" ${ln()}/>
  <path d="M-20.5 -52 Q-21 -74 0 -74 Q21 -74 20.5 -52 Q17 -61 9 -62 Q6 -56 -2 -59 Q-6 -63 -10 -60 Q-15 -60 -20.5 -52 Z" fill="${hr}" ${ln()}/>
  <path d="M-11 -69 Q-6 -72 -1 -71" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".55"/>
  <g><ellipse cx="-7.5" cy="-49" rx="3.4" ry="4.4" fill="#3A2A24"/><ellipse cx="7.5" cy="-49" rx="3.4" ry="4.4" fill="#3A2A24"/>
    <circle cx="-6.3" cy="-50.6" r="1.4" fill="#fff"/><circle cx="8.7" cy="-50.6" r="1.4" fill="#fff"/><circle cx="-8.4" cy="-47.6" r=".7" fill="#fff"/><circle cx="6.6" cy="-47.6" r=".7" fill="#fff"/></g>
  <ellipse cx="-13" cy="-42" rx="3.6" ry="2.4" fill="#FF8FA8" opacity=".55"/><ellipse cx="13" cy="-42" rx="3.6" ry="2.4" fill="#FF8FA8" opacity=".55"/>
  <path d="M-3.2 -41.5 Q0 -38 3.2 -41.5" fill="none" stroke="#8A3B2E" stroke-width="1.6" stroke-linecap="round"/>${hat}`;
}
export const heroSticker = (h) => st(heroSvg(h));
export function heroBadge(h, size = 64) {
  return uniq(`<svg viewBox="-30 -98 60 106" width="${size}" height="${Math.round(size * 1.77)}" xmlns="${NS}">${stickerDefs(2.4)}${heroSticker(h)}</svg>`);
}

// ── 배경 4가지(겨울). 320×200, 땅은 y=160 ──
const sky = (id, a, b) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="320" height="200" fill="url(#${id})"/>`;
const snowGround = `<path d="M0 158 Q40 150 80 157 Q130 165 170 156 Q220 147 260 156 Q295 163 320 154 V200 H0 Z" fill="#FFFFFF"/>
  <path d="M0 176 Q60 170 110 178 Q170 186 230 176 Q280 169 320 176" fill="none" stroke="#E2EEF4" stroke-width="3" stroke-linecap="round"/>`;
const cloud = (x, y, s = 1) => st(`<path transform="translate(${x} ${y}) scale(${s})" d="M-22 6 Q-26 -6 -12 -6 Q-10 -18 4 -14 Q14 -22 20 -8 Q32 -6 26 6 Z" fill="#FFFFFF" ${ln(1.2)}/>`);
const tree = (x, s = 1) => st(`<g transform="translate(${x} 160) scale(${s})" ${ln(1.5)}><rect x="-5" y="-14" width="10" height="16" rx="3" fill="#A46A45"/>
  <path d="M-28 -12 Q0 -6 28 -12 L0 -52 Z" fill="#5FA868"/><path d="M-21 -36 Q0 -31 21 -36 L0 -74 Z" fill="#74BA74"/>
  <path d="M-11 -60 Q0 -56 11 -60 L0 -76 Z" fill="#FFFFFF"/><circle cx="-8" cy="-22" r="2.6" fill="#F26B5B"/><circle cx="9" cy="-42" r="2.6" fill="#FFD35C"/></g>`);
const house = (x, w, h, wall, roof, door) => st(`<g transform="translate(${x} 160)" ${ln(1.6)}>
  <rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" rx="5" fill="${wall}"/>
  <path d="M${-w / 2 - 9} ${-h + 4} Q0 ${-h - 42} ${w / 2 + 9} ${-h + 4} Z" fill="${roof}"/>
  <path d="M${-w / 2 - 9} ${-h + 4} Q${-w / 4} ${-h - 4} ${-w / 2 + 6} ${-h - 10} Q0 ${-h - 40} ${w / 2 - 6} ${-h - 10} Q${w / 4} ${-h - 4} ${w / 2 + 9} ${-h + 4} Q0 ${-h - 30} ${-w / 2 - 9} ${-h + 4} Z" fill="#FFFFFF"/>
  <rect x="-8" y="-26" width="16" height="26" rx="8" fill="${door}"/><circle cx="4" cy="-12" r="1.4" fill="#FFD35C" stroke="none"/>
  <rect x="${w / 2 - 20}" y="${-h + 12}" width="13" height="13" rx="3" fill="#FFE59A"/></g>`);
const snowman = (x, s = 1) => st(`<g transform="translate(${x} 160) scale(${s})" ${ln(1.5)}><circle cy="-15" r="16" fill="#FFFFFF"/><circle cy="-40" r="11" fill="#FFFFFF"/>
  <path d="M-11 -32 Q0 -27 11 -32 L10 -28 Q0 -23 -10 -28 Z" fill="#F26B5B"/><path d="M0 -40 L9 -38 L0 -36 Z" fill="#FF9A4D" stroke-width="1"/>
  <circle cx="-4" cy="-43" r="1.7" fill="${O}" stroke="none"/><circle cx="4" cy="-43" r="1.7" fill="${O}" stroke="none"/><circle cy="-18" r="1.8" fill="${O}" stroke="none"/><circle cy="-10" r="1.8" fill="${O}" stroke="none"/></g>`);

export const BG = {
  village: `${sky('skV', '#CDEAF7', '#EAF6FB')}${snowGround}<g>${cloud(70, 34, .9)}${cloud(196, 26, .7)}</g>
    ${st(`<circle cx="272" cy="38" r="15" fill="#FFE07A" ${ln(1.4)}/>`)}${spark(250, 22, .7)}${spark(296, 60, .5)}
    ${house(52, 60, 48, '#FFE3C4', '#F26B5B', '#A46A45')}${tree(142, .8)}${house(248, 68, 56, '#FFF1DB', '#B9784E', '#F26B5B')}`,
  forest: `${sky('skF', '#D3EDF6', '#F0F8FB')}${snowGround}${cloud(160, 30, .8)}${spark(60, 30, .6, '#FFFFFF')}${spark(270, 22, .7, '#FFFFFF')}
    ${tree(26, .95)}${tree(92, .72)}${tree(196, .64)}${tree(250, 1.05)}${tree(306, .8)}
    ${st(`<g transform="translate(150 166)" ${ln(1.3)}><ellipse rx="9" ry="6" fill="#FFFFFF"/><ellipse cx="7" cy="-2" rx="6" ry="4" fill="#FFFFFF"/></g>`)}`,
  home: `<rect width="320" height="200" fill="#FFEBD3"/><path d="M0 0 H320 V12 H0 Z" fill="#F7D8B5"/>
    ${[40, 120, 200, 280].map((x) => `<circle cx="${x}" cy="40" r="3" fill="#F7D8B5"/><circle cx="${x + 40}" cy="80" r="3" fill="#F7D8B5"/>`).join('')}
    <rect y="156" width="320" height="44" fill="#E6B07E"/><path d="M0 170 H320 M0 186 H320" stroke="#D49866" stroke-width="2"/>
    ${st(`<g ${ln(1.6)}><rect x="30" y="38" width="76" height="60" rx="10" fill="#CDEAF7"/><path d="M68 38 V98 M30 68 H106"/><path d="M26 34 Q68 22 110 34 L110 46 Q68 36 26 46 Z" fill="#FF9CB4"/></g>`)}
    <circle cx="48" cy="52" r="2" fill="#fff"/><circle cx="90" cy="84" r="2" fill="#fff"/><circle cx="56" cy="88" r="2.4" fill="#fff"/><circle cx="84" cy="50" r="1.6" fill="#fff"/>
    ${st(`<g ${ln(1.6)}><rect x="198" y="82" width="94" height="76" rx="8" fill="#F28A6B"/><rect x="214" y="104" width="62" height="54" rx="26" fill="#6E4433"/><rect x="190" y="74" width="110" height="12" rx="6" fill="#B9784E"/>
      <path d="M228 158 Q236 128 244 146 Q251 118 262 158 Z" fill="#FFC447"/><path d="M238 158 Q244 140 249 150 Q253 138 256 158 Z" fill="#FF8A4D" stroke="none"/></g>`)}
    ${st(`<g ${ln(1.5)}><rect x="126" y="126" width="56" height="30" rx="12" fill="#FF9CB4"/><circle cx="138" cy="122" r="9" fill="#FFF1DB"/></g>`)}${spark(160, 60, .8)}`,
  park: `${sky('skP', '#CDEAF7', '#EEF8FB')}${snowGround}${cloud(250, 30, .9)}${spark(150, 26, .7)}${spark(40, 30, .5)}
    ${st(`<g ${ln(1.6)}><path d="M34 160 L58 82 L64 84 L42 160 Z M122 160 L98 82 L92 84 L114 160 Z" fill="#F26B5B"/><rect x="50" y="78" width="56" height="9" rx="4.5" fill="#F26B5B"/>
      <path d="M68 86 V128 M88 86 V128" fill="none" stroke-width="1.6"/><rect x="62" y="126" width="32" height="7" rx="3.5" fill="#FFD35C"/></g>`)}
    ${st(`<g ${ln(1.6)}><rect x="196" y="92" width="12" height="68" rx="4" fill="#74BA74"/><path d="M208 96 H224 Q234 96 244 110 L290 158 H272 L232 116 Q226 110 208 110 Z" fill="#FFC447"/></g>`)}
    ${snowman(160, .9)}`,
};

// ── 블록 그림 8개(40×40) ──
const ICON_BODY = {
  right: `<path d="M7 15 H21 V8 L35 20 L21 32 V25 H7 Q5 25 5 23 V17 Q5 15 7 15 Z" fill="#FF8A6B" ${ln(1.8)}/><path d="M9 18 H22" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>`,
  left: `<path d="M33 15 H19 V8 L5 20 L19 32 V25 H33 Q35 25 35 23 V17 Q35 15 33 15 Z" fill="#FF8A6B" ${ln(1.8)}/><path d="M31 18 H18" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>`,
  jump: `<path d="M8 34 Q14 6 26 10" fill="none" stroke="#C9A27F" stroke-width="2" stroke-dasharray="2 4" stroke-linecap="round"/><path d="M5 35 H35" ${ln(1.8)}/>
    <circle cx="27" cy="13" r="8" fill="#7CC77C" ${ln(1.8)}/><circle cx="24.5" cy="10.5" r="2" fill="#fff" opacity=".8"/><path d="M33 26 L33 31 M30 28 L33 25 L36 28" fill="none" ${ln(1.8)}/>`,
  wave: `<g ${ln(1.6)}><path d="M12 34 Q8 28 9 21 L9 14 Q9 11 12 11 Q14 11 14 14 L14 19 L14 8 Q14 5 17 5 Q20 5 20 8 L20 18 L20 7 Q20 4 23 4 Q26 4 26 7 L26 18 L26 10 Q26 7 29 7 Q32 7 32 10 L32 24 Q32 34 22 35 Q15 36 12 34 Z" fill="#FFD9B8"/></g>
    <path d="M3 10 Q1 16 3 22 M36 4 Q39 8 38 13" fill="none" stroke="#FF8A6B" stroke-width="2" stroke-linecap="round"/>`,
  snow: `<g stroke="#8FC7DD" stroke-width="3.2" stroke-linecap="round"><path d="M20 5 V35 M7 12.5 L33 27.5 M7 27.5 L33 12.5"/></g>
    <g stroke="#8FC7DD" stroke-width="2.4" stroke-linecap="round" fill="none"><path d="M15 7 L20 11 L25 7 M15 33 L20 29 L25 33 M6 18 L11 15 L9 10 M34 22 L29 25 L31 30 M6 22 L11 25 L9 30 M34 18 L29 15 L31 10"/></g><circle cx="20" cy="20" r="3.4" fill="#FFFFFF" stroke="#8FC7DD" stroke-width="2"/>`,
  say: `<path d="M8 8 H32 Q36 8 36 12 V24 Q36 28 32 28 H18 L11 34 L12 28 H8 Q4 28 4 24 V12 Q4 8 8 8 Z" fill="#FFFFFF" ${ln(1.8)}/><circle cx="13" cy="18" r="2.4" fill="#FF8A6B"/><circle cx="20" cy="18" r="2.4" fill="#FFC447"/><circle cx="27" cy="18" r="2.4" fill="#7CC77C"/>`,
  ding: `<g ${ln(1.8)}><path d="M20 5 Q31 5 31 18 Q31 26 35 29 H5 Q9 26 9 18 Q9 5 20 5 Z" fill="#FFD35C"/><circle cx="20" cy="32" r="3.6" fill="#FF8A6B"/><circle cx="20" cy="4" r="2" fill="#FFD35C"/></g><path d="M14 12 Q15 9 18 8.5" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".8"/>`,
  repeat: `<g fill="none" ${ln(5.6)}><path d="M9 21 Q9 9 20 9 H27 M31 19 Q31 31 20 31 H13"/></g><g fill="none" stroke="#FF9F43" stroke-width="3.2" stroke-linecap="round"><path d="M9 21 Q9 9 20 9 H27 M31 19 Q31 31 20 31 H13"/></g>
    <path d="M25 3 L33 9 L25 15 Z M15 25 L7 31 L15 37 Z" fill="#FF9F43" ${ln(1.6)}/>`,
};
// 배지 그림 6개
const BADGE_BODY = {
  cmd: `<g ${ln(1.8)}><path d="M20 4 V9" fill="none"/><circle cx="20" cy="4" r="2.4" fill="#FF8A6B"/><rect x="7" y="9" width="26" height="22" rx="7" fill="#9ED9BE"/><rect x="11" y="14" width="18" height="10" rx="5" fill="#FFFFFF"/><rect x="3" y="16" width="4" height="9" rx="2" fill="#FFC447"/><rect x="33" y="16" width="4" height="9" rx="2" fill="#FFC447"/></g>
    <circle cx="16" cy="19" r="2.2" fill="${O}"/><circle cx="24" cy="19" r="2.2" fill="${O}"/><path d="M16 28 H24" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/><path d="M14 36 H26" ${ln(1.8)}/>`,
  hero: `<g ${ln(1.6)}><circle cx="20" cy="21" r="13" fill="#FFE0C9"/><path d="M7 21 Q6 6 20 6 Q34 6 33 21 Q30 14 24 14 Q20 18 14 15 Q10 16 7 21 Z" fill="#5A3B2E"/></g>
    <ellipse cx="15.5" cy="23" rx="2.2" ry="2.8" fill="#3A2A24"/><ellipse cx="24.5" cy="23" rx="2.2" ry="2.8" fill="#3A2A24"/><circle cx="16.3" cy="22" r=".9" fill="#fff"/><circle cx="25.3" cy="22" r=".9" fill="#fff"/>
    <path d="M18 28 Q20 30 22 28" stroke="#8A3B2E" stroke-width="1.5" fill="none" stroke-linecap="round"/><ellipse cx="11.5" cy="27" rx="2.4" ry="1.6" fill="#FF8FA8" opacity=".6"/><ellipse cx="28.5" cy="27" rx="2.4" ry="1.6" fill="#FF8FA8" opacity=".6"/>`,
  loop: ICON_BODY.repeat,
  story: `<g ${ln(1.8)}><path d="M20 10 Q12 5 4 8 V32 Q12 29 20 34 Q28 29 36 32 V8 Q28 5 20 10 Z" fill="#FF9CB4"/><path d="M20 12 Q13 8 7 10 V29 Q13 27 20 31 Q27 27 33 29 V10 Q27 8 20 12 Z" fill="#FFF8EE"/><path d="M20 12 V31" fill="none"/></g>
    <path d="M10 15 Q13 14 16 15.5 M10 20 Q13 19 16 20.5 M24 15.5 Q27 14 30 15 M24 20.5 Q27 19 30 20" stroke="#D9B79A" stroke-width="1.6" stroke-linecap="round" fill="none"/>`,
  voice: ICON_BODY.say,
  author: `<g ${ln(1.6)}><path d="M12 3 L18 15 L14 18 L7 5 Z" fill="#FF8A6B"/><path d="M28 3 L22 15 L26 18 L33 5 Z" fill="#7CC77C"/><circle cx="20" cy="25" r="11" fill="#FFD35C"/><circle cx="20" cy="25" r="7.5" fill="#FFE59A"/></g>
    <path d="M20 19.5 L21.6 23 L25.4 23.3 L22.5 25.7 L23.4 29.4 L20 27.4 L16.6 29.4 L17.5 25.7 L14.6 23.3 L18.4 23 Z" fill="#FF9F43"/>`,
};
const iconSvg = (body, cls) => uniq(`<svg class="${cls}" viewBox="-3 -3 46 46" xmlns="${NS}" aria-hidden="true">${stickerDefs(1.8, 'stI')}${st(body, 'stI')}</svg>`);
export const icon = (id) => iconSvg(ICON_BODY[id] || '', 'ico');
export const badgeIcon = (id) => iconSvg(BADGE_BODY[id] || '', 'bico');
export { spark, st };
// 한 화면에 그림이 여러 개라도 id가 겹치지 않게(숨은 그림의 id를 빌려 쓰면 안 보일 수 있어요)
let uidN = 0;
export function uniq(svg) {
  const n = ++uidN;
  return svg.replace(/id="([\w-]+)"/g, `id="$1_${n}"`).replace(/url\(#([\w-]+)\)/g, `url(#$1_${n})`);
}
