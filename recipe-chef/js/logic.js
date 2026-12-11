// 냉장고 셰프 — 화면과 상관없는 계산(테스트로 확인해요)
import { MORE } from './more.js';
// 미리 넣어 둔 추천 레시피(도시락·토스트·간식·한 그릇)도 여기 있어요(1인분 기준 → 인분만큼 곱해요).

export const QUICK = ['밥', '계란', '김치', '양파', '대파', '당근', '감자', '햄', '참치', '치즈', '우유', '식빵', '떡', '어묵', '버섯', '두부', '소시지', '오이'];


// 이름 비교용: 띄어쓰기·괄호 설명 빼기
export const norm = (s) => String(s || '').replace(/\(.*?\)/g, '').replace(/\s+/g, '').toLowerCase();
// 같은 재료로 보는 이름들(맨 앞이 대표 이름). swap: 레시피 글에서도 내 재료 이름으로 바꿔 써요
export const GROUPS = [
  { swap: false, names: ['계란', '달걀', '계란후라이', '달걀후라이', '계란프라이', '달걀프라이', '삶은계란', '삶은달걀', '계란말이용계란'] },
  { swap: true, names: ['햄', '슬라이스햄', '샌드위치햄', '통조림햄', '스팸', '런천미트', '로스햄'] },
  { swap: true, names: ['식빵', '모닝빵', '바게트', '베이글', '햄버거빵', '핫도그빵', '토르티야', '또띠아', '잡곡식빵', '우유식빵'] },
  { swap: true, names: ['양상추', '로메인', '상추', '청상추', '적상추', '양배추잎'] },
  { swap: true, names: ['슬라이스치즈', '치즈', '체다치즈', '모짜렐라', '모짜렐라치즈', '피자치즈', '스트링치즈'] },
  { swap: true, names: ['대파', '쪽파', '파'] },
  { swap: true, names: ['비엔나소시지', '소시지', '비엔나', '핫도그소시지'] },
  { swap: false, names: ['참치통조림', '참치', '참치캔'] },
  { swap: false, names: ['밥', '쌀밥', '흰밥', '즉석밥', '햇반', '잡곡밥'] },
  { swap: true, names: ['토마토', '방울토마토'] },
  { swap: true, names: ['파프리카', '피망'] },
];
const groupOf = (s) => { const x = norm(s); return GROUPS.find((g) => g.names.some((n) => n === x)) || null; };
export const same = (a, b) => {
  const x = norm(a), y = norm(b);
  if (!x || !y) return false;
  if (x === y) return true;
  const ga = groupOf(a); if (ga && ga === groupOf(b)) return true;
  return Math.min(x.length, y.length) >= 2 && (x.includes(y) || y.includes(x));
};

// 재료 목록 정리: 쉼표·줄바꿈으로 나누고 겹치는 것 빼기
export function splitItems(text) {
  const out = [];
  for (const t of String(text || '').split(/[,\n、·/]+/)) { const v = t.trim().slice(0, 20); if (v && !out.some((o) => norm(o) === norm(v))) out.push(v); }
  return out;
}

// 레시피 재료에 「있어요/필요해요」를 내 재료 목록으로 다시 맞춰요(AI 표시가 틀려도 바로잡아요)
export function markHave(recipe, have) {
  // 내 재료로 바꿀 수 있으면 바꿔요(예: 식빵 → 모닝빵, 햄 → 슬라이스햄)
  let steps = (recipe.steps || []).map((x) => ({ ...x }));
  const ings = (recipe.ingredients || []).map((x) => {
    const mine = have.find((h) => same(h, x.name));
    if (!mine) return { ...x, have: false };
    const g = groupOf(x.name) || groupOf(mine);
    if (norm(mine) !== norm(x.name) && g && g === groupOf(mine) && !norm(x.name).includes(norm(mine))) {
      if (g.swap) steps = steps.map((st) => ({ ...st, text: st.text.split(x.name).join(mine) }));
      return { ...x, name: mine, was: x.name, have: true };
    }
    return { ...x, have: true };
  });
  const used = new Set();
  for (const x of ings) for (const h of have) if (same(h, x.name)) used.add(norm(h));
  for (const s of recipe.sauces || []) for (const h of have) if (same(h, s.name)) used.add(norm(h));
  const remove = (recipe.remove || []).filter((r) => have.some((h) => same(h, r.name)));
  const add = (recipe.add || []).filter((a) => a.mine || !have.some((h) => same(h, a.name)));
  // AI가 언급하지 않았는데 안 쓰이는 재료는 「이번 요리엔 안 써요」로 알려요
  const unused = have.filter((h) => !used.has(norm(h)) && !remove.some((r) => same(r.name, h)) && !add.some((a) => same(a.name, h)));
  return { ...recipe, ingredients: ings, steps, remove, add, unused, need: ings.filter((x) => !x.have).length };
}

