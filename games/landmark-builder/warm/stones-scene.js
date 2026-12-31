// 징검다리: 벽돌을 머리에 인 꼬마 건축가, 개구리가 사는 강, 돼지네 진흙탕, 건너편에서 자라는 벽돌담
import { makeBuilder } from '../people.js';
import { land } from '../kit.js';
import { TYPES } from '../core.js';

const G = 2.5, KS = 1.2, cam = (n) => ({ az: 0.2, el: 0.32, d: 15, y: 0.6, x: 3.2 + n * 0.09, wide: n * 1.65 + 8.6 });
const conf = { toy: true, real: { sunDir: [-0.62, 0.17, -0.78], cloud: 0.5, glow: '#FF9F45', lit: '#FFF0D6', dim: '#B98F7C', sunC: '#FFCF96', sun: 5, env: 0.9, hemi: 0.3, near: 40, far: 170, expo: 1.12, skin: [['brick', { wear: 0.75 }], ['tile', { wear: 0.35 }]] }, sky: ['#4F9CBD', '#FFD7A2'], paint: ['#C9AE8A', '#8C4636'], sun: [-34, 28, 24], count: 0, show: cam(4), focus: [cam(4), cam(8), cam(9)], spot: [0, 1, 0, 0, 10] };
function scene(K) {
  const { add, many, B, Sp, Cy, Co, Ic, dm, E, c1, c2, group, anim, dirty, calm } = K;
  const L = K.Real, rock = L.pbr('#A79C8E', 'rock', { s: 2.2, wear: 0.5 }), slab = L.pbr('#C4B8A2', 'rock', { s: 2.6, wear: 0.3 }), mud = K.mat('#6A452C', { roughness: 0.32 }), clay = K.mat(K.E.info.clay || '#DB8A4E'), PI = Math.PI;
  let mkStone = null, cur = {}, far = 4, step = 0, stones = {}, rip = [], pos = 0, hopping = false, sunk = 0, frog = null, pig = null, T0 = 0, wall = null;
  const X = (n) => (n - far / 2) * G, top = (n) => (n <= 0 || n >= far ? 0.7 : 0.5);
  const kid = makeBuilder(); K.S.add(kid); const load = add(kid, B(1.15, 0.62, 0.7), clay, 0, 3.02, 0); load.userData.home = kid;
  const ripple = (x, z, big = 1) => { for (let i = 0; i < 3; i++) setTimeout(() => { const r = add(K.now, K.To(0.7, 0.05, 30), '#F3FFF4', x, 0.06, z, { r: [PI / 2, 0, 0], cast: false }); r.material = r.material.clone(); r.material.transparent = true; anim(0.9, (k) => { r.scale.setScalar(0.6 + k * 2.2 * big); r.material.opacity = 1 - k; if (k >= 1) K.now.remove(r); }); }, i * 170); };
  const makeFrog = () => { const g = group(), c = '#7FA83E'; add(g, Sp(0.42), c, 0, 0.32, 0, { s: [1.1, 0.8, 1] }); add(g, Sp(0.33), '#E9EFB5', 0, 0.24, 0.16, { s: [1, 0.7, 0.9] }); for (const s of [-1, 1]) { add(g, Sp(0.17), c, s * 0.23, 0.66, 0.12); add(g, Sp(0.12), '#FFFFFF', s * 0.23, 0.69, 0.22); add(g, Sp(0.065), '#33211A', s * 0.23, 0.7, 0.32); add(g, Sp(0.2), c, s * 0.42, 0.14, -0.05, { s: [0.8, 0.6, 1.4] }); add(g, Sp(0.06), '#F08F80', s * 0.32, 0.4, 0.34); } add(g, K.To(0.13, 0.022, 14, PI), '#5B3A22', 0, 0.42, 0.4, { r: [0.2, 0, PI] }); return g; };
  const makePig = () => { const g = group(), c = '#F3A9A0'; add(g, Sp(0.85), c, 0, 0.75, 0, { s: [1, 0.9, 1.15] }); const h = group(); h.position.set(0, 1.35, 0.75); g.add(h); add(h, Sp(0.6), c); add(h, Cy(0.25, 0.27, 0.22, 18), '#EE8F88', 0, -0.08, 0.6, { r: [PI / 2, 0, 0] }); for (const s of [-1, 1]) { add(h, Sp(0.055), '#8A3B35', s * 0.09, -0.08, 0.71); add(h, Sp(0.09), '#33211A', s * 0.26, 0.14, 0.5); add(h, Sp(0.03), '#FFFFFF', s * 0.24, 0.18, 0.58); add(h, Co(0.2, 0.36, 10), '#EE8F88', s * 0.36, 0.52, 0.05, { r: [0.3, 0, -s * 0.4] }); } add(g, Sp(0.5), mud, 0.3, 1.2, -0.35, { s: [1, 0.55, 1] }); return Object.assign(g, { head: h }); };
  // 돌 번호(x좌표) 푯말
  const sign = (g, t, x, y, z) => { const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'); q.fillStyle = '#FFF8EC'; q.beginPath(); q.arc(64, 64, 60, 0, 7); q.fill(); q.lineWidth = 7; q.strokeStyle = '#4A3426'; q.stroke(); q.fillStyle = '#4A3426'; q.font = 'bold 72px Jua, sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(t, 64, 68); const tx = new K.THREE.CanvasTexture(c); tx.colorSpace = K.THREE.SRGBColorSpace; const o = new K.THREE.Sprite(new K.THREE.SpriteMaterial({ map: tx })); o.scale.setScalar(1.35); o.position.set(x, y, z); g.add(o); };
  const half = () => (far / 2) * G - 1.05, edge = (z) => half() + Math.sin(z * 0.45 + 1) * 0.45 * Math.min(1, Math.abs(z) / 5) + Math.abs(z) * 0.05;
  let base0 = null;
  function base(g) { base0 = g;
    const hy = (x, z) => { const d = Math.abs(x) - edge(z); return d <= -0.4 ? -0.9 : d < 0.35 ? -0.9 + (d + 0.4) / 0.75 * 1.55 : 0.62 + Math.min(1, Math.max(0, (Math.abs(z) - 6) / 8)) * (Math.sin(x * 0.5 + z * 0.3) + 1) * 0.35; };
    const bed = (x, z) => hy(x, z) + (Math.abs(x) - edge(z) > 2.5 ? (L.noise('fbm', x * 0.05, z * 0.05) - 0.45) * 1.3 * Math.min(1, (Math.abs(x) - edge(z) - 2.5) / 3) * Math.min(1, Math.max(0, Math.abs(z + 1) - 3) / 3) : 0);
    g.add(L.ground(96, 96, 170, 80, bed, (x, y, z, k) => [y < 0.5 ? 1 : Math.max(0, 1 - (Math.abs(x) - edge(z) - 0.4) / 1.1) * 0.8, 0], { cz: -4 })); const w0 = L.water(94, 95); w0.position.z = -4; g.add(w0);
    // 물결
    rip = Array.from({ length: 16 }, (_, i) => { const r = add(g, B(0.9 + (i % 3) * 0.5, 0.02, 0.09), '#C9F0D8', 0, 0.03, 0, { cast: false }); r.visible = false; r.userData = { x: (((i * 0.618) % 1) * 2 - 1) * (half() - 0.9), z: i * 1.7 }; return r; });
    const one = (n) => { const s = group(); add(s, Cy(0.92, 1.05, 0.9, 26), rock, 0, 0.05, 0); add(s, Cy(0.78, 0.92, 0.12, 26), slab, 0, 0.44, 0); add(s, Ic(0.3, 0), '#8FAE5C', 0.62, 0.3, 0.5, { s: [1.2, 0.5, 1] }); s.position.x = X(n); s.rotation.y = n; return s; }; mkStone = one;
    stones = {}; cur = E.warm[step]; if (!cur.empty) for (let n = 1; n < far; n++) if (!MISS.has(n)) { const s = one(n); g.add(s); stones[n] = s; }
    if (cur.label) for (let n = 1; n <= far; n++) if (stones[n] || n === far) sign(g, String(n - far / 2).replace('-', '−'), X(n), n === far ? 2 : 1.15, n === far ? -1.6 : 1.5);
    for (const n of cur.frogs || []) { const p = add(g, Cy(0.8, 0.8, 0.07, 20), '#6C9A48', X(n), 0.08, 1.75), f = makeFrog(); f.position.set(X(n), 0.1, 1.75); f.scale.setScalar(1.15); f.rotation.y = 0.1; g.add(f); p.userData.n = n; }
    // 강가의 돌과 갈대
    const bank = Array.from({ length: 40 }, (_, i) => { const z = 9 - i * 0.95 + (i % 3) * 0.3, s = i % 2 ? 1 : -1; return [s * (edge(z) + 0.15), z, i]; }).filter(([, z]) => Math.abs(z) > 1.6);
    L.rocks(g, bank.map(([x, z, i]) => [x, z, 0.45 + (i % 4) * 0.16]), { hAt: () => 0.2 });
    const reed = bank.filter((p) => p[2] % 3 === 0 && Math.abs(p[1]) > 3 && !(p[0] > 0 && p[1] > -8 && p[1] < 0)).flatMap(([x, z, i]) => [0, 1, 2].map((k) => [x + (x > 0 ? 0.5 : -0.5) + k * 0.25, z + k * 0.2, i + k]));
    many(g, Cy(0.04, 0.06, 2, 6), '#7E9148', reed, ([x, z, i]) => { dm.position.set(x, 1.3 + (i % 3) * 0.15, z); dm.rotation.z = Math.sin(i) * 0.14; }); many(g, Cy(0.13, 0.13, 0.6, 8), '#8A5A34', reed, ([x, z, i]) => { dm.position.set(x - Math.sin(i) * 0.14, 2.3 + (i % 3) * 0.15, z); dm.rotation.z = Math.sin(i) * 0.14; });
    // 연잎과 개구리
    for (const [x, z, s] of [[-0.45, 2.6, 1], [0.35, -3.4, 1.2], [0.1, 4.6, 0.8]]) { const p = add(g, Cy(0.95 * s, 0.95 * s, 0.07, 22), '#6C9A48', x * half(), 0.08, z); if (s === 1) { frog = makeFrog(); frog.position.copy(p.position); frog.userData = { x: p.position.x, y: 0.1, z }; frog.rotation.y = 0.3; g.add(frog); } else { add(g, Sp(0.3, 10), '#F6B7B0', x * half(), 0.3, z, { s: [1, 0.8, 1] }); add(g, Co(0.2, 0.5, 8), '#FFF1E6', x * half(), 0.5, z); } }
    // 진흙탕과 돼지: 너무 많이 뛰면 여기로 가요
    const mx = X(far + 1); add(g, Cy(1.55, 1.7, 0.12, 26), mud, mx + 0.35, 0.7, 0.1, { s: [1, 1, 1.15] }); add(g, Cy(0.7, 0.8, 0.1, 18), mud, mx + 1.7, 0.7, 1.4); pig = makePig(); pig.position.set(mx + 2.6, 0.62, -0.5); pig.rotation.y = -0.75; g.add(pig);
    // 벽돌담: 한 판에 하나씩 채워져요
    wall = group(); wall.position.set(X(far) + 0.4, 0.62, -3.6); wall.rotation.y = -0.12; g.add(wall); add(wall, B(5.2, 0.3, 1.5), K.m('#B99E74'), 0, 0.1, 0);
    for (let i = 0; i < 3; i++) if (i < step) add(wall, B(1.56, 1.05, 1.15), clay, (i - 1) * 1.62, 0.78, 0); else add(wall, B(1.5, 1, 1.1), slot, (i - 1) * 1.62, 0.78, 0, { cast: false });
    const land = (x, z) => Math.abs(x) - edge(z) > 1.2 && !(x > 0 && z > -5.5 && z < 3.4), far0 = (x, z) => Math.abs(x) - edge(z) > 3.4 && z < -4.5; L.trees(g, K.Toy.scatter(34, 66, 34, 2.9, far0, 0, -20), { hAt: bed, s: 0.95 }); L.bushes(g, K.Toy.scatter(20, 44, 30, 2.6, (x, z) => land(x, z) && Math.abs(x) - edge(z) > 2.4 && z < 2, 0, -8), { hAt: bed, s: 1.1 }); L.tufts(g, K.Toy.scatter(900, 50, 36, 0.42, land, 0, -4), { hAt: bed, s: 0.8 });
  }
  const slot = K.mat('#F2B92E', { transparent: true, opacity: 0.32, depthWrite: false }); let MISS = new Set();
  const spray = (x, c, y = 0.4) => { if (calm) return; for (const [n, s] of [[26, 5], [22, 3.4], [16, 2]]) E.spark(x, y, 0.2, n, s, c, 0.9, 9); };
  const reset = () => { pos = 0; sunk = 0; hopping = false; kid.position.set(X(0), top(0), 0); kid.rotation.set(0, 1.05, 0); kid.scale.setScalar(KS); kid.add(load); load.visible = true; load.position.set(0, 3.02, 0); load.rotation.set(0, 0, 0); load.scale.setScalar(1); if (frog) { frog.position.set(frog.userData.x, frog.userData.y, frog.userData.z); frog.rotation.y = 0.3; } for (const n in stones) { stones[n].position.y = cur.rise ? -0.85 : 0; if (cur.empty) { base0?.remove(stones[n]); delete stones[n]; } } wall?.children.forEach((w) => { w.visible = true; }); dirty(); };
  const arc = (o, x, y, z, h, len) => { const p = o.position.clone(); return anim(len, (k) => { o.position.set(p.x + (x - p.x) * k, p.y + (y - p.y) * k + Math.sin(k * PI) * h, p.z + (z - p.z) * k); dirty(); }); };
  async function dunk(x, play) {                  // 물에 풍덩: 개구리가 머리 위로 뛰어와요
    kid.userData.go = false; play?.('splash'); spray(x, '#E4FFF0'); ripple(x, 0, 1.3); const w = K.S; w.attach(load); anim(1.1, (k) => { load.position.y = Math.max(0.12, load.position.y - k * 0.2) + Math.sin(k * 9) * 0.03; load.position.z += 0.02; load.position.x += (x + 1.75 - load.position.x) * 0.12; load.rotation.z = Math.sin(k * 5) * 0.2; });
    const p = kid.position.clone(); await anim(0.35, (k) => { kid.position.set(p.x, p.y + (-2.8 - p.y) * k, 0); dirty(); }); kid.rotation.y = 0.35; await anim(0.45, (k) => { kid.position.y = -2.8 + 1.13 * k; dirty(); }); sunk = 1;
    if (frog) { play?.('hop', 9); await arc(frog, x, 1.55, 0, 2.2, 0.55); } await K.wait(650);
  }
  async function splat(x, play) { kid.userData.go = false; play?.('splash'); spray(x, '#8A5A38', 1); await anim(0.28, (k) => { kid.position.y = 0.7 - 0.45 * k; kid.rotation.x = -0.5 * k; load.position.y = 3.02 - k * 0.1; load.rotation.z = 0.35 * k; dirty(); }); for (let i = 0; i < 3; i++) { play?.('hop', i * 2); await anim(0.3, (k) => { pig.position.y = 0.62 + Math.sin(k * PI) * 0.7; dirty(); }); } }
  E.trip = {
    async rise(v, play) { const s = stones[pos + 1]; for (let i = 1; i <= v; i++) { play?.('light'); if (s) anim(0.35, (k) => { s.position.y = -0.85 + 0.85 * Math.min(1, (i - 1 + k) / cur.rise); dirty(); }); await K.wait(480); } },
    async copy(n, play) { play?.('snap'); const s = mkStone(n); base0.add(s); stones[n] = s; await anim(0.35, (k) => { s.scale.setScalar(Math.max(0.01, k)); s.position.y = (1 - k) * 1.6; dirty(); }); ripple(X(n), 0, 0.7); },
    async del(n) { const s = stones[n]; if (!s) return; await anim(0.3, (k) => { s.scale.setScalar(Math.max(0.01, 1 - k)); dirty(); }); base0.remove(s); delete stones[n]; },
    async hi(play) { kid.rotation.y = 0.2; play?.('hop', 9); await anim(0.5, (k) => { kid.rotation.x = Math.sin(k * PI) * 0.45; dirty(); }); kid.rotation.x = 0; E.spark(X(pos), 2, 1.7, 16, 2, '#F6B7B0', 0.8, 1); await K.wait(250); },
    async hop(by, m, play, n) {
      const x = X(pos + by), at = pos + by, miss = at < far && m.gap.includes(at), over = at > far, from = stones[pos]; hopping = true; kid.userData.go = true; kid.rotation.y = 1.05; play?.('hop', n);
      if (from) anim(0.4, (k) => { from.position.y = -Math.sin(k * PI) * 0.22; });
      await arc(kid, over ? x + 0.35 : x, miss ? 0 : top(at), 0, by > 1 ? 2.1 : 1.35, by > 1 ? 0.52 : 0.4); hopping = false; kid.userData.go = false; pos = at;
      if (miss) { await dunk(x, play); return false; } if (over) { await splat(x + 0.35, play); return false; }
      if (stones[at]) ripple(x, 0, 0.8); await anim(0.12, (k) => { kid.scale.y = KS * (1 - Math.sin(k * PI) * 0.14); dirty(); }); return true;
    },
    async stuck(play) { const s = stones[pos]; if (!s) return; for (let i = 0; i < 2; i++) await anim(0.3, (k) => { kid.rotation.z = Math.sin(k * PI * 2) * 0.16; s.rotation.z = -kid.rotation.z * 0.6; dirty(); }); kid.rotation.z = 0; await anim(0.5, (k) => { s.position.y = -1.3 * k; kid.position.y = 0.5 - 1.3 * k; dirty(); }); await dunk(X(pos), play); },
    async put(play) {                             // 벽돌을 내려놓고 만세
      const slotBox = wall.children[step + 1]; K.S.attach(load); const w = slotBox.getWorldPosition(new K.THREE.Vector3()); kid.rotation.y = 2.4;
      anim(0.6, (k) => { load.scale.set(1 + 0.34 * k, 1 + 0.69 * k, 1 + 0.64 * k); }); await arc(load, w.x, w.y, w.z, 2.6, 0.6); load.rotation.y = wall.rotation.y; slotBox.visible = false; E.onHit?.(); E.spark(w.x, w.y, w.z, 40, 4, '#FFE7B8', 0.8, 4);
      kid.rotation.y = 0.35; for (let i = 0; i < 2; i++) { play?.('hop', 5 + i * 4); await arc(kid, kid.position.x, top(far), 0, 1.1, 0.36); }
    },
  };
  return {
    start(i) { step = i; const m = E.warm[i]; if (m) { far = m.far; MISS = new Set(m.gap); } reset(); }, base, make: () => null, full: () => null,
    frame(T, dt) { T0 = T; kid.userData.move(T, kid.userData.go); if (sunk) { kid.position.y = -1.67 + Math.sin(T * 3) * 0.08; if (frog) frog.position.y = kid.position.y + 3.22; } else if (frog && !hopping) frog.scale.y = 1 + Math.max(0, Math.sin(T * 2.4)) * 0.1; if (pig) pig.head.rotation.z = Math.sin(T * 1.8) * 0.12; const h = half(); for (const r of rip) { r.position.set(Math.max(-h, Math.min(h, r.userData.x)), 0.03, -18 + ((r.userData.z + T * 1.1) % 28)); } },
    home(g) {                                     // 멀리 보이는 산과 성벽
      const ridge = (x) => 7 + Math.sin(x * 0.12) * 3 + Math.sin(x * 0.27 + 1) * 1.5, nn = L.noise, rise = (z) => Math.max(0, Math.min(1, (-z - 27) / 14)), H = (x, z) => { const k = rise(z), q = nn('ridge', x * 0.007 + 0.2, z * 0.007); return -0.4 + k * (Math.max(0, 1 - Math.abs(z + 42) / 15) * ridge(x) + Math.max(0, Math.min(1, (-z - 46) / 40)) * q * q * 44 + (nn('fbm', x * 0.03, z * 0.03) - 0.4) * 2.4); };
      g.add(L.ground(260, 110, 110, 50, H, (x, y, z, k) => [0, k > 0.42 ? 0.7 : 0], { cz: -80 })); L.trees(g, K.Toy.scatter(260, 190, 62, 2.6, (x, z) => z < -31 && Math.abs(z + 42) > 2.4, 0, -58), { hAt: H, s: 0.95, cast: false, far: true }); L.mist(g, [[-36, 4, -33, 80, 11, 0.4], [40, 5, -36, 90, 12, 0.45], [0, 14, -70, 180, 26, 0.6]]);
      if (E.info.back === 'tower') { for (const [r, R2, h, y] of [[2.6, 4.6, 5, 2.5], [1.5, 2.4, 6, 8.4]]) add(g, Cy(r, R2, h, 4), '#9C6B4A', -6, ridge(-6) + y - 1, -42, { r: [0, PI / 4, 0] }); add(g, B(5.4, 0.5, 5.4), '#8A5A3C', -6, ridge(-6) + 4.2, -42);  return; }   // 멀리 보이는, 윗부분이 무너진 탑
      const wl = Array.from({ length: 58 }, (_, i) => -70 + i * 2.5); many(g, K.unit, c1, wl, (x) => { dm.position.set(x, ridge(x) + 0.6, -42); dm.scale.set(2.7, 2, 1.4); dm.rotation.z = Math.atan(Math.cos(x * 0.12) * 0.36 + Math.cos(x * 0.27 + 1) * 0.4); });
      for (let i = 0; i < 9; i++) { const x = -68 + i * 17; add(g, B(3, 5, 3), c1, x, ridge(x) + 1.8, -42); add(g, Co(2.6, 1.8, 4), c2, x, ridge(x) + 5.2, -42, { r: [0, PI / 4, 0] }); }
      
    },
  };
}
// 작품 앞에 붙이는 연습 마당 하나
export function warmStones(info) {
  const S = info.missions, L = land(info, conf, (K) => { K.E.warm = S; K.E.info = info; return scene(K); });
  return {
    ...L, lessons: null, begin: () => ({ n: 0, at: 0 }), gauge: (m, c) => (m.init?.put && m.palette.some((t) => t === 'w_by') ? ['뛸 칸 수', c.by || 0, '칸'] : ['뛴 횟수', c.n || 0, '번']),
    async exec(o, c, m, city, play) {
      if (o.s) {                                   // 새 연습: 한 줄씩 돌려 본 결과대로 움직여요
        const it = o.item; c.at = o.s.at; c.n = o.s.n; c.by = o.s.by; c.show?.(); if (o.type === 'check' || o.type === 'hear') return void await new Promise((r) => setTimeout(r, 200));
        if (!it) return void await new Promise((r) => setTimeout(r, 260)); if (!it.k) return false; const T = city.trip;
        if (it.k === 'hop') return T.hop(it.by, { ...m, gap: it.miss ? [o.s.at] : [] }, play, c.n);
        if (it.k === 'wait') { const near = o.s.t < m.rise; await T.rise(it.v, play); return void near; } if (it.k === 'copy') return void await T.copy(it.at, play); if (it.k === 'del') return void await T.del(it.at); if (it.k === 'hi') return void await T.hi(play); return undefined;
      }
      const by = TYPES[o.type]?.by; if (!by) return undefined; c.n++; c.at += by; c.show?.(); return city.trip.hop(by, m, play, c.n); },
    after: (m, city, play) => city.trip.put(play), fail: (m, city, c, play) => (c.at > 0 && c.at < m.far && !m.gap.includes(c.at) ? city.trip.stuck(play) : undefined),
  };
}
