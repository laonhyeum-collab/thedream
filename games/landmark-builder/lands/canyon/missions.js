import { define } from '../../rules.js';
const R = 'repeat';
export default define({
  id: 'canyon', art: '<path d="M5 14H22L25 25H28L30 37L28 56M59 14H44L41 25H38L36 37L38 56M5 25H25M41 25H59M5 37H30M36 37H59M5 48H29M37 48H59"/>',
  name: '그랜드캐니언', where: '미국', star: 1, learn: '반복, 색 바꾸기', lead: '색이 다른 지층을 쌓고 강물로 깎아요.', finish: '그랜드캐니언을 완성했어요!', tap: '협곡', init: { i: 0, color: '흙색', d: 0 },
  types: {
    color: { label: '지층 색은 □', kind: 'deco', icon: 'paint', opts: ['붉은색', '주황색', '노란색', '흙색'], def: '붉은색', act: (c, v) => { c.color = v; } },
    layer: { label: '지층 한 겹 쌓기', kind: 'build', icon: 'layer', act: (c) => ({ k: 'layer', i: c.i++, color: c.color }) },
    cut: { label: '강물로 □m 깎기', kind: 'move', icon: 'water', opts: [100, 200, 300, 400], def: 200, act: (c, v) => ({ k: 'cut', d: (c.d += v) }) },
  },
  stages: [
    { id: 's1', name: '첫 지층', learn: '순서', title: '지층 3겹을 쌓아요', say: '아래부터 붉은색, 주황색, 노란색 지층이에요. 색을 고른 다음 한 겹씩 쌓아 주세요.', tip: '색을 바꾼 다음에 쌓아야 그 색이 돼요.', think: '맨 위는 노란색이에요. 색을 먼저 바꾸고 쌓아 볼까요?', what: '지층', unit: '겹', order: true, bad: '색 순서가 달라요. 아래부터 붉은색, 주황색, 노란색이에요.',
      palette: ['color', 'layer'], start: [['color', '붉은색'], ['layer'], ['color', '주황색'], ['layer']], answer: [['color', '붉은색'], ['layer'], ['color', '주황색'], ['layer'], ['color', '노란색'], ['layer']], done: '지층이 차곡차곡 쌓였어요!', fact: '지층은 모래와 진흙이 오랫동안 쌓여 굳은 것이에요. 아래에 있을수록 더 오래됐어요.' },
    { id: 's2', name: '줄무늬', learn: '반복', title: '줄무늬 지층 8겹을 쌓아요', say: '붉은색과 노란색이 번갈아 나와요. 두 겹씩 몇 번 하면 8겹이 될까요?', tip: '「2번 반복하기」의 흰 숫자를 눌러서 바꿔 봐요.', think: '한 번 반복할 때 2겹이 쌓여요. 8겹이면 몇 번일까요?', what: '지층', unit: '겹', order: true, bad: '줄무늬 순서가 달라요. 붉은색 다음에 노란색이에요.', over: '지층이 너무 많아요. 모두 8겹이에요.',
      palette: ['color', 'layer', R], start: [[R, 2, [['color', '붉은색'], ['layer'], ['color', '노란색'], ['layer']]]], answer: [[R, 4, [['color', '붉은색'], ['layer'], ['color', '노란색'], ['layer']]]], done: '멋진 줄무늬 절벽이에요!', fact: '그랜드캐니언 맨 아래 바위는 나이가 18억 살쯤 돼요.' },
    { id: 's3', name: '강물 깎기', learn: '숫자 바꾸기', title: '강물로 1600m를 깎아요', say: '콜로라도강이 땅을 깎아 협곡이 돼요. 8번 깎아서 바닥까지 닿게 해 주세요. 지금은 너무 얕아요!', tip: '먼저 지어 보고, 얼마나 깎였는지 봐요. 숫자 하나만 바꾸면 돼요.', think: '8번에 1600m를 깎아요. 한 번에 몇 m씩 깎으면 될까요?', what: '강물', unit: '번', order: true, bad: '깊이가 설계도와 달라요. 8번 깎아서 딱 1600m가 되게 해 봐요.', over: '너무 깊이 깎았어요. 8번이면 돼요.',
      palette: ['cut', R], start: [[R, 8, [['cut', 100]]]], answer: [[R, 8, [['cut', 200]]]], done: '깊은 협곡이 생겼어요!', fact: '콜로라도강은 약 600만 년 동안 땅을 깎았어요. 가장 깊은 곳은 1.8km쯤이에요.' },
  ],
  gauge: ['깊이', 'd', 'm'], gaugeOn: 's3',
  tint: ['붉은 지층', '노란 지층'], num: { label: '지층은 □겹', icon: 'layer', opts: [5, 6, 7, 8], story: (n) => `지층 ${n}겹` },
  mine: { name: '나만의 협곡', title: '나만의 협곡으로 바꿔요', say: '장소와 지층 색을 골라요. 몇 겹으로 쌓을지도 정해요. 친구와 다른 협곡을 만들어요!', fact: '협곡의 길이는 약 446km예요. 서울에서 부산까지보다 길어요.' },
  fact: '그랜드캐니언 국립공원은 1979년에 유네스코 세계유산이 됐어요.',
});
