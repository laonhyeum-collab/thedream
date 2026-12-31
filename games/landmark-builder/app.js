import { TYPES, SWATCH, flatten, count, nextStep } from './core.js';
import { LANDS } from './lands/index.js';
import { who } from './people.js';
import { hero } from './portrait.js';
import { DAY } from './lands/eiffel/missions.js';

const $ = (id) => document.getElementById(id);
const el = (tag, cls, html) => { const x = document.createElement(tag); if (cls) x.className = cls; if (html != null) x.innerHTML = html; return x; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// ───── 블록 그림 ─────
const P = {
  hole: '<path d="M3 5H27V25H3ZM12 5L16 11L11 15L17 20L14 25"/>', heat: '<path d="M12 17V6A3 3 0 0 1 18 6V17A6 6 0 1 1 12 17ZM15 9V21M22 7H26M22 12H26"/>', sand: '<path d="M2 25Q9 11 15 18Q21 9 28 25ZM6 8H7M13 5H14M20 7H21M25 4H26"/>', moon: '<path d="M19 4A11 11 0 1 0 26 19A9 9 0 0 1 19 4Z"/>', coin: '<path d="M15 4A11 11 0 1 0 15 26A11 11 0 1 0 15 4M15 9V21M11 12Q15 8 19 12M11 18Q15 22 19 18"/>', bell: '<path d="M7 22Q9 19 9 13A6 6 0 0 1 21 13Q21 19 23 22ZM13 26H17M15 4V7"/>', fire: '<path d="M15 3Q24 12 23 19A8 8 0 0 1 7 19Q7 14 11 11Q12 15 14 15Q17 10 15 3Z"/>', mud: '<path d="M5 6H19V13H5ZM19 9H25V17H14V21M12 21H16V28H12Z"/>', broom: '<path d="M24 3L14 15M8 14L17 22L11 28L3 20ZM8 21L12 25"/>', eye: '<path d="M2 15Q15 3 28 15Q15 27 2 15ZM15 11A4 4 0 1 0 15 19A4 4 0 1 0 15 11"/>', crowd: '<path d="M9 6A3.5 3.5 0 1 0 9 13A3.5 3.5 0 1 0 9 6M21 6A3.5 3.5 0 1 0 21 13A3.5 3.5 0 1 0 21 6M3 26Q3 16 9 16Q14 16 15 22Q16 16 21 16Q27 16 27 26"/>',
  wall: '<path d="M3 12H7V8H11V12H13V8H17V12H19V8H23V12H27V26H3ZM3 19H27M10 12V19M20 12V19M15 19V26"/>',
  tower: '<path d="M8 27V11H5V4H9V7H13V4H17V7H21V4H25V11H22V27ZM13 27V21H17V27M12 14H18"/>',
  layer: '<path d="M3 25H27V19H3ZM5 19H25V13H5ZM8 13H22V7H8Z"/>',
  water: '<path d="M3 9Q7 5 11 9T19 9T27 9M3 16Q7 12 11 16T19 16T27 16M3 23Q7 19 11 23T19 23T27 23"/>',
  stone: '<path d="M4 25H26V17H4ZM9 17V9H21V17M15 17V25"/>',
  set: '<path d="M5 11H25V25H5ZM10 16H20M10 20H20M15 3V11M11 7L15 11L19 7"/>',
  star: '<path d="M15 3L18.5 11L27 12L21 18L22.5 27L15 22.5L7.5 27L9 18L3 12L11.5 11Z"/>',
  dome: '<path d="M15 2V6M7 18Q4 10 15 6Q26 10 23 18ZM5 18H25V26H5Z"/>',
  tree: '<path d="M15 3Q24 13 21 21H9Q6 13 15 3ZM15 21V28"/>',
  mirror: '<path d="M15 3V27M11 9L4 15L11 21ZM19 9L26 15L19 21Z"/>',
  wing: '<path d="M13 3V28M13 5H23V18H13M13 11H23M18 5V18"/>',
  wind: '<path d="M3 11H19Q24 11 24 7Q24 4 20 4M3 16H25M3 21H17Q21 21 21 24Q21 27 17 27"/>',
  shake: '<path d="M3 15L7 7L12 24L17 6L22 23L27 15"/>',
  smoke: '<path d="M9 27Q5 21 10 18Q5 12 11 9Q12 3 18 5Q25 5 23 12Q27 17 21 19Q22 25 15 24"/>',
  lava: '<path d="M4 27L11 14H19L26 27ZM15 10V3M10 10L7 5M20 10L23 5"/>',
  flower: '<path d="M15 11A3 3 0 1 0 15 17A3 3 0 1 0 15 11M15 11Q10 3 15 3Q20 3 15 11M18 14Q26 9 26 14Q26 19 18 14M15 17Q20 25 15 25Q10 25 15 17M12 14Q4 19 4 14Q4 9 12 14"/>',
  signal: '<path d="M4 12V18H9L17 24V6L9 12ZM21 11Q24 15 21 19M24 8Q29 15 24 22"/>',
  hear: '<path d="M10 24Q8 27 11 27Q15 27 16 22Q22 18 22 11A7 7 0 0 0 8 11M12 12Q12 9 15 9Q18 9 18 12Q18 15 15 16"/>',
  clock: '<path d="M15 4A11 11 0 1 0 15 26A11 11 0 1 0 15 4M15 9V15L19 18"/>',
  copy: '<path d="M4 4H19V19H4ZM11 19V26H26V11H19"/>',
  dice: '<path d="M5 5H25V25H5ZM10 10V10.1M20 10V10.1M15 15V15.1M10 20V20.1M20 20V20.1"/>',
  coral: '<path d="M15 28V15M15 20L8 14V6M8 11L4 8M15 17L22 11V4M22 8L26 5M15 15V5"/>',
  fish: '<path d="M4 15Q11 6 20 15Q11 24 4 15ZM20 15L27 9V21ZM9 14V14.1"/>',
  if: '<path d="M15 3L27 15L15 27L3 15ZM12 12Q12 9 15 9Q18 9 18 12Q18 14 15 15V17M15 20.5V20.6"/>',
  henge: '<path d="M3 8H27V13H3ZM6 13V27H11V13M19 13V27H24V13"/>',
  hook: '<path d="M15 3V12M15 12Q22 12 22 19A7 7 0 0 1 8 19"/>',
  lift: '<path d="M15 27V5M7 13L15 5L23 13"/>',
  down: '<path d="M15 3V25M7 17L15 25L23 17"/>',
  gate: '<path d="M2 13Q8 11 10 5H20Q22 11 28 13ZM6 13V27H24V13M12 27V22Q15 18 18 22V27"/>',
  drop: '<path d="M15 3Q24 14 24 19A9 9 0 0 1 6 19Q6 14 15 3Z"/>',
  trash: '<path d="M6 8H24M12 8V4H18V8M8 8L10 27H20L22 8M13 13V22M17 13V22"/>',
  line: '<path d="M5 25L25 5M5 25V25.1M25 5V5.1"/>',
  fn: '<path d="M8 3H22V27H8ZM12 9H18M12 14H18M12 19H16"/>',
  hex: '<path d="M15 3L25 9V21L15 27L5 21V9Z"/>',
  umb: '<path d="M3 16Q4 4 15 4Q26 4 27 16ZM15 2V4M15 16V24Q15 28 11 27"/>', wire: '<path d="M15 3V27M15 7L3 26M15 7L27 26M1 27H29"/>', rod: '<path d="M15 12V28M9 28H21M15 6A3 3 0 1 0 15 12A3 3 0 1 0 15 6M7 3L10 6M23 3L20 6"/>', bolt: '<path d="M17 2L7 17H14L12 28L23 12H16Z"/>', sun: '<path d="M15 9A6 6 0 1 0 15 21A6 6 0 1 0 15 9M15 2V5M15 25V28M2 15H5M25 15H28M6 6L8 8M24 6L22 8M6 24L8 22M24 24L22 22"/>',
  hop: '<path d="M4 21Q15 1 25 17M25 17L26 9M25 17L18 14M3 26H9M20 26H27"/>', leap: '<path d="M3 20Q10 5 15 17Q20 5 26 17M26 17L27 10M26 17L20 15M2 26H7M23 26H28"/>',
  leg: '<path d="M8 27Q9 14 17 4H23Q17 15 17 27ZM9 20H17M11 13H19"/>', turn: '<path d="M23 17A9 9 0 1 0 15 25M23 17L27 12M23 17L18 13"/>',
  floor: '<path d="M4 25L8 7H22L26 25ZM4 25L22 7M26 25L8 7"/>', var: '<path d="M4 15H26M9 10L4 15L9 20M21 10L26 15L21 20"/>',
  loop: '<path d="M6 13Q7 6 15 6H24M20 2L24 6L20 10M24 17Q23 24 15 24H6M10 20L6 24L10 28"/>', top: '<path d="M15 2V10M10 18Q10 10 15 10Q20 10 20 18ZM6 18H24V26H6Z"/>',
  paint: '<path d="M5 5H22V12H5ZM22 8H26V16H15V20M13 20H17V28H13Z"/>', on: '<path d="M15 5A7 7 0 0 1 19 18V21H11V18A7 7 0 0 1 15 5ZM12 25H18M3 11H5M25 11H27M6 3L8 5M24 3L22 5"/>',
  col: '<path d="M7 4H23M9 8H21M11 8V24M15 8V24M19 8V24M7 27H23"/>', go: '<path d="M4 15H25M18 8L25 15L18 22"/>', roof: '<path d="M15 5L28 15H2ZM5 19H25M5 24H25"/>',
  place: '<path d="M15 27Q6 17 6 12A9 9 0 0 1 24 12Q24 17 15 27ZM15 9A3 3 0 1 0 15 15A3 3 0 1 0 15 9"/>', guest: '<path d="M15 4A5 5 0 1 0 15 14A5 5 0 1 0 15 4M5 27Q5 17 15 17Q25 17 25 27"/>',
  boom: '<path d="M15 11V3M15 19V27M11 15H3M19 15H27M12 12L6 6M18 12L24 6M12 18L6 24M18 18L24 24"/>', tap: '<path d="M12 17V6Q12 4 14 4Q16 4 16 6V13L23 15Q25 16 24 19L22 27H13L7 19Q8 16 12 19"/>',
  off: '<path d="M15 5A7 7 0 0 1 19 18V21H11V18A7 7 0 0 1 15 5ZM12 25H18M4 26L26 3"/>',
};
const eul = (w) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c % 28 > 0 ? '을' : '를'); };
const icon = (k) => `<svg class="ic" viewBox="0 0 30 30" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[k]}</svg>`;
// 안내 인물: 첫 화면과 이야기에서는 크게, 코드 화면에서는 얼굴 사진으로 나와요
function guide() { who.id = land.id; hero.use($('hero'), land.id); $('chief').innerHTML = `<img alt="${hero.name(land.id)}" src="${hero.face(land.id)}">`; }
// 휴대폰 첫 화면: 인물 이름표가 안내 상자에 가리지 않게 상자 높이만큼 올려요
new ResizeObserver(([e]) => { const h = e.target.offsetHeight; if (h) document.documentElement.style.setProperty('--box', `${h}px`); }).observe(document.querySelector('.go-box'));

