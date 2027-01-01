// 공개용 홈페이지 만들기: node build.mjs → dist/
// 목록(list.js)에 있는 앱의 화면 파일만 골라 옮겨요. 여기 적지 않은 것은 dist 에 들어가지 않아요.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync, statSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { APPS, unitList } from './list.js';
import { APPS as EDU } from '../games/eduland/js/catalog.js';
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, '..'), OUT = join(HERE, 'dist'), req = createRequire(import.meta.url);
const SITE = (process.env.SITE_URL || 'https://blockandbit.pages.dev').replace(/\/$/, '');
const SKIP = /(^|\/)(tests?|tools|docs|node_modules|blender|package(-lock)?\.json|[^/]+\.(md|py|mjs|zip|map|sh))$/;
const copy = (from, to = from, not = null) => { const a = join(ROOT, from), b = join(OUT, to); if (!existsSync(a)) throw new Error('파일이 없어요: ' + from); mkdirSync(dirname(b), { recursive: true }); cpSync(a, b, { recursive: true, filter: (s) => s === a || !(SKIP.test(relative(ROOT, s)) || (not && not.test(s))) }); };

rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT);
for (const f of ['index.html', 'style.css', 'app.js', 'list.js', 'pub.js', 'box', '404.html', '_headers', 'img', 'font']) copy('home/' + f, f);
writeFileSync(join(OUT, 'index.html'), readFileSync(join(OUT, 'index.html'), 'utf8').replace(/__SITE__/g, SITE));
for (const f of ['hub/theme.css', 'hub/fonts', 'hub/3d', 'friends/friends.js', 'friends/img', 'friends/friends3d.js', 'friends/3d', 'games/entry-playground/vendor/three', 'games/learning-island/js/explorer.js', 'games/entry-playground/js/look.js', 'games/entry-playground/js/animals.js']) copy(f);   // three: 3D 그리는 공용 부품 · explorer·look: 아이 캐릭터 부품
rmSync(join(OUT, 'hub/3d/photo.js'));   // 공개하는 앱은 쓰지 않아요

const edu = (file) => { const p = join(OUT, file); writeFileSync(p, readFileSync(p, 'utf8').replace(/<html/i, '<html data-pub').replace(/<!--공개용 ([^]*?)-->/g, '$1')); };
const mark = (file, id) => { const p = join(OUT, file); let t = readFileSync(p, 'utf8'); if (!/<html[^>]*>/i.test(t) || !/<head>/i.test(t)) throw new Error('화면 모양이 달라요: ' + file); writeFileSync(p, t.replace(/<html/i, '<html data-pub').replace(/<!--공개용 ([^]*?)-->/g, '$1').replace(/href="(\.\/index\.html|\.\.\/play-yard\/)"/g, 'href="/"').replace(/<head>/i, `<head>\n<script src="/pub.js" data-app="${id}" data-k="${(APPS.find((a) => a.id === id) || { k: [] }).k.join(' ')}" defer></script>`)); };
for (const a of APPS) {
  if (a.id === 'pixel-magic-lab') { if (!process.env.SKIP_PIXEL) execSync('npm ci --no-audit --no-fund && npm run build', { cwd: join(ROOT, a.from), stdio: 'inherit' }); copy(a.from + '/dist', a.from); }
  else if (a.id === 'math-concept') for (const f of ['concept.html', 'index.html', 'style.css', 'js', 'video']) copy(`${a.from}/${f}`, undefined, /\.mp4$/);   // 영상은 유튜브에 올린 것만 유튜브로 보여요. 파일은 넣지 않아요
  else copy(a.from);
  mark(a.open.endsWith('/') ? a.open + 'index.html' : a.open, a.id);
}
// 에듀랜드: 걸어 다니는 놀이공원과, 거기서만 여는 놀이. 어떤 놀이를 보일지는 관리자 앱에서 정해요
for (const f of ['games/eduland', 'games/friend-race', 'games/music-street', 'hub/voyage/tour/field.js']) copy(f);
for (const f of ['index.html', 'style.css', 'js', 'assets']) copy('music-factory/' + f);
edu('games/eduland/index.html'); for (const f of ['games/friend-race', 'games/music-street', 'music-factory']) mark(f + '/index.html', f.split('/').pop());   // 에듀랜드 안에서는 바깥에 단추가 있고, 주소로 바로 열면 「← 홈」이 떠요
{ const p = join(OUT, 'music-factory/index.html'); writeFileSync(p, readFileSync(p, 'utf8').replace(/<p class="qr-dl">[^]*?<\/p>/, '')); }   // 수업용 QR 은 공개용에 넣지 않아요
for (const a of EDU) copy(`site/thumbs/${a.id}.jpg`, `thumbs/${a.id}.jpg`);
// 공개용에는 로그인이 없어요: 저장 부품은 「이 기기에 저장」만 하는 빈 껍데기로, 수업 저장소 주소도 빼요
writeFileSync(join(OUT, 'hub/drafts.js'), 'export const openStore = async () => localStorage;\nexport const flushAll = async () => true;\n');
(function off(d) { for (const f of readdirSync(d, { withFileTypes: true })) { const p = join(d, f.name); if (f.isDirectory()) off(p); else if (f.name.endsWith('.html')) { const t = readFileSync(p, 'utf8'), c = t.replace(' https://script.google.com https://script.googleusercontent.com', ''); if (/Content-Security-Policy/.test(t) && c !== t) writeFileSync(p, c); } } })(OUT);
mark('math-drill/index.html', 'math-concept');   // 문제지 만들기: 수학 개념과 한 묶음이에요
const V = req('../math-drill/js/videos.js'), U = req('../math-drill/js/units.js'), C = req('../math-drill/js/concepts.js');
writeFileSync(join(OUT, 'units.json'), JSON.stringify(unitList(V, U.UNITS, C.CONCEPTS || C)));

let n = 0, size = 0; (function walk(d) { for (const f of readdirSync(d, { withFileTypes: true })) { const p = join(d, f.name); if (f.isDirectory()) walk(p); else { n++; const s = statSync(p).size; size += s; if (s > 25 * 1024 * 1024) throw new Error('25MB 넘는 파일: ' + p); } } })(OUT);
console.log(`공개용 홈페이지: 파일 ${n}개, ${(size / 1048576).toFixed(1)}MB`);
