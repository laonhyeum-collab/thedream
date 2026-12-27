// 바닥 무늬, 판 재질, 판 테두리. 색만 바꿔 여러 게임이 함께 써요. 무늬는 글자가 잘 보이도록 옅게 그려요.
import { THREE, paint, rng } from '../../../hub/3d/stage.js'; import { M, fuse, C } from '../../../hub/3d/boardgame.js';
const PI = Math.PI, dot = (c, x, y, r, r2 = r, a = 0) => { c.beginPath(); c.ellipse(x, y, r, r2, a, 0, 7); c.fill(); };
export const lum = (c) => { const q = C(c); return q.r * 0.3 + q.g * 0.59 + q.b * 0.11; };
/** 512 네모 한 장이 이어 붙어요. a 바탕, b 무늬 */
const GROUND = {
  grass(c, a, b, r) { for (let i = 0; i < 260; i++) { c.fillStyle = i % 2 ? b : 'rgba(255,255,255,.2)'; dot(c, 16 + r() * 480, 16 + r() * 480, 3 + r() * 12, 2 + r() * 6, r() * 3); } },
  lawn(c, a, b) { c.fillStyle = b; c.fillRect(0, 0, 256, 512); },
  sand(c, a, b) { c.strokeStyle = b; c.lineWidth = 9; c.lineCap = 'round'; for (let y = 32; y < 512; y += 64) { c.beginPath(); for (let x = -8; x <= 520; x += 8) c.lineTo(x, y + Math.sin((x / 512) * PI * 4 + y) * 11); c.stroke(); } },
  wood(c, a, b) { for (let y = 0; y < 8; y++) { c.fillStyle = y % 2 ? b : a; c.fillRect(0, y * 64, 512, 64); c.fillStyle = 'rgba(60,30,10,.24)'; c.fillRect(0, y * 64, 512, 2); c.fillRect((y * 197) % 512, y * 64, 2, 64); } },
  tile(c, a, b) { c.fillStyle = b; c.fillRect(0, 0, 256, 256); c.fillRect(256, 256, 256, 256); },
  gingham(c, a, b) { c.fillStyle = b; c.globalAlpha = 0.55; for (const k of [0, 256]) { c.fillRect(k, 0, 128, 512); c.fillRect(0, k, 512, 128); } c.globalAlpha = 1; },
  stripe(c, a, b) { c.fillStyle = b; for (let x = 0; x < 512; x += 128) c.fillRect(x, 0, 64, 512); },
  dots(c, a, b) { c.fillStyle = b; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) dot(c, 32 + x * 128 + (y % 2) * 64, 64 + y * 128, 22); },
  diamond(c, a, b) { c.fillStyle = b; for (const [x, y] of [[128, 128], [384, 384], [128, 384], [384, 128]]) { c.beginPath(); c.moveTo(x, y - 122); c.lineTo(x + 122, y); c.lineTo(x, y + 122); c.lineTo(x - 122, y); c.fill(); } },
  cobble(c, a, b, r) { c.fillStyle = b; for (let y = 0; y < 6; y++) for (let x = 0; x < 5; x++) { c.globalAlpha = 0.65 + r() * 0.35; c.beginPath(); c.roundRect(x * 102 + 5 + (y % 2) * 4, y * 85.3 + 5, 88 - r() * 8, 74 - r() * 6, 26); c.fill(); } c.globalAlpha = 1; },
  brick(c, a, b, r) { c.fillStyle = b; for (let y = 0; y < 8; y++) for (let x = -1; x < 4; x++) { c.globalAlpha = 0.8 + ((x + 4) * 7 + y * 3) % 5 * 0.05; c.fillRect(x * 128 + (y % 2) * 64 + 4, y * 64 + 4, 120, 56); } c.globalAlpha = 1; void r; },
  wave(c, a, b) { c.strokeStyle = b; c.lineWidth = 9; for (let y = 0; y <= 8; y++) for (let x = -1; x <= 4; x++) { c.beginPath(); c.arc(x * 128 + (y % 2) * 64 + 64, y * 64 + 32, 50, PI * 1.12, PI * 1.88); c.stroke(); } },
  snow(c, a, b, r) { for (let i = 0; i < 60; i++) { c.fillStyle = i % 3 ? b : '#FFFFFF'; dot(c, 40 + r() * 430, 40 + r() * 430, 6 + r() * 28, 4 + r() * 12); } },
  leaf(c, a, b, r) { for (let i = 0; i < 46; i++) { const x = 40 + r() * 430, y = 40 + r() * 430, q = r() * 6; c.fillStyle = i % 3 ? b : 'rgba(255,255,255,.16)'; dot(c, x, y, 34, 13, q); c.strokeStyle = 'rgba(0,0,0,.1)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - Math.cos(q) * 30, y - Math.sin(q) * 30); c.lineTo(x + Math.cos(q) * 30, y + Math.sin(q) * 30); c.stroke(); } },
  road(c, a, b, r) { for (let i = 0; i < 700; i++) { c.fillStyle = i % 2 ? b : 'rgba(255,255,255,.12)'; dot(c, r() * 512, r() * 512, 1 + r() * 2.5); } },
  hex(c, a, b) { c.strokeStyle = b; c.lineWidth = 12; const s = 512 / 6 / 1.0, h = 64; for (let y = -1; y < 5; y++) for (let x = -1; x < 4; x++) { const X = x * 170.67 + (y % 2 ? 85.33 : 0), Y = y * 128 + 64; c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(X + Math.sin((i * PI) / 3) * s * 1.12, Y - Math.cos((i * PI) / 3) * h * 1.36); c.closePath(); c.stroke(); } },
  rows(c, a, b) { for (let y = 0; y < 512; y += 128) { c.fillStyle = b; c.fillRect(0, y, 512, 62); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(0, y + 62, 512, 8); } },
  stars(c, a, b, r) { c.fillStyle = b; for (let i = 0; i < 34; i++) dot(c, 20 + r() * 470, 20 + r() * 470, 2 + r() * 4.5); },
  confetti(c, a, b, r) { const L = [b, '#E0573F', '#F2B233', '#4FA57A', '#F08AA0']; for (let i = 0; i < 70; i++) { c.save(); c.translate(24 + r() * 460, 24 + r() * 460); c.rotate(r() * 6); c.fillStyle = L[i % L.length]; i % 3 ? c.fillRect(-9, -5, 18, 10) : dot(c, 0, 0, 7); c.restore(); } },
  weave(c, a, b) { c.fillStyle = b; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) (x + y) % 2 ? c.fillRect(x * 64 + 4, y * 64 + 12, 56, 40) : c.fillRect(x * 64 + 12, y * 64 + 4, 40, 56); },
  knit(c, a, b) { c.strokeStyle = b; c.lineWidth = 11; c.lineCap = 'round'; for (let y = 0; y <= 8; y++) for (let x = 0; x < 8; x++) { c.beginPath(); c.moveTo(x * 64 + 10, y * 64 - 32); c.lineTo(x * 64 + 32, y * 64); c.lineTo(x * 64 + 54, y * 64 - 32); c.stroke(); } },
  grid(c, a, b) { c.fillStyle = b; for (let k = 0; k < 512; k += 64) { c.fillRect(k, 0, 5, 512); c.fillRect(0, k, 512, 5); } },
  cloud(c, a, b, r) { c.fillStyle = b; for (let i = 0; i < 6; i++) { const x = 100 + (i % 3) * 156, y = 100 + Math.floor(i / 3) * 256 + r() * 60; for (const [p, q, s] of [[-34, 6, 26], [0, -8, 38], [36, 4, 28]]) dot(c, x + p, y + q, s, s * 0.8); } },
  bits(c, a, b, r) { const L = [b, '#E9A07E', '#B9C7A2', '#EBC36A']; for (let i = 0; i < 80; i++) { c.fillStyle = L[i % 4]; c.beginPath(); const x = 24 + r() * 460, y = 24 + r() * 460, q = 6 + r() * 14; for (let k = 0; k < 4; k++) { const t = k * 1.57 + r(); c.lineTo(x + Math.cos(t) * q, y + Math.sin(t) * q); } c.fill(); } },
  splat(c, a, b, r) { const L = ['#F28A7A', '#FFD35A', '#7CC79A', '#F7B3C2', b]; for (let i = 0; i < 9; i++) { c.fillStyle = L[i % 5]; const x = 70 + (i % 3) * 170 + r() * 30, y = 70 + Math.floor(i / 3) * 170 + r() * 30, q = 16 + r() * 22; dot(c, x, y, q); for (let k = 0; k < 6; k++) dot(c, x + Math.cos(k) * q * 1.4, y + Math.sin(k) * q * 1.4, q * 0.25); } },
  parquet(c, a, b) { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) for (let k = 0; k < 4; k++) { c.fillStyle = (k + x + y) % 2 ? a : b; (x + y) % 2 ? c.fillRect(x * 128 + k * 32 + 1, y * 128 + 1, 30, 126) : c.fillRect(x * 128 + 1, y * 128 + k * 32 + 1, 126, 30); } },
};
export function ground(k, a, b, seed) { const r = rng(seed); return paint(512, 512, (c) => { c.fillStyle = a; c.fillRect(0, 0, 512, 512); (GROUND[k] || GROUND.grass)(c, a, b, r); }); }

