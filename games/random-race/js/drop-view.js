// 데굴데굴 레이스 — 경주 그림(화면 가득 캔버스). 계산은 drop.js, 버튼·순위판은 drop-ui.js
import { DW, geyserState, pushLen } from './drop.js';
import { winners } from './race.js';
import { capColor, capsuleUrl } from './chars.js';
import { Effects, bloom, clamp, disc, addLight, glow, line, look, mod, pick, rnd, sound, TAU, text, tube } from './drop-fx.js';
import { THEMES, TW, TH, bake } from './drop-themes.js';

const pics = new Map();
const pic = (id) => { if (!pics.has(id)) { const m = new Image(); m.src = capsuleUrl(id); pics.set(id, m); } return pics.get(id); };

// 자리보다 긴 별명은 끝을 …로 줄여요(결과 화면에는 다 나와요)
const fit = (g, s, f, max) => { g.font = `${f}px Jua, sans-serif`; if (g.measureText(s).width <= max) return s; while (s.length > 1 && g.measureText(s + '…').width > max) s = s.slice(0, -1); return s + '…'; };

export class DropView {
  constructor(canvas) {
    this.cv = canvas; this.g = canvas.getContext('2d'); this.fx = new Effects(); this.quality = 0; this.slowFrames = 0; this.frames = 0;
    this.amb = Array.from({ length: 60 }, () => ({ x: Math.random(), y: Math.random(), s: rnd(1.5, 5), v: rnd(0.4, 1.3), p: Math.random() * TAU }));
  }
  start(race) {
    this.race = race; this.theme = THEMES[race.game] || THEMES[race.mapId]; bake(this.theme); this.fx.clear(); this.t = 0; this.slow = 1; this.gate = 0; this.won = null; this.winT = 0; this.vic = false; this.mine = 0;
    this.looks = new Map(race.runners.map((p) => { pic(p.id); return [p.id, { trail: [], tt: 0, c: capColor(p.id) }]; }));
    this.cam = { x: DW / 2, y: race.gate, z: 1.2 }; this.resize();
  }
  pic(id) { return pic(id); }
  // 화면에서 누른 곳에 있는 친구(0~1)
  at(px, py) { const { cam } = this, x = (px * this.VW - this.VW / 2) / cam.z + cam.x, y = (py * this.VH - this.VH / 2) / cam.z + cam.y; let best = null, d = 60; for (const p of this.race.runners) if (!p.finished) { const l = Math.hypot(p.x - x, p.y - y) - p.r * 0.4; if (l < d) { d = l; best = p; } } return best; }
  status() { return ''; }
  resize() {
    const w = this.cv.clientWidth || innerWidth, h = this.cv.clientHeight || innerHeight, dpr = Math.min(devicePixelRatio || 1, 2);
    const most = [2.6e6, 1.3e6, 0.7e6][this.quality], k = Math.min(dpr, Math.sqrt(most / (w * h)));
    this.cv.width = Math.round(w * k); this.cv.height = Math.round(h * k);
    this.VH = Math.max(900, 740 * h / w); this.VW = this.VH * w / h; this.S = this.cv.height / this.VH;
  }
  // 느린 기기면 화질을 저절로 낮춰요
  watch(raw) { if (raw > 0.2) return; this.frames++; if (raw > 0.03) this.slowFrames++; if (this.frames >= 60) { if (this.slowFrames > 30 && this.quality < 2) { this.quality++; this.fx.lite = this.quality; this.resize(); } this.frames = this.slowFrames = 0; } }

  // 지금 누구를 비출까: 다음 당첨 등수에 가장 가까운 캡슐
  focus(st) { const r = this.race; const want = r.mode === 'order' ? r.finishedCount + 1 : r.targets.find((v) => v > r.finishedCount); return st[(want || r.targets.at(-1)) - 1] || st[0]; }
  // 결정적인 순간이면 느린 화면
  decisive(st) {
    const r = this.race; if (r.done) return false;
    const next = r.finishedCount + 1, wanted = r.mode === 'last' ? next === r.runners.length - 1 : r.mode === 'order' ? next === 1 : r.targets.includes(next);
    const live = st.find((p) => !p.finished); return wanted && live && live.y > r.end - 330;
  }
  pace(raw, st) {
    const to = this.won ? 1 : this.decisive(st) ? (this.fx.calm ? 0.6 : 0.36) : 1;
    this.slow += (to - this.slow) * Math.min(1, raw * (to < this.slow ? 9 : this.won ? 0.9 : 2.4)); return this.slow;
  }

