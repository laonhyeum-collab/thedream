// 생각 퍼즐 세계 여행 — 그림(도형으로만, 그림 파일 없음)
// 나라마다 그림은 랜드마크 1 · 국기 1 · 나라 특징 1~2개만

// ── 국기 ──
function trigram(bars, rot) {
  // bars: 가운데에서 바깥쪽으로 3줄, true=긴 막대, false=끊긴 막대. 국기 높이 2 기준
  const bw = 0.5, bh = 2 / 24, gap = 2 / 48, cut = 2 / 24, start = 0.75;
  let s = '';
  bars.forEach((full, i) => {
    const y = -(start + i * (bh + gap)) - bh;
    if (full) s += `<rect x="${-bw / 2}" y="${y}" width="${bw}" height="${bh}"/>`;
    else s += `<rect x="${-bw / 2}" y="${y}" width="${(bw - cut) / 2}" height="${bh}"/><rect x="${cut / 2}" y="${y}" width="${(bw - cut) / 2}" height="${bh}"/>`;
  });
  return `<g transform="rotate(${rot})" fill="#000">${s}</g>`;
}
const FLAGS = {
  kr: () => {
    const r = 0.5, a = Math.atan2(2, 3) * 180 / Math.PI, t = 90 - a;
    return `<svg viewBox="-1.5 -1 3 2" xmlns="http://www.w3.org/2000/svg"><rect x="-1.5" y="-1" width="3" height="2" fill="#fff"/>
<g transform="rotate(${a})"><circle r="${r}" fill="#0047A0"/><path fill="#CD2E3A" d="M ${-r} 0 A ${r} ${r} 0 0 1 ${r} 0 A ${r / 2} ${r / 2} 0 0 0 0 0 A ${r / 2} ${r / 2} 0 0 1 ${-r} 0 Z"/></g>
${trigram([true, true, true], -t)}${trigram([false, true, false], t)}${trigram([true, false, true], -180 + t)}${trigram([false, false, false], 180 - t)}</svg>`;
  },
  jp: () => `<svg viewBox="0 0 3 2" xmlns="http://www.w3.org/2000/svg"><rect width="3" height="2" fill="#fff"/><circle cx="1.5" cy="1" r="0.6" fill="#BC002D"/></svg>`,
};
export const flagSvg = (id) => (FLAGS[id] ? FLAGS[id]() : `<svg viewBox="0 0 3 2" xmlns="http://www.w3.org/2000/svg"><rect width="3" height="2" rx=".15" fill="#efe3cc" stroke="#c9b48e" stroke-width=".06"/><text x="1.5" y="1.32" font-size="1" text-anchor="middle" fill="#a8916a">?</text></svg>`);
export const hasFlag = (id) => !!FLAGS[id];

// ── 랜드마크 ──
const LANDMARK = {
  kr: `<svg viewBox="0 0 220 160" xmlns="http://www.w3.org/2000/svg">
  <ellipse cx="110" cy="150" rx="104" ry="8" fill="#000" opacity=".08"/>
  <path d="M22 150 L34 96 H186 L198 150 Z" fill="#CFC2A8"/>
  <g stroke="#B5A486" stroke-width="1.5" fill="none"><path d="M28 124 H192 M24 138 H196 M31 110 H189"/><path d="M60 96 V110 M100 96 V110 M140 96 V110 M175 96 V110 M45 110 V124 M80 110 V124 M160 110 V124 M195 124 M40 124 V138 M178 110 V124 M60 124 V138 M160 124 V138 M190 138"/></g>
  <path d="M90 150 V122 A20 20 0 0 1 130 122 V150 Z" fill="#4A3426"/>
  <path d="M95 150 V123 A15 15 0 0 1 125 123 V150 Z" fill="#6B4A35"/>
  <rect x="44" y="76" width="132" height="20" fill="#B8423A"/>
  <g fill="#4F8A5B"><rect x="44" y="76" width="132" height="5"/></g>
  <g fill="#7A2E28"><rect x="52" y="76" width="6" height="20"/><rect x="86" y="76" width="6" height="20"/><rect x="128" y="76" width="6" height="20"/><rect x="162" y="76" width="6" height="20"/></g>
  <path d="M18 80 Q40 70 60 64 H160 Q180 70 202 80 Q170 74 110 74 Q50 74 18 80 Z" fill="#4D4A4A"/>
  <path d="M28 76 Q60 58 70 50 H150 Q160 58 192 76 Q150 66 110 66 Q70 66 28 76 Z" fill="#5E5A59"/>
  <rect x="64" y="34" width="92" height="16" fill="#B8423A"/><rect x="64" y="34" width="92" height="4" fill="#4F8A5B"/>
  <g fill="#7A2E28"><rect x="72" y="34" width="5" height="16"/><rect x="107" y="34" width="6" height="16"/><rect x="143" y="34" width="5" height="16"/></g>
  <rect x="96" y="38" width="28" height="11" rx="1.5" fill="#2F2A28"/><text x="110" y="47" font-size="8" text-anchor="middle" fill="#F2C230" font-family="serif">崇禮門</text>
  <path d="M40 38 Q70 22 80 12 H140 Q150 22 180 38 Q145 30 110 30 Q75 30 40 38 Z" fill="#4D4A4A"/>
  <path d="M74 14 H146 L140 8 H80 Z" fill="#3A3737"/>
</svg>`,
  jp: `<svg viewBox="0 0 220 160" xmlns="http://www.w3.org/2000/svg">
  <circle cx="176" cy="36" r="18" fill="#E8604F" opacity=".85"/>
  <path d="M4 150 C46 132 72 84 90 50 L98 47 L104 51 L110 48 L116 51 L122 47 L130 50 C148 84 174 132 216 150 Z" fill="#8B7A6A"/>
  <path d="M90 50 L98 47 L104 51 L110 48 L116 51 L122 47 L130 50 C134 58 139 67 144 76 L136 72 L128 82 L120 72 L110 84 L100 72 L92 82 L84 72 L76 76 C81 67 86 58 90 50 Z" fill="#FFFFFF"/>
  <path d="M98 47 L104 51 L110 48 L116 51 L122 47" fill="none" stroke="#C9C2BA" stroke-width="2" stroke-linejoin="round"/>
  <path d="M4 150 C30 138 50 120 66 100 C80 120 120 128 160 120 C180 132 200 144 216 150 Z" fill="#6F8F55"/>
  <g fill="#F4B6C2"><circle cx="30" cy="140" r="12"/><circle cx="44" cy="134" r="10"/><circle cx="190" cy="140" r="12"/><circle cx="176" cy="135" r="9"/></g>
  <g fill="#E88AA0"><circle cx="36" cy="142" r="5"/><circle cx="184" cy="141" r="5"/></g>
</svg>`,
};
export const landmarkSvg = (id) => LANDMARK[id] || '';

