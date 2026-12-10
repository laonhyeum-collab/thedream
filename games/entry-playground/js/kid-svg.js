// 🏃 아이 캐릭터 뒷모습(SVG) — 「우리 반 게임 월드」에서 꾸민 옷 색·머리·피부·모자 그대로
// 함께 지식 레이스에서 화면 안쪽(아래 → 위)으로 달려가는 모습에 써요.
import { COLORS } from './animals.js';
import { LOOK_OPTS, decodeLook, defaultLook } from './look.js';

const hx = (n) => '#' + Number(n).toString(16).padStart(6, '0');

// 저장소 값 'orange:labca' → { color, hair, style, skin, hat }
export function lookFrom(v, id = '') {
  const m = /^([a-z]{1,12}):(l[a-j]{4})$/.exec(String(v || ''));
  return m ? decodeLook(m[2], m[1], id) : defaultLook(id);
}

export function kidSvg(look) {
  const shirt = (COLORS[look.color] || COLORS.orange).hex;
  const hair = hx(LOOK_OPTS.hair[look.hair]?.hex ?? 0x6B4430);
  const skin = hx(LOOK_OPTS.skin[look.skin]?.hex ?? 0xFFE0C9);
  const st = look.style | 0, hat = look.hat | 0;
  let hairBack = `<circle cx="20" cy="14" r="9.4" fill="${hair}"/>`;
  if (st === 1) hairBack += `<circle cx="9.5" cy="16" r="3.6" fill="${hair}"/><circle cx="30.5" cy="16" r="3.6" fill="${hair}"/>`;
  if (st === 2) hairBack = `<path d="M10.6 14 a9.4 9.4 0 0 1 18.8 0 L30 29 Q20 32 10 29 Z" fill="${hair}"/>`;
  if (st === 3) hairBack += `<path d="M11 10 L13 2 L16 8 L20 0.5 L24 8 L27 2 L29 10 Z" fill="${hair}"/>`;
  const hats = [
    `<ellipse cx="20" cy="8.6" rx="13" ry="3" fill="#C9A15E"/><path d="M12.5 8.6 Q20 -2 27.5 8.6 Z" fill="#B88A45"/><rect x="12.6" y="6.4" width="14.8" height="2" fill="#7A5A2C"/>`,
    `<path d="M11 10.5 Q20 -1 29 10.5 Z" fill="${shirt}"/><rect x="18.5" y="9" width="3" height="2" rx="1" fill="#fff"/>`,
    `<path d="M10.4 14 Q20 -2 29.6 14" fill="none" stroke="#3A3A3A" stroke-width="2.2"/><rect x="7.5" y="12" width="4.4" height="7" rx="2" fill="#E5534B"/><rect x="28.1" y="12" width="4.4" height="7" rx="2" fill="#E5534B"/>`,
    `<path d="M20 6 L12.5 2 L13.5 10 Z M20 6 L27.5 2 L26.5 10 Z" fill="#F27BA6"/><circle cx="20" cy="6" r="2.2" fill="#E0588C"/>`,
    `<path d="M12.5 7.5 L13.5 1 L17 5 L20 0 L23 5 L26.5 1 L27.5 7.5 Z" fill="#F5C531" stroke="#C99A12" stroke-width=".8"/>`,
  ];
  return `<svg class="kid" viewBox="0 0 40 62" aria-hidden="true">
  <ellipse class="sh" cx="20" cy="59.5" rx="11" ry="2.6" fill="rgba(60,40,20,.22)"/>
  <g class="lg l1"><rect x="14" y="40" width="5" height="15" rx="2.5" fill="#5A4636"/><rect x="13" y="53" width="7" height="4" rx="2" fill="#3A2A1A"/></g>
  <g class="lg l2"><rect x="21" y="40" width="5" height="15" rx="2.5" fill="#5A4636"/><rect x="20" y="53" width="7" height="4" rx="2" fill="#3A2A1A"/></g>
  <g class="ar a1"><rect x="7.5" y="24.5" width="4.4" height="13" rx="2.2" fill="${shirt}"/><circle cx="9.7" cy="38" r="2.3" fill="${skin}"/></g>
  <g class="ar a2"><rect x="28.1" y="24.5" width="4.4" height="13" rx="2.2" fill="${shirt}"/><circle cx="30.3" cy="38" r="2.3" fill="${skin}"/></g>
  <rect x="11" y="23" width="18" height="20" rx="6" fill="${shirt}"/>
  <rect x="17.5" y="21" width="5" height="4" fill="${skin}"/>
  <circle cx="10.6" cy="15" r="2" fill="${skin}"/><circle cx="29.4" cy="15" r="2" fill="${skin}"/>
  ${hairBack}${hats[hat] || ''}
</svg>`;
}
