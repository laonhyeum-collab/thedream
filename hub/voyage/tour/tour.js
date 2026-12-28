// 🚶 마을 관광 틀: 내 캐릭터로 걸어 다니고, 가까이 보고, 사진을 찍어요. 여행지마다 다른 것은 place(예: finland.js)에만 있어요
//   tour(box, place, { mine, at, lamps, tags:이름표 자리, stops:[{ k, name, state }], onArrive(k) }) → E.walkTo(k) · E.near(k) · E.back() · E.look1(k, 이름) · E.act(k) · E.photo(k) · E.lamps(n)
import { THREE, makeScene } from '../scene.js';
import { kid, act } from '../../3d/kid.js';
import { lookKid } from '../../3d/photo.js';
import { lookColors } from '../../look.js';
import { walk, onRoad } from './path.js';
import { esc } from '../icons.js';
// 로그인 화면 뒤의 마을 입구
export function entrance(box, place, tall) {
  const E = makeScene(box, { ...place.scene, fov: tall ? 52 : 44, cam: tall ? { az: 0.05, el: 0.12, d: 17, x: 0, y: 0.4, z: 3 } : { az: 0.05, el: 0.1, d: 16, x: innerWidth / innerHeight < 1.45 ? 3.6 : 2.4, y: 3.7, z: 4 } }); if (!E) return null; const W = place.build(E.S, E), L = [[0, '#D9503C', -1.2, 2.6], [3, '#3F9A6A', 0.6, 2.2]].map(([i, c, x, z]) => { const k = kid(i, c); k.position.set(x, 0, z); k.rotation.y = 0.1; k.scale.setScalar(1.05); E.S.add(k); return k; });
  W.lamps.forEach((l) => l.userData.set(true, true)); E.onFrame = (dt, T) => { W.tick(dt, T, [0, 2]); L.forEach((k, i) => act(k, T + i, i ? 'idle' : 'cheer')); }; return E;
}
export function tour(box, place, o) {
  const tall = innerHeight > innerWidth, view = (p) => ({ az: 0.05, el: 0.1, d: tall ? 14 : 15, x: p[0] * 0.5 + 0.2, y: tall ? 3.2 : 3.6, z: p[1] - 0.8 }), first = o.at && place.stops[o.at] ? place.stops[o.at].stand : place.start, pos = [...first];
  const E = makeScene(box, { ...place.scene, fov: tall ? 52 : 44, cam: view(pos), quiet: false }); if (!E) return null; const S = E.S, W = place.build(S, E), kids = [];
  const add = (q, x, z, ry, how) => { q.position.set(x, 0, z); q.rotation.y = ry; q.scale.setScalar(1.05); Object.assign(q.userData, { y: 0, how }); S.add(q); kids.push(q); return q; };
  const me = o.mine ? lookKid(o.mine, lookColors(o.mine)) : kid(6, '#D9503C'); me.userData.i = 0; me.userData.now = ''; add(me, pos[0], pos[1], Math.PI - 0.2, 'idle'); add(kid(1, '#F2B632'), 1.9, 1.6, 0.1, 'cheer'); add(kid(4, '#3F9A6A'), -1.9, -13, 0.4, 'idle'); add(kid(3, '#E8803E'), 1.9, -29.5, -0.3, 'cheer');
  let way = [], goal = '', near = '', busy = false, az = 0, drag = null, moved = 0, shot = 0, clock = 0; const signs = o.tags, sun0 = E.sun.position.clone(); signs.replaceChildren(); let stops = o.stops;
  const tag = stops.map((s) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.k = s.k; b.onclick = () => E.walkTo(s.k); signs.append(b); return b; });
  E.set = (v) => { stops = v; v.forEach((s, i) => { tag[i].className = `lab ${s.state || ''}`; tag[i].innerHTML = esc(s.label || s.name); }); }; E.set(stops);
  E.lamps = (n, now) => W.lamps.forEach((l, i) => l.userData.set(i < n, now)); E.lamps(o.lamps || 0, true);
  const face = (k) => { const s = place.stops[k]; me.rotation.y = Math.atan2(s.at[0] - pos[0], s.at[1] - pos[1]); };
  const arrive = () => { const k = goal; goal = ''; me.userData.how = 'idle'; if (!k) return; face(k); o.onArrive(k); };
  E.walkTo = (k) => { if (busy || near) return; const s = place.stops[k]; goal = k; clock = performance.now(); if (E.quiet) { [pos[0], pos[1]] = s.stand; way = []; return arrive(); } way = walk([...pos], s.stand, place.ends); };
  // 넓은 화면은 오른쪽에 설명 칸이 있어서 그만큼 장면을 왼쪽으로 밀어요
  const shot1 = (k, side = true) => { const s = tall ? place.stops[k].t : place.stops[k].near; if (tall) return s; const d = s.d * (side && !place.stops[k].fix ? Math.max(1, 1.75 * innerHeight / innerWidth) : 1); return { ...s, d, x: s.x + (side ? d * 0.404 * 400 / innerHeight : 0) }; };
  const friends = (v) => kids.forEach((q, i) => { if (i) q.visible = v || q.position.z < pos[1] - 9; });   // 가까이 볼 때 카메라를 막는 친구는 잠깐 비켜요
  E.near = (k) => { near = k; signs.hidden = true; friends(false); face(k); if (!place.stops[k].fix) me.userData.how = 'cheer'; setTimeout(() => { if (near) me.userData.how = 'idle'; }, 1500); E.go(shot1(k)); };
  E.back = () => { near = ''; friends(true); signs.hidden = false; me.userData.how = 'idle'; az = 0; if (W.turn[E.last]) W.turn[E.last].rotation.y = 0.75; E.go(view(pos)); };
  E.look1 = (k, name, v) => { const s = shot1(k), z = W.zoom?.[k]?.[name], d = s.d * 0.66 * (z?.[2] || 1); W.say?.(k, v); E.go(z ? { ...s, d, x: place.stops[k].at[0] + z[0] + (tall ? 0 : d * 0.404 * 380 / innerHeight), y: z[1] - (tall ? 1.1 * (z[2] || 1) : 0) } : s); };
  E.act = (k) => { E.go(shot1(k)); W.act?.(k, me); me.userData.how = 'cheer'; clearTimeout(shot); shot = setTimeout(() => { if (near) me.userData.how = 'idle'; }, 2200); };
  E.party = () => { me.userData.how = 'cheer'; clearTimeout(shot); shot = setTimeout(() => { me.userData.how = 'idle'; }, 2600); };
  // 사진: 내가 앞을 보고 웃어요 → 그림 주소
  E.photo = async (k) => { const P = place.stops[k], s = { ...P.near, d: P.near.d * 1.12, x: P.near.x + (P.fix ? -0.3 : 0.9) }; busy = true; me.rotation.y = s.az + (place.stops[k].fix ? 0 : -0.25); me.userData.how = 'cheer'; await new Promise((r) => setTimeout(r, E.quiet ? 120 : 900)); const u = await E.snap(480, 320, s); me.userData.how = 'idle'; face(k); E.go(shot1(k)); busy = false; return u; };
  // 손가락: 걸을 때는 밀어서 둘러보고 톡 눌러 걸어요. 가까이 볼 때는 물건을 돌려요
  const ray = new THREE.Raycaster(), flat = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3(), el = E.canvas; el.style.touchAction = 'none';
  el.addEventListener('pointerdown', (e) => { drag = [e.clientX, e.clientY]; moved = 0; el.setPointerCapture?.(e.pointerId); });
  el.addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - drag[0]; moved += Math.abs(dx) + Math.abs(e.clientY - drag[1]); drag = [e.clientX, e.clientY]; if (near && W.turn[near]) { W.turn[near].rotation.y += dx * 0.012; E.last = near; } else if (!near) az = Math.max(-1, Math.min(1, az - dx * 0.005)); });
  el.addEventListener('pointercancel', () => { drag = null; });
  el.addEventListener('pointerup', (e) => {
    drag = null; if (moved > 10 || busy || near) return; const r = el.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), E.cam); if (!ray.ray.intersectPlane(flat, hit)) return;
    const k = Object.keys(place.stops).find((q) => stops.some((s) => s.k === q) && Math.hypot(place.stops[q].at[0] - hit.x, place.stops[q].at[1] - hit.z) < 3.4); if (k) return E.walkTo(k); if (E.cam.position.z - hit.z > 60) return; goal = ''; clock = performance.now(); const to = onRoad(hit.x, hit.z, place.ends); if (E.quiet) { [pos[0], pos[1]] = to; return; } way = walk([...pos], to, place.ends);
  });
  E.onFrame = (dt, T) => {
    if (way.length) {
      const [tx, tz] = way[0], dx = tx - pos[0], dz = tz - pos[1], D = Math.hypot(dx, dz), step = Math.min(D, dt * 8.5); if (D > 0.01) { pos[0] += dx / D * step; pos[1] += dz / D * step; let t = Math.atan2(dx, dz) - me.rotation.y; t = Math.atan2(Math.sin(t), Math.cos(t)); me.rotation.y += t * Math.min(1, dt * 10); } me.userData.how = 'run'; az *= 1 - Math.min(1, dt * 2);
      if (D - step < 0.05) way.shift(); if (performance.now() - clock > 8000) { [pos[0], pos[1]] = way.length ? way.at(-1) : pos; way = []; } if (!way.length) arrive();
    }
    me.position.x = pos[0]; me.position.z = pos[1]; if (!near) { const v = view(pos); E.go({ ...v, az: v.az + az }); }
    E.sun.position.set(sun0.x, sun0.y, sun0.z + pos[1] - 8); E.sun.target.position.set(0, 0, pos[1] - 8); E.sun.target.updateMatrixWorld();
    kids.forEach((q, i) => { if (i && Math.hypot(q.position.x - pos[0], q.position.z - pos[1]) < 1.3 && !way.length) q.position.x += Math.sign(q.position.x - pos[0] || 1) * dt; act(q, T + i * 0.7, q.userData.how); }); kids.forEach((q, i) => { if (i && !near) q.visible = q.position.z < E.cam.position.z - 6.5; }); W.tick(dt, T, pos);
    if (!near) { const used = [], low = [0, 0], floor = innerHeight - (tall ? 150 : 118); stops.map((s, i) => [s, tag[i], place.stops[s.k]]).sort((a, b) => b[2].at[1] - a[2].at[1]).forEach(([s, b, p]) => { const q = E.at(...p.tag), far = E.cam.position.z - p.tag[2], w = b.offsetWidth / 2 + 6, h = b.offsetHeight + 6, off = q.back || far < 9 || q.x < w * 0.5 || q.x > innerWidth - w * 0.5; b.classList.toggle('behind', off); if (off) { const r = p.at[0] > 0 ? 1 : 0, y = floor - low[r]++ * h; b.style.transform = `translate(${r ? innerWidth - w - 8 : w + 8}px,${y}px) translate(-50%,-100%)`; return; } const x = Math.max(w, Math.min(innerWidth - w, q.x)); let y = Math.max(tall ? 142 : 134, q.y); for (let n = 0; n < 6; n++) { const u = used.find((r) => Math.abs(r[0] - x) < r[2] + w && Math.abs(r[1] - y) < h); if (!u) break; y = u[1] + h; } used.push([x, y, w]); b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; }); }
  };
  // 떠나기: 배에 오르면 배가 항구를 나가요
  E.leave = () => new Promise((ok) => { if (E.quiet || !W.leave) return ok(); busy = true; near = 'port'; friends(false); signs.hidden = true; me.userData.how = 'cheer'; W.leave(me); if (W.sea) E.go(tall ? { ...W.sea, d: W.sea.d * 1.35 } : W.sea); setTimeout(ok, 3600); });
  E.pos = pos; return E;
}
