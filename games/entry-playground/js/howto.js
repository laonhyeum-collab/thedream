// 「🎮 이 게임 하는 법」 — 작품(project.json)의 블록을 읽어 조작법을 자동으로 만들어요.
// 저장할 것 없음: 작품을 열 때마다 파일에서 바로 읽어요.

const KEY_NAME = {
  8: '백스페이스', 9: 'Tab', 13: '엔터', 16: 'Shift', 17: 'Ctrl', 18: 'Alt', 27: 'Esc', 32: '스페이스',
  37: '⬅️', 38: '⬆️', 39: '➡️', 40: '⬇️',
};
const ARROWS = [37, 38, 39, 40];
export function keyName(code) {
  const n = Number(code);
  if (KEY_NAME[n]) return KEY_NAME[n];
  if ((n >= 48 && n <= 57) || (n >= 65 && n <= 90)) return String.fromCharCode(n);
  return null;
}

// 블록 하나하나를 { type, params, objectName } 로 훑기
function eachBlock(project, fn) {
  for (const o of project.objects || []) {
    let s = o.script;
    try { s = typeof s === 'string' ? JSON.parse(s) : s; } catch { s = []; }
    const walk = (b) => {
      if (!b || typeof b !== 'object') return;
      if (Array.isArray(b)) { b.forEach(walk); return; }
      if (b.type) fn(b, o.name || '');
      (b.params || []).forEach(walk); (b.statements || []).forEach(walk);
    };
    walk(s);
  }
}

// → [{ icon, text }] (조작 블록이 없으면 「지켜봐요」 한 줄)
export function howToPlay(project) {
  const keys = new Set(), clickObjs = new Set();
  let stageClick = false, mouse = false, ask = false;
  eachBlock(project || {}, (b, obj) => {
    const p = b.params || [];
    if (b.type === 'when_some_key_pressed') keys.add(Number(p[1]));
    else if (b.type === 'is_press_some_key') keys.add(Number(p[0]));
    else if (b.type === 'when_object_click' || b.type === 'is_object_clicked') { if (obj) clickObjs.add(obj); }
    else if (b.type === 'mouse_clicked' || b.type === 'is_clicked') stageClick = true;
    else if (b.type === 'ask_and_wait') ask = true;
    if (p.some((x) => x === 'mouse')) mouse = true;   // 「마우스 포인터 쪽으로」 같은 블록
  });
  const out = [];
  const arrows = ARROWS.filter((k) => keys.has(k));
  if (arrows.length) out.push({ icon: '⌨️', text: `${arrows.map(keyName).join(' ')} 키로 움직여요` });
  const WASD = [87, 65, 83, 68];
  const wasd = WASD.every((k) => keys.has(k));
  if (wasd) out.push({ icon: '⌨️', text: '「W」 「A」 「S」 「D」 키로 움직여요 (한글 말고 영어 상태로)' });
  const others = [...keys].filter((k) => !ARROWS.includes(k) && !(wasd && WASD.includes(k))).map(keyName).filter(Boolean);
  if (others.length) out.push({ icon: '⌨️', text: `${others.map((k) => `「${k}」`).join(' ')} 키를 눌러요` });
  // 「마우스에 닿았는가?」는 단추 꾸미기에도 쓰여서, 누르는 곳이 있으면 따로 적지 않아요
  if (mouse && !clickObjs.size && !stageClick) out.push({ icon: '🖱', text: '마우스를 움직여요' });
  if (clickObjs.size) {
    const names = [...clickObjs];
    const shown = names.slice(0, 3).map((n) => `「${n}」`).join(' ');
    out.push({ icon: '👆', text: `${shown}${names.length > 3 ? ` 등 ${names.length}개` : ''}를 눌러 봐요` });
  } else if (stageClick) out.push({ icon: '👆', text: '게임 화면을 눌러요' });
  if (ask) out.push({ icon: '✏️', text: '질문이 나오면 답을 쓰고 엔터를 눌러요' });
  const r = gameRules(project || {});
  if (!out.length) out.push({ icon: '👀', text: '시작을 누르고 지켜봐요' });
  return [...out, ...r];
}

