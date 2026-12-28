// ⚓ 항구와 바다 장면. 배에 탄 아이들 · 부두에 선 아이들 · 우리 배
//   harbor(box, stop, { ship:[x, z, 돌림, 크기], quay:[[x, z, 돌림]], cam, mine: 내 모습 코드 }) · voyage(box, { … }) 는 바다 한가운데
import { THREE, makeScene, mat, G, put, many, sea, clouds, flagPole, hills } from './scene.js';
import { makeShip } from './ship.js';
import { landOf } from './lands.js';
import { kid, act } from '../3d/kid.js';
import { lookKid } from '../3d/photo.js';
import { lookColors } from '../look.js';
const COL = ['#D9503C', '#F2B632', '#3F9A6A', '#E8803E', '#C2506A', '#5B8C4A', '#C98F2E', '#2F8A84'];
const DECK = 2.16, SIZE = 1.35;
const stand = (into, k, x, y, z, ry, how) => { k.position.set(x, y, z); k.rotation.y = ry; k.scale.setScalar(SIZE); Object.assign(k.userData, { y, how }); k.traverse((m) => { if (m.isMesh) m.receiveShadow = false; }); into.add(k); return k; };   // 얼굴에 난간·돛 그림자가 얼룩지지 않게
function me(code) { const k = lookKid(code, lookColors(code)); k.userData.i = 0; k.userData.now = ''; return k; }
// 배에 탄 아이들: [앞뒤, 좌우, 자세, 돌림]. 첫 자리는 나
function crew(ship, list, code, face = 0) { return list.map(([x, z, how = 'idle', r = 0], i) => stand(ship, i === 0 && code ? me(code) : kid(i, COL[i % 8]), x, DECK, z, r + face, how)); }

export function harbor(box, stop, o = {}) {
  const L = landOf(stop), E = makeScene(box, { sky: L.sky, sun: [-26, 42, 34], cam: o.cam, area: 46 }); if (!E) return null; const S = E.S, Z = 19;
  const land = new THREE.Group(); S.add(land); L.draw(land); const cl = clouds(S); const w = sea(260, 90, L.sea || '#4FA9B8'); w.position.set(0, 0.42, Z + 46); S.add(w);
  many(S, G.box(5.9, 1.5, 3.4), '#fff', Array.from({ length: 45 }, (_, i) => i - 22), (i, _, d) => d.position.set(i * 6, 0.65, Z), ['#D8C5A0', '#E2D0AC']); many(S, G.box(6, 0.25, 0.5), '#A98F6C', Array.from({ length: 45 }, (_, i) => i - 22), (i, _, d) => d.position.set(i * 6, 1.45, Z + 1.6));
  many(S, G.cyl(0.3, 0.36, 0.9, 10), '#4A3426', Array.from({ length: 9 }, (_, i) => i - 3), (i, _, d) => d.position.set(i * 7 - 3, 1.8, Z + 1.1));
  const flag = o.flag === false ? null : flagPole(S, stop.cc, ...(o.flag || [13.5, 1.4, Z - 0.6]), 2);
  const [sx, sz, sr = 0.2, ss = 0.9] = o.ship || [-13, 27], ship = makeShip(); ship.position.set(sx, 0.6, sz); ship.rotation.y = sr; ship.scale.setScalar(ss); S.add(ship);
  const kids = [...crew(ship, o.deck || [[1.8, 1.6, 'cheer'], [-0.4, 1.5, 'idle'], [-4.4, 1.9, 'talk'], [6.1, 1.0, 'point']], o.onShip ? o.mine : '', -sr + 0.1), ...(o.quay || []).map(([x, z, r = 0, how], i) => stand(S, i === 0 && !o.onShip && o.mine ? me(o.mine) : kid(i + 4, COL[(i + 4) % 8]), x, 1.4, Z + z, r, how || ['cheer', 'idle', 'idle'][i % 3]))];
  let gone = 0, end = null;
  const tick = (T, dt = 0) => { w.userData.wave(T); ship.userData.wave(T); ship.position.y = 0.6 + Math.sin(T * 0.9) * 0.1; ship.rotation.z = Math.sin(T * 0.7) * 0.012; cl.position.x = Math.sin(T * 0.02) * 14; kids.forEach((k, i) => act(k, T + i * 0.7, k.userData.how));
    if (end) { gone += dt; ship.position.x = sx + gone * gone * 2.2; if (gone > 4.2) { const f = end; end = null; f(); } } };
  E.onFrame = (dt, T) => tick(T, dt); tick(1.2);
  E.sail = () => new Promise((ok) => { if (E.quiet) return ok(); gone = 0; end = ok; setTimeout(ok, 5000); }); E.party = () => kids.forEach((k) => { k.userData.how = 'cheer'; }); E.ship = ship; return E;
}
export function voyage(box, o = {}) {
  const E = makeScene(box, { sky: o.sky, sun: [-22, 38, 34], cam: o.cam, near: 90, far: 260 }); if (!E) return null; const S = E.S, turn = o.turn ?? 0.35;
  const w = sea(300, 220, o.sea || '#4FA9B8', 3.4); w.position.y = 0.2; S.add(w); if (o.shore) o.shore(S); else { clouds(S); hills(S, ['#C9C79A', '#B9BE8C', '#D8CDA0']); }
  const ship = makeShip(); ship.position.set(0, 0.6, 0); ship.rotation.y = turn; S.add(ship); const kids = crew(ship, o.deck || [[1.8, 1.6, 'cheer'], [-0.4, 1.5, 'idle'], [-4.4, 1.9, 'talk'], [6.1, 1, 'point']], o.mine, -turn + (o.face || 0));
  let foam = null; if (o.wake) foam = many(ship, G.rock(1, 0), mat('#FFFFFF'), Array.from({ length: 26 }, (_, i) => i), (i, _, d) => { const t = i / 26, s = 0.5 + t * 0.7; d.position.set(-9 - t * 22, -0.15, (i % 2 ? 1 : -1) * (1.6 + t * 6)); d.scale.set(s * 1.5, s * 0.22, s); d.rotation.y = i; }); if (foam) foam.castShadow = false;
  E.onFrame = (dt, T) => { w.userData.wave(o.wake ? T * 1.6 : T); ship.userData.wave(T); ship.position.y = 0.6 + Math.sin(T * 0.9) * 0.12; ship.rotation.z = Math.sin(T * 0.8) * 0.014; kids.forEach((k, i) => act(k, T + i * 0.7, k.userData.how)); o.frame?.(T); }; return E;
}
