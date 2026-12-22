// 파르테논 신전 (★): 같은 기둥을 같은 간격으로 세우기 — 반복, 이동 거리
import { fileURLToPath } from 'node:url';
import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { B, writeEnt, draw } from '../ent-kit.mjs';
import { PLACES } from '../places.mjs';
const HERE = fileURLToPath(new URL('.', import.meta.url));

// ② 색: [밝은 색, 바탕, 그늘, 선]
const COLORS = { a: ['대리석', '#FFFDF6', '#F1E6D0', '#D5C3A1', '#8F7A58'], b: ['금색', '#FFEFA9', '#F4C64B', '#D3942A', '#8A5A12'], c: ['딸기', '#FFD9D6', '#F29A97', '#D66A6E', '#8E3A42'], d: ['민트', '#DDF6E6', '#9AD9B8', '#62AF8B', '#2F6B52'], e: ['초콜릿', '#C99A73', '#94613F', '#6C4228', '#3E2415'] };
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const column = ([, hi, md, dk, ln]) => `<defs><linearGradient id="q"><stop offset="0" stop-color="${dk}"/><stop offset=".3" stop-color="${hi}"/><stop offset=".65" stop-color="${md}"/><stop offset="1" stop-color="${dk}"/></linearGradient></defs><path d="M10 30H38L41 210H7Z" fill="url(#q)" stroke="${ln}" stroke-width="2.5"/>${rep(4, (i) => `<path d="M${15 + i * 6} 32L${13.5 + i * 7} 208" stroke="${dk}" stroke-width="2.2"/>`)}<path d="M3 15H45L38 30H10Z" fill="${md}" stroke="${ln}" stroke-width="2.5" stroke-linejoin="round"/><rect x="1.5" y="3" width="45" height="13" rx="2" fill="${hi}" stroke="${ln}" stroke-width="2.5"/><rect x="3" y="208" width="42" height="11" rx="2" fill="${md}" stroke="${ln}" stroke-width="2.5"/>`;
const roof = ([, hi, md, dk, ln]) => `<g stroke="${ln}" stroke-width="3" stroke-linejoin="round"><path d="M340 6L672 84H8Z" fill="${hi}"/><path d="M340 24L604 78H76Z" fill="${dk}"/><rect x="8" y="82" width="664" height="12" fill="${hi}"/><rect x="18" y="94" width="644" height="24" fill="${md}"/><rect x="18" y="118" width="644" height="19" fill="${hi}"/></g>${rep(17, (i) => `<g fill="${dk}"><rect x="${28 + i * 38.6}" y="96" width="4" height="20"/><rect x="${35 + i * 38.6}" y="96" width="4" height="20"/><rect x="${42 + i * 38.6}" y="96" width="4" height="20"/></g>`)}<g fill="${hi}" stroke="${ln}" stroke-width="2"><circle cx="340" cy="42" r="9"/><path d="M328 76L334 51H346L352 76Z"/><circle cx="292" cy="54" r="7"/><path d="M283 76L288 61H296L301 76Z"/><circle cx="388" cy="54" r="7"/><path d="M379 76L384 61H392L397 76Z"/><path d="M226 76Q240 56 256 66L262 76ZM454 76Q440 56 424 66L418 76Z"/><ellipse cx="184" cy="72" rx="20" ry="5"/><ellipse cx="496" cy="72" rx="20" ry="5"/></g>`;
const base = ([, hi, md, dk, ln]) => `<g stroke="${ln}" stroke-width="3" stroke-linejoin="round"><rect x="34" y="3" width="652" height="23" fill="${hi}"/><rect x="18" y="25" width="684" height="23" fill="${md}"/><rect x="2" y="47" width="716" height="23" fill="${dk}"/></g>${rep(9, (i) => `<path d="M${70 + i * 72} 4V25M${106 + i * 72} 26V47M${70 + i * 72} 48V69" stroke="${ln}" stroke-width="1.6" opacity=".55"/>`)}`;
const GUEST = {
  gA: ['올빼미', '<path d="M24 40L34 14L52 30H68L86 14L96 40Z" fill="#A9774B"/><ellipse cx="60" cy="68" rx="40" ry="44" fill="#A9774B"/><ellipse cx="60" cy="82" rx="25" ry="27" fill="#F4DDB5"/><path d="M48 76l5 6l5 -6m4 0l5 6l5 -6M50 92l5 6l5 -6m0 0l5 6l5 -6" fill="none" stroke="#A9774B" stroke-width="3"/><circle cx="44" cy="48" r="16" fill="#fff"/><circle cx="76" cy="48" r="16" fill="#fff"/><circle cx="46" cy="49" r="8" fill="#33241B"/><circle cx="74" cy="49" r="8" fill="#33241B"/><circle cx="49" cy="46" r="3" fill="#fff"/><circle cx="77" cy="46" r="3" fill="#fff"/><path d="M54 58H66L60 69Z" fill="#F2A541"/><path d="M42 110V117M50 110V117M70 110V117M78 110V117" stroke="#F2A541" stroke-width="5" stroke-linecap="round"/><path d="M20 66Q12 88 28 100M100 66Q108 88 92 100" stroke="#7E5430" stroke-width="7" fill="none" stroke-linecap="round"/>'],
  gB: ['관광객', '<path d="M44 92V114M76 92V114" stroke="#8A5A3A" stroke-width="13" stroke-linecap="round"/><path d="M34 62Q60 46 86 62L90 98H30Z" fill="#E2604A"/><path d="M36 66L20 84M84 66L78 82" stroke="#F3C7A5" stroke-width="10" stroke-linecap="round"/><rect x="48" y="72" width="30" height="20" rx="4" fill="#4A3426"/><circle cx="63" cy="82" r="7" fill="#BFE3D3"/><circle cx="60" cy="36" r="24" fill="#F3C7A5"/><path d="M34 32Q36 6 60 6T86 32Z" fill="#F2C14E"/><rect x="24" y="29" width="72" height="8" rx="4" fill="#DDA42B"/><circle cx="51" cy="42" r="3.4" fill="#33241B"/><circle cx="69" cy="42" r="3.4" fill="#33241B"/><path d="M53 50Q60 57 67 50" fill="none" stroke="#33241B" stroke-width="3" stroke-linecap="round"/>'],
  gC: ['물고기', '<path d="M28 62L4 40V88Z" fill="#E2604A"/><ellipse cx="66" cy="62" rx="44" ry="31" fill="#F2A541"/><path d="M50 34Q66 8 84 36ZM54 92Q66 112 78 90Z" fill="#E2604A"/><path d="M52 34Q42 62 52 90M70 32Q62 62 70 92" stroke="#fff" stroke-width="8" fill="none"/><circle cx="91" cy="54" r="9" fill="#fff"/><circle cx="93" cy="54" r="5" fill="#33241B"/><path d="M96 74Q90 78 86 74" fill="none" stroke="#33241B" stroke-width="3" stroke-linecap="round"/>'],
  gD: ['우주인', '<rect x="26" y="60" width="68" height="40" rx="12" fill="#CFC5B7"/><path d="M46 96V112M74 96V112" stroke="#FFF8EC" stroke-width="18" stroke-linecap="round"/><rect x="36" y="62" width="48" height="40" rx="14" fill="#FFF8EC" stroke="#B9AE9F" stroke-width="3"/><path d="M36 72L20 90M84 72L102 58" stroke="#FFF8EC" stroke-width="13" stroke-linecap="round"/><circle cx="60" cy="36" r="31" fill="#FFF8EC" stroke="#B9AE9F" stroke-width="3"/><rect x="38" y="20" width="44" height="33" rx="15" fill="#4A3426"/><path d="M46 27Q52 23 58 25" stroke="#fff" stroke-width="4" stroke-linecap="round"/><rect x="50" y="74" width="20" height="13" rx="3" fill="#E2604A"/>'],
};
const svgs = { ...PLACES };
for (const [k, c] of Object.entries(COLORS)) { svgs['c' + k] = { key: 'c' + k, name: c[0] + ' 기둥', w: 48, h: 220, svg: column(c) }; svgs['r' + k] = { key: 'r' + k, name: c[0] + ' 지붕', w: 680, h: 140, svg: roof(c) }; svgs['f' + k] = { key: 'f' + k, name: c[0] + ' 바닥', w: 720, h: 72, svg: base(c) }; }
for (const [k, [name, svg]] of Object.entries(GUEST)) svgs[k] = { key: k, name, w: 120, h: 120, svg };
const pics = await draw(svgs);
// 색 수를 줄여 파일을 가볍게(배경만)
for (const k of Object.keys(PLACES)) pics[k].png = execFileSync('python3', ['-c', 'import sys,io;from PIL import Image;o=io.BytesIO();Image.open(io.BytesIO(sys.stdin.buffer.read())).convert("RGB").quantize(160,dither=0).save(o,"PNG",optimize=True);sys.stdout.buffer.write(o.getvalue())'], { input: pics[k].png, maxBuffer: 1e8 });

