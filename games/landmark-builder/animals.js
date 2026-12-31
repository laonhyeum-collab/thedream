// 풀밭의 동물: 풀을 뜯고, 고개를 들어 둘러보고, 가까운 자리로 걸어가요.
//   herd(g, 종류, [[x, z, 크기]], { H: 땅 높이, ok: 갈 수 있는 자리, range: 걷는 거리, march: 줄지어 걷기 }) → 매 장면마다 부르는 함수
//   모양: +x 를 보고 서 있고, body(몸) · head(목에서 움직임) · leg(엉덩이에서 움직임) 세 덩어리로 합쳐서 빨리 그려요
import { THREE as T, dm, calm } from './stage.js';
import { pbr } from './real.js';

const PI = Math.PI, sp = (r = 1, n = 14) => new T.SphereGeometry(r, n, Math.max(6, n * 0.7 | 0)), cap = (r, l) => new T.CapsuleGeometry(r, l, 6, 14), cy = (a, b, h, n = 10) => new T.CylinderGeometry(a, b, h, n), to = (r, t, a = PI) => new T.TorusGeometry(r, t, 6, 14, a);
// 조각 [모양, 색, x, y, z, 돌림, 늘림] 들을 색이 칠해진 한 덩어리로
function merge(list) {
  const P = [], N = [], C = [], c = new T.Color();
  for (const [geo, col, x = 0, y = 0, z = 0, r = [0, 0, 0], s = 1] of list) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone(), S = Array.isArray(s) ? s : [s, s, s]; g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(...r)), new T.Vector3(...S)));
    c.set(col); const a = g.attributes.position; P.push(...a.array); N.push(...g.attributes.normal.array); for (let i = 0; i < a.count; i++) C.push(c.r, c.g, c.b);
  }
  const g = new T.BufferGeometry(); for (const [k, v] of [['position', P], ['normal', N], ['color', C]]) g.setAttribute(k, new T.Float32BufferAttribute(v, 3)); g.userData.keep = true; return g;
}
const both = (f) => [-1, 1].flatMap(f), eye = (x, y, z, r = 0.07) => both((s) => [[sp(r, 12), '#1E1612', x, y, s * z, [0, 0, 0], [0.8, 1.1, 0.7]], [sp(r * 0.36, 8), '#FFFFFF', x + r * 0.45, y + r * 0.5, s * (z + r * 0.42)]]);
const hips = (h, a, b, z) => [[-a, h, z], [b, h, -z], [-a, h, -z], [b, h, z]];
// 둥근 몸을 덮는 곱슬곱슬한 털뭉치
const curls = (n, R, y0, r, col) => Array.from({ length: n }, (_, i) => { const v = 1 - (i + 0.5) / n * 2, q = Math.sqrt(1 - v * v), a = i * 2.39996, k = r * (0.88 + ((i * 37) % 10) * 0.026); return [sp(k, 9), i % 5 === 2 ? col[1] : col[0], Math.cos(a) * q * R[0], y0 + v * R[1], Math.sin(a) * q * R[2]]; });
const sheep = (face, leg, wool = ['#EFE4CE', '#E6D9BF']) => ({
  body: [[sp(1, 18), wool[1], 0, 1.12, 0, [0, 0, 0], [0.96, 0.62, 0.62]], ...curls(96, [0.84, 0.5, 0.52], 1.12, 0.25, wool), [sp(0.2, 10), wool[0], -1.12, 1.12, 0, [0, 0, 0.5], [0.8, 1.3, 0.9]]],
  neck: [0.84, 1.42, 0], dip: 0.55, down: -0.8, big: 1.28,
  head: [...curls(12, [0.24, 0.26, 0.26], -0.02, 0.17, wool), [cap(0.235, 0.3), face, 0.42, 0.1, 0, [0, 0, PI / 2 - 0.35], [1, 1, 0.92]], [sp(0.2, 14), face, 0.68, -0.02, 0, [0, 0, -0.35], [1.05, 0.88, 0.95]], ...curls(9, [0.2, 0.1, 0.2], 0.36, 0.14, wool).map((p) => { p[2] += 0.26; return p; }),
    ...eye(0.52, 0.2, 0.185, 0.066), ...both((s) => [[sp(0.18, 12), face, 0.28, 0.2, s * 0.4, [s * 0.35, s * 0.25, 0], [0.62, 0.36, 1.25]], [sp(0.12, 10), '#E9A79A', 0.32, 0.19, s * 0.42, [s * 0.35, s * 0.25, 0], [0.62, 0.34, 1.25]], [sp(0.03, 8), '#7A4A40', 0.87, 0.02, s * 0.06]]), [sp(0.075, 10), '#E39A8C', 0.86, 0.045, 0, [0, 0, 0], [0.6, 0.7, 1.3]], [to(0.07, 0.013), '#7A4A40', 0.855, -0.05, 0, [0, PI / 2, PI]]],
  leg: [[cy(0.105, 0.08, 0.62), leg, 0, -0.33, 0], [sp(0.15, 10), wool[0], 0, -0.05, 0, [0, 0, 0], [1, 1.1, 1]], [cy(0.095, 0.11, 0.12), '#3A2C22', 0, -0.66, 0]], hip: hips(0.72, 0.5, 0.48, 0.27),
});
const KIND = {
  sheep: () => sheep('#EBCFA8', '#8A6A4C'), sheep2: () => sheep('#6B5444', '#5A4638'),
  cow: () => { const w = '#FBF3E4', k = '#4A372A', p = '#EBA898'; return {
    body: [[cap(0.66, 1.3), w, 0, 1.5, 0, [0, 0, PI / 2], [1.05, 1, 0.88]], [sp(0.6, 18), k, 0.32, 1.7, 0.15, [0, 0, 0], [1, 0.86, 0.86]], [sp(0.52, 18), k, -0.8, 1.68, -0.1, [0, 0, 0], [0.92, 0.88, 1]], [sp(0.24, 12), p, -0.42, 0.93, 0], ...both((s) => [[cy(0.04, 0.03, 0.12), p, -0.42 + s * 0.09, 0.7, s * 0.07]]), [cy(0.035, 0.05, 0.95), w, -1.4, 1.35, 0, [0, 0, -0.18]], [sp(0.12, 10), k, -1.5, 0.86, 0, [0, 0, 0], [0.8, 1.6, 0.8]]],
    neck: [0.95, 1.7, 0], dip: 0.55, down: -1.0,
    head: [[cap(0.36, 0.5), w, 0.2, 0.05, 0, [0, 0, -1.05]], [cap(0.3, 0.3), w, 0.72, 0.2, 0, [0, 0, PI / 2 - 0.4]], [sp(0.27, 14), k, 0.62, 0.3, 0.13, [0, 0, 0], [1, 0.9, 0.8]], [sp(0.27, 14), k, 0.62, 0.3, -0.13, [0, 0, 0], [1, 0.9, 0.8]], [sp(0.27, 16), p, 1.04, 0.04, 0, [0, 0, -0.3], [0.92, 0.84, 1.08]], ...eye(0.82, 0.34, 0.24, 0.07), ...both((s) => [[sp(0.17, 12), k, 0.45, 0.42, s * 0.42, [s * 0.2, s * 0.2, 0], [0.62, 0.42, 1.4]], [cy(0.02, 0.06, 0.26), '#E9D6B0', 0.52, 0.62, s * 0.18, [s * 0.45, 0, 0]], [sp(0.045, 8), '#8A4A40', 1.27, 0.08, s * 0.11]])],
    leg: [[cy(0.15, 0.1, 1.0), w, 0, -0.45, 0], [cy(0.12, 0.13, 0.16), '#3A2C22', 0, -0.98, 0]], hip: hips(1.06, 0.7, 0.66, 0.33) }; },
  bison: () => { const f = '#7A5238', m = '#4F3524', k = '#33241A'; return {
    body: [[cap(0.72, 1.3), f, -0.35, 1.5, 0, [0, 0, PI / 2]], [sp(1.02, 22), m, 0.55, 1.9, 0, [0, 0, 0], [1, 1.04, 0.82]], ...curls(46, [0.78, 0.78, 0.58], 1.9, 0.3, [m, '#5C3F2B']).map((p) => { p[2] += 0.6; return p; }), [cy(0.035, 0.06, 0.9), k, -1.36, 1.35, 0, [0, 0, -0.3]], [sp(0.1, 8), k, -1.5, 0.9, 0, [0, 0, 0], [0.8, 1.7, 0.8]]],
    neck: [1.2, 1.7, 0], dip: 0.35, down: -0.45, big: 1.12,
    head: [[sp(0.62, 18), m, 0.15, -0.1, 0, [0, 0, 0], [0.95, 1, 0.84]], ...curls(18, [0.3, 0.22, 0.32], 0.2, 0.26, [m, '#5C3F2B']).map((p) => { p[2] += 0.2; return p; }), [cap(0.33, 0.35), k, 0.55, -0.28, 0, [0, 0, 0.9]], [sp(0.24, 14), '#5E4A40', 0.78, -0.5, 0, [0, 0, 0], [0.85, 0.8, 1.05]], [new T.ConeGeometry(0.26, 0.75, 12), m, 0.32, -0.9, 0, [PI, 0, 0]], ...eye(0.68, -0.08, 0.34, 0.07), ...both((s) => [[to(0.24, 0.06, 2.1), '#DDCBA8', 0.18, 0.3, s * 0.52, [0, PI / 2, s > 0 ? -0.45 : 1.5]], [sp(0.14, 10), m, 0.02, 0.1, s * 0.62, [0, 0, 0], [0.6, 0.6, 1.3]], [sp(0.04, 8), '#1E1612', 0.97, -0.46, s * 0.09]])],
    leg: [[cy(0.2, 0.12, 1.1), m, 0, -0.45, 0], [cy(0.14, 0.15, 0.16), '#1E1612', 0, -0.98, 0]], hip: hips(1.06, 0.95, 0.72, 0.36) }; },
  camel: () => { const c = '#CB9A5C', d = '#A97B44', r = '#B8442A'; return {
    body: [[cap(0.56, 1.35), c, 0, 1.95, 0, [0, 0, PI / 2]], [sp(0.56, 16), c, -0.1, 2.45, 0, [0, 0, 0], [0.95, 1.05, 0.8]], [sp(0.63, 18), r, -0.1, 2.42, 0, [0, 0, 0], [0.92, 0.98, 1.02]], [sp(0.4, 14), '#EDBE58', -0.1, 2.82, 0, [0, 0, 0], [1, 0.62, 1.05]], ...both((s) => [0, 1, 2].map((i) => [sp(0.07, 8), '#EDBE58', -0.45 + i * 0.35, 1.98, s * 0.62])), [cy(0.03, 0.04, 0.8), d, -1.25, 1.8, 0, [0, 0, -0.2]], [sp(0.09, 8), '#6B4A2E', -1.33, 1.36, 0, [0, 0, 0], [0.8, 1.6, 0.8]]],
    neck: [1.05, 2.05, 0], dip: 0.1, down: -0.5,
    head: [[cap(0.2, 0.7), c, 0.28, 0.1, 0, [0, 0, -1.05]], [cap(0.18, 0.85), c, 0.72, 0.75, 0, [0, 0, -0.12]], [cap(0.23, 0.36), c, 0.98, 1.36, 0, [0, 0, PI / 2 - 0.15]], [sp(0.2, 14), '#DDB47C', 1.3, 1.28, 0, [0, 0, 0], [1.05, 0.82, 0.95]], ...curls(6, [0.12, 0.08, 0.1], 1.6, 0.12, [d, d]).map((p) => { p[2] += 0.78; return p; }), ...eye(1.08, 1.46, 0.19, 0.065), ...both((s) => [[sp(0.1, 10), c, 0.78, 1.58, s * 0.2, [s * -0.4, 0, 0], [0.7, 1.3, 0.6]], [sp(0.03, 8), '#6B4A2E', 1.48, 1.32, s * 0.07]]), [to(0.235, 0.025, PI * 2), r, 1.12, 1.33, 0, [0, PI / 2 - 0.1, 0]]],
    leg: [[cy(0.15, 0.09, 1.55), c, 0, -0.72, 0], [sp(0.12, 10), d, 0, -0.75, 0], [sp(0.16, 10), d, 0, -1.5, 0.0, [0, 0, 0], [1.15, 0.55, 1]]], hip: hips(1.6, 0.72, 0.72, 0.3) }; },
  gnu: () => { const b = '#6A5344', k = '#33261E'; return {
    body: [[cap(0.55, 1.1), b, 0, 1.6, 0, [0, 0, PI / 2 + 0.1]], [sp(0.6, 14), b, 0.6, 1.85, 0], [cy(0.05, 0.1, 1), k, -1.18, 1.35, 0, [0, 0, -0.25]]], neck: [0.9, 2.05, 0], dip: 0.5, down: -0.9,
    head: [[cap(0.28, 0.5), b, 0.3, 0.1, 0, [0, 0, -0.9]], [cap(0.23, 0.55), k, 0.78, 0, 0, [0, 0, 0.45]], [new T.BoxGeometry(0.7, 0.5, 0.1), k, -0.05, 0.42, 0, [0, 0, -0.3]], ...both((s) => [[to(0.24, 0.065, PI * 1.1), k, 0.62, 0.42, s * 0.34, [s * 0.3, PI / 2, s > 0 ? -0.4 : 0.4]]])], leg: [[cy(0.13, 0.09, 1.15, 7), k, 0, -0.55, 0]], hip: hips(1.15, 0.72, 0.6, 0.28) }; },
};
const made = {}; let fur = null; const shape = (k) => (made[k] ||= (() => { const q = KIND[k](); const h = merge(q.head); if (q.big) h.scale(q.big, q.big, q.big); return { ...q, geo: [merge(q.body), h, merge(q.leg)] }; })());
const M = new T.Matrix4(), A = new T.Matrix4(), O = new T.Matrix4(), set = (o, x, y, z, rx, ry, rz, s = 1) => { dm.position.set(x, y, z); dm.rotation.set(rx, ry, rz, 'YXZ'); dm.scale.setScalar(s); dm.updateMatrix(); return o.copy(dm.matrix); };
const ease = (a, b, k) => a + (b - a) * Math.min(1, k), turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * Math.min(1, k);
let sd = 3; const rnd = () => { const s = Math.sin(++sd * 91.7 + 4.3) * 24634.6345; return s - Math.floor(s); };

