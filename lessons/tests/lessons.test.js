// 배포 전 검사: 목록에 있는 차시마다 교안·자료 파일이 다 있고, .ent 가 열리고, 용량이 넘치지 않는지
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const catalog = JSON.parse(readFileSync(join(ROOT, 'catalog.json'), 'utf8'));
const MAX_LESSON_BYTES = 2 * 1024 * 1024;

function tarFiles(buf) {
  const out = new Map();
  for (let o = 0; o + 512 <= buf.length;) {
    const name = buf.subarray(o, o + 100).toString('utf8').replace(/\0.*$/s, '');
    if (!name) break;
    const prefix = buf.subarray(o + 345, o + 500).toString('utf8').replace(/\0.*$/s, '');
    const size = parseInt(buf.subarray(o + 124, o + 136).toString('utf8').replace(/\0.*$/s, '').trim() || '0', 8);
    const full = (prefix ? prefix + '/' : '') + name;
    out.set(full.replace(/^\.\//, ''), buf.subarray(o + 512, o + 512 + size));
    o += 512 + Math.ceil(size / 512) * 512;
  }
  return out;
}
function dirBytes(d) { return readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? dirBytes(join(d, e.name)) : statSync(join(d, e.name)).size), 0); }

test('목록(catalog.json)의 id·짧은 코드가 겹치지 않아요', () => {
  const ids = catalog.map((l) => l.id);
  assert.equal(new Set(ids).size, ids.length);
  const codes = catalog.map((l) => l.code).filter(Boolean);
  assert.equal(new Set(codes).size, codes.length);
  for (const c of codes) assert.match(c, /^[a-z0-9-]+$/);
});

for (const item of catalog) {
  const dir = join(ROOT, item.id);
  test(`${item.id}: 교안·lesson.json·자료 파일이 다 있어요`, () => {
    assert.match(item.id, /^[a-z0-9-]+(\/[a-z0-9-]+)*$/, 'id 는 영어 소문자·숫자·- 만');
    for (const f of ['index.html', 'pages.js', 'lesson.json']) assert.ok(existsSync(join(dir, f)), `${f} 없음`);
    const m = JSON.parse(readFileSync(join(dir, 'lesson.json'), 'utf8'));
    assert.equal(m.id, item.id, 'lesson.json 의 id 가 목록과 달라요');
    assert.equal(m.code, item.code, 'lesson.json 의 code 가 목록과 달라요');
    if (m.scene) assert.ok(existsSync(join(dir, m.scene)), `scene 그림 없음: ${m.scene}`);
    assert.ok(m.version >= 1 && m.title && Array.isArray(m.files), 'version·title·files 필요');
    assert.ok(m.files.length || (m.app && m.app.url), '받을 자료(files)나 연동 앱(app.url) 중 하나는 있어야 해요');
    if (m.app) assert.ok(!/^[a-z]+:/i.test(m.app.url) && existsSync(join(dir, m.app.url, 'index.html')), `연동 앱이 없어요: ${m.app.url}`);
    if (m.subject) assert.match(m.subject, /^[a-z0-9-]{1,20}$/);
    if (m.submit) { assert.match(m.submit.lesson, /^[a-z0-9-]{1,20}$/, '제출함 수업 이름'); assert.ok(['game', 'book', 'link', 'text'].includes(m.submit.kind), '제출 종류'); assert.deepEqual(item.submit, m.submit, 'catalog 와 lesson.json 의 submit 이 같아야 해요'); }
    for (const f of [...m.files.map((x) => x.file), ...(m.play || [])]) assert.ok(existsSync(join(dir, f)), `자료 파일 없음: ${f}`);
  });

  test(`${item.id}: 교안이 쓰는 그림·작품 파일이 다 있어요`, () => {
    const src = readFileSync(join(dir, 'pages.js'), 'utf8');
    const imgs = [...src.matchAll(/IMG\('([^']+)'\)/g)].map((x) => 'img/' + x[1]);
    const lists = [...src.matchAll(/\['([a-z0-9_]+\.(?:svg|png))'/g)].map((x) => 'img/' + x[1]);
    const ents = [...src.matchAll(/play: '([^']+)'/g)].map((x) => x[1]);
    const shots = [...src.matchAll(/'([a-z0-9_]+\.png)'/g)].map((x) => 'img/' + x[1]);   // 연동 앱 수업: 쪽 조각에 넘기는 그림 이름
    for (const f of shots) assert.ok(existsSync(join(dir, f)), `없음: ${f}`);
    for (const f of [...imgs, ...lists, ...ents]) assert.ok(existsSync(join(dir, f)), `없음: ${f}`);
  });

  test(`${item.id}: .ent 작품이 열리고 그림이 다 들어 있어요`, { skip: (item.subject || 'entry') !== 'entry' && 'ent 를 쓰지 않는 수업' }, () => {
    const ents = readdirSync(join(dir, 'ent')).filter((f) => f.endsWith('.ent'));
    assert.ok(ents.length);
    for (const e of ents) {
      const files = tarFiles(gunzipSync(readFileSync(join(dir, 'ent', e))));
      const pj = files.get('temp/project.json');
      assert.ok(pj, `${e}: temp/project.json 없음`);
      const p = JSON.parse(pj.toString('utf8'));
      assert.ok(p.objects.length, `${e}: 오브젝트 없음`);
      for (const o of p.objects) for (const pic of o.sprite.pictures) assert.ok(files.has(pic.fileurl), `${e}: 그림 없음 ${pic.fileurl}`);
    }
  });

  test(`${item.id}: 차시 하나가 2MB 를 넘지 않아요`, () => {
    assert.ok(dirBytes(dir) <= MAX_LESSON_BYTES, `${Math.round(dirBytes(dir) / 1024)}KB`);
  });
}

test('사이트 배포 설정에 lessons 폴더가 들어 있어요', () => {
  const y = readFileSync(join(ROOT, '..', '.github/workflows/pages.yml'), 'utf8');
  assert.match(y, /cp -r lessons _site\/lessons/);
});
