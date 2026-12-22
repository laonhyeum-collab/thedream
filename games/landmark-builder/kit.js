// 새 작품의 입체 화면을 짧게 그리는 도구. 나라마다 scene.js 는 모양만 알려 주고, 놓기·설계도·칠하기는 여기서 해요.
//   conf: { sky, sun, spot, show(카메라), focus: [단계1~3 카메라], fires, night }
//   scene(K) → { home(), base(g, 단계), make(놓은 것) → 모양, full(수) → 다 지은 모습, act(…), kid(c), frame(T, dt) }
import { THREE, createStage, unit, dm, C, V, mat, rnd, calm } from './stage.js';
import { makeBuilder } from './people.js';
import { addWorlds } from './worlds.js';
import { TYPES } from './core.js';
import { COLORS, key } from './rules.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export const Cy = (a, b, h, n = 16, open) => new THREE.CylinderGeometry(a, b, h, n, 1, !!open);
export const Sp = (r, n = 16) => new THREE.SphereGeometry(r, n, Math.max(6, Math.round(n * 0.65)));
export const Co = (r, h, n = 12) => new THREE.ConeGeometry(r, h, n);
export const To = (r, t, n = 28, arc = Math.PI * 2) => new THREE.TorusGeometry(r, t, 8, n, arc);
export const Ic = (r, d = 0) => new THREE.IcosahedronGeometry(r, d);
export const Lathe = (pts, n = 24) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), n);

