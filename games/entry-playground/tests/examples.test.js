// 예시 작품(samples/examples): 목록이 맞고, 파일이 엔트리 작품으로 열려요
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { exampleList, exampleBytes } from '../js/examples.js';
import { parseTar, readEntFiles, linkAssets, riskyBlocks } from '../js/ent.js';

const fakeFetch = async (url) => {
  const buf = readFileSync(fileURLToPath(url));
  return { ok: true, json: async () => JSON.parse(buf.toString('utf8')), arrayBuffer: async () => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) };
};

test('예시 작품 목록: 2개, 1·2번 마당, 예시 표시', async () => {
  const list = await exampleList(fakeFetch);
  assert.deepEqual(list.map((w) => [w.no, w.title, w.example]), [[1, '바다 청소', true], [2, '미션 수행', true]]);
  assert.equal(new Set(list.map((w) => w.id)).size, 2);
});

test('예시 작품 파일이 모두 열리고 위험 블록이 없어요', async () => {
  for (const w of await exampleList(fakeFetch)) {
    let u8 = await exampleBytes(w.file, fakeFetch);
    if (u8[0] === 0x1f && u8[1] === 0x8b) u8 = new Uint8Array(gunzipSync(u8));
    const { project, assets } = readEntFiles(parseTar(u8));
    assert.ok(project.objects.length > 0, w.title);
    const r = linkAssets(project, assets, () => 'blob:x');
    assert.ok(r.found > 0, w.title);
    assert.deepEqual(riskyBlocks(project), [], w.title);
  }
});