// ───── 소리(눌러서 시작했을 때만) ─────
let AC = null, sound = true;
function tone(f, t, d, v, type = 'sine') { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, AC.currentTime + t); g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + t + d); o.connect(g).connect(AC.destination); o.start(AC.currentTime + t); o.stop(AC.currentTime + t + d); }
function play(k, n = 0) {
  if (!sound) return; try { AC ??= new AudioContext(); AC.resume(); } catch { return; }
  if (k === 'hit') { tone(760 + Math.random() * 60, 0, 0.28, 0.07, 'triangle'); tone(1910, 0, 0.16, 0.03); tone(95, 0, 0.14, 0.22); }
  if (k === 'snap') { tone(520, 0, 0.05, 0.07, 'triangle'); tone(780, 0.04, 0.06, 0.06, 'triangle'); }
  if (k === 'win') [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.4, 0.09, 'triangle'));
  if (k === 'no') { tone(300, 0, 0.18, 0.08, 'triangle'); tone(235, 0.16, 0.25, 0.08, 'triangle'); }
  if (k === 'hop') tone(330 * 2 ** ([0, 2, 4, 5, 7, 9, 11, 12, 14, 16][n % 10] / 12), 0, 0.16, 0.1, 'triangle');
  if (k === 'splash') for (let i = 0; i < 9; i++) tone(620 - i * 52 + Math.random() * 160, i * 0.035, 0.14, 0.06, i % 2 ? 'sine' : 'triangle');
  if (k === 'light') tone(1320, 0, 0.5, 0.05);
}

