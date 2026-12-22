// 작품 하나의 단계를 짧게 적으면 규칙(채점·안내·바꾸기 단계)을 만들어 줘요. lands/<이름>/missions.js 가 써요.
//   types: { 이름: { label, kind, icon, opts, def, act(c, v) → 놓은 것 또는 없음 } }.  c 는 지금 상태(자리, 너비, 각도…)
//   stages: 배우는 단계 3개. 설계도(goal)는 예시 답을 돌려서 저절로 만들어요.
import { TYPES, SWATCH, b, count, flatten, secretJudge } from './core.js';

export const COLORS = { 흰색: '#F4EBDA', 금색: '#EDB93C', 딸기색: '#EE8F93', 민트색: '#8CD0AC', 초콜릿색: '#8A5A3C' };
Object.assign(SWATCH, COLORS);
export const key = (it) => JSON.stringify(it);
const last = (w) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c % 28 > 0; };
export const eul = (w) => w + (last(w) ? '을' : '를');

export function trace(m, ops) { const c = { ...m.init }, out = []; for (const o of ops) { const r = TYPES[o.type]?.act?.(c, o.v); if (r) out.push(r); } return out; }

function judge(m, ops) {
  const L = trace(m, ops), G = m.goal, u = m.unit || '개';
  if (m.check) return m.check(L, ops);
  if (!L.length) return { why: m.none || `아직 ${eul(m.what)} 놓지 않았어요. 블록을 넣어 봐요.` };
  if (m.order) {
    const i = L.findIndex((x, k) => k >= G.length || key(x) !== key(G[k]));
    if (i >= 0) return { why: i >= G.length ? (m.over || `${L.length - G.length}번 더 많아요. 하나씩 줄여 봐요.`) : m.bad };
  } else {
    const g = new Set(G.map(key)), seen = new Set();
    for (const x of L) { const k = key(x); if (seen.has(k)) return { why: m.dup || '같은 자리에 겹쳤어요. 하나 놓은 다음에는 자리를 옮겨야 해요.' }; if (!g.has(k)) return { why: m.bad }; seen.add(k); }
  }
  if (L.length < G.length) return { why: m.few || `${eul(m.what)} ${L.length}${u} 놓았어요. ${G.length - L.length}${u} 더 필요해요.` };
  return { ok: true };
}

export function define(d) {
  const T = {}, full = (k) => (d.types[k] || ['c1', 'c2', 'num'].includes(k) ? `${d.id}_${k}` : k);
  for (const k in d.types) T[full(k)] = { ...d.types[k], short: k };
  d.tint.forEach((name, i) => { T[`${d.id}_c${i + 1}`] = { label: `${name}${last(name) ? '은' : '는'} □`, kind: 'deco', icon: 'paint', opts: Object.keys(COLORS), def: i ? '딸기색' : '금색', keep: `c${i + 1}` }; });
  T[`${d.id}_num`] = { label: d.num.label, kind: 'var', icon: d.num.icon || 'copy', opts: d.num.opts, def: d.num.opts[0], keep: 'num' };
  Object.assign(TYPES, T);
  const read = (l) => l.map(([k, v, body]) => (Array.isArray(v) && !body ? b(full(k), undefined, read(v)) : b(full(k), v, body && read(body))));
  const M = d.stages.map((s) => {
    const m = { ...s, init: { ...d.init, ...s.init }, palette: s.palette.map(full), start: read(s.start), answer: read(s.answer) };
    m.goal = trace(m, flatten(m.answer)); m.par = count(m.answer) + 1; m.judge = (ops) => judge(m, ops); return m;
  });
  const cs = d.tint.map((_, i) => full(`c${i + 1}`)), num = full('num');
  M.push({
    id: 'mine', name: d.mine.name, learn: '스스로 만들기', title: d.mine.title, say: d.mine.say, tip: '「장소는 노을」의 흰 칸을 누르면 바닷속이나 달나라로 갈 수 있어요.', think: '장소는 골랐나요? 색도 하나 골라 봐요.',
    palette: ['place', ...cs, num], start: [b('place', '노을')], par: 24, need: [[['place']], [cs]], free: [num], answer: [b('place', '바닷속'), b(cs[0], '딸기색')], done: `세상에 하나뿐인 작품이에요!`, fact: d.mine.fact,
    judge(ops) { const n = (l) => ops.filter((o) => l.includes(o.type)).length; if (!n(['place'])) return { why: '어디에 지을까요? 「장소는」 블록을 넣어 봐요.' }; if (!n(cs)) return { why: `색을 골라 볼까요? 「${T[cs[0]].label.split(' ')[0]}」 블록을 넣어 봐요.` }; return { ok: true }; },
  }, {
    id: 'secret', name: '비밀 장치', learn: '누르면 움직이기', title: '비밀 장치를 숨겨요', say: `${eul(d.tap)} 누르면 깜짝 놀랄 일이 생기게 해요. 「작품을 누르면」 안에 블록을 2개 이상 넣어 주세요.`, tip: `다 지은 다음 ${eul(d.tap)} 눌러 봐요!`, think: '누가 찾아오면 좋을까요? 손님도 부르고 폭죽도 터뜨려 봐요.',
    palette: ['secret', 'guest', 'boom', 'glow'], start: [b('secret', undefined, [])], par: 24, judge: secretJudge, answer: [b('secret', undefined, [b('guest'), b('boom')])], done: '', fact: d.fact,
  });
  return { ...d, missions: M, story: (v) => [...d.tint.map((n, i) => v[cs[i]] && `${v[cs[i]]} ${n}`), v[num] && d.num.story(v[num])] };
}
// 여러 작품이 함께 쓰는 신호·조건 블록
Object.assign(TYPES, { ifk: { label: '만약 □라면', kind: 'var', icon: 'if', opts: ['홀수 번째', '짝수 번째', '3번마다', '4번마다'], def: '홀수 번째', body: true, cond: true } });
