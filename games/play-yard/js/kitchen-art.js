// 냠냠 주문 키친 — 재료 그림(코드로 그린 SVG). 층 하나는 가로 25~175, 위쪽 y부터 높이 H만큼
export const H = { bunB: 24, patty: 20, bacon: 12, egg: 16, cheese: 12, lettuce: 13, tomato: 11, onion: 9, pickle: 9, ketchup: 8, hot: 8, bunT: 42 };

// state: 'raw' | 'cooked' | 'burnt' (굽는 재료만)
export function layer(id, y, state = 'cooked') {
  const b = y + H[id];
  switch (id) {
    case 'bunB': return `<path d="M28 ${y + 2} h144 q4 0 4 5 v${H[id] - 12} q0 9 -12 9 h-128 q-12 0 -12 -9 v${-(H[id] - 12)} q0 -5 4 -5z" fill="#E59A4F"/><path d="M30 ${y + 2} h140 v5 h-140z" fill="#F7CF8F"/>`;
    case 'bunT': return `<path d="M24 ${b - 2} q0 -${H[id] - 4} 76 -${H[id] - 2} q76 0 76 ${H[id] - 2} q0 4 -6 4 h-140 q-6 0 -6 -4z" fill="#E59A4F"/><path d="M40 ${y + 16} q30 -14 60 -12" stroke="#F7CF8F" stroke-width="5" fill="none" stroke-linecap="round"/>`
      + [[62, 14], [84, 9], [108, 12], [130, 16], [96, 22], [74, 24], [120, 26]].map(([x, d]) => `<ellipse cx="${x}" cy="${y + d}" rx="3.2" ry="2" fill="#FFF3D6"/>`).join('');
    case 'patty': {
      const c = state === 'raw' ? ['#E89A94', '#D77C76'] : state === 'burnt' ? ['#3A2418', '#22150D'] : ['#8A4A22', '#6B3416'];
      return `<rect x="30" y="${y}" width="140" height="${H[id]}" rx="10" fill="${c[0]}"/><path d="M50 ${y + 7} h20 M88 ${y + 5} h24 M128 ${y + 8} h18 M64 ${y + 14} h16 M104 ${y + 14} h22" stroke="${c[1]}" stroke-width="3" stroke-linecap="round"/>`;
    }
    case 'bacon': {
      const c = state === 'raw' ? ['#F4A8A0', '#FFE3DA'] : state === 'burnt' ? ['#3A2418', '#5A3A28'] : ['#C2452F', '#F6C29A'];
      return `<path d="M32 ${y + 6} q17 -8 34 0 t34 0 t34 0 t34 0" stroke="${c[0]}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M32 ${y + 6} q17 -8 34 0 t34 0 t34 0 t34 0" stroke="${c[1]}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
    }
    case 'egg': {
      const w = state === 'raw' ? '#F6F1E6' : state === 'burnt' ? '#6B5240' : '#FFFFFF';
      return `<path d="M40 ${y + 8} q10 -9 40 -7 q30 -4 50 2 q30 2 30 7 q-6 7 -40 7 h-50 q-36 0 -30 -9z" fill="${w}" stroke="#EADFC8" stroke-width="1.5"/><ellipse cx="96" cy="${y + 7}" rx="13" ry="6" fill="${state === 'burnt' ? '#8A5A1A' : '#F7B500'}"/>`;
    }
    case 'cheese': return `<path d="M26 ${y} h148 v4 l-8 ${H[id] - 2} -10 -6 -12 8 -14 -9 -10 6 v-1 l-14 -6 -12 9 -12 -8 -14 8 -12 -7 -14 8 -10 -6 z" fill="#FFCE3A"/><path d="M26 ${y} h148 v3 h-148z" fill="#FFE07A"/>`;
    case 'lettuce': return `<path d="M24 ${y + 6} q8 -8 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 v4 q-76 8 -152 0z" fill="#7CC96A" stroke="#4E9A42" stroke-width="2"/>`;
    case 'tomato': return [52, 100, 148].map((x) => `<ellipse cx="${x}" cy="${y + 5.5}" rx="23" ry="5.5" fill="#E8463A"/><ellipse cx="${x}" cy="${y + 5}" rx="14" ry="3" fill="#F57A6E"/>`).join('');
    case 'onion': return [56, 100, 144].map((x) => `<ellipse cx="${x}" cy="${y + 4.5}" rx="20" ry="4" fill="none" stroke="#F3E6D3" stroke-width="3.2"/><ellipse cx="${x}" cy="${y + 4.5}" rx="20" ry="4" fill="none" stroke="#D9B79A" stroke-width="1"/>`).join('');
    case 'pickle': return [48, 82, 118, 152].map((x) => `<ellipse cx="${x}" cy="${y + 4.5}" rx="14" ry="4.5" fill="#6FA84B"/><ellipse cx="${x}" cy="${y + 4.2}" rx="8" ry="2.2" fill="#A9D37C"/>`).join('');
    case 'ketchup': return `<path d="M34 ${y + 4} q12 -6 24 0 t24 0 t24 0 t24 0 t24 0 t12 0" stroke="#D7261E" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    case 'hot': return `<path d="M34 ${y + 4} q12 -6 24 0 t24 0 t24 0 t24 0 t24 0 t12 0" stroke="#9E1B12" stroke-width="6" fill="none" stroke-linecap="round"/>` + [60, 100, 140].map((x) => `<circle cx="${x}" cy="${y + 4}" r="2" fill="#FF8A3D"/>`).join('');
    default: return '';
  }
}

// 재료 단추 그림
export function icon(id, state = 'cooked') {
  const h = H[id];
  return `<svg viewBox="18 -4 164 ${h + 8}" aria-hidden="true" preserveAspectRatio="xMidYMid meet">${layer(id, 0, state)}</svg>`;
}

// 접시 위 버거: 아래에서 위로 쌓아요
export function plateSvg(stack) {
  const total = stack.reduce((n, id) => n + H[id] - 2, 0);
  const vh = Math.max(220, total + 60);
  let y = vh - 30, body = '';   // 아래 층부터 그려야 위 층(치즈 등)이 아래를 덮어요
  for (const id of stack) { y -= H[id] - 2; body += layer(id, y); }
  return `<svg viewBox="0 0 200 ${vh}" aria-hidden="true"><ellipse cx="100" cy="${vh - 16}" rx="96" ry="14" fill="#fff"/><ellipse cx="100" cy="${vh - 18}" rx="78" ry="9" fill="#F3EADB"/>${body}</svg>`;
}