// ───── 작품 고르기: 탭 하나가 작품 하나. 주소 뒤 ?work=eiffel,parthenon 이면 그 작품만 보여요 ─────
const only = (new URLSearchParams(location.search).get('work') || '').split(',').filter((k) => LANDS.some((l) => l.id === k));
const shown = only.length ? LANDS.filter((l) => only.includes(l.id)) : [...LANDS].sort((a, b) => a.star - b.star);
const LEVEL = ['', '쉬움', '보통', '도전'], WORK = {};
let land = null, city = null, MISSIONS = [];
// 작품 앞에 연습 마당(land.warm)이 있으면 공사 순서 맨 앞에 붙어요. part: 지금 화면(연습 마당 또는 작품), at: 그 안에서 몇 번째
let part = null, at = 0, base = 0, SEQ = [], les = 0;
const lesson = () => land.lessons?.[les];
const words = () => part.words || { run: '지어 보기', busy: '짓는 중…', again: '다시 지어 보기', next: '다음 공사 하기', count: '지었어요' };
function stage(p) { if (part === p && city) return; city?.end(); part = p; city = p.create($('view')); city.onHit = () => play('hit'); city.onBoom = () => play('hit'); city.onTap = p === land ? surprise : null; }

// ───── 상태 ─────
let miss = 0, hinted = false, step = 0, prog = [], uid = 1, cur = null, sel = null, busy = false, hist = [], got = [], saved = {}, deco = {}, trick = null, playing = false;
const make = (x) => ({ id: uid++, type: x.type, v: x.v ?? TYPES[x.type].def, ...(TYPES[x.type].body ? { body: (x.body || []).map(make) } : {}) });
const find = (id, list = prog) => { for (let i = 0; i < list.length; i++) { if (list[i].id === id) return { list, i, x: list[i] }; if (list[i].body) { const r = find(id, list[i].body); if (r) return r; } } return null; };
const snap = () => { document.body.classList.add('work'); if (!wide()) say('');   // 폰: 만들기 시작하면 도움말을 접어 코드 칸을 넓혀요
  hist.push(JSON.stringify(prog)); if (hist.length > 40) hist.shift(); };
const endCur = () => ({ list: prog, i: prog.length });

const wide = () => innerWidth > 760 && !(innerWidth <= 1000 && innerHeight >= innerWidth);   // style.css 의 세로 화면 조건과 같아요
// 폰에서는 도움말을 작업판 안에 넣어서 입체 장면을 가리지 않아요
function fit() {
  const B = document.body, w = wide(), end = B.matches('.end'), S = $('say'), home = w || end || B.matches('.intro') ? B : $('desk'); if (S.parentNode !== home) home === B ? B.append(S) : $('desk').querySelector('.letter').after(S);
  const tale = !!MISSIONS[step]?.story && !B.matches('.intro,.end'), left = B.matches('.intro') ? -innerWidth * 0.12 : end ? 0 : $('desk').offsetWidth + 16 - (tale ? Math.min(innerWidth * 0.3, 380) : 0);
  city.setPad(w ? left : 0, end ? $('finale').querySelector('.card').offsetHeight - (w ? 0 : 90) : !w && tale ? 70 : 0);
}
new ResizeObserver(() => document.body.style.setProperty('--dh', $('desk').offsetHeight + 'px')).observe($('desk'));
addEventListener('resize', () => { fit(); fitCode(); }); new ResizeObserver(() => fitCode()).observe($('code'));

// ───── 블록 그리기 ─────
function face(x, pal) {
  const T = TYPES[x.type], [a, z] = T.label.split('□');
  const f = el(pal ? 'button' : 'div', pal ? `pal k-${T.kind}` : 'face', icon(T.icon)), t = el('span', 't');
  if (a) t.append(a);
  if (z !== undefined) {
    const v = el(pal ? 'span' : 'button', 'val', String(x.v).replace('-', '−'));
    if (!pal) { v.setAttribute('aria-label', `값 ${x.v}, 바꾸기`); v.onclick = (e) => { e.stopPropagation(); if (!busy) popFor(x, v); }; }
    t.append(v, z);
  }
  f.append(t);
  if (!pal) { f.tabIndex = 0; f.setAttribute('role', 'button'); f.setAttribute('aria-label', `${T.label.replace('□', x.v)} 블록`); }
  return f;
}
function draw() {
  const box = $('list'); box.innerHTML = '';
  const mark = () => { const c = el('div', 'cur'); return c; };
  (function put(list, into) {
    list.forEach((x, i) => {
      if (cur && cur.list === list && cur.i === i) into.append(mark());
      const d = el('div', `blk k-${TYPES[x.type].kind}${x.body ? ' loop' : ''}${sel === x.id ? ' sel' : ''}`); d.dataset.id = x.id;
      const f = face(x); d.append(f); grab(f, x, false);
      f.onclick = () => pick(x.id); f.onkeydown = (e) => { if (e.target === f && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(x.id); } if (e.key === 'Delete') { sel = x.id; remove(); } };
      if (x.body) {
        const n = el('div', 'in'); put(x.body, n);
        if (!x.body.length) { const e = el('div', 'void', '여기에 블록을 넣어요'); n.append(e); e.onclick = () => { if (busy) return; cur = { list: x.body, i: 0 }; draw(); }; }
        const ft = el('div', 'foot'); grab(ft, x, false); grab(n, x, false, (e) => e.target === n || e.target.classList.contains('void')); d.append(n, ft);
      }
      into.append(d);
    });
    if (cur && cur.list === list && cur.i === list.length) into.append(mark());
  })(prog, box);
  $('delBtn').disabled = busy || !sel; $('undoBtn').disabled = busy || !hist.length; $('hintBtn').disabled = busy; dim(); fitCode();
}
function pick(id) {
  if (busy) return; const f = find(id); if (!f) return;
  if (sel === id) { sel = null; cur = endCur(); } else { sel = id; cur = f.x.body ? { list: f.x.body, i: f.x.body.length } : { list: f.list, i: f.i + 1 }; }
  draw();
}
function add(type) {
  if (busy) return; if (count(prog) >= 24) return say('블록이 너무 많아요. 반복하기로 줄여 봐요.', true);
  snap(); const x = make({ type }), at = cur || endCur(); at.list.splice(at.i, 0, x);
  cur = x.body ? { list: x.body, i: 0 } : { list: at.list, i: at.i + 1 }; sel = null; play('snap'); draw();
  document.querySelector('.cur')?.scrollIntoView({ block: 'nearest' });
}
function remove() { if (busy || !sel) return; const f = find(sel); if (!f) return; snap(); f.list.splice(f.i, 1); sel = null; cur = endCur(); draw(); }
$('delBtn').onclick = remove; $('mTitle').onclick = () => document.body.classList.toggle('work');
$('undoBtn').onclick = () => { if (!hist.length || busy) return; prog = JSON.parse(hist.pop()); sel = null; cur = endCur(); draw(); };

