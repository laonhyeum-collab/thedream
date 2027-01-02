// 겨울골목붕어빵(html): ESBUILD=<esbuild 폴더> node build.mjs <만들 파일>
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pack, web } from '../solo-pack.mjs';
const here = dirname(fileURLToPath(import.meta.url));
await pack({ here, css: ['games/music-street/style.css', 'hub/theme.css', 'hub/3d/arena.css', 'games/music-street/stage.css'], pics: Object.fromEntries(['hotteok', 'goguma', 'eomuk', 'choco'].map((k) => [k, web(join(here, 'img', k + '.webp'))])), out: process.argv[2] });
