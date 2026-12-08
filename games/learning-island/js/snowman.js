// ⛄ 눈사람 만들기(배움섬 겨울 시즌 ①): 눈덩이 굴려 키우기 → 쌓기 → 얼굴·모자 붙이기 → 반 눈사람 전시
// 게임 월드 「눈사람 마당」을 누르면 창 안에서 열려요. 기록은 반별(island.<반코드>.winter.…)
import { CLASS_CONFIG } from '../../entry-playground/js/config.js';
import { whoAmI, getStars, addStars } from './progress.js';
import { backToPlaza, toast } from './hud.js';
import { WEAR_COLORS, ROLL_TARGET, rollFit, fitSize, stackOk, saveSnowman, classSnowmen, markDone, PLAYS } from '../../entry-playground/js/winter.js';
import { cloudReady } from './cloud.js';

const $ = (s) => document.querySelector(s);
const who = whoAmI(location.search, CLASS_CONFIG.classCode);
await cloudReady(who);   // ☁ 계정의 별·기록을 먼저 받아요(어느 기기에서도 같게)
const NS = 'http://www.w3.org/2000/svg';
const hex = (n) => '#' + n.toString(16).padStart(6, '0');
const BIG = 74;   // 큰 공 테두리 반지름(그림 단위)
const sm = { b: [1, 1, 1], eye: 0, nose: 0, mouth: 0, hat: 0, scarf: 0, arms: true };
const field = $('#field'), ctrl = $('#ctrl'), say = (t) => { $('#say').textContent = t; };
$('#stars').textContent = getStars(who);
$('#home').onclick = backToPlaza;

function step(n) {
  ['st1', 'st2', 'st3'].forEach((id, i) => { const li = $('#' + id); li.toggleAttribute('aria-current', false); if (i + 1 === n) li.setAttribute('aria-current', 'step'); li.classList.toggle('done', i + 1 < n); });
}
function svg(w, h) { const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', `0 0 ${w} ${h}`); return s; }
function el(parent, tag, at) { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); parent.append(e); return e; }
function ground(s, w, h) {
  el(s, 'ellipse', { cx: w / 2, cy: h - 10, rx: w * 0.7, ry: 46, fill: '#FFFFFF' });
  for (let i = 0; i < 26; i++) el(s, 'circle', { cx: (i * 97) % w, cy: (i * 41) % (h - 80), r: 2 + (i % 3), fill: '#FFFFFF', opacity: 0.85 });
}

