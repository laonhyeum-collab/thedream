import { MISSIONS, TYPES, PAINT, flatten, count, layers, judge, nextStep } from './missions.js';
import { createParis } from './scene.js';

const $ = (id) => document.getElementById(id);
const el = (tag, cls, html) => { const x = document.createElement(tag); if (cls) x.className = cls; if (html != null) x.innerHTML = html; return x; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// ───── 블록 그림 ─────
const P = {
  leg: '<path d="M8 27Q9 14 17 4H23Q17 15 17 27ZM9 20H17M11 13H19"/>', turn: '<path d="M23 17A9 9 0 1 0 15 25M23 17L27 12M23 17L18 13"/>',
  floor: '<path d="M4 25L8 7H22L26 25ZM4 25L22 7M26 25L8 7"/>', var: '<path d="M4 15H26M9 10L4 15L9 20M21 10L26 15L21 20"/>',
  loop: '<path d="M6 13Q7 6 15 6H24M20 2L24 6L20 10M24 17Q23 24 15 24H6M10 20L6 24L10 28"/>', top: '<path d="M15 2V10M10 18Q10 10 15 10Q20 10 20 18ZM6 18H24V26H6Z"/>',
  paint: '<path d="M5 5H22V12H5ZM22 8H26V16H15V20M13 20H17V28H13Z"/>', on: '<path d="M15 5A7 7 0 0 1 19 18V21H11V18A7 7 0 0 1 15 5ZM12 25H18M3 11H5M25 11H27M6 3L8 5M24 3L22 5"/>',
  off: '<path d="M15 5A7 7 0 0 1 19 18V21H11V18A7 7 0 0 1 15 5ZM12 25H18M4 26L26 3"/>',
};
const icon = (k) => `<svg class="ic" viewBox="0 0 30 30" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[k]}</svg>`;
$('chief').innerHTML = `<svg viewBox="0 0 100 108" role="img" aria-label="공사 소장님"><path d="M18 108Q18 80 50 77Q82 80 82 108Z" fill="#C8442F"/><path d="M37 79L50 92L63 79L57 75H43Z" fill="#FFF8EC"/><path d="M47 87L50 84L53 87L55 105H45Z" fill="#4A3426"/><circle cx="24" cy="51" r="6" fill="#E9B48C"/><circle cx="76" cy="51" r="6" fill="#E9B48C"/><circle cx="50" cy="50" r="28" fill="#F3C7A5"/><path d="M19 38Q20 8 50 8Q80 8 81 38Z" fill="#F2C14E"/><path d="M44 8H56V30H44Z" fill="#FFDD80"/><rect x="13" y="34" width="74" height="8" rx="4" fill="#DDA42B"/><circle cx="40" cy="51" r="3.4" fill="#4A3426"/><circle cx="60" cy="51" r="3.4" fill="#4A3426"/><path d="M50 60Q41 55 33 63Q42 68 50 63Q58 68 67 63Q59 55 50 60Z" fill="#6B4430"/><path d="M45 69Q50 73 55 69" fill="none" stroke="#4A3426" stroke-width="2.4" stroke-linecap="round"/></svg>`;

// ───── 소리(눌러서 시작했을 때만) ─────
let AC = null, sound = true;
function tone(f, t, d, v, type = 'sine') { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, AC.currentTime + t); g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + t + d); o.connect(g).connect(AC.destination); o.start(AC.currentTime + t); o.stop(AC.currentTime + t + d); }
function play(k) {
  if (!sound) return; try { AC ??= new AudioContext(); AC.resume(); } catch { return; }
  if (k === 'hit') { tone(760 + Math.random() * 60, 0, 0.28, 0.07, 'triangle'); tone(1910, 0, 0.16, 0.03); tone(95, 0, 0.14, 0.22); }
  if (k === 'snap') { tone(520, 0, 0.05, 0.07, 'triangle'); tone(780, 0.04, 0.06, 0.06, 'triangle'); }
  if (k === 'win') [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.4, 0.09, 'triangle'));
  if (k === 'no') { tone(300, 0, 0.18, 0.08, 'triangle'); tone(235, 0.16, 0.25, 0.08, 'triangle'); }
  if (k === 'light') tone(1320, 0, 0.5, 0.05);
}

const city = createParis($('view'));
city.onHit = () => play('hit');
const goals = MISSIONS.map((m) => m.goal);
city.prepare(4, goals); city.crane(false); city.focus('show', true);

