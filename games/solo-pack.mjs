// 📦 배포용 파일 하나로 묶기(공통): 그림·입체·글꼴·코드를 모두 담아서 인터넷 없이 두 번 눌러 열어요
//   pack({ here, entry, page, css, pics, friends, swap, out })   ESBUILD=<esbuild 폴더>(옆에 fflate 도 있어야 해요)
import { readFileSync as read, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { deflateRawSync } from 'node:zlib';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
export const root = join(dirname(fileURLToPath(import.meta.url)), '..'), b64 = (f) => read(f).toString('base64'), web = (f) => `data:image/${f.endsWith('.webp') ? 'webp' : 'jpeg'};base64,${b64(f)}`;
// swap: { '파일 끝 이름': '대신 넣을 코드' } — 이 배포용에서 쓰지 않는 큰 부품을 빼요 · head: 먼저 정해 둘 값
export async function pack({ here, entry = 'js/main.js', page: pageText, css: sheets, pics: PICS = {}, friends: ids = [], swap = {}, head = {}, out }) {
const { build } = createRequire(import.meta.url)(process.env.ESBUILD || 'esbuild'), bins = ids.map((k) => read(join(root, 'friends/3d', k + '.bin')));
const local = { name: 'local', setup(b) { b.onLoad({ filter: /friends3d\.js$/ }, (a) => { const s = read(a.path, 'utf8'), t = s.replace(/const r = await fetch\(.*?const buf = await r\.arrayBuffer\(\),/, 'const buf = globalThis.BINS[id],'); if (s === t) throw new Error('friends3d.js 를 바꾸지 못했어요'); return { contents: t, loader: 'js' }; }); for (const [f, code] of Object.entries(swap)) b.onLoad({ filter: new RegExp(f.replace('.', '\\.') + '$') }, () => ({ contents: code, loader: 'js' })); } };
const r = await build({ entryPoints: [join(here, entry)], bundle: true, minify: true, format: 'iife', target: 'es2020', charset: 'utf8', write: false, legalComments: 'none', define: { 'import.meta.url': '"http://local/"' }, plugins: [local], logLevel: 'error' }), js = r.outputFiles[0].text;
const css = sheets.map((f) => read(join(root, f), 'utf8').replace(/@import[^;]+;/g, '')).join('\n'), page = pageText || read(join(here, 'index.html'), 'utf8');
// 글꼴은 이 놀이에 나오는 글자가 든 조각만
const chars = [...new Set(js + page + css)].map((x) => x.codePointAt(0)).filter((x) => x > 32), faces = [...read(join(root, 'hub/fonts/jua.css'), 'utf8').matchAll(/@font-face\s*\{[^}]*\}/g)].map((m) => m[0]).filter((f) => { const R = f.match(/unicode-range:([^;]+)/)[1].split(',').map((u) => u.trim().slice(2).split('-').map((h) => parseInt(h, 16))); return chars.some((x) => R.some(([a, b = a]) => x >= a && x <= b)); }).map((f) => f.replace(/url\(["']?([^)"']+)["']?\)/, (_, u) => `url(data:font/woff2;base64,${b64(join(root, 'hub/fonts', u))})`)).join('\n');
// 입체 친구와 코드는 압축해서 담고, 열 때 풀어요(파일이 반쯤 작아져요)
const parts = [Buffer.from(js), ...bins], pack = deflateRawSync(Buffer.concat(parts), { level: 9 }).toString('base64'), unzip = (await build({ stdin: { contents: `import { inflateSync } from 'fflate'; const t = atob(${JSON.stringify(pack)}), z = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) z[i] = t.charCodeAt(i); const u = inflateSync(z), L = ${JSON.stringify(parts.map((p) => p.length))}, B = globalThis.BINS = {}; let o = L[0]; ${JSON.stringify(ids)}.forEach((k, i) => { B[k] = u.slice(o, o += L[i + 1]).buffer; }); const s = document.createElement('script'); s.textContent = new TextDecoder().decode(u.subarray(0, L[0])); document.body.append(s);`, resolveDir: process.env.ESBUILD || root }, bundle: true, minify: true, format: 'iife', target: 'es2020', write: false, logLevel: 'error' })).outputFiles[0].text;
const safe = (s) => s.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--'), html = page.replace(/<link rel="(stylesheet|preconnect)"[^>]*>\n?/g, '').replace('</head>', () => `<style>${faces}\n${css}</style>\n<!-- 쓴 것: three.js · fflate (MIT) · 글꼴 주아 Jua (SIL OFL 1.1, © The Jua Project Authors) -->\n</head>`).replace(/<script type="module"[^>]*><\/script>/, () => `<script>Object.assign(globalThis,${JSON.stringify({ PICS, ...head })})</script>\n<script>${safe(unzip)}</script>`);
if (/laonhyeum|블록앤비트|github\.io/.test(html)) throw new Error('넣으면 안 되는 글이 있어요');
writeFileSync(out, html); console.log(out, (html.length / 1048576).toFixed(1) + 'MB');
for (const bad of html.replace(/data:[^"')]+/g, '').matchAll(/https?:\/\/[^\s"'`<>\\)]+/g)) console.log('주소:', bad[0].slice(0, 90));
}
