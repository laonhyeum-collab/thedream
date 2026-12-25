// 🤝 친구랑 한판!: 경주 8가지 · 배틀 3가지 · 아이템 10가지. 이름과 설명, 저장한 값 정리만 해요
export const DUELS = {
  car: { em: '🏎️', nm: '자동차 경주', desc: '부릉부릉! 길을 바꾸며 달려요', race: 1, key: '◀ ▶ 로 길을 바꿔요' },
  sled: { em: '🛷', nm: '눈썰매 경주', desc: '언덕을 쭉 미끄러져 내려가요', race: 1, key: '◀ ▶ 로 미끄러져요. 점프대를 밟으면 빨라져요' },
  run: { em: '🏃', nm: '장애물 달리기', desc: '허들을 폴짝 뛰어넘어요', race: 1, act: '점프', key: '◀ ▶ 로 피하고 점프로 허들을 넘어요' },
  boat: { em: '🚤', nm: '보트 경주', desc: '출렁출렁 물살을 헤쳐요', race: 1, key: '◀ ▶ 로 물살을 이겨 내요' },
  sky: { em: '✈️', nm: '비행기 경주', desc: '하늘에 뜬 고리를 통과해요', race: 1, act: '올라가기', key: '올라가기를 누르면 높이 날아요. 고리를 지나면 빨라져요' },
  stone: { em: '🪵', nm: '징검다리 경주', desc: '물에 빠지지 않게 건너요', race: 1, act: '점프', key: '점프로 물을 건너요. 다리로 가도 돼요' },
  tap: { em: '👟', nm: '다다다 달리기', desc: '왼발 오른발을 빨리 번갈아 눌러요', race: 1, key: '왼발과 오른발을 번갈아 눌러요' },
  freeze: { em: '🌳', nm: '무궁화 꽃이 피었습니다', desc: '술래가 볼 때는 꼼짝 마!', race: 1, act: '달리기', key: '달리기를 누르고 있다가 술래가 돌아보면 손을 떼요' },
  snow: { em: '❄️', nm: '눈싸움 배틀', desc: '눈덩이를 더 많이 맞히면 이겨요', act: '던지기', key: '움직이면서 눈덩이를 던져요' },
  coin: { em: '💰', nm: '모으기 대결', desc: '더 많이 모아요. 부딪치면 떨어뜨려요', act: '돌진', key: '모으고, 돌진으로 친구 것을 떨어뜨려요' },
  push: { em: '🏝️', nm: '밀어내기', desc: '친구를 섬 밖으로 밀어내요', act: '돌진', key: '돌진해서 섬 밖으로 밀어내요' },
};
export const ITEMS = {
  rocket: { em: '🚀', nm: '로켓 신발', desc: '쌩! 빨라져요', kind: '빨라지기' },
  star: { em: '🌟', nm: '반짝 별', desc: '잠깐 아무것도 안 통해요', kind: '빨라지기' },
  banana: { em: '🍌', nm: '바나나 껍질', desc: '뒤에 놓으면 밟은 친구가 빙글', kind: '방해하기' },
  snow: { em: '❄️', nm: '얼음 눈덩이', desc: '앞 친구에게 날아가 얼려요', kind: '방해하기' },
  tornado: { em: '🌀', nm: '회오리', desc: '앞으로 가며 모두 빙글 돌려요', kind: '방해하기' },
  cloud: { em: '🐌', nm: '느림보 구름', desc: '앞선 친구들이 느려져요', kind: '방해하기' },
  gift: { em: '🎁', nm: '깜짝 상자', desc: '진짜 같은 가짜 상자를 놓아요', kind: '방해하기' },
  shield: { em: '🛡️', nm: '방패', desc: '한 번 막아 줘요', kind: '지키기' },
  magnet: { em: '🧲', nm: '자석', desc: '앞 친구 쪽으로 끌려가요', kind: '지키기' },
  swap: { em: '🔄', nm: '자리 바꾸기', desc: '바로 앞 친구와 자리를 바꿔요', kind: '지키기' },
};
export const SELF = ['rocket', 'star'];   // 그림자 경주는 혼자 달려서 빨라지는 아이템만 나와요
export const MIN_ITEMS = 3, MAX_ITEMS = 6;
export const isRace = (g) => !!DUELS[g.duel]?.race;
export const PLAYERS = [{ nm: '노랑', c: '#F2B51C' }, { nm: '빨강', c: '#E0523F' }, { nm: '초록', c: '#3E9B5F' }, { nm: '분홍', c: '#EE7FA0' }];

// 👻 그림자: 0.4초마다 앞으로 간 거리(두 글자)·옆 자리·높이를 글자로. 길이 바뀌면(종목·판 모양·어렵기) 못 써요
const AB = Array.from({ length: 88 }, (_, i) => String.fromCharCode(i < 56 ? 35 + i : 37 + i)).join('');   // 따옴표와 \ 는 빼요
export const GHOST_STEP = 0.4;
export const trackKey = (g) => `${g.duel}-${g.seed}-${g.level}`;
const cl = (v, m) => Math.max(0, Math.min(m, Math.round(v)));
export const packGhost = (pts, W) => pts.map(([z, x, y]) => { const q = cl((z + 10) * 6, 7743); return AB[Math.floor(q / 88)] + AB[q % 88] + AB[cl((x + W) / (2 * W) * 87, 87)] + AB[cl(y * 8, 87)]; }).join('');
export function unpackGhost(s, W) { const o = []; for (let i = 0; i + 3 < s.length; i += 4) { const [a, b, c, d] = [0, 1, 2, 3].map((k) => AB.indexOf(s[i + k])); o.push([(a * 88 + b) / 6 - 10, c / 87 * 2 * W - W, d / 8]); } return o; }
function cleanGhost(q, g) {
  if (!q || typeof q !== 'object' || !isRace(g) || q.k !== trackKey(g) || typeof q.p !== 'string' || q.p.length % 4 || q.p.length < 8 || q.p.length > 1200) return null;
  const t = Number(q.t); if (!(t > 3 && t < 200) || [...q.p].some((c) => !AB.includes(c))) return null;
  return { k: q.k, t: Math.round(t * 100) / 100, p: q.p };
}
export function cleanDuel(d, g) {   // g: 이름·장소처럼 함께 쓰는 값은 parts.js 가 채워요
  if (!Object.prototype.hasOwnProperty.call(DUELS, d.duel)) return null;
  g.duel = d.duel; g.items = [...new Set(Array.isArray(d.items) ? d.items : [])].filter((x) => typeof x === 'string' && Object.prototype.hasOwnProperty.call(ITEMS, x)).slice(0, MAX_ITEMS);
  for (const k of ['rocket', 'banana', 'snow']) if (g.items.length < MIN_ITEMS && !g.items.includes(k)) g.items.push(k);
  const q = cleanGhost(d.ghost, g); if (q) g.ghost = q;
  return g;
}
export function rng(seed) { let q = (seed * 7919 + 17) % 2147483647 || 1; return () => ((q = (q * 16807) % 2147483647) - 1) / 2147483646; }