// ---------- 눈사람 그림(전시·미리 보기 같은 모양) ----------
export function drawSnowman(s, parent, cx, baseY, scale = 1) {
  const g = el(parent, 'g', {});
  const R = [BIG * s.b[0], BIG * ROLL_TARGET[1] * s.b[1], BIG * ROLL_TARGET[2] * s.b[2]].map((r) => r * scale);
  const ys = []; let y = baseY;
  R.forEach((r, i) => { y -= i ? r * 0.85 : r; ys.push(y); el(g, 'circle', { cx, cy: y, r, fill: '#FFFFFF', stroke: '#C9DDF2', 'stroke-width': 3 * scale }); y -= r * 0.85; });
  const hr = R[2], hy = ys[2], k = hr / 40, ink = '#262338', sc = hex(WEAR_COLORS[s.scarf].hex);
  if (s.arms) for (const sg of [-1, 1]) {
    const x0 = cx + sg * R[1] * 0.9, y0 = ys[1] - R[1] * 0.2;
    el(g, 'path', { d: `M${x0} ${y0} L${x0 + sg * 46 * scale} ${y0 - 34 * scale} M${x0 + sg * 30 * scale} ${y0 - 22 * scale} l${sg * 14 * scale} ${-4 * scale}`, stroke: '#6B4430', 'stroke-width': 5 * scale, 'stroke-linecap': 'round', fill: 'none' });
  }
  for (let i = 0; i < 3; i++) el(g, 'circle', { cx, cy: ys[1] - R[1] * 0.45 + i * R[1] * 0.45, r: 4.5 * scale, fill: ink });
  for (const sx of [-1, 1]) {
    const ex = cx + sx * 13 * k, ey = hy - 8 * k;
    if (s.eye === 1) el(g, 'path', { d: `M${ex - 6 * k} ${ey + 2 * k} q${6 * k} ${-9 * k} ${12 * k} 0`, stroke: ink, 'stroke-width': 3.5 * k, fill: 'none', 'stroke-linecap': 'round' });
    else { el(g, 'circle', { cx: ex, cy: ey, r: (s.eye === 2 ? 7 : 5) * k, fill: ink }); if (s.eye === 2) el(g, 'circle', { cx: ex + 2.5 * k, cy: ey - 2.5 * k, r: 2.2 * k, fill: '#fff' }); }
  }
  if (s.nose === 0) el(g, 'path', { d: `M${cx} ${hy - 3 * k} l${24 * k} ${5 * k} l${-24 * k} ${6 * k} z`, fill: '#F08A24' });
  else el(g, 'circle', { cx, cy: hy + 2 * k, r: 6 * k, fill: '#E5534B' });
  if (s.mouth === 0) el(g, 'path', { d: `M${cx - 13 * k} ${hy + 14 * k} q${13 * k} ${12 * k} ${26 * k} 0`, stroke: ink, 'stroke-width': 3.5 * k, fill: 'none', 'stroke-linecap': 'round' });
  else if (s.mouth === 1) el(g, 'circle', { cx, cy: hy + 18 * k, r: 5 * k, fill: 'none', stroke: ink, 'stroke-width': 3 * k });
  else for (let i = -2; i <= 2; i++) el(g, 'circle', { cx: cx + i * 6 * k, cy: hy + 15 * k + Math.abs(i) * -2 * k + 4 * k, r: 2.2 * k, fill: ink });
  el(g, 'rect', { x: cx - hr * 0.95, y: hy + hr * 0.62, width: hr * 1.9, height: 11 * k, rx: 5 * k, fill: sc });
  el(g, 'rect', { x: cx + hr * 0.35, y: hy + hr * 0.62, width: 11 * k, height: 30 * k, rx: 4 * k, fill: sc });
  if (s.hat === 0) { el(g, 'path', { d: `M${cx - hr * 0.95} ${hy - hr * 0.45} a${hr * 0.95} ${hr * 0.95} 0 0 1 ${hr * 1.9} 0 z`, fill: sc }); el(g, 'rect', { x: cx - hr, y: hy - hr * 0.55, width: hr * 2, height: 10 * k, rx: 5 * k, fill: '#FFFFFF', stroke: '#E3EEF9' }); el(g, 'circle', { cx, cy: hy - hr * 1.42, r: 8 * k, fill: '#FFFFFF', stroke: '#E3EEF9' }); }
  else if (s.hat === 1) el(g, 'path', { d: `M${cx - hr * 0.7} ${hy - hr * 0.6} l${hr * 0.18} ${-hr * 0.85} h${hr * 1.04} l${hr * 0.18} ${hr * 0.85} z`, fill: '#4FA8E8', stroke: '#2E7CC0', 'stroke-width': 2 * k });
  return g;
}

// ---------- ① 굴리기 ----------
let ball = 0, size = 10, rolling = false, raf = 0, perfect = 0;
function paintRoll() {
  field.replaceChildren(); const W = 800, H = 420, s = svg(W, H); ground(s, W, H);
  const target = BIG * ROLL_TARGET[ball];
  el(s, 'circle', { cx: 400, cy: H - 40 - target, r: target, fill: 'none', stroke: '#2E8FD0', 'stroke-width': 4, 'stroke-dasharray': '12 10' });
  // 이미 굴린 공(왼쪽에 작게)
  for (let i = 0; i < ball; i++) { const r = BIG * ROLL_TARGET[i] * sm.b[i] * 0.45; el(s, 'circle', { cx: 70 + i * 90, cy: H - 40 - r, r, fill: '#fff', stroke: '#C9DDF2', 'stroke-width': 3 }); }
  const b = el(s, 'circle', { cx: 400, cy: H - 40 - size, r: size, fill: '#FFFFFF', stroke: '#BBD3EC', 'stroke-width': 3 });
  b.id = 'ball';
  const t = document.createElementNS(NS, 'text'); t.setAttribute('x', 400); t.setAttribute('y', 40); t.setAttribute('text-anchor', 'middle'); t.setAttribute('font-size', 28); t.setAttribute('fill', '#2E5F96');
  t.textContent = ['큰 공(몸 아래)', '중간 공(몸 위)', '작은 공(머리)'][ball] + ` · ${ball + 1}/3`; s.append(t);
  field.append(s);
}
function grow() {
  if (!rolling) return;
  size = Math.min(BIG * 1.6, size + 0.9 + size * 0.012);
  const b = $('#ball'); if (b) { b.setAttribute('r', size); b.setAttribute('cy', 420 - 40 - size); }
  raf = requestAnimationFrame(grow);
}
function rollStart(e) { if (e) e.preventDefault(); if (rolling) return; rolling = true; $('#rollBtn').classList.add('on'); say('데굴데굴… 테두리만큼 커지면 손을 떼요!'); raf = requestAnimationFrame(grow); }
function rollEnd() {
  if (!rolling) return; rolling = false; cancelAnimationFrame(raf); $('#rollBtn').classList.remove('on');
  const target = BIG * ROLL_TARGET[ball], f = rollFit(size, target);
  if (f === 'small') { say('조금 더 굴려요! 다시 꾹 눌러요'); return; }
  sm.b[ball] = fitSize(size, target);
  if (f === 'perfect') { perfect++; toast('딱 맞아요! ✨'); } else if (f === 'big') toast('너무 커서 조금 깎았어요'); else toast('좋아요!');
  ball++; size = 10;
  if (ball < 3) { say('다음 공도 굴려요. 꾹 누르고 있다가 테두리에서 손을 떼요'); paintRoll(); }
  else startStack();
}
function startRoll() {
  step(1); say('「꾹 눌러 굴리기」를 누르고 있으면 눈덩이가 커져요. 점선 테두리만큼 되면 손을 떼요!');
  paintRoll();
  ctrl.replaceChildren();
  const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sm-roll'; b.id = 'rollBtn'; b.textContent = '⚪ 꾹 눌러 굴리기';
  b.addEventListener('pointerdown', (e) => { b.setPointerCapture(e.pointerId); rollStart(e); });
  b.addEventListener('pointerup', rollEnd); b.addEventListener('pointercancel', rollEnd); b.addEventListener('lostpointercapture', rollEnd);
  b.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) rollStart(e); });
  b.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') rollEnd(); });
  ctrl.append(b); b.focus();
}

