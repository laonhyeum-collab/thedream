// 원본과 같은 장소·같은 캡슐. 배경 색감과 작은 꾸밈만 달라요: 블랙홀은 청록빛 우주, 사다리는 환한 여우비 하늘
import { THEMES } from '../../random-race/js/drop-themes.js';
import { CAP_COLORS } from '../../random-race/js/chars.js';
import { PartyView } from '../../random-race/js/party-view.js';
import { disc, glow } from '../../random-race/js/drop-fx.js';
import { LADDER } from '../../random-race/js/party.js';
CAP_COLORS.forEach((c, i) => { if (['#C77BFF', '#6F8CFF', '#E08CFF'].includes(c)) CAP_COLORS[i] = ['#FFB84A', '#3FC9A8', '#FF7F6A'][i % 3]; });
const R = Math.random, rnd = (a, b) => a + R() * (b - a), pick = (a) => a[Math.floor(R() * a.length)];
const around = (c, x, y, f) => { for (const ox of [-720, 0, 720]) for (const oy of [-1200, 0, 1200]) { c.save(); c.translate(x + ox, y + oy); f(c); c.restore(); } };
// 블랙홀: 우주와 소용돌이 모양은 그대로, 색은 금빛 대신 청록빛. 운석 사이에 작은 고리 행성과 꼬리별
const H = THEMES.hole; Object.assign(H, { a: '#5BE0CC', b: '#2FA8A0', c: '#D8FFF4', base: ['#03161B', '#0B3A42'], amb: '#BFF5EA', deep: '#04222A', hole: ['#0A4F58', '#2C7F7A', '#FFF3CF', '#9FE0D2', '#F2C46A', '#3FA8A0', '#FFE9A8'], orbit: ['#7FF0DC', '#3FA8A099', '#5BE0CC', '#FFD98A', '#E4FFF8'] });
H.far = (c) => { for (let i = 0; i < 20; i++) { const r = rnd(120, 270), f = pick(['#0F6A70', '#0A4A58', '#1A8A84', '#0E3E50']); around(c, rnd(0, 720), rnd(0, 1200), (q) => glow(q, 0, 0, r, f, 0.5)); } for (let i = 0; i < 460; i++) { c.globalAlpha = rnd(0.25, 1); c.fillStyle = pick(['#FFFFFF', '#CFFBF0', '#FFE9B8']); const s = rnd(0.8, 3); c.fillRect(rnd(0, 720), rnd(0, 1200), s, s); } c.globalAlpha = 1; };
H.near = (c) => {
  for (let i = 0; i < 16; i++) { const r = rnd(18, 54), p = Array.from({ length: 9 }, (_, k) => { const a = k / 9 * Math.PI * 2, q = r * rnd(0.75, 1.1); return [Math.cos(a) * q, Math.sin(a) * q]; }), way = (q) => { q.beginPath(); p.forEach((v, k) => (k ? q.lineTo(...v) : q.moveTo(...v))); q.closePath(); }; around(c, i % 2 ? rnd(560, 720) : rnd(0, 160), i * 75 + rnd(0, 30), (q) => { way(q); q.fillStyle = '#2C4E57'; q.fill(); q.lineWidth = 3; q.strokeStyle = '#6FA9AC'; q.lineJoin = 'round'; q.stroke(); way(q); q.clip(); disc(q, -r * 0.45, -r * 0.45, r * 0.95, '#4C7A80'); disc(q, r * 0.2, r * 0.1, r * 0.24, '#1B363E'); disc(q, -r * 0.35, r * 0.3, r * 0.14, '#1B363E'); disc(q, -r * 0.2, -r * 0.4, r * 0.16, '#2C4E57'); }); }
  for (const [x, y, r, a, b, ring] of [[112, 250, 46, '#FFD07A', '#B0642A', 1], [596, 620, 54, '#FF9A8A', '#A03A3A', 0], [118, 930, 52, '#FFE0A0', '#C07A34', 1]]) { c.save(); c.translate(x, y); glow(c, 0, 0, r * 1.9, a, 0.3); const arc = (f) => { c.save(); c.rotate(-0.35); c.scale(1, 0.28); c.lineWidth = 12; c.strokeStyle = '#E4FFF6'; c.beginPath(); c.arc(0, 0, r * 1.6, f ? 0 : Math.PI, f ? Math.PI : Math.PI * 2); c.stroke(); c.restore(); }; if (ring) arc(0); const d = c.createRadialGradient(-r * 0.4, -r * 0.4, 2, 0, 0, r); d.addColorStop(0, '#FFF8E4'); d.addColorStop(0.3, a); d.addColorStop(1, b); disc(c, 0, 0, r, d); if (ring) arc(1); c.restore(); }
  for (const [x, y] of [[600, 210], [150, 620], [560, 1000]]) { const d = c.createLinearGradient(x, y, x + 90, y - 56); d.addColorStop(0, '#E4FFF6'); d.addColorStop(1, '#E4FFF600'); c.strokeStyle = d; c.lineCap = 'round'; c.lineWidth = 7; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 90, y - 56); c.stroke(); disc(c, x, y, 7, '#FFFFFF'); }
};
// 사다리: 먹구름·비·번개 모양은 그대로, 색은 잿빛 대신 환한 하늘(어둡지 않게)
Object.assign(THEMES.ladder, { day: 1, base: ['#8FD3F2', '#E6F7FF'], amb: '#FFFFFF', deep: '#2F7FB0', board: '#2F7DB2F0', lid: '#A8632E' });
THEMES.ladder.far = (c) => { const puff = (q, k, col, sh) => { for (const [f, o] of [[sh, 10], [col, 0]]) { q.fillStyle = f; for (const [x, y, r] of [[-70, 8, 34], [-30, -14, 46], [22, -22, 54], [70, 2, 38], [0, 14, 44]]) { q.beginPath(); q.arc(x * k, (y + o) * k, r * k, 0, 7); q.fill(); } } }; for (let i = 0; i < 16; i++) { const k = rnd(1, 2), f = pick(['#FFFFFF', '#EAF6FC', '#D6ECF7']); around(c, rnd(0, 720), i * 75 + rnd(0, 30), (q) => puff(q, k, f, '#A9D3E8')); } };
// 아래 칸에 리본을 둘러요
const boxes = PartyView.prototype.boxes; PartyView.prototype.boxes = function (box, open, who) {
  boxes.call(this, box, open, who); if (open) return; const { g, race } = this, tall = race.gap < 96, h = tall ? 124 : 84, y = LADDER.bottom + 24, C = ['#FF7A5A', '#FFC93C', '#5BCB8A', '#FF9A3C', '#4CC7BC', '#F7A1B5'];
  for (let i = 0; i < race.runners.length; i++) { const x = i * race.gap, c = C[i % 6], k = Math.min(1, box / 24); g.fillStyle = c; g.beginPath(); g.roundRect(x - box, y, box * 2, h * 0.2, 7); g.fill(); g.strokeStyle = '#FFF3D0'; g.lineWidth = 2.5; g.stroke(); for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * 8 * k, y - 3, 9 * k, 6 * k, s * 0.5, 0, 7); g.fillStyle = '#FFF3D0'; g.fill(); g.strokeStyle = '#4A2418'; g.lineWidth = 2; g.stroke(); } }
};
