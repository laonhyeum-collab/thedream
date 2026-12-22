// 「3가지 바꾸기」 재료: 장소 7곳과 손님 4명. 모든 나라가 함께 써요.
import { THREE, C, V, mat, rnd, unit, dm, calm } from './stage.js';
import { HOME } from './core.js';
import { makeGuest } from './people.js';

const HELLO = { 올빼미: '부엉! 내 신비한 집에 온 걸 환영해!', 관광객: '우아, 정말 멋져요! 사진 찍어야지!', 물고기: '뻐끔뻐끔, 나도 구경하러 왔어!', 우주인: '여기는 우주인, 멋진 건물을 발견했다!' };

const LOOK = {
  노을: { top: '#D9683F', bot: '#FFD493', hemi: 1.15, sun: 3.2, sunC: '#FF9C5A', near: 70, far: 210, stars: 0 },
  바닷속: { top: '#7FD0B8', bot: '#2F8F80', hemi: 1.9, sun: 1.9, sunC: '#D8FFE8', near: 75, far: 200, stars: 0 },
  달나라: { top: '#0C0908', bot: '#2A201A', hemi: 0.75, sun: 3.4, sunC: '#FFF6E4', near: 90, far: 260, stars: 1 },
  '눈 나라': { top: '#C9E0D4', bot: '#FFFDF6', hemi: 1.9, sun: 2.2, sunC: '#FFF3DC', near: 60, far: 170, stars: 0 },
  운동장: { top: '#BFE3CF', bot: '#FFF4D8', hemi: 1.6, sun: 2.9, sunC: '#FFE9C4', near: 80, far: 220, stars: 0 },
};

