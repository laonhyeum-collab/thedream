// 계산만: 감정 여섯 장 펼치기 · 카드 열 장 나누기 · 저울 기울기 · 내 카드 읽기
import { FEELS, SAY, DO, JOY_SAY, JOY_DO } from './cards.js';
export const GOAL = 6, SHOW = 10;
export const shuffle = (list, rnd = Math.random) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** 아직 안 나온 감정에서 여섯 장. 기쁜 마음은 한두 장만 섞어요 */
export function dealFeels(used = [], rnd = Math.random) { const left = shuffle(Object.keys(FEELS).filter((k) => !used.includes(k)), rnd), up = left.filter((k) => FEELS[k].up), down = left.filter((k) => !FEELS[k].up), n = Math.min(up.length, 1 + Math.floor(rnd() * 2)); return shuffle([...up.slice(0, n), ...down.slice(0, 6 - n)], rnd); }
export const pool = (up, who, kind) => ({ say: up ? JOY_SAY : SAY, do: up ? JOY_DO : DO })[kind].map((v) => ({ kind, t: v[who === 'adult' ? 1 : 0] ?? v[0] }));
/** 열 장: 말과 행동을 반씩 섞어요. 방금 본 카드(seen)와 이미 올린 카드(on)는 되도록 빼요. 내 카드가 있으면 먼저 넣어요 */
export function dealCards({ up = false, who = 'student', mine = [], only = false, seen = [], on = [] }, rnd = Math.random) {
  const free = (l) => { const a = shuffle(l.filter((c) => !on.includes(c.t)), rnd); return [...a.filter((c) => !seen.includes(c.t)), ...a.filter((c) => seen.includes(c.t))]; }, own = free(mine.map((t) => ({ kind: 'mine', t })));
  if (only && mine.length) return shuffle(own.slice(0, SHOW), rnd);
  const m = own.slice(0, 4), s = free(pool(up, who, 'say')), d = free(pool(up, who, 'do')), rest = SHOW - m.length, half = Math.min(s.length, Math.ceil(rest / 2)); return shuffle([...m, ...s.slice(0, half), ...d.slice(0, rest - half)], rnd);
}
/** 저울 기울기(라디안): + 는 왼쪽(감정)이 내려가요. 카드를 올린 만큼 수평에 가까워져요 */
export const lean = (up, weight, put) => { const v = [0, 0.09, 0.14, 0.19][weight] * Math.max(0, 1 - put / weight); return v ? (up ? -v : v) : 0; };
export const clampCount = (v) => Math.max(2, Math.min(40, Math.round(Number(v)) || 24));
export const nextNo = (n, done, rnd = Math.random) => { let l = Array.from({ length: n }, (_, i) => i + 1).filter((v) => !done.includes(v)); if (!l.length) { done.length = 0; l = Array.from({ length: n }, (_, i) => i + 1); } const v = l[Math.floor(rnd() * l.length)]; done.push(v); return v; };
export const lines = (text) => [...new Set(String(text || '').split(/\r?\n/).map((s) => s.trim().slice(0, 40)).filter(Boolean))].slice(0, 200);
export const toFile = (mine, only) => JSON.stringify({ app: 'mind-scale', v: 1, only: !!only, mine }, null, 1);
export function fromFile(text) { let d; try { d = JSON.parse(text); } catch { return null; } return d?.app === 'mind-scale' && Array.isArray(d.mine) ? { only: !!d.only, mine: lines(d.mine.join('\n')) } : null; }
