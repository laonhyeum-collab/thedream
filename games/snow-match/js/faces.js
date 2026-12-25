// 🎨 카드 앞면 그리기. face = { k, … } 를 384×326 칸에 그려요. 입체 카드·평면 카드·단계 고르기 그림이 모두 이걸 써요.
import { COLORS, walk } from './stages.js';
export const FW = 384, FH = 326;
const INK = '#4A3426', cache = new Map(); let table = {};
export function setPics(t) { table = t; }
export const picUrl = (n) => new URL(`../img/pics/${table[n][0]}.webp`, import.meta.url).href;
/** 쓸 그림을 미리 받아요. 못 받은 그림은 이름 글자로 대신 보여요 */
export function loadPics(names) { return Promise.all(names.filter((n) => table[n] && !cache.get(n)).map((n) => new Promise((ok) => { const im = new Image(); im.onload = () => { cache.set(n, im); ok(); }; im.onerror = () => ok(); im.src = picUrl(n); }))); }
const T = {   // 한 변 z인 그림 하나를 가운데 (x, y)에
  pic(c, n, x, y, z) { const im = cache.get(n); if (im) c.drawImage(im, x - z / 2, y - z / 2, z, z); else words(c, n, x, y, z * 1.2, z * 0.4); },
};
function words(c, text, x, y, w, max) { let f = max, L; const wrap = () => { c.font = `${f}px Jua, sans-serif`; L = ['']; for (const q of text.split(' ')) { const n = L.at(-1) ? L.at(-1) + ' ' + q : q; if (c.measureText(n).width > w && L.at(-1)) L.push(q); else L[L.length - 1] = n; } }; wrap(); while (f > 20 && (Math.max(...L.map((l) => c.measureText(l).width)) > w || L.length * f * 1.15 > 256)) { f -= 3; wrap(); } c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; L.forEach((l, i) => c.fillText(l, x, y + (i - (L.length - 1) / 2) * f * 1.15 + f * 0.04)); }
let tmp = null;
function shade(n, color) { tmp ||= Object.assign(document.createElement('canvas'), { width: 256, height: 256 }); const g = tmp.getContext('2d'); g.globalCompositeOperation = 'copy'; const im = cache.get(n); if (im) g.drawImage(im, 0, 0, 256, 256); else { g.fillStyle = color; g.fillRect(0, 0, 256, 256); } g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, 256, 256); g.globalCompositeOperation = 'source-over'; return tmp; }
const ROWS = { 1: [1], 2: [2], 3: [3], 4: [2, 2], 5: [3, 2], 6: [3, 3], 7: [4, 3], 8: [4, 4], 9: [3, 3, 3] };
const ANG = { R: 0, D: Math.PI / 2, L: Math.PI, U: -Math.PI / 2 };
function arrow(c, x, y, z, d) { c.save(); c.translate(x, y); c.fillStyle = '#E2703A'; c.beginPath(); c.roundRect(-z / 2, -z / 2, z, z, z * 0.2); c.fill(); c.rotate(ANG[d]); c.fillStyle = '#FFFFFF'; c.beginPath(); const q = z / 100; for (const [i, p] of [[-30, -10], [4, -10], [4, -30], [34, 0], [4, 30], [4, 10], [-30, 10]].entries()) c[i ? 'lineTo' : 'moveTo'](p[0] * q, p[1] * q); c.closePath(); c.fill(); c.restore(); }
const X = FW / 2, Y = FH / 2;
const DRAW = {
  word: (c, f) => words(c, f.t, X, Y, 318, [...f.t].length <= 3 && !/[가-힣a-z0-9]/i.test(f.t) ? 170 : 92),
  pic: (c, f) => T.pic(c, f.n, X, Y, 252),
  shadow: (c, f) => c.drawImage(shade(f.n, '#3F3A44'), X - 126, Y - 126, 252, 252),
  half: (c, f) => { const im = cache.get(f.n), z = 256; c.save(); c.setLineDash([12, 12]); c.lineWidth = 5; c.strokeStyle = '#D9B98C'; const x = f.s ? 116 : FW - 116; c.beginPath(); c.moveTo(x, 34); c.lineTo(x, FH - 34); c.stroke(); c.restore(); if (im) c.drawImage(im, f.s ? 128 : 0, 0, 128, 256, f.s ? x : x - z / 2, Y - z / 2, z / 2, z); else words(c, f.n, X, Y, 200, 50); },
  turn: (c, f) => { c.save(); c.translate(X, Y); c.rotate((f.r * Math.PI) / 2); T.pic(c, f.n, 0, 0, 252); c.restore(); },
  zoom: (c, f) => { const im = cache.get(f.n), t = table[f.n]; c.save(); c.beginPath(); c.arc(X, Y, 124, 0, 7); c.fillStyle = '#F3E6CF'; c.fill(); c.save(); c.clip(); if (im) c.drawImage(im, t[1], t[2], 96, 96, X - 126, Y - 126, 252, 252); c.restore(); c.lineWidth = 13; c.strokeStyle = '#8A5A34'; c.stroke(); c.lineCap = 'round'; c.lineWidth = 24; c.beginPath(); c.moveTo(X + 98, Y + 94); c.lineTo(X + 136, Y + 124); c.stroke(); c.restore(); },
  color: (c, f) => { c.fillStyle = COLORS[f.c]; c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); for (let i = 0; i <= 60; i++) { const a = (i / 60) * Math.PI * 2, r = 96 + Math.sin(a * 7) * 13; c[i ? 'lineTo' : 'moveTo'](X + Math.cos(a) * r * 1.15, Y + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(X - 42, Y - 44, 22, 12, -0.6, 0, 7); c.fill(); },
  count: (c, f) => { const R = ROWS[f.m], most = Math.max(...R), z = Math.min(346 / most, 276 / R.length, 180); R.forEach((k, r) => { for (let i = 0; i < k; i++) T.pic(c, f.n, X + (i - (k - 1) / 2) * z, Y + (r - (R.length - 1) / 2) * z, z * 0.93); }); },
  row: (c, f) => f.ns.forEach((n, i) => T.pic(c, n, X + (i % 2 ? 72 : -72), Y + (i > 1 ? 68 : -68), 130)),
  times: (c, f) => { c.fillStyle = '#F6C445'; c.beginPath(); c.roundRect(36, 40, FW - 72, 96, 26); c.fill(); words(c, `${f.m}번 반복`, X, 88, 290, 58); c.fillStyle = '#FBE7B4'; c.beginPath(); c.roundRect(36, 126, 40, 160, [0, 0, 0, 26]); c.fill(); T.pic(c, f.n, X + 18, 212, 142); },
  cmd: (c, f) => { const n = f.c.length; if (n < 4) { const z = n > 2 ? 108 : 140; [...f.c].forEach((d, i) => arrow(c, X + (i - (n - 1) / 2) * (z + 5), Y, z, d)); return; } [...f.c].forEach((d, i) => { const x = X + (i % 2 ? 84 : -68), y = Y + (i > 1 ? 66 : -66); arrow(c, x, y, 118, d); c.font = '40px Jua, sans-serif'; c.fillStyle = INK; c.textAlign = 'center'; c.fillText(i + 1, x - 77, y + 2); }); },   // 네 개는 차례 번호를 붙여 두 줄로
  path: (c, f) => { const w = walk(f.c), xs = w.map((p) => p[0]), ys = w.map((p) => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), nx = Math.max(...xs) - x0 + 1, ny = Math.max(...ys) - y0 + 1, z = Math.min(128, 336 / nx, 282 / ny), P = ([x, y]) => [X + (x - x0 - (nx - 1) / 2) * z, Y + (y - y0 - (ny - 1) / 2) * z]; for (const p of w) { const [x, y] = P(p); c.fillStyle = '#DDEFE3'; c.strokeStyle = '#8CBF9C'; c.lineWidth = 4; c.beginPath(); c.roundRect(x - z / 2 + 3, y - z / 2 + 3, z - 6, z - 6, 12); c.fill(); c.stroke(); } c.strokeStyle = '#E2703A'; c.lineWidth = 12; c.lineCap = c.lineJoin = 'round'; c.beginPath(); w.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...P(p))); c.stroke(); T.pic(c, '로봇', ...P(w[0]), z * 0.86); T.pic(c, '별', ...P(w.at(-1)), z * 0.86); },
};
export function drawFace(c, face, plain = false) { c.fillStyle = '#FFFDF6'; c.fillRect(0, 0, FW, FH); if (!plain) { c.strokeStyle = '#F2C14E'; c.lineWidth = 9; c.beginPath(); c.roundRect(16, 16, FW - 32, FH - 32, 30); c.stroke(); } (DRAW[face.k] || DRAW.word)(c, face); }
export function faceCanvas(face, scale = 1) { const e = document.createElement('canvas'); e.width = FW * scale; e.height = FH * scale; const c = e.getContext('2d'); c.scale(scale, scale); drawFace(c, face, true); return e; }
