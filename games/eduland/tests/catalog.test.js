import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { APPS, ZONES, KINDS, merge, pack } from '../js/catalog.js';
import { PLAYS } from '../../../hub/plays.js';
const ROOT = new URL('../../../', import.meta.url);
test('놀이 이름과 주소가 놀이 고르기 목록과 같고, 그림과 파일이 있어요', () => {
  const by = new Map(PLAYS.map((p) => [p.id, p])); assert.equal(new Set(APPS.map((a) => a.id)).size, APPS.length);
  for (const a of APPS) { const p = by.get(a.id); if (a.id !== 'friend-race') { assert.ok(p, a.id); assert.equal(a.name, p.name); assert.equal(a.path, p.path); } assert.ok(ZONES.some((z) => z.id === a.zone) && KINDS[a.kind], a.id); assert.ok(existsSync(new URL('site/thumbs/' + a.id + '.jpg', ROOT)), '그림 ' + a.id); assert.ok(existsSync(new URL(a.path.split('#')[0] + 'index.html', ROOT)), a.path); }
  for (const z of ZONES) assert.ok(APPS.filter((a) => a.zone === z.id).length >= 3, z.id);
});
test('아무것도 저장하지 않으면 모두 숨겨요', () => assert.ok(merge(null).every((a) => !a.on) && merge(null).length === APPS.length));
test('선생님이 정한 구역·순서·추천을 따르고, 새 놀이는 숨긴 채 뒤에 붙어요', () => { const m = merge({ list: ['yut|fest|2', 'star-sum|math|1', 'gone|math|1', 'camel|zzz|0'] }); assert.deepEqual(m.slice(0, 3).map((a) => [a.id, a.zone, a.on, a.star]), [['yut', 'fest', true, true], ['star-sum', 'math', true, false], ['camel', 'math', false, false]]); assert.equal(m.length, APPS.length); assert.deepEqual(merge(pack(m, true)), m); assert.ok(JSON.stringify(pack(m, true)).length < 8000); });
