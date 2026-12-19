// 우리 게임 회사 — 게임 엔진 (sample.html · play.html 이 함께 써요)
// 쓰는 쪽에서 let P(게임 정보)를 만들고, #playBox 칸에 mountGame() 을 불러요.
'use strict';
// ─────────── 그림 재료 (10×10 픽셀, 샘플 4에서 가져옴) ───────────
const PAL = { '.': null, k: '#2b2420', w: '#ffffff', r: '#e53935', o: '#fb8c00', y: '#fdd835', g: '#43a047', l: '#9ccc65', b: '#8d6e63', p: '#f48fb1', s: '#ffcc99', e: '#9e9e9e', c: '#ff8a65', n: '#c62828', v: '#ff80ab', m: '#5d4037' };
const SP = {
  남자아이: ['...mmmm...', '..mmmmmm..', '..skssks..', '..ssssss..', '..ssrrss..', '.rrrrrrrr.', 's.rrrrrr.s', '..rrrrrr..', '..bbbbbb..', '..bb..bb..'],
  여자아이: ['..mmmmmm..', '.mmmmmmmm.', '.mskssksm.', '.mssssssm.', '.mssrrssm.', '..pppppp..', '.spppppps.', '.pppppppp.', 'pppppppppp', '...s..s...'],
  요리사: ['..wwwwww..', '.wwwwwwww.', '..eeeeee..', '..skssks..', '..ssrrss..', '.wwwrrwww.', 's.wwwwww.s', '..wwwwww..', '..wwwwww..', '..kk..kk..'],
  소방관: ['...rrrr...', '.rrrrrrrr.', '..ssssss..', '..skssks..', '..ssrrss..', '.oooooooo.', 's.oyyyyo.s', '..oooooo..', '..oooooo..', '..kk..kk..'],
  의사: ['...kkkk...', '..kkkkkk..', '..skssks..', '..ssssss..', '..ssrrss..', '.wwkwwkww.', 's.wwkkww.s', '..wwwwww..', '..wwwwww..', '..ee..ee..'],
  경찰관: ['..kkkkkk..', '.kkkyykkk.', '..ssssss..', '..skssks..', '..ssrrss..', '.eeeeeeee.', 's.eeyeee.s', '..eeeeee..', '..kkkkkk..', '..kk..kk..'],
  우주비행사: ['..wwwwww..', '.weeeeeew.', '.wskssksw.', '.wssrrssw.', '..wwwwww..', '.wwwrrwww.', 'w.wwwwww.w', '..wwwwww..', '..ww..ww..', '..ee..ee..'],
  축구선수: ['...kkkk...', '..kkkkkk..', '..skssks..', '..ssssss..', '..ssrrss..', '.yyyyyyyy.', 's.yykkyy.s', '..yyyyyy..', '..kkkkkk..', '..ss..ss..'],
  할머니: ['....ee....', '..eeeeee..', '.eessssee.', '..skssks..', '..ssrrss..', '.gggggggg.', 's.gggggg.s', '.gggggggg.', '..gggggg..', '..bb..bb..'],
  도둑: ['...kkkk...', '..kkkkkk..', '..kwkkwk..', '..ssssss..', '..ssrrss..', '.kwkwkwkw.', 's.wkwkwk.s', '..kwkwkw..', '..kkkkkk..', '..kk..kk..'],
  로켓: ['....rr....', '...rwwr...', '...wwww...', '...wkkw...', '...wkkw...', '...wwww...', '..rwwwwr..', '.rrwwwwrr.', '.r.oyyo.r.', '....oo....'],
  자동차: ['...rrrr...', '..rkkkkr..', 'kkrrrrrrkk', 'kkrwwwwrkk', '..rrrrrr..', '..rrrrrr..', 'kkrrrrrrkk', 'kkrrrrrrkk', '..ryrryr..', '...rrrr...'],
  로봇: ['....ee....', '..eeeeee..', '..ekeeke..', '..eeeeee..', '..ekkkke..', '.oeeeeeeo.', '.eeeyyeee.', '.eeeeeeee.', '..eeeeee..', '..ee..ee..'],
  몬스터: ['..........', '...rrrr...', '..rrrrrr..', '.rrwrrwrr.', '.rrkrrkrr.', '.rrrrrrrr.', '.rrkkkkrr.', '.rrrrrrrr.', '.rr.rr.rr.', '.r..r...r.'],
  눈사람: ['...kkkk...', '...kkkk...', '..kkkkkk..', '..ewwwwe..', '..wkwwkw..', '..wwooww..', '..ewwwwe..', '.wwwkwwww.', '.wwwwkwww.', '..eeeeee..'],
  나무: ['....gg....', '...gwgg...', '..ggggwg..', '..gwgggg..', '.gggggwgg.', '.gwgggggg.', 'gggggwgggg', '....bb....', '....bb....', '...bbbb...'],
  바위: ['..........', '..........', '...eeee...', '..eewwee..', '.eeweeeee.', '.eeeeeeee.', 'eeeeekeeee', 'eeeeeeeeee', 'eekeeeeeee', '.eeeeeeee.'],
  운석: ['..........', '...mmmm...', '..mbbbbm..', '.mbbmbbbm.', '.mbbbbmbm.', '.mbmbbbbm.', '.mbbbbbbm.', '..mbbmbm..', '...mmmm...', '..........'],
  불꽃: ['....o.....', '...oo..o..', '..ooo.oo..', '..oyooo...', '.ooyyooo..', '.oyyyyoo..', 'ooyyyyyoo.', 'ooyywyyoo.', '.oyyyyyo..', '..oooooo..'],
  눈덩이: ['...eeee...', '..ewwwwe..', '.ewwwwewe.', 'ewwewwwwwe', 'ewwwwwwwwe', 'ewwwwwewwe', 'ewewwwwwwe', '.ewwwwwwe.', '..ewwwwe..', '...eeee...'],
  얼음: ['eeeeeeeeee', 'ewwwwwwwwe', 'ewewwwwwwe', 'ewwwwwwwwe', 'ewwwwwwewe', 'ewwwwwwwwe', 'ewwwwwwwwe', 'ewwewwwwwe', 'ewwwwwwwwe', 'eeeeeeeeee'],
  과자: ['..........', '...oooo...', '..oyyyyo..', '.oymyyymo.', '.oyyyyyyo.', '.oyyymyyo.', '.omyyyyyo.', '..oyyymo..', '...oooo...', '..........'],
  빵: ['..........', '..........', '..oooooo..', '.oyyyyyyo.', 'oyyoyyoyyo', 'oyyyyyyyyo', 'oyyyyyyyyo', '.oooooooo.', '..........', '..........'],
  사과: ['....b.....', '....bl....', '..rrbrrr..', '.rrrrrrrr.', 'rrwrrrrrrr', 'rrwrrrrrrr', 'rrrrrrrrrr', '.rrrrrrrr.', '.rrrrrrrr.', '..rr..rr..'],
  동전: ['..........', '...yyyy...', '..yooooy..', '.yoyyyyoy.', '.yoyyyyoy.', '.yoyyyyoy.', '.yoyyyyoy.', '..yooooy..', '...yyyy...', '..........'],
  별: ['....yy....', '....yy....', '...yyyy...', 'yyyyyyyyyy', '.yyyyyyyy.', '..yyyyyy..', '..yyyyyy..', '.yyy..yyy.', '.yy....yy.', 'y........y'],
  보석: ['..........', '..pppppp..', '.pwppppnp.', 'pwppppppnp', 'nppppppppn', '.nppppppn.', '..nppppn..', '...nppn...', '....nn....', '..........'],
  선물: ['..r....r..', '...r..r...', '...rrrr...', 'ggggrrgggg', 'ggggrrgggg', 'rrrrrrrrrr', 'ggggrrgggg', 'ggggrrgggg', 'ggggrrgggg', 'ggggrrgggg'],
  열쇠: ['..........', '..........', '.yyy......', 'y...y.....', 'y...yyyyyy', 'y...y..y.y', '.yyy......', '..........', '..........', '..........'],
  약: ['...eeee...', '...eeee...', '..wwwwww..', '..wwrrww..', '..wrrrrw..', '..wwrrww..', '..wwwwww..', '..wwwwww..', '...wwww...', '..........'],
  안경: ['..........', '..........', 'k........k', 'kkkk..kkkk', 'kwwkkkkwwk', 'kwwk..kwwk', 'kkkk..kkkk', '..........', '..........', '..........'],
  축구공: ['...kkkk...', '..kwwwwk..', '.kwwkkwwk.', 'kwwkkkkwwk', 'kwwwkkwwwk', 'kkwwwwwwkk', 'kwkwwwwkwk', '.kkwwwwkk.', '..kwwwwk..', '...kkkk...'],
  풍선: ['...rrrr...', '..rrrrrr..', '.rrwrrrrr.', '.rwrrrrrr.', '.rrrrrrrr.', '..rrrrrr..', '...rrrr...', '....rr....', '.....k....', '....k.....'],
  깃발: ['.krrrrr...', '.krrrrrr..', '.krrrrrrr.', '.krrrrrr..', '.krrrrr...', '.k........', '.k........', '.k........', '.k........', 'kkk.......'],
};
const toArr = (rows) => rows.join('').split('');
const PEOPLE = ['남자아이', '여자아이', '요리사', '소방관', '의사', '경찰관', '우주비행사', '축구선수', '할머니', '도둑'];
const THINGS = Object.keys(SP).filter((k) => !PEOPLE.includes(k));
const ALL = [...THINGS, ...PEOPLE];
const NAME = { 남자아이: '남학생', 여자아이: '여학생', 축구선수: '축구 선수' };
const nm = (k) => NAME[k] || k;

