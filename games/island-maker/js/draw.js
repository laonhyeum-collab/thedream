// 🖌 조립 게임 그리기: 배경 · 판 · 주인공 · 방해꾼
import { VW, VH, GY } from './sim.js';
import { heroSvg, thingSvg, drawingSvg, load, HEROES } from './art.js';

export const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const INK = '#5B3E2E';
// 장소 색(파랑·보라 없이)
const PAL = {
  마을: { sky: ['#FFE3BF', '#FFF4DF'], far: '#F6CFA0', near: '#A9CF86', ground: '#8FBF6A', soil: '#C9915E', plat: '#8FBF6A', top: '#BFDD98', dot: '#AACF82' },
  숲: { sky: ['#E3EFC4', '#F6F6DC'], far: '#BBD694', near: '#7FB267', ground: '#6EA557', soil: '#9A6B45', plat: '#6EA557', top: '#A8D084', dot: '#92C06F' },
  '눈 덮인 산': { sky: ['#F8DCCB', '#FFF6EE'], far: '#EBD3C6', near: '#FFFFFF', ground: '#FFFFFF', soil: '#D9C4B4', plat: '#FFFFFF', top: '#FBF4EC', dot: '#EBDDCF' },
  운동장: { sky: ['#FFE9B8', '#FFF8E2'], far: '#EFC98D', near: '#E2A866', ground: '#E8B678', soil: '#C08A52', plat: '#D98A4E', top: '#EFC48A', dot: '#E3B273' },
  우주: { sky: ['#2B1D22', '#4A2E2C'], far: '#5E3B35', near: '#7A4C3E', ground: '#A8705A', soil: '#6E4438', plat: '#C48A6C', top: '#6B4540', dot: '#7F544B' },
  교실: { sky: ['#FFF0D2', '#FFF8E8'], far: '#F0D7A8', near: '#7E9A68', ground: '#D9A566', soil: '#B07C45', plat: '#C98A4B', top: '#EBCB97', dot: '#DDB67C' },
};
const seeded = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

export async function loadArt(g) {
  const names = ['깃발', '집', '나무', '바위', '책상', '눈송이공', '내공', '차', '별', g.foeArt, g.good];
  const A = {}; await Promise.all(names.map(async (n) => { A[n] = await load(thingSvg(n)); }));
  A.hero = g.draw ? [await load(drawingSvg(g.draw))] : await Promise.all([heroSvg(g.hero), heroSvg(g.hero, 1), heroSvg(g.hero, 2), heroSvg(g.hero, 0, 'ouch'), heroSvg(g.hero, 0, 'happy')].map(load));
  A.drawn = !!g.draw;
  A.pals = await Promise.all(Object.keys(HEROES).filter((n) => n !== g.hero).slice(0, 5).map((n) => load(heroSvg(n))));
  return A;
}
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function put(c, im, x, y, s, rot = 0, flip = false) {
  c.save(); c.translate(x, y); if (rot) c.rotate(rot); if (flip) c.scale(-1, 1);
  const w = s * (im.naturalWidth || 1) / (im.naturalHeight || 1); c.drawImage(im, -w / 2, -s / 2, w, s); c.restore();
}
const shadow = (c, x, y, w) => { c.fillStyle = 'rgba(70,40,20,.2)'; c.beginPath(); c.ellipse(x, y, w, w * 0.3, 0, 0, 7); c.fill(); };

