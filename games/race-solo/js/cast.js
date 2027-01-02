// 🧒 새 친구들과 새 길. 말랑 경주를 부르기 전에 먼저 바꿔 넣어요
import { COURSES } from '../../friend-race/js/track.js';
import { RIDERS, LOOK } from '../../friend-race/js/view.js';
import { MOOD } from '../../friend-race/js/effects.js';
import { lookKid } from '../../../hub/3d/photo.js';
import { THEMES, MOODS } from './themes.js';
const SKIN = ['#FCE6D2', '#F9DBC0'], HAIR = ['#231E1F', '#33261F', '#4A3026', '#6A4632'];
// [번호, 이름, 모습 코드, 피부, 머리색, 옷 색]
export const KIDS = [['k0', '다온', '04101431', 0, 2, '#F98F3F'], ['k1', '로아', '08101219', 1, 1, '#F2C14E'], ['k2', '하람', '07101542', 0, 0, '#E0573F'], ['k3', '이든', '06101875', 1, 1, '#2FA79B'], ['k4', '나래', '03101764', 0, 3, '#58B56B'], ['k5', '소미', '09101986', 1, 2, '#F08CA0']];
export const makeKid = ([id, , code, s, h, top]) => { const k = lookKid(code, { skin: SKIN[s], hair: HAIR[h], top }); Object.assign(k.userData, { i: +id[1], now: '', y: 0 }); return k; };
export const FRIENDS = [['gom', '곰곰'], ['daram', '토리'], ['wonsung', '우끼'], ['girin', '키키'], ['yang', '양양'], ['mal', '달리'], ['so', '소소'], ['jwi', '찍찍']];
RIDERS.splice(0, RIDERS.length, ...KIDS.map((k) => ({ id: k[0], name: k[1], kid: +k[0][1], make: () => makeKid(k), pic: globalThis.PICS?.[k[0]] || `img/${k[0]}.webp` })), ...FRIENDS.map(([id, name]) => ({ id, name, pic: globalThis.PICS?.[id] || `../../friends/img/${id}-smile.webp` })));
// 길 모양은 말랑 경주의 길을 뒤집고 돌려서 새로 만들어요(계산 시험을 그대로 통과해요)
const turn = (o, f, side, patch) => ({ ...o, ...patch, look: patch.id, pts: o.pts.map(f), cut: { ...o.cut, side, mid: o.cut.mid.map(f) }, pads: o.pads.map(([a, d]) => [a, d * -side * (o.cut.side === side ? 1 : 1)]) }), [A, B, C] = COURSES;
const pic = (id) => globalThis.PICS?.[id] || `img/${id}.webp`;
COURSES.splice(0, 3, turn(A, ([x, y, z]) => [-x, y, z], 1, { id: 'hanok', name: '한옥 마을', say: '벚꽃 날리는 쉬운 길', pic: pic('hanok') }), turn(C, ([x, y, z]) => [-x, y * 0.8, z], 1, { id: 'tunnel', name: '지하터널', say: '등불 켜진 구불구불한 땅속', pic: pic('tunnel') }), turn(B, ([x, y, z]) => [-x, y, z], 1, { id: 'dino', name: '공룡 섬', say: '화산 언덕을 슝 내려와요', pic: pic('dino') }), turn(A, ([x, y, z]) => [-z * 1.02, y * 1.3, x * 1.02], -1, { id: 'desert', name: '사막 오아시스', say: '모래바람 속 신나는 길', pic: pic('desert') }));
Object.assign(LOOK, THEMES); Object.assign(MOOD, MOODS);