// ───── 상태 ─────
let miss = 0, hinted = false, step = 0, prog = [], uid = 1, cur = null, sel = null, busy = false, hist = [], runNo = 0;
const got = [0, 0, 0, 0], saved = {};
const make = (x) => ({ id: uid++, type: x.type, v: x.v ?? TYPES[x.type].def, ...(x.type === 'repeat' ? { body: (x.body || []).map(make) } : {}) });
const find = (id, list = prog) => { for (let i = 0; i < list.length; i++) { if (list[i].id === id) return { list, i, x: list[i] }; if (list[i].body) { const r = find(id, list[i].body); if (r) return r; } } return null; };
const snap = () => { hist.push(JSON.stringify(prog)); if (hist.length > 40) hist.shift(); };
const endCur = () => ({ list: prog, i: prog.length });

const wide = () => innerWidth > 760;
const fit = () => city.setPad(wide() && !document.body.matches('.intro,.end') ? $('desk').offsetWidth + 16 : 0, document.body.matches('.end') ? $('finale').querySelector('.card').offsetHeight : 0);
addEventListener('resize', fit);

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
        d.append(n, el('div', 'foot'));
      }
      into.append(d);
    });
    if (cur && cur.list === list && cur.i === list.length) into.append(mark());
  })(prog, box);
  $('delBtn').disabled = busy || !sel; $('undoBtn').disabled = busy || !hist.length; $('hintBtn').disabled = busy; dim();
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
$('delBtn').onclick = remove;
$('undoBtn').onclick = () => { if (!hist.length || busy) return; prog = JSON.parse(hist.pop()); sel = null; cur = endCur(); draw(); };

// 값 고르기
function popFor(x, at) {
  const p = $('pop'); p.innerHTML = '';
  TYPES[x.type].opts.forEach((o) => { const b = el('button', o === x.v ? 'on' : '', (PAINT[o] ? `<i style="background:${PAINT[o]}"></i>` : '') + String(o).replace('-', '−')); b.onclick = () => { snap(); x.v = o; closePop(); play('snap'); draw(); }; p.append(b); });
  p.classList.remove('hide'); const r = at.getBoundingClientRect(), h = p.offsetHeight;
  p.style.left = Math.max(8, Math.min(innerWidth - 280, r.left - 20)) + 'px'; p.style.top = (r.bottom + h + 14 > innerHeight ? Math.max(8, r.top - h - 10) : r.bottom + 8) + 'px';
}
const closePop = () => $('pop').classList.add('hide');
addEventListener('pointerdown', (e) => { if (!e.target.closest('#pop,.val')) closePop(); }, true);
addEventListener('keydown', (e) => { if (e.key === 'Escape') closePop(); });

