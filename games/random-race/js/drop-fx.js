// 데굴데굴 레이스 — 빛·불꽃·충격파·번개·빛 번짐·소리(그림 도구 모음)
export const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)];
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), mod = (a, b) => ((a % b) + b) % b;
// 지금 장소가 밝은 낮이면 빛을 더하지 않고 제 색 그대로 겹쳐요(더하면 하얗게 날아가요). drop-themes.js 의 bake 가 정해요
export const look = { day: false, core: '#1A0F0C' };
export const addLight = () => (look.day ? 'source-over' : 'lighter');
const sprite = {};
export function glow(g, x, y, r, col, a = 1) {
  let s = sprite[col];
  if (!s) {
    s = sprite[col] = document.createElement('canvas'); s.width = s.height = 128;
    const q = s.getContext('2d'), d = q.createRadialGradient(64, 64, 0, 64, 64, 64);
    d.addColorStop(0, col); d.addColorStop(0.35, col + '88'); d.addColorStop(1, col + '00'); q.fillStyle = d; q.fillRect(0, 0, 128, 128);
  }
  const o = g.globalCompositeOperation, p = g.globalAlpha;
  g.globalCompositeOperation = addLight(); g.globalAlpha = p * clamp(a, 0, 1) * (look.day ? 0.75 : 1); g.drawImage(s, x - r, y - r, r * 2, r * 2); g.globalAlpha = p; g.globalCompositeOperation = o;
}
export function line(g, x1, y1, x2, y2, w, col, a = 1) { g.globalAlpha = a; g.lineCap = 'round'; g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.globalAlpha = 1; }
export function tube(g, x1, y1, x2, y2, w, col) { line(g, x1, y1, x2, y2, w + 16, col, 0.16); line(g, x1, y1, x2, y2, w + 5, col); line(g, x1, y1, x2, y2, w, look.core); line(g, x1, y1, x2, y2, Math.max(2, w * 0.22), col, 0.8); }
export function disc(g, x, y, r, fill, st, w = 3) { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); if (fill) { g.fillStyle = fill; g.fill(); } if (st) { g.lineWidth = w; g.strokeStyle = st; g.stroke(); } }
export function text(g, s, x, y, f, col, out, ow = 8) {
  g.font = `${f}px Jua, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (out) { g.lineJoin = 'round'; g.lineWidth = ow; g.strokeStyle = out; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y);
}

// ---------- 터지는 효과 ----------
export class Effects {
  constructor() { this.calm = false; this.lite = 0; this.clear(); }
  clear() { this.P = []; this.rings = []; this.bolts = []; this.shake = 0; this.lines = 0; }
  spark(x, y, n, col, sp = 260, life = 0.6, size = 4, gr = 500) {
    if (this.calm || this.lite > 1) n = Math.ceil(n * 0.35);
    for (let i = 0; i < n && this.P.length < 600; i++) { const a = Math.random() * TAU, v = sp * rnd(0.3, 1); this.P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: life * rnd(0.5, 1), m: life, s: size * rnd(0.5, 1.3), c: Array.isArray(col) ? pick(col) : col, g: gr }); }
  }
  ring(x, y, r, c, l = 0.5, w = 10) { this.rings.push({ x, y, r, c, l, m: l, w }); }
  bolt(x1, y1, x2, y2, c, l = 0.45) { this.bolts.push({ x1, y1, x2, y2, c, l, m: l }); }
  quake(n) { if (!this.calm) this.shake = Math.max(this.shake, n); }
  rush(n) { if (!this.calm) this.lines = Math.max(this.lines, n); }
  step(d) {
    for (const p of this.P) { p.l -= d; p.x += p.vx * d; p.y += p.vy * d; p.vy += p.g * d; p.vx *= 1 - 1.2 * d; }
    this.P = this.P.filter((p) => p.l > 0);
    for (const k of ['rings', 'bolts']) { for (const r of this[k]) r.l -= d; this[k] = this[k].filter((r) => r.l > 0); }
    this.shake = Math.max(0, this.shake - d * 28); this.lines = Math.max(0, this.lines - d * 1.3);
  }
  draw(g) {
    g.globalCompositeOperation = addLight(); g.lineCap = 'round';
    for (const p of this.P) { const k = p.l / p.m; g.globalAlpha = Math.min(1, k * 1.6); g.lineWidth = p.s * k + 1; g.strokeStyle = p.c; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035); g.stroke(); }
    for (const r of this.rings) { const k = 1 - r.l / r.m; g.globalAlpha = 1 - k; g.lineWidth = r.w * (1 - k) + 1; g.strokeStyle = r.c; g.beginPath(); g.arc(r.x, r.y, r.r * (1 - (1 - k) ** 3), 0, TAU); g.stroke(); }
    for (const b of this.bolts) this.jag(g, b, b.l / b.m);
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  jag(g, b, a) {
    const n = 9, dx = b.x2 - b.x1, dy = b.y2 - b.y1, l = Math.hypot(dx, dy) || 1; g.beginPath(); g.moveTo(b.x1, b.y1);
    for (let i = 1; i < n; i++) { const o = rnd(-1, 1) * Math.min(26, l * 0.1); g.lineTo(b.x1 + dx * i / n - dy / l * o, b.y1 + dy * i / n + dx / l * o); }
    g.lineTo(b.x2, b.y2); g.lineJoin = 'round';
    for (const [w, c, k] of [[12, b.c, 0.55], [4, '#FFFFFF', 1]]) { g.globalAlpha = a * k; g.lineWidth = w; g.strokeStyle = c; g.stroke(); }
  }
  // 빠르게 지나가는 줄(화면 가장자리)
  speedLines(g, w, h) {
    if (this.calm || this.lines <= 0) return; const far = Math.hypot(w, h) / 2 + 20; g.save(); g.translate(w / 2, h / 2); g.fillStyle = look.day ? '#FF9A4A' : '#FFFFFF';
    for (let i = 0; i < 44; i++) { const t = Math.random() * TAU, r = far * rnd(0.6, 0.85), a = rnd(0.004, 0.014); g.globalAlpha = this.lines * rnd(0.12, 0.4); g.beginPath(); g.moveTo(Math.cos(t) * r, Math.sin(t) * r); g.lineTo(Math.cos(t - a) * far, Math.sin(t - a) * far); g.lineTo(Math.cos(t + a) * far, Math.sin(t + a) * far); g.fill(); }
    g.restore(); g.globalAlpha = 1;
  }
}

// 빛 번짐: 화면을 작게 줄였다가 겹쳐요
const b1 = globalThis.document?.createElement('canvas'), b2 = globalThis.document?.createElement('canvas');
export function bloom(g, cv, a = 0.24) {
  const w = Math.max(2, Math.round(cv.width / 6)), h = Math.max(2, Math.round(cv.height / 6)), w2 = Math.max(2, w >> 2), h2 = Math.max(2, h >> 2);
  if (b1.width !== w || b1.height !== h) { b1.width = w; b1.height = h; b2.width = w2; b2.height = h2; }
  const x1 = b1.getContext('2d'), x2 = b2.getContext('2d');
  x1.globalCompositeOperation = 'copy'; x1.drawImage(cv, 0, 0, w, h); x1.globalCompositeOperation = 'multiply'; x1.drawImage(b1, 0, 0);
  x2.globalCompositeOperation = 'copy'; x2.drawImage(b1, 0, 0, w2, h2);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.drawImage(b1, 0, 0, cv.width, cv.height); g.globalAlpha = a * 1.1; g.drawImage(b2, 0, 0, cv.width, cv.height); g.restore();
}

// ---------- 소리: 켰을 때만 나요 ----------
let AC = null, on = false, lastHit = 0;
export const sound = {
  get on() { return on; },
  set(v) { on = v; if (v) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); } catch { on = false; } } return on; },
  tone(f, d = 0.12, ty = 'sine', v = 0.12, to = f, wait = 0) {
    if (!on || !AC) return; const o = AC.createOscillator(), q = AC.createGain(), t = AC.currentTime + wait; o.type = ty;
    o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + d); q.gain.setValueAtTime(v, t); q.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(q).connect(AC.destination); o.start(t); o.stop(t + d);
  },
  hit() { const n = performance.now(); if (n - lastHit > 70) { lastHit = n; this.tone(pick([523, 587, 659, 784, 880]), 0.09, 'triangle', 0.06); } },
  skill() { this.tone(300, 0.35, 'sawtooth', 0.05, 1200); },
  boom() { this.tone(160, 0.5, 'square', 0.08, 40); },
  beep(last) { this.tone(last ? 1047 : 523, last ? 0.4 : 0.15, 'triangle', 0.14); },
  tick() { this.tone(880, 0.04, 'square', 0.04); },
  win() { [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.35, 'triangle', 0.13, f, i * 0.11)); },
};
