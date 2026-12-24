// 화면 숫자판 + 진짜 키보드
export function makePad(el, press, { minus = false, comma = false, dot = false } = {}) {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', ...(minus ? ['−'] : []), ...(dot ? ['.'] : []), ...(comma ? [','] : []), '지우기'];
  el.replaceChildren(...keys.map((k) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = k === ',' ? '다음 수' : k; if (k.length > 1 || k === ',') b.className = keys.length === 11 ? 'w two' : 'w'; if (k === '.') b.setAttribute('aria-label', '소수점'); if (k === '−') b.setAttribute('aria-label', '빼기 부호'); b.addEventListener('click', () => press(k)); return b; }));
}
export function edit(s, k, { max = 4, list = false } = {}) {
  if (k === '지우기') return s.endsWith(', ') ? s.slice(0, -2) : s.slice(0, -1);
  if (k === ',') return !s || s.endsWith(', ') ? s : `${s}, `;
  if (k === '−') return s.startsWith('−') ? s.slice(1) : `−${s}`;
  if (k === '.') return s.includes('.') ? s : /\d$/.test(s) ? `${s}.` : `${s}0.`;
  const part = list ? s.split(', ').at(-1) : s.replace('−', ''); return part.length >= max ? s : part === '0' ? s.slice(0, -1) + k : s + k;
}
/** 키보드 글자를 숫자판 글자로 */
export const keyOf = (e) => (/^[\d.]$/.test(e.key) ? e.key : e.key === 'Backspace' ? '지우기' : e.key === '-' ? '−' : e.key === ',' || e.key === ' ' ? ',' : e.key === 'Enter' ? '확인' : '');