  // ---------- 일어난 일 → 효과 ----------
  consume() {
    const { race, fx, theme } = this;
    for (const e of race.fx) {
      const c = e.id ? capColor(e.id) : '#FFFFFF';
      if (e.k === 'hit') { fx.spark(e.x, e.y, Math.min(6, e.v / 90 | 0), [theme.a, '#FFFFFF'], 180, 0.4, 3); sound.hit(); }
      if (e.k === 'bump') { fx.spark(e.x, e.y, 8, [theme.b, '#FFFFFF'], 260, 0.45, 4); fx.ring(e.x, e.y, 70, theme.b, 0.4, 8); sound.hit(); }
      if (e.k === 'boost') { fx.spark(e.x, e.y, 10, ['#7CFF8A', '#FFFFFF'], 240); sound.tone(500, 0.18, 'triangle', 0.06, 1100); }
      if (e.k === 'break') { fx.spark(e.x, e.y, 26, ['#FFFFFF', '#8CF4FF', '#5A9BFF'], 380, 0.8, 6); sound.tone(1800, 0.2, 'triangle', 0.05, 700); }
      if (e.k === 'warp' || e.k === 'pop') { fx.ring(e.x, e.y, 110, e.k === 'warp' ? '#FF5AD2' : '#FFFFFF', 0.5, 9); fx.spark(e.x, e.y, 16, ['#B98CFF', '#FF5AD2', '#5AF0FF'], 320); this.cut(e.id); if (e.k === 'warp') sound.tone(600, 0.4, 'sine', 0.08, 90); }
      if (e.k === 'shake') { fx.quake(18); sound.boom(); for (const p of race.runners) if (!p.finished) fx.ring(p.x, p.y, 60, capColor(p.id), 0.4, 6); }
      if (e.k === 'finish') { const win = race.mode !== 'order' && race.targets.includes(e.place); fx.ring(e.x, e.y, win ? 260 : 100, win ? '#FFE45C' : c, win ? 0.8 : 0.5, win ? 16 : 8); fx.spark(e.x, e.y, win ? 70 : 16, ['#FFE45C', c, '#FFFFFF'], win ? 560 : 300, win ? 1 : 0.6, win ? 6 : 4, 200); if (win) { fx.quake(14); fx.rush(1); } sound.tone(win ? 784 : 660, 0.2, 'triangle', 0.09, win ? 1568 : 880); }
      if (e.k === 'skill') this.skillFx(e, c);
    }
    race.fx.length = 0;
  }
  cut(id) { const l = this.looks.get(id); if (l) l.trail.length = 0; }
  skillFx(e, c) {
    const { fx } = this, { x, y, skill: s } = e; sound.skill(); fx.ring(x, y, 90, c, 0.5, 8);
    if (s === 0) fx.rush(0.6);
    if (s === 3) fx.spark(x, y, 24, ['#8CE04A', '#D8FF9A'], 260, 0.7, 7);
    if (s === 4) for (const [a, b] of e.to) fx.bolt(x, y, a, b, '#5A9BFF', 0.6);
    if (s === 6) { fx.quake(12); sound.boom(); fx.ring(x, y, 240, '#FF8A2A', 0.6, 20); fx.ring(x, y, 150, '#FFE45C', 0.45, 12); fx.spark(x, y, 50, ['#FF8A2A', '#FFE45C', '#FF3B2A'], 620, 0.7, 6); }
    if (s === 9) fx.ring(x, y, 700, '#7CF7D4', 1, 14);
    if (s === 5 || s === 11) { const [a, b] = e.to[0]; fx.bolt(x, y, a, b, '#FFE45C', 0.6); fx.ring(x, y, 120, '#FFFFFF', 0.6, 10); fx.ring(a, b, 120, '#FFE45C', 0.6, 10); fx.spark(a, b, 30, ['#FFE45C', '#FFFFFF'], 360); this.cut(e.id); this.cut(e.target); if (s === 11) { fx.quake(10); fx.rush(1); this.slow = Math.min(this.slow, 0.35); } }
  }
  win() {
    const { race, fx } = this; this.won = winners(race); this.winT = 0; this.slow = Math.min(this.slow, 0.25); sound.win();
    const p = this.won[0]; if (race.mode === 'last' && p) { fx.ring(p.x, p.y, 260, '#FFE45C', 0.8, 16); fx.spark(p.x, p.y, 70, ['#FFE45C', capColor(p.id), '#FFFFFF'], 560, 1, 6, 200); fx.quake(12); }
  }

