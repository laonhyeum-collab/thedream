// 경주 첨성대와 별
export const conf = {
  // 노을 지는 경주의 들판: 노란 꽃밭, 둥근 옛 무덤, 기와집과 소나무
  toy: true, mood: { air: { n: 60, kind: 'dot', cols: ['#FFE08A', '#FFF1C0', '#FFC95A'], size: 0.18, fall: -0.12, wind: [0.9, 0.3] }, puff: '#E9DCC0' }, sun: [-32, 24, 30],
  real: { flat: 0.74, sunDir: [-0.55, 0.17, -0.82], cloud: 0.5, glow: '#FF9E5A', lit: '#FFE9D2', dim: '#B98C86', sunC: '#FFCB98', sun: 4.6, env: 0.85, hemi: 0.4, near: 80, far: 300, expo: 1.06, floor: '#8E8A4C', skin: [['rock', { s: 2.2, wear: 0.6, k: 0.7 }], null] },
  sky: ['#4E8FB0', '#FFD0A0'], paint: ['#BEB19C', '#FFD766'], mat2: { emissive: '#FFC23A', emissiveIntensity: 0.55 }, count: 0, spot: [8, 13, 1.35, 0, 16], show: { az: 0.45, el: 0.12, d: 50, y: 6.6, wide: 13 }, focus: [0, 1, 2].map(() => ({ az: 0.35, el: 0.14, d: 42, y: 5.4 })), fall: { az: 0.35, el: 0.16, d: 38, y: 5.6 }, guard: { az: 0.35, el: 0.1, d: 48, y: 7 }, fires: [[5, 3, 9], [-5, 3, 9]] };
