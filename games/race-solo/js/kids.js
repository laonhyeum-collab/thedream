// 🧒 배포용에서 함께 쓰는 아이 여섯 명(머리·옷·소품이 모두 달라요)
import { lookKid } from '../../../hub/3d/photo.js';
const SKIN = ['#FCE6D2', '#F9DBC0'], HAIR = ['#231E1F', '#33261F', '#4A3026', '#6A4632'];
// [번호, 이름, 모습 코드, 피부, 머리색, 옷 색]
export const KIDS = [['k0', '다온', '04101431', 0, 2, '#F98F3F'], ['k1', '로아', '08101219', 1, 1, '#F2C14E'], ['k2', '하람', '07101542', 0, 0, '#E0573F'], ['k3', '이든', '06101875', 1, 1, '#2FA79B'], ['k4', '나래', '03101764', 0, 3, '#58B56B'], ['k5', '소미', '09101986', 1, 2, '#F08CA0']];
export const makeKid = ([id, , code, s, h, top]) => { const k = lookKid(code, { skin: SKIN[s], hair: HAIR[h], top }); Object.assign(k.userData, { i: +id[1], now: '', y: 0 }); return k; };
