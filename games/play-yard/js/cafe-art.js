// ☕ 카페 가게 그림(코드로 그린 SVG): 재료 단추 · 커피 기계 칸 · 투명 컵에 층층이 담기
const COL = { shot: '#5A3216', foam: '#FFF7EA', water: '#C99A6B', milk: '#FFFDF6', choco: '#6B3A1E', berry: '#F27A8F', lemon: '#FFDF4F', soda: '#F1F8E9' };
let uid = 0;

// 컵 속 한 층(가로 0~120, 높이 h) — x0,y는 왼쪽 위
function band(id, x0, y, w, h) {
  const c = COL[id];
  if (id === 'ice') return `<rect x="${x0}" y="${y}" width="${w}" height="${h}" fill="#F4FBF7" opacity=".7"/>` + [0.12, 0.42, 0.72].map((f, i) => `<rect x="${x0 + w * f}" y="${y + h * 0.12 + (i % 2) * h * 0.1}" width="${h * 0.78}" height="${h * 0.72}" rx="${h * 0.16}" fill="#FFFFFF" stroke="#C9DDD3" stroke-width="2" transform="rotate(${i * 9 - 8} ${x0 + w * f + h * 0.4} ${y + h / 2})"/>`).join('');
  if (id === 'pearl') return `<rect x="${x0}" y="${y}" width="${w}" height="${h}" fill="#F3E6D6"/>` + Array.from({ length: 7 }, (_, i) => `<circle cx="${x0 + 9 + i * (w - 18) / 6}" cy="${y + h * (i % 2 ? 0.38 : 0.64)}" r="${Math.min(7, h * 0.3)}" fill="#3B2418"/>`).join('');
  if (id === 'cream') return '';
  let s = `<rect x="${x0}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
  if (id === 'soda' || id === 'foam') s += [0.15, 0.35, 0.55, 0.78, 0.25, 0.66].map((f, i) => `<circle cx="${x0 + w * f}" cy="${y + h * (i < 4 ? 0.35 : 0.72)}" r="${2 + (i % 3)}" fill="none" stroke="${id === 'soda' ? '#9CC89A' : '#E8D8BE'}" stroke-width="1.5"/>`).join('');
  if (id === 'milk') s += `<path d="M${x0} ${y + 1} h${w}" stroke="#F0E6D2" stroke-width="2"/>`;
  return s;
}
const cream = (cx, y, w) => `<g><ellipse cx="${cx}" cy="${y}" rx="${w * 0.46}" ry="12" fill="#FFFFFF" stroke="#EDE1CC" stroke-width="2"/><ellipse cx="${cx}" cy="${y - 10}" rx="${w * 0.32}" ry="11" fill="#FFFFFF" stroke="#EDE1CC" stroke-width="2"/><ellipse cx="${cx}" cy="${y - 20}" rx="${w * 0.17}" ry="9" fill="#FFFFFF" stroke="#EDE1CC" stroke-width="2"/></g>`;
const lid = (cx, y, w) => `<path d="M${cx - w / 2 - 6} ${y} h${w + 12} q4 0 3 -6 q-10 -26 -${w / 2 + 9} -26 q-${w / 2 - 1} 0 -${w / 2 + 11} 26 q-1 6 3 6z" fill="#FFFFFF" stroke="#D7C7AE" stroke-width="3"/><rect x="${cx - 4}" y="${y - 44}" width="8" height="22" rx="3" fill="#F2A93B"/>`;

// 투명 컵: stack[0]이 컵이면 컵을 그리고, 안에 아래부터 층층이
export function cupSvg(stack) {
  const id = 'cc' + ++uid;
  const T = 70, B = 236, TL = 44, TR = 156, BL = 58, BR = 142;
  let s = `<svg viewBox="0 0 200 260" aria-hidden="true"><ellipse cx="100" cy="246" rx="80" ry="10" fill="#fff" opacity=".9"/>`;
  if (stack[0] !== 'cup') return s + (stack.length ? '' : '') + '</svg>';
  const inside = stack.slice(1).filter((x) => x !== 'lid' && x !== 'cream');
  const n = Math.max(inside.length, 1), h = Math.min(30, (B - T - 10) / n);
  s += `<defs><clipPath id="${id}"><path d="M${TL} ${T} H${TR} L${BR} ${B} H${BL}z"/></clipPath></defs><g clip-path="url(#${id})">`;
  let y = B; for (const x of inside) { y -= h; s += band(x, 30, y, 140, h + 0.6); }
  s += '</g>';
  s += `<path d="M${TL} ${T} H${TR} L${BR} ${B} H${BL}z" fill="#FFFFFF" fill-opacity=".18" stroke="#B9A88E" stroke-width="4" stroke-linejoin="round"/><path d="M${TL + 10} ${T + 10} L${BL + 9} ${B - 12}" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>`;
  const creams = stack.filter((x) => x === 'cream').length;
  const top = Math.min(y, B) ;
  for (let k = 0; k < creams; k++) s += cream(100, top - 2 - k * 14, 96);
  if (stack.includes('lid')) s += lid(100, T + 2, TR - TL);
  return s + '</svg>';
}

// 단추 그림: 작은 그림 하나씩
export function cafeIcon(id, st = 'cooked') {
  const dim = st === 'burnt' ? ' opacity=".45"' : '';
  let g;
  if (id === 'cup') g = `<path d="M14 6 H46 L42 40 H18z" fill="#FFFFFF" stroke="#B9A88E" stroke-width="3" stroke-linejoin="round"/>`;
  else if (id === 'lid') g = `<path d="M8 32 h44 q3 0 2 -5 q-6 -15 -24 -15 q-18 0 -24 15 q-1 5 2 5z" fill="#fff" stroke="#D7C7AE" stroke-width="3"/><rect x="27" y="2" width="6" height="12" rx="2" fill="#F2A93B"/>`;
  else if (id === 'shot') g = `<path d="M16 14 h24 v14 q0 10 -12 10 q-12 0 -12 -10z" fill="#FFFFFF" stroke="#B9A88E" stroke-width="2.5"/><path d="M40 18 q8 0 8 6 q0 6 -8 6" fill="none" stroke="#B9A88E" stroke-width="2.5"/><ellipse cx="28" cy="16" rx="11" ry="3" fill="${st === 'raw' ? '#A8794F' : '#5A3216'}"/>`;
  else if (id === 'ice') g = `<rect x="10" y="12" width="18" height="18" rx="4" fill="#fff" stroke="#C9DDD3" stroke-width="2.5" transform="rotate(-10 19 21)"/><rect x="31" y="16" width="18" height="18" rx="4" fill="#fff" stroke="#C9DDD3" stroke-width="2.5" transform="rotate(12 40 25)"/>`;
  else if (id === 'pearl') g = [[18, 26], [30, 30], [42, 26], [24, 16], [36, 16]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="${st === 'raw' ? '#C9B49A' : '#3B2418'}"/>`).join('');
  else if (id === 'cream') g = `<ellipse cx="30" cy="32" rx="20" ry="7" fill="#fff" stroke="#EDE1CC" stroke-width="2"/><ellipse cx="30" cy="23" rx="14" ry="7" fill="#fff" stroke="#EDE1CC" stroke-width="2"/><ellipse cx="30" cy="14" rx="7" ry="6" fill="#fff" stroke="#EDE1CC" stroke-width="2"/>`;
  else if (id === 'foam') g = `<path d="M14 8 H46 L42 40 H18z" fill="#fff" stroke="#B9A88E" stroke-width="2.5"/><path d="M15 16 H45 L42 40 H18z" fill="${st === 'raw' ? '#F6EFE2' : '#FFF7EA'}"/>` + (st === 'raw' ? '' : `<path d="M22 4 q-4 -4 0 -8 M30 4 q-4 -4 0 -8 M38 4 q-4 -4 0 -8" transform="translate(0 6)" stroke="#E0C9A6" stroke-width="2" fill="none" stroke-linecap="round"/>`);
  else g = `<path d="M18 10 h24 v4 l4 6 v18 q0 3 -3 3 h-26 q-3 0 -3 -3 v-18 l4 -6z" fill="${COL[id]}" stroke="#B9A88E" stroke-width="2.5" stroke-linejoin="round"/><rect x="20" y="4" width="20" height="7" rx="2" fill="#B9A88E"/>`;
  return `<svg viewBox="0 0 60 44" aria-hidden="true"${dim}>${g}</svg>`;
}
