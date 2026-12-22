// 그랜드캐니언: 두 절벽 사이를 강물이 깎아요
export const conf = { sky: ['#EDB27A', '#FFE9C8'], sun: [26, 36, 30], paint: ['#C4583A', '#EBBE6E'], count: 8, spot: [8, 19, 1.5, 0, 18], show: { az: 0.28, el: 0.26, d: 62, y: 5, wide: 18 }, focus: [{ az: 0.25, el: 0.24, d: 46, y: 3 }, { az: 0.25, el: 0.24, d: 56, y: 5 }, { az: 0.2, el: 0.36, d: 58, y: 5 }], fires: [[0, 4, 12], [0, 5, -4], [0, 5, 4]] };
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
  let plug = [], P = null;
  return {
    high: 7, dust: (it) => (it.i || 0) * H, make: (it) => (it.k === 'layer' ? layer(it.i, cols[it.color] || cols.흙색) : group()), kid: (c, s) => (s < 2 ? [0, 0.1, 17] : [0, 0, 17]),
    ghost: (it) => (it.k === 'cut' ? null : (() => { const g = layer(it.i, K.m('#F2B92E', { transparent: true, opacity: 0.2, depthWrite: false })); g.traverse((x) => { x.castShadow = false; }); return g; })()),
    base(g, s) { if (s !== 2) { g.add(river()); flow(g); return; } for (let i = 0; i < 8; i++) g.add(layer(i, cols[i % 2 ? '노란색' : '붉은색'])); g.add(deco(8), river()); flow(g); P = group(); g.add(P); plug = Array.from({ length: 8 }, (_, i) => add(P, K.B(11 + i * 1.3, H, Z * 2 - 1.4), i % 2 ? cols.노란색 : cols.붉은색, 0, (i + 0.5) * H, 0)); },
    start() { plug.forEach((p, i) => { p.visible = true; p.scale.y = 1; p.position.y = (i + 0.5) * H; }); },
    act(it) { if (it.k !== 'cut') return null; const from = Math.max(0, 1 - (it.d - 200) / 1600) , to = Math.max(0, 1 - it.d / 1600); return K.anim(0.35, (k) => { const top = 8 * (Math.min(1, from) + (to - Math.min(1, from)) * k); plug.forEach((p, i) => { const h = Math.max(0, Math.min(1, top - i)); p.visible = h > 0.01; p.scale.y = Math.max(0.01, h); p.position.y = (i + h / 2) * H; }); if (!K.calm) K.E.spark((K.rnd() - 0.5) * 6, top * H + 0.4, (K.rnd() - 0.5) * 20, 5, 3, '#BFEBDD', 0.6, 5); K.dirty(); }); },
    full(n) { const g = group(); for (let i = 0; i < n; i++) g.add(layer(i, i % 2 ? c2 : c1)); g.add(deco(n), river()); flow(g); return g; },
    frame(T) { foam.forEach((f, i) => { const z = ((i * 1.5 + T * 2.6) % 26) - 13; f.position.set(mid(z) + Math.sin(i * 2.4) * 1.4, 0.17, z); }); },
    home(g) {
      K.disc(g, 260, '#D9A46C'); const bands = ['#C4583A', '#DE8A48', '#EBBE6E', '#CE7446'];
      for (const [x, z, r, h] of [[-44, -34, 11, 5], [-26, -58, 15, 6], [16, -62, 18, 5], [50, -40, 13, 6], [70, -80, 24, 7], [-78, -76, 26, 7], [0, -110, 34, 8], [-62, 6, 9, 4], [-100, -20, 20, 6], [100, -40, 22, 6]]) for (let i = 0; i < h; i++) add(g, K.Cy(r * (1 - i * 0.07), r * (1.02 - i * 0.06), 2.2, 9), mat(bands[i % 4], { flatShading: true }), x, i * 2.2 + 1, z, { r: [0, i * 0.4, 0] });
      K.rocks(g, 80, 21, 70, '#C98A58', 1.6); const cactus = K.ring(24, 23, 60); K.many(g, new THREE.CapsuleGeometry(0.35, 2.4, 4, 9), '#7C9A58', cactus, ([x, z]) => K.dm.position.set(x, 1.4, z)); K.many(g, new THREE.CapsuleGeometry(0.22, 1, 4, 8), '#7C9A58', cactus.flatMap((p) => [[p, 1], [p, -1]]), ([[x, z], s]) => K.dm.position.set(x + s * 0.7, 1.9 + s * 0.3, z)); K.sky(g);
    },
  };
}
