// 입체 개념 영상 무대 도구: 글자 · 블록 · 표지판 · 기차 · 바깥 풍경 · 아이들 · 반짝이 · 카메라
import * as THREE from '../../../../games/entry-playground/vendor/three/three.module.min.js';
import { makeKid } from './kid.js';
export { THREE };
export const COL = { R: 0xE0573F, G: 0x3E9B5F, Y: 0xF2B33D, K: 0x4A3426, W: 0xFFF8EC, P: 0xF2A033 };
export const cl = (v) => Math.max(0, Math.min(1, v));
export const sm = (t, at, d = 0.6) => { const v = cl((t - at) / d); return v * v * (3 - 2 * v); };
export const mix = (a, b, v) => a + (b - a) * v;
export const pop = (t, at, d = 0.55) => { const v = cl((t - at) / d); return v <= 0 ? 0 : v >= 1 ? 1 : 1 + 2.7 * (v - 1) ** 3 + 1.7 * (v - 1) ** 2; };   // 톡 튀어나오기
export const drop = (t, at, h = 5, d = 0.75) => { const v = cl((t - at) / d); if (v < 0.55) return h * (1 - (v / 0.55) ** 2); if (v < 0.82) return h * 0.09 * (1 - ((v - 0.685) / 0.135) ** 2); return h * 0.02 * (1 - ((v - 0.91) / 0.09) ** 2); };  // 떨어져 통통
export const show = (o, k) => { o.visible = k > 0.001; o.scale.setScalar(Math.max(k, 0.001) * (o.userData.s || 1)); };
export const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, metalness: 0, ...o });
export const mesh = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };

