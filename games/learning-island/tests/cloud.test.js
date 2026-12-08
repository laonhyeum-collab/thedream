// ☁ 배움섬 기록이 계정(가짜 저장소)과 오가는지
import { test } from 'node:test';
import assert from 'node:assert/strict';

const mem = new Map();
globalThis.localStorage = { get length() { return mem.size; }, key: (i) => [...mem.keys()][i] ?? null, getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
const sent = [];
const server = { mine: { 'stars.kid1': '12', 'winter.wear.kid1': '{"scarf":true}' }, shared: { 'podium.race.2026-12-08': [{ id: 'kid2', right: 9, total: 10, ms: 1 }] }, today: '2026-12-08' };
globalThis.fetch = async (_u, o) => { const b = JSON.parse(o.body); sent.push(b); return { text: async () => JSON.stringify(b.action === 'kvLoad' ? { ok: true, ...server } : { ok: true }) }; };
localStorage.setItem('entry-playground.config', JSON.stringify({ endpoint: 'https://x/exec', classCode: 'c1' }));
localStorage.setItem('entry-playground.auth', JSON.stringify({ loginId: 'kid1', token: 't', classCode: 'c1' }));
localStorage.setItem('island.c1.cookies.kid1', '3');        // 이 기기에만 있던 내 기록 → 계정으로
localStorage.setItem('island.c1.stars.kid1', '2');          // 계정 값(12)이 이겨요
localStorage.setItem('island.c1.stars.kid9', '50');         // 다른 아이 것은 건드리지 않아요

const { cloudReady } = await import('../js/cloud.js');
const { getStars, addStars, savePodium } = await import('../js/progress.js');

test('계정에서 받아 오고, 쓰면 계정으로 올려요', async () => {
  const who = { cls: 'c1', id: 'kid1' };
  assert.equal(await cloudReady(who), true);
  assert.equal(getStars(who), 12);
  assert.ok(sent.some((b) => b.action === 'kvSet' && b.key === 'cookies.kid1' && b.value === '3'));
  assert.ok(!sent.some((b) => b.key && b.key.includes('kid9')));
  addStars(who, 3);
  assert.ok(sent.some((b) => b.action === 'kvSet' && b.key === 'stars.kid1' && b.value === '15'));
  savePodium(who, 'race', { right: 7, total: 10, ms: 5 }, '2026-12-08');
  const sh = sent.find((b) => b.action === 'kvShare');
  assert.equal(sh.key, 'podium.race.2026-12-08'); assert.equal(JSON.parse(sh.value).id, 'kid1');
  assert.equal(JSON.parse(localStorage.getItem('island.c1.podium.race.2026-12-08')).length, 2);
});
