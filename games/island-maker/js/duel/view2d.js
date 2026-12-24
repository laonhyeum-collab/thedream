// 🗺️ 입체를 못 쓰는 기기: 위에서 본 평면 그림. 규칙은 똑같아요
import { ITEMS, PLAYERS } from './kinds.js';
import { W } from './race.js';
import { HX, HZ, isle } from './battle.js';
const LAND = { 마을: '#BFDD98', 숲: '#A8D084', '눈 덮인 산': '#F4F7F7', 운동장: '#EFC48A', 우주: '#B98468', 교실: '#EBCB97' }, OB = { cone: '🔶', puddle: '💧', tree: '🌲', drift: '⛄', log: '🪵', whirl: '🌀', storm: '⛈️', bird: '🎈', stump: '🪵' };
class Flat {
  constructor(cv, S, who, good) { Object.assign(this, { cv, R: S, who, good, c: cv.getContext('2d') }); }
  size() { const r = Math.min(2, devicePixelRatio || 1), w = Math.round(this.cv.clientWidth * r), h = Math.round(this.cv.clientHeight * r); if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; } this.c.setTransform(1, 0, 0, 1, 0, 0); return [w, h]; }
  em(t, x, y, s) { this.c.font = `${s}px sans-serif`; this.c.textAlign = 'center'; this.c.textBaseline = 'middle'; this.c.fillStyle = '#000'; this.c.fillText(t, x, y); }
  kid(p, x, y, s, ghost) { const c = this.c; c.globalAlpha = ghost ? 0.4 : 1; c.fillStyle = PLAYERS[p.i]?.c || '#BDAF9E'; c.strokeStyle = '#4A3426'; c.lineWidth = s * 0.08; c.beginPath(); c.arc(x, y, s * 0.55, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#FFE3CF'; c.beginPath(); c.arc(x, y - s * 0.1, s * 0.36, 0, 7); c.fill(); if (p.shield || p.star > 0) { c.strokeStyle = '#3E9B5F'; c.beginPath(); c.arc(x, y, s * 0.75, 0, 7); c.stroke(); } c.fillStyle = '#4A3426'; c.font = `${s * 0.42}px Jua, sans-serif`; c.textAlign = 'center'; c.fillText(this.who[p.i]?.name || '', x, y + s * 0.85); const m = p.how === 'ice' ? '❄️' : p.stun > 0 ? '💫' : p.boost > 0 ? '🚀' : p.item ? ITEMS[p.item].em : ''; if (m) this.em(m, x, y - s * 0.8, s * 0.6); c.globalAlpha = 1; }
  event() {} cheer() {} dispose() {}
}
export class RaceView extends Flat {
  frame(_, { ghost } = {}) {
    const [w, h] = this.size(), c = this.c, R = this.R, T = R.tr, zs = R.p.map((p) => p.z), lo = Math.min(...zs), k = Math.min(w / (W * 2 + 8), h / 62), Y = (z) => h * 0.68 - (z - lo) * k, X = (x) => w / 2 + x * k; c.fillStyle = LAND[this.R.g.place]; c.fillRect(0, 0, w, h); c.fillStyle = ['boat', 'stone'].includes(R.g.duel) ? '#6FC3D6' : '#FFF3DC'; c.fillRect(X(-W), 0, W * 2 * k, h);
    if (R.g.duel === 'stone') { c.fillStyle = '#D9B07C'; let z = -40; for (const q of [...T.pit, { z0: T.L + 60, z1: 0 }]) { c.fillRect(X(-W), Y(q.z0), W * 2 * k, (q.z0 - z) * k); if (q.z1) c.fillRect(X(q.bx - q.bw), Y(q.z1), q.bw * 2 * k, (q.z1 - q.z0) * k); z = q.z1; } }
    for (const [z, t] of [[0, '출발'], [T.L, '결승']]) { c.fillStyle = '#E0523F'; c.fillRect(X(-W), Y(z) - 3, W * 2 * k, 6); c.font = `${k * 1.6}px Jua, sans-serif`; c.textAlign = 'center'; c.fillText(t, w / 2, Y(z) - k); }
    for (const q of T.pad) this.em(q.k === 'ring' ? '⭕' : '⏫', X(q.x), Y(q.z), k * 2.6); for (const o of T.obs) if (o.k === 'hurdle') { c.fillStyle = '#B5533C'; c.fillRect(X(-W), Y(o.z) - k * 0.2, W * 2 * k, k * 0.4); } else this.em(OB[o.k], X(o.x), Y(o.z), k * 2.2); for (const b of T.box) if (!R.p.every((p) => p.got.has(b.id))) for (const x of [-4.4, -1.5, 1.5, 4.4]) this.em('❓', X(x), Y(b.z), k * 1.7);
    for (const q of [...R.traps, ...R.shots]) this.em(ITEMS[q.k].em, X(q.x), Y(q.z), k * 2.2); if (ghost) this.kid({ i: R.p.length }, X(ghost[1]), Y(ghost[0]), k * 2.2, true); for (const p of R.p) this.kid(p, X(p.x), Y(p.z) - p.y * k * 0.5, k * 2.2 * (1 + p.y * 0.06));
  }
}
export class BattleView extends Flat {
  frame() {
    const [w, h] = this.size(), c = this.c, R = this.R, k = Math.min(w / (HX * 2 + 2), h / (HZ * 2 + 7)), X = (x) => w / 2 + x * k, Y = (z) => h / 2 + z * k; c.fillStyle = R.g.duel === 'push' ? '#6FC3D6' : LAND[R.g.place]; c.fillRect(0, 0, w, h); c.fillStyle = '#FFF8EC'; if (R.g.duel === 'push') { c.fillStyle = LAND[R.g.place]; c.beginPath(); c.arc(X(0), Y(0), isle(R.t) * k, 0, 7); c.fill(); } else c.fillRect(X(-HX), Y(-HZ), HX * 2 * k, HZ * 2 * k);
    for (const q of R.walls) this.em('⛄', X(q.x), Y(q.z), q.r * 2.2 * k); for (const q of R.coins) this.em({ 동전: '🪙', 별: '⭐', 보석: '💎', 사과: '🍎', 과자: '🍪', 선물: '🎁', 열쇠: '🔑', 하트: '❤️' }[this.good] || '⭐', X(q.x), Y(q.z), k * (q.big ? 2 : 1.3)); for (const q of [...R.picks, ...R.traps]) this.em(ITEMS[q.k].em, X(q.x), Y(q.z), k * 1.6); for (const q of R.shots) this.em(q.k === 'tornado' ? '🌀' : '⚪', X(q.x), Y(q.z), k * (q.k === 'tornado' ? 2.6 : 0.9)); for (const p of R.p) if (p.out <= 0) this.kid(p, X(p.x), Y(p.z), k * 1.7);
  }
}
