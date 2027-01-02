// 🐟 겨울 골목 붕어빵 가게(배포용) — 음악 놀이 네 가지 40단계는 그대로, 파는 것은 모두 붕어빵. 함박눈 내리는 아침 골목으로 꾸며요
import { THREE, rbox, mat, mesh, board, paint, Many } from '../../../hub/3d/stage.js';
import { SKIN } from '../../music-street/js/skin.js';
import { parseLength } from '../../music-street/js/shops2.js';
import { KIDS, makeKid } from '../../race-solo/js/kids.js';
const TASTE = { hotteok: ['팥 붕어빵', '#A8433A', 0x7A2E2A], goguma: ['슈크림 붕어빵', '#F2B33D', 0xFFD66B], eomuk: ['고구마 붕어빵', '#C9792A', 0xE8A23C], choco: ['초코 붕어빵', '#6B3A22', 0x5A3020] };
const SKILL = { hotteok: '계이름 읽기', goguma: '리듬 세기', eomuk: '높고 낮은 소리', choco: '음표 길이' };
SKIN.shops = Object.keys(TASTE).map((id) => ({ id, name: TASTE[id][0], skill: SKILL[id] + ' · 10단계' }));
const same = (id, item) => ({ title: `♪ ${item}`, icon: '붕어빵', item: '붕어빵', color: TASTE[id][1], tags: ['굽는 중', '다 됐어요!', '탔어요'], spoiled: '탄 붕어빵', early: '아직 덜 익었어요. 노릇노릇 반짝일 때!', late: '앗, 탔어요! 탭해서 버리고 다시 구워요', discard: '탄 붕어빵은 버리고 다시 구워요', full: '붕어빵 틀이 꽉 찼어요! 노릇한 것부터 꺼내요', done: '주문을 다 받았어요! 노릇하면 꺼내서 드려요' });
SKIN.ui = Object.fromEntries(Object.entries(TASTE).map(([id, [n]]) => [id, same(id, n)])); SKIN.ui.goguma.ok = () => '맞았어요! 틀에 반죽을 쪼르륵'; SKIN.ui.choco.start = '음표 길이만큼 반죽을 부어요!'; SKIN.ui.choco.ask = (q) => (parseLength(q).kind === 'c' ? (parseLength(q).notes.length > 1 ? '모두 더하면 어떤 크기일까요?' : '어떤 크기로 구울까요?') : '음표 길이만큼 꾹 눌러 반죽을 부어요'); SKIN.ui.choco.help = '붕어빵 크기가 음표 길이예요 · 4단계부터 꾹 눌러 붓기';
SKIN.pic = (id) => globalThis.PICS?.[id] || `./img/${id}.webp`;
// ---------- 붕어빵 ----------
const tint = (g, c) => { const n = g.index ? g.toNonIndexed() : g, k = new THREE.Color(c), a = new Float32Array(n.attributes.position.count * 3); for (let i = 0; i < a.length; i += 3) { a[i] = k.r; a[i + 1] = k.g; a[i + 2] = k.b; } n.setAttribute('color', new THREE.BufferAttribute(a, 3)); return n; };
const join = (L) => { const P = [], N = [], C = []; for (const g of L) { P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); C.push(...g.attributes.color.array); } const o = new THREE.BufferGeometry(); [['position', P], ['normal', N], ['color', C]].forEach(([k, v]) => o.setAttribute(k, new THREE.Float32BufferAttribute(v, 3))); return o; };
export function fish(fill) {   // 머리는 왼쪽, 위에서 내려다본 모습
  const W = 0xFFFFFF, D = 0xB07E4C, L = [], put = (g, c, x, y, z, s, r) => { if (s) g.scale(...s); if (r) g.rotateY(r); g.translate(x, y, z); L.push(tint(g, c)); };
  const sh = new THREE.Shape(); sh.moveTo(-0.58, 0); sh.bezierCurveTo(-0.5, 0.3, -0.12, 0.42, 0.14, 0.24); sh.quadraticCurveTo(0.24, 0.13, 0.33, 0.13); sh.quadraticCurveTo(0.46, 0.34, 0.62, 0.33); sh.quadraticCurveTo(0.54, 0.12, 0.52, 0); sh.quadraticCurveTo(0.54, -0.12, 0.62, -0.33); sh.quadraticCurveTo(0.46, -0.34, 0.33, -0.13); sh.quadraticCurveTo(0.24, -0.13, 0.14, -0.24); sh.bezierCurveTo(-0.12, -0.42, -0.5, -0.3, -0.58, 0);
  const body = new THREE.ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.07, bevelSegments: 6, curveSegments: 14 }); body.rotateX(-Math.PI / 2); put(body, W, 0, -0.03, 0); put(new THREE.SphereGeometry(0.34, 26, 14), W, -0.14, 0.06, 0, [1.05, 0.3, 0.84]);
  for (const s of [-1, 1]) { const fin = new THREE.SphereGeometry(0.13, 14, 10); put(fin, W, -0.04, 0.02, s * 0.36, [1.5, 0.5, 0.62], s * 0.3); }
  for (const [x, n, y] of [[-0.1, 3, 0.158], [0.04, 3, 0.14], [0.17, 2, 0.115]]) for (let i = 0; i < n; i++) { const g = new THREE.TorusGeometry(0.075, 0.019, 6, 14, Math.PI); g.rotateZ(Math.PI / 2); g.rotateX(-Math.PI / 2); const z = (i - (n - 1) / 2) * 0.165; put(g, D, x, y - Math.abs(z) * 0.2, z); }
  const gill = new THREE.TorusGeometry(0.19, 0.021, 6, 18, 2.1); gill.rotateZ(-1.05); gill.rotateX(-Math.PI / 2); put(gill, D, -0.43, 0.145, 0); put(new THREE.SphereGeometry(0.05, 14, 10), 0x3A2018, -0.37, 0.145, -0.1); put(new THREE.SphereGeometry(0.018, 8, 6), 0xFFFFFF, -0.385, 0.19, -0.112);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) put(new THREE.BoxGeometry(0.16, 0.022, 0.024), D, 0.49, 0.1, s * (0.06 + i * 0.07), null, -s * (0.2 + i * 0.24)); put(new THREE.SphereGeometry(0.09, 14, 10), fill, -0.6, 0.02, 0, [0.5, 0.5, 1.1]); return join(L);
}
SKIN.food = (shop) => ({ make: () => fish(TASTE[shop][2]), raw: 0xFFF3D8, rawTo: 0xF2CC84, hot: 0xEDB052, hotTo: 0xA5602A, bad: 0x3A2820, stack: 0xE5A348, lift: 0.17, step: 0.17, up: 0.17, smoke: true, spin: true,
  build(S, TOP, slotAt) {   // 무쇠 붕어빵 틀: 칸마다 붕어 모양으로 파였어요
    const iron = mat(0x4A4643, { roughness: 0.42, metalness: 0.4 }), dark = mat(0x2F2B29, { roughness: 0.5, metalness: 0.3 }); S.add(mesh(rbox(5.5, 0.26, 2.9, 0.12), iron, -0.25, TOP + 0.02, 1.75)); for (const x of [-2.6, 2.1]) for (const z of [0.5, 3.0]) S.add(mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.3, 12), mat(0xE9B44C, { roughness: 0.4 }), x, TOP + 0.1, z));
    for (let i = 0; i < 8; i++) { const p = slotAt(i), g = new THREE.Group(); g.position.set(p.x, TOP + 0.145, p.z); const dent = mesh(new THREE.CylinderGeometry(0.56, 0.52, 0.03, 36), dark, 0, 0, 0); dent.scale.z = 0.82; dent.castShadow = false; const rim = mesh(new THREE.TorusGeometry(0.56, 0.026, 8, 36), mat(0x8A827A, { roughness: 0.35, metalness: 0.5 }), 0, 0.02, 0); rim.rotation.x = Math.PI / 2; rim.scale.set(1, 0.82, 1); const print = mesh(fish(0x453E3A), new THREE.MeshStandardMaterial({ vertexColors: true, color: 0x5A524C, roughness: 0.5, metalness: 0.25 }), 0, -0.02, 0); print.scale.set(0.84, 0.35, 0.84); print.castShadow = false; g.add(dent, rim, print); S.add(g); }
    for (const x of [-1.415, -0.245, 0.925]) S.add(mesh(rbox(0.05, 0.05, 2.4, 0.02), mat(0x6B645E, { metalness: 0.4, roughness: 0.4 }), x, TOP + 0.17, 1.75));
  } });
