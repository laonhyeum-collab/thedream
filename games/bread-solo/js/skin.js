// 🐟 겨울 골목 붕어빵 가게(배포용) — 음악 놀이 네 가지 40단계는 그대로, 파는 것은 모두 붕어빵. 골목은 원본 그대로, 색감은 저녁 대신 맑은 겨울 아침이에요
import { THREE, rbox, mat, mesh } from '../../../hub/3d/stage.js';
import { SKIN } from '../../music-street/js/skin.js';
import { parseLength, CHOCO_LEVELS } from '../../music-street/js/shops2.js';
const TASTE = { hotteok: ['팥 붕어빵', '#A8433A', 0x7A2E2A], goguma: ['슈크림 붕어빵', '#F2B33D', 0xFFD66B], eomuk: ['고구마 붕어빵', '#C9792A', 0xE8A23C], choco: ['초코 붕어빵', '#6B3A22', 0x5A3020] };
const SKILL = { hotteok: '계이름 읽기', goguma: '리듬 세기', eomuk: '높고 낮은 소리', choco: '음표 길이' };
SKIN.shops = Object.keys(TASTE).map((id) => ({ id, name: TASTE[id][0], skill: SKILL[id] + ' · 10단계' }));
const same = (id, item) => ({ title: `♪ ${item}`, icon: '붕어빵', item: '붕어빵', color: TASTE[id][1], tags: ['굽는 중', '다 됐어요!', '탔어요'], spoiled: '탄 붕어빵', early: '아직 덜 익었어요. 노릇노릇 반짝일 때!', late: '앗, 탔어요! 탭해서 버리고 다시 구워요', discard: '탄 붕어빵은 버리고 다시 구워요', full: '붕어빵 틀이 꽉 찼어요! 노릇한 것부터 꺼내요', done: '주문을 다 받았어요! 노릇하면 꺼내서 드려요' });
SKIN.ui = Object.fromEntries(Object.entries(TASTE).map(([id, [n]]) => [id, same(id, n)])); SKIN.ui.goguma.ok = () => '맞았어요! 틀에 반죽을 쪼르륵'; SKIN.ui.choco.start = '음표 길이만큼 반죽을 부어요!'; SKIN.ui.choco.ask = (q) => (parseLength(q).kind === 'c' ? (parseLength(q).notes.length > 1 ? '모두 더하면 어떤 크기일까요?' : '어떤 크기로 구울까요?') : '음표 길이만큼 꾹 눌러 반죽을 부어요'); SKIN.ui.choco.help = '붕어빵 크기가 음표 길이예요 · 4단계부터 꾹 눌러 붓기';
for (const L of CHOCO_LEVELS) L.text = L.text.replace('컵 고르기', '크기 고르기').replace('꾹 따르기', '꾹 붓기').replace('컵·따르기', '크기·붓기');
const FISH = (w) => `<svg viewBox="0 0 120 76" width="${w}" aria-hidden="true"><path d="M5 38C12 8 52-2 78 22C84 28 90 26 94 22Q104 10 116 10Q108 26 107 38Q108 50 116 66Q104 66 94 54C90 50 84 48 78 54C52 78 12 68 5 38Z" fill="#F0B65C" stroke="#4A2418" stroke-width="5" stroke-linejoin="round"/><path d="M34 20Q44 38 34 56M50 26q9 6 0 12M50 40q9 6 0 12M64 32q9 6 0 12" fill="none" stroke="#A8652E" stroke-width="4" stroke-linecap="round"/><circle cx="21" cy="31" r="4.5" fill="#4A2418"/></svg>`;
SKIN.size = (n) => FISH({ 0.5: 34, 1: 46, 2: 62, 3: 76, 4: 90 }[n]); SKIN.pour = ['<span>꾹 눌러 반죽을 부어요</span>', '꾹 눌러 반죽 붓기'];
SKIN.open = true;
SKIN.pic = (id) => globalThis.PICS?.[id] || `./img/${id}.webp`;
// 맛마다 반죽 색이 조금 달라요: 팥(기본) · 슈크림(우유빛) · 고구마(노란 주황) · 초코(갈색)
const DOUGH = { hotteok: { raw: 0xFFF3D8, rawTo: 0xF2CC84, hot: 0xEDB052, hotTo: 0xA5602A, stack: 0xE5A348 }, goguma: { raw: 0xFFFBEF, rawTo: 0xFFEBB8, hot: 0xFFE08A, hotTo: 0xC08A3E, stack: 0xFFDB84 }, eomuk: { raw: 0xFFD08A, rawTo: 0xF7A850, hot: 0xF08A32, hotTo: 0xA04E1C, stack: 0xEC8A36 }, choco: { raw: 0xC99A78, rawTo: 0xA06C4A, hot: 0x8E5636, hotTo: 0x5E3420, stack: 0x8E5636 } };
// ---------- 붕어빵 ----------
const tint = (g, c) => { const n = g.index ? g.toNonIndexed() : g, k = new THREE.Color(c), a = new Float32Array(n.attributes.position.count * 3); for (let i = 0; i < a.length; i += 3) { a[i] = k.r; a[i + 1] = k.g; a[i + 2] = k.b; } n.setAttribute('color', new THREE.BufferAttribute(a, 3)); return n; };
const join = (L) => { const P = [], N = [], C = []; for (const g of L) { P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); C.push(...g.attributes.color.array); } const o = new THREE.BufferGeometry(); [['position', P], ['normal', N], ['color', C]].forEach(([k, v]) => o.setAttribute(k, new THREE.Float32BufferAttribute(v, 3))); return o; };
const outline = () => { const sh = new THREE.Shape(); sh.moveTo(-0.58, 0); sh.bezierCurveTo(-0.5, 0.3, -0.12, 0.42, 0.14, 0.24); sh.quadraticCurveTo(0.24, 0.13, 0.33, 0.13); sh.quadraticCurveTo(0.46, 0.34, 0.62, 0.33); sh.quadraticCurveTo(0.54, 0.12, 0.52, 0); sh.quadraticCurveTo(0.54, -0.12, 0.62, -0.33); sh.quadraticCurveTo(0.46, -0.34, 0.33, -0.13); sh.quadraticCurveTo(0.24, -0.13, 0.14, -0.24); sh.bezierCurveTo(-0.12, -0.42, -0.5, -0.3, -0.58, 0); return sh; };
// 틀 바닥에 파인 비늘·아가미·꼬리 줄
const marks = () => { const L = [], put = (g, x, z, r) => { if (r) g.rotateY(r); g.scale(0.845, 0.5, 1); g.translate(x * 0.845, 0, z); L.push(tint(g, 0xFFFFFF)); }; for (const [x, n] of [[-0.12, 3], [0.03, 3], [0.17, 2]]) for (let i = 0; i < n; i++) { const g = new THREE.TorusGeometry(0.075, 0.016, 6, 14, Math.PI); g.rotateZ(Math.PI / 2); g.rotateX(-Math.PI / 2); put(g, x, (i - (n - 1) / 2) * 0.165); } const k = new THREE.TorusGeometry(0.19, 0.018, 6, 18, 2.1); k.rotateZ(-1.05); k.rotateX(-Math.PI / 2); put(k, -0.45, 0); put(new THREE.SphereGeometry(0.045, 12, 8), -0.39, -0.1); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) put(new THREE.BoxGeometry(0.15, 0.03, 0.022), 0.47, s * (0.05 + i * 0.07), -s * (0.2 + i * 0.24)); return join(L); };
export function fish(fill) {   // 머리는 왼쪽, 위에서 내려다본 모습
  const W = 0xFFFFFF, D = 0xB07E4C, L = [], put = (g, c, x, y, z, s, r) => { if (s) g.scale(...s); if (r) g.rotateY(r); g.translate(x, y, z); L.push(tint(g, c)); };
  const sh = outline();
  const body = new THREE.ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.07, bevelSegments: 6, curveSegments: 14 }); body.rotateX(-Math.PI / 2); put(body, W, 0, -0.03, 0); put(new THREE.SphereGeometry(0.34, 26, 14), W, -0.14, 0.06, 0, [1.05, 0.3, 0.84]);
  for (const s of [-1, 1]) { const fin = new THREE.SphereGeometry(0.13, 14, 10); put(fin, W, -0.04, 0.02, s * 0.36, [1.5, 0.5, 0.62], s * 0.3); }
  for (const [x, n, y] of [[-0.1, 3, 0.158], [0.04, 3, 0.14], [0.17, 2, 0.115]]) for (let i = 0; i < n; i++) { const g = new THREE.TorusGeometry(0.075, 0.019, 6, 14, Math.PI); g.rotateZ(Math.PI / 2); g.rotateX(-Math.PI / 2); const z = (i - (n - 1) / 2) * 0.165; put(g, D, x, y - Math.abs(z) * 0.2, z); }
  const gill = new THREE.TorusGeometry(0.19, 0.021, 6, 18, 2.1); gill.rotateZ(-1.05); gill.rotateX(-Math.PI / 2); put(gill, D, -0.43, 0.145, 0); put(new THREE.SphereGeometry(0.05, 14, 10), 0x3A2018, -0.37, 0.145, -0.1); put(new THREE.SphereGeometry(0.018, 8, 6), 0xFFFFFF, -0.385, 0.19, -0.112);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) put(new THREE.BoxGeometry(0.16, 0.022, 0.024), D, 0.49, 0.1, s * (0.06 + i * 0.07), null, -s * (0.2 + i * 0.24)); put(new THREE.SphereGeometry(0.09, 14, 10), fill, -0.6, 0.02, 0, [0.5, 0.5, 1.1]); return join(L);
}
SKIN.food = (shop) => ({ make: () => { const g = fish(TASTE[shop][2]); g.translate(-0.02, 0, 0); g.scale(0.79, 0.9, 0.9); g.computeVertexNormals(); return g; }, ...DOUGH[shop], bad: 0x2A1D18, lift: 0.17, step: 0.17, up: 0.17, smoke: true, spin: true,
  build(S, TOP, slotAt) {   // 무쇠 붕어빵 틀: 칸마다 네모난 틀이고, 붕어 모양 그대로 움푹 파였어요
    const iron = mat(0x56585C, { roughness: 0.4, metalness: 0.4 }), edge = mat(0xA9A59C, { roughness: 0.35, metalness: 0.45 }), grip = mat(0x9A5A32, { roughness: 0.6 });
    S.add(mesh(rbox(5.2, 0.2, 2.75, 0.09), mat(0x2F3236, { roughness: 0.5, metalness: 0.3 }), -0.25, TOP + 0.02, 1.75));
    const box = new THREE.Shape(), w = 0.56, h = 0.515, c = 0.09; box.moveTo(-w + c, -h); box.lineTo(w - c, -h); box.quadraticCurveTo(w, -h, w, -h + c); box.lineTo(w, h - c); box.quadraticCurveTo(w, h, w - c, h); box.lineTo(-w + c, h); box.quadraticCurveTo(-w, h, -w, h - c); box.lineTo(-w, -h + c); box.quadraticCurveTo(-w, -h, -w + c, -h);
    const pts = outline().getPoints(14).map((p) => new THREE.Vector2((p.x - 0.02) * 0.845, p.y * 1.0)), hole = new THREE.Path(pts); box.holes.push(hole);
    const block = new THREE.ExtrudeGeometry(box, { depth: 0.15, bevelEnabled: false, curveSegments: 10 }); block.rotateX(-Math.PI / 2);
    const lip = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.slice(0, -1).map((p) => new THREE.Vector3(p.x, 0, -p.y)), true, 'catmullrom', 0.1), 150, 0.02, 8, true);
    const inside = new THREE.ShapeGeometry(new THREE.Shape(pts)); inside.rotateX(-Math.PI / 2); const pit = mat(0x1F2022, { roughness: 0.6, metalness: 0.2 }), line = mat(0x6E6C68, { roughness: 0.45, metalness: 0.35 });
    for (let i = 0; i < 8; i++) { const p = slotAt(i), g = new THREE.Group(); g.position.set(p.x, TOP + 0.12, p.z); const fl = mesh(inside, pit, 0, 0.012, 0); fl.castShadow = false; g.add(mesh(block, iron), fl, mesh(lip, edge, 0, 0.15, 0));
      const mark = mesh(marks(), line, 0, 0.02, 0); mark.castShadow = false; g.add(mark); if (i > 3) { const a = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.2, 10), edge, 0, 0.06, 0.6), b = mesh(new THREE.CapsuleGeometry(0.06, 0.2, 6, 12), grip, 0, 0.06, 0.78); a.rotation.x = b.rotation.x = Math.PI / 2; g.add(a, b); } S.add(g); }
  } });