/** 판 윗면. i 무늬 색(밝은 판에는 어둡게, 어두운 판에는 밝게), e 테두리 색 */
const line = (c, W, H, q, col, w, dash = []) => { c.strokeStyle = col; c.lineWidth = w; c.setLineDash(dash); c.beginPath(); c.roundRect(q, q, W - q * 2, H - q * 2, 22); c.stroke(); c.setLineDash([]); };
const BOARD = {
  plain() {},
  wood(c, W, H, i, e, r) { c.strokeStyle = i(0.13); for (let y = 8; y < H; y += 15) { c.lineWidth = 1 + r() * 3; const a = r() * 6, p = 3 + r() * 6; c.beginPath(); for (let x = 0; x <= W; x += 14) c.lineTo(x, y + Math.sin(x / 90 + a) * p); c.stroke(); } },
  chalk(c, W, H, i, e, r) { for (let k = 0; k < 16; k++) { c.fillStyle = i(0.035); dot(c, r() * W, r() * H, 60 + r() * 120, 14 + r() * 30, r() * 3); } line(c, W, H, 16, i(0.4), 3); },
  cloth(c, W, H, i, e) { line(c, W, H, 18, e, 5, [18, 12]); c.fillStyle = i(0.03); for (let x = 0; x < W; x += 12) c.fillRect(x, 0, 5, H); for (let y = 0; y < H; y += 12) c.fillRect(0, y, W, 5); },
  paper(c, W, H, i, e) { c.fillStyle = i(0.1); for (let y = 40; y < H; y += 34) c.fillRect(0, y, W, 2); c.fillStyle = e; c.globalAlpha = 0.45; c.fillRect(34, 0, 3, H); c.globalAlpha = 1; },
  grid(c, W, H, i) { c.fillStyle = i(0.08); for (let x = 20; x < W; x += 32) c.fillRect(x, 0, 2, H); for (let y = 20; y < H; y += 32) c.fillRect(0, y, W, 2); },
  stone(c, W, H, i, e, r) { for (let k = 0; k < (W * H) / 900; k++) { c.fillStyle = k % 2 ? i(0.08) : 'rgba(255,255,255,.22)'; dot(c, r() * W, r() * H, 1 + r() * 4, 1 + r() * 3); } line(c, W, H, 14, i(0.18), 6); },
  felt(c, W, H, i, e, r) { for (let k = 0; k < (W * H) / 260; k++) { c.fillStyle = i(0.05); c.fillRect(r() * W, r() * H, 2, 2); } line(c, W, H, 16, e, 5); line(c, W, H, 27, i(0.22), 2); },
  marble(c, W, H, i, e, r) { for (let k = 0; k < 12; k++) { c.strokeStyle = i(0.07); c.lineWidth = 1 + r() * 6; let x = r() * W, y = r() * H; c.beginPath(); c.moveTo(x, y); for (let q = 0; q < 7; q++) c.lineTo((x += (r() - 0.3) * 90), (y += (r() - 0.4) * 80)); c.stroke(); } line(c, W, H, 13, e, 4); },
  cork(c, W, H, i, e, r) { for (let k = 0; k < (W * H) / 240; k++) { c.fillStyle = k % 3 ? i(0.12) : 'rgba(255,255,255,.25)'; dot(c, r() * W, r() * H, 1 + r() * 3.4, 1 + r() * 2); } },
  map(c, W, H, i, e, r) { for (let k = 0; k < 9; k++) { c.fillStyle = i(0.045); dot(c, r() * W, r() * H, 40 + r() * 110, 30 + r() * 60, r() * 3); } line(c, W, H, 15, i(0.3), 2); line(c, W, H, 22, i(0.22), 5, [3, 11]); c.strokeStyle = i(0.32); c.lineWidth = 3; for (const [x, y] of [[W - 52, 52], [52, H - 52]]) { c.beginPath(); for (let q = 0; q < 9; q++) c.lineTo(x + Math.sin(q * PI / 4) * (q % 2 ? 9 : 24), y - Math.cos(q * PI / 4) * (q % 2 ? 9 : 24)); c.stroke(); } },
  turf(c, W, H, i, e, r) { for (let k = 0; k < (W * H) / 900; k++) { c.fillStyle = k % 2 ? i(0.07) : 'rgba(255,255,255,.2)'; dot(c, r() * W, r() * H, 3 + r() * 8, 2 + r() * 3, r() * 3); } },
  court(c, W, H) { line(c, W, H, 20, 'rgba(255,255,255,.85)', 7); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(20, H / 2 - 2, W - 40, 5); },
  hanji(c, W, H, i, e, r) { c.lineWidth = 1.4; for (let k = 0; k < 130; k++) { c.strokeStyle = i(0.12); const x = r() * W, y = r() * H, a = r() * 6; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * 16, y + Math.sin(a) * 16, x + Math.cos(a + 0.6) * 34, y + Math.sin(a + 0.6) * 34); c.stroke(); } c.strokeStyle = e; c.lineWidth = 5; const q = 16, L = 46; for (const [x, y, sx, sy] of [[q, q, 1, 1], [W - q, q, -1, 1], [q, H - q, 1, -1], [W - q, H - q, -1, -1]]) { c.beginPath(); c.moveTo(x + sx * L, y); c.lineTo(x, y); c.lineTo(x, y + sy * L); c.moveTo(x + sx * L, y + sy * 12); c.lineTo(x + sx * 12, y + sy * 12); c.lineTo(x + sx * 12, y + sy * L); c.stroke(); } },
  metal(c, W, H, i) { for (let y = 0; y < H; y += 6) { c.fillStyle = i(0.03 + (y % 18) * 0.002); c.fillRect(0, y, W, 3); } for (const [x, y] of [[26, 26], [W - 26, 26], [26, H - 26], [W - 26, H - 26]]) { c.fillStyle = i(0.35); dot(c, x, y, 10); c.fillStyle = i(0.6); c.fillRect(x - 7, y - 1.5, 14, 3); } },
  dots(c, W, H, i) { c.fillStyle = i(0.07); for (let y = 24, k = 0; y < H; y += 40, k++) for (let x = 20 + (k % 2) * 24; x < W; x += 48) dot(c, x, y, 7); },
  weave(c, W, H, i) { c.fillStyle = i(0.1); for (let y = 0, k = 0; y < H; y += 26, k++) for (let x = (k % 2) * 26; x < W; x += 52) { c.beginPath(); c.roundRect(x + 2, y + 3, 24, 20, 6); c.fill(); } },
  cow(c, W, H, i, e, r) { c.fillStyle = 'rgba(70,58,52,.16)'; for (let k = 0; k < 13; k++) { const x = r() * W, y = r() * H; dot(c, x, y, 26 + r() * 46, 20 + r() * 30, r() * 3); dot(c, x + 30, y + 14, 26, 22); } },
  choco(c, W, H, i) { for (let y = 10; y < H - 40; y += 74) for (let x = 10; x < W - 40; x += 92) { c.fillStyle = 'rgba(255,255,255,.07)'; c.beginPath(); c.roundRect(x, y, 84, 66, 12); c.fill(); c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 3; c.stroke(); } void i; },
  stripe(c, W, H, i) { c.fillStyle = i(0.055); for (let x = 0; x < W; x += 72) c.fillRect(x, 0, 36, H); },
  ripple(c, W, H, i) { c.strokeStyle = i(0.12); c.lineWidth = 4; for (let y = 18, k = 0; y < H + 30; y += 32, k++) for (let x = (k % 2) * 34; x < W + 40; x += 68) { c.beginPath(); c.arc(x, y + 14, 25, PI * 1.15, PI * 1.85); c.stroke(); } },
  star(c, W, H, i, e, r) { c.fillStyle = i(0.4); for (let k = 0; k < 70; k++) dot(c, r() * W, r() * H, 1 + r() * 2.4); line(c, W, H, 15, e, 4); },
  bus(c, W, H) { c.fillStyle = 'rgba(255,255,255,.55)'; for (let x = 30; x < W - 40; x += 74) { c.fillRect(x, 8, 5, 26); c.fillRect(x, H - 34, 5, 26); } line(c, W, H, 7, 'rgba(255,255,255,.4)', 4); },
};
export function boardTop(k, w, h, col, edge, seed) {
  const K = Math.min(64, 1000 / Math.max(w, h)), W = Math.round(w * K), H = Math.round(h * K), dark = lum(col) < 0.3, r = rng(seed), i = (a) => (dark ? `rgba(255,248,230,${a})` : `rgba(80,45,20,${a})`);
  return paint(W, H, (c) => { c.save(); c.beginPath(); c.roundRect(0, 0, W, H, 0.5 * K); c.clip(); (BOARD[k] || BOARD.plain)(c, W, H, i, edge, r); c.restore(); });
}

