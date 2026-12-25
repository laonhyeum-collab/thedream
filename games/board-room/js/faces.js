// 꼬마 괴물 얼굴: 색·모양·뿔·안경·무늬로 서로 달라요(누구일까·닮았나·탐정 놀이에서 함께 써요)
import { shuffle, range } from './core.js';
export const BODY = [['빨강', '#EC7A63'], ['노랑', '#F6C94F'], ['초록', '#7DBB78'], ['분홍', '#F5A9B8']];
export const ASK = [['c0', '빨간색이야?', (m) => m.c === 0], ['c1', '노란색이야?', (m) => m.c === 1], ['c2', '초록색이야?', (m) => m.c === 2], ['c3', '분홍색이야?', (m) => m.c === 3], ['r', '몸이 동그래?', (m) => m.r], ['h', '뿔이 있어?', (m) => m.h], ['g', '안경을 썼어?', (m) => m.g], ['d', '점무늬가 있어?', (m) => m.d], ['e', '눈이 하나야?', (m) => m.e]];
export const NAMES = ['뽀리', '콩콩', '두부', '모찌', '알콩', '달콩', '보리', '깨비', '초롱', '몽글', '까꿍', '솜이', '토리', '반짝', '새콤', '달달', '방울', '포동', '말랑', '하품', '꼬물', '쫑긋', '둥이', '또또', '쿠키', '젤리', '호두', '만두', '별이', '구름', '참새', '두리'];
export const crowd = (r, n) => { const all = shuffle(r, range(128).map((i) => ({ c: i % 4, r: !!((i >> 2) & 1), h: !!((i >> 3) & 1), g: !!((i >> 4) & 1), d: !!((i >> 5) & 1), e: !!((i >> 6) & 1) }))); const nm = shuffle(r, NAMES); return all.slice(0, n).map((m, i) => ({ ...m, id: i, name: nm[i] })); };
export const monster = (m) => (q, W, H) => {
  const s = Math.min(W, H * 0.82), x = W / 2, y = H * 0.44, R = s * 0.33, P = Math.PI; q.lineWidth = s * 0.022; q.strokeStyle = '#4A3426'; q.lineJoin = 'round';
  if (m.h) for (const k of [-1, 1]) { q.fillStyle = '#FFF3D0'; q.beginPath(); q.moveTo(x + k * R * 0.3, y - R * 0.8); q.lineTo(x + k * R * 0.72, y - R * 1.45); q.lineTo(x + k * R * 0.85, y - R * 0.55); q.closePath(); q.fill(); q.stroke(); }
  q.fillStyle = BODY[m.c][1]; q.beginPath(); m.r ? q.arc(x, y, R, 0, 7) : q.roundRect(x - R, y - R * 0.95, R * 2, R * 1.95, R * 0.28); q.fill(); q.stroke();
  if (m.d) { q.fillStyle = 'rgba(255,255,255,.75)'; for (const [a, b, c] of [[-0.55, -0.55, 0.13], [0.5, -0.62, 0.11], [-0.6, 0.45, 0.12], [0.62, 0.4, 0.13], [0, 0.72, 0.1]]) { q.beginPath(); q.arc(x + a * R, y + b * R, c * R * 1.2, 0, 7); q.fill(); } }
  const eyes = m.e ? [0] : [-0.36, 0.36]; for (const a of eyes) { const w = m.e ? 0.34 : 0.21; q.fillStyle = '#fff'; q.beginPath(); q.arc(x + a * R, y - R * 0.12, R * w, 0, 7); q.fill(); q.fillStyle = '#3A2A1E'; q.beginPath(); q.arc(x + a * R, y - R * 0.1, R * w * 0.6, 0, 7); q.fill(); q.fillStyle = '#fff'; q.beginPath(); q.arc(x + a * R + R * w * 0.2, y - R * 0.2, R * w * 0.2, 0, 7); q.fill(); }
  if (m.g) { q.lineWidth = s * 0.03; q.strokeStyle = '#4A3426'; for (const a of eyes) { q.beginPath(); q.arc(x + a * R, y - R * 0.12, R * (m.e ? 0.44 : 0.31), 0, 7); q.stroke(); } q.beginPath(); q.moveTo(x - R * (m.e ? 0.44 : 0.67), y - R * 0.12); q.lineTo(x - R * 0.95, y - R * 0.25); q.moveTo(x + R * (m.e ? 0.44 : 0.67), y - R * 0.12); q.lineTo(x + R * 0.95, y - R * 0.25); q.stroke(); }
  q.lineWidth = s * 0.026; q.beginPath(); q.arc(x, y + R * 0.28, R * 0.26, 0.15 * P, 0.85 * P); q.stroke(); q.fillStyle = '#3A2A1E'; q.font = `${H * 0.15}px Jua, sans-serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(m.name, x, H * 0.9);
};
export const about = (m) => `${m.name}: ${BODY[m.c][0]}, ${m.r ? '동그란 몸' : '네모난 몸'}${m.h ? ', 뿔' : ''}${m.g ? ', 안경' : ''}${m.d ? ', 점무늬' : ''}${m.e ? ', 눈 하나' : ''}`;
export const face = (m, o = {}) => ({ k: 'tile', w: 1.45, d: 1.7, h: 0.14, c: '#FFFDF6', p: monster(m), pk: `m${m.c}${+m.r}${+m.h}${+m.g}${+m.d}${+m.e}${m.name}`, a: about(m), ...o });
