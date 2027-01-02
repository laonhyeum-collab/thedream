// 캡슐 뽑기 한마당 5가지의 그림(화면 가득 캔버스). 계산은 party.js, 빛 효과·당첨 장면은 데굴데굴 레이스와 같이 써요
import { CX, CY, GROUND, LADDER } from './party.js';
import { DropView } from './drop-view.js';
import { capColor } from './chars.js';
import { artUrl } from './items.js';
import { bloom, clamp, disc, glow, line, look, mod, rnd, sound, TAU, text, tube } from './drop-fx.js';

const pics = new Map(), itemPic = (id) => { if (!pics.has(id)) { const m = new Image(); m.src = artUrl(id); pics.set(id, m); } return pics.get(id); };
const BULB = ['#FF5A3A', '#FFC93C', '#3FC98A'];
const meters = (p) => Math.max(0, Math.round((p.x - 205) / 40));

export class PartyView extends DropView {
  start(race) {
    super.start(race); this.game = race.game; this.gate = 1; this.party = race.game !== 'cannon'; this.strikes = []; this.sel = 0; this.tour = 0;
    for (const l of this.looks.values()) l.f = 0;
    const [x, y, z] = this.aim([]); this.cam = { x, y, z };
  }
  decisive(st) {
    const r = this.race; if (r.done) return false; const g = this.game, left = r.runners.length - r.finishedCount;
    if (g === 'arena' || g === 'hole') return r.danger && (left === 2 ? r.mode === 'order' || r.targets[0] <= 2 : r.mode !== 'order' && r.targets.includes(left));
    if (g === 'claw') return r.claw.s === 'grab' || (r.claw.s === 'up' && r.claw.y > 520);
    if (g === 'cannon') { const f = this.focus(st); return r.t > r.last + 1 && f.fire && !f.stop && f.y > GROUND - 90 && r.runners.filter((p) => !p.stop).length <= 2; }
    return false;
  }
  // 카메라: [가로, 세로, 크기]
  aim(st) {
    const r = this.race, W = this.VW, g = this.game, calm = this.fx.calm, tall = this.VH > 1000;
    if (g === 'arena' || g === 'hole') { const n = r.runners.length - r.finishedCount, f = r.done ? this.won?.[0] : null, z = Math.min(1, W / 730) * (calm || n > 10 ? 1 : n > 4 ? 1.1 : 1.3); return f && !f.out ? [clamp(f.x, 250, 470), clamp(f.y, 340, 560), z] : [CX, CY + (tall ? 0 : 14), z]; }
    if (g === 'claw') return [CX, CY + 20, Math.min(1, W / 690)];
    if (g === 'cannon') { const f = st[0] && (this.won?.[0] || this.focus(st)), base = W > 1000 ? W * 0.22 : W * 0.32, x = !f || !f.fire || (r.t < 2.4 && f.x < 1300) ? base : Math.max(base, f.x - (W > 1000 ? 0 : 30)); return [x, f?.fire ? Math.min(CY + 30, f.y + 130) : CY + 30, 1]; }
    const all = (W - 70) / (r.width + 60), z = clamp(all, 0.86, 1.1), half = W / 2 / z - 40; let x = r.width / 2;
    if (all < 0.86) { const f = r.done ? this.won?.[0]?.x : null; x = clamp(f ?? r.width / 2 - Math.cos(r.t * 0.62) * r.width / 2, half, r.width - half); }   // 좁은 화면에서는 옆으로 훑어요
    if (r.prizes) { const s = r.done && this.shown(); if (s && all < 0.86) x = clamp(s.x, half, r.width - half); return tall ? [x, 540, Math.min(z, 1)] : [x, 534, Math.min(z, 0.87)]; }   // 적은 내용이 들어갈 자리만큼 아래까지
    return [x, 495, z];
  }
  // 사다리에 내용을 적었을 때: 끝난 뒤 한 명씩 길과 내용을 보여 줘요. 누르면 그 친구
  shown() { const r = this.race; return r.prizes && r.done ? r.runners.find((p) => p.id === this.sel) || r.runners[Math.floor(this.tour / 1.7) % r.runners.length] : null; }
  // 화면에서 누른 곳에 있는 친구
  at(px, py) { const { cam, race: r } = this, x = (px * this.VW - this.VW / 2) / cam.z + cam.x, y = (py * this.VH - this.VH / 2) / cam.z + cam.y; if (r.game === 'ladder' && r.done) return Math.abs(x - clamp(Math.round(x / r.gap), 0, r.runners.length - 1) * r.gap) < r.gap * 0.6 ? r.runners.find((p) => (y < 460 ? r.runners.indexOf(p) : p.c) === clamp(Math.round(x / r.gap), 0, r.runners.length - 1)) : null; let best = null, d = 62; for (const p of r.runners) if (!p.finished && (r.game !== 'cannon' || p.fire)) { const l = Math.hypot(p.x - x, p.y - y) - p.r * 0.4; if (l < d) { d = l; best = p; } } return best; }
  draw(raw, { waiting = 0, st } = {}) {
    const { g, race, fx, cam } = this, d = Math.min(0.05, raw), dt = d * this.slow; this.watch(raw); this.t += dt; this.consume(); fx.step(dt); if (this.won) { this.winT += d; this.tour += d; }
    const [x, y, z] = this.aim(waiting ? [] : st), k = Math.min(1, d * (this.game === 'cannon' ? 6 : 3)); cam.x += (x - cam.x) * k; cam.y += (y - cam.y) * k; cam.z += (z - cam.z) * k;
    for (const p of race.runners) { const l = this.looks.get(p.id); if (p.finished) l.f += dt; l.tt += dt; if (l.tt > 0.018) { l.tt = 0; const still = this.game === 'claw' && Math.hypot(p.vx, p.vy) < 240; if (waiting || this.quality > 1 || still || (p.finished && this.party)) l.trail.length = 0; else { l.trail.unshift([p.x, p.y]); if (l.trail.length > (fx.calm ? 5 : 11)) l.trail.pop(); } } if (p.rocket > 0 && Math.random() < 0.6) fx.spark(p.x - 20, p.y, 1, ['#FF8A2A', '#FFE45C'], 120, 0.5, 6, 0); }
    const jx = fx.shake * rnd(-1, 1), jy = fx.shake * rnd(-1, 1); g.setTransform(this.S, 0, 0, this.S, 0, 0); this.backdrop(cam.x + jx, this.game === 'cannon' ? cam.y * 0.3 : cam.y + jy); if (!look.day) { g.fillStyle = '#0000003A'; g.fillRect(0, 0, this.VW, this.VH); }
    if (this.won && this.winT > 1.3 && !race.prizes) { this.victory(this.winT - 1.3, d); return; }
    g.save(); g.translate(this.VW / 2 + jx, this.VH / 2 + jy); g.scale(cam.z, cam.z); g.translate(-cam.x, -cam.y); this['draw_' + this.game](st, waiting); fx.draw(g); g.restore();
    if (!this.quality && !look.day && !(race.prizes && race.done)) bloom(g, this.cv); fx.speedLines(g, this.VW, this.VH);
  }
  // 줄어들며 사라지는 캡슐
  fade(p, x, y, s, rot = 0) { if (s <= 0.02) return; const { g } = this, m = this.pic(p.id), r = p.r * s; if (!m.complete || !m.naturalWidth) return; g.save(); g.translate(x, y); g.rotate(rot); g.drawImage(m, -r, -r, r * 2, r * 2); g.restore(); }
  names(list, f) {   // 8명 이하면 별명까지, 많으면 번호만
    if (list.length > 8) { for (const p of list) this.badge(p); return; }
    const put = []; for (const p of list) { let y = p.y - p.r - 24; for (let q = 0; q < 6; q++) if (put.some((u) => Math.abs(u[0] - p.x) < 100 && Math.abs(u[1] - y) < 38)) y -= 39; put.push([p.x, y]); this.tag(p.label.length > 8 ? { ...p, label: p.label.slice(0, 7) + '…' } : p, p.x, y, p === f); }
  }
  shadow(p) { const { g } = this; g.fillStyle = '#00000066'; g.beginPath(); g.ellipse(p.x, p.y + p.r * 0.85, p.r * 0.9, p.r * 0.35, 0, 0, TAU); g.fill(); }

