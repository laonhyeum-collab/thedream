// 학생이 말한 관심사 → 초등학생에게 알맞은 게임 주제 추천
//
// 지키는 것 (모든 추천에 적용)
//  1. 이미 있는 게임·유명 캐릭터는 그대로 추천하지 않고, 학생이 좋아한 "놀이 방식"만 살린 나만의 주제로 바꿉니다.
//  2. 초등학생에게 알맞지 않은 폭력(죽이기·총·피 등)은 빼고, 구하고·지키고·피하는 평화로운 주제로 바꿉니다.
//  3. 도박·성인·약물 같은 내용은 추천하지 않습니다.
//  4. 모든 추천에는 배움 요소(learn)와 교과 연계(curr: 2022 개정 교육과정의 교과·학년군)가 있습니다.
//     둘 중 하나라도 없는 주제는 보여 주지 않습니다.
//  5. 이름·전화번호·주소·학교 같은 개인정보가 보이면 쓰지 않도록 알려 줍니다.
import { topicById, TOPICS } from './topics.js';

export const norm = (s) => String(s || '').toLowerCase().normalize('NFC').replace(/[\s.,!?~'"“”‘’()[\]{}·…\-_/]+/g, '');
// 띄어쓰기는 한 칸으로 남긴 글 (낱말 경계를 알기 위해)
const spaced = (s) => ` ${String(s || '').toLowerCase().normalize('NFC').replace(/[\s.,!?~'"“”‘’()[\]{}·…\-_/]+/g, ' ').trim()} `;
const esc = (c) => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// 낱말 찾기: 글자 사이 띄어쓰기는 무시("총 쏘기" = "총쏘기")하되, 짧은 낱말(minLen 이하)은 낱말 첫머리에서만 찾음("커피가"≠"피가")
function finder(word, startUpTo) {
  const w = norm(word);
  return new RegExp(`${w.length <= startUpTo ? '\\s' : ''}${[...w].map(esc).join('\\s?')}`, 'g');
}
const found = (sp, word, startUpTo = 2) => finder(word, startUpTo).test(sp);
const cut = (sp, word, startUpTo = 2) => sp.replace(finder(word, startUpTo), ' ');

// ---------- 걸러 낼 말 (띄어쓰기를 지운 뒤 비교) ----------
// 초등학생에게 알맞지 않은 폭력 — 빼고 평화로운 주제로 바꿈
const VIOLENCE = ['죽이', '죽여', '죽인', '죽게', '살인', '살해', '학살', '고문', '처형', '자살', '피범벅', '피가', '피흘', '유혈', '잔인', '고어',
  '총싸움', '총쏘', '총으로', '총을쏘', '총알', '권총', '기관총', '저격', '사격', '칼싸움', '칼로찌', '찌르기', '찔러', '테러', '전쟁', '폭력',
  '때리', '때려', '패싸움', '격투', '주먹싸움', '시체', '납치', '인질', '목베', '목을베', '참수'];
// 학교에서 만들 수 없는 내용 — 추천하지 않음
const BLOCKED = ['19금', '성인용', '야한', '섹시', '도박', '카지노', '베팅', '배팅', '슬롯머신', '포커', '마약', '담배', '술마시', '음주', '현질',
  '과금', '가챠', '확률뽑기', '욕설', '욕하기', '혐오', '왕따', '따돌리'];
// 싸움 느낌 — 추천은 하되 "싸우지 않는 방식"으로
const SOFT = ['싸움', '싸우', '전투', '공격', '무찌르', '물리치', '대결', '배틀', '결투'];
// 무섭거나 징그러운 것(귀신·괴물·좀비 등) — 학생 게임 주제로 쓰지 않음 (대표 지시 2026-11-24)
const HORROR = ['귀신', '유령', '괴물', '좀비', '요괴', '악마', '사탄', '마귀', '저주', '해골', '시체', '강시', '뱀파이어', '흡혈귀', '미라',
  '처녀귀신', '저승사자', '괴담', '공포', '호러', '무서운', '소름', '엽기', '끔찍', '징그러', '크리처', '데몬'];
// 혐오·욕설·차별·놀림 — 쓰지 않음
const HATE = ['혐오', '차별', '비하', '욕설', '욕하기', '시발', '씨발', 'ㅅㅂ', 'ㅆㅂ', '병신', 'ㅂㅅ', '개새', '개새끼', '존나', '졸라', '지랄', '닥쳐',
  '미친놈', '미친년', '찐따', '멍청이', '바보놀리', '놀리기', '왕따', '따돌리', '따돌림', '급식충', '틀딱', '맘충', '한남', '한녀', '장애인놀리', '못생긴사람', '뚱뚱한사람'];
// 정치·이념 — 학생 게임 주제로 쓰지 않음
const POLITICS = ['정치', '정당', '대통령', '국회의원', '여당', '야당', '좌파', '우파', '좌빨', '빨갱이', '수꼴', '일베', '공산주의', '독재', '탄핵',
  '시위', '선동', '북한', '김정은', '김일성', '민주당', '국민의힘', '윤석열', '이재명', '문재인', '박근혜', '트럼프', '푸틴', '히틀러', '나치', '이념', '사이비', '이단'];
// 인터넷 윤리에 어긋나는 것 — 쓰지 않음
const NETETHICS = ['해킹', '해커', '비밀번호훔', '비번훔', '계정훔', '개인정보훔', '몰래카메라', '몰카', '도촬', '악플', '악성댓글', '사이버폭력',
  '보이스피싱', '스미싱', '사기치', '사기꾼', '훔치기', '훔치는', '도둑질', '불법다운', '불법복제', '무단복제', '사칭', '바이러스퍼뜨', '디도스', '신상털'];

// 개인정보 — 학생 앱 어디에도 쓰지 않음
const PRIVACY = [
  { label: '전화번호', re: /(?:01[016789]|0\d{1,2})[-.\s]?\d{3,4}[-.\s]?\d{4}/ },
  { label: '이메일', re: /[\w.+-]+@[\w-]+\.[\w.]+/ },
  { label: '주민등록번호', re: /\d{6}\s?-\s?[1-4]\d{6}/ },
  { label: '학교 이름', re: /[가-힣]{2,}(?:초등학교|초교|중학교|고등학교)/ },
  { label: '주소', re: /[가-힣]+(?:시|도)\s?[가-힣]+(?:구|군)|[가-힣\d]+(?:로|길)\s?\d+(?:-\d+)?(?:\s|$|번)|\d+\s?동\s?\d+\s?호|아파트\s?\d+\s?동/ },
  { label: '학년·반', re: /\d\s?학년\s?\d+\s?반/ },
  { label: '생일', re: /\d{4}\s?년\s?\d{1,2}\s?월\s?\d{1,2}\s?일|생일은/ },
  { label: '진짜 이름', re: /(?:내|제|나의|저의|우리\s?(?:엄마|아빠|형|누나|언니|오빠|동생)(?:의)?)\s?(?:진짜\s?)?이름은/ },
];

// 이미 있는 게임·유명 캐릭터 → 좋아한 점(like)만 살려 바꾼 검색어(q)
const EXISTING = [
  { names: ['마인크래프트', 'minecraft'], label: '마인크래프트', like: '블록으로 세상을 짓는 재미', q: '블록 건축' },
  { names: ['로블록스', 'roblox'], label: '로블록스', like: '직접 만들고 장애물을 넘는 재미', q: '건축 달리기' },
  { names: ['포켓몬', 'pokemon', '피카츄'], label: '포켓몬', like: '생물을 모아 도감을 채우는 재미', q: '몬스터 도감' },
  { names: ['슈퍼마리오', '마리오', 'mario'], label: '마리오', like: '점프하며 달리는 재미', q: '달리기' },
  { names: ['쿠키런', 'cookierun'], label: '쿠키런', like: '달리면서 모으는 재미', q: '쿠키 달리기' },
  { names: ['카트라이더', 'kartrider'], label: '카트라이더', like: '빠르게 달리는 레이싱', q: '자동차 레이싱' },
  { names: ['브롤스타즈', '배틀그라운드', '배그', '포트나이트', 'fortnite', '오버워치', '발로란트', '서든어택', '스타크래프트', '리그오브레전드'],
    label: '대전 게임', like: '친구와 한 팀이 되는 재미', q: '축구 팀' },
  { names: ['메이플스토리', '메이플'], label: '메이플스토리', like: '모험을 떠나는 재미', q: '보물 모험' },
  { names: ['동물의숲', '모여봐요'], label: '동물의 숲', like: '마을을 꾸미고 동물과 지내는 재미', q: '동물 마을 꾸미기' },
  { names: ['어몽어스', 'amongus'], label: '어몽어스', like: '범인을 추리하는 재미', q: '탐정' },
  { names: ['테트리스', 'tetris'], label: '테트리스', like: '블록을 맞추는 재미', q: '도형 블록 퍼즐' },
  { names: ['애니팡', '캔디크러쉬', '캔디크러시'], label: '애니팡', like: '같은 것끼리 맞추는 재미', q: '색 맞추기 버블' },
  { names: ['앵그리버드'], label: '앵그리버드', like: '날리고 맞히는 재미', q: '종이비행기 하늘' },
  { names: ['피파', 'fifa'], label: '피파', like: '축구 경기', q: '축구' },
  { names: ['젤다'], label: '젤다', like: '탐험하며 퍼즐을 푸는 재미', q: '모험 퍼즐' },
  { names: ['좀비고'], label: '좀비고', like: '학교에서 벌어지는 모험', q: '학교 탐정' },
  { names: ['해리포터'], label: '해리 포터', like: '마법 학교', q: '마법' },
  { names: ['아이언맨', '헬로카봇', '카봇', '또봇', '터닝메카드'], label: '로봇 캐릭터', like: '멋진 로봇', q: '로봇' },
  { names: ['스파이더맨', '마블', '어벤져스', '배트맨'], label: '영웅 캐릭터', like: '사람들을 구하는 영웅', q: '소방관 구조' },
  { names: ['겨울왕국', '엘사', '디즈니'], label: '겨울왕국', like: '눈과 얼음의 왕국', q: '공주 눈 겨울' },
  { names: ['아기상어', '핑크퐁'], label: '아기상어', like: '바다 친구들', q: '바다' },
  { names: ['뽀로로'], label: '뽀로로', like: '귀여운 동물 친구들', q: '펭귄 동물' },
  { names: ['신비아파트'], label: '신비아파트', like: '신기한 이야기', q: '옛이야기 상상친구' },
  { names: ['티니핑', '캐치티니핑'], label: '티니핑', like: '마법 요정', q: '마법 요정' },
  { names: ['짱구'], label: '짱구', like: '학교와 친구 이야기', q: '학교 친구' },
  { names: ['도라에몽'], label: '도라에몽', like: '신기한 발명품', q: '로봇 과학 발명' },
  { names: ['소닉', 'sonic'], label: '소닉', like: '아주 빠르게 달리는 재미', q: '달리기' },
  { names: ['커비', 'kirby'], label: '커비', like: '말랑한 캐릭터', q: '상상친구 슬라임' },
  { names: ['헬로키티', '산리오', '카카오프렌즈'], label: '캐릭터 상품', like: '귀여운 캐릭터 꾸미기', q: '패션 꾸미기' },
  { names: ['레고', 'lego'], label: '레고', like: '블록 쌓기', q: '블록 건축' },
];

// ---------- 관심사별 추천 (모두 나만의 주제 + 배움 요소) ----------
// recs: [바탕이 되는 기본 게임 방식(topics.js), 이모지, 주제 이름, 한 줄 소개, 배움 요소, 교과 연계(2022 개정 교육과정 교과·학년군)]
const TH = (id, label, emoji, kw, hero, place, recs) => ({ id, label, emoji, kw, hero, place, recs });
export const THEMES = [
  TH('dino', '공룡', '🦖', ['공룡', '티라노', '트리케라톱스', '브라키오', '화석', '쥬라기', '익룡'], '아기 티라노', '화산이 보이는 공룡 섬', [
    ['treasure-island', '🦴', '공룡 화석 발굴대', '섬 곳곳에 묻힌 화석 조각을 찾아 공룡 뼈대를 완성해요', '공룡의 몸 구조와 이름', '과학 3~4학년'],
    ['pet-care', '🥚', '아기 공룡 키우기', '알에서 깬 아기 공룡에게 알맞은 먹이를 골라 줘요', '초식·육식 공룡 구별하기', '과학 3~4학년'],
    ['memory-cards', '🦕', '공룡 짝꿍 카드', '공룡 그림과 이름 카드를 짝 맞춰요', '공룡 이름과 특징 기억하기', '과학 3~4학년'],
  ]),
  TH('space', '우주', '🚀', ['우주', '행성', '로켓', '우주선', '화성', '외계인', '은하', '태양계', '별자리', '달나라'], '우주 비행사 고양이', '행성이 떠 있는 우주', [
    ['space-explorer', '🪐', '행성 순서 탐험대', '태양에서 가까운 순서대로 행성을 방문해요', '태양계 행성 순서', '과학 5~6학년'],
    ['maze-escape', '✨', '별자리 길 찾기', '별을 이어 별자리를 완성하며 길을 찾아요', '별자리 모양 알기', '과학 5~6학년'],
    ['little-chef', '👽', '외계인 우주 식당', '외계인 손님 주문 개수대로 우주 음식을 만들어요', '덧셈으로 재료 개수 맞추기', '수학 1~2학년'],
  ]),
  TH('sea', '바다', '🌊', ['바다', '물고기', '고래', '상어', '돌고래', '해파리', '문어', '산호', '바닷속', '거북', '수족관'], '꼬마 잠수부', '산호초가 있는 바닷속', [
    ['fishing-king', '🐠', '바다 생물 도감 만들기', '바닷속 생물을 찾아 도감을 채워요', '바다 생물의 특징', '과학 3~4학년'],
    ['fruit-bomb', '🥤', '바다 쓰레기 청소부', '떠다니는 쓰레기는 줍고 바다 생물은 피해요', '해양 오염과 분리배출', '과학 5~6학년'],
    ['maze-escape', '🐢', '아기 거북 바다로 가기', '알에서 깬 아기 거북이 바다까지 안전하게 가요', '바다거북의 한살이', '과학 3~4학년'],
  ]),
  TH('animal', '동물', '🐾', ['동물', '강아지', '고양이', '토끼', '햄스터', '사자', '판다', '펭귄', '동물원', '반려', '여우', '곰'], '귀여운 아기 판다', '숲속 동물 마을', [
    ['pet-care', '🐶', '반려동물 돌봄 일기', '밥·산책·목욕으로 반려동물을 행복하게 돌봐요', '반려동물을 책임 있게 돌보는 법', '도덕 3~4학년'],
    ['animal-cafe', '🐼', '동물원 먹이 주기', '동물마다 좋아하는 먹이를 알맞게 줘요', '동물의 먹이와 사는 곳', '과학 3~4학년'],
    ['memory-cards', '🐾', '발자국 주인 찾기', '발자국을 보고 어떤 동물인지 맞혀요', '동물의 생김새와 특징 관찰하기', '과학 3~4학년'],
  ]),
  TH('bug', '곤충', '🦋', ['곤충', '벌레', '나비', '개미', '꿀벌', '사슴벌레', '장수풍뎅이', '무당벌레', '잠자리', '거미', '애벌레'], '꼬마 곤충 박사', '꽃이 핀 풀밭', [
    ['fishing-king', '🦋', '곤충 채집 도감', '잠자리채로 곤충을 살짝 잡아 관찰하고 놓아줘요', '곤충의 몸(머리·가슴·배) 구조', '과학 3~4학년'],
    ['pet-care', '🐛', '애벌레가 나비가 되기까지', '애벌레를 돌보며 번데기와 나비가 되는 과정을 지켜봐요', '곤충의 한살이', '과학 3~4학년'],
    ['maze-escape', '🐜', '개미굴 탐험', '개미굴 속 방을 찾아 먹이를 옮겨요', '개미의 협동과 사회생활', '과학 3~4학년'],
  ]),
  TH('plant', '식물', '🌱', ['식물', '꽃', '나무', '정원', '씨앗', '텃밭', '농장', '채소', '과일', '농사', '화분'], '밀짚모자 꼬마 농부', '햇살 가득한 텃밭', [
    ['pet-care', '🌱', '씨앗 키우기 대작전', '물·햇빛·흙을 알맞게 주며 씨앗을 키워요', '식물이 자라는 조건', '과학 3~4학년'],
    ['theme-park', '🌻', '나만의 꽃 정원', '코인으로 꽃을 심고 정원을 가꿔요', '계절별 꽃 알기와 돈 계산', '슬기로운 생활 1~2학년'],
    ['fruit-bomb', '🍅', '텃밭 수확왕', '잘 익은 채소와 과일만 골라 수확해요', '채소·과일의 제철 알기', '실과 5~6학년'],
  ]),
  TH('food', '요리', '🍳', ['요리', '음식', '빵', '케이크', '피자', '떡볶이', '김밥', '디저트', '과자', '쿠키', '아이스크림', '식당', '레스토랑', '베이커리', '햄버거'], '꼬마 셰프', '알록달록 주방', [
    ['little-chef', '🍕', '피자 분수 요리사', '주문대로 피자를 1/2, 1/4로 나눠 토핑을 올려요', '똑같이 나누기와 분수', '수학 3~4학년'],
    ['animal-cafe', '🍱', '건강 도시락 가게', '영양소를 골고루 담아 손님 도시락을 만들어요', '골고루 먹기와 5대 영양소', '실과 5~6학년'],
    ['magic-shop', '🍪', '쿠키 레시피 연구소', '재료 비율을 맞춰 새로운 쿠키를 만들어요', '비율과 측정', '수학 5~6학년'],
  ]),
  TH('sports', '운동', '⚽', ['축구', '야구', '농구', '운동', '스포츠', '올림픽', '태권도', '줄넘기', '수영', '배드민턴', '피구', '체육'], '운동화 신은 꼬마 선수', '넓은 운동장', [
    ['penguin-race', '🏃', '꼬마 올림픽 달리기', '장애물을 넘으며 달리고 기록을 비교해요', '달리기 기록 재고 비교하기', '체육 3~4학년'],
    ['fruit-bomb', '🧤', '수학 골키퍼', '날아오는 공 중 정답 숫자가 적힌 공만 막아요', '빠른 덧셈·뺄셈', '수학 1~2학년'],
    ['memory-cards', '🏅', '운동 규칙 퀴즈 카드', '운동 종목과 규칙 카드를 짝 맞춰요', '스포츠 규칙과 페어플레이', '체육 3~4학년'],
  ]),
  TH('vehicle', '탈것', '🚗', ['자동차', '기차', '버스', '비행기', '트럭', '소방차', '경찰차', '지하철', '오토바이', '헬리콥터', '레이싱'], '빨간 꼬마 자동차', '신호등이 있는 도시', [
    ['maze-escape', '🚦', '교통 안전 운전사', '신호등과 표지판을 지키며 목적지까지 가요', '교통안전 규칙', '바른 생활 1~2학년'],
    ['penguin-race', '🚂', '시간 맞춰 달리는 기차', '정해진 시각에 역에 도착하도록 속도를 조절해요', '시계를 보고 시각 읽기', '수학 1~2학년'],
    ['theme-park', '🚌', '우리 동네 버스 노선', '정류장을 이어 동네 사람들을 태워요', '지도 보기와 계획 세우기', '사회 3~4학년'],
  ]),
  TH('robot', '로봇', '🤖', ['로봇', '코딩', '컴퓨터', '기계', '인공지능', '드론', '발명'], '동그란 눈의 꼬마 로봇', '반짝이는 로봇 공장', [
    ['maze-escape', '🤖', '명령어로 로봇 길 찾기', '화살표 명령을 순서대로 넣어 로봇을 움직여요', '순서와 알고리즘', '실과 5~6학년'],
    ['monster-lab', '🔧', '로봇 조립 연구소', '부품을 조합해 미션에 맞는 로봇을 만들어요', '로봇 부품의 쓰임 알기', '실과 5~6학년'],
    ['escape-room', '💡', '로봇 공장 비밀번호', '숫자 규칙을 찾아 공장 문을 열어요', '규칙 찾기와 패턴', '수학 3~4학년'],
  ]),
  TH('magic', '마법', '🔮', ['마법', '마법사', '마녀', '요정', '유니콘', '드래곤', '판타지', '물약', '마법주문'], '별무늬 망토 꼬마 마법사', '구름 위 마법 학교', [
    ['magic-shop', '🧪', '마법 물약 실험실', '색 재료를 섞어 새로운 물약 색을 만들어요', '색 섞기와 혼합', '미술 3~4학년'],
    ['escape-room', '📜', '마법 주문 암호 풀기', '흩어진 글자를 모아 주문 낱말을 완성해요', '낱말 만들기', '국어 1~2학년'],
    ['pet-care', '🐉', '아기 용 키우기', '아기 용의 생활 습관을 바르게 길러요', '바른 생활 습관 기르기', '바른 생활 1~2학년'],
  ]),
  TH('royal', '왕국', '👑', ['공주', '왕자', '왕국', '궁전', '성안', '기사', '여왕', '임금'], '꼬마 왕자와 공주', '무지개 성', [
    ['fashion-designer', '👗', '왕국 의상실', '계절 축제에 어울리는 옷을 골라 입혀요', '계절에 맞는 옷차림과 색 조합', '슬기로운 생활 1~2학년'],
    ['escape-room', '🏰', '성의 비밀 열쇠', '성 안의 퍼즐을 풀어 열쇠를 찾아요', '논리 퍼즐 풀기', '수학 3~4학년'],
    ['room-decor', '🛏️', '왕국 방 꾸미기', '정해진 코인 안에서 가구를 골라 방을 꾸며요', '예산 안에서 덧셈', '수학 1~2학년'],
  ]),
  TH('mystery', '탐정', '🕵️', ['탐정', '추리', '수수께끼', '미스터리', '범인', '단서', '비밀', '사건', '경찰'], '돋보기 든 꼬마 탐정', '안개 낀 작은 마을', [
    ['detective-case', '🍰', '사라진 간식 사건', '단서를 모아 누가 간식을 가져갔는지 추리해요', '단서로 논리적 추론하기', '국어 5~6학년'],
    ['escape-room', '🔐', '숫자 암호 금고', '숫자 규칙을 찾아 금고를 열어요', '수 규칙 찾기', '수학 3~4학년'],
    ['memory-cards', '👣', '목격자 기억력 테스트', '잠깐 본 장면을 기억해 다른 점을 찾아요', '관찰하고 다른 점 찾기', '과학 3~4학년'],
  ]),
  TH('music', '음악', '🎵', ['음악', '노래', '피아노', '악기', '리듬', '드럼', '기타', '춤', '댄스', '가수', '콘서트', '아이돌'], '헤드폰 쓴 꼬마 음악가', '조명이 빛나는 무대', [
    ['monster-catch', '🥁', '리듬 박자 맞추기', '박자에 맞춰 북이 빛날 때 눌러요', '박자와 리듬', '음악 3~4학년'],
    ['memory-cards', '🎹', '악기 소리 짝 맞추기', '악기 그림과 소리를 짝 맞춰요', '악기 소리 구별하기', '음악 3~4학년'],
    ['theme-park', '🎤', '우리 반 콘서트 준비', '무대·조명·의자를 준비해 공연을 열어요', '돈 계산과 계획 세우기', '수학 3~4학년'],
  ]),
  TH('art', '미술', '🎨', ['그림', '미술', '색칠', '그리기', '색깔', '화가', '공작', '디자인', '물감'], '베레모 쓴 꼬마 화가', '물감이 가득한 미술실', [
    ['bubble-pop', '🎨', '색 섞기 버블', '두 색 버블을 합쳐 새 색을 만들어요', '삼원색과 색 섞기', '미술 3~4학년'],
    ['room-decor', '🖼️', '나만의 미술관', '작품을 골라 전시실에 보기 좋게 걸어요', '미술 작품 감상하기', '미술 5~6학년'],
    ['memory-cards', '🔺', '도형 그림 짝꿍', '도형 그림과 이름 카드를 짝 맞춰요', '평면도형 이름', '수학 1~2학년'],
  ]),
  TH('fashion', '패션', '👒', ['옷', '패션', '액세서리', '신발', '모자', '코디', '스타일', '옷입히기'], '반짝이 머리띠 모델', '패션쇼 무대', [
    ['fashion-designer', '🧥', '날씨 맞춤 옷 입히기', '오늘 날씨에 알맞은 옷을 골라 입혀요', '날씨에 맞는 옷차림', '슬기로운 생활 1~2학년'],
    ['animal-cafe', '🛍️', '옷가게 사장님', '손님이 고른 옷값을 계산하고 거스름돈을 줘요', '거스름돈 계산', '수학 1~2학년'],
    ['monster-lab', '🧵', '업사이클 옷 공방', '헌 옷을 조합해 새 옷으로 다시 만들어요', '재활용과 환경', '실과 5~6학년'],
  ]),
  TH('weather', '날씨', '🌈', ['날씨', '무지개', '계절', '봄', '여름', '가을', '겨울', '구름', '태풍', '번개', '눈사람'], '우산 든 꼬마 기상캐스터', '하늘 마을', [
    ['fruit-bomb', '☂️', '오늘의 날씨 카드 받기', '떨어지는 날씨 카드 중 오늘 날씨만 받아요', '날씨 기호 알기', '과학 5~6학년'],
    ['fashion-designer', '🍂', '계절 옷장 정리', '계절별로 옷을 나눠 옷장에 정리해요', '계절의 특징', '슬기로운 생활 1~2학년'],
    ['pet-care', '☃️', '눈사람 지키기', '온도를 보고 눈사람이 녹지 않게 그늘을 만들어요', '온도와 물의 상태 변화', '과학 3~4학년'],
  ]),
  TH('eco', '환경', '🌍', ['환경', '지구', '쓰레기', '재활용', '분리수거', '분리배출', '기후', '북극곰', '에너지', '플라스틱'], '초록 망토 지구 지킴이', '깨끗해지는 마을', [
    ['fruit-bomb', '♻️', '분리배출 챔피언', '떨어지는 쓰레기를 알맞은 통에 넣어요', '분리배출 방법', '사회 3~4학년'],
    ['theme-park', '🌳', '초록 마을 만들기', '나무와 태양광을 설치해 마을 공기를 맑게 해요', '에너지 절약과 신재생 에너지', '과학 5~6학년'],
    ['jungle-survival', '🐻‍❄️', '북극곰의 얼음 지키기', '에너지를 아껴 녹는 얼음을 지켜요', '기후 변화와 에너지 절약', '과학 5~6학년'],
  ]),
  TH('history', '역사', '🏯', ['역사', '조선', '세종대왕', '한글', '고구려', '신라', '백제', '전통', '한복', '민속', '문화재', '독도', '명절'], '한복 입은 꼬마 선비', '기와집 마을', [
    ['treasure-island', '🏺', '문화재 보물 찾기', '지도를 보고 숨은 우리 문화재를 찾아요', '우리 문화재 알기', '사회 5~6학년'],
    ['escape-room', '📜', '한글 암호 풀기', '자음과 모음을 조합해 암호 낱말을 만들어요', '자음·모음 조합', '국어 1~2학년'],
    ['memory-cards', '🪁', '전통 놀이 짝 맞추기', '전통 놀이 그림과 이름을 짝 맞춰요', '우리 명절과 전통 놀이', '즐거운 생활 1~2학년'],
  ]),
  TH('math', '수학', '🔢', ['수학', '숫자', '계산', '더하기', '덧셈', '뺄셈', '곱셈', '구구단', '나눗셈', '도형', '분수', '시계'], '숫자 모자 쓴 꼬마 수학자', '숫자 나라', [
    ['bubble-pop', '🔟', '더해서 10 버블', '더해서 10이 되는 버블을 골라 터뜨려요', '더해서 10 만들기', '수학 1~2학년'],
    ['monster-catch', '✖️', '구구단 몬스터 잡기', '정답이 적힌 몬스터만 재빨리 눌러요', '곱셈구구 익히기', '수학 1~2학년'],
    ['escape-room', '🕐', '시계탑 시간 퍼즐', '시계 바늘을 맞춰 시계탑 문을 열어요', '시곗바늘로 시각 나타내기', '수학 1~2학년'],
  ]),
  TH('words', '낱말', '🔤', ['영어', '단어', '알파벳', '낱말', '받아쓰기', '책', '독서', '동화', '이야기'], '책 읽는 꼬마 부엉이', '조용한 도서관', [
    ['fruit-bomb', '🔤', '알파벳 단어 받기', '떨어지는 알파벳을 순서대로 받아 단어를 만들어요', '영어 단어 철자', '영어 3~4학년'],
    ['memory-cards', '📚', '낱말 그림 짝꿍', '그림과 낱말 카드를 짝 맞춰요', '낱말 뜻 알기', '국어 1~2학년'],
    ['treasure-island', '📖', '동화 속 보물 지도', '이야기 순서대로 장소를 찾아가요', '이야기 순서 정리하기', '국어 3~4학년'],
  ]),
  TH('science', '과학', '🔬', ['과학', '실험', '화산', '자석', '전기', '얼음', '인체', '과학자'], '흰 가운 꼬마 과학자', '반짝이는 실험실', [
    ['magic-shop', '⚗️', '꼬마 과학 실험실', '재료를 섞어 녹이고 굳히며 변화를 관찰해요', '물질의 성질과 변화', '과학 3~4학년'],
    ['maze-escape', '🧲', '자석 미로', 'N극과 S극을 바꿔 가며 쇠구슬을 출구로 보내요', '자석의 성질', '과학 3~4학년'],
    ['space-explorer', '🫁', '우리 몸속 여행', '작은 탐험선을 타고 몸속 기관을 찾아가요', '우리 몸의 기관', '과학 5~6학년'],
  ]),
  TH('job', '직업', '🧑‍🚒', ['직업', '꿈', '의사', '소방관', '경찰관', '요리사', '수의사', '간호사', '우주비행사', '선생님', '구조', '영웅'], '꿈꾸는 꼬마', '직업 체험 마을', [
    ['animal-cafe', '🏥', '동물 병원 수의사', '아픈 동물 친구의 증상을 보고 알맞게 치료해요', '동물 기르기와 돌보기', '실과 5~6학년'],
    ['maze-escape', '🚒', '꼬마 소방관 출동', '불이 난 곳까지 안전한 길로 출동해요', '화재 안전 수칙', '바른 생활 1~2학년'],
    ['memory-cards', '🩺', '직업 도구 짝꿍', '직업과 그 직업이 쓰는 도구를 짝 맞춰요', '여러 직업과 하는 일(진로)', '실과 5~6학년'],
  ]),
  TH('build', '건축', '🧱', ['블록', '건축', '집짓기', '빌딩', '도시', '마을', '다리', '쌓기'], '안전모 쓴 꼬마 건축가', '빈 땅이 있는 마을', [
    ['room-decor', '🧱', '블록 마을 건축가', '블록을 쌓아 집과 마을을 지어요', '도형과 넓이', '수학 5~6학년'],
    ['theme-park', '🏙️', '우리 동네 도시 계획', '학교·병원·공원을 알맞은 곳에 배치해요', '공공시설과 지도', '사회 3~4학년'],
    ['escape-room', '🌉', '튼튼한 다리 만들기', '재료를 골라 무게를 버티는 다리를 만들어요', '구조와 균형', '과학 3~4학년'],
  ]),
  TH('monster', '상상 친구', '🫧', ['상상친구', '상상', '슬라임', '말랑이', '도깨비', '몬스터'], '말랑말랑 꼬마 슬라임', '알록달록 버섯 숲', [
    ['monster-lab', '🫧', '상상 친구 만들기', '몸의 부분을 조합해 나만의 상상 친구를 만들어요', '특징에 따라 분류하기', '과학 3~4학년'],
    ['pet-care', '☁️', '꼬마 구름 마음 돌보기', '꼬마 구름의 기분을 알아채고 위로해 줘요', '다른 사람의 마음 알아주기', '도덕 3~4학년'],
    ['escape-room', '📜', '옛이야기 수수께끼', '옛이야기 속 수수께끼를 풀어 길을 열어요', '전래 동화와 수수께끼', '국어 1~2학년'],
  ]),
  TH('adventure', '모험', '🗺️', ['보물', '해적', '모험', '탐험', '정글', '동굴', '지도', '캠핑', '숲'], '모자 쓴 꼬마 탐험가', '야자수 섬', [
    ['treasure-island', '🧭', '보물 지도 방향 찾기', '동서남북 힌트를 따라 보물을 찾아요', '방향과 지도 읽기', '사회 3~4학년'],
    ['jungle-survival', '🏕️', '숲속 캠핑 생존', '안전 수칙을 지키며 하룻밤 캠핑을 해요', '야외 활동 안전 수칙', '체육 3~4학년'],
    ['maze-escape', '🔦', '동굴 탈출 미로', '손전등을 아껴 쓰며 동굴 출구를 찾아요', '위치와 방향 나타내기', '수학 3~4학년'],
  ]),
  TH('sky', '하늘', '🎈', ['하늘', '날기', '날다', '새들', '철새', '참새', '풍선', '열기구', '낙하산', '종이비행기', '비행'], '날개 단 꼬마 조종사', '구름 위 하늘', [
    ['space-explorer', '🎈', '열기구 세계 여행', '나라를 방문해 그 나라의 상징을 모아요', '세계 여러 나라의 문화', '사회 5~6학년'],
    ['maze-escape', '🕊️', '철새 길잡이', '계절에 따라 철새를 따뜻한 곳으로 안내해요', '철새와 계절', '과학 3~4학년'],
    ['penguin-race', '🛩️', '종이비행기 멀리 날리기', '바람 방향을 보고 종이비행기를 멀리 날려요', '바람과 물체의 움직임', '과학 3~4학년'],
  ]),
  TH('school', '학교', '🏫', ['학교', '친구', '교실', '우정', '급식', '운동회'], '책가방 멘 꼬마', '우리 학교', [
    ['detective-case', '🎒', '학교 분실물 찾기', '단서를 보고 잃어버린 물건의 주인을 찾아요', '우리 학교의 장소와 물건', '슬기로운 생활 1~2학년'],
    ['little-chef', '🍚', '급식실 영양사', '골고루 담긴 식판을 만들어 친구들에게 줘요', '골고루 먹기', '바른 생활 1~2학년'],
    ['memory-cards', '🤝', '친구 마음 카드', '표정 그림과 감정 낱말을 짝 맞춰요', '친구의 감정 알고 공감하기', '도덕 3~4학년'],
  ]),
].map((t) => ({ ...t, recs: t.recs.map(([base, emoji, title, summary, learn, curr]) => ({ id: `${t.id}:${base}:${norm(title)}`, themeId: t.id, themeEmoji: t.emoji, base, emoji, title, summary, learn, curr, hero: t.hero, place: t.place })) }));

// 놀이 방식 낱말 → 기본 게임 방식
const MECHS = [
  { kw: ['달리기', '달리는', '레이싱', '레이스', '경주', '점프'], base: 'penguin-race', word: '달리기' },
  { kw: ['퍼즐', '방탈출', '탈출', '암호'], base: 'escape-room', word: '퍼즐 탈출' },
  { kw: ['미로', '길찾기'], base: 'maze-escape', word: '미로' },
  { kw: ['카드', '짝맞추기', '기억력'], base: 'memory-cards', word: '짝 맞추기 카드' },
  { kw: ['키우기', '키우는', '돌보기', '육성'], base: 'pet-care', word: '키우기' },
  { kw: ['꾸미기', '꾸미는', '인테리어'], base: 'room-decor', word: '꾸미기' },
  { kw: ['낚시', '도감'], base: 'fishing-king', word: '도감 채우기' },
  { kw: ['가게', '장사', '카페', '사장'], base: 'animal-cafe', word: '가게' },
  { kw: ['모으기', '모으는', '수집', '받기', '피하기'], base: 'fruit-bomb', word: '모으기' },
  { kw: ['두더지', '빨리누르', '터치게임', '클릭게임'], base: 'monster-catch', word: '빨리 누르기' },
  { kw: ['버블', '터뜨리', '색맞추기'], base: 'bubble-pop', word: '버블 맞추기' },
  { kw: ['놀이공원', '운영', '경영'], base: 'theme-park', word: '운영하기' },
  { kw: ['조합', '합성'], base: 'monster-lab', word: '조합 연구소' },
];

export const ALL_RECS = THEMES.flatMap((t) => t.recs);

const has = (sp, words) => words.filter((w) => found(sp, w));

// 글 안의 걸러 낼 말 찾기 (기획서 검사에도 씀)
export function checkText(raw) {
  const sp = spaced(raw);
  const existing = EXISTING.filter((e) => e.names.some((n) => found(sp, n)));
  const raw0 = String(raw || '');
  const privacy = PRIVACY.filter((x) => x.re.test(raw0)).map((x) => x.label);
  return { violence: has(sp, VIOLENCE), blocked: has(sp, BLOCKED), soft: has(sp, SOFT), horror: has(sp, HORROR), hate: has(sp, HATE),
    politics: has(sp, POLITICS), ethics: has(sp, NETETHICS), existing, privacy };
}

// 막아야 할 말 모두 (기획서·고쳐 줘·나만의 주제 검사에 씀)
export function badWords(c) {
  return [...new Set([...c.violence, ...c.blocked, ...c.horror, ...c.hate, ...c.politics, ...c.ethics, ...c.existing.map((e) => e.label)])];
}

// 개발자 칸이 "성+이름" 진짜 이름처럼 보이면 알려 주기 (막지는 않음 — 별명일 수도 있어서)
const SURNAMES = '김이박최정강조윤장임한오서신권황안송류전홍고문양손배백허유남심노하곽성차주우구민진나지엄채원천방공현함변염여추도소석선설마길연위표명기반왕금옥육인맹제모탁국어은편용예경봉';
export function looksLikeRealName(v) {
  const t = String(v || '').trim();
  return /^[가-힣]{3}$/.test(t) && SURNAMES.includes(t[0]);
}
// 관심사·놀이 방식 낱말: 한 글자 낱말("봄", "책")만 첫머리에서 찾음 ("돌봄"≠"봄")
const kwHit = (sp, k) => found(sp, k, 1);

function baseRec(baseId) {
  const b = topicById(baseId);
  return { id: `base:${b.id}`, themeId: null, themeEmoji: b.emoji, base: b.id, emoji: b.emoji, title: b.name, summary: b.summary, learn: b.learn, curr: b.curr, hero: b.hint.character, place: b.hint.place };
}

// 관심사 글 → { notices, recs, themes }
export function recommend(raw, { limit = 6 } = {}) {
  const notices = [];
  let text = spaced(raw);
  if (!text.trim()) return { notices, recs: [], themes: [] };

  const chk = checkText(raw);
  if (chk.privacy.length) {
    notices.push({ kind: 'privacy', text: `🔒 ${chk.privacy.join('·')} 같은 개인정보는 쓰지 않아요. 좋아하는 것만 이야기해 주세요.` });
  }
  if (chk.blocked.length || chk.hate.length || chk.politics.length || chk.ethics.length) {
    const why = chk.hate.length ? '친구를 놀리거나 미워하는 말은 게임에 쓸 수 없어요.'
      : chk.politics.length ? '정치·이념에 관한 내용은 우리 반 게임 주제로 쓰지 않아요.'
        : chk.ethics.length ? '해킹·몰래 찍기·악플처럼 인터넷 예절에 어긋나는 내용은 만들 수 없어요.'
          : '학교에서 만들 수 없는 내용이 들어 있어요.';
    notices.push({ kind: 'blocked', text: `${why} 친구들과 함께 즐길 수 있는 다른 주제를 이야기해 볼까요?` });
    return { notices, recs: [], themes: [] };
  }
  if (chk.horror.length) {
    notices.push({ kind: 'violence', text: '귀신·괴물·좀비처럼 무섭거나 징그러운 내용은 초등학생 게임으로 만들 수 없어요. 대신 귀엽고 신기한 상상 친구 게임을 추천할게요.' });
    for (const w of chk.horror) text = cut(text, w);
    text += ' 상상친구 ';
  }
  for (const e of chk.existing) {
    notices.push({ kind: 'existing', text: `「${e.label}」은(는) 이미 있는 게임·캐릭터라서 그대로 만들 수 없어요. 좋아하는 점(${e.like})을 살려 나만의 게임으로 바꿔 봤어요!` });
    for (const n of e.names) text = cut(text, n);
    text += ` ${e.q} `;
  }
  if (chk.violence.length) {
    notices.push({ kind: 'violence', text: '다치게 하거나 무서운 내용은 초등학생 게임으로 만들 수 없어요. 대신 구하고·지키고·피하는 평화로운 게임을 추천할게요.' });
    for (const w of chk.violence) text = cut(text, w);
  } else if (chk.soft.length) {
    notices.push({ kind: 'soft', text: '싸우는 대신 구하고·고치고·피하는 방식으로 바꿔서 추천할게요.' });
  }

  const themes = THEMES.map((th) => ({ th, score: th.kw.filter((k) => kwHit(text, k)).length })).filter((x) => x.score > 0).sort((a, b) => b.score - a.score).map((x) => x.th);
  const mechs = MECHS.filter((m) => m.kw.some((k) => kwHit(text, k)));
  const out = [];
  const add = (r) => { if (r && r.learn && r.curr && !out.some((o) => o.id === r.id)) out.push(r); };   // 배움 요소·교과 연계 없는 주제는 내보내지 않음

  for (const m of mechs) {
    for (const th of themes) {
      const same = th.recs.find((r) => r.base === m.base);
      if (same) add(same);
      else {
        const b = topicById(m.base);
        add({ id: `${th.id}:${m.base}:mix`, themeId: th.id, themeEmoji: th.emoji, base: m.base, emoji: th.emoji, title: `${th.label} ${m.word}`,
          summary: `「${b.name}」 놀이 방식에 ${th.label} 이야기를 더한 나만의 게임`, learn: th.recs[0].learn, curr: th.recs[0].curr, hero: th.hero, place: th.place });
      }
    }
  }
  // 관심사별 추천을 골고루 섞기
  for (let i = 0; i < 3; i++) for (const th of themes) add(th.recs[i]);
  if (!themes.length) for (const m of mechs) { ALL_RECS.filter((r) => r.base === m.base).slice(0, 3).forEach(add); add(baseRec(m.base)); }
  if (!out.length && (chk.violence.length || chk.soft.length)) ['job', 'eco', 'sea'].forEach((id) => add(THEMES.find((t) => t.id === id).recs.find((r) => r.base === 'maze-escape' || r.base === 'jungle-survival' || r.base === 'fruit-bomb')));

  return { notices, recs: out.slice(0, limit), themes: themes.map((t) => t.label) };
}

// 아이디어가 없을 때: 분야가 겹치지 않게 골라 보여 주기
export function surprise(n = 6, rand = Math.random) {
  const pool = [...THEMES].sort(() => rand() - 0.5).slice(0, n);
  return pool.map((t) => t.recs[Math.floor(rand() * t.recs.length)]);
}

export const EXAMPLE_CHIPS = ['🦖 공룡', '🚀 우주', '🍰 요리', '⚽ 축구', '🐶 동물', '🌊 바다', '🔮 마법', '🌍 환경', '🤖 로봇', '🕵️ 탐정'];

// 기획서에 저장할 주제 아이디어 (추천에서 고른 것)
export function ideaFromRec(r, query = '') {
  return { query: String(query).slice(0, 200), id: r.id, themeId: r.themeId, title: r.title, emoji: r.emoji, summary: r.summary, learn: r.learn, curr: r.curr, hero: r.hero, place: r.place, play: r.play || '' };
}

// ---------- 나만의 주제 직접 쓰기 (대표 지시 2026-11-24) ----------
// 추천 목록에 없는 주제도 쓸 수 있어요. 대신 아래를 모두 통과해야 기획을 시작할 수 있어요.
//  - 이미 있는 게임·캐릭터 이름, 우리 반 앱 월드에 이미 있는 앱 이름과 같거나 거의 같은 것
//  - 폭력, 귀신·괴물·좀비 같은 무서운 것, 혐오·욕설·차별, 정치·이념, 인터넷 윤리에 어긋나는 것, 도박·성인 내용
//  - 개인정보
//  - 배울 내용(배움 요소)이 빠진 것
export const CUSTOM_LIMITS = { title: 20, summary: 60, learn: 40, play: 40 };
const KIND_TEXT = {
  existing: (w) => `이미 있는 게임·캐릭터(${w.join(', ')})예요. 좋아하는 점만 살려 나만의 이름과 이야기로 바꿔 주세요.`,
  dup: (w) => `우리 반 앱 월드에 이미 비슷한 이름의 앱(${w.join(', ')})이 있어요. 나만의 이름으로 바꿔 볼까요?`,
  violence: (w) => `다치게 하는 말(${w.join(', ')})이 있어요. 구하고·지키고·피하는 이야기로 바꿔 주세요.`,
  horror: (w) => `무섭거나 징그러운 말(${w.join(', ')})이 있어요. 귀엽고 신기한 친구로 바꿔 주세요.`,
  hate: (w) => `친구를 놀리거나 미워하는 말(${w.join(', ')})은 쓸 수 없어요.`,
  politics: (w) => `정치·이념에 관한 말(${w.join(', ')})은 우리 반 게임 주제로 쓰지 않아요.`,
  ethics: (w) => `인터넷 예절에 어긋나는 말(${w.join(', ')})이 있어요. 해킹·몰래 찍기·악플은 게임으로 만들 수 없어요.`,
  blocked: (w) => `학교에서 만들 수 없는 내용(${w.join(', ')})이 있어요.`,
  privacy: (w) => `개인정보(${w.join(', ')})는 쓰지 않아요.`,
};

function sameName(a, b) {
  const x = norm(a); const y = norm(b);
  if (!x || !y) return false;
  if (x === y) return true;
  const [s, l] = x.length <= y.length ? [x, y] : [y, x];
  return s.length >= 3 && l.includes(s);
}

// input: { title, summary, learn, base }, appNames: 우리 반 앱 월드에 있는 앱 이름들
export function checkCustomTopic(input, appNames = []) {
  const v = { title: String(input.title || '').trim(), summary: String(input.summary || '').trim(), learn: String(input.learn || '').trim(), base: input.base };
  const problems = [];
  if (v.title.length < 2) problems.push({ kind: 'empty', field: 'title', text: '주제 이름을 두 글자 이상 써 주세요.' });
  if (v.summary.length < 5) problems.push({ kind: 'empty', field: 'summary', text: '어떤 게임인지 한 줄로 소개해 주세요. (예: 별을 모아 길 잃은 강아지를 집에 데려다줘요)' });
  if (v.learn.length < 2) problems.push({ kind: 'empty', field: 'learn', text: '게임을 하면서 무엇을 배우는지 써 주세요. 배울 내용이 있어야 우리 반 앱이 될 수 있어요.' });
  const c = checkText(`${v.title} ${v.summary} ${v.learn} ${input.play || ''}`);
  const add = (kind, words) => { if (words.length) problems.push({ kind, text: KIND_TEXT[kind]([...new Set(words)]) }); };
  add('existing', c.existing.map((e) => e.label));
  add('dup', appNames.filter((n) => sameName(n, v.title)));
  add('violence', c.violence);
  add('horror', c.horror);
  add('hate', c.hate);
  add('politics', c.politics);
  add('ethics', c.ethics);
  add('blocked', c.blocked);
  add('privacy', c.privacy);
  return { ok: problems.length === 0, problems };
}

// 직접 쓴 주제 → 추천 카드와 같은 모양 (기획서·프롬프트가 그대로 씀)
// 노는 방식(자유롭게 쓴 글, 없어도 됨)과 이름·소개를 보고 기획서 틀로 쓸 가장 가까운 게임을 골라요
export function guessBase(input) {
  const text = `${input.title || ''} ${input.summary || ''} ${input.play || ''} ${input.learn || ''}`;
  const hit = (recommend(text, { limit: 1 }).recs || [])[0];
  return hit && topicById(hit.base) ? hit.base : TOPICS[0].id;
}
export function customRec(input) {
  const play = String(input.play || '').trim().slice(0, CUSTOM_LIMITS.play);
  if (!topicById(input.base)) input = { ...input, base: guessBase(input) };
  const b = topicById(input.base);
  const title = String(input.title || '').trim().slice(0, CUSTOM_LIMITS.title);
  return { id: `custom:${input.base}:${norm(title)}`, themeId: 'custom', themeEmoji: '✏️', base: b.id, emoji: '✏️', title,
    summary: String(input.summary || '').trim().slice(0, CUSTOM_LIMITS.summary), learn: String(input.learn || '').trim().slice(0, CUSTOM_LIMITS.learn),
    curr: b.curr, hero: b.hint.character, place: b.hint.place, play };
}
