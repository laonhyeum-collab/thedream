// 새 작품의 입체 화면을 짧게 그리는 도구. 나라마다 scene.js 는 모양만 알려 주고, 놓기·설계도·칠하기는 여기서 해요.
//   conf: { sky, sun, spot, show(카메라), focus: [단계1~3 카메라], fires, night }
//   scene(K) → { home(), base(g, 단계), make(놓은 것) → 모양, full(수) → 다 지은 모습, act(…), kid(c), frame(T, dt) }
import { THREE, createStage, unit, dm, C, V, mat, rnd, calm } from './stage.js';
import { makeBuilder } from './people.js';
import { addWorlds } from './worlds.js';
import { TYPES } from './core.js';
import { COLORS } from './rules.js';
import { createFx } from './effects.js';
import * as Toy from './toy.js';
import * as Real from './real.js';
import { herd } from './animals.js';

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
  const real = conf.real ? Real.createReal(E, conf) : null, toy = !!conf.toy; if (toy && !real) Toy.toyLight(E.R, E.S, E.hemi); if (conf.real?.flat) E.flat = conf.real.flat; if (real) E.swing = [conf.show.az, conf.real.swing ?? 0.35]; const fx = createFx(E, conf.mood), { S, drop, wipe, dirty, anim } = E, grp = () => { const g = new THREE.Group(); S.add(g); return g; };
  const town = grp(), solid = grp(), base = grp(), now = grp(), ghost = grp();
  // 실제 같은 화면에서는 색만 적어도 옅은 결이 입혀져요. 빛나거나 비치는 것은 그대로
  const rm = (c, o = {}) => { const { flatShading, ...p } = o || {}; return p.transparent || p.emissive || p.metalness || p.roughness < 0.4 ? new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...p }) : Real.pbr(c, conf.real.base || 'plain', { wear: 0.25, k: 0.8 }, p); };
  const cache = {}, m = (c, o) => (typeof c !== 'string' ? c : cache[c + JSON.stringify(o || '')] ||= (real ? rm : toy ? Toy.tm : mat)(c, o));
  const add = (g, geo, c, x = 0, y = 0, z = 0, o = {}) => { const k = new THREE.Mesh(geo, m(c)); k.position.set(x, y, z); if (o.r) k.rotation.set(...o.r); if (o.s) k.scale.set(...(Array.isArray(o.s) ? o.s : [o.s, o.s, o.s])); k.castShadow = o.cast !== false; k.receiveShadow = true; g.add(k); return k; };
  const many = (g, geo, c, list, f, cols) => { const x = E.im(geo, m(c), list.length, true, g); list.forEach((p, i) => { dm.rotation.set(0, 0, 0); dm.scale.set(1, 1, 1); dm.position.set(0, 0, 0); f(p, i, dm); dm.updateMatrix(); x.setMatrixAt(i, dm.matrix); if (cols) x.setColorAt(i, C(typeof cols === 'function' ? cols(p, i) : cols[i % cols.length])); }); return x; };
  const disc = (g, r, c, y = -0.05) => add(g, new THREE.CircleGeometry(r, 56), c, 0, y, 0, { r: [-Math.PI / 2, 0, 0], cast: false });
  // 앞쪽(카메라 길)을 비우고 둘레에 흩어 놓기
  const ring = (n, r0, r1, a0 = 1.7, a1 = 5.7) => Array.from({ length: n }, () => { const a = a0 + rnd() * (a1 - a0), r = r0 + rnd() * (r1 - r0); return [Math.sin(a) * r, Math.cos(a) * r]; });
  // 땅: 높이 함수로 만드는 각진 언덕
  const terrain = (g, w, d, nx, nz, hy, col, x0 = 0, z0 = 0) => {
    if (toy) { const o = Toy.toyLand(w, d, nx, nz, (x, z) => hy(x + x0, z + z0), (x, y, z) => C(col(x + x0, y, z + z0, 1)).clone()); o.position.set(x0, 0, z0); g.add(o); return o; }
    const p = new THREE.PlaneGeometry(w, d, nx, nz); p.rotateX(-Math.PI / 2); const a = p.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, hy(a.getX(i) + x0, a.getZ(i) + z0));
    const q = p.toNonIndexed(), n = q.attributes.position, cs = new Float32Array(n.count * 3); q.computeVertexNormals();
    for (let i = 0; i < n.count; i += 3) { const y = (n.getY(i) + n.getY(i + 1) + n.getY(i + 2)) / 3, c = C(col(n.getX(i) + x0, y, n.getZ(i) + z0, q.attributes.normal.getY(i))); for (let j = 0; j < 3; j++) cs.set([c.r, c.g, c.b], (i + j) * 3); }
    q.setAttribute('color', new THREE.BufferAttribute(cs, 3)); return add(g, q, mat('#fff', { vertexColors: true, flatShading: true }), x0, 0, z0);
  };
  const realRocks = (g, n, r0, r1, c, big) => Real.rocks(g, ring(n, r0, r1, 0, 6.283).map(([x, z], i) => [x, z, 0.3 + ((i * 29) % 11) / 11 * big]), { col: c });
  const trees = (g, list, cs = ['#93A65C', '#A2B26A', '#849A55'], trunk = '#8A6A48', hAt = () => 0) => {
    if (toy) return void Toy.toyTrees(many, g, list, cs, hAt, 0.95);
    const s = list.map((_, i) => 0.8 + (i * 37 % 10) * 0.07); many(g, Cy(0.18, 0.34, 2, 7), trunk, list, ([x, z], i) => { dm.position.set(x, s[i] + hAt(x, z), z); dm.scale.setScalar(s[i]); });
    const f = list.flatMap((p, i) => [[p, i, 0, 2.8, 0, 1.3], [p, i, 0.8, 2.3, 0.3, 1], [p, i, -0.75, 2.3, -0.3, 0.95]]); many(g, Ic(1, 1), mat('#fff', { flatShading: true }), f, ([[x, z], i, a, y, b, r]) => { dm.position.set(x + a * s[i], y * s[i] + hAt(x, z), z + b * s[i]); dm.scale.setScalar(r * s[i]); dm.rotation.y = i; }, (p) => cs[p[1] % cs.length]);
  };
  const hills = (g, cs, h0 = 12, h1 = 30, r0 = 150) => many(g, Sp(1, 20), '#fff', Array.from({ length: 16 }, (_, i) => i), (i) => { const a = i / 16 * 6.283, r = r0 + rnd() * 40; dm.position.set(Math.sin(a) * r, -4, Math.cos(a) * r); dm.scale.set(38 + rnd() * 26, h0 + rnd() * (h1 - h0), 34); }, cs);
  const rocks = (g, n, r0, r1, c, big = 1.2) => real ? realRocks(g, n, r0, r1, c, big) : many(g, toy ? Toy.Ball(1, 16) : Ic(1), toy ? m(c) : mat(c, { flatShading: true }), ring(n, r0, r1, 0, 6.283), ([x, z]) => { const s = 0.3 + rnd() * big; dm.position.set(x, s * 0.25, z); dm.scale.set(s, s * 0.6, s); dm.rotation.y = rnd() * 6; });
  let clouds = null; const sky = (g) => { clouds = new THREE.Group(); g.add(clouds); const cm = mat('#FFFFFF', { flatShading: !toy, emissive: '#FFE9CC', emissiveIntensity: 0.25 }); for (let i = 0; i < 9; i++) { const c = new THREE.Group(); for (let j = 0; j < 5; j++) add(c, toy ? Toy.Ball(3.1 - Math.abs(j - 2) * 0.55, 24) : Ic(2.2 + rnd() * 1.8, 1), cm, j * 2.7 - 5, rnd(), rnd() * 2, { cast: false }); c.position.set(-96 + i * 25, 34 + rnd() * 18, -90 - rnd() * 30); c.scale.set(1.3, 0.6, 1); clouds.add(c); } };

  const natural = conf.paint, rs = conf.real?.skin || [], c1 = rs[0] ? Real.pbr(natural[0], ...rs[0], conf.mat1) : (toy ? Toy.tm : mat)(natural[0], conf.mat1), c2 = rs[1]?.[0] === 'fall' ? Real.fall({ col: natural[1], ...rs[1][1] }) : rs[1] ? Real.pbr(natural[1], ...rs[1], conf.mat2) : (toy ? Toy.tm : mat)(natural[1], conf.mat2);
  const gm = real ? new THREE.MeshBasicMaterial({ color: '#FFF3C9', transparent: true, opacity: 0.4, depthWrite: false, fog: false }) : mat('#F2B92E', { transparent: true, opacity: 0.24, depthWrite: false }), wrong = mat('#E0432B'), dotM = new THREE.MeshBasicMaterial({ color: '#E8A100', transparent: true, opacity: 0.95, depthWrite: false });
  const recolor = (g, mm, cast) => { g.traverse((x) => { if (x.isMesh) { x.material = mm; x.castShadow = cast; } }); return g; };
  const spotRing = (x, z, y = 0.05, r = 0.75) => { const o = new THREE.Mesh(new THREE.RingGeometry(r * 0.72, r, 28), dotM); o.rotation.x = -Math.PI / 2; o.position.set(x, y, z); ghost.add(o); return o; };
  // 글자판: 자리 번호나 좌표를 적어요
  const label = (g, text, x, y, z, h = 1.3, flat) => { const cv = document.createElement('canvas'), q = cv.getContext('2d'), n = String(text).replace('-', '−'), w = Math.max(96, 60 + n.length * 38); cv.width = w; cv.height = 96; q.fillStyle = '#4A3222'; q.beginPath(); q.roundRect(4, 4, w - 8, 88, 26); q.fill(); q.fillStyle = '#FFF6E4'; q.font = '56px "BM Jua", Jua, sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(n, w / 2, 51); const k = new THREE.Mesh(new THREE.PlaneGeometry(h * w / 96, h), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true })); k.position.set(x, y, z); if (flat) k.rotation.x = -Math.PI / 2; g.add(k); return k; };
  const herds = [], K = { herd: (g, kind, list, o) => herds.push([g, herd(g, kind, list, { dirty, ...o })]), fx, toy, Toy, real, Real, label, E, S, THREE, C, V, B: toy ? (w, h, d) => Toy.Rb(w, h, d, Math.min(0.14, Math.min(w, h, d) * 0.22), 2) : B, Cy, Sp, Co, To, Ic: toy ? (r) => Toy.Ball(r, 16) : Ic, Lathe, unit, dm, mat: real ? rm : toy ? (c, o) => Toy.tm(c, { ...o, flatShading: false }) : mat, m, rnd, calm, add, many, disc, ring, terrain, trees, hills, rocks, sky, town, solid, base, now, ghost, c1, c2, wait, anim, drop, dirty, wipe, spotRing, group: () => new THREE.Group(), seen: false, get gm() { return gm; }, get wrong() { return wrong; }, recolor: (g, m2, cast = true) => recolor(g, m2, cast) };
  const X = scene(K); X.home?.(town);

  const kid = makeBuilder(); kid.scale.setScalar(conf.kid || 1.1); S.add(kid);
  const fires = (conf.fires || [[0, 5, 8]]).map(([x, y, z]) => { const l = new THREE.PointLight('#FFB04A', 0, 34, 1.2); l.position.set(x, y, z); S.add(l); return l; });
  addWorlds(E, { home: town, homeLook: conf.sky, spot: conf.spot });
  E.onNight = (n) => { if (clouds) clouds.visible = n < 0.6; fx.night(n); real?.night(n); X.night?.(n); };
  let step = 9, goals = [], T0 = 0;
  E.onFrame = (dt, T) => { T0 = T; E.tick(T); fx.tick(dt, T); real?.tick(dt, T, town.visible); if (town.visible) for (const [, f] of herds) f(dt, T); if (!calm) { if (clouds && town.visible) clouds.position.x = Math.sin(T * 0.02) * 14; X.frame?.(T, dt); if (kid.visible) { kid.userData.move(T, kid.userData.go); dirty(); } } };
  const toKid = (c, quick) => {
    const kf = step === 'keep' ? X.guard?.kid : X.kid; if (!kid.visible || !kf) return Promise.resolve(); const [x, y, z, ry = 0] = kf(c, step), p = kid.position.clone(); if (quick || Math.hypot(p.x - x, p.y - y, p.z - z) < 0.05) { kid.position.set(x, y, z); kid.rotation.y = ry; return Promise.resolve(); }
    kid.userData.go = true; kid.rotation.y = Math.atan2(x - p.x, z - p.z); return anim(c.many_ ? 0.14 : 0.3, (k) => { kid.position.set(p.x + (x - p.x) * k, p.y + (y - p.y) * k + (calm ? 0 : Math.abs(Math.sin(k * Math.PI * 2)) * 0.25), p.z + (z - p.z) * k); dirty(); if (k >= 1) { kid.userData.go = false; kid.rotation.y = ry; } });
  };
  const big = grp(), G = X.guard || {};
  let num = conf.count, custom = null;
  // 다 지은 모습. 2차시에는 지난 시간에 아이가 지은 작품(custom)을 세워요
  const build = (mine) => { wipe(big); big.position.set(0, 0, 0); if (mine) { const g = new THREE.Group(); X.base?.(g, 'mine'); for (const it of mine) { const x = X.make(it, 'mine'); if (x) g.add(x); } big.add(g); return; } const g = X.full(num); if (g) big.add(g); };
  const setColor = (mm, c, own) => { mm.color.set(c); if (own) own.color.set(c); };
  const paint = (mm, c) => { const a = mm.color.clone(), z = C(c); return anim(0.7, (k) => mm.color.copy(a).lerp(z, k)); };
  const F = { story1: conf.show, story2: conf.guard || conf.show, show: conf.show, end: { ...conf.show, d: (conf.show.d || 66) * 1.38, el: (conf.show.el || 0.18) * 0.9, ...conf.end } };
  for (const q of info.missions) F[q.id] = q.cam || (typeof q.view === 'number' ? conf.focus[q.view] : q.view === 'keep' && conf.guard) || conf.show;

  // ───── 날씨와 위험: 비 · 바람 · 모래 · 지진 · 더위 ─────
  const drops = many(S, unit, mat('#FFFFFF', { transparent: true, opacity: 0.7, depthWrite: false }), Array.from({ length: 170 }, (_, i) => i), () => {}); drops.visible = false; drops.castShadow = false;
  const SKY = { rain: ['#8C9A90', '#D8DDCB', 1.1, 1.5], storm: ['#6F7A72', '#C2C4AE', 0.9, 1.1], wind: ['#C9CDA6', '#F3EBCF', 1.4, 2.4], sand: ['#C98F4A', '#EBC88E', 1.2, 2], heat: ['#E8803E', '#FFD79A', 1.5, 3.6], quake: null }, COL = { rain: '#CFE9DF', storm: '#CFE9DF', wind: '#FFFFFF', sand: '#E9BE78' };
  let sky0 = '', keepSky = null; const seedOf = Array.from({ length: 170 }, () => [rnd(), rnd(), rnd()]);
  const weather = (k) => {
    if (keepSky) { E.look.top.copy(keepSky[0]); E.look.bot.copy(keepSky[1]); E.look.hemi = keepSky[2]; E.look.sun = keepSky[3]; keepSky = null; }
    sky0 = k || ''; const t = SKY[sky0]; drops.visible = !!COL[sky0]; if (COL[sky0]) drops.material.color.set(COL[sky0]);
    if (t) { keepSky = [E.look.top.clone(), E.look.bot.clone(), E.look.hemi, E.look.sun]; E.look.top.set(t[0]); E.look.bot.set(t[1]); E.look.hemi = t[2]; E.look.sun = t[3]; } E.light();
  };
  const fall = (T) => { const side = sky0 === 'wind' || sky0 === 'sand'; seedOf.forEach(([a, b, c], i) => { dm.rotation.set(0, 0, side ? 0 : 0.12); const t = (b + T * (side ? 0.7 : 1.3) * (0.7 + c * 0.6)) % 1; if (side) { dm.position.set(-34 + t * 68, 0.6 + a * (sky0 === 'sand' ? 9 : 16), -14 + c * 32); dm.scale.set(1.6 + a * 2, 0.07, 0.07); } else { dm.position.set(-24 + a * 48, 26 - t * 26, -14 + c * 32); dm.scale.set(0.07, 0.9, 0.07); } dm.updateMatrix(); drops.setMatrixAt(i, dm.matrix); }); drops.instanceMatrix.needsUpdate = true; };
  const frame0 = E.onFrame; E.onFrame = (dt, T) => { frame0(dt, T); if (drops.visible) fall(calm ? 0 : T); };
  // 흔들림: 작품과 놓은 것이 함께 흔들려요
  const quake = (len = 0.8, amp = 0.35) => anim(len, (k) => { const x = calm || k >= 1 ? 0 : Math.sin(k * 55) * amp * (1 - k); for (const g of [solid, big, base, now]) g.position.x = x; dirty(); });
  Object.assign(K, { weather, quake, big, X });

  return Object.assign(E, {
    quality: (n) => real?.quality(n),
    show(id, spin) { E.focus({ az: 0.5, el: 0.18, y: 5, d: 66, ...F[id] }, spin); },
    prepare(i, L, work) {
      weather(''); for (const g of [base, now, ghost, big]) wipe(g); solid.position.x = 0; num = conf.count; ghost.visible = true; const M = L[i], view = M?.view ?? 'show', make = typeof view === 'number' || view === 'mine'; step = view; goals = M?.goal || [];
      custom = view === 'keep' && work ? work : null; kid.visible = !!M && !M.story && !!(make ? X.kid : G.kid); X.hurt?.(0); X.start?.(make ? view : 9, M);
      if (custom) { for (const [k, mm] of [['c1', c1], ['c2', c2]]) if (custom[k]) mm.color.set(COLORS[custom[k]]); if (custom.place) E.place(custom.place, true); }
      if (make) { X.base?.(base, view, M); if (!M.blank) for (const it of goals) { const g = X.ghost ? X.ghost(it, view) : recolor(X.make(it, view), gm, false); if (g) ghost.add(g); } }
      else { build(custom?.items); if (view === 'keep') G.base?.(base, M); }
      if (kid.visible) toKid({ ...M.init }, true); dirty();
    },
    clear(i, L) { wipe(now); weather(''); const M = L[i]; if (M && !M.story) { const mk = typeof M.view === 'number' || M.view === 'mine'; X.start?.(mk ? M.view : 9, M); if (!mk && G.base) { wipe(base); G.base(base, M); } if (kid.visible) toKid({ ...M.init }, true); } ghost.visible = true; E.lights(false); dirty(); },
    // 블록 하나: 놓은 것이 있으면 내려놓고, 없으면 자리만 옮겨요
    async step(o, c, item, bad, quick) {
      const g8 = step === 'keep' ? G : X, T = TYPES[o.type];
      if (!item) { await Promise.all([g8.kid ? toKid(c) : null, g8.move ? g8.move(T.short, c, o.v, step) : wait(quick ? 60 : 240)]); return; }
      if (g8.act) { const done = g8.act(item, c, bad, step, quick); if (done) { await Promise.all([done, step === 'keep' && G.kid ? toKid(c) : null]); return; } }
      if (step === 'keep' && G.kid) await toKid(c);
      const g = g8.make?.(item, step, c); if (!g) return wait(200); if (bad) recolor(g, wrong, true); now.add(g); const p = g8.at?.(item, step) || [0, 0]; const dy = g8.dust?.(item) ?? 0.3; await drop(g, X.high || 8, dy, 1.2, quick ? 0.24 : 0.48, p[0], p[1], fx.on && (() => fx.puff(p[0], dy, p[1])));
    },
    async day(w, k, M) { if (!M.walk && G.daily !== false) wipe(now); if (G.day) await G.day(w, k, M); else await wait(300); },
    async dusk(w, bad, M) { if (bad) { E.onHit?.(); E.spark(0, 5, 0, 30, 4, '#E0562F', 0.8, 5); if (step === 'keep' && G.harm) await G.harm(w, M); else await quake(); } else { if (G.dusk) await G.dusk(w, M); else await wait(450); E.spark(0, 9, 3, 20, 4, '#FFD25A', 0.8, 1); } },
    async keep(k, v) { if (k === 'c1') return paint(c1, COLORS[v]); if (k === 'c2') return paint(c2, COLORS[v]); return wait(60); },
    async bonus(M) { ghost.visible = false; weather(''); if (fx.on && X.joy) fx.joy(X.joy(M, goals)); if (M.guard) { E.spark(0, 10, 2, 60, 6, '#FFD25A', 1.1, 3); return wait(500); } if (X.bonus && (typeof M.view === 'number' || X.mineToo)) await X.bonus(now, M.view, M); else await wait(400); },
    // 이야기 쪽: fall 망가진 모습,  storm 두 번째 위험
    async page(act) { weather(''); if (act === 'fall') { E.focus({ az: 0.5, el: 0.18, y: 5, d: 66, ...(conf.fall || conf.show) }); quake(1, 0.5); E.onHit?.(); await wait(300); if (X.ruin) { await X.ruin(big); dirty(); return; } const f = info.missions[1]; wipe(big); X.start?.(f.view, f); X.base?.(base, f.view, f); for (const s of f.broken || []) { const g = X.make(s, f.view); if (g) base.add(g); } dirty(); } if (act === 'storm') { const f = info.missions.find((x) => x.id === 'keep1'); if (G.day) await G.day(f.storm ?? f.days[f.days.length - 1], 1, f); else weather(f.storm || 'storm'); } },
    lights(v) { const a = fires[0].intensity; anim(0.6, (k) => fires.forEach((l) => { l.intensity = a + ((v ? 90 : 0) - a) * k; })); X.lights?.(!!v); },
    reset() { weather(''); setColor(c1, natural[0]); setColor(c2, natural[1]); E.place('원래 자리', true); E.noGuest(); },
  });
}