// ---------- 함박눈 내리는 아침 골목 ----------
SKIN.stage = { top: '#7DB9D2', bottom: '#F7E3C6', haze: '#DCE6E2', sky: 0xF2FAFF, floor: 0xFFE9CF, hemi: 1.15, sunPower: 1.75, lamp: 0.25 };
SKIN.dress = { walls: [0xF6C9A8, 0xBFE0CF, 0xFFE3A6, 0xF2A28F, 0xE6EFE0, 0xF7D9B8], signs: ['피아노', '빵집', '책방', '문방구', '꽃집', '우동', '사진관', '찻집'], roof: 0xC8573F, pane: 0xFFF0B8, table: 0xE0A468, panel: [0xFFF8EA, 0x2FA79B],
  extra(S, TOP) {
    const snow = mat(0xFFFFFF, { roughness: 1 }), red = mat(0xE0503C), cream = mat(0xFFF8EA);
    // 포장마차 지붕: 빨강·크림 줄무늬와 물결 끝
    for (let i = 0; i < 12; i++) { const x = -4.95 + i * 0.9, m = mesh(rbox(0.9, 0.12, 1.7, 0.03), i % 2 ? cream : red, x, 5.05, 0.15); m.rotation.x = 0.3; const e = mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.1, 24, 1, false, 0, Math.PI), i % 2 ? cream : red, x, 4.79, 0.98); e.rotation.set(Math.PI / 2, 0, -Math.PI / 2, 'YXZ'); e.rotation.set(-Math.PI / 2, 0, 0); e.rotation.set(Math.PI / 2, Math.PI / 2, 0); S.add(m, e); }
    // 붕어 간판
    const sg = mesh(fish(0xFFD66B), new THREE.MeshStandardMaterial({ vertexColors: true, color: 0xF0B050, roughness: 0.5 }), 0, 5.95, -0.35); sg.rotation.set(Math.PI / 2, 0, 0); sg.scale.setScalar(1.9); S.add(sg); const b = board('붕어빵', { w: 2.5, h: 0.8 }); b.position.set(2.6, 5.85, -0.3); S.add(b);
    // 종이봉투와 반죽 주전자
    for (const [x, z, r] of [[-4.0, 1.0, 0.3], [-3.75, 1.65, -0.2]]) { const g = new THREE.Group(); g.position.set(x, TOP, z); g.rotation.y = r; g.add(mesh(rbox(0.62, 0.85, 0.4, 0.05), mat(0xE2BC88, { roughness: 0.95 }), 0, 0.42, 0), mesh(rbox(0.63, 0.16, 0.41, 0.03), red, 0, 0.3, 0)); for (let i = 0; i < 2; i++) { const f = mesh(fish(0x7A2E2A), new THREE.MeshStandardMaterial({ vertexColors: true, color: 0xE5A348, roughness: 0.5 }), -0.12 + i * 0.24, 0.86, 0); f.rotation.set(Math.PI / 2, 0, -Math.PI / 2 + (i - 0.5) * 0.4); f.scale.setScalar(0.62); g.add(f); } S.add(g); }
    const k = new THREE.Group(), gold = mat(0xF0C24E, { roughness: 0.28, metalness: 0.35 }); k.position.set(-3.85, TOP, 2.6); k.add(mesh(new THREE.SphereGeometry(0.42, 28, 18), gold, 0, 0.34, 0), mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.1, 20), gold, 0, 0.74, 0), mesh(new THREE.SphereGeometry(0.07, 12, 8), red, 0, 0.84, 0)); const sp = mesh(new THREE.CylinderGeometry(0.05, 0.1, 0.55, 12), gold, 0.48, 0.5, 0); sp.rotation.z = -0.9; const hd = mesh(new THREE.TorusGeometry(0.36, 0.04, 8, 24, Math.PI), gold, 0, 0.62, 0); k.add(sp, hd); S.add(k);
    // 눈 덮인 나무와 눈더미
    for (const [x, z, s] of [[-5.2, -2.6, 0.9], [5.4, -6.2, 1.1], [-4.7, -8.4, 1], [4.7, -11, 1.1]]) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); g.add(mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.8, 10), mat(0x8A5A38), 0, 0.4, 0)); for (let i = 0; i < 3; i++) g.add(mesh(new THREE.ConeGeometry(0.95 - i * 0.22, 1.0, 18), mat(0x4E9A74), 0, 1.15 + i * 0.58, 0), mesh(new THREE.ConeGeometry(0.72 - i * 0.18, 0.5, 18), snow, 0, 1.45 + i * 0.58, 0)); S.add(g); }
    for (const [x, z, r] of [[-3.3, -5.4, 0.7], [3.1, -7.6, 0.8], [5.6, -3.6, 0.6]]) { const m = mesh(new THREE.SphereGeometry(r, 20, 12), snow, x, 0, z); m.scale.y = 0.45; S.add(m); } void paint; void Many;
  } };
SKIN.person = (i) => makeKid(KIDS[i]);
