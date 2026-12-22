// 🧩 코드 블록 그림 — 교안 화면(spike.js)과 활동지 앱(note.js)가 같이 써요.
const S = (d, x = '') => `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/>${x}</svg>`;
const REEL = '<circle cx="24" cy="24" r="12.5" fill="#fff" stroke="none"/><g fill="#0072C4" stroke="none"><circle cx="24" cy="17" r="3"/><circle cx="24" cy="31" r="3"/><circle cx="17" cy="24" r="3"/><circle cx="31" cy="24" r="3"/></g>';
const NINE = (f) => `<svg viewBox="0 0 48 48">${[0, 1, 2].map((a) => [0, 1, 2].map((b) => `<rect x="${3 + a * 15}" y="${3 + b * 15}" width="12" height="12" rx="2" fill="${f}"/>`).join('')).join('')}</svg>`;
export const ICON = {
  start: '<svg viewBox="0 0 48 48"><path d="M14 8 L38 24 L14 40Z" fill="#fff" stroke="#fff" stroke-width="5" stroke-linejoin="round"/></svg>',
  'motor.cw': S('M10 36 A19 19 0 1 1 41 32 M46 23 L41 33 L32 28', REEL), 'motor.ccw': S('M38 36 A19 19 0 1 0 7 32 M2 23 L7 33 L16 28', REEL),
  speed: `<svg viewBox="0 0 48 48"><g transform="translate(-2,-7)">${REEL.replace('12.5', '15')}</g><g fill="#BFE8C9"><rect x="22" y="38" width="5" height="8"/><rect x="29" y="33" width="5" height="13"/><rect x="36" y="27" width="5" height="19"/><rect x="43" y="20" width="5" height="26"/></g></svg>`,
  wait: '<svg viewBox="0 0 48 48" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"><path d="M12 5 H36 M12 43 H36 M15 5 V13 L24 24 L33 13 V5 M15 43 V35 L24 24 L33 35 V43"/><path d="M18 42 L24 34 L30 42Z" fill="#fff"/></svg>',
  'light.on': NINE('#FFE469'), 'light.green': NINE('#4FD07A'), 'light.off': NINE('#5C2FC0'), sound: S('M6 18 H14 L25 8 V40 L14 30 H6Z M32 17 Q36 24 32 31 M38 11 Q46 24 38 37'), screen: S('M4 8 H44 V36 H4Z M17 43 H31 M9 31 L19 20 L26 27 L32 21 L39 29'),
  'move.up': S('M24 42 V8 M11 20 L24 7 L37 20'), 'move.right': S('M9 32 A16 16 0 1 1 38 33 M44 23 L38 34 L27 29'), 'move.left': S('M39 32 A16 16 0 1 0 10 33 M4 23 L10 34 L21 29'), loop: S('M8 20 A17 17 0 0 1 39 15 M40 5 V16 H29 M40 28 A17 17 0 0 1 9 33 M8 43 V32 H19'),
};
export const LEVEL = { slow: '느리게', mid: '보통', fast: '빠르게' };