const DONE = 'pdon', keys = (p) => Object.keys(COLORS).map((c) => p + c);
// o: 장소, 색, 기둥 수, 간격, 손님, 비밀 장치
const project = (o) => ({
  pics, messages: [[DONE, '기둥 완성']],
  objects: [
    { id: 'gst1', name: '손님', pics: Object.keys(GUEST), now: o.guest, x: 196, y: -92, script: o.secret },
    { id: 'rof1', name: '지붕', pics: keys('r'), now: 'r' + o.roof, x: 0, y: o.start ? 83 : 83, script: [
      [B.시작(), B.모양('rof1r' + o.roof), B.위치(0, 200)], [B.신호받기(DONE), B.초동안위치(1, 0, 83)], ...(o.roofExtra || [])] },
    { id: 'col1', name: '기둥', pics: keys('c'), now: 'c' + o.col, x: -140, y: -7, script: [
      [B.시작(), B.모양('col1c' + o.col), B.위치(-140, -7), B.보이기(), B.반복(o.n, [B.도장(), B.x바꾸기(o.gap), B.기다리기(0.3)]), B.숨기기(), B.신호보내기(DONE)]] },
    { id: 'flr1', name: '바닥', pics: keys('f'), now: 'f' + o.floor, x: 0, y: -80, script: [[B.시작(), B.모양('flr1f' + o.floor)]] },
    { id: 'bgd1', name: '배경', pics: Object.keys(PLACES), now: o.place, x: 0, y: 0, lock: true, script: [[B.시작(), B.모양('bgd1' + o.place)]] },
  ],
});
const plain = { place: 'bgA', col: 'a', roof: 'a', floor: 'a', guest: 'gA' };
// 시작 작품: 반복 4번·간격 20 → 아이가 8번·40 으로 고쳐요. 비밀 장치 블록은 옆에 풀어 놓았어요
writeEnt(HERE + 'ent/parthenon_start.ent', '파르테논 신전 (시작)', project({ ...plain, start: true, n: 4, gap: 20, secret: [[B.클릭()], [B.말하기('안녕!', 2)], [B.y바꾸기(40), B.기다리기(0.3), B.y바꾸기(-40)], [B.다음모양()]] }));
writeEnt(HERE + 'ent/parthenon_done.ent', '파르테논 신전 (완성)', project({ ...plain, n: 8, gap: 40, secret: [[B.클릭(), B.말하기('나는 지혜의 올빼미야!', 2)]] }));
writeEnt(HERE + 'ent/parthenon_remix.ent', '바닷속 파르테논 (바꾸기 예시)', project({ place: 'bgD', col: 'c', roof: 'b', floor: 'd', guest: 'gC', n: 5, gap: 70, secret: [[B.클릭(), B.말하기('바닷속 신전에 어서 와!', 2), B.y바꾸기(40), B.기다리기(0.3), B.y바꾸기(-40)]], roofExtra: [[B.클릭(), B.다음모양()]] }));
for (const k of [...Object.keys(PLACES)]) writeFileSync(process.env.OUT ? `${process.env.OUT}/${k}.png` : '/dev/null', pics[k].png);
