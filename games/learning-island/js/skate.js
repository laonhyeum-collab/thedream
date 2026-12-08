// ⛸ 겨울 스케이트장(배움섬 겨울 시즌): 넓은 얼음판에서 60초 동안 미끄러지며 눈송이·황금 별 모으기.
// 게임 월드 「스케이트장」을 누르면 창 안에서 열려요. 15점이면 오늘 스케이트 완료(★ +2). 기록은 반·아이디별(이 기기)
import { CLASS_CONFIG } from '../../entry-playground/js/config.js';
import { whoAmI, getStars, addStars } from './progress.js';
import { hud, toast, backToPlaza } from './hud.js';
import { WEAR_COLORS, markDone, PLAYS, loadWear } from '../../entry-playground/js/winter.js';
import { put, cloudReady } from './cloud.js';
import { RINK, TIME_MS, GOAL, glide, spawnSpot, collect, hitPenguin, inside, bestKey } from './skate-logic.js';

const $ = (s) => document.querySelector(s);
const who = whoAmI(location.search, CLASS_CONFIG.classCode);
await cloudReady(who);   // ☁ 계정의 별·기록을 먼저 받아요(어느 기기에서도 같게)
const wear = loadWear(who);
const scarf = '#' + WEAR_COLORS[wear.color || 0].hex.toString(16).padStart(6, '0');
const H = hud({ gate: '스케이트장', icon: '⛸️', color: '#2E8FD0' });
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cv = $('#c'), g = cv.getContext('2d');
let sd = 7; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);

// ---------- 화면 크기: 얼음판 + 둘레 장식이 꼭 맞게 ----------
let W = 0, Hh = 0, dpr = 1, U = 20, cx = 0, cy = 0, bg = null;
const FIELD = { w: (RINK.rx + 7) * 2, h: (RINK.rz + 6) * 2 };
const sx = (x) => cx + x * U, sy = (z) => cy + z * U;
function resize() {
  dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; Hh = innerHeight;
  cv.width = W * dpr; cv.height = Hh * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const top = 70;   // 위 막대 자리
  U = Math.min(W / FIELD.w, (Hh - top) / FIELD.h); cx = W / 2; cy = top + (Hh - top) / 2;
  bg = paintBg();
}

