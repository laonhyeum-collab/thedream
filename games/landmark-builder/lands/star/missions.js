import { define } from '../../rules.js';
const R = 'repeat';
export default define({
  id: 'star', art: '<path d="M22 13H42V19H22ZM24 19Q25 35 16 53H48Q39 35 40 19M12 53H52V58H12ZM28 30H36V38H28ZM21 44H43"/>',
  name: '첨성대', where: '한국 경주', star: 2, learn: '변수, 복제', lead: '곡선으로 돌탑을 쌓고 별을 띄워요.', finish: '첨성대를 완성했어요!', tap: '첨성대', init: { w: 0, i: 0, a: 0 }, gauge: ['지름', 'w', '칸'],
  types: {
    set: { label: '지름을 □칸으로 정하기', kind: 'var', icon: 'set', opts: [6, 8, 10, 12], def: 10, act: (c, v) => { c.w = v; } },
    dec: { label: '지름을 □칸 줄이기', kind: 'var', icon: 'var', opts: [1, 2, 3], def: 1, act: (c, v) => { c.w = Math.max(0, c.w - v); } },
    ring: { label: '돌 한 단 쌓기', kind: 'build', icon: 'stone', act: (c) => ({ k: 'ring', w: c.w, i: c.i++ }) },
    star: { label: '별 복제하기', kind: 'light', icon: 'star', act: (c) => ({ k: 'star', a: c.a }) },
    turn: { label: '하늘에서 □도 옮기기', kind: 'move', icon: 'turn', opts: [10, 20, 30, 40], def: 20, act: (c, v) => { c.a += v; } },
  },
  stages: [
    { id: 's1', name: '첫 세 단', learn: '변수', title: '돌을 3단 쌓아요', say: '「지름」에는 숫자가 들어 있어요. 10칸에서 시작해 한 단마다 1칸씩 줄여 주세요.', tip: '왼쪽 위 「지름」 숫자가 바뀌는 것을 봐요.', think: '두 단까지 쌓았어요. 지름을 줄이고 한 단 더 쌓으려면?', what: '돌', unit: '단', order: true, bad: '지름이 설계도와 달라요. 10칸, 9칸, 8칸으로 줄어들어요.', over: '3단이면 돼요.',
      palette: ['set', 'dec', 'ring'], start: [['set', 10], ['ring'], ['dec', 1], ['ring']], answer: [['set', 10], ['ring'], ['dec', 1], ['ring'], ['dec', 1], ['ring']], done: '둥근 돌이 쌓였어요!', fact: '첨성대는 신라 선덕여왕 때 세웠어요. 1,300년이 넘었어요.' },
    { id: 's2', name: '병 모양', learn: '반복 두 개', title: '병처럼 생긴 탑을 쌓아요', say: '아래 5단은 점점 좁아지고, 위 4단은 똑같은 지름이에요. 위쪽이 모자라요!', tip: '두 번째 반복이 위쪽이에요.', think: '위쪽은 지름이 바뀌지 않아요. 4단을 쌓으려면 몇 번 반복할까요?', what: '돌', unit: '단', order: true, bad: '지름이 설계도와 달라요. 아래 5단만 1칸씩 줄어요.', over: '모두 9단이면 돼요.',
      palette: ['set', 'dec', 'ring', R], start: [['set', 10], [R, 5, [['ring'], ['dec', 1]]], [R, 1, [['ring']]]], answer: [['set', 10], [R, 5, [['ring'], ['dec', 1]]], [R, 4, [['ring']]]], done: '아름다운 곡선이 됐어요!', fact: '진짜 첨성대는 둥근 돌을 27단 쌓았어요. 가운데에는 네모난 창이 있어요.' },
    { id: 's3', name: '별 띄우기', learn: '복제', title: '별 7개를 띄워요', say: '별 하나를 복제해서 20도씩 옮기면 하늘에 별이 늘어서요. 이대로는 별이 모자라고 너무 붙어 있어요!', tip: '숫자 두 곳을 바꿔야 해요.', think: '별은 7개, 사이는 20도예요. 어느 숫자가 다를까요?', what: '별', bad: '별 자리가 설계도와 달라요. 별과 별 사이는 20도예요.', init: { w: 5 },
      palette: ['star', 'turn', R], start: [[R, 3, [['star'], ['turn', 10]]]], answer: [[R, 7, [['star'], ['turn', 20]]]], night: true, done: '별이 반짝이는 밤이에요!', fact: '첨성대는 하늘의 별을 살피던 곳으로 알려져 있어요. 북두칠성도 별이 7개예요.' },
  ],
  gaugeOff: 's3',
  tint: ['돌', '별'], num: { label: '별은 □개', icon: 'star', opts: [3, 5, 7, 10], story: (n) => `별 ${n}개` },
  mine: { name: '나만의 첨성대', title: '나만의 첨성대로 바꿔요', say: '장소와 색을 골라요. 별이 몇 개 뜰지도 정해요. 친구와 다른 첨성대를 만들어요!', fact: '첨성대는 높이가 약 9m예요. 3층 건물만 해요.' },
  fact: '첨성대가 있는 「경주역사유적지구」는 2000년에 유네스코 세계유산이 됐어요.',
});
