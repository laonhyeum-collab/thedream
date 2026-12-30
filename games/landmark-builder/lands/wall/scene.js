// 산등성이를 따라가는 만리장성
export const conf = {
  // 맑은 가을 아침: 둥근 장난감 그림체, 바람에 날리는 단풍잎
  toy: true, mood: { light: '#FFF0D0', sun: 2.7, hemi: 1.55, air: { n: 46, kind: 'leaf', cols: ['#F4814A', '#F9B25E', '#EE5A43', '#FAD468'], size: 0.62, fall: 1, wind: [2.6, 0.6] }, puff: '#FFF3DC' }, sun: [-26, 44, 30],
  sky: ['#86D2E6', '#FCF3DA'], paint: ['#E9C488', '#E8503A'], count: 4, fall: { az: 0.05, el: 0.3, d: 38, y: 6 }, guard: { az: 0.12, el: 0.26, d: 56, y: 6 }, spot: [9, 17, 1.5, 0, 18], show: { az: 0.35, el: 0.24, d: 64, y: 6, wide: 18 }, focus: [{ az: 0.1, el: 0.22, d: 34, x: -9, y: 7 }, { az: 0.15, el: 0.24, d: 48, x: -5, y: 6 }, { az: 0.2, el: 0.26, d: 60, y: 6 }], fires: [[-9, 12, 4], [0, 12, 4], [9, 12, 4]], kid: 0.8 };
