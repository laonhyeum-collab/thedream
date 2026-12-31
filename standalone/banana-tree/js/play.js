// 계산만: 겹치지 않게 뽑기 · 번호 뽑기 · 세기 · 내 카드 읽기. 화면을 몰라서 시험하기 쉬워요
export const shuffle = (list, rnd = Math.random) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** 다 나올 때까지 같은 것이 다시 나오지 않는 카드 더미. 새로 섞을 때도 방금 나온 것이 바로 또 나오지 않아요 */
export class Deck {
  constructor(list, rnd = Math.random) { this.list = [...list]; this.rnd = rnd; this.left = []; this.last = undefined; }
  next() { if (!this.list.length) return undefined; if (!this.left.length) { this.left = shuffle(this.list, this.rnd); if (this.left.length > 1 && this.left.at(-1) === this.last) this.left.unshift(this.left.pop()); } return (this.last = this.left.pop()); }
  take(n) { const out = []; let guard = 0; while (out.length < Math.min(n, this.list.length) && guard++ < 500) { const c = this.next(); if (!out.includes(c)) out.push(c); } return out; }
}
export const roster = (n, away = []) => Array.from({ length: n }, (_, i) => i + 1).filter((v) => !away.includes(v));
export const clampCount = (v) => Math.max(2, Math.min(40, Math.round(Number(v)) || 24));
export const lines = (text) => [...new Set(String(text || '').split(/\r?\n/).map((s) => s.trim().slice(0, 60)).filter(Boolean))].slice(0, 200);
/** 내 카드 섞기: only 이면 내 카드만. 비어 있으면 원래 카드 */
export const mix = (base, mine, only) => (mine.length ? (only ? mine : [...new Set([...base, ...mine])]) : base);
export class Tally {
  constructor() { this.log = []; }
  add(id) { this.log.push(id); }
  undo() { return this.log.pop(); }
  get total() { return this.log.length; }
  count(id) { return this.log.filter((v) => v === id).length; }
  sorted() { return [...new Set(this.log)].map((id) => [id, this.count(id)]).sort((a, b) => b[1] - a[1]); }
}
export const toFile = (d) => JSON.stringify({ app: 'banana-tree', v: 1, count: d.count, only: !!d.only, warm: d.warm, ask: d.ask, cheer: d.cheer }, null, 1);
export function fromFile(text) { let d; try { d = JSON.parse(text); } catch { return null; } if (!d || d.app !== 'banana-tree') return null; const L = (v) => lines(Array.isArray(v) ? v.join('\n') : ''); return { count: clampCount(d.count), only: !!d.only, warm: L(d.warm), ask: L(d.ask), cheer: L(d.cheer) }; }
/** 바나나 돌리기가 멈추는 때(초): 8~18초 */
export const stopAt = (rnd = Math.random) => 8 + rnd() * 10;
