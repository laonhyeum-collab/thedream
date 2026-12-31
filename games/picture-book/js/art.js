// 꼬마 그림책 작가 — 그림(둥글둥글 스티커 느낌): 흰 테두리 + 진한 갈색 선 + 반짝이
// 배지 그림 6개만 있어요. 블록 그림은 icons.js · 입체 물건은 props3d.js

const NS = 'http://www.w3.org/2000/svg';
const O = '#5B3F33';                       // 선 색(진한 갈색)
const ln = (w = 1.6) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

// 스티커 테두리: 모양을 부풀려 흰 테두리 + 아래로 살짝 그림자. r = 테두리 두께
const stickerDefs = (r = 2.6, id = 'stk') => `<defs><filter id="${id}" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB">
  <feMorphology in="SourceAlpha" operator="dilate" radius="${r}" result="d"/>
  <feGaussianBlur in="d" stdDeviation="${r * 0.55}" result="b"/><feOffset in="b" dy="${r * 0.7}" result="o"/>
  <feFlood flood-color="#7A5340" flood-opacity=".28"/><feComposite in2="o" operator="in" result="s"/>
  <feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="w"/>
  <feMerge><feMergeNode in="s"/><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`;
const st = (body, id = 'stk') => `<g filter="url(#${id})">${body}</g>`;

// ── 배지 그림(40×40) ──
const ICON_BODY = {
  right: `<path d="M7 15 H21 V8 L35 20 L21 32 V25 H7 Q5 25 5 23 V17 Q5 15 7 15 Z" fill="#FF8A6B" ${ln(1.8)}/><path d="M9 18 H22" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>`,
  say: `<path d="M8 8 H32 Q36 8 36 12 V24 Q36 28 32 28 H18 L11 34 L12 28 H8 Q4 28 4 24 V12 Q4 8 8 8 Z" fill="#FFFFFF" ${ln(1.8)}/><circle cx="13" cy="18" r="2.4" fill="#FF8A6B"/><circle cx="20" cy="18" r="2.4" fill="#FFC447"/><circle cx="27" cy="18" r="2.4" fill="#7CC77C"/>`,
  repeat: `<g fill="none" ${ln(5.6)}><path d="M9 21 Q9 9 20 9 H27 M31 19 Q31 31 20 31 H13"/></g><g fill="none" stroke="#FF9F43" stroke-width="3.2" stroke-linecap="round"><path d="M9 21 Q9 9 20 9 H27 M31 19 Q31 31 20 31 H13"/></g>
    <path d="M25 3 L33 9 L25 15 Z M15 25 L7 31 L15 37 Z" fill="#FF9F43" ${ln(1.6)}/>`,
};
const BADGE_BODY = {
  cmd: ICON_BODY.right,
  hero: `<g ${ln(1.8)}><path d="M6 13 L13 20 L20 7 L27 20 L34 13 L31 32 H9 Z" fill="#FFD35C"/><circle cx="6" cy="12" r="2.6" fill="#FF8A6B"/><circle cx="20" cy="6" r="2.8" fill="#FF8A6B"/><circle cx="34" cy="12" r="2.6" fill="#FF8A6B"/><circle cx="20" cy="26" r="2.6" fill="#7CC77C"/></g>`,
  loop: ICON_BODY.repeat,
  story: `<g ${ln(1.8)}><path d="M20 10 Q12 5 4 8 V32 Q12 29 20 34 Q28 29 36 32 V8 Q28 5 20 10 Z" fill="#FF9CB4"/><path d="M20 12 Q13 8 7 10 V29 Q13 27 20 31 Q27 27 33 29 V10 Q27 8 20 12 Z" fill="#FFF8EE"/><path d="M20 12 V31" fill="none"/></g>
    <path d="M10 15 Q13 14 16 15.5 M10 20 Q13 19 16 20.5 M24 15.5 Q27 14 30 15 M24 20.5 Q27 19 30 20" stroke="#D9B79A" stroke-width="1.6" stroke-linecap="round" fill="none"/>`,
  voice: ICON_BODY.say,
  author: `<g ${ln(1.6)}><path d="M12 3 L18 15 L14 18 L7 5 Z" fill="#FF8A6B"/><path d="M28 3 L22 15 L26 18 L33 5 Z" fill="#7CC77C"/><circle cx="20" cy="25" r="11" fill="#FFD35C"/><circle cx="20" cy="25" r="7.5" fill="#FFE59A"/></g>
    <path d="M20 19.5 L21.6 23 L25.4 23.3 L22.5 25.7 L23.4 29.4 L20 27.4 L16.6 29.4 L17.5 25.7 L14.6 23.3 L18.4 23 Z" fill="#FF9F43"/>`,
};
const iconSvg = (body, cls) => uniq(`<svg class="${cls}" viewBox="-3 -3 46 46" xmlns="${NS}" aria-hidden="true">${stickerDefs(1.8, 'stI')}${st(body, 'stI')}</svg>`);
export const badgeIcon = (id) => iconSvg(BADGE_BODY[id] || '', 'bico');
// 한 화면에 그림이 여러 개라도 id가 겹치지 않게(숨은 그림의 id를 빌려 쓰면 안 보일 수 있어요)
let uidN = 0;
function uniq(svg) {
  const n = ++uidN;
  return svg.replace(/id="([\w-]+)"/g, `id="$1_${n}"`).replace(/url\(#([\w-]+)\)/g, `url(#$1_${n})`);
}
