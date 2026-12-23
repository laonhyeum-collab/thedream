// 기자 사막의 피라미드
export const conf = { sky: ['#EDBE80', '#FFF0CF'], sun: [30, 34, 28], paint: ['#E2BE82', '#F0D9A8'], count: 10, guard: { az: 0.45, el: 0.24, d: 56, y: 4 }, spot: [12.5, 15, 1.5, 0, 18], show: { az: 0.6, el: 0.2, d: 60, y: 5, wide: 17 }, focus: [{ az: 0.5, el: 0.26, d: 46, y: 3 }, { az: 0.5, el: 0.2, d: 56, y: 5 }, { az: 0.3, el: 0.2, d: 58, x: 5, y: 4 }], fires: [[14, 4, 10], [0, 4, 15], [-12, 4, 10]] };
export function scene(K) {
  const { add, many, unit, dm, c1, c2, group, B } = K, U = 0.86, H = 1.15, shade = ['#FFFFFF', '#F4E8D2', '#FFF8E8', '#EBDCC0', '#FBF0DC'];
  // 한 층: 가장자리에 돌덩이를 빙 둘러요
  const layer = (w, i, x0 = 0, z0 = 0, m = c1) => { const g = group(), s = w * U, L = [], n = Math.max(1, Math.round(w * 0.75)), d = s / n; if (w <= 0) return g; for (let k = 0; k < n; k++) for (let e = 0; e < 4; e++) { const t = -s / 2 + d * (k + 0.5), f = s / 2 - 0.55; L.push(e === 0 ? [t, f, 0] : e === 1 ? [t, -f, 0] : e === 2 ? [f, t, 1] : [-f, t, 1]); }
    if (s > 2.2) add(g, B(s - 1.2, H - 0.02, s - 1.2), m, x0, (i + 0.5) * H, z0); many(g, unit, m, L, ([x, z, r], k) => { dm.position.set(x0 + x, (i + 0.5) * H, z0 + z); dm.scale.set(r ? 1.12 : d * 0.97, H * 0.965, r ? d * 0.97 : 1.12); }, (p, k) => shade[(k * 7 + i * 3) % 5]); return g; };
  const X2 = 15.5, off = (s) => (s === 2 ? [X2, 5] : [0, 0]);
  const palm = (g, x, z, s = 1) => { const p = group(); g.add(p); p.position.set(x, 0, z); p.scale.setScalar(s); for (let i = 0; i < 6; i++) add(p, K.Cy(0.2, 0.27, 0.85, 8), '#A97F50', Math.sin(i * 0.35) * 0.5, 0.4 + i * 0.8, 0); for (let i = 0; i < 8; i++) { const a = i * 0.785; add(p, new K.THREE.SphereGeometry(1, 8, 6), i % 2 ? '#7FA050' : '#6C8F47', 0.5 + Math.cos(a) * 1.15, 4.75, Math.sin(a) * 1.15, { r: [0, -a, -0.42], s: [1.35, 0.1, 0.34] }); } add(p, K.Sp(0.2, 8), '#B4552F', 0.75, 4.5, 0.2); add(p, K.Sp(0.2, 8), '#B4552F', 0.4, 4.45, -0.25); };
  const camel = (g, x, z, r, s = 1) => { const p = group(); g.add(p); p.position.set(x, 0, z); p.rotation.y = r; p.scale.setScalar(s); const c = '#CE9C5E'; add(p, new K.THREE.CapsuleGeometry(0.55, 1.5, 4, 10), c, 0, 1.75, 0, { r: [0, 0, Math.PI / 2] }); add(p, K.Sp(0.55, 12), c, -0.1, 2.35, 0); add(p, new K.THREE.CapsuleGeometry(0.2, 1.1, 4, 8), c, 1.45, 2.4, 0, { r: [0, 0, -0.5] }); add(p, new K.THREE.CapsuleGeometry(0.25, 0.45, 4, 8), c, 1.95, 3.05, 0, { r: [0, 0, 1.4] }); for (const [a, b] of [[-0.8, 0.3], [-0.8, -0.3], [0.8, 0.3], [0.8, -0.3]]) add(p, K.Cy(0.13, 0.1, 1.5, 7), c, a, 0.75, b); add(p, B(0.9, 0.12, 1.25), '#C2461F', -0.1, 2.6, 0); };
  let pile = null, pots = null;
  return {
    high: 6, dust: (it) => it.i * H, at: () => [0, 0], make: (it, s) => layer(it.w, it.i, ...off(s)), kid: (c, s) => (s === 2 ? [X2 - 2, 0, 13.5] : [-6, 0, 12]),
    base(g, s) { if (s === 2) for (let i = 0; i < 10; i++) g.add(layer(20 - i * 2, i, -4, -3)); if (s === 1) for (let i = 0; i < 5; i++) g.add(layer(20 - i * 2, i)); },
    ruin(big) { K.wipe(big); const g = group(), m = K.m('#C79A5C'); for (let i = 0; i < 8; i++) g.add(layer(17 - i * 2, i, 0, 0, m)); many(g, unit, c1, Array.from({ length: 30 }, (_, i) => i), (i) => { const a = i * 0.7; dm.position.set(Math.sin(a) * (10 + i % 4), 0.4, Math.cos(a) * (10 + i % 4)); dm.rotation.set(i, i, 0); dm.scale.set(1.3, 0.9, 0.9); }); big.add(g); },
    guard: {
      base(g) { pile = group(); g.add(pile); const sm = K.mat('#E3B96E', { flatShading: true }); for (let i = 0; i < 22; i++) { const a = i * 0.2856; add(pile, K.Ic(1, 1), sm, Math.sin(a) * 9.6, 0, Math.cos(a) * 9.6, { s: [3.4, 1 + (i % 3) * 0.2, 2.6] }); } pile.scale.y = 0.4; pots = group(); g.add(pots); for (const x of [-7, 7]) palm(pots, x, 13, 0.7); },
      day(w) { K.weather(w > 3 ? 'sand' : ''); const a = pile.scale.y, b = w * 0.85; return K.anim(0.7, (k) => { pile.scale.y = a + (b - a) * k; K.dirty(); }); },
      act(it) { if (it.k === 'water') { for (const x of [-7, 7]) K.E.spark(x, 5, 13, 40, 3, '#CFF3E6', 1, 7); return K.wait(700); } const a = pile.scale.y; for (let i = 0; i < 6; i++) K.E.spark(Math.sin(i) * 9, 2, Math.cos(i) * 9, 14, 5, '#EBC88E', 0.8, 3); return K.anim(0.7, (k) => { pile.scale.y = a + (0.3 - a) * k; K.dirty(); }); },
    },
    full(n) { const g = group(), top = n * H, d = 20 / n; for (let i = 0; i < n - 1; i++) g.add(layer(20 - i * d, i)); const w = d * U * 1.15; add(g, K.Co(w * 0.8, H * 1.5, 4), c2, 0, top - H + H * 0.75, 0, { r: [0, Math.PI / 4, 0] }); add(g, B(2, 2, 0.5), '#8B6238', 0, 1.3, 8.7); add(g, B(1.2, 1.5, 0.6), '#4A3426', 0, 0.9, 8.75); add(g, B(2.8, 0.5, 0.9), c1, 0, 2.45, 8.8); return g; },
    home(g) {
      K.disc(g, 260, '#EBCB90'); K.terrain(g, 240, 240, 50, 50, (x, z) => { const r = Math.hypot(x, z); return r < 26 ? -0.3 : Math.min(1, (r - 26) / 24) * (Math.sin(x * 0.09 + z * 0.05) * 2 + Math.sin(z * 0.12) * 1.6 + 1.2); }, (x, y) => (y > 2 ? '#F2D59C' : y > 0.6 ? '#E9C88A' : '#E0BB7A'));
      const far = (x, z, s, n) => { for (let i = 0; i < n; i++) add(g, B(s * (1 - i / n), s * 0.62 / n, s * (1 - i / n)), '#DDB67A', x, (i + 0.5) * s * 0.62 / n, z); }; far(-46, -50, 30, 12); far(-84, -72, 26, 12); far(44, -62, 18, 9);
      // 스핑크스
      const s = group(); g.add(s); s.position.set(-25, 0, 5); s.rotation.y = -0.5; const c = '#DDB273'; add(s, B(3, 2.4, 8), c, 0, 1.3, -1); add(s, B(0.9, 0.9, 4.4), c, -1.1, 0.5, 4.4); add(s, B(0.9, 0.9, 4.4), c, 1.1, 0.5, 4.4); add(s, B(2.3, 2.8, 1.8), c, 0, 2.9, 2.6); add(s, K.Co(2.1, 3.2, 4), '#E9C88A', 0, 4.8, 2.5, { r: [0, Math.PI / 4, 0] }); add(s, K.Sp(1.05, 16), c, 0, 4.6, 3.15); for (const e of [-0.4, 0.4]) add(s, K.Sp(0.12, 8), '#4A3426', e, 4.75, 4.1); add(s, B(0.6, 0.08, 0.1), '#9A6B3C', 0, 4.25, 4.1);
      for (const [x, z, q] of [[-20, 17, 1.2], [-23, 14, 0.9], [-17, 21, 1], [22, -14, 1.3], [26, -10, 1], [-30, -8, 1.2], [30, -20, 1.1], [-34, 14, 1.2]]) palm(g, x, z, q); camel(g, -14, 19, 0.3, 1.1); camel(g, -18, 23, 0.1, 1); camel(g, 24, -4, 2.6, 1.1); K.rocks(g, 60, 20, 60, '#D9AE70', 0.9); K.sky(g);
    },
  };
}
