// 📦 제출용 파일 하나로 묶기: 그림·입체·글꼴까지 모두 담아서 인터넷 없이 두 번 눌러 열어요
//   ESBUILD=<esbuild 폴더> node build.mjs [만들 파일]
import { readFileSync as read, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '../..'), out = process.argv[2] || join(tmpdir(), '말랑경주.html'), { build } = createRequire(import.meta.url)(process.env.ESBUILD || 'esbuild');
const b64 = (f) => read(f).toString('base64'), ids = ['gom', 'daram', 'wonsung', 'girin', 'yang', 'mal', 'so', 'jwi'], web = (f) => `data:image/webp;base64,${b64(f)}`;
const PICS = Object.fromEntries([...['hanok', 'tunnel', 'dino', 'desert', 'k0', 'k1', 'k2', 'k3', 'k4', 'k5'].map((k) => [k, web(join(here, 'img', k + '.webp'))]), ...ids.map((k) => [k, web(join(root, 'friends/img', k + '-smile.webp'))])]), BINS = Object.fromEntries(ids.map((k) => [k, b64(join(root, 'friends/3d', k + '.bin'))]));
const local = { name: 'local', setup(b) { b.onLoad({ filter: /friends3d\.js$/ }, (a) => { const s = read(a.path, 'utf8'), t = s.replace(/const r = await fetch\(.*?const buf = await r\.arrayBuffer\(\),/, 'const buf = Uint8Array.from(atob(globalThis.BINS[id]), (x) => x.charCodeAt(0)).buffer,'); if (s === t) throw new Error('friends3d.js 를 바꾸지 못했어요'); return { contents: t, loader: 'js' }; }); } };
const r = await build({ entryPoints: [join(here, 'js/main.js')], bundle: true, minify: true, format: 'iife', target: 'es2020', charset: 'utf8', write: false, legalComments: 'none', define: { 'import.meta.url': '"http://local/"' }, plugins: [local], logLevel: 'error' }), js = r.outputFiles[0].text;
const css = ['hub/theme.css', 'games/friend-race/style.css'].map((f) => read(join(root, f), 'utf8').replace(/@import[^;]+;/g, '')).join('\n'), page = read(join(here, 'index.html'), 'utf8');
// 글꼴은 이 놀이에 나오는 글자가 든 조각만
const chars = [...new Set(js + page + css)].map((x) => x.codePointAt(0)).filter((x) => x > 32), faces = [...read(join(root, 'hub/fonts/jua.css'), 'utf8').matchAll(/@font-face\s*\{[^}]*\}/g)].map((m) => m[0]).filter((f) => { const R = f.match(/unicode-range:([^;]+)/)[1].split(',').map((u) => u.trim().slice(2).split('-').map((h) => parseInt(h, 16))); return chars.some((x) => R.some(([a, b = a]) => x >= a && x <= b)); }).map((f) => f.replace(/url\(["']?([^)"']+)["']?\)/, (_, u) => `url(data:font/woff2;base64,${b64(join(root, 'hub/fonts', u))})`)).join('\n');
const safe = (s) => s.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--'), html = page.replace(/<link rel="stylesheet"[^>]*>\n?/g, '').replace('</head>', () => `<style>${faces}\n${css}</style>\n<!-- 쓴 것: three.js (MIT, © three.js authors) · 글꼴 주아 Jua (SIL OFL 1.1, © The Jua Project Authors) -->\n</head>`).replace(/<script type="module"[^>]*><\/script>/, () => `<script>globalThis.PICS=${JSON.stringify(PICS)};globalThis.BINS=${JSON.stringify(BINS)};</script>\n<script>${safe(js)}</script>`);
writeFileSync(out, html); console.log(out, (html.length / 1048576).toFixed(1) + 'MB');
for (const bad of html.replace(/data:[^"')]+/g, '').matchAll(/https?:\/\/[^\s"'`<>\\)]+/g)) console.log('주소:', bad[0].slice(0, 90));
