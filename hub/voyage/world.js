// 🌍 블록 세계지도: 부산을 떠나 30주 만에 인천으로 돌아오는 뱃길. 다녀온 나라에는 국기가 서요
//   world(box, week, { sailed: 다음 나라로 가는 길, stamps: 도장 받은 나라, cam }) → E.pins() 화면 위 항구 자리
import { THREE, makeScene, mat, G, put, many, sea, flagPole } from './scene.js';
import { MAP, PORTS, px, pz, dots } from './map-data.js';
import { makeShip } from './ship.js';
const wob = (x, z) => Math.sin(x * 1.7 + z * 2.3) * 0.5 + Math.sin(x * 0.6 - z * 1.1) * 0.5;
function ground(x, z) {   // 칸마다 색과 높이: 눈 · 사막 · 초원 · 숲 · 산
  const lat = 75 - (z + 0.5) * 2.5, lon = ((x + 0.5) * 3 + MAP.LON0 + 540) % 360 - 180, n = wob(x, z), two = (a, b) => (n > 0 ? a : b); let c, h = 0.9 + n * 0.12;
  if (lat > 67 || (lon < -20 && lon > -55 && lat > 60)) c = two('#FFFFFF', '#F1F1EA'); else if (lat < 33 && lat > 14 && lon > -18 && lon < 60) c = two('#EBCB8B', '#E3BE79'); else if (lat < -19 && lat > -31 && lon > 118 && lon < 145) c = two('#E3A869', '#DA9C5C'); else if (lat < 48 && lat > 37 && lon > 60 && lon < 112) c = two('#D9CB87', '#CFC07A'); else if (Math.abs(lat) < 13) c = two('#5F9E57', '#6BAA5E'); else if (lat > 52) c = two('#7FA86B', '#8DB477'); else c = two('#9CBF63', '#A9CA6E');
  if ((lat < 37 && lat > 27 && lon > 74 && lon < 100) || (lon > -76 && lon < -67 && lat < 5 && lat > -50) || (lon > -120 && lon < -107 && lat > 35 && lat < 60)) { h += 0.7 + n * 0.45; c = n > 0.35 ? '#F4F1E6' : '#B59A73'; } return { c, h };
}
export function shipSpot(week, sailed) {   // 배 자리: 항구 옆 바다. 출항했으면 다음 나라로 가는 길 한가운데
  if (sailed && week < 30) { const D = dots(week, 0.5), i = Math.floor(D.length * 0.5); return { x: D[i][0], z: D[i][1], turn: D[i][2] - Math.PI / 2 }; }
  const p = PORTS[week - 1], x = px(p.at[1]), z = pz(p.at[0]), open = (a, b) => { let s = 0; for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++) if (MAP.rows[Math.floor(b + j + 25)]?.[Math.floor(a + i + 60)] === '#') s++; return s; };
  let best = [1e9, x + 2, z + 1]; for (let k = 0; k < 24; k++) for (const r of [1.8, 2.6, 3.4]) { const a = (k / 24) * 6.283, qx = x + Math.cos(a) * r * 1.1, qz = z + Math.sin(a) * r, s = open(qx, qz) * 10 + r + (qz < z ? 0.8 : 0); if (s < best[0]) best = [s, qx, qz]; }
  return { x: best[1], z: best[2], turn: 0.12 };
}
export function world(box, week, o = {}) {
  const p0 = PORTS[week - 1], tx = px(p0.at[1]), tz = pz(p0.at[0]), E = makeScene(box, { sky: ['#BFDCD8', '#FFF1D8'], sun: [-26, 44, 30], cam: o.cam, area: 72, near: 110, far: 330, drag: o.drag !== false, still: true }); if (!E) return null; const g = E.S;
  if (o.near !== false) { E.sun.position.x += tx; E.sun.position.z += tz; E.sun.target.position.set(tx, 0, tz); Object.assign(E.sun.shadow.camera, { left: -34, right: 34, top: 28, bottom: -28 }); E.sun.shadow.camera.updateProjectionMatrix(); }
  const w = sea(420, 260, '#4FA9B8', 5); w.position.y = -0.2; w.receiveShadow = false; g.add(w);
  const cells = []; MAP.rows.forEach((r, z) => [...r].forEach((c, x) => c === '#' && cells.push([x, z, ground(x, z)]))); many(g, G.box(0.97, 1, 0.97), '#fff', cells, ([x, z, q], _, d) => { d.position.set(x - 59.5, q.h / 2, z - 24.5); d.scale.set(1, q.h, 1); }, ([, , q]) => q.c);
  many(g, G.cone(0.34, 0.95, 6), mat('#4F8A50', { flatShading: true }), cells.filter(([x, z, q]) => /^#[5-9A]/.test(q.c) && wob(x * 3, z * 5) > 0.55 && PORTS.every((p) => Math.hypot(px(p.at[1]) - x + 59.5, pz(p.at[0]) - z + 24.5) > 1.2)), ([x, z, q], _, d) => d.position.set(x - 59.5, q.h + 0.4, z - 24.5));
  const way = [[], []]; for (let i = 1; i < 30; i++) dots(i).forEach((d) => way[i < week ? 0 : 1].push(d)); way.forEach((R, k) => { many(g, G.box(k ? 0.16 : 0.26, 0.12, k ? 0.4 : 0.62), mat(k ? '#D4ECE8' : '#FFF3DC', { emissive: k ? '#000' : '#FFF3DC', emissiveIntensity: 0.3 }), R, ([x, z, r], _, d) => { d.position.set(x, 0.24, z); d.rotation.y = r; }).castShadow = false; });
  const s = o.pin || 0.62, at = PORTS.map((p) => [px(p.at[1]), pz(p.at[0])]); many(g, G.cyl(0.55 * s, 0.62 * s, 0.35, 20), '#4A3426', at, ([x, z], _, d) => d.position.set(x, 1.12, z)); many(g, G.cyl(0.44 * s, 0.44 * s, 0.24, 20), '#fff', at, ([x, z], _, d) => d.position.set(x, 1.32, z), (_, i) => (i < week - 1 ? '#F2C14E' : i === week - 1 ? '#E0432B' : '#FFF3DC'));
  PORTS.slice(0, week).forEach((p, i) => flagPole(g, p.cc, at[i][0], 1.2, at[i][1], (i === week - 1 ? 1.15 : 0.85) * (o.flag || 1)));
  const ship = makeShip(), q = shipSpot(week, o.sailed); ship.scale.setScalar(o.ship || 0.2); ship.position.set(q.x, 0.15, q.z); ship.rotation.y = q.turn; ship.traverse((m) => { if (m.isMesh) m.castShadow = false; }); g.add(ship);
  // 뱃길을 따라 배가 진짜로 가요: 'out' 항구 → 바다 한가운데 · 'in' 바다 한가운데 → 새 항구
  const path = o.move === 'out' ? dots(week, 0.5) : o.move === 'in' && week > 1 ? dots(week - 1, 0.5) : [], half = Math.floor(path.length * 0.5), way1 = o.move === 'out' ? path.slice(0, half + 1) : path.slice(half); if (o.move === 'in') way1.push([q.x, q.z, 0]); let go = way1.length > 1 && !E.quiet ? 0 : 1;
  E.onFrame = (dt, T) => { if (go < 1) { go = Math.min(1, go + dt / 4.5); const e = go * go * (3 - 2 * go), f = e * (way1.length - 1), i = Math.min(way1.length - 2, Math.floor(f)), u = f - i, A = way1[i], B = way1[i + 1], far = Math.abs(A[0] - B[0]) > 60; ship.position.x = far ? B[0] : A[0] + (B[0] - A[0]) * u; ship.position.z = A[1] + (B[1] - A[1]) * u; if (!far) { const r = Math.atan2(-(B[1] - A[1]), B[0] - A[0]); ship.rotation.y += Math.atan2(Math.sin(r - ship.rotation.y), Math.cos(r - ship.rotation.y)) * Math.min(1, dt * 6); } if (go === 1) { ship.rotation.y = q.turn; } } w.userData.wave(T); ship.userData.wave(T); ship.position.y = 0.15 + Math.sin(T) * 0.05; o.frame?.(); }; E.here = [tx, tz, q]; return E;
}
