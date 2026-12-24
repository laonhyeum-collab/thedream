// 화면에서 푸는 가벼운 문제 고르기: 쉬운 단계에서 식이 짧고 수가 작은 것만 다섯 개. 어려운 계산은 나중에 응용문제로
import { answerOf, textOf } from './answer.mjs';
const HARD = { 0: 0.1, 1: 0.5, 2: 0.6, 5: 0.7, 3: 0.8, 4: 0.9 };
const load = (n) => { const d = n.replace('.', '').replace(/^0+(?=\d)/, ''); return (d.length === 1 ? 0.3 : 0) + [...d].reduce((a, k) => a + (HARD[k] ?? 1.2), 0) * (d.length > 1 ? 1.5 : 0.5) + (/\./.test(n) ? 1 : 0); };
/** 문제의 무게: 숫자가 길고 크며, 기호와 괄호와 분수가 많을수록 무거워요 */
export function weight(p) {
  const t = textOf(p.q), ans = textOf(p.ans), nums = `${t} ${p.svg ? (p.chk?.labels || []).join(' ') : ''}`.match(/\d+(\.\d+)?/g) || [];
  return nums.reduce((a, n) => a + load(n), 0) + opsOf(t) * 2 + (t.match(/ \(/g) || []).length + Math.max(0, t.length - 45) / 8 + (ans.match(/\d+(\.\d+)?/g) || []).reduce((a, n) => a + load(n), 0) * 0.8 + (/\(\d+\/\d+\)/.test(ans) && !/\(\d+\/\d+\)/.test(t) ? 1.5 : 0);
}
const opsOf = (t) => (t.match(/[+−×÷] /g) || []).length;
/** 화면에 내도 되는 문제인지: 기호는 두 개까지, 네 자리 수는 없음, 긴 글도 없음 */
export function isLight(p) {
  const t = textOf(p.q);
  if (p.chk?.t === 'pfac' && p.chk.n > 100) return false;
  if (/^3\.14|\*3\.14/.test(p.chk?.expr || '')) return textOf(p.ans).replace(/\D/g, '').length <= 4;   // 원주율이 들어가면 소수 둘째 자리까지 나와요
  const den = [...t.matchAll(/\/(\d+)\)/g)].map((m) => +m[1]); if (den.length === 2 && Math.max(...den) % Math.min(...den) && den[0] * den[1] > 24) return false;   // 통분이 어려운 분수는 빼요
  if (/①/.test(t)) return t.length < 170;
  return opsOf(t.split('=')[0]) <= 2 && t.length <= 72 && !/\d{4}|\d\.\d\d/.test(t + textOf(p.ans)) && !/\(\d+\/\d\d+\).*\/\d\d/.test(t);
}
const kind = (p) => `${p.chk?.t}${p.chk?.word ? 'w' : ''}|${textOf(p.q).replace(/[−-]?\(?\d+(\.\d+|\/\d+\))?/g, '#').replace(/^[가-힣]+[은는] /, '').slice(0, 26)}`;
export function lightSet(GEN, id, count = 5, seed = Math.floor(Math.random() * 9e7) + 1e7) {
  const seen = new Set(), pool = [];
  for (let k = 0; k < 14; k++) for (const p of GEN.makeProblems(id, 1, 20, seed + k * 977)) { const key = textOf(p.q) + (p.svg || '') + textOf(p.ans); if (seen.has(key)) continue; seen.add(key); if (isLight(p)) pool.push({ ...p, w: weight(p) }); }
  const groups = new Map(); for (const p of pool) { const k = kind(p); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(p); }
  // 종류마다 가벼운 쪽만 남기고, 가벼운 종류부터 돌아가며 하나씩. 글로 된 문제는 두 개까지
  let gs = [...groups.values()].map((g) => { g.sort((a, b) => a.w - b.w); const keep = g.filter((p, i) => i < 3 || p.w <= g[0].w + (g[0].w < 4 ? 3 : 1.5)); return { m: keep[Math.floor(keep.length / 2)].w, word: !!keep[0].chk?.word, g: keep }; }).sort((a, b) => a.m - b.m);
  const base = gs[0]?.m ?? 0; const easy = gs.filter((x) => x.m <= base * 1.6 + 4.5); gs = easy;
  const out = []; let s = seed % 2147483647, words = 0; const r = () => { s = (s * 16807 + 11) % 2147483647; return s / 2147483647; }, plain = gs.some((x) => !x.word);
  for (let i = 0, miss = 0; out.length < count && miss < gs.length; i++) { const x = gs[i % gs.length]; if (!x.g.length || (x.word && plain && words >= 2)) { miss++; continue; } const p = x.g.splice(Math.floor(r() * x.g.length), 1)[0], a = answerOf(p, r); if (!a) continue; miss = 0; if (x.word) words++; out.push({ ...p, a }); }
  // 모자라면 남은 것 가운데 가벼운 것부터 채워요
  for (const p of [...pool].sort((a, b) => a.w - b.w)) { if (out.length >= count) break; if (out.some((x) => x.q === p.q && x.svg === p.svg)) continue; const a = answerOf(p, r); if (a) out.push({ ...p, a }); }
  return out.sort((a, b) => a.w - b.w);
}
