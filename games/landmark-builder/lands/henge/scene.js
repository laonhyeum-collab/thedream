// 스톤헨지: 둥글게 선 큰 돌
export const conf = { sky: ['#EDB98A', '#FFEFD2'], sun: [-24, 30, 30], paint: ['#B8AD9A', '#C9BEA8'], mat1: { flatShading: true }, mat2: { flatShading: true }, count: 12, spot: [11, 15, 1.35, 0, 17], show: { az: 0.5, el: 0.22, d: 58, y: 3.4, wide: 16 }, focus: [0, 1, 2].map(() => ({ az: 0.3, el: 0.38, d: 50, y: 2 })), fall: { az: 0.35, el: 0.2, d: 40, y: 3 }, guard: { az: 0.1, el: 0.24, d: 54, y: 3.4, z: 4 }, fires: [[0, 4, 0], [7, 3, 12], [-7, 3, 12]] };
export function scene(K) {
  const { add, dm, many, group, c1, c2, THREE, m } = K, U = 1.08;
  // 울퉁불퉁한 돌
  const slab = (w, h, d, s) => { const g = new THREE.BoxGeometry(w, h, d, 3, 6, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), t = 1 - (y / h + 0.5) * 0.14, n = Math.sin(x * 5.1 + y * 2.3 + z * 4.7 + s * 3) * 0.09; p.setXYZ(i, x * t + n, y + (Math.abs(y) > h * 0.49 ? n * 0.7 : 0), z * t + n); } g.computeVertexNormals(); return g; };
  const pos = (a, r) => { const t = a * Math.PI / 180; return [Math.sin(t) * r * U, Math.cos(t) * r * U, t]; };
  const stone = (it) => { const g = group(), [x, z, t] = pos(it.a, it.r), inn = it.r < 8, h = inn ? 6.2 : 4.7; add(g, slab(inn ? 2 : 2.1, h, 1.1, it.a), c1, x, h / 2 - 0.1, z, { r: [0, t, 0] }); return g; };
  const lintels = (n, r, h) => { const g = group(); for (let i = 0; i < n; i++) { const [x, z, t] = pos((i + 0.5) * 360 / n, r * Math.cos(Math.PI / n)); add(g, slab(2 * r * U * Math.sin(Math.PI / n) * 0.985, 0.95, 1.25, i), c2, x, h + 0.42, z, { r: [0, t, 0] }); } return g; };
  add(K.solid, new THREE.CircleGeometry(17.5, 56), '#B8C478', 0, 0.01, 0, { r: [-Math.PI / 2, 0, 0], cast: false }); add(K.solid, new THREE.RingGeometry(14.4, 16, 56), '#D6CB94', 0, 0.02, 0, { r: [-Math.PI / 2, 0, 0], cast: false }); const small = K.ring(40, 1, 17, 0, 6.28); many(K.solid, K.Ic(0.24, 0), K.mat('#fff', { flatShading: true }), small, ([x, z]) => dm.position.set(x, 0.12, z), ['#F6E9B8', '#A9B768', '#FFF9E4', '#F2C96A']);
  let row = [], len = 5, now = -1, plate = null, board = null; const rx = (i, n = len) => (i - (n - 1) / 2) * Math.min(4.2, 27 / n), show = (n) => { if (plate) board.remove(plate); plate = K.label(board, `${n}도`, rx(Math.max(0, now)), 6.2, 15, 1.7); K.dirty(); };
  return {
    high: 7, make: stone, at: (it) => pos(it.a, it.r), dust: () => 0.2, kid: (c) => { const [x, z] = pos(c.a, c.r + (c.r > 8 ? 2.6 : 2.2)); return [x, 0, z, Math.atan2(-x, -z) + Math.PI]; },
    base(g, s, m) { for (const it of m?.goal || []) { const [x, z] = pos(it.a, it.r); K.spotRing(x, z, 0.06, 1.15); } },
    async bonus(g, s, m) { if (m.mine || s === 1) return K.wait(400); const n = s ? 10 : 12, l = lintels(n, 10, 4.6); g.add(l); return K.drop(l, 6, 4.6, 9, 0.8); },
    ruin(big) { K.wipe(big); const g = group(); for (let i = 0; i < 12; i++) if (![2, 5, 8, 9].includes(i)) g.add(stone({ a: i * 30, r: 10 })); for (let i = 0; i < 5; i++) { const c = i * 72 + 36; if (!i) continue; g.add(stone({ a: c - 13, r: 5.2 }), stone({ a: c + 13, r: 5.2 })); const [x, z, t] = pos(c, 5.2); add(g, slab(4.5, 1, 1.35, i), c2, x, 6.5, z, { r: [0, t, 0] }); } for (const [x, z, r] of [[2, 7.4, 0.3], [5.4, 6.2, 0.9]]) add(g, slab(2, 6.2, 1.1, x), c1, x, 0.6, z, { r: [Math.PI / 2, 0, r] }); add(g, slab(4.5, 1, 1.35, 3), c2, 6.5, 0.6, 11, { r: [0.1, 0.7, 0.05] }); big.add(g); },
    guard: {
      daily: false, kid: (c) => [rx(Math.max(0, (c.day || 1) - 1)) - 1.8, 0, 17.4, 0.3],
      base(g, m) { const D = m.days || [10, -10, 5, -15, 15]; row = D.map((w, i) => { const p = group(); p.position.set(rx(i, D.length), 0, 15); add(p, slab(1.7, 4, 1, i), c1, 0, 1.9, 0); p.rotation.z = -w * Math.PI / 180; g.add(p); return p; }); len = D.length; now = -1; plate = null; board = g; },
      day(w, k) { now = k - 1; show(w); return K.wait(350); },
      act(it) { if (it.k === 'ask') { K.E.onHit?.(); show(it.t, true); return K.wait(400); } const p = row[Math.max(0, now)], a = p.rotation.z, b = a - it.n * Math.PI / 180; K.E.onHit?.(); return K.anim(0.45, (k) => { p.rotation.z = a + (b - a) * k; if (k >= 1) show(Math.round(-b * 180 / Math.PI)); K.dirty(); }); },
    },
    full(n) { const g = group(); for (let i = 0; i < n; i++) g.add(stone({ a: i * 360 / n, r: 10 })); g.add(lintels(n, 10, 4.6)); for (let i = 0; i < 5; i++) { const c = i * 72 + 36; g.add(stone({ a: c - 13, r: 5.2 }), stone({ a: c + 13, r: 5.2 })); const [x, z, t] = pos(c, 5.2); add(g, slab(4.5, 1, 1.35, i), c2, x, 6.5, z, { r: [0, t, 0] }); } return g; },
    home(g) {
      K.disc(g, 260, '#AEBF6E'); K.terrain(g, 260, 260, 44, 44, (x, z) => { const r = Math.hypot(x, z); return r < 24 ? -0.4 : Math.min(1, (r - 24) / 40) * (Math.sin(x * 0.045 + 1) * 3 + Math.cos(z * 0.05) * 2.4 + 1.5) - 0.2; }, (x, y) => (y > 3 ? '#C3CD84' : y > 1 ? '#B4C374' : '#A6B968'));
      const sheep = K.ring(26, 24, 48).map(([x, z]) => [x, z]); many(g, K.Ic(0.85, 1), K.mat('#FFFDF4', { flatShading: true }), sheep, ([x, z], i) => { dm.position.set(x, 1.6, z); dm.scale.set(1.3, 0.95, 0.95); dm.rotation.y = i; }); many(g, K.Sp(0.38, 10), '#4A3A30', sheep, ([x, z], i) => dm.position.set(x + Math.cos(i) * 1.15, 1.75, z - Math.sin(i) * 1.15)); many(g, K.Cy(0.1, 0.1, 0.9, 5), '#4A3A30', sheep.flatMap((p, i) => [[p, i, 0.5], [p, i, -0.5]]), ([[x, z], i, s]) => dm.position.set(x + Math.cos(i) * s, 0.7, z - Math.sin(i) * s)); K.trees(g, K.ring(60, 60, 115), ['#8FA85E', '#A6B86C', '#7F9A50'], '#8A6A48', () => 1.5); K.hills(g, ['#B9C27E', '#A9B870', '#CBCB92'], 8, 20); add(g, slab(2, 4.4, 1.4, 5), m('#B0A591', { flatShading: true }), 24, 2, 26); K.sky(g);
    },
  };
}