export function createLand(el, info, conf, scene) {
  const E = createStage(el, { day: conf.sky, night: ['#120B08', '#6B3620'], sunAt: conf.sun || [22, 38, 34], view: { az: 0.5, el: 0.18, d: 66, y: 5, ...conf.show } });
  const { S, drop, wipe, dirty, anim } = E, grp = () => { const g = new THREE.Group(); S.add(g); return g; };
  const town = grp(), solid = grp(), base = grp(), now = grp(), ghost = grp();
  const cache = {}, m = (c, o) => (typeof c !== 'string' ? c : cache[c + JSON.stringify(o || '')] ||= mat(c, o));
  const add = (g, geo, c, x = 0, y = 0, z = 0, o = {}) => { const k = new THREE.Mesh(geo, m(c)); k.position.set(x, y, z); if (o.r) k.rotation.set(...o.r); if (o.s) k.scale.set(...(Array.isArray(o.s) ? o.s : [o.s, o.s, o.s])); k.castShadow = o.cast !== false; k.receiveShadow = true; g.add(k); return k; };
  const many = (g, geo, c, list, f, cols) => { const x = E.im(geo, m(c), list.length, true, g); list.forEach((p, i) => { dm.rotation.set(0, 0, 0); dm.scale.set(1, 1, 1); dm.position.set(0, 0, 0); f(p, i); dm.updateMatrix(); x.setMatrixAt(i, dm.matrix); if (cols) x.setColorAt(i, C(typeof cols === 'function' ? cols(p, i) : cols[i % cols.length])); }); return x; };
  const disc = (g, r, c, y = -0.05) => add(g, new THREE.CircleGeometry(r, 56), c, 0, y, 0, { r: [-Math.PI / 2, 0, 0], cast: false });
  // 앞쪽(카메라 길)을 비우고 둘레에 흩어 놓기
  const ring = (n, r0, r1, a0 = 1.7, a1 = 5.7) => Array.from({ length: n }, () => { const a = a0 + rnd() * (a1 - a0), r = r0 + rnd() * (r1 - r0); return [Math.sin(a) * r, Math.cos(a) * r]; });
  // 땅: 높이 함수로 만드는 각진 언덕
  const terrain = (g, w, d, nx, nz, hy, col, x0 = 0, z0 = 0) => {
    const p = new THREE.PlaneGeometry(w, d, nx, nz); p.rotateX(-Math.PI / 2); const a = p.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, hy(a.getX(i) + x0, a.getZ(i) + z0));
    const q = p.toNonIndexed(), n = q.attributes.position, cs = new Float32Array(n.count * 3); q.computeVertexNormals();
    for (let i = 0; i < n.count; i += 3) { const y = (n.getY(i) + n.getY(i + 1) + n.getY(i + 2)) / 3, c = C(col(n.getX(i) + x0, y, n.getZ(i) + z0, q.attributes.normal.getY(i))); for (let j = 0; j < 3; j++) cs.set([c.r, c.g, c.b], (i + j) * 3); }
    q.setAttribute('color', new THREE.BufferAttribute(cs, 3)); return add(g, q, mat('#fff', { vertexColors: true, flatShading: true }), x0, 0, z0);
  };
  const trees = (g, list, cs = ['#93A65C', '#A2B26A', '#849A55'], trunk = '#8A6A48', hAt = () => 0) => {
    const s = list.map((_, i) => 0.8 + (i * 37 % 10) * 0.07); many(g, Cy(0.18, 0.34, 2, 7), trunk, list, ([x, z], i) => { dm.position.set(x, s[i] + hAt(x, z), z); dm.scale.setScalar(s[i]); });
    const f = list.flatMap((p, i) => [[p, i, 0, 2.8, 0, 1.3], [p, i, 0.8, 2.3, 0.3, 1], [p, i, -0.75, 2.3, -0.3, 0.95]]); many(g, Ic(1, 1), mat('#fff', { flatShading: true }), f, ([[x, z], i, a, y, b, r]) => { dm.position.set(x + a * s[i], y * s[i] + hAt(x, z), z + b * s[i]); dm.scale.setScalar(r * s[i]); dm.rotation.y = i; }, (p) => cs[p[1] % cs.length]);
  };
  const hills = (g, cs, h0 = 12, h1 = 30, r0 = 150) => many(g, Sp(1, 20), '#fff', Array.from({ length: 16 }, (_, i) => i), (i) => { const a = i / 16 * 6.283, r = r0 + rnd() * 40; dm.position.set(Math.sin(a) * r, -4, Math.cos(a) * r); dm.scale.set(38 + rnd() * 26, h0 + rnd() * (h1 - h0), 34); }, cs);
  const rocks = (g, n, r0, r1, c, big = 1.2) => many(g, Ic(1), mat(c, { flatShading: true }), ring(n, r0, r1, 0, 6.283), ([x, z]) => { const s = 0.3 + rnd() * big; dm.position.set(x, s * 0.25, z); dm.scale.set(s, s * 0.6, s); dm.rotation.y = rnd() * 6; });
  let clouds = null; const sky = (g) => { clouds = new THREE.Group(); g.add(clouds); const cm = mat('#FFFFFF', { flatShading: true, emissive: '#FFE9CC', emissiveIntensity: 0.25 }); for (let i = 0; i < 9; i++) { const c = new THREE.Group(); for (let j = 0; j < 5; j++) add(c, Ic(2.2 + rnd() * 1.8, 1), cm, j * 2.7 - 5, rnd(), rnd() * 2, { cast: false }); c.position.set(-96 + i * 25, 34 + rnd() * 18, -90 - rnd() * 30); c.scale.set(1.3, 0.6, 1); clouds.add(c); } };

  const natural = conf.paint, c1 = mat(natural[0], conf.mat1), c2 = mat(natural[1], conf.mat2);
  const gm = mat('#F2B92E', { transparent: true, opacity: 0.24, depthWrite: false }), wrong = mat('#E0432B'), dotM = new THREE.MeshBasicMaterial({ color: '#E8A100', transparent: true, opacity: 0.95, depthWrite: false });
  const recolor = (g, mm, cast) => { g.traverse((x) => { if (x.isMesh) { x.material = mm; x.castShadow = cast; } }); return g; };
  const spotRing = (x, z, y = 0.05, r = 0.75) => { const o = new THREE.Mesh(new THREE.RingGeometry(r * 0.72, r, 28), dotM); o.rotation.x = -Math.PI / 2; o.position.set(x, y, z); ghost.add(o); return o; };
  const K = { E, S, THREE, C, V, B, Cy, Sp, Co, To, Ic, Lathe, unit, dm, mat, m, rnd, calm, add, many, disc, ring, terrain, trees, hills, rocks, sky, town, solid, base, now, ghost, c1, c2, wait, anim, drop, dirty, wipe, spotRing, group: () => new THREE.Group(), seen: false };
  const X = scene(K); X.home?.(town);

  const kid = makeBuilder(); kid.scale.setScalar(conf.kid || 1.1); S.add(kid);
  const fires = (conf.fires || [[0, 5, 8]]).map(([x, y, z]) => { const l = new THREE.PointLight('#FFB04A', 0, 34, 1.2); l.position.set(x, y, z); S.add(l); return l; });
  addWorlds(E, { home: town, homeLook: conf.sky, spot: conf.spot });
  E.onNight = (n) => { if (clouds) clouds.visible = n < 0.6; X.night?.(n); };
  let step = 9, goals = [], T0 = 0;
  E.onFrame = (dt, T) => { T0 = T; E.tick(T); if (!calm) { if (clouds && town.visible) clouds.position.x = Math.sin(T * 0.02) * 14; X.frame?.(T, dt); if (kid.visible) { kid.userData.move(T, kid.userData.go); dirty(); } } };
  const toKid = (c, quick) => {
    if (!kid.visible || !X.kid) return Promise.resolve(); const [x, y, z, ry = 0] = X.kid(c, step), p = kid.position.clone(); if (quick || Math.hypot(p.x - x, p.y - y, p.z - z) < 0.05) { kid.position.set(x, y, z); kid.rotation.y = ry; return Promise.resolve(); }
    kid.userData.go = true; kid.rotation.y = Math.atan2(x - p.x, z - p.z); return anim(c.many_ ? 0.14 : 0.3, (k) => { kid.position.set(p.x + (x - p.x) * k, p.y + (y - p.y) * k + (calm ? 0 : Math.abs(Math.sin(k * Math.PI * 2)) * 0.25), p.z + (z - p.z) * k); dirty(); if (k >= 1) { kid.userData.go = false; kid.rotation.y = ry; } });
  };
  const big = grp();
  let num = conf.count; const build = () => { wipe(big); big.position.y = 0; const g = X.full(num); if (g) big.add(g); };
  const paint = (mm, c) => { const a = mm.color.clone(), z = C(c); return anim(0.7, (k) => mm.color.copy(a).lerp(z, k)); };
  const F = { mine: conf.show, secret: conf.show, show: conf.show, end: { ...conf.show, d: (conf.show.d || 66) * 1.38, el: (conf.show.el || 0.18) * 0.9, ...conf.end } };
  conf.focus.forEach((f, i) => { F[`s${i + 1}`] = f; });

  return Object.assign(E, {
    show(id, spin) { E.focus({ az: 0.5, el: 0.18, y: 5, d: 66, ...F[id] }, spin); },
    prepare(i, L) {
      step = i; for (const g of [base, now, ghost, big]) wipe(g); num = conf.count; ghost.visible = true; const M = L[i], work = i < 3; goals = work ? M.goal : []; kid.visible = work && !!X.kid; X.start?.(work ? i : 9);
      if (work) { X.base?.(base, i); if (!M.free) for (const it of goals) { const g = X.ghost ? X.ghost(it, i) : recolor(X.make(it, i), gm, false); if (g) ghost.add(g); } toKid({ ...M.init }, true); } else build();
      dirty();
    },
    clear(i, L) { wipe(now); if (i < 3) { X.start?.(i); toKid({ ...L[i].init }, true); } ghost.visible = true; if (i === 3 && num !== conf.count) { num = conf.count; build(); } E.lights(false); dirty(); },
    // 블록 하나: 놓은 것이 있으면 내려놓고, 없으면 자리만 옮겨요
    async step(o, c, item, bad, many) {
      if (!item) { await Promise.all([toKid(c), X.move ? X.move(TYPES[o.type].short, c, o.v, step) : wait(many ? 60 : 240)]); return; }
      if (X.act) { const done = X.act(item, c, bad, step, many); if (done) { await done; return; } }
      const g = X.make(item, step); if (bad) recolor(g, wrong, true); now.add(g); await drop(g, X.high || 8, X.dust?.(item) ?? 0.3, 1.2, many ? 0.24 : 0.48, X.at?.(item)?.[0] || 0, X.at?.(item)?.[1] || 0);
    },
    async keep(k, v) { if (k === 'c1') return paint(c1, COLORS[v]); if (k === 'c2') return paint(c2, COLORS[v]); if (num === v) return wait(60); num = v; build(); return drop(big, 6, 0.4, 7, 0.6); },
    async bonus(i) { ghost.visible = false; if (X.bonus) await X.bonus(now, i); else await wait(400); },
    lights(v) { const a = fires[0].intensity; anim(0.6, (k) => fires.forEach((l) => { l.intensity = a + ((v ? 90 : 0) - a) * k; })); X.lights?.(!!v); },
    reset() { c1.color.set(natural[0]); c2.color.set(natural[1]); E.place('원래 자리', true); E.noGuest(); },
  });
}

