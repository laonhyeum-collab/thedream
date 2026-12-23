// 그랜드캐니언: 두 절벽 사이를 강물이 깎아요
export const conf = { sky: ['#EDB27A', '#FFE9C8'], sun: [26, 36, 30], paint: ['#C4583A', '#EBBE6E'], count: 8, spot: [8, 19, 1.5, 0, 18], show: { az: 0.28, el: 0.26, d: 62, y: 5, wide: 18 }, focus: [0, 1, 2].map(() => ({ az: 0.2, el: 0.3, d: 46, y: 9 })), fall: { az: 0.2, el: 0.3, d: 46, y: 9 }, guard: { az: 0.2, el: 0.26, d: 50, y: 7 }, fires: [[0, 4, 12], [0, 5, -4], [0, 5, 4]] };
const COL = { 붉은색: '#C4583A', 주황색: '#DE8A48', 노란색: '#EBBE6E', 흙색: '#B98A62' };
export function scene(K) {
  const { add, THREE, c1, c2, group, mat } = K, H = 1.45, Z = 13, noise = (z, s) => Math.sin(z * 0.9 + s * 2.1) * 0.55 + Math.sin(z * 2.3 + s) * 0.28, mid = (z) => Math.sin(z * 0.2) * 2.2;
  // 한 겹: 안쪽은 울퉁불퉁한 절벽, 위로 갈수록 뒤로 물러나요
  const slab = (side, i) => {
    const s = new THREE.Shape(), inner = 1.7 + i * 0.72 + (i % 3 === 2 ? 0.7 : 0), outer = 15.6 - i * 0.24, p = [];
    for (let z = -Z; z <= Z; z += 1) p.push([mid(z) + side * (inner + noise(z, i + side)), z]); for (let z = Z; z >= -Z; z -= 1.6) p.push([side * (outer + noise(z, i * 3 + side) * 0.7), z]);
    p.forEach(([x, z], k) => (k ? s.lineTo(x, -z) : s.moveTo(x, -z))); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: H, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return g;
  };
  const cols = Object.fromEntries(Object.entries(COL).map(([k, c]) => [k, mat(c, { flatShading: true })]));
  const layer = (i, m) => { const g = group(); for (const s of [-1, 1]) add(g, slab(s, i), m, 0, i * H, 0); return g; };
  const water = mat('#6FBFA8', { roughness: 0.25, emissive: '#2C6E5E', emissiveIntensity: 0.25 }), foam = [];
  const river = () => { const g = group(), sh = new THREE.Shape(), p = []; for (let z = -Z - 0.5; z <= Z + 0.5; z += 1) p.push([mid(z) - 2.3, z]); for (let z = Z + 0.5; z >= -Z - 0.5; z -= 1) p.push([mid(z) + 2.3, z]); p.forEach(([x, z], k) => (k ? sh.lineTo(x, -z) : sh.moveTo(x, -z))); add(g, new THREE.ShapeGeometry(sh).rotateX(-Math.PI / 2), water, 0, 0.12, 0, { cast: false }); return g; };
  const flow = E => { foam.length = 0; for (let i = 0; i < 18; i++) foam.push(add(E, K.B(0.18, 0.05, 1.3), '#E9FFF4', 0, 0.17, 0, { cast: false })); };
  const deco = (n) => { const g = group(), y = n * H; const L = K.ring(26, 10.5, 13.6, 0, 6.28).filter(([x, z]) => Math.abs(x) > 9.2 && Math.abs(z) < 11.5); K.many(g, K.Co(0.55, 1.6, 7), mat('#6F8F55', { flatShading: true }), L, ([x, z], i) => { K.dm.position.set(x, y + 0.75, z); K.dm.scale.setScalar(0.7 + (i % 4) * 0.2); }); return g; };
  // 다리: 절벽 끝에서 끝까지. h 는 지층이 몇 겹인지
  const BZ = 3, half = (h) => 2.2 + h * 0.72, bx = (it) => mid(BZ) - half(it.h) + (it.x + 0.5) * half(it.h) * 2 / it.far, wood = ['#A9713F', '#C08A52', '#9A6434'];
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
      base(g) { const x = mid(BZ) - half(8) - 1.2, y = 8 * H; flood = add(g, K.B(15, 0.3, Z * 2 - 1), K.mat('#6FBFA8', { roughness: 0.25, transparent: true, opacity: 0.92 }), 0.4, 0.2, 0, { cast: false }); for (const s of [-1, 1]) add(g, K.B(0.5, 3.4, 0.5), '#6E4A32', x, y + 1.7, BZ + s * 2); add(g, K.B(0.6, 0.5, 5), '#D9503C', x, y + 3.5, BZ); bar = group(); bar.position.set(x, y + 1.4, BZ); g.add(bar); for (let i = 0; i < 5; i++) add(bar, K.B(0.25, 2.6, 0.3), '#E9A93A', 0, 0, -1.5 + i * 0.75); add(bar, K.B(0.3, 0.3, 3.8), '#E9A93A', 0, 0.8, 0); bar.scale.y = 0.05; add(g, K.Lathe([[0, 0.9], [0.4, 0.8], [0.5, 0.2], [0.7, 0]]), '#F2C14E', x, y + 4, BZ); K.bellAt = [x, y + 4.4, BZ]; },
      day(w) { K.weather(w === '높음' ? 'storm' : ''); const a = flood.position.y, b = w === '높음' ? 8.6 : 0.2; return K.anim(0.7, (k) => { flood.position.y = a + (b - a) * k; flood.scale.x = 0.35 + 0.65 * Math.max(0, flood.position.y / 8.6); K.dirty(); }); },
      act(it) { if (it.k === 'bell') { K.E.onHit?.(); K.E.spark(...K.bellAt, 30, 4, '#FFD25A', 0.8, 1); return K.wait(500); } const a = bar.scale.y, b = it.on ? 1 : 0.05; K.E.onHit?.(); return K.anim(0.4, (k) => { bar.scale.y = a + (b - a) * k; K.dirty(); }); },
    },
    frame(T) { foam.forEach((f, i) => { const z = ((i * 1.5 + T * 2.6) % 26) - 13; f.position.set(mid(z) + Math.sin(i * 2.4) * 1.4, 0.17, z); }); },
    home(g) {
      K.disc(g, 260, '#D9A46C'); const bands = ['#C4583A', '#DE8A48', '#EBBE6E', '#CE7446'];
      for (const [x, z, r, h] of [[-44, -34, 11, 5], [-26, -58, 15, 6], [16, -62, 18, 5], [50, -40, 13, 6], [70, -80, 24, 7], [-78, -76, 26, 7], [0, -110, 34, 8], [-62, 6, 9, 4], [-100, -20, 20, 6], [100, -40, 22, 6]]) for (let i = 0; i < h; i++) add(g, K.Cy(r * (1 - i * 0.07), r * (1.02 - i * 0.06), 2.2, 9), mat(bands[i % 4], { flatShading: true }), x, i * 2.2 + 1, z, { r: [0, i * 0.4, 0] });
      K.rocks(g, 80, 21, 70, '#C98A58', 1.6); const cactus = K.ring(24, 23, 60); K.many(g, new THREE.CapsuleGeometry(0.35, 2.4, 4, 9), '#7C9A58', cactus, ([x, z]) => K.dm.position.set(x, 1.4, z)); K.many(g, new THREE.CapsuleGeometry(0.22, 1, 4, 8), '#7C9A58', cactus.flatMap((p) => [[p, 1], [p, -1]]), ([[x, z], s]) => K.dm.position.set(x + s * 0.7, 1.9 + s * 0.3, z)); K.sky(g);
    },
  };
}