/** 판 둘레 장식을 한 덩어리로. k 종류, cs 색들 */
export function trim(k, w, h, q, cs) {
  const L = [], X = w / 2 + 0.25, Z = h / 2 + 0.25, walk = (gap, fn) => { let n = 0; for (const [len, f] of [[w - q * 1.2, (t) => [t, Z, 0]], [h - q * 1.2, (t) => [X, -t, PI / 2]], [w - q * 1.2, (t) => [-t, -Z, 0]], [h - q * 1.2, (t) => [-X, t, PI / 2]]]) { const m = Math.max(1, Math.round(len / gap)), g = len / m; for (let j = 0; j < m; j++) fn(...f(-len / 2 + (j + 0.5) * g), n++, g); } }, col = (n) => cs[n % cs.length];
  if (k === 'scallop') { const g = new THREE.CylinderGeometry(1, 1, 0.3, 20); walk(0.95, (x, z, a, n, s) => L.push([g, col(n), M(x, -0.42, z, 0, 0, 0, [s * 0.52, 1, s * 0.52])])); }
  else if (k === 'hedge') { const g = new THREE.IcosahedronGeometry(0.42, 2); walk(0.55, (x, z, a, n) => L.push([g, col(n), M(x, -0.22 + (n % 3) * 0.05, z, n, n)])); }
  else if (k === 'studs') { const g = new THREE.SphereGeometry(0.17, 16, 10); walk(1.05, (x, z, a, n) => L.push([g, col(n), M(x, -0.3, z)])); }
  else if (k === 'stripe') { const g = new THREE.BoxGeometry(1, 0.36, 0.56); walk(0.8, (x, z, a, n, s) => L.push([g, col(n), M(x, -0.36, z, 0, a, 0, [s, 1, 1])])); }
  else if (k === 'wall') { const g = new THREE.BoxGeometry(0.62, 0.5, 0.5); walk(1, (x, z, a, n) => L.push([g, col(n), M(x, -0.16, z, 0, a)])); }
  else if (k === 'rope') { const g = new THREE.CapsuleGeometry(0.17, 0.24, 4, 10); walk(0.36, (x, z, a, n) => L.push([g, col(n), M(x, -0.28, z, 0, a, 0.85)])); }
  else if (k === 'logs') { for (const [x, z, a, n] of [[0, Z, 0, w + 0.9], [0, -Z, 0, w + 0.9], [X, 0, PI / 2, h + 0.9], [-X, 0, PI / 2, h + 0.9]]) { L.push([new THREE.CylinderGeometry(0.27, 0.27, n, 14).rotateZ(PI / 2), col(0), M(x, a ? -0.24 : -0.3, z, 0, a)]); for (const s of [-1, 1]) L.push([new THREE.CylinderGeometry(0.2, 0.2, 0.03, 14).rotateZ(PI / 2), col(1), M(x + (a ? 0 : (s * n) / 2), a ? -0.24 : -0.3, z + (a ? (s * n) / 2 : 0), 0, a)]); } }
  else if (k === 'posts') { for (const x of [-X, X]) for (const z of [-Z, Z]) L.push([new THREE.CylinderGeometry(0.32, 0.38, 0.6, 18), col(1), M(x * 0.985, -0.35, z * 0.985)], [new THREE.SphereGeometry(0.33, 18, 12), col(0), M(x * 0.985, 0.12, z * 0.985)]); }
  return L.length ? fuse(L) : null;
}
