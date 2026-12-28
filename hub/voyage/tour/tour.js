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
// 어디를 보는지 알려 주는 노란 고리
function marker(S) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.07, 10, 48), new THREE.MeshBasicMaterial({ color: '#FFD23D', transparent: true, depthTest: false, fog: false })); let t = 0, r = 1; m.visible = false; m.renderOrder = 9; S.add(m);
  m.userData = { on(p, size) { m.position.copy(p); r = size; t = 0; m.visible = true; }, tick(dt, cam) { if (!m.visible) return; t += dt; m.quaternion.copy(cam.quaternion); m.scale.setScalar(r * (1 + Math.max(0, 1 - t * 2.5) * 1.2 + Math.sin(t * 5) * 0.05)); m.material.opacity = Math.min(1, t * 4); if (t > 3.5) m.visible = false; } }; return m;
}
function nameTag(text) {
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 320; c.height = 80; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const draw = () => { x.clearRect(0, 0, 320, 80); x.font = '46px Jua, sans-serif'; const w = Math.min(312, x.measureText(text).width + 44); x.fillStyle = '#FFF8EC'; x.strokeStyle = '#4A3426'; x.lineWidth = 6; x.beginPath(); x.roundRect(160 - w / 2, 5, w, 70, 24); x.fill(); x.stroke(); x.fillStyle = '#4A3426'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 160, 43, 280); t.needsUpdate = true; }; draw(); document.fonts?.load('46px Jua', text).then(draw).catch(() => {});
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, fog: false })); s.scale.set(2.5, 0.625, 1); s.position.y = 2.85; return s;
}
export function tour(box, place, o) {
  const tall = innerHeight > innerWidth, view = (p) => ({ az: 0.05, el: 0.1, d: tall ? 14 : 15, x: p[0] * 0.5 + 0.2, y: tall ? 3.2 : 3.6, z: p[1] - 0.8 }), first = o.at && place.stops[o.at] ? place.stops[o.at].stand : place.start, pos = [...first];
  const E = makeScene(box, { ...place.scene, fov: tall ? 52 : 44, cam: view(pos), quiet: false }); if (!E) return null; const S = E.S, W = place.build(S, E), kids = [];
  const add = (q, x, z, ry, how) => { q.position.set(x, 0, z); q.rotation.y = ry; q.scale.setScalar(1.05); Object.assign(q.userData, { y: 0, how }); S.add(q); kids.push(q); return q; };
  const me = o.mine ? lookKid(o.mine, lookColors(o.mine)) : kid(6, '#D9503C'); me.userData.i = 0; me.userData.now = ''; add(me, pos[0], pos[1], Math.PI - 0.2, 'idle');
  const mates = new Map(), SPOTS = [[2.3, 2.6, -0.2], [-2, 1.8, 0.3], [2.4, -2.4, -0.3], [-2.2, -1.6, 0.4], [1.9, -7.6, -0.3], [-1.9, -12, 0.4], [1.9, -17.4, -0.3], [-1.9, -23, 0.4]].filter((s) => s[1] > (place.ends || [8, -36])[1] + 2);
  let way = [], goal = '', near = '', busy = false, az = 0, drag = null, moved = 0, shot = 0, clock = 0; const signs = o.tags, mark = marker(S), sun0 = E.sun.position.clone(); signs.replaceChildren(); let stops = o.stops;
  const tag = stops.map((s) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.k = s.k; b.onclick = () => E.walkTo(s.k); signs.append(b); return b; });
  E.set = (v) => { stops = v; v.forEach((s, i) => { tag[i].className = `lab ${s.state || ''}`; tag[i].innerHTML = esc(s.label || s.name); }); }; E.set(stops);
  E.lamps = (n, now) => W.lamps.forEach((l, i) => l.userData.set(i < n, now)); E.lamps(o.lamps || 0, true);
  // 같이 들어와 있는 우리 반 친구들: 꾸민 모습과 별명 그대로. 나가면 사라져요
  E.friends = (list) => {
    const now = new Set(list.map((f) => f.k + '.' + f.look + '.' + f.nick)); for (const [id, q] of mates) if (!now.has(id)) { S.remove(q); kids.splice(kids.indexOf(q), 1); mates.delete(id); }
    for (const f of list) { const id = f.k + '.' + f.look + '.' + f.nick; if (mates.has(id) || !/^\d{8}$/.test(f.look)) continue; const used = new Set([...mates.values()].map((q) => q.userData.spot)); if (used.size >= SPOTS.length) break; let n = 0; while (used.has(n)) n++; const [x, z, r] = SPOTS[n], q = lookKid(f.look, lookColors(f.look)); add(q, x, z, r, n % 2 ? 'idle' : 'cheer'); Object.assign(q.userData, { spot: n, i: n + 1, now: '' }); if (f.nick) q.add(nameTag(f.nick)); if (near) q.visible = q.position.z < pos[1] - 9; mates.set(id, q); }
  };
  const face = (k) => { const s = place.stops[k]; me.rotation.y = Math.atan2(s.at[0] - pos[0], s.at[1] - pos[1]); };
  const arrive = () => { const k = goal; goal = ''; me.userData.how = 'idle'; if (!k) return; face(k); o.onArrive(k); };
  E.walkTo = (k) => { if (busy || near) return; const s = place.stops[k]; goal = k; clock = performance.now(); if (E.quiet) { [pos[0], pos[1]] = s.stand; way = []; return arrive(); } way = walk([...pos], s.stand, place.ends); };
  // 넓은 화면은 오른쪽에 설명 칸이 있어서 그만큼 장면을 왼쪽으로 밀어요
  const shot1 = (k, side = true) => { const s = tall ? place.stops[k].t : place.stops[k].near; if (tall) return s; const d = s.d * (side && !place.stops[k].fix ? Math.max(1, 1.75 * innerHeight / innerWidth) : 1); return { ...s, d, x: s.x + (side ? d * 0.404 * 400 / innerHeight : 0) }; };
  const friends = (v) => kids.forEach((q, i) => { if (i) q.visible = v || q.position.z < pos[1] - 9; });   // 가까이 볼 때 카메라를 막는 친구는 잠깐 비켜요
  E.near = (k) => { near = k; me.visible = true; signs.hidden = true; friends(false); face(k); if (!place.stops[k].fix) me.userData.how = 'cheer'; setTimeout(() => { if (near) me.userData.how = 'idle'; }, 1500); E.go(shot1(k)); };
  E.back = () => { near = ''; me.visible = true; mark.visible = false; friends(true); signs.hidden = false; me.userData.how = 'idle'; az = 0; if (W.turn[E.last]) W.turn[E.last].rotation.y = 0.75; E.go(view(pos)); };
  E.look1 = (k, name, v) => { const s = shot1(k), z = W.zoom?.[k]?.[name], d = s.d * 0.66 * (z?.[2] || 1), p = W.part?.(k, name); W.say?.(k, v); W.react?.(k, name); me.visible = !(p || z);
    if (p) { const D = p[1]; mark.userData.on(p[0], D * 0.13); return E.go({ ...s, d: D, x: p[0].x + (tall ? 0 : D * 0.404 * 400 / innerHeight), y: p[0].y - (tall ? D * 0.17 : 0), z: p[0].z }); }
    E.go(z ? { ...s, d, x: place.stops[k].at[0] + z[0] + (tall ? 0 : d * 0.404 * 380 / innerHeight), y: z[1] - (tall ? 1.1 * (z[2] || 1) : 0) } : s); };
  E.act = (k) => { me.visible = true; mark.visible = false; E.go(shot1(k)); W.act?.(k, me); me.userData.how = 'cheer'; clearTimeout(shot); shot = setTimeout(() => { if (near) me.userData.how = 'idle'; }, 2200); };
  E.party = () => { me.userData.how = 'cheer'; clearTimeout(shot); shot = setTimeout(() => { me.userData.how = 'idle'; }, 2600); };
  // 사진: 내가 앞을 보고 웃어요 → 그림 주소
  E.photo = async (k) => { const P = place.stops[k], s = { ...P.near, d: P.near.d * 1.12, x: P.near.x + (P.fix ? -0.3 : 0.9) }; busy = true; me.visible = true; mark.visible = false; me.rotation.y = s.az + (place.stops[k].fix ? 0 : -0.25); me.userData.how = 'cheer'; await new Promise((r) => setTimeout(r, E.quiet ? 120 : 900)); const u = await E.snap(480, 320, s); me.userData.how = 'idle'; face(k); E.go(shot1(k)); busy = false; return u; };
  // 손가락: 걸을 때는 밀어서 둘러보고 톡 눌러 걸어요. 가까이 볼 때는 물건을 돌려요
  const ray = new THREE.Raycaster(), flat = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3(), el = E.canvas; el.style.touchAction = 'none';
  el.addEventListener('pointerdown', (e) => { drag = [e.clientX, e.clientY]; moved = 0; el.setPointerCapture?.(e.pointerId); });
  el.addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - drag[0]; moved += Math.abs(dx) + Math.abs(e.clientY - drag[1]); drag = [e.clientX, e.clientY]; if (near && W.turn[near]) { W.turn[near].rotation.y += dx * 0.012; E.last = near; } else if (!near) az = Math.max(-1, Math.min(1, az - dx * 0.005)); });
  el.addEventListener('pointercancel', () => { drag = null; });
  el.addEventListener('pointerup', (e) => {
    drag = null; if (moved > 10 || busy || near) return; const r = el.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), E.cam); const floor = ray.ray.intersectPlane(flat, hit);
    // 건물이나 물건을 눌렀나: 바닥이 아니라 서 있는 기둥(이름표 높이까지)에 스치는지 봐요. 여럿이면 앞에 있는 것
    const far = floor ? ray.ray.origin.distanceTo(hit) : 200, k = stops.map((s) => { const p = place.stops[s.k], top = Math.max(2, p.tag[1] - 1.6), on = new THREE.Vector3(), miss = Math.sqrt(ray.ray.distanceSqToSegment(new THREE.Vector3(p.at[0], 0, p.at[1]), new THREE.Vector3(p.at[0], top, p.at[1]), on)); return { k: s.k, miss, d: ray.ray.origin.distanceTo(on), r: top > 4.5 ? 3 : 1.9 }; }).filter((s) => s.miss < s.r && s.d < far + 8).sort((a, b) => a.d - b.d)[0]?.k; if (k) return E.walkTo(k); if (!floor || E.cam.position.z - hit.z > 60) return; goal = ''; clock = performance.now(); const to = onRoad(hit.x, hit.z, place.ends); if (E.quiet) { [pos[0], pos[1]] = to; return; } way = walk([...pos], to, place.ends);
  });
  E.onFrame = (dt, T) => {
    if (way.length) {
      const [tx, tz] = way[0], dx = tx - pos[0], dz = tz - pos[1], D = Math.hypot(dx, dz), step = Math.min(D, dt * 8.5); if (D > 0.01) { pos[0] += dx / D * step; pos[1] += dz / D * step; let t = Math.atan2(dx, dz) - me.rotation.y; t = Math.atan2(Math.sin(t), Math.cos(t)); me.rotation.y += t * Math.min(1, dt * 10); } me.userData.how = 'run'; az *= 1 - Math.min(1, dt * 2);
      if (D - step < 0.05) way.shift(); if (performance.now() - clock > 8000) { [pos[0], pos[1]] = way.length ? way.at(-1) : pos; way = []; } if (!way.length) arrive();
    }
    me.position.x = pos[0]; me.position.z = pos[1]; if (!near) { const v = view(pos); E.go({ ...v, az: v.az + az }); }
    E.sun.position.set(sun0.x, sun0.y, sun0.z + pos[1] - 8); E.sun.target.position.set(0, 0, pos[1] - 8); E.sun.target.updateMatrixWorld();
    kids.forEach((q, i) => { if (i && Math.hypot(q.position.x - pos[0], q.position.z - pos[1]) < 1.3 && !way.length) q.position.x += Math.sign(q.position.x - pos[0] || 1) * dt; act(q, T + i * 0.7, q.userData.how); }); kids.forEach((q, i) => { if (i && !near) q.visible = q.position.z < E.cam.position.z - 6.5; }); W.tick(dt, T, pos); mark.userData.tick(dt, E.cam);
    if (!near) { const used = [], low = [0, 0], floor = Math.min(innerHeight - (tall ? 150 : 118), (tall && document.getElementById('guide')?.getBoundingClientRect().top || innerHeight) - 10);   // 아래 안내판에 이름표가 가려지지 않게
      stops.map((s, i) => [s, tag[i], place.stops[s.k]]).sort((a, b) => b[2].at[1] - a[2].at[1]).forEach(([s, b, p]) => { const q = E.at(...p.tag), far = E.cam.position.z - p.tag[2], w = b.offsetWidth / 2 + 6, h = b.offsetHeight + 6, off = q.back || far < 9 || q.x < w * 0.5 || q.x > innerWidth - w * 0.5; b.classList.toggle('behind', off); if (off) { const r = p.at[0] > 0 ? 1 : 0, y = floor - low[r]++ * h; b.style.transform = `translate(${r ? innerWidth - w - 8 : w + 8}px,${y}px) translate(-50%,-100%)`; return; } const x = Math.max(w, Math.min(innerWidth - w, q.x)); let y = Math.max(tall ? 142 : 134, q.y); for (let n = 0; n < 6; n++) { const u = used.find((r) => Math.abs(r[0] - x) < r[2] + w && Math.abs(r[1] - y) < h); if (!u) break; y = u[1] + h; } used.push([x, y, w]); b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; }); }
  };
  // 떠나기: 배에 오르면 배가 항구를 나가요
  E.leave = () => new Promise((ok) => { if (E.quiet || !W.leave) return ok(); busy = true; near = 'port'; friends(false); signs.hidden = true; me.userData.how = 'cheer'; W.leave(me); if (W.sea) E.go(tall ? { ...W.sea, d: W.sea.d * 1.35 } : W.sea); setTimeout(ok, 3600); });
  E.pos = pos; return E;
}
