import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gunzipSync } from 'node:zlib';
import { parseTar, readEntFiles, linkAssets, riskyBlocks, entryLinkToEmbed, isGzip } from '../js/ent.js';
import { guessFromName, assignNumbers, bytesToB64, b64ToBytes, studentLink } from '../js/store.js';
import { makeNick, cleanMe, animalRows, ANIMALS } from '../js/animals.js';
import { PLACES, HALLS, step, blocked, nearDoor, placeAt, boothCounts, placeCounts, SPAWN, GATE, toNet, fromNet, heading } from '../js/world.js';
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

test('스크래치·우리 앱 주소 → 창 안, 다른 사이트 → 새 탭', () => {
  assert.deepEqual(entryLinkToEmbed('https://scratch.mit.edu/projects/123456/'), { embed: 'https://scratch.mit.edu/projects/123456/embed', open: 'https://scratch.mit.edu/projects/123456/' });
  const gh = 'https://laonhyeum-collab.github.io/thedream/games/snow-match/';
  assert.deepEqual(entryLinkToEmbed(gh), { embed: gh, open: gh });
  assert.deepEqual(entryLinkToEmbed('https://example.com/game'), { embed: null, open: 'https://example.com/game' });
  assert.equal(entryLinkToEmbed('javascript:alert(1)'), null);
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

test('게이트 앱: 연결한 앱은 있는 게이트·저장소 파일을 가리켜요(배움섬 레이스·탐험)', async () => {
  const { APPS } = await import('../js/apps.js');
  const { existsSync } = await import('node:fs');
  for (const a of APPS) {
    assert.ok(HALLS.some((h) => h.id === a.hall), `${a.name} 게임관`);
    assert.ok(existsSync(new URL('../../../' + a.path, import.meta.url)), `${a.name} 폴더 ${a.path}`);
  }
  assert.equal(new Set(APPS.map((a) => a.id)).size, APPS.length);
});

test('월드: 걷기는 건물을 뚫지 않고 문 앞을 찾음', () => {
  assert.ok(!blocked(SPAWN.x, SPAWN.z));
  for (const p of PLACES) { assert.ok(!blocked(p.door.x, p.door.z), `${p.name} 문 앞`); assert.equal(placeAt(p.x, p.z).id, p.id); assert.equal(nearDoor(p.door).id, p.id); }
  for (const p of PLACES) {
    let pos = { ...SPAWN };
    for (let i = 0; i < 3000; i++) { const r = step(pos, { target: p.door }, 1 / 60); assert.ok(!blocked(r.x, r.z)); pos = r; if (r.arrived || r.stuck) break; }
    assert.equal(nearDoor(pos) && nearDoor(pos).id, p.id, `${p.name}까지 걸어감`);
  }
  // 섬 밖으로는 못 나가요(입구 다리 끝도)
  let pos = { ...SPAWN };
  for (let i = 0; i < 600; i++) pos = step(pos, { dir: { x: 0, z: 1 } }, 1 / 60);
  assert.ok(!blocked(pos.x, pos.z) && pos.z < 38);
  pos = { x: 0, z: -14 };
  for (let i = 0; i < 600; i++) pos = step(pos, { dir: { x: 1, z: 0 } }, 1 / 60);
  assert.ok(Math.hypot(pos.x, pos.z) < 31);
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

test('월드: 가운데 홀로그램은 못 지나가고, 친구 좌표·게임관 인원 계산', () => {
  assert.ok(blocked(0, 0)); assert.ok(!blocked(GATE.x, GATE.z - 1));
  const p = { x: -12.3, z: 7.8 }; const q = fromNet(toNet(p));
  assert.ok(Math.abs(q.x - p.x) < 0.06 && Math.abs(q.z - p.z) < 0.06);
  assert.ok(Number.isInteger(toNet(p).x) && toNet(p).x > 0 && toNet(p).y > 0);
  const c = boothCounts([{ booth: 1 }, { booth: 3 }, { booth: 9 }, { booth: 0 }], 2);
  assert.deepEqual(c, { 1: 1, 2: 1, 3: 1, 9: 1 });
  assert.deepEqual(placeCounts([{ booth: 1 }, { booth: 9 }, { booth: 0 }], { booth: 2 }), { entry: 3 });
  assert.equal(heading(0, 0, 1.5), 1.5); assert.ok(Math.abs(heading(1, 0) - Math.PI / 2) < 1e-9);
});

test('내 캐릭터: 글자 몇 개로 친구에게 보내고 그대로 돌아와요(영문 소문자만)', async () => {
  const { LOOK_OPTS, defaultLook, cleanLook, encodeLook, decodeLook, sameLook } = await import('../js/look.js');
  const l = { color: 'mint', hair: 4, style: 3, skin: 2, hat: 4, top: 3, bottom: 2 };
  const s = encodeLook(l);
  assert.match(s, /^[a-z]{1,12}$/);
  assert.ok(sameLook(decodeLook(s, 'mint', '01'), l));
  // 모든 꾸미기 조합이 서로 다른 네 글자로 가고 그대로 돌아와요(저장소 규칙 l + a~j 네 글자)
  const seen = new Set(), N = (k) => LOOK_OPTS[k].map((_, i) => i);
  for (const hair of N('hair')) for (const style of N('style')) for (const skin of N('skin')) for (const hat of N('hat')) for (const top of N('top')) for (const bottom of N('bottom')) {
    const v = { color: 'mint', hair, style, skin, hat, top, bottom }, c = encodeLook(v);
    assert.match(c, /^l[a-j]{4}$/); assert.ok(sameLook(decodeLook(c, 'mint', '01'), v), c); seen.add(c);
  }
  assert.equal(seen.size, 6 * 4 * 3 * 6 * 4 * 3);
  assert.equal(encodeLook({ color: 'mint', hair: 1, style: 2, skin: 1, hat: 3, top: 0, bottom: 0 }), 'lbcbd', '예전 글자 그대로');
  assert.deepEqual(defaultLook('탕정초01'), defaultLook('탕정초01'), '아이디가 같으면 처음 모습도 같아요');
  assert.ok(sameLook(decodeLook('fox', 'pink', '01'), { ...defaultLook('01'), color: 'pink' }), '예전 값은 처음 모습으로');
  assert.ok(sameLook(cleanLook({ color: 'evil', hair: 99, style: -1, skin: 'x', hat: 2 }, '01'), { ...defaultLook('01'), hat: 2 }));
  for (const k of ['hair', 'style', 'skin', 'hat', 'top', 'bottom']) assert.ok(LOOK_OPTS[k].length <= 10);
});

test('반 연결: 이 기기에 예전 값이 남아 있어도 우리 반 공용 설정(config.js)으로 들어가요', async () => {
  const mem = new Map([['entry-playground.config', JSON.stringify({ endpoint: 'https://script.google.com/macros/s/OLD/exec', classCode: 'old-class' })]]);
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, v), removeItem: (k) => mem.delete(k) };
  const { loadConfig } = await import('../js/store.js');
  const { CLASS_CONFIG } = await import('../js/config.js');
  assert.deepEqual(loadConfig(''), { endpoint: CLASS_CONFIG.endpoint, classCode: CLASS_CONFIG.classCode });
  assert.equal(loadConfig('?api=https://x.test/exec&class=c9').classCode, 'c9', '주소에 붙인 값은 그대로 먼저');
  delete globalThis.localStorage;
});

test('이 게임 하는 법: 블록에서 키·클릭·질문을 찾아요', async () => {
  const { howToPlay, keyName } = await import('../js/howto.js');
  const blk = (type, params = []) => ({ type, params, statements: [] });
  const proj = { objects: [
    { name: '고양이', script: JSON.stringify([[blk('when_some_key_pressed', [null, '37']), blk('move_direction', [10])], [blk('when_some_key_pressed', [null, '39'])], [blk('when_some_key_pressed', [null, '32'])]]) },
    { name: '사과', script: [[blk('when_object_click', [null]), blk('ask_and_wait', [blk('text', ['몇 개?']), null])]] },
    { name: '공', script: [[blk('when_run_button_click', [null]), blk('repeat_inf', [null, null]), blk('_if', [blk('is_press_some_key', ['65'])])]] },
  ] };
  const t = howToPlay(proj).map((l) => l.text);
  assert.deepEqual(t, ['⬅️ ➡️ 키로 움직여요', '「스페이스」 「A」 키를 눌러요', '「사과」를 눌러 봐요', '질문이 나오면 답을 쓰고 엔터를 눌러요']);
  assert.equal(keyName('13'), '엔터');
  assert.deepEqual(howToPlay({ objects: [{ name: 'x', script: [[blk('when_run_button_click')]] }] }).map((l) => l.text), ['시작을 누르고 지켜봐요']);
  assert.deepEqual(howToPlay({ objects: [{ name: 'x', script: [[blk('locate', ['mouse'])]] }] }).map((l) => l.text), ['마우스를 움직여요']);
  assert.deepEqual(howToPlay(null).length, 1);
});

test('이 게임 하는 법: 닿으면 오르고 내리는 값·끝나는 조건도 블록에서 찾아요', async () => {
  const { howToPlay } = await import('../js/howto.js');
  const blk = (type, params = [], statements = []) => ({ type, params, statements });
  const n = (v) => blk('text', [String(v)]);
  const proj = {
    variables: [{ id: 'hp', name: '체력' }, { id: 'sc', name: '점수' }],
    objects: [
      { id: 'me', name: '팡팡이', script: [[blk('when_run_button_click'), blk('repeat_inf', [null], [[
        blk('_if', [blk('is_press_some_key', ['37'])]), blk('_if', [blk('is_press_some_key', ['39'])]),
        blk('_if', [blk('reach_something', [null, 'wall_left', null])], [[blk('change_variable', ['hp', n(-3), null])]]),
        blk('_if', [blk('boolean_basic_operator', [blk('get_variable', ['hp']), 'LESS_OR_EQUAL', blk('number', ['0'])])], [[blk('start_scene', ['end'])]]),
      ]])]] },
      { id: 'f1', name: '[묶음] 복어', script: [[blk('when_run_button_click'), blk('_if', [blk('reach_something', [null, 'me', null])], [[blk('change_variable', ['sc', n(10), null])]])]] },
      { id: 'f2', name: '오징어', script: [[blk('when_run_button_click'), blk('_if', [blk('reach_something', [null, 'me', null])], [[blk('message_cast', ['m1', null])]])]] },
      { id: 'sh', name: '상어(2)', script: [[blk('when_run_button_click'), blk('_if', [blk('reach_something', [null, 'me', null])], [[blk('change_variable', ['hp', n(-10), null])]])]] },
      { id: 'board', name: '점수판', script: [[blk('when_message_cast', [null, 'm1']), blk('change_variable', ['sc', n(10), null])]] },
    ],
  };
  assert.deepEqual(howToPlay(proj).map((l) => l.text), [
    '⬅️ ➡️ 키로 움직여요',
    '「복어」 「오징어」에 닿으면 점수 +10',
    '「상어」에 닿으면 체력 −10',
    '「왼쪽 벽」에 닿으면 체력 −3',
    '「체력」이 0 이하가 되면 게임이 끝나요',
  ]);
  proj.objects[0].script[0][1].statements[0].pop();
  assert.equal(howToPlay(proj).at(-1).text, '끝이 없는 게임이에요. 그만하려면 「멈추기」를 눌러요');
});

test('여러 반: 같은 저장소의 다른 반 주소는 반 코드만 붙이고, 그 기기는 반을 기억, 다른 반 로그인은 쓰지 않아요', async () => {
  const { CLASS_CONFIG } = await import('../js/config.js');
  const { loadConfig, loadAuth, saveAuth } = await import('../js/store.js');
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
  const href = 'https://a.github.io/thedream/games/entry-playground/teacher.html';
  assert.equal(studentLink({ ...CLASS_CONFIG }, href), 'https://a.github.io/thedream/games/entry-playground/');
  const l2 = new URL(studentLink({ endpoint: CLASS_CONFIG.endpoint, classCode: 'class-2' }, href));
  assert.equal(l2.searchParams.get('class'), 'class-2'); assert.equal(l2.searchParams.get('api'), null);
  assert.equal(loadConfig('').classCode, CLASS_CONFIG.classCode, '처음엔 첫 반');
  assert.equal(loadConfig('?class=class-2').classCode, 'class-2');
  assert.equal(loadConfig('').classCode, 'class-2', '다음에 그냥 열어도 그 반');
  saveAuth({ loginId: '01', token: 't' }, CLASS_CONFIG.classCode);
  assert.equal(loadAuth('class-2'), null, '다른 반 로그인은 안 써요');
  assert.equal(loadAuth(CLASS_CONFIG.classCode).loginId, '01');
  mem.set('entry-playground.auth', JSON.stringify({ loginId: '02', token: 't' }));
  assert.equal(loadAuth(CLASS_CONFIG.classCode).loginId, '02', '예전 기기 로그인(반 정보 없음)은 그대로');
  delete globalThis.localStorage;
});
