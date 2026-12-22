// 작품(탭) 목록. 새 작품은 폴더를 만들고 여기에 한 칸 더해요. 별: 1 쉬움, 2 보통, 3 도전
//   create(box) → 입체 무대,  exec(o, c) → 블록 하나 실행,  gauge(m, c) → 왼쪽 위 숫자판
import { MISSIONS as M1, layers } from './eiffel/missions.js';
import { createParis } from './eiffel/scene.js';
import { MISSIONS as M2 } from './parthenon/missions.js';
import { createAthens } from './parthenon/scene.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const LANDS = [
  {
    id: 'eiffel', name: '에펠탑', where: '프랑스 파리', star: 1, learn: '순서, 반복', lead: '블록 코드로 330m 에펠탑을 직접 지어요.', finish: '에펠탑을 완성했어요!', tap: '탑', alt: '에펠탑을 짓는 입체 화면. 끌면 둘러볼 수 있어요.',
    missions: M1, create: createParis, prepare: (city, i) => city.prepare(i, M1.map((m) => m.goal)),
    art: '<path d="M32 5V13M29 13H35L37 30Q40 47 51 59H41Q38 47 32 47Q26 47 23 59H13Q24 47 27 30ZM25 30H39M21 43H43"/>',
    gauge(m, c) { return m.id === 'legs' ? ['다리', c.used.size, '개'] : m.width ? ['너비', c.w, 'm'] : null; },
    begin(m, ops) { return { w: m.width, d: 0, n: 0, used: new Set(), L: m.width ? layers(ops, m.width) : [] }; },
    before(m, city) { if (m.id === 'light') city.night(true); },
    async exec(o, c, m, city, play) {
      if (o.type === 'leg') { await city.leg(c.d, c.d % 90 !== 0 || c.used.has(c.d)); c.used.add(c.d); }
      if (o.type === 'turn') { c.d = (c.d + o.v) % 360; await wait(330); }
      if (o.type === 'change') { c.w -= o.v; await wait(330); }
      if (o.type === 'floor') { const l = c.L[c.n]; if (l.w0 <= 0 || c.n >= 13) return false; await city.layer(m.id, c.n, l.w0, l.w1, l.w0 !== m.goal[c.n] || l.w1 !== m.goal[c.n + 1]); c.n++; }
      if (o.type === 'top') await city.top();
      if (o.type === 'paint') await city.paint(o.v);
      if (o.type === 'on' || o.type === 'off') { city.lights(o.type === 'on'); if (o.type === 'on') play('light'); await wait(1000); }
    },
    after(m, city) { if (m.id === 'light') { city.lights(true); return wait(700); } return city.bonus(m.id); },
    story: (d) => [d.paint && `${d.paint} 탑`],
  },
  {
    id: 'parthenon', name: '파르테논 신전', where: '그리스 아테네', star: 1, learn: '반복, 이동 거리', lead: '기둥을 하나씩 세워 여신의 신전을 지어요.', finish: '파르테논 신전을 완성했어요!', tap: '신전', alt: '파르테논 신전을 짓는 입체 화면. 끌면 둘러볼 수 있어요.',
    missions: M2, create: createAthens, prepare: (city, i) => city.prepare(i, M2),
    art: '<path d="M32 7L57 21H7ZM10 25H54M8 56H56M14 28V52M23 28V52M32 28V52M41 28V52M50 28V52"/>',
    gauge(m, c) { return m.goal ? ['이동', c.at, '걸음'] : null; },
    begin(m) { return { at: 0, seen: new Set(m.first ? [0] : []) }; },
    async exec(o, c, m, city) {
      const side = m.id === 'side', end = side ? 70 : 34;
      if (o.type === 'go') { const to = Math.min(end + 2, c.at + o.v); await city.walk(side, c.at, to); c.at += o.v; }
      if (o.type === 'col') { if (c.at > end) return false; await city.col(side, c.at, !m.goal.includes(c.at) || c.seen.has(c.at)); c.seen.add(c.at); }
      if (o.type === 'roof') await city.roof();
      if (o.type === 'cols') await city.cols(o.v);
      if (o.type === 'pcol') await city.pcol(o.v);
      if (o.type === 'proof') await city.proof(o.v);
    },
    after: (m, city) => city.bonus(m.id),
    story: (d) => [(d.pcol || d.cols) && `${d.pcol ? d.pcol + ' ' : ''}기둥${d.cols ? ` ${d.cols}개` : ''}`, d.proof && `${d.proof} 지붕`],
  },
];
