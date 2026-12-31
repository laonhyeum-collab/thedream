// 파일 하나로 묶기: node build.mjs → dist/속닥속닥_바나나나무.html (그림·글꼴·3D 모두 들어 있어 인터넷 없이 열려요)
// esbuild 가 필요해요: npm i --no-save esbuild  (또는 ESBUILD=…/esbuild/lib/main.js)
import { readFileSync as read, writeFileSync, mkdirSync, existsSync } from 'node:fs'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), hub = join(here, '../../hub'), { build } = await import(process.env.ESBUILD || 'esbuild').then((m) => m.default?.build ? m.default : m);
const js = (await build({ entryPoints: [join(here, 'js/app.js')], bundle: true, minify: true, format: 'iife', charset: 'utf8', target: 'es2022', write: false, legalComments: 'inline' })).outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const b64 = (f) => read(f).toString('base64'), jua = read(join(hub, 'fonts/jua.css'), 'utf8').replace(/url\(\.\/(jua\/[^)]+)\)/g, (_, f) => `url(data:font/woff2;base64,${b64(join(hub, 'fonts', f))})`);
const css = [jua, read(join(hub, 'theme.css'), 'utf8').replace(/@import[^;]+;/, ''), read(join(hub, '3d/arena.css'), 'utf8'), read(join(here, 'style.css'), 'utf8')].join('\n');
const thumbs = Object.fromEntries(['hero', 'mood', 'pick', 'pass', 'side', 'mime', 'coach', 'gift'].filter((k) => existsSync(join(here, `thumbs/${k}.webp`))).map((k) => [k, `data:image/webp;base64,${b64(join(here, `thumbs/${k}.webp`))}`]));
const html = read(join(here, 'index.html'), 'utf8').replace('<!--STYLE-->', () => `<style>${css}</style>`).replace('<!--SCRIPT-->', () => `<script>window.THUMBS=${JSON.stringify(thumbs)}</script>\n<script>${js}</script>`);
mkdirSync(join(here, 'dist'), { recursive: true }); const out = join(here, 'dist/속닥속닥_바나나나무.html'); writeFileSync(out, html); console.log(out, (html.length / 1048576).toFixed(1) + 'MB');