// ---------- 둘레 장식(한 번만 그려 두기) ----------
function tree(c, x, y, s, lights) {
  c.fillStyle = 'rgba(40,70,110,.15)'; c.beginPath(); c.ellipse(x + s * 0.25, y + s * 0.2, s * 0.75, s * 0.3, 0, 0, 7); c.fill();
  c.fillStyle = '#7A5134'; c.fillRect(x - s * 0.1, y - s * 0.15, s * 0.2, s * 0.35);
  const tiers = [[1, 0], [0.8, -0.45], [0.58, -0.85]];
  for (const [k, dy] of tiers) {
    c.fillStyle = '#2F8A5A'; c.beginPath(); c.moveTo(x - s * 0.7 * k, y + dy * s); c.lineTo(x + s * 0.7 * k, y + dy * s); c.lineTo(x, y + (dy - 0.75 * k) * s); c.closePath(); c.fill();
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(x - s * 0.28 * k, y + (dy - 0.45 * k) * s); c.lineTo(x + s * 0.28 * k, y + (dy - 0.45 * k) * s); c.lineTo(x, y + (dy - 0.75 * k) * s); c.closePath(); c.fill();
  }
  if (lights) { c.fillStyle = '#FFD34E'; star(c, x, y - 1.55 * s, s * 0.22); }
}
function star(c, x, y, r) {
  c.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  c.closePath(); c.fill();
}
function snowman(c, x, y, s, hat) {
  c.fillStyle = 'rgba(40,70,110,.12)'; c.beginPath(); c.ellipse(x, y + s * 0.5, s * 0.8, s * 0.25, 0, 0, 7); c.fill();
  for (const [r, dy] of [[0.55, 0], [0.4, -0.75], [0.3, -1.3]]) { c.fillStyle = '#fff'; c.strokeStyle = '#C9DDF2'; c.lineWidth = 2; c.beginPath(); c.arc(x, y + dy * s, r * s, 0, 7); c.fill(); c.stroke(); }
  c.fillStyle = '#262338'; for (const ex of [-0.1, 0.1]) { c.beginPath(); c.arc(x + ex * s, y - 1.36 * s, 0.04 * s, 0, 7); c.fill(); }
  c.fillStyle = '#F08A2B'; c.beginPath(); c.moveTo(x, y - 1.28 * s); c.lineTo(x + 0.22 * s, y - 1.24 * s); c.lineTo(x, y - 1.2 * s); c.fill();
  c.fillStyle = hat; c.fillRect(x - 0.22 * s, y - 1.75 * s, 0.44 * s, 0.22 * s); c.fillRect(x - 0.32 * s, y - 1.56 * s, 0.64 * s, 0.07 * s);
}
function paintBg() {
  const o = document.createElement('canvas'); o.width = W * dpr; o.height = Hh * dpr;
  const c = o.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const sky = c.createLinearGradient(0, 0, 0, Hh); sky.addColorStop(0, '#DCEBFA'); sky.addColorStop(1, '#F7FBFF');
  c.fillStyle = sky; c.fillRect(0, 0, W, Hh);
  let s2 = 11; const r2 = () => ((s2 = (s2 * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(255,255,255,${0.5 + r2() * 0.5})`; c.beginPath(); c.arc(r2() * W, r2() * Hh, 1 + r2() * 2.5, 0, 7); c.fill(); }
  // 눈 쌓인 길(얼음판 둘레)
  c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(cx, cy, (RINK.rx + 2.6) * U, (RINK.rz + 2.4) * U, 0, 0, 7); c.fill();
  // 나무(둘레) · 큰 트리(위 가운데)
  const spots = [];
  for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2 + 0.12; spots.push([Math.cos(a) * (RINK.rx + 4.6 + (i % 3) * 0.7), Math.sin(a) * (RINK.rz + 3.7 + (i % 2) * 0.8)]); }
  spots.sort((p, q) => p[1] - q[1]);
  const keep = [[0, RINK.rz + 2.2], [-4, RINK.rz + 3.6], [-9, RINK.rz + 3.4], [9, RINK.rz + 3.4], [-RINK.rx - 3.2, RINK.rz - 1], [RINK.rx + 3.2, RINK.rz - 1.5], [-RINK.rx - 1.9, 0], [RINK.rx + 1.9, 0]];
  for (const [x, z] of spots) { if ((Math.abs(x) < 3 && z < 0) || keep.some(([a, b]) => Math.hypot(x - a, z - b) < 2.6)) continue; tree(c, sx(x), sy(z), U * (1.1 + ((x * 7 + z * 3) % 3 + 3) % 3 * 0.15), false); }
  tree(c, sx(0), sy(-RINK.rz - 3.2), U * 2.1, true);
  // 벤치 · 가로등 · 구경하는 눈사람
  for (const [x, z] of [[-9, RINK.rz + 3.4], [9, RINK.rz + 3.4]]) { c.fillStyle = '#8A5A2E'; c.fillRect(sx(x) - 1.6 * U, sy(z) - 0.25 * U, 3.2 * U, 0.5 * U); c.fillStyle = '#6B4430'; c.fillRect(sx(x) - 1.6 * U, sy(z) - 0.55 * U, 3.2 * U, 0.18 * U); }
  for (const [x, z] of [[-RINK.rx - 1.9, 0], [RINK.rx + 1.9, 0], [-6, -RINK.rz - 2.1], [6, -RINK.rz - 2.1], [0, RINK.rz + 2.2]]) {
    const gl = c.createRadialGradient(sx(x), sy(z), 0, sx(x), sy(z), 2.2 * U); gl.addColorStop(0, 'rgba(255,226,140,.55)'); gl.addColorStop(1, 'rgba(255,226,140,0)');
    c.fillStyle = gl; c.beginPath(); c.arc(sx(x), sy(z), 2.2 * U, 0, 7); c.fill();
    c.fillStyle = '#34407A'; c.beginPath(); c.arc(sx(x), sy(z), 0.28 * U, 0, 7); c.fill(); c.fillStyle = '#FFE9A8'; c.beginPath(); c.arc(sx(x), sy(z), 0.16 * U, 0, 7); c.fill();
  }
  snowman(c, sx(-RINK.rx - 3.2), sy(RINK.rz - 1), U * 1.2, '#D8443A');
  snowman(c, sx(RINK.rx + 3.2), sy(RINK.rz - 1.5), U * 1.1, '#2E8FD0');
  snowman(c, sx(-4), sy(RINK.rz + 3.6), U * 0.9, '#4FA34A');
  // 펜스(빨강·하양 판) · 얼음
  const fx = (RINK.rx + 0.45) * U, fz = (RINK.rz + 0.45) * U;
  c.fillStyle = 'rgba(40,70,110,.18)'; c.beginPath(); c.ellipse(cx + 4, cy + 7, fx, fz, 0, 0, 7); c.fill();
  for (let i = 0; i < 48; i++) {
    const a0 = (i / 48) * Math.PI * 2, a1 = ((i + 1) / 48) * Math.PI * 2;
    c.fillStyle = i % 2 ? '#FFFFFF' : '#E4524A'; c.beginPath(); c.ellipse(cx, cy, fx, fz, 0, a0, a1); c.ellipse(cx, cy, RINK.rx * U, RINK.rz * U, 0, a1, a0, true); c.closePath(); c.fill();
  }
  const ice = c.createRadialGradient(cx - RINK.rx * U * 0.3, cy - RINK.rz * U * 0.4, U, cx, cy, RINK.rx * U);
  ice.addColorStop(0, '#F4FBFF'); ice.addColorStop(0.6, '#D6EEFC'); ice.addColorStop(1, '#B9E0F7');
  c.fillStyle = ice; c.beginPath(); c.ellipse(cx, cy, RINK.rx * U, RINK.rz * U, 0, 0, 7); c.fill();
  c.save(); c.beginPath(); c.ellipse(cx, cy, RINK.rx * U, RINK.rz * U, 0, 0, 7); c.clip();
  c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.2;
  for (let i = 0; i < 40; i++) { const x = (r2() * 2 - 1) * RINK.rx, z = (r2() * 2 - 1) * RINK.rz, rr = (1 + r2() * 4) * U, a = r2() * 6; c.beginPath(); c.arc(sx(x), sy(z), rr, a, a + 0.5 + r2()); c.stroke(); }
  c.strokeStyle = 'rgba(46,143,208,.35)'; c.lineWidth = 3;
  c.beginPath(); c.arc(cx, cy, 2.6 * U, 0, 7); c.stroke();
  c.beginPath(); c.moveTo(cx, cy - RINK.rz * U); c.lineTo(cx, cy + RINK.rz * U); c.stroke();
  for (const x of [-RINK.rx * 0.6, RINK.rx * 0.6]) { c.beginPath(); c.arc(sx(x), cy, 1.6 * U, 0, 7); c.stroke(); }
  c.fillStyle = 'rgba(46,143,208,.18)'; c.font = `${2.4 * U}px Jua, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('❄', cx, cy);
  c.restore();
  return o;
}

// ---------- 그리기(매 프레임) ----------
const LIGHT = ['#FFD34E', '#FF7A6B', '#7EC8F2', '#8ED081', '#C9A8FF'];
const flakes = Array.from({ length: calm ? 30 : 90 }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.5, v: 0.02 + Math.random() * 0.05, w: Math.random() * 6 }));
function drawLights(t) {
  const n = 40;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, x = cx + Math.cos(a) * (RINK.rx + 0.45) * U, y = cy + Math.sin(a) * (RINK.rz + 0.45) * U;
    const on = calm ? 1 : 0.55 + 0.45 * Math.sin(t / 300 + i * 1.7);
    g.fillStyle = LIGHT[i % LIGHT.length]; g.globalAlpha = on; g.beginPath(); g.arc(x, y, 0.22 * U, 0, 7); g.fill();
    g.globalAlpha = on * 0.35; g.beginPath(); g.arc(x, y, 0.5 * U, 0, 7); g.fill(); g.globalAlpha = 1;
  }
  // 큰 트리 전구
  const tx = sx(0), ty = sy(-RINK.rz - 3.2), s = U * 2.1;
  for (let i = 0; i < 9; i++) { const k = (i % 3) - 1, row = Math.floor(i / 3); g.fillStyle = LIGHT[(i + Math.floor(t / 500)) % LIGHT.length]; g.beginPath(); g.arc(tx + k * s * (0.45 - row * 0.12), ty - s * (0.15 + row * 0.42), 0.09 * s, 0, 7); g.fill(); }
}
function drawFlake(x, y, r, t) {
  g.save(); g.translate(x, y); g.rotate(t / 1200);
  g.fillStyle = 'rgba(126,200,242,.35)'; g.beginPath(); g.arc(0, 0, r * 1.5, 0, 7); g.fill();
  g.strokeStyle = '#2E8FD0'; g.lineWidth = Math.max(2, r * 0.18); g.lineCap = 'round';
  for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r); g.moveTo(0, -r * 0.55); g.lineTo(r * 0.25, -r * 0.8); g.moveTo(0, -r * 0.55); g.lineTo(-r * 0.25, -r * 0.8); g.stroke(); }
  g.restore();
}
function drawStar(x, y, r, t) {
  g.fillStyle = 'rgba(255,211,78,.4)'; g.beginPath(); g.arc(x, y, r * 1.6 + Math.sin(t / 150) * 2, 0, 7); g.fill();
  g.fillStyle = '#FFC21A'; star(g, x, y, r); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke();
}
function drawPenguin(p, t) {
  const x = sx(p.x), y = sy(p.z), r = 0.75 * U;
  g.save(); g.translate(x, y); g.rotate(Math.atan2(p.vz, p.vx) + Math.PI / 2);
  g.fillStyle = 'rgba(40,70,110,.18)'; g.beginPath(); g.ellipse(3, 4, r, r * 1.2, 0, 0, 7); g.fill();
  g.fillStyle = '#F08A2B'; for (const fx of [-0.35, 0.35]) { g.beginPath(); g.ellipse(fx * r, r * 1.05, r * 0.25, r * 0.15, 0, 0, 7); g.fill(); }
  g.fillStyle = '#262338'; g.beginPath(); g.ellipse(0, 0, r, r * 1.2, 0, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, r * 0.15, r * 0.62, r * 0.85, 0, 0, 7); g.fill();
  g.fillStyle = '#262338'; for (const ex of [-0.25, 0.25]) { g.beginPath(); g.arc(ex * r, -r * 0.55, r * 0.1, 0, 7); g.fill(); }
  g.fillStyle = '#F08A2B'; g.beginPath(); g.moveTo(-r * 0.12, -r * 0.4); g.lineTo(r * 0.12, -r * 0.4); g.lineTo(0, -r * 0.2); g.fill();
  g.restore();
}
function drawMe(t) {
  const x = sx(me.x), y = sy(me.z), r = 0.9 * U;
  const face = me.spin > 0 ? t / 60 : me.face;
  g.fillStyle = 'rgba(40,70,110,.22)'; g.beginPath(); g.ellipse(x + 3, y + r * 0.9, r * 1.1, r * 0.4, 0, 0, 7); g.fill();
  g.save(); g.translate(x, y); g.rotate(face);
  // 목도리 꼬리(뒤로 휘날려요)
  const sp = Math.hypot(me.vx, me.vz);
  g.strokeStyle = scarf; g.lineWidth = r * 0.35; g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, r * 0.3); g.quadraticCurveTo(r * 0.5 * Math.sin(t / 120), r * (0.9 + sp * 0.06), r * 0.2, r * (1.1 + sp * 0.1)); g.stroke();
  g.fillStyle = '#5C7CFA'; g.beginPath(); g.ellipse(0, r * 0.15, r * 0.85, r * 0.7, 0, 0, 7); g.fill();   // 몸(겨울 외투)
  g.fillStyle = scarf; g.beginPath(); g.ellipse(0, -r * 0.2, r * 0.7, r * 0.28, 0, 0, 7); g.fill();
  g.fillStyle = '#FFE0C2'; g.beginPath(); g.arc(0, -r * 0.55, r * 0.55, 0, 7); g.fill();
  g.fillStyle = scarf; g.beginPath(); g.arc(0, -r * 0.62, r * 0.56, Math.PI * 1.05, Math.PI * 1.95); g.fill();   // 털모자
  g.fillStyle = '#fff'; g.beginPath(); g.arc(0, -r * 1.2, r * 0.18, 0, 7); g.fill();
  g.fillStyle = '#262338'; for (const ex of [-0.2, 0.2]) { g.beginPath(); g.arc(ex * r, -r * 0.5, r * 0.07, 0, 7); g.fill(); }
  g.restore();
  // 나 표시
  g.fillStyle = '#FF7A6B'; g.beginPath(); g.moveTo(x, y - r * 1.9); g.lineTo(x - r * 0.3, y - r * 2.4); g.lineTo(x + r * 0.3, y - r * 2.4); g.fill();
}
function draw(t) {
  if (bg) g.drawImage(bg, 0, 0, W, Hh);
  drawLights(t);
  // 스케이트 자국
  g.save(); g.beginPath(); g.ellipse(cx, cy, RINK.rx * U, RINK.rz * U, 0, 0, 7); g.clip();
  g.lineCap = 'round';
  for (let i = 1; i < trail.length; i++) { const a = trail[i - 1], b = trail[i]; g.strokeStyle = `rgba(255,255,255,${(i / trail.length) * 0.9})`; g.lineWidth = 3; g.beginPath(); g.moveTo(sx(a.x), sy(a.z)); g.lineTo(sx(b.x), sy(b.z)); g.stroke(); }
  g.restore();
  for (const it of items) (it.kind === 'star' ? drawStar : drawFlake)(sx(it.x), sy(it.z) + Math.sin(t / 300 + it.x) * 3, (it.kind === 'star' ? 0.65 : 0.55) * U, t);
  for (const p of pens) drawPenguin(p, t);
  drawMe(t);
  for (const f of pops) { g.globalAlpha = Math.max(0, f.life); g.fillStyle = f.c; g.font = `${0.9 * U}px Jua, sans-serif`; g.textAlign = 'center'; g.fillText(f.txt, sx(f.x), sy(f.z) - (1 - f.life) * U * 1.5); g.globalAlpha = 1; }
  g.fillStyle = 'rgba(255,255,255,.9)';
  for (const f of flakes) { g.beginPath(); g.arc(f.x * W + Math.sin(t / 900 + f.w) * 8, f.y * Hh, f.r, 0, 7); g.fill(); }
}

