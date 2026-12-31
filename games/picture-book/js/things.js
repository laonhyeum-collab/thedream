// 🧰 그림책에 넣을 수 있는 것들(이름표만. 모양은 props3d.js · 친구는 friends/ · 아이는 hub/3d/kid.js)
import { FRIENDS } from '../../../friends/friends.js';
// 물건: [이름, 키(무대에서의 높이)]
export const PROPS = {
  leaf: ['나무', 3], tree: ['트리', 3], snowpine: ['눈 나무', 3], blossom: ['벚나무', 3], palm: ['야자수', 3.2], flowers: ['꽃', 0.8], mushroom: ['버섯', 1], rock: ['바위', 0.9], bush: ['덤불', 1],
  cabin: ['통나무집', 3], hanok: ['한옥', 2.8], castle: ['성', 3.8], igloo: ['이글루', 1.6], tent: ['텐트', 2], fence: ['울타리', 0.9], bench: ['의자', 1.1], table: ['식탁', 1.1], bed: ['침대', 1.2], lamp: ['가로등', 2.6], mailbox: ['우체통', 1.6], bridge: ['다리', 1],
  car: ['자동차', 1.2], train: ['기차', 1.6], boat: ['돛단배', 2.4], rocket: ['로켓', 2.6], balloon: ['열기구', 3.2], sled: ['썰매', 0.6],
  snowman: ['눈사람', 2], deer: ['순록', 2.2], gift: ['선물', 0.9], star: ['별', 0.9], heart: ['하트', 0.8], ball: ['공', 0.7], cake: ['케이크', 1.1], apple: ['사과', 0.7], carrot: ['당근', 0.8], pumpkin: ['호박', 0.8], book: ['책', 0.4], letter: ['편지', 0.6], umbrella: ['우산', 1.5], chest: ['보물 상자', 0.9], fire: ['모닥불', 0.9], cloud: ['구름', 1], sun: ['해', 1.3], moon: ['달', 1.3],
};
export const KIDS = ['01203120', '13011410', '20220205', '31102362', '02313547', '14020683'];   // 처음에 고를 수 있는 아이들(모두 달라요)
export const SHELF = [
  { id: 'friend', name: '말랑 친구', list: FRIENDS.map((f) => 'f:' + f.id) },
  { id: 'kid', name: '아이', list: KIDS.map((c) => 'k:' + c) },
  { id: 'nature', name: '자연', list: ['leaf', 'tree', 'snowpine', 'blossom', 'palm', 'flowers', 'mushroom', 'rock', 'bush', 'cloud', 'sun', 'moon', 'star'].map((k) => 'p:' + k) },
  { id: 'place', name: '집과 자리', list: ['cabin', 'hanok', 'castle', 'igloo', 'tent', 'fence', 'bench', 'table', 'bed', 'lamp', 'mailbox', 'bridge'].map((k) => 'p:' + k) },
  { id: 'ride', name: '탈것', list: ['car', 'train', 'boat', 'rocket', 'balloon', 'sled'].map((k) => 'p:' + k) },
  { id: 'thing', name: '물건', list: ['snowman', 'deer', 'gift', 'heart', 'ball', 'cake', 'apple', 'carrot', 'pumpkin', 'book', 'letter', 'umbrella', 'chest', 'fire'].map((k) => 'p:' + k) },
];
export const BGS = [
  { id: 'village', name: '눈 마을' }, { id: 'forest', name: '눈 숲' }, { id: 'home', name: '우리 집' }, { id: 'park', name: '놀이터' },
  { id: 'field', name: '꽃 들판' }, { id: 'sea', name: '바닷가' }, { id: 'school', name: '교실' }, { id: 'castle', name: '성 앞' }, { id: 'camp', name: '캠핑장 밤' }, { id: 'space', name: '달나라' },
];
export const validThing = (k) => { const [t, v] = String(k || '').split(':'); return t === 'f' ? FRIENDS.some((f) => f.id === v) : t === 'k' ? /^[0-9]{8}$/.test(v) : t === 'p' ? v in PROPS : false; };
export function thingName(k) { const [t, v] = k.split(':'); return t === 'f' ? FRIENDS.find((f) => f.id === v)?.name || '친구' : t === 'k' ? '아이' : PROPS[v]?.[0] || '물건'; }
