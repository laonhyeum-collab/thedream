// 목소리 일감: node voice.mjs <id…> > 일감.json   (자막 | 읽는 말)
// 남학생(jun·min)이 나오는 편은 voice/남학생.wav, 여학생은 voice/선생님.wav (2027-01-01 선생님이 고르심)
import crypto from 'node:crypto'; import fs from 'node:fs'; import { readable } from '../3d/read.js';
export const boy = (id) => /kid: '(jun|min)'/.test(fs.readFileSync(new URL(`./lessons/${id}.js`, import.meta.url), 'utf8'));
export const jobs = async (id) => { const b = boy(id); const L = (await import(`./lessons/${id}.say.js`)).default; return L.scenes.map((s, si) => { const cap = s.map((l) => l.split(' | ')[0]), texts = s.map((l) => { const [a, b] = l.split(' | '); return b || readable(a); }); return { key: id + '_' + si + '_' + crypto.createHash('sha1').update((b ? '남학생 ' : '') + texts.join(' ')).digest('hex').slice(0, 8), texts, cap, voice: b ? '남학생' : '선생님' }; }); };
if (process.argv[1].endsWith('voice.mjs')) console.log(JSON.stringify((await Promise.all(process.argv.slice(2).map(jobs))).flat()));
