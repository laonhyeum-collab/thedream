// 산등성이를 따라가는 만리장성
export const conf = {
  // 가을 아침 산: 왼쪽에서 비스듬히 드는 햇빛, 바람에 날리는 낙엽
  mood: { light: '#FFD59A', sun: 3.3, hemi: 1.35, glow: ['#FFE9B4', -150, 78, -290, 210], air: { n: 80, kind: 'leaf', cols: ['#E8743B', '#F2A93B', '#C9502F', '#F6C95A'], size: 0.62, fall: 1.1, wind: [3.2, 0.7] }, puff: '#F0DDB6' }, sun: [-36, 32, 24],
  sky: ['#E9B98A', '#FFF0D2'], paint: ['#CDB48A', '#B4553A'], count: 4, fall: { az: 0.05, el: 0.3, d: 38, y: 6 }, guard: { az: 0.12, el: 0.26, d: 56, y: 6 }, spot: [9, 17, 1.5, 0, 18], show: { az: 0.35, el: 0.24, d: 64, y: 6, wide: 18 }, focus: [{ az: 0.1, el: 0.22, d: 34, x: -9, y: 7 }, { az: 0.15, el: 0.24, d: 48, x: -5, y: 6 }, { az: 0.2, el: 0.26, d: 60, y: 6 }], fires: [[-9, 12, 4], [0, 12, 4], [9, 12, 4]], kid: 0.8 };
