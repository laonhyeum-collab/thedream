import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gunzipSync } from 'node:zlib';
import { parseTar, readEntFiles, linkAssets, riskyBlocks, entryLinkToEmbed, isGzip } from '../js/ent.js';
import { guessFromName, assignNumbers, bytesToB64, b64ToBytes, studentLink } from '../js/store.js';
import { makeNick, cleanMe, animalRows, ANIMALS } from '../js/animals.js';
import { BOOTHS, step, blocked, nearDoor, boothAt, boothCounts, SPAWN, camera, toWorldPt, toScreenPt, facing, themeOf, THEMES, RIVER, BRIDGES, FOUNTAIN, W, H } from '../js/world.js';
import { sampleEnt } from './make-sample.js';
import { makeEnt } from './tarw.js';

test('견본 .ent: 압축 풀고 project.json·그림 찾기', () => {
  const ent = sampleEnt();
  assert.ok(isGzip(ent));
  const files = parseTar(gunzipSync(ent));
  assert.deepEqual(files.map((f) => f.name), ['temp/project.json', 'temp/aa/11/image/aa11bb22.svg']);
  const { project, assets } = readEntFiles(files);
  const r = linkAssets(project, assets, (f) => 'blob:' + f.name);
  assert.deepEqual(r, { found: 1, missing: 0 });
  assert.equal(project.objects[0].sprite.pictures[0].fileurl, 'blob:temp/aa/11/image/aa11bb22.svg');
  assert.deepEqual(riskyBlocks(project), []);
});

test('fileurl 이 없거나 다른 경로여도 filename 으로 그림·소리 찾기', () => {
  const project = { objects: [{ script: '[]', sprite: { pictures: [{ filename: 'ff00aa', imageType: 'png' }, { fileurl: '/uploads/zz/zz/image/nope.png' }], sounds: [{ filename: 'ss11', ext: '.mp3', fileurl: 'C:\\temp\\x\\sound\\ss11.mp3' }] } }] };
  const assets = new Map([['temp/ff/00/image/ff00aa.png', { name: 'temp/ff/00/image/ff00aa.png' }], ['temp/ss/11/sound/ss11.mp3', { name: 'temp/ss/11/sound/ss11.mp3' }]]);
  const r = linkAssets(project, assets, (f) => 'u:' + f.name);
  assert.deepEqual(r, { found: 2, missing: 1 });
  assert.equal(project.objects[0].sprite.sounds[0].fileurl, 'u:temp/ss/11/sound/ss11.mp3');
});

test('project.json 없는 파일은 알기 쉬운 오류', () => {
  assert.throws(() => readEntFiles(parseTar(gunzipSync(makeEnt([{ name: 'a.txt', data: 'hi' }])))), /project\.json/);
});

test('하드웨어·AI 블록 알림', () => {
  const p = { objects: [{ script: JSON.stringify([[{ type: 'when_run_button_click', params: [], statements: [] }, { type: 'arduino_get_number', params: [], statements: [] }]]) }], aiUtilizeBlocks: ['tts'] };
  assert.deepEqual(riskyBlocks(p), ['인공지능 블록', '하드웨어 블록']);
});

test('엔트리 공유 링크 → 창 안 주소', () => {
  assert.deepEqual(entryLinkToEmbed('https://playentry.org/project/65a1b2c3d4'), { embed: 'https://playentry.org/iframe/65a1b2c3d4', open: 'https://playentry.org/project/65a1b2c3d4' });
  assert.equal(entryLinkToEmbed('javascript:alert(1)'), null);
  assert.equal(entryLinkToEmbed('https://example.com/x').embed, null);
});

test('파일 이름으로 번호·제목 짐작하고 빈 번호 채우기', () => {
  assert.deepEqual(guessFromName('03_피하기 게임.ent'), { no: 3, title: '피하기 게임' });
  assert.deepEqual(guessFromName('12번 미로.ent'), { no: 12, title: '미로' });
  assert.deepEqual(guessFromName('우주게임.ent'), { no: 0, title: '우주게임' });
  assert.equal(guessFromName('2048게임.ent').no, 0);
  const items = assignNumbers([{ no: 2 }, { no: 0 }, { no: 2 }, { no: 0 }]);
  assert.deepEqual(items.map((i) => i.no), [2, 1, 3, 4]);
});

test('base64 왕복·학생 주소', () => {
  const u8 = new Uint8Array(70000).map((_, i) => i % 256);
  assert.deepEqual(b64ToBytes(bytesToB64(u8)), u8);
  const l = studentLink({ endpoint: 'https://script.google.com/macros/s/X/exec', classCode: 'c1' }, 'https://a.github.io/thedream/games/entry-playground/teacher.html');
  assert.equal(l, 'https://a.github.io/thedream/games/entry-playground/?api=https%3A%2F%2Fscript.google.com%2Fmacros%2Fs%2FX%2Fexec&class=c1');
});