// ---------- 예시 레시피(1인분) ----------
const S = (name, q, unit) => ({ name, q, unit });
export const CATS = [['lunch', '🍱 도시락'], ['toast', '🍞 토스트·샌드위치'], ['snack', '🍪 간단 간식'], ['meal', '🍚 한 그릇']];
const BASE = [
  { title: '김치볶음밥', cat: 'meal', alias: ['김볶', '김치밥'], emoji: '🍳', minutes: 15, level: '쉬워요', intro: '새콤한 김치와 밥을 볶아 계란을 올린 든든한 한 그릇이에요.',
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
  { title: '계란말이', cat: 'lunch', alias: ['달걀말이'], emoji: '🥚', minutes: 15, level: '보통이에요', intro: '계란을 얇게 부쳐 돌돌 말아 만든 폭신한 반찬이에요.',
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
  { title: '떡볶이', cat: 'snack', alias: ['떡뽁이'], emoji: '🌶️', minutes: 20, level: '쉬워요', intro: '쫄깃한 떡과 어묵을 달콤 매콤한 양념에 졸인 간식이에요.',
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
  { title: '카레라이스', cat: 'meal', alias: ['카레', '커리'], emoji: '🍛', minutes: 30, level: '보통이에요', intro: '채소와 고기를 부드럽게 끓인 카레를 밥에 얹어 먹어요.',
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
  { title: '참치마요 주먹밥', cat: 'lunch', alias: ['주먹밥', '참치주먹밥', '삼각김밥'], emoji: '🍙', minutes: 10, level: '쉬워요', intro: '고소한 참치마요를 밥에 넣어 동글동글 뭉친 주먹밥이에요.',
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
  { title: '햄치즈 토스트', cat: 'toast', alias: ['토스트', '샌드위치', '햄치즈샌드위치'], emoji: '🥪', minutes: 10, level: '쉬워요', intro: '식빵 사이에 햄과 치즈, 계란을 넣어 노릇하게 구운 토스트예요.',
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
  { title: '꼬마 김밥', cat: 'lunch', alias: ['김밥', '꼬마김밥', '도시락김밥'], emoji: '🍱', minutes: 30, level: '보통이에요', intro: '알록달록 재료를 김과 밥으로 돌돌 만 도시락 단골 메뉴예요.',
    ingredients: [S('밥', 1, '공기'), S('김밥용 김', 2, '장'), S('단무지', 2, '줄'), S('햄', 2, '줄'), S('계란', 1, '개'), S('시금치', 30, 'g'), S('당근', 20, 'g')],
    sauces: [S('참기름', 1, '작은술'), S('소금', 2, '꼬집'), S('깨', 0.5, '작은술'), S('식용유', 0.5, '큰술')],
    steps: [
      { text: '밥에 참기름·소금·깨를 넣고 섞어 한 김 식혀요.', adult: false, minutes: 3, tip: '뜨거운 밥은 김이 쭈글쭈글해져요.' },
      { text: '계란을 부쳐 길게 자르고, 당근은 채 썰어 볶고, 햄도 살짝 구워요.', adult: true, minutes: 8, tip: '' },
      { text: '시금치는 끓는 물에 살짝 데쳐 물기를 짜고 소금·참기름으로 무쳐요.', adult: true, minutes: 5, tip: '' },
      { text: '김을 반으로 잘라 밥을 얇게 펴고, 재료를 올려 끝까지 돌돌 말아요.', adult: false, minutes: 8, tip: '반 장짜리 꼬마 김밥은 작은 손으로도 잘 말려요.' },
      { text: '겉에 참기름을 바르고 한입 크기로 썰어 도시락에 담아요.', adult: true, minutes: 3, tip: '칼에 물을 묻히면 잘 썰려요.' },
    ],
    good: ['참치', '치즈', '오이', '어묵', '맛살', '우엉'], bad: [['우유', '김밥 재료로는 안 어울려요'], ['떡', '밥과 함께 말면 너무 딱딱해져요'], ['식빵', '김밥에는 안 어울려요']],
    add: [['치즈', '햄과 같이 넣으면 고소해요'], ['오이', '시금치 대신 넣으면 아삭해요']] },
  { title: '유부초밥', cat: 'lunch', alias: ['유부밥'], emoji: '🍣', minutes: 15, level: '쉬워요', intro: '달콤한 유부 주머니에 새콤한 밥을 꼭꼭 채운 도시락이에요.',
    ingredients: [S('밥', 1, '공기'), S('조미 유부', 6, '장'), S('당근', 10, 'g')],
    sauces: [S('유부초밥 소스(동봉)', 1, '봉'), S('후리카케(밥 가루)', 1, '큰술')],
    steps: [
      { text: '조미 유부는 손으로 살짝 짜서 국물을 빼요.', adult: false, minutes: 2, tip: '너무 세게 짜면 찢어져요.' },
      { text: '당근을 아주 잘게 다져요.', adult: true, minutes: 3, tip: '' },
      { text: '따뜻한 밥에 소스·후리카케·당근을 넣고 고루 섞어요.', adult: false, minutes: 3, tip: '' },
      { text: '밥을 조금씩 뭉쳐 유부 주머니에 꼭꼭 채워요.', adult: false, minutes: 7, tip: '위생장갑을 끼고 해요.' },
    ],
    good: ['참치', '계란', '햄', '옥수수', '김치'], bad: [['우유', '밥과 섞으면 어색해요'], ['떡', '유부 안에 넣기 어려워요'], ['식빵', '유부초밥 재료가 아니에요']],
    add: [['참치마요', '위에 올리면 참치 유부초밥이 돼요'], ['스크램블 에그', '노란 고명이 예뻐요']] },
  { title: '소시지 야채볶음', cat: 'lunch', alias: ['쏘야', '소시지볶음', '비엔나볶음'], emoji: '🌭', minutes: 15, level: '쉬워요', intro: '케첩 양념에 볶은 소시지와 채소, 도시락 반찬 1등이에요.',
    ingredients: [S('비엔나 소시지', 80, 'g'), S('양파', 0.25, '개'), S('파프리카', 0.25, '개'), S('당근', 15, 'g')],
    sauces: [S('케첩', 1.5, '큰술'), S('올리고당', 0.5, '큰술'), S('간장', 0.5, '작은술'), S('식용유', 1, '작은술')],
    steps: [
      { text: '소시지에 칼집을 내고, 채소는 소시지 크기로 썰어요.', adult: true, minutes: 5, tip: '' },
      { text: '팬에 식용유를 두르고 당근·양파를 먼저 볶아요.', adult: true, minutes: 2, tip: '단단한 채소부터 볶아요.' },
      { text: '소시지와 파프리카를 넣고 볶아요.', adult: true, minutes: 3, tip: '' },
      { text: '케첩·올리고당·간장을 넣고 윤기 나게 볶아요.', adult: true, minutes: 2, tip: '' },
    ],
    good: ['양배추', '버섯', '감자', '떡', '옥수수'], bad: [['우유', '양념과 안 어울려요'], ['김치', '케첩 맛과 부딪혀요'], ['두부', '볶으면 부서져요']],
    add: [['떡', '조금 넣으면 쫄깃해요'], ['옥수수', '톡톡 씹혀서 재미있어요']] },
  { title: '에그마요 샌드위치', cat: 'toast', alias: ['에그샌드위치', '계란샌드위치', '에그마요'], emoji: '🥚', minutes: 20, level: '쉬워요', intro: '부드러운 삶은 계란과 마요네즈를 듬뿍 넣은 샌드위치예요.',
    ingredients: [S('식빵', 2, '장'), S('계란', 2, '개'), S('오이', 20, 'g')],
    sauces: [S('마요네즈', 1.5, '큰술'), S('설탕', 0.5, '작은술'), S('소금', 1, '꼬집'), S('버터', 1, '작은술')],
    steps: [
      { text: '계란을 냄비에 넣고 물을 부어 12분 삶은 뒤 찬물에 식혀요.', adult: true, minutes: 14, tip: '' },
      { text: '껍질을 벗긴 계란을 포크로 으깨요.', adult: false, minutes: 2, tip: '' },
      { text: '오이를 잘게 썰어 계란·마요네즈·설탕·소금과 섞어요.', adult: true, minutes: 2, tip: '' },
      { text: '식빵 한쪽에 버터를 바르고 에그마요를 펴 올린 뒤 덮어 반으로 잘라요.', adult: true, minutes: 2, tip: '' },
    ],
    good: ['햄', '치즈', '양상추', '옥수수', '토마토'], bad: [['김치', '빵과 맛이 안 어울려요'], ['떡', '샌드위치 재료가 아니에요'], ['어묵', '빵 사이에 넣기엔 어색해요']],
    add: [['햄', '한 장 깔면 더 든든해요'], ['옥수수', '달콤하고 톡톡 씹혀요']] },
  { title: '프렌치토스트', cat: 'toast', alias: ['프렌치 토스트', '계란빵토스트'], emoji: '🍞', minutes: 10, level: '쉬워요', intro: '계란물에 적신 식빵을 버터에 노릇하게 구운 달콤한 토스트예요.',
    ingredients: [S('식빵', 2, '장'), S('계란', 1, '개'), S('우유', 0.25, '컵')],
    sauces: [S('설탕', 1, '큰술'), S('버터', 1, '작은술'), S('꿀', 1, '큰술')],
    steps: [
      { text: '계란·우유·설탕 반을 넓은 그릇에 풀어 섞어요.', adult: false, minutes: 2, tip: '' },
      { text: '식빵을 계란물에 앞뒤로 푹 적셔요.', adult: false, minutes: 1, tip: '' },
      { text: '약한 불에 버터를 녹이고 식빵을 앞뒤로 노릇하게 구워요.', adult: true, minutes: 5, tip: '불이 세면 겉만 타요.' },
      { text: '남은 설탕을 솔솔 뿌리고 꿀을 곁들여요.', adult: false, minutes: 1, tip: '' },
    ],
    good: ['바나나', '딸기', '치즈'], bad: [['김치', '달콤한 맛과 안 어울려요'], ['참치', '달콤한 토스트와 안 어울려요'], ['양파', '달콤한 맛을 방해해요']],
    add: [['바나나', '잘라 올리면 디저트 같아요'], ['딸기', '상큼해서 잘 어울려요']] },
  { title: '바나나 팬케이크', cat: 'snack', alias: ['팬케이크', '핫케이크', '바나나핫케이크'], emoji: '🥞', minutes: 15, level: '쉬워요', intro: '으깬 바나나를 넣어 달콤하고 촉촉한 작은 팬케이크예요.',
    ingredients: [S('핫케이크 가루', 50, 'g'), S('바나나', 0.5, '개'), S('계란', 0.5, '개'), S('우유', 0.25, '컵')],
    sauces: [S('식용유', 1, '작은술'), S('꿀', 1, '큰술')],
    steps: [
      { text: '바나나를 포크로 으깨요.', adult: false, minutes: 2, tip: '' },
      { text: '핫케이크 가루·계란·우유·바나나를 넣고 멍울 없이 섞어요.', adult: false, minutes: 3, tip: '' },
      { text: '약한 불 팬에 기름을 얇게 펴고 반죽을 한 국자씩 올려요.', adult: true, minutes: 3, tip: '키친타월로 기름을 펴요.' },
      { text: '윗면에 구멍이 뽕뽕 생기면 뒤집어 1분 더 구워요.', adult: true, minutes: 4, tip: '' },
      { text: '접시에 쌓고 꿀을 뿌려요.', adult: false, minutes: 1, tip: '' },
    ],
    good: ['딸기', '블루베리', '치즈', '요거트'], bad: [['김치', '달콤한 반죽과 안 어울려요'], ['참치', '팬케이크와 안 어울려요'], ['햄', '달콤한 맛과 부딪혀요']],
    add: [['요거트', '곁들이면 상큼해요'], ['딸기', '올리면 예쁘고 맛있어요']] },
  { title: '과일 꼬치', cat: 'snack', alias: ['과일꼬치', '과일 샐러드꼬치'], emoji: '🍓', minutes: 10, level: '쉬워요', intro: '불 없이 만드는 알록달록 과일 꼬치, 요거트에 콕 찍어 먹어요.',
    ingredients: [S('딸기', 3, '개'), S('바나나', 0.5, '개'), S('포도', 6, '알'), S('귤', 1, '개'), S('나무 꼬치', 2, '개')],
    sauces: [S('플레인 요거트', 3, '큰술'), S('꿀', 1, '작은술')],
    steps: [
      { text: '과일을 씻어 물기를 닦아요. 귤은 껍질을 벗겨 한 조각씩 떼요.', adult: false, minutes: 3, tip: '' },
      { text: '바나나와 딸기를 한입 크기로 썰어요.', adult: true, minutes: 2, tip: '빵칼(톱니 없는 칼)로 어른과 함께 썰어요.' },
      { text: '꼬치에 색깔 순서를 정해 과일을 끼워요.', adult: false, minutes: 4, tip: '꼬치 끝이 뾰족하니 조심해요.' },
      { text: '요거트에 꿀을 섞어 찍어 먹는 소스를 만들어요.', adult: false, minutes: 1, tip: '' },
    ],
    good: ['사과', '키위', '블루베리', '방울토마토', '치즈'], bad: [['김치', '과일 꼬치와 안 어울려요'], ['양파', '날양파는 맵고 안 어울려요'], ['참치', '과일과 안 어울려요']],
    add: [['키위', '초록색이 들어가면 더 알록달록해요'], ['치즈', '깍둑 썰어 끼우면 달콤짭짤해요']] },
  { title: '콘치즈', cat: 'snack', alias: ['콘 치즈', '옥수수치즈'], emoji: '🌽', minutes: 10, level: '쉬워요', intro: '달콤한 옥수수에 치즈를 쭉 녹인 고소한 간식이에요.',
    ingredients: [S('옥수수 통조림', 0.5, '캔'), S('모짜렐라 치즈', 30, 'g')],
    sauces: [S('마요네즈', 1, '큰술'), S('설탕', 0.5, '작은술'), S('버터', 1, '작은술')],
    steps: [
      { text: '옥수수를 체에 밭쳐 물기를 빼요.', adult: false, minutes: 2, tip: '통조림 뚜껑은 어른이 열어 주세요.' },
      { text: '옥수수에 마요네즈·설탕을 넣고 섞어요.', adult: false, minutes: 1, tip: '' },
      { text: '팬에 버터를 녹이고 옥수수를 넓게 펴서 볶아요.', adult: true, minutes: 3, tip: '' },
      { text: '치즈를 위에 올리고 뚜껑을 덮어 약한 불에서 녹여요.', adult: true, minutes: 3, tip: '전자레인지 1분 30초도 돼요(어른과 함께).' },
    ],
    good: ['햄', '양파', '파프리카', '베이컨'], bad: [['김치', '달콤한 맛과 부딪혀요'], ['딸기', '치즈와 안 어울려요'], ['떡', '같이 굽기 어려워요']],
    add: [['파프리카', '다져 넣으면 색이 예뻐요'], ['햄', '잘게 썰어 넣으면 든든해요']] },
];
export const SAMPLES = [...BASE, ...MORE];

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
  const add = s.add.map(([name, reason]) => { const m = have.find((h) => same(h, name)); return { name: m || name, reason, mine: !!m }; });
  // 레시피에 없지만 잘 어울리는 재료를 가지고 있으면 「넣어도 좋아요」
  for (const g of s.good) if (have.some((h) => same(h, g)) && !s.ingredients.some((x) => same(x.name, g)) && !add.some((a) => same(a.name, g))) add.unshift({ name: have.find((h) => same(h, g)), reason: '가지고 있는 재료예요. 넣으면 더 맛있어요', mine: true });
  return {
    ok: true, title: s.title, intro: s.intro, minutes: s.minutes, level: s.level, servings: n, emoji: s.emoji, sample: true,
    ingredients: s.ingredients.map((x) => ({ name: x.name, amount: amount(x, n), have: false })),
    sauces: s.sauces.map((x) => ({ name: x.name, amount: amount(x, n) })),
    steps: s.steps.map((x) => ({ ...x })), remove, add: add.slice(0, 3),
  };
}
