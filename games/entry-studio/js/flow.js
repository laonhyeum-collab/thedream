// 순서도 ↔ 블록 (계산만). 기획 노트가 하던 「글자를 읽어 블록으로 바꾸기」를 진짜 엔트리 블록으로 이어요.
//   순서도: S.flow[오브젝트] = [{ id, x: '시작하기 버튼을 클릭했을 때', k: [칸…] }]   칸 = { id, t: 'proc|dec|loop|end', x, k?, k2?(아니요), b?, bx? }
//   코드:   S.code[오브젝트] = { k: [시작 블록과 그 아래 { id, t, p, k }], ed: 직접 고쳤나, fx: 고친 뒤 순서도가 바뀌었나 }
import { B, make, text, newId, KEYS } from './blocks.js';

const DIRS = [['오른쪽', 90, 'x', -10, /오른쪽|오른|→/, '39', 'wall_right'], ['왼쪽', 270, 'x', 10, /왼쪽|왼|←/, '37', 'wall_left'], ['위쪽', 0, 'y', -10, /위쪽|위로|↑/, '38', 'wall_up'], ['아래쪽', 180, 'y', 10, /아래쪽|아래|↓/, '40', 'wall_down']];
const dirOf = (s) => DIRS.find((d) => d[4].test(s));
const nn = (s, re) => { const m = s.match(re); return m ? m[1] : null; };
const num = (v, d) => (v == null || v === '' || Number.isNaN(+v) ? d : +v);
const v1 = (t, ...p) => ({ t, p });
const obj = (S, id) => S.objs.find((o) => o.id === id) || {};
// 글자 안에 이름이 들어 있는 다른 오브젝트(긴 이름 먼저). 「반짝이는 산호」를 「산호」라고만 써도 찾아요
function named(S, cur, x) {
  const l = S.objs.filter((o) => o.n && o.id !== cur && o.r !== '배경').sort((a, b) => b.n.length - a.n.length);
  return l.find((o) => x.includes(o.n)) || l.find((o) => o.n.split(/\s+/).some((w) => w.length > 1 && x.includes(w))) || null;
}
function target(S, cur, x) {
  const f = named(S, cur, x); if (f) return f.id;
  if (/마우스/.test(x)) return 'mouse';
  const role = /아이템/.test(x) ? '아이템' : /방해물|장애물|적/.test(x) ? '방해물' : /주인공/.test(x) ? '주인공' : '';
  const g = S.objs.find((o) => o.id !== cur && o.r === role) || S.objs.find((o) => o.id !== cur && o.r !== '배경' && o.n);
  return g ? g.id : 'mouse';
}
const VARS = ['체력', '산소', '점수', '연료', '목숨', '생명', '시간', '레벨', '코인', '배부름', '술래', '정답', '횟수', '행운'];
function varIn(S, x) {
  const all = [...new Set([...(S.vars || []), ...VARS])].sort((a, b) => b.length - a.length);
  const hit = all.map((n) => [n, x.indexOf(n)]).filter(([, i]) => i >= 0).sort((a, b) => a[1] - b[1])[0];
  if (!hit) return null;
  if (hit[0] === '산소' && x.includes('체력')) return '체력';   // 체력(산소)
  return hit[0];
}
const keyOf = (x) => {
  const d = dirOf(x); if (d) return d[5];
  if (/스페이스/.test(x)) return '32'; if (/엔터/.test(x)) return '13';
  const m = x.match(/([a-zA-Z0-9])\s*키/); const k = m && KEYS.find((q) => q[0] === m[1].toLowerCase()); return k ? k[1] : null;
};
function sig(x) {
  let s = (x.match(/[‘'“"「]([^’'”"」]+)[’'”"」]/) || [])[1];
  if (!s) s = x.split('신호')[0].replace(/[을를은는이가]\s*$/, '').trim();
  return s || '신호1';
}
function compare(S, x) {
  const V = v1('get_variable', varIn(S, x) || (S.vars || [])[0] || '점수');
  const T = [[/(-?\d+)\s*(?:보다)?\s*(?:작|적|미만)/, 'LESS'], [/(-?\d+)\s*이하/, 'LESS_OR_EQUAL'], [/(-?\d+)\s*이상/, 'GREATER_OR_EQUAL'], [/(-?\d+)\s*(?:넘|초과|보다\s*(?:큰|크|많))/, 'GREATER'], [/[<＜]\s*(-?\d+)/, 'LESS'], [/[>＞]\s*(-?\d+)/, 'GREATER'], [/≥\s*(-?\d+)/, 'GREATER_OR_EQUAL'], [/≤\s*(-?\d+)/, 'LESS_OR_EQUAL'], [/=\s*(-?\d+)/, 'EQUAL']];
  for (const [re, op] of T) { const m = x.match(re); if (m) return v1('boolean_basic_operator', V, op, +m[1]); }
  if (/없|닳|바닥|다 떨어|다 쓰/.test(x)) return v1('boolean_basic_operator', V, 'LESS', 1);
  const m = x.match(/(-?\d+)/); return v1('boolean_basic_operator', V, m ? 'EQUAL' : 'LESS', m ? +m[1] : 1);
}

