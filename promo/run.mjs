// 찍기 실행: WORK=폴더 node promo/run.mjs five_v five_h …
import { C } from './clips.mjs';
import './clips2.mjs';
import './clips3.mjs';
import './clips4.mjs';
for (const a of process.argv.slice(2)) { const [, n, o] = a.match(/^(.*)_([vh])$/); try { await C[n](o === 'v'); } catch (e) { console.log('실패', a, e.stack.slice(0, 600)); } }
process.exit(0);