// home: { group, look } — 나라마다 다른 원래 풍경.  spot: 손님이 서는 자리 [x, z, 크기, 바닥 높이]
export function addWorlds(E, { home, homeLook, spot }) {
  const { S } = E, groups = {}, live = {}; let place = HOME, guest = null, guestName = '';
  // 밤에 온 손님 얼굴이 보이게 비추는 불빛
  const lamp = new THREE.PointLight('#FFE2B0', 0, 9 * spot[2] + 8, 1); lamp.position.set(spot[0] + 2 * spot[2], (spot[3] || 0) + 3 * spot[2], spot[1] + 4 * spot[2]); S.add(lamp);
  const mesh = (g, geo, m, x, y, z, o = {}) => { const k = new THREE.Mesh(geo, typeof m === 'string' ? mat(m) : m); k.position.set(x, y, z); if (o.r) k.rotation.set(...o.r); if (o.s) k.scale.set(...o.s); k.castShadow = o.cast !== false; k.receiveShadow = true; g.add(k); return k; };
  const flat = (g, c, r = 260, y = -0.05) => mesh(g, new THREE.CircleGeometry(r, 48), c, 0, y, 0, { r: [-Math.PI / 2, 0, 0], cast: false });
  // 건물 둘레에 흩어 놓기: 앞쪽(카메라 길)은 비워요
  const ring = (n, r0, r1, gap = 0.55) => Array.from({ length: n }, () => { const a = gap + rnd() * (Math.PI * 2 - gap * 2), r = r0 + rnd() * (r1 - r0); return [Math.sin(a) * r, Math.cos(a) * r]; });
  const many = (g, geo, m, list, f) => { const x = E.im(geo, m, list.length, true, g); list.forEach((p, i) => { dm.rotation.set(0, 0, 0); dm.scale.set(1, 1, 1); f(p, i); dm.updateMatrix(); x.setMatrixAt(i, dm.matrix); }); return x; };
  const BUILD = {
    바닷속(g) {
      flat(g, '#E6D3A0');
      const cs = ['#E9705A', '#F2A541', '#E07C95', '#F4C95D'], spots = ring(46, 22, 62);
      const branch = spots.flatMap(([x, z], i) => [0, 1, 2, 3, 4].map((k) => [x, z, k, 0.9 + (i % 5) * 0.25, i])), cm = many(g, new THREE.CapsuleGeometry(0.28, 1.9, 3, 7), mat('#fff'), branch, ([x, z, k, s]) => { const a = k * 1.256; dm.rotation.set(Math.cos(a) * 0.55, 0, Math.sin(a) * 0.55); dm.position.set(x - Math.sin(a) * 0.55 * s, 1.1 * s, z + Math.cos(a) * 0.55 * s); dm.scale.setScalar(s); });
      branch.forEach((p, i) => cm.setColorAt(i, C(cs[p[4] % 4])));
      many(g, new THREE.IcosahedronGeometry(1, 0), mat('#A58B6E', { flatShading: true }), ring(40, 20, 80), (p) => { const s = 0.5 + rnd() * 1.6; dm.rotation.set(rnd(), rnd() * 6, 0); dm.position.set(p[0], s * 0.3, p[1]); dm.scale.set(s, s * 0.7, s); });
      const weed = ring(70, 20, 70).flatMap(([x, z]) => [0, 1, 2, 3, 4, 5].map((k) => [x, z, k])), wi = many(g, new THREE.SphereGeometry(0.4, 7, 5), mat('#2F7D58'), weed, () => {});
      const fish = Array.from({ length: 26 }, (_, i) => ({ r: 17 + rnd() * 26, y: 3 + rnd() * 17, a: rnd() * 6.28, v: (0.06 + rnd() * 0.12) * (i % 2 ? 1 : -1), s: 0.6 + rnd() * 0.7 }));
      const fb = E.im(new THREE.SphereGeometry(0.8, 12, 8), mat('#fff'), 26, true, g), ft = E.im(new THREE.ConeGeometry(0.55, 0.9, 4), mat('#fff'), 26, true, g); fish.forEach((_, i) => { fb.setColorAt(i, C(cs[i % 4])); ft.setColorAt(i, C(cs[i % 4])); });
      const bub = E.im(new THREE.SphereGeometry(0.22, 8, 6), mat('#fff', { transparent: true, opacity: 0.45 }), 70, false, g), bp = ring(70, 14, 40, 0);
      return (T) => {
        weed.forEach(([x, z, k], i) => { dm.rotation.set(0, 0, 0); dm.position.set(x + Math.sin(T * 1.2 + x + k * 0.6) * 0.09 * k, 0.4 + k * 0.62, z); dm.scale.set(0.8, 1.3, 0.35); dm.updateMatrix(); wi.setMatrixAt(i, dm.matrix); }); wi.instanceMatrix.needsUpdate = true;
        fish.forEach((f, i) => { const a = f.a + T * f.v, x = Math.sin(a) * f.r, z = Math.cos(a) * f.r, d = Math.sign(f.v); dm.rotation.set(0, a + (d > 0 ? 0 : Math.PI) + Math.sin(T * 5 + i) * 0.1, 0); dm.position.set(x, f.y, z); dm.scale.set(f.s * 1.25, f.s * 0.75, f.s * 0.4); dm.updateMatrix(); fb.setMatrixAt(i, dm.matrix); dm.position.set(x - Math.cos(a) * d * f.s * 1.2, f.y, z + Math.sin(a) * d * f.s * 1.2); dm.rotation.z = -Math.PI / 2; dm.scale.set(f.s, f.s, f.s * 0.35); dm.updateMatrix(); ft.setMatrixAt(i, dm.matrix); }); fb.instanceMatrix.needsUpdate = ft.instanceMatrix.needsUpdate = true;
        bp.forEach(([x, z], i) => { dm.rotation.set(0, 0, 0); dm.scale.setScalar(0.6 + (i % 4) * 0.4); dm.position.set(x + Math.sin(T + i) * 0.4, (i * 1.7 + T * 1.6) % 30, z); dm.updateMatrix(); bub.setMatrixAt(i, dm.matrix); }); bub.instanceMatrix.needsUpdate = true;
      };
    },
    달나라(g) {
      flat(g, '#B9AE9F');
      const cr = ring(44, 21, 90); many(g, new THREE.TorusGeometry(1, 0.24, 6, 20), mat('#CFC5B7'), cr, (p, i) => { const s = 1 + (i % 6) * 0.7; dm.rotation.set(-Math.PI / 2, 0, 0); dm.position.set(p[0], 0, p[1]); dm.scale.set(s, s, s * 0.9); });
      many(g, new THREE.CircleGeometry(1, 20), mat('#8C8175'), cr, (p, i) => { const s = 0.9 + (i % 6) * 0.65; dm.rotation.set(-Math.PI / 2, 0, 0); dm.position.set(p[0], 0.02, p[1]); dm.scale.set(s, s, 1); });
      many(g, new THREE.IcosahedronGeometry(1, 0), mat('#9D9285', { flatShading: true }), ring(50, 20, 85), (p) => { const s = 0.3 + rnd() * 1.4; dm.rotation.set(rnd() * 3, rnd() * 3, 0); dm.position.set(p[0], s * 0.3, p[1]); dm.scale.setScalar(s); });
      many(g, new THREE.ConeGeometry(1, 1, 7), mat('#A1968A', { flatShading: true }), ring(26, 95, 150, 0), (p) => { const s = 12 + rnd() * 16; dm.rotation.set(0, rnd() * 6, 0); dm.position.set(p[0], s * 0.2, p[1]); dm.scale.set(s, s * 0.5, s); });
      const earth = new THREE.Group(); g.add(earth); earth.position.set(-46, 44, -110); mesh(earth, new THREE.SphereGeometry(13, 32, 20), mat('#4FA58D', { emissive: '#1F5546', fog: false }), 0, 0, 0, { cast: false });
      for (let i = 0; i < 15; i++) { const v = V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize().multiplyScalar(11.2), k = mesh(earth, new THREE.IcosahedronGeometry(2.4 + rnd() * 1.7, 1), mat(i % 4 ? '#D9CF8C' : '#FFF8EA', { fog: false, flatShading: true }), v.x, v.y, v.z, { cast: false }); k.scale.setScalar(1); }
      const rk = new THREE.Group(); g.add(rk); rk.position.set(24, 0, -8); mesh(rk, new THREE.CylinderGeometry(1.5, 1.7, 6, 18), '#FFF6E6', 0, 4.6, 0); mesh(rk, new THREE.ConeGeometry(1.5, 2.8, 18), '#D9503C', 0, 9, 0); mesh(rk, new THREE.SphereGeometry(0.7, 14, 10), '#4FA58D', 0, 5.8, 1.15); for (let i = 0; i < 3; i++) { const a = i * 2.094; mesh(rk, new THREE.BoxGeometry(0.3, 2.6, 1.9), '#D9503C', Math.sin(a) * 2, 1.6, Math.cos(a) * 2, { r: [0, a, 0] }); }
      return (T) => { earth.rotation.y = T * 0.06; };
    },
    '눈 나라'(g) {
      flat(g, '#FBFBF6'); const pines = ring(110, 23, 95);
      for (let k = 0; k < 3; k++) { many(g, new THREE.ConeGeometry(2.1 - k * 0.5, 2.3, 9), mat('#4F8A67', { flatShading: true }), pines, (p, i) => { const s = 0.8 + (i % 5) * 0.2; dm.position.set(p[0], (1.9 + k * 1.35) * s, p[1]); dm.scale.setScalar(s); }); many(g, new THREE.ConeGeometry(1.5 - k * 0.38, 1.4, 9), mat('#FFFFFF', { flatShading: true }), pines, (p, i) => { const s = 0.8 + (i % 5) * 0.2; dm.position.set(p[0], (2.42 + k * 1.35) * s, p[1]); dm.scale.setScalar(s); }); }
      many(g, new THREE.CylinderGeometry(0.25, 0.3, 1.4, 7), mat('#7C5638'), pines, (p) => dm.position.set(p[0], 0.6, p[1]));
      many(g, new THREE.SphereGeometry(1, 14, 8), mat('#FFFFFF'), ring(40, 20, 80), (p) => { const s = 1.5 + rnd() * 4; dm.position.set(p[0], -0.3, p[1]); dm.scale.set(s, s * 0.3, s); });
      const m = new THREE.Group(); g.add(m); m.position.set(-15, 0, 22); mesh(m, new THREE.SphereGeometry(1.7, 20, 14), '#FFFFFF', 0, 1.4, 0); mesh(m, new THREE.SphereGeometry(1.15, 20, 14), '#FFFFFF', 0, 3.7, 0); mesh(m, new THREE.TorusGeometry(0.95, 0.24, 8, 20), '#D9503C', 0, 2.85, 0, { r: [Math.PI / 2, 0, 0] }); mesh(m, new THREE.ConeGeometry(0.2, 1, 8), '#F08A3C', 0, 3.7, 1.5, { r: [Math.PI / 2, 0, 0] }); for (const x of [-0.4, 0.4]) mesh(m, new THREE.SphereGeometry(0.14, 8, 6), '#33241B', x, 4, 1.02); mesh(m, new THREE.CylinderGeometry(0.75, 0.8, 1, 16), '#4A3426', 0, 5.2, 0); mesh(m, new THREE.CylinderGeometry(1.25, 1.25, 0.14, 18), '#4A3426', 0, 4.75, 0);
      const N = 420, fl = E.im(new THREE.IcosahedronGeometry(0.13, 0), mat('#fff', { emissive: '#ffffff', emissiveIntensity: 0.6 }), N, false, g), fp = Array.from({ length: N }, () => [(rnd() - 0.5) * 90, rnd() * 34, (rnd() - 0.5) * 90, 1 + rnd() * 1.6]);
      return (T) => { fp.forEach(([x, y, z, v], i) => { dm.rotation.set(0, 0, 0); dm.scale.setScalar(1); dm.position.set(x + Math.sin(T * 0.7 + i) * 1.2, ((y - T * v) % 34 + 34) % 34, z); dm.updateMatrix(); fl.setMatrixAt(i, dm.matrix); }); fl.instanceMatrix.needsUpdate = true; };
    },
    운동장(g) {
      flat(g, '#CFE0A2'); const tr = mesh(g, new THREE.CircleGeometry(1, 64), '#D98A5E', 0, -0.03, 6, { r: [-Math.PI / 2, 0, 0], s: [42, 54, 1], cast: false }); tr.position.y = -0.03;
      for (let i = 1; i < 5; i++) mesh(g, new THREE.RingGeometry(0.995, 1, 96), '#FFF8EC', 0, -0.02 + i * 0.004, 6, { r: [-Math.PI / 2, 0, 0], s: [42 - i * 1.9, 54 - i * 1.9, 1], cast: false });
      mesh(g, new THREE.CircleGeometry(1, 64), '#EBD3A0', 0, 0, 6, { r: [-Math.PI / 2, 0, 0], s: [32, 44, 1], cast: false });
      const B = new THREE.Group(); g.add(B); B.position.set(0, 0, -58); mesh(B, unit, '#F6D9AE', 0, 7, 0, { s: [74, 14, 9] }); mesh(B, unit, '#C8693F', 0, 14.4, 0, { s: [76, 0.9, 10.4] }); mesh(B, unit, '#FBE7C6', 0, 9, 1, { s: [13, 18, 10] }); mesh(B, unit, '#C8693F', 0, 18.4, 1, { s: [14.4, 0.9, 11.4] }); mesh(B, new THREE.CylinderGeometry(1.9, 1.9, 0.3, 28), '#FFFFFF', 0, 15, 6.1, { r: [Math.PI / 2, 0, 0] }); mesh(B, unit, '#7A4A30', 0, 15.5, 6.35, { s: [0.2, 1.2, 0.1] }); mesh(B, unit, '#7A4A30', 0.4, 15, 6.35, { s: [0.9, 0.2, 0.1] }); mesh(B, unit, '#8C5A3C', 0, 2.2, 6, { s: [5, 4.4, 0.3] });
      const w = []; for (let r = 0; r < 3; r++) for (let i = 0; i < 16; i++) { const x = -34.5 + i * 4.6; if (Math.abs(x) > 8) w.push([x, 3 + r * 4.2]); } many(B, unit, mat('#FFFFFF'), w, (p) => { dm.position.set(p[0], p[1], 4.5); dm.scale.set(3.3, 2.7, 0.15); }); many(B, unit, mat('#9BCDB8', { roughness: 0.3 }), w, (p) => { dm.position.set(p[0], p[1], 4.6); dm.scale.set(2.8, 2.2, 0.15); });
      for (const s of [-1, 1]) { const q = new THREE.Group(); g.add(q); q.position.set(s * 25, 0, 4); q.rotation.y = -s * Math.PI / 2; for (const x of [-3.5, 3.5]) mesh(q, new THREE.CylinderGeometry(0.14, 0.14, 4.4, 8), '#FFFFFF', x, 2.2, 0); mesh(q, new THREE.CylinderGeometry(0.14, 0.14, 7.2, 8), '#FFFFFF', 0, 4.4, 0, { r: [0, 0, Math.PI / 2] }); }
      const t = []; for (let i = 0; i < 26; i++) t.push([-48, -46 + i * 4.4], [48, -46 + i * 4.4]); many(g, new THREE.IcosahedronGeometry(2.1, 1), mat('#7FA650', { flatShading: true }), t, (p, i) => { dm.position.set(p[0], 4.2, p[1]); dm.scale.setScalar(0.9 + (i % 4) * 0.12); }); many(g, new THREE.CylinderGeometry(0.28, 0.36, 3, 7), mat('#7C5638'), t, (p) => dm.position.set(p[0], 1.4, p[1]));
    },
  };
  const base = { ...E.look, top: C(homeLook[0]), bot: C(homeLook[1]) };
  Object.assign(E, {
    place(name, quick) {
      if (name === place) return Promise.resolve(); place = name; const out = LOOK[name], from = { ...E.look, top: E.look.top.clone(), bot: E.look.bot.clone(), sunC: E.look.sunC.clone() };
      const to = out ? { ...out, top: C(out.top), bot: C(out.bot), sunC: C(out.sunC) } : base; E.night(name === '밤');
      const swap = () => { const own = BUILD[name]; home.visible = !own; if (own && !groups[name]) { groups[name] = new THREE.Group(); S.add(groups[name]); live[name] = own(groups[name]); live[name]?.(0); } for (const k in groups) groups[k].visible = k === name; E.onPlace?.(name); E.dirty(); };
      const set = (k) => { for (const p of ['top', 'bot', 'sunC']) E.look[p].copy(from[p]).lerp(to[p], k); for (const p of ['hemi', 'sun', 'near', 'far', 'stars']) E.look[p] = from[p] + (to[p] - from[p]) * k; E.light(); };
      if (quick) { swap(); set(1); return Promise.resolve(); }
      let done = false; return E.anim(0.9, (k) => { if (place !== name) return; if (k >= 0.4 && !done) { done = true; swap(); } set(k); });
    },
    // 손님이 뛰어와서 인사해요 → 할 말을 돌려줘요
    guest(name) { E.noGuest(); guestName = name; guest = makeGuest(name); guest.position.set(spot[0], spot[3] || 0, spot[1]); guest.rotation.y = 0.45; guest.scale.setScalar(spot[2]); S.add(guest); const mine = guest; const y = guest.position.y, x = guest.position.x; E.anim(1.3, (k) => { if (guest !== mine) return; guest.position.x = x + (1 - k) * 9; guest.position.y = y + Math.abs(Math.sin(k * Math.PI * 4)) * 1.6; E.dirty(); }); return `${name}: "${HELLO[name]}"`; },
    noGuest() { if (guest) { S.remove(guest); guest.traverse((x) => { if (x.geometry && x.geometry !== unit) x.geometry.dispose(); }); } guest = null; guestName = ''; E.dirty(); },
    boom() { const c = ['#FFD25A', '#FF8A5C', '#FFF0C4', '#F29BB0', '#A8D67A']; [0, 1, 2, 3, 4].forEach((i) => setTimeout(() => { E.spark((i - 2) * 8, spot[4] + rnd() * 6, -2 + rnd() * 8, calm ? 40 : 110, 8, c[i], 1.8, 3); E.onBoom?.(); }, i * 320)); },
    tick(T) { lamp.intensity = guest && E.isNight() ? 14 : 0; live[place]?.(calm ? 0 : T); if (guest && !calm) { guest.userData.move(T); E.dirty(); } },
  });
  return E;
}
