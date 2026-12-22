// 세계유산 수업(entry/landmark/*): 엔트리 작품이 열리고, 「3가지 바꾸기」 재료가 다 들어 있는지
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { parseTar, readEntFiles } from '../../games/entry-playground/js/ent.js';

const ROOT = fileURLToPath(new URL('../entry/landmark/', import.meta.url));
const load = (f) => readEntFiles(parseTar(new Uint8Array(gunzipSync(readFileSync(f)))));
const flat = (v, out = []) => { if (Array.isArray(v)) v.forEach((x) => flat(x, out)); else if (v && v.type) { out.push(v); flat(v.params, out); flat(v.statements, out); } return out; };

for (const d of readdirSync(ROOT).filter((x) => existsSync(`${ROOT}${x}/ent`))) {
  for (const f of readdirSync(`${ROOT}${d}/ent`)) test(`${f}: 그림이 다 있고, 코드가 가리키는 모양·신호가 있어요`, () => {
    assert.ok(statSync(`${ROOT}${d}/ent/${f}`).size < 2 * 1024 * 1024);
    const { project: p, assets } = load(`${ROOT}${d}/ent/${f}`);
    const place = p.objects.find((o) => o.name === '배경'); assert.ok(place && place.sprite.pictures.length >= 5, '장소 고르기');
    assert.ok(p.objects.find((o) => o.name === '손님'), '비밀 장치 주인공');
    for (const o of p.objects) {
      const ids = o.sprite.pictures.map((x) => x.id); assert.ok(ids.includes(o.selectedPictureId));
      for (const pic of o.sprite.pictures) assert.ok(assets.has(pic.fileurl), pic.name);
      for (const b of flat(JSON.parse(o.script))) {
        if (b.type === 'get_pictures') assert.ok(ids.includes(b.params[0]), `${o.name} 모양`);
        if (/message_cast$/.test(b.type)) assert.ok(p.messages.some((m) => b.params.includes(m.id)), '신호');
      }
    }
  });
}
const col = (f) => { const b = flat(JSON.parse(load(`${ROOT}parthenon/ent/parthenon_${f}.ent`).project.objects.find((o) => o.name === '기둥').script)); const v = (t) => Number(b.find((x) => x.type === t).params[0].params[0]); return [v('repeat_basic'), v('move_x')]; };
test('파르테논: 완성·바꾸기 예시는 지붕(280)에 딱 맞고, 시작 작품은 아직 안 맞아요', () => {
  for (const f of ['done', 'remix']) { const [n, g] = col(f); assert.equal((n - 1) * g, 280); }
  const [n, g] = col('start'); assert.notEqual((n - 1) * g, 280);
});
