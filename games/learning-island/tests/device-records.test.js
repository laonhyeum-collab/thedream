// ☁ 기본 주소로 들어온 아이도 계정에 저장되고, 이 기기에만 쌓였던 기록이 이어지는지(모두 가짜 저장소)
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { CLASS_CONFIG } from '../../entry-playground/js/config.js';
import { loadSession, saveAuth } from '../../entry-playground/js/store.js';
import { cloudReady, cloudReset, mergeKv } from '../js/cloud.js';
import { whoAmI, getStars, cookieCount } from '../js/progress.js';

const mem = new Map(), D = '2026-12-22', C = CLASS_CONFIG.classCode, pre = `island.${C}.`;
globalThis.localStorage = { get length() { return mem.size; }, key: (i) => [...mem.keys()][i] ?? null, getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
const get = (k) => JSON.parse(mem.get(k) ?? 'null'), set = (k, v) => mem.set(k, JSON.stringify(v));
let kv, shared, sent, fail;
globalThis.fetch = async (url, o) => {
  const b = JSON.parse(o.body); sent.push({ url, ...b }); let r = { ok: true };
  if (b.action === 'kvLoad') r = { ok: true, today: D, mine: Object.fromEntries(Object.entries(kv).filter(([k]) => k.split('.').includes(b.loginId))), shared };
  else if (fail) r = { ok: false, error: '한도' };
  else if (b.action === 'kvSet') kv[b.key] = b.value;
  else if (b.action === 'kvShare') shared[b.key] = [...(shared[b.key] || []).filter((x) => x.id !== b.loginId), JSON.parse(b.value)];
  return { text: async () => JSON.stringify(r) };
};
const enter = async (id) => { cloudReset(); saveAuth({ loginId: id, token: 't' }, C, CLASS_CONFIG.endpoint); const who = whoAmI(''); return [await cloudReady(who), who]; };
beforeEach(() => { mem.clear(); kv = {}; shared = {}; sent = []; fail = false; });

test('기본 주소(저장된 설정 없음): 로그인만 있으면 우리 반 저장소로 이어져요', async () => {
  const [on, who] = await enter('01');
  assert.equal(on, true); assert.equal(who.cls, C);
  assert.equal(mem.has('entry-playground.config'), false);
  assert.deepEqual([sent[0].action, sent[0].url, sent[0].classCode], ['kvLoad', CLASS_CONFIG.endpoint, C]);
});

test('연결: 로그인한 저장소가 먼저, 예전 로그인은 저장된 설정 → config.js, 로그인이 없으면 null', () => {
  assert.equal(loadSession(), null);
  set('entry-playground.config', { endpoint: 'https://old/exec', classCode: C });
  saveAuth({ loginId: '01', token: 't' }, C, CLASS_CONFIG.endpoint);
  assert.equal(loadSession().endpoint, CLASS_CONFIG.endpoint, '반 코드가 같은 예전 저장소로 새지 않아요');
  saveAuth({ loginId: '01', token: 't' }, C);
  assert.equal(loadSession().endpoint, 'https://old/exec');
  set('entry-playground.config', { endpoint: 'https://old/exec', classCode: 'old' });
  assert.equal(loadSession().endpoint, CLASS_CONFIG.endpoint);
});

test('다른 반 화면(?class=)이면 계정과 섞지 않아요', async () => {
  saveAuth({ loginId: '01', token: 't' }, C, CLASS_CONFIG.endpoint); cloudReset();
  assert.equal(await cloudReady(whoAmI('?class=other')), false); assert.equal(sent.length, 0);
});

test('island.local 기록: 내 아이디 것만 반 키로 옮기고 계정에 올려요', async () => {
  set('island.local.stars.01', 5); set('island.local.stars.02', 9); set('island.local.stars.011', 7);
  set('island.local.cookies.01', 2);
  set(`island.local.winter.done.01.${D}`, ['sled', 'top']); set('island.local.winter.done.01.2026-12-01', ['gift']);
  set('island.local.winter.snowmen', [{ id: '01', hat: 1 }, { id: '02', hat: 2 }]);
  kv = { 'stars.01': '12', [`winter.done.01.${D}`]: '["sled"]' };
  const [, who] = await enter('01');
  assert.equal(getStars(who), 17); assert.equal(kv['stars.01'], '17', '따로 모은 별은 더해요');
  assert.equal(cookieCount(who), 2); assert.equal(kv['cookies.01'], '2');
  assert.deepEqual(JSON.parse(kv[`winter.done.01.${D}`]).sort(), ['sled', 'top']);
  assert.deepEqual(shared['winter.snowmen'], [{ id: '01', hat: 1 }]);
  assert.equal(mem.has('island.local.stars.01'), false);
  assert.deepEqual([get('island.local.stars.02'), get('island.local.stars.011')], [9, 7], '다른 아이 것은 그대로');
  assert.deepEqual(get('island.local.winter.snowmen'), [{ id: '02', hat: 2 }]);
  assert.ok(!sent.some((b) => (b.key || '').split('.').some((x) => x === '02' || x === '011')));
  await enter('01'); assert.equal(kv['stars.01'], '17', '다시 들어와도 또 더하지 않아요');
  await enter('02'); assert.equal(kv['stars.02'], '9'); assert.equal(shared['winter.snowmen'].length, 2);
});

test('반 키에 기기만의 기록: 처음 한 번은 큰 쪽, 그 뒤로는 계정이 이겨요', async () => {
  set(pre + 'stars.01', 20); set(pre + 'cookies.01', 4); set(pre + 'winter.gifts.01', ['a']); set(pre + 'winter.giftwall', [{ id: '01', text: '나' }, { id: '02', text: '너' }]);
  kv = { 'stars.01': '12', 'winter.gifts.01': '["b"]' }; shared = { 'winter.giftwall': [{ id: '03', text: '셋' }] };
  const [, who] = await enter('01');
  assert.equal(kv['stars.01'], '20'); assert.deepEqual(JSON.parse(kv['winter.gifts.01']).sort(), ['a', 'b']);
  assert.deepEqual(get(pre + 'winter.giftwall').map((x) => x.id).sort(), ['01', '02', '03']);
  kv['cookies.01'] = '0';                       // 다른 기기에서 쿠키를 다 먹었어요
  await enter('01'); assert.equal(cookieCount(who), 0, '먹은 쿠키가 되살아나지 않아요');
  await enter('02'); assert.ok(shared['winter.giftwall'].some((x) => x.id === '02'), '친구 것도 그 친구가 들어오면 올라가요');
});

test('올리기에 실패하면 다음에 다시 올려요(더한 별이 사라지거나 두 번 더해지지 않아요)', async () => {
  set('island.local.stars.01', 5); kv = { 'stars.01': '12' }; fail = true;
  const [, who] = await enter('01'); assert.equal(getStars(who), 17); assert.equal(kv['stars.01'], '12');
  fail = false; await enter('01'); assert.equal(kv['stars.01'], '17');
});

test('합치기: 도움방은 문제 번호로 겹침 없이 25개까지', () => {
  const l = (a, n) => JSON.stringify(Array.from({ length: n }, (_, i) => ({ id: a + i })));
  assert.equal(JSON.parse(mergeKv('help.01', l('a', 20), l('b', 20))).length, 25);
  assert.equal(JSON.parse(mergeKv('help.01', l('a', 5), l('a', 5))).length, 5);
  assert.equal(mergeKv('daily.01', '"2026-12-21"', '"2026-12-22"'), '"2026-12-22"');
});
