// 🏘️ 장소 여섯 곳의 풍경: 오락실 장소(마을·숲·눈 덮인 산·운동장·우주·교실)를 입체로. 빛·하늘·땅 색과 길가 물건
import { THREE, Many, mat, mesh, rbox, rng, board, paint, Crowd } from '../../../../hub/3d/stage.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const LOOKS = {
  마을: { top: '#7CC8EC', bottom: '#FFF3D6', ground: 0x9FD06B, side: 0xF2E0B8, hemi: 1.9, sun: 2.2 },
  숲: { top: '#8FD0C8', bottom: '#F3F6CF', ground: 0x7FBB57, side: 0xB98A55, hemi: 1.8, sun: 2.1 },
  '눈 덮인 산': { top: '#9CCFE8', bottom: '#FFF6EA', ground: 0xF6F8F8, side: 0xDCE8EC, hemi: 1.7, sun: 1.7 },
  운동장: { top: '#7FCBEF', bottom: '#FFEFD0', ground: 0xE8C48C, side: 0xFFF8EC, hemi: 1.9, sun: 2.2 },
  우주: { top: '#1B1412', bottom: '#5A3A30', ground: 0xB98468, side: 0xE0B08A, hemi: 1.5, sun: 2.4, dark: 1 },
  교실: { top: '#FBE6C4', bottom: '#FFF6E2', ground: 0xDDB27C, side: 0xF6E3BF, hemi: 1.9, sun: 1.9 },
};
const PASTEL = [0xF0C38A, 0xE99B7A, 0xF3DDB0, 0xB7CF95, 0xE8B4A8, 0xD9A86C];
let WIN = null; const win = () => (WIN ||= paint(256, 256, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 256, 256); for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) { c.fillStyle = '#6E5138'; c.fillRect(20 + x * 80, 18 + y * 82, 56, 52); c.fillStyle = '#BFE6EE'; c.fillRect(25 + x * 80, 23 + y * 82, 46, 42); c.fillStyle = '#6E5138'; c.fillRect(46 + x * 80, 18 + y * 82, 4, 52); } }));
// spots: [{ x, y, z, ry, s }] 길가 자리들. 가까운 줄(near)과 먼 줄(far)
export function decorate(S, place, near, far, r) {
  const parts = [], many = (geo, m, n, sh = true) => { const q = new Many(S, geo, m, n, sh); parts.push(q); return q; };
  const at = (q, i, p, dx, dy, dz, s, rx = 0, ry = 0, rz = 0, sy = s, sz = s) => { const c = Math.cos(p.ry), k = Math.sin(p.ry); q.set(i, p.x + (dx * c + dz * k) * p.s, p.y + dy * p.s, p.z + (-dx * k + dz * c) * p.s, rx, p.ry + ry, rz, s * p.s, sy * p.s, sz * p.s); };
  const trees = (l, leaf, snowy) => { const t = many(new THREE.CylinderGeometry(0.24, 0.36, 2.2, 8), mat(0x9A6B3E), l.length), a = many(snowy ? new THREE.ConeGeometry(1.5, 2.1, 10) : new THREE.IcosahedronGeometry(1.2, 2), mat(0xffffff, { roughness: 0.9 }), l.length * 3); l.forEach((p, i) => { at(t, i, p, 0, 1, 0, 1); (snowy ? [[0, 2.3, 0, 1.15], [0, 3.5, 0, 0.9], [0, 4.6, 0, 0.62]] : [[0, 3.1, 0, 1.2], [-0.8, 2.5, 0.3, 0.8], [0.8, 2.7, 0, 0.85]]).forEach(([x, y, z, s], j) => { at(a, i * 3 + j, p, x, y, z, s); a.color(i * 3 + j, leaf[(i + j) % leaf.length]); }); }); };
  if (place === '마을') {
    const l = near.filter((_, i) => i % 3 !== 2), b = many(new THREE.BoxGeometry(6, 5, 5), new THREE.MeshStandardMaterial({ map: win(), roughness: 0.9 }), l.length), roof = many(new THREE.CylinderGeometry(0.5, 5, 2.2, 4), mat(0xffffff, { roughness: 0.8 }), l.length), aw = many(rbox(5, 0.3, 1.4, 0.12), mat(0xffffff), l.length);
    l.forEach((p, i) => { const h = 1 + (i % 3) * 0.35; at(b, i, p, 0, 2.5 * h, 0, 1, 0, 0, 0, h); b.color(i, PASTEL[i % 6]); at(roof, i, p, 0, 5 * h + 1.05, 0, 1, 0, Math.PI / 4); roof.color(i, [0xC96F4A, 0x8FAE5A, 0xB5533C][i % 3]); at(aw, i, p, 0, 2.1, 3, 1, 0.3); aw.color(i, [0xE0573F, 0xF2B33D, 0x3E9B5F][i % 3]); });
    ['붕어빵', '문방구', '떡볶이', '오락실', '꽃집', '빵집', '분식', '책방', '사진관', '과일', '피자', '장난감'].forEach((t, i) => { const p = l[Math.floor((i + 0.3) * l.length / 12)]; if (!p) return; const q = board(t, { w: 3.6, h: 1.1 }); q.position.set(p.x + Math.sin(p.ry) * 2.7 * p.s, p.y + 3.3 * p.s, p.z + Math.cos(p.ry) * 2.7 * p.s); q.rotation.y = p.ry; q.scale.setScalar(p.s); S.add(q); });
    trees([...near.filter((_, i) => i % 3 === 2), ...far], [0x5DA653, 0x76B85C, 0x8CC261]);
  }
  if (place === '숲') { trees([...near, ...far], [0x4E9A57, 0x5DA653, 0x86B84E, 0x3F8A50]); const l = near.filter((_, i) => i % 2), st = many(new THREE.CylinderGeometry(0.25, 0.34, 1, 10), mat(0xFFF3DC), l.length), cap = many(new THREE.SphereGeometry(0.9, 16, 10, 0, 6.3, 0, 1.5), mat(0xffffff), l.length); l.forEach((p, i) => { at(st, i, p, 2.6, 0.5, 2, 1); at(cap, i, p, 2.6, 0.9, 2, 1); cap.color(i, [0xE0573F, 0xF2A03D][i % 2]); }); }
  if (place === '눈 덮인 산') {
    trees([...near.filter((_, i) => i % 4), ...far], [0xF7FAFB, 0x8FBF9E, 0xDDE9E2], true); const l = near.filter((_, i) => i % 4 === 0), b = many(new THREE.SphereGeometry(1, 20, 14), mat(0xFFFFFF, { roughness: 0.8 }), l.length * 2), hat = many(new THREE.CylinderGeometry(0.5, 0.55, 0.7, 14), mat(0x4A3426), l.length), nose = many(new THREE.ConeGeometry(0.14, 0.7, 8), mat(0xF08A3C), l.length), eye = many(new THREE.SphereGeometry(0.1, 8, 8), mat(0x2A1C18), l.length * 2), sc = many(new THREE.TorusGeometry(0.72, 0.17, 8, 20), mat(0xffffff), l.length);
    l.forEach((p, i) => { at(b, i * 2, p, 0, 1.1, 0, 1.4); at(b, i * 2 + 1, p, 0, 2.9, 0, 0.95); at(hat, i, p, 0, 4, 0, 1.2); at(nose, i, p, 0, 2.9, 1.15, 1, Math.PI / 2); at(sc, i, p, 0, 2.15, 0, 1.05, Math.PI / 2); sc.color(i, [0xE0573F, 0x3E9B5F, 0xF2B33D][i % 3]); for (const s of [0, 1]) at(eye, i * 2 + s, p, s ? 0.33 : -0.33, 3.15, 0.86, 1); });
  }
  if (place === '운동장') {
    const pole = many(new THREE.CylinderGeometry(0.1, 0.1, 6, 8), mat(0xFFF8EC), near.length), fl = many(new THREE.BoxGeometry(2, 1.2, 0.06), mat(0xffffff), near.length), bl = many(new THREE.SphereGeometry(0.9, 18, 14), mat(0xffffff, { roughness: 0.3 }), near.length * 2); near.forEach((p, i) => { at(pole, i, p, -3, 3, 0, 1); at(fl, i, p, -2, 5.3, 0, 1); fl.color(i, [0xE0573F, 0xF2B33D, 0x3E9B5F, 0xF08AA0][i % 4]); for (const j of [0, 1]) { at(bl, i * 2 + j, p, 3 + j * 1.3, 4 + j * 1.2, 0, 1); bl.color(i * 2 + j, [0xF2B33D, 0xF08AA0, 0x5BB37A][(i + j) % 3]); } });
    const seats = [], stands = near.filter((_, i) => Math.floor(i / 2) % (near.length > 40 ? 4 : 2) === 0); stands.forEach((p) => { for (let row = 0; row < 3; row++) for (let k = -3; k <= 3; k += 1.2) { const x = k * 1.05, z = -row * 1.2, c = Math.cos(p.ry), q = Math.sin(p.ry); seats.push([p.x + x * c + z * q, p.y + row * 0.8, p.z - x * q + z * c, p.ry]); } }); const st = many(rbox(8.4, 0.8, 1.2, 0.1), mat(0xC98B5E), stands.length * 3); stands.forEach((p, i) => [0, 1, 2].forEach((row) => at(st, i * 3 + row, { ...p, s: 1 }, 0, row * 0.8 - 0.35, -row * 1.2, 1))); parts.crowd = new Crowd(S, seats); trees(far, [0x6FB95F, 0x8CC261]);
  }
  if (place === '우주') {
    const l = [...near, ...far], rk = many(new THREE.DodecahedronGeometry(1, 0), mat(0xffffff, { roughness: 1 }), l.length), cr = many(new THREE.ConeGeometry(0.5, 2.6, 6), new THREE.MeshStandardMaterial({ roughness: 0.2, emissive: 0x5A3A10 }), near.length * 3); l.forEach((p, i) => { at(rk, i, p, 0, 0.6, 0, 1.6 + (i % 3) * 0.6, i, i); rk.color(i, [0xA87058, 0x8E5B48, 0xC48C68][i % 3]); }); near.forEach((p, i) => [[2.6, 1.2, 1, 1.2, -0.2], [3.3, 0.9, 1.3, 0.8, 0.3], [2.1, 0.8, 1.6, 0.7, -0.4]].forEach(([x, y, z, s, a], j) => { at(cr, i * 3 + j, p, x, y, z, s, 0, 0, a); cr.color(i * 3 + j, [0xFFD23D, 0x5FD0B8, 0xFF9F7A][i % 3]); }));
    const q = rng(5), m = near[Math.floor(near.length / 2)] || V(0, 0, 0), star = many(new THREE.SphereGeometry(0.5, 6, 6), new THREE.MeshBasicMaterial({ color: 0xFFF6DC, fog: false }), 260, false); for (let i = 0; i < 260; i++) { const a = q() * 6.28, e = q() * 1.3 + 0.05, d = 300; star.set(i, m.x + Math.cos(a) * Math.cos(e) * d, Math.sin(e) * d * 0.7, m.z + Math.sin(a) * Math.cos(e) * d, 0, 0, 0, 0.6 + q() * 1.6); } parts.sky = star.o;
  }
  if (place === '교실') {
    const B = near.filter((_, i) => i % 3 === 0), P = near.filter((_, i) => i % 3 === 1), E = near.filter((_, i) => i % 3 === 2), bk = many(rbox(6, 1, 4, 0.14), mat(0xffffff), B.length * 3), pg = many(new THREE.BoxGeometry(5.7, 0.7, 3.9), mat(0xFFF8EC), B.length * 3); B.forEach((p, i) => [0, 1, 2].forEach((j) => { at(bk, i * 3 + j, p, j * 0.3, 0.5 + j * 1.05, 0, 1, 0, j * 0.25); bk.color(i * 3 + j, [0xE0573F, 0xF2B33D, 0x3E9B5F, 0xF08AA0][(i + j) % 4]); at(pg, i * 3 + j, p, j * 0.3 + 0.2, 0.5 + j * 1.05, 0.12, 1, 0, j * 0.25); }));
    const body = many(new THREE.CylinderGeometry(0.55, 0.55, 6, 6), mat(0xffffff), P.length * 2), tip = many(new THREE.ConeGeometry(0.55, 1.2, 6), mat(0xF7DDB4), P.length * 2), lead = many(new THREE.ConeGeometry(0.2, 0.44, 6), mat(0x4A3426), P.length * 2), cup = many(new THREE.CylinderGeometry(1.7, 1.4, 3, 20), mat(0xffffff), P.length); P.forEach((p, i) => { at(cup, i, p, 0, 1.5, 0, 1); cup.color(i, [0x5FB3A1, 0xF08A3C][i % 2]); [[-0.5, 0.12], [0.6, -0.14]].forEach(([x, a], j) => { const up = (d) => [x - Math.sin(a) * d, d]; for (const [q, d] of [[body, 3.6], [tip, 7.2], [lead, 7.62]]) at(q, i * 2 + j, p, ...up(d), 0, 1, 0, 0, a); body.color(i * 2 + j, [0xF2C14E, 0xE0573F, 0x6FA35A][(i + j) % 3]); }); });
    const er = many(rbox(3.6, 1.6, 2, 0.3), mat(0xFFFFFF), E.length), sl = many(rbox(2.4, 1.72, 2.12, 0.2), mat(0xffffff), E.length); E.forEach((p, i) => { at(er, i, p, 0, 0.8, 0, 1, 0, 0.4); at(sl, i, p, -0.55, 0.8, 0.2, 1, 0, 0.4); sl.color(i, [0x3E9B5F, 0xE0573F][i % 2]); });
    const ds = many(rbox(9, 0.7, 6, 0.2), mat(0xC98B5E), far.length), lg = many(new THREE.CylinderGeometry(0.35, 0.35, 9, 10), mat(0x8A9A8A), far.length * 4); far.forEach((p, i) => { at(ds, i, p, 0, 9, 0, 1); [[-3.8, -2.3], [3.8, -2.3], [-3.8, 2.3], [3.8, 2.3]].forEach(([x, z], j) => at(lg, i * 4 + j, p, x, 4.5, z, 1)); });
  }
  return parts;
}
// 하늘에 떠 있는 것: 구름(우주면 행성)
export function skyThings(S, place, mid) {
  const g = new THREE.Group(), M = (c) => new THREE.MeshBasicMaterial({ color: c, fog: false }); g.position.copy(mid); S.add(g);
  if (place === '우주') { for (const [x, y, z, s, c, ring] of [[-90, 60, -150, 20, 0xF0A868, 1], [95, 46, -170, 13, 0x6FC7B0, 0], [30, 88, -190, 9, 0xF6D9A0, 0]]) { const p = new THREE.Mesh(new THREE.SphereGeometry(s, 32, 24), new THREE.MeshStandardMaterial({ color: c, fog: false, roughness: 0.9 })); p.position.set(x, y, z); g.add(p); if (ring) { const q = new THREE.Mesh(new THREE.RingGeometry(s * 1.35, s * 1.9, 60), new THREE.MeshBasicMaterial({ color: 0xFFE0B0, side: THREE.DoubleSide, transparent: true, opacity: 0.75, fog: false })); q.position.copy(p.position); q.rotation.set(1.25, 0.3, 0); g.add(q); } } return g; }
  if (place === '교실') return g;
  const r = rng(6), m = M(0xffffff), geo = new THREE.SphereGeometry(1, 16, 12); for (let i = 0; i < 9; i++) { const a = -Math.PI + (i / 8) * Math.PI, d = 130 + r() * 40; for (const [x, y, s] of [[0, 0, 7], [7, -1, 5], [-7, -1.2, 4.6], [2, 3, 5]]) { const q = new THREE.Mesh(geo, m); q.position.set(Math.cos(a) * d + x, 40 + (i % 3) * 12 + y, Math.sin(a) * d); q.scale.set(s, s * 0.75, s); g.add(q); } } return g;
}
export { mesh, mat };
