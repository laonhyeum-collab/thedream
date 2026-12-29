// 🎡 에듀랜드 구역: 놀이 종류(hub/plays.js 의 kind)를 구역으로 나눠요. 새 놀이는 hub/plays.js 에 한 줄만 더하면 알맞은 구역에 나와요
import { PLAYS, KINDS } from '../../../hub/plays.js';
export const ZONES = [
  { id: 'word', name: '낱말 마을', kinds: ['word'], color: '#E8803E', say: '낱말과 이야기로 놀아요' },
  { id: 'think', name: '생각 숲', kinds: ['logic', 'space', 'memory'], color: '#3F9A6A', say: '생각하고 기억하고 맞춰 봐요' },
  { id: 'make', name: '음악·만들기 공방', kinds: ['music', 'make'], color: '#D96C8A', say: '연주하고 만들어요' },
  { id: 'play', name: '놀이 광장', kinds: ['play', 'team'], color: '#D9503C', say: '신나게 놀고 함께 힘을 모아요' },
  { id: 'math', name: '수학 성', kinds: ['math'], color: '#E0A21E', say: '셈하고 겨루고 모아요' },
  { id: 'lab', name: '과학·코딩 연구소', kinds: ['science'], color: '#2F8A84', say: '명령하고 실험해요' },
  { id: 'market', name: '세상 시장', kinds: ['money', 'society'], color: '#B7712A', say: '사고팔고 옛날로도 가 봐요' },
];
export const kindName = (k) => KINDS.find((x) => x[0] === k)?.[1] || '';
export const zoneOf = (kind) => ZONES.find((z) => z.kinds.includes(kind));
// 여기서 열 수 있는 놀이: ?only=a,b 로 왔으면(선생님이 고른 것) 그것만, 아니면 모두
export function openPlays(search = '') { const q = new URLSearchParams(search).get('only'); if (q == null) return PLAYS; const ids = q.split(',').filter(Boolean); return ids.map((id) => PLAYS.find((a) => a.id === id)).filter(Boolean); }
export const playsIn = (zone, list) => list.filter((a) => zone.kinds.includes(a.kind));
