// ✏️ 선 그림과 국기
const I = (d) => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const ic = {
  out:I('<path d="M10 3H4v18h6M9 12h12m-5-5 5 5-5 5"/>'),
  home:I('<path d="M3 11.500 12 4l9 7.500M5.500 10v10h13V10M10 20v-5.500h4V20"/>'),
  cam:I('<path d="M3 7.500h4.500L9 5h6l1.500 2.500H21V19H3Z"/><circle cx="12" cy="13" r="3.600"/>'),
  walk:I('<circle cx="13" cy="4.500" r="2"/><path d="m9 21 2.500-6L9 12l1-5 4 2 3 2M11.500 15l4 6M10 7 6.500 9.500V13"/>'),
  pass:I('<rect x="5" y="2.5" width="14" height="19" rx="2"/><circle cx="12" cy="10" r="3.6"/><path d="M8.5 17.5h7"/>'),
  mail:I('<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'),
  map:I('<path d="m3 6 6-2.5 6 2.5 6-2.5v15L15 21l-6-2.5L3 21Z"/><path d="M9 3.5v15M15 6v15"/>'),
  play:I('<circle cx="12" cy="12" r="9.5"/><path d="m10 8.5 6 3.5-6 3.5Z" fill="currentColor"/>'),
  eye:I('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>'),
  code:I('<path d="M4 4h10v4h6v5H10v4H4Z"/>'),
  pen:I('<path d="M5 3h10l4 4v14H5zM9 12h6M9 16h6"/>'),
  puz:I('<path d="M4 8h5a2.2 2.2 0 1 1 4 0h6v5a2.2 2.2 0 1 0 0 4v4H4Z"/>'),
  ship:I('<path d="M3 15h18l-3 5.5H6ZM12 2v13M12 4l7 8h-7M10.5 6 5 12h5.5"/>'),
  ok:I('<path d="m4 12.5 5.5 5.500L20 6.5" stroke-width="3"/>'),
  snow:I('<path d="M12 2v20M3.300 7l17.400 10M20.700 7 3.300 17"/>'),
  file:I('<path d="M12 3v12m-5-5 5 5 5-5M4 20h16"/>'),
  art:I('<path d="M3 20 12 4l9 16ZM8 20v-5h8v5"/>'),
  hop:I('<path d="M12 14V3m-5 5 5-5 5 5M4 20c2.500-3 13.500-3 16 0"/>'),
  face:I('<circle cx="12" cy="8.5" r="5"/><path d="M4 21c1-5 4.5-6.5 8-6.500s7 1.5 8 6.5"/>')
};
export const flag = (cc) => `<img class="fl" src="${new URL(`./flags/${cc}.webp`, import.meta.url).href}" alt="">`;
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// 여권 무늬: 나침반과 퍼즐 조각(실제 나라 문장이 아니에요)
export const emblem = `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="#D8B45A" stroke-width="3"><circle cx="60" cy="60" r="54"/><circle cx="60" cy="60" r="46" stroke-width="1.5"/></g>
<g fill="#D8B45A"><path d="M60 10 L67 53 L60 60 L53 53 Z"/><path d="M60 110 L67 67 L60 60 L53 67 Z" opacity=".75"/><path d="M10 60 L53 53 L60 60 L53 67 Z" opacity=".75"/><path d="M110 60 L67 53 L60 60 L67 67 Z" opacity=".75"/>
<path d="M60 60 L84 36 L70 56 Z M60 60 L36 84 L50 64 Z M60 60 L36 36 L56 50 Z M60 60 L84 84 L64 70 Z" opacity=".5"/></g>
<path d="M50 50 h7 a4 4 0 1 1 6 0 h7 v7 a4 4 0 1 1 0 6 v7 h-20 Z" fill="#22335C" stroke="#D8B45A" stroke-width="2"/></svg>`;