// ---------- 점수가 오르고 내리는 것·끝나는 것 (블록에서 찾아요) ----------
const cleanName = (n) => String(n || '').replace(/^\[[^\]]*\]\s*/, '').replace(/\s*\(\d+\)$/, '').trim() || String(n || '');
const WALLS = { wall: '벽', wall_up: '위쪽 벽', wall_down: '아래쪽 벽', wall_left: '왼쪽 벽', wall_right: '오른쪽 벽' };
const OPS = { LESS_OR_EQUAL: '이하가 되면', LESS: '보다 작아지면', EQUAL: '이 되면', GREATER_OR_EQUAL: '이상이 되면', GREATER: '보다 커지면' };
const END_BLOCKS = new Set(['start_scene', 'start_neighbor_scene', 'stop_object']);
// 받침 있으면 「이」, 없으면 「가」
const josa = (w) => { const c = String(w).charCodeAt(String(w).length - 1); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 ? '이' : '가'; };
const KEY_BLOCKS = new Set(['when_some_key_pressed', 'is_press_some_key']);
const scriptOf = (o) => { try { return typeof o.script === 'string' ? JSON.parse(o.script) : (o.script || []); } catch { return []; } };
const numOf = (b) => { const v = b && b.params ? Number(String(b.params[0]).trim()) : NaN; return Number.isFinite(v) ? v : null; };
// 블록 안(조건·실행)을 다 훑어 fn(블록)
function deep(b, fn) {
  if (!b || typeof b !== 'object') return;
  if (Array.isArray(b)) { b.forEach((x) => deep(x, fn)); return; }
  if (b.type) fn(b);
  (b.params || []).forEach((x) => deep(x, fn)); (b.statements || []).forEach((x) => deep(x, fn));
}
export function gameRules(project) {
  const objs = project.objects || [];
  const vars = new Map((project.variables || []).map((v) => [v.id, v.name]));
  const byId = new Map(objs.map((o) => [o.id, o]));
  const nameOfId = (id) => (WALLS[id] ? WALLS[id] : byId.has(id) ? cleanName(byId.get(id).name) : null);
  // 키로 움직이는 오브젝트(= 내가 움직이는 것)
  const players = new Set();
  for (const o of objs) deep(scriptOf(o), (b) => { if (KEY_BLOCKS.has(b.type)) players.add(o.id); });
  // 신호 받으면 바뀌는 값: 신호 id → [{v, d}]
  const onMsg = new Map();
  const changesIn = (list) => { const out = []; deep(list, (b) => { if (b.type === 'change_variable' && vars.has(b.params[0])) out.push({ v: vars.get(b.params[0]), d: numOf(b.params[1]) }); }); return out; };
  for (const o of objs) for (const th of scriptOf(o)) {
    if (Array.isArray(th) && th[0] && th[0].type === 'when_message_cast') {
      const m = th[0].params && th[0].params[1]; if (m) onMsg.set(m, [...(onMsg.get(m) || []), ...changesIn(th.slice(1))]);
    }
  }
  const touch = new Map();   // 「무엇」에 닿으면 → 값 변화
  const ends = new Set();
  for (const o of objs) deep(scriptOf(o), (b) => {
    if (b.type !== '_if' && b.type !== 'if_else') return;
    const cond = b.params && b.params[0], body = (b.statements || [])[0] || [];
    if (cond && cond.type === 'reach_something') {
      const other = cond.params[1];
      let what = null;
      if (players.has(o.id) && other !== 'mouse') what = nameOfId(other);
      else if (players.has(other)) what = cleanName(o.name);
      if (!what) return;
      const ch = changesIn(body);
      deep(body, (x) => { if (x.type === 'message_cast' && onMsg.has(x.params[0])) ch.push(...onMsg.get(x.params[0])); });
      for (const c of ch) if (c.d) { const k = `${what}|${c.v}`; if (!touch.has(k)) touch.set(k, { what, ...c }); }
      return;
    }
    if (cond && cond.type === 'boolean_basic_operator') {
      const [l, op, r] = cond.params || [];
      const hasEnd = (() => { let f = false; deep(body, (x) => { if (END_BLOCKS.has(x.type)) f = true; }); return f; })();
      if (hasEnd && l && l.type === 'get_variable' && vars.has(l.params[0]) && OPS[op] && numOf(r) !== null) ends.add(`「${vars.get(l.params[0])}」${josa(vars.get(l.params[0]))} ${numOf(r)} ${OPS[op]} 게임이 끝나요`);
    }
  });
  // 같은 값·같은 점수는 한 줄로: 「복어」 「물고기」에 닿으면 체력 +10
  const groups = new Map();
  for (const t of touch.values()) { const k = `${t.v}|${t.d}`; if (!groups.has(k)) groups.set(k, { v: t.v, d: t.d, what: [] }); groups.get(k).what.push(t.what); }
  const out = [...groups.values()].sort((a, b) => (b.d > 0) - (a.d > 0) || Math.abs(b.d) - Math.abs(a.d)).map((g) => ({
    icon: g.d > 0 ? '⭐' : '💥',
    text: `${g.what.map((w) => `「${w}」`).join(' ')}에 닿으면 ${g.v} ${g.d > 0 ? `+${g.d}` : `−${Math.abs(g.d)}`}`,
  }));
  if (ends.size) for (const e of ends) out.push({ icon: '🏁', text: e });
  else if (out.length) out.push({ icon: '🏁', text: '끝이 없는 게임이에요. 그만하려면 「멈추기」를 눌러요' });
  return out;
}
