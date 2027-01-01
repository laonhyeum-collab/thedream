// 수학 소품: 학년 문, 숫자 시계 광장, 숫자 가로등, 각도기, 물고기
import { T, c, COL, add, grp, cyl, ball, cone, box, tor, shape, canvas, label, cube } from '../../../hub/3d/toy.js';
export const GC = ['', '#2FA79B', '#58B56B', '#F98F3F', '#EE5A43', '#E9AE2C', '#F08BA3'];
export const star = (r, k = 0.48) => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, q = i % 2 ? r * k : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } s.closePath(); return s; };
export const fish = (g, x, y, z, s, col, d = 1) => { const q = grp(g, x, y, z, 0, s); add(q, ball(0.5), col, 0, 0, 0, null, [1.25, 0.9, 0.6]); add(q, cone(0.38, 0.6, 20), col, -0.78 * d, 0, 0, [0, 0, -Math.PI / 2 * d], [1, 1, 0.45]); add(q, ball(0.16, 12), '#FFF8EA', 0.1 * d, 0, 0.26, null, [0.7, 2.2, 0.5]); add(q, ball(0.08, 10), c.dark, 0.38 * d, 0.1, 0.24); };
export const numlamp = (g, t, x, z, col, y = 0) => { const q = grp(g, x, y, z); add(q, cyl(0.11, 0.15, 2.6, 12), c.cream, 0, 1.3, 0); cube(q, t, col, 0, 2.5, 0, 1.05, 0); };
// 숫자 시계 광장. 바늘은 입체
export function clock(g, R, y = 0) {
  const t = canvas(1400, 1400, (x) => { const C = 700, D = (r, k) => { x.fillStyle = k; x.beginPath(); x.arc(C, C, r, 0, 7); x.fill(); }; D(700, '#E9C17E'); D(672, '#FFF3D4'); D(500, '#FBE3B1'); D(486, '#FFF9EA'); for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30; x.strokeStyle = '#C79A58'; x.lineWidth = i % 5 ? 5 : 13; x.beginPath(); x.moveTo(C + Math.sin(a) * 490, C - Math.cos(a) * 490); x.lineTo(C + Math.sin(a) * (i % 5 ? 468 : 445), C - Math.cos(a) * (i % 5 ? 468 : 445)); x.stroke(); } x.font = '128px Jua'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 1; i < 13; i++) { const a = i * Math.PI / 6, X = C + Math.sin(a) * 588, Y = C - Math.cos(a) * 588; x.fillStyle = COL[i % 6]; x.beginPath(); x.arc(X, Y, 80, 0, 7); x.fill(); x.fillStyle = '#fff'; x.fillText(String(i), X, Y + 7); } });
  add(g, cyl(R + 0.15, R + 0.4, 0.4, 80), '#E3B873', 0, y + 0.02, 0); const m = new T.Mesh(new T.CircleGeometry(R, 90), new T.MeshStandardMaterial({ map: t, roughness: 0.75 })); m.rotation.x = -Math.PI / 2; m.position.y = y + 0.24; m.receiveShadow = true; g.add(m); for (const [a, l, w, k] of [[-0.95, R * 0.4, 0.75, c.dark], [1.05, R * 0.6, 0.5, c.red]]) { const q = grp(g, 0, y + 0.45, 0, -a); add(q, box(w, 0.3, l, 0.12), k, 0, 0, -l / 2); add(q, cone(w * 0.95, w * 1.7, 30), k, 0, 0, -l - w * 0.7, [-Math.PI / 2, 0, 0], [1, 1, 0.35]); } add(g, cyl(0.85, 0.95, 0.7, 40), c.gold, 0, y + 0.5, 0);
}

/** 학년 문: 블록 기둥 두 개와 앞뒤로 읽히는 큰 이름판 */
export function gate(S, k, x, y, z, ry, name) {
  const g = grp(S, x, y, z, ry), col = GC[k]; for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) add(g, box(1.15, 1, 1.15, 0.08), i % 2 ? '#FFF8EA' : col, s * 3.5, 0.5 + i, 0); add(g, [cyl(0.7, 0.7, 1, 30), cone(0.8, 1.3, 30), box(1.15, 1.15, 1.15, 0.1), ball(0.75), cyl(0.8, 0.8, 1, 6), cone(0.95, 1.3, 4)][k - 1], col, s * 3.5, [8.75, 8.9, 8.8, 8.95, 8.75, 8.9][k - 1], 0); add(g, box(0.9, 3.4, 0.5, 0.05), '#FFF8EA', s * 3.5, 6.6, 0); }
  add(g, box(9.4, 3.3, 0.9, 0.3), '#FFF8EA', 0, 6.6, 0); for (const s of [-1, 1]) { const f = grp(g, 0, 6.6, 0, s > 0 ? 0 : Math.PI); add(f, box(8.9, 2.8, 0.3, 0.2), col, 0, 0, 0.4); label(f, `${k}학년`, 1.75, '#FFFFFF', 0, 0.38, 0.58); label(f, name, 0.78, '#FFFFFF', 0, -0.88, 0.58); } return g;
}
/** 각도기: 0°부터 180°까지 10°마다 눈금, 30°마다 숫자 */
export function protractor(S, x, y, z, R = 8.4) {
  const q = grp(S, x, y, z), s = new T.Shape(); s.moveTo(R, -0.5); s.lineTo(R, 0); s.absarc(0, 0, R, 0, Math.PI); s.lineTo(-R, -0.5); s.lineTo(-R + 2.1, -0.5); s.lineTo(-R + 2.1, 0); s.absarc(0, 0, R - 2.1, Math.PI, 0, true); s.lineTo(R - 2.1, -0.5); s.closePath(); const body = new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.1, bevelSegments: 2, curveSegments: 60 }); add(q, body, c.red, 0, 0, -0.5);
  for (let i = 0; i <= 18; i++) { const a = i * Math.PI / 18, big = i % 3 === 0, L = big ? 0.75 : 0.5; add(q, box(L, 0.17, 0.2, 0.05), '#FFFDF5', Math.cos(a) * (R - 2.05 + L / 2), Math.sin(a) * (R - 2.05 + L / 2), 0.62, [0, 0, a]); if (big) label(q, String(i * 10), 0.92, '#FFFDF5', Math.cos(a) * (R - 0.72), Math.sin(a) * (R - 0.72) + (i % 18 ? 0 : 0.12), 0.66); } return q;
}