function sideBg(c, g, cam, A) {
  const P = PAL[g.place], gr = c.createLinearGradient(0, 0, 0, GY); gr.addColorStop(0, P.sky[0]); gr.addColorStop(1, P.sky[1]); c.fillStyle = gr; c.fillRect(0, 0, VW, VH);
  if (g.place === '우주') {
    for (let i = 0; i < 46; i++) { c.fillStyle = i % 5 ? '#FFE9C9' : '#FFC83D'; c.globalAlpha = 0.35 + seeded(i) * 0.6; c.beginPath(); c.arc((seeded(i + 9) * 900 - cam * 0.06 % 900 + 1800) % 900 - 40, seeded(i + 70) * 330, 1 + seeded(i + 3) * 2, 0, 7); c.fill(); } c.globalAlpha = 1;
    c.fillStyle = '#F2A25C'; c.beginPath(); c.arc(640, 90, 46, 0, 7); c.fill(); c.strokeStyle = '#FFD9A0'; c.lineWidth = 8; c.beginPath(); c.ellipse(640, 90, 78, 18, -0.3, 0, 7); c.stroke();
  } else if (g.place !== '교실') {
    c.fillStyle = '#FFD66B'; c.beginPath(); c.arc(690, 78, 36, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 4; i++) { const x = ((i * 260 - cam * 0.15) % 1040 + 1040) % 1040 - 100, y = 70 + (i % 2) * 48; for (const [dx, dy, r] of [[0, 0, 22], [24, -10, 26], [52, 0, 20]]) { c.beginPath(); c.arc(x + dx, y + dy, r, 0, 7); c.fill(); } }
  }
  const hill = (col, base, amp, sp, len) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, VH); for (let x = 0; x <= VW; x += 16) { const u = (x + cam * sp) / len; c.lineTo(x, base - Math.sin(u) * amp - Math.sin(u * 2.3) * amp * 0.35); } c.lineTo(VW, VH); c.fill(); };
  if (g.place === '눈 덮인 산') { for (let i = 0; i < 6; i++) { const x = ((i * 210 - cam * 0.25) % 1260 + 1260) % 1260 - 200, h = 170 + seeded(i) * 90; c.fillStyle = '#D9B8A6'; c.beginPath(); c.moveTo(x - 150, GY); c.lineTo(x, GY - h); c.lineTo(x + 150, GY); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x - 44, GY - h * 0.7); c.lineTo(x, GY - h); c.lineTo(x + 44, GY - h * 0.7); c.lineTo(x + 18, GY - h * 0.75); c.lineTo(x, GY - h * 0.66); c.lineTo(x - 18, GY - h * 0.75); c.fill(); } }
  else if (g.place === '교실') {
    c.fillStyle = '#6F8F5E'; c.strokeStyle = '#B07C45'; c.lineWidth = 10; const x = 200 - (cam * 0.3) % 1100; for (const q of [x, x + 1100]) { rr(c, q, 70, 380, 170, 8); c.fill(); c.stroke(); c.fillStyle = '#EFF5E4'; c.font = '34px Jua, sans-serif'; c.fillText('오늘도 신나게!', q + 86, 165); c.fillStyle = '#6F8F5E'; }
    c.fillStyle = '#F0D7A8'; c.fillRect(0, 330, VW, 90);
  } else { hill(P.far, 330, 34, 0.2, 170); }
  if (g.place === '마을') for (let i = 0; i < 7; i++) { const x = ((i * 190 - cam * 0.45) % 1330 + 1330) % 1330 - 120, h = 70 + seeded(i) * 46, col = ['#FFF3DC', '#F9C9A4', '#FBE08E'][i % 3]; c.fillStyle = col; c.fillRect(x, GY - h, 86, h); c.fillStyle = ['#E98A62', '#C96F4F', '#B98A5E'][i % 3]; c.beginPath(); c.moveTo(x - 12, GY - h); c.lineTo(x + 43, GY - h - 40); c.lineTo(x + 98, GY - h); c.fill(); c.fillStyle = '#fff8'; c.fillRect(x + 16, GY - h + 16, 20, 20); c.fillRect(x + 50, GY - h + 16, 20, 20); }
  if (g.place === '숲') { c.globalAlpha = 0.6; for (let i = 0; i < 9; i++) put(c, A.나무, ((i * 150 - cam * 0.45) % 1350 + 1350) % 1350 - 120, GY - 74, 170); c.globalAlpha = 1; }
  if (g.place === '운동장') { c.fillStyle = '#D9794A'; for (let i = 0; i < 4; i++) { const x = ((i * 360 - cam * 0.45) % 1440 + 1440) % 1440 - 200; c.fillRect(x, GY - 60, 200, 60); c.fillStyle = '#FFF3DC'; for (let r = 0; r < 2; r++) for (let q = 0; q < 6; q++) { c.beginPath(); c.arc(x + 20 + q * 32, GY - 44 + r * 24, 7, 0, 7); c.fill(); } c.fillStyle = '#D9794A'; } }
}
function ground(c, g, cam, pits) {
  const P = PAL[g.place], seg = []; let x = 0;
  for (const p of pits) { seg.push([x, p.x]); x = p.x + p.w; } seg.push([x, 9999]);
  for (const [a, b] of seg) {
    const x0 = Math.max(-20, a - cam), x1 = Math.min(VW + 20, b - cam); if (x1 < x0) continue;
    c.fillStyle = P.soil; c.fillRect(x0, GY, x1 - x0, VH - GY); c.fillStyle = P.ground; rr(c, x0, GY - 2, x1 - x0, 20, 8); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(x0, GY - 1); c.lineTo(x1, GY - 1); if (a > 0) { c.moveTo(x0, GY); c.lineTo(x0, VH); } if (b < 9000) { c.moveTo(x1, GY); c.lineTo(x1, VH); } c.stroke();
  }
  c.fillStyle = 'rgba(70,40,20,.16)'; for (let i = 0; i < 20; i++) { const q = ((i * 61 - cam) % 1220 + 1220) % 1220 - 60; if (!pits.some((p) => q + cam > p.x - 14 && q + cam < p.x + p.w + 14)) { c.beginPath(); c.ellipse(q, GY + 32 + (i % 3) * 9, 8, 3, 0, 0, 7); c.fill(); } }
}
function topBg(c, g, cam, w) {
  const P = PAL[g.place]; c.fillStyle = P.top; c.fillRect(0, 0, VW, VH);
  if (g.place === '교실') { c.strokeStyle = P.dot; c.lineWidth = 3; for (let y = 0; y <= VH; y += 48) { c.beginPath(); c.moveTo(0, y); c.lineTo(VW, y); c.stroke(); for (let x = (y / 48 % 2) * 70 - cam % 140; x < VW; x += 140) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 48); c.stroke(); } } return; }
  if (g.place === '운동장') { c.strokeStyle = '#FFF8E8'; c.lineWidth = 6; rr(c, 24 - cam, 24, w - 48, VH - 48, 40); c.stroke(); c.beginPath(); c.arc(w / 2 - cam, VH / 2, 70, 0, 7); c.stroke(); c.beginPath(); c.moveTo(w / 2 - cam, 24); c.lineTo(w / 2 - cam, VH - 24); c.stroke(); }
  for (let i = 0; i < Math.ceil(w / 22); i++) {
    const x = seeded(i) * w - cam, y = seeded(i + 500) * VH; if (x < -30 || x > VW + 30) continue; c.fillStyle = P.dot;
    if (g.place === '우주') { c.beginPath(); c.ellipse(x, y, 12 + seeded(i + 9) * 16, 7 + seeded(i + 9) * 9, 0, 0, 7); c.fill(); } else if (i % 5 === 0 && (g.place === '마을' || g.place === '숲')) { c.fillStyle = ['#FFF6DC', '#F7A98F', '#FFD66B'][i % 3]; for (let q = 0; q < 5; q++) { c.beginPath(); c.arc(x + Math.cos(q * 1.257) * 5, y + Math.sin(q * 1.257) * 5, 3.6, 0, 7); c.fill(); } c.fillStyle = '#E8953A'; c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); } else { c.beginPath(); c.ellipse(x, y, 11, 4, 0, 0, 7); c.fill(); }
  }
}

