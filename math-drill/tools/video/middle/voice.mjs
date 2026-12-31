// 목소리 일감: node voice.mjs <id…> > 일감.json   (자막 | 읽는 말)
import crypto from 'node:crypto'; import { readable } from '../3d/read.js';
export const jobs = async (id) => { const L = (await import(`./lessons/${id}.say.js`)).default; return L.scenes.map((s, si) => { const cap = s.map((l) => l.split(' | ')[0]), texts = s.map((l) => { const [a, b] = l.split(' | '); return b || readable(a); }); return { key: id + '_' + si + '_' + crypto.createHash('sha1').update(texts.join(' ')).digest('hex').slice(0, 8), texts, cap }; }); };
if (process.argv[1].endsWith('voice.mjs')) console.log(JSON.stringify((await Promise.all(process.argv.slice(2).map(jobs))).flat()));
