import { define } from '../../rules.js';
const R = 'repeat';
export default define({
  id: 'wall', art: '<path d="M5 54L17 38L29 44L43 26L59 32M5 44V54M17 28V38M59 22V32M17 28L29 34M5 44L17 28M29 34V44M40 27V11H54V30M37 11V6H42V11H45V6H49V11H52V6H57V11Z"/>',
  name: '만리장성', where: '중국', star: 1, learn: '반복, 무늬 찾기', lead: '산등성이를 따라 성벽과 망루를 이어요.', finish: '만리장성을 완성했어요!', tap: '성벽', init: { x: 0 }, gauge: ['자리', 'x', '칸'],
  types: {
    wall: { label: '성벽 쌓기', kind: 'build', icon: 'wall', act: (c) => ({ k: 'wall', x: c.x }) },
    tower: { label: '망루 세우기', kind: 'build', icon: 'tower', act: (c) => ({ k: 'tower', x: c.x }) },
    go: { label: '앞으로 □칸 가기', kind: 'move', icon: 'go', opts: [1, 2, 3, 4], def: 1, act: (c, v) => { c.x += v; } },
  },
  stages: [
    { id: 's1', name: '첫 성벽', learn: '순서', title: '성벽 끝에 망루를 세워요', say: '성벽을 쌓고 앞으로 1칸, 또 쌓고 1칸! 세 번째 자리에는 망루를 세워 주세요.', tip: '「지어 보기」를 먼저 눌러 봐요. 그다음 모자란 블록을 이어 붙여요.', think: '성벽 두 칸 다음 자리에는 무엇이 필요할까요?', what: '성벽', bad: '설계도와 달라요. 성벽, 성벽, 망루 순서로 한 칸씩 놓아 봐요.',
      palette: ['wall', 'tower', 'go'], start: [['wall'], ['go', 1], ['wall']], answer: [['wall'], ['go', 1], ['wall'], ['go', 1], ['tower']], done: '첫 망루가 섰어요!', fact: '망루는 적이 오는지 살피는 곳이에요. 낮에는 연기, 밤에는 횃불로 소식을 알렸어요.' },
    { id: 's2', name: '긴 성벽', learn: '반복', title: '성벽을 8칸 이어요', say: '쌓고 가고, 쌓고 가고! 똑같은 일을 몇 번 하면 8칸이 될까요?', tip: '「2번 반복하기」의 흰 숫자를 눌러서 바꿔 봐요.', think: '한 번 반복할 때 성벽이 한 칸 생겨요. 8칸이면 몇 번일까요?', what: '성벽', unit: '칸', bad: '성벽이 설계도를 벗어났어요. 한 칸씩 가고, 모두 8칸이에요.',
      palette: ['wall', 'go', R], start: [[R, 2, [['wall'], ['go', 1]]]], answer: [[R, 8, [['wall'], ['go', 1]]]], done: '성벽이 산을 넘어가요!', fact: '만리장성은 한 번에 지은 것이 아니에요. 2,000년이 넘는 동안 여러 나라가 이어 지었어요.' },
    { id: 's3', name: '무늬 찾기', learn: '무늬를 반복하기', title: '성벽 2칸마다 망루를 세워요', say: '성벽, 성벽, 망루가 네 번 되풀이돼요. 그런데 반복 안에 빠진 것이 있어요!', tip: '먼저 지어 보고 설계도와 견줘 봐요.', think: '되풀이되는 무늬는 「성벽, 성벽, 망루」예요. 지금 반복 안에는 성벽이 몇 번 있나요?', what: '성벽과 망루', bad: '무늬가 달라요. 「성벽, 성벽, 망루」가 한 묶음이에요.',
      palette: ['wall', 'tower', 'go', R], start: [[R, 4, [['wall'], ['go', 1], ['tower'], ['go', 1]]]], answer: [[R, 4, [['wall'], ['go', 1], ['wall'], ['go', 1], ['tower'], ['go', 1]]]], done: '긴 무늬도 반복으로 만들었어요!', fact: '중국이 잰 만리장성의 길이는 모두 더해 2만 km가 넘어요.' },
  ],
  tint: ['성벽', '망루 지붕'], num: { label: '망루는 □개', icon: 'tower', opts: [2, 3, 4, 6], story: (n) => `망루 ${n}개` },
  mine: { name: '나만의 성벽', title: '나만의 만리장성으로 바꿔요', say: '장소와 색을 골라요. 망루 수를 바꿔도 돼요. 친구와 다른 성벽을 만들어요!', fact: '성벽 위의 길은 말과 병사가 나란히 지나갈 만큼 넓은 곳도 있어요.' },
  fact: '만리장성은 1987년에 유네스코 세계유산이 됐어요.',
});
