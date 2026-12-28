// 🏝️ 항해 지도: 섬마다 할 일이 하나. 섬(이나 바다)을 누르면 배가 그리로 가고, 섬에 닿으면 할 일이 열려요
//   isles(box, { land, season, stops:[{ k, name, sub, state:'on'|'done'|'lock'|'', img }], at, mine, signs:글자판을 놓을 곳, onArrive(k) })
//   → E.set(stops) 글자판·깃발 새로 · E.sailTo(k) · E.leave() 지도 밖으로 출항
import { THREE, makeScene, mat, G, put, many, sea, clouds, flagPole } from './scene.js';
import { makeShip } from './ship.js';
import { landOf, SEASON, seasonTown, falling, prop, ferris } from './lands.js';
import { kid, act } from '../3d/kid.js';
import { lookKid } from '../3d/photo.js';
import { lookColors } from '../look.js';
import { ic, esc } from './icons.js';
import { layout, route } from './route.js';
const COL = ['#D9503C', '#F2B632', '#3F9A6A', '#E8803E'];
function things(g, k, r, kids, next) {   // 섬마다 무엇을 하는 곳인지 보이는 큰 물건
  if (k === 'sheet') { const p = new THREE.Group(); p.position.set(-0.4, 1, 0); p.rotation.set(-0.42, 0.12, 0); g.add(p); put(p, G.box(4.6, 5.8, 0.4), '#A9764A', 0, 3, 0); put(p, G.box(4, 5.1, 0.2), '#FFFDF6', 0, 2.95, 0.28); for (let i = 0; i < 4; i++) { put(p, G.box(2.1, 0.24, 0.1), '#C9B391', 0.5, 4.6 - i * 1.05, 0.42, { cast: false }); put(p, G.box(0.55, 0.55, 0.12), i < 2 ? '#7FB05A' : '#F2C14E', -1.25, 4.6 - i * 1.05, 0.42, { cast: false }); }
    const c = new THREE.Group(); c.position.set(3.4, 1, 1.2); c.rotation.z = -0.22; g.add(c); put(c, G.cyl(0.42, 0.42, 4, 6), '#F2B632', 0, 2.9, 0); put(c, G.cone(0.42, 0.9, 6), '#F3DDB8', 0, 0.45, 0, { r: [Math.PI, 0, 0] }); put(c, G.cyl(0.44, 0.44, 0.6, 6), '#E88C8C', 0, 5.2, 0); }
  if (k === 'together') { [[-2.1, 1.4, 'cheer'], [0.4, 2, 'idle'], [2.7, 1.2, 'cheer']].forEach(([x, z, how], i) => { const q = kid(i + 4, COL[i]); q.position.set(x, 1, z); q.scale.setScalar(1.75); Object.assign(q.userData, { y: 1, how }); g.add(q); kids.push(q); }); put(g, G.cyl(3.9, 4.2, 0.5, 28), '#D9A867', 0.2, 0.75, 1.4); }
  if (k === 'puzzle') { const C = [['#D9503C', [[0, 0], [1, 0], [0, 1], [1, 1]]], ['#F2B632', [[0, 0], [0, 1], [0, 2], [1, 0]]], ['#3F9A6A', [[0, 0], [1, 0], [2, 0]]]]; C.forEach(([c, L], i) => { const p = new THREE.Group(); p.position.set([-4, 1.6, -1.4][i], 1, [2.6, 2.6, 4.3][i]); p.scale.setScalar(0.95); g.add(p); L.forEach(([x, y]) => put(p, G.box(0.94, 0.94, 0.94), c, x, 0.5 + y, 0)); }); }
  if (k === 'port') { prop(g, 'light', -1.6, -0.6, 0.72); if (next) flagPole(g, next, 1.1, 0.9, 1, 1.75); put(g, G.box(2.4, 0.4, 5), '#A98F6C', 0.4, 0.5, r - 0.6); }
  if (k === 'free') ferris(g, 0, -0.4, 0.95);
}
export function isles(box, o) {
  const tall = innerHeight > innerWidth, P = layout(o.stops.length, tall), L = o.season ? SEASON[o.season] : landOf(o.land), n = P.length, many6 = n > 4;
  const zs = P.map((p) => p.z), top = Math.min(...zs), low = Math.max(...zs), wide = tall ? 30 : Math.max(...P.map((p) => Math.abs(p.x))) * 2 + 22, a = innerWidth / innerHeight, el = tall ? 0.38 : 0.34, FOV = 30, K = 2 * Math.tan(FOV * Math.PI / 360);
  const cam = { az: 0, el, d: wide / (K * a), x: 0, y: 0, z: 0 }, E = makeScene(box, { fov: FOV, sky: L.sky, sun: [-24, 46, 26], cam, area: 62, near: cam.d + 130, far: cam.d + 420 }); if (!E) return null; const S = E.S;
  // 화면에 맞추기: 맨 앞 섬의 글자판이 아래 안내판 바로 위에, 양옆 섬이 잘리지 않게
  const floor = innerHeight - (tall ? (many6 ? 118 : 210) : many6 ? 110 : 172); for (let k = 0; k < 14; k++) { E.look(cam); let w = 0; P.forEach((p) => { const q = E.at(p.x + Math.sign(p.x) * p.r * 1.15, 0, p.z); w = Math.max(w, Math.abs(q.x - innerWidth / 2) / (innerWidth / 2)); }); cam.d *= 0.5 + 0.5 * Math.max(w, 0.1) / (tall ? 0.99 : n < 4 ? 0.7 : 0.9); E.look(cam); const f = P[zs.indexOf(low)], y = E.at(f.x, 0, low + f.r).y; cam.z += (y - floor) / innerHeight * K * cam.d / Math.sin(el) * 0.8; } E.look(cam); const d = cam.d;
  // 뒤로 보이는 나라(또는 계절 마을)
  const shore = top - (tall ? 19 : 17), town = new THREE.Group(); town.scale.setScalar(0.82); town.position.set(0, 0, shore - 17); S.add(town); o.season ? seasonTown(town, o.season) : L.draw(town); const cut = [new THREE.Plane(new THREE.Vector3(0, 0, -1), shore)]; town.traverse((m) => { if (m.material) m.material.clippingPlanes = cut; });   // 물가를 넘는 땅과 나무는 자르기
  put(S, G.box(240, 1.1, 2.2), '#E2D0AC', 0, 0.2, shore, { cast: false });
  const w = sea(300, 200, L.sea || '#4FA9B8', 3.6); w.position.set(0, 0.1, shore + 100); S.add(w); const cl = clouds(S), kids = [], G0 = [];
  P.forEach((p, i) => {   // 섬
    const g = new THREE.Group(), k = o.stops[i].k; g.position.set(p.x, 0, p.z); S.add(g); G0.push(g); const s = p.r / 6;
    put(g, G.cyl(p.r * 1.16, p.r * 1.22, 0.3, 30), mat('#BFE6DF', { roughness: 1 }), 0, 0.12, 0, { cast: false }); put(g, G.cyl(p.r * 0.98, p.r * 1.1, 0.9, 22), '#EBD49C', 0, 0.25, 0, { cast: false }); put(g, G.cyl(p.r * 0.8, p.r * 0.9, 0.7, 18), L.ground || '#A9C276', 0, 0.62, 0, { cast: false });
    const deco = new THREE.Group(); deco.position.y = 0.85; g.add(deco); (L.deco || other)(deco, i, k, s); things(g, many6 ? '' : k, p.r, kids, o.next);
  });
  // 배와 아이들. 첫 아이는 나
  const ship = makeShip(), SC = tall ? 0.5 : 0.56; ship.scale.setScalar(SC); S.add(ship); [[1.7, 1.4, 'cheer'], [-0.9, 1.4, 'idle']].forEach(([x, z, how], i) => { const q = i === 0 && o.mine ? lookKid(o.mine, lookColors(o.mine)) : kid(i, COL[i]); if (i === 0) { q.userData.i = 0; q.userData.now = ''; } q.scale.setScalar(1.9); q.position.set(x, 2.16, z); Object.assign(q.userData, { y: 2.16, how }); q.traverse((m) => { if (m.isMesh) m.receiveShadow = false; }); ship.add(q); kids.push(q); q.userData.deck = true; });
  ship.traverse((m) => { if (m.isMesh) m.castShadow = false; }); const shadow = put(S, G.cyl(1, 1, 0.02, 24), mat('#1F5A62', { transparent: true, opacity: 0.28, depthWrite: false }), 0, 0.32, 0, { cast: false }); shadow.scale.set(6.6 * SC * 1.5, 1, 3 * SC * 1.4);   // 움직이는 배는 그림자를 따로 달고 다녀요
  const wake = many(S, G.rock(1, 0), mat('#FFFFFF', { transparent: true, opacity: 0.85 }), Array.from({ length: 24 }, (_, i) => i), (_, __, q) => q.scale.setScalar(0.001)); wake.castShadow = false; const W = Array.from({ length: 24 }, () => ({ x: 0, z: 0, t: 9 })); let wi = 0, wt = 0;
  // 가야 할 길의 점선과 섬 위 화살표
  const road = many(S, G.box(0.42, 0.1, 1.05), mat('#FFF8EC', { emissive: '#FFF3DC', emissiveIntensity: 0.5 }), Array.from({ length: 40 }, (_, i) => i), (_, __, q) => q.scale.setScalar(0.001)); road.castShadow = false;
  const arrow = new THREE.Group(); put(arrow, G.cone(1.15, 1.7, 4), '#D9503C', 0, 0.85, 0, { r: [Math.PI, 0, 0] }); put(arrow, G.box(0.75, 1.3, 0.75), '#D9503C', 0, 2.2, 0); S.add(arrow);
  const at = tall ? null : P[o.stops.findIndex((s) => s.k === o.at)], pos = at ? { x: at.dock[0], z: at.dock[1], a: 0.15 } : tall ? { x: many6 ? -1 : -Math.sign(P[n - 1].x) * 7, z: many6 ? low - 13 : low + 5, a: 0.2 } : { x: P[0].x + (many6 ? 10 : 3), z: many6 ? 2 : 23, a: 0.2 };
  const home = [pos.x, pos.z];   // 휴대폰: 할 일을 연 뒤 배가 잘 보이는 자리로 돌아와요
  let clock = 0, line = [], lineFor = -9, lineAt = NaN, goal = null, speed = 0, since = 0, busy = false, stops = o.stops, leave = null; const dm = new THREE.Object3D(), signs = o.signs; signs.replaceChildren();
  const board = stops.map((s, i) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.k = s.k; b.onclick = () => E.sailTo(s.k); signs.append(b); return b; });
  const flags = P.map((p, i) => { const f = new THREE.Group(); put(f, G.cyl(0.1, 0.12, 4, 8), '#4A3426', 0, 2, 0); put(f, G.box(1.9, 1.2, 0.08), '#7FB05A', 0.98, 3.35, 0); f.position.set(p.x + p.r * 0.6, 0.9, p.z + p.r * 0.35); f.visible = false; S.add(f); return f; });
  E.set = (v) => { stops = v; v.forEach((s, i) => { board[i].className = `sign ${s.state || ''}${s.img ? ' pic' : ''}`; board[i].innerHTML = s.img ? `<img src="${s.img}" alt="">${esc(s.name)}` : `<em>${s.state === 'done' ? ic.ok : i + 1}</em><b>${esc(s.name)}</b><small>${esc(s.sub)}</small>`; flags[i].visible = s.state === 'done'; }); E.shade(); };
  const mark = () => stops.findIndex((s) => s.state === 'on');
  const reach = () => { const g = goal; goal = null; speed = 0; signs.classList.remove('sail'); board.forEach((b) => b.classList.remove('to')); if (g.k) { busy = true; const p = P[g.i]; if (!E.quiet) E.go({ d: d * 0.72, x: p.x * 0.55, z: cam.z * 0.6 + p.z * 0.6 }); setTimeout(() => { busy = false; E.go(cam); o.onArrive(g.k); if (tall && !E.quiet) setTimeout(() => { if (!goal && !leave && !busy) { goal = { way: route([pos.x, pos.z], home, P) }; since = 0; clock = performance.now(); } }, 700); }, E.quiet ? 0 : 520); } };
  E.sailTo = (k) => { if (busy || leave) return; const i = stops.findIndex((s) => s.k === k); if (i < 0) return; goal = { k, i, way: route([pos.x, pos.z], P[i].dock, P) }; board.forEach((b, j) => b.classList.toggle('to', j === i)); since = 0; clock = performance.now(); signs.classList.add('sail'); if (E.quiet) { [pos.x, pos.z] = P[i].dock; reach(); } };
  E.leave = () => new Promise((ok) => { if (E.quiet) return ok(); leave = ok; goal = { way: [...route([pos.x, pos.z], [tall ? 20 : wide / 2 + 4, pos.z + 3], P), [pos.x + 90, pos.z + 3]] }; setTimeout(ok, 2600); });
  E.party = () => kids.forEach((q) => { q.userData.how = 'cheer'; });
  // 섬이나 바다를 바로 눌러도 가요
  const ray = new THREE.Raycaster(), flat = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();
  E.canvas.addEventListener('pointerup', (e) => { if (busy || leave) return; const r = E.canvas.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), E.cam); if (!ray.ray.intersectPlane(flat, hit)) return; const i = P.findIndex((p) => Math.hypot(p.x - hit.x, p.z - hit.z) < p.r * 1.25); if (i >= 0) return E.sailTo(stops[i].k); goal = { way: route([pos.x, pos.z], [Math.max(-wide / 2 + 4, Math.min(wide / 2 - 4, hit.x)), Math.max(shore + 6, Math.min(low + 24, hit.z))], P) }; since = 0; clock = performance.now(); signs.classList.add('sail'); });
  const drop = L.snow ? falling(S, o.season) : null;
  E.onFrame = (dt, T) => {
    w.userData.wave(T); ship.userData.wave(T); cl.position.x = Math.sin(T * 0.03) * 12; drop?.(T); kids.forEach((q, i) => act(q, T + i * 0.7, q.userData.how));
    if (goal) {
      const W0 = goal.way, dx = W0[0][0] - pos.x, dz = W0[0][1] - pos.z, D = Math.hypot(dx, dz), last = W0.length === 1; speed = Math.min(leave ? 26 : 23, speed + dt * 26); const v = last ? Math.min(speed, D * 2.2 + 2.5) : speed; let t = Math.atan2(-dz, dx) - pos.a; t = Math.atan2(Math.sin(t), Math.cos(t)); pos.a += Math.max(-3.2 * dt, Math.min(3.2 * dt, t)); since += dt;
      const go = Math.min(D, v * dt); pos.x += dx / (D || 1) * go; pos.z += dz / (D || 1) * go; if (!last && D < 0.6) W0.shift();
      if ((wt += dt) > 0.09) { wt = 0; Object.assign(W[wi = (wi + 1) % 24], { x: pos.x - Math.cos(pos.a) * 4.6 * SC * 2 + (wi % 2 ? 0.7 : -0.7), z: pos.z + Math.sin(pos.a) * 4.6 * SC * 2, t: 0 }); }
      if (!leave && ((last && D < 0.5) || since > 12 || performance.now() - clock > 7000)) { [pos.x, pos.z] = goal.way.at(-1); reach(); }
    } else if (Math.abs(Math.sin(pos.a - 0.15)) > 0.02 || Math.cos(pos.a - 0.15) < 0) { const t = Math.atan2(Math.sin(0.15 - pos.a), Math.cos(0.15 - pos.a)); pos.a += t * Math.min(1, dt * 3); }
    ship.position.set(pos.x, 0.35 + Math.sin(T * 1.1) * 0.1, pos.z); ship.rotation.y = pos.a; shadow.position.set(pos.x + 1, 0.32, pos.z - 0.6); shadow.rotation.y = pos.a; ship.rotation.z = Math.sin(T * 0.9) * 0.02 + (goal ? 0.035 : 0); kids.forEach((q) => { if (q.userData.deck) q.rotation.y = -pos.a + 0.1; });
    W.forEach((q, i) => { q.t += dt; const s = q.t < 1.6 ? (0.35 + q.t * 0.5) * (1 - q.t / 1.6) + 0.02 : 0.001; dm.position.set(q.x, 0.32, q.z); dm.rotation.set(0, i, 0); dm.scale.set(s * 1.4, s * 0.25, s); dm.updateMatrix(); wake.setMatrixAt(i, dm.matrix); }); wake.instanceMatrix.needsUpdate = true;
    const m = goal ? (goal.k ? goal.i : -1) : mark(), to = m >= 0 ? P[m] : null; arrow.visible = !!to && !busy; if (to) { arrow.position.set(to.x, 9.6 + Math.sin(T * 3.4) * 0.5, to.z); arrow.rotation.y = T * 1.2; }
    if (goal) line = [[pos.x, pos.z], ...goal.way]; else if (to && (lineFor !== m || lineAt !== pos.x)) { line = [[pos.x, pos.z], ...route([pos.x, pos.z], to.dock, P)]; lineAt = pos.x; } lineFor = goal ? -9 : m; let u = 5 + (E.quiet ? 0 : (T * 1.6) % 2), n = 0; if (to) for (let i = 0; i + 1 < line.length && n < 40; i++) { const a = line[i], b = line[i + 1], q = Math.hypot(b[0] - a[0], b[1] - a[1]); for (; u < q && n < 40; u += 2) { dm.position.set(a[0] + (b[0] - a[0]) * u / q, 0.42, a[1] + (b[1] - a[1]) * u / q); dm.rotation.set(0, Math.atan2(b[0] - a[0], b[1] - a[1]), 0); dm.scale.setScalar(1); dm.updateMatrix(); road.setMatrixAt(n++, dm.matrix); } u -= q; } for (; n < 40; n++) { dm.scale.setScalar(0.001); dm.updateMatrix(); road.setMatrixAt(n, dm.matrix); } road.instanceMatrix.needsUpdate = true;
    P.forEach((p, i) => { const q = many6 ? E.at(p.x, 2.2, p.z) : E.at(p.x, 0.4, p.z + p.r * 0.92); const z = many6 ? Math.max(0.78, Math.min(1, (E.at(p.x + 5, 2, p.z).x - E.at(p.x - 5, 2, p.z).x) / 128)) : 1; board[i].style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px) translate(-50%,${many6 ? '-50%' : '-12%'}) scale(${z.toFixed(3)})`; });
  };
  E.pos = pos; E.set(stops); return E;
}
const other = (g, i) => { for (const [x, z, s] of [[-3.6, -2.4, 1.1], [3.4, -2.8, 1.25]]) prop(g, i % 2 ? 'pine' : 'tree', x, z, s); };
