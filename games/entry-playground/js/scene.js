// 놀이마당 마을 그림: 땅(한 번만 그려 두기) · 테마 건물 8종 · 빈 터 · 미니맵 — AI 그림 없이 도형으로 직접 그려요
import { W, H, BOOTHS, RIVER, BRIDGES, FOUNTAIN, themeOf } from './world.js';

export const PAL = {
  grass: '#7BC95A', grass2: '#6DBB4E', grass3: '#8ED46C', path: '#E8D6B0', path2: '#D9C397', water: '#6FD3FF', water2: '#4FBFEF',
  accent: '#FF8A3D', hud: 'rgba(20,24,50,.78)', ink: '#2E2A3B', wood: '#A8744A', wood2: '#7E5434', stone: '#B9B4C7',
};

function rng(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }

// ---------- 땅 ----------
export function drawGround() {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const rnd = rng(11);
  g.fillStyle = PAL.grass; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 2600; i++) { g.fillStyle = rnd() < 0.5 ? PAL.grass2 : PAL.grass3; g.fillRect(Math.floor(rnd() * W / 4) * 4, Math.floor(rnd() * H / 4) * 4, 4, 4); }
  // 풀잎
  for (let i = 0; i < 260; i++) { const x = rnd() * W, y = rnd() * H; g.fillStyle = '#5AA83D'; g.fillRect(x, y, 2, 6); g.fillRect(x + 4, y + 2, 2, 5); }

  // 돌길
  const pathRect = (x, y, w, h) => {
    g.fillStyle = PAL.path; g.fillRect(x, y, w, h);
    g.fillStyle = PAL.path2;
    for (let yy = y + 4; yy < y + h - 4; yy += 14) for (let xx = x + ((yy / 14) % 2 ? 4 : 11); xx < x + w - 8; xx += 16) g.fillRect(xx, yy, 8, 5);
    g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(x, y + h - 3, w, 3);
  };
  for (const b of BOOTHS.filter((k) => k.n % 4 === 1)) pathRect(40, b.door.y - 18, W - 80, 36); // 문 앞 길
  for (const x of [420, 800, 1180]) pathRect(x - 24, 60, 48, H - 90);                          // 세로 길
  pathRect(40, 516, W - 80, 78);                                                                 // 큰길

  // 분수 광장
  g.fillStyle = '#F3E5C2'; g.beginPath(); g.arc(FOUNTAIN.x, FOUNTAIN.y + 8, 118, 0, Math.PI * 2); g.fill();
  g.strokeStyle = PAL.path2; g.lineWidth = 4;
  for (const r of [70, 96]) { g.beginPath(); g.arc(FOUNTAIN.x, FOUNTAIN.y + 8, r, 0, Math.PI * 2); g.stroke(); }
  for (let a = 0; a < 16; a++) { const t = (a / 16) * Math.PI * 2; g.fillStyle = a % 2 ? '#FFB36B' : '#FFD86B'; g.beginPath(); g.arc(FOUNTAIN.x + Math.cos(t) * 108, FOUNTAIN.y + 8 + Math.sin(t) * 108, 5, 0, Math.PI * 2); g.fill(); }

  // 강 + 다리
  g.fillStyle = PAL.water2; g.fillRect(RIVER.x0 - 6, 0, RIVER.x1 - RIVER.x0 + 12, H);
  g.fillStyle = PAL.water; g.fillRect(RIVER.x0, 0, RIVER.x1 - RIVER.x0, H);
  g.fillStyle = 'rgba(255,255,255,.55)';
  for (let i = 0; i < 70; i++) g.fillRect(RIVER.x0 + 8 + rnd() * (RIVER.x1 - RIVER.x0 - 26), rnd() * H, 14, 3);
  for (const b of BRIDGES) {
    const y0 = b.y0 + 2, h = b.y1 - b.y0 - 4;
    g.fillStyle = PAL.wood; g.fillRect(RIVER.x0 - 10, y0, RIVER.x1 - RIVER.x0 + 20, h);
    g.fillStyle = PAL.wood2; for (let x = RIVER.x0 - 10; x < RIVER.x1 + 10; x += 10) g.fillRect(x, y0, 2, h);
    g.fillRect(RIVER.x0 - 10, y0 - 4, RIVER.x1 - RIVER.x0 + 20, 5); g.fillRect(RIVER.x0 - 10, y0 + h - 1, RIVER.x1 - RIVER.x0 + 20, 5);
  }

  // 꽃밭
  for (let i = 0; i < 140; i++) {
    const x = 140 + rnd() * (W - 180), y = 50 + rnd() * (H - 70);
    g.fillStyle = ['#FF6FA0', '#FFD84D', '#FFFFFF', '#B59CFF', '#FF8A3D'][i % 5]; g.fillRect(x, y, 5, 5); g.fillRect(x - 3, y + 2, 3, 2); g.fillRect(x + 5, y + 2, 3, 2);
  }
  return c;
}

