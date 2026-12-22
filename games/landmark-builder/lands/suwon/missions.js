import { define } from '../../rules.js';
const R = 'repeat';
export default define({
  id: 'suwon', art: '<path d="M4 26Q12 24 16 14H48Q52 24 60 26ZM16 26V36M48 26V36M6 36H58V56H6ZM25 56V48Q32 39 39 48V56M6 46H22M42 46H58"/>',
  name: '수원 화성', where: '한국 수원', star: 3, learn: '신호, 조건', lead: '거중기로 돌을 들어 성벽을 쌓아요.', finish: '수원 화성을 완성했어요!', tap: '수원 화성', init: { n: 0, x: 0 }, gauge: ['돌', 'n', '개'], gaugeOff: 's3',
  types: {
    hook: { label: '돌 묶기', kind: 'move', icon: 'hook', act: () => ({ k: 'hook' }) },
    lift: { label: '들어 올리기', kind: 'move', icon: 'lift', act: () => ({ k: 'lift' }) },
    put: { label: '성벽에 내려놓기', kind: 'build', icon: 'stone', act: (c) => ({ k: 'put', n: ++c.n }) },
    send: { label: '「영차」 신호 보내기', kind: 'event', icon: 'signal', send: 'suwon' },
    recv: { label: '「영차」 신호를 받으면', kind: 'event', icon: 'hear', body: true, when: 'suwon' },
    wall: { label: '성벽 쌓기', kind: 'build', icon: 'wall', act: (c) => ({ k: 'wall', x: c.x }) },
    tower: { label: '포루 세우기', kind: 'build', icon: 'gate', act: (c) => ({ k: 'tower', x: c.x }) },
    go: { label: '옆으로 □칸 가기', kind: 'move', icon: 'go', opts: [1, 2, 3], def: 1, act: (c, v) => { c.x += v; } },
  },
  stages: [
    { id: 's1', name: '거중기', learn: '순서', title: '거중기로 돌을 옮겨요', say: '거중기는 무거운 돌을 드는 기계예요. 돌을 묶고, 들어 올리고, 성벽에 내려놓아요.', tip: '순서가 바뀌면 돌이 안 움직여요.', think: '돌을 묶었어요. 내려놓기 전에 무엇을 해야 할까요?', what: '돌', order: true, bad: '순서가 달라요. 묶기, 들어 올리기, 내려놓기 차례예요.', few: '아직 끝나지 않았어요. 묶기, 들어 올리기, 내려놓기가 모두 있어야 해요.', over: '돌 하나만 옮기면 돼요.',
      palette: ['hook', 'lift', 'put'], start: [['hook'], ['put']], answer: [['hook'], ['lift'], ['put']], done: '무거운 돌을 옮겼어요!', fact: '거중기는 정약용이 만들었어요. 도르래를 써서 작은 힘으로도 큰 돌을 들 수 있어요.' },
    { id: 's2', name: '영차 신호', learn: '신호', title: '신호를 6번 보내 돌을 쌓아요', say: '「영차」 신호를 받으면 돌을 하나 옮겨요. 신호를 6번 보내 주세요. 그런데 받는 쪽에 빠진 일이 있어요!', tip: '「신호를 받으면」 안쪽을 잘 봐요.', think: '묶고, 들어 올리고, 그다음에 할 일이 빠졌어요. 신호는 몇 번 보내고 있나요?', what: '돌', order: true, bad: '차례가 달라요. 묶기, 들어 올리기, 내려놓기가 한 묶음이에요.', few: '돌이 모자라요. 신호를 6번 보내면 돌이 6개예요.', over: '돌은 6개면 돼요.', none: '아직 신호가 안 갔어요. 「영차」 신호를 보내 봐요.',
      palette: ['send', 'recv', 'hook', 'lift', 'put', R], start: [['recv', [['hook'], ['lift']]], [R, 2, [['send']]]], answer: [['recv', [['hook'], ['lift'], ['put']]], [R, 6, [['send']]]], done: '다 함께 영차! 성벽이 쌓였어요!', fact: '10년 걸릴 것 같던 공사가 2년 9개월 만에 끝났어요.' },
    { id: 's3', name: '포루 세우기', learn: '조건', title: '3칸마다 포루를 세워요', say: '성벽 9칸을 쌓는데, 3칸마다 포루가 하나씩 있어요. 포루는 성벽 위의 작은 집이에요. 조건을 고쳐 주세요!', tip: '먼저 지어 보고, 포루가 몇 번째에 섰는지 봐요.', think: '포루는 3, 6, 9번째에 있어요. 어떤 조건이 맞을까요?', what: '성벽과 포루', bad: '포루 자리가 달라요. 3, 6, 9번째 성벽에만 있어요.', few: '성벽이나 포루가 모자라요. 성벽 9칸, 포루 3개예요.',
      palette: ['wall', 'tower', 'go', R, 'ifk'], start: [[R, 9, [['wall'], ['ifk', '짝수 번째', [['tower']]], ['go', 1]]]], answer: [[R, 9, [['wall'], ['ifk', '3번마다', [['tower']]], ['go', 1]]]], done: '튼튼한 성이 됐어요!', fact: '화성은 길이가 5.7km쯤이에요. 성문이 4개 있어요.' },
  ],
  tint: ['성벽', '기와지붕'], num: { label: '포루는 □개', icon: 'gate', opts: [2, 4, 6], story: (n) => `포루 ${n}개` },
  mine: { name: '나만의 성', title: '나만의 화성으로 바꿔요', say: '장소와 색을 골라요. 포루가 몇 개인지도 정해요. 친구와 다른 성을 만들어요!', fact: '정조 임금이 아버지를 생각하며 지은 성이에요. 1796년에 완성됐어요.' },
  fact: '수원 화성은 1997년에 유네스코 세계유산이 됐어요.',
});
