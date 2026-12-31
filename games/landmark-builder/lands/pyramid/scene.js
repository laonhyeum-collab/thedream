// 기자 사막의 피라미드
export const conf = {
  // 해 질 무렵의 사막: 물결 모래, 야자수, 옅은 모래바람
  toy: true, mood: { air: { n: 70, kind: 'dot', cols: ['#F3D49A', '#E9C07C'], size: 0.16, fall: 0.15, wind: [3.4, 0.5] }, puff: '#EBCB92' }, sun: [36, 24, 26],
  real: { flat: 0.74, sunDir: [-0.75, 0.24, -0.62], cloud: 0.3, glow: '#FFB45C', lit: '#FFF2DC', dim: '#D3A98C', sunC: '#FFD6A0', sun: 5, env: 0.85, hemi: 0.35, near: 70, far: 340, expo: 1.08, floor: '#C79A5E', skin: [['rock', { s: 1.5, wear: 0.55, k: 0.8 }], ['rock', { s: 1.5, wear: 0.3, k: 0.5 }]] },
  sky: ['#5C9DB8', '#F6DCB0'], paint: ['#D8BB90', '#F0D9A8'], count: 10, guard: { az: 0.45, el: 0.24, d: 56, y: 4 }, spot: [12.5, 15, 1.5, 0, 18], show: { az: 0.6, el: 0.2, d: 60, y: 5, wide: 17 }, focus: [{ az: 0.5, el: 0.26, d: 46, y: 3 }, { az: 0.5, el: 0.2, d: 56, y: 5 }, { az: 0.3, el: 0.2, d: 58, x: 5, y: 4 }], fires: [[14, 4, 10], [0, 4, 15], [-12, 4, 10]] };
