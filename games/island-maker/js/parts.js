// 🧩 주문서 부품: 아이가 고르는 카드와 게임 정보 정리(화면 없이 계산만 — 시험하기 쉽게)
import { HEROES, FOES, GOODS, cleanDrawing } from './art.js';
import { DUELS, ITEMS, cleanDuel } from './duel/kinds.js';

export const MOVES = {
  walk: { em: '🚶', nm: '사방으로 걷기', key: '방향키로 걸어요', say: '걸어 다니며' },
  jump: { em: '🦘', nm: '걷다가 점프하기', key: '← → 로 걷고 ↑ 로 점프해요(두 번까지)', say: '발판을 뛰어오르며' },
  run: { em: '🏃', nm: '저절로 달리며 점프하기', key: '↑ 로 점프해요(두 번까지)', say: '쌩쌩 달리며' },
  fly: { em: '🎈', nm: '날아오르기', key: '↑ 를 누르고 있으면 올라가요. ← → 로 움직여요', say: '하늘을 날며' },
  drive: { em: '🚗', nm: '자동차 운전하기', key: '방향키 쪽으로 차가 달려요', say: '자동차를 몰며' },
  shoot: { em: '🎯', nm: '옆으로 움직이며 쏘기', key: '← → 로 움직이고 스페이스로 쏴요', say: '쏘면서' },
};
export const GOALS = {
  collect: { em: '💰', nm: '모두 모으기' },
  survive: { em: '⏰', nm: '끝까지 버티기' },
  reach: { em: '🚩', nm: '깃발까지 도착하기' },
  hit: { em: '💥', nm: '모두 맞히기' },
  deliver: { em: '📦', nm: '물건 배달하기' },
  rescue: { em: '🤝', nm: '친구 구해 오기' },
};
export const FOE_ACTS = {
  fall: { em: '⬇️', nm: '위에서 떨어져요', say: '위에서 떨어지는' },
  patrol: { em: '↔️', nm: '왔다 갔다 해요', say: '왔다 갔다 하는' },
  chase: { em: '👀', nm: '나를 쫓아와요', say: '쫓아오는' },
  bounce: { em: '🏀', nm: '튕겨 다녀요', say: '튕겨 다니는' },
  pop: { em: '❗', nm: '갑자기 나타나요', say: '갑자기 나타나는' },
  throw: { em: '🤾', nm: '나한테 던져요', say: '물건을 던지는' },
};
// 어울리지 않는 짝은 고를 수 없어요
const GOALS_OF = { walk: 'collect survive reach hit deliver rescue', jump: 'collect survive reach hit deliver rescue', fly: 'collect survive reach hit deliver rescue', drive: 'collect survive reach hit deliver rescue', run: 'collect survive reach hit', shoot: 'collect survive hit rescue' };
export const goalsOf = (m) => (GOALS_OF[m] || GOALS_OF.walk).split(' ');
export const combos = () => Object.keys(MOVES).flatMap((m) => goalsOf(m).flatMap((g) => Object.keys(FOE_ACTS).map((f) => [m, g, f])));

export const SPECIALS = {
  tap: { em: '👆', nm: '잡아라!', desc: '여기저기 나타나는 것을 눌러요', key: '화면을 눌러 잡아요', role: 'target' },
  pong: { em: '🏓', nm: '탁구', desc: '공을 받아쳐서 이겨요', key: '↑ ↓ 로 라켓을 움직여요', role: 'ball' },
  brick: { em: '🧱', nm: '벽돌 깨기', desc: '공을 튕겨 모두 깨요', key: '← → 로 받침을 움직여요', role: 'brick' },
  snake: { em: '🐍', nm: '꼬리 길게', desc: '모을수록 줄이 길어져요', key: '방향키로 방향을 바꿔요', role: 'good' },
  race: { em: '🏎️', nm: '레이싱', desc: '피하면서 결승선까지 달려요', key: '← → 로 길을 바꿔요', role: 'bad' },
  tag: { em: '👥', nm: '둘이서 술래잡기', desc: '한 화면에서 친구와 둘이 해요', key: '술래는 방향키, 도망은 W A S D', role: 'hero2' },
};
export const PLACES = {
  마을: { em: '🏘️', tip: '걷기 좋은 평평한 길이에요' },
  숲: { em: '🌲', tip: '나무가 길을 막아요' },
  '눈 덮인 산': { em: '🏔️', tip: '바닥이 미끄러워요' },
  운동장: { em: '🏟️', tip: '주인공이 더 빨라요' },
  우주: { em: '🪐', tip: '몸이 둥실둥실 가벼워요' },
  교실: { em: '🏫', tip: '책상 사이로 다녀요' },
};
export const LEVELS = { easy: { em: '🌱', nm: '쉬움' }, normal: { em: '🌼', nm: '보통' }, hard: { em: '🔥', nm: '어려움' } };
export const TWISTS = {
  fast: { em: '⚡', nm: '점점 빨라져요', desc: '시간이 갈수록 방해꾼이 빨라져요' },
  dark: { em: '🌙', nm: '캄캄한 밤', desc: '주인공 둘레만 보여요' },
  tiny: { em: '🐜', nm: '꼬마 주인공', desc: '몸이 작아져서 피하기 쉬워요' },
  giant: { em: '🦖', nm: '거인 주인공', desc: '몸이 커져서 피하기 어려워요' },
  star: { em: '🌟', nm: '반짝 별', desc: '별을 먹으면 잠깐 무적이에요' },
};
export const SEEDS = 6;   // 판 모양 여섯 가지
export const NAME_A = ['번개', '용감한', '배고픈', '씩씩한', '신나는', '졸린', '반짝반짝', '엉뚱한', '전설의', '수상한', '꽁꽁', '말랑말랑'];
export const NAME_B = ['대소동', '대모험', '대작전', '탈출기', '한판 승부', '달리기', '비밀', '축제'];