  // ---------- 와르르 버티기 ----------
  draw_arena(st, waiting) {
    const { g, race, t: T } = this; glow(g, CX, CY, 520, '#FFFFFF', 0.6);
    for (const t of race.tiles) {
      if (t.v > 1) continue; const s = 1 - t.v, k = 46 * s, hot = t.s === 1 && Math.sin(T * 16) > 0; g.save(); g.translate(t.x, t.y + t.v * 90); g.rotate(t.v * 1.4); g.globalAlpha = s; g.fillStyle = t.s ? '#7A1A1E' : '#9A5A2A'; g.beginPath(); g.roundRect(-k / 2, -k / 2 + 10, k, k, 8); g.fill();
      g.fillStyle = t.s ? (hot && !this.fx.calm ? '#FF7A5A' : '#E0304A') : (t.i + t.j) % 2 ? '#F6C684' : '#EDB066'; g.beginPath(); g.roundRect(-k / 2, -k / 2, k, k, 8); g.fill(); g.lineWidth = 2.5; g.strokeStyle = t.s ? '#FFD0A0' : '#FFEBCB'; g.stroke();
      if (t.s) { g.strokeStyle = '#4A0818'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-k * 0.3, -k * 0.4); g.lineTo(0, -k * 0.05); g.lineTo(-k * 0.12, k * 0.2); g.lineTo(k * 0.25, k * 0.42); g.moveTo(0, -k * 0.05); g.lineTo(k * 0.35, -k * 0.2); g.stroke(); } g.restore(); if (t.h > 0 && !t.s) glow(g, t.x, t.y, 44, '#FFFFFF', t.h * 0.7);
    }
    const m = race.meteor, w = race.wind; if (m) { const k = m.t / 0.9, x = m.x + k * 380, y = m.y - k * 760; disc(g, m.x, m.y, 70 * (1 - k) + 20, '#FF3B2A55', '#FFE45C', 4); for (let i = 0; i < 7; i++) glow(g, x + i * 17, y - i * 34, 80 - i * 8, i < 2 ? '#FFF3B0' : '#FF6A1A', 0.9); disc(g, x, y, 30, '#5A2A1A', '#FFB02A', 4); disc(g, x - 9, y - 7, 7, '#3A1810'); disc(g, x + 10, y + 8, 5, '#3A1810'); }
    if (w) for (let i = 0; i < 34; i++) { const u = mod(i * 83 + T * 1300, 1500) - 750, v = mod(i * 131, 1000) - 500, x = CX + w.x * u - w.y * v, y = CY + w.y * u + w.x * v; line(g, x, y, x - w.x * 110, y - w.y * 110, 4, '#FFFFFF', 0.85); }
    for (const p of race.runners) if (p.finished && p.place > 1) { const f = this.looks.get(p.id).f; if (f < 0.9) this.fade(p, p.x + p.vx * f * 0.4, p.y + 260 * f * f, 1 - f / 0.9, f * 7); }
    const a = race.runners.filter((p) => !p.finished || p.place === 1).sort((p, q) => p.y - q.y); for (const p of a) { this.shadow(p); this.capsule(p, waiting); } this.names(a, race.done ? a[0] : null);
  }
  // ---------- 블랙홀 탈출 ----------
  draw_hole(st, waiting) {
    const { g, race, t: T } = this, O = this.theme.orbit || ['#FFB43A', '#C98A3A99', '#FFC04A', '#FF8A3A', '#FFF0C8']; g.save(); g.translate(CX, CY); g.scale(1, 1.05); for (const r of [150, 215, 280, 338]) { g.setLineDash([4, 14]); g.lineDashOffset = -T * 30; disc(g, 0, 0, r, 0, r === 150 ? O[0] : O[1], r === 150 ? 3 : 2); } g.setLineDash([]); g.restore();
    if (Math.random() < 0.5 && !this.fx.calm) { const a = Math.random() * TAU; this.fx.P.push({ x: CX + Math.cos(a) * 350, y: CY + Math.sin(a) * 360, vx: -Math.cos(a) * 330 - Math.sin(a) * 200, vy: -Math.sin(a) * 330 + Math.cos(a) * 200, l: 0.9, m: 0.9, s: 4, c: O[2 + Math.floor(Math.random() * 3)], g: 0 }); }
    this._hole({ x: CX, y: CY, r: 74 + Math.sin(T * 3) * 4 });
    for (const p of race.runners) if (p.finished && p.place > 1) { const f = this.looks.get(p.id).f; if (f < 0.6) { const u = 1 - f / 0.6, a = p.th + f * 9, q = p.d * u * u; this.fade(p, CX + Math.cos(a) * q, CY + Math.sin(a) * q, 0.25 + u * 0.75, a * 2); } }
    const a = race.runners.filter((p) => !p.finished || p.place === 1).sort((p, q) => q.d - p.d); for (const p of a) { this.capsule(p, waiting); if (p.safe > 0) { disc(g, p.x, p.y, p.r + 15, '#BFF3EE55', '#8FE3D6', 4); disc(g, p.x - p.r * 0.6, p.y - p.r * 0.8, 6, '#FFFFFF'); } } this.names(a, race.done ? a[0] : null);
  }
  // ---------- 두근두근 집게 ----------
  draw_claw(st, waiting) {
    const { g, race, t: T } = this, c = race.claw, q = race.runners.find((p) => p.id === race.aim); g.fillStyle = '#FFF8E8F2'; g.beginPath(); g.roundRect(46, 104, 628, 708, 24); g.fill(); g.lineWidth = 34; g.strokeStyle = '#A82E22'; g.stroke(); g.lineWidth = 26; g.strokeStyle = '#E0483A'; g.stroke(); glow(g, CX, 780, 300, '#FFC46B', 0.4);
    for (let i = 0; i < 46; i++) { const u = i / 46 * 2 * (628 + 708), [x, y] = u < 628 ? [46 + u, 104] : u < 1336 ? [674, 104 + u - 628] : u < 1964 ? [674 - (u - 1336), 812] : [46, 812 - (u - 1964)], k = mod(i + Math.floor(T * 2.4), 3); glow(g, x, y, 17, BULB[k], 1); disc(g, x, y, 5, '#FFFFFF'); }
    // 나머지 등수가 쏙 빠져나가는 관
    tube(g, 640, 150, 720, 150, 44, '#3FC98A'); tube(g, 720, 150, 790, 70, 44, '#3FC98A');
    const live = race.runners.filter((p) => !p.finished || (race.done && p === this.won?.[0])).sort((a, b) => a.y - b.y); for (const p of live) if (p.id !== race.held) this.capsule(p, waiting);
    for (const p of race.runners) if (p.finished && !live.includes(p)) { const f = this.looks.get(p.id).f, u = f / 0.45; if (u < 1) { const e = 1 - (1 - u) ** 2, tx = u < 0.75 ? 660 : 770, ty = u < 0.75 ? 150 : 80; this.fade(p, p.x + (tx - p.x) * e, p.y + (ty - p.y) * e - Math.sin(u * Math.PI) * 60, 1 - u * 0.45, u * 6); } }
    if (live.length > 0 && race.runners.length <= 24) for (const p of live) if (p.id !== race.held) this.badge(p); if (race.runners.length > 24) for (const p of live) if (p.id !== race.held) text(g, p.short, p.x, p.y + p.r * 0.62, 20, '#FFFFFF', '#1D1411', 6);
    if (q && c.s !== 'up') { g.save(); const d = g.createLinearGradient(0, c.y, 0, 800); d.addColorStop(0, '#FFC93C99'); d.addColorStop(1, '#FFC93C00'); g.fillStyle = d; g.beginPath(); g.moveTo(c.x - 24, c.y + 20); g.lineTo(c.x + 24, c.y + 20); g.lineTo(c.x + 100, 800); g.lineTo(c.x - 100, 800); g.fill(); g.restore(); }
    const held = race.runners.find((p) => p.id === race.held) || (race.done && c.s === 'up' ? this.won?.[0] : null); if (held) this.capsule(held, 0);
    tube(g, 56, 122, 664, 122, 14, '#FFD23D'); line(g, c.x, 122, c.x, c.y - 30, 9, '#8A7A70'); line(g, c.x - 2, 122, c.x - 2, c.y - 30, 3, '#FFFFFF'); g.beginPath(); g.roundRect(c.x - 34, c.y - 44, 68, 42, 12); g.fillStyle = '#E0483A'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#FFFFFF'; g.stroke();
    for (const s of [-1, 1]) { g.save(); g.translate(c.x + s * 20, c.y - 6); g.rotate(-s * c.open * 0.55); g.lineCap = g.lineJoin = 'round'; for (const [w, k] of [[17, '#5A3A2A'], [10, '#F2ECE4']]) { g.lineWidth = w; g.strokeStyle = k; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * 44, 40, s * 22, 100); g.lineTo(s * 2, 108); g.stroke(); } g.restore(); }
    if (held) this.tag(held, held.x, held.y + held.r + 34, true); g.save(); g.globalAlpha = 0.35; g.fillStyle = '#FFFFFF'; for (const pts of [[[120, 112], [230, 112], [90, 806], [54, 806], [54, 440]], [[560, 112], [600, 112], [400, 806], [360, 806]]]) { g.beginPath(); pts.forEach((v, i) => (i ? g.lineTo(...v) : g.moveTo(...v))); g.fill(); } g.restore();
  }
  // ---------- 슝 대포 ----------
  // 들판 뒤 언덕 세 겹(멀수록 천천히 지나가요)과 나무
  hills(l, R) {
    const { g, cam } = this; for (const [k, h, a, c] of [[0.85, 190, 0.0042, '#B9E3C4'], [0.7, 120, 0.006, '#9AD59A'], [0.45, 62, 0.009, '#7CC96C']]) { const o = cam.x * k; g.fillStyle = c; g.beginPath(); g.moveTo(l, GROUND + 4); for (let x = l; x <= R + 30; x += 30) { const u = (x - o) * a; g.lineTo(x, GROUND - h * (0.62 + 0.26 * Math.sin(u) + 0.12 * Math.sin(u * 2.3 + 1))); } g.lineTo(R + 30, GROUND + 4); g.fill(); }
    const o = cam.x * 0.3; for (let i = Math.floor((l - o) / 170); i * 170 + o < R + 60; i++) { const x = i * 170 + o + mod(i * 67, 60), s = 0.8 + mod(i * 37, 10) / 22; line(g, x, GROUND, x, GROUND - 40 * s, 9 * s, '#8A5A34'); disc(g, x, GROUND - 62 * s, 34 * s, '#3F9A4A'); disc(g, x - 9 * s, GROUND - 70 * s, 20 * s, '#5DB85A'); }
  }
  draw_cannon(st, waiting) {
    const { g, race, cam, t: T, VW: W } = this, l = cam.x - W * 0.6, R = l + W * 1.2, bot = cam.y + this.VH / 2 + 30, q = g.createLinearGradient(0, GROUND, 0, bot); this.hills(l, R); q.addColorStop(0, '#8ED35C'); q.addColorStop(1, '#3E9440'); g.fillStyle = q; g.fillRect(l, GROUND, W * 1.2, bot - GROUND); line(g, l, GROUND, R, GROUND, 6, '#E6FBB4');
    for (let y = 12, i = 0; GROUND + y < bot; i++, y += 10 + i * 5) line(g, l, GROUND + y, R, GROUND + y, 3, '#2F7A34', 0.28); for (let x = Math.floor(l / 80) * 80; x < R; x += 80) line(g, x, GROUND, cam.x + (x - cam.x) * 2.4, bot, 3, '#2F7A34', 0.28);
    for (let x = 205 + Math.ceil((l - 205) / 400) * 400; x < R; x += 400) if (x > 300) text(g, `${Math.round((x - 205) / 40)}m`, x, GROUND + 38, 30, '#FFFFFF', '#2A5F2C', 8);
    for (const o of race.things) {
      if (Math.abs(o.x - cam.x) > W * 0.6) continue;
      if (o.k === 'jump') { const h = o.h * 16; glow(g, o.x, GROUND - 20, 80, '#FF8A3D', 0.4 + o.h * 0.6); line(g, o.x - 44, GROUND, o.x - 50, GROUND - 26, 8, '#FFFFFF'); line(g, o.x + 44, GROUND, o.x + 50, GROUND - 26, 8, '#FFFFFF'); for (const [w, c] of [[14, '#E0483A'], [4, '#FFFFFF']]) { g.beginPath(); g.moveTo(o.x - 60, GROUND - 30); g.quadraticCurveTo(o.x, GROUND - 30 + h * 2, o.x + 60, GROUND - 30); g.lineWidth = w; g.strokeStyle = c; g.stroke(); } }
      if (o.k === 'ring') { glow(g, o.x, o.y, 100, '#FFE45C', 0.35 + o.h * 0.6); g.save(); g.translate(o.x, o.y); g.scale(0.45, 1); disc(g, 0, 0, 58 + o.h * 10, 0, '#FF8A3D', 14); disc(g, 0, 0, 58, 0, '#FFFFFF', 4); g.restore(); for (let i = 0; i < 3; i++) { const x = o.x - 28 + mod(i * 18 + T * 50, 54); g.beginPath(); g.moveTo(x - 6, o.y - 13); g.lineTo(x + 6, o.y); g.lineTo(x - 6, o.y + 13); g.lineWidth = 5; g.strokeStyle = '#E0483A'; g.stroke(); } }
      if (o.k === 'box' && !(o.took && o.h <= 0)) { const s = o.took ? 1 + (1 - o.h) * 0.8 : 1, y = o.y + Math.sin(T * 2.4 + o.x) * 9, im = itemPic(o.it); g.save(); g.globalAlpha = o.took ? o.h : 1; g.translate(o.x, y); g.scale(s, s); g.rotate(Math.sin(T * 1.7 + o.x) * 0.08); glow(g, 0, 0, 78, '#FFE9A0', 0.5); g.beginPath(); g.roundRect(-36, -36, 72, 72, 18); g.fillStyle = o.it === 'weight' ? '#E8D5C4' : '#FFF8E6'; g.fill(); g.lineWidth = 6; g.strokeStyle = o.it === 'weight' ? '#8A6A58' : '#F0803C'; g.stroke(); if (im.complete && im.naturalWidth) g.drawImage(im, -27, -27, 54, 54); g.restore(); }
      if (o.k === 'cloud') { for (const [w, c] of [[5, '#5FA9C9'], [0, '#FFFFFF']]) { g.fillStyle = c; for (const [x, y, r] of [[-38, 8, 26], [0, -8, 36], [38, 8, 28], [0, 14, 30]]) { g.beginPath(); g.arc(o.x + x, o.y + y + o.h * 8, r + w, 0, TAU); g.fill(); } } disc(g, o.x - 13, o.y + 2, 4, '#3A6A80'); disc(g, o.x + 13, o.y + 2, 4, '#3A6A80'); g.beginPath(); g.arc(o.x, o.y + 8, 7, 0.2, Math.PI - 0.2); g.lineWidth = 3; g.strokeStyle = '#3A6A80'; g.stroke(); }
    }
    const f = waiting ? null : this.won?.[0] || this.focus(st), fly = [...st].reverse().filter((p) => p.fire && Math.abs(p.x - cam.x) < W * 0.6); for (const p of fly) if (p !== f) { this.gear(p); this.capsule(p, 0); this.badge(p); } if (f?.fire) { this.gear(f); this.capsule(f, 0); }
    if (race.tail > 0) for (let i = 0; i < 26; i++) { const x = l + mod(i * 211 + T * 1500, W * 1.2), y = cam.y - 380 + mod(i * 137, 640); line(g, x, y, x - 120, y, 4, '#FFFFFF', 0.8); }
    if (cam.x - W / 2 < 330) {
      g.save(); g.translate(120, 650); glow(g, 0, 0, 170, '#FFB02A', 0.35); g.save(); g.rotate(-0.8); const kick = this.kick || 0; g.translate(-kick * 22, 0); const c = g.createLinearGradient(0, -50, 0, 50); c.addColorStop(0, '#FF9A7A'); c.addColorStop(0.5, '#E0483A'); c.addColorStop(1, '#8E2418'); g.fillStyle = c; g.beginPath(); g.roundRect(-50, -48, 190, 96, 30); g.fill(); g.lineWidth = 6; g.strokeStyle = '#FFFFFF'; g.stroke(); g.fillStyle = '#FFD23D'; g.beginPath(); g.roundRect(120, -58, 30, 116, 10); g.fill(); g.stroke(); g.restore(); for (const x of [-34, 44]) { disc(g, x, 66, 42, '#5A3018', '#FFD23D', 8); disc(g, x, 66, 10, '#FFD23D'); } g.restore(); this.kick = kick * 0.85;
      const left = race.runners.filter((p) => !p.fire).length; if (left) text(g, `남은 캡슐 ${left}`, 130, 540, 26, '#FFFFFF', '#2A5F2C', 8);
    }
    const top = fly.filter((p) => p !== f).reverse().slice(0, 3); this.names([...(f?.fire ? [f] : []), ...top], f); if (f?.fire && f.x > 320) text(g, `${meters(f)}m`, f.x, f.y + f.r + 30, 34, '#FFE45C', '#2A5F2C', 10);
  }
  // 날개와 통통 신발을 달아요
  gear(p) {
    const { g, t: T } = this; if (p.wing > 0) for (const s of [-1, 1]) { g.save(); g.translate(p.x + s * p.r * 0.7, p.y - 6); g.rotate(s * (-0.5 + Math.sin(T * 13) * 0.35)); g.fillStyle = '#FFFFFF'; g.strokeStyle = '#4A2418'; g.lineWidth = 3; g.beginPath(); g.ellipse(s * 26, 0, 30, 13, 0, 0, TAU); g.fill(); g.stroke(); g.restore(); }
    if (p.spring > 0) { g.strokeStyle = '#E2412C'; g.lineWidth = 6; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(p.x + (i % 2 ? 15 : -15), p.y + p.r - 2 + i * 6); g.stroke(); }
  }
  // ---------- 번개 사다리 ----------
  draw_ladder(st, waiting) {
    const { g, race } = this, { gap, width } = race, { top, bottom } = LADDER, n = race.runners.length, X = (i) => i * gap, open = race.done, box = Math.min(race.prizes ? 62 : 30, gap * 0.45), who = this.shown(); g.fillStyle = this.theme.board || '#182226D0'; g.beginPath(); g.roundRect(-54, top - 62, width + 108, bottom - top + (race.prizes ? 212 : 142), 26); g.fill(); g.lineWidth = 4; g.strokeStyle = '#FFD23D'; g.stroke();
    for (let i = 0; i < n; i++) { line(g, X(i), top, X(i), bottom, 9, '#C9DADD', 0.2); line(g, X(i), top, X(i), bottom, 3, '#C9DADD', 0.9); } for (const r of race.rungs) { const a = X(r.i), b = X(r.i + 1); line(g, a, r.y, b, r.y, 9, r.added ? '#7CE08A' : '#FF9A3C', 0.25 + r.h * 0.6); line(g, a, r.y, b, r.y, 3 + r.h * 3, r.h > 0.1 ? '#FFFFFF' : r.added ? '#A8F0B0' : '#FFB865'); }
    g.lineJoin = 'round'; for (const p of race.runners) { const win = race.prizes ? p === who : open && this.won?.includes(p) && race.mode !== 'order'; g.strokeStyle = capColor(p.id); g.lineWidth = win ? 9 : 5; g.globalAlpha = win ? 1 : open ? 0.2 : 0.6; g.beginPath(); p.path.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.lineTo(p.x, p.y); g.stroke(); g.globalAlpha = 1; }
    if (race.prizes) this.boxes(box, open, who); else for (let i = 0; i < n; i++) { const place = race.goals[i], hit = open && race.mode !== 'order' && race.targets.includes(place), y = bottom + 42 + (race.open && !open && !this.fx.calm ? rnd(-2, 2) : 0); glow(g, X(i), y, box * 1.8, hit ? '#FFD23D' : '#FFE9B0', hit ? 1 : 0.4); g.beginPath(); g.roundRect(X(i) - box, y - 21, box * 2, 42, 9); g.fillStyle = hit ? '#FFD23D' : '#4A3A1A'; g.fill(); g.lineWidth = 3; g.strokeStyle = hit ? '#FFFFFF' : '#FFD98A'; g.stroke(); text(g, open ? String(place) : '?', X(i), y + 1, gap < 60 ? 20 : 28, hit ? '#4A2418' : '#FFFFFF'); }
    for (const p of race.runners) { if (p === who) { glow(g, p.x, p.y, p.r * 3, '#FFD23D', 1); disc(g, p.x, p.y, p.r + 6, 0, '#FFFFFF', 5); } this.capsule(p, waiting); text(g, p.short, p.x, p.y - p.r - 11, gap < 60 ? 18 : 24, '#FFFFFF', '#1D1411', 6); }
    if (race.runners.length <= 10) for (const p of race.runners) if (p.label !== p.short + '번') text(g, p.label.length > 5 ? p.label.slice(0, 4) + '…' : p.label, X(race.runners.indexOf(p)), top - (race.prizes ? 42 : 80), Math.min(22, gap / 4), '#FFFFFF', '#1D1411', 6);
  }

  // 아래 칸: 달리는 동안은 「?」, 모두 도착하면 적은 내용이 열려요. 좁은 칸은 글자를 세로로 쌓아요
  boxes(box, open, who) {
    const { g, race } = this, { bottom } = LADDER, tall = race.gap < 96, h = tall ? 124 : 84, y = bottom + 24;
    for (let i = 0; i < race.runners.length; i++) {
      const s = race.prizes[race.goals[i] - 1], dud = s === '꽝', on = open && who?.c === i, x = i * race.gap, k = on ? 1.08 : 1, shakeX = race.open && !open && !this.fx.calm ? rnd(-2, 2) : 0;
      g.save(); g.translate(x + shakeX, y); g.scale(k, k); if (on) glow(g, 0, h / 2, box * 2.4, '#FFD23D', 1); g.beginPath(); g.roundRect(-box, 0, box * 2, h, Math.min(14, box * 0.5)); g.fillStyle = !open ? this.theme.lid || '#4A3A1A' : on ? '#FFD23D' : dud ? '#D9CDBF' : '#FFF3D0'; g.fill(); g.lineWidth = 3; g.strokeStyle = on ? '#FFFFFF' : '#FFD98A'; g.stroke();
      const ink = '#4A2418'; if (!open) text(g, '?', 0, h / 2, Math.min(38, box * 1.1), '#FFFFFF');
      else if (tall) { const t = [...s].slice(0, 6), f = Math.min(box * 1.5, 22, (h - 10) / t.length); if (s.length > 6) t[5] = '…'; t.forEach((q, j) => text(g, q, 0, h / 2 + (j - (t.length - 1) / 2) * f * 1.02, f, ink)); }
      else { const per = s.length > 5 ? Math.ceil(s.length / (s.length > 10 ? 3 : 2)) : 5, t = []; for (let j = 0; j < s.length && t.length < 3; j += per) t.push(s.slice(j, j + per)); const f = Math.min(30, (box * 2 - 10) / Math.max(...t.map((q) => q.length)), (h - 10) / t.length); t.forEach((q, j) => text(g, q.trim(), 0, h / 2 + (j - (t.length - 1) / 2) * f * 1.1, f, ink)); }
      g.restore();
    }
  }

  // ---------- 일어난 일 → 효과 ----------
  consume() {
    const { race, fx } = this, rest = [];
    for (const e of race.fx) {
      const { x, y } = e, c = e.id ? capColor(e.id) : '#FFFFFF';
      if (e.k === 'crack') fx.spark(x, y, 4, ['#FF5A5A', '#F6C684'], 160, 0.6, 5);
      else if (e.k === 'gust') { fx.rush(0.8); sound.tone(300, 0.9, 'sawtooth', 0.03, 900); }
      else if (e.k === 'boom') { fx.quake(18); sound.boom(); fx.ring(x, y, 260, '#FF8A2A', 0.6, 24); fx.ring(x, y, 150, '#FFE45C', 0.5, 14); fx.spark(x, y, 70, ['#FF8A2A', '#FFE45C', '#FF3B2A'], 700, 0.8, 8); }
      else if (e.k === 'fix') { fx.ring(x, y, 110, '#8FE3D6', 0.5, 10); fx.spark(x, y, 18, ['#FFFFFF', '#8FE3D6', '#FFE45C'], 260, 0.6, 5, 0); sound.tone(520, 0.3, 'triangle', 0.07, 1040); }
      else if (e.k === 'box') { fx.ring(x, y, 90, '#FFD23D', 0.45, 9); fx.spark(x, y, 20, ['#FFD23D', '#FFFFFF', '#F0803C'], 340, 0.6, 6); sound.skill(); }
      else if (e.k === 'rung') { fx.bolt(x - race.gap / 2, y, x + race.gap / 2, y, '#8FF0A0', 0.5); fx.spark(x, y, 16, ['#8FF0A0', '#FFFFFF'], 220, 0.5, 5); sound.tone(440, 0.25, 'triangle', 0.08, 880); }
      else if (e.k === 'rub') { fx.ring(x, y, 60, '#FF8A6A', 0.4, 8); fx.spark(x, y, 18, ['#FF9A3C', '#FFFFFF'], 260, 0.5, 5); sound.tone(700, 0.25, 'sine', 0.08, 220); }
      else if (e.k === 'boxes') { for (let i = 0; i < race.runners.length; i++) fx.spark(i * race.gap, LADDER.bottom + 60, 6, ['#FFD23D', '#FFFFFF'], 260, 0.6, 5); fx.quake(6); sound.skill(); }
      else if (e.k === 'push') fx.ring(x, y, 50, c, 0.3, 5);
      else if (e.k === 'dash') { fx.ring(x, y, 80, c, 0.4, 8); fx.spark(x, y, 10, [c, '#FFFFFF'], 260, 0.5, 5, 0); sound.tone(500, 0.18, 'triangle', 0.05, 1100); }
      else if (e.k === 'wave') { fx.quake(10); fx.ring(CX, CY, 420, '#FFB43A', 0.9, 20); sound.boom(); }
      else if (e.k === 'down') sound.tone(400, 0.8, 'sine', 0.1, 120);
      else if (e.k === 'grab') { fx.quake(6); fx.ring(x, y, 100, '#FFE45C', 0.5, 8); sound.boom(); }
      else if (e.k === 'slip') { fx.quake(8); sound.tone(700, 0.5, 'sine', 0.12, 150); }
      else if (e.k === 'fire') { this.kick = 1; fx.quake(5); fx.spark(x, y, 14, ['#FF8A2A', '#FFE45C', '#FFFFFF'], 420, 0.5, 7); fx.ring(x, y, 80, '#FFB02A', 0.35, 9); sound.tone(180, 0.18, 'square', 0.06, 60); this.cut(e.id); }
      else if (e.k === 'jump') { fx.ring(x, y, 90, '#FF8A3D', 0.4, 8); sound.hit(); } else if (e.k === 'ring') { fx.spark(x, y, 10, ['#FFD23D', '#FFFFFF'], 280); sound.hit(); } else if (e.k === 'cloud') fx.spark(x, y, 6, ['#FFFFFF'], 160, 0.5, 6);
      else if (e.k === 'land') { fx.spark(x, y, 6, ['#8ED35C', '#C98A4A'], 220, 0.4, 4); sound.hit(); } else if (e.k === 'rocket') { fx.ring(x, y, 110, '#FFB02A', 0.5, 10); fx.rush(0.5); sound.skill(); }
      else if (e.k === 'cross') { fx.spark(x, y, 4, [c, '#FFFFFF'], 150, 0.4, 3, 0); if (Math.random() < 0.3) sound.hit(); } else if (e.k === 'drum') { for (let i = 0; i < 12; i++) sound.tone(180, 0.1, 'triangle', 0.08, 120, i * 0.13); }
      else if (e.k === 'place') {
        if (e.strike && e.hit) { fx.bolt(x, y - 900, x, y, '#FFE45C', 1); fx.quake(20); sound.boom(); }
        if (e.hit) { fx.ring(x, y, 240, '#FFE45C', 0.8, 16); fx.spark(x, y, 60, ['#FFE45C', c, '#FFFFFF'], 520, 1, 6, 200); fx.rush(0.9); sound.tone(784, 0.2, 'triangle', 0.09, 1568); }
        else if (e.out) { const h = this.game === 'hole'; fx.ring(h ? CX : x, h ? CY : y, h ? 180 : 80, h ? c : '#FF5A5A', 0.5, 9); fx.spark(h ? CX : x, h ? CY : y, 14, [c, '#FFFFFF'], 280); if (h) fx.bolt(CX, CY, x, y, '#FFD68A', 0.35); if (this.game === 'claw') sound.hit(); else sound.tone(560, 0.4, 'sine', 0.07, 90); }
      } else rest.push(e);
    }
    race.fx = rest; super.consume();
  }
  status(st) { const r = this.race; if (this.game !== 'cannon') return ''; const f = this.focus(st); return `${f.fire ? meters(f) : 0}m`; }
  remain() { const r = this.race; return this.game === 'cannon' ? `날아가는 친구 ${r.runners.filter((p) => !p.stop).length}` : this.game === 'ladder' ? '' : `남은 친구 ${r.runners.filter((p) => !p.finished || (this.game !== 'claw' && p.place === 1)).length}`; }
  mini(cv, st) {
    if (this.game !== 'cannon') return; const g = cv.getContext('2d'), w = cv.width, h = cv.height, far = Math.max(2000, st[0].x * 1.1); g.clearRect(0, 0, w, h); g.beginPath(); g.roundRect(3, 3, w - 6, h - 6, 14); g.fillStyle = '#1F5A3AD8'; g.fill(); g.strokeStyle = '#FFD23D'; g.lineWidth = 3; g.stroke(); line(g, 14, h - 22, w - 14, h - 22, 5, '#8ED35C');
    const f = this.focus(st); for (const p of [...st].reverse()) if (p.fire) disc(g, 18 + p.x / far * (w - 36), h - 28 - clamp((GROUND - p.y) / 900, 0, 1) * (h - 50), p === f ? 9 : 6, capColor(p.id), '#FFFFFF', p === f ? 3 : 1.2);
  }
}