// 장소: 겨울은 그림 느낌(눈, 색)으로만. 주제는 아이들 마음대로
const PLACES = {
  마을: { em: '🏘️', sky: '#fde2cf', ground: '#ffffff', dot: '#f3d9c4' },
  숲: { em: '🌲', sky: '#e6f2e4', ground: '#f7fbf5', dot: '#d6e8d2' },
  '눈 덮인 산': { em: '🏔️', sky: '#ffe9d6', ground: '#ffffff', dot: '#eadfd4' },
  운동장: { em: '🏟️', sky: '#fff1d6', ground: '#ecd3ab', dot: '#e0c393' },
  우주: { em: '🌌', sky: '#2b2420', ground: '#3d3029', dot: '#5a483c' },
  교실: { em: '🏫', sky: '#ffe3cf', ground: '#e8c49a', dot: '#d9ad7c' },
};

// 바꿀 수 있는 숫자 (기획서와 블록이 같은 값을 씀)
const VALS = {
  time: { nm: '시간', opts: [20, 30, 45, 60, 90], show: (v) => v },
  goal: { nm: '목표', opts: [3, 5, 10, 15, 20, 30], show: (v) => v },
  lives: { nm: '목숨', opts: [1, 2, 3, 5], show: (v) => v },
  speed: { nm: '빠르기', opts: ['느리게', '보통', '빠르게'], show: (v) => v },
};
const ROLE_NM = { bad: '💥 피할 것', good: '⭐ 모을 것', target: '👆 잡을 것', ball: '⚪ 공', brick: '🧱 깰 것', dest: '🏁 도착할 곳', hero2: '🏃 도망가는 사람' };
const ROLE_POOL = { bad: ALL, target: ALL, hero2: PEOPLE };

// ─────────── 블록 만들기 도우미 ───────────
// s: 차시, c: 색(이벤트·반복·조건·변수), hat: 윗줄, body: 아랫줄, p: 기획서 문장, uses: 화면 위 표시(점수·목숨·시간)
const mv = (id, hat, body, p) => ({ id, s: 1, c: 'ev', hat, body, p, uses: [] });
const lp = (body, p, uses = []) => ({ id: 'loop', s: 2, c: 'loop', hat: '▶ 시작하면 · 계속 반복', body, p, uses });
const cd = (id, hat, body, p, uses = []) => ({ id, s: 2, c: 'if', hat, body, p, uses });
const vr = (id, hat, body, p, uses = []) => ({ id, s: 3, c: 'var', hat, body, p, uses });
const LR = () => [
  mv('L', '⌨️ ← 키를 누르면', '왼쪽으로 움직이기', '{hero}은(는) ← 키로 왼쪽으로 가요'),
  mv('R', '⌨️ → 키를 누르면', '오른쪽으로 움직이기', '{hero}은(는) → 키로 오른쪽으로 가요'),
];
const ARROWS = (body = '그쪽으로 한 칸 가기', who = '{hero}은(는)') => [
  mv('U', '⌨️ ↑ 키를 누르면', body.replace('그쪽', '위'), who + ' ↑ 키로 위로 가요'),
  mv('D', '⌨️ ↓ 키를 누르면', body.replace('그쪽', '아래'), who + ' ↓ 키로 아래로 가요'),
  mv('L', '⌨️ ← 키를 누르면', body.replace('그쪽', '왼쪽'), who + ' ← 키로 왼쪽으로 가요'),
  mv('R', '⌨️ → 키를 누르면', body.replace('그쪽', '오른쪽'), who + ' → 키로 오른쪽으로 가요'),
];
const CAT = { ev: '이벤트', loop: '반복', if: '조건', var: '변수' };

