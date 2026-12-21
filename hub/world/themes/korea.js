// 🇰🇷 한국 — 나라 테마(맵·광장·함께 하기·교안이 같이 써요). 새 나라는 이 모양 그대로 파일 하나를 더해요.
//   build: 3D 맵에 놓을 것들(scene3d.js 가 아는 이름만) · palette: 화면 색 · flag: 국기 그림(SVG)
export default {
  id: 'korea',
  name: '한국',
  hello: '안녕하세요!',
  fact: '기와지붕 한옥과 남산타워가 있는 나라',
  palette: { sky: '#BFE3F2', sky2: '#FFF3DC', ground: '#9CCB7E', path: '#E9D7B4', accent: '#C8553D', ink: '#4A3426', paper: '#FFF8EC' },
  // 교안 테두리 무늬(전통 문양 느낌의 단순한 반복)
  pattern: 'dancheong',
  flag: `<svg viewBox="0 0 60 40"><rect width="60" height="40" fill="#fff"/><g transform="translate(30 20) rotate(33.7)"><path d="M-10 0a10 10 0 0 1 20 0a5 5 0 0 1-10 0a5 5 0 0 0-10 0" fill="#CD2E3A"/><path d="M10 0a10 10 0 0 1-20 0a5 5 0 0 1 10 0a5 5 0 0 0 10 0" fill="#0047A0"/></g><g fill="#111"><rect x="6" y="5" width="9" height="1.6" transform="rotate(-33.7 10 8)"/><rect x="6" y="7.6" width="9" height="1.6" transform="rotate(-33.7 10 8)"/><rect x="6" y="10.2" width="9" height="1.6" transform="rotate(-33.7 10 8)"/><rect x="45" y="28" width="9" height="1.6" transform="rotate(-33.7 50 31)"/><rect x="45" y="30.6" width="9" height="1.6" transform="rotate(-33.7 50 31)"/><rect x="45" y="33.2" width="9" height="1.6" transform="rotate(-33.7 50 31)"/><rect x="45" y="5" width="9" height="1.6" transform="rotate(33.7 50 8)"/><rect x="45" y="7.6" width="9" height="1.6" transform="rotate(33.7 50 8)"/><rect x="45" y="10.2" width="9" height="1.6" transform="rotate(33.7 50 8)"/><rect x="6" y="28" width="9" height="1.6" transform="rotate(33.7 10 31)"/><rect x="6" y="30.6" width="9" height="1.6" transform="rotate(33.7 10 31)"/><rect x="6" y="33.2" width="9" height="1.6" transform="rotate(33.7 10 31)"/></g></svg>`,
  build: [
    { kind: 'tower', x: -9, z: -10, s: 0.95 },        // 남산타워
    { kind: 'gate', x: 0, z: -6, s: 1 },              // 성문
    { kind: 'hanok', x: -6, z: -1, ry: 0.4 },
    { kind: 'hanok', x: 6.5, z: -2, ry: -0.5 },
    { kind: 'hanok', x: 8, z: 4, ry: -1.2, s: 0.85 },
    { kind: 'wall', x: -5, z: 3, len: 5, ry: 0.2 },   // 돌담
    { kind: 'pine', x: -10, z: 2 }, { kind: 'pine', x: -11.5, z: -3, s: 1.2 }, { kind: 'pine', x: 11, z: -6 }, { kind: 'pine', x: 3, z: -10, s: 0.9 },
    { kind: 'mountain', x: 1, z: -13.5, s: 1.15 }, { kind: 'mountain', x: 9.5, z: -12, s: 0.9 },
  ],
};
