// 모든 나라가 함께 쓰는 블록 규칙. 나라마다 lands/<이름>/missions.js 가 자기 블록을 더해요.
export const TYPES = {
  repeat: { label: '□번 반복하기', kind: 'loop', icon: 'loop', opts: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 16], def: 2, body: true },
  secret: { label: '작품을 누르면', kind: 'event', icon: 'tap', body: true },
};
export const SWATCH = {};
export const b = (type, v, body) => ({ type, v, body });

// 코드 → 할 일 목록(반복은 풀어서). 「작품을 누르면」 안쪽은 바로 하지 않고 묶어서 넘겨요.
//   when: 신호·약속·복제를 기다리는 블록(안쪽은 부를 때만 해요),  send: 그 블록을 부르는 블록,  cond: 몇 번째 반복인지 보는 블록
export const COND = { '홀수 번째': (k) => k % 2 === 1, '짝수 번째': (k) => k % 2 === 0, '3번마다': (k) => k % 3 === 0, '4번마다': (k) => k % 4 === 0 };
export function flatten(list) {
  const out = [], wait = [], LIMIT = 260;
  (function look(l) { for (const x of l) { if (TYPES[x.type].when) wait.push(x); if (x.body) look(x.body); } })(list);
  (function go(l, k, deep) {
    for (const x of l) {
      const T = TYPES[x.type]; if (out.length > LIMIT) break;
      if (x.type === 'repeat') for (let n = 1; n <= x.v; n++) { out.push({ type: 'loop', id: x.id, k: n }); go(x.body, n, deep); }
      else if (x.type === 'secret') out.push({ type: 'secret', id: x.id, todo: flatten(x.body || []).filter((o) => o.type !== 'secret' && o.type !== 'loop') });
      else if (T.ask) out.push({ type: x.type, v: x.v, id: x.id, todo: flatten(x.body || []) });   // 날씨처럼 그때 가서 물어보는 블록
      else if (T.when) continue;
      else if (T.test || T.orelse || T.until || T.times || T.forever) go(x.body || [], k, deep);
      else if (T.cond) { if (COND[x.v](k)) go(x.body, k, deep); }
      else { out.push({ type: x.type, v: x.v, id: x.id }); if (T.send && deep < 4) for (const w of wait) if (TYPES[w.type].when === T.send && w.v === x.v) go(w.body, k, deep + 1); }
    }
  })(list, 0, 0);
  Object.defineProperty(out, 'prog', { value: list });   // vm.js 는 코드를 그대로 받아서 한 줄씩 돌려요
  return out;
}
export const count = (list) => list.reduce((n, x) => n + 1 + (x.body ? count(x.body) : 0), 0);
export const judge = (m, ops) => m.judge(ops);

// 힌트: 지금 코드와 예시 답을 견줘서 다음에 할 일 하나를 골라요.
//   { do: 'run' } | { do: 'add', type, list, i } | { do: 'val', id, v } | { do: 'del', id }
// m.need: 어디에 놓아도 되는 블록 [종류들, 한 번만?] — 순서 비교에서 빼요
export function nextStep(m, prog) {
  if (m.judge(flatten(prog)).ok) return { do: 'run' };
  let mine = prog, ans = m.answer;
  if (m.need) {
    for (const [kinds, once] of m.need) {
      const has = prog.filter((x) => kinds.includes(x.type));
      if (!has.length) return { do: 'add', type: kinds[0], list: prog, i: once ? 0 : prog.length };
      if (once && has[1]) return { do: 'del', id: has[1].id };
    }
    const free = [...m.need.flatMap((n) => n[0]), ...(m.free || [])], main = (l) => l.filter((x) => !free.includes(x.type)); mine = main(prog); ans = main(ans);
  }
  return (function diff(list, want, real) {
    for (let i = 0; i < Math.max(list.length, want.length); i++) {
      const a = list[i], w = want[i], at = a ? real.indexOf(a) : real.length;
      if (!w) return { do: 'del', id: a.id };
      if (!a) return { do: 'add', type: w.type, list: real, i: at };
      if (a.type !== w.type) return want.length > list.length ? { do: 'add', type: w.type, list: real, i: at } : { do: 'del', id: a.id };
      if (w.body) { const d = diff(a.body, w.body, a.body); if (d) return d; }
      if (TYPES[w.type].opts && w.v !== undefined && a.v !== w.v) return { do: 'val', id: a.id, v: w.v };
    }
    return null;
  })(mine, ans, prog) || { do: 'run' };
}

// 비밀 장치 단계(모든 나라의 마지막 공사)
export function secretJudge(ops) {
  const s = ops.filter((o) => o.type === 'secret');
  if (!s.length) return { why: '「작품을 누르면」 블록이 필요해요.' };
  const n = Math.max(...s.map((o) => o.todo.length));
  if (n < 2) return { why: n ? '비밀이 하나 들어 있어요. 하나만 더 넣어 봐요.' : '「작품을 누르면」 안이 비어 있어요. 안에 블록을 넣어 봐요.' };
  return { ok: true };
}

// 「3가지 바꾸기」 블록: 장소 · 손님 · 폭죽 · 불
export const HOME = '원래 자리';
Object.assign(TYPES, {
  place: { label: '장소는 □', pre: true, kind: 'move', icon: 'place', opts: [HOME, '노을', '밤', '바닷속', '달나라', '눈 나라', '운동장'], def: '노을' },
  guest: { label: '손님 □ 부르기', pre: true, kind: 'deco', icon: 'guest', opts: ['올빼미', '관광객', '물고기', '우주인'], def: '올빼미' },
  boom: { label: '폭죽 터뜨리기', pre: true, kind: 'light', icon: 'boom' },
  glow: { label: '불 켜기', pre: true, kind: 'light', icon: 'on' },
});
