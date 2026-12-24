// 배경: 햇살 좋은 낮의 한옥 마당. 처마 밑 깃발과 떨어지는 잎이 살랑살랑 움직여요.
import { THREE, Many, paint, mat, mesh, rbox, rng } from '../../../hub/3d/stage.js';
import { M, fuse } from '../../../hub/3d/boardgame.js';
const PI = Math.PI, FLAG = ['#E0573F', '#F6C445', '#3FA37F', '#F28A3A', '#FFF6E2'], LEAF = ['#F28A3A', '#E9B53C', '#8DB56A', '#E0703F'];

export class Yard {
  constructor(st) {
    const S = st.S; const y = (this.o = new THREE.Group()), r = rng(8), L = [], box = (w, h, d, c, x, a, z, q = 0.06) => L.push([rbox(w, h, d, q), c, M(x, a, z)]); S.add(y);
    const soil = paint(512, 512, (c) => { c.fillStyle = '#E9D5AC'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 300; i++) { c.fillStyle = i % 2 ? 'rgba(255,246,220,.35)' : 'rgba(190,150,96,.16)'; c.beginPath(); c.ellipse(20 + r() * 472, 20 + r() * 472, 2 + r() * 8, 2 + r() * 5, r() * 3, 0, 7); c.fill(); } }); soil.wrapS = soil.wrapT = THREE.RepeatWrapping; soil.repeat.set(9, 7); const f = mesh(new THREE.PlaneGeometry(160, 110), new THREE.MeshStandardMaterial({ map: soil, roughness: 1 }), 0, -1.3, 20); f.rotation.x = -PI / 2; f.castShadow = false; y.add(f);
    const roof = (w, x, a, z, d, up) => { const n = Math.round(w / 0.62); L.push([rbox(w, 0.2, d * 1.12, 0.05), '#6E7D70', M(x, a, z, up)]); for (let i = 0; i < n; i++) L.push([new THREE.CylinderGeometry(0.2, 0.2, d * 1.14, 10), i % 2 ? '#7F8F81' : '#879889', M(x - w / 2 + (i + 0.5) * (w / n), a + 0.12, z, PI / 2 + up)]); L.push([rbox(w + 0.5, 0.5, 0.5, 0.2), '#5D6B60', M(x, a + Math.sin(Math.abs(up)) * d * 0.55 + 0.15, z - Math.cos(up) * d * 0.55)]); };
    // 담장
    box(90, 3.1, 0.9, '#F8EEDA', 0, 0.2, -11.5); box(90, 0.7, 1, '#CDB48C', 0, -1, -11.4); roof(90, 0, 2.05, -11.1, 1.9, 0.38);
    // 한옥 채(왼쪽 뒤)와 대청문
    box(15, 0.8, 5, '#D8C7A6', 0, -0.95, -7.6); box(14, 4.4, 3.4, '#FFF7E6', 0, 1.6, -8.4); for (const x of [-6.9, -4.1, -1.4, 1.4, 4.1, 6.9]) box(0.42, 4.7, 0.42, '#B4794A', x, 1.6, -6.6, 0.1); box(14.4, 0.42, 0.5, '#B4794A', 0, 3.8, -6.6); box(14.4, 0.32, 0.5, '#B4794A', 0, -0.4, -6.6); for (const x of [-5.5, -2.75, 0, 2.75, 5.5]) { box(2.15, 3.6, 0.12, '#6FAE94', x, 1.7, -6.64, 0.04); for (const s of [-0.5, 0.5]) { box(0.86, 2.3, 0.1, '#FFFCF0', x + s, 2.15, -6.56, 0.03); box(0.05, 2.3, 0.05, '#6FAE94', x + s, 2.15, -6.48, 0.01); for (const q of [1.55, 2.15, 2.75]) box(0.86, 0.05, 0.05, '#6FAE94', x + s, q, -6.48, 0.01); } } roof(17.4, 0, 5, -6.6, 4.6, 0.5);
    // 장독대
    for (const [x, z, s] of [[10.2, -6.6, 1.15], [12, -7.3, 1.4], [11.6, -5.2, 0.85], [13.7, -5.9, 1.05]]) { L.push([new THREE.LatheGeometry([[0, 0], [0.5, 0], [0.86, 0.7], [0.8, 1.25], [0.52, 1.5], [0.56, 1.6], [0, 1.6]].map(([a, b]) => new THREE.Vector2(a, b)), 28), '#A8623C', M(x, -1.25, z, 0, 0, 0, s)], [new THREE.SphereGeometry(0.62, 24, 12, 0, PI * 2, 0, PI / 2), '#8E4F30', M(x, -1.25 + 1.55 * s, z, 0, 0, 0, [s, s * 0.45, s])]); }
    // 감나무
    const leaf = new THREE.IcosahedronGeometry(1, 3), ball = new THREE.SphereGeometry(0.3, 14, 10); for (const [x, z, k] of [[-12.5, -6.4, 1], [18.5, -8, 1.15], [-20, -5, 1.2]]) { L.push([new THREE.CylinderGeometry(0.28 * k, 0.45 * k, 4.4 * k, 12), '#9A6A44', M(x, 0.6, z)]); for (const [a, b, c, q] of [[0, 4.2, 0, 1.9], [1.5, 3.5, 0.5, 1.4], [-1.5, 3.6, 0.4, 1.45], [0.4, 3.3, 1.2, 1.3]]) L.push([leaf, ['#8DB56A', '#A3C478', '#7DA85E'][Math.floor(r() * 3)], M(x + a * k, b * k, z + c * k, 0, 0, 0, q * k)]); for (let i = 0; i < 11; i++) { const a = r() * PI * 2; L.push([ball, '#F5862E', M(x + Math.cos(a) * (1 + r() * 1.7) * k, (2.7 + r() * 2.4) * k, z + (1.75 + r() * 0.5) * k)]); } }
    y.add(mesh(fuse(L), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 })));
    // 처마에서 담장까지 이은 깃발 줄
    const rope = [[-5.9, 5.1, 1], [-3.6, 5.9, 1.2]].map(([z, h, dip]) => (k) => [-22 + 44 * k, h - dip * Math.sin(((k * 4) % 1) * PI), z]); this.flags = rope.flatMap((at) => Array.from({ length: 34 }, (_, i) => at((i + 0.5) / 34)));
    for (const at of rope) y.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 65 }, (_, i) => new THREE.Vector3(...at(i / 64)))), 128, 0.03, 5), mat(0xB08A5A)));
    const tri = new THREE.ShapeGeometry(new THREE.Shape([[-0.3, 0], [0.3, 0], [0, -0.72]].map(([a, b]) => new THREE.Vector2(a, b)))), both = (c) => new THREE.MeshStandardMaterial({ color: c, side: THREE.DoubleSide, roughness: 0.9 }); this.flag = new Many(y, tri, both(0xffffff), this.flags.length); this.flags.forEach((_, i) => this.flag.color(i, FLAG[i % 5]));
    // 바람에 날리는 잎
    const lf = new THREE.CircleGeometry(0.2, 10).scale(1, 0.6, 1); this.leaf = new Many(S, lf, both(0xffffff), 26, false); this.seed = Array.from({ length: 26 }, (_, i) => { this.leaf.color(i, LEAF[i % 4]); return [r() * 40 - 20, r() * 9, r() * 24 - 6, r() * 6.3, 0.5 + r() * 0.5]; });
  }
  /** 평상 크기에 맞춘 자리. half: 평상 폭의 반(잎이 놀이판을 가리지 않게) */
  fit(back, half) { this.o.position.z = back; this.half = half; this.back = back; this.set = false; }
  move(t, calm) {
    if (calm && this.set) return; this.set = true; const k = calm ? 0 : t; this.flags.forEach(([x, y, z], i) => this.flag.set(i, x, y, z, Math.sin(k * 2.2 + i * 0.7) * 0.35, 0, Math.sin(k * 1.4 + i) * 0.08));
    this.seed.forEach(([x, y, z, q, v], i) => { const h = 7 - ((y + k * v) % 8.3), s = x < 0 ? -1 : 1; this.leaf.set(i, s * (this.half + 0.8) + x * 0.35 + Math.sin(k * 0.9 + q) * 0.8, h, this.back + 3 + z, k * v + q, k * 0.7 + q, q); });
  }
}
