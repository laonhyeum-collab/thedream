// g/ 안의 게임 소개를 모아 js/list.js 를 만들어요. 게임을 더하거나 이름을 바꾸면 npm run list
import { readdirSync, writeFileSync } from 'node:fs';
const dir = new URL('../g/', import.meta.url), CATS = [['math', '수학'], ['word', '낱말과 말하기'], ['logic', '논리와 추리'], ['space', '공간과 도형'], ['memory', '기억과 순발력'], ['money', '경제'], ['society', '사회와 역사'], ['science', '과학과 코딩'], ['team', '힘 합치기']];
const all = []; for (const f of readdirSync(dir).filter((x) => x.endsWith('.js') && !x.startsWith('_'))) { const g = (await import(new URL(f, dir))).default; if (`${g.id}.js` !== f) throw new Error(`이름이 달라요 ${f}`); all.push({ id: g.id, name: g.name, cat: g.cat, icon: g.icon, color: g.color, line: g.line }); }
all.sort((a, b) => CATS.findIndex((c) => c[0] === a.cat) - CATS.findIndex((c) => c[0] === b.cat) || a.name.localeCompare(b.name, 'ko'));
writeFileSync(new URL('../js/list.js', import.meta.url), `// 저절로 만든 파일이에요(npm run list). 고칠 때는 g/ 의 게임 파일을 고쳐요.\nexport const CATS = ${JSON.stringify(CATS)};\nexport const GAMES = [\n${all.map((x) => `  ${JSON.stringify(x)},`).join('\n')}\n];\n`); console.log(all.length, '개');
