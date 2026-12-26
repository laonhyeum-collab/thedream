// 엔트리 블록 표 — 이름·칸 종류·엔트리 프로그램 안의 자리. 엔트리 엔진(entryjs 4.0.26)에서 뽑은 그대로예요.
//   s: 블록 글자(%1, %2 = 칸) · f: 칸 종류 · d: 처음 값 · e: 엔트리 params 안의 자리 · n: params 개수 · k: 안에 블록이 들어가는 묶음 수
//   칸 종류: n 숫자 · a 각도 · s 글자 · c 판단 · o 오브젝트/마우스 · h 닿는 것 · r 자신/오브젝트 · y 키보드 · m 신호 · v 변수 · sc 장면 · snd 소리 · 배열 = 고르기 [[보일 글자, 값]]
export const CATS = [
  ['start', '시작', '#00B400'], ['flow', '흐름', '#19BAEA'], ['move', '움직임', '#AD3EFB'], ['look', '생김새', '#FF3A61'],
  ['sound', '소리', '#67B100'], ['judge', '판단', '#4562F5'], ['calc', '계산', '#F4AF18'], ['data', '자료', '#DD47D8'],
];
export const COLOR = { ...Object.fromEntries(CATS.map(([k, , c]) => [k, c])), todo: '#8A8178' };
const SAY = [['말하기', 'speak'], ['생각하기', 'think']];
const EFF = [['색깔', 'color'], ['밝기', 'brightness'], ['투명도', 'transparency']];
const CMP = [['=', 'EQUAL'], ['!=', 'NOT_EQUAL'], ['>', 'GREATER'], ['<', 'LESS'], ['≥', 'GREATER_OR_EQUAL'], ['≤', 'LESS_OR_EQUAL']];
const hat = (s, f = [], d = []) => ({ c: 'start', s, f, d, e: f.map((_, i) => i + 1), n: f.length + 1, hat: true });
const st = (c, s, f = [], d = [], more = {}) => ({ c, s, f, d, e: f.map((_, i) => i), n: f.length + 1, ...more });
const val = (c, s, f, d, e, n, kind) => ({ c, s, f, d, e, n, kind });

