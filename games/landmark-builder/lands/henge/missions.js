import { define } from '../../rules.js';
const R = 'repeat', A = [30, 36, 45, 60, 72, 90, 120];
export default define({
  id: 'henge', art: '<path d="M4 54H60M8 54V24H16V54M24 54V24H32V54M5 24V16H35V24ZM42 54V28H50V54M56 54V38"/>',
  name: '스톤헨지', where: '영국', star: 3, learn: '각도', lead: '돌을 같은 각도로 돌려 둥글게 세워요.', finish: '스톤헨지를 완성했어요!', tap: '스톤헨지', init: { a: 0, r: 10 }, gauge: ['각도', 'a', '도'],
  types: {
    stone: { label: '돌 세우기', kind: 'build', icon: 'henge', act: (c) => ({ a: c.a % 360, r: c.r }) },
    turn: { label: '□도 돌기', kind: 'move', icon: 'turn', opts: A, def: 90, act: (c, v) => { c.a += v; } },
    rad: { label: '원 크기를 □로 정하기', kind: 'var', icon: 'set', opts: [5, 10], def: 10, act: (c, v) => { c.r = v; } },
  },
  stages: [
    { id: 's1', name: '돌 4개', learn: '각도', title: '돌 4개를 둥글게 세워요', say: '한 바퀴는 360도예요. 돌을 세우고 90도씩 돌면 네 방향에 돌이 서요.', tip: '먼저 지어 보고, 숫자 하나를 바꿔 봐요.', think: '60도씩 돌면 돌 사이가 좁아요. 360도를 4로 나누면 몇 도일까요?', what: '돌', bad: '돌 사이 각도가 달라요. 360÷4를 생각해 봐요.', dup: '같은 자리에 돌이 겹쳤어요. 돌을 세운 다음에는 돌아야 해요.',
      palette: ['stone', 'turn', R], start: [[R, 4, [['stone'], ['turn', 60]]]], answer: [[R, 4, [['stone'], ['turn', 90]]]], done: '네 방향에 돌이 섰어요!', fact: '스톤헨지는 5,000년쯤 전부터 짓기 시작했어요. 가장 큰 돌은 30톤이나 돼요.' },
    { id: 's2', name: '돌 12개', learn: '각도 계산', title: '돌 12개로 원을 만들어요', say: '돌이 12개면 몇 도씩 돌아야 할까요? 반복하는 수도 함께 바꿔 주세요.', tip: '360을 돌의 수로 나누면 돼요.', think: '360÷12는 얼마일까요?', what: '돌', bad: '돌 사이 각도가 달라요. 360÷12를 생각해 봐요.', dup: '한 바퀴를 넘어 돌이 겹쳤어요. 돌은 12개예요.',
      palette: ['stone', 'turn', R], start: [[R, 6, [['stone'], ['turn', 45]]]], answer: [[R, 12, [['stone'], ['turn', 30]]]], done: '커다란 돌 원이 생겼어요!', fact: '돌 위에 가로돌을 얹은 모양이에요. 떨어지지 않게 돌에 홈을 파서 끼웠어요.' },
    { id: 's3', name: '두 겹 원', learn: '각도와 변수', title: '안쪽에 돌 5개를 더 세워요', say: '바깥 원은 다 됐어요. 안쪽 작은 원에는 돌이 5개예요. 그런데 한 바퀴가 딱 맞지 않아요!', tip: '아래쪽 반복이 안쪽 원이에요.', think: '안쪽은 돌이 5개예요. 360÷5는 얼마일까요?', what: '돌', bad: '돌 자리가 달라요. 안쪽 원은 360÷5를 생각해 봐요.', dup: '같은 자리에 돌이 겹쳤어요.',
      palette: ['stone', 'turn', 'rad', R], start: [['rad', 10], [R, 12, [['stone'], ['turn', 30]]], ['rad', 5], [R, 5, [['stone'], ['turn', 60]]]], answer: [['rad', 10], [R, 12, [['stone'], ['turn', 30]]], ['rad', 5], [R, 5, [['stone'], ['turn', 72]]]], done: '두 겹 원이 딱 맞아요!', fact: '여름에 낮이 가장 긴 날, 가운데에 서서 보면 해가 돌길 쪽에서 떠올라요.' },
  ],
  tint: ['돌', '가로돌'], num: { label: '바깥 돌은 □개', icon: 'henge', opts: [8, 10, 12, 15], story: (n) => `바깥 돌 ${n}개` },
  mine: { name: '나만의 돌 원', title: '나만의 스톤헨지로 바꿔요', say: '장소와 색을 골라요. 바깥 돌이 몇 개인지도 정해요. 친구와 다른 스톤헨지를 만들어요!', fact: '왜 지었는지는 아직 수수께끼예요. 해와 계절을 살피던 곳이라는 생각이 많아요.' },
  fact: '스톤헨지는 1986년에 유네스코 세계유산이 됐어요.',
});