// 시작 칸 글자 → 시작 블록 { t, p }
export function hatOf(S, x = '') {
  if (/신호/.test(x)) return v1('when_message_cast', sig(x));
  if (/복제본/.test(x)) return v1('when_clone_start');
  if (/(장면|화면).*시작/.test(x)) return v1('when_scene_start');
  if (/오브젝트.*(클릭|눌)/.test(x)) return v1('when_object_click');
  if (/마우스.*(클릭|눌)/.test(x)) return v1('mouse_clicked');
  if (/키.*(눌|누르)/.test(x) && keyOf(x)) return v1('when_some_key_pressed', keyOf(x));
  return v1('when_run_button_click');
}

// 「하는 일」 칸 → 블록들. 못 알아들으면 todo
export function act(S, cur, x, ctx = {}) {
  const o = [], P = (t, ...p) => o.push(make(t, p)), me = obj(S, cur);
  if (!x) return [make('todo', ['(빈 칸)'])];
  if (/묻고|물어보고/.test(x)) { P('ask_and_wait', (nn(x, /[“"‘'「]([^”"’'」]+)[”"’'」]/) || '무엇일까요?').trim().slice(0, 40)); return o; }
  if (/말하|대사|외치|생각하/.test(x)) { const q = nn(x, /[“"‘'「]([^”"’'」]+)[”"’'」]/) || nn(x, /^(.+?)(?:이?라고|을\(를\)|\s*말하|\s*외치)/), k = /생각/.test(x) ? 'think' : 'speak', s = nn(x, /(\d+(?:\.\d+)?)\s*초/); P('dialog_time', (q || '안녕!').trim().slice(0, 40), num(s, 2), k);  return o; }
  if (/(움직이지|가만히|제자리)/.test(x) && !/움직여/.test(x)) return o;
  if (/바라보|쪽\s*바라/.test(x)) { P('see_angle_object', target(S, cur, x)); return o; }
  if (/복제본/.test(x) && /(삭제|없애|지우)/.test(x)) { P('delete_clone'); return o; }
  if (/복제본/.test(x) && /(만들|생성)/.test(x)) { const t = named(S, cur, x); P('create_clone', t ? t.id : 'self'); return o; }
  if (/반복/.test(x) && /중단|멈추|그만/.test(x)) { P('stop_repeat'); return o; }
  if (/신호/.test(x)) { P(/기다/.test(x) ? 'message_cast_wait' : 'message_cast', sig(x)); return o; }
  if (/말풍선.*지우|말하기.*지우/.test(x)) { P('remove_dialog'); return o; }
  if (/멈추|정지/.test(x) && !/소리/.test(x)) { P('stop_object', /자신의 다른/.test(x) ? 'otherThread' : /자신/.test(x) ? 'thisOnly' : /이 코드/.test(x) ? 'thisThread' : 'all'); return o; }
  if (/(종료|게임\s*오버|끝나는|게임종료|게임 화면|게임화면|장면).*(시작|부르|호출|가기|넘어|바꾸|나오|보여)/.test(x)) { P('start_scene', /게임\s*(화면|장면)/.test(x) && !/종료/.test(x) ? 'game' : 'end'); return o; }
  {
    const m = x.match(/x\s*:?\s*(-?\d+)[^\d-]*y\s*:?\s*(-?\d+)/i);
    if (m) { const s = nn(x, /(\d+(?:\.\d+)?)\s*초/); if (s) P('locate_xy_time', +s, +m[1], +m[2]); else P('locate_xy', +m[1], +m[2]); return o; }
  }
  if (/무작위\s*위치|아무\s*(데|곳)|랜덤\s*위치/.test(x)) { P('locate_xy', v1('calc_rand', -200, 200), v1('calc_rand', -110, 110)); return o; }
  if (/위치로|따라/.test(x) && !/좌표|[xy]\s*:/i.test(x)) { P('locate', target(S, cur, x)); return o; }
  {
    const m = x.match(/(^|[^a-zA-Z])([xyXY])\s*(?:좌표|:)/);
    if (m) {
      const a = m[2].toLowerCase(), R = a === 'x' ? 200 : 110, set = /정하|위치|:/.test(x) || /(으로|로)\s*$/.test(x);
      if (/무작위|랜덤/.test(x)) { P('locate_' + a, v1('calc_rand', -R, R)); return o; }
      const N = nn(x, /(-?\d+)/); P((set ? 'locate_' : 'move_') + a, num(N, set ? 0 : 10)); return o;
    }
  }
  {
    const V = varIn(S, x);
    if (V && !/초 기다/.test(x)) {
      if (/숨기|숨겨/.test(x)) { P('hide_variable', V); return o; } if (/보이|보여/.test(x)) { P('show_variable', V); return o; }
      if (/무작위|랜덤/.test(x)) { const m = x.match(/(\d+)\D+(\d+)/); P('set_variable', V, v1('calc_rand', m ? +m[1] : 1, m ? +m[2] : 10)); return o; }
      const N = num(nn(x, /(\d+)/), null);
      if (/줄|감소|깎|빼|잃|-\s*\d/.test(x)) P('change_variable', V, -(N ?? 1));
      else if (/늘|회복|더하|증가|올|추가|얻|\+/.test(x)) P('change_variable', V, N ?? 1);
      else P('set_variable', V, N ?? (/점수|코인/.test(V) ? 0 : 100));
      return o;
    }
  }
  if (/멀어|밀려|막기|막아|벽/.test(x)) { const d = ctx.wall || dirOf(x) || DIRS[0]; P('move_' + d[2], d[3]); return o; }
  if (/크기/.test(x)) { const N = nn(x, /(-?\d+)/), rel = /만큼|커지|작아|키우|줄이/.test(x); P(rel ? 'change_scale_size' : 'set_scale_size', rel ? (/작아|줄이/.test(x) ? -Math.abs(num(N, 10)) : num(N, 10)) : num(N, 40)); }
  if (/방향/.test(x) && /(정하|바꾸|바꿔|설정|돌|전환|회전)/.test(x)) {
    const turn = /만큼/.test(x) && /(돌|회전)/.test(x);
    if (/무작위|랜덤/.test(x)) { const m = x.match(/(\d+)\D+(\d+)/); P('direction_absolute', v1('calc_rand', m ? +m[1] : 0, m ? +m[2] : 360)); }
    else { const a = nn(x, /(-?\d+)\s*(?:°|도|만큼)?/), d = dirOf(x); P(turn ? 'direction_relative' : 'direction_absolute', a != null ? +a : ctx.angle != null ? ctx.angle : d ? d[1] : me.r === '주인공' ? 90 : 60); }
  } else if (/회전|빙글|돌기/.test(x)) P('rotate_relative', num(nn(x, /(-?\d+)/), 10));
  if (/숨기|숨겨|안 ?보이|사라/.test(x)) P('hide'); else if (/보이|나타/.test(x) && !/다음/.test(x)) P('show');
  if (/움직|걸어|전진|이동하|헤엄|달리|날아/.test(x) && !/방향.*(정하|바꾸|바꿔)/.test(x)) {
    const N = num(nn(x, /(-?\d+)/), 5), d = /이동\s*방향/.test(x) ? null : dirOf(x);
    if (d) P('move_' + d[2], d[1] === 90 || d[1] === 0 ? N : -N); else P('move_direction', N);
  }
  if (/다음 모양|모양.*(바꾸|바꿔|변경)/.test(x)) P('change_to_next_shape', 'next');
  if (/튕/.test(x)) P('bounce_wall');
  if (/소리|효과음|음악/.test(x)) { if (/멈추/.test(x)) P('sound_silent_all'); else P('sound_something_with_block', /쾅|충돌/.test(x) ? 'boom' : /뿅/.test(x) ? 'pop' : /짠|이겼|성공/.test(x) ? 'tada' : 'ding'); }
  if (/기다/.test(x) && !/신호/.test(x)) P('wait_second', num(nn(x, /(\d+(?:\.\d+)?)/), 1));
  if (!o.length) P('todo', x.slice(0, 60));
  return o;
}

