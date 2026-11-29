import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { deflateRawSync } from 'node:zlib';
import { validateLesson, lessonImages, parseSeat, Progress, presencePayload, teacherPayload, roster, summary, PRESENCE_BASE } from '../js/core.js';
import { listZip, extractLesson } from '../js/zip.js';

const dir = new URL('../lessons/', import.meta.url);
const load = (f) => JSON.parse(readFileSync(new URL(f, dir), 'utf8'));

test('목록의 교안 파일은 모두 올바르다', () => {
  const idx = load('index.json');
  assert.ok(idx.lessons.length >= 1);
  const codes = new Set();
  for (const item of idx.lessons) {
    const l = load(item.file);
    const v = validateLesson(l);
    assert.equal(v.ok, true, `${item.file}: ${v.errors.join(', ')}`);
    assert.equal(l.id, item.id);
    assert.ok(!codes.has(l.code), '교안 번호 겹침'); codes.add(l.code);
  }
});

test('엔트리 2차시: 8단계·힌트 2개+정답·도전 미션 3개·완성 그림', () => {
  const l = load('entry-02.json');
  assert.equal(l.steps.length, 8);
  assert.equal(l.challenges.length, 3);
  assert.ok(l.finished.img);
  assert.ok(lessonImages(l).length >= 6);
});

test('자리 번호는 1~60 숫자만', () => {
  assert.equal(parseSeat('7'), 7);
  assert.equal(parseSeat(' 12 '), 12);
  for (const bad of ['0', '61', '홍길동', '', '3a', '-1', null]) assert.equal(parseSeat(bad), null, String(bad));
});

test('다 했어요 → 다음 단계, 힌트 1→2→정답 순서, 끝나면 도전 미션', () => {
  const p = new Progress(3);
  assert.equal(p.openHint(), true); assert.equal(p.hint, 1);
  p.openHint(); p.openHint();
  assert.equal(p.hint, 3);
  assert.equal(p.openHint(), false, '정답 다음엔 더 없음');
  p.done();
  assert.equal(p.step, 1); assert.equal(p.hint, 0, '새 단계는 힌트가 닫혀 있음');
  p.done(); p.done();
  assert.equal(p.finished, true);
  assert.equal(p.done(), false);
  assert.equal(p.openHint(), false);
  p.back(); assert.equal(p.step, 2);
  const again = new Progress(3, JSON.parse(JSON.stringify(p)));
  assert.equal(again.step, 2);
  assert.equal(new Progress(3, { step: 99 }).step, 0, '이상한 저장값은 무시');
});

test('함께 보기로 보내는 값에는 이름이 없고 자리 번호만 있다', () => {
  const l = load('entry-02.json');
  const p = new Progress(8); p.done(); p.openHint();
  const o = presencePayload(l, 7, p);
  assert.deepEqual(o, { nick: 'S7', x: 1, y: 1, w: PRESENCE_BASE + 2, avatar: {} });
  assert.equal(teacherPayload(l).x, -1);
});

test('선생님 화면: 자리 순 정렬, 다른 교안·메타버스·선생님 기기는 빼고, 막힘·끝 표시', () => {
  const l = load('entry-02.json');
  const w = PRESENCE_BASE + 2;
  const others = [
    { nick: 'S12', x: 8, y: 0, w, age: 100 },
    { nick: 'S3', x: 2, y: 2, w, age: 100 },
    { nick: 'S3', x: 1, y: 0, w, age: 9000 },        // 같은 자리 예전 기기 → 최근 것만
    { nick: 'T', x: -1, y: 0, w, age: 10 },
    { nick: 'S5', x: 4, y: 0, w: 1600, age: 10 },     // 메타버스(지도 너비)
    { nick: 'S6', x: 4, y: 0, w: PRESENCE_BASE + 3 }, // 다른 교안
    { nick: '주황 여우', x: 1, y: 1, w },
    { nick: 'S99', x: 1, y: 1, w },
  ];
  const rows = roster(l, others);
  assert.deepEqual(rows.map((r) => r.seat), [3, 12]);
  assert.equal(rows[0].step, 2); assert.equal(rows[0].stuck, true);
  assert.equal(rows[1].finished, true); assert.equal(rows[1].percent, 100);
  const sm = summary(l, rows);
  assert.equal(sm.count, 2); assert.equal(sm.finished, 1); assert.equal(sm.stuck, 1);
  assert.equal(sm.perStep[2], 1);
});

// 작은 zip을 직접 만들어 그림 꺼내기 시험
function makeZip(files) {
  const parts = [], central = []; let off = 0;
  for (const [name, data, deflate] of files) {
    const nb = Buffer.from(name), body = deflate ? deflateRawSync(data) : data;
    const lh = Buffer.alloc(30); lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(deflate ? 8 : 0, 8); lh.writeUInt32LE(body.length, 18); lh.writeUInt32LE(data.length, 22); lh.writeUInt16LE(nb.length, 26);
    const ch = Buffer.alloc(46); ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(deflate ? 8 : 0, 10); ch.writeUInt32LE(body.length, 20); ch.writeUInt32LE(data.length, 24); ch.writeUInt16LE(nb.length, 28); ch.writeUInt32LE(off, 42);
    parts.push(lh, nb, body); central.push(ch, nb); off += 30 + nb.length + body.length;
  }
  const cd = Buffer.concat(central);
  const e = Buffer.alloc(22); e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(files.length, 8); e.writeUInt16LE(files.length, 10); e.writeUInt32LE(cd.length, 12); e.writeUInt32LE(off, 16);
  const all = Buffer.concat([...parts, cd, e]);
  return all.buffer.slice(all.byteOffset, all.byteOffset + all.length);
}

test('교안 파일(.ppsx)에서 필요한 그림만 꺼내고, 다른 차시 파일은 거절', async () => {
  const png = Buffer.from([137, 80, 78, 71, 1, 2, 3]);
  const buf = makeZip([
    ['ppt/slides/slide1.xml', Buffer.from('<a:t>CHAPTER 02 </a:t><a:t>오브젝트</a:t>'), true],
    ['ppt/media/image13.png', png, true],
    ['ppt/media/image99.png', png, false],
  ]);
  assert.equal(listZip(buf).length, 3);
  const im = await extractLesson(buf, ['image13.png', 'image14.png'], 'CHAPTER 02');
  assert.deepEqual(Object.keys(im), ['image13.png']);
  assert.deepEqual(new Uint8Array(await im['image13.png'].arrayBuffer()), new Uint8Array(png));
  await assert.rejects(() => extractLesson(buf, ['image13.png'], 'CHAPTER 07'));
});
