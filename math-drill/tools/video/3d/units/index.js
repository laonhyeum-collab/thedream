// 단원 내용 모음. 새 단원은 파일을 만들고 여기 한 줄 더해요.
import e11_1 from './e11_1.js';
import e21_1 from './e21_1.js';
import e31_1 from './e31_1.js';
import e41_1 from './e41_1.js';
import e51_1 from './e51_1.js';
import e61_1 from './e61_1.js';
import m11_1 from './m11_1.js';
import m21_3 from './m21_3.js';
import m21_4 from './m21_4.js';
import m21_5 from './m21_5.js';
import m21_6 from './m21_6.js';
import m21_7 from './m21_7.js';
const U = { ...e11_1, ...e21_1, ...e31_1, ...e41_1, ...e51_1, ...e61_1, ...m11_1, ...m21_3, ...m21_4, ...m21_5, ...m21_6, ...m21_7 };
export default U;
export const say = (id) => U[id].scenes.map((z) => z.say.map((l) => { const [a, b] = l.split(' | '); return [a, b || a]; }));