// 1차시에 지은 작품은 이 기기에만 남겨 두고 2차시에 불러와요. 아이 이름은 묻지 않아요
function shelf(id) {
  const KEY = `landmark-${id}-works`, read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } }, write = (l) => { try { localStorage.setItem(KEY, JSON.stringify(l.slice(0, 12))); } catch { /* 저장이 막힌 기기 */ } };
  return { read, write };
}
// 작품 정보 + 무대 → 앱이 쓰는 작품 하나. warm: 연습 마당
export function land(info, conf, scene, warm) {
  const S = info.missions, sh = shelf(info.id), k = (n) => `${info.id}_${n}`; let fresh = false, custom = null;
  return {
    ...info, alt: `${info.name}을(를) 만드는 입체 화면. 끌면 둘러볼 수 있어요.`, warm,
    lessons: info.L1 && [{ name: '1차시: 고치기', steps: [info.L1[0], ...(warm ? ['warm'] : []), ...info.L1.slice(1)], finish: info.mine.finish || '나만의 작품을 완성했어요!' }, { name: '2차시: 지키기', steps: info.L2, finish: info.own.finish || '내 작품을 지켜 냈어요!' }],
    create: (box) => createLand(box, info, conf, scene), prepare: (city, i) => city.prepare(i, S, S[i]?.own ? custom : null),
    gauge(m, c) { const g = m.gauge === undefined ? (m.guard ? null : info.gauge) : m.gauge; return g && !m.story ? [g[0], String(c[g[1]]).replace('-', '−'), g[2]] : null; },
    begin: (m, ops) => ({ ...m.init, many_: ops ? (m.steps?.(ops) || []).filter((o) => TYPES[o.type]?.act).length > 14 : false }),
    before(m, city) { if (m.night) city.night(true); },
    async exec(o, c, m, city) {
      const T = TYPES[o.type]; if (o.s) Object.assign(c, o.s);
      if (o.type === 'day') return void await city.day(o.w, o.k, m);
      if (o.type === 'end') { await city.dusk(o.w, o.bad, m); return o.bad ? false : undefined; }
      if (o.type === 'check') return void await wait(o.skip ? 120 : c.many_ ? 160 : 460); if (o.type === 'hear') return void await wait(c.many_ ? 60 : 220);
      if (!T) return undefined; if (T.keep) return city.keep(T.keep, o.v);
      if (o.item?.why) { await city.dusk(null, true, m); return false; }
      await city.step(o, c, o.item, o.bad, c.many_); return undefined;
    },
    after: (m, city) => city.bonus(m),
    keep(m, ops, deco) { fresh = !!m.mine; if (!fresh) return; const items = m.steps(ops).filter((o) => o.item).map((o) => o.item); sh.write([{ name: '', items, c1: deco[k('c1')], c2: deco[k('c2')], place: deco.place }, ...sh.read()]); },
    rename(name) { if (!fresh) return; const l = sh.read(); if (l[0]) { l[0].name = name; sh.write(l); } },
    works: () => sh.read().slice(0, 5).map((w, i) => ({ w, label: `${w.name || `이름 없는 작품 ${i + 1}`}${w.c1 ? ` (${w.c1})` : ''}` })),
    use(w) { custom = w; }, title: () => (fresh ? '' : custom?.name || ''),
  };
}
