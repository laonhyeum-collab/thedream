// 바다에서 솟는 제주 화산섬
export const conf = { sky: ['#D9D3AE', '#FFF1D8'], paint: ['#8FAE5C', '#F7CE3E'], count: 3, spot: [11, 14, 1.3, 0.3, 18], show: { az: 0.4, el: 0.24, d: 62, y: 4.5, wide: 18 }, focus: [0, 1, 2].map(() => ({ az: 0.3, el: 0.3, d: 40, y: 2, z: 9 })), fall: { az: 0.3, el: 0.3, d: 40, y: 2, z: 9 }, guard: { az: 0.36, el: 0.24, d: 48, y: 4, x: 2, z: 5 }, fires: [[0, 11, 0], [8, 4, 10], [-8, 4, 10]] };
export function scene(K) {
  const { add, many, dm, group, c1, c2, B, Cy, THREE, E } = K, R = 16, hy = (x, z, up) => { const a = Math.atan2(z, x), r = Math.hypot(x, z) * (1 + Math.sin(a * 5) * 0.035 + Math.sin(a * 3 + 1) * 0.04), t = Math.max(0, 1 - r / R); const cone = Math.pow(Math.max(0, 1 - r / 9.5), 1.25) * 9.2, c = Math.min(1.1, t * 5) + t * 1.6 + Math.min(cone, 6.6) - (r < 1.7 ? (1.7 - r) * 1.1 : 0); return r > R ? -0.8 : c + (r < 14 && r > 3 ? Math.sin(x * 1.9) * Math.cos(z * 2.1) * 0.16 : 0); };
  const isle = group(), rockIsle = group(), greenIsle = group(); K.solid.add(isle); isle.add(rockIsle, greenIsle);
  K.terrain(rockIsle, 34, 34, 44, 44, hy, (x, y) => (y > 6 ? '#8B4B34' : (x * 7 + y * 5) % 2 > 1 ? '#5E4B40' : '#6B564A'));
  const gt = K.terrain(greenIsle, 34, 34, 44, 44, hy, (x, y, z, n) => (y < 0.75 ? '#EBD9AE' : y > 6.2 ? '#C9B49A' : n < 0.7 ? '#DDE6C0' : Math.sin(x * 3 + z * 4) > 0 ? '#FFFFFF' : '#EDF3D6')); gt.material = Object.assign(c1, { vertexColors: true, flatShading: true }); c1.needsUpdate = true;
  add(greenIsle, new THREE.CircleGeometry(1.5, 24), K.mat('#7CC4AC', { roughness: 0.15 }), 0, hy(0, 0) + 0.62, 0, { r: [-Math.PI / 2, 0, 0], cast: false });
  const lavaM = K.mat('#FF7A2E', { emissive: '#FF4A12', emissiveIntensity: 1.1 }), pool = add(rockIsle, new THREE.CircleGeometry(1.7, 20), lavaM, 0, hy(0, 0) + 0.8, 0, { r: [-Math.PI / 2, 0, 0], cast: false });
  const at = (x, z) => hy(x, z), Lathe0 = () => K.Lathe([[0, 0.7], [0.32, 0.6], [0.4, 0.15], [0.58, 0]]);
  const blossoms = () => { const g = group(), L = K.ring(260, 9.6, 13.6, 0, 6.283); many(g, Cy(0.03, 0.03, 0.5, 4), '#6E9A48', L, ([x, z]) => dm.position.set(x, at(x, z) + 0.25, z)); many(g, K.Ic(0.3, 0), c2, L, ([x, z], i) => { dm.position.set(x, at(x, z) + 0.6, z); dm.scale.setScalar(0.7 + (i % 4) * 0.16); }); return g; };
  const stone = K.m('#6F655A', { flatShading: true }), harubang = (x, z, ry = 0, s = 1) => { const g = group(); g.position.set(x, at(x, z) - 0.05, z); g.rotation.y = ry; g.scale.setScalar(s); add(g, new THREE.CapsuleGeometry(0.62, 0.9, 5, 14), stone, 0, 1, 0); add(g, K.Sp(0.6, 16), stone, 0, 2.15, 0, { s: [1, 1.08, 1] }); add(g, Cy(0.55, 0.72, 0.5, 16), stone, 0, 2.72, 0); add(g, Cy(0.78, 0.78, 0.14, 16), stone, 0, 2.5, 0); for (const e of [-1, 1]) { add(g, K.Sp(0.16, 10), '#8A7F72', e * 0.24, 2.25, 0.5); add(g, K.Sp(0.07, 8), '#3A2F28', e * 0.24, 2.25, 0.64); add(g, new THREE.CapsuleGeometry(0.13, 0.5, 4, 8), '#7E7467', e * 0.3, 1.1 + e * 0.16, 0.6, { r: [0, 0, e * 1.1] }); } add(g, new THREE.CapsuleGeometry(0.1, 0.18, 4, 8), '#8A7F72', 0, 2.06, 0.6); add(g, B(0.3, 0.05, 0.06), '#4A4038', 0, 1.84, 0.56); return g; };
  const house = (g, x, z, r) => { const h = group(); g.add(h); h.position.set(x, at(x, z), z); h.rotation.y = r; add(h, B(2.4, 1.1, 1.6), '#A79A8A', 0, 0.5, 0); add(h, K.Sp(1.5, 16), '#D9B064', 0, 1, 0, { s: [1.05, 0.55, 0.75] }); add(h, B(0.5, 0.8, 0.1), '#6E4A32', 0, 0.4, 0.82); };
  const LV = [0, 0.34, 0.5, 0.66, 0.83, 1], put = (h) => { const k = LV[Math.max(0, Math.min(5, h))]; isle.scale.set(0.6 + k * 0.4, k, 0.6 + k * 0.4); }; let puff = [];
  const erupt = (n = 5) => { const top = 7.6 * isle.scale.y; for (let i = 0; i < n; i++) setTimeout(() => { E.spark(0, top + 1.2, 0, K.calm ? 20 : 70, 9, ['#FF8A2E', '#FFC23A', '#E4431F'][i % 3], 1.3, 9); E.onBoom?.(); }, i * 170); };
  const shake = () => K.anim(0.9, (k) => { isle.position.x = K.calm || k >= 1 ? 0 : Math.sin(k * 60) * 0.35 * (1 - k); K.dirty(); });
  const smoke = () => { const top = 7.6 * isle.scale.y; for (let i = 0; i < 9; i++) { const s = add(K.now, K.Ic(1, 1), K.m('#8E8074', { flatShading: true }), (K.rnd() - 0.5) * 1.6, top, (K.rnd() - 0.5) * 1.6); s.scale.setScalar(0.01); puff.push([s, i, top]); } return K.anim(1.3, (k) => { puff.forEach(([s, i, t]) => { s.position.y = t + k * (1.4 + i * 0.85); s.position.x += K.calm ? 0 : 0.012 * i; s.scale.setScalar(Math.max(0.01, k * (0.8 + i * 0.17))); }); K.dirty(); }); };
  // 바닷가 쓰레기: 병, 그물, 상자
  const spots = [[1, 16.6], [5.4, 15.6], [9.2, 13.4], [-3.6, 16.4], [12, 10.4], [-7.4, 14.6]];
  const junk = (i) => { const g = group(), [x, z] = spots[i % 6]; g.position.set(x, 0.05, z); g.rotation.y = i; add(g, new THREE.CapsuleGeometry(0.3, 0.8, 4, 10), '#E98A6A', 0.4, 0.3, 0, { r: [0, 0.4, 1.4] }); add(g, Cy(0.13, 0.13, 0.25, 8), '#FFF6E6', 1.05, 0.38, 0.1, { r: [0, 0.4, 1.4] }); add(g, B(0.9, 0.6, 0.7), K.m('#F2C14E'), -0.6, 0.25, 0.3, { r: [0.2, 0.5, 0.1] }); many(g, K.To(0.42, 0.05, 12), '#5E7F52', [0, 1, 2, 3], (k) => { dm.position.set(-0.3 + k * 0.28, 0.16 + k * 0.05, -0.7); dm.rotation.set(1.3 + k * 0.3, k, 0); }); return g; };
  const slick = (i) => { const [x, z] = spots[i % 6]; const k = add(group(), new THREE.CircleGeometry(2, 20), K.mat('#8C7A5C', { transparent: true, opacity: 0.6, depthWrite: false }), x, 0.02, z + 1.2, { r: [-Math.PI / 2, 0, 0], cast: false }); return k; };
  const HP = [[6.6, 9.8], [9.6, 6.8], [2.8, 11.6], [-1.6, 11.9], [-6, 10.4], [11.6, 3]], SP = [[-9.4, 7.2, -0.6], [-11.4, 3.6, -1], [11.4, 1.8, 1.2], [-4, 9.4, -0.2], [4.6, 9, 0.3]], haru = (i) => harubang(...HP[i], Math.atan2(...HP[i]) * 0.7, 1.15);
  const patch = (i) => { const g = group(), L = Array.from({ length: 34 }, (_, k) => { const a = 1.571 - (i * 0.5 - 1.25) + ((k * 7) % 10 - 5) * 0.045, r = 9.4 + ((k * 13) % 11) * 0.36; return [Math.cos(a) * r, Math.sin(a) * r]; }); many(g, Cy(0.03, 0.03, 0.5, 4), '#6E9A48', L, ([x, z]) => dm.position.set(x, at(x, z) + 0.25, z)); many(g, K.Ic(0.34, 0), c2, L, ([x, z], k) => { dm.position.set(x, at(x, z) + 0.62, z); dm.scale.setScalar(0.8 + (k % 4) * 0.16); }); return g; };
  let trash = [], stain = [], bar = null, lampM = null, boulders = null;
  const GX = 5.2, GZ = 11.4, still = (it) => { if (it.k === 'haru') return haru(it.i); if (it.k === 'flower') return patch(it.i); if (it.k === 'house') { const g = group(); house(g, ...SP[it.i]); return g; } return null; };
  return {
    make: still, ghost: () => null, high: 6, dust: () => 1, at: (it) => (it.k === 'haru' ? HP[it.i] : it.k === 'house' ? SP[it.i] : [0, 11]), kid: (c, s) => { const p = spots[Math.max(0, c.n - 1)]; return s === 'mine' ? [13.4, 0.15, 12.6, -0.6] : [p[0] + 1.4, 0.05, p[1] + 1.2, -0.3]; },
    base(g, s, m) { trash = []; stain = []; if (s === 'mine') return; for (let i = 0; i < (m.trash || 0); i++) { stain.push(slick(i)); trash.push(junk(i)); } g.add(...stain, ...trash); g.add(haru(1)); const h = group(); house(h, ...SP[0]); g.add(h); },
    ruin(g) { for (let i = 0; i < 6; i++) g.add(slick(i), junk(i)); },
    start(s) { isle.position.x = 0; rockIsle.visible = false; greenIsle.visible = true; put(5); trash.forEach((t) => { t.visible = true; t.position.y = 0.05; }); stain.forEach((t) => { t.visible = true; t.scale.setScalar(1); }); K.dirty(); },
    act(it, c, bad) {
      if (it.k === 'lava') { erupt(3); return K.wait(800); }
      if (it.k === 'pick') { const t = trash[it.n]; E.onHit?.(); return K.anim(0.6, (k) => { t.position.y = 0.05 + k * 5; t.rotation.y += 0.1; if (k >= 1) t.visible = false; K.dirty(); }); }
      if (it.k === 'wipe') { const t = stain[it.n], [x, z] = spots[it.n]; E.spark(x, 0.4, z + 1, 26, 3, '#EFFFF8', 0.8, 3); return K.anim(0.5, (k) => { t.scale.setScalar(Math.max(0.01, 1 - k)); if (k >= 1) t.visible = false; K.dirty(); }); }
      return null;
    },
    guard: {
      kid: () => [GX + 3.2, at(GX + 3.2, GZ + 0.6), GZ + 0.6, -0.4], daily: false,
      base(g) {
        const y = at(GX, GZ) - 0.1, w = K.m('#6E4A32'); for (const s of [-1, 1]) add(g, Cy(0.2, 0.24, 2.6, 8), w, GX + s * 2, y + 1.3, GZ); bar = group(); g.add(bar); bar.position.set(GX - 2, y + 1.5, GZ); for (let i = 0; i < 4; i++) add(bar, B(1, 0.4, 0.26), i % 2 ? '#FFF6E6' : '#D9503C', 0.5 + i, 0, 0); bar.rotation.z = 1.35;
        add(g, B(0.2, 3.4, 0.2), w, GX - 3.2, y + 1.7, GZ); add(g, Lathe0(), '#F2C14E', GX - 3.2, y + 3.4, GZ + 0.1); lampM = K.mat('#FFF1C2', { emissive: '#FFB52E', emissiveIntensity: 0 }); add(g, Cy(0.12, 0.16, 3, 8), w, GX + 4.6, at(GX + 4.6, GZ - 1.6) + 1.4, GZ - 1.6); add(g, K.Sp(0.55, 16), lampM, GX + 4.6, at(GX + 4.6, GZ - 1.6) + 3.2, GZ - 1.6);
        boulders = group(); g.add(boulders); for (let i = 0; i < 4; i++) add(boulders, K.Ic(0.7 + i * 0.12), stone, -1.5 + i * 1.6, 0, 0); boulders.visible = false;
      },
      day(w) { K.weather(w === '안개' ? 'rain' : ''); lampM.emissiveIntensity = 0; boulders.visible = false; if (w !== '위험') return K.wait(400); boulders.visible = true; K.quake(0.8, 0.3); return K.anim(1, (k) => { boulders.children.forEach((b, i) => { const z = 4 + k * (5.4 + i * 0.4), x = 1.4 + i * 1.7; b.position.set(x, at(x, z) + 0.5 + Math.abs(Math.sin(k * 12 + i)) * (1 - k), z); b.rotation.x = k * 9; }); K.dirty(); }); },
      act(it) { if (it.k === 'bell') { E.onHit?.(); E.spark(GX - 3.2, 5, GZ, 30, 4, '#FFD25A', 0.8, 1); return K.wait(450); } if (it.k === 'lamp') { lampM.emissiveIntensity = 1.6; E.spark(GX + 4.6, 5, GZ - 1.6, 20, 2, '#FFD25A', 0.8, 1); K.dirty(); return K.wait(450); } const a = bar.rotation.z, b = it.on ? 0 : 1.35; E.onHit?.(); return K.anim(0.4, (k) => { bar.rotation.z = a + (b - a) * k; K.dirty(); }); },
    },
    full(n) { const g = group(); g.add(blossoms()); [[6.6, 9.8], [9.6, 6.8], [2.8, 11.6], [-1.6, 11.9], [-6, 10.4]].slice(0, n).forEach(([x, z], i) => g.add(harubang(x, z, Math.atan2(x, z) * 0.7, 1.15))); house(g, -9.4, 7.2, -0.6); house(g, -11.4, 3.6, -1); house(g, 11.4, 1.8, 1.2); return g; },
    frame(T) { lavaM.emissiveIntensity = 1 + Math.sin(T * 5) * 0.3; }, lights(v) { if (v) erupt(5); },
    home(g) {
      const sea = K.mat('#86C9B2', { roughness: 0.3 }); K.disc(g, 300, sea, -0.18); K.disc(g, 21, K.mat('#A9DCC6', { roughness: 0.3 }), -0.14); many(g, B(2.4, 0.05, 0.16), '#EFFFF8', K.ring(170, 19, 110, 0, 6.283), ([x, z]) => dm.position.set(x, -0.1, z));
      for (const [x, z, s] of [[-52, -50, 9], [46, -64, 12], [80, -30, 8], [-90, -16, 10], [6, -96, 15]]) add(g, K.Sp(1, 20), '#A9BB7C', x, -1, z, { s: [s * 1.6, s * 0.7, s] });
      for (const [x, z, r] of [[-26, 10, 0.5], [30, -16, 2], [-34, -22, 1.2]]) { const b = group(); g.add(b); b.position.set(x, 0, z); b.rotation.y = r; add(b, K.Sp(1.6, 14), '#D9503C', 0, 0.2, 0, { s: [1.5, 0.45, 0.7] }); add(b, B(1.2, 0.9, 0.9), '#FFF6E6', -0.3, 1.1, 0); add(b, Cy(0.06, 0.06, 2.6, 6), '#8A5A3C', 0.9, 2, 0); add(b, K.Co(0.5, 0.9, 3), '#F2C14E', 1.2, 2.9, 0, { r: [0, 0, -1.57] }); } K.sky(g);
    },
  };
}