// ---------- 골목과 집 모양은 원본 그대로. 색감은 맑은 겨울 아침, 간판 글과 소품은 붕어빵 가게답게 ----------
Object.assign(SKIN.stage, { top: '#5FB4E0', bottom: '#DDF0F8', haze: '#D3E8F2', sky: 0xE4F2FA, floor: 0xF2EEE6, lamp: 0.28, hemi: 1.5, sunPower: 1.9 });
SKIN.dress = { walls: [0xF2A79C, 0x7FC2C4, 0xFBEBD0, 0x9CC8E2, 0xF3B8A8, 0xBFDCCB, 0xA9CFE4, 0xF4B3A4, 0x8CC9BE, 0xFBEBD0, 0x9CC8E2, 0xF2A79C], awning: ['#3C8FB8', '#E8705F', '#2F9C93'], wood: 0x4C8F96, path: 0xDCE6EA, roof: 0x3F7F8C, pane: 0xFFF0B8, table: 0xE0B27C, panel: [0xFFFBF0, 0xE8705F], signs: ['호떡', '만두', '어묵', '악기점', '책방', '찐빵', '떡볶이', '꽃집'],
  extra(S, TOP) {
    const red = mat(0xE0573F), bag = mat(0xE2BC88, { roughness: 0.95 });
    for (const [x, z, r] of [[4.15, 0.75, -0.25], [-4.05, 0.85, 0.3]]) { const g = new THREE.Group(); g.position.set(x, TOP, z); g.rotation.y = r; g.add(mesh(rbox(0.62, 0.8, 0.4, 0.05), bag, 0, 0.4, 0), mesh(rbox(0.63, 0.15, 0.41, 0.03), red, 0, 0.28, 0)); for (let i = 0; i < 2; i++) { const f = mesh(fish(0x7A2E2A), new THREE.MeshStandardMaterial({ vertexColors: true, color: 0xE5A348, roughness: 0.5 }), -0.12 + i * 0.24, 0.84, 0); f.rotation.set(Math.PI / 2, 0, -Math.PI / 2 + (i - 0.5) * 0.4); f.scale.setScalar(0.6); g.add(f); } S.add(g); }
  } };
