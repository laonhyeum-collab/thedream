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
  const others = [...keys].filter((k) => !ARROWS.includes(k)).map(keyName).filter(Boolean);
  if (others.length) out.push({ icon: '⌨️', text: `${others.map((k) => `「${k}」`).join(' ')} 키를 눌러요` });
  // 「마우스에 닿았는가?」는 단추 꾸미기에도 쓰여서, 누르는 곳이 있으면 따로 적지 않아요
  if (mouse && !clickObjs.size && !stageClick) out.push({ icon: '🖱', text: '마우스를 움직여요' });
  if (clickObjs.size) {
    const names = [...clickObjs];
    const shown = names.slice(0, 3).map((n) => `「${n}」`).join(' ');
    out.push({ icon: '👆', text: `${shown}${names.length > 3 ? ` 등 ${names.length}개` : ''}를 눌러 봐요` });
  } else if (stageClick) out.push({ icon: '👆', text: '게임 화면을 눌러요' });
  if (ask) out.push({ icon: '✏️', text: '질문이 나오면 답을 쓰고 엔터를 눌러요' });
  if (!out.length) out.push({ icon: '👀', text: '시작을 누르고 지켜봐요' });
  return out;
}