// 값 고르기
function popFor(x, at) {
  const p = $('pop'); p.innerHTML = '';
  TYPES[x.type].opts.forEach((o) => { const b = el('button', o === x.v ? 'on' : '', (SWATCH[o] ? `<i style="background:${SWATCH[o]}"></i>` : '') + String(o).replace('-', '−')); b.onclick = () => { snap(); x.v = o; closePop(); play('snap'); draw(); }; p.append(b); });
  p.classList.remove('hide'); const r = at.getBoundingClientRect(), h = p.offsetHeight;
  p.style.left = Math.max(8, Math.min(innerWidth - 280, r.left - 20)) + 'px'; p.style.top = (r.bottom + h + 14 > innerHeight ? Math.max(8, r.top - h - 10) : r.bottom + 8) + 'px';
}
const closePop = () => $('pop').classList.add('hide');
addEventListener('pointerdown', (e) => { if (!e.target.closest('#pop,.val')) closePop(); }, true);
addEventListener('keydown', (e) => { if (e.key === 'Escape') closePop(); });

// 끌어서 끼우기 (누르기만 해도 돼요)
let drag = null, skip = false;
function grab(node, x, fresh, only) {
  node.addEventListener('pointerdown', (e) => { if (busy || e.button || (only && !only(e))) return; if (drag?.on) endDrag(true); drag = { node, x, fresh, sx: e.clientX, sy: e.clientY, id: e.pointerId }; });
  node.addEventListener('click', (e) => { if (skip) { skip = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
}
// 놓을 수 있는 자리: 모든 블록 사이(끌고 있는 블록 안쪽은 빼고)
function places(banned) {
  const out = [];
  (function go(list, box) {
    const inn = box.id === 'list' ? null : box.parentElement;
    const kids = [...box.children].filter((k) => k.classList.contains('blk'));
    list.forEach((b, i) => {
      if (!kids[i]) return; const r = kids[i].getBoundingClientRect(); out.push({ list, i, x: r.left, y: r.top, el: inn });
      if (b.body && b.id !== banned) go(b.body, kids[i].querySelector(':scope > .in'));
      if (i === list.length - 1) out.push({ list, i: i + 1, x: r.left, y: r.bottom, el: inn });
    });
    if (!list.length) { const r = box.getBoundingClientRect(); out.push({ list, i: 0, x: r.left + 4, y: r.top + 6, el: inn }); }
  })(prog, $('list'));
  return out;
}
addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  if (!drag.on) {
    if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 7) return;
    drag.on = true; closePop(); cur = null; sel = null; dim();
    // 끄는 동안에는 다시 그리지 않아요: 손가락이 누른 블록이 사라지면 뗀 신호가 오지 않아 잔상이 남아요
    document.querySelectorAll('#list .cur').forEach((x) => x.remove()); document.querySelectorAll('.blk.sel').forEach((x) => x.classList.remove('sel')); try { document.body.setPointerCapture(e.pointerId); } catch { /* 이미 뗐어요 */ }
    const src = drag.fresh ? drag.node : document.querySelector(`[data-id="${drag.x.id}"]`), r = src.getBoundingClientRect();
    document.querySelectorAll('#ghostblk').forEach((x) => x.remove()); drag.g = src.cloneNode(true); drag.g.id = 'ghostblk'; drag.g.style.width = r.width + 'px'; document.body.append(drag.g); if (!drag.fresh) src.classList.add('dragging');
    drag.ox = drag.sx - r.left; drag.oy = drag.sy - r.top; drag.hint = el('div', 'cur hot');
  }
  const x = e.clientX - drag.ox, y = e.clientY - drag.oy; drag.g.style.left = x + 'px'; drag.g.style.top = y + 'px';
  // 고르는 칸 아래쪽이면 어디에 놓아도 가장 가까운 자리에 붙어요. 위아래 끝에서는 코드 칸이 저절로 넘어가요
  const box = $('code'), c = box.getBoundingClientRect(), inside = e.clientX > c.left - 30 && e.clientX < c.right + 30 && e.clientY > c.top - 12;
  if (inside && e.clientY > c.bottom - 10) box.scrollTop += 8; else if (inside && !drag.fresh && e.clientY < c.top + 24) box.scrollTop -= 8;
  drag.to = inside ? places(drag.fresh ? null : drag.x.id).reduce((a, s) => { const d = Math.abs(s.y - y) + Math.abs(s.x - x) * 0.5; return !a || d < a.d ? { ...s, d } : a; }, null) : null;
  document.body.classList.toggle('kill', !inside && !drag.fresh);
  document.querySelectorAll('.into').forEach((n) => n.classList.remove('into')); drag.hint.remove(); if (drag.to) { drag.to.el?.classList.add('into'); drag.hint.style.cssText = `position:fixed;z-index:20;margin:0;pointer-events:none;height:10px;left:${drag.to.x}px;top:${drag.to.y - 5}px`; document.body.append(drag.hint); }
});
function endDrag(cancel) {
  if (!drag) return; const d = drag; drag = null; document.body.classList.remove('kill');
  if (!d.on) return; d.g.remove(); d.hint.remove(); skip = true; setTimeout(() => { skip = false; }, 0);
  if (!cancel && (d.to || !d.fresh) && !(d.fresh && count(prog) >= 24)) {
    const from = d.fresh ? null : find(d.x.id); snap();
    if (from) { if (d.to && d.to.list === from.list && d.to.i > from.i) d.to.i--; from.list.splice(from.i, 1); }
    if (d.to) { const nx = d.fresh ? make({ type: d.x.type }) : d.x; d.to.list.splice(d.to.i, 0, nx); play('snap'); }
  }
  sel = null; cur = endCur(); draw();
}
addEventListener('pointerup', () => endDrag(false)); addEventListener('pointercancel', () => endDrag(true)); addEventListener('blur', () => endDrag(true));
for (const n of ['touchend', 'touchcancel']) addEventListener(n, (e) => { if (!e.touches.length) setTimeout(() => endDrag(true), 60); });   // 뗀 신호를 놓쳐도 잔상을 치워요

