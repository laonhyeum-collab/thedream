// 배경: 등불 켜진 한옥 밤 장터. 「랜덤뽑기 경주장」의 불빛 부품(neon3d.js)을 같이 써요.
import { THREE, Many, mat, mesh, paint, rbox, rng } from '../../../hub/3d/stage.js';
import { M, fuse } from '../../../hub/3d/boardgame.js';
import { Lights, Fireworks, glowMat, neonSign } from '../../random-race/js/neon3d.js';
const PI = Math.PI, GLOW = ['#FF6B3D', '#FFC83D', '#3FD6A0', '#FF8A3D', '#FF5F7E'], TOPS = -1.3;

export class Market {
  constructor(st) {
    const S = st.S, y = (this.o = new THREE.Group()), r = rng(8), L = [], B = [], box = (w, h, d, c, x, a, z, q = 0.06) => L.push([rbox(w, h, d, q), c, M(x, a, z)]), lit = (w, h, d, c, x, a, z, q = 0.03) => B.push([rbox(w, h, d, q), c, M(x, a, z)]); S.add(y);
    // 밤빛: 짙은 솔숲색 하늘에 장터 불빛이 아래에서 번져요
    S.background = paint(4, 512, (c) => { const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#0B1F1C'); g.addColorStop(0.5, '#17362F'); g.addColorStop(1, '#5A3B22'); c.fillStyle = g; c.fillRect(0, 0, 4, 512); });
    st.sun.color.set(0xFFE9C8); st.sun.intensity = 2.15; st.hemi.color.set(0xFFEFD8); st.hemi.groundColor.set(0x8A5A34); st.hemi.intensity = 1.5; S.environmentIntensity = 0.32;
    // 흙마당: 불빛이 둥글게 비친 자리
    const soil = paint(1024, 1024, (c) => { c.fillStyle = '#242B22'; c.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 900; i++) { c.fillStyle = i % 2 ? 'rgba(120,130,96,.16)' : 'rgba(10,16,12,.22)'; c.beginPath(); c.ellipse(r() * 1024, r() * 1024, 2 + r() * 9, 2 + r() * 5, r() * 3, 0, 7); c.fill(); } const g = c.createRadialGradient(512, 430, 40, 512, 430, 470); g.addColorStop(0, 'rgba(255,170,80,.36)'); g.addColorStop(0.45, 'rgba(226,128,56,.16)'); g.addColorStop(1, 'rgba(200,100,40,0)'); c.fillStyle = g; c.fillRect(0, 0, 1024, 1024); });
    const f = mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshStandardMaterial({ map: soil, roughness: 1 }), 0, TOPS, 6); f.rotation.x = -PI / 2; f.castShadow = false; y.add(f);
    const roof = (w, x, a, z, d, up, c = ['#2F4B42', '#3A5A4F', '#24392F']) => { const n = Math.round(w / 0.62); L.push([rbox(w, 0.2, d * 1.12, 0.05), c[0], M(x, a, z, up)]); for (let i = 0; i < n; i++) L.push([new THREE.CylinderGeometry(0.2, 0.2, d * 1.14, 10), c[i % 2], M(x - w / 2 + (i + 0.5) * (w / n), a + 0.12, z, PI / 2 + up)]); L.push([rbox(w + 0.5, 0.5, 0.5, 0.2), c[2], M(x, a + Math.sin(up) * d * 0.55 + 0.15, z - Math.cos(up) * d * 0.55)]); };
    box(90, 3.1, 0.9, '#5E5442', 0, 0.2, -11.5); roof(90, 0, 2.05, -11.1, 1.9, 0.38);
    // 한옥 채: 창호지에 불이 환해요
    box(15, 0.8, 5, '#6B5C45', 0, -0.95, -7.6); box(14, 4.4, 3.4, '#4A3626', 0, 1.6, -8.4); for (const x of [-6.9, -4.1, -1.4, 1.4, 4.1, 6.9]) box(0.42, 4.7, 0.42, '#8A4B2A', x, 1.6, -6.6, 0.1); box(14.4, 0.42, 0.5, '#8A4B2A', 0, 3.8, -6.6); box(14.4, 0.32, 0.5, '#8A4B2A', 0, -0.4, -6.6);
    for (const x of [-5.5, -2.75, 0, 2.75, 5.5]) { box(2.15, 3.6, 0.12, '#2E6B58', x, 1.7, -6.64, 0.04); for (const s of [-0.5, 0.5]) { lit(0.86, 2.3, 0.1, x ? '#FFC468' : '#FFD98A', x + s, 2.15, -6.56); box(0.05, 2.3, 0.05, '#2E6B58', x + s, 2.15, -6.48, 0.01); for (const q of [1.55, 2.15, 2.75]) box(0.86, 0.05, 0.05, '#2E6B58', x + s, q, -6.48, 0.01); } }
    roof(17.4, 0, 5, -6.6, 4.6, 0.5);
    // 장터 천막 네 곳
    [[-13.5, -5.4, '#D9583B', '떡집'], [13.5, -5.4, '#2F9478', '붕어빵'], [-21.5, -6.2, '#E0A21B', '책방'], [21.5, -6.2, '#D9708A', '문방구']].forEach(([x, z, c, t], k) => {
      for (const s of [-2.3, 2.3]) box(0.2, 4.2, 0.2, '#7A4A2C', x + s, 0.8, z + 1.3, 0.05); box(5, 1.3, 1.5, '#7A4A2C', x, -0.6, z + 1.1); lit(4.6, 0.12, 1.3, '#FFCF7A', x, 0.1, z + 1.1); for (let i = 0; i < 8; i++) L.push([rbox(0.64, 0.14, 3.6, 0.05), i % 2 ? '#FFF1D6' : c, M(x - 2.24 + i * 0.64, 3, z + 0.6, 0.42)]); for (let i = 0; i < 6; i++) L.push([new THREE.SphereGeometry(0.27, 14, 10), ['#FFB45E', '#FFF1D6', '#8FD6B4', '#FF8FA0'][(i + k) % 4], M(x - 1.9 + i * 0.76, 0.36, z + 1.25)]);
      const n = neonSign(t, 3.2, 1.05, GLOW[k]); n.position.set(x, 4.1, z + 1.1); n.rotation.x = -0.25; y.add(n);
    });
    // 감나무와 장독대
    const leaf = new THREE.IcosahedronGeometry(1, 3), ball = new THREE.SphereGeometry(0.3, 14, 10); for (const [x, z, k] of [[-9.6, -8.6, 0.9], [9.6, -8.6, 0.9], [27, -7, 1.2], [-27, -7, 1.2]]) { L.push([new THREE.CylinderGeometry(0.28 * k, 0.45 * k, 5 * k, 12), '#5A3C28', M(x, 0.6, z)]); for (const [a, b, c, q] of [[0, 4.6, 0, 1.7], [1.3, 3.9, 0.5, 1.2], [-1.3, 4, 0.4, 1.25]]) L.push([leaf, ['#2F5A40', '#3A6B4A', '#274C38'][Math.floor(r() * 3)], M(x + a * k, b * k, z + c * k, 0, 0, 0, q * k)]); for (let i = 0; i < 9; i++) { const a = r() * PI * 2; B.push([ball, '#FF8A2E', M(x + Math.cos(a) * (1 + r() * 1.3) * k, (3.2 + r() * 2) * k, z + (1.4 + r() * 0.5) * k, 0, 0, 0, 0.8)]); } }
    // 등을 매단 줄
    this.lines = [[-4.2, 6.1, 1.2, 15], [-1.6, 6.9, 1.5, 13]].map(([z, h, dip, n]) => { const at = (k) => [-24 + 48 * k, h - dip * Math.sin((k * 4 % 1) * PI), z]; L.push([new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 65 }, (_, i) => new THREE.Vector3(...at(i / 64)))), 128, 0.035, 5), '#20160F', M(0, 0, 0)]); return Array.from({ length: n }, (_, i) => at((i + 0.5) / n)); }).flat();
    y.add(mesh(fuse(L), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }))); const g = new THREE.Mesh(fuse(B), new THREE.MeshBasicMaterial({ vertexColors: true })); y.add(g);
    // 흔들리는 등과 마당의 바닥 등
    const N = this.lines.length; this.n = N; this.F = 34; const body = new THREE.SphereGeometry(0.42, 22, 16), cap = new THREE.CylinderGeometry(0.2, 0.2, 0.1, 14); this.bulbs = new Many(y, body, glowMat(0xffffff), N, false); this.caps = new Many(y, cap, mat(0x2A1C12), N * 2, false); this.halo = new Lights(y, N, 3.4, { fog: false });
    this.lines.forEach((_, i) => { this.bulbs.color(i, GLOW[i % 5]); this.caps.color(i * 2, 0x2A1C12); this.caps.color(i * 2 + 1, 0x2A1C12); });
    this.lamp = new Many(S, new THREE.SphereGeometry(0.36, 20, 14), glowMat(0xffffff), this.F, false); this.petal = new Many(S, new THREE.CylinderGeometry(0.62, 0.34, 0.3, 10), mat(0x6B4630, { roughness: 0.8 }), this.F, false); this.pool = new Lights(S, this.F, 5.4, { fog: false }); this.fly = new Lights(S, 46, 0.42, { fog: false }); this.seeds = Array.from({ length: 46 }, () => [r() * 40 - 20, r() * 5, r() * 30 - 12, r() * 6.3]);
    this.fire = new Fireworks(y, [[-14, 11, -16], [0, 13, -18], [14, 11, -16]]); this.party = false;
  }
  /** 평상 크기에 맞춰 배경 자리와 바닥 등을 놓아요 */
  fit(back, w, front) {
    this.o.position.z = back; const r = rng(5); for (let i = 0; i < this.F; i++) { const row = i < 14 ? 0 : 1, k = row ? i - 14 : i, s = k % 2 ? 1 : -1; const [x, z] = row ? [(k - 9.5) * 1.75 + r() * 0.7, front + 1.9 + (k % 3) * 1.6 + r() * 0.6] : [s * (w / 2 + 1.6 + (k % 3) * 2.1 + r() * 0.8), back + (Math.floor(k / 2) + 0.4) * ((front - back) / 7)]; this.lamp.set(i, x, TOPS + 0.52, z, 0, 0, 0, 1, 0.92); this.petal.set(i, x, TOPS + 0.15, z); this.lamp.color(i, GLOW[i % 5]); this.petal.color(i, 0x6B4630); this.pool.set(i, x, TOPS + 0.5, z, GLOW[i % 5], 0.8); } this.pool.push(); this.mid = (back + front) / 2;
  }
  move(dt, t, calm) {
    if (!calm || !this.done) { this.done = true; const k = calm ? 0 : 1; this.lines.forEach(([x, y, z], i) => { const a = Math.sin(t * 1.3 + i * 0.9) * 0.16 * k, X = x + Math.sin(a) * 0.7, Y = y - 0.62, p = 0.5 + 0.12 * k * Math.sin(t * 2.1 + i * 1.7); this.bulbs.set(i, X, Y, z, 0, 0, a, 1, 0.86, 1); this.caps.set(i * 2, X - Math.sin(a) * 0.36, Y + 0.36, z, 0, 0, a); this.caps.set(i * 2 + 1, X + Math.sin(a) * 0.36, Y - 0.36, z, 0, 0, a); this.halo.set(i, X, Y, z + 0.3, GLOW[i % 5], p); }); this.halo.push(); }
    this.seeds.forEach(([x, y, z, q], i) => { const k = calm ? 0 : t; this.fly.set(i, x + Math.sin(k * 0.4 + q) * 1.6, 0.6 + ((y + k * 0.25) % 6), z + (this.mid || 0) + Math.cos(k * 0.3 + q) * 1.2, '#FFD98A', 0.35 + 0.35 * Math.sin(k * 1.6 + q * 3)); }); this.fly.push(); this.fire.move(dt, this.party && !calm);
  }
}
