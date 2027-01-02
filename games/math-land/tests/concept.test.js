// 디자인 컨셉: 작아진 말랑이가 커다란 책상 위 학용품 사이를 다녀요. 다른 세상 이야기가 끼어들면 알려 줘요
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, readdirSync } from 'node:fs';
import { UNITS } from '../js/path/units.js'; import { SKIN, skinOf } from '../js/skin.js';
const OFF = /로봇|기계|탐사|우주|사막|방패|금고|물약|마법|마녀|무기|기지(?=를|에|로)|도시|로켓|괴물/, dir = new URL('../js/play/', import.meta.url), files = readdirSync(dir).filter((f) => f.endsWith('.js'));
const hue = (x) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16) / 255), M = Math.max(r, g, b), d = M - Math.min(r, g, b); return d ? (((M === r ? (g - b) / d : M === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60) + 360) % 360 : 0; };
test('놀이 이름과 설명에 다른 세상 이야기가 없어요', () => { for (const k in UNITS) for (const u of UNITS[k].units) assert.doesNotMatch(`${u.game} ${u.how} ${u.stages}`, OFF); });
test('놀이 파일의 물음과 안내에도 없어요', () => { for (const f of files) assert.equal(readFileSync(new URL(f, dir), 'utf8').match(OFF)?.[0], undefined, f); });
test('이웃한 단원은 배경색이 달라요', () => { for (const k in UNITS) UNITS[k].units.forEach((u, i, l) => { if (i) assert.notEqual(skinOf(u, i).wall, skinOf(l[i - 1], i - 1).wall, `${k} ${u.id}`); }); });
test('배경에 보라색을 쓰지 않아요', () => { for (const k in SKIN) for (const v of Object.values(SKIN[k])) assert.ok(hue(v) < 215 || hue(v) > 330, k + v); });
