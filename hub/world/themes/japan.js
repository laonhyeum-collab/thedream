// 🇯🇵 일본 — 나라 테마(선생님 TV · 함께 하기 · 교안이 같이 써요)
export default {
  id: 'japan',
  name: '일본',
  hello: '곤니치와!',
  fact: '눈 덮인 후지산과 벚꽃이 있는 나라',
  palette: { sky: '#CDE6EC', sky2: '#FFF1E2', ground: '#A9C97F', path: '#EBD9B8', accent: '#C8453B', ink: '#4A3426', paper: '#FFF8EC' },
  pattern: 'wave',
  flag: '<svg viewBox="0 0 60 40"><rect width="60" height="40" fill="#fff"/><circle cx="30" cy="20" r="12" fill="#BC002D"/></svg>',
  build: [
    { kind: 'mountain', x: 0, z: -11, s: 2, snowcap: true, color: 0x6F8F98 },
    { kind: 'blossom', x: -7, z: -3, s: 1.2 }, { kind: 'blossom', x: 7, z: -3, s: 1.3 }, { kind: 'blossom', x: -10, z: 2, s: 1.1 }, { kind: 'blossom', x: 10, z: 3 }, { kind: 'blossom', x: -4, z: -7 }, { kind: 'blossom', x: 5, z: -8, s: 0.9 },
    { kind: 'flowerbed', x: -5, z: 3 }, { kind: 'pine', x: 11.5, z: -6 }, { kind: 'pine', x: -11.5, z: -6, s: 1.1 },
  ],
};
