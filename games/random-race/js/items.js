// 화면에서 직접 쓰는 아이템 — 무엇을 하는지만(그림은 아래 ART, 단추는 drop-ui.js)
//   itemsOf(race) → 이 게임에서 쓸 수 있는 것 · canUse(race, p) → 지금 받을 수 있는 친구인가 · useItem(race, id, p) → 썼으면 true
import { SKILLS } from './chars.js';
import { useSkill, dropStandings } from './drop.js';
import { CX, CY, LADDER } from './party.js';
const L = '#4A2418', S = (w = 4) => `stroke="${L}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`, TAU = Math.PI * 2;
export const ART = {
  rocket: SKILLS[0][2], giant: SKILLS[2][2], boom: SKILLS[6][2], clock: SKILLS[9][2],
  star: `<path d="M50 6L62 36L95 38L69 59L78 92L50 73L22 92L31 59L5 38L38 36Z" fill="#FFD23D" ${S()}/>`,
  snow: `<circle cx="50" cy="52" r="38" fill="#fff" ${S()}/><path d="M26 44Q34 26 52 24" fill="none" stroke="#BFDDE0" stroke-width="8" stroke-linecap="round"/>`,
  twist: `<path d="M14 18H86M22 34H78M30 50H70M38 66H62M46 82H54" fill="none" stroke="#3E9B8E" stroke-width="11" stroke-linecap="round"/>`,
  floor: `<path d="M10 40L50 20L90 40L50 60Z" fill="#F6C684" ${S()}/><path d="M10 40V62L50 82V60ZM90 40V62L50 82V60Z" fill="#B9783C" ${S()}/>`,
  meteor: `<path d="M96 4L58 30L72 34L50 44Z" fill="#FFC928" ${S()}/><circle cx="38" cy="62" r="30" fill="#8A5238" ${S()}/><circle cx="30" cy="54" r="6" fill="#5A3020"/><circle cx="46" cy="72" r="7" fill="#5A3020"/>`,
  bubble: `<circle cx="50" cy="50" r="42" fill="#BFF3EE" ${S()}/><path d="M24 42Q30 24 46 20" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M38 52L48 62L66 40" fill="none" stroke="#2B8F52" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`,
  wave: `<circle cx="50" cy="50" r="12" fill="${L}"/><circle cx="50" cy="50" r="25" fill="none" stroke="#F0803C" stroke-width="8"/><circle cx="50" cy="50" r="41" fill="none" stroke="#FFC928" stroke-width="8"/>`,
  stir: `<path d="M50 12A38 38 0 1 1 14 58" fill="none" stroke="#F0803C" stroke-width="12" stroke-linecap="round"/><path d="M52 -4L72 14L48 30Z" fill="#F0803C" ${S()}/><circle cx="50" cy="52" r="13" fill="#FFD23D" ${S()}/>`,
  oil: `<path d="M50 6Q80 46 80 64A30 30 0 0 1 20 64Q20 46 50 6Z" fill="#FFC928" ${S()}/><path d="M34 64Q36 78 50 80" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`,
  fan: `<path d="M8 34H62Q78 34 76 20Q72 8 60 14M8 52H82Q98 54 92 70Q84 80 74 70M8 70H46Q60 72 56 86" fill="none" stroke="#3E9B8E" stroke-width="10" stroke-linecap="round"/>`,
  wing: `<path d="M50 74Q12 74 6 26Q26 36 34 34Q46 38 50 52Q54 38 66 34Q74 36 94 26Q88 74 50 74Z" fill="#fff" ${S()}/><path d="M22 46Q30 56 42 58M78 46Q70 56 58 58" fill="none" ${S(3.5)}/>`,
  spring: `<path d="M24 88H76M28 76L72 66L28 56L72 46L28 36" fill="none" stroke="#E2412C" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><rect x="18" y="14" width="64" height="16" rx="8" fill="#FFD23D" ${S()}/>`,
  weight: `<path d="M20 50H80" ${S(12)}/><rect x="6" y="28" width="20" height="44" rx="7" fill="#6E5A4E" ${S()}/><rect x="74" y="28" width="20" height="44" rx="7" fill="#6E5A4E" ${S()}/>`,
  rung: `<path d="M26 8V92M74 8V92" ${S(8)}/><path d="M26 50H74" stroke="#F0803C" stroke-width="12" stroke-linecap="round"/><path d="M50 22V38M42 30H58" stroke="#2B8F52" stroke-width="8" stroke-linecap="round"/>`,
  erase: `<path d="M26 8V92M74 8V92" ${S(8)}/><path d="M34 42L66 62M66 42L34 62" stroke="#E2412C" stroke-width="11" stroke-linecap="round"/>`,
  boxes: `<rect x="6" y="46" width="38" height="40" rx="8" fill="#FFD23D" ${S()}/><rect x="56" y="46" width="38" height="40" rx="8" fill="#8CC95A" ${S()}/><path d="M26 34Q50 6 74 30M74 30L76 14M74 30L58 30" fill="none" ${S(6)}/>`,
};
const fx = (race, k, o) => race.fx?.push({ k, ...o }), live = (race) => race.runners.filter((p) => !p.finished), rnd = (race, a, b) => a + race.rand() * (b - a);
// who: 친구 한 명에게 쓰는 것(아니면 모두에게) · n: 한 판에 몇 번
export const I = (id, name, desc, who, n, run) => ({ id, name, desc, who, n, run });
const skill = (id, name, desc, s, n = 3) => I(id, name, desc, true, n, (r, p) => useSkill(r, p, s));
export const SETS = {
  drop: [skill('rocket', '로켓', '아래로 쌩 내려가요', 0), skill('giant', '왕캡슐', '커져서 모두 밀어내요', 2), skill('boom', '꽝 풍선', '둘레 친구를 튕겨 내요', 6), I('clock', '느림보 시계', '맨 앞 세 친구가 느려져요', false, 2, (r) => { const a = dropStandings(r).filter((p) => !p.finished).slice(0, 3); for (const p of a) { p.slow = 2; fx(r, 'boost', { x: p.x, y: p.y, id: p.id }); } return a.length > 0; })],
  field: [I('star', '부스터 별', '쌩 달려 나가요', true, 3, (r, p) => { p.zoom = 1.6; p.stun = 0; r.events.push({ t: r.t, kind: 'boost', id: p.id }); return true; }), I('snow', '눈뭉치', '맨 앞 친구가 멈칫해요', false, 3, (r) => { const q = [...live(r)].sort((a, b) => b.x - a.x)[0]; if (!q || q.stun > 0) return false; q.stun = 1.1; q.vx = -60; r.events.push({ t: r.t, kind: 'bar', id: q.id }); return true; }), I('twist', '회오리', '자리가 뒤죽박죽 섞여요', false, 2, (r) => { for (const p of live(r)) { p.vx += rnd(r, -140, 260); p.vy += rnd(r, -320, 320); } return true; })],
  kart: [I('star', '부스터 별', '쌩 달려 나가요', true, 3, (r, p) => { p.boost = 1.8; p.stun = 0; r.events.push({ t: r.t, kind: 'boost', id: p.id }); return true; }), I('snow', '눈뭉치', '맨 앞 카트가 빙글 돌아요', false, 3, (r) => { const a = [...live(r)].sort((x, y) => y.prog - x.prog), q = a[0], by = a[1]; if (!by || q.stun > 0) return false; q.stun = 1; r.events.push({ t: r.t, kind: 'snow', id: by.id, target: q.id }); return true; }), I('twist', '회오리', '자리가 뒤죽박죽 섞여요', false, 2, (r) => { for (const p of live(r)) { p.laneT = rnd(r, -60, 60); if (r.rand() < 0.5) p.boost = Math.max(p.boost, 0.7); else p.stun = Math.max(p.stun, 0.25); } return true; })],
  arena: [I('boom', '꽝 풍선', '둘레 친구를 밀어내요', true, 3, (r, p) => { for (const q of live(r)) { const x = q.x - p.x, y = q.y - p.y, l = Math.hypot(x, y); if (q !== p && l < 250) { q.vx += x / (l || 1) * 620; q.vy += y / (l || 1) * 620; } } fx(r, 'boom', { x: p.x, y: p.y }); return true; }), I('floor', '튼튼 바닥', '발밑 바닥이 다시 생겨요', true, 3, (r, p) => { for (const t of r.tiles) if (Math.hypot(t.x - p.x, t.y - p.y) < 92) Object.assign(t, { s: 0, v: 0, w: 0, h: 1, d: r.lim - 58 }); fx(r, 'fix', { x: p.x, y: p.y, id: p.id }); return true; }), I('meteor', '운석', '아무 데나 쾅 떨어져요', false, 2, (r) => { if (r.meteor) return false; const q = r.pick(live(r)); r.meteor = { x: q.x, y: q.y, t: 0.9 }; return true; })],
  hole: [I('rocket', '로켓', '블랙홀에서 멀리 달아나요', true, 3, (r, p) => { p.dv = Math.max(p.dv, 0) + 250; p.boost = 0.9; fx(r, 'dash', { id: p.id, x: p.x, y: p.y }); return true; }), I('bubble', '방울 방패', '3초 동안 끌려가지 않아요', true, 3, (r, p) => { p.safe = 3; fx(r, 'fix', { id: p.id, x: p.x, y: p.y }); return true; }), I('wave', '중력 파도', '모두 확 끌려가거나 밀려나요', false, 2, (r) => { for (const q of live(r)) q.dv += rnd(r, -130, 100); fx(r, 'wave', {}); return true; })],
  claw: [I('stir', '뒤섞기', '캡슐이 와르르 튀어 올라요', false, 3, (r) => { for (const p of live(r)) if (p.id !== r.held && p.y > 430) { p.vy -= rnd(r, 500, 1000); p.vx += rnd(r, -460, 460); } fx(r, 'gust', {}); return true; }), I('oil', '미끌 기름', '집게가 놓치고 다시 골라요', false, 2, (r) => { const c = r.claw; if (!['go', 'down', 'grab', 'up'].includes(c.s)) return false; const q = r.runners.find((p) => p.id === r.aim); r.held = r.aim = 0; c.s = 'mix'; c.t = 0; if (q) { q.vy = 80; fx(r, 'slip', { x: q.x, y: q.y }); } return true; }), I('fan', '선풍기', '캡슐이 한쪽으로 쏠려요', false, 3, (r) => { const s = r.rand() < 0.5 ? -1 : 1; for (const p of live(r)) if (p.id !== r.held) { p.vx += s * rnd(r, 500, 900); p.vy -= rnd(r, 60, 260); } fx(r, 'gust', {}); return true; })],
  cannon: [I('rocket', '로켓', '한 번 더 슝 날아가요', true, 3, (r, p) => { power(r, p, 'rocket'); return true; }), I('wing', '날개', '3초 동안 둥실 떠가요', true, 3, (r, p) => { power(r, p, 'wing'); return true; }), I('spring', '통통 신발', '땅에 닿으면 높이 튀어요', true, 3, (r, p) => { power(r, p, 'spring'); return true; }), I('fan', '뒤바람', '모두 앞으로 밀려가요', false, 2, (r) => { if (!r.runners.some((p) => p.fire && !p.stop)) return false; r.tail = 1.8; fx(r, 'gust', {}); return true; })],
  ladder: [I('rung', '줄 넣기', '그 친구 앞에 줄이 생겨요', true, 3, (r, p) => addRung(r, p)), I('erase', '줄 지우기', '그 친구 앞의 줄이 사라져요', true, 3, (r, p) => { const low = Math.max(...r.runners.map((q) => q.y)) + 6, L2 = r.rungs.filter((q) => q.y > low).sort((a, b) => a.y - b.y), hit = L2.find((q) => q.i === p.c || q.i === p.c - 1) || L2[0]; if (!hit) return false; r.rungs.splice(r.rungs.indexOf(hit), 1); fx(r, 'rub', { x: (hit.i + 0.5) * r.gap, y: hit.y }); return true; }), I('boxes', '칸 섞기', '아래 칸의 내용이 뒤섞여요', false, 2, (r) => { r.mix(r.goals); fx(r, 'boxes', {}); return true; })],
};
// 대포에서 얻는 힘(떠 있는 상자도 같이 써요)
export const POWERS = { rocket: '로켓', wing: '날개', spring: '통통 신발', star: '반짝 별', weight: '무거운 아령' };
export function power(race, p, k) {
  if (k === 'rocket') { p.stop = 0; p.rocket = 0.9; p.vx += 430; p.vy = Math.min(p.vy, 0) - 320; fx(race, 'rocket', { x: p.x, y: p.y }); }
  if (k === 'wing') { if (p.stop || p.y > 690) { p.stop = 0; p.vy = -430; p.vx = Math.max(p.vx, 240); } p.wing = 3; fx(race, 'fix', { x: p.x, y: p.y, id: p.id }); }
  if (k === 'spring') { if (p.stop) { p.stop = 0; p.vy = -200; } p.spring = 2; fx(race, 'fix', { x: p.x, y: p.y, id: p.id }); }
  if (k === 'star') { p.vx += 330; p.vy -= 120; fx(race, 'ring', { x: p.x, y: p.y }); }
  if (k === 'weight') { p.vy += 420; p.vx *= 0.72; fx(race, 'cloud', { x: p.x, y: p.y }); }
}
// 새 줄은 모두가 아직 지나가지 않은 곳에만 넣어요. 그래야 두 친구가 같은 칸에 도착하지 않아요
export function addRung(race, p) {
  const { rungs, runners, gap } = race, n = runners.length, low = Math.max(...runners.map((q) => q.y)) + 34, far = LADDER.bottom - 26; if (race.open) return false;
  const free = (i, y) => i >= 0 && i < n - 1 && !rungs.some((r) => Math.abs(r.y - y) < 11 && Math.abs(r.i - i) < 2);
  for (let y = low; y < far; y += 6) for (const i of race.rand() < 0.5 ? [p.c, p.c - 1] : [p.c - 1, p.c]) if (free(i, y)) { rungs.push({ i, y, h: 1, added: true }); fx(race, 'rung', { x: (i + 0.5) * gap, y }); return true; }
  return false;
}
export const itemsOf = (race) => (race.kind === 'drop' ? (race.skills ? SETS.drop : []) : SETS[race.kind === 'party' ? race.game : race.kind === 'kart' ? 'kart' : 'field']) || [];
export const canUse = (race, p) => !!p && !p.finished && !race.done && (race.game === 'cannon' ? !!p.fire : race.game === 'ladder' ? !p.arrived : race.kind === 'drop' ? p.y / race.end < 0.95 : true);
export function useItem(race, id, p) {
  const it = itemsOf(race).find((q) => q.id === id); if (!it || race.done || race.t < 0.05) return false; if (it.who && !canUse(race, p)) return false; if (race.game === 'ladder' && race.open) return false;
  return !!it.run(race, p);
}
export const artSvg = (id) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 112 112" width="200" height="200">${ART[id]}</svg>`;
export const artUrl = (id) => 'data:image/svg+xml,' + encodeURIComponent(artSvg(id));
