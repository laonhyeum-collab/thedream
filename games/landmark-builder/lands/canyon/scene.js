// 그랜드캐니언: 두 절벽 사이를 강물이 깎아요
export const conf = {
  // 노을이 드는 협곡: 층층이 다른 바위 줄무늬, 깊은 강, 멀리 이어지는 절벽
  toy: true, mood: { air: { n: 40, kind: 'dot', cols: ['#F2C48A', '#E9A86C'], size: 0.15, fall: 0.1, wind: [2, 0.3] }, puff: '#E5B183' }, sun: [30, 26, 24],
  real: { flat: 0.74, sunDir: [-0.7, 0.2, -0.68], cloud: 0.45, glow: '#FF9850', lit: '#FFE9CF', dim: '#B98579', sunC: '#FFC890', sun: 5, env: 0.8, hemi: 0.35, near: 80, far: 270, expo: 1.08, floor: '#A8693F', skin: [['strata', { wear: 0.5 }], ['strata', { wear: 0.4 }]] },
  sky: ['#4F93B4', '#FFD3A0'], paint: ['#C4583A', '#EBBE6E'], count: 8, spot: [8, 19, 1.5, 0, 18], show: { az: 0.28, el: 0.26, d: 62, y: 5, wide: 18 }, focus: [0, 1, 2].map(() => ({ az: 0.2, el: 0.3, d: 46, y: 9 })), fall: { az: 0.2, el: 0.3, d: 46, y: 9 }, guard: { az: 0.2, el: 0.26, d: 50, y: 7 }, fires: [[0, 4, 12], [0, 5, -4], [0, 5, 4]] };