export function scene(K) {
  const { add, many, Co, dm, c1, c2, group, fx, Toy: Y } = K, { Rb, Ball } = Y, B = Rb, G = 2.5, px = (i) => -13.75 + i * G, pz = (x) => Math.sin(x * 0.24) * 2.6, py = (x) => 5.2 + Math.sin(x * 0.33 + 0.6) * 1.9 + Math.sin(x * 0.12) * 1.2;
  // 산: 성벽 길이 가장 높고 양옆으로 봉긋하게 내려가요
  const soft = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }, side = (x, z) => Math.abs(z - pz(x));
  const hill = (x, z) => { const e = soft((26 - Math.abs(x)) / 12); return py(Math.max(-15, Math.min(15, x))) * Math.pow(soft((15.5 - side(x, z)) / 14.6), 1.35) * e + Math.sin(x * 0.55) * Math.sin(z * 0.5) * 0.35 * e * soft((side(x, z) - 3) / 3) * soft((16 - side(x, z)) / 5); };
  const g0 = K.C('#9BC76B'), g1 = K.C('#AED37C'), g2 = K.C('#86B95F'), path = K.C('#EBCF98');
  K.solid.add(Y.toyLand(64, 44, 112, 78, hill, (x, y, z) => { const q = g0.clone().lerp(g1, soft(y / 7) * 0.9).lerp(g2, soft((Math.sin(x * 0.62 + z * 0.3) * Math.cos(z * 0.55 - x * 0.2) - 0.15) / 0.5) * 0.55 * soft((20 - side(x, z)) / 6)), n = side(x, z) + Math.sin(x * 1.1) * 0.25; return q.lerp(path, soft((2.9 - n) / 0.7) * soft((17 - Math.abs(x)) / 2)); }));
  const slope = (x, z) => side(x, z) > 3.6 && Math.hypot(x / 28, z / 19) < 1, near = Y.scatter(40, 52, 38, 3.1, slope), bush = near.slice(0, 15), balls = bush.flatMap((p, i) => [[p, i, 0, 0.4, 0, 0.85], [p, i, 0.7, 0.3, 0.1, 0.6], [p, i, -0.65, 0.3, 0.15, 0.6]]);
  many(K.solid, Ball(1, 18), Y.tm('#fff', { roughness: 0.6 }), balls, ([[x, z], i, a, y, b, r]) => { dm.position.set(x + a, hill(x + a, z + b) + y, z + b); dm.scale.setScalar(r); }, (p) => ['#6DBB55', '#83CC62', '#F39A4B', '#8CCB5B', '#F6C445'][p[1] % 5]);
  const small = near.slice(15, 34).filter(([x, z]) => z < 0 || Math.abs(x) > 15); Y.toyTrees(many, K.solid, small, ['주황', '초록', '노랑'], hill, 0.62); Y.toyFlowers(many, K.solid, Y.scatter(16, 50, 34, 4, (x, z) => slope(x, z) && z > 3), hill); Y.toyTufts(many, K.solid, Y.scatter(90, 56, 38, 1.4, slope), hill);
  fx.shade(K.solid, [...bush.map(([x, z]) => [x, z, 1.7]), ...small.map(([x, z]) => [x, z, 1.7]), ...Array.from({ length: 24 }, (_, i) => { const x = px(Math.floor(i / 2)); return [x, pz(x) + (i % 2 ? 1.3 : -1.3), 1.9]; })], hill, 0.3);
  const dark = K.m('#8A5A3C'), step = K.m('#FFF1D2'), gold = K.m('#FFC53D'), red = K.m('#EE5A43');
  const at = (g, i) => { const x = px(i), dx = 0.2; g.position.set(x, py(x) + 0.75, pz(x)); g.rotation.set(0, -Math.atan2(pz(x + dx) - pz(x - dx), dx * 2), Math.atan2(py(x + dx) - py(x - dx), dx * 2)); return g; };
  const wrap = (f, i) => { const o = group(), g = group(); f(g); at(g, i); o.add(g); return o; };
  // 도톰한 벽돌: 벽 색을 바꾸면 함께 바뀌어요
  const bricks = (g, list) => many(g, B(0.74, 0.36, 0.14, 0.06, 1), c1, list, ([x, y, z, r = 0]) => { dm.position.set(x, y, z); dm.rotation.y = r; }, ['#FFFFFF', '#F1E2CB', '#FFEFD8', '#E9D3B4']);
  const wall = (i) => wrap((g) => {
    add(g, B(2.8, 3, 1.7, 0.16), c1, 0, 0.1, 0); add(g, B(2.86, 0.26, 2, 0.12), step, 0, 1.55, 0);
    many(g, B(0.52, 0.72, 0.36, 0.13), c1, [0, 1, 2, 3, 4, 5], (k) => dm.position.set(-0.9 + (k % 3) * 0.9, 1.95, k < 3 ? -0.8 : 0.8));
    bricks(g, [[-0.78, 1.02], [0.52, 0.98], [-0.2, 0.5], [0.95, 0.42], [-0.95, 0.02], [0.35, -0.06], [-0.35, -0.55]].flatMap(([x, y]) => [[x, y, 0.83], [-x, y, -0.83]]));
  }, i);
  const lantern = (g, x, y, z) => { add(g, Ball(0.3, 18), red, x, y, z, { s: [1, 0.86, 1] }); add(g, K.Cy(0.14, 0.14, 0.09, 12), gold, x, y + 0.26, z); add(g, K.Cy(0.14, 0.14, 0.09, 12), gold, x, y - 0.26, z); };
  const tower = (i) => { const o = group(), g = group(), x = px(i); g.position.set(x, py(x) + 0.75, pz(x)); g.rotation.y = -Math.atan2(pz(x + 0.2) - pz(x - 0.2), 0.4); o.add(g);
    add(g, B(2.6, 5.4, 2.7, 0.22), c1, 0, 1, 0); add(g, B(3, 0.34, 3.1, 0.15), step, 0, 3.72, 0);
    many(g, B(0.56, 0.66, 0.4, 0.14), c1, Array.from({ length: 12 }, (_, k) => k), (k) => { const s = Math.floor(k / 3), t = (k % 3 - 1) * 1.05; dm.position.set(s < 2 ? t : (s === 2 ? -1.28 : 1.28), 4.15, s < 2 ? (s ? -1.33 : 1.33) : t); dm.rotation.y = s < 2 ? 0 : Math.PI / 2; });
    for (const s of [-1, 1]) for (const w of [-0.62, 0.62]) { add(g, B(0.62, 0.8, 0.12, 0.05), step, w, 2.3, s * 1.34); add(g, K.Cy(0.31, 0.31, 0.12, 20), step, w, 2.68, s * 1.34, { r: [Math.PI / 2, 0, 0] }); add(g, B(0.42, 0.72, 0.14, 0.05), dark, w, 2.3, s * 1.36); add(g, K.Cy(0.21, 0.21, 0.14, 18), dark, w, 2.66, s * 1.36, { r: [Math.PI / 2, 0, 0] }); }
    bricks(g, [[-0.75, 1.35], [0.62, 1.1], [-0.15, 0.62], [0.8, 0.12], [-0.8, -0.05]].flatMap(([a, y]) => [[a, y, 1.33], [-a, y, -1.33], [1.28, y, a, Math.PI / 2], [-1.28, y, a, Math.PI / 2]]));
    add(g, B(1.7, 1.3, 1.7, 0.16), '#FFF1D2', 0, 4.6, 0); for (const a of [-0.78, 0.78]) for (const b of [-0.78, 0.78]) add(g, K.Cy(0.11, 0.11, 1.3, 12), red, a, 4.6, b); add(g, B(0.6, 0.8, 0.1, 0.05), dark, 0, 4.45, 0.84);
    add(g, Y.Eave(1.75, 1.25, 0.42), c2, 0, 5.2, 0); add(g, B(3.3, 0.16, 3.3, 0.08), gold, 0, 5.18, 0); add(g, Ball(0.24, 18), gold, 0, 6.55, 0); lantern(g, -1.5, 4.72, 1.5); lantern(g, 1.5, 4.72, 1.5); return o; };
  const holes = new Map(), make = (it) => (it.k === 'wall' ? wall(it.x) : tower(it.x));
  return {
    make, high: 7, joy: (M, goals) => (M.guard ? Array.from({ length: 12 }, (_, x) => ({ x })) : goals.length ? goals : [{ x: 2 }, { x: 5 }, { x: 8 }]).map((it) => { const x = px(it.x); return [x, py(x) + 2.4, pz(x)]; }),
    ruin(big) { K.wipe(big); const g = group(); for (let i = 0; i < 12; i++) if (i < 3 || i > 9) g.add(i === 1 || i === 11 ? tower(i) : wall(i)); many(g, B(0.74, 0.44, 0.44, 0.13), c1, Array.from({ length: 26 }, (_, i) => i), (i) => { const x = px(3.2 + i * 0.24); dm.position.set(x, hill(x, pz(x) + Math.sin(i * 5) * 1.6) + 0.3, pz(x) + Math.sin(i * 5) * 1.6); dm.rotation.set(i, i * 2, i * 3); }); big.add(g); }, dust: (it) => py(px(it.x)) + 1, at: (it) => [px(it.x), pz(px(it.x))],
    kid: (c) => { const x = px(Math.min(12, c.x)); return [x, hill(x, pz(x) + 3.2), pz(x) + 3.2, 0]; },
    full(n) { const g = group(), t = new Set(Array.from({ length: n }, (_, i) => Math.round(((i + 0.5) * 12) / n - 0.5))); for (let i = 0; i < 12; i++) g.add(t.has(i) ? tower(i) : wall(i)); return g; },
    guard: {
      kid: (c) => { const x = px(Math.min(12, c.x)); return [x, hill(x, pz(x) + 3.2), pz(x) + 3.2, 0]; }, at: (it) => [px(it.x), pz(px(it.x))],
      base(g, m) { holes.clear(); m.days?.forEach((d, i) => { if (d !== '구멍') return; const h = wrap((q) => { add(q, B(1.5, 1.7, 1.86), '#7A4B34', 0, 0.55, 0.05); many(q, B(0.5, 0.34, 0.34, 0.1), c1, [0, 1, 2, 3, 4], (k) => { dm.position.set(-0.9 + k * 0.45, -1.1 + (k % 2) * 0.2, 1.5); dm.rotation.set(k, k * 2, k); }); }, i); holes.set(i, h); g.add(h); }); },
      make: (it) => { if (it.k === 'flag') return wrap((q) => { add(q, K.Cy(0.06, 0.06, 2.6, 6), '#B97F4C', 0, 3, 0.7); add(q, B(1.1, 0.7, 0.05), '#EE5A43', 0.58, 3.9, 0.7); }, it.x); const h = holes.get(it.x); if (h) h.visible = false; return wrap((q) => add(q, B(1.56, 1.76, 1.9), K.m('#F79A56'), 0, 0.55, 0.05), it.x); },
      day: () => { K.weather('storm'); return K.wait(600); },
    },
    home(g) {
      K.disc(g, 260, '#9BC76B'); const wood = Y.scatter(80, 190, 150, 6, (x, z) => { const q = Math.hypot(x, z); return q > 31 && q < 98 && z > -60 && !(z > 12 && Math.abs(x) < z * 0.9 + 6); }, 0, -12); fx.shade(g, wood.map(([x, z]) => [x, z, 3.1]), undefined, 0.3); Y.toyTrees(many, g, wood, ['초록', '주황', '연두', '노랑', '진초록', '주황', '초록'], undefined, 1.25); Y.toyFlowers(many, g, Y.scatter(26, 90, 60, 5, (x, z) => Math.hypot(x / 32, z / 21) > 1)); Y.toyTufts(many, g, Y.scatter(140, 110, 80, 2.4, (x, z) => Math.hypot(x / 32, z / 21) > 1, 0, 8));
      // 봉긋한 먼 산 세 겹: 멀수록 옅어요
      const P = []; [[-72, 15, 11, 19, '#8CC87E'], [-106, 17, 20, 24, '#A5D69C'], [-142, 22, 33, 31, '#BFE2C4']].forEach(([z, w, h, gap, c], k) => { for (let x = -170; x <= 170; x += gap) { const r = Math.abs(Math.sin(x * 0.7 + k * 2)); P.push([x + r * 8, z - r * 12, w * (0.9 + r * 0.7), h * (0.55 + r * 0.6), c]); } }); Y.toyPeaks(many, g, P);
      K.hills(g, ['#B4DDA8', '#A9D898', '#CDE9CC'], 10, 20); K.sky(g); fx.sky(g);
    },
  };
}
