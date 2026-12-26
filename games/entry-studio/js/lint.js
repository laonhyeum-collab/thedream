// 🔎 버그 탐정 — 코드를 실행하지 않고 읽어서 이상한 곳을 찾아요(계산만).
//   학생 작품을 고치며 자주 나온 실수 여덟 가지와, 막히기 쉬운 것 몇 가지예요. 글은 content/bugs.js 에 있어요.
import { walk, inner, isHat } from './blocks.js';
const has = (b, ts) => { let y = ts.includes(b.t); inner(b, (q) => { if (ts.includes(q.t)) y = true; }); return y; };
/** → [{ kind, oid, id(블록), v(이름) }] */
export function lint(S) {
  const out = [], sent = new Set(), got = new Set(), set = new Set(), first = {}, scene = (o) => o.sc || 'game';
  let jump = false, back = false;
  const each = (fn) => S.objs.forEach((o) => ((S.code[o.id] || {}).k || []).forEach((h) => fn(o, h)));
  const add = (kind, o, b, v) => { if (!out.some((q) => q.kind === kind && q.oid === o.id && (q.id === b.id || (v && q.v === v)))) out.push({ kind, oid: o.id, id: b.id, v }); };
  each((o, h) => {
    if (h.t === 'when_message_cast') got.add(h.p[0]);
    if (h.t) walk(h.k, (b) => {
      if (/^message_cast/.test(b.t)) sent.add(b.p[0]);
      if (b.t === 'set_variable') set.add(b.p[0]);
      if (b.t === 'start_scene') { if (b.p[0] === 'end') jump = true; else back = true; }
    });
  });
  each((o, h) => {
    if (!h.t) { if (h.k.length) add('loose', o, h.k[0]); return; }
    if (h.t === 'when_message_cast' && !sent.has(h.p[0])) add('nosend', o, h, h.p[0]);
    if (h.t === 'when_scene_start' && scene(o) === 'game' && !back) add('scene', o, h);
    if (h.t === 'when_run_button_click' && scene(o) === 'end' && h.k.length) add('scene2', o, h);
    if (h.t === 'when_scene_start' && scene(o) === 'end' && !jump) add('noend', o, h);
    walk(h.k, (b, up, list, i) => {
      const loop = up.some((q) => q.t === 'repeat_inf' || q.t === 'repeat_while_true' || q.t === 'repeat_basic');
      if (b.t === 'todo' || b.miss) add('todo', o, b);
      else if (/^(_if|if_else)$/.test(b.t) && !b.p[0]) add('always', o, b);
      if (/^(_if|if_else)$/.test(b.t) && !loop && /^when_(run_button_click|scene_start|clone_start)$/.test(h.t) && !has(b, ['get_canvas_input_value']) && has(b, ['is_press_some_key', 'reach_something', 'is_clicked', 'boolean_basic_operator'])) add('once', o, b);
      if (b.t === 'repeat_inf' && i < list.length - 1) { let out1 = false; walk(b.k, (q) => { if (q.t === 'stop_repeat') out1 = true; }); if (!out1) add(list[i + 1].t === 'wait_second' ? 'wait' : 'under', o, list[i + 1]); }
      if (/^message_cast/.test(b.t) && !got.has(b.p[0])) add('nosignal', o, b, b.p[0]);
      if (/^(locate_x|locate_y|locate_xy)$/.test(b.t) && up.some((q) => q.t === 'repeat_inf') && b.p.every((v) => typeof v !== 'object') && up.some((q) => /^(_if|if_else)$/.test(q.t) && has(q, ['is_press_some_key']))) add('stay', o, b);
      if (b.t === 'create_clone') {
        const inf = up.map((q) => q.t).lastIndexOf('repeat_inf');
        if (inf >= 0) {
          const t = b.p[0] === 'self' ? o.id : b.p[0]; let del = false;
          ((S.code[t] || {}).k || []).forEach((q) => { if (q.t) walk(q.k, (z) => { if (z.t === 'delete_clone') del = true; }); });
          if (!del) add('clones', o, b);
          let w = false; walk(up[inf].k, (q) => { if (/wait/.test(q.t)) w = true; }); if (!w) add('fast', o, b);
        }
      }
      const see = (q) => { if (q.t === 'get_variable') first[q.p[0]] = first[q.p[0]] || [o, b]; };
      see(b); inner(b, see); if (b.t === 'change_variable') first[b.p[0]] = first[b.p[0]] || [o, b];
    });
  });
  for (const [v, [o, b]] of Object.entries(first)) if (!set.has(v)) add('novalue', o, b, v);
  return out;
}
/** '시작하기 > repeat_inf > _if[is_press_some_key] > move_x' 처럼 적은 짜임이 코드에 있나 (사이에 다른 블록이 껴도 돼요) */
export function matches(S, path) {
  const steps = path.split('>').map((s) => { const m = s.trim().match(/^([\w|]+)(?:\[(\w+)\])?$/); return { t: m[1].split('|'), in: m[2] }; });
  const fit = (b, st) => st.t.includes(b.t) && (!st.in || has(b, [st.in]));
  let ok = false;
  const go = (b, k) => { if (ok) return; const n = fit(b, steps[k]) ? k + 1 : k; if (n === steps.length) { ok = true; return; } (b.k || []).concat(b.k2 || []).forEach((q) => go(q, n)); };
  S.objs.forEach((o) => ((S.code[o.id] || {}).k || []).forEach((h) => { if (h.t && isHat(h.t)) go(h, 0); }));
  return ok;
}