export const B = {
  when_run_button_click: hat('시작하기 버튼을 클릭했을 때'),
  when_some_key_pressed: hat('%1 키를 눌렀을 때', ['y'], ['32']),
  mouse_clicked: hat('마우스를 클릭했을 때'),
  when_object_click: hat('오브젝트를 클릭했을 때'),
  when_message_cast: hat('%1 신호를 받았을 때', ['m'], ['신호1']),
  when_scene_start: hat('장면이 시작되었을 때'),
  when_clone_start: { ...hat('복제본이 처음 생성되었을 때'), c: 'flow' },
  message_cast: st('start', '%1 신호 보내기', ['m'], ['신호1']),
  message_cast_wait: st('start', '%1 신호 보내고 기다리기', ['m'], ['신호1']),
  start_scene: st('start', '%1 시작하기', ['sc'], ['end']),

  wait_second: st('flow', '%1 초 기다리기', ['n'], [2]),
  repeat_inf: st('flow', '계속 반복하기', [], [], { k: 1, loop: true }),
  repeat_basic: st('flow', '%1 번 반복하기', ['n'], [10], { k: 1, loop: true }),
  repeat_while_true: st('flow', '%1 %2 반복하기', ['c', [['이 될 때까지', 'until'], ['인 동안', 'while']]], [null, 'until'], { k: 1, loop: true }),
  stop_repeat: st('flow', '반복 중단하기'),
  _if: st('flow', '만일 %1 (이)라면', ['c'], [null], { k: 1 }),
  if_else: { ...st('flow', '만일 %1 (이)라면', ['c'], [null], { k: 2 }), n: 3 },
  wait_until_true: st('flow', '%1 이(가) 될 때까지 기다리기', ['c'], [null]),
  stop_object: st('flow', '%1 코드 멈추기', [[['모든', 'all'], ['자신의', 'thisOnly'], ['이', 'thisThread'], ['자신의 다른', 'otherThread']]], ['all']),
  create_clone: st('flow', '%1 의 복제본 만들기', ['r'], ['self']),
  delete_clone: st('flow', '이 복제본 삭제하기'),

  move_direction: st('move', '이동 방향으로 %1 만큼 움직이기', ['n'], [5]),
  move_x: st('move', 'x 좌표를 %1 만큼 바꾸기', ['n'], [10]),
  move_y: st('move', 'y 좌표를 %1 만큼 바꾸기', ['n'], [10]),
  locate_x: st('move', 'x: %1 위치로 이동하기', ['n'], [0]),
  locate_y: st('move', 'y: %1 위치로 이동하기', ['n'], [0]),
  locate_xy: st('move', 'x: %1 y: %2 위치로 이동하기', ['n', 'n'], [0, 0]),
  locate_xy_time: st('move', '%1 초 동안 x: %2 y: %3 위치로 이동하기', ['n', 'n', 'n'], [2, 0, 0]),
  locate: st('move', '%1 위치로 이동하기', ['o'], ['mouse']),
  see_angle_object: st('move', '%1 쪽 바라보기', ['o'], ['mouse']),
  bounce_wall: st('move', '화면 끝에 닿으면 튕기기'),
  direction_absolute: st('move', '이동 방향을 %1 (으)로 정하기', ['a'], [90]),
  direction_relative: st('move', '이동 방향을 %1 만큼 회전하기', ['a'], [90]),
  rotate_absolute: st('move', '방향을 %1 (으)로 정하기', ['a'], [90]),
  rotate_relative: st('move', '방향을 %1 만큼 회전하기', ['a'], [90]),

  show: st('look', '모양 보이기'),
  hide: st('look', '모양 숨기기'),
  dialog_time: st('look', '%1 을(를) %2 초 동안 %3', ['s', 'n', SAY], ['안녕!', 2, 'speak']),
  dialog: st('look', '%1 을(를) %2', ['s', SAY], ['안녕!', 'speak']),
  remove_dialog: st('look', '말풍선 지우기'),
  change_to_next_shape: st('look', '%1 모양으로 바꾸기', [[['다음', 'next'], ['이전', 'prev']]], ['next']),
  change_scale_size: st('look', '크기를 %1 만큼 바꾸기', ['n'], [10]),
  set_scale_size: st('look', '크기를 %1 (으)로 정하기', ['n'], [100]),
  add_effect_amount: st('look', '%1 효과를 %2 만큼 주기', [EFF, 'n'], ['color', 10]),
  change_effect_amount: st('look', '%1 효과를 %2 (으)로 정하기', [EFF, 'n'], ['color', 100]),
  erase_all_effects: st('look', '효과 모두 지우기'),
  flip_y: st('look', '좌우 모양 뒤집기'),
  flip_x: st('look', '상하 모양 뒤집기'),
  change_object_index: st('look', '%1 보내기', [[['맨 앞으로', 'FRONT'], ['앞으로', 'FORWARD'], ['뒤로', 'BACKWARD'], ['맨 뒤로', 'BACK']]], ['FRONT']),

  sound_something_with_block: st('sound', '소리 %1 재생하기', ['snd'], ['ding']),
  sound_silent_all: { ...st('sound', '모든 소리 멈추기'), n: 2, fix: [[0, 'all']] },

  ask_and_wait: st('data', '%1 을(를) 묻고 대답 기다리기', ['s'], ['안녕!']),
  set_variable: st('data', '%1 를 %2 (으)로 정하기', ['v', 'n'], ['점수', 0]),
  change_variable: st('data', '%1 에 %2 만큼 더하기', ['v', 'n'], ['점수', 1]),
  show_variable: st('data', '변수 %1 보이기', ['v'], ['점수']),
  hide_variable: st('data', '변수 %1 숨기기', ['v'], ['점수']),

  // 판단(육각형)
  is_press_some_key: val('judge', '%1 키가 눌러져 있는가?', ['y'], ['39'], [0], 2, 'c'),
  reach_something: val('judge', '%1 에 닿았는가?', ['h'], ['mouse'], [1], 3, 'c'),
  is_clicked: val('judge', '마우스를 클릭했는가?', [], [], [], 1, 'c'),
  boolean_basic_operator: val('judge', '%1 %2 %3', ['n', CMP, 'n'], [{ t: 'get_variable', p: ['점수'] }, 'GREATER', 10], [0, 1, 2], 3, 'c'),
  boolean_and_or: val('judge', '%1 %2 %3', ['c', [['그리고', 'AND'], ['또는', 'OR']], 'c'], [null, 'AND', null], [0, 1, 2], 3, 'c'),
  boolean_not: val('judge', '%1 (이)가 아니다', ['c'], [null], [1], 3, 'c'),
  // 값(둥근 블록)
  get_variable: val('data', '%1 값', ['v'], ['점수'], [0], 2, 'n'),
  get_canvas_input_value: val('data', '대답', [], [], [], 1, 'n'),
  calc_rand: val('calc', '%1 부터 %2 사이의 무작위 수', ['n', 'n'], [1, 10], [1, 3], 5, 'n'),
  calc_basic: val('calc', '%1 %2 %3', ['n', [['+', 'PLUS'], ['-', 'MINUS'], ['x', 'MULTI'], ['/', 'DIVIDE']], 'n'], [10, 'PLUS', 10], [0, 1, 2], 3, 'n'),
  coordinate_mouse: val('calc', '마우스 %1 좌푯값', [[['x', 'x'], ['y', 'y']]], ['x'], [1], 3, 'n'),
  coordinate_object: val('calc', '%1 의 %2', ['r', [['x 좌푯값', 'x'], ['y 좌푯값', 'y'], ['이동방향', 'direction'], ['크기', 'size']]], ['self', 'x'], [1, 3], 4, 'n'),
  // 순서도 말 가운데 아직 블록으로 바꾸지 못한 칸(실행할 때는 건너뛰어요)
  todo: { c: 'todo', s: '%1', f: ['s'], d: ['(빈 칸)'], e: [], n: 0 },
};
Object.setPrototypeOf(B, null);   // 'constructor' 같은 이름을 블록으로 착각하지 않게
export const isHat = (t) => !!(B[t] && B[t].hat);
export const kidsOf = (t) => (B[t] ? B[t].k || 0 : 0);
export const PALETTE = Object.fromEntries(CATS.map(([c]) => [c, Object.keys(B).filter((t) => B[t].c === c && !B[t].kind)]));
export const CONDS = Object.keys(B).filter((t) => B[t].kind === 'c');
export const VALUES = Object.keys(B).filter((t) => B[t].kind === 'n');