// 「물어보기」 칸 → [{ 조건, 안에서 쓸 도움말 }]. 방향키·벽처럼 네 갈래면 네 개
export function ask(S, cur, x, ctx = {}) {
  const d = dirOf(x), neg = /아니|않/.test(x), one = (c, more) => [{ c: neg ? v1('boolean_not', c) : c, ctx: { ...ctx, ...more } }];
  if (/벽/.test(x)) return d ? one(v1('reach_something', d[6]), { wall: d }) : DIRS.map((e) => ({ c: v1('reach_something', e[6]), ctx: { ...ctx, wall: e } }));
  if (/마우스/.test(x) && /(클릭|눌)/.test(x)) return one(v1('is_clicked'));
  if (/대답/.test(x)) { const V = varIn(S, x), n = nn(x, /(-?\d+)/); if (V || n != null) return one(v1('boolean_basic_operator', v1('get_canvas_input_value'), /작/.test(x) ? 'LESS' : /크|큰/.test(x) ? 'GREATER' : 'EQUAL', V ? v1('get_variable', V) : +n)); }
  if (varIn(S, x) && /(작|적|미만|이하|이상|넘|초과|큰|크|많|없|닳|바닥|떨어|\d)/.test(x)) return one(compare(S, x));
  if (/키|눌|입력/.test(x)) {
    const k = keyOf(x); if (k) return one(v1('is_press_some_key', k), d ? { angle: d[1] } : {});
    return DIRS.map((e) => ({ c: v1('is_press_some_key', e[5]), ctx: { ...ctx, angle: e[1] } }));
  }
  if (/충돌|닿|만났|만나|먹|잡|부딪/.test(x)) return one(v1('reach_something', /화면\s*끝|가장자리/.test(x) ? 'wall' : target(S, cur, x)));
  if (/화면\s*끝|가장자리/.test(x)) return one(v1('reach_something', 'wall'));
  return null;
}

