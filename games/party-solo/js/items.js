// 배포용에서만 쓰는 새 아이템
import { ART, I, SETS, addRung, power } from '../../random-race/js/items.js';
void power; const L = '#4A2418', S = (w = 4) => `stroke="${L}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
Object.assign(ART, {
  glove: `<path d="M8 78L24 62L16 54L34 38L26 30L40 18" fill="none" stroke="#8A9A94" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/><path d="M40 20Q46 2 66 6Q94 8 94 36Q94 62 70 62Q46 62 40 44Q28 40 40 20Z" fill="#EE5A43" ${S()}/><path d="M54 40Q66 48 80 40" fill="none" ${S()}/>`,
  hookrope: `<path d="M8 20Q40 4 56 30T92 40" fill="none" stroke="#B97F4C" stroke-width="9" stroke-linecap="round"/><path d="M92 40V64Q92 86 72 84Q56 80 62 66" fill="none" stroke="#2FA79B" stroke-width="11" stroke-linecap="round"/>`,
  ice: `<path d="M50 6V94M12 28L88 72M88 28L12 72" stroke="#6CC4D8" stroke-width="11" stroke-linecap="round"/><circle cx="50" cy="50" r="12" fill="#fff" ${S()}/>`,
  candy: `<path d="M28 50L6 32V68ZM72 50L94 32V68Z" fill="#FFD23D" ${S()}/><circle cx="50" cy="50" r="27" fill="#EE5A43" ${S()}/><path d="M36 34Q52 48 42 70M56 26Q72 46 62 72" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`,
  bridge: `<path d="M6 62H94" stroke="#B97F4C" stroke-width="16" stroke-linecap="round"/><path d="M14 62V30M86 62V30M14 34Q50 62 86 34" fill="none" ${S(6)}/><path d="M26 78V90M74 78V90" ${S(6)}/>`,
  saw: `<path d="M8 40L66 20L92 62L76 70L66 62L58 76L46 66L38 80L26 68L20 78Z" fill="#DDE6E2" ${S()}/><path d="M62 18Q84 4 94 26Q98 46 88 56Z" fill="#F0803C" ${S()}/>`,
  swap: `<path d="M10 34H62V16L92 42L62 66V50H10Z" fill="#FFD23D" ${S()}/><path d="M90 66H46V52L14 74L46 96V82H90Z" fill="#58B56B" ${S()}/>`,
});
const live = (r) => r.runners.filter((p) => !p.finished), fx = (r, k, o) => r.fx.push({ k, ...o }), rnd = (r, a, b) => a + r.rand() * (b - a);
SETS.hole = [
  I('glove', '용수철 장갑', '곁의 친구를 블랙홀 쪽으로 툭', true, 3, (r, p) => { const a = live(r).filter((q) => q !== p && Math.hypot(q.x - p.x, q.y - p.y) < 210); p.dv += 60; for (const q of a) q.dv -= 150; fx(r, 'dash', { id: p.id, x: p.x, y: p.y }); return a.length > 0; }),
  I('hookrope', '갈고리 줄', '가장 먼 친구 곁으로 휙', true, 3, (r, p) => { const q = [...live(r)].sort((a, b) => b.d - a.d)[0]; if (!q || q === p) return false; p.d = q.d; p.dv = 30; p.boost = 0.6; fx(r, 'dash', { id: p.id, x: p.x, y: p.y }); return true; }),
  I('candy', '별사탕', '3초 동안 끌려가지 않아요', true, 2, (r, p) => { p.safe = 3; fx(r, 'fix', { id: p.id, x: p.x, y: p.y }); return true; }),
  I('ice', '얼음 별', '모두 잠깐 멀어져요', false, 2, (r) => { for (const q of live(r)) q.dv = rnd(r, 20, 130); fx(r, 'wave', {}); return true; }),
];
const keep = (id) => SETS.ladder.find((i) => i.id === id);
SETS.ladder = [
  I('bridge', '다리 놓기', '그 친구 앞에 다리가 생겨요', true, 3, (r, p) => addRung(r, p)),
  I('saw', '톱질', '그 친구 앞의 다리가 사라져요', true, 3, keep('erase').run),
  I('swap', '자리 바꾸기', '다른 친구와 자리를 바꿔요', true, 2, (r, p) => { const a = r.runners.filter((q) => q !== p && !q.arrived); if (!a.length || p.arrived) return false; const q = r.pick(a); for (const k of ['x', 'y', 'c', 'go', 'path']) [p[k], q[k]] = [q[k], p[k]]; fx(r, 'fix', { id: p.id, x: p.x, y: p.y }); fx(r, 'fix', { id: q.id, x: q.x, y: q.y }); return true; }),
  I('boxes', '상자 섞기', '상자 안이 뒤섞여요', false, 2, keep('boxes').run),
];
