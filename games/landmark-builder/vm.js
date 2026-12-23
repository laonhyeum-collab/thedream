// 코드를 한 줄씩 진짜로 돌려 보는 곳. 조건·신호·변수처럼 그때그때 달라지는 블록이 있는 작품은 모두 이것을 써요.
//   simulate(m, prog) → { steps: 화면에 보여 줄 일, items: 놓은 것, why: 잘못된 까닭, days: 지켜 낸 칸 수, c: 마지막 상태 }
// 블록 종류(TYPES 의 표시)
//   act(c, v, m)       할 일 하나. 놓은 것이 있으면 돌려줘요
//   test(c, v, m)      몸통이 있는 「만약」.  elif: 「아니고 만약」,  orelse: 「아니면」 — 바로 위 「만약」에 이어져요
//   until(c, m)        「~할 때까지 반복」.  times(c): 숫자를 변수에서 꺼내는 반복.  forever: 「계속 반복」
//   pre: 첫 칸이 열리기 전에 해도 되는 일(재기·초시계 시작)
//   when / send        신호·약속·복제. send 블록이 같은 이름의 when 블록을 불러요
//   param: 약속에 넣은 수를 c.p 로,  mark: 신호 이름을 c.at 으로 알려 줘요.  m.quiet(c, v): 다시 보내지 않아도 되는 신호
// 위험 칸(m.days): 칸 하나가 하루·한 시간·돌 하나예요. m.dawn(c, 칸) 으로 시작하고 m.dusk(c, 칸, 한 일들) 이 까닭을 돌려주면 거기서 멈춰요
import { TYPES, COND, count } from './core.js';

export function simulate(m, prog) {
  const c = { ...JSON.parse(JSON.stringify(m.init || {})) }, S = [], items = [], hats = [], days = m.days, MAX = 420;
  const r = { steps: S, items, why: '', days: 0, c, uses: new Set() }; let day = 0, open = false, did = [], stop = false, deep = 0;
  (function look(l) { for (const x of l) { r.uses.add(x.type); if (TYPES[x.type].when) hats.push(x); if (x.body) look(x.body); } })(prog);
  const put = (type, x, more) => { S.push({ type, id: x?.id, v: x?.v, ...more, s: { ...c } }); if (S.length > MAX) { stop = true; r.why ||= '코드가 끝없이 돌고 있어요. 무엇이 되면 멈추는지 살펴봐요.'; } };
  const end = () => { if (!open) return; open = false; const w = days[day - 1], bad = m.dusk?.(c, w, did, r) || null; const short = !m.dusk && m.goal && new Set(items.map(key)).size < m.goal.length; put('end', null, { k: day, w, bad: bad || (short ? '!' : null) }); if (bad) { r.why ||= bad; stop = true; } else if (short) stop = true; else r.days = day; };
  const dawn = (x) => { end(); if (stop) return; day++; if (day > days.length) { r.why ||= `${m.dayName || '날'}은 ${days.length}${m.dayUnit || '일'}인데 더 많이 반복했어요. 반복하는 수를 ${days.length}에 맞춰요.`; stop = true; return; } open = true; did = []; c.day = day; m.dawn?.(c, days[day - 1], day); put('day', x, { k: day, w: days[day - 1] }); };
  const call = (T, v) => { if (deep > 7 || m.quiet?.(c, v)) return; deep++; let heard = 0; for (const h of hats) if (TYPES[h.type].when === T.send && (h.v === undefined || h.v === v || TYPES[h.type].param)) { heard++; const p = c.p, q = c.at; if (TYPES[h.type].param) c.p = v; if (TYPES[h.type].mark) c.at = h.v; put('hear', h); go(h.body, 1, 1); c.p = p; if (TYPES[h.type].mark) c.at = q; } deep--; if (!heard) { r.deaf = v ?? true; if (m.deaf) put('deaf', null, { v }); } };
  const isDays = (lv) => days && !m.fire && !m.walk && lv === 0;
  function go(l, lv, k) {
    let took = null;                                // 바로 위 「만약」 묶음에서 이미 맞은 것이 있나
    for (const x of l || []) {
      if (stop) return; const T = TYPES[x.type];
      if (T.when) continue;
      if (T.test) {
        if (T.elif && took === null) { r.why ||= `「${T.label.replace('□', x.v ?? '')}」은 「만약」 바로 아래에 붙여야 해요.`; stop = true; return; }
        if (days && !m.fire && !m.walk && !day && lv === 0) dawn(null); if (stop) return;
        const hit = (!T.elif || !took) && !!T.test(c, x.v, m, x); put('check', x, { hit, skip: !!(T.elif && took) }); took = !!(took && T.elif) || hit; if (hit) go(x.body, lv + 1, k); continue;
      }
      if (T.orelse) { if (took === null) { r.why ||= '「아니면」은 「만약」 바로 아래에 붙여야 해요.'; stop = true; return; } put('check', x, { hit: !took }); if (!took) go(x.body, lv + 1, k); took = null; continue; }
      took = null;
      if (T.cond) { if (COND[x.v](k)) go(x.body, lv + 1, k); continue; }
      if (x.type === 'repeat' || T.times || T.until || T.forever) {
        const n = x.type === 'repeat' ? x.v : T.times ? T.times(c) : T.forever ? (isDays(lv) ? days.length : m.turns || 12) : 40;
        for (let i = 1; i <= n && !stop; i++) {
          if (T.until?.(c, m, x.v)) break; if (T.until && i === 40) { r.why ||= m.lost || '멈추는 때가 오지 않아요. 반복 안에서 앞으로 가고 있나요?'; stop = true; return; }
          if (isDays(lv)) dawn(x); else put('loop', x, { k: i }); if (!stop) go(x.body, lv + 1, i);
        }
        continue;
      }
      if (isDays(lv) && !day && !T.pre) { dawn(null); if (stop) return; }
      const it = T.act?.(c, x.v, m, r); did.push(T.short || x.type); if (it) items.push(it); put(x.type, x, { item: it || null }); if (it?.why) { r.why ||= it.why; stop = true; return; }
      if (T.send) call(T, x.v);
    }
  }
  go(prog, 0, 1);
  if (m.fire && days) for (let i = 0; i < days.length && !stop; i++) { dawn(null); for (const [send, v] of m.fire(days[i], c)) { if (!stop) { m.tick?.(c); call({ send }, v); } } }   // 신호가 밖에서 와요
  if (!stop) end();
  return r;
}