const COL = { 붉은색: '#A9553F', 주황색: '#C98558', 노란색: '#DDBB84', 흙색: '#A98566' };
export function scene(K) {
  const { add, THREE, c1, c2, group, mat, Real: L, dm, many } = K, H = 1.45, Z = 13, noise = (z, s) => Math.sin(z * 0.9 + s * 2.1) * 0.55 + Math.sin(z * 2.3 + s) * 0.28 + (L.noise('ridge', z * 0.07 + s * 0.31, s * 0.17) - 0.5) * 0.9, mid = (z) => Math.sin(z * 0.2) * 2.2;
  // 한 겹: 안쪽은 울퉁불퉁한 절벽, 위로 갈수록 뒤로 물러나요
  const slab = (side, i) => {
    const s = new THREE.Shape(), inner = 1.7 + i * 0.72 + (i % 3 === 2 ? 0.7 : 0), outer = 15.4 - i * 0.24 - (i % 3 === 1 ? 0.35 : 0), p = [];
    for (let z = -Z; z <= Z; z += 0.5) p.push([mid(z) + side * (inner + noise(z, i + side)), z]); for (let z = Z; z >= -Z; z -= 0.8) p.push([side * (outer + noise(z, (i >> 1) * 3 + side) * 1.1), z]);
    p.forEach(([x, z], k) => (k ? s.lineTo(x, -z) : s.moveTo(x, -z))); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: H - 0.3, bevelEnabled: true, bevelSize: 0.16, bevelThickness: 0.15, bevelSegments: 2, bevelOffset: -0.12 }); g.translate(0, 0, 0.15); g.rotateX(-Math.PI / 2); return g;
  };
  const cols = Object.fromEntries(Object.entries(COL).map(([k, c]) => [k, L.pbr(c, 'rock', { s: 1.1, wear: 0.95 })]));
  const layer = (i, m) => { const g = group(); for (const s of [-1, 1]) add(g, slab(s, i), m, 0, i * H, 0); return g; };
  const water = L.waterM({ col: '#5FA595', deep: '#2D6E66', flow: [0.01, 0.12] }), foam = [];
  const river = () => { const g = group(), sh = new THREE.Shape(), p = []; for (let z = -Z - 0.5; z <= Z + 0.5; z += 1) p.push([mid(z) - 2.3, z]); for (let z = Z + 0.5; z >= -Z - 0.5; z -= 1) p.push([mid(z) + 2.3, z]); p.forEach(([x, z], k) => (k ? sh.lineTo(x, -z) : sh.moveTo(x, -z))); add(g, new THREE.ShapeGeometry(sh).rotateX(-Math.PI / 2), water, 0, 0.12, 0, { cast: false }); return g; };
  const flow = E => { foam.length = 0; for (let i = 0; i < 18; i++) foam.push(add(E, new THREE.PlaneGeometry(0.16, 1.5).rotateX(-Math.PI / 2), K.mat('#F4FFFA', { transparent: true, opacity: 0.5, depthWrite: false }), 0, 0.17, 0, { cast: false })); };
  const deco = (n) => { const g = group(), y = n * H, top = () => y, P = K.ring(60, 10, 13.8, 0, 6.28).filter(([x, z]) => Math.abs(x) > 9.4 && Math.abs(z) < 11.6 && !(Math.abs(z - 3) < 2.6)); L.trees(g, P.slice(0, 16), { hAt: top, s: 0.42, fir: 0.5, cols: ['#7E8E4C', '#8F9A56', '#6E8048'] }); L.bushes(g, P.slice(16, 28), { hAt: top, s: 0.7, cols: ['#8E9650', '#A3A05A'] }); L.tufts(g, K.Toy.scatter(170, 30, 24, 0.5, (x, z) => Math.abs(x) > 9 && Math.abs(x) < 13.4), { hAt: top, s: 0.6, cols: ['#C9A85C', '#A89E54', '#DDBC74'] }); L.rocks(g, P.slice(28).map(([x, z], i) => [x, z, 0.3 + (i % 3) * 0.15]), { hAt: top, col: '#C98A5C' }); return g; };
  // 다리: 절벽 끝에서 끝까지. h 는 지층이 몇 겹인지
  const BZ = 3, half = (h) => 2.2 + h * 0.72, bx = (it) => mid(BZ) - half(it.h) + (it.x + 0.5) * half(it.h) * 2 / it.far, wood = ['#A9713F', '#C08A52', '#9A6434'].map((c) => L.pbr(c, 'wood', { wear: 0.3 }));
  const bridge = (it) => { const g = group(), w = half(it.h) * 2 / it.far, y = it.h * H + 0.15, x = bx(it); if (it.k === 'plank') { add(g, K.B(w * 0.94, 0.28, 3), wood[it.x % 3], x, y, BZ); for (const s of [-1, 1]) add(g, K.B(w, 0.12, 0.12), '#6E4A32', x, y - 0.18, BZ + s * 1.2); } else for (const s of [-1, 1]) { add(g, K.Cy(0.09, 0.09, 1.3, 7), '#6E4A32', x, y + 0.7, BZ + s * 1.4); add(g, K.B(w * 1.02, 0.12, 0.12), '#E9A93A', x, y + 1.3, BZ + s * 1.4); } return g; };
  const spanAll = (g, h, far, skip) => { for (let x = 0; x < far; x++) if (!skip?.(x)) g.add(bridge({ k: 'plank', x, far, h }), bridge({ k: 'rail', x, far, h })); };
  const body = (g, n = 8, a = '붉은색', b = '노란색') => { for (let i = 0; i < n; i++) g.add(layer(i, cols[i % 2 ? b : a])); g.add(deco(n), river()); flow(g); };
  let flood = null, bar = null;
  return {
    high: 6, dust: (it) => (it.k === 'layer' ? it.i * H : 8 * H), make: (it) => (it.k === 'layer' ? layer(it.i, cols[it.color] || cols.흙색) : bridge(it)), at: (it) => (it.k === 'layer' ? [0, 0] : [bx(it), BZ]),
    kid: (c, s) => { const h = s === 'mine' ? c.i : 8, w = half(h), far = c.far || 8; return s === 'mine' ? [0, 0.1, 17] : [mid(BZ) - w + (Math.min(c.x, 13) - 0.4) * w * 2 / [8, 10, 12][s], h * H + 0.3, BZ, Math.PI / 2]; },
    base(g, s) { if (s === 'mine') { g.add(river()); flow(g); return; } body(g); },
    ruin(big) { K.wipe(big); body(big); spanAll(big, 8, 10, (x) => x > 1 && x < 8); for (let i = 0; i < 5; i++) { const p = add(big, K.B(1.6, 0.28, 3), wood[i % 3], -1.5 + i * 0.9, 1 + i * 0.5, 4 + i * 1.7, { r: [i, i * 1.3, 0.6 + i] }); p.castShadow = true; } },
    full(n) { const g = group(); body(g, n); spanAll(g, n, 10); return g; },
    guard: {
      base(g) { const x = mid(BZ) - half(8) - 1.2, y = 8 * H; flood = add(g, K.B(15, 0.3, Z * 2 - 1), L.waterM({ col: '#8E8E68', deep: '#5E6A4C', flow: [0.02, 0.14] }), 0.4, 0.2, 0, { cast: false }); for (const s of [-1, 1]) add(g, K.B(0.5, 3.4, 0.5), '#6E4A32', x, y + 1.7, BZ + s * 2); add(g, K.B(0.6, 0.5, 5), '#D9503C', x, y + 3.5, BZ); bar = group(); bar.position.set(x, y + 1.4, BZ); g.add(bar); for (let i = 0; i < 5; i++) add(bar, K.B(0.25, 2.6, 0.3), '#E9A93A', 0, 0, -1.5 + i * 0.75); add(bar, K.B(0.3, 0.3, 3.8), '#E9A93A', 0, 0.8, 0); bar.scale.y = 0.05; add(g, K.Lathe([[0, 0.9], [0.4, 0.8], [0.5, 0.2], [0.7, 0]]), '#F2C14E', x, y + 4, BZ); K.bellAt = [x, y + 4.4, BZ]; },
      day(w) { K.weather(w === '높음' ? 'storm' : ''); const a = flood.position.y, b = w === '높음' ? 8.6 : 0.2; return K.anim(0.7, (k) => { flood.position.y = a + (b - a) * k; flood.scale.x = 0.35 + 0.65 * Math.max(0, flood.position.y / 8.6); K.dirty(); }); },
      act(it) { if (it.k === 'bell') { K.E.onHit?.(); K.E.spark(...K.bellAt, 30, 4, '#FFD25A', 0.8, 1); return K.wait(500); } const a = bar.scale.y, b = it.on ? 1 : 0.05; K.E.onHit?.(); return K.anim(0.4, (k) => { bar.scale.y = a + (b - a) * k; K.dirty(); }); },
    },
    frame(T) { foam.forEach((f, i) => { const z = ((i * 1.5 + T * 2.6) % 26) - 13; f.position.set(mid(z) + Math.sin(i * 2.4) * 1.4, 0.17, z); }); },
    home(g) {
      const n2 = L.noise, sf = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
      // 계단처럼 깎인 넓은 절벽들
      const H2 = L.vista(g, { flat: 22, rise: 900, low: 0, cols: ['#C08C62', '#AE7A52', '#A4604A', '#D6A878'], band: ['#CFA07C', 0.16], n: 230, cz: -70, tex: 'sand', cut: (x, z) => { const r = Math.hypot(x, z), a = n2('fbm', x * 0.0085 + 0.37, z * 0.0085 + 0.1) + (n2('ridge', x * 0.02, z * 0.02) - 0.5) * 0.12, v = sf(0.4, 0.66, a) * 6.2, f = Math.floor(v), t = v - f; return -0.3 + sf(24, 52, r) * sf(-10, 40, Math.abs(x) * 0.9 - z) * (f + sf(0.62, 1, t)) * 5.2 + (n2('fbm', x * 0.05, z * 0.05) - 0.5) * 1.4 * sf(20, 34, r); }, mix: (x, y, z, s) => [0.2, sf(0.12, 0.34, s)] });
      const S = K.Toy.scatter, open = (x, z) => Math.hypot(x, z) > 19 && !(z > 14 && Math.abs(x) < 16); L.rocks(g, S(120, 130, 100, 2.2, open, 0, -8).map(([x, z], i) => [x, z, i % 6 ? 0.5 + (i % 3) * 0.25 : 2.2]), { hAt: H2, col: '#BC7A50' }); L.tufts(g, S(420, 90, 80, 0.9, open, 0, 4), { hAt: H2, s: 0.8, cols: ['#C2A258', '#9E9850', '#D6B86E'] }); L.bushes(g, S(60, 110, 90, 3, open), { hAt: H2, s: 0.9, cols: ['#8C9450', '#A29C58', '#7A8848'] });
      // 선인장: 세로 골이 있는 기둥과 두 팔
      const rib = (r, h) => { const q = new THREE.CapsuleGeometry(r, h, 8, 30), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + Math.cos(a * 10) * 0.09; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } q.computeVertexNormals(); return q; }, green = L.pbr('#73884A', 'plain', { wear: 0.3 }), cactus = S(20, 90, 60, 6, (x, z) => open(x, z) && H2(x, z) < 1.5, 0, -2);
      many(g, rib(0.38, 3), green, cactus, ([x, z], i) => { dm.position.set(x, H2(x, z) + 1.7, z); dm.scale.setScalar(0.9 + (i % 3) * 0.16); }); many(g, rib(0.24, 1.1), green, cactus.flatMap((p) => [[p, 1], [p, -1]]), ([[x, z], s]) => dm.position.set(x + s * 0.92, H2(x, z) + 2.2 + s * 0.35, z)); many(g, new THREE.CapsuleGeometry(0.2, 0.5, 6, 14), green, cactus.flatMap((p) => [[p, 1], [p, -1]]), ([[x, z], s]) => { dm.position.set(x + s * 0.6, H2(x, z) + 1.6 + s * 0.35, z); dm.rotation.z = Math.PI / 2; });
      L.mist(g, [[-40, 3, -60, 140, 16, 0.4], [50, 4, -76, 150, 20, 0.45], [0, 8, -130, 300, 40, 0.55]], '#FFD0A4'); K.fx.sky(g);
    },
  };
}