export function scene(K) {
  const { add, many, dm, c1, c2, group, B, Real: L, THREE: T } = K, unit = K.Toy.Rb(1, 1, 1, 0.05, 1), sandM = L.pbr('#DDB878', 'sand', { wear: 0.3 }), U = 0.86, H = 1.15, shade = ['#FFFFFF', '#E6D3B4', '#FFF4DC', '#D3BC98', '#F3E2C4', '#C9B08C', '#FFF9EC'];
  // 한 층: 가장자리에 돌덩이를 빙 둘러요
  const layer = (w, i, x0 = 0, z0 = 0, m = c1) => { const g = group(), s = w * U, L = [], n = Math.max(1, Math.round(w * 0.75)), d = s / n; if (w <= 0) return g; for (let k = 0; k < n; k++) for (let e = 0; e < 4; e++) { const t = -s / 2 + d * (k + 0.5), f = s / 2 - 0.55; L.push(e === 0 ? [t, f, 0] : e === 1 ? [t, -f, 0] : e === 2 ? [f, t, 1] : [-f, t, 1]); }
    if (s > 2.2) add(g, B(s - 1.2, H - 0.02, s - 1.2), m, x0, (i + 0.5) * H, z0); many(g, unit, m, L, ([x, z, r], k) => { dm.position.set(x0 + x, (i + 0.5) * H, z0 + z); dm.scale.set(r ? 1.12 : d * 0.97, H * 0.965, r ? d * 0.97 : 1.12); }, (p, k) => shade[(k * 11 + i * 3 + (k >> 2)) % 7]); return g; };
  const X2 = 15.5, off = (s) => (s === 2 ? [X2, 5] : [0, 0]);
  const palm = (g, x, z, s = 1) => L.palms(g, [[x, z, s * 1.05]]);
  const camel = (g, x, z, r, s = 1) => { const p = group(); g.add(p); p.position.set(x, 0, z); p.rotation.y = r; p.scale.setScalar(s); const c = L.pbr('#C08F54', 'fur', { s: 2, wear: 0.3 }); add(p, new K.THREE.CapsuleGeometry(0.55, 1.5, 4, 10), c, 0, 1.75, 0, { r: [0, 0, Math.PI / 2] }); add(p, K.Sp(0.55, 12), c, -0.1, 2.35, 0); add(p, new K.THREE.CapsuleGeometry(0.2, 1.1, 4, 8), c, 1.45, 2.4, 0, { r: [0, 0, -0.5] }); add(p, new K.THREE.CapsuleGeometry(0.25, 0.45, 4, 8), c, 1.95, 3.05, 0, { r: [0, 0, 1.4] }); for (const [a, b] of [[-0.8, 0.3], [-0.8, -0.3], [0.8, 0.3], [0.8, -0.3]]) add(p, K.Cy(0.13, 0.1, 1.5, 7), c, a, 0.75, b); add(p, K.Sp(0.62, 14), '#B4431F', -0.1, 2.36, 0, { s: [0.9, 0.98, 1.04] }); add(p, K.Sp(0.3, 10), c, 2.25, 2.98, 0, { s: [1.2, 0.8, 0.8] }); };
  let pile = null, pots = null;
  return {
    high: 6, dust: (it) => it.i * H, at: () => [0, 0], make: (it, s) => layer(it.w, it.i, ...off(s)), kid: (c, s) => (s === 2 ? [X2 - 2, 0, 13.5] : [-6, 0, 12]),
    base(g, s) { if (s === 2) for (let i = 0; i < 10; i++) g.add(layer(20 - i * 2, i, -4, -3)); if (s === 1) for (let i = 0; i < 5; i++) g.add(layer(20 - i * 2, i)); },
    ruin(big) { K.wipe(big); const g = group(), m = K.m('#C79A5C'); for (let i = 0; i < 8; i++) g.add(layer(17 - i * 2, i, 0, 0, m)); many(g, unit, c1, Array.from({ length: 30 }, (_, i) => i), (i) => { const a = i * 0.7; dm.position.set(Math.sin(a) * (10 + i % 4), 0.4, Math.cos(a) * (10 + i % 4)); dm.rotation.set(i, i, 0); dm.scale.set(1.3, 0.9, 0.9); }); big.add(g); },
    guard: {
      base(g) { pile = group(); g.add(pile); const sm = sandM; for (let i = 0; i < 22; i++) { const a = i * 0.2856; add(pile, K.Toy.Ball(1, 24), sm, Math.sin(a) * 9.6, 0, Math.cos(a) * 9.6, { s: [3.4, 1 + (i % 3) * 0.2, 2.6] }); } pile.scale.y = 0.4; pots = group(); g.add(pots); for (const x of [-7, 7]) palm(pots, x, 13, 0.7); },
      day(w) { K.weather(w > 3 ? 'sand' : ''); const a = pile.scale.y, b = w * 0.85; return K.anim(0.7, (k) => { pile.scale.y = a + (b - a) * k; K.dirty(); }); },
      act(it) { if (it.k === 'water') { for (const x of [-7, 7]) K.E.spark(x, 5, 13, 40, 3, '#CFF3E6', 1, 7); return K.wait(700); } const a = pile.scale.y; for (let i = 0; i < 6; i++) K.E.spark(Math.sin(i) * 9, 2, Math.cos(i) * 9, 14, 5, '#EBC88E', 0.8, 3); return K.anim(0.7, (k) => { pile.scale.y = a + (0.3 - a) * k; K.dirty(); }); },
    },
    full(n) { const g = group(), top = n * H, d = 20 / n; for (let i = 0; i < n - 1; i++) g.add(layer(20 - i * d, i)); const w = d * U * 1.15; add(g, K.Co(w * 0.8, H * 1.5, 4), c2, 0, top - H + H * 0.75, 0, { r: [0, Math.PI / 4, 0] }); add(g, B(2, 2, 0.5), '#8B6238', 0, 1.3, 8.7); add(g, B(1.2, 1.5, 0.6), '#4A3426', 0, 0.9, 8.75); add(g, B(2.8, 0.5, 0.9), c1, 0, 2.45, 8.8); return g; },
    home(g) {
      const H2 = L.vista(g, { flat: 27, rise: 90, h: 16, low: 1.9, tex: 'sand', cols: ['#DDB473', '#CC9C5A', '#B88C58', '#E3C08A'], rock: 0.5, cz: -50 });
      const S = K.Toy.scatter, clear = (x, z) => Math.hypot(x, z) > 17 && !(z > 8 && Math.abs(x) < 15);
      L.rocks(g, S(130, 120, 90, 1.6, clear, 0, -6).map(([x, z], i) => [x, z, i % 9 ? 0.32 + (i % 4) * 0.12 : 1.3]), { hAt: H2, col: '#C39A66' }); L.tufts(g, S(170, 90, 70, 1.2, (x, z) => clear(x, z) && L.noise('fbm', x * 0.03, z * 0.03) > 0.5, 0, 2), { hAt: H2, s: 0.8, cols: ['#C2A45C', '#A99A50', '#D3B570'] });
      // 멀리 보이는 다른 피라미드
      const st = L.pbr('#CDA468', 'block', { s: 0.7, wear: 0.7 }), far = (x, z, s, n) => { const y = H2(x, z) - 1; many(g, unit, st, Array.from({ length: n }, (_, i) => i), (i) => { dm.position.set(x, y + (i + 0.5) * s * 0.62 / n, z); dm.scale.set(s * (1 - i / n), s * 0.62 / n, s * (1 - i / n)); }, shade); }; far(-50, -56, 34, 24); far(-92, -84, 28, 20); far(50, -70, 22, 16); far(72, -78, 9, 8); far(84, -76, 9, 8);
      // 스핑크스
      const s = group(); g.add(s); s.position.set(-25, 0, 5); s.rotation.y = 0.75; s.scale.setScalar(1.12); const c = L.pbr('#CFA264', 'strata', { s: 1.6, wear: 0.6 }), d = L.pbr('#C08F52', 'strata', { s: 3, wear: 0.4 }), cap = (r, l) => new T.CapsuleGeometry(r, l, 8, 18), R = Math.PI / 2;
      add(s, B(4.4, 0.5, 12), c, 0, 0.1, 0.8); add(s, cap(1.35, 5), c, 0, 1.7, -1.2, { r: [R, 0, 0], s: [1.1, 1, 1] }); for (const e of [-1, 1]) { add(s, K.Sp(1.15, 18), c, e * 1.05, 1.35, -3.6, { s: [0.75, 1, 1.35] }); add(s, cap(0.45, 4.4), c, e * 1.05, 0.72, 4, { r: [R, 0, 0] }); add(s, K.Sp(0.5, 14), c, e * 1.05, 0.72, 6.5, { s: [1, 0.85, 1.1] }); }
      add(s, cap(1.05, 1.4), c, 0, 2.6, 2.1, { r: [-0.25, 0, 0], s: [1.15, 1, 0.9] }); add(s, K.Sp(0.92, 22), c, 0, 4.75, 2.75, { s: [0.92, 1.12, 0.95] });
      const hood = new T.CylinderGeometry(0.95, 1.75, 2.5, 26, 1, false); add(s, hood, d, 0, 4.35, 2.25, { s: [1, 1, 0.62] }); add(s, K.Sp(1, 22), d, 0, 5.5, 2.3, { s: [1.02, 0.62, 0.78] }); for (let i = 0; i < 7; i++) add(s, K.To(1.02 + i * 0.12, 0.035, 30), c, 0, 5.3 - i * 0.3, 2.25, { r: [R, 0, 0], s: [1, 0.64, 1] });
      for (const e of [-1, 1]) { add(s, K.Sp(0.13, 12), '#5A4028', e * 0.34, 4.92, 3.52, { s: [1.35, 0.7, 0.6] }); } add(s, K.Sp(0.15, 12), c, 0, 4.72, 3.62, { s: [0.8, 1.2, 1] }); add(s, cap(0.05, 0.4), '#8B6238', 0, 4.38, 3.58, { r: [0, 0, R] }); add(s, B(0.3, 0.7, 0.3), d, 0, 3.75, 3.4);
      L.palms(g, [[-20, 17, 1.2], [-23, 14, 0.95], [-17, 21, 1.05], [22, -14, 1.3], [26, -10, 1.05], [-30, -8, 1.2], [30, -20, 1.15], [-34, 14, 1.25], [24, 3, 1.1], [-38, -4, 1.2]], { hAt: H2 }); L.bushes(g, [[-21, 19], [-18, 15.5], [24, -12.4], [-33, 12], [28, -17]], { hAt: H2, s: 1.1, cols: ['#8E9A4C', '#7C8C46'] });
      camel(g, -14, 19, 0.3, 1.1); camel(g, -18, 23, 0.1, 1); camel(g, 24, -4, 2.6, 1.1); L.mist(g, [[0, 2, -60, 220, 18, 0.35], [-60, 3, -90, 200, 26, 0.45], [70, 3, -100, 200, 26, 0.45]], '#F6D9A4'); K.fx.sky(g);
    },
  };
}
