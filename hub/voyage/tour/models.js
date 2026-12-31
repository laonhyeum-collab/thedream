// 🏠 마을에 세우는 것들(직접 그린 입체): 통나무집 · 순록 · 등불 · 눈 나무 · 우체통 · 전망대 · 오로라 · 눈
import { THREE, mat, G, put, many, C } from '../scene.js';
export const rn = (i) => { const v = Math.sin(i * 127.1 + 3) * 43758.5; return v - Math.floor(v); };
export const glow = (c = '#FFE3A0', e = '#FFC34D', k = 1.3) => mat(c, { emissive: e, emissiveIntensity: k });
export function board(text, w = 3.2, bg = '#FFF3DC') {   // 나무 간판
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 512; c.height = 144; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const draw = () => { x.fillStyle = bg; x.fillRect(0, 0, 512, 144); x.strokeStyle = '#4A3426'; x.lineWidth = 14; x.strokeRect(7, 7, 498, 130); x.fillStyle = '#4A3426'; x.font = '84px Jua, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 256, 78, 460); t.needsUpdate = true; }; draw(); document.fonts?.load('84px Jua', text).then(draw).catch(() => {});
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, w * 0.28, 0.16), [0, 0, 0, 0, 1, 0].map((f) => (f ? new THREE.MeshStandardMaterial({ map: t, emissive: '#fff', emissiveMap: t, emissiveIntensity: 0.35 }) : mat('#4A3426')))); m.castShadow = true; return m;
}
export function house({ wall = '#A8653F', dark = '#7E4A2E', w = 6.4, h = 3.3, d = 5, name = '', door = '#5E3A26' } = {}) {   // 앞쪽이 +z
  const g = new THREE.Group(), top = 2.5; put(g, G.box(w, h, d), wall, 0, h / 2, 0); many(g, G.box(w + 0.08, 0.07, d + 0.08), dark, [1, 2, 3, 4, 5], (i, _, q) => q.position.set(0, i * h / 6, 0)); many(g, G.box(0.36, h, 0.36), dark, [[-1, -1], [1, -1], [-1, 1], [1, 1]], ([a, b], _, q) => q.position.set(a * w / 2, h / 2, b * d / 2));
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(0, top); s.lineTo(w / 2, 0); s.closePath(); put(g, new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), wall, 0, h, -d / 2);
  const len = Math.hypot(w / 2 + 0.7, top * (w / 2 + 0.7) / (w / 2)), a = Math.atan2(top, w / 2); for (const k of [-1, 1]) { const r = new THREE.Group(); r.position.set(0, h + top + 0.05, 0); r.rotation.z = -k * a; put(r, G.box(len, 0.2, d + 1.3), dark, k * len / 2, 0, 0); put(r, G.box(len + 0.1, 0.46, d + 1.42), mat('#F7F6F0', { roughness: 1 }), k * len / 2, 0.32, 0); g.add(r); }
  put(g, G.box(0.8, 2, 0.8), '#8C6A58', w * 0.26, h + 2.2, -d * 0.2); put(g, G.box(1, 0.3, 1), '#F7F6F0', w * 0.26, h + 3.3, -d * 0.2);
  put(g, G.box(1.35, 2.2, 0.14), door, 0, 1.1, d / 2 + 0.05); put(g, G.ball(0.09, 8), '#F2C14E', 0.42, 1.1, d / 2 + 0.16);
  for (const k of [-1, 1]) { put(g, G.box(1.35, 1.25, 0.1), '#FFF3DC', k * w * 0.31, 1.75, d / 2 + 0.03); put(g, G.box(1.1, 1, 0.12), glow('#FFE3A0', '#FFB740', 0.75), k * w * 0.31, 1.75, d / 2 + 0.06, { cast: false }); put(g, G.box(0.08, 1, 0.14), '#FFF3DC', k * w * 0.31, 1.75, d / 2 + 0.07); put(g, G.box(1.1, 0.08, 0.14), '#FFF3DC', k * w * 0.31, 1.75, d / 2 + 0.07); put(g, G.box(1.5, 0.16, 0.4), '#F7F6F0', k * w * 0.31, 1.08, d / 2 + 0.15); }
  if (name) { const b = board(name); b.position.set(0, h + 0.45, d / 2 + 0.2); g.add(b); }
  const cols = ['#FFD36B', '#F0765F', '#8FD08A'], N = Array.from({ length: 15 }, (_, i) => i); many(g, G.ball(0.13, 8), mat('#fff', { emissive: '#FFC97A', emissiveIntensity: 0.55 }), N, (i, _, q) => { const t = i / 7 - 1; q.position.set(t * (w / 2 + 0.6), h + top - Math.abs(t) * (top + 0.45) - 0.12, d / 2 + 0.72); }, cols).castShadow = false; return g;
}
export function deer(s = 1) {
  const g = new THREE.Group(), b = '#9A7354', l = '#E6D5BF', a = '#D8BE94', neck = new THREE.Group(), head = new THREE.Group(), eyeM = new THREE.MeshStandardMaterial({ color: '#2E1E14', roughness: 0.4 }), eyes = [], leg = [];
  put(g, G.ball(0.8, 22), b, 0, 1.55, 0, { s: [0.8, 0.84, 1.35] }); put(g, G.ball(0.2, 10), l, 0, 1.85, -1.08); neck.position.set(0, 1.85, 0.75); g.add(neck); put(neck, G.cyl(0.3, 0.45, 1.2, 14), l, 0, 0.45, 0.25, { r: [0.5, 0, 0] }); head.position.set(0, 1, 0.55); neck.add(head);
  put(head, G.ball(0.42, 20), b, 0, 0, 0, { s: [0.86, 0.9, 1.2] }); put(head, G.ball(0.27, 16), l, 0, -0.12, 0.42); const nose = put(head, G.ball(0.1, 12), '#4A3426', 0, -0.04, 0.68);
  for (const k of [-1, 1]) {
    eyes.push(put(head, G.ball(0.075, 12), eyeM, k * 0.29, 0.11, 0.3)); put(head, G.ball(0.024, 6), new THREE.MeshBasicMaterial({ color: '#fff' }), k * 0.31, 0.145, 0.355); put(head, G.cone(0.14, 0.42, 10), b, k * 0.44, 0.2, -0.16, { r: [0, 0, -k * 1.2] });
    const h = new THREE.Group(); h.position.set(k * 0.17, 0.3, -0.12); h.rotation.set(-0.25, 0, -k * 0.42); head.add(h); put(h, G.cyl(0.055, 0.085, 1.25, 8), a, 0, 0.62, 0); const t = new THREE.Group(); t.position.set(0, 1.2, 0); t.rotation.set(0.35, 0, k * 0.55); h.add(t); put(t, G.cyl(0.035, 0.056, 0.95, 8), a, 0, 0.44, 0);
    for (const [y, r, n] of [[0.3, 1.15, 0.5], [0.75, 0.95, 0.55], [1.15, -0.7, 0.45]]) { const p = new THREE.Group(); p.position.set(0, y, 0); p.rotation.set(r, 0, -k * 0.2); h.add(p); put(p, G.cyl(0.03, 0.05, n, 7), a, 0, n / 2, 0); }
    for (const j of [-1, 1]) { const L = [put(g, G.cyl(0.14, 0.1, 1.15, 10), l, k * 0.36, 0.72, j * 0.66), put(g, G.cyl(0.13, 0.17, 0.22, 10), '#4A3426', k * 0.36, 0.11, j * 0.66)]; if (k < 0 && j > 0) leg.push(...L); }
  }
  put(g, G.box(1.36, 0.1, 1.25), '#D9503C', 0, 2.2, -0.1); put(g, G.box(1.4, 0.06, 0.16), '#F2C14E', 0, 2.24, 0.4); put(neck, new THREE.TorusGeometry(0.44, 0.09, 10, 24), '#D9503C', 0, 0.22, 0.12, { r: [1.2, 0, 0] }); put(neck, G.ball(0.13, 12), glow('#F2C14E', '#C98A2E', 0.3), 0, -0.02, 0.56);
  g.scale.setScalar(s); Object.assign(g.userData, { neck, head, nose, eyes, eyeM, leg }); return g;
}
// 순록의 한 곳을 눌렀을 때: 뿔 흔들기 · 코에서 하얀 김 · 발 구르기 · 눈 깜빡이며 빛깔 바꾸기
export function deerReact(S, g) {
  const N = 14, puff = Array.from({ length: N }, () => { const p = put(S, G.ball(0.1, 8), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0 }), 0, 0, 0, { cast: false }); p.visible = false; return Object.assign(p, { v: new THREE.Vector3(), t: 9 }); }), base = g.userData.leg.map((m) => m.position.y), dark = C('#2E1E14'), gold = C('#F2B632'), blue = C('#3E8FD6'); let name = '', t = 9, next = 0, i = 0;
  const at = (o, y = 0) => o.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, y, 0)), blow = (p, v) => { const q = puff[i++ % N]; q.position.copy(p); q.v.copy(v); q.t = 0; q.visible = true; };
  return {
    at: (n) => { const u = g.userData; g.updateMatrixWorld(true); return n === '뿔' ? [at(u.head, 1.25), 6.2] : n === '코' ? [at(u.nose), 3.7] : n === '발굽' ? [at(u.leg[1], 0.1), 4.2] : [at(u.eyes[0]), 3.1]; },
    go: (n) => { name = n; t = 0; next = 0; },
    tick(dt, T) {
      t += dt; const u = g.userData, on = t < 3.2 ? Math.min(1, t * 5, (3.2 - t) * 3) : 0, is = (n) => (name === n ? on : 0);
      u.head.rotation.z = Math.sin(t * 9) * 0.24 * is('뿔'); u.nose.scale.setScalar(1 + (0.35 + Math.sin(t * 10) * 0.25) * is('코')); if (on && (name === '코' || name === '눈' || name === '발굽')) { u.head.rotation.y *= 1 - on; u.neck.rotation.x *= 1 - on; }
      const step = Math.max(0, Math.sin(t * 7)) * 0.42 * is('발굽'); u.leg.forEach((m, k) => { m.position.y = base[k] + step; });
      const wink = is('눈') && t % 1.05 < 0.16 ? 0.12 : 1; u.eyes.forEach((e) => e.scale.set(1 + is('눈') * 0.35, wink * (1 + is('눈') * 0.35), 1 + is('눈') * 0.35)); u.eyeM.color.copy(dark).lerp(t < 1.6 ? gold : blue, is('눈')); u.eyeM.emissive.copy(u.eyeM.color).multiplyScalar(0.35 * is('눈'));
      if (on && t > next) { if (name === '코') { next = t + 0.16; const f = new THREE.Vector3(0, -0.05, 1).transformDirection(g.matrixWorld); blow(at(u.nose), f.multiplyScalar(0.9).add(new THREE.Vector3((rn(i) - 0.5) * 0.3, 0.25, 0))); } if (name === '발굽') { next = t + 0.9; for (let k = 0; k < 5; k++) blow(at(u.leg[1], -0.05), new THREE.Vector3((rn(i) - 0.5) * 1.6, 0.8, (rn(i + 40) - 0.2) * 1.2)); } }
      for (const p of puff) { if (p.t > 1.2) { p.visible = false; continue; } p.t += dt; p.position.addScaledVector(p.v, dt); p.v.multiplyScalar(1 - dt * 1.4); p.scale.setScalar(0.7 + p.t * 1.9); p.material.opacity = Math.max(0, 0.85 - p.t * 0.75); }
    },
  };
}
// 순록 움직임: eat 1이면 고개를 내려 먹어요
export function deerAct(g, T, eat = 0) { const u = g.userData; u.neck.rotation.x = Math.sin(T * 0.9) * 0.04 + eat * 1.15; u.head.rotation.x = -eat * 0.25 + (eat ? Math.sin(T * 9) * 0.09 * eat : 0); u.head.rotation.y = Math.sin(T * 0.55) * 0.22 * (1 - eat); }
export function lamp(g, x, z) {
  const glass = mat('#8FA39C', { emissive: '#FFC34D', emissiveIntensity: 0 }), t = new THREE.Group(); t.position.set(x, 0, z); g.add(t); put(t, G.cyl(0.08, 0.12, 3.2, 8), '#4A3426', 0, 1.6, 0); put(t, G.cyl(0.3, 0.36, 0.25, 10), '#F7F6F0', 0, 0.1, 0); put(t, G.box(0.56, 0.7, 0.56), glass, 0, 3.45, 0); put(t, G.cone(0.6, 0.42, 4), '#4A3426', 0, 4, 0, { r: [0, 0.78, 0] }); put(t, G.cone(0.5, 0.2, 4), '#F7F6F0', 0, 4.18, 0, { r: [0, 0.78, 0] });
  const pool = put(t, new THREE.CircleGeometry(2.3, 28), new THREE.MeshBasicMaterial({ color: '#FFD98A', transparent: true, opacity: 0, depthWrite: false }), 0, 0.05, 0, { r: [-Math.PI / 2, 0, 0], cast: false }); let on = 0, to = 0;
  t.userData = { set(v, now) { to = v ? 1 : 0; if (now) on = to; }, tick(dt) { on += (to - on) * Math.min(1, dt * 2.5); glass.emissiveIntensity = on * 1.5; glass.color.set('#8FA39C').lerp(C('#FFE9B8'), on); pool.material.opacity = on * 0.26; } }; return t;
}
export function forest(g, list, green = '#2F7258') {   // [x, z, 크기, 땅 높이] 한꺼번에 그려서 가벼워요
  many(g, G.cyl(0.22, 0.3, 1.2, 7), '#6D4A36', list, ([x, z, s, y = 0], _, d) => { d.position.set(x, y + 0.5 * s, z); d.scale.setScalar(s); }); const L = list.flatMap((p, i) => [0, 1, 2].map((k) => [p, k, i])), at = ([[x, z, s, y = 0], k, i], d, up, r) => { d.position.set(x, y + (1.55 + k * 0.95 + up) * s, z); d.scale.setScalar(s * r); d.rotation.y = i; };
  many(g, G.cone(1, 1, 8), mat(green, { flatShading: true }), L, (p, _, d) => { at(p, d, 0, 1); const r = 1.35 - p[1] * 0.34; d.scale.set(p[0][2] * r, p[0][2] * 1.5, p[0][2] * r); }); many(g, G.cone(1, 1, 8), mat('#F7F6F0', { flatShading: true, roughness: 1 }), L, (p, _, d) => { at(p, d, 0.42, 1); const r = 0.8 - p[1] * 0.2; d.scale.set(p[0][2] * r, p[0][2] * 0.8, p[0][2] * r); });
}
export function garland(g, a, b, n = 15) { many(g, G.ball(0.12, 8), glow('#FFE3A0', '#FFC34D', 1.4), Array.from({ length: n }, (_, i) => i / (n - 1)), (t, _, d) => d.position.set(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * 1.1, a[2] + (b[2] - a[2]) * t)).castShadow = false; }
export function mailbox() { const g = new THREE.Group(), r = '#D9503C'; put(g, G.box(0.34, 1, 0.34), '#4A3426', 0, 0.5, 0); put(g, G.box(1.15, 1.2, 1), r, 0, 1.55, 0); put(g, G.cyl(0.575, 0.575, 1, 24, 1), r, 0, 2.15, 0, { r: [Math.PI / 2, 0, 0] }); put(g, G.box(0.8, 0.12, 0.06), '#4A2A20', 0, 1.95, 0.51); put(g, G.box(0.7, 0.46, 0.05), '#FFF8EC', 0, 1.4, 0.51); put(g, G.cyl(0.6, 0.6, 1.02, 24, 1), '#F7F6F0', 0, 2.3, 0, { r: [Math.PI / 2, 0, 0], s: [1, 1, 0.8] }); return g; }
export function letter() { const g = new THREE.Group(); put(g, G.box(0.72, 0.48, 0.04), '#FFFDF6', 0, 0, 0); const s = new THREE.Shape(); s.moveTo(-0.36, 0.24); s.lineTo(0, -0.04); s.lineTo(0.36, 0.24); put(g, new THREE.ShapeGeometry(s), '#EADBC0', 0, 0, 0.025); put(g, G.ball(0.07, 10), '#D9503C', 0, -0.03, 0.03); return g; }
export function lookout() {   // 나무 전망대
  const g = new THREE.Group(), w = '#8A5A3B'; for (const a of [-1, 1]) for (const b of [-1, 1]) put(g, G.cyl(0.2, 0.28, 6, 8), w, a * 2, 3, b * 1.7); put(g, G.box(5.4, 0.3, 4.6), '#A9764A', 0, 5.6, 0); put(g, G.box(5.5, 0.2, 4.7), '#F7F6F0', 0, 5.8, 0);
  for (const [x, z, a, n] of [[-1.75, 2.2, 0, 1.7], [1.75, 2.2, 0, 1.7], [0, -2.2, 0, 5.2], [-2.6, 0, 1.5708, 4.4], [2.6, 0, 1.5708, 4.4]]) { put(g, G.box(n, 0.13, 0.13), w, x, 6.9, z, { r: [0, a, 0] }); put(g, G.box(n, 0.13, 0.13), w, x, 6.4, z, { r: [0, a, 0] }); } for (const a of [-1, 1]) for (const b of [-1, 1]) put(g, G.box(0.2, 1.4, 0.2), w, a * 2.6, 6.4, b * 2.2);
  const n = 13; many(g, G.box(1.5, 0.14, 0.5), '#A9764A', Array.from({ length: n }, (_, i) => i), (i, _, d) => d.position.set(0, 0.25 + i * 0.43, 6.6 - i * 0.36)); for (const k of [-1, 1]) put(g, G.box(0.12, 6.9, 0.24), w, k * 0.8, 2.75, 4.4, { r: [-0.69, 0, 0] });
  const t = new THREE.Group(); t.position.set(1.3, 7.3, 1.2); t.rotation.x = -0.7; put(t, G.cyl(0.18, 0.28, 1.5, 14), '#D9503C', 0, 0, 0, { r: [Math.PI / 2, 0, 0] }); g.add(t); put(g, G.cyl(0.07, 0.1, 1.5, 8), '#4A3426', 1.3, 6.6, 1.2); return g;
}
const SKY = { green: ['#73FA9E', '#4FC9A4'], red: ['#FF8A78', '#F05E6A'], blue: ['#7FC4FF', '#5B8FF0'] };
export function aurora(S, z = -170) {
  const u = { t: { value: 0 }, k: { value: 1 }, a: { value: C(SKY.green[0]) }, b: { value: C('#F28C9E') } }, to = { a: C(SKY.green[0]), b: C('#F28C9E') }; let party = 0;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, uniforms: u, vertexShader: 'uniform float t; varying vec2 v; void main(){ v=uv; vec3 p=position; p.z+=sin(p.x*.04+t*.25)*20.; p.y+=sin(p.x*.022+t*.18)*9.; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }', fragmentShader: 'uniform float t; uniform float k; uniform vec3 a; uniform vec3 b; varying vec2 v; void main(){ float q=smoothstep(0.,.12,v.y)*pow(1.-v.y,1.5); q*=.65+.35*sin(v.x*90.+t*.8*k+sin(v.x*23.-t*.5)*4.); q*=smoothstep(0.,.1,v.x)*smoothstep(1.,.9,v.x); gl_FragColor=vec4(mix(a,b,v.y),q*.72); }' });
  for (const [x, y, dz, h] of [[0, 16, 20, 50], [24, 32, 0, 46], [-20, 48, -8, 44]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(290, h, 90, 1), m); p.position.set(x, y + h / 2, z + dz); p.frustumCulled = false; S.add(p); }
  const L = Array.from({ length: 90 }, (_, i) => i); many(S, G.rock(0.32), new THREE.MeshBasicMaterial({ color: '#FFF6DC', fog: false }), L, (i, _, d) => d.position.set((rn(i) - 0.5) * 380, 30 + rn(i + 77) * 105, z - 25)).castShadow = false;
  return { color(c) { const s = SKY[c] || SKY.green; to.a.set(s[0]); to.b.set(c === 'green' ? '#F28C9E' : s[1]); }, dance() { party = 3; }, tick(dt, T) { party = Math.max(0, party - dt); u.t.value += dt * (party ? 7 : 1); u.k.value = 1; u.a.value.lerp(to.a, Math.min(1, dt * 2.5)); u.b.value.lerp(to.b, Math.min(1, dt * 2.5)); } };
}
export function snowfall(S, n = 260) {   // 그림 카드가 움직이는 눈
  const p = new Float32Array(n * 3); for (let i = 0; i < n; i++) p.set([(rn(i) - 0.5) * 34, rn(i + 31) * 15, (rn(i + 62) - 0.5) * 34], i * 3); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const u = { t: { value: 0 }, s: { value: 90 } };
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: 'uniform float t; uniform float s; void main(){ vec3 p=position; p.y=mod(p.y-t*(1.+fract(p.x*7.)*.7),15.); p.x+=sin(t*.8+p.z)*.5; vec4 q=modelViewMatrix*vec4(p,1.); gl_PointSize=clamp(s/-q.z,2.,16.); gl_Position=projectionMatrix*q; }', fragmentShader: 'void main(){ float d=length(gl_PointCoord-.5); if(d>.5) discard; gl_FragColor=vec4(1.,1.,1.,smoothstep(.5,.25,d)*.9); }' });
  const o = new THREE.Points(g, m); o.frustumCulled = false; S.add(o); return { o, tick(T) { u.t.value = T; u.s.value = innerHeight * 0.12 * Math.min(2, devicePixelRatio || 1); } };
}
export function bigTree(S) {   // 마을 한가운데 큰 트리: 구슬이 반짝이고 별이 돌아요
  const g = new THREE.Group(), L = [[4.6, 4.2, 3.4], [3.8, 3.8, 5.7], [3, 3.4, 7.9], [2.1, 3, 10], [1.25, 2.4, 11.9]], cols = ['#FFD36B', '#F0765F', '#FFF3DC', '#8FD08A']; put(g, G.cyl(0.75, 1, 2.4, 12), '#6D4A36', 0, 1.2, 0); put(g, G.cyl(4, 4.2, 0.5, 28), '#D9503C', 0, 0.25, 0); put(g, G.cyl(3.7, 3.7, 0.2, 28), '#F7F6F0', 0, 0.55, 0);
  for (const [r, h, y] of L) { put(g, G.cone(r, h, 18), mat('#2F7258', { flatShading: true }), 0, y, 0); put(g, G.cone(r * 0.5, h * 0.5, 18), mat('#F7F6F0', { flatShading: true }), 0, y + h * 0.265, 0, { cast: false }); }
  const N = L.flatMap(([r, h, y], k) => Array.from({ length: 15 - k * 2 }, (_, i) => { const a = i / (15 - k * 2) * 6.2832 + k; return [Math.sin(a) * r * 0.97, y - h / 2 + 0.12, Math.cos(a) * r * 0.97]; })), m = [0, 1].map((k) => mat('#fff', { emissive: '#FFB95E', emissiveIntensity: 0.5 })); m.forEach((q, k) => { many(g, G.ball(0.24, 10), q, N.filter((_, i) => i % 2 === k), ([x, y, z], _, d) => d.position.set(x, y, z), cols).castShadow = false; });
  const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.2832, r = i % 2 ? 0.5 : 1.15; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } s.closePath(); const st = put(g, new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2 }), glow('#FFE08A', '#FFC34D', 0.9), 0, 13.9, 0);
  const box = [['#D9503C', '#F2C14E'], ['#3F9A6A', '#FFF3DC'], ['#F2B632', '#D9503C'], ['#E88CA0', '#FFF3DC'], ['#E8803E', '#FFF3DC']]; box.forEach(([a, b], i) => { const t = i * 1.257 + 0.4, w = 0.9 + rn(i) * 0.4, q = new THREE.Group(); q.position.set(Math.sin(t) * 3.1, 0.6, Math.cos(t) * 3.1); q.rotation.y = t; put(q, G.box(w, w, w), a, 0, w / 2, 0); put(q, G.box(w + 0.03, w + 0.03, 0.2), b, 0, w / 2, 0); put(q, G.box(0.2, w + 0.03, w + 0.03), b, 0, w / 2, 0); g.add(q); });
  S.add(g); return { tick(T) { st.rotation.y = T * 0.8; m.forEach((q, k) => { q.emissiveIntensity = 0.5 + Math.sin(T * 2.4 + k * 3.14) * 0.4; }); } };
}
export function sleigh(S) {   // 하늘을 한 바퀴 도는 순록 썰매
  const g = new THREE.Group(), a = deer(0.9), c = new THREE.Group(); a.position.set(0, 0, 3.4); g.add(a); put(c, G.box(1.7, 0.75, 2.6), '#D9503C', 0, 0.9, 0); put(c, G.box(1.8, 1.1, 0.25), '#D9503C', 0, 1.5, -1.25); put(c, G.box(1.8, 0.14, 2.7), '#F2C14E', 0, 1.3, 0); for (const k of [-1, 1]) { put(c, G.box(0.14, 0.14, 3.3), '#F2C14E', k * 0.75, 0.2, 0.2); put(c, G.box(0.05, 0.05, 3), '#4A3426', k * 0.4, 1.6, 2.2); } put(c, G.ball(0.95, 14), '#8A5A3B', 0, 1.7, -0.4); c.position.z = -1; g.add(c); g.traverse((o) => { o.castShadow = false; }); S.add(g);
  return { tick(T) { const t = T * 0.16; g.position.set(Math.sin(t) * 37, 19 + Math.sin(T * 0.7) * 1.6, Math.cos(t) * 37); g.rotation.set(-Math.cos(T * 0.7) * 0.06, t + Math.PI / 2, 0.16, 'YXZ'); a.userData.leg.forEach((m, i) => { m.position.z = 0.66 + Math.sin(T * 9 + i) * 0.12; }); } };
}
