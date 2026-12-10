// 냉장고 셰프 — 화면과 상관없는 계산(테스트로 확인해요)
// AI 연결이 안 될 때 쓰는 예시 레시피 6개도 여기 있어요(1인분 기준 → 인분만큼 곱해요).

export const QUICK = ['밥', '계란', '김치', '양파', '대파', '당근', '감자', '햄', '참치', '치즈', '우유', '식빵', '떡', '어묵', '버섯', '두부', '소시지', '오이'];
export const DISHES = ['김치볶음밥', '계란말이', '떡볶이', '카레라이스', '참치마요 주먹밥', '햄치즈 토스트'];

// 이름 비교용: 띄어쓰기·괄호 설명 빼기
export const norm = (s) => String(s || '').replace(/\(.*?\)/g, '').replace(/\s+/g, '').toLowerCase();
export const same = (a, b) => { const x = norm(a), y = norm(b); return !!x && !!y && (x === y || (Math.min(x.length, y.length) >= 2 && (x.includes(y) || y.includes(x)))); };

// 재료 목록 정리: 쉼표·줄바꿈으로 나누고 겹치는 것 빼기
export function splitItems(text) {
  const out = [];
  for (const t of String(text || '').split(/[,\n、·/]+/)) { const v = t.trim().slice(0, 20); if (v && !out.some((o) => norm(o) === norm(v))) out.push(v); }
  return out;
}

// 레시피 재료에 「있어요/필요해요」를 내 재료 목록으로 다시 맞춰요(AI 표시가 틀려도 바로잡아요)
export function markHave(recipe, have) {
  const ings = (recipe.ingredients || []).map((x) => ({ ...x, have: have.some((h) => same(h, x.name)) }));
  const used = new Set();
  for (const x of ings) for (const h of have) if (same(h, x.name)) used.add(norm(h));
  for (const s of recipe.sauces || []) for (const h of have) if (same(h, s.name)) used.add(norm(h));
  const remove = (recipe.remove || []).filter((r) => have.some((h) => same(h, r.name)));
  const add = (recipe.add || []).filter((a) => a.mine || !have.some((h) => same(h, a.name)));
  // AI가 언급하지 않았는데 안 쓰이는 재료는 「이번 요리엔 안 써요」로 알려요
  const unused = have.filter((h) => !used.has(norm(h)) && !remove.some((r) => same(r.name, h)) && !add.some((a) => same(a.name, h)));
  return { ...recipe, ingredients: ings, remove, add, unused, need: ings.filter((x) => !x.have).length };
}

