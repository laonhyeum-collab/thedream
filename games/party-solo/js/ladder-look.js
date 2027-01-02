// 사다리 모습: 색은 세 가지만. 굵은 나무 막대와 선물 상자, 포근한 구름
import { THEMES } from '../../random-race/js/drop-themes.js';
import { CAP_COLORS, capColor } from '../../random-race/js/chars.js';
import { PartyView } from '../../random-race/js/party-view.js';
import { disc, glow, line, text } from '../../random-race/js/drop-fx.js';
import { LADDER } from '../../random-race/js/party.js';
const LOOKS = {
  a: { sky: ['#A9D8EE', '#EEF8FB'], cloud: ['#FFFFFF', '#D5EAF3'], far: ['#DDF0F7', '#C3E2EF'], bolt: '#FFD873', rain: '#FFFFFF', board: '#FFFCF5', edge: '#F1E3CB', rail: '#DDAE78', hi: '#F3D3A6', low: '#B98551', box: '#FFF1DA', side: '#F3DDB9', bow: '#EE7B6B', ink: '#5A3D2B', btn: '#FFFCF5', on: '#FFD873' },
  b: { sky: ['#BFE6DA', '#F6F8EA'], cloud: ['#FFFFFF', '#D6EEE5'], far: ['#DFF3EB', '#C6E6DB'], bolt: '#FFC98A', rain: '#FFFFFF', board: '#FFFFFF', edge: '#CFE8DF', rail: '#5FB3A6', hi: '#9ADBCF', low: '#3F8D82', box: '#FFD9C4', side: '#F7C0A5', bow: '#FFFFFF', ink: '#2F5550', btn: '#FFFFFF', on: '#FFD29B' },
  c: { sky: ['#FFD3B8', '#FFF4E2'], cloud: ['#FFFAF2', '#FBDCC4'], far: ['#FFE6D3', '#FBD0B4'], bolt: '#FFC95E', rain: '#FFFFFF', board: '#FFFBF3', edge: '#F4DBC3', rail: '#7FA9C0', hi: '#B9D5E3', low: '#587F96', box: '#D6E6EE', side: '#B4CFDC', bow: '#F08E74', ink: '#4B4250', btn: '#FFFBF3', on: '#FFD37A' } };
