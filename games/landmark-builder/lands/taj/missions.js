import { define } from '../../rules.js';
const R = 'repeat';
export default define({
  id: 'taj', art: '<path d="M32 5V11M23 30Q17 19 32 11Q47 19 41 30ZM16 30H48V54H16ZM27 54V43Q27 38 32 35Q37 38 37 43V54M7 54V20L10 15L13 20V54M51 54V20L54 15L57 20V54M4 54H60"/>',
  name: '타지마할', where: '인도 아그라', star: 2, learn: '좌표, 대칭', lead: '왼쪽과 오른쪽이 똑같은 건물을 지어요.', finish: '타지마할을 완성했어요!', tap: '타지마할', init: { x: 0, z: 0 }, gauge: ['x좌표', 'x', ''],
  types: {
    x: { label: 'x좌표를 □로 정하기', kind: 'move', icon: 'set', opts: [-12, -5, 0, 5, 12], def: 0, act: (c, v) => { c.x = v; } },
    tower: { label: '탑 세우기', kind: 'build', icon: 'tower', act: (c) => ({ k: 'tower', x: c.x }) },
    big: { label: '큰 지붕 올리기', kind: 'build', icon: 'dome', act: (c) => ({ k: 'big', x: c.x }) },
    small: { label: '작은 지붕 올리기', kind: 'build', icon: 'dome', act: (c) => ({ k: 'small', x: c.x }) },
    tree: { label: '나무 심기', kind: 'build', icon: 'tree', act: (c) => ({ k: 'tree', x: c.x, z: c.z }) },
    flip: { label: '반대쪽으로 가기', kind: 'move', icon: 'mirror', act: (c) => { c.x = -c.x; } },
    go: { label: '앞으로 □칸 가기', kind: 'move', icon: 'go', opts: [1, 2, 3], def: 2, act: (c, v) => { c.z += v; } },
  },
  stages: [
    { id: 's1', name: '탑 두 개', learn: '좌표', title: '양쪽에 탑을 세워요', say: '가운데가 0이에요. 왼쪽은 −12, 오른쪽은 12! 양쪽에 똑같이 탑을 세워 주세요.', tip: '왼쪽은 숫자 앞에 −가 붙어요.', think: '왼쪽 탑은 −12에 있어요. 오른쪽은 어디일까요?', what: '탑', bad: '탑 자리가 달라요. 가운데에서 양쪽으로 12만큼 떨어져 있어요.',
      palette: ['x', 'tower'], start: [['x', -12], ['tower']], answer: [['x', -12], ['tower'], ['x', 12], ['tower']], done: '탑 두 개가 마주 봐요!', fact: '타지마할은 샤자한 황제가 세상을 떠난 왕비 뭄타즈 마할을 위해 지은 무덤이에요.' },
    { id: 's2', name: '둥근 지붕', learn: '대칭', title: '둥근 지붕 3개를 올려요', say: '가운데에 큰 지붕, 양쪽에 작은 지붕이 있어요. 왼쪽과 오른쪽이 똑같아야 해요!', tip: '−5의 반대쪽은 몇일까요?', think: '작은 지붕이 왼쪽 −5에 있어요. 오른쪽에도 하나 있어야 해요.', what: '지붕', bad: '지붕 자리가 달라요. 큰 지붕은 0, 작은 지붕은 −5와 5예요.',
      palette: ['x', 'big', 'small'], start: [['x', 0], ['big'], ['x', -5], ['small']], answer: [['x', 0], ['big'], ['x', -5], ['small'], ['x', 5], ['small']], done: '왼쪽과 오른쪽이 똑같아요!', fact: '가운데를 접으면 양쪽이 꼭 맞는 것을 대칭이라고 해요.' },
    { id: 's3', name: '나무 두 줄', learn: '대칭과 반복', title: '물길 양쪽에 나무를 심어요', say: '한 그루 심고 반대쪽에도 심고! 5번 되풀이하면 두 줄이 돼요. 지금은 한 줄뿐이에요.', tip: '「반대쪽으로 가기」를 쓰면 x좌표가 뒤집혀요.', think: '나무를 심고, 반대쪽으로 가서, 한 그루 더 심어야 해요.', what: '나무', unit: '그루', bad: '나무 자리가 달라요. 양쪽에 마주 보게, 2칸마다 심어요.', init: { x: 5 },
      palette: ['tree', 'flip', 'go', R], start: [[R, 5, [['tree'], ['go', 2]]]], answer: [[R, 5, [['tree'], ['flip'], ['tree'], ['go', 2]]]], done: '물에 비친 모습도 아름다워요!', fact: '긴 물길에 타지마할이 거꾸로 비쳐요. 물속까지 대칭이에요.' },
  ],
  tint: ['벽', '둥근 지붕'], num: { label: '나무는 □쌍', icon: 'tree', opts: [3, 4, 5, 6], story: (n) => `나무 ${n}쌍` },
  mine: { name: '나만의 궁전', title: '나만의 타지마할로 바꿔요', say: '장소와 색을 골라요. 나무가 몇 쌍인지도 정해요. 친구와 다른 타지마할을 만들어요!', fact: '하얀 대리석은 아침, 낮, 저녁마다 다른 색으로 보여요.' },
  fact: '타지마할은 1983년에 유네스코 세계유산이 됐어요.',
});