// ---------- 예시 레시피(1인분) ----------
const S = (name, q, unit) => ({ name, q, unit });
export const SAMPLES = [
  { title: '김치볶음밥', alias: ['김볶', '김치밥'], emoji: '🍳', minutes: 15, level: '쉬워요', intro: '새콤한 김치와 밥을 볶아 계란을 올린 든든한 한 그릇이에요.',
    ingredients: [S('밥', 1, '공기'), S('김치', 80, 'g'), S('계란', 1, '개'), S('양파', 0.25, '개'), S('대파', 5, 'cm')],
    sauces: [S('식용유', 1, '큰술'), S('고추장', 0.5, '큰술'), S('설탕', 0.5, '작은술'), S('참기름', 1, '작은술'), S('김가루', 1, '줌')],
    steps: [
      { text: '김치는 잘게 자르고, 양파는 작게 깍둑썰기, 대파는 송송 썰어요.', adult: true, minutes: 5, tip: '김치는 가위로 자르면 쉬워요.' },
      { text: '팬에 식용유를 두르고 대파를 볶아 파기름을 내요.', adult: true, minutes: 1, tip: '' },
      { text: '양파와 김치를 넣고 김치가 부드러워질 때까지 볶아요.', adult: true, minutes: 3, tip: '' },
      { text: '고추장·설탕을 넣고 밥을 넣어 골고루 섞으며 볶아요.', adult: true, minutes: 3, tip: '밥은 주걱으로 자르듯이 섞어요.' },
      { text: '불을 끄고 참기름을 두른 뒤, 계란 프라이를 올리고 김가루를 뿌려요.', adult: true, minutes: 3, tip: '' },
    ],
    good: ['햄', '참치', '치즈', '소시지', '스팸', '버섯'], bad: [['우유', '김치의 신맛과 섞이면 맛이 어색해요'], ['오이', '볶으면 물이 많이 나와 밥이 질척해져요'], ['식빵', '밥 요리에는 잘 안 어울려요']],
    add: [['치즈', '마지막에 올리면 매운맛이 부드러워져요'], ['참치', '고소한 맛과 단백질이 더해져요']] },
  { title: '계란말이', alias: ['달걀말이'], emoji: '🥚', minutes: 15, level: '보통이에요', intro: '계란을 얇게 부쳐 돌돌 말아 만든 폭신한 반찬이에요.',
    ingredients: [S('계란', 2, '개'), S('당근', 10, 'g'), S('대파', 5, 'cm'), S('양파', 0.1, '개')],
    sauces: [S('소금', 0.25, '작은술'), S('우유', 1, '큰술'), S('식용유', 1, '큰술')],
    steps: [
      { text: '당근·대파·양파를 아주 잘게 다져요.', adult: true, minutes: 4, tip: '' },
      { text: '계란을 풀고 소금·우유·다진 채소를 넣어 섞어요.', adult: false, minutes: 2, tip: '우유를 넣으면 더 부드러워요.' },
      { text: '약한 불로 달군 팬에 식용유를 얇게 펴고 계란물의 1/3을 부어요.', adult: true, minutes: 2, tip: '불이 세면 금방 타요.' },
      { text: '반쯤 익으면 한쪽 끝부터 돌돌 말고, 남은 계란물을 부어 이어 말아요.', adult: true, minutes: 5, tip: '뒤집개 두 개를 쓰면 쉬워요.' },
      { text: '한 김 식힌 뒤 도톰하게 썰어 담아요.', adult: true, minutes: 2, tip: '' },
    ],
    good: ['치즈', '햄', '김', '참치'], bad: [['김치', '계란말이 안에서 물이 생겨 잘 안 말려요'], ['떡', '계란말이와 익는 시간이 달라요'], ['감자', '날감자는 익지 않아요']],
    add: [['치즈', '가운데 넣고 말면 치즈 계란말이가 돼요'], ['김', '계란 위에 한 장 깔고 말면 무늬가 예뻐요']] },
  { title: '떡볶이', alias: ['떡뽁이'], emoji: '🌶️', minutes: 20, level: '쉬워요', intro: '쫄깃한 떡과 어묵을 달콤 매콤한 양념에 졸인 간식이에요.',
    ingredients: [S('떡볶이 떡', 150, 'g'), S('어묵', 1, '장'), S('대파', 10, 'cm'), S('양배추', 30, 'g'), S('물', 1, '컵')],
    sauces: [S('고추장', 1, '큰술'), S('설탕', 1, '큰술'), S('간장', 0.5, '큰술'), S('고춧가루', 0.5, '작은술'), S('다진 마늘', 0.5, '작은술')],
    steps: [
      { text: '떡은 물에 담가 말랑하게 불리고, 어묵·대파·양배추를 먹기 좋게 썰어요.', adult: true, minutes: 5, tip: '' },
      { text: '냄비에 물과 양념을 모두 넣고 잘 풀어요.', adult: false, minutes: 2, tip: '' },
      { text: '양념이 끓으면 떡과 양배추를 넣어요.', adult: true, minutes: 4, tip: '' },
      { text: '어묵과 대파를 넣고 국물이 걸쭉해질 때까지 저으며 졸여요.', adult: true, minutes: 6, tip: '자주 저어야 바닥에 눌어붙지 않아요.' },
    ],
    good: ['계란', '치즈', '소시지', '라면', '양파', '만두'], bad: [['우유', '양념과 섞이면 맛이 흐려져요'], ['식빵', '떡볶이 국물에 넣으면 풀어져요'], ['오이', '익히면 물러지고 맛이 안 어울려요']],
    add: [['삶은 계란', '양념에 굴리면 맛있어요'], ['치즈', '마지막에 올리면 덜 매워요']] },
  { title: '카레라이스', alias: ['카레', '커리'], emoji: '🍛', minutes: 30, level: '보통이에요', intro: '채소와 고기를 부드럽게 끓인 카레를 밥에 얹어 먹어요.',
    ingredients: [S('밥', 1, '공기'), S('감자', 0.5, '개'), S('당근', 0.25, '개'), S('양파', 0.5, '개'), S('돼지고기(카레용)', 50, 'g'), S('물', 1, '컵')],
    sauces: [S('카레 가루', 25, 'g'), S('식용유', 1, '큰술')],
    steps: [
      { text: '감자·당근·양파·고기를 한입 크기로 깍둑 썰어요.', adult: true, minutes: 7, tip: '크기를 비슷하게 하면 같이 익어요.' },
      { text: '냄비에 식용유를 두르고 고기와 양파를 볶아요.', adult: true, minutes: 4, tip: '' },
      { text: '감자·당근을 넣고 물을 부어 채소가 익을 때까지 끓여요.', adult: true, minutes: 12, tip: '젓가락이 쏙 들어가면 다 익었어요.' },
      { text: '불을 약하게 줄이고 카레 가루를 풀어 저으며 걸쭉하게 끓여요.', adult: true, minutes: 5, tip: '' },
      { text: '접시에 밥을 담고 카레를 얹어요.', adult: false, minutes: 1, tip: '' },
    ],
    good: ['버섯', '소시지', '햄', '계란', '치즈', '브로콜리'], bad: [['김치', '카레 맛을 덮어 버려요 — 따로 곁들여 먹어요'], ['떡', '카레 국물에 퍼져서 질척해져요'], ['오이', '익히면 물러져요 — 따로 반찬으로 좋아요']],
    add: [['버섯', '쫄깃한 식감이 좋아요'], ['계란 프라이', '위에 올리면 더 든든해요']] },
  { title: '참치마요 주먹밥', alias: ['주먹밥', '참치주먹밥', '삼각김밥'], emoji: '🍙', minutes: 10, level: '쉬워요', intro: '고소한 참치마요를 밥에 넣어 동글동글 뭉친 주먹밥이에요.',
    ingredients: [S('밥', 1, '공기'), S('참치 통조림', 0.5, '캔'), S('김', 1, '장')],
    sauces: [S('마요네즈', 1, '큰술'), S('참기름', 1, '작은술'), S('소금', 1, '꼬집'), S('깨', 1, '작은술')],
    steps: [
      { text: '참치는 기름을 빼고 마요네즈와 섞어 참치마요를 만들어요.', adult: false, minutes: 2, tip: '통조림 뚜껑은 날카로우니 어른이 열어 주세요.' },
      { text: '따뜻한 밥에 참기름·소금·깨를 넣어 섞어요.', adult: false, minutes: 2, tip: '' },
      { text: '손에 위생장갑을 끼고 밥을 펴서 참치마요를 넣고 동그랗게 뭉쳐요.', adult: false, minutes: 4, tip: '손에 물을 살짝 묻히면 덜 달라붙어요.' },
      { text: '김을 잘라 주먹밥에 둘러 마무리해요.', adult: false, minutes: 2, tip: '' },
    ],
    good: ['김치', '치즈', '오이', '햄', '계란', '단무지'], bad: [['우유', '주먹밥 재료로는 안 어울려요'], ['떡', '밥과 함께 뭉치면 식감이 이상해요'], ['감자', '날것으로는 넣을 수 없어요']],
    add: [['잘게 썬 김치', '새콤해서 느끼한 맛을 잡아 줘요'], ['다진 오이', '아삭한 식감이 더해져요']] },
  { title: '햄치즈 토스트', alias: ['토스트', '샌드위치', '햄치즈샌드위치'], emoji: '🥪', minutes: 10, level: '쉬워요', intro: '식빵 사이에 햄과 치즈, 계란을 넣어 노릇하게 구운 토스트예요.',
    ingredients: [S('식빵', 2, '장'), S('햄', 1, '장'), S('슬라이스 치즈', 1, '장'), S('계란', 1, '개'), S('양배추', 20, 'g')],
    sauces: [S('버터', 1, '작은술'), S('케첩', 1, '큰술'), S('설탕', 0.5, '작은술')],
    steps: [
      { text: '양배추를 가늘게 채 썰어 계란과 섞어요.', adult: true, minutes: 3, tip: '' },
      { text: '팬에 버터를 녹이고 계란물을 식빵 크기로 부쳐요.', adult: true, minutes: 3, tip: '' },
      { text: '같은 팬에 식빵을 앞뒤로 노릇하게 구워요.', adult: true, minutes: 2, tip: '' },
      { text: '식빵 위에 계란·햄·치즈를 올리고 설탕·케첩을 뿌린 뒤 덮어요.', adult: false, minutes: 2, tip: '반으로 자르면 먹기 편해요.' },
    ],
    good: ['오이', '토마토', '양상추', '감자'], bad: [['김치', '빵과는 맛이 잘 안 어울려요'], ['떡', '토스트 재료로는 안 어울려요'], ['어묵', '빵 사이에 넣기엔 어색해요']],
    add: [['토마토', '상큼한 맛이 더해져요'], ['양상추', '아삭해서 식감이 좋아요']] },
];