// 나무·가로등(사람과 함께 아래부터 그려야 앞뒤가 맞아요)
export function decorations() {
  const out = [];
  const rnd = rng(23);
  const free = (x, y) => !BOOTHS.some((b) => x > b.rect.x0 - 30 && x < b.rect.x1 + 30 && y > b.rect.y0 - 20 && y < b.door.y + 30)
    && ![420, 800, 1180].some((px) => Math.abs(x - px) < 44) && !(y > 490 && y < 620) && !BOOTHS.some((b) => Math.abs(y - b.door.y) < 34)
    && x > RIVER.x1 + 30 && x < W - 30 && y > 70 && Math.hypot(x - FOUNTAIN.x, y - FOUNTAIN.y - 8) > 150;
  let tries = 0;
  while (out.filter((d) => d.kind === 'tree').length < 26 && tries++ < 4000) {
    const x = 130 + rnd() * (W - 150), y = 60 + rnd() * (H - 70);
    if (free(x, y) && !out.some((d) => Math.hypot(d.x - x, d.y - y) < 60)) out.push({ kind: 'tree', x, y, s: 0.8 + rnd() * 0.5, tone: Math.floor(rnd() * 3) });
  }
  for (let x = 200; x < W - 60; x += 200) { if (Math.abs(x - 800) > 140) { out.push({ kind: 'lamp', x, y: 512 }); out.push({ kind: 'lamp', x: x + 30, y: 604 }); } }
  return out;
}
export function drawDecor(ctx, d, t) {
  if (d.kind === 'tree') {
    const s = d.s;
    ctx.fillStyle = 'rgba(0,0,0,.16)'; ctx.beginPath(); ctx.ellipse(d.x, d.y + 2, 26 * s, 8 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PAL.wood2; ctx.fillRect(d.x - 5 * s, d.y - 26 * s, 10 * s, 28 * s);
    const greens = [['#3F9B3A', '#58B848'], ['#2F8A4C', '#47A862'], ['#5FA83A', '#7CC64E']][d.tone];
    const sway = Math.sin(t * 1.4 + d.x) * 1.5;
    ctx.fillStyle = greens[0]; ctx.beginPath(); ctx.arc(d.x + sway, d.y - 44 * s, 26 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = greens[1]; ctx.beginPath(); ctx.arc(d.x - 8 * s + sway, d.y - 52 * s, 15 * s, 0, Math.PI * 2); ctx.fill();
  } else if (d.kind === 'lamp') {
    ctx.fillStyle = '#3A3F5C'; ctx.fillRect(d.x - 2, d.y - 46, 4, 46); ctx.fillRect(d.x - 7, d.y - 2, 14, 4);
    ctx.fillStyle = '#FFE58A'; ctx.beginPath(); ctx.arc(d.x, d.y - 50, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,229,138,.25)'; ctx.beginPath(); ctx.arc(d.x, d.y - 50, 15 + Math.sin(t * 3 + d.x) * 2, 0, Math.PI * 2); ctx.fill();
  }
}

// 분수(물방울이 움직여요)
export function drawFountain(ctx, t) {
  const { x, y } = FOUNTAIN;
  ctx.fillStyle = '#9C98B0'; ctx.beginPath(); ctx.ellipse(x, y + 10, 46, 22, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PAL.water; ctx.beginPath(); ctx.ellipse(x, y + 8, 38, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#C9C5DA'; ctx.fillRect(x - 6, y - 30, 12, 38);
  ctx.fillStyle = '#9C98B0'; ctx.beginPath(); ctx.ellipse(x, y - 30, 18, 7, 0, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 10; i++) {
    const p = ((t * 0.9 + i / 10) % 1), a = (i / 10) * Math.PI * 2;
    const px = x + Math.cos(a) * 26 * p, py = y - 34 - Math.sin(p * Math.PI) * 26 + p * 36;
    ctx.fillStyle = `rgba(160,225,255,${1 - p * 0.6})`; ctx.fillRect(px - 2, py - 2, 4, 4);
  }
}

// ---------- 테마 건물 ----------
// 건물 그림은 (0,0)~(160,150) 안, 문은 아래 가운데(80,150)
const BW = 160, BH = 150;
function shape(g, fn) { g.save(); fn(); g.restore(); }
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function door(g, color = '#5B3A24') { g.fillStyle = color; rr(g, 64, 112, 32, 38, 8); g.fill(); g.fillStyle = '#FFD86B'; g.fillRect(88, 132, 4, 4); }
function windows(g, ys, color = '#BFEAFF') { for (const y of ys) for (const x of [28, 112]) { g.fillStyle = color; rr(g, x, y, 22, 20, 4); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(x + 4, y + 4, 6, 4); } }

const DRAW = {
  arcade(g) {
    g.fillStyle = '#5B3FD9'; rr(g, 14, 40, 132, 110, 10); g.fill();
    g.fillStyle = '#7C63F0'; g.fillRect(14, 40, 132, 16);
    for (let i = 0; i < 8; i++) { g.fillStyle = ['#FF5FA2', '#FFD84D', '#4FE3C1', '#FF8A3D'][i % 4]; g.beginPath(); g.arc(24 + i * 16, 36, 5, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = '#1D1640'; rr(g, 26, 66, 40, 34, 4); g.fill(); rr(g, 94, 66, 40, 34, 4); g.fill();
    g.fillStyle = '#4FE3C1'; g.fillRect(34, 76, 8, 8); g.fillStyle = '#FF5FA2'; g.fillRect(48, 84, 8, 8); g.fillStyle = '#FFD84D'; g.fillRect(104, 74, 20, 6); g.fillRect(110, 86, 8, 8);
    door(g, '#2A1F66');
  },
  circus(g) {
    g.fillStyle = '#FFF4E6'; g.beginPath(); g.moveTo(10, 150); g.lineTo(18, 70); g.lineTo(142, 70); g.lineTo(150, 150); g.closePath(); g.fill();
    for (let i = 0; i < 7; i++) { if (i % 2) continue; g.fillStyle = '#E84855'; g.beginPath(); g.moveTo(18 + i * 18, 70); g.lineTo(36 + i * 18, 70); g.lineTo(34 + i * 20, 150); g.lineTo(12 + i * 20, 150); g.closePath(); g.fill(); }
    g.fillStyle = '#E84855'; g.beginPath(); g.moveTo(8, 74); g.lineTo(80, 14); g.lineTo(152, 74); g.closePath(); g.fill();
    g.fillStyle = '#FFF4E6'; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(80, 14); g.lineTo(24 + i * 38, 74); g.lineTo(42 + i * 38, 74); g.closePath(); g.fill(); }
    g.fillStyle = '#3A3F5C'; g.fillRect(78, 0, 4, 16); g.fillStyle = '#FFD84D'; g.beginPath(); g.moveTo(82, 0); g.lineTo(100, 5); g.lineTo(82, 10); g.fill();
    g.fillStyle = '#5B1E2A'; g.beginPath(); g.moveTo(58, 150); g.lineTo(80, 104); g.lineTo(102, 150); g.closePath(); g.fill();
  },
  castle(g) {
    g.fillStyle = '#C9C5DA'; g.fillRect(22, 56, 116, 94); g.fillStyle = '#B4AFC8'; g.fillRect(4, 40, 34, 110); g.fillRect(122, 40, 34, 110);
    for (const [x, w] of [[4, 34], [122, 34], [22, 116]]) for (let i = x; i < x + w; i += 12) { g.fillStyle = x === 22 ? '#C9C5DA' : '#B4AFC8'; g.fillRect(i, x === 22 ? 46 : 30, 8, 10); }
    g.fillStyle = '#6C5CE7'; for (const x of [21, 139]) { g.beginPath(); g.moveTo(x - 20, 32); g.lineTo(x, 2); g.lineTo(x + 20, 32); g.closePath(); g.fill(); }
    g.fillStyle = '#FF8A3D'; g.fillRect(19, -2, 3, 8);
    windows(g, [78], '#FFE58A');
    g.fillStyle = '#4A3428'; g.beginPath(); g.moveTo(60, 150); g.lineTo(60, 116); g.arc(80, 116, 20, Math.PI, 0); g.lineTo(100, 150); g.closePath(); g.fill();
  },
  space(g) {
    g.fillStyle = '#DDE6F2'; g.beginPath(); g.arc(80, 112, 70, Math.PI, 0); g.closePath(); g.fill(); g.fillRect(10, 112, 140, 38);
    g.fillStyle = '#B9C6D9'; g.fillRect(10, 108, 140, 6);
    g.fillStyle = '#3A3F5C'; g.fillRect(118, 18, 4, 40); g.fillStyle = '#4FE3C1'; g.beginPath(); g.arc(120, 16, 9, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#1D2A55'; for (const x of [36, 80, 124]) { g.beginPath(); g.arc(x, 78, 11, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = '#FFD84D'; g.fillRect(78, 64, 3, 3); g.fillRect(40, 74, 3, 3);
    g.fillStyle = '#2B3A66'; rr(g, 62, 110, 36, 40, 6); g.fill(); g.fillStyle = '#4FE3C1'; g.fillRect(64, 112, 32, 4);
  },
  ship(g) {
    g.fillStyle = '#6FD3FF'; g.fillRect(0, 136, 160, 14);
    g.fillStyle = '#8B5A35'; g.beginPath(); g.moveTo(4, 96); g.lineTo(156, 96); g.lineTo(138, 142); g.lineTo(22, 142); g.closePath(); g.fill();
    g.fillStyle = '#6B4226'; g.fillRect(4, 96, 152, 8);
    g.fillStyle = '#FFD86B'; for (const x of [34, 62, 98, 126]) { g.beginPath(); g.arc(x, 118, 6, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = '#5B3A24'; g.fillRect(77, 10, 6, 88);
    g.fillStyle = '#FFF8EC'; g.beginPath(); g.moveTo(84, 16); g.quadraticCurveTo(136, 46, 84, 86); g.closePath(); g.fill(); g.beginPath(); g.moveTo(76, 22); g.quadraticCurveTo(34, 50, 76, 82); g.closePath(); g.fill();
    g.fillStyle = '#2E2A3B'; g.fillRect(83, 4, 22, 12); g.fillStyle = '#FFF'; g.fillRect(91, 7, 6, 6);
    g.fillStyle = '#4A2E1C'; rr(g, 66, 112, 28, 30, 6); g.fill();
  },
  bakery(g) {
    g.fillStyle = '#FFE6C7'; g.fillRect(16, 54, 128, 96);
    g.fillStyle = '#F28C8C'; g.beginPath(); g.moveTo(6, 58); g.lineTo(80, 14); g.lineTo(154, 58); g.closePath(); g.fill();
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#FFFFFF' : '#F28C8C'; g.fillRect(16 + i * 16, 58, 16, 16); g.beginPath(); g.arc(24 + i * 16, 74, 8, 0, Math.PI); g.fill(); }
    g.fillStyle = '#C9864A'; g.beginPath(); g.ellipse(80, 40, 18, 10, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#E8B07A'; g.fillRect(70, 36, 3, 8); g.fillRect(79, 34, 3, 10); g.fillRect(88, 36, 3, 8);
    windows(g, [96], '#FFF6DA');
    door(g, '#A0522D');
  },
  greenhouse(g) {
    g.fillStyle = 'rgba(190,240,255,.85)'; g.beginPath(); g.moveTo(10, 150); g.lineTo(10, 74); g.quadraticCurveTo(80, 4, 150, 74); g.lineTo(150, 150); g.closePath(); g.fill();
    g.strokeStyle = '#FFFFFF'; g.lineWidth = 4; g.stroke();
    g.lineWidth = 3; for (const x of [45, 80, 115]) { g.beginPath(); g.moveTo(x, 150); g.lineTo(x, x === 80 ? 30 : 48); g.stroke(); }
    g.beginPath(); g.moveTo(10, 100); g.lineTo(150, 100); g.stroke();
    for (const [x, c] of [[26, '#FF6FA0'], [60, '#FFD84D'], [100, '#B59CFF'], [132, '#FF8A3D']]) { g.fillStyle = '#3F9B3A'; g.fillRect(x - 2, 112, 4, 30); g.fillStyle = c; g.beginPath(); g.arc(x, 110, 8, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = '#3F9B3A'; rr(g, 64, 114, 32, 36, 6); g.fill();
  },
  clock(g) {
    g.fillStyle = '#E6C79C'; g.fillRect(48, 20, 64, 130); g.fillStyle = '#D9B583'; g.fillRect(16, 82, 128, 68);
    g.fillStyle = '#3F6FB5'; g.beginPath(); g.moveTo(40, 24); g.lineTo(80, -6); g.lineTo(120, 24); g.closePath(); g.fill();
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(80, 52, 22, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#2E2A3B'; g.lineWidth = 3; g.stroke();
    g.beginPath(); g.moveTo(80, 52); g.lineTo(80, 38); g.moveTo(80, 52); g.lineTo(92, 56); g.stroke();
    windows(g, [100], '#FFE58A');
    door(g);
  },
};
const cache = new Map();
export function buildingArt(n) {
  const th = themeOf(n);
  if (!cache.has(th)) {
    const c = document.createElement('canvas'); c.width = BW; c.height = BH + 10;
    const g = c.getContext('2d'); g.translate(0, 10);
    shape(g, () => DRAW[th](g));
    cache.set(th, c);
  }
  return cache.get(th);
}
export function lotArt() {
  if (cache.has('lot')) return cache.get('lot');
  const c = document.createElement('canvas'); c.width = BW; c.height = BH;
  const g = c.getContext('2d');
  g.fillStyle = '#CDB78C'; rr(g, 12, 70, 136, 76, 10); g.fill();
  g.fillStyle = '#B89E70'; for (let i = 0; i < 18; i++) g.fillRect(20 + (i * 37) % 120, 78 + (i * 23) % 60, 6, 4);
  g.fillStyle = '#FFFFFF'; for (let x = 8; x < 152; x += 18) { g.fillRect(x, 64, 6, 30); } g.fillRect(8, 72, 144, 5);
  g.fillStyle = '#FF8A3D'; for (const x of [40, 120]) { g.beginPath(); g.moveTo(x - 10, 140); g.lineTo(x, 112); g.lineTo(x + 10, 140); g.closePath(); g.fill(); g.fillStyle = '#FFF'; g.fillRect(x - 6, 124, 12, 4); g.fillStyle = '#FF8A3D'; }
  cache.set('lot', c);
  return c;
}
export const ART = { w: BW, h: BH };

// ---------- 미니맵 ----------
export function drawMinimap(ctx, x, y, w, h, { me, others, byNo, top }) {
  const sx = w / W, sy = h / H;
  ctx.save();
  ctx.fillStyle = PAL.hud; rr(ctx, x - 6, y - 6, w + 12, h + 12, 12); ctx.fill();
  ctx.fillStyle = PAL.grass; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = PAL.water; ctx.fillRect(x + RIVER.x0 * sx, y, (RIVER.x1 - RIVER.x0) * sx, h);
  ctx.fillStyle = PAL.path; ctx.fillRect(x, y + 516 * sy, w, 78 * sy);
  for (const px of [420, 800, 1180]) ctx.fillRect(x + (px - 24) * sx, y, 48 * sx, h);
  for (const b of BOOTHS) {
    const has = byNo.has(b.n);
    ctx.fillStyle = has ? (top.has(b.n) ? '#FFD84D' : '#FFFFFF') : 'rgba(255,255,255,.35)';
    ctx.fillRect(x + b.rect.x0 * sx, y + b.rect.y0 * sy, (b.rect.x1 - b.rect.x0) * sx, (b.rect.y1 - b.rect.y0) * sy);
  }
  for (const o of others) { ctx.fillStyle = '#5B3FD9'; ctx.beginPath(); ctx.arc(x + o.x * sx, y + o.y * sy, 3, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = PAL.accent; ctx.strokeStyle = '#FFF'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x + me.x * sx, y + me.y * sy, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}
export { rr };