const G = await (await fetch(new URL('./glyphs.json', import.meta.url))).json(), cache = {};
function glyph(c) {
  if (cache[c]) return cache[c];
  const bar = (x, y, w, h, rot = 0) => { const s = new THREE.Shape(), C = Math.cos(rot), S = Math.sin(rot); [[-w, -h], [w, -h], [w, h], [-w, h]].forEach(([a, b], i) => s[i ? 'lineTo' : 'moveTo'](x + (a * C - b * S) / 2, y + (a * S + b * C) / 2)); return s; };
  const dot = (x, y, r) => { const s = new THREE.Shape(); s.absarc(x, y, r, 0, Math.PI * 2); return s; };
  const ring = (P, H) => { const s = new THREE.Shape(P.map((q) => new THREE.Vector2(...q))); s.holes.push(new THREE.Path(H.map((q) => new THREE.Vector2(...q)))); return s; }, circ = (x, y, r) => [...Array(28)].map((_, i) => [x + Math.cos(i * Math.PI / 14) * r, y + Math.sin(i * Math.PI / 14) * r]), sq = (x, y, r) => [[x - r, y - r], [x + r, y - r], [x + r, y + r], [x - r, y + r]];
  const own = { '±': [0.62, [bar(0.31, 0.47, 0.44, 0.11), bar(0.31, 0.47, 0.11, 0.44), bar(0.31, 0.08, 0.44, 0.11)]], 'π': [0.72, [bar(0.36, 0.5, 0.62, 0.12), bar(0.22, 0.24, 0.12, 0.5, -0.08), bar(0.5, 0.24, 0.12, 0.5, 0.05)]], '●': [0.86, [new THREE.Shape(circ(0.43, 0.36, 0.38).map((q) => new THREE.Vector2(...q)))]], '°': [0.34, [ring(circ(0.17, 0.66, 0.13), circ(0.17, 0.66, 0.07))]], '□': [0.9, [ring(sq(0.45, 0.36, 0.38), sq(0.45, 0.36, 0.29))]], '○': [0.9, [ring(circ(0.45, 0.36, 0.38), circ(0.45, 0.36, 0.29))]], '△': [0.95, [ring([[0.03, 0], [0.92, 0], [0.475, 0.78]], [[0.19, 0.09], [0.76, 0.09], [0.475, 0.6]])]], '|': [0.24, [bar(0.12, 0.36, 0.08, 0.95)]], '−': [0.62, [bar(0.31, 0.36, 0.44, 0.11)]], '×': [0.62, [bar(0.31, 0.36, 0.5, 0.11, 0.785), bar(0.31, 0.36, 0.5, 0.11, -0.785)]], '÷': [0.66, [bar(0.33, 0.36, 0.48, 0.1), dot(0.33, 0.58, 0.075), dot(0.33, 0.14, 0.075)]], '≠': [0.62, [bar(0.31, 0.47, 0.44, 0.1), bar(0.31, 0.25, 0.44, 0.1), bar(0.31, 0.36, 0.62, 0.09, 1.1)]], '≤': [0.62, [bar(0.31, 0.56, 0.44, 0.1, 0.4), bar(0.31, 0.4, 0.44, 0.1, -0.4), bar(0.31, 0.13, 0.44, 0.1)]], '≥': [0.62, [bar(0.31, 0.56, 0.44, 0.1, -0.4), bar(0.31, 0.4, 0.44, 0.1, 0.4), bar(0.31, 0.13, 0.44, 0.1)]], '…': [0.8, [dot(0.15, 0.08, 0.065), dot(0.4, 0.08, 0.065), dot(0.65, 0.08, 0.065)]] }[c];
  let w, shapes;
  if (own) [w, shapes] = own; else {
    const p = new THREE.ShapePath(); w = G[c][0];
    for (const [op, ...a] of G[c][1]) op === 'm' ? p.moveTo(...a) : op === 'l' ? p.lineTo(...a) : op === 'q' ? p.quadraticCurveTo(...a) : p.bezierCurveTo(...a);
    shapes = p.toShapes(false);
  }
  const geo = new THREE.ExtrudeGeometry(shapes, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.022, bevelSegments: 3, curveSegments: 10 }); geo.translate(-w / 2, -0.36, -0.08);
  return (cache[c] = { w, geo });
}
// 붙어 보이는 글자 사이: cm, km 와 대분수의 자연수 뒤
const snug = (a, b) => ((a === 'c' || a === 'k') && b === 'm' ? 0.07 : b === '{' && /\d/.test(a) ? 0.13 : b === '^' && a === 'm' ? 0.05 : 0);
// 입체 글자줄: userData.ch = 글자마다의 조각. 가운데 맞춤(left: 왼쪽 맞춤)
export function text(str, size = 1, color = COL.K, o = {}) {
  const g = new THREE.Group(); g.userData.ch = []; let x = 0; const m = mat(color, { roughness: 0.35 });
  let pv = ''; for (const c of str) { if (c === ' ') { x += 0.26; pv = c; continue; } x += snug(pv, c); pv = c; const q = glyph(c), k = mesh(q.geo, m, x + q.w / 2, 0, 0); g.add(k); g.userData.ch.push(k); x += q.w; }
  if (!o.left) g.children.forEach((k) => { k.position.x -= x / 2; });
  const out = new THREE.Group(); g.scale.setScalar(size); out.add(g); out.userData.ch = g.userData.ch; out.userData.w = x * size; return out;
}
export function frac(a, b, size = 1, color = COL.K) {
  const g = new THREE.Group(), t = text(a, size, color), u = text(b, size, color), w = Math.max(t.userData.w, u.userData.w) + 0.2 * size;
  t.position.y = 0.56 * size; u.position.y = -0.56 * size; g.add(t, u, mesh(rbox(w, 0.1 * size, 0.2 * size, 0.04 * size), mat(color))); g.userData.w = w; return g;
}
// 식 한 줄: '^2' 위첨자, '^{2+3}' 여러 글자, '[R|…]' 색(R G Y K W) — userData.part[i] = [ ] 로 묶은 조각
export function rich(str, size = 1, color = COL.K) {
  const g = new THREE.Group(), out = new THREE.Group(), part = []; let x = 0;
  // √{…} 근호, {a/b} 한 줄 안의 분수도 돼요 (서로 겹쳐 써도 됨)
  const shut = (t, i) => { let d = 0; for (let k = i; k < t.length; k++) { if (t[k] === '{') d++; else if (t[k] === '}' && !--d) return k; } throw new Error('괄호 짝: ' + t); };
  const lay = (t, m, box, x, y, z) => { for (let i = 0; i < t.length; i++) { const c = t[i];
    if (c === ' ') { x += 0.26 * z; continue; } if (i) x += snug(t[i - 1], c) * z;
    if (c === '^') { let e = t[i + 1]; if (e === '{') { const k = shut(t, i + 1); e = t.slice(i + 2, k); i = k; } else i++; x = lay(e, m, box, x, y + 0.46 * z, z * 0.62); continue; }
    if (c === '√' && t[i + 1] === '{') { const k = shut(t, i + 1), b = new THREE.Group(), w = lay(t.slice(i + 2, k), m, b, 0, 0, 1), h = /[{^]/.test(t.slice(i + 2, k)) ? 0.72 : 0.52, s = new THREE.Shape(); [[0, 0.02], [0.13, 0.09], [0.24, -0.26], [0.44, h], [w + 0.56, h], [w + 0.56, h + 0.09], [0.36, h + 0.09], [0.23, -0.02], [0.17, 0.2], [-0.02, 0.1]].forEach(([a, q], n) => s[n ? 'lineTo' : 'moveTo'](a, q)); b.children.forEach((q) => { q.position.x += 0.5; }); b.add(mesh(new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.015, bevelSegments: 2 }), m, 0, 0, -0.06)); b.scale.setScalar(z); b.position.set(x, y, 0); box.add(b); x += (w + 0.64) * z; i = k; continue; }
    if (c === '{') { const k = shut(t, i), q = t.slice(i + 1, k); let d = 0, n = -1; for (let j = 0; j < q.length; j++) { if (q[j] === '{') d++; else if (q[j] === '}') d--; else if (q[j] === '/' && !d) { n = j; break; } } const A = new THREE.Group(), B = new THREE.Group(), wa = lay(q.slice(0, n), m, A, 0, 0, 1), wb = lay(q.slice(n + 1), m, B, 0, 0, 1), s = 0.78 * z, w = (Math.max(wa, wb) + 0.16) * s, ua = /√/.test(q.slice(n + 1)) ? 0.1 : 0; A.scale.setScalar(s); B.scale.setScalar(s); A.position.set(x + (w - wa * s) / 2, y + 0.47 * z, 0); B.position.set(x + (w - wb * s) / 2, y - (0.47 + ua) * z, 0); box.add(A, B, mesh(rbox(w, 0.085 * z, 0.16 * z, 0.035 * z), m, x + w / 2, y, 0)); x += w + 0.06 * z; i = k; continue; }
    const g1 = glyph(c), o = mesh(g1.geo, m, x + g1.w * z / 2, y, 0); o.scale.setScalar(z); box.add(o); x += g1.w * z; } return x; };
  const run = (t, col, box) => { x = lay(t, mat(col, { roughness: 0.35 }), box, x, 0, 1); };
  let pv = ''; for (const z of str.split(/(\[[A-Z]\|[^\]]*\])/)) if (z) { const q = z[0] === '[' && z[2] === '|' ? z.slice(3, -1) : z; x += snug(pv, q[0]); pv = q.at(-1); const b = new THREE.Group(); g.add(b); if (z[0] === '[' && z[2] === '|') { run(z.slice(3, -1), COL[z[1]], b); part.push(b); } else run(z, color, b); }
  g.children.forEach((b) => { b.position.x -= x / 2; }); g.scale.setScalar(size); out.add(g); out.userData.w = x * size; out.userData.part = part; return out;
}
// 글자 뒤에 크림색 판을 대요(나무에 묻히지 않게)
export const plate = (o, h = 1.3) => { const w = (o.userData.w || 1.5) + 0.6; o.add(mesh(rbox(w + 0.14, h + 0.14, 0.12, 0.2), mat(COL.K), 0, 0.02, -0.34), mesh(rbox(w, h, 0.14, 0.18), mat(COL.W), 0, 0.02, -0.28)); return o; };
// 순서대로 톡톡 나타나는 것들: [[물건, 나올 때, 사라질 때], …]
export const cue = (t, L) => L.forEach(([o, a, z = 1e9]) => show(o, pop(t, a) * (1 - sm(t, z, 0.35))));
// 마지막 정리 장면: signs = [[글, 색, 높이], …셋] — 셋째 다음 문장(b[3])에서 색종이
export function finale(seed, signs) {
  const S = world({ seed, top: '#9ED8EE', bottom: '#FFE9B8' }), bs = signs.map(([s, c], i) => { const x = (i - 1) * 3.95, h = i === 1 ? 1.25 : 1; const p = mesh(rbox(3.5, h, 2.2, 0.16), mat([0xF2B33D, 0xF7D58A, 0xF2B33D][i]), x, h / 2 - 0.05, -0.6), g = sign(s, { w: 3.6, h: 1.6, bg: '#FFF8EC', fg: c, edge: new THREE.Color(c).getHex() }); S.add(p, g); const k = kid((seed + i) % 4); k.userData.y = h - 0.05; k.position.set(x, h, -0.6); S.add(k); return { g, k, x, h }; });
  const cf = confetti(120); S.add(cf);
  return { S, draw(t, b, D, cam) {
    bs.forEach(({ g, k, x, h }, i) => { g.position.set(x, h + 4.2, -0.7); show(g, pop(t, b[i] + 0.25)); g.rotation.z = Math.sin(t * 1.6 + i) * 0.02; act(k, t, t > b[3] ? 'cheer' : t > b[i] && t < (b[i + 1] || 1e9) ? 'talk' : 'idle'); }); cf.userData.run(t, t > b[3] ? 1 : 0);
    camPath(cam, t, [[0, -4.4, 3.8, 10, -4.4, 3.5, 0], [b[1] - 0.3, -4.1, 3.8, 10, -4.3, 3.5, 0], [b[1] + 0.9, 0, 3.9, 10, 0, 3.6, 0], [b[2] - 0.3, 0.2, 3.9, 10, 0.1, 3.6, 0], [b[2] + 0.9, 3.2, 3.8, 10, 3.3, 3.5, 0], [b[3] - 0.3, 3.0, 3.8, 10, 3.2, 3.5, 0], [b[3] + 1, 0, 3.5, 12.6, 0, 3.2, 0], [D, 0, 3.5, 12.2, 0, 3.2, 0]], S);
  } };
}
export function rbox(w, h, d, r = 0.12) {
  const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r, b = Math.min(r * 0.7, d * 0.3);
  s.absarc(x, y, r - b, 0, Math.PI / 2); s.absarc(-x, y, r - b, Math.PI / 2, Math.PI); s.absarc(-x, -y, r - b, Math.PI, Math.PI * 1.5); s.absarc(x, -y, r - b, Math.PI * 1.5, Math.PI * 2);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - b * 2, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 4, curveSegments: 6 }); g.translate(0, 0, -d / 2 + b); return g;
}
// 숫자 블록(장난감 나무 블록)
export function block(ch, color = COL.Y, size = 1, tc = 0xffffff) {
  const g = new THREE.Group(); g.add(mesh(rbox(size, size, size * 0.8, size * 0.16), mat(color, { roughness: 0.4 })));
  const t = text(ch, size * 0.92, tc); t.position.z = size * 0.4; g.add(t); return g;
}
// 한글 표지판(캔버스 글씨)
export function sign(str, { w = 3, h = 0.9, bg = '#fff', fg = '#4A3426', edge = COL.K, size = 0, post = 0 } = {}) {
  const lines = str.split('\n'), cv = document.createElement('canvas'), P = 256; cv.width = w * P; cv.height = h * P; const c = cv.getContext('2d');
  c.fillStyle = bg; c.fillRect(0, 0, cv.width, cv.height); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle';
  let f = size ? size * P : (h * P * 0.66) / lines.length; const set = () => { c.font = `${f}px Jua`; }; set(); while (Math.max(...lines.map((l) => c.measureText(l).width)) > cv.width * 0.9) { f *= 0.95; set(); }
  lines.forEach((l, i) => c.fillText(l, cv.width / 2, cv.height / 2 + (i - (lines.length - 1) / 2) * f * 1.25 + f * 0.05));
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const g = new THREE.Group(); g.add(mesh(rbox(w + 0.22, h + 0.22, 0.16, 0.14), mat(edge)));
  const p = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx }), 0, 0, 0.09); p.castShadow = false; g.add(p);
  if (post) for (const x of w > 1.6 ? [-w * 0.32, w * 0.32] : [0]) g.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, post, 12), mat(0x9A6B3E), x, -h / 2 - post / 2, -0.02));
  return g;
}
// 기차
function wheels(g, n, len) { const W = []; for (let i = 0; i < n; i++) for (const z of [-0.42, 0.42]) { const w = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.1, 20), mat(0x5B4636), (i / (n - 1) - 0.5) * len, 0.2, z); w.rotation.x = Math.PI / 2; const h = mesh(new THREE.BoxGeometry(0.3, 0.12, 0.05), mat(COL.Y)); w.add(h); g.add(w); W.push(w); } g.userData.wheels = W; }
export function car(ch, color) {
  const g = new THREE.Group(); g.add(mesh(rbox(1.22, 0.22, 0.9, 0.08), mat(0x7A5C46), 0, 0.38, 0)); wheels(g, 2, 0.7);
  const b = block(ch, color, 1.08); b.scale.z = 0.95; b.position.y = 1.04; g.add(b); const l = mesh(rbox(0.3, 0.09, 0.1, 0.03), mat(0x5B4636), 0.72, 0.36, 0); g.add(l); return g;
}
export function loco(color = COL.R) {
  const g = new THREE.Group(), m = mat(color, { roughness: 0.35 }), dk = mat(0x5B4636), y = mat(COL.Y, { roughness: 0.3, metalness: 0.2 });
  g.add(mesh(rbox(2, 0.24, 0.95, 0.08), dk, 0, 0.4, 0)); wheels(g, 3, 1.4);
  const boiler = mesh(new THREE.CapsuleGeometry(0.42, 0.8, 8, 24), m, -0.32, 0.95, 0); boiler.rotation.z = Math.PI / 2; g.add(boiler);
  for (const x of [-0.75, -0.3]) { const r = mesh(new THREE.TorusGeometry(0.425, 0.035, 8, 28), y, x, 0.95, 0); r.rotation.y = Math.PI / 2; g.add(r); }
  g.add(mesh(rbox(0.85, 1.15, 0.95, 0.1), m, 0.55, 1.08, 0), mesh(rbox(1.08, 0.14, 1.12, 0.06), y, 0.55, 1.72, 0));
  for (const z of [-0.48, 0.48]) g.add(mesh(rbox(0.46, 0.4, 0.03, 0.08), mat(0xFFF3D0, { emissive: 0xFFE9B0, emissiveIntensity: 0.4 }), 0.55, 1.28, z));
  g.add(mesh(new THREE.CylinderGeometry(0.16, 0.11, 0.42, 20), dk, -0.75, 1.48, 0), mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.12, 20), y, -0.75, 1.72, 0), mesh(new THREE.SphereGeometry(0.15, 18, 12), y, -0.22, 1.38, 0));
  const nose = mesh(new THREE.SphereGeometry(0.12, 16, 12), mat(0xFFF6D0, { emissive: 0xFFE9A0, emissiveIntensity: 0.8 }), -1.18, 1.0, 0); g.add(nose);
  // 연기
  g.userData.puff = [0, 1, 2, 3, 4].map(() => { const p = mesh(new THREE.SphereGeometry(0.22, 14, 10), mat(0xffffff, { transparent: true, opacity: 0.85, roughness: 1 })); p.castShadow = false; g.add(p); return p; }); return g;
}
export function chug(l, t, moving = 1) { l.userData.puff.forEach((p, i) => { const k = (t * 0.7 + i / 5) % 1; p.position.set(-0.75 + k * 1.4, 1.85 + k * 1.3, Math.sin(i * 9) * 0.15); p.scale.setScalar(0.4 + k * 1.3); p.material.opacity = 0.8 * (1 - k) * moving; }); }
export const roll = (g, x) => g.userData.wheels.forEach((w) => { w.rotation.y = x / 0.2; });
export function track(len, z = 0) {
  const g = new THREE.Group(); g.position.z = z; const bed = mesh(rbox(len, 0.12, 1.7, 0.05), mat(0xD9C3A0, { roughness: 1 }), 0, 0.0, 0); g.add(bed);
  const sl = new THREE.InstancedMesh(rbox(0.22, 0.08, 1.45, 0.02), mat(0x8A5F3C), Math.floor(len / 0.55)), M4 = new THREE.Matrix4(); for (let i = 0; i < sl.count; i++) sl.setMatrixAt(i, M4.makeTranslation(-len / 2 + i * 0.55, 0.07, 0)); sl.receiveShadow = true; g.add(sl);
  for (const r of [-0.42, 0.42]) g.add(mesh(new THREE.BoxGeometry(len, 0.08, 0.07), mat(0xB9A48E, { metalness: 0.5, roughness: 0.35 }), 0, 0.13, r)); return g;
}
// 바깥 풍경
export function world({ ground = 0x9CCB6B, top = '#8FD0EE', bottom = '#FFF3D6', trees = 1, seed = 1, sun = [5, 9, 7], area = 14 } = {}) {
  const S = new THREE.Scene(), cv = document.createElement('canvas'); cv.width = 8; cv.height = 512; const c = cv.getContext('2d'), gr = c.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, top); gr.addColorStop(0.62, bottom); gr.addColorStop(1, bottom); c.fillStyle = gr; c.fillRect(0, 0, 8, 512);
  const bg = new THREE.CanvasTexture(cv); bg.colorSpace = THREE.SRGBColorSpace; S.background = bg; S.fog = new THREE.Fog(bottom, 26, 75);
  S.add(new THREE.HemisphereLight(0xffffff, 0xF0D9B0, 1.9)); const s = new THREE.DirectionalLight(0xFFF0D8, 2); s.position.set(...sun); s.castShadow = true; s.shadow.mapSize.set(2048, 2048); Object.assign(s.shadow.camera, { left: -area, right: area, top: area, bottom: -area, far: 50 }); s.shadow.bias = -0.0005; s.shadow.normalBias = 0.03; S.add(s, s.target); S.userData.sun = s; S.userData.off = new THREE.Vector3(...sun);
  const gd = mesh(new THREE.CircleGeometry(90, 48), mat(ground, { roughness: 1 })); gd.rotation.x = -Math.PI / 2; gd.position.y = -0.06; gd.castShadow = false; S.add(gd);
  let q = seed * 97; const r = () => ((q = (q * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 9; i++) { const h = mesh(new THREE.SphereGeometry(1, 32, 18), mat([0x8CC261, 0xA9D47C, 0x7FB65A][i % 3], { roughness: 1 }), -44 + i * 11 + r() * 4, -1.5, -30 - r() * 14); h.scale.set(8 + r() * 5, 4 + r() * 4.5, 6); h.castShadow = false; S.add(h); }
  if (trees) for (let i = 0; i < 26; i++) { const t = new THREE.Group(), k = 0.8 + r() * 0.7; t.position.set((r() - 0.5) * 60, 0, -9 - r() * 15); t.add(mesh(new THREE.CylinderGeometry(0.16, 0.24, 1.3, 10), mat(0x9A6B3E), 0, 0.6, 0)); const g = mat([0x5DA653, 0x76B85C, 0x4E9A57][i % 3], { roughness: 0.9 }); for (const [x, y, z, s2] of [[0, 1.9, 0, 0.95], [-0.5, 1.55, 0.2, 0.66], [0.55, 1.6, 0.1, 0.7], [0.1, 2.5, 0, 0.62]]) t.add(mesh(new THREE.IcosahedronGeometry(s2, 3), g, x, y, z)); t.scale.setScalar(k); S.add(t); }
  const cw = mat(0xffffff, { roughness: 1, emissive: 0xffffff, emissiveIntensity: 0.25, fog: false }), cs = []; for (let i = 0; i < 7; i++) { const g = new THREE.Group(); for (const [x, y, s2] of [[0, 0, 1.3], [1.3, -0.15, 0.95], [-1.3, -0.2, 0.9], [0.5, 0.55, 0.9]]) { const m = mesh(new THREE.SphereGeometry(s2, 20, 14), cw, x, y, 0); m.castShadow = m.receiveShadow = false; g.add(m); } g.position.set(-36 + i * 12 + r() * 5, 11 + r() * 6, -36); S.add(g); cs.push(g); }
  S.userData.clouds = cs; return S;
}
// 아이들: act(k, t, 'idle' | 'talk' | 'cheer' | 'point')
export const kid = (i) => makeKid(i);
// 자세: idle · talk · cheer · point · look — 눈 깜빡임, 숨쉬기, 고개 갸웃은 늘 함께
export function act(k, t, how = 'idle') {
  const Z = 1.12, u = k.userData, p = t * 2 + u.i * 1.7, y0 = u.y || 0, bl = (t + u.i * 1.3) % 3.1 < 0.13, mood = how === 'cheer' ? 'cheer' : bl ? 'blink' : how === 'talk' && Math.sin(t * 17) + Math.sin(t * 11.3) > 0 ? 'talk' : 'smile'; if (u.now !== mood) { u.mood(mood); u.now = mood; }
  const br = Math.sin(p * 1.3) * 0.012; k.scale.set(Z * (1 - br * 0.6), Z * (1 + br), Z * (1 - br * 0.6)); k.position.y = y0;
  u.head.rotation.set(0, 0, Math.sin(p * 0.7) * 0.08); u.armL.rotation.set(Math.sin(p) * 0.12, 0, -0.42); u.armR.rotation.set(-Math.sin(p) * 0.12, 0, 0.42);
  if (how === 'cheer') { const j = Math.abs(Math.sin(t * 5 + u.i)), q = 0.09 * (1 - Math.min(1, j * 4)); k.position.y = y0 + j * 0.35; k.scale.set(Z * (1 + q * 0.6), Z * (1 - q), Z * (1 + q * 0.6)); u.armL.rotation.z = -2.2 - j * 0.3; u.armR.rotation.z = 2.2 + j * 0.3; }
  if (how === 'talk') { u.head.rotation.x = Math.sin(t * 5) * 0.05; u.armR.rotation.set(-0.95 + Math.sin(t * 6) * 0.25, 0, 0.3); u.armL.rotation.set(-0.55 - Math.sin(t * 5) * 0.2, 0, -0.3); }
  if (how === 'point') { u.armR.rotation.z = 2.0 + Math.sin(t * 6) * 0.1; }
  if (how === 'look') { u.head.rotation.x = -0.18; }
}
// 색종이 · 펑
export function confetti(n = 90, seed = 5) { const g = new THREE.Group(); let q = seed * 131; const r = () => ((q = (q * 16807) % 2147483647) / 2147483647); for (let i = 0; i < n; i++) { const m = mesh(new THREE.PlaneGeometry(0.16, 0.1), new THREE.MeshStandardMaterial({ color: [COL.R, COL.Y, COL.G, 0xF08AA0, 0xffffff][i % 5], side: THREE.DoubleSide })); m.userData = { x: (r() - 0.5) * 13, y: r() * 9, z: (r() - 0.5) * 6, s: 1.2 + r(), a: r() * 6 }; g.add(m); } g.userData.run = (t, on) => { g.visible = on > 0; g.children.forEach((m) => { const d = m.userData; m.position.set(d.x + Math.sin(t * 2 + d.a) * 0.3, 9 - ((d.y + t * d.s * 1.6) % 9), d.z); m.rotation.set(t * 3 + d.a, t * 2, d.a); }); }; return g; }
export function burst(n = 22, color = 0xFFF1C9) { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const m = mesh(new THREE.SphereGeometry(0.16, 12, 9), mat(i % 3 ? color : COL.Y, { transparent: true })); m.castShadow = false; m.userData.v = [Math.cos(i * 2.4) * (0.6 + (i % 5) * 0.2), Math.sin(i * 2.4) * (0.6 + (i % 4) * 0.2), ((i % 7) - 3) * 0.2]; g.add(m); } g.userData.run = (t, at) => { const v = cl((t - at) / 0.8), e = 1 - (1 - v) ** 3; g.visible = v > 0 && v < 1; g.children.forEach((m) => { m.position.set(...m.userData.v.map((a) => a * e * 1.5)); m.scale.setScalar((1 - v) * 1.3 + 0.01); m.material.opacity = 1 - v; }); }; return g; }
// 카메라 길: [[시각, x,y,z, 보는 x,y,z], …] 사이를 부드럽게
export function camPath(cam, t, K, S) {
  let i = 0; while (i + 1 < K.length && t >= K[i + 1][0]) i++; const a = K[i], b = K[i + 1] || a, v = b === a ? 0 : cl((t - a[0]) / (b[0] - a[0])), e = v * v * v * (v * (v * 6 - 15) + 10), q = a.map((x, j) => (j ? mix(x, b[j], e) : 0));
  cam.position.set(q[1] + Math.sin(t * 0.5) * 0.06, q[2] + Math.sin(t * 0.37) * 0.05, q[3]); cam.lookAt(q[4], q[5], q[6]);
  if (S && S.userData.sun) { const s = S.userData.sun; s.target.position.set(q[4], 0, q[6] - 1); s.position.copy(s.target.position).add(S.userData.off); S.userData.clouds.forEach((c, j) => { c.position.x += 0; c.position.y = c.userData.y ??= c.position.y; }); }
}
