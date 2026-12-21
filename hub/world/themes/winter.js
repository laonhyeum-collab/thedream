// ❄️ 겨울 — 계절 테마(특강 반). 맵·광장·함께 하기·교안이 같이 써요.
export default {
  id: 'winter',
  name: '겨울 마을',
  hello: '눈 오는 날 반가워요!',
  fact: '눈사람과 반짝이는 트리가 있는 겨울 마을',
  palette: { sky: '#DCEBF2', sky2: '#FFF7EE', ground: '#F4F7F8', path: '#E6DCCF', accent: '#D9604C', ink: '#4A3426', paper: '#FFFBF5' },
  pattern: 'snow',
  flag: '',
  snow: true,
  build: [
    { kind: 'cabin', x: -6, z: -3, ry: 0.4 }, { kind: 'cabin', x: 6.5, z: -4, ry: -0.5, s: 0.9 },
    { kind: 'tree', x: 0, z: -8, s: 1.6 },
    { kind: 'snowman', x: -3, z: 3 }, { kind: 'snowman', x: 4, z: 3.5, s: 0.8 },
    { kind: 'snowpine', x: -10, z: 1 }, { kind: 'snowpine', x: -11, z: -5, s: 1.3 }, { kind: 'snowpine', x: 10.5, z: -7 }, { kind: 'snowpine', x: 11, z: 2, s: 0.9 },
    { kind: 'mountain', x: 1, z: -13.5, s: 1.15, snowcap: true }, { kind: 'mountain', x: 9.5, z: -12, s: 0.9, snowcap: true },
  ],
};
