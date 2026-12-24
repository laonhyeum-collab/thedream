// 낱말 사전. words.js 는 첫 글자마다 한 줄, 뒤 글자들을 빈칸으로 이어 두었어요.
import { ONE, EASY } from './easy.js'; import { PICS } from './pics.js';
export function parse(text) { const all = new Set([...ONE, ...EASY, ...Object.keys(PICS)]); for (const line of text.split('\n')) { const h = line[0]; if (h) for (const t of line.slice(1).split(' ')) all.add(h + t); } return all; }
