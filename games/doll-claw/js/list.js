// 뽑기 리스트 계산만: items = [{ id, name, left 남은 수, out 뽑은 수 }]
export const MAX = 60, LONG = 20;
export const total = (items) => items.reduce((a, p) => a + p.left, 0);
/** 하나 뽑기: 남은 수가 많은 항목일수록 잘 나와요. 뽑은 항목의 수를 하나 줄이고 돌려줘요 */
export function take(items, rnd = Math.random) { let r = Math.floor(rnd() * total(items)); const p = items.find((q) => (r -= q.left) < 0); if (!p) return null; p.left--; p.out++; return p; }
/** 한 줄에 한 항목씩 더하기. 같은 이름은 개수만 늘려요. 넘쳐서 못 넣은 수를 돌려줘요 */
export function addLines(items, text) {
  let over = 0; for (const line of text.split(/[\r\n]+/)) { const name = [...line.replace(/\t+/g, ' ').trim()].slice(0, LONG).join('').trim(); if (!name) continue; const had = items.find((p) => p.name === name); if (had) had.left = Math.min(99, had.left + 1); else if (items.length >= MAX) over++; else items.push({ id: Math.max(0, ...items.map((p) => p.id)) + 1, name, left: 1, out: 0 }); } return over;
}