  // ---------- 한 장면 ----------
  draw(raw, { waiting = 0, st } = {}) {
    const { g, race, fx, cam } = this, d = Math.min(0.05, raw), dt = d * this.slow; this.watch(raw); this.t += dt; this.consume(); fx.step(dt);
    if (this.won) this.winT += d;
    if (!waiting) this.gate = Math.min(1, this.gate + d * 3);
    const f = this.won ? this.won[0] || st[0] : this.focus(st), close = this.won || this.decisive(st), z = close && !fx.calm ? 1.3 : waiting ? 1.12 : 1;
    cam.z += (z - cam.z) * Math.min(1, d * 4);
    const y = waiting ? race.gate + 60 : f.finished ? race.end - 20 : f.y - this.VH * 0.06;
    cam.y += (y - cam.y) * Math.min(1, d * 5); const half = this.VW / 2 / cam.z, tx = close && half < DW * 0.6 ? clamp(f.x, Math.min(half, DW / 2), Math.max(DW - half, DW / 2)) : DW / 2; cam.x += (tx - cam.x) * Math.min(1, d * 5);
    for (const p of race.runners) { const l = this.looks.get(p.id); l.tt += dt; if (l.tt > 0.018) { l.tt = 0; if (waiting || this.quality > 1) l.trail.length = 0; else { l.trail.unshift([p.x, p.y]); if (l.trail.length > (fx.calm ? 5 : 12)) l.trail.pop(); } } if (p.rocket > 0 && Math.random() < 0.6 && !p.finished) fx.spark(p.x, p.y - 20, 1, ['#FF8A2A', '#FFE45C'], 90, 0.5, 6, -200); }
    const jx = fx.shake * rnd(-1, 1), jy = fx.shake * rnd(-1, 1);
    g.setTransform(this.S, 0, 0, this.S, 0, 0); this.backdrop(cam.x + jx, cam.y + jy);
    if (this.won && this.winT > 1.3) { this.victory(this.winT - 1.3, d); return; }
    g.save(); g.translate(this.VW / 2 + jx, this.VH / 2 + jy); g.scale(cam.z, cam.z); g.translate(-cam.x, -cam.y);
    this.span = this.VH / 2 / cam.z + 60; this.course(waiting); this.racers(st, waiting); fx.draw(g); g.restore();
    if (!this.quality && !look.day) bloom(g, this.cv); fx.speedLines(g, this.VW, this.VH);
  }
  tile(im, ox, oy) { const { g } = this; for (let x = -mod(ox, TW); x < this.VW; x += TW) for (let y = -mod(oy, TH); y < this.VH; y += TH) g.drawImage(im, x, y); }
  backdrop(cx, cy) {
    const t = this.theme, { g, t: T } = this; const ox = (TW - this.VW) / 2; this.tile(t.f, ox + (cx - DW / 2) * 0.25, cy * 0.25); this.tile(t.n, ox + (cx - DW / 2) * 0.6, cy * 0.6);
    const up = t === THEMES.lava ? -1 : 1, n = this.fx.calm || this.quality > 1 ? 18 : 60;
    for (let i = 0; i < n; i++) { const a = this.amb[i]; glow(g, mod(a.x * this.VW + Math.sin(T * a.v + a.p) * 30, this.VW), mod(a.y * this.VH + up * T * 46 * a.v - cy * 0.8, this.VH), a.s * 3.4, t.amb, 0.5 + 0.4 * Math.sin(T * 2 + a.p)); }
  }
  seen(y, m = 0) { return Math.abs(y - this.cam.y) < this.span + m; }

