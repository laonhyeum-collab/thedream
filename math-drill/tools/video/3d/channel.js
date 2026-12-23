// 유튜브 채널 「블록앤비트」 그림: banner(2560×1440, 휴대폰에는 가운데 1546×423만 보여요) · profile(800×800)
import { THREE, COL, mat, mesh, text, rbox, block, sign, world, kid, act } from './lib3d.js';
const { R, G, Y, K, W, P } = COL, PINK = 0xD9487D, TEAL = 0x0B7D78, LEAF = 0x5B8C1A;
const at = (o, x, y, z = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.y = ry; o.rotation.z = rz; return o; };
const tri = (s, c) => { const h = new THREE.Shape(); h.moveTo(-0.42 * s, 0.55 * s); h.lineTo(0.6 * s, 0); h.lineTo(-0.42 * s, -0.55 * s); h.closePath(); return mesh(new THREE.ExtrudeGeometry(h, { depth: 0.12 * s, bevelEnabled: true, bevelSize: 0.09 * s, bevelThickness: 0.05 * s, bevelSegments: 4 }), mat(c)); };
// 코딩 블록 한 줄(위에 홈, 아래에 톡 튀어나온 이)
function code(str, w, color) {
  const g = new THREE.Group(), m = mat(color); g.add(mesh(rbox(w, 0.62, 0.5, 0.12), m), mesh(rbox(0.42, 0.16, 0.44, 0.05), m, -w / 2 + 0.55, -0.36, 0));
  const t = text(str, 0.42, 0xffffff); t.position.set(0, 0, 0.27); g.add(t); return g;
}
// 재생 단추가 있는 태블릿(우리 앱)
function tablet(s = 1) {
  const g = new THREE.Group(); g.add(mesh(rbox(2.3 * s, 1.6 * s, 0.16 * s, 0.16 * s), mat(K)), mesh(rbox(2.02 * s, 1.32 * s, 0.06 * s, 0.08 * s), mat(0xF9D8A6), 0, 0, 0.07 * s));
  g.add(mesh(new THREE.CylinderGeometry(0.46 * s, 0.46 * s, 0.1 * s, 40).rotateX(Math.PI / 2), mat(R), 0, 0, 0.13 * s)); const t = tri(0.42 * s, W); t.position.set(0, 0, 0.17 * s); g.add(t); return g;
}
function robot() {
  const g = new THREE.Group(), b = mat(0xF2B33D), k = mat(K), w = mat(W);
  g.add(mesh(rbox(1.0, 0.8, 0.8, 0.2), b, 0, 0.75, 0), mesh(rbox(1.25, 0.95, 0.9, 0.26), w, 0, 1.68, 0), mesh(rbox(0.98, 0.62, 0.1, 0.14), k, 0, 1.68, 0.44));
  for (const x of [-0.23, 0.23]) g.add(mesh(new THREE.SphereGeometry(0.1, 20, 16), mat(0xFFE08A, { emissive: 0xFFC845, emissiveIntensity: 0.7 }), x, 1.7, 0.5), mesh(new THREE.SphereGeometry(0.2, 20, 16), mat(R), x * 1.5, 0.2, 0.05));
  g.add(mesh(new THREE.TorusGeometry(0.11, 0.025, 10, 24, Math.PI).rotateZ(Math.PI), mat(0xFFE08A), 0, 1.6, 0.5), mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 10), k, 0, 2.28, 0), mesh(new THREE.SphereGeometry(0.11, 18, 14), mat(R), 0, 2.46, 0));
  const heart = tri(0.26, W); heart.position.set(0, 0.76, 0.4); g.add(heart);
  for (const s of [-1, 1]) { const a = mesh(new THREE.CapsuleGeometry(0.11, 0.42, 6, 14), b, s * 0.68, s > 0 ? 1.05 : 0.75, 0.1); a.rotation.z = s > 0 ? -2.4 : -0.35; g.add(a); }
  return g;
}
export function banner(cam) {
  const S = world({ seed: 5, trees: 1, area: 16 });
  // 가운데: 받침(무슨 채널인지) 위에 이름 블록 다섯 개
  const base = sign('수학 · 코딩 · 우리가 만든 앱', { w: 6.5, h: 0.72, bg: '#FFF8EC' }); S.add(at(base, 0, 0.42, 1.1)); S.add(mesh(rbox(6.7, 0.74, 1.5, 0.16), mat(0xC98B4E), 0, 0.37, 0.2));
  [['블', P], ['록', LEAF], ['앤', R], ['비', PINK], ['트', TEAL]].forEach(([c, col], i) => { const b = block(c, col, 1.27); S.add(at(b, (i - 2) * 1.32, 1.42 + (i % 2) * 0.03, 0.2, (2 - i) * 0.05, [0.03, -0.03, 0.02, -0.02, 0.035][i])); });
  S.fog.near = 45; S.fog.far = 110;
  // 휴대폰에도 보이는 자리(x −5.8 ~ 5.8): 아이 둘 · 작은 숫자 블록 · 태블릿 · 로봇
  const k0 = at(kid(0), -4.3, 0, 0.3, 0.3), k1 = at(kid(1), 4.3, 0, 0.3, -0.3), k2 = at(kid(2), -8.75, 0, -0.2, 0.4); S.add(k0, k1, k2); act(k0, 0.66, 'cheer'); act(k1, 0.46, 'cheer'); act(k2, 0.26, 'cheer');
  const mini = robot(); mini.scale.setScalar(0.52); S.add(at(mini, 5.2, 0, 1.0, -0.4), at(tablet(0.42), 4.05, 0.38, 1.9, -0.25, 0.06));
  // 노트북에서 더 보이는 자리: 왼쪽 수학, 오른쪽 코딩
  [['2', TEAL, -3.95, 0.27, 1.75, 0.3], ['+', R, -5.3, 0.3, 1.2, -0.2], ['3', P, -7.15, 0.43, 0.4, 0.2], ['5', G, -6.75, 1.24, 0.35, -0.1], ['×', Y, -6.95, 1.95, 0.3, 0.2], ['=', PINK, -6.42, 0.37, 0.7, -0.1]].forEach(([c, col, x, y, z, r], i) => S.add(at(block(c, col, [0.52, 0.56, 0.84, 0.78, 0.64, 0.7][i]), x, y, z, r)));
  [['시작', 1.7, LEAF, -0.15], ['반복 10', 2.0, P, 0], ['움직이기', 2.0, TEAL, 0]].forEach(([t, w, c, dx], i) => S.add(at(code(t, w, c), 7.16 + dx, 2.0 - i * 0.68, 0.2, -0.12)));
  S.add(at(robot(), 9.02, 0, 0.3, -0.35));
  // 텔레비전에서만 보이는 하늘과 잔디
  [['7', P, -6.6, 4.9, 0.3], ['÷', R, -3.6, 5.6, -0.2], ['4', G, -8.8, 4.0, 0.2]].forEach(([c, col, x, y, rz]) => S.add(at(block(c, col, 0.95), x, y, -1, 0.3, rz)));
  S.add(at(tablet(0.9), 0.2, 5.3, -1, 0.15, 0.06), at(code('만약', 1.5, PINK), 4.4, 5.5, -1, -0.2, 0.12), at(code('시작', 1.7, LEAF), 7.9, 4.6, -1, -0.2, -0.1));
  [['1', R, -4.3, 12.6, 0.3], ['9', TEAL, -3.3, 14.2, -0.2], ['6', Y, -1.5, 13.2, 0.15]].forEach(([c, col, x, z, r]) => S.add(at(block(c, col, 0.6), x, 0.28, z, r)));
  for (const [t, c, x, z, ry] of [['움직이기', TEAL, 1.2, 13.4, -0.1], ['반복 10', P, 3.5, 12.8, -0.25]]) { const k = code(t, 2.0, c); k.scale.setScalar(0.62); S.add(at(k, x, 0.26, z, ry)); }
  for (let i = 0; i < 90; i++) { const x = ((i * 0.618) % 1) * 19 - 9.5, z = 3.2 + ((i * 0.377) % 1) * 13.5, g = new THREE.Group(); for (let j = 0; j < 5; j++) g.add(mesh(new THREE.SphereGeometry(0.07, 10, 8), mat([W, Y, PINK][i % 3]), Math.cos(j * 1.257) * 0.09, 0.06, Math.sin(j * 1.257) * 0.09)); g.add(mesh(new THREE.SphereGeometry(0.06, 10, 8), mat([Y, W, Y][i % 3]), 0, 0.1, 0)); S.add(at(g, x, 0, z)); }
  cam.fov = 24; cam.position.set(0, 2.3, 26.6); cam.lookAt(0, 1.3, 0); cam.updateProjectionMatrix(); return S;
}
export function profile(cam) {
  const S = world({ seed: 9, trees: 0, top: '#F7C163', bottom: '#FFE9BE', ground: 0x5B8C1A }), a = at(kid(0), -0.66, 0, 0, 0.18), b = at(kid(1), 0.7, 0, 0.05, -0.18); S.add(a, b);
  for (const [k, t] of [[a, 0.66], [b, 0.46]]) { act(k, t, 'cheer'); k.userData.armL.rotation.set(-0.5, 0, -0.25); k.userData.armR.rotation.set(-0.5, 0, 0.25); }
  S.add(at(block('+', P, 0.98), -0.62, 0.72, 0.95, 0.12, 0.05)); const g = block('', LEAF, 0.98), t = tri(0.42, W); t.position.set(0, 0, 0.44); g.add(t); S.add(at(g, 0.62, 0.72, 0.95, -0.12, -0.05));
  cam.fov = 24; cam.position.set(0, 1.75, 7.9); cam.lookAt(0, 1.46, 0); cam.updateProjectionMatrix(); return S;
}
