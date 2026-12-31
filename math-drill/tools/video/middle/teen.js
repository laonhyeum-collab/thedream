// 중학생 캐릭터 조립: 어깨·팔꿈치·엉덩이·무릎이 굽어요. 앞 = +z
import * as THREE from '/repo/games/entry-playground/vendor/three/three.module.min.js';
export { THREE };
const J = await (await fetch('/tp/teen.json')).json(), P = {};
for (const n in J) P[n] = J[n].map(([slot, v, nn, c, t]) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(t); return { slot, g }; });
const flip = (L) => L.map(({ slot, g }) => { const q = g.clone(), p = q.attributes.position.array, n = q.attributes.normal.array, x = q.index.array; for (let i = 0; i < p.length; i += 3) { p[i] *= -1; n[i] *= -1; } for (let i = 0; i < x.length; i += 3) { const k = x[i]; x[i] = x[i + 1]; x[i + 1] = k; } return { slot, g: q }; });
const LF = {}; const left = (n) => (LF[n] ||= flip(P[n]));
export const LOOKS = {
  jun: { hair: 'hairB', hairC: 0x3A2A22, main: 0xF3E3C3, dark: 0xD98B5F, pants: 0x6E6A5E, tie: 0xD9694F, skin: 0xFFE4D2 },     // 크림 가디건
  seo: { hair: 'hairG', hairC: 0x4B3126, main: 0xF3E3C3, dark: 0xD98B5F, pants: 0x8E7B63, tie: 0xD9694F, skin: 0xFFE8D8 },
  min: { hair: 'hairB', hairC: 0x2B2220, main: 0x7CC2A0, dark: 0xF6F1E2, pants: 0x6E6A5E, tie: 0xF2B84B, skin: 0xFADCC3 },     // 민트 가디건
  yun: { hair: 'hairG', hairC: 0x2E2422, main: 0x7CC2A0, dark: 0xF6F1E2, pants: 0x7F7466, tie: 0xF2B84B, skin: 0xFFE4D2, skirt: 1 },
};
export function teen(key) {
  const L = LOOKS[key], C = (c) => new THREE.Color(c), m = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, vertexColors: true, roughness: 0.75, ...o }), sk = C(L.skin).multiply(C(0xFFF6F0));
  const M = { skin: m(sk, { roughness: 0.55, emissive: sk.clone().multiply(C(0xFFC4A8)).multiplyScalar(0.2) }), hair: m(L.hairC, { roughness: 0.5 }), main: m(L.main, { roughness: 0.92 }), dark: m(L.dark, { roughness: 0.9 }), white: m(0xFFFFFF, { roughness: 0.8 }), tie: m(L.tie, { roughness: 0.6 }), pants: m(L.pants, { roughness: 0.9, side: THREE.DoubleSide }), gold: m(0xB98A4E, { roughness: 0.4 }), soleC: m(0xE9DFCB), ink: m(0x3A231A, { roughness: 0.3 }), iris: m(0x7A4A30, { roughness: 0.4 }), glint: new THREE.MeshBasicMaterial({ color: 0xffffff }), lash: m(0x3A231A), mouth: m(0xB9544A, { side: THREE.DoubleSide }), tongue: m(0xF29A8E, { side: THREE.DoubleSide }) };
  const put = (list, cast = true) => { const g = new THREE.Group(); for (const { slot, g: q } of list) { const o = new THREE.Mesh(q, M[slot]); o.castShadow = cast; o.receiveShadow = cast; g.add(o); } return g; };
  const root = new THREE.Group(), hip = new THREE.Group(), body = new THREE.Group(); root.add(hip); hip.add(body); hip.position.y = 0; body.position.y = 1.0; const up = new THREE.Group(); up.position.y = -1.0; body.add(up);
  for (const n of ['neck', 'shirt', 'tie', 'card']) up.add(put(P[n])); hip.add(put(P.hips)); if (L.skirt) hip.add(put(P.skirt));
  const arm = (s) => { const get = s > 0 ? (n) => P[n] : left, a = new THREE.Group(), f = new THREE.Group(), h1 = put(get('hand')), h2 = put(get('handPoint')); a.position.set(s * 0.232, 1.575, -0.01); a.add(put(get('armU')), f); f.position.y = -0.34; f.add(put(get('armF')), h1, h2); h2.visible = false; up.add(a); return { a, f, point(v) { h1.visible = !v; h2.visible = !!v; } }; };
  const leg = (s) => { const get = s > 0 ? (n) => P[n] : left, a = new THREE.Group(), f = new THREE.Group(), e = new THREE.Group(), t = L.skirt ? 'S' : ''; a.position.set(s * 0.108, 0.99, 0); a.add(put(get('thigh' + t)), f); f.position.y = -0.47; f.add(put(get('shin' + t)), e); e.position.y = -0.52; e.add(put(get('shoe'))); e.rotation.y = s * 0.16; hip.add(a); return { a, f, e }; };
  const aR = arm(1), aL = arm(-1), lR = leg(1), lL = leg(-1), head = new THREE.Group(); head.position.set(0, 1.86, 0.0); up.add(head); const hd = new THREE.Group(); hd.scale.setScalar(0.385); hd.position.set(0, 0.225, 0.015); head.add(hd);
  hd.add(put(P.head), put(P[L.hair]), put(P.brows, false)); const face = {}; for (const n of ['eyes', 'eyesHappy', 'eyesShut', 'mouthTalk', 'mouthCheer', 'mouthSmile']) { face[n] = put(P[n], false); hd.add(face[n]); }
  const mood = (e, q) => { for (const n in face) face[n].visible = n === e || n === q; }; mood('eyes', 'mouthSmile');
  return { root, hip, body, head, aR, aL, lR, lL, mood };
}
// 자세: { aR:[앞뒤, 벌림, 팔꿈치], aL, head:[끄덕, 돌림, 갸웃], legs:[오른 엉덩이, 무릎, 왼 엉덩이, 무릎], lean, bob, talk, blink, point }
export function pose(k, q = {}) {
  const set = (A, [x, z, e, y = 0] = [0, 0.12, 0.18], s) => { A.a.rotation.set(-x, s * y, s * z, 'YXZ'); A.f.rotation.set(-e, 0, 0); }; set(k.aR, q.aR, 1); set(k.aL, q.aL, -1); k.aR.point(q.point === 'R'); k.aL.point(q.point === 'L');
  const l = q.legs || [0, 0, 0, 0]; k.lR.a.rotation.x = -l[0]; k.lR.f.rotation.x = l[1]; k.lR.e.rotation.x = l[0] - l[1]; k.lL.a.rotation.x = -l[2]; k.lL.f.rotation.x = l[3]; k.lL.e.rotation.x = l[2] - l[3];
  k.body.rotation.set(q.lean || 0, q.twist || 0, q.side || 0); k.head.rotation.set(...(q.head || [0, 0, 0]), 'YXZ'); k.hip.position.y = q.bob || 0; k.mood(q.happy ? 'eyesHappy' : q.blink ? 'eyesShut' : 'eyes', q.talk ? 'mouthTalk' : q.happy ? 'mouthCheer' : 'mouthSmile');
}
// 밝고 부드러운 빛: 위에서 오는 하늘빛 + 해 + 방 안에서 튕기는 빛
export function light(R, S, o = {}) {
  const E = new THREE.Scene(), add = (c, i, x, y, z, w, h, d) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i) })); b.position.set(x, y, z); E.add(b); }; E.background = new THREE.Color(o.amb || 0xF3EADD).multiplyScalar(0.75); add(0xffffff, 6, 0, 9, 2, 12, 0.5, 9); add(0xFFF0DA, 5, 9, 5, 5, 0.5, 6, 7); add(0xFFE2C4, 1.2, 0, -8, 0, 20, 0.5, 20);
  const pm = new THREE.PMREMGenerator(R); S.environment = pm.fromScene(E, 0.05).texture; S.environmentIntensity = o.env ?? 0.8;
  const s = new THREE.DirectionalLight(o.sunC || 0xFFF1DC, o.sun ?? 2.1); s.position.set(...(o.pos || [4, 8, 6])); s.castShadow = true; s.shadow.mapSize.set(o.map || 2048, o.map || 2048); const a = o.area || 7; Object.assign(s.shadow.camera, { left: -a, right: a, top: a, bottom: -a, near: 0.5, far: 40 }); s.shadow.bias = -0.0004; s.shadow.normalBias = 0.02; s.shadow.radius = o.map ? 6 * o.map / 2048 + 0.5 : 6; S.add(s, s.target); return s;
}
export function renderer(cv, w, h) { const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(w, h, false); R.shadowMap.enabled = true; R.shadowMap.type = THREE.VSMShadowMap; R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1.1; return R; }