// ─────────── 게임 아이템 12가지 ───────────
const ITEMS = {
  dodge: { em: '🛷', nm: '피해라!', pad: 'lr', line: '{hero}이(가) {bad}을(를) 피하는 게임', roles: { bad: '불꽃' }, v: { time: 30, lives: 3, speed: '보통' },
    blocks: [...LR(),
      lp('{bad} 위에서 떨어지기 · {speed}', '{bad}이(가) 위에서 계속 떨어져요'),
      cd('hit', '만약 {bad}에 닿으면', '목숨 −1 ❤️', '{bad}에 닿으면 목숨이 줄어요', ['lives']),
      vr('win', '만약 시간이 {time}초가 되면', '이겼다 🏆', '{time}초 버티면 이겨요', ['time']),
      vr('lose', '만약 목숨 {lives}개가 다 없어지면', '졌다 😢', '목숨 {lives}개가 다 없어지면 져요', ['lives'])] },
  catch: { em: '🧺', nm: '받아라!', pad: 'lr', line: '{hero}이(가) 떨어지는 {good}을(를) 받는 게임', roles: { good: '사과' }, v: { goal: 20, time: 30, speed: '보통' },
    blocks: [...LR(),
      lp('{good} 위에서 떨어지기 · {speed}', '{good}이(가) 위에서 계속 떨어져요'),
      cd('hit', '만약 {good}에 닿으면', '점수 +1 ⭐', '{good}을(를) 받으면 점수가 올라요', ['score']),
      vr('win', '만약 점수가 {goal}점이 되면', '이겼다 🏆', '{goal}점을 모으면 이겨요', ['score']),
      vr('lose', '만약 시간이 {time}초가 되면', '졌다 😢', '{time}초가 지나면 져요', ['time'])] },
  tap: { em: '👆', nm: '잡아라!', pad: 'mouse', line: '{hero}이(가) 여기저기 나타나는 {target}을(를) 잡는 게임', roles: { target: '도둑' }, v: { goal: 15, time: 30, speed: '보통' },
    blocks: [
      mv('click', '🖱️ {target}을(를) 마우스로 누르면', '{target} 숨기', '{target}을(를) 마우스로 누르면 숨어요'),
      lp('{target} 여기저기 나타나기 · {speed}', '{target}이(가) 계속 여기저기 나타나요'),
      cd('hit', '만약 {target}을(를) 누르면', '점수 +1 ⭐', '{target}을(를) 잡으면 점수가 올라요', ['score']),
      vr('win', '만약 점수가 {goal}점이 되면', '이겼다 🏆', '{goal}점을 모으면 이겨요', ['score']),
      vr('lose', '만약 시간이 {time}초가 되면', '졌다 😢', '{time}초가 지나면 져요', ['time'])] },
  jump: { em: '🏃', nm: '점프 달리기', pad: 'space', line: '{hero}이(가) {bad}을(를) 뛰어넘으며 달리는 게임', roles: { bad: '바위' }, v: { time: 30, lives: 3, speed: '보통' },
    blocks: [
      mv('jump', '⌨️ 스페이스 키를 누르면', '위로 점프하기', '{hero}은(는) 스페이스 키로 점프해요'),
      lp('{bad} 오른쪽에서 다가오기 · {speed}', '{bad}이(가) 계속 다가와요'),
      cd('hit', '만약 {bad}에 닿으면', '목숨 −1 ❤️', '{bad}에 닿으면 목숨이 줄어요', ['lives']),
      vr('win', '만약 {time}초 동안 달리면', '도착! 이겼다 🏆', '{time}초 동안 달려 도착하면 이겨요', ['time']),
      vr('lose', '만약 목숨 {lives}개가 다 없어지면', '졌다 😢', '목숨 {lives}개가 다 없어지면 져요', ['lives'])] },
  cross: { em: '🚸', nm: '길 건너기', pad: 'udlr', line: '{hero}이(가) {bad}을(를) 피해 길을 건너는 게임', roles: { bad: '자동차', dest: '깃발' }, v: { time: 45, speed: '보통' },
    blocks: [...ARROWS(),
      lp('{bad} 옆으로 지나가기 · {speed}', '{bad}이(가) 계속 지나가요'),
      cd('hit', '만약 {bad}에 닿으면', '처음 자리로 돌아가기', '{bad}에 닿으면 처음 자리로 돌아가요'),
      vr('win', '만약 {dest}에 닿으면', '이겼다 🏆', '건너편 {dest}에 닿으면 이겨요'),
      vr('lose', '만약 시간이 {time}초가 되면', '졌다 😢', '{time}초가 지나면 져요', ['time'])] },
  maze: { em: '🌀', nm: '미로 탈출', pad: 'udlr', line: '{hero}이(가) {bad}을(를) 피해 미로를 빠져나가는 게임', roles: { bad: '로봇', dest: '깃발' }, v: { time: 60, speed: '보통' },
    blocks: [...ARROWS(),
      lp('{bad} 왔다 갔다 하기 · {speed}', '{bad}이(가) 계속 왔다 갔다 해요'),
      cd('wall', '만약 벽에 닿으면', '멈추기', '벽에 닿으면 지나가지 못해요'),
      cd('hitBad', '만약 {bad}에 닿으면', '처음 자리로 돌아가기', '{bad}에 닿으면 처음 자리로 돌아가요'),
      vr('win', '만약 {dest}에 닿으면', '탈출! 이겼다 🏆', '출구 {dest}에 닿으면 이겨요'),
      vr('lose', '만약 시간이 {time}초가 되면', '졌다 😢', '{time}초가 지나면 져요', ['time'])] },
  pong: { em: '🏓', nm: '탁구', pad: 'ud', line: '{hero}이(가) {ball}(으)로 탁구 시합을 하는 게임', roles: { ball: '눈덩이' }, v: { goal: 5, speed: '보통' },
    blocks: [
      mv('U', '⌨️ ↑ 키를 누르면', '라켓 위로 움직이기', '{hero}은(는) ↑ 키로 라켓을 올려요'),
      mv('D', '⌨️ ↓ 키를 누르면', '라켓 아래로 움직이기', '{hero}은(는) ↓ 키로 라켓을 내려요'),
      lp('{ball} 움직이기 · {speed}', '{ball}이(가) 계속 움직여요', ['pong']),
      cd('hit', '만약 {ball}이(가) 라켓에 닿으면', '튕기기', '{ball}이(가) 라켓에 닿으면 튕겨요'),
      vr('win', '만약 내 점수가 {goal}점이 되면', '이겼다 🏆', '{goal}점을 먼저 내면 이겨요', ['pong']),
      vr('lose', '만약 상대 점수가 {goal}점이 되면', '졌다 😢', '상대가 {goal}점을 먼저 내면 져요', ['pong'])] },
  brick: { em: '🧱', nm: '벽돌 깨기', pad: 'lr', line: '{hero}이(가) {ball}(으)로 {brick}을(를) 깨는 게임', roles: { ball: '눈덩이', brick: '얼음' }, v: { lives: 3, speed: '보통' },
    blocks: [
      mv('L', '⌨️ ← 키를 누르면', '받침 왼쪽으로 움직이기', '{hero}은(는) ← 키로 받침을 왼쪽으로 옮겨요'),
      mv('R', '⌨️ → 키를 누르면', '받침 오른쪽으로 움직이기', '{hero}은(는) → 키로 받침을 오른쪽으로 옮겨요'),
      lp('{ball} 움직이기 · {speed}', '{ball}이(가) 계속 움직여요'),
      cd('hitPad', '만약 {ball}이(가) 받침에 닿으면', '튕기기', '{ball}이(가) 받침에 닿으면 튕겨요'),
      cd('hitBrick', '만약 {ball}이(가) {brick}에 닿으면', '{brick} 깨기 · 점수 +1 ⭐', '{ball}이(가) {brick}에 닿으면 깨지고 점수가 올라요', ['score']),
      vr('win', '만약 {brick}을(를) 다 깨면', '이겼다 🏆', '{brick}을(를) 다 깨면 이겨요'),
      vr('lose', '만약 {ball}을(를) {lives}번 놓치면', '졌다 😢', '{ball}을(를) {lives}번 놓치면 져요', ['lives'])] },
  snake: { em: '🐍', nm: '꼬리 길게', pad: 'udlr', line: '{hero}이(가) {good}을(를) 모아 줄을 길게 만드는 게임', roles: { good: '선물' }, v: { goal: 10, speed: '보통' },
    blocks: [...ARROWS('그쪽으로 방향 바꾸기'),
      lp('앞으로 한 칸씩 가기 · {speed}', '{hero}은(는) 계속 앞으로 가요'),
      cd('hit', '만약 {good}에 닿으면', '꼬리 +1칸', '{good}에 닿으면 꼬리가 한 칸 길어져요', ['score']),
      vr('win', '만약 꼬리가 {goal}칸이 되면', '이겼다 🏆', '꼬리가 {goal}칸이 되면 이겨요', ['score']),
      vr('lose', '만약 벽에 닿으면', '졌다 😢', '벽에 닿으면 져요')] },
  explore: { em: '🏝️', nm: '위에서 보는 탐험', pad: 'udlr', line: '{hero}이(가) {bad}을(를) 피해 {good}을(를) 찾는 게임', roles: { good: '열쇠', bad: '도둑' }, v: { goal: 3, lives: 3, speed: '보통' },
    blocks: [...ARROWS('그쪽으로 움직이기'),
      lp('{bad} 돌아다니기 · {speed}', '{bad}이(가) 계속 돌아다녀요'),
      cd('hitGood', '만약 {good}에 닿으면', '{good} +1', '{good}에 닿으면 하나 모아요', ['score']),
      cd('hitBad', '만약 {bad}에 닿으면', '목숨 −1 ❤️', '{bad}에 닿으면 목숨이 줄어요', ['lives']),
      vr('win', '만약 {good}을(를) {goal}개 모으면', '이겼다 🏆', '{good}을(를) {goal}개 모으면 이겨요', ['score']),
      vr('lose', '만약 목숨 {lives}개가 다 없어지면', '졌다 😢', '목숨 {lives}개가 다 없어지면 져요', ['lives'])] },
  race: { em: '🏎️', nm: '레이싱', pad: 'lr', line: '{hero}이(가) {bad}을(를) 피해 결승선까지 달리는 게임', roles: { bad: '자동차' }, v: { time: 45, speed: '보통' },
    blocks: [...LR(),
      lp('길과 {bad}이(가) 다가오기 · {speed}', '길과 {bad}이(가) 계속 다가와요', ['race']),
      cd('hit', '만약 {bad}에 닿으면', '잠깐 느려지기', '{bad}에 닿으면 잠깐 느려져요'),
      vr('win', '만약 결승선에 닿으면', '이겼다 🏆', '결승선에 닿으면 이겨요'),
      vr('lose', '만약 시간이 {time}초가 되면', '졌다 😢', '{time}초 안에 못 가면 져요', ['time'])] },
  tag: { em: '👥', nm: '둘이서 술래잡기', pad: 'two', line: '{hero}이(가) {hero2}을(를) 쫓는 술래잡기 게임', roles: { hero2: '도둑' }, v: { goal: 3, time: 30, speed: '보통' }, timeNeedsLoop: true,
    blocks: [
      mv('A', '⌨️ 방향키를 누르면', '{hero} 움직이기', '술래 {hero}은(는) 방향키로 움직여요'),
      mv('B', '⌨️ W A S D 키를 누르면', '{hero2} 움직이기', '{hero2}은(는) W A S D 키로 움직여요'),
      lp('시간 재기 ⏰', '시간이 계속 흘러요', ['time']),
      cd('hit', '만약 {hero}이(가) {hero2}에 닿으면', '잡았다! 잡은 횟수 +1', '{hero}이(가) {hero2}에 닿으면 잡은 거예요', ['score']),
      vr('win', '만약 잡은 횟수가 {goal}번이 되면', '{hero} 이겼다 🏆', '{goal}번 잡으면 {hero}이(가) 이겨요', ['score']),
      vr('win2', '만약 시간이 {time}초가 되면', '{hero2} 이겼다 🏆', '{time}초 동안 버티면 {hero2}이(가) 이겨요', ['time'])] },
};
const SCORE_NM = { snake: '꼬리', tag: '잡은 횟수', explore: '모은 것', brick: '점수' };