const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const one = (o, k, d) => (typeof k === 'string' && has(o, k) ? k : d);
// 저장소에서 온 게임도 아는 값만 남겨요. 이상하면 null
export function cleanGame(d) {
  if (!d || typeof d !== 'object' || Array.isArray(d)) return null;
  const g = { ver: 1, kind: ['sp', 'duel'].includes(d.kind) ? d.kind : 'mix' };
  if (g.kind === 'duel') { /* 친구랑 한판: 아래에서 함께 쓰는 값을 채운 뒤 정리해요 */ } else if (g.kind === 'sp') { g.sp = one(SPECIALS, d.sp, null); if (!g.sp) return null; } else {
    g.move = one(MOVES, d.move, null); g.goal = one(GOALS, d.goal, null); g.foe = one(FOE_ACTS, d.foe, null);
    if (!g.move || !g.goal || !g.foe || !goalsOf(g.move).includes(g.goal)) return null;
  }
  g.hero = one(HEROES, d.hero, '남학생');
  const dr = cleanDrawing(d.draw); if (dr) g.draw = dr;
  g.foeArt = FOES.includes(d.foeArt) ? d.foeArt : '불꽃';
  g.good = GOODS.includes(d.good) ? d.good : '동전';
  g.place = one(PLACES, d.place, '마을');
  g.level = one(LEVELS, d.level, 'normal');
  g.twist = g.kind !== 'mix' ? [] : [...new Set(Array.isArray(d.twist) ? d.twist : [])].filter((t) => typeof t === 'string' && has(TWISTS, t)).slice(0, 2);
  if (g.twist.includes('tiny') && g.twist.includes('giant')) g.twist = g.twist.filter((t) => t !== 'giant');
  g.seed = Number.isInteger(d.seed) && d.seed >= 0 && d.seed < SEEDS ? d.seed : 0;
  g.name = String(d.name || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 16);
  return g.kind === 'duel' ? cleanDuel(d, g) : g;
}
export function josa(w, pair) {
  const [a, b] = pair.split('/'), c = String(w).charCodeAt(String(w).length - 1);
  if (c < 0xac00 || c > 0xd7a3) return w + b;
  const f = (c - 0xac00) % 28;
  return w + (f && !(a === '으로' && f === 8) ? a : b);
}
export const heroName = (g) => (g.draw ? '내 주인공' : g.hero);
export function goalSay(g) {
  return { collect: `${josa(g.good, '을/를')} 모두 모아요`, survive: '끝까지 버텨요', reach: '깃발까지 가요', hit: `${josa(g.foeArt, '을/를')} 맞혀요`, deliver: `${josa(g.good, '을/를')} 집에 배달해요`, rescue: '친구들을 구해요' }[g.goal];
}
export function sentence(g) {
  if (g.kind === 'duel') return `${g.place}에서 ${g.items.map((k) => ITEMS[k].nm).slice(0, 3).join(', ')} 같은 아이템으로 겨루는 ${DUELS[g.duel].nm}`;
  if (g.kind === 'sp') return `${g.place}에서 하는 ${SPECIALS[g.sp].nm} 게임`;
  return `${josa(heroName(g), '이/가')} ${FOE_ACTS[g.foe].say} ${josa(g.foeArt, '을/를')} 피해 ${MOVES[g.move].say} ${goalSay(g)}`;
}
export const kindName = (g) => (g.kind === 'duel' ? `친구랑 · ${DUELS[g.duel].nm}` : g.kind === 'sp' ? SPECIALS[g.sp].nm : `${MOVES[g.move].nm} · ${GOALS[g.goal].nm}`);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const any = { move: () => pick(Object.keys(MOVES)), goal: (g) => pick(goalsOf(g.move)), foe: () => pick(Object.keys(FOE_ACTS)), sp: () => pick(Object.keys(SPECIALS)), hero: () => pick(Object.keys(HEROES)), foeArt: () => pick(FOES), good: () => pick(GOODS), place: () => pick(Object.keys(PLACES)), level: () => pick(Object.keys(LEVELS)), name: (g) => `${pick(NAME_A)} ${g.kind === 'duel' ? DUELS[g.duel].nm.split(' ')[0] : g.draw ? '주인공' : g.hero} ${pick(NAME_B)}`.slice(0, 16) };
