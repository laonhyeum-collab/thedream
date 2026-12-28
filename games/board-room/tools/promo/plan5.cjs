// 다섯째 묶음 67~73
const J = JSON.stringify, BOT = (L) => `g.noWild=true; const BL=${J(L)}; g.bot=(s,L)=>BL.length?BL.shift():L[0];`, MINE = (A) => A.wait(() => __b.mine, 8);
module.exports = {
  notake: { no: 67, game: 'no-take', app: '이 카드 받을래', seed: 4, num: 2, cd: [2], setup: 's.now=24; s.got[0]=[22,23]; s.got[1]=[7,16]; s.score=[22,23]; s.pot=3; s.d=s.d.filter((v)=>![24,22,23,7,16].includes(v)); s.d.push(12);' + BOT(['no']), bg: '#E8C98F', fg: '#3A2412', ac: '#A8321F', ln: '#B8743A', L: [
    ['카드의 수가|*곧 벌점!*', '카드의 수가, 곧 벌점!'], ['받기 싫으면|*칩 내고 넘겨요*', '받기 싫으면, 칩을 내고 넘겨요.', 2.8], ['다시 돌아온 *24*|받을까요? 말까요?', '다시 돌아온 이십사. 받을까요? 말까요?', 4.6], ['정답은 *받기!*', '정답은, 받기!', 2.4], ['22, 23, 24면|*22만 벌점!*', '이십이, 이십삼, 이십사. 이어지면, 이십이만 벌점!', 3.4]],
    end: ['받는다고 하셨어요?', '받을까 넘길까 고민하는|숫자 카드놀이'],
    run: async (A) => { await A.say(0); await A.say(1, [[0.8, () => A.btn('넘기기')]]); await MINE(A); await A.say(2); await A.say(3, [[0.3, () => A.btn('카드 받기')]]); await A.say(4); const s = await A.st(); console.log(J(s.got), J(s.score), J(s.chip)); } },
  egg: { no: 68, game: 'egg-run', app: '마당 한 바퀴 기억', seed: 4, num: 2, cd: [4], setup: 's.mid=[5,3,0,7,6,2,1,4]; s.ring=[0,3,1,2,4,5,6,7,0,4,2,3,1,5,7,6];' + BOT([5]), bg: '#CFE08A', fg: '#33301A', ac: '#A8321F', ln: '#7FA85A', L: [
    ['앞 칸과 *같은 그림*을|뒤집어요', '앞 칸과 같은 그림을 뒤집어요!'], ['*맞으면* 한 칸 앞으로', '맞으면, 한 칸 앞으로!', 2.6], ['또 맞혔다!|*한 번 더*', '또 맞혔다! 한 번 더!', 2.6], ['앗, *달라요.*|로봇 차례', '앗, 달라요. 로봇 차례.', 3.4], ['로봇이 뒤집은 그림|*어디였죠?*', '방금 로봇이 뒤집은 그림, 어디였죠?', 4.4], ['*기억했다!*', '기억했다!', 2.6]],
    end: ['어디였는지 기억하셨어요?', '그림 자리를 외워 달리는|기억력 놀이'],
    run: async (A) => { await A.say(0); await A.say(1, [[0.3, () => A.tapGo(1)]]); await MINE(A); await A.say(2, [[0.3, () => A.tapGo(6)]]); await MINE(A); await A.say(3, [[0.2, () => A.tapGo(3)]]); await MINE(A); await A.say(4); await A.say(5, [[0.2, () => A.tapGo(5)]]); console.log(J((await A.st()).at)); } },
  row: { no: 69, game: 'long-row', app: '커지는 줄', seed: 4, num: 2, cd: [3], setup: 's.now=7; s.bag.push(11,16,25); s.row[0]=[1,null,null,null,null,null,null,14,null,null,19,null,null,null,28,null]; s.row[1]=[null,3,null,null,null,12,null,null,17,null,null,null,24,null,null,30]; s.used=[1,14,19,28];', bg: '#9CC46A', fg: '#24361A', ac: '#8F2A1A', ln: '#5E8A3A', L: [
    ['나온 수를 적어서|*점점 커지는 줄* 만들기', '나온 수를 적어서, 점점 커지는 줄을 만들어요!'], ['7은 *앞쪽에*', '칠은 앞쪽에.', 2.6], ['25는 *뒤쪽에*', '이십오는 뒤쪽에.', 2.6], ['이번엔 *16!*|어디에 적을까요?', '이번엔 십육! 어디에 적을까요?', 4.6], ['14와 19 *사이!*', '십사와 십구 사이!', 2.6], ['한 번 적으면|*옮길 수 없어요*', '한 번 적으면, 옮길 수 없어요.', 2.4]],
    end: ['몇 번째 칸에 적으셨어요?', '수의 크기를 어림하는|줄 만들기 놀이'],
    run: async (A) => { await A.say(0); await A.say(1, [[0.6, () => A.tapGo(3)]]); await MINE(A); await A.say(2, [[0.6, () => A.tapGo(12)]]); await MINE(A); await A.say(3); await A.say(4, [[0.3, () => A.tapGo(8)]]); await A.say(5); console.log(J((await A.st()).row[0])); } },
  king: { no: 70, game: 'king-seat', app: '조선 임금 자리', seed: 4, num: 2, cd: [3], setup: 's.on={4:[2]}; s.hand[0]=[[2,2],[6,3],[12,2],[0,2]]; s.hand[1]=[[6,2],[8,2],[10,2],[13,2]];' + BOT([[0, 6], ['pass']]), bg: '#8F2F22', fg: '#FFF3DC', ac: '#FFD35A', ln: '#E9B44C', L: [
    ['역사 카드를|*임금 자리에!*', '역사 카드를, 임금 자리에 놓아요!'], ['훈민정음을 만든 임금?|*세종!*', '훈민정음을 만든 임금은? 세종!', 3.4], ['로봇은 *임진왜란*을|선조 자리에', '로봇은 임진왜란을, 선조 자리에.', 3], ['이순신이 바다를 지킨 건|*어느 임금 때?*', '이순신이 바다를 지킨 건, 어느 임금 때일까요?', 4.6], ['정답은 *선조!*', '정답은, 선조!', 3.2]],
    end: ['수원 화성은 어느 임금 때일까요?', '임금과 사건을 잇는|한국사 카드놀이'],
    run: async (A) => { await A.say(0); await A.say(1, [[1, () => A.tapUi('i', 0)], [2.3, () => A.tapGo([0, 2])]]); await A.say(2); await MINE(A); await A.say(3); await A.say(4, [[0.2, () => A.tapUi('i', 0)], [1.1, () => A.tapGo([0, 6])]]); const s = await A.st(); console.log(J(s.on), J(s.hand[0])); } },
  sixth: { no: 71, game: 'six-row', app: '여섯 번째는 싫어', seed: 4, num: 2, cd: [2], setup: 's.row=[[12],[20,23,27,31,33],[41],[52]]; s.hand[0]=[8,34,45,58]; s.hand[1]=[14,19,48,56];' + BOT([['c', 0], ['c', 2]]), bg: '#F2D9A8', fg: '#3A2412', ac: '#B3341F', ln: '#C99A62', L: [
    ['모두 *한꺼번에*|카드를 내요', '모두 한꺼번에, 카드를 내요!'], ['작은 수부터|*가까운 줄에 척!*', '작은 수부터, 가까운 줄에 척!', 4.2], ['34를 내면|*어떻게 될까요?*', '삼십사를 내면, 어떻게 될까요?', 4.4], ['여섯 번째라서|*다섯 장 몽땅!*', '여섯 번째라서, 다섯 장 몽땅!', 4], ['소 그림이 *벌점!*', '소 그림이 벌점!', 2.2]],
    end: ['여러분이라면 뭘 내실래요?', '눈치와 셈이 함께하는|숫자 카드놀이'],
    run: async (A) => { await A.say(0); await A.say(1, [[0.2, () => A.tapGo(['c', 2])]]); await MINE(A); await A.say(2); await A.say(3, [[0.1, () => A.tapGo(['c', 1])]]); await A.wait(() => __b.s.score[0] > 0, 4); await A.say(4); const s = await A.st(); console.log(J(s.row), J(s.score)); } },
  snake: { no: 72, shot: 9, game: 'long-snake', app: '알록달록 긴 뱀', seed: 4, num: 2, setup: "s.sn=[{id:1,c:[['H',0],[0,2]]},{id:2,c:[[4,0]]}]; s.k=3; s.now=[2,1]; s.d.push([4,'T'],[3,'T'],[1,3]);" + BOT([[1, 1]]), bg: '#5E8A3A', fg: '#FFFDF0', ac: '#FFE24A', ln: '#CFE08A', L: [
    ['색이 같으면|*뱀이 길어져요*', '색이 같으면, 뱀이 길어져요!'], ['끝 색에 맞춰|*착!*', '끝에 있는 색과 똑같은 조각을, 착!', 2.4], ['로봇도 *잇고*', '로봇도, 이어 붙이고.', 2.2], ['*꼬리 조각*이 나왔다!|색이 맞을까요?', '꼬리 조각이 나왔다! 색이 맞을까요?', 3.4], ['뱀 완성! *다섯 조각*|모두 내 것', '뱀 완성! 다섯 조각, 모두 내 것!', 3.2]],
    end: ['가장 긴 뱀, 몇 조각까지 만들까요?', '색을 맞춰 이어 붙이는|뱀 만들기 놀이'],
    run: async (A) => { await A.say(0); await A.say(1, [[0.7, () => A.tapGo([1, 1])]]); await A.say(2); await MINE(A); await A.say(3); await A.say(4, [[0.2, () => A.tapGo([1, 1])]]); const s = await A.st(); console.log(J(s.sn), J(s.score)); } },
  step: { no: 73, game: 'step12', app: '차곡차곡 열둘', seed: 4, num: 2, cd: [2], setup: 's.pile=[[1,2,3,4,5,6],[1,2],[],[]]; s.hand[0]=[11,7,4,8,2]; s.goal[0][s.goal[0].length-1]=9; s.goal[0][s.goal[0].length-2]=5;', bg: '#B9824A', fg: '#FFF8E6', ac: '#FFE07A', ln: '#F6E2A6', L: [
    ['1부터 12까지|*차례로 쌓아요*', '일부터 십이까지, 차례로 쌓아요!'], ['내 더미를|*먼저 비우면 승리!*', '내 더미를 먼저 비우면 승리!'], ['더미의 *9*를 내려면|뭐부터 낼까요?', '더미의 구를 내려면, 뭐부터 낼까요?', 4.6], ['*7, 8, 9!*', '칠, 팔, 구!', 4.6], ['더미가|*한 장* 줄었다!', '더미가 한 장 줄었다!', 2.4]],
    end: ['다음 5는 어떻게 낼까요?', '차례를 내다보며 쌓는|숫자 카드놀이'],
    run: async (A) => { await A.say(0); await A.say(1, [[0.4, () => A.ring('id', 'goal', 2)]]); await A.say(2); await A.say(3, [[0.1, () => A.tap('h1')], [0.8, () => A.tapGo(['h', 1, 0])], [1.6, () => A.tap('h2')], [2.3, () => A.tapGo(['h', 2, 0])], [3.1, () => A.tap('goal')], [3.8, () => A.tapGo(['g', 0, 0])]]); await A.say(4); const s = await A.st(); console.log(J(s.pile[0]), J(s.goal[0])); } },
};
