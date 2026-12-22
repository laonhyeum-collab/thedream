import { define } from '../../rules.js';
const R = 'repeat', S = ['폭발', '쉬기'];
export default define({
  id: 'jeju', art: '<path d="M6 48L24 25H40L58 48ZM24 25Q32 31 40 25M32 20V6M24 17L19 9M40 17L45 9M4 56Q11 51 18 56T32 56T46 56T60 56"/>',
  name: '제주 화산섬', where: '한국 제주', star: 2, learn: '순서, 신호', lead: '화산이 터지고 섬이 생기는 장면을 만들어요.', finish: '제주 화산섬을 완성했어요!', tap: '화산섬', init: { h: 1 }, gauge: ['섬', 'h', '층'], gaugeOff: 's1',
  types: {
    shake: { label: '땅 흔들기', kind: 'move', icon: 'shake', act: () => ({ k: 'shake' }) },
    smoke: { label: '연기 피우기', kind: 'deco', icon: 'smoke', act: () => ({ k: 'smoke' }) },
    lava: { label: '용암 뿜기', kind: 'loop', icon: 'lava', act: () => ({ k: 'lava' }) },
    grow: { label: '섬 한 층 키우기', kind: 'build', icon: 'layer', act: (c) => ({ k: 'grow', h: ++c.h }) },
    flower: { label: '꽃 피우기', kind: 'deco', icon: 'flower', act: () => ({ k: 'flower' }) },
    send: { label: '「□」 신호 보내기', kind: 'event', icon: 'signal', opts: S, def: '폭발', send: 'jeju' },
    recv: { label: '「□」 신호를 받으면', kind: 'event', icon: 'hear', opts: S, def: '폭발', body: true, when: 'jeju' },
  },
  stages: [
    { id: 's1', name: '화산 폭발', learn: '순서', title: '화산을 차례대로 터뜨려요', say: '화산이 터질 때는 땅이 흔들리고, 연기가 나고, 용암이 솟아요. 순서대로 놓아 주세요.', tip: '「지어 보기」를 먼저 눌러 봐요.', think: '땅이 흔들린 다음에는 무엇이 피어오를까요?', what: '장면', order: true, bad: '순서가 달라요. 땅 흔들기, 연기, 용암 차례예요.', few: '아직 장면이 모자라요. 땅 흔들기, 연기, 용암이 모두 있어야 해요.', over: '장면은 3개면 돼요.',
      palette: ['shake', 'smoke', 'lava'], start: [['shake']], answer: [['shake'], ['smoke'], ['lava']], done: '화산이 터졌어요!', fact: '제주도는 바다에서 화산이 여러 번 터져서 생긴 섬이에요.' },
    { id: 's2', name: '신호 보내기', learn: '신호', title: '신호로 섬을 키워요', say: '「폭발」 신호를 받으면 섬이 한 층 자라요. 그런데 아무도 신호를 안 보내요! 4번 보내 주세요.', tip: '반복 안이 비어 있어요.', think: '「신호를 받으면」은 신호가 와야 움직여요. 무엇을 넣어야 할까요?', what: '섬', unit: '층', order: true, none: '아직 신호가 안 갔어요. 반복 안에 「폭발」 신호 보내기를 넣어 봐요.', bad: '차례가 달라요. 용암을 뿜고 나서 섬이 한 층 자라요.', few: '섬이 아직 작아요. 「폭발」 신호를 4번 보내요.', over: '섬이 너무 커졌어요. 신호는 4번이면 돼요.',
      palette: ['send', 'recv', 'lava', 'grow', R], start: [['recv', '폭발', [['lava'], ['grow']]], [R, 4, []]], answer: [['recv', '폭발', [['lava'], ['grow']]], [R, 4, [['send', '폭발']]]], done: '섬이 쑥쑥 자랐어요!', fact: '신호는 「지금이야!」 하고 알려 주는 것이에요. 받은 쪽이 정해 둔 일을 해요.' },
    { id: 's3', name: '신호 두 가지', learn: '신호 고르기', title: '화산이 쉬면 꽃이 펴요', say: '「폭발」이면 섬이 자라고, 「쉬기」면 꽃이 펴요. 그런데 꽃이 안 펴요. 왜 그럴까요?', tip: '보내는 신호 이름을 잘 봐요.', think: '꽃은 「쉬기」 신호를 기다려요. 지금은 어떤 신호를 보내고 있나요?', what: '장면', order: true, bad: '「폭발」을 두 번 보냈어요. 두 번째 신호 이름을 바꿔 봐요.', few: '꽃이 아직 안 폈어요. 「쉬기」 신호를 보내 봐요.', over: '「폭발」 한 번, 「쉬기」 한 번이면 돼요.', init: { h: 4 },
      palette: ['send', 'recv', 'grow', 'flower'], start: [['recv', '폭발', [['grow']]], ['recv', '쉬기', [['flower']]], ['send', '폭발'], ['send', '폭발']], answer: [['recv', '폭발', [['grow']]], ['recv', '쉬기', [['flower']]], ['send', '폭발'], ['send', '쉬기']], done: '노란 유채꽃이 활짝 폈어요!', fact: '한라산은 높이가 약 1,947m로 남한에서 가장 높아요. 꼭대기에는 백록담이 있어요.' },
  ],
  tint: ['섬', '꽃'], num: { label: '돌하르방은 □개', icon: 'guest', opts: [1, 2, 3, 4, 5], story: (n) => `돌하르방 ${n}개` },
  mine: { name: '나만의 섬', title: '나만의 화산섬으로 바꿔요', say: '장소와 색을 골라요. 돌하르방이 몇 개인지도 정해요. 친구와 다른 섬을 만들어요!', fact: '돌하르방은 제주도 사람들이 마을 앞에 세운 돌 할아버지예요. 구멍이 송송 난 화산 돌로 만들어요.' },
  fact: '「제주 화산섬과 용암동굴」은 2007년에 유네스코 세계유산이 됐어요.',
});