export function findSample(dish) {
  const d = norm(dish);
  if (!d) return null;
  return SAMPLES.find((s) => norm(s.title) === d || s.alias.some((a) => norm(a) === d))
    || SAMPLES.find((s) => [s.title, ...s.alias].some((a) => same(a, dish))) || null;
}

// 0.25 → 1/4, 1.5 → 1과 1/2
export function fmtQty(q) {
  const whole = Math.floor(q + 1e-9), frac = q - whole;
  const F = [[0.25, '1/4'], [0.5, '1/2'], [0.75, '3/4'], [1 / 3, '1/3'], [2 / 3, '2/3']];
  const f = F.find(([v]) => Math.abs(frac - v) < 0.04);
  if (frac < 0.04) return String(whole);
  if (f) return whole ? `${whole}과 ${f[1]}` : f[1];
  return String(Math.round(q * 10) / 10);
}
const amount = (x, n) => `${fmtQty(x.q * n)}${x.unit === 'g' || x.unit === 'cm' ? '' : ' '}${x.unit}`;

// 예시 레시피 → AI 레시피와 같은 모양
export function sampleRecipe(s, servings, have) {
  const n = Math.max(1, Math.min(6, servings | 0 || 1));
  const remove = s.bad.filter(([b]) => have.some((h) => same(h, b))).map(([name, reason]) => ({ name, reason }));
  const add = s.add.map(([name, reason]) => ({ name, reason }));
  // 레시피에 없지만 잘 어울리는 재료를 가지고 있으면 「넣어도 좋아요」
  for (const g of s.good) if (have.some((h) => same(h, g)) && !s.ingredients.some((x) => same(x.name, g)) && !add.some((a) => same(a.name, g))) add.unshift({ name: g, reason: '가지고 있는 재료예요. 넣으면 더 맛있어요', mine: true });
  return {
    ok: true, title: s.title, intro: s.intro, minutes: s.minutes, level: s.level, servings: n, emoji: s.emoji, sample: true,
    ingredients: s.ingredients.map((x) => ({ name: x.name, amount: amount(x, n), have: false })),
    sauces: s.sauces.map((x) => ({ name: x.name, amount: amount(x, n) })),
    steps: s.steps.map((x) => ({ ...x })), remove, add: add.slice(0, 3),
  };
}