test('자동 별명: 색+동물+숫자, 그림 12×12', () => {
  let s = 0.3; const m = makeNick(() => (s = (s * 7.31) % 1));
  assert.match(m.nick, /^\S+ \S+ \d{1,2}$/);
  assert.deepEqual(cleanMe(m), m);
  assert.equal(cleanMe({ color: 'x', animal: 'fox' }), null);
  for (const a of Object.keys(ANIMALS)) { const r = animalRows(a); assert.equal(r.length, 12); r.forEach((row) => assert.equal(row.length, 12)); }
});

test('지도: 마당 16칸, 걷기는 건물을 뚫지 않고, 문 앞을 찾음', () => {
  assert.equal(BOOTHS.length, 16);
  assert.ok(!blocked(SPAWN.x, SPAWN.y));
  for (const b of BOOTHS) { assert.ok(!blocked(b.door.x, b.door.y), `${b.n}번 문 앞`); assert.equal(boothAt(b.x, b.bottom - 40), b.n); }
  // 광장에서 7번 문까지 걸어가기
  let pos = { ...SPAWN }; const target = BOOTHS[6].door;
  for (let i = 0; i < 2000; i++) { const r = step(pos, { target }, 1 / 60); assert.ok(!blocked(r.x, r.y)); pos = r; if (r.arrived || r.stuck) break; }
  assert.equal(nearDoor(pos).n, 7);
  // 건물 쪽으로 계속 걸어도 안 들어감
  pos = { ...BOOTHS[0].door };
  for (let i = 0; i < 200; i++) pos = step(pos, { dir: { x: 0, y: -1 } }, 1 / 60);
  assert.ok(!blocked(pos.x, pos.y));
  assert.deepEqual(boothCounts([{ booth: 3 }, { booth: 3 }, { booth: 0 }], 5), { 3: 2, 5: 1 });
});

test('예시 작품: 걸린 작품이 없으면 samples/examples 2개를 1·2번 마당에, 올리면 사라져요', async () => {
  const { readFileSync } = await import('node:fs');
  const { withExamples } = await import('../js/store.js');
  const root = new URL('../', import.meta.url);
  const fakeFetch = async (p) => { try { const b = readFileSync(new URL(p, root)); return { ok: true, json: async () => JSON.parse(b.toString()), arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) }; } catch { return { ok: false }; } };
  let real = [];
  const inner = { mode: 'local', works: async () => ({ works: real, top: [] }), work: async () => ({ kind: 'file', bytes: new Uint8Array([1]) }), like: async () => ({ inner: true }) };
  const st = withExamples(inner, fakeFetch);
  const r = await st.works();
  assert.deepEqual(r.works.map((w) => [w.no, w.title]), [[1, '바다청소'], [2, '미션 수행']]);
  assert.equal(st.showingExamples, true);
  const got = await st.work(r.works[0].id);
  assert.equal(got.kind, 'file');
  assert.ok(isGzip(got.bytes) || got.bytes.length > 100000, '예시 .ent 파일을 실제로 읽음');
  assert.deepEqual(await st.like(r.works[0].id), { already: false, likes: 1 });
  real = [{ id: 'a', no: 3, title: '내 작품' }];
  const r2 = await st.works();
  assert.deepEqual(r2.works.map((w) => w.no), [3]);
  assert.equal(st.showingExamples, false);
});

test('마을: 강은 다리로만 건너고, 분수는 못 지나가요 · 테마 건물 8가지', () => {
  const mid = (RIVER.x0 + RIVER.x1) / 2;
  assert.ok(blocked(mid, 300), '강 위는 못 걸어요');
  for (const b of BRIDGES) assert.ok(!blocked(mid, (b.y0 + b.y1) / 2), '다리 위는 걸어요');
  assert.ok(blocked(FOUNTAIN.x, FOUNTAIN.y));
  // 1번 문 앞에서 왼쪽 다리를 건너 강 건너편까지
  let pos = { ...BOOTHS[0].door };
  for (let i = 0; i < 300; i++) pos = step(pos, { dir: { x: -1, y: 0 } }, 1 / 60);
  assert.ok(pos.x < RIVER.x1, '다리로 강을 건넘');
  assert.equal(new Set(BOOTHS.slice(0, 8).map((b) => themeOf(b.n))).size, THEMES.length);
});

test('카메라: 내 캐릭터를 따라가고 지도 밖은 안 보여요', () => {
  const c = camera({ x: 800, y: 500 }, 1280, 800, 1.35);
  const s = toScreenPt(c, 800, 500);
  assert.ok(Math.abs(s.x - 640) < 1 && Math.abs(s.y - 400) < 1, '가운데');
  const w = toWorldPt(c, s.x, s.y); assert.ok(Math.abs(w.x - 800) < 1e-9 && Math.abs(w.y - 500) < 1e-9);
  const edge = camera({ x: 0, y: 0 }, 1280, 800, 1.35); assert.deepEqual([edge.x, edge.y], [0, 0]);
  const far = camera({ x: W, y: H }, 1280, 800, 1.35); assert.ok(Math.abs(far.x + far.vw - W) < 1e-9 && Math.abs(far.y + far.vh - H) < 1e-9);
  assert.equal(facing(5, 1), 'right'); assert.equal(facing(0, -3), 'up'); assert.equal(facing(0, 0, 'left'), 'left');
});
