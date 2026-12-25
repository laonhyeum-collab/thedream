// 곱셈 그림 힌트: a씩 b줄 점 그림과 뛰어 세기
const dots = (a, b) => `<svg class="fig" style="width:${a * 34}px" viewBox="0 0 ${a * 26 + 6} ${b * 26 + 6}" role="img" aria-label="${a}개씩 ${b}줄">` + Array.from({ length: a * b }, (_, i) => `<circle cx="${(i % a) * 26 + 16}" cy="${Math.floor(i / a) * 26 + 16}" r="9.5" fill="${Math.floor(i / a) % 2 ? '#F2A033' : '#E0573F'}"/>`).join('') + '</svg>';
const skipRow = (a, b, hide) => `<p class="skip">${Array.from({ length: b }, (_, i) => `<span${i === b - 1 && hide ? ' class="ask"' : ''}>${i === b - 1 && hide ? '?' : a * (i + 1)}</span>`).join('')}</p>`;
export const hint = (a, b) => ({ text: `${a}씩 ${b}번 뛰어 세어 봐요`, html: dots(a, b) + skipRow(a, b, true) });
export const solution = (a, b) => dots(a, b) + skipRow(a, b);