export function draw(c, S, A, now = 0) {
  const { g, h } = S, T = RM ? 0 : now, cam = g.move === 'run' ? 0 : Math.max(0, Math.min(S.w - VW, h.x - VW / 2)), side = !S.top, X = (x) => x - cam, scr = g.move === 'run' ? S.scroll : cam;
  c.imageSmoothingQuality = 'high';
  if (side) { sideBg(c, g, scr, A); ground(c, g, scr, S.pits); } else topBg(c, g, cam, S.w);
  const P = PAL[g.place], solid = g.place === '숲' ? '나무' : g.place === '교실' ? '책상' : '바위', seen = (o, m = 60) => o.x > cam - m && o.x < cam + VW + m;
  for (const p of S.plats) if (p.x < cam + VW && p.x + p.w > cam) { c.fillStyle = P.soil; rr(c, X(p.x), p.y, p.w, 20, 9); c.fill(); c.fillStyle = P.plat; rr(c, X(p.x), p.y, p.w, 11, 6); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; rr(c, X(p.x), p.y, p.w, 20, 9); c.stroke(); }
  for (const r of S.solids) if (r.x < cam + VW && r.x + r.w > cam) {
    if (side && r.h > 60) { c.fillStyle = P.soil; rr(c, X(r.x), r.y, r.w, r.h + 4, 14); c.fill(); c.strokeStyle = INK; c.lineWidth = 3.4; c.stroke(); c.fillStyle = P.plat; rr(c, X(r.x) + 3, r.y + 3, r.w - 6, 16, 9); c.fill(); } else { if (S.top) shadow(c, X(r.x + r.w / 2), r.y + r.h, 34); put(c, A[solid], X(r.x + r.w / 2), r.y + r.h / 2 - (solid === '나무' && S.top ? 8 : 0), solid === '나무' ? 84 : 66); }
  }
  if (S.home) { if (side) shadow(c, X(S.home.x), GY + 2, 40); put(c, A.집, X(S.home.x), S.home.y - (side ? 10 : 0), 84); if (h.carry || S.friends.some((f) => f.st === 'follow')) arrow(c, X(S.home.x), S.home.y - 62 - Math.abs(Math.sin(T * 4)) * 8, cam); }
  if (S.flag && seen(S.flag, 90)) put(c, A.깃발, X(S.flag.x), S.flag.y - 6, 92);
  if (g.move === 'run' && S.far && S.far - S.scroll < 700) put(c, A.깃발, h.x + (S.far - S.scroll), GY - 44, 92);
  const bob = (i) => Math.sin(T * 3.2 + i) * 3;
  S.items.forEach((o, i) => { if (seen(o)) put(c, A[g.good], X(o.x), o.y + bob(i), 38); });
  if (g.goal === 'deliver' && S.items[0] && !seen(S.items[0], 0)) edge(c, S.items[0].x > cam, A[g.good]);
  if (S.home && h.carry && !seen(S.home, 0)) edge(c, S.home.x > cam, A.집);
  S.friends.forEach((f) => {
    if (f.st === 'home' || !seen(f)) return; const im = A.pals[f.i % A.pals.length];
    if (f.st === 'bubble') { c.fillStyle = 'rgba(255,244,214,.75)'; c.strokeStyle = '#F28C28'; c.lineWidth = 4; c.beginPath(); c.arc(X(f.x), f.y, 38, 0, 7); c.fill(); c.stroke(); put(c, im, X(f.x), f.y, 54); return; }
    if (S.top) shadow(c, X(f.x), f.y + 26, 15); put(c, im, X(f.x), f.y + (S.top ? -4 : 0) + (f.st === 'follow' ? -Math.abs(Math.sin(T * 9 + f.i)) * 5 : 0), 62);
    if (f.st === 'wait') { c.font = '22px Jua, sans-serif'; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = '#fff'; c.strokeText('도와줘!', X(f.x), f.y - 36 + bob(f.i)); c.fillStyle = '#C43D22'; c.fillText('도와줘!', X(f.x), f.y - 36 + bob(f.i)); c.textAlign = 'left'; }
  });
  for (const o of S.solidsRun || []) put(c, A[solid], o.x, o.y - 4, 58);
  for (const o of S.foes) {
    if (o.off > 0 || !seen(o)) continue;
    if (o.warn > 0) { const a = 0.75 + Math.sin(T * 10) * 0.2; c.globalAlpha = a; c.fillStyle = '#E5432F'; c.beginPath(); c.arc(X(o.x), o.y, 15, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = '24px Jua, sans-serif'; c.textAlign = 'center'; c.fillText('!', X(o.x), o.y + 8); c.textAlign = 'left'; c.globalAlpha = 1; continue; }
    if (S.top) shadow(c, X(o.x), o.y + 20, 15);
    const roll = (g.foe === 'bounce' && ['운석', '눈덩이'].includes(g.foeArt)) ? T * 3 : Math.sin(T * 5 + o.x * 0.01) * 0.07;
    put(c, A[g.foeArt], X(o.x), o.y, 50, roll, g.foeArt === '자동차' && (o.vx || 0) < 0);
  }
  for (const b of S.balls) put(c, A.눈송이공, X(b.x), b.y, 24, T * 6);
  for (const s of S.shots) put(c, A.내공, X(s.x), s.y, 24);
  if (S.star) put(c, A.별, X(S.star.x), S.star.y + bob(1), 46 + Math.sin(T * 6) * 4);
  hero(c, S, A, X, T);
  if (S.boom && S.t - S.boom.t < 0.35) { const q = (S.t - S.boom.t) / 0.35; c.strokeStyle = '#FFB52E'; c.globalAlpha = 1 - q; c.lineWidth = 6; for (let i = 0; i < 8; i++) { const a = i * 0.785; c.beginPath(); c.moveTo(X(S.boom.x) + Math.cos(a) * (14 + q * 18), S.boom.y + Math.sin(a) * (14 + q * 18)); c.lineTo(X(S.boom.x) + Math.cos(a) * (22 + q * 32), S.boom.y + Math.sin(a) * (22 + q * 32)); c.stroke(); } c.globalAlpha = 1; }
  if (g.twist.includes('dark')) { const q = c.createRadialGradient(X(h.x), h.y, 85, X(h.x), h.y, 200); q.addColorStop(0, 'rgba(30,18,12,0)'); q.addColorStop(1, 'rgba(30,18,12,.93)'); c.fillStyle = q; c.fillRect(0, 0, VW, VH); }
}
function arrow(c, x, y, cam) { if (x < 0 || x > VW) return; c.fillStyle = '#E5432F'; c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 14, y - 12); c.lineTo(x + 14, y - 12); c.lineTo(x, y + 8); c.closePath(); c.stroke(); c.fill(); }
function edge(c, right, im) { const x = right ? VW - 46 : 46; c.fillStyle = '#fff'; c.strokeStyle = '#E5432F'; c.lineWidth = 5; c.beginPath(); c.arc(x, VH / 2, 30, 0, 7); c.fill(); c.stroke(); put(c, im, x, VH / 2, 36); c.fillStyle = '#E5432F'; c.beginPath(); const s = right ? 1 : -1; c.moveTo(x + s * 32, VH / 2 - 12); c.lineTo(x + s * 32, VH / 2 + 12); c.lineTo(x + s * 45, VH / 2); c.fill(); }
function hero(c, S, A, X, T) {
  const { h, g } = S; if (h.inv > 0 && !S.done && Math.floor(h.inv * 8) % 3 === 0) return;
  const x = X(h.x), size = 82 * S.sc, moving = Math.abs(h.vx) + (S.top ? Math.abs(h.vy) : 0) > 30 || g.move === 'run', im = A.hero.length < 2 ? A.hero[0] : S.done === 'win' ? A.hero[4] : h.inv > 0.9 ? A.hero[3] : moving && (S.top || h.ground || g.move === 'shoot') ? A.hero[1 + (Math.floor((g.move === 'run' ? S.scroll / 38 : S.t * 9)) % 2)] : A.hero[0];
  const y = S.top ? h.y - 14 * S.sc : h.y + S.hh - size / 2 + (A.drawn ? 2 : 4);
  if (h.star > 0) { c.fillStyle = `rgba(255,210,63,${0.35 + Math.sin(T * 8) * 0.12})`; c.beginPath(); c.arc(x, y, 50 * S.sc, 0, 7); c.fill(); c.strokeStyle = '#FFB52E'; c.lineWidth = 4; c.stroke(); }
  if (g.move === 'drive') { shadow(c, x, h.y + 18 * S.sc, 30 * S.sc); put(c, A.차, x, h.y, 56 * S.sc, h.ang); put(c, im, x, h.y - 20 * S.sc, 58 * S.sc); } else {
    if (S.top) shadow(c, x, h.y + 22 * S.sc, 17 * S.sc); else if (h.ground || g.move === 'shoot') shadow(c, x, h.y + S.hh + 2, 18 * S.sc);
    if (g.move === 'fly') { c.strokeStyle = INK; c.lineWidth = 2; for (const [dx, col] of [[-15, '#E5432F'], [15, '#FFC72E'], [0, '#6DB05A']]) { c.beginPath(); c.moveTo(x, y - 20 * S.sc); c.lineTo(x + dx * S.sc, y - 52 * S.sc); c.stroke(); c.fillStyle = col; c.beginPath(); c.ellipse(x + dx * S.sc, y - 62 * S.sc, 12 * S.sc, 15 * S.sc, 0, 0, 7); c.fill(); c.stroke(); } }
    put(c, im, x, y, size, g.move === 'fly' ? h.vx / 1800 : A.drawn && moving ? Math.sin(S.t * 12) * 0.09 : 0, h.fx < 0);
  }
  if (h.carry) put(c, A[g.good], x, y - size / 2 - 14, 34);
}
