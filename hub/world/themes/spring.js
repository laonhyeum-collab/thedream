// 🌸 봄 — 계절 테마(특강 반). 맵·광장·함께 하기·교안이 같이 써요.
export default {
  id: 'spring',
  name: '봄 꽃마을',
  hello: '꽃 피는 봄, 반가워요!',
  fact: '벚꽃 나무와 꽃밭이 있는 봄 마을',
  palette: { sky: '#CFEAF2', sky2: '#FFF4E6', ground: '#A9D48A', path: '#EAD9B8', accent: '#E07A8B', ink: '#4A3426', paper: '#FFF9F2' },
  pattern: 'blossom',
  flag: '',
  flowers: ['#F6B9C9', '#FFFFFF', '#F6E27A', '#F29BB0'],
  fall: { c: 0xF6B9C9, n: 220, size: 0.24, v: 0.012 },   // 흩날리는 꽃잎
  build: [
    { kind: 'cabin', x: -6, z: -3, ry: 0.4, roof: 0xD9604C, wall: 0xF3E3C8 }, { kind: 'cabin', x: 6.5, z: -4, ry: -0.5, s: 0.9, roof: 0xE8822F, wall: 0xF3E3C8 },
    { kind: 'blossom', x: 0, z: -8, s: 1.4 },
    { kind: 'flowerbed', x: -3.5, z: 3, ry: 0.2 }, { kind: 'flowerbed', x: 4, z: 3.5, ry: -0.3, s: 0.85, colors: [0xF29BB0, 0xFFFFFF, 0xF6E27A] },
    { kind: 'blossom', x: -10, z: 1 }, { kind: 'blossom', x: -11, z: -5, s: 1.2, colors: [0xFBD3DC, 0xF6B9C9] }, { kind: 'blossom', x: 10.5, z: -7 }, { kind: 'pine', x: 11, z: 2, s: 0.9 },
    { kind: 'mountain', x: 1, z: -13.5, s: 1.15, color: 0x9CCB7E }, { kind: 'mountain', x: 9.5, z: -12, s: 0.9, color: 0xA9D48A },
  ],
};
