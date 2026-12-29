// 배포할 때: 앱마다 첫 화면(index.html)에 「돌아가기」 단추 back.js 를 넣어요.  node site/add-back.mjs _site
import { readFileSync, writeFileSync, existsSync, readdirSync, copyFileSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const OUT = process.argv[2] || '_site', OWN = ['picture-book', 'game-workshop', 'app-invent'];   // 머리글에 「홈으로」가 이미 있어요
const pages = [...readdirSync(join(OUT, 'games')).filter((d) => !OWN.includes(d) && d !== 'eduland')   // 에듀랜드는 놀이 목록만 올라가요(화면은 공개용 홈페이지에)
  .map((d) => `games/${d}/index.html`), ...['guide', 'mugunghwa', 'music-factory', 'pixel-magic-lab', 'recipe-chef', 'math-drill', 'myappmaker', 'myappmaker/student', 'myappmaker/world', 'daeun/comfort-food'].map((d) => d + '/index.html'), 'math-drill/concept.html'].filter((f) => existsSync(join(OUT, f)));
copyFileSync(join(dirname(fileURLToPath(import.meta.url)), 'back.js'), join(OUT, 'back.js'));
for (const f of pages) { const p = join(OUT, f), t = readFileSync(p, 'utf8'); if (!/<\/head>/i.test(t)) throw new Error('머리글이 없어요: ' + f); if (!t.includes('back.js')) writeFileSync(p, t.replace(/<\/head>/i, `<script defer src="${relative(dirname(f), 'back.js')}"></script>\n</head>`)); }
console.log(`돌아가기 단추 ${pages.length}곳`);