// ---------- 놀이 ----------
const me = { x: 0, z: RINK.rz * 0.55, vx: 0, vz: 0, face: 0, spin: 0 };
let items = [], pens = [], trail = [], pops = [], score = 0, left = TIME_MS, running = false, done = false, last = 0, spawnT = 0, trailT = 0;
const keys = new Set(); let pointer = null;
function input() {
  let x = (keys.has('ArrowRight') || keys.has('d') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('a') ? 1 : 0);
  let z = (keys.has('ArrowDown') || keys.has('s') ? 1 : 0) - (keys.has('ArrowUp') || keys.has('w') ? 1 : 0);
  if (!x && !z && pointer) { const dx = (pointer.x - cx) / U - me.x, dz = (pointer.y - cy) / U - me.z, d = Math.hypot(dx, dz); if (d > 0.4) { x = dx / d * Math.min(1, d / 2.5); z = dz / d * Math.min(1, d / 2.5); } }
  return x || z ? { x, z } : null;
}
function addItem(kind) { items.push({ kind, ...spawnSpot(rnd, me, [...items, ...pens]) }); }
function reset() {
  Object.assign(me, { x: 0, z: RINK.rz * 0.55, vx: 0, vz: 0, face: 0, spin: 0 });
  items = []; trail = []; pops = []; score = 0; left = TIME_MS; spawnT = 0;
  for (let i = 0; i < 5; i++) addItem('flake');
  pens = [{ x: -8, z: -3, vx: 3.2, vz: 1.8 }, { x: 8, z: 2, vx: -2.6, vz: -2.2 }];
  H.time(left); H.progress(0, GOAL);
}
function step(dt) {
  const inp = me.spin > 0 ? null : input();
  const r = glide(me, inp, dt);
  Object.assign(me, { x: r.x, z: r.z, vx: r.vx, vz: r.vz });
  if (Math.hypot(me.vx, me.vz) > 0.6 && me.spin <= 0) me.face = Math.atan2(me.vz, me.vx) + Math.PI / 2;
  if (r.bump) toast('통! 펜스에 부딪혔어요', 700);
  if (me.spin > 0) me.spin -= dt;
  trailT += dt; if (trailT > 0.05) { trailT = 0; trail.push({ x: me.x, z: me.z }); if (trail.length > 40) trail.shift(); }
  for (const p of pens) {   // 펭귄은 얼음판을 미끄러져 다녀요
    const q = glide(p, null, dt, 1); p.x = q.x; p.z = q.z;
    if (Math.hypot(q.vx, q.vz) < 2.2) { const a = rnd() * 6.28; q.vx += Math.cos(a) * 3; q.vz += Math.sin(a) * 3; }
    p.vx = q.vx; p.vz = q.vz;
    if (running && me.spin <= 0 && hitPenguin(me, p)) { me.spin = 0.9; me.vx = (me.x - p.x) * 4; me.vz = (me.z - p.z) * 4; toast('🐧 펭귄과 쿵! 빙글빙글', 900); }
  }
  if (!running) return;
  const c = collect(me, items, score);
  if (c.got.length) {
    for (const it of c.got) pops.push({ x: it.x, z: it.z, life: 1, txt: it.kind === 'star' ? '+3 ⭐' : '+1', c: it.kind === 'star' ? '#D99A12' : '#2E8FD0' });
    const before = score; score = c.score; items = c.left; H.progress(Math.min(score, GOAL), GOAL);
    if (before < GOAL && score >= GOAL) reachGoal();
  }
  spawnT += dt;
  if (items.filter((i) => i.kind === 'flake').length < 5 || spawnT > 1.6) { spawnT = 0; if (items.length < 8) addItem(rnd() < 0.12 && !items.some((i) => i.kind === 'star') ? 'star' : 'flake'); }
  left -= dt * 1000; H.time(Math.max(0, left));
  if (left <= 0) end();
}
function reachGoal() {
  const first = markDone(who, 'skate');
  if (first) { const p = PLAYS.find((x) => x.id === 'skate'); addStars(who, p.star); H.stars(getStars(who)); toast(`⛸️ 스케이트 완료! ★ +${p.star}`, 1800); }
  else toast('⛸️ 15점 달성!', 1400);
}
function end() {
  running = false; done = true; keys.clear(); pointer = null;
  let best = 0; try { best = Number(localStorage.getItem(bestKey(who))) || 0; if (score > best) { localStorage.setItem(bestKey(who), String(score)); put(bestKey(who), String(score)); } } catch { /* 괜찮아요 */ }
  const box = $('#result'); box.replaceChildren();
  const p = document.createElement('div'); p.className = 'panel';
  const h = document.createElement('h1'); h.textContent = score >= GOAL ? '⛸️ 멋진 스케이트!' : '⛸️ 끝!';
  const t = document.createElement('p'); t.textContent = `눈송이 점수 ${score}점${score > best ? ' · 🎉 내 최고 기록!' : ` · 내 최고 ${best}점`}`;
  const t2 = document.createElement('p'); t2.textContent = score >= GOAL ? '오늘 스케이트 놀이를 했어요!' : `${GOAL}점을 모으면 오늘 스케이트 완료예요. 다시 해 볼까요?`;
  const again = document.createElement('button'); again.type = 'button'; again.className = 'btn go'; again.textContent = '한 번 더'; again.onclick = () => { box.hidden = true; countdown(); };
  const home = document.createElement('button'); home.type = 'button'; home.className = 'btn out'; home.textContent = '🏝 광장으로'; home.onclick = backToPlaza;
  const row = document.createElement('div'); row.className = 'rbtns'; row.style.justifyContent = 'center'; row.append(again, home);
  p.append(h, t, t2, row); box.append(p); box.hidden = false; again.focus();
}
function countdown() {
  reset(); done = false;
  let n = 3; toast('3', 800);
  const iv = setInterval(() => { n--; if (n > 0) toast(String(n), 800); else { clearInterval(iv); toast('출발! ⛸️', 800); running = true; cv.focus(); } }, 800);
}
function frame(t) {
  const dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t;
  step(dt);
  for (const f of pops) f.life -= dt * 1.4; pops = pops.filter((f) => f.life > 0);
  for (const f of flakes) { f.y += f.v * dt * (calm ? 0.3 : 1); if (f.y > 1) { f.y = 0; f.x = Math.random(); } }
  draw(t); requestAnimationFrame(frame);
}

// ---------- 조작: 화살표·WASD, 화면을 누르고 있으면 그쪽으로 ----------
const MOVE = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd']);
addEventListener('keydown', (e) => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (MOVE.has(k) && running) { keys.add(k); e.preventDefault(); } });
addEventListener('keyup', (e) => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; keys.delete(k); });
addEventListener('blur', () => keys.clear());
cv.addEventListener('pointerdown', (e) => { if (!running) return; pointer = { x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', (e) => { if (pointer) pointer = { x: e.clientX, y: e.clientY }; });
for (const ev of ['pointerup', 'pointercancel']) cv.addEventListener(ev, () => { pointer = null; });

addEventListener('resize', resize); resize();
reset(); H.stars(getStars(who));
$('#who').textContent = `${who.nick || who.id} · 모은 별 ${getStars(who)}`;
$('#introGo').onclick = () => { $('#intro').hidden = true; countdown(); };
$('#home').onclick = backToPlaza;
requestAnimationFrame(frame);
window.__skate = { me, get items() { return items; }, set items(v) { items = v; }, get score() { return score; }, get left() { return left; }, set left(v) { left = v; }, get running() { return running; }, inside };   // 시험용
