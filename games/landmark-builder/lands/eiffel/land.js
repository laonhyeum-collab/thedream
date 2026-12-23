// 에펠탑 탭 하나: 1차시 「고치기」와 2차시 「지키기」
import { L1, L2, STEPS, layers } from './missions.js';
import { createParis } from './scene.js';
import { stones } from '../../warm/stones.js';
import { warmStones } from '../../warm/stones-scene.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// 1차시에 지은 탑은 이 기기에 남겨 두고 2차시에 불러와요. 작품 이름과 모양만 남기고 아이 이름은 묻지 않아요
const KEY = 'landmark-eiffel-works', read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
const write = (l) => { try { localStorage.setItem(KEY, JSON.stringify(l.slice(0, 12))); } catch { /* 저장이 막힌 기기 */ } };
let fresh = false, custom = null;

export const eiffel = {
  id: 'eiffel', name: '에펠탑', where: '프랑스 파리', star: 1, learn: '1차시 반복하기 · 2차시 만약 ~라면', lead: '무너진 에펠탑을 코드로 고치고, 날씨에서 지켜요.', finish: '에펠탑을 지켰어요!', tap: '탑', alt: '에펠탑 입체 화면. 끌면 둘러볼 수 있어요.',
  missions: STEPS, create: createParis, prepare: (city, i) => city.build(STEPS[i], STEPS[i]?.own ? custom : null),
  lessons: [
    { name: '1차시: 고치기', steps: [L1[0], 'warm', ...L1.slice(1)], finish: '나만의 탑을 완성했어요!' },
    { name: '2차시: 지키기', steps: L2, finish: '내 탑을 지켜 냈어요!' },
  ],
  warm: warmStones({ ...stones({ to: '탑', go: '탑 고치러 가기', item: '철 조각' }), clay: '#8A5A3C', back: 'tower' }),
  art: '<path d="M32 5V13M29 13H35L37 30Q40 47 51 59H41Q38 47 32 47Q26 47 23 59H13Q24 47 27 30ZM25 30H39M21 43H43"/>',
  gauge: (m, c) => (m.width ? ['너비', c.w, 'm'] : null),
  begin: (m, ops) => ({ w: m.width, n: 0, L: m.width ? layers(ops, m.width) : [] }),
  async exec(o, c, m, city, play) {
    if (o.type === 'change' || o.type === 'grow') { c.w += o.type === 'grow' ? o.v : -o.v; await wait(380); }
    if (o.type === 'floor') { const l = c.L[c.n], g = m.goal; if (l.w0 <= 0 || l.w0 > 130 || c.n >= 13) return false; await city.layer(m.y + c.n * 2, l.w0, l.w1, !!g && (l.w0 !== g[c.n] || l.w1 !== g[c.n + 1])); c.n++; }
    if (o.type === 'top') await city.top(m.y + c.n * 2, c.w);
    if (o.type === 'paint') await city.paint(o.v);
    if (o.type === 'day') { if (!o.w) return false; await city.weather(o.w); }
    if (o.type === 'check') await wait(520);
    if (o.type === 'umb' || o.type === 'wire' || o.type === 'rod') await city.device(o.type, o.v);
    if (o.type === 'end') { if (o.miss || o.extra) { await city.harm(o.miss ? o.w : null, play); return false; } await city.dayEnd(o.w, play); }
  },
  after: (m, city) => (m.guard ? city.sunny() : city.bonus(m.id)),
  story: (d) => [d.paint && `${d.paint} 탑`],
  // 1차시 작품 남기기 · 이름 바꾸기 · 2차시에 고르기
  keep(m, ops, deco) { fresh = m.id === 'mine'; if (!fresh) return; const L = layers(ops, m.width); write([{ name: '', W: [L[0].w0, ...L.map((l) => l.w1)], paint: deco.paint, place: deco.place }, ...read()]); },
  rename(name) { if (!fresh) return; const l = read(); if (l[0]) { l[0].name = name; write(l); } },
  works() { return read().slice(0, 5).map((w) => ({ w, label: `${w.name || '이름 없는 탑'} (${w.W.length - 1}층, ${w.paint || '갈색'})` })); },
  use(w) { custom = w; },
  title: () => (fresh ? '' : custom?.name || ''),
};
