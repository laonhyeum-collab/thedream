// 🍁 가을 — 계절 테마(특강 반). 맵·광장·함께 하기·교안이 같이 써요.
export default {
  id: 'autumn',
  name: '가을 단풍마을',
  hello: '알록달록 가을, 반가워요!',
  fact: '단풍나무와 허수아비가 있는 가을 마을',
  palette: { sky: '#D3E6EC', sky2: '#FFF1DC', ground: '#C9C27A', path: '#E6CFA6', accent: '#D46A3A', ink: '#4A3426', paper: '#FFF8EE' },
  pattern: 'maple',
  flag: '',
  flowers: ['#E8822F', '#D9604C', '#F2C14E', '#B5523B'],   // 땅에 떨어진 낙엽
  fall: { c: 0xE8822F, n: 160, size: 0.26, v: 0.014 },      // 떨어지는 낙엽
  build: [
    { kind: 'cabin', x: -6, z: -3, ry: 0.4, roof: 0x9C4A32, wall: 0xEBD7B4 }, { kind: 'cabin', x: 6.5, z: -4, ry: -0.5, s: 0.9, roof: 0x7A4A32, wall: 0xEBD7B4 },
    { kind: 'blossom', x: 0, z: -8, s: 1.4, colors: [0xD9604C, 0xE8822F, 0xF2C14E] },
    { kind: 'scarecrow', x: -3.5, z: 3 }, { kind: 'haystack', x: 4, z: 3.5, ry: 0.6 }, { kind: 'pumpkin', x: 5.6, z: 5.2 }, { kind: 'pumpkin', x: -1.8, z: 4.4, s: 0.8 },
    { kind: 'blossom', x: -10, z: 1, colors: [0xE8822F, 0xF2C14E] }, { kind: 'blossom', x: -11, z: -5, s: 1.2, colors: [0xD9604C, 0xB5523B] }, { kind: 'blossom', x: 10.5, z: -7, colors: [0xF2C14E, 0xE8822F] }, { kind: 'pine', x: 11, z: 2, s: 0.9 },
    { kind: 'mountain', x: 1, z: -13.5, s: 1.15, color: 0xC98F4E }, { kind: 'mountain', x: 9.5, z: -12, s: 0.9, color: 0xB5A05A },
  ],
};