// ───── 공사 순서 ─────
function say(t, no) { $('say').firstElementChild.textContent = t || ''; $('say').classList.toggle('no', !!no); }
function route() {
  const r = $('route'); r.innerHTML = '';
  MISSIONS.forEach((m, i) => { const b = el('button', (i === step ? 'now ' : '') + (got[i] ? 'ok' : ''), (wide() && (!base || innerWidth > 1500)) || i === step ? i < base ? m.name : `${i - base + 1} ${m.name}` : i < base ? `연습 ${i + 1}` : i - base + 1); if (i < base) b.classList.add('warm'); b.setAttribute('aria-label', `${i < base ? '' : `${i - base + 1}번째 공사 `}${m.name}${got[i] ? ', 별 ' + got[i] + '개' : ''}`); if (i === step) b.setAttribute('aria-current', 'step'); b.onclick = () => { if (!busy) open(i); }; const li = el('li'); li.append(b); r.append(li); });
  if (lesson()) [...r.querySelectorAll('button')].forEach((b, i) => { b.className = b.className.replace('warm', ''); b.textContent = innerWidth > 1500 || i === step ? MISSIONS[i].name : i + 1; b.setAttribute('aria-label', `${i + 1}번째 ${MISSIONS[i].name}`); });
  const now = r.querySelector('.now'); if (now) r.scrollLeft = now.offsetLeft - r.offsetLeft - 20;
}
function gauge(m, c) { const g = $('gauge'), v = part.gauge(m, c); g.classList.toggle('hide', !v); if (!v) return; $('gName').textContent = v[0]; $('gUnit').textContent = v[2]; if ($('gVal').textContent !== String(v[1])) { $('gVal').textContent = v[1]; g.classList.remove('bump'); void g.offsetWidth; g.classList.add('bump'); } }
// 앞 공사에서 고른 색·장소·기둥 수를 그대로 이어 가요
async function dress(all) { for (const k in deco) if (all || k === 'place') { if (k === 'place') await city.place(deco[k], true); else await land.exec({ type: k, v: deco[k] }, {}, {}, city, play); } }
function open(i) {
  if (!document.body.matches('.intro,.end')) saved[step] = JSON.stringify(prog);
  miss = 0; hinted = false; step = i; trick = null; const m = MISSIONS[i]; askOff(); stage(SEQ[i].p); at = SEQ[i].at; document.body.className = ''; $('done').classList.add('hide'); $('finale').classList.add('hide'); closePop();
  prog = saved[i] ? JSON.parse(saved[i]) : (m.start || []).map(make); hist = []; sel = null; cur = endCur();
  $('mTitle').textContent = m.title; $('mSay').textContent = m.say;
  const p = $('palette'); p.innerHTML = '';
  m.palette?.forEach((t) => { const x = { type: t, v: TYPES[t].def }, b = face(x, true); b.dataset.type = t; grab(b, x, true); b.addEventListener('click', () => add(t)); p.append(b); });
  p.classList.toggle('many', p.children.length > 5);
  city.night(false); city.reset(); city.crane?.(true); part.prepare(city, at); city.clear(at, part.missions); city.show(m.id); fit();
  if (i === MISSIONS.length - 1) dress(true);
  $('runBtn').textContent = words().run; document.querySelector('.hat').textContent = words().hat || '공사를 시작하면'; gauge(m, part.begin(m, [])); say(m.tip); route(); draw(); sky();
  if (m.story) tell(m); else if (m.own) pickWork(m); else if (m.guess && !saved[i]) guess(m);
}