// ── 나라 특징 ──
const FEAT = {
  한복: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><path d="M30 18 L50 26 L70 18 L88 34 L78 44 L70 38 V48 H30 V38 L22 44 L12 34 Z" fill="#F6C1CC"/><path d="M12 34 L22 44 L26 40 L16 30 Z M88 34 L78 44 L74 40 L84 30 Z" fill="#4F9A5A"/><path d="M40 20 L50 34 L60 20 L56 18 L50 27 L44 18 Z" fill="#fff"/><path d="M50 34 L44 52 M50 34 L58 54" stroke="#E25A4B" stroke-width="4" stroke-linecap="round"/><path d="M30 48 H70 L84 94 H16 Z" fill="#E25A4B"/><path d="M30 48 H70 L72 54 H28 Z" fill="#C8453B"/></svg>`,
  김치: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><ellipse cx="50" cy="30" rx="22" ry="8" fill="#5A3A26"/><path d="M28 30 Q14 58 30 88 H70 Q86 58 72 30 Z" fill="#8A5A3B"/><path d="M24 52 Q50 60 76 52" stroke="#6B4430" stroke-width="3" fill="none"/><ellipse cx="50" cy="30" rx="18" ry="5" fill="#E25A4B"/><path d="M36 28 Q44 14 52 26 Q58 12 66 28" fill="#7FA35B"/><path d="M40 29 Q48 20 56 29" fill="#C8453B"/></svg>`,
  벚꽃: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><g transform="translate(50 52)">${[0, 72, 144, 216, 288].map((d) => `<path transform="rotate(${d})" d="M0 0 C-14 -12 -14 -32 -4 -38 L0 -32 L4 -38 C14 -32 14 -12 0 0 Z" fill="#F6C1CC" stroke="#E88AA0" stroke-width="1.5"/>`).join('')}<circle r="7" fill="#F2C230"/><circle r="3" fill="#E8738A"/></g></svg>`,
  초밥: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><ellipse cx="50" cy="78" rx="40" ry="8" fill="#000" opacity=".08"/><rect x="16" y="50" width="68" height="26" rx="12" fill="#FFFDF6" stroke="#E6DCC6" stroke-width="2"/><path d="M12 52 Q14 34 34 34 H70 Q90 34 90 50 Q88 58 78 56 H20 Q12 58 12 52 Z" fill="#F0A33A"/><path d="M26 38 L34 54 M44 36 L52 54 M62 36 L70 54" stroke="#FFE2BF" stroke-width="4" stroke-linecap="round"/></svg>`,
};
export const featSvg = (name) => FEAT[name] || '';

