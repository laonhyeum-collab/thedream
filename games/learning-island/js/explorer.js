// 배움섬 아이 캐릭터(3D) — Blender 에서 빚은 부품(hub/3d/kidparts.js)을 골라 조립해요. 앱과 수학 영상이 같은 아이를 써요
// look: { hair, style, skin, hat, top, bottom } — 우리 반 게임 월드 꾸미기(look.js)와 같은 값. hat 0 = 탐험 모자(기본)
// 다른 파일이 쓰는 약속: userData.{legL, legR, armL, armR, head, mood} · 팔의 children[1] = 손 · 머리 중심 y 2.105, 키 약 2.6 · 목 y 1.52
import * as THREE from '../../entry-playground/vendor/three/three.module.min.js';
import { LOOK_OPTS } from '../../entry-playground/js/look.js';
import { INDEX, DATA } from '../../../hub/3d/kidparts.js';

const C = (c) => new THREE.Color(c);
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.62, metalness: 0, ...o });
function M(geo, m, p = {}) {
  const x = new THREE.Mesh(geo, m); x.position.set(p.x || 0, p.y || 0, p.z || 0); x.rotation.set(p.rx || 0, p.ry || 0, p.rz || 0);
  if (p.s) x.scale.set(...p.s); x.castShadow = p.cast !== false; return x;
}
function rand(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const lathe = (pts, seg = 28) => new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(24), seg);

// ---------- Blender 부품 ----------
// 부품 이름 → [{ slot(재질 이름), geo }]. 한 번만 풀어서 모든 아이가 같이 써요
const PARTS = {}, FLIP = {};
// 꾸미기 옷·머리·소품(hub/3d/kiditems.js)은 아이가 꾸민 모습을 쓰는 화면(hub/3d/photo.js)에서만 더해요
export function addParts(index, data) {
  const bin = Uint8Array.from(atob(data), (c) => c.charCodeAt(0)); let o = 0;
  const i16 = (n) => { const a = new Int16Array(n); for (let i = 0; i < n; i++) a[i] = bin[o + i] | (bin[o + n + i] << 8); o += n * 2; return a; };   // 앞 점과의 차이로 적혀 있어요
  const add8 = (n, k, Out) => { const a = new Out(n * 3); for (let c = 0; c < k; c++) for (let i = 0, v = 0; i < n; i++) { v += bin[o++]; if (k === 1) a[i * 3] = a[i * 3 + 1] = a[i * 3 + 2] = v; else a[i * 3 + c] = v; } return a; };
  for (const [name, list] of Object.entries(index)) PARTS[name] = list.map(([slot, n, t, k]) => {
    const g = new THREE.BufferGeometry(), q = i16(n * 3), pos = new Float32Array(n * 3), x = i16(t), id = new Uint16Array(t);
    for (let c = 0; c < 3; c++) for (let i = 0, v = 0; i < n; i++) { v += q[c * n + i]; pos[i * 3 + c] = v / 8000; }
    for (let i = 0, top = 0; i < t; i++) { id[i] = top - x[i]; if (id[i] === top) top++; }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(id, 1));
    g.setAttribute('normal', new THREE.BufferAttribute(add8(n, 3, Int8Array), 3, true)); g.setAttribute('color', new THREE.BufferAttribute(add8(n, k, Uint8Array), 3, true)); return { slot, geo: g };
  });
}
addParts(INDEX, DATA);
function flipped(name) {   // 왼쪽 팔다리 = 오른쪽을 거울로
  return (FLIP[name] ||= PARTS[name].map(({ slot, geo }) => {
    const g = geo.clone(), p = g.attributes.position, n = g.attributes.normal, x = g.index.array;
    for (let i = 0; i < p.count; i++) { p.array[i * 3] *= -1; n.array[i * 3] *= -1; }
    for (let i = 0; i < x.length; i += 3) { const k = x[i]; x[i] = x[i + 1]; x[i + 1] = k; } return { slot, geo: g };
  }));
}
// 모자를 쓰면 머리카락 윗부분을 눌러 모자 밖으로 나오지 않게
const PRESS = {};
function pressed(name) {
  return (PRESS[name] ||= PARTS[name].map(({ slot, geo }) => {
    const g = geo.clone(), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, y, z), k = Math.min(1, Math.max(0, (y - 0.02) / 0.16)), m = r > 0.675 ? 1 + (0.675 / r - 1) * k : 1; p.setXYZ(i, x * m, y * m, z * m); }
    return { slot, geo: g };
  }));
}
// 한쪽 눈만(윙크): x 가 side 쪽인 세모만
const HALF = {};
const half = (name, side) => (HALF[name + side] ||= PARTS[name].map(({ slot, geo }) => { const g = geo.clone(), x = geo.index.array, p = geo.attributes.position, out = []; for (let i = 0; i < x.length; i += 3) if (p.getX(x[i]) * side > 0) out.push(x[i], x[i + 1], x[i + 2]); g.setIndex(out); return { slot, geo: g }; }));
function put(list, mats, cast = true) { const g = new THREE.Group(); for (const { slot, geo } of list) { const m = new THREE.Mesh(geo, mats[slot]); m.castShadow = cast; g.add(m); } return g; }