// ───── 이야기 · 예상하기 · 까닭 고르기: 코드 아래에 물음 카드가 나와요 ─────
let askId = 0;
function askOff() { askId++; document.body.classList.remove('asking', 'story'); $('list').inert = false; fitCode(); }
// 물음에 답하는 동안에는 코드가 잘리지 않게 줄여서 처음부터 끝까지 한눈에 보여요
function fitCode() {
  const K = $('code'), B = document.body, quiz = B.matches('.asking:not(.story)'), P = $('palette'), set = (z) => K.style.setProperty('--z', z); set(1); K.classList.remove('wrap');
  P.classList.remove('scroll'); P.classList.toggle('scroll', P.scrollHeight > P.clientHeight + 6); more(); if (B.matches('.story,.intro,.end')) return; if (quiz) K.scrollTop = 0;
  const low = quiz ? 0.6 : 0.72, w = K.clientWidth / K.scrollWidth; if (w < 0.8) K.classList.add('wrap');   // 아주 긴 블록만 두 줄로 접어요
  const z = Math.min(1, K.clientHeight / K.scrollHeight, K.clientWidth / K.scrollWidth); if (z < 1) set(Math.max(low, z - 0.01).toFixed(3));
}
function more() { const P = $('palette'); P.classList.toggle('end', P.scrollTop + P.clientHeight > P.scrollHeight - 12); }
$('palette').addEventListener('scroll', more, { passive: true });
// 고른 번호를 돌려줘요. strict 면 맞을 때까지 다시 골라요. 다른 곳으로 가면 답을 기다리지 않고 버려요
function ask(q) {
  const my = ++askId, O = $('askO'); document.body.classList.add('asking'); $('list').inert = true; $('askQ').textContent = q.q || ''; O.innerHTML = '';
  return new Promise((done) => {
    q.o.forEach((t, i) => { const k = el('button', 'btn' + (q.o.length < 2 ? ' go' : '')); k.textContent = t; k.onclick = () => { if (my !== askId || busy) return; if (q.strict && i !== q.a) { k.disabled = true; play('no'); return say(q.no, true); } play('snap'); askOff(); done(i); }; O.append(k); });
    document.body.classList.toggle('long', q.o.length > 2 && q.o.some((t) => t.length > 6)); O.classList.toggle('short', q.o.length > 1 && q.o.every((t) => t.length < 7)); requestAnimationFrame(fitCode);
  });
}
async function tell(m) {
  for (const p of m.pages) {
    $('mTitle').textContent = p.title; $('mSay').textContent = p.say; hero.say(p.say); say(''); city.page?.(p.act);
    const next = { o: [p.go || '다음'] }, wrap = (q) => { const a = ask(q); document.body.classList.add('story'); return a; };
    if (p.quiz) { await wrap({ ...p.quiz, strict: true }); say(p.quiz.yes); } await wrap(next);
  }
  got[step] = 3; open(step + 1);
}
async function guess(m) {
  const g = m.guess; say(''); const i = await ask(g); if (g.strict) return say(g.then);
  if (g.run) await run(true); say(`${i === g.a ? '예상이 맞았어요!' : '예상과 달랐어요!'} ${g.then}`);
}
async function pickWork(m) {                    // 지난 시간에 지은 탑 가운데 하나를 골라요
  const W = land.works(); land.use(W[0]?.w); land.prepare(city, at); if (!W.length) return;
  say(''); const i = await ask({ q: '어느 작품을 지킬까요?', o: [...W.map((x) => x.label), `진짜 ${land.name}`] }); land.use(W[i]?.w); city.reset(); land.prepare(city, at); say(m.tip);
}
// 날씨 칸. 재난 시험에서는 친구가 눌러서 바꿔요
function sky(k = 0, bad) {
  const m = MISSIONS[step], S = $('sky'), CH = m.chips || DAY, all = Object.keys(CH), num = typeof m.days?.[0] === 'number'; S.classList.toggle('hide', !m.days); S.innerHTML = ''; S.classList.toggle('tight', (m.days?.length || 0) > 8);
  m.days?.forEach((d, i) => {
    const b = el(m.own ? 'button' : 'span', i + 1 === k ? (bad ? 'now bad' : 'now') : i + 1 < k && !m.hop ? 'past' : '', `${icon(CH[d][1]).replace('#fff', 'currentColor')}<small>${m.days.length > 8 ? i + 1 : CH[d][0]}</small>`), li = el('li');
    if (m.own) { b.setAttribute('aria-label', `${i + 1}번째 칸 ${CH[d][0]}, 바꾸기`); b.onclick = () => { if (busy) return; const nx = all[(all.indexOf(String(m.days[i])) + 1) % all.length]; m.days[i] = num ? +nx : nx; play('snap'); sky(); if (m.walk || m.redraw) part.prepare(city, at); }; } li.append(b); S.append(li);
  });
}

// ───── 힌트: 처음엔 생각할 거리, 그다음부터는 할 일 하나를 반짝여서 알려 줘요 ─────
const dim = () => document.querySelectorAll('.glow').forEach((x) => x.classList.remove('glow'));
function shine(node) { if (!node) return; node.classList.add('glow'); node.scrollIntoView({ block: 'nearest' }); }
function hint() {
  if (busy) return; const m = MISSIONS[step]; closePop();
  if (!hinted) { hinted = true; dim(); return say(`${m.think} 더 알고 싶으면 힌트를 한 번 더 눌러요.`); }
  const h = nextStep(m, prog); sel = h.do === 'del' ? h.id : null; cur = h.do === 'add' ? { list: h.list, i: h.i } : endCur(); draw();
  const name = (t) => TYPES[t].label.replace('□', TYPES[t].def);
  if (h.do === 'run') { shine($('runBtn')); say(`코드가 다 됐어요. 「${words().run}」를 눌러요!`); }
  if (h.do === 'add') { shine(document.querySelector(`.pal[data-type="${h.type}"]`)); document.querySelector('.cur')?.classList.add('glow'); say(`반짝이는 「${name(h.type)}」 블록을 눌러요. 노란 줄 자리에 들어가요.`); }
  if (h.do === 'val') { shine(document.querySelector(`[data-id="${h.id}"] > .face .val`)); say(`반짝이는 칸을 눌러서 「${h.v}」로 바꿔요.`); }
  if (h.do === 'del') { shine($('delBtn')); say('테두리가 생긴 블록은 없어도 돼요. 「지우기」를 눌러요.'); }
}

