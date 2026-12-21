import { test } from 'node:test';
import assert from 'node:assert/strict';

const mem = {};
globalThis.localStorage = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
const { pickClass, rememberClass, validClass } = await import('../js/classroom.js');

test('반 코드: 주소 → 기억한 반 → 게임 월드 로그인 반 → 기본 반', () => {
  assert.equal(pickClass('ENTRY-2026', ''), 'ENTRY-2026');
  mem['entry-playground.auth'] = JSON.stringify({ loginId: '01', token: 't', classCode: 'WORLD-1' });
  assert.equal(pickClass('ENTRY-2026', ''), 'WORLD-1');
  rememberClass('MAGOK-56');
  assert.equal(pickClass('ENTRY-2026', ''), 'MAGOK-56');
  assert.equal(pickClass('ENTRY-2026', '?class=OTHER-SCHOOL'), 'OTHER-SCHOOL');
  rememberClass('<나쁜값>');
  assert.equal(pickClass('ENTRY-2026', ''), 'MAGOK-56');
  assert.equal(validClass('A-1'), true); assert.equal(validClass('a b'), false);
});