export const KEYS = [['오른쪽 화살표', '39'], ['왼쪽 화살표', '37'], ['위쪽 화살표', '38'], ['아래쪽 화살표', '40'], ['스페이스', '32'], ['엔터', '13'],
  ...'abcdefghijklmnopqrstuvwxyz'.split('').map((c) => [c, String(c.toUpperCase().charCodeAt(0))]), ...'0123456789'.split('').map((c) => [c, String(c.charCodeAt(0))])];
export const WALLS = [['벽', 'wall'], ['위쪽 벽', 'wall_up'], ['아래쪽 벽', 'wall_down'], ['오른쪽 벽', 'wall_right'], ['왼쪽 벽', 'wall_left']];
export const SOUNDS = [['띵', 'ding'], ['뿅', 'pop'], ['쾅', 'boom'], ['짠', 'tada']];
export const SCENES = [['게임 화면', 'game'], ['종료 화면', 'end']];

const copy = (v) => (v && typeof v === 'object' ? JSON.parse(JSON.stringify(v)) : v);
let seq = 0;
export const newId = () => 'x' + (++seq).toString(36) + Math.random().toString(36).slice(2, 6);
export function make(t, p, kids) {
  const def = B[t], b = { id: newId(), t, p: def.d.map((d, i) => (p && p[i] !== undefined ? copy(p[i]) : copy(d))) };
  if (def.k) b.k = (kids && kids[0]) || [];
  if (def.k === 2) b.k2 = (kids && kids[1]) || [];
  return b;
}
// 한 칸에 고를 수 있는 것 [[보일 글자, 값]]. S: 작품 · oid: 지금 오브젝트
export function options(kind, S, oid) {
  if (Array.isArray(kind)) return kind;
  const objs = S.objs.filter((o) => o.r !== '배경' && o.id !== oid).map((o) => [o.n || '(이름 없음)', o.id]);
  switch (kind) {
    case 'y': return KEYS;
    case 'o': return [...objs, ['마우스포인터', 'mouse']];
    case 'h': return [...objs, ['마우스포인터', 'mouse'], ...WALLS];
    case 'r': return [['자신', 'self'], ...objs];
    case 'm': return signals(S).map((n) => [n, n]);
    case 'v': return variables(S).map((n) => [n, n]);
    case 'sc': return SCENES;
    case 'snd': return SOUNDS;
    default: return [];
  }
}
function labelOf(kind, v, S, oid) {
  if (kind === 'c') return v ? text(v, S, oid) : '참';
  if (v && typeof v === 'object') return text(v, S, oid);
  if (kind === 'a') return v + '°';
  if (kind === 'n' || kind === 's') return String(v);
  if (kind === 'm' || kind === 'v') return String(v);
  const hit = options(kind, S, oid).find((o) => o[1] === String(v));
  if (hit) return hit[0];
  const o = S.objs.find((q) => q.id === v);
  return o ? o.n || '(이름 없음)' : '(지운 것)';
}
// 블록 글자를 조각으로: [글자] 또는 { i, kind, v, label }
export function parts(b, S, oid) {
  const def = B[b.t] || B.todo;
  return def.s.split(/(%\d)/).filter(Boolean).map((q) => {
    if (!/^%\d$/.test(q)) return q;
    const i = +q[1] - 1; return { i, kind: def.f[i], v: b.p[i], label: labelOf(def.f[i], b.p[i], S, oid) };
  });
}
export const text = (b, S, oid) => parts(b, S, oid).map((q) => (typeof q === 'string' ? q : q.label)).join('');