// ── 배·사람·여권 무늬 ──
export const shipSvg = `<svg viewBox="0 0 48 40" xmlns="http://www.w3.org/2000/svg"><path d="M24 4 V28" stroke="#5B4636" stroke-width="2.5"/><path d="M26 6 L42 26 H26 Z" fill="#FFF6E6" stroke="#5B4636" stroke-width="1.5"/><path d="M22 9 L9 26 H22 Z" fill="#F2C230" stroke="#5B4636" stroke-width="1.5"/><path d="M24 4 L34 7 L24 10 Z" fill="#E25A4B"/><path d="M3 28 H45 L39 38 H9 Z" fill="#C8453B" stroke="#7A2E28" stroke-width="1.5"/><circle cx="17" cy="33" r="1.8" fill="#FFF6E6"/><circle cx="24" cy="33" r="1.8" fill="#FFF6E6"/><circle cx="31" cy="33" r="1.8" fill="#FFF6E6"/></svg>`;

export const LOOKS = {
  skin: ['#FFE0C9', '#F1C29A', '#C98E62'],
  hair: ['#3B2A22', '#6B4430', '#A0522D'],
  shirt: ['#E25A4B', '#4F9A5A', '#F2C230'],
};
// 여권 사진 자리: 실제 사진 대신 탐험대원 캐릭터(사람)
export function personSvg(look = {}) {
  const sk = LOOKS.skin[look.skin | 0] || LOOKS.skin[0], hr = LOOKS.hair[look.hair | 0] || LOOKS.hair[0], sh = LOOKS.shirt[look.shirt | 0] || LOOKS.shirt[0];
  return `<svg viewBox="0 0 100 120" xmlns="http://www.w3.org/2000/svg"><rect width="100" height="120" fill="#F3EAD7"/>
<path d="M14 120 Q16 88 50 86 Q84 88 86 120 Z" fill="${sh}"/><path d="M40 86 L50 98 L60 86" fill="#FFF6E6"/><rect x="43" y="74" width="14" height="14" rx="5" fill="${sk}"/>
<circle cx="50" cy="54" r="25" fill="${sk}"/><path d="M25 54 Q24 30 50 28 Q76 30 75 54 Q70 40 50 40 Q30 40 25 54 Z" fill="${hr}"/>
<circle cx="41" cy="56" r="3.2" fill="#2F2A28"/><circle cx="59" cy="56" r="3.2" fill="#2F2A28"/><circle cx="42" cy="55" r="1" fill="#fff"/><circle cx="60" cy="55" r="1" fill="#fff"/>
<path d="M43 66 Q50 72 57 66" stroke="#8A3B2E" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="34" cy="64" r="4" fill="#F08DA6" opacity=".5"/><circle cx="66" cy="64" r="4" fill="#F08DA6" opacity=".5"/>
<ellipse cx="50" cy="32" rx="34" ry="6" fill="#C9A26B"/><path d="M30 32 Q30 12 50 12 Q70 12 70 32 Z" fill="#D9B47C"/><rect x="30" y="25" width="40" height="5" fill="#8A5A3B"/></svg>`;
}
// 여권 표지 무늬: 나침반 + 퍼즐 조각(실제 나라 문장 아님)
export const emblemSvg = `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="#D8B45A" stroke-width="3"><circle cx="60" cy="60" r="54"/><circle cx="60" cy="60" r="46" stroke-width="1.5"/></g>
<g fill="#D8B45A"><path d="M60 10 L67 53 L60 60 L53 53 Z"/><path d="M60 110 L67 67 L60 60 L53 67 Z" opacity=".75"/><path d="M10 60 L53 53 L60 60 L53 67 Z" opacity=".75"/><path d="M110 60 L67 53 L60 60 L67 67 Z" opacity=".75"/>
<path d="M60 60 L84 36 L70 56 Z M60 60 L36 84 L50 64 Z M60 60 L36 36 L56 50 Z M60 60 L84 84 L64 70 Z" opacity=".5"/></g>
<path d="M50 50 h7 a4 4 0 1 1 6 0 h7 v7 a4 4 0 1 1 0 6 v7 h-20 Z" fill="#1B2A49" stroke="#D8B45A" stroke-width="2"/></svg>`;

// 🔢 숫자 추리 그림: 항아리 / 접시
export function itemSvg(kind, n) {
  if (kind === 'plate') return `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg"><ellipse cx="40" cy="44" rx="36" ry="26" fill="#FFF6E6" stroke="#E8738A" stroke-width="3"/><ellipse cx="40" cy="44" rx="25" ry="17" fill="none" stroke="#F6C1CC" stroke-width="2"/><text x="40" y="54" font-size="26" text-anchor="middle" fill="#5B4636" font-family="Jua, sans-serif">${n}</text></svg>`;
  return `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg"><ellipse cx="40" cy="14" rx="17" ry="6" fill="#5A3A26"/><path d="M23 14 Q8 40 22 74 H58 Q72 40 57 14 Z" fill="#8A5A3B"/><circle cx="40" cy="46" r="15" fill="#F3E6CF"/><text x="40" y="55" font-size="24" text-anchor="middle" fill="#5A3A26" font-family="Jua, sans-serif">${n}</text></svg>`;
}