export function scene(K) {
  const { add, many, dm, c1, c2, group, B, THREE, Real: L } = K, unit = K.Toy.Rb(1, 1, 1, 0.06, 1), H = 1.12, Y = 0.75, tone = ['#FFFFFF', '#DCD0BC', '#F4EADA', '#C9BDA8', '#FBF6EC'];
  const ringG = (w, i) => { const g = group(), r = w * 0.4, n = Math.max(8, Math.round(w * 1.7)), a = 6.283 / n; if (w <= 0) return g; add(g, K.Cy(r - 0.22, r - 0.2, H, 24), c1, 0, Y + (i + 0.5) * H, 0); many(g, unit, c1, Array.from({ length: n }, (_, k) => k), (k) => { const t = a * (k + (i % 2) * 0.5); dm.position.set(Math.sin(t) * (r - 0.3), Y + (i + 0.5) * H, Math.cos(t) * (r - 0.3)); dm.rotation.y = t; dm.scale.set(2 * r * Math.tan(a / 2) * 0.96, H * 0.95, 0.7); }, (k) => tone[(k * 3 + i) % 5]); return g; };
  const W = [10, 9, 8, 7, 6, 5, 5, 5, 5], sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * 0.6283, r = i % 2 ? 0.42 : 1; sh[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } sh.closePath();
  const star = (a, m = c2, r = 11.5) => { const g = group(), t = (-60 + a) * Math.PI / 180, k = add(g, new THREE.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 2 }), m, Math.sin(t) * r, 5 + Math.cos(t) * r * 0.95, 0, { cast: false }); k.userData.star = true; return g; };
  const foot = (g) => { add(g, B(9.4, 0.4, 9.4), c1, 0, 0.2, 0); add(g, B(8.6, 0.4, 8.6), c1, 0, 0.58, 0); };
  const extra = (g) => { add(g, B(1.35, 1.4, 0.7), '#4A3426', 0, Y + 4.95 * H, 2.12); for (const [w, h, x, y] of [[1.9, 0.22, 0, 0.8], [1.9, 0.22, 0, -0.8]]) add(g, B(w, h, 0.6), c1, x, Y + 4.95 * H + y, 2.3); for (const [i, e] of [[0, 1], [1, 1]]) for (const s of [-1, 1]) add(g, i ? B(0.55, 0.5, 5) : B(5, 0.5, 0.55), c1, i ? s * 1.35 : 0, Y + 9 * H + 0.25 + i * 0.5, i ? 0 : s * 1.35); };
  const tower = (g) => { W.forEach((w, i) => g.add(ringG(w, i))); extra(g); }; let live = [];
  foot(K.solid); let lit = false;
  return {
    high: 6, make: (it) => (it.k === 'star' ? star(it.a) : ringG(it.w, it.i)), dust: (it) => (it.k === 'star' ? 12 : Y + it.i * H), at: () => [0, 0], kid: () => [-6.8, 0, 6.5, 0.5],
    base() {}, bonus: (g, s, m) => { if (m.mine) return K.wait(300); const e = group(); extra(e); g.add(e); return K.drop(e, 6, 10, 2, 0.6); },
    ruin(big) { K.wipe(big); const g = group(), t = group(); W.forEach((w, i) => g.add(ringG(w, i))); g.rotation.z = 0.05; extra(t); t.children.slice(-4).forEach((k, i) => { k.position.x += [0.5, -0.6, 0.35, 0.8][i]; k.rotation.y = 0.12 * (i % 2 ? 1 : -1); }); g.add(t); big.add(g); K.rocks(big, 10, 6, 11, '#C9BBA2', 0.7); },
    guard: {
      kid: () => [-6.8, 0, 6.5, 0.5], at: () => [0, 0],
      base() { if (lit) K.E.night(false); lit = false; },
      make(it) { if (it.k !== 'prop') return null; const g = group(); for (let i = 0; i < 6; i++) { const p = group(); g.add(p); p.rotation.y = i * 1.047 + 0.52; add(p, K.Cy(0.2, 0.26, 7.6, 8), L.pbr('#A56A3C', 'wood'), 0, 3.6, 5.3, { r: [-0.42, 0, 0] }); add(p, B(1.1, 0.4, 1.1), '#E9A93A', 0, 0.25, 6.9); } add(g, K.To(3.6, 0.14, 40), '#8A5A3C', 0, 6.3, 0, { r: [Math.PI / 2, 0, 0] }); return g; },
      act(it) { if (it.k !== 'watch') return null; const g = group(); for (let i = 0; i < 7; i++) g.add(star(i * 20, c2, 11.5)); K.now.add(g); return K.anim(0.9, (k) => { g.children.forEach((s, i) => s.children[0].scale.setScalar(Math.max(0.01, Math.min(1, k * 2 - i * 0.14)))); K.dirty(); }); },
      day(w) { const n = /밤$/.test(w); K.weather(w === '태풍' || w === '둘 다' ? 'storm' : w === '흐린 밤' ? 'rain' : ''); if (n !== lit) K.E.night(n); lit = n; return /지진|둘 다/.test(w) ? K.quake(0.8, 0.35) : K.wait(500); },
    },
    full(n) { const g = group(); tower(g); live = Array.from({ length: n }, (_, i) => { const s = star(n > 1 ? i * 120 / (n - 1) : 60); g.add(s); return s.children[0]; }); return g; }, start(s) { if (s < 3) live = []; },
    frame(T) { K.S.traverse((x) => { if (x.userData.star && x.material === c2) x.rotation.z = Math.sin(T * 1.6 + x.position.x) * 0.22; }); },
    home(g) {
      const n2 = L.noise, TB = [[-34, -28, 13], [-14, -46, 17], [18, -50, 13], [40, -32, 15], [-54, 0, 12], [62, -60, 20], [-66, -54, 21]], dome = (x, z) => TB.reduce((m, [a, b, r]) => { const d = Math.hypot(x - a, z - b) / r; return d < 1 ? Math.max(m, Math.pow(Math.cos(d * 1.5708), 0.75) * r * 0.62) : m; }, 0);
      const H = L.vista(g, { flat: 30, rise: 105, h: 30, low: 1.3, cols: ['#8E9A46', '#B3AE5C', '#9A8F78', '#D2B684'], n: 220, cz: -56, cut: (x, z, y) => y + dome(x, z), mix: (x, y, z, s) => { const r = Math.hypot(x, z); return [r < 9 ? 0.7 : Math.abs(r - 12.2) < 1.5 || (Math.abs(x + 1) < 1.3 && z > 12) ? 1 : 0, dome(x, z) > 0.4 ? 0 : Math.max(0, (s - 0.35) * 3)]; } });
      const S = K.Toy.scatter, grave = (x, z) => dome(x, z) > 0.1, field = (x, z) => { const r = Math.hypot(x, z); return r > 14.6 && r < 34 && !(Math.abs(x + 1) < 2 && z > 0) && !grave(x, z) && n2('fbm', x * 0.03 + 0.2, z * 0.03) > 0.4; };
      const fl = S(1500, 68, 60, 0.62, field, 0, 2); L.tufts(g, fl, { hAt: H, s: 0.7, cols: ['#A9B85A', '#BCC66A', '#93A54E'] }); L.flowers(g, fl, { hAt: H, s: 1, y: 0.5, cols: ['#FFD23C', '#FFC928', '#FFDE6A', '#FFF0C0'] }); L.tufts(g, S(900, 90, 70, 0.7, (x, z) => !field(x, z) && Math.hypot(x, z) > 14 && !(Math.abs(x + 1) < 2 && z > 0), 0, -4), { hAt: H, s: 0.6, cols: ['#B9C06A', '#D2C87A', '#A3AE58'] });
      const J = S(210, 230, 170, 4.6, (x, z) => Math.hypot(x, z) > 40 && !grave(x, z) && !(z > 24 && Math.abs(x) < 34), 0, -30); L.trees(g, J.filter(([x, z]) => Math.hypot(x, z) < 72), { hAt: H, s: 1.15, fir: 0.5 }); L.trees(g, J.filter(([x, z]) => Math.hypot(x, z) >= 72), { hAt: H, s: 1.25, fir: 0.5, cast: false, far: true });
      // 기와집
      const wall = L.pbr('#F4E6CC', 'soil', { k: 0.3, wear: 0.35 }), wd = L.pbr('#7A4E32', 'wood', { wear: 0.3 }), tileM = L.pbr('#5C544C', 'tile', { uv: false, s: 1.2, wear: 0.4 }), stone = L.pbr('#A89C88', 'block', { wear: 0.5 }), eave = K.Toy.Eave(1, 1, 0.22);
      for (const [x, z, r] of [[-30, 14, 0.9], [-37, 21, 0.7], [34, -8, -0.8], [41, 1, -0.9], [31, 12, -1.2]]) { const h = group(); g.add(h); h.position.set(x, H(x, z), z); h.rotation.y = r; h.scale.setScalar(1.15); add(h, B(8, 0.7, 5), stone, 0, 0.2, 0); add(h, B(7, 2.4, 3.8), wall, 0, 1.7, 0); for (const s of [-1, 1]) for (const k of [-3.45, -1.2, 1.2, 3.45]) add(h, K.Cy(0.16, 0.17, 2.5, 12), wd, k, 1.75, s * 1.95); add(h, B(7.2, 0.24, 0.24), wd, 0, 2.86, 1.95); for (const k of [-2.3, 2.3]) { add(h, B(1.5, 1.1, 0.1), '#FFF3DA', k, 1.85, 1.95); for (const q of [-0.5, 0, 0.5]) add(h, B(0.06, 1.1, 0.14), wd, k + q, 1.85, 1.95); } add(h, B(1.8, 2, 0.12), wd, 0, 1.6, 1.96); add(h, eave, tileM, 0, 2.85, 0, { s: [5.1, 2, 3.4] }); add(h, B(4.4, 0.3, 0.4), tileM, 0, 4.72, 0); }
      L.rocks(g, S(40, 70, 60, 3, (x, z) => Math.hypot(x, z) > 9 && Math.hypot(x, z) < 34 && !(z > 8 && Math.abs(x) < 12)).map(([x, z], i) => [x, z, 0.35 + (i % 3) * 0.2]), { hAt: H, col: '#B0A48E' }); L.mist(g, [[-40, 3, -40, 120, 12, 0.4], [40, 4, -48, 130, 14, 0.45], [0, 6, -96, 280, 28, 0.6]], '#FFDCB8'); K.fx.sky(g);
    },
  };
}