const stamp = (list, n) => { list.forEach((b, i) => { b.id = n.id + (i ? '_' + i : ''); b.n = n.id; }); return list; };
const reuse = (b, n) => { const q = JSON.parse(JSON.stringify(b)); q.id = n.id; q.n = n.id; return q; };
function gen(S, cur, list, ctx) {
  const out = [];
  for (const n of list || []) {
    if (n.t === 'end') continue;
    const x = (n.x || '').trim(), kept = n.b && n.bx === n.x ? reuse(n.b, n) : null;   // 코드에서 온 칸은 글자를 안 고쳤으면 그 블록 그대로
    if (kept) {
      const w = n.t === 'dec' && kept.p[0] && kept.p[0].t === 'reach_something' ? DIRS.find((d) => d[6] === kept.p[0].p[0]) : null, a = n.t === 'dec' && kept.p[0] && kept.p[0].t === 'is_press_some_key' ? DIRS.find((d) => d[5] === kept.p[0].p[0]) : null;
      const c2 = { ...ctx, ...(w ? { wall: w } : {}), ...(a ? { angle: a[1] } : {}) };
      if (B[kept.t].k) kept.k = gen(S, cur, n.k, c2); if (B[kept.t].k === 2) kept.k2 = gen(S, cur, n.k2, c2);
      if (kept.t === '_if' && n.k2 && n.k2.length) { kept.t = 'if_else'; kept.k2 = gen(S, cur, n.k2, c2); }
      out.push(kept); continue;
    }
    if (n.t === 'loop') {
      const m = x.match(/(\d+)\s*(?:번|회)/);
      let b;
      if (/때까지|동안/.test(x)) { const q = ask(S, cur, x, ctx); b = make('repeat_while_true', [q ? q[0].c : null, /동안/.test(x) ? 'while' : 'until']); } else b = m ? make('repeat_basic', [+m[1]]) : make('repeat_inf');
      b.k = gen(S, cur, n.k, ctx); out.push(...stamp([b], n));
    } else if (n.t === 'dec') {
      if (/화면\s*끝|가장자리/.test(x) && (n.k || []).length === 1 && /튕/.test(n.k[0].x || '')) { out.push(...stamp([make('bounce_wall')], n)); continue; }   // 엔트리의 튕기기 블록이 스스로 물어봐요
      const q = ask(S, cur, x, ctx);
      if (!q) { const b = make('_if', [null]); b.miss = x || '(빈 칸)'; b.k = gen(S, cur, n.k, ctx); out.push(...stamp([b], n)); continue; }
      out.push(...stamp(q.map((e, i) => {
        const no = n.k2 && n.k2.length && i === q.length - 1, b = make(no ? 'if_else' : '_if', [e.c]);
        b.k = gen(S, cur, n.k, e.ctx); if (no) b.k2 = gen(S, cur, n.k2, ctx);
        if (i) { const re = (l) => l.forEach((z) => { z.id += '~' + i; if (z.k) re(z.k); if (z.k2) re(z.k2); }); re(b.k); }
        return b;
      }), n));
    } else out.push(...stamp(act(S, cur, x, ctx), n));
  }
  return out;
}
/** 순서도 한 묶음(오브젝트 하나) → 코드 */
export function toCode(S, cur) {
  return (S.flow[cur] || []).map((th) => {
    const h = th.b && th.bx === th.x ? reuse(th.b, th) : Object.assign(make(hatOf(S, th.x).t, hatOf(S, th.x).p), { id: th.id, n: th.id });
    h.k = gen(S, cur, th.k, {}); return h;
  });
}
/** 코드 → 순서도. 블록을 기억해 두어(b) 글자를 안 고치면 다시 그대로 돌아와요 */
export function toFlow(S, cur, scripts) {
  const bare = (b) => ({ t: b.t, p: JSON.parse(JSON.stringify(b.p)) });
  const nodes = (l) => (l || []).map((b) => {
    const cond = B[b.t].f[0] === 'c', x = b.miss || (cond && B[b.t].k && !B[b.t].loop ? (b.p[0] ? text(b.p[0], S, cur) : '참') : text(b, S, cur));
    const n = { id: b.id, t: B[b.t].loop ? 'loop' : B[b.t].k ? 'dec' : 'proc', x, b: bare(b), bx: x };
    if (b.t === 'todo' || b.miss) { delete n.b; delete n.bx; }
    if (b.k) n.k = nodes(b.k); if (b.k2) n.k2 = nodes(b.k2); return n;
  });
  return scripts.map((h) => { const x = h.t ? text(h, S, cur) : '시작하기 버튼을 클릭했을 때'; return { id: h.id, x, ...(h.t ? { b: bare(h), bx: x } : {}), k: nodes(h.k) }; });
}
export const newThread = (x = '시작하기 버튼을 클릭했을 때') => ({ id: newId(), x, k: [] });
export const newNode = (t, x = '') => ({ id: newId(), t, x: x || (t === 'loop' ? '계속 반복하기' : t === 'end' ? '끝' : ''), ...(t === 'loop' || t === 'dec' ? { k: [] } : {}) });
/** 순서도를 고친 뒤: 코드를 직접 고치지 않았으면 다시 만들고, 고쳤으면 표시만 해요 */
export function refresh(S, cur) {
  const c = S.code[cur] || (S.code[cur] = { k: [] });
  if (c.ed) { c.fx = true; return false; }
  c.k = toCode(S, cur); c.fx = false; return true;
}
export function refreshAll(S) { S.objs.forEach((o) => { if (!S.code[o.id] || !S.code[o.id].ed) refresh(S, o.id); }); }
/** 목록 안에서 찾기 → { a: 들어 있는 목록, i, up: 바로 위 칸 } */
export function find(list, id, up = null) {
  for (let i = 0; i < (list || []).length; i++) {
    const n = list[i]; if (n.id === id) return { a: list, i, up };
    const r = find(n.k, id, n) || find(n.k2, id, n); if (r) return r;
  }
  return null;
}
