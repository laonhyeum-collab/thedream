// 자동 별명 + 픽셀 동물 캐릭터 (이름·사진 없이 「주황 여우 7」처럼)

export const COLORS = {
  orange: { ko: '주황', hex: '#F08A24' }, sky: { ko: '하늘', hex: '#4FA8E8' }, lime: { ko: '연두', hex: '#7CC242' },
  pink: { ko: '분홍', hex: '#F27BA6' }, yellow: { ko: '노랑', hex: '#F5C531' }, purple: { ko: '보라', hex: '#9B72D9' },
  mint: { ko: '민트', hex: '#3CC4B0' }, red: { ko: '빨강', hex: '#E5534B' },
};
export const ANIMALS = {
  fox: { ko: '여우', ear: 'pointy', b: '#F08A3C', w: '#FFF6E8', e: '#FFD2B0' },
  rabbit: { ko: '토끼', ear: 'long', b: '#F4F1EC', w: '#FFFFFF', e: '#F7B6C8' },
  bear: { ko: '곰', ear: 'round', b: '#A8744A', w: '#E8C9A0', e: '#D9A77A' },
  cat: { ko: '고양이', ear: 'pointy', b: '#9AA3AE', w: '#F3F4F6', e: '#F7B6C8' },
  dog: { ko: '강아지', ear: 'round', b: '#D9A66B', w: '#FFF1DC', e: '#9C6B3C' },
  panda: { ko: '판다', ear: 'round', b: '#FFFFFF', w: '#FFFFFF', e: '#2F2F3A', patch: true },
  chick: { ko: '병아리', ear: 'tuft', b: '#FFD84D', w: '#FFE98A', e: '#F2A93B', beak: true },
  penguin: { ko: '펭귄', ear: 'none', b: '#3B4A63', w: '#FFFFFF', e: '#3B4A63', beak: true },
};

const EARS = {
  pointy: ['.o........o.', 'oeo......oeo', 'obbo....obbo'],
  long: ['.oo......oo.', '.oeo....oeo.', '.oeo....oeo.'],
  round: ['............', '.oo......oo.', 'oeeo....oeeo'],
  tuft: ['............', '.....oo.....', '......o.....'],
  none: ['............', '............', '............'],
};
const HEAD = [
  '.oobbbbbboo.',
  'obbbbbbbbbbo',
  'obbkbbbbkbbo',
  'obbkbbbbkbbo',
  'obpbwwwwbpbo',
  'obbbwnnwbbbo',
  '.obbbbbbbbo.',
  '..ssssssss..',
  '..obbbbbbo..',
];
const PANDA_EYES = ['obddbbbbddbo', 'obdkbbbbkdbo'];

export function animalRows(animal) {
  const a = ANIMALS[animal] || ANIMALS.fox;
  const rows = [...EARS[a.ear], ...HEAD];
  if (a.patch) { rows[5] = PANDA_EYES[0]; rows[6] = PANDA_EYES[1]; }
  return rows;
}

// 12×12 칸을 px 크기로 그리기. (cx, bottom) = 발 가운데
export function drawAnimal(ctx, animal, color, cx, bottom, px = 4, bob = 0) {
  const a = ANIMALS[animal] || ANIMALS.fox;
  const scarf = (COLORS[color] || COLORS.orange).hex;
  const pal = { o: '#3A2E2A', b: a.b, w: a.w, e: a.e, k: '#2B2B2B', p: '#FF9CB0', s: scarf, d: '#2F2F3A', n: a.beak ? '#F29A2E' : '#2B2B2B' };
  const rows = animalRows(animal);
  const x0 = Math.round(cx - 6 * px), y0 = Math.round(bottom - 12 * px - bob);
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (pal[ch]) { ctx.fillStyle = pal[ch]; ctx.fillRect(x0 + x * px, y0 + y * px, px, px); } }));
}

// 기기 하나에 별명 하나(세션 동안 유지). rand 를 넣으면 시험용으로 고정
export function makeNick(rand = Math.random) {
  const ck = Object.keys(COLORS), ak = Object.keys(ANIMALS);
  const color = ck[Math.floor(rand() * ck.length)];
  const animal = ak[Math.floor(rand() * ak.length)];
  const num = 1 + Math.floor(rand() * 99);
  return { color, animal, num, nick: `${COLORS[color].ko} ${ANIMALS[animal].ko} ${num}` };
}
export function cleanMe(v) {
  if (!v || !COLORS[v.color] || !ANIMALS[v.animal]) return null;
  const num = Math.max(1, Math.min(99, Math.floor(Number(v.num) || 1)));
  return { color: v.color, animal: v.animal, num, nick: `${COLORS[v.color].ko} ${ANIMALS[v.animal].ko} ${num}` };
}

// 마을용 큰 캐릭터: 방향(앞·뒤·왼·오른)과 걷기 2프레임, 발까지
export function drawAvatar(ctx, animal, color, cx, bottom, px = 5, { dir = 'down', frame = 0, moving = false } = {}) {
  const a = ANIMALS[animal] || ANIMALS.fox;
  const scarf = (COLORS[color] || COLORS.orange).hex;
  const back = dir === 'up';
  const pal = { o: '#3A2E2A', b: a.b, w: back ? a.b : a.w, e: a.e, k: back ? a.b : '#2B2B2B', p: back ? a.b : '#FF9CB0', s: scarf, d: back ? a.b : '#2F2F3A', n: back ? a.b : (a.beak ? '#F29A2E' : '#2B2B2B') };
  const rows = animalRows(animal);
  const bob = moving ? (frame ? px * 0.6 : 0) : 0;
  const shift = dir === 'left' ? -1 : dir === 'right' ? 1 : 0;   // 얼굴을 한 칸 돌려 옆을 보는 느낌
  const x0 = Math.round(cx - 6 * px), y0 = Math.round(bottom - 14 * px - bob);
  rows.forEach((r, y) => [...r].forEach((ch, x) => {
    if (!pal[ch]) return;
    const face = 'kpnwd'.includes(ch) && y > 3;
    const xx = face && shift ? Math.min(10, Math.max(1, x + shift)) : x;
    ctx.fillStyle = pal[ch]; ctx.fillRect(x0 + xx * px, y0 + y * px, px, px);
  }));
  // 발(걷기: 번갈아 앞으로)
  ctx.fillStyle = '#3A2E2A';
  const fy = y0 + 12 * px, l = moving && frame ? px : 0, rgt = moving && !frame ? px : 0;
  ctx.fillRect(x0 + 3 * px, fy - l * 0.4, px * 2, px + l * 0.6);
  ctx.fillRect(x0 + 7 * px, fy - rgt * 0.4, px * 2, px + rgt * 0.6);
}