// ---------- ② 쌓기 ----------
let stacked = [];
const SPOT = [{ x: 170 }, { x: 640 }, { x: 420 }];   // 흩어진 자리(큰·중간·작은)
function paintStack() {
  field.replaceChildren(); const W = 800, H = 460, s = svg(W, H); ground(s, W, H);
  // 쌓인 공
  let y = H - 40;
  stacked.forEach((i) => { const r = BIG * ROLL_TARGET[i] * sm.b[i] * 0.8; y -= i ? r * 0.85 : r; el(s, 'circle', { cx: 400, cy: y, r, fill: '#fff', stroke: '#C9DDF2', 'stroke-width': 3 }); y -= r * 0.85; });
  // 아직 안 쌓은 공(누르는 단추)
  [0, 1, 2].filter((i) => !stacked.includes(i)).forEach((i) => {
    const r = BIG * ROLL_TARGET[i] * sm.b[i] * 0.6, x = stacked.length ? (i === 1 ? 150 : 650) : SPOT[i].x;
    const g = el(s, 'g', { tabindex: '0', role: 'button', 'aria-label': ['큰 공', '중간 공', '작은 공'][i] + ' 쌓기', class: 'sm-pick' });
    g.style.cursor = 'pointer';
    el(g, 'circle', { cx: x, cy: H - 40 - r, r, fill: '#fff', stroke: '#2E8FD0', 'stroke-width': 4 });
    const pick = () => {
      if (!stackOk(stacked, i)) { say(stacked.length ? '그 위에는 더 작은 공을 올려요!' : '맨 아래는 가장 큰 공이에요!'); toast('🤔 다시!'); return; }
      stacked.push(i);
      if (stacked.length === 3) { toast('영차! 다 쌓았어요 ⛄'); setTimeout(startDeco, 700); }
      else say(stacked.length === 1 ? '이제 중간 공을 위에 올려요' : '마지막으로 작은 공(머리)을 올려요');
      paintStack();
    };
    g.addEventListener('click', pick); g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
  });
  field.append(s);
}
function startStack() {
  step(2); stacked = []; ctrl.replaceChildren();
  say(`굴리기 끝!${perfect ? ` (딱 맞은 공 ${perfect}개 ✨)` : ''} 이제 큰 공부터 차례로 눌러 쌓아요`);
  paintStack();
}

