import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { PLAYS, KINDS, MAX_PLAYS, playsOf } from '../plays.js';
import { FREE_APPS } from '../apps.js';
const ROOT = new URL('../../', import.meta.url).pathname;
test('놀이 목록: 이름이 겹치지 않고, 주소와 그림이 있고, 앱 모음과 같아요', () => {
  assert.equal(new Set(PLAYS.map((a) => a.id)).size, PLAYS.length); assert.ok(PLAYS.length > 100); const site = fs.readFileSync(ROOT + 'site/index.html', 'utf8');
  for (const a of PLAYS) { assert.match(a.id, /^[a-z0-9-]{1,30}$/); assert.ok(KINDS.some(([k]) => k === a.kind), a.id); assert.ok(fs.existsSync(`${ROOT}site/thumbs/${a.id}.jpg`), a.id + ' 그림'); const p = a.path.split('#')[0]; assert.ok(fs.existsSync(ROOT + p + (p.endsWith('/') ? 'index.html' : '')) || a.id === 'pixel-magic-lab', a.path); if (!FREE_APPS.some((f) => f.id === a.id) && !/play-yard|number-jelly|math-box\/#/.test(a.path)) assert.ok(site.includes(`path: '${a.path}'`), a.id + ' 주소가 앱 모음과 달라요'); }
});
test('놀이터: 안 고르면 기본 놀이, 고르면 고른 차례대로, 모두 빼면 닫혀요', () => {
  assert.equal(playsOf({}, 'winter').length, 8); assert.equal(playsOf({ free: null }, 'spring').length, 7); assert.deepEqual(playsOf({ free: ['yut', 'play-yard', '없는것'] }, 'spring').map((a) => a.id), ['yut', 'bubble', 'turtle', 'kitchen']); assert.deepEqual(playsOf({ free: [] }, 'winter'), []); assert.equal(MAX_PLAYS, 20);
});
test('놀이 앱은 로그인한 아이의 기록을 기기에 바로 적지 않아요', () => {
  const dirs = [...new Set(PLAYS.map((a) => a.path.split('#')[0].replace(/[^/]*$/, '')))], bad = [];
  const walk = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) { if (!/tests|tools|node_modules|vendor|dist|qr/.test(f.name)) walk(p); } else if (/\.js$/.test(f.name)) fs.readFileSync(p, 'utf8').split('\n').forEach((l, i) => { if (/localStorage\.setItem/.test(l) && !/bb\.account|EP_KEY|bb\.calm|openStore/.test(l)) bad.push(`${path.relative(ROOT, p)}:${i + 1}`); }); } };
  dirs.forEach((d) => walk(ROOT + d)); console.log(bad.join('\n')); assert.deepEqual(bad, []);
});
test('에듀랜드: 모든 놀이가 구역 하나에 있고, 고른 것만 열려요', async () => {
  const { ZONES, zoneOf, openPlays, playsIn } = await import('../../games/play-yard/js/zones.js'); for (const a of PLAYS) assert.equal(ZONES.filter((z) => z.kinds.includes(a.kind)).length, 1, a.id); assert.equal(ZONES.reduce((n, z) => n + playsIn(z, PLAYS).length, 0), PLAYS.length); assert.ok(zoneOf('logic')); assert.equal(openPlays('').length, PLAYS.length); assert.deepEqual(openPlays('?only=yut,없음,bubble').map((a) => a.id), ['yut', 'bubble']); assert.deepEqual(openPlays('?only='), []);
});
