// 말랑경주(html): ESBUILD=<esbuild 폴더> node build.mjs <만들 파일>
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pack, root, web } from '../solo-pack.mjs';
const here = dirname(fileURLToPath(import.meta.url)), friends = ['gom', 'daram', 'wonsung', 'girin', 'yang', 'mal', 'so', 'jwi'], my = ['hanok', 'tunnel', 'dino', 'desert', 'k0', 'k1', 'k2', 'k3', 'k4', 'k5'];
await pack({ here, css: ['hub/theme.css', 'games/friend-race/style.css'], friends, pics: Object.fromEntries([...my.map((k) => [k, web(join(here, 'img', k + '.webp'))]), ...friends.map((k) => [k, web(join(root, 'friends/img', k + '-smile.webp'))])]), out: process.argv[2] });