// ─────────── 작은 도우미 ───────────
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const IT = () => ITEMS[P.item];
function spriteCanvas(arr, size = 40) {
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'); const p = size / 10;
  arr.forEach((ch, i) => { if (PAL[ch]) { x.fillStyle = PAL[ch]; x.fillRect((i % 10) * p, Math.floor(i / 10) * p, Math.ceil(p), Math.ceil(p)); } });
  return c;
}
const IMG = {}, URL_ = {};
const img = (n) => IMG[n] || (IMG[n] = spriteCanvas(toArr(SP[n] || SP.별), 40));
const icon = (n, s = 24) => `<img src="${URL_[n] || (URL_[n] = img(n).toDataURL())}" width="${s}" height="${s}" alt="">`;
function josa(w, j) {
  const c = w.charCodeAt(w.length - 1), b = c >= 0xac00 && c <= 0xd7a3 ? (c - 0xac00) % 28 : 0;
  if (j === '(으)로') return b && b !== 8 ? '으로' : '로';
  const T = { '이(가)': ['이', '가'], '을(를)': ['을', '를'], '은(는)': ['은', '는'], '와(과)': ['과', '와'] };
  return T[j] ? T[j][b ? 0 : 1] : '';
}
const roleKey = (k) => (k === 'hero' ? P.hero : P.roles[k]);
// 글 속 {hero}, {bad}, {time} 같은 칸을 채워요. mode: html(굵게) · block(블록 안 칩·고르기) · plain(글)
function fill(str, mode = 'html') {
  return str.replace(/\{(\w+)\}(이\(가\)|을\(를\)|은\(는\)|\(으\)로|와\(과\))?/g, (m, k, j) => {
    if (VALS[k]) {
      const v = P.v[k];
      if (mode === 'block') return `<select data-v="${k}" aria-label="${VALS[k].nm}">${VALS[k].opts.map((o) => `<option${o === v ? ' selected' : ''}>${o}</option>`).join('')}</select>`;
      if (mode === 'chip') return `<span class="val">${esc(v)}</span>`;
      return mode === 'plain' ? String(v) : `<b>${esc(v)}</b>`;
    }
    const key = roleKey(k); if (!key) return '???';
    const n = nm(key), jj = j ? josa(n, j) : '';
    if (mode === 'block' || mode === 'chip') return `<span class="chip">${icon(key, 20)}${esc(n)}</span>${jj}`;
    return mode === 'plain' ? n + jj : `<b>${esc(n)}</b>${jj}`;
  });
}
const sentence = (mode = 'html') => (P.place ? fill(`${P.place}에서 `, mode) : '') + fill(IT().line, mode);
const has = (id) => P.script.includes(id);
const placed = () => IT().blocks.filter((b) => has(b.id));
const usesAny = (u) => placed().some((b) => b.uses.includes(u));
const stageDone = (s) => P.item && IT().blocks.filter((b) => b.s === s).every((b) => has(b.id));
const ready = () => P.item && P.hero && P.place;
// ─────────── 게임 ───────────
const W = 640, H = 400, GY = 330, CELL = 40;
const SPD = { 느리게: 0.7, 보통: 1, 빠르게: 1.4 };
const sp = () => SPD[P.v.speed] || 1;
const R = (k) => P.roles[k];
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const near = (a, b, d) => Math.hypot(a.x - b.x, a.y - b.y) < d;
let S = null, raf = 0, last = 0, keys = {}, audio = null, flakes = [];
const K = (...c) => c.some((k) => keys[k]);
function beep(f, d = 0.08, type = 'square', v = 0.05) { try { audio = audio || new AudioContext(); const o = audio.createOscillator(), g = audio.createGain(); o.type = type; o.frequency.value = f; g.gain.value = v; o.connect(g); g.connect(audio.destination); o.start(); g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + d); o.stop(audio.currentTime + d); } catch {} }
function hurt() { if (S.inv > 0) return false; S.lives = Math.max(0, S.lives - 1); S.inv = 1; beep(150, 0.2, 'sawtooth'); return true; }
function ding() { beep(880, 0.07, 'triangle'); }
function spr(c, n, x, y, s, blink) { if (blink && S.inv > 0 && Math.floor(S.inv * 10) % 2) return; c.imageSmoothingEnabled = false; c.drawImage(img(n), x - s / 2, y - s / 2, s, s); }
const PL = () => PLACES[P.place] || PLACES.마을;
function bgSide(c, scroll = 0) {
  const B = PL(); c.fillStyle = B.sky; c.fillRect(0, 0, W, H);
  c.fillStyle = B.dot; const off = (scroll * 0.4) % 200;
  for (let i = -1; i < 5; i++) { c.beginPath(); c.ellipse(i * 200 - off + 100, GY + 24, 130, 60, 0, Math.PI, 0); c.fill(); }
  c.fillStyle = B.ground; c.fillRect(0, GY + 22, W, H - GY - 22);
  c.fillStyle = B.dot; for (let x = -((scroll) % 40); x < W; x += 40) c.fillRect(x, GY + 30, 20, 4);
}
function bgTop(c) {
  const B = PL(); c.fillStyle = B.ground; c.fillRect(0, 0, W, H);
  c.fillStyle = B.dot; for (let y = 20; y < H; y += 52) for (let x = (y / 52) % 2 ? 46 : 20; x < W; x += 52) { c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); }
}
const ROCKS = [[150, 90, 70, 46], [420, 70, 60, 64], [270, 200, 96, 40], [90, 270, 60, 56], [470, 250, 76, 48], [300, 320, 44, 44]];
const onRock = (o) => o.x < 18 || o.x > W - 18 || o.y < 18 || o.y > H - 18 || ROCKS.some(([x, y, w, h]) => o.x > x - 16 && o.x < x + w + 16 && o.y > y - 16 && o.y < y + h + 16);
function rocks(c) { const B = PL(); for (const [x, y, w, h] of ROCKS) { c.fillStyle = B.dot; c.beginPath(); c.roundRect(x, y, w, h, 14); c.fill(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.roundRect(x + 4, y, w - 8, 10, 6); c.fill(); } }
function moveFree(o, spd, dt, l, r, u, d) { const ox = o.x, oy = o.y; o.x += ((r ? 1 : 0) - (l ? 1 : 0)) * spd * dt; if (onRock(o)) o.x = ox; o.y += ((d ? 1 : 0) - (u ? 1 : 0)) * spd * dt; if (onRock(o)) o.y = oy; }
function freeSpot(far) { for (let i = 0; i < 200; i++) { const o = { x: rnd(40, 600), y: rnd(40, 360) }; if (!onRock(o) && (!far || !near(o, far, 140))) return o; } return { x: 320, y: 180 }; }
const DIRS = { ArrowUp: [0, -1, 'U'], ArrowDown: [0, 1, 'D'], ArrowLeft: [-1, 0, 'L'], ArrowRight: [1, 0, 'R'] };
// 미로 (# 벽, S 시작, E 출구)
const MAZE = ['################', '#S.....#.......#', '#.####.#.#####.#', '#.#....#.....#.#', '#.#.######.#.#.#', '#........#.#...#', '###.#.##.#.###.#', '#...#..#...#...#', '#.####.#####.#E#', '################'];
const isWall = (c, r) => r < 0 || r > 9 || c < 0 || c > 15 || MAZE[r][c] === '#';
const cellXY = (o) => ({ x: o.c * CELL + CELL / 2, y: o.r * CELL + CELL / 2 });
const LANES = [1, 2, 3, 5, 6, 7];

const GAME = {
  dodge: {
    setup() { S.p = { x: 320, y: GY }; S.o = []; S.sp = 0; },
    update(dt) {
      const p = S.p; if (has('L') && K('ArrowLeft')) p.x -= 280 * dt; if (has('R') && K('ArrowRight')) p.x += 280 * dt; p.x = clamp(p.x, 22, W - 22);
      if (has('loop')) { S.sp -= dt; if (S.sp <= 0) { S.sp = 0.75 / sp(); S.o.push({ x: rnd(20, W - 20), y: -20, v: rnd(150, 210) * sp() }); } S.o.forEach((o) => (o.y += o.v * dt)); S.o = S.o.filter((o) => o.y < H + 30); }
      if (has('hit')) S.o = S.o.filter((o) => (near(o, p, 32) ? (hurt(), false) : true));
      if (has('win') && S.t >= P.v.time) return end('win', `${P.v.time}초를 버텼어요!`);
      if (has('lose') && S.lives <= 0) return end('lose', '목숨이 다 없어졌어요.');
    },
    draw(c) { bgSide(c); S.o.forEach((o) => spr(c, R('bad'), o.x, o.y, 36)); spr(c, P.hero, S.p.x, S.p.y, 44, true); },
  },
  catch: {
    setup() { S.p = { x: 320, y: GY }; S.o = []; S.sp = 0; },
    update(dt) {
      const p = S.p; if (has('L') && K('ArrowLeft')) p.x -= 300 * dt; if (has('R') && K('ArrowRight')) p.x += 300 * dt; p.x = clamp(p.x, 22, W - 22);
      if (has('loop')) { S.sp -= dt; if (S.sp <= 0) { S.sp = 0.8 / sp(); S.o.push({ x: rnd(20, W - 20), y: -20, v: rnd(130, 180) * sp() }); } S.o.forEach((o) => (o.y += o.v * dt)); S.o = S.o.filter((o) => o.y < H + 30); }
      if (has('hit')) S.o = S.o.filter((o) => (near(o, p, 34) ? (S.score++, ding(), false) : true));
      if (has('win') && S.score >= P.v.goal) return end('win', `${P.v.goal}점을 모았어요!`);
      if (has('lose') && S.t >= P.v.time) return end('lose', '시간이 다 됐어요.');
    },
    draw(c) { bgSide(c); S.o.forEach((o) => spr(c, R('good'), o.x, o.y, 34)); spr(c, P.hero, S.p.x, S.p.y, 44); },
  },
  tap: {
    setup() { S.g = { x: 320, y: 190, vis: true, cd: 0, mv: 1.2 }; S.pops = []; },
    update(dt) {
      const g = S.g;
      if (!g.vis) { g.cd -= dt; if (g.cd <= 0) { g.vis = true; if (has('loop')) { g.x = rnd(60, 580); g.y = rnd(50, 290); g.mv = 1.3 / sp(); } } }
      else if (has('loop')) { g.mv -= dt; if (g.mv <= 0) { g.x = rnd(60, 580); g.y = rnd(50, 290); g.mv = 1.3 / sp(); } }
      S.pops.forEach((q) => (q.t -= dt)); S.pops = S.pops.filter((q) => q.t > 0);
      if (has('win') && S.score >= P.v.goal) return end('win', `${P.v.goal}번 잡았어요!`);
      if (has('lose') && S.t >= P.v.time) return end('lose', '시간이 다 됐어요.');
    },
    click(x, y) {
      const g = S.g; if (!g.vis || Math.hypot(x - g.x, y - g.y) > 36) return;
      if (has('click')) { g.vis = false; g.cd = 0.5; S.pops.push({ x: g.x, y: g.y, t: 0.4 }); beep(500, 0.05); }
      if (has('hit')) { S.score++; ding(); }
    },
    draw(c) { bgSide(c); spr(c, P.hero, 50, GY, 44); if (S.g.vis) spr(c, R('target'), S.g.x, S.g.y, 60); c.fillStyle = '#ff7a59'; S.pops.forEach((q) => { c.beginPath(); c.arc(q.x, q.y, 34 * (1 - q.t / 0.4) + 10, 0, 7); c.globalAlpha = q.t / 0.4; c.fill(); c.globalAlpha = 1; }); },
  },
  jump: {
    setup() { S.p = { x: 120, y: GY, vy: 0 }; S.o = []; S.sp = 1; S.scroll = 0; },
    key(code) { if (code === 'Space' && has('jump') && S.p.y >= GY) { S.p.vy = -580; beep(520, 0.06); } },
    update(dt) {
      const p = S.p; p.vy += 1500 * dt; p.y += p.vy * dt; if (p.y > GY) { p.y = GY; p.vy = 0; }
      if (has('loop')) { S.scroll += 220 * sp() * dt; S.sp -= dt; if (S.sp <= 0) { S.sp = rnd(1.1, 1.9) / sp(); S.o.push({ x: W + 20, y: GY + 4 }); } S.o.forEach((o) => (o.x -= 230 * sp() * dt)); S.o = S.o.filter((o) => o.x > -30); }
      if (has('hit')) S.o = S.o.filter((o) => (near(o, p, 30) ? (hurt(), false) : true));
      if (has('win') && S.t >= P.v.time) return end('win', '끝까지 달려 도착했어요!');
      if (has('lose') && S.lives <= 0) return end('lose', '목숨이 다 없어졌어요.');
    },
    draw(c) {
      bgSide(c, S.scroll); S.o.forEach((o) => spr(c, R('bad'), o.x, o.y, 38)); spr(c, P.hero, S.p.x, S.p.y, 44, true);
      if (has('win')) { const k = clamp(S.t / P.v.time, 0, 1); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.roundRect(150, 12, 340, 16, 8); c.fill(); c.fillStyle = '#2f9e5b'; c.beginPath(); c.roundRect(150, 12, 340 * k, 16, 8); c.fill(); spr(c, '깃발', 504, 20, 26); }
    },
  },
  cross: {
    setup() { S.p = { c: 7, r: 9 }; S.cars = []; S.lane = LANES.map((r, i) => ({ r, d: i % 2 ? 1 : -1, v: 60 + i * 10, t: rnd(1, 3) })); if (has('loop')) S.lane.forEach((l) => { for (let x = rnd(40, 200); x < W; x += rnd(300, 440)) S.cars.push({ x, r: l.r, d: l.d, v: l.v }); }); },
    key(code) { const m = DIRS[code]; if (!m || !has(m[2])) return; S.p.c = clamp(S.p.c + m[0], 0, 15); S.p.r = clamp(S.p.r + m[1], 0, 9); beep(600, 0.03); },
    update(dt) {
      if (has('loop')) { S.lane.forEach((l) => { l.t -= dt; if (l.t <= 0) { l.t = rnd(2.4, 3.8) / sp(); S.cars.push({ x: l.d > 0 ? -30 : W + 30, r: l.r, d: l.d, v: l.v }); } }); S.cars.forEach((o) => (o.x += o.d * o.v * sp() * dt)); S.cars = S.cars.filter((o) => o.x > -40 && o.x < W + 40); }
      const h = cellXY(S.p);
      if (has('hit') && S.cars.some((o) => o.r === S.p.r && Math.abs(o.x - h.x) < 34)) { S.p = { c: 7, r: 9 }; beep(150, 0.2, 'sawtooth'); }
      if (has('win') && S.p.r === 0) return end('win', '길을 다 건넜어요!');
      if (has('lose') && S.t >= P.v.time) return end('lose', '시간이 다 됐어요.');
    },
    draw(c) {
      bgTop(c);
      for (const r of LANES) { c.fillStyle = '#8a7f76'; c.fillRect(0, r * CELL, W, CELL); c.fillStyle = 'rgba(255,255,255,.6)'; for (let x = 0; x < W; x += 60) c.fillRect(x, r * CELL + CELL - 3, 30, 3); }
      for (let col = 1; col < 16; col += 3) spr(c, R('dest'), col * CELL + 20, 20, 30);
      S.cars.forEach((o) => spr(c, R('bad'), o.x, o.r * CELL + 20, 38));
      const h = cellXY(S.p); spr(c, P.hero, h.x, h.y, 36);
    },
  },
  maze: {
    setup() { S.p = { c: 1, r: 1 }; S.b = [{ c: 10, r: 1, d: 1 }, { c: 12, r: 5, d: 1 }]; S.bt = 0; },
    key(code) {
      const m = DIRS[code]; if (!m || !has(m[2])) return; const nc = S.p.c + m[0], nr = S.p.r + m[1];
      if (nc < 0 || nc > 15 || nr < 0 || nr > 9) return;
      if (isWall(nc, nr) && has('wall')) { beep(140, 0.05); return; }
      S.p = { c: nc, r: nr }; beep(600, 0.03);
    },
    update(dt) {
      if (has('loop')) { S.bt -= dt; if (S.bt <= 0) { S.bt = 0.45 / sp(); S.b.forEach((b) => { const nc = b.c + b.d; if (isWall(nc, b.r)) b.d *= -1; else b.c = nc; }); } }
      if (has('hitBad') && S.b.some((b) => b.c === S.p.c && b.r === S.p.r)) { S.p = { c: 1, r: 1 }; beep(150, 0.2, 'sawtooth'); }
      if (has('win') && S.p.c === 14 && S.p.r === 8) return end('win', '미로를 빠져나왔어요!');
      if (has('lose') && S.t >= P.v.time) return end('lose', '시간이 다 됐어요.');
    },
    draw(c) {
      bgTop(c); const B = PL();
      for (let r = 0; r < 10; r++) for (let col = 0; col < 16; col++) if (MAZE[r][col] === '#') { c.fillStyle = B === PLACES.우주 ? '#6b5647' : '#c9a57f'; c.fillRect(col * CELL, r * CELL, CELL, CELL); c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(col * CELL + 3, r * CELL + 3, CELL - 6, 6); }
      spr(c, R('dest'), 14 * CELL + 20, 8 * CELL + 20, 34);
      S.b.forEach((b) => { const q = cellXY(b); spr(c, R('bad'), q.x, q.y, 34); });
      const h = cellXY(S.p); spr(c, P.hero, h.x, h.y, 36);
    },
  },
  pong: {
    setup() { S.me = { y: 200 }; S.op = { y: 200 }; S.b = { x: 320, y: 200, vx: 0, vy: 0 }; S.serve = 0.6; },
    update(dt) {
      if (has('U') && K('ArrowUp')) S.me.y -= 320 * dt; if (has('D') && K('ArrowDown')) S.me.y += 320 * dt; S.me.y = clamp(S.me.y, 50, 350);
      const b = S.b;
      if (has('loop')) {
        if (!b.vx) { S.serve -= dt; if (S.serve <= 0) { b.vx = (Math.random() < 0.5 ? -1 : 1) * 250 * sp(); b.vy = rnd(-140, 140) * sp(); } }
        S.op.y += clamp(b.y - S.op.y, -200 * sp() * dt, 200 * sp() * dt); S.op.y = clamp(S.op.y, 50, 350);
        b.x += b.vx * dt; b.y += b.vy * dt; if (b.y < 12) { b.y = 12; b.vy = Math.abs(b.vy); } if (b.y > H - 12) { b.y = H - 12; b.vy = -Math.abs(b.vy); }
      }
      if (has('hit')) {
        if (b.vx < 0 && b.x <= 50 && b.x >= 24 && Math.abs(b.y - S.me.y) < 52) { b.vx = Math.abs(b.vx) * 1.05; b.vy += (b.y - S.me.y) * 3; ding(); }
        if (b.vx > 0 && b.x >= W - 50 && b.x <= W - 24 && Math.abs(b.y - S.op.y) < 52) { b.vx = -Math.abs(b.vx) * 1.05; beep(660, 0.05, 'triangle'); }
      }
      const reset = () => { b.x = 320; b.y = 200; b.vx = 0; b.vy = 0; S.serve = 0.8; };
      if (b.x < -20) { S.score2++; beep(200, 0.15, 'sawtooth'); reset(); }
      if (b.x > W + 20) { S.score++; ding(); reset(); }
      if (has('win') && S.score >= P.v.goal) return end('win', `${P.v.goal}점을 먼저 냈어요!`);
      if (has('lose') && S.score2 >= P.v.goal) return end('lose', '상대가 먼저 점수를 냈어요.');
    },
    draw(c) {
      bgTop(c); c.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 0; y < H; y += 30) c.fillRect(W / 2 - 3, y, 6, 16);
      c.fillStyle = '#ff7a59'; c.beginPath(); c.roundRect(28, S.me.y - 45, 16, 90, 8); c.fill(); spr(c, P.hero, 66, S.me.y, 34);
      c.fillStyle = '#2f9e5b'; c.beginPath(); c.roundRect(W - 44, S.op.y - 45, 16, 90, 8); c.fill(); spr(c, '로봇', W - 66, S.op.y, 34);
      spr(c, R('ball'), S.b.x, S.b.y, 26);
    },
  },
  brick: {
    setup() { S.pad = { x: 320 }; S.b = { x: 320, y: 352, vx: 0, vy: 0, on: true }; S.wait = 0.6; S.br = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 8; i++) S.br.push({ x: 62 + i * 74, y: 50 + j * 46, alive: true }); },
    update(dt) {
      if (has('L') && K('ArrowLeft')) S.pad.x -= 380 * dt; if (has('R') && K('ArrowRight')) S.pad.x += 380 * dt; S.pad.x = clamp(S.pad.x, 50, W - 50);
      const b = S.b;
      if (b.on) { b.x = S.pad.x; b.y = 352; if (has('loop')) { S.wait -= dt; if (S.wait <= 0) { b.on = false; b.vx = rnd(-160, 160) * sp(); b.vy = -280 * sp(); } } }
      else {
        b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.x < 12) { b.x = 12; b.vx = Math.abs(b.vx); } if (b.x > W - 12) { b.x = W - 12; b.vx = -Math.abs(b.vx); } if (b.y < 12) { b.y = 12; b.vy = Math.abs(b.vy); }
        if (has('hitPad') && b.vy > 0 && b.y >= 356 && b.y <= 380 && Math.abs(b.x - S.pad.x) < 60) { b.vy = -Math.abs(b.vy); b.vx = clamp(b.vx + (b.x - S.pad.x) * 3, -320, 320); beep(520, 0.04); }
        if (has('hitBrick')) for (const q of S.br) if (q.alive && Math.abs(b.x - q.x) < 36 && Math.abs(b.y - q.y) < 22) { q.alive = false; b.vy = -b.vy; S.score++; ding(); break; }
        if (b.y > H + 20) { if (has('lose')) { S.lives = Math.max(0, S.lives - 1); beep(150, 0.2, 'sawtooth'); if (S.lives <= 0) return end('lose', `${nm(R('ball'))}${josa(nm(R('ball')), '을(를)')} ${P.v.lives}번 놓쳤어요.`); } b.on = true; S.wait = 0.6; }
      }
      if (has('win') && S.br.every((q) => !q.alive)) return end('win', '다 깼어요!');
    },
    draw(c) {
      bgSide(c); S.br.forEach((q) => q.alive && spr(c, R('brick'), q.x, q.y, 40));
      c.fillStyle = '#ff7a59'; c.beginPath(); c.roundRect(S.pad.x - 50, 366, 100, 14, 7); c.fill(); spr(c, P.hero, S.pad.x, 388, 24);
      spr(c, R('ball'), S.b.x, S.b.y, 24);
    },
  },
  snake: {
    setup() { S.h = { c: 3, r: 5 }; S.dir = [1, 0]; S.tail = []; S.g = this.spot(); S.st = 0.3; },
    spot() { for (;;) { const o = { c: Math.floor(rnd(1, 15)), r: Math.floor(rnd(1, 9)) }; if (!(o.c === S.h.c && o.r === S.h.r)) return o; } },
    key(code) { const m = DIRS[code]; if (!m || !has(m[2])) return; S.dir = [m[0], m[1]]; if (!has('loop')) this.step(); },
    step() {
      let nc = S.h.c + S.dir[0], nr = S.h.r + S.dir[1];
      if (nc < 0 || nc > 15 || nr < 0 || nr > 9) { if (has('lose')) return end('lose', '벽에 닿았어요.'); nc = (nc + 16) % 16; nr = (nr + 10) % 10; }
      S.tail.unshift({ c: S.h.c, r: S.h.r }); S.h = { c: nc, r: nr };
      if (has('hit') && nc === S.g.c && nr === S.g.r) { S.score++; ding(); S.g = this.spot(); }
      S.tail.length = Math.min(S.tail.length, S.score);
    },
    update(dt) {
      if (has('loop')) { S.st -= dt; if (S.st <= 0) { S.st = 0.3 / sp(); this.step(); if (S.done) return; } }
      if (has('win') && S.score >= P.v.goal) return end('win', `꼬리가 ${P.v.goal}칸이 됐어요!`);
    },
    draw(c) {
      bgTop(c); const g = cellXY(S.g); spr(c, R('good'), g.x, g.y, 34);
      S.tail.forEach((t) => { const q = cellXY(t); spr(c, R('good'), q.x, q.y, 28); });
      const h = cellXY(S.h); spr(c, P.hero, h.x, h.y, 38);
    },
  },
  explore: {
    setup() { S.p = { x: 50, y: 50 }; S.items = []; for (let i = 0; i < P.v.goal + 2; i++) S.items.push(freeSpot(S.p)); S.bads = [freeSpot(S.p)]; S.bads.forEach((b) => Object.assign(b, { t: freeSpot() })); },
    update(dt) {
      moveFree(S.p, 200, dt, has('L') && K('ArrowLeft'), has('R') && K('ArrowRight'), has('U') && K('ArrowUp'), has('D') && K('ArrowDown'));
      if (has('loop')) S.bads.forEach((b) => { const d = Math.hypot(b.t.x - b.x, b.t.y - b.y); if (d < 8) b.t = freeSpot(); else { const ox = b.x, oy = b.y; b.x += (b.t.x - b.x) / d * 100 * sp() * dt; b.y += (b.t.y - b.y) / d * 100 * sp() * dt; if (onRock(b)) { b.x = ox; b.y = oy; b.t = freeSpot(); } } });
      if (has('hitGood')) S.items = S.items.filter((o) => (near(o, S.p, 30) ? (S.score++, ding(), false) : true));
      if (has('hitBad') && S.bads.some((b) => near(b, S.p, 30))) hurt();
      if (has('win') && S.score >= P.v.goal) return end('win', `${P.v.goal}개를 다 모았어요!`);
      if (has('lose') && S.lives <= 0) return end('lose', '목숨이 다 없어졌어요.');
    },
    draw(c) { bgTop(c); rocks(c); S.items.forEach((o) => spr(c, R('good'), o.x, o.y, 30)); S.bads.forEach((b) => spr(c, R('bad'), b.x, b.y, 38)); spr(c, P.hero, S.p.x, S.p.y, 38, true); },
  },
  race: {
    setup() { S.p = { x: 320, y: 320 }; S.o = []; S.sp = 0.5; S.dist = 0; S.slow = 0; S.scroll = 0; S.FIN = 25; },
    update(dt) {
      if (has('L') && K('ArrowLeft')) S.p.x -= 260 * dt; if (has('R') && K('ArrowRight')) S.p.x += 260 * dt; S.p.x = clamp(S.p.x, 190, 450);
      if (has('loop')) {
        S.slow -= dt; const v = (S.slow > 0 ? 0.45 : 1) * sp(); S.dist += v * dt; S.scroll += v * 320 * dt;
        S.sp -= dt; if (S.sp <= 0) { S.sp = rnd(0.9, 1.6) / sp(); S.o.push({ x: [220, 320, 420][Math.floor(rnd(0, 3))], y: -30 }); }
        S.o.forEach((o) => (o.y += 200 * v * dt)); S.o = S.o.filter((o) => o.y < H + 40);
      }
      if (has('hit')) S.o.forEach((o) => { if (!o.h && near(o, S.p, 34)) { o.h = true; S.slow = 1.2; beep(150, 0.2, 'sawtooth'); } });
      if (has('win') && S.dist >= S.FIN) return end('win', '결승선에 닿았어요!');
      if (has('lose') && S.t >= P.v.time) return end('lose', '시간 안에 못 갔어요.');
    },
    draw(c) {
      bgTop(c); c.fillStyle = '#8a7f76'; c.fillRect(160, 0, 320, H); c.fillStyle = '#fff'; c.fillRect(160, 0, 6, H); c.fillRect(474, 0, 6, H);
      c.fillStyle = 'rgba(255,255,255,.7)'; for (let y = (S.scroll % 60) - 60; y < H; y += 60) { c.fillRect(268, y, 6, 30); c.fillRect(368, y, 6, 30); }
      const left = S.FIN - S.dist; if (left < 1.2) { const fy = 320 - left * 280; for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#2b2420' : '#fff'; c.fillRect(166 + i * 19.25, fy - 8, 19.25, 16); } }
      S.o.forEach((o) => spr(c, R('bad'), o.x, o.y, 40)); spr(c, P.hero, S.p.x, S.p.y, 42);
      if (has('win')) { const k = clamp(S.dist / S.FIN, 0, 1); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.roundRect(600, 40, 16, 320, 8); c.fill(); c.fillStyle = '#2f9e5b'; c.beginPath(); c.roundRect(600, 360 - 320 * k, 16, 320 * k, 8); c.fill(); spr(c, '깃발', 608, 24, 24); }
    },
  },
  tag: {
    setup() { S.a = { x: 60, y: 200 }; S.b = { x: 580, y: 200 }; },
    update(dt) {
      moveFree(S.a, 190, dt, has('A') && K('ArrowLeft'), has('A') && K('ArrowRight'), has('A') && K('ArrowUp'), has('A') && K('ArrowDown'));
      moveFree(S.b, 200, dt, has('B') && K('KeyA'), has('B') && K('KeyD'), has('B') && K('KeyW'), has('B') && K('KeyS'));
      if (has('hit') && near(S.a, S.b, 34)) { S.score++; ding(); const cs = [{ x: 40, y: 40 }, { x: 600, y: 40 }, { x: 40, y: 360 }, { x: 600, y: 360 }]; S.b = cs.sort((p, q) => Math.hypot(q.x - S.a.x, q.y - S.a.y) - Math.hypot(p.x - S.a.x, p.y - S.a.y))[0]; S.b = { ...S.b }; }
      if (has('win') && S.score >= P.v.goal) return end('win', `${nm(P.hero)}${josa(nm(P.hero), '이(가)')} ${P.v.goal}번 잡았어요!`, `${nm(P.hero)} 이겼다!`);
      if (has('win2') && S.t >= P.v.time) return end('win', `${nm(R('hero2'))}${josa(nm(R('hero2')), '이(가)')} 끝까지 버텼어요!`, `${nm(R('hero2'))} 이겼다!`);
    },
    draw(c) { bgTop(c); rocks(c); spr(c, R('hero2'), S.b.x, S.b.y, 38); spr(c, P.hero, S.a.x, S.a.y, 38); },
  },
};
const GM = () => GAME[P.item];
const ctx = () => $('#cv') && $('#cv').getContext('2d');
function newRun() { S = { t: 0, score: 0, score2: 0, lives: P.v.lives || 3, inv: 0, run: false, done: false }; GM().setup(); }
function padHtml() {
  const p = IT().pad, b = (code, t, cls = '', lab) => `<button data-k="${code}" class="${cls}" aria-label="${lab || t}">${t}</button>`;
  const arrows = (u, l, d, r, who) => `<div class="grp">${who ? `<div class="pl">${who}</div>` : ''}<span></span>${b(u[0], u[1])}<span></span>${b(l[0], l[1])}${b(d[0], d[1])}${b(r[0], r[1])}</div>`;
  const AR = [['ArrowUp', '↑'], ['ArrowLeft', '←'], ['ArrowDown', '↓'], ['ArrowRight', '→']];
  if (p === 'lr') return b('ArrowLeft', '←', '', '왼쪽') + b('ArrowRight', '→', '', '오른쪽');
  if (p === 'ud') return b('ArrowUp', '↑', '', '위') + b('ArrowDown', '↓', '', '아래');
  if (p === 'space') return b('Space', '점프 (스페이스)', 'wide');
  if (p === 'udlr') return arrows(...AR);
  if (p === 'two') return arrows(...AR, '술래: 방향키') + arrows(['KeyW', 'W'], ['KeyA', 'A'], ['KeyS', 'S'], ['KeyD', 'D'], '도망: W A S D');
  return '';
}
function mountGame() {
  const el = $('#playBox'); if (!el) return;
  cancelAnimationFrame(raf); raf = 0; keys = {};
  if (!ready()) { S = null; el.innerHTML = `<p class="empty">카드 3장을 고르면 여기서 내 게임을 해 볼 수 있어요.</p>`; return; }
  el.innerHTML = `<div class="hud" id="hud"></div><div class="stagebox"><canvas id="cv" width="${W}" height="${H}" aria-label="내 게임 화면"></canvas><div class="over" id="over"></div></div>
    <div class="pad">${padHtml()}</div><p class="tip">${IT().pad === 'mouse' ? '게임 화면을 마우스나 손가락으로 눌러요.' : '키보드로 해도 되고, 아래 단추를 눌러도 돼요.'}</p>`;
  el.querySelectorAll('.pad button').forEach((b) => {
    const k = b.dataset.k;
    b.onpointerdown = (e) => { e.preventDefault(); if (!keys[k]) { keys[k] = true; if (S && S.run && !S.done && GM().key) GM().key(k); } };
    b.onpointerup = b.onpointerleave = b.onpointercancel = () => (keys[k] = false);
  });
  $('#cv').onpointerdown = (e) => { if (!S || !S.run || S.done || !GM().click) return; const r = e.target.getBoundingClientRect(); GM().click((e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height); };
  newRun(); showStart(); last = performance.now(); raf = requestAnimationFrame(frame);
}
function showStart() {
  const o = $('#over'); o.hidden = false;
  const n = P.script.length;
  o.innerHTML = `<div><b>${esc(P.name.trim() || '내 게임')}</b><p>${n ? `블록 ${n}개로 만든 게임이에요.` : '아직 블록이 없어요.<br>블록이 없으면 아무 일도 안 일어나요.'}</p><button class="btn go" id="startBtn">▶ 해 보기</button></div>`;
  $('#startBtn').onclick = () => { o.hidden = true; S.run = true; $('#cv').focus(); };
}
function end(kind, msg, title) {
  S.done = true; const o = $('#over'); o.hidden = false;
  if (kind === 'win') { beep(660, 0.1, 'triangle'); setTimeout(() => beep(990, 0.15, 'triangle'), 120); } else beep(180, 0.3, 'sawtooth');
  o.innerHTML = `<div><b>${esc(title || (kind === 'win' ? '🏆 이겼다!' : '😢 졌다!'))}</b><p>${esc(msg)}</p><button class="btn go" id="againBtn">다시 하기</button></div>`;
  $('#againBtn').onclick = () => { newRun(); o.hidden = true; S.run = true; };
  $('#againBtn').focus();
}
function hud() {
  const el = $('#hud'); if (!el || !S) return; const it = IT(), out = [];
  if (usesAny('time')) out.push(`⏰ ${it.blocks.some((b) => has(b.id) && b.s === 3 && b.uses.includes('time')) ? '남은 시간 ' + Math.max(0, Math.ceil(P.v.time - S.t)) : Math.floor(S.t)}초`);
  if (usesAny('score')) out.push(`⭐ ${SCORE_NM[P.item] || '점수'} ${S.score}`);
  if (usesAny('lives')) out.push(S.lives > 0 ? '❤️'.repeat(S.lives) : '💔 0');
  if (usesAny('pong')) out.push(`나 ${S.score} : ${S.score2} 상대`);
  if (usesAny('race') && !has('win')) out.push('🏁 달리는 중');
  const html = out.map((t) => `<span>${esc(t)}</span>`).join('') || '<span style="border-style:dashed;color:var(--soft)">점수·목숨·시간은 ③에서 넣어요</span>';
  if (el.innerHTML !== html) el.innerHTML = html;
}
function frame(ts) {
  const dt = Math.min(0.05, (ts - last) / 1000); last = ts;
  if (S && S.run && !S.done) { if (!(IT().timeNeedsLoop && !has('loop'))) S.t += dt; if (S.inv > 0) S.inv -= dt; GM().update(dt); }
  const c = ctx(); if (!c || !S) return;
  GM().draw(c); snow(c, dt); hud();
  raf = requestAnimationFrame(frame);
}
function snow(c, dt) {
  if (!flakes.length) for (let i = 0; i < (RM ? 0 : 40); i++) flakes.push({ x: rnd(0, W), y: rnd(0, H), r: rnd(1.5, 3.5), v: rnd(20, 50) });
  c.fillStyle = 'rgba(255,255,255,.85)';
  for (const f of flakes) { f.y += f.v * dt; f.x += Math.sin(f.y / 30) * 0.3; if (f.y > H) { f.y = -5; f.x = rnd(0, W); } c.beginPath(); c.arc(f.x, f.y, f.r, 0, 7); c.fill(); }
}
const GAME_KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'KeyW', 'KeyA', 'KeyS', 'KeyD'];
addEventListener('keydown', (e) => {
  if (!S || !GAME_KEYS.includes(e.code) || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
  if (!S.run) return;
  e.preventDefault();
  if (!keys[e.code]) { keys[e.code] = true; if (!S.done && GM().key) GM().key(e.code); }
});
addEventListener('keyup', (e) => { keys[e.code] = false; });
addEventListener('blur', () => (keys = {}));

// ─────────── 게임 꾸러미: 선생님께 내기 · 폰으로 받기 ───────────
// 게임 하나 = 아래 칸만. 그림·소리는 engine.js 가 그려요(아이 이름·사진은 넣지 않아요)
const GAME_FIELDS = ['item', 'hero', 'place', 'name', 'dev', 'roles', 'v', 'script'];
function packGame(p) { const o = { ver: 1 }; GAME_FIELDS.forEach((k) => (o[k] = p[k])); return o; }
// 들어온 게임을 엔진이 아는 값만 남겨 깨끗하게. 이상하면 null
function cleanGame(d) {
  if (!d || typeof d !== 'object' || !ITEMS[d.item] || !PEOPLE.includes(d.hero) || !PLACES[d.place]) return null;
  const it = ITEMS[d.item], out = { item: d.item, hero: d.hero, place: d.place, roles: {}, v: {}, script: [] };
  out.name = String(d.name || '').replace(/[\u0000-\u001f]/g, '').slice(0, 24);
  out.dev = String(d.dev || '').replace(/[\u0000-\u001f]/g, '').slice(0, 16);
  for (const r of Object.keys(it.roles)) { const k = d.roles && d.roles[r], pool = ROLE_POOL[r] || THINGS; out.roles[r] = pool.includes(k) && k !== d.hero ? k : it.roles[r]; }
  for (const k of Object.keys(it.v)) { const x = d.v && d.v[k]; out.v[k] = VALS[k].opts.includes(x) ? x : it.v[k]; }
  const ids = it.blocks.map((b) => b.id);
  (Array.isArray(d.script) ? d.script : []).forEach((id) => { if (ids.includes(id) && !out.script.includes(id)) out.script.push(id); });
  return out;
}
const b64u = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)));
function encodeGame(p) { return b64u(JSON.stringify(packGame(p))); }
function decodeGame(s) { try { return cleanGame(JSON.parse(unb64u(String(s || '')))); } catch { return null; } }