// 모든 블록 훑기: fn(블록, 위로 쌓인 블록들, 형제 목록, 몇 번째)
export function walk(list, fn, up = []) {
  (list || []).forEach((b, i) => { fn(b, up, list, i); walk(b.k, fn, [...up, b]); walk(b.k2, fn, [...up, b]); });
}
export function inner(b, fn) { (b.p || []).forEach((v) => { if (v && typeof v === 'object') { fn(v); inner(v, fn); } }); }
const codeOf = (S, id) => (S.code[id] ? S.code[id].k : []);
function collect(S, kind) {
  const out = [], see = (b) => { const f = (B[b.t] || B.todo).f; f.forEach((k, i) => { if (k === kind && typeof b.p[i] === 'string' && !out.includes(b.p[i])) out.push(b.p[i]); }); };
  for (const o of S.objs) walk(codeOf(S, o.id), (b) => { see(b); inner(b, see); });
  return out;
}
export const signals = (S) => [...new Set([...collect(S, 'm'), ...(S.sigs || [])])].concat(collect(S, 'm').length || (S.sigs || []).length ? [] : ['신호1']);
export const variables = (S) => { const l = [...new Set([...(S.vars || []), ...collect(S, 'v')])]; return l.length ? l : ['점수']; };
export const usedVars = (S) => collect(S, 'v');
export const usedSignals = (S) => collect(S, 'm');
