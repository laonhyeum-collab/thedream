// 블랙홀탈출(html) · 사다리(html): ESBUILD=<esbuild 폴더> node build.mjs hole|ladder <만들 파일>
import { readFileSync as read } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pack, root, web } from '../solo-pack.mjs';
const here = dirname(fileURLToPath(import.meta.url)), [game, out] = process.argv.slice(2), name = { hole: '블랙홀탈출', ladder: '사다리' }[game], img = join(root, 'games/random-race/img');
let page = read(join(here, 'index.html'), 'utf8').replace(/<title>.*?<\/title>/, `<title>${name}(html)</title>`).replace('랜덤뽑기 경주장</h1>', `${name}</h1>`);
page = page.replace(/ *<button type="button" class="map" data-map="(\w+)".*?<\/button>\n/g, (m, k) => (k === game ? m : '')).replace(/"\.\.\/random-race\/img\/(map-\w+\.jpg)"/g, () => `"${web(join(img, `map-${game}.jpg`))}"`);
await pack({ here, page, css: ['games/random-race/style.css', 'games/random-race/drop.css', 'hub/theme.css'], head: { GAME: game }, swap: { 'random-race/js/world3d.js': 'export class WorldView {}', '3d/stage.js': 'export const hasWebGL = () => false;' }, out });