// opt: { pack: 배낭(기본 있음), shadow: 바닥 그림자, skin·hair: 색을 직접, eyes: 'happy'|'big'|'wink', mouth: 'line'|'talk'|'wide', bun: 올림머리, pants·shoe·accent: 바지·신발·모자 색 }
export function makeExplorer(colorHex, seed = 1, look = null, opt = {}) {
  const r = rand(seed * 7919 + 13);
  const lk = look || { hair: Math.floor(r() * 3), style: Math.floor(r() * 7), skin: Math.floor(r() * 3), hat: 0, top: Math.floor(r() * 4), bottom: Math.floor(r() * 3) };
  const main = C(colorHex), skin = C(opt.skin ?? LOOK_OPTS.skin[lk.skin]?.hex ?? 0xFFE0C9).multiply(C(0xFFF3EA)), hair = C(opt.hair ?? LOOK_OPTS.hair[lk.hair]?.hex ?? 0x6B4430);
  const v = (c, o = {}) => mat(c, { vertexColors: true, ...o });
  const top = PARTS['top' + (lk.top | 0)] ? lk.top | 0 : 0, bottom = lk.bottom | 0, overall = top === 3, style = PARTS['hair' + (lk.style | 0)] ? lk.style | 0 : 0;
  const darkC = main.clone().offsetHSL(0, 0.02, -0.12), pantC = C(opt.pants ?? [0x6B5038, 0x4F5648, 0x7A4038][bottom] ?? 0x6B5038);
  const clothM = mat(main, { roughness: 0.85 }), darkM = mat(darkC, { roughness: 0.85 }), cream = mat(0xFFF4DF), gold = mat(0xF2C14E, { roughness: 0.35, metalness: 0.35 });
  const mats = {
    skin: v(skin, { roughness: 0.6, emissive: skin.clone().multiply(C(0xFFC9AE)).multiplyScalar(0.26) }), hair: v(hair, { roughness: 0.5 }), main: v(main, { roughness: 0.85 }), dark: v(darkC, { roughness: 0.85 }), cream: v(0xFFF4DF, { roughness: 0.7 }), gold: v(0xF2C14E, { roughness: 0.35, metalness: 0.35 }),
    pants: v(overall ? main : pantC, { roughness: 0.88 }), pantsD: v(overall ? darkC : pantC.clone().multiplyScalar(0.72), { roughness: 0.88 }),
    white: mat(0xFFFFFF, { roughness: 0.18, emissive: 0x2A2624 }), iris: mat(0x6E4128, { roughness: 0.5 }), ink: mat(0x3E2417, { roughness: 0.42 }), glint: new THREE.MeshBasicMaterial({ color: 0xFFFFFF }), lash: mat(0x3E2417),
    mouth: mat(0xC4574A, { side: THREE.DoubleSide }), tongue: mat(0xFFA79B, { side: THREE.DoubleSide }), frame: mat(0x4A3426, { roughness: 0.35 }), wood: v(0x9A6238, { roughness: 0.6 }), pink: v(0xF4A9A8, { roughness: 0.7 }),
  };
  const armMats = overall || top === 6 || top === 5 ? { ...mats, main: mats.cream, dark: top === 5 ? mats.dark : mat(0xE8D8BA) } : mats;
  const g = new THREE.Group();

  // 다리: 엉덩이 관절(y 0.7)에서 흔들려요
  const legL = new THREE.Group(), legR = new THREE.Group();
  for (const [L, x, get] of [[legL, -0.152, flipped], [legR, 0.152, (n) => PARTS[n]]]) { L.position.set(x, 0.7, 0); for (const n of [bottom === 1 ? 'legLong' : 'legBare', ...(bottom === 0 ? ['legShort'] : []), 'foot']) L.add(put(get(n), n === 'foot' && opt.shoe ? { ...mats, main: v(C(opt.shoe), { roughness: 0.8 }) } : mats)); g.add(L); }
  g.add(put(PARTS['top' + top], mats), put(PARTS[bottom === 2 ? 'skirt' : 'hips'], mats), put(PARTS.neck, mats));
  // 팔: 어깨에서 돌고, children[1] = 손
  const armL = new THREE.Group(), armR = new THREE.Group();
  for (const [A, x, sgn, get] of [[armL, -0.235, 1, flipped], [armR, 0.235, -1, (n) => PARTS[n]]]) { A.position.set(x, 1.345, 0); A.add(put(get(top === 2 ? 'armShort' : PARTS['arm' + top] ? 'arm' + top : 'arm'), armMats)); const h = new THREE.Mesh(get('hand')[0].geo, mats.skin); h.castShadow = true; A.add(h); A.rotation.z = sgn * -0.42; g.add(A); }
  if (opt.pack !== false) {   // 배낭: 덮개·주머니·끈
  const pack = new THREE.Group(); pack.position.set(0, 1.12, -0.42); pack.scale.setScalar(0.92); g.add(pack);
  const leather = mat(0xD98A4A), leatherD = mat(0xA9602E);
  pack.add(M(new THREE.CapsuleGeometry(0.2, 0.2, 8, 18), leather, { s: [1.05, 1, 0.62] }));
  pack.add(M(new THREE.SphereGeometry(0.225, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), leatherD, { y: 0.1, s: [0.99, 0.95, 0.66] }));
  pack.add(M(new THREE.CapsuleGeometry(0.08, 0.1, 6, 14), leatherD, { y: -0.12, z: -0.11, rz: Math.PI / 2, s: [1, 1, 0.55] }));
  pack.add(M(new THREE.SphereGeometry(0.026, 10, 8), gold, { y: 0.05, z: -0.15 }));
  for (const x of [-0.15, 0.15]) g.add(M(new THREE.TorusGeometry(0.265, 0.024, 8, 28, Math.PI * 1.12), leatherD, { x, y: 1.17, z: -0.03, ry: Math.PI / 2, rz: 0, s: [1.12, 1.05, 1] }));
  }

  // 머리: 표정은 눈·입 조각을 바꿔 끼워요
  const head = new THREE.Group(); head.position.y = 2.105; head.scale.setScalar(0.69); g.add(head);
  const brows = put(PARTS.brows, mats, false), hatPart = { 7: 'bucket', 8: 'beanie', 9: 'muffs', 10: 'bearears', 11: 'beret', 12: 'ballcap', 13: 'bow' }[lk.hat], under = !!lk.beanie || lk.hat === 0 || lk.hat === 1 || [7, 8, 11, 12].includes(lk.hat), face = {};
  head.add(put(PARTS.head, mats), put(lk.hat === 10 && style === 8 ? PARTS.hair1 : under ? pressed('hair' + (style === 3 ? 0 : style === 8 ? 1 : style)) : PARTS['hair' + (style === 3 && lk.hat === 4 ? 0 : style)], mats), brows);
  for (const n of ['eyes', 'eyesHappy', 'eyesShut', 'mouthSmile', 'mouthTalk', 'mouthCheer', 'mouthLine']) { face[n] = put(PARTS[n], mats, false); head.add(face[n]); }
  const mood = (m) => { const e = m === 'cheer' || (m === 'smile' && opt.eyes === 'happy') ? 'eyesHappy' : m === 'blink' ? 'eyesShut' : 'eyes', q = m === 'cheer' ? 'mouthCheer' : m === 'talk' || opt.mouth === 'talk' ? 'mouthTalk' : opt.mouth === 'line' ? 'mouthLine' : opt.mouth === 'wide' ? 'mouthCheer' : 'mouthSmile'; for (const n in face) face[n].visible = n === e || n === q; }; mood('smile');
  if (style === 1) head.add(put(PARTS.tails, mats), put(PARTS.ties, mats));
  if (style === 6 && !opt.bun) head.add(put(PARTS.pony, mats), put(PARTS.tie, mats));
  if (opt.bun) { for (const [x, y, z, q] of [[0, 0.84, -0.12, 0.27], [0.1, 0.9, -0.05, 0.19], [-0.1, 0.8, -0.02, 0.18]]) head.add(M(new THREE.SphereGeometry(q, 20, 14), mat(hair, { roughness: 0.5 }), { x, y, z })); head.add(M(new THREE.TorusGeometry(0.2, 0.05, 8, 24), clothM, { y: 0.7, z: -0.1, rx: Math.PI / 2 - 0.15 })); }
  if (opt.eyes === 'wink') { face.eyes.clear(); face.eyes.add(put(half('eyes', -1), mats, false), put(half('eyesHappy', 1), mats, false)); }
  if (hatPart) { const up = lk.hat === 13 && (style === 8 || opt.bun), h = C(opt.accent ?? main); head.add(put(PARTS[hatPart], { ...mats, main: v(h, { roughness: 0.85 }), dark: v(h.clone().offsetHSL(0, 0.02, -0.12), { roughness: 0.85 }) })); if (up) { const b = head.children.at(-1); b.position.set(0, 0.2, 0.42); b.scale.setScalar(0.7); } }   // 묶은 머리에 가리지 않게 앞쪽에
  if (lk.hat === 6) head.add(put(PARTS.glasses, mats, false));
  // 아이마다 조금씩 다른 얼굴: 눈 크기·눈썹 높이 (고른 모습에서 정해져서 어느 기기에서나 같아요)
  const kind = ((lk.hair | 0) * 3 + style * 5 + (lk.skin | 0) + top + bottom) % 4, EY = -0.076; for (const n of ['eyes', 'eyesHappy', 'eyesShut']) { const k = opt.eyes === 'big' ? 1.14 : opt.eyes ? 1 : [1, 0.9, 1.04, 0.95][kind]; face[n].scale.set(1, k, 1); face[n].position.y = EY * (1 - k); }
  brows.position.y = [0, -0.02, 0.012, -0.008][kind];

  // 모자
  if (lk.hat === 0) {   // 탐험 모자: 살짝 말린 챙 · 눌린 자국 · 띠
    const hatM = mat(0xE9CF97, { roughness: 0.85, side: THREE.DoubleSide }), hat = new THREE.Group(); hat.position.y = 0.36; hat.rotation.x = -0.16; head.add(hat);
    hat.add(M(lathe([[0.68, 0.0], [0.82, -0.02], [0.95, 0.0], [1.02, 0.07]], 40), hatM, { s: [1, 1, 1.04] }));
    hat.add(M(lathe([[0.7, -0.02], [0.69, 0.12], [0.62, 0.36], [0.5, 0.48], [0.25, 0.46], [0.001, 0.41]], 36), hatM));
    hat.add(M(new THREE.CylinderGeometry(0.695, 0.712, 0.11, 36, 1, true), clothM, { y: 0.07 }));
    hat.add(M(new THREE.TorusGeometry(1.02, 0.014, 6, 44), mat(0xC9A766), { y: 0.07, rx: Math.PI / 2, s: [1, 1.04, 1] }));
  } else if (lk.hat === 1) {   // 야구 모자: 여섯 쪽 · 굽은 챙
    const cap = new THREE.Group(); cap.rotation.x = -0.14; cap.position.y = 0.1; head.add(cap);
    cap.add(M(new THREE.SphereGeometry(0.775, 36, 18, 0, Math.PI * 2, 0, Math.PI * 0.44), clothM, { s: [1.02, 0.96, 1.02] }));
    for (let i = 0; i < 3; i++) cap.add(M(new THREE.TorusGeometry(0.775, 0.009, 5, 40, Math.PI * 0.86), darkM, { ry: (i * Math.PI) / 3, rz: Math.PI * 0.07, s: [1.02, 0.965, 1.02], cast: false }));
    cap.add(M(new THREE.SphereGeometry(0.05, 12, 8), darkM, { y: 0.75, s: [1, 0.6, 1] }));
    const v = new THREE.CylinderGeometry(0.62, 0.62, 0.035, 32, 1, false, -Math.PI / 2, Math.PI), p = v.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) - 0.35 * p.getX(i) ** 2 + 0.06); v.computeVertexNormals();
    cap.add(M(v, darkM, { y: 0.17, z: 0.62, rx: 0.12 }));
  } else if (lk.hat === 2) {   // 헤드폰: 쿠션까지
    head.add(M(new THREE.TorusGeometry(0.86, 0.05, 10, 36, Math.PI), mat(0x4A3426), { y: 0.0 }));
    head.add(M(new THREE.TorusGeometry(0.84, 0.045, 10, 30, Math.PI * 0.5), cream, { y: 0.0, rz: Math.PI * 0.25 }));
    for (const s of [-1, 1]) { head.add(M(new THREE.CylinderGeometry(0.19, 0.21, 0.13, 24), clothM, { x: s * 0.85, y: -0.06, rz: Math.PI / 2 })); head.add(M(new THREE.TorusGeometry(0.15, 0.055, 10, 22), mat(0x4A3426), { x: s * 0.77, y: -0.06, ry: Math.PI / 2 })); }
  } else if (lk.hat === 3) {   // 리본: 고리 두 개 · 꼬리
    const rb = mat(0xF0708F), rbD = mat(0xC94F6E), b = new THREE.Group(); b.position.set(0.40, 0.72, 0.28); b.rotation.set(-0.35, 0.2, -0.45); head.add(b);
    for (const s of [-1, 1]) { b.add(M(new THREE.SphereGeometry(0.17, 18, 12), rb, { x: s * 0.17, s: [1.05, 0.72, 0.5], rz: s * 0.25 })); b.add(M(new THREE.SphereGeometry(0.08, 12, 8), rbD, { x: s * 0.17, z: 0.055, s: [1.1, 0.5, 0.5], rz: s * 0.25, cast: false })); b.add(M(new THREE.ConeGeometry(0.075, 0.24, 10), rb, { x: s * 0.1, y: -0.17, rz: s * 0.45, s: [1, 1, 0.45] })); }
    b.add(M(new THREE.SphereGeometry(0.065, 14, 10), rbD, { z: 0.03 }));
  } else if (lk.hat === 4) {   // 왕관: 뾰족한 이음 띠 · 보석
    const cr = new THREE.Group(); cr.position.set(0, 0.80, 0); cr.rotation.x = -0.12; head.add(cr); const gm = mat(0xF5C232, { roughness: 0.28, metalness: 0.55, side: THREE.DoubleSide });
    const cg = new THREE.CylinderGeometry(0.42, 0.37, 0.3, 60, 1, true), p = cg.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, 0.04 + 0.2 * Math.abs(((Math.atan2(p.getX(i), p.getZ(i)) / (Math.PI * 2) * 6 + 12) % 1) * 2 - 1)); cg.computeVertexNormals();
    cr.add(M(cg, gm)); cr.add(M(new THREE.TorusGeometry(0.375, 0.035, 8, 40), gm, { y: -0.14, rx: Math.PI / 2 }));
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; cr.add(M(new THREE.SphereGeometry(0.036, 12, 8), gm, { x: Math.sin(a) * 0.42, y: 0.26, z: Math.cos(a) * 0.42 })); cr.add(M(new THREE.OctahedronGeometry(0.045), mat([0xD9604C, 0x2F9E6B][i % 2], { roughness: 0.15 }), { x: Math.sin(a + 0.52) * 0.4, y: -0.03, z: Math.cos(a + 0.52) * 0.4, cast: false })); }
  }
  // 그림자
  if (opt.shadow === false) { g.userData = { legL, legR, armL, armR, head, mood }; return g; }
  const sh = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24), new THREE.MeshBasicMaterial({ color: 0x3E4B3A, transparent: true, opacity: 0.2, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = 0.02; g.add(sh);
  g.userData = { legL, legR, armL, armR, head, mood };
  return g;
}
// 달리기·만세 자세
export function pose(k, kind) {
  const u = k.userData;
  if (kind === 'run') { u.legL.rotation.x = 0.7; u.legR.rotation.x = -0.7; u.armL.rotation.x = -0.8; u.armR.rotation.x = 0.8; }
  if (kind === 'cheer') { u.armL.rotation.z = -2.5; u.armR.rotation.z = 2.5; u.mood('cheer'); }
}