export function herd(g, kind, list, { H = () => 0, ok = () => true, range = 6, speed = 0.9, s = 1, march = null, dirty = () => {} } = {}) {
  const Q = shape(kind), n = list.length; fur ||= pbr('#FFFFFF', 'fur', { s: 2.4, k: 0.9, wear: 0.2 }, { vertexColors: true });
  const im = (geo, c) => { const o = new T.InstancedMesh(geo, fur, c); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; g.add(o); return o; }, [B, D, L] = [im(Q.geo[0], n), im(Q.geo[1], n), im(Q.geo[2], n * 4)];
  const all = list.map(([x, z, q = 1, r], i) => ({ x, z, x0: x, z0: z, s: s * q, r: r ?? rnd() * 6.283, act: i % 3 ? 'eat' : 'look', t: 1 + rnd() * 6, d: i % 3 ? 1 : 0, dy: 0, w: 0, ph: rnd() * 6, tx: x, tz: z, yaw: 0 }));
  const next = (a) => {
    a.t = 3 + rnd() * 5; const k = rnd(); a.yaw = (rnd() - 0.5) * 1.3; if (a.act !== 'walk' && k < 0.5) { for (let i = 0; i < 8; i++) { const t = rnd() * 6.283, r = range * (0.4 + rnd() * 0.6), x = a.x0 + Math.cos(t) * r, z = a.z0 + Math.sin(t) * r; if (ok(x, z) && ok((x + a.x) / 2, (z + a.z) / 2)) { Object.assign(a, { act: 'walk', tx: x, tz: z, t: 20 }); return; } } }
    a.act = k < 0.78 || a.act === 'walk' ? 'eat' : 'look';
  };
  const draw = (T0) => {
    all.forEach((a, i) => {
      const go = a.w, step = T0 * 5.2 / Math.sqrt(a.s) + a.ph, y = H(a.x, a.z) + Math.abs(Math.sin(step)) * 0.05 * go * a.s, nib = a.d > 0.9 && !calm ? Math.sin(T0 * 7 + a.ph) * 0.05 : 0; set(M, a.x, y, a.z, 0, a.r, 0, a.s); B.setMatrixAt(i, M);
      const [hx, hy, hz] = Q.neck; set(A, hx, hy - Q.dip * a.d, hz, 0, a.dy, Q.down * a.d + nib + Math.sin(step * 2) * 0.03 * go); D.setMatrixAt(i, O.multiplyMatrices(M, A));
      Q.hip.forEach(([x, h, z], k) => { set(A, x, h, z, 0, 0, Math.sin(step + (k < 2 ? 0 : PI)) * 0.42 * go); L.setMatrixAt(i * 4 + k, O.multiplyMatrices(M, A)); });
    }); for (const o of [B, D, L]) o.instanceMatrix.needsUpdate = true;
  };
  let tick = 0; draw(0);
  return (dt, T0) => {
    if (calm) return; let moved = false;
    for (const a of all) {
      if (march) { a.w = 1; a.x += speed * a.s * dt; if (a.x > march[1]) a.x = march[0]; moved = true; continue; }
      a.t -= dt; if (a.t < 0) next(a); let w = 0; if (a.act === 'walk') { const x = a.tx - a.x, z = a.tz - a.z, d = Math.hypot(x, z); if (d < 0.25) { a.act = 'eat'; a.t = 4 + rnd() * 5; } else { const r = Math.atan2(-z, x), off = Math.abs(Math.atan2(Math.sin(r - a.r), Math.cos(r - a.r))); a.r = turn(a.r, r, dt * 2.2); w = off < 0.9 ? 1 : 0.35; const v = speed * a.s * dt * (off < 0.9 ? 1 : 0); a.x += Math.cos(a.r) * v; a.z -= Math.sin(a.r) * v; } moved = true; }
      a.w = ease(a.w, w, dt * 5); a.d = ease(a.d, a.act === 'eat' ? 1 : 0, dt * 2.4); a.dy = ease(a.dy, a.act === 'look' ? a.yaw : 0, dt * 2);
    }
    draw(T0); if (moved && ++tick % 3 === 0) dirty();
  };
}