const L = LOOKS[new URLSearchParams(location.search).get('look') || 'a'];
['#EE7B73', '#F2B84B', '#6DBB8A', '#F0965A', '#5FA8D3', '#E58FAE', '#9CC46B', '#49B3AC', '#D9A066', '#E8757F', '#7CC3D8', '#F4A6A0', '#B5C95A', '#F5C26B', '#5DB7A0', '#DE8A5C', '#F09DB8', '#79B3E0'].forEach((c, i) => { CAP_COLORS[i] = c; });
const R = Math.random, rnd = (a, b) => a + R() * (b - a), wrap = (c, x, y, f) => { for (const ox of [-720, 0, 720]) for (const oy of [-1200, 0, 1200]) { c.save(); c.translate(x + ox, y + oy); f(c); c.restore(); } };
// 아래가 납작한 둥근 구름
const cloud = (q, k, [a, b]) => { const way = () => { q.beginPath(); for (const [x, y, r] of [[-96, 8, 34], [-52, -22, 50], [14, -40, 64], [72, -10, 46], [112, 14, 28]]) { q.moveTo(x * k + r * k, y * k); q.arc(x * k, y * k, r * k, 0, 7); } q.rect(-96 * k, 0, 208 * k, 42 * k); }; const g = q.createLinearGradient(0, -100 * k, 0, 44 * k); g.addColorStop(0, a); g.addColorStop(0.45, a); g.addColorStop(1, b); q.save(); q.beginPath(); q.rect(-200 * k, -200 * k, 400 * k, 242 * k); q.clip(); way(); q.fillStyle = g; q.fill(); q.restore(); };
const T = THEMES.ladder; Object.assign(T, { day: 1, base: L.sky, amb: '#FFFFFF', deep: L.low, a: L.bolt, b: L.bow, c: '#FFFFFF' });
T.far = (c) => { [[120, 130, 1.25], [560, 330, 1.5], [90, 560, 1.4], [600, 780, 1.2], [200, 980, 1.6], [620, 1130, 1]].forEach(([x, y, k]) => wrap(c, x, y, (q) => cloud(q, k, L.far))); };
T.near = (c) => {
  for (let i = 0; i < 46; i++) { const l = rnd(16, 30); wrap(c, rnd(0, 720), rnd(0, 1200), (q) => { q.globalAlpha = 0.75; q.strokeStyle = L.rain; q.lineCap = 'round'; q.lineWidth = 4; q.beginPath(); q.moveTo(0, 0); q.lineTo(-l * 0.22, l); q.stroke(); }); }
  for (const [x, y, k, m] of [[96, 250, 1, 1], [622, 640, 1.15, -1], [110, 920, 0.9, 1]]) wrap(c, x, y, (q) => { q.save(); q.scale(m * k, k); q.beginPath(); [[6, 20], [44, 20], [20, 66], [46, 66], [-18, 142], [0, 88], [-24, 88]].forEach((p, i) => (i ? q.lineTo(...p) : q.moveTo(...p))); q.closePath(); q.lineJoin = 'round'; q.lineWidth = 12; q.strokeStyle = L.bolt; q.stroke(); q.fillStyle = L.bolt; q.fill(); q.restore(); cloud(q, k * 1.15, L.cloud); });
};
const bar = (g, x1, y1, x2, y2, w, hot) => { line(g, x1, y1 + 2, x2, y2 + 2, w + 2, hot || L.low); line(g, x1, y1, x2, y2, w, hot || L.rail); line(g, x1 - (x1 === x2 ? w * 0.2 : 0), y1 - (y1 === y2 ? w * 0.2 : 0), x2 - (x1 === x2 ? w * 0.2 : 0), y2 - (y1 === y2 ? w * 0.2 : 0), w * 0.26, L.hi, 0.9); };
PartyView.prototype.draw_ladder = function (st, waiting) {
  const { g, race } = this, { gap, width } = race, { top, bottom } = LADDER, n = race.runners.length, X = (i) => i * gap, open = race.done, box = Math.min(race.prizes ? 62 : 34, gap * 0.44), who = this.shown(), w = Math.max(6, Math.min(13, gap * 0.16)), bh = bottom - top + (race.prizes ? 212 : 142);
  g.fillStyle = L.low + '2E'; g.beginPath(); g.roundRect(-54, top - 52, width + 108, bh, 40); g.fill(); g.fillStyle = L.board; g.beginPath(); g.roundRect(-54, top - 62, width + 108, bh, 40); g.fill(); g.lineWidth = 6; g.strokeStyle = L.edge; g.stroke();
  for (const r of race.rungs) bar(g, X(r.i), r.y, X(r.i + 1), r.y, w * 0.8, r.added ? L.bow : 0); for (let i = 0; i < n; i++) bar(g, X(i), top, X(i), bottom, w);
  g.lineJoin = 'round'; g.lineCap = 'round'; for (const p of race.runners) { const win = race.prizes ? p === who : open && this.won?.includes(p) && race.mode !== 'order'; g.strokeStyle = capColor(p.id); g.lineWidth = win ? w * 1.1 : w * 0.62; g.globalAlpha = win ? 1 : open ? 0.18 : 0.95; g.beginPath(); p.path.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.lineTo(p.x, p.y); g.stroke(); g.globalAlpha = 1; }
  if (race.prizes) this.boxes(box, open, who); else for (let i = 0; i < n; i++) { const place = race.goals[i], hit = open && race.mode !== 'order' && race.targets.includes(place), y = bottom + 42; g.beginPath(); g.roundRect(X(i) - box, y - 24, box * 2, 48, 14); g.fillStyle = hit ? L.on : L.box; g.fill(); g.lineWidth = 3; g.strokeStyle = hit ? L.bow : L.side; g.stroke(); text(g, open ? String(place) : '?', X(i), y + 1, gap < 60 ? 20 : 28, L.ink); }
  for (const p of race.runners) { if (p === who) { disc(g, p.x, p.y, p.r + 9, L.on); disc(g, p.x, p.y, p.r + 5, '#FFFFFF'); } this.capsule(p, waiting); text(g, p.short, p.x, p.y - p.r - 12, gap < 60 ? 18 : 24, L.ink, L.board, 7); }
  if (n <= 10) for (const p of race.runners) if (p.label !== p.short + '번') text(g, p.label.length > 5 ? p.label.slice(0, 4) + '…' : p.label, X(race.runners.indexOf(p)), top - (race.prizes ? 42 : 80), Math.min(22, gap / 4), L.ink, '#FFFFFF', 6);
};
// 아래 칸: 리본을 묶은 선물 상자 → 열리면 쪽지
PartyView.prototype.boxes = function (box, open, who) {
  const { g, race } = this, tall = race.gap < 96, h = tall ? 124 : 92, y = LADDER.bottom + 22;
  for (let i = 0; i < race.runners.length; i++) {
    const s = race.prizes[race.goals[i] - 1], dud = s === '꽝', on = open && who?.c === i, k = on ? 1.06 : 1, sh = race.open && !open && !this.fx.calm ? rnd(-2, 2) : 0, rr = Math.min(16, box * 0.45), b = Math.max(4, box * 0.2);
    g.save(); g.translate(i * race.gap + sh, y); g.scale(k, k);
    if (!open) {
      g.fillStyle = L.side; g.beginPath(); g.roundRect(-box * 0.93, h * 0.16, box * 1.86, h * 0.84, rr); g.fill(); g.fillStyle = L.box; g.beginPath(); g.roundRect(-box * 0.93, h * 0.16, box * 1.86, h * 0.78, rr); g.fill(); g.fillStyle = L.bow; g.fillRect(-b / 2, h * 0.16, b, h * 0.78);
      g.fillStyle = L.side; g.beginPath(); g.roundRect(-box, h * 0.1, box * 2, h * 0.24, rr * 0.7); g.fill(); g.fillStyle = L.box; g.beginPath(); g.roundRect(-box, h * 0.08, box * 2, h * 0.21, rr * 0.7); g.fill(); g.fillStyle = L.bow; g.fillRect(-b / 2, h * 0.08, b, h * 0.22);
      for (const m of [-1, 1]) { g.beginPath(); g.ellipse(m * b * 1.15, h * 0.05, b * 1.15, b * 0.72, m * 0.45, 0, 7); g.fill(); } disc(g, 0, h * 0.07, b * 0.55, L.bow); const q = Math.min(21, box * 0.56); disc(g, 0, h * 0.64, q, '#FFFFFF'); text(g, '?', 0, h * 0.65, q * 1.35, L.ink);
    } else {
      g.fillStyle = L.low + '33'; g.beginPath(); g.roundRect(-box, 5, box * 2, h, rr); g.fill(); g.fillStyle = on ? L.on : dud ? L.edge : '#FFFFFF'; g.beginPath(); g.roundRect(-box, 0, box * 2, h, rr); g.fill(); g.lineWidth = 3; g.strokeStyle = on ? L.bow : dud ? L.edge : L.rail; g.stroke(); g.globalAlpha = dud && !on ? 0.65 : 1;
      if (tall) { const t = [...s].slice(0, 6), f = Math.min(box * 1.5, 22, (h - 10) / t.length); if (s.length > 6) t[5] = '…'; t.forEach((q, j) => text(g, q, 0, h / 2 + (j - (t.length - 1) / 2) * f * 1.02, f, L.ink)); }
      else { const per = s.length > 5 ? Math.ceil(s.length / (s.length > 10 ? 3 : 2)) : 5, t = []; for (let j = 0; j < s.length && t.length < 3; j += per) t.push(s.slice(j, j + per)); const f = Math.min(30, (box * 2 - 10) / Math.max(...t.map((q) => q.length)), (h - 10) / t.length); t.forEach((q, j) => text(g, q.trim(), 0, h / 2 + (j - (t.length - 1) / 2) * f * 1.1, f, L.ink)); }
    }
    g.restore();
  }
};
// 단추와 글: 판과 같은 색
const css = document.createElement('style'); css.textContent = `.ladder .d-btns button, .ladder .d-tray button, .ladder .d-tray .d-who { background: ${L.btn}; color: ${L.ink}; border: 3px solid ${L.edge}; box-shadow: 0 4px 0 ${L.low}55; } .ladder .d-btns button[aria-pressed=true], .ladder .d-tray .d-who.on { background: ${L.on}; color: ${L.ink}; } .ladder .d-goal, .ladder .d-time { background: ${L.btn}; color: ${L.ink}; border: 3px solid ${L.edge}; border-radius: 999px; } .ladder .d-items i { background: ${L.bow} !important; color: ${L.bow === '#FFFFFF' ? L.ink : '#fff'} !important; border-color: ${L.edge} !important; } .ladder .d-say { background: ${L.btn}; border-color: ${L.on}; box-shadow: 0 6px 0 ${L.low}44; color: ${L.ink}; } .ladder .d-say b, .ladder .d-say span { color: ${L.ink}; text-shadow: none; }`; document.head.append(css);