// ---------- ③ 꾸미기 ----------
const OPTS = [
  ['eye', '눈', ['동그란 눈', '웃는 눈', '반짝 눈']],
  ['nose', '코', ['🥕 당근', '🔴 단추']],
  ['mouth', '입', ['웃음', '오!', '점점 웃음']],
  ['hat', '모자', ['털모자', '양동이', '없음']],
  ['arms', '팔', ['나뭇가지', '없음']],
];
function paintDeco() {
  field.replaceChildren(); const W = 800, H = 480, s = svg(W, H); ground(s, W, H);
  drawSnowman(sm, s, 400, H - 40, 0.85); field.append(s);
  const box = document.createElement('div'); box.className = 'sm-opts';
  for (const [k, label, names] of OPTS) {
    const row = document.createElement('div'); row.className = 'sm-row'; row.setAttribute('role', 'radiogroup'); row.setAttribute('aria-label', label);
    const b = document.createElement('b'); b.textContent = label; row.append(b);
    names.forEach((n, i) => {
      const v = k === 'arms' ? i === 0 : i, on = sm[k] === v;
      const c = document.createElement('button'); c.type = 'button'; c.className = 'sm-chip'; c.setAttribute('role', 'radio'); c.setAttribute('aria-checked', String(on)); c.textContent = n;
      c.onclick = () => { sm[k] = v; paintDeco(); }; row.append(c);
    });
    box.append(row);
  }
  const row = document.createElement('div'); row.className = 'sm-row'; row.setAttribute('role', 'radiogroup'); row.setAttribute('aria-label', '목도리·모자 색');
  const b = document.createElement('b'); b.textContent = '목도리 색'; row.append(b);
  WEAR_COLORS.forEach((c, i) => {
    const x = document.createElement('button'); x.type = 'button'; x.className = 'sm-chip'; x.setAttribute('role', 'radio'); x.setAttribute('aria-checked', String(sm.scarf === i)); x.setAttribute('aria-label', `목도리 색 ${c.ko}`);
    const d = document.createElement('i'); d.style.background = hex(c.hex); x.append(d, document.createTextNode(c.ko));
    x.onclick = () => { sm.scarf = i; paintDeco(); }; row.append(x);
  });
  box.append(row);
  const go = document.createElement('button'); go.type = 'button'; go.className = 'btn go'; go.id = 'showBtn'; go.textContent = '⛄ 우리 반에 전시하기';
  go.onclick = finish;
  ctrl.replaceChildren(box, go);
}
function startDeco() { step(3); say('얼굴·모자·목도리를 골라 꾸며요. 다 되면 「우리 반에 전시하기」!'); paintDeco(); }

// ---------- 전시 ----------
function finish() {
  const nick = (new URLSearchParams(location.search).get('nick') || who.nick || '').slice(0, 8);
  saveSnowman({ ...who, nick }, { ...sm, name: nick || who.id });
  const first = markDone(who, 'snowman');
  if (first) { const p = PLAYS.find((x) => x.id === 'snowman'); addStars(who, p.star); toast(`⛄ 전시했어요! ★ +${p.star}`, 2000); }
  else toast('⛄ 내 눈사람을 새로 바꿔 전시했어요', 2000);
  $('#stars').textContent = getStars(who);
  ['st1', 'st2', 'st3'].forEach((id) => { $('#' + id).classList.add('done'); $('#' + id).removeAttribute('aria-current'); });
  say('우리 반 눈사람 마당에 전시됐어요! 섬의 ⛄ 눈사람 마당에서도 볼 수 있어요');
  ctrl.replaceChildren();
  const again = document.createElement('button'); again.type = 'button'; again.className = 'btn out'; again.textContent = '하나 더 만들기';
  again.onclick = () => { ball = 0; size = 10; perfect = 0; Object.assign(sm, { b: [1, 1, 1] }); $('#gallery').hidden = true; startRoll(); };
  const home = document.createElement('button'); home.type = 'button'; home.className = 'btn go'; home.textContent = '🏝 광장으로'; home.onclick = backToPlaza;
  ctrl.append(again, home);
  paintGallery();
}
function paintGallery() {
  const gal = $('#gallery'); gal.replaceChildren(); gal.hidden = false;
  const h = document.createElement('h2'); h.textContent = '⛄ 우리 반 눈사람 전시'; gal.append(h);
  const grid = document.createElement('div'); grid.className = 'sm-grid';
  for (const s of classSnowmen(who.cls).slice().reverse()) {
    const c = document.createElement('div'); c.className = 'sm-card' + (s.id === who.id ? ' me' : '');
    const v = svg(240, 300); drawSnowman(s, v, 120, 290, 0.6); c.append(v);
    const n = document.createElement('p'); n.style.margin = '2px 0'; n.textContent = s.name || s.id; c.append(n);
    grid.append(c);
  }
  gal.append(grid);
}

startRoll();
window.__sm = { sm, get ball() { return ball; }, rollStart, rollEnd, get size() { return size; }, set size(v) { size = v; } };