// 작품 정보 + 무대 → 앱이 쓰는 작품 하나
export function land(info, conf, scene) {
  const S = info.missions;
  return {
    ...info, alt: `${info.name}을(를) 만드는 입체 화면. 끌면 둘러볼 수 있어요.`,
    create: (box) => createLand(box, info, conf, scene), prepare: (city, i) => city.prepare(i, S),
    gauge(m, c) { const at = m.goal && (!info.gaugeOn || info.gaugeOn === m.id) && info.gaugeOff !== m.id; return info.gauge && at ? [info.gauge[0], String(c[info.gauge[1]]).replace('-', '−'), info.gauge[2]] : null; },
    begin: (m, ops = []) => ({ ...m.init, i_: 0, seen_: new Set(), many_: ops.filter((o) => TYPES[o.type]?.act).length > 14 }),
    before(m, city) { if (m.night) city.night(true); },
    async exec(o, c, m, city) {
      const T = TYPES[o.type]; if (!T) return undefined; // 반복 표시는 앱이 숫자만 보여 줘요
      if (T.keep) return city.keep(T.keep, o.v);
      if (!T.act) { await wait(c.many_ ? 60 : 260); return undefined; }
      const it = T.act(c, o.v); let bad = false;
      if (it) { const k = key(it), g = m.goal || []; bad = m.free ? !it.r : m.order ? !g[c.i_] || key(g[c.i_]) !== k : c.seen_.has(k) || !g.some((x) => key(x) === k); c.seen_.add(k); if (++c.i_ > 60) return false; }
      await city.step(o, c, it, bad, c.many_); return undefined;
    },
    after: (m, city) => city.bonus(S.indexOf(m)),
  };
}
