// 작품 하나를 「1차시 고치기 → 2차시 지키기」 수업으로 만들어요. lands/<이름>/missions.js 가 써요.
//   d.types: 이 작품의 블록(짧은 이름) — 표시 뜻은 vm.js 맨 위에 있어요
//   d.fix 3개 · d.mine · d.keep 3개 · d.own: 단계. 단계마다 ask(예상하기) → 고치기 → why(까닭 고르기)
import { TYPES, SWATCH, b, count, flatten } from './core.js';
import { play, simulate, eul } from './vm.js';
import { COLORS } from './rules.js';

const last = (w) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c % 28 > 0; };
const quiz = ([q, o, a, no, yes]) => ({ q, o, a, no, yes });

export function course(d) {
  const T = {}, full = (k) => (d.types[k] || /^c[12]$/.test(k) ? `${d.id}_${k}` : k);
  for (const k in d.types) T[full(k)] = { ...d.types[k], short: k, ...(['when', 'send'].reduce((o, w) => (d.types[k][w] ? { ...o, [w]: `${d.id}_${d.types[k][w]}` } : o), {})) };
  (d.tint || []).forEach((name, i) => { T[`${d.id}_c${i + 1}`] = { label: `${name}${last(name) ? '은' : '는'} □`, kind: 'deco', icon: 'paint', opts: Object.keys(COLORS), def: i ? '딸기색' : '금색', keep: `c${i + 1}`, short: `c${i + 1}` }; });
  Object.assign(TYPES, T); Object.assign(SWATCH, d.swatch || {});
  const read = (l) => l.map(([k, v, body]) => (Array.isArray(v) && !body ? b(full(k), undefined, read(v)) : b(full(k), v, body && read(body))));
  const mk = (s, id, view, more) => {
    const m = { palette: s.pal.map(full), start: read(s.start || []), what: d.what, unit: d.unit, chips: d.chips, ...s, id, view: s.view ?? view, ...more, init: { ...d.init, ...s.init } };
    m.start = read(s.start || []); m.must = (s.must || []).map(([t, w]) => [full(t), w]); if (s.days) m.days = [...s.days];
    if (s.fire) m.fire = (w, c) => s.fire(w, c).map(([k, v]) => [`${d.id}_${k}`, v]);
    // 답이 위험 칸에 따라 달라지면 함수로 적어요
    if (typeof s.ans === 'function') Object.defineProperty(m, 'answer', { get: () => read(s.ans(m.days)), enumerable: true }); else m.answer = read(s.ans);
    if (s.goal === true) { const r = simulate({ ...m, goal: null }, m.answer); m.goal = r.items; } else delete m.goal;
    if (s.ask) { const [q, o, a, then, no] = s.ask; m.guess = { q, o, a, then, no, ...(no ? { strict: true } : { run: true }) }; }
    if (Array.isArray(s.why)) m.why = quiz(s.why);
    m.par = s.par || (more?.free ? 24 : count(m.answer) + 1); m.judge = (ops) => play(m, ops).res; m.steps = (ops) => play(m, ops).steps; m.slow = true;
    if (m.free) { m.free = m.free.map(full); m.need = m.own && m.answer.some((x) => m.free.includes(x.type)) ? [[['guest', 'boom']]] : []; }
    return m;
  };
  const page = ([title, say, x = {}]) => ({ title, say, ...x, ...(x.quiz ? { quiz: quiz(x.quiz) } : {}) });
  const deco = [...(d.tint ? ['c1', 'c2'] : []), 'place'];
  const L1 = [
    { id: 'story1', name: '알아보기', story: true, view: 'show', pages: d.story1.map(page) },
    ...d.fix.map((s, i) => mk({ name: `고치기 ${i + 1}`, goal: true, ...s }, `fix${i + 1}`, i)),
    mk({ name: d.mine.name || '나만의 작품', ...d.mine, pal: [...d.mine.pal, ...deco], done: '', fact: d.mine.fact || '다음 시간에는 이 작품을 위험에서 지켜요.' }, 'mine', d.mine.view ?? 'mine', { mine: true, free: deco }),
  ];
  const L2 = [
    { id: 'story2', name: '두 번째 보고', story: true, view: 'keep', days: undefined, pages: d.story2.map(page) },
    ...d.keep.map((s, i) => mk({ name: `지키기 ${i + 1}`, ...s }, `keep${i + 1}`, 'keep', { guard: true })),
    mk({ name: '내 작품 지키기', learn: '스스로 만들기', title: '친구의 재난 시험!', ...d.own, pal: [...d.own.pal, 'guest', 'boom'], done: '', fact: d.own.fact }, 'own', 'keep', { own: true, guard: true, free: ['guest', 'boom'] }),
  ];
  return {
    ...d, learn: `1차시 ${d.learn1} · 2차시 ${d.learn2}`, missions: [...L1, ...L2], L1, L2,
    story: (v) => (d.tint || []).map((n, i) => v[full(`c${i + 1}`)] && `${v[full(`c${i + 1}`)]} ${n}`),
  };
}
export { eul, flatten };
