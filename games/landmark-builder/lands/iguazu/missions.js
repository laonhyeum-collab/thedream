import { define } from '../../rules.js';
const R = 'repeat';
export default define({
  id: 'iguazu', art: '<path d="M4 16H14V46M60 16H50V46M14 16Q23 11 32 16T50 16M22 22V40M32 22V44M42 22V40M6 54Q13 47 20 53Q26 46 32 53Q38 46 44 53Q51 47 58 54"/>',
  name: '이구아수 폭포', where: '아르헨티나·브라질', star: 3, learn: '복제, 삭제', lead: '끝없이 떨어지는 물방울을 만들어요.', finish: '이구아수 폭포를 완성했어요!', tap: '폭포', init: { x: 0, at: 0, n: 0 }, gauge: ['남은 물방울', 'n', '개'], gaugeOff: 's2',
  types: {
    copy: { label: '물방울 복제하기', kind: 'build', icon: 'drop', act: (c) => { c.at = c.x; c.n++; return { k: 'new', x: c.x }; }, send: 'iguazu' },
    fall: { label: '아래로 떨어지기', kind: 'move', icon: 'down', act: (c) => ({ k: 'fall', x: c.at }) },
    del: { label: '물방울 지우기', kind: 'loop', icon: 'trash', act: (c) => { c.n = Math.max(0, c.n - 1); return { k: 'del', x: c.at }; } },
    go: { label: '옆으로 □칸 가기', kind: 'move', icon: 'go', opts: [1, 2, 3], def: 1, act: (c, v) => { c.x += v; } },
    born: { label: '물방울이 복제되면', kind: 'event', icon: 'copy', body: true, when: 'iguazu' },
  },
  stages: [
    { id: 's1', name: '물방울 하나', learn: '복제와 삭제', title: '물방울 하나를 떨어뜨려요', say: '물방울을 복제하고, 떨어뜨리고, 바닥에 닿으면 지워요. 안 지우면 물방울이 계속 쌓여요!', tip: '왼쪽 위 「남은 물방울」이 0이 돼야 해요.', think: '물방울이 떨어졌어요. 남은 물방울을 0으로 만들려면?', what: '물방울', order: true, bad: '순서가 달라요. 복제하기, 떨어지기, 지우기 차례예요.', few: '아직 끝나지 않았어요. 떨어진 물방울을 지워야 해요.', over: '물방울 하나면 돼요.',
      palette: ['copy', 'fall', 'del'], start: [['copy'], ['fall']], answer: [['copy'], ['fall'], ['del']], done: '물방울이 떨어지고 사라졌어요!', fact: '게임에서도 화면 밖으로 나간 것은 지워요. 안 지우면 컴퓨터가 느려져요.' },
    { id: 's2', name: '넓은 폭포', learn: '복제와 반복', title: '물방울 10개를 늘어놓아요', say: '폭포 꼭대기에 물방울을 1칸마다 하나씩 10개 놓아 주세요.', tip: '반복 안에서 무엇이 빠졌는지 봐요.', think: '복제만 하면 한자리에 겹쳐요. 복제한 다음에 무엇을 할까요?', what: '물방울', bad: '물방울 자리가 달라요. 1칸마다 하나, 모두 10개예요.', dup: '물방울이 한자리에 겹쳤어요. 복제한 다음에 옆으로 가요.',
      palette: ['copy', 'go', R], start: [[R, 10, [['copy']]]], answer: [[R, 10, [['copy'], ['go', 1]]]], done: '꼭대기에 물이 가득해요!', fact: '이구아수는 폭포 하나가 아니에요. 270개쯤 되는 폭포가 모여 있어요.' },
    { id: 's3', name: '쏟아지는 폭포', learn: '복제되면 할 일', title: '물방울이 스스로 떨어지게 해요', say: '「복제되면」 안에 할 일을 적어 두면 물방울마다 스스로 해요. 물방울 10개가 다 사라지게 해 주세요!', tip: '떨어진 물방울이 바닥에 남아 있어요.', think: '「복제되면」 안에 떨어지기만 있어요. 떨어진 다음에 할 일은?', what: '물방울', order: true, bad: '할 일 순서가 달라요. 복제되면 떨어지고, 그다음 지워요.', few: '물방울이 모자라거나 남아 있어요. 10개를 모두 지워야 해요.', over: '물방울은 10개면 돼요.',
      palette: ['born', 'copy', 'fall', 'del', 'go', R], start: [['born', [['fall']]], [R, 10, [['copy'], ['go', 1]]]], answer: [['born', [['fall'], ['del']]], [R, 10, [['copy'], ['go', 1]]]], done: '폭포가 쏟아져요!', fact: '가장 큰 폭포는 「악마의 목구멍」이에요. 높이가 80m쯤이에요.' },
  ],
  tint: ['절벽', '물줄기'], num: { label: '물줄기는 □개', icon: 'water', opts: [5, 7, 9, 12], story: (n) => `물줄기 ${n}개` },
  mine: { name: '나만의 폭포', title: '나만의 폭포로 바꿔요', say: '장소와 색을 골라요. 물줄기가 몇 개인지도 정해요. 친구와 다른 폭포를 만들어요!', fact: '「이구아수」는 과라니 말로 「큰 물」이라는 뜻이에요.' },
  fact: '이구아수 국립공원은 아르헨티나 쪽이 1984년, 브라질 쪽이 1986년에 유네스코 세계유산이 됐어요.',
});