  // ---------- 코스 ----------
  course(waiting) {
    const { g, race, theme: t, t: T, cam } = this, top = cam.y - this.span, bot = cam.y + this.span;
    g.fillStyle = t.road; g.fillRect(0, top, DW, bot - top);
    for (const x of [4, DW - 4]) for (let y = Math.floor(top / 64) * 64; y < bot; y += 64) line(g, x, y + 8, x, y + 52, 8, t.a, 0.5 + 0.5 * Math.sin(y * 0.02 - T * 6));
    if (this.gate < 1 && this.seen(race.gate)) { const o = this.gate, y = race.gate + 6; tube(g, 0, y, 360 - 350 * o, y, 14, t.b); tube(g, DW, y, 360 + 350 * o, y, 14, t.b); }
    for (const j of race.jellies) if (this.seen(j.y)) { const a = clamp((j.until - race.t) * 1.5, 0, 0.85); g.globalAlpha = a; disc(g, j.x, j.y, 17 + Math.sin(T * 5 + j.x) * 2, '#7ED93A', '#D8FF9A', 3); disc(g, j.x - 5, j.y - 6, 4, '#FFFFFF'); g.globalAlpha = 1; }
    for (const o of race.obs) { const y = o.s ? (o.s[1] + o.s[3]) / 2 : o.k === 'wind' ? o.y + o.h / 2 : o.y; if (this.seen(y, o.l || o.h || (o.k === 'hole' || o.k === 'geyser' ? 250 : 80))) this['_' + o.k](o, t, T); }
    const e = race.end;
    if (this.seen(e, 100)) {
      glow(g, DW / 2, e + 20, 380, t.c, 0.35);
      for (let i = 0; i < 24; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#2B1710' : '#FFFFFF'; g.fillRect(i * 30, e + j * 22, 30, 22); }
      line(g, 0, e - 3, DW, e - 3, 5, t.b); line(g, 0, e + 47, DW, e + 47, 5, t.b); text(g, '도착', DW / 2, e + 90, 48, '#FFFFFF', t.b, 10);
    }
  }
  _ramp(o, t, T) {
    const { g } = this, s = o.s;
    if (t === THEMES.ice) { line(g, ...s, 28, '#1C62B0', 0.6); line(g, ...s, 20, '#79C8F2', 0.9); line(g, ...s, 8, '#3D93D6'); line(g, s[0], s[1] - 7, s[2], s[3] - 7, 3, '#FFFFFF', 0.9); }
    else if (t === THEMES.lava) { line(g, ...s, 34, '#FF4A1A', 0.3); line(g, ...s, 22, '#3A141A'); line(g, ...s, 7, '#FFB02A', 0.75 + 0.25 * Math.sin(T * 4 + s[1])); }
    else { tube(g, ...s, 16, t.a); const u = mod(T * 0.8 + s[1] * 0.01, 1); glow(g, s[0] + (s[2] - s[0]) * u, s[1] + (s[3] - s[1]) * u, 34, '#ffffff', 0.8); }
  }
  _pin(o, t) { const { g } = this, f = o.f || 0; glow(g, o.x, o.y, 30 + f * 34, t.c, 0.55 + f * 0.45); disc(g, o.x, o.y, o.r + f * 4, t.c, '#FFFFFF', 2); disc(g, o.x - 3, o.y - 3, 3, '#FFFFFF'); }
  _bump(o, t, T) {
    const { g } = this, f = o.f || 0, r = o.r * (1 + f * 0.16), pl = o.planet !== undefined ? [['#FFB05A', '#C2461F'], ['#5AF0FF', '#1F5AC2'], ['#B6FF7A', '#1F8A5A'], ['#FF8AE0', '#7A1FB8']][o.planet] : null, [a, b] = pl || [t.c, t.b];
    glow(g, o.x, o.y, r * 2, b, 0.5 + f * 0.5); const q = g.createRadialGradient(o.x - r * 0.3, o.y - r * 0.3, 2, o.x, o.y, r); q.addColorStop(0, '#FFFFFF'); q.addColorStop(0.3, a); q.addColorStop(1, b); disc(g, o.x, o.y, r, q, '#FFFFFF', 3);
    if (pl) { g.save(); g.beginPath(); g.arc(o.x, o.y, r - 2, 0, TAU); g.clip(); g.globalAlpha = 0.3; g.fillStyle = '#FFFFFF'; for (let i = -1; i < 2; i++) g.fillRect(o.x - r, o.y + i * r * 0.55 - r * 0.1, r * 2, r * 0.2); g.restore(); g.save(); g.translate(o.x, o.y); g.rotate(-0.35); g.scale(1, 0.28); g.beginPath(); g.arc(0, 0, r * 1.5, 0, Math.PI); g.lineWidth = 12; g.strokeStyle = a; g.stroke(); g.restore(); return; }
    g.save(); g.translate(o.x, o.y); g.rotate(T * 1.5); g.setLineDash([14, 10]); disc(g, 0, 0, r + 11, 0, b, 4); g.restore(); text(g, '통', o.x, o.y + 2, r * 0.8, '#FFFFFF', b, 5);
  }
  _mill(o, t, T) {
    const { g } = this; glow(g, o.x, o.y, o.l * 1.2, t.b, 0.28);
    if (o.wheel) { disc(g, o.x, o.y, o.l + 22, 0, t.c + '66', 4); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU + T * 0.5; glow(g, o.x + Math.cos(a) * (o.l + 22), o.y + Math.sin(a) * (o.l + 22), 13, i % 2 ? t.a : t.c, 0.6 + 0.4 * Math.sin(T * 8 + i)); } }
    for (let n = 0; n < o.n; n++) { const a = o.a + n * Math.PI / o.n, c = Math.cos(a) * o.l, s = Math.sin(a) * o.l; tube(g, o.x - c, o.y - s, o.x + c, o.y + s, 14, n % 2 ? t.c : t.b); glow(g, o.x + c, o.y + s, 26, '#ffffff', 0.7); glow(g, o.x - c, o.y - s, 26, '#ffffff', 0.7); }
    disc(g, o.x, o.y, 20, t.c, '#FFFFFF', 4);
  }
  _boost(o, t, T) {
    const { g } = this; glow(g, o.x, o.y, 80, '#3DFF7A', 0.35 + (o.f || 0) * 0.6); g.beginPath(); g.roundRect(o.x - 48, o.y - 30, 96, 60, 12); g.fillStyle = '#07331DDD'; g.fill(); g.strokeStyle = '#5AFF8C'; g.lineWidth = 3; g.stroke();
    for (let i = 0; i < 3; i++) { const y = o.y - 20 + mod(i * 16 + T * 50, 48) - 4; g.globalAlpha = clamp(1 - Math.abs(y - o.y) / 34, 0, 1); g.lineWidth = 6; g.lineJoin = 'round'; g.beginPath(); g.moveTo(o.x - 22, y - 8); g.lineTo(o.x, y + 6); g.lineTo(o.x + 22, y - 8); g.stroke(); } g.globalAlpha = 1;
  }
  _geyser(o, t, T) {
    const { g } = this, s = geyserState(o); disc(g, o.x, o.y + 10, 40, '#2A0A0E', '#FF5A1A', 5); glow(g, o.x, o.y, s === 'warn' ? 90 : 60, '#FF5A1A', s === 'warn' ? 0.6 + 0.4 * Math.sin(T * 15) : 0.6);
    if (s !== 'on') return; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.7;
    for (const [w, c] of [[46, '#FF3B0A'], [30, '#FF8A1A'], [14, '#FFF0A0']]) { g.fillStyle = c; g.beginPath(); g.moveTo(o.x - w, o.y); for (let k = 0; k <= 8; k++) g.lineTo(o.x - w * (1 - k / 9) + Math.sin(T * 22 + k) * 8, o.y - k * 30); for (let k = 8; k >= 0; k--) g.lineTo(o.x + w * (1 - k / 9) + Math.sin(T * 22 + k + 2) * 8, o.y - k * 30); g.fill(); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; if (Math.random() < 0.6) this.fx.spark(o.x + rnd(-20, 20), o.y, 1, ['#FF5A1A', '#FFB02A', '#FFF3B0'], 120, 0.7, 8, -900);
  }
  _wind(o, t, T) { const { g } = this, s = Math.sin(this.race.t * 1.3) * o.d; for (let i = 0; i < 26; i++) { const y = o.y + mod(i * 97, o.h), x = clamp(mod(i * 151 + T * 900 * Math.sign(s), DW + 100) - 50, 10, DW - 10); line(g, x, y, clamp(x - 90 * s, 10, DW - 10), y, 2 + i % 3, '#FFFFFF', 0.35 * Math.abs(s)); } }
  _ice(o) {
    if (o.hp <= 0) return; const { g } = this; line(g, o.x, o.y, o.x + o.w, o.y, 28, '#8CF4FF', 0.25); line(g, o.x, o.y, o.x + o.w, o.y, 18, o.hp > 1 ? '#A6DDF5' : '#FFB0DC', 0.95); line(g, o.x + 4, o.y - 5, o.x + o.w - 4, o.y - 5, 2.5, '#FFFFFF', 0.9);
    if (o.hp < 2) { g.strokeStyle = '#3A7AC0'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(o.x + 30, o.y - 9); g.lineTo(o.x + 44, o.y); g.lineTo(o.x + 38, o.y + 9); g.moveTo(o.x + 44, o.y); g.lineTo(o.x + 64, o.y - 6); g.stroke(); }
  }
  // 튀어나오는 간판(네온)
  _push(o, t) {
    const { g } = this, l = pushLen(o), x0 = o.side < 0 ? 0 : DW, x = x0 - o.side * l, c = [t.b, t.c, t.a][o.word.length % 3], w = 40 + o.word.length * 34, cx = x0 - o.side * Math.max(l - w / 2, w / 2 - 30);
    glow(g, x, o.y, 90, c, 0.5 + (o.f || 0) * 0.5); tube(g, x0, o.y, x, o.y, 22, c); g.beginPath(); g.roundRect(cx - w / 2, o.y - 27, w, 54, 14); g.fillStyle = t.deep; g.fill(); g.strokeStyle = c; g.lineWidth = 5; g.stroke(); text(g, o.word, cx, o.y + 2, 32, '#FFFFFF');
  }
  // 움직이는 떡 다리(용암)
  _float(o) { const { g } = this, a = o.x - o.w / 2, b = o.x + o.w / 2; glow(g, o.x, o.y, 130, '#FF5A1A', 0.4); line(g, a, o.y + 4, b, o.y + 4, 36, '#8E1A0E'); line(g, a, o.y, b, o.y, 28, '#FFF0DC'); line(g, a, o.y + 8, b, o.y + 8, 10, '#FF6A3A', 0.75); line(g, a + 4, o.y - 7, b - 10, o.y - 7, 4, '#FFFFFF'); }
  _hole(o) {
    const { g, t: T } = this, r = o.r; const h = this.theme.hole; glow(g, o.x, o.y, r * 3.6, h[0], 0.8); glow(g, o.x, o.y, r * 2.3, h[1], 0.6); g.save(); g.translate(o.x, o.y); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 5; i++) { g.save(); g.rotate(-T * (2.6 - i * 0.3) + i * 1.3); g.lineWidth = 5 + i; g.strokeStyle = h[i + 2]; g.globalAlpha = 0.75 - i * 0.1; g.beginPath(); for (let k = 0; k < 26; k++) { const a = k * 0.17, q = r * (1 + i * 0.12) + k * r * 0.055; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.stroke(); g.restore(); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; disc(g, 0, 0, r * 0.92, '#050204', h[2], 3); g.restore();
  }

  // ---------- 캡슐 ----------
  racers(st, waiting) {
    const order = [...st].reverse(), vis = order.filter((p) => this.seen(p.y));
    for (const p of vis) this.capsule(p, waiting);
    const ahead = st.filter((p) => !p.finished), f = this.focus(st), i = Math.max(0, ahead.indexOf(f)), names = waiting ? [] : ahead.slice(Math.max(0, i - 2), Math.max(0, i - 2) + 5).sort((a, b) => (a === f ? -1 : b === f ? 1 : 0)), put = [];
    for (const p of vis) if (!names.includes(p) && !p.finished) this.badge(p);
    for (const p of names) if (this.seen(p.y)) { let y = p.y - p.r - 24; for (let q = 0; q < 5; q++) if (put.some((u) => Math.abs(u[0] - p.x) < 96 && Math.abs(u[1] - y) < 38)) y -= 39; put.push([p.x, y]); this.tag(p, p.x, y, p === f); }
  }
  capsule(p, waiting) {
    const { g, race, t: T } = this, l = this.looks.get(p.id), c = l.c, tr = l.trail, k = race.acc, x = p.x + (waiting ? 0 : p.vx * k), y = p.y + (waiting ? -Math.abs(Math.sin(T * 5 + p.id)) * 7 : p.vy * k), r = p.r;
    g.globalCompositeOperation = addLight(); g.lineCap = 'butt';
    for (let i = 1; i < tr.length; i++) { const q = 1 - i / tr.length; g.globalAlpha = q * 0.34; g.lineWidth = r * 1.5 * q; g.strokeStyle = c; g.beginPath(); g.moveTo(...tr[i - 1]); g.lineTo(...tr[i]); g.stroke(); }
    if (p.rocket > 0) { g.globalAlpha = 0.8;['#FF5A1A', '#FFB02A', '#FFF3B0'].forEach((q, i) => { g.fillStyle = q; g.beginPath(); g.moveTo(x - r * (0.7 - i * 0.2), y - 6); g.quadraticCurveTo(x, y - rnd(60, 105), x + r * (0.7 - i * 0.2), y - 6); g.fill(); }); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; glow(g, x, y, r * 1.9, c, 0.38);
    if (p.hook > 0) { const q = race.runners.find((o) => o.id === p.hookTo); if (q) { line(g, x, y, q.x, q.y, 6, '#FFFFFF', 0.9); line(g, x, y, q.x, q.y, 2.5, '#FF5A7A'); disc(g, q.x, q.y, q.r + 7, 0, '#FFFFFF', 4); } }
    if (p.ruler > 0) { const a = Math.atan2(p.vy, p.vx); g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#FFD23D'; g.strokeStyle = '#7A4A00'; g.lineWidth = 3; g.beginPath(); g.roundRect(-150, r - 2, 300, 24, 5); g.fill(); g.stroke(); g.lineWidth = 2; g.beginPath(); for (let i = -140; i < 150; i += 14) { g.moveTo(i, r); g.lineTo(i, r + (i % 28 ? 8 : 13)); } g.stroke(); g.restore(); }
    g.save(); g.translate(x, y); g.rotate(Math.sin(p.a) * 0.6); const q = 1 + p.sq * 0.3; g.scale(q, 1 / q); g.globalAlpha = p.ghost > 0 ? 0.4 : 1; const m = pic(p.id); if (m.complete && m.naturalWidth) g.drawImage(m, -r - 1, -r - 1, r * 2 + 2, r * 2 + 2); g.restore(); g.globalAlpha = 1;
    if (this.mine === p.id && !p.finished) { const b = y - r - 52 - Math.abs(Math.sin(T * 5)) * 9; g.beginPath(); g.moveTo(x - 17, b - 20); g.lineTo(x + 17, b - 20); g.lineTo(x, b + 4); g.closePath(); g.fillStyle = '#FFD23D'; g.fill(); g.lineWidth = 4; g.lineJoin = 'round'; g.strokeStyle = '#4A2418'; g.stroke(); disc(g, x, y, r + 6, 0, '#FFD23D', 5); }   // 아이템을 받을 친구
    const halo = p.giant > 0 ? '#FF6A3D' : p.bouncy > 0 ? '#FF6BD0' : p.ghost > 0 ? '#D8C8FF' : p.slow > 0 ? '#7CF7D4' : p.jelly > 0 ? '#8CE04A' : 0; if (halo) disc(g, x, y, r + 8 + Math.sin(T * 15) * 3, 0, halo, 4);
  }
  badge(p) { const { g } = this, w = 16 + p.short.length * 11; g.beginPath(); g.roundRect(p.x - w / 2, p.y + p.r * 0.45, w, 24, 9); g.fillStyle = '#1D1411D8'; g.fill(); text(g, p.short, p.x, p.y + p.r * 0.45 + 13, 18, '#FFFFFF'); }
  tag(p, x, y, first) {
    const { g } = this, f = first ? 28 : 23, c = capColor(p.id); g.font = `${f}px Jua, sans-serif`; const w = g.measureText(p.label).width + 24, h = f + 14; if (this.race.kind === 'drop') x = clamp(x, w / 2 + 4, DW - w / 2 - 4);
    g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, 11); g.fillStyle = first ? c : '#1D1411E0'; g.fill(); g.lineWidth = 3; g.strokeStyle = first ? '#FFFFFF' : c; g.stroke(); text(g, p.label, x, y + 1, f, first ? '#2B1710' : '#FFFFFF');
  }

  // ---------- 당첨 장면 ----------
  victory(t, d) {
    const { g, fx, race, VW: W, VH: H } = this, order = race.mode === 'order', list = this.won.slice(0, order ? 3 : 6), c = capColor(list[0].id), cy = H * 0.46, s = t < 0.25 ? t / 0.25 * 1.18 : 1.18 - Math.min(0.18, (t - 0.25) * 1.2), far = Math.hypot(W, H) * 0.65;
    if (!this.vic) { this.vic = true; fx.clear(); } if (Math.random() < d * 2.6) { const x = W * rnd(0.1, 0.9), y = H * rnd(0.1, 0.45), q = pick([...this.looks.values()]).c; fx.ring(x, y, 110, q, 0.6, 7); fx.spark(x, y, 40, [q, '#FFFFFF'], 420, 1, 5, 240); }
    g.fillStyle = this.theme.deep + 'CC'; g.fillRect(0, 0, W, H); g.save(); g.translate(W / 2, cy); g.globalCompositeOperation = 'lighter'; if (!fx.calm) g.rotate(t * 0.25); g.globalAlpha = 0.4;
    for (let i = 0; i < 16; i++) { g.rotate(TAU / 16); const q = g.createLinearGradient(0, 0, 0, -far); q.addColorStop(0, i % 2 ? c : '#FFE45C'); q.addColorStop(1, '#00000000'); g.fillStyle = q; g.beginPath(); g.moveTo(0, 0); g.lineTo(-far * 0.12, -far); g.lineTo(far * 0.12, -far); g.fill(); } g.restore();
    fx.draw(g); const n = list.length, per = Math.min(n, W > 1100 ? 6 : 3), rows = Math.ceil(n / per), R = n === 1 ? 165 : Math.min(120, W / per / 2.6), gap = Math.min(R * 2.6, W / per);
    text(g, order ? '순서가 정해졌어요!' : n > 1 ? `${this.won.length}명 당첨!` : '당첨!', W / 2, cy - (rows * R * 1.5) - 80, Math.min(order ? 78 : 104, W / 9) * s, '#FFE45C', this.theme.deep, 18);
    list.forEach((p, i) => { const row = Math.floor(i / per), inRow = Math.min(per, n - row * per), x = W / 2 + (i % per - (inRow - 1) / 2) * gap, y = cy + (row - (rows - 1) / 2) * R * 2.9 - (fx.calm ? 0 : Math.abs(Math.sin(t * 5 + i)) * 16), a = capColor(p.id), k = R * s; glow(g, x, y, k * 2, a, 0.8); const m = pic(p.id); if (m.complete) g.drawImage(m, x - k, y - k, k * 2, k * 2); const f = n === 1 ? Math.min(74, W * 0.9 / p.label.length) : Math.min(40, gap / 4.5); text(g, fit(g, (order ? `${i + 1}. ` : '') + p.label, f, n === 1 ? W * 0.94 : gap - 16), x, y + R + 34, f, '#FFFFFF', '#2B1710', 12); });
    if (this.won.length > n && !order) text(g, `그리고 ${this.won.length - n}명 더!`, W / 2, H * 0.9, 40, '#FFFFFF', '#2B1710', 10);
  }

  // ---------- 오른쪽 작은 지도 ----------
  mini(cv, st) {
    const g = cv.getContext('2d'), w = cv.width, h = cv.height, r = this.race, Y = (y) => 14 + clamp(y / r.end, 0, 1) * (h - 28), X = (x) => 12 + x / DW * (w - 24), t = this.theme; g.clearRect(0, 0, w, h);
    g.beginPath(); g.roundRect(3, 3, w - 6, h - 6, 14); g.fillStyle = t.deep + 'D8'; g.fill(); g.strokeStyle = t.a; g.lineWidth = 3; g.stroke();
    for (const o of r.obs) { if (o.k === 'ramp') { g.strokeStyle = '#FFFFFF55'; g.lineWidth = 2; g.beginPath(); g.moveTo(X(o.s[0]), Y(o.s[1])); g.lineTo(X(o.s[2]), Y(o.s[3])); g.stroke(); } else if (['bump', 'mill', 'hole', 'geyser', 'push', 'float', 'boost'].includes(o.k)) disc(g, X(clamp(o.x ?? (o.side < 0 ? 0 : DW), 0, DW)), Y(o.y), o.k === 'hole' ? 6 : 3.5, o.k === 'boost' ? '#5AFF8C99' : t.b + '99'); }
    line(g, 8, h - 12, w - 8, h - 12, 5, '#FFFFFF');
    const f = this.focus(st); for (const p of [...st].reverse()) if (!p.finished) disc(g, X(p.x), Y(p.y), p === f ? 9 : 5.5, capColor(p.id), '#FFFFFF', p === f ? 3 : 1.2);
  }
}