export function scene(K) {
  const { add, many, B, Co, unit, dm, c1, c2, group, fx } = K, G = 2.5, px = (i) => -13.75 + i * G, pz = (x) => Math.sin(x * 0.24) * 2.6, py = (x) => 5.2 + Math.sin(x * 0.33 + 0.6) * 1.9 + Math.sin(x * 0.12) * 1.2;
  // 산: 성벽 길이 가장 높고 양옆으로 내려가요
  const hill = (x, z) => { const d = Math.abs(z - pz(x)), e = Math.max(0, Math.abs(x) - 15); return Math.max(-0.4, py(Math.max(-16, Math.min(16, x))) * Math.max(0, 1 - Math.pow(Math.max(0, d - 1.1) / 12, 0.8)) * Math.max(0, 1 - e / 8) + (d > 2 ? Math.sin(x * 1.7) * Math.cos(z * 1.3) * 0.45 : 0)); };
  fx.weave(c1, 'brick'); fx.weave(c2, 'rock');
  const land = K.terrain(K.solid, 50, 34, 50, 34, hill, (x, y, z, n) => (y < 0.4 ? '#B9C07C' : n < 0.72 ? '#A9A06A' : (Math.sin(x * 3 + z * 5) > 0 ? '#8FA85E' : '#9DB46A'))); fx.weave(land.material, 'grass');
  const bush = K.ring(80, 6, 17, 0, 6.28).filter(([x, z]) => Math.abs(z - pz(x)) > 3); many(K.solid, K.Ic(0.8, 1), K.mat('#fff', { flatShading: true }), bush, ([x, z], i) => { dm.position.set(x, hill(x, z) + 0.3, z); dm.scale.setScalar(0.6 + (i % 5) * 0.16); }, ['#7F9A50', '#93AB5E', '#D98F4A', '#A9B96C']);
  // 덤불과 성벽 밑 그늘
  fx.shade(K.solid, [...bush.map(([x, z], i) => [x, z, 1.15 + (i % 5) * 0.28]), ...Array.from({ length: 24 }, (_, i) => { const x = px(Math.floor(i / 2)); return [x, pz(x) + (i % 2 ? 1.5 : -1.5), 1.9]; })], hill);
  const dark = K.m('#6E5136'), step = K.m('#B99E74');
  const at = (g, i) => { const x = px(i), dx = 0.2; g.position.set(x, py(x), pz(x)); g.rotation.set(0, -Math.atan2(pz(x + dx) - pz(x - dx), dx * 2), Math.atan2(py(x + dx) - py(x - dx), dx * 2)); return g; };
  const wrap = (f, i) => { const o = group(), g = group(); f(g); at(g, i); o.add(g); return o; };
  const wall = (i) => wrap((g) => {
    add(g, B(2.85, 3, 1.7), c1, 0, 0.1, 0); add(g, B(2.85, 0.16, 1.9), step, 0, 1.5, 0);
    many(g, unit, c1, [0, 1, 2, 3, 4, 5, 6, 7], (k) => { dm.position.set(-1.05 + (k % 4) * 0.7, 1.95, k < 4 ? -0.82 : 0.82); dm.scale.set(0.42, 0.75, 0.24); });
    many(g, unit, step, [0, 1, 2, 3, 4, 5, 6, 7, 8], (k) => { dm.position.set(-1.1 + (k % 3) * 0.95 + (k > 2 && k < 6 ? 0.4 : 0), 0.95 - Math.floor(k / 3) * 0.42, 0.86); dm.scale.set(0.55, 0.05, 0.03); });
  }, i);
  const tower = (i) => { const o = group(), g = group(); const x = px(i); g.position.set(x, py(x), pz(x)); g.rotation.y = -Math.atan2(pz(x + 0.2) - pz(x - 0.2), 0.4); o.add(g);
    add(g, B(2.6, 5.4, 2.7), c1, 0, 1, 0); add(g, B(2.9, 0.22, 3), step, 0, 3.7, 0); many(g, unit, c1, Array.from({ length: 12 }, (_, k) => k), (k) => { const s = Math.floor(k / 3), t = (k % 3 - 1) * 1.0; dm.position.set(s < 2 ? t : (s === 2 ? -1.3 : 1.3), 4.1, s < 2 ? (s ? -1.35 : 1.35) : t); dm.scale.set(s < 2 ? 0.5 : 0.24, 0.6, s < 2 ? 0.24 : 0.5); });
    for (const s of [-1, 1]) for (const w of [-0.7, 0.7]) { add(g, B(0.46, 0.8, 0.06), dark, w, 2.4, s * 1.37); add(g, K.Cy(0.23, 0.23, 0.06, 14), dark, w, 2.8, s * 1.37, { r: [Math.PI / 2, 0, 0] }); }
    add(g, B(1.7, 1.2, 1.7), '#E9D7B2', 0, 4.4, 0); add(g, Co(1.9, 1.1, 4), c2, 0, 5.5, 0, { r: [0, Math.PI / 4, 0] }); add(g, B(1.3, 0.18, 0.18), c2, 0, 6.05, 0); return o; };
  const holes = new Map(), make = (it) => (it.k === 'wall' ? wall(it.x) : tower(it.x));
  return {
    make, high: 7, joy: (M, goals) => (M.guard ? Array.from({ length: 12 }, (_, x) => ({ x })) : goals.length ? goals : [{ x: 2 }, { x: 5 }, { x: 8 }]).map((it) => { const x = px(it.x); return [x, py(x) + 2.4, pz(x)]; }),
    ruin(big) { K.wipe(big); const g = group(); for (let i = 0; i < 12; i++) if (i < 3 || i > 9) g.add(i === 1 || i === 11 ? tower(i) : wall(i)); many(g, unit, c1, Array.from({ length: 26 }, (_, i) => i), (i) => { const x = px(3.2 + i * 0.24); dm.position.set(x, hill(x, pz(x) + Math.sin(i * 5) * 1.6) + 0.3, pz(x) + Math.sin(i * 5) * 1.6); dm.rotation.set(i, i * 2, i * 3); dm.scale.set(0.75, 0.45, 0.45); }); big.add(g); }, dust: (it) => py(px(it.x)) + 1, at: (it) => [px(it.x), pz(px(it.x))],
    kid: (c) => { const x = px(Math.min(12, c.x)); return [x, hill(x, pz(x) + 3.2), pz(x) + 3.2, 0]; },
    full(n) { const g = group(), t = new Set(Array.from({ length: n }, (_, i) => Math.round(((i + 0.5) * 12) / n - 0.5))); for (let i = 0; i < 12; i++) g.add(t.has(i) ? tower(i) : wall(i)); return g; },
    guard: {
      kid: (c) => { const x = px(Math.min(12, c.x)); return [x, hill(x, pz(x) + 3.2), pz(x) + 3.2, 0]; }, at: (it) => [px(it.x), pz(px(it.x))],
      base(g, m) { holes.clear(); m.days?.forEach((d, i) => { if (d !== '구멍') return; const h = wrap((q) => { add(q, B(1.5, 1.7, 1.86), '#4A3426', 0, 0.55, 0.05); many(q, unit, c1, [0, 1, 2, 3, 4], (k) => { dm.position.set(-0.9 + k * 0.45, -1.1 + (k % 2) * 0.2, 1.5); dm.rotation.set(k, k * 2, k); dm.scale.set(0.5, 0.3, 0.3); }); }, i); holes.set(i, h); g.add(h); }); },
      make: (it) => { if (it.k === 'flag') return wrap((q) => { add(q, K.Cy(0.06, 0.06, 2.6, 6), '#6E4A32', 0, 3, 0.7); add(q, B(1.1, 0.7, 0.05), '#D9503C', 0.58, 3.9, 0.7); }, it.x); const h = holes.get(it.x); if (h) h.visible = false; return wrap((q) => add(q, B(1.56, 1.76, 1.9), K.m('#D98A55'), 0, 0.55, 0.05), it.x); },
      day: () => { K.weather('storm'); return K.wait(600); },
    },
    home(g) {
      fx.weave(K.disc(g, 260, '#BFC583').material, 'grass'); const wood = K.ring(120, 27, 100); fx.shade(g, wood.map(([x, z]) => [x, z, 2.7])); K.trees(g, wood, ['#8FA85E', '#A6B86C', '#D59A4F', '#7F9A50']);
      const far = (z, h, c) => K.terrain(g, 240, 34, 46, 6, (x, zz) => Math.max(-1, (Math.abs(Math.sin(x * 0.05 + z)) * h + Math.abs(Math.sin(x * 0.13)) * h * 0.4) * (1 - Math.abs(zz - z) / 17)), (x, y) => (fx.on ? '#' + K.C('#F6E3BE').lerp(K.C(c), Math.min(1, 0.25 + y / h)).getHexString() : c), 0, z); far(-62, 15, '#A9B57C'); far(-92, 26, '#BDBF94'); far(-124, 36, '#D3CDAA'); K.hills(g, ['#C9C28C', '#B9B87E', '#D3C796']); K.sky(g); fx.sky(g);
    },
  };
}