const memo = new WeakMap();
export const play = (m, ops) => { let r = memo.get(ops); if (!r || r.m !== m) { r = { ...simulate(m, ops.prog || []), m }; r.res = check(m, r, ops.prog || []); memo.set(ops, r); } return r; };
export const key = (it) => JSON.stringify(it);
const last = (w) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c % 28 > 0; };
export const eul = (w) => w + (last(w) ? '을' : '를');

// 결과 확인: 돌려 본 결과를 설계도(goal)·위험 칸과 견줘요. steps 에는 잘못 놓은 것 표시(bad)도 남겨요
function check(m, r, prog) {
  const L = r.items, G = m.goal, u = m.unit || '개';
  if (G) { const seen = new Set(), g = new Set(G.map(key)); let i = 0; for (const s of r.steps) if (s.item) { const k = key(s.item); s.bad = m.order ? !G[i] || key(G[i]) !== k : seen.has(k) || !g.has(k); seen.add(k); i++; } }
  if (!count(prog)) return { why: m.none || '아직 블록이 없어요. 위에서 블록을 골라 넣어 봐요.' };
  const early = m.early?.(r, prog); if (early) return { why: early };
  if (r.why) return { why: r.why };
  if (m.days && !m.walk && r.days < m.days.length) return { why: r.days ? m.partial || `${r.days}${m.dayUnit || '일'}만 지켰어요. ${m.days.length}번 반복해야 해요.` : '아직 아무 일도 하지 않아요. 블록을 넣어 봐요.' };
  if (G) {
    if (!L.length) return { why: m.none || `아직 ${eul(m.what)} 놓지 않았어요. 블록을 넣어 봐요.` };
    if (m.order) { const i = L.findIndex((x, k) => k >= G.length || key(x) !== key(G[k])); if (i >= 0) return { why: i >= G.length ? m.over || `${L.length - G.length}${u} 더 많아요. 반복하는 수를 줄여 봐요.` : m.bad }; }
    else { const g = new Set(G.map(key)), seen = new Set(); for (const x of L) { const k = key(x); if (seen.has(k)) return { why: m.dup || '같은 자리에 겹쳤어요. 하나 놓은 다음에는 자리를 옮겨야 해요.' }; if (!g.has(k)) return { why: m.bad }; seen.add(k); } }
    if (L.length < G.length) return { why: m.few || `${eul(m.what)} ${L.length}${u} 놓았어요. ${G.length - L.length}${u} 더 필요해요.` };
  }
  const late = m.late?.(r, prog); if (late) return { why: late };
  for (const [t, why] of m.must || []) if (!r.uses.has(t)) return { why };
  return { ok: true };
}
