// 원본과 같은 배경·같은 캡슐. 작은 꾸밈만 달라요: 블랙홀 둘레의 고리 행성, 사다리 줄 색과 선물 상자 칸
import { THEMES } from '../../random-race/js/drop-themes.js';
import { CAP_COLORS } from '../../random-race/js/chars.js';
import { PartyView } from '../../random-race/js/party-view.js';
import { disc, glow } from '../../random-race/js/drop-fx.js';
import { LADDER } from '../../random-race/js/party.js';
CAP_COLORS.forEach((c, i) => { if (['#C77BFF', '#6F8CFF', '#E08CFF'].includes(c)) CAP_COLORS[i] = ['#FFB84A', '#3FC9A8', '#FF7F6A'][i % 3]; });
// 블랙홀: 까만 우주와 금빛 소용돌이는 그대로, 운석 사이에 작은 고리 행성과 꼬리별
const H = THEMES.hole, near = H.near; H.hole = ['#F2641A', '#FFC24A', '#FFF8E4', '#8FE6D0', '#FFB04A', '#FF7A2A', '#FFE9A8'];
H.near = (c) => {
  near(c); for (const [x, y, r, a, b, ring] of [[112, 250, 46, '#FFC46A', '#A8541A', 1], [596, 620, 54, '#7FD8C2', '#1F6A5C', 0], [118, 930, 52, '#FF9A7A', '#96341F', 1]]) { c.save(); c.translate(x, y); glow(c, 0, 0, r * 1.9, a, 0.35); const arc = (f) => { c.save(); c.rotate(-0.35); c.scale(1, 0.28); c.lineWidth = 12; c.strokeStyle = '#FFE9B8'; c.beginPath(); c.arc(0, 0, r * 1.6, f ? 0 : Math.PI, f ? Math.PI : Math.PI * 2); c.stroke(); c.restore(); }; if (ring) arc(0); const d = c.createRadialGradient(-r * 0.4, -r * 0.4, 2, 0, 0, r); d.addColorStop(0, '#FFF8E4'); d.addColorStop(0.3, a); d.addColorStop(1, b); disc(c, 0, 0, r, d); if (ring) arc(1); c.restore(); }
  for (const [x, y] of [[600, 210], [150, 620], [560, 1000]]) { const d = c.createLinearGradient(x, y, x + 90, y - 56); d.addColorStop(0, '#FFF3C8'); d.addColorStop(1, '#FFF3C800'); c.strokeStyle = d; c.lineCap = 'round'; c.lineWidth = 7; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 90, y - 56); c.stroke(); disc(c, x, y, 7, '#FFFFFF'); }
};
// 사다리: 먹구름과 번개는 그대로, 아래 칸에 리본을 둘러요
const boxes = PartyView.prototype.boxes; PartyView.prototype.boxes = function (box, open, who) {
  boxes.call(this, box, open, who); if (open) return; const { g, race } = this, tall = race.gap < 96, h = tall ? 124 : 84, y = LADDER.bottom + 24, C = ['#FF7A5A', '#FFC93C', '#5BCB8A', '#FF9A3C', '#4CC7BC', '#F7A1B5'];
  for (let i = 0; i < race.runners.length; i++) { const x = i * race.gap, c = C[i % 6], k = Math.min(1, box / 24); g.fillStyle = c; g.beginPath(); g.roundRect(x - box, y, box * 2, h * 0.2, 7); g.fill(); g.strokeStyle = '#FFF3D0'; g.lineWidth = 2.5; g.stroke(); for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * 8 * k, y - 3, 9 * k, 6 * k, s * 0.5, 0, 7); g.fillStyle = '#FFF3D0'; g.fill(); g.strokeStyle = '#4A2418'; g.lineWidth = 2; g.stroke(); } }
};
