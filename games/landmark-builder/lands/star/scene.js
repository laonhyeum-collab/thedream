// 경주 첨성대와 별
export const conf = { sky: ['#E9C08E', '#FFF3DC'], paint: ['#C9BBA2', '#FFD766'], mat2: { emissive: '#FFC23A', emissiveIntensity: 0.55 }, count: 0, spot: [8, 13, 1.35, 0, 16], show: { az: 0.45, el: 0.12, d: 50, y: 6.6, wide: 13 }, focus: [0, 1, 2].map(() => ({ az: 0.35, el: 0.14, d: 42, y: 5.4 })), fall: { az: 0.35, el: 0.16, d: 38, y: 5.6 }, guard: { az: 0.35, el: 0.1, d: 48, y: 7 }, fires: [[5, 3, 9], [-5, 3, 9]] };
export function scene(K) {
  const { add, many, unit, dm, c1, c2, group, B, THREE } = K, H = 1.12, Y = 0.75, tone = ['#FFFFFF', '#EFE6D6', '#F8F1E4', '#E4D9C6', '#FBF6EC'];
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
      make(it) { if (it.k !== 'prop') return null; const g = group(); for (let i = 0; i < 6; i++) { const p = group(); g.add(p); p.rotation.y = i * 1.047 + 0.52; add(p, K.Cy(0.2, 0.26, 7.6, 8), '#B5743F', 0, 3.6, 5.3, { r: [-0.42, 0, 0] }); add(p, B(1.1, 0.4, 1.1), '#E9A93A', 0, 0.25, 6.9); } add(g, K.To(3.6, 0.14, 40), '#8A5A3C', 0, 6.3, 0, { r: [Math.PI / 2, 0, 0] }); return g; },
      act(it) { if (it.k !== 'watch') return null; const g = group(); for (let i = 0; i < 7; i++) g.add(star(i * 20, c2, 11.5)); K.now.add(g); return K.anim(0.9, (k) => { g.children.forEach((s, i) => s.children[0].scale.setScalar(Math.max(0.01, Math.min(1, k * 2 - i * 0.14)))); K.dirty(); }); },
      day(w) { const n = /밤$/.test(w); K.weather(w === '태풍' || w === '둘 다' ? 'storm' : w === '흐린 밤' ? 'rain' : ''); if (n !== lit) K.E.night(n); lit = n; return /지진|둘 다/.test(w) ? K.quake(0.8, 0.35) : K.wait(500); },
    },
    full(n) { const g = group(); tower(g); live = Array.from({ length: n }, (_, i) => { const s = star(n > 1 ? i * 120 / (n - 1) : 60); g.add(s); return s.children[0]; }); return g; }, start(s) { if (s < 3) live = []; },
    frame(T) { K.S.traverse((x) => { if (x.userData.star && x.material === c2) x.rotation.z = Math.sin(T * 1.6 + x.position.x) * 0.22; }); },
    home(g) {
      K.disc(g, 260, '#B9C47E'); K.disc(g, 30, '#CBD28C', -0.02); add(g, new THREE.RingGeometry(11, 13.4, 48), '#E6D2A2', 0, 0.01, 0, { r: [-Math.PI / 2, 0, 0], cast: false });
      // 대릉원처럼 둥근 옛 무덤
      for (const [x, z, r] of [[-34, -28, 13], [-14, -44, 16], [18, -46, 12], [40, -30, 15], [-52, 0, 12], [60, -58, 20], [-64, -50, 20]]) add(g, K.Sp(r, 32), '#A9BB6C', x, -r * 0.35, z, { s: [1, 0.9, 1] });
      const fl = K.ring(320, 16, 34, 1.2, 6); many(g, K.Ic(0.26, 0), '#fff', fl, ([x, z], i) => { dm.position.set(x, 0.3 + (i % 3) * 0.1, z); }, ['#F2C14E', '#F2C14E', '#F6E6C0', '#E98A6A']); K.trees(g, K.ring(80, 40, 110), ['#8FA85E', '#A6B86C', '#D98F4A', '#C9A04E']);
      // 기와집
      for (const [x, z, r] of [[-30, 14, 0.7], [-36, 20, 0.6], [34, -6, -0.8], [40, 2, -0.9]]) { const h = group(); g.add(h); h.position.set(x, 0, z); h.rotation.y = r; add(h, B(7, 2.4, 4), '#FFF3DC', 0, 1.6, 0); for (const k of [-3.4, -1.2, 1.2, 3.4]) add(h, B(0.25, 2.5, 0.2), '#8A5A3C', k, 1.6, 2.02); add(h, B(1.6, 1.8, 0.1), '#C99A5E', 0, 1.4, 2.05); const q = new THREE.CylinderGeometry(3.4, 3.4, 8.4, 3); q.rotateZ(Math.PI / 2); add(h, q, '#5B4A3C', 0, 3.5, 0, { s: [1, 0.55, 0.95], r: [Math.PI / 2 * 0, 0, 0] }); } K.hills(g, ['#B7C184', '#A9B676', '#C9CC94']); K.sky(g);
    },
  };
}
