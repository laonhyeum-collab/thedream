// 버그 문제를 바르게 고친 예(시험할 때만 써요)
const T = (S, o, i = 0) => S.code[o].k[i], mk = (t, p = [], k) => ({ id: 'fx' + t, t, p, ...(k ? { k } : {}) });
export const FIX = {
  loop: (S) => { const h = T(S, 'a'); h.k = [mk('repeat_inf', [], h.k)]; },
  wait: (S) => { const h = T(S, 'a'); h.k[0].k.push(h.k.pop()); },
  signal: (S) => { T(S, 'b').p[0] = '열려라'; },
  loose: (S) => { T(S, 'a').k.push(...S.code.a.k.pop().k); },
  stay: (S) => { const b = T(S, 'a').k[0].k[0]; b.k = [mk('move_x', [10])]; },
  scene: (S) => { T(S, 'a').t = 'when_run_button_click'; },
  value: (S) => { T(S, 'a').k.unshift(mk('set_variable', ['체력', 3])); },
  clone: (S) => { T(S, 'a', 1).k.push(mk('delete_clone')); },
};
