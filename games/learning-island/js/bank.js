// 배움섬 공통 문제 은행 — 수업 게임 활동지(games/*/data/worksheet.json) 문제를 그대로 써요(새 내용 추가 없음)
// 문제 형식: choice(고르기) · ox · blank(빈칸) · order(순서). 활동지의 write(글쓰기)는 게임에서 빼요.
export const SOURCES = [
  { id: 'robot-maze', label: '코딩 ① 순차' },
  { id: 'snow-match', label: '코딩 ② 반복' },
  { id: 'signal-tap', label: '코딩 ③ 조건' },
];
export const TYPE_KO = { choice: '고르기', ox: 'OX', blank: '빈칸', order: '순서' };

export function normalize(raw, src) {
  const out = [];
  (raw?.questions || []).forEach((q, i) => {
    const base = { id: `${src.id}-${i + 1}`, src: src.id, tag: src.label, q: String(q.q || ''), why: String(q.why || ''), map: Array.isArray(q.map) ? q.map : null };
    if (q.type === 'choice' && Array.isArray(q.options) && Number.isInteger(q.answer) && q.options[q.answer] != null) out.push({ ...base, type: 'choice', options: q.options.map(String), answer: q.answer });
    else if (q.type === 'ox' && typeof q.answer === 'boolean') out.push({ ...base, type: 'ox', answer: q.answer });
    else if (q.type === 'blank' && Array.isArray(q.answer) && q.answer.length) out.push({ ...base, type: 'blank', answer: q.answer.map(String) });
    else if (q.type === 'order' && Array.isArray(q.items) && q.items.length > 1) out.push({ ...base, type: 'order', items: q.items.map(String) });
  });
  return out;
}
const clean = (s) => String(s).replace(/\s+/g, '').toLowerCase();
// 정답 확인: choice → 번호, ox → true/false, blank → 글자(띄어쓰기 무시), order → 순서 배열
export function isRight(q, v) {
  if (q.type === 'choice') return Number(v) === q.answer;
  if (q.type === 'ox') return v === q.answer;
  if (q.type === 'blank') return q.answer.some((a) => clean(a) === clean(v));
  if (q.type === 'order') return Array.isArray(v) && v.length === q.items.length && v.every((x, i) => x === q.items[i]);
  return false;
}
export function answerText(q) {
  if (q.type === 'choice') return q.options[q.answer];
  if (q.type === 'ox') return q.answer ? 'O' : 'X';
  if (q.type === 'blank') return q.answer[0];
  if (q.type === 'order') return q.items.join(' → ');
  return '';
}
export function rng(seed) { let s = (seed >>> 0) || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
export function shuffle(arr, r = Math.random) { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// 한 판 문제: 수업 묶음마다 고르게 섞어 n개(문제가 모자라면 있는 만큼)
export function pickRound(all, n = 10, r = Math.random, types = null) {
  const pool = types ? all.filter((q) => types.includes(q.type)) : all;
  const bySrc = new Map();
  for (const q of shuffle(pool, r)) { if (!bySrc.has(q.src)) bySrc.set(q.src, []); bySrc.get(q.src).push(q); }
  const lists = [...bySrc.values()], out = [];
  while (out.length < n && lists.some((l) => l.length)) for (const l of lists) if (l.length && out.length < n) out.push(l.shift());
  return out;
}
// 브라우저: 세 활동지를 불러와요
export async function loadBank(base = new URL('../../', import.meta.url), fetchImpl = globalThis.fetch) {
  const all = [];
  for (const s of SOURCES) {
    try { const res = await fetchImpl(new URL(`${s.id}/data/worksheet.json`, base)); if (res.ok) all.push(...normalize(await res.json(), s)); } catch { /* 그 묶음은 건너뛰어요 */ }
  }
  return all;
}
