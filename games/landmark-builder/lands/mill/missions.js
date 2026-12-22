import { define } from '../../rules.js';
const R = 'repeat';
export default define({
  id: 'mill', art: '<path d="M25 30L20 57H44L39 30M25 22Q32 12 39 22V30H25ZM28 57V47H36V57M32 24L12 6M32 24L52 6M32 24L12 42M32 24L52 42M12 6L8 11L26 24M52 6L56 11L38 24"/>',
  name: '킨더다이크 풍차', where: '네덜란드', star: 2, learn: '회전, 변수', lead: '날개를 달고 바람을 불어 풍차를 돌려요.', finish: '풍차 마을을 완성했어요!', tap: '풍차', init: { a: 0, w: 0, i: 0 },
  types: {
    wing: { label: '날개 달기', kind: 'build', icon: 'wing', act: (c) => ({ k: 'wing', a: c.a % 360 }) },
    turn: { label: '□도 돌기', kind: 'move', icon: 'turn', opts: [30, 45, 60, 90, 180], def: 90, act: (c, v) => { c.a += v; } },
    set: { label: '바람을 □로 정하기', kind: 'var', icon: 'wind', opts: [1, 2, 3, 4, 5], def: 1, act: (c, v) => { c.w = v; } },
    inc: { label: '바람을 □만큼 세게', kind: 'var', icon: 'var', opts: [1, 2, 3], def: 1, act: (c, v) => { c.w += v; } },
    spin: { label: '풍차 돌리기', kind: 'light', icon: 'loop', act: (c) => ({ k: 'spin', w: c.w, i: c.i++ }) },
  },
  stages: [
    { id: 's1', name: '날개 4개', learn: '회전', title: '날개 4개를 달아요', say: '날개를 달고 90도 돌고, 또 달고 90도! 빈자리마다 날개를 달아 주세요.', tip: '「지어 보기」를 먼저 눌러 봐요.', think: '날개를 달았으면 90도 돌아야 다음 자리로 가요.', what: '날개', bad: '날개 자리가 달라요. 90도씩 돌아야 해요.', dup: '같은 자리에 날개가 겹쳤어요. 날개를 단 다음에는 돌아야 해요.',
      palette: ['wing', 'turn'], start: [['wing'], ['turn', 90], ['wing']], answer: [['wing'], ['turn', 90], ['wing'], ['turn', 90], ['wing'], ['turn', 90], ['wing']], done: '날개 4개가 모두 달렸어요!', fact: '한 바퀴는 360도예요. 네 번에 나누면 90도씩이에요.' },
    { id: 's2', name: '반복해서 달기', learn: '회전과 반복', title: '반복으로 날개를 달아요', say: '같은 일을 4번 반복하면 짧은 코드로도 돼요. 그런데 이대로 지으면 날개가 한쪽에 몰려요!', tip: '먼저 지어 보고, 날개가 어디에 달리는지 봐요.', think: '45도씩 돌면 반 바퀴만 돌아요. 한 바퀴를 넷으로 나누면 몇 도일까요?', what: '날개', bad: '날개가 한쪽에 몰렸어요. 360도를 4로 나눠 봐요.', dup: '같은 자리에 날개가 겹쳤어요.',
      palette: ['wing', 'turn', R], start: [[R, 4, [['wing'], ['turn', 45]]]], answer: [[R, 4, [['wing'], ['turn', 90]]]], done: '짧은 코드로 날개를 달았어요!', fact: '풍차 날개에는 돛처럼 천을 씌워요. 바람이 약하면 천을 넓게 펴요.' },
    { id: 's3', name: '바람 세기', learn: '변수', title: '바람을 점점 세게 불어요', say: '바람은 1, 3, 5, 7로 세져요. 풍차가 돌 때마다 튤립이 한 줄씩 피어나요. 어디를 고칠까요?', tip: '왼쪽 위 「바람」 숫자를 봐요.', think: '1에서 3이 되려면 얼마나 세게 할까요? 모두 몇 번 돌려야 하나요?', what: '풍차', unit: '번', order: true, bad: '바람 세기가 달라요. 1, 3, 5, 7로 2씩 세져요.', few: '풍차를 모두 4번 돌려야 해요. 반복하는 수를 바꿔 봐요.', over: '4번이면 돼요.',
      palette: ['set', 'inc', 'spin', R], start: [['set', 1], [R, 2, [['spin'], ['inc', 1]]]], answer: [['set', 1], [R, 4, [['spin'], ['inc', 2]]]], done: '튤립 밭이 활짝 피었어요!', fact: '킨더다이크 풍차는 바다보다 낮은 땅에 고인 물을 퍼 올리려고 지었어요.' },
  ],
  gauge: ['바람', 'w', ''], gaugeOn: 's3',
  tint: ['날개', '지붕'], num: { label: '풍차는 □대', icon: 'wing', opts: [1, 2, 3, 4, 5], story: (n) => `풍차 ${n}대` },
  mine: { name: '나만의 풍차', title: '나만의 풍차 마을로 바꿔요', say: '장소와 색을 골라요. 풍차가 몇 대인지도 정해요. 친구와 다른 마을을 만들어요!', fact: '킨더다이크에는 1740년 무렵에 지은 풍차들이 지금도 줄지어 서 있어요. 모두 19대예요.' },
  fact: '킨더다이크 풍차는 1997년에 유네스코 세계유산이 됐어요.',
});