// ───── 지어 보기 ─────
const DECO = ['place', 'guest', 'boom', 'glow'];
async function extra(o) {                       // 어느 나라에서나 쓰는 바꾸기 블록
  if (o.type === 'place') await city.place(o.v);
  if (o.type === 'guest') { play('snap'); say(city.guest(o.v)); await wait(1900); }
  if (o.type === 'boom') { city.boom(); await wait(1700); }
  if (o.type === 'glow') { city.lights(true); play('light'); await wait(900); }
}
const KEEP = { includes: (t) => t === 'place' || !!TYPES[t]?.keep };   // 다음 공사까지 이어 가는 바꾸기 블록
async function surprise() {                     // 다 지은 작품을 누르면 비밀 장치가 움직여요
  if (!trick || playing || busy) return; const mine = trick, w = land; playing = true; $('tapHint').classList.add('hide'); city.noGuest(); city.lights(false);
  for (const o of mine) { if (trick !== mine || land !== w) break; if (DECO.includes(o.type)) await extra(o); else if (KEEP.includes(o.type)) await land.exec(o, {}, {}, city, play); }
  playing = false;
}
async function run(trial) {
  if (busy) return; const m = MISSIONS[step], ops = flatten(prog), res = m.judge(ops), c = part.begin(m, ops), w = words(), todo = m.steps ? m.steps(ops) : ops;
  busy = true; document.body.classList.toggle('running', !!lesson()); sel = null; cur = null; draw(); closePop(); $('runBtn').disabled = true; $('runBtn').textContent = w.busy; say(''); play('snap');
  if (m.palette.some((t) => KEEP.includes(t))) { m.palette.forEach((t) => { if (KEEP.includes(t)) delete deco[t]; }); city.reset(); await dress(true); }
  city.clear(at, part.missions); city.noGuest(); part.before?.(m, city); c.show = () => gauge(m, c); gauge(m, c); trick = null;
  for (const o of todo) {
    document.querySelectorAll('.run').forEach((x) => x.classList.remove('run'));
    const node = document.querySelector(`[data-id="${o.id}"]`); node?.classList.add('run');
    if (o.type === 'loop' || o.type === 'day') { node?.querySelectorAll('[data-k]').forEach((x) => { delete x.dataset.k; }); if (node && lesson()) node.querySelector('.t').dataset.k = `${o.k}번째`; if (o.type === 'day') sky(o.k); } if (o.type === 'check' && node) node.querySelector('.t').dataset.k = o.hit ? '맞아요' : '아니에요'; if (o.type === 'end' && (o.miss || o.extra || o.bad)) sky(o.k, true); node?.scrollIntoView({ block: 'nearest' });
    if (KEEP.includes(o.type)) deco[o.type] = o.v;
    if (o.type === 'loop') await wait(m.slow ? 420 : m.id === 'side' || c.many_ ? 30 : 110);
    else if (o.type === 'secret') { trick = o.todo; await wait(300); }
    else if (DECO.includes(o.type)) await extra(o);
    else if (await part.exec(o, c, m, city, play) === false) break; else if (m.walk && o.item?.cell) sky(o.item.cell, o.item.miss);
    gauge(m, c);
  }
  document.querySelectorAll('.run').forEach((x) => x.classList.remove('run'));
  if (trial) { document.body.classList.remove('running'); document.querySelectorAll('[data-k]').forEach((x) => { delete x.dataset.k; }); busy = false; $('runBtn').disabled = false; $('runBtn').textContent = w.run; cur = endCur(); draw(); return; }
  if (res.ok) await part.after(m, city, play); else await part.fail?.(m, city, c, play);
  busy = false; document.body.classList.remove('running'); $('runBtn').disabled = false; $('runBtn').textContent = w.run; cur = endCur(); draw();
  if (!res.ok) { play('no'); if (++miss > 1) shine($('hintBtn')); return say(res.why + (miss > 1 ? ' 「힌트 보기」를 눌러 봐요.' : ''), true); }
  play('win'); const nb = count(prog), st = nb <= m.par ? 3 : 2; got[step] = Math.max(got[step], st); saved[step] = JSON.stringify(prog); route();
  if (m.why) { say(''); await ask({ ...m.why, strict: true }); say(''); }
  if (step === MISSIONS.length - 1) { land.keep?.(m, ops, deco); return finale(); }
  $('stars').innerHTML = `<b>${'★'.repeat(st)}</b>${'★'.repeat(3 - st)}`; $('stars').setAttribute('aria-label', `별 ${st}개`);
  $('dTitle').textContent = m.done; $('dFact').textContent = m.why ? m.why.yes : m.fact;
  $('dHint').textContent = st < 3 ? `블록 ${nb}개로 ${w.count}. ${m.par}개로 줄이면 별이 3개예요.` : ''; $('againBtn').textContent = w.again; $('nextBtn').textContent = ((base ? step === base - 1 : lesson() && at === part.missions.length - 1) && w.last) || w.next; $('done').classList.remove('hide'); $('nextBtn').focus({ preventScroll: true });
}
// 작품 소개 한 줄: 내가 바꾼 것
function story() { const g = (trick || []).filter((o) => o.type === 'guest').map((o) => o.v); return [deco.place && deco.place !== '원래 자리' && (deco.place === '노을' || deco.place === '밤' ? `${deco.place} 풍경` : deco.place), ...land.story(deco), g.length && `손님은 ${[...new Set(g)].join(', ')}`].filter(Boolean).join(' · '); }
function finale() {
  document.body.className = 'end'; $('finale').classList.remove('hide'); $('fTitle').textContent = lesson()?.finish || land.finish; $('fName').value = land.title?.() || ''; $('fFact').textContent = MISSIONS[step].fact; $('fMine').textContent = story() ? `내가 바꾼 것: ${story()}` : '';
  $('stampText').textContent = `${land.where} · 랜드마크 건축가 · 완성 ·`; $('stampArt').innerHTML = land.art; $('tapHint').textContent = `${eul(land.tap)} 눌러 봐요!`; $('tapHint').classList.toggle('hide', !trick);
  city.crane?.(false); city.show('end', true); city.boom(); fit();
}
$('runBtn').onclick = () => run(); $('fName').oninput = () => land.rename?.($('fName').value.trim()); $('hintBtn').onclick = hint;
$('againBtn').onclick = () => { $('done').classList.add('hide'); city.clear(at, part.missions); };
$('nextBtn').onclick = () => open(step + 1);
$('startBtn').onclick = () => { play('snap'); enter(0); open(0); }; $('startBtn2').onclick = () => { play('snap'); enter(1); open(0); };
$('remixBtn').onclick = () => open(MISSIONS.length - 1);
// 사진: 작품 아래에 이름표를 붙여서 저장해요
$('photoBtn').onclick = async () => {
  const src = city.shot(), W = src.width, k = W / 1280, h = 150 * k, c = document.createElement('canvas'); c.width = W; c.height = src.height + h; const g = c.getContext('2d');
  g.drawImage(src, 0, 0); g.fillStyle = '#FFF8EC'; g.fillRect(0, src.height, W, h); g.fillStyle = '#4A3426'; g.textBaseline = 'middle';
  const text = (t, size, y) => { let z = size * Math.max(k, 0.5); do { g.font = `${z}px Jua, sans-serif`; z -= 1; } while (g.measureText(t).width > W - 40 * k && z > 8); g.fillText(t, 24 * k, y); };
  text($('fName').value.trim() || `나만의 ${land.name}`, 52, src.height + h * 0.34); text(story() || land.where, 32, src.height + h * 0.74);
  const a = document.createElement('a'); a.href = URL.createObjectURL(await new Promise((r) => c.toBlob(r, 'image/png'))); a.download = `나만의 ${land.name}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};
$('soundBtn').onclick = () => { sound = !sound; $('soundBtn').textContent = sound ? '소리 켜짐' : '소리 꺼짐'; $('soundBtn').setAttribute('aria-pressed', sound); };

// ───── 첫 화면: 작품 탭 ─────
const keepWork = () => { if (land) WORK[land.id + les] = { got, saved, deco }; };
// 차시 하나의 순서를 짜요. SEQ: 단계마다 어느 화면(p)의 몇 번째(at)인지
function enter(n, first) {
  if (!first) keepWork(); les = n; const L = lesson(), W = land.warm, warm = W ? W.missions.map((m, at) => ({ m, p: W, at })) : [], own = (m) => ({ m, p: land, at: land.missions.indexOf(m) });
  SEQ = L ? L.steps.flatMap((m) => (m === 'warm' ? warm : own(m))) : [...warm, ...land.missions.map(own)]; MISSIONS = SEQ.map((s) => s.m); base = L ? 0 : warm.length;
  ({ got, saved, deco } = WORK[land.id + les] || { got: MISSIONS.map(() => 0), saved: {}, deco: {} });
}
function choose(id) {
  if (busy) return; askOff(); keepWork(); land = LANDS.find((l) => l.id === id); trick = null; guide(); enter(land.lessons ? les : 0, true); step = 0; prog = [];
  stage(land);
  city.night(false); city.reset(); land.prepare(city, land.missions.length); hero.say(land.lead); city.crane?.(false); city.lights(false); city.show('show', true);
  document.body.className = 'intro'; $('finale').classList.add('hide'); $('done').classList.add('hide'); fit(); $('fName').value = ''; $('fName').placeholder = `예: 바닷속 ${land.name}`; $('view').setAttribute('aria-label', land.alt);
  info(land); tabs();
}
function info(l) {
  $('cWhere').textContent = l.where; $('cLead').textContent = l.lead; $('cLearn').textContent = `${'★'.repeat(l.star)} ${LEVEL[l.star]} · ${l.learn}${l.warm && !l.lessons ? ' · 연습 3판' : ''}`;
  const [a, z] = l.lessons || []; $('startBtn').textContent = a ? a.name : '공사 시작하기'; $('startBtn2').textContent = z?.name || ''; $('startBtn2').classList.toggle('hide', !z);
}
const art = (l) => `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${l.art}</svg>`;
function tabs() {
  const t = $('tabs'); t.innerHTML = '';
  shown.forEach((l) => {
    const b = el('button', 'tab', `${art(l)}<span>${l.name}<small>${'★'.repeat(l.star)} ${LEVEL[l.star]}</small></span>`);
    b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', l === land);
    b.onclick = () => { if (l === land || busy) return; play('snap'); choose(l.id); t.querySelector('[aria-selected=true]')?.focus(); }; t.append(b);
  });
}
$('homeBtn').onclick = $('homeBtn2').onclick = () => { if (busy) return; if (!document.body.matches('.end')) saved[step] = JSON.stringify(prog); closePop(); choose(land.id); };

// ───── 선생님: 이번 주 작품만 보이는 주소 만들기 ─────
const pickSet = new Set();
function teacher() {
  const L = $('tList'); L.innerHTML = '';
  LANDS.forEach((l) => { const b = el('button', 'btn', `${l.name}<small>${'★'.repeat(l.star)} ${LEVEL[l.star]} · ${l.learn}</small>`); b.setAttribute('aria-pressed', pickSet.has(l.id)); b.onclick = () => { if (!pickSet.delete(l.id)) pickSet.add(l.id); teacher(); }; L.append(b); });
  const ok = pickSet.size > 0; $('tOut').classList.toggle('hide', !ok); if (!ok) return;
  const url = `${location.href.split(/[?#]/)[0]}?work=${LANDS.filter((l) => pickSet.has(l.id)).map((l) => l.id).join(',')}`; $('tUrl').value = url;
  if (typeof window.qrcode === 'function') { const q = window.qrcode(0, 'M'); q.addData(url); q.make(); $('tQr').innerHTML = q.createSvgTag({ cellSize: 6, margin: 2, scalable: true }); }
}
$('teachBtn').classList.toggle('hide', only.length > 0);
$('teachBtn').onclick = () => { if (!pickSet.size) pickSet.add(land.id); teacher(); $('teach').showModal(); };
$('tClose').onclick = () => $('teach').close();
$('tCopy').onclick = async () => { try { await navigator.clipboard.writeText($('tUrl').value); } catch { $('tUrl').select(); document.execCommand('copy'); } $('tCopy').textContent = '복사했어요'; setTimeout(() => { $('tCopy').textContent = '주소 복사하기'; }, 1500); };
$('tOpen').onclick = () => { location.href = $('tUrl').value; };

choose(shown[0].id);
window.__app = { get step() { return step; }, get busy() { return busy; }, get playing() { return playing; }, get land() { return land.id; }, get city() { return city; }, load(l) { prog = l.map(make); cur = endCur(); draw(); }, get MISSIONS() { return MISSIONS; }, get base() { return base; } };
