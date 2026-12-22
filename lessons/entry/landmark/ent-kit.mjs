// 엔트리 작품(.ent) 만들기 도구: 그림(SVG)과 블록 코드를 적으면 엔트리가 여는 파일로 묶어요.
//   쓰는 곳: 세계유산 수업 폴더마다 있는 make.mjs   (실행: node make.mjs — playwright 필요)
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, rmSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

let n = 0;
const id = () => (++n).toString(36).padStart(4, 'a');
const wrap = (v) => (typeof v === 'number' ? block('number', [String(v)]) : v);
export function block(type, params = [], statements = []) {
  return { id: id(), x: 0, y: 0, type, params, statements, movable: null, deletable: 1, emphasized: false, readOnly: null, copyable: true, assemble: true, extensions: [] };
}
// 블록 말(한국어 엔트리 이름 → 만들기)
export const B = {
  시작: () => block('when_run_button_click', [null]),
  클릭: () => block('when_object_click', [null]),
  신호받기: (m) => block('when_message_cast', [null, m]),
  신호보내기: (m) => block('message_cast', [m, null]),
  반복: (k, body) => block('repeat_basic', [wrap(k), null], [body]),
  기다리기: (s) => block('wait_second', [wrap(s), null]),
  x바꾸기: (v) => block('move_x', [wrap(v), null]),
  y바꾸기: (v) => block('move_y', [wrap(v), null]),
  위치: (x, y) => block('locate_xy', [wrap(x), wrap(y), null]),
  초동안위치: (s, x, y) => block('locate_xy_time', [wrap(s), wrap(x), wrap(y), null]),
  도장: () => block('brush_stamp', [null]),
  모양: (pic) => block('change_to_some_shape', [block('get_pictures', [pic]), null]),
  다음모양: () => block('change_to_next_shape', ['next', null]),
  보이기: () => block('show', [null]),
  숨기기: () => block('hide', [null]),
  말하기: (t, s) => block('dialog_time', [block('text', [t]), wrap(s), 'speak', null]),
};
// 스크립트 묶음들을 세로로 늘어놓기
const place = (threads) => { let y = 40; return threads.map((t) => { t[0].x = 40; t[0].y = y; y += 60 + count(t) * 34; return t; }); };
const count = (t) => t.reduce((s, b) => s + 1 + b.statements.reduce((a, c) => a + count(c) + 1, 0), 0);

// pics: { 이름: { png: Buffer, w, h } }  objects: [{ name, pics:[이름표 {key,name}], x, y, scale, visible, script }]
export function writeEnt(file, name, { pics, objects, messages = [] }) {
  const dir = mkdtempSync(join(tmpdir(), 'ent-')); const scene = '7dwq';
  const put = (p) => {
    const h = createHash('md5').update(p.png).digest('hex'); const base = `temp/${h.slice(0, 2)}/${h.slice(2, 4)}`;
    for (const [k, d] of [['image', p.png], ['thumb', p.thumb || p.png]]) { mkdirSync(join(dir, base, k), { recursive: true }); writeFileSync(join(dir, base, k, `${h}.png`), d); }
    return { filename: h, fileurl: `${base}/image/${h}.png` };
  };
  const objs = objects.map((o) => {
    const list = o.pics.map((k) => ({ id: o.id + pics[k].key, dimension: { width: pics[k].w, height: pics[k].h }, name: pics[k].name, imageType: 'png', ...put(pics[k]) }));
    const sel = pics[o.now || o.pics[0]]; const s = o.scale ?? 0.5;
    return {
      id: o.id, name: o.name, objectType: 'sprite', rotateMethod: 'free', scene, lock: !!o.lock, selectedPictureId: o.id + sel.key,
      script: JSON.stringify(place(o.script)), sprite: { pictures: list, sounds: [] },
      entity: { x: o.x, y: o.y, regX: sel.w / 2, regY: sel.h / 2, scaleX: s, scaleY: s, rotation: 0, direction: 90, width: sel.w, height: sel.h, font: 'undefinedpx ', visible: o.visible !== false },
    };
  });
  const v = (nm, vid, type, y) => ({ name: nm, id: vid, visible: false, value: '0', variableType: type, isCloud: false, isRealTime: false, cloudDate: false, object: null, x: 140, y });
  const project = {
    objects: objs, scenes: [{ id: scene, name: '장면 1' }], variables: [v('초시계', 'brih', 'timer', -70), v('대답', '1vu8', 'answer', -100)],
    messages: messages.map(([mid, nm]) => ({ id: mid, name: nm })), functions: [], tables: [], speed: 60, interface: { menuWidth: 280, canvasWidth: 480, object: objects[0].id },
    expansionBlocks: [], aiUtilizeBlocks: [], hardwareLiteBlocks: [], externalModules: [], externalModulesLite: [], name,
  };
  writeFileSync(join(dir, 'temp/project.json'), JSON.stringify(project));
  execFileSync('tar', ['--sort=name', '--mtime=2026-01-01', '--owner=0', '--group=0', '-czf', file, 'temp'], { cwd: dir });
  rmSync(dir, { recursive: true });
}

// SVG → PNG (2배 크기로 그려 두고 엔트리에서 50%로 써요)
export async function draw(svgs) {
  const { createRequire } = await import('node:module'); const { chromium } = createRequire(import.meta.url)('playwright');
  const b = await chromium.launch(), p = await b.newPage(); const out = {};
  for (const [k, s] of Object.entries(svgs)) {
    const shot = async (w, h) => { await p.setViewportSize({ width: w, height: h }); await p.setContent(`<style>*{margin:0}svg{display:block;width:${w}px;height:${h}px}</style><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s.w} ${s.h}">${s.svg}</svg>`); return p.screenshot({ omitBackground: true }); };
    const t = 96 / Math.max(s.w, s.h);
    out[k] = { ...s, png: await shot(s.w, s.h), thumb: await shot(Math.max(1, Math.round(s.w * t)), Math.max(1, Math.round(s.h * t))) };
  }
  await b.close(); return out;
}
