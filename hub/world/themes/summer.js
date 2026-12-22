// ☀️ 여름 — 계절 테마(특강 반). 맵·광장·함께 하기·교안이 같이 써요.
export default {
  id: 'summer',
  name: '여름 바닷가',
  hello: '시원한 여름, 반가워요!',
  fact: '야자수와 파라솔이 있는 여름 바닷가',
  palette: { sky: '#BDE6F2', sky2: '#FFF6DE', ground: '#7FC46B', path: '#F2DFAE', accent: '#E86A5C', ink: '#4A3426', paper: '#FFFBF0' },
  sea: ['#8FE0D8', '#3E9FBF'],
  pattern: 'sun',
  flag: '',
  flowers: ['#F6E27A', '#FFFFFF', '#F08A5C'],
  build: [
    { kind: 'cabin', x: -6, z: -3, ry: 0.4, roof: 0xE86A5C, wall: 0xFFF3DC }, { kind: 'cabin', x: 6.5, z: -4, ry: -0.5, s: 0.9, roof: 0x5FB3A1, wall: 0xFFF3DC },
    { kind: 'palm', x: 0, z: -8, s: 1.3 },
    { kind: 'parasol', x: -4, z: 3.5, ry: 0.3 }, { kind: 'parasol', x: 4.5, z: 4, ry: -0.4, color: 0xF2C14E, mat: 0x5FB3A1 }, { kind: 'beachball', x: -2.4, z: 5.5 },
    { kind: 'palm', x: -10, z: 1 }, { kind: 'palm', x: -11, z: -5, s: 1.15, ry: 1 }, { kind: 'palm', x: 10.5, z: -7, ry: 2 }, { kind: 'palm', x: 11, z: 2, s: 0.9, ry: 3 },
    { kind: 'mountain', x: 1, z: -13.5, s: 1.15, color: 0x6FB45E }, { kind: 'mountain', x: 9.5, z: -12, s: 0.9, color: 0x7FC46B },
  ],
};