// 끌어서 끼우기 (누르기만 해도 돼요)
let drag = null, skip = false;
function grab(node, x, fresh) {
  node.addEventListener('pointerdown', (e) => { if (busy || e.button || e.target.closest('button.val')) return; drag = { node, x, fresh, sx: e.clientX, sy: e.clientY, id: e.pointerId }; });
  node.addEventListener('click', (e) => { if (skip) { skip = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
}
// 놓을 수 있는 자리: 모든 블록 사이(끌고 있는 블록 안쪽은 빼고)
function places(banned) {
  const out = [];
  (function go(list, box, dx) {
    const kids = [...box.children].filter((k) => k.classList.contains('blk'));
    list.forEach((b, i) => {
      if (!kids[i]) return; const r = kids[i].getBoundingClientRect(); out.push({ list, i, x: r.left, y: r.top });
      if (b.body && b.id !== banned) go(b.body, kids[i].querySelector(':scope > .in'));
      if (i === list.length - 1) out.push({ list, i: i + 1, x: r.left, y: r.bottom });
    });
    if (!list.length) { const r = box.getBoundingClientRect(); out.push({ list, i: 0, x: r.left + 16, y: r.top + 6 }); }
  })(prog, $('list'));
  return out;
}
addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  if (!drag.on) {
    if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 7) return;
    drag.on = true; closePop(); cur = null; draw();
    const src = drag.fresh ? drag.node : document.querySelector(`[data-id="${drag.x.id}"]`), r = src.getBoundingClientRect();
    drag.g = src.cloneNode(true); drag.g.id = 'ghostblk'; drag.g.style.width = r.width + 'px'; document.body.append(drag.g); if (!drag.fresh) src.classList.add('dragging');
    drag.ox = drag.sx - r.left; drag.oy = drag.sy - r.top; drag.spots = places(drag.fresh ? null : drag.x.id); drag.hint = el('div', 'cur hot');
  }
  const x = e.clientX - drag.ox, y = e.clientY - drag.oy; drag.g.style.left = x + 'px'; drag.g.style.top = y + 'px';
  const c = $('code').getBoundingClientRect(), inside = e.clientX > c.left - 20 && e.clientX < c.right + 20 && e.clientY > c.top - 20 && e.clientY < c.bottom + 20;
  drag.to = inside ? drag.spots.reduce((a, s) => { const d = Math.abs(s.y - y) + Math.abs(s.x - x) * 0.5; return !a || d < a.d ? { ...s, d } : a; }, null) : null;
  document.body.classList.toggle('kill', !inside && !drag.fresh);
  drag.hint.remove(); if (drag.to) { drag.hint.style.cssText = `position:fixed;z-index:20;margin:0;pointer-events:none;height:10px;left:${drag.to.x}px;top:${drag.to.y - 5}px`; document.body.append(drag.hint); }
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
addEventListener('pointerup', () => endDrag(false)); addEventListener('pointercancel', () => endDrag(true));

// ───── 공사 순서 ─────
function say(t, no) { $('say').textContent = t || ''; $('say').classList.toggle('no', !!no); }
function route() {
  const r = $('route'); r.innerHTML = '';
  MISSIONS.forEach((m, i) => { const b = el('button', (i === step ? 'now ' : '') + (got[i] ? 'ok' : ''), wide() || i === step ? `${i + 1} ${m.name}` : i + 1); b.setAttribute('aria-label', `${i + 1}번째 공사 ${m.name}${got[i] ? ', 별 ' + got[i] + '개' : ''}`); if (i === step) b.setAttribute('aria-current', 'step'); b.onclick = () => { if (!busy) open(i); }; const li = el('li'); li.append(b); r.append(li); });
}
function gauge(m, w, d) { const g = $('gauge'), leg = m.id === 'legs'; g.classList.toggle('hide', m.id === 'light'); $('gName').textContent = leg ? '다리' : '너비'; $('gUnit').textContent = leg ? '개' : 'm'; const v = String(leg ? d : w); if ($('gVal').textContent !== v) { $('gVal').textContent = v; g.classList.remove('bump'); void g.offsetWidth; g.classList.add('bump'); } }
function open(i) {
  if (!document.body.matches('.intro,.end')) saved[step] = JSON.stringify(prog);
  runNo++; miss = 0; hinted = false; step = i; const m = MISSIONS[i]; document.body.className = ''; $('done').classList.add('hide'); $('finale').classList.add('hide'); closePop();
  prog = saved[i] ? JSON.parse(saved[i]) : m.start.map(make); hist = []; sel = null; cur = endCur();
  $('mTitle').textContent = m.title; $('mSay').textContent = m.say;
  const p = $('palette'); p.innerHTML = '';
  m.palette.forEach((t) => { const x = { type: t, v: TYPES[t].def }, b = face(x, true); b.dataset.type = t; grab(b, x, true); b.addEventListener('click', () => add(t)); p.append(b); });
  city.night(false); city.fireworks(false); city.clear(); city.crane(true); city.prepare(i, goals); city.focus(m.id); fit();
  gauge(m, m.width, 0); say(m.tip); route(); draw();
}

// ───── 힌트: 처음엔 생각할 거리, 그다음부터는 할 일 하나를 반짝여서 알려 줘요 ─────
const dim = () => document.querySelectorAll('.glow').forEach((x) => x.classList.remove('glow'));
function shine(node) { if (!node) return; node.classList.add('glow'); node.scrollIntoView({ block: 'nearest' }); }
function hint() {
  if (busy) return; const m = MISSIONS[step]; closePop();
  if (!hinted) { hinted = true; dim(); return say(`${m.think} 더 알고 싶으면 힌트를 한 번 더 눌러요.`); }
  const h = nextStep(m, prog); sel = h.do === 'del' ? h.id : null; cur = h.do === 'add' ? { list: h.list, i: h.i } : endCur(); draw();
  const name = (t) => TYPES[t].label.replace('□', TYPES[t].def);
  if (h.do === 'run') { shine($('runBtn')); say('코드가 다 됐어요. 「지어 보기」를 눌러요!'); }
  if (h.do === 'add') { shine(document.querySelector(`.pal[data-type="${h.type}"]`)); document.querySelector('.cur')?.classList.add('glow'); say(`반짝이는 「${name(h.type)}」 블록을 눌러요. 노란 줄 자리에 들어가요.`); }
  if (h.do === 'val') { shine(document.querySelector(`[data-id="${h.id}"] > .face .val`)); say(`반짝이는 숫자를 눌러서 ${h.v}로 바꿔요.`); }
  if (h.do === 'del') { shine($('delBtn')); say('테두리가 생긴 블록은 없어도 돼요. 「지우기」를 눌러요.'); }
}

// ───── 지어 보기 ─────
async function run() {
  if (busy) return; const m = MISSIONS[step], ops = flatten(prog), L = m.width ? layers(ops, m.width) : [], res = judge(m, ops);
  busy = true; sel = null; cur = null; draw(); closePop(); $('runBtn').disabled = true; $('runBtn').textContent = '짓는 중…'; say(''); play('snap');
  city.clear(); if (m.id === 'light') city.night(true);
  let w = m.width, d = 0, n = 0; const used = new Set(); gauge(m, w, 0);
  for (const o of ops) {
    document.querySelectorAll('.run').forEach((x) => x.classList.remove('run'));
    const node = document.querySelector(`[data-id="${o.id}"]`); node?.classList.add('run'); node?.scrollIntoView({ block: 'nearest' });
    if (o.type === 'loop') await wait(110);
    if (o.type === 'leg') { await city.leg(d, d % 90 !== 0 || used.has(d)); used.add(d); gauge(m, w, used.size); }
    if (o.type === 'turn') { d = (d + o.v) % 360; await wait(330); }
    if (o.type === 'change') { w -= o.v; gauge(m, w, 0); await wait(330); }
    if (o.type === 'floor') { const l = L[n]; if (l.w0 <= 0 || n >= 13) break; await city.layer(m.id, n, l.w0, l.w1, l.w0 !== m.goal[n] || l.w1 !== m.goal[n + 1]); n++; }
    if (o.type === 'top') await city.top();
    if (o.type === 'paint') await city.paint(o.v);
    if (o.type === 'on' || o.type === 'off') { city.lights(o.type === 'on'); if (o.type === 'on') play('light'); await wait(1000); }
  }
  document.querySelectorAll('.run').forEach((x) => x.classList.remove('run'));
  if (res.ok) { if (m.id !== 'light') await city.bonus(m.id); else { city.lights(true); await wait(500); } }
  busy = false; $('runBtn').disabled = false; $('runBtn').textContent = '지어 보기'; cur = endCur(); draw();
  if (!res.ok) { play('no'); if (++miss > 1) shine($('hintBtn')); return say(res.why + (miss > 1 ? ' 「힌트 보기」를 눌러 봐요.' : ''), true); }
  play('win'); const c = count(prog), st = c <= m.par ? 3 : 2; got[step] = Math.max(got[step], st); saved[step] = JSON.stringify(prog); route();
  if (step === MISSIONS.length - 1) return finale();
  $('stars').innerHTML = `<b>${'★'.repeat(st)}</b>${'★'.repeat(3 - st)}`; $('stars').setAttribute('aria-label', `별 ${st}개`);
  $('dTitle').textContent = ['네 다리가 튼튼하게 섰어요!', '설계도와 딱 맞아요!', '멋진 곡선이 됐어요!'][step]; $('dFact').textContent = m.fact;
  $('dHint').textContent = st < 3 ? `블록 ${c}개로 지었어요. ${m.par}개로 줄이면 별이 3개예요.` : ''; $('done').classList.remove('hide'); $('nextBtn').focus({ preventScroll: true });
}
function finale() {
  document.body.className = 'end'; $('finale').classList.remove('hide'); $('fFact').textContent = MISSIONS[3].fact;
  $('dayBtn').textContent = '낮으로 바꾸기'; city.crane(false); city.night(true); city.lights(true); city.focus('end', true); city.fireworks(true); fit();
}
$('runBtn').onclick = run; $('hintBtn').onclick = hint;
$('againBtn').onclick = () => { $('done').classList.add('hide'); city.clear(); };
$('nextBtn').onclick = () => open(step + 1);
$('startBtn').onclick = () => { play('snap'); open(0); };
$('dayBtn').onclick = () => { const n = !city.isNight(); city.night(n); city.lights(n); city.fireworks(n); $('dayBtn').textContent = n ? '낮으로 바꾸기' : '밤으로 바꾸기'; };
$('photoBtn').onclick = async () => { const a = document.createElement('a'); a.href = URL.createObjectURL(await city.photo()); a.download = '내가 지은 에펠탑.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
$('restartBtn').onclick = () => { if (!confirm('지은 탑과 코드를 지우고 처음부터 다시 지을까요?')) return; for (const k in saved) delete saved[k]; got.fill(0); document.body.className = 'intro'; city.paint('갈색'); open(0); };
$('soundBtn').onclick = () => { sound = !sound; $('soundBtn').textContent = sound ? '소리 켜짐' : '소리 꺼짐'; $('soundBtn').setAttribute('aria-pressed', sound); };
window.__app = { get step() { return step; }, get busy() { return busy; }, load(l) { prog = l.map(make); cur = endCur(); draw(); }, MISSIONS };
