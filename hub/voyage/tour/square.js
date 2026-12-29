// 🏘️ 열린 마을 틀: 어디로든 걷고 뛰고 둘러보는 입체 마을. 카메라가 아이 뒤를 따라가고 한 바퀴 다 돌아가요
//   square(box, place, { mine, at, lamps, tags:이름표 자리, stops:[{ k, name, state }], onArrive(k), onClose(k) }) → E.walkTo(k) · E.near(k) · E.back() · E.look1(k, 이름) · E.act(k) · E.photo(k) · E.lamps(n) · E.friends(목록)
//   여행지(place)마다 다른 것은 finland.js · korea.js · japan.js 에만: 자리(stops) · 부딪히는 곳(field) · 그리기(build)
import { THREE, makeScene } from '../scene.js';
import { kid, act } from '../../3d/kid.js';
import { lookKid } from '../../3d/photo.js';
import { lookColors } from '../../look.js';
import { marker, nameTag } from './tour.js';
import { ground, step, route, turn } from './field.js';
import { ic, esc } from '../icons.js';
const SPEED = 8.2, SPOTS = Array.from({ length: 8 }, (_, i) => { const a = [0.5, -0.5, 1.15, -1.15, 1.9, -1.9, 2.6, -2.6][i], r = i % 2 ? 8.2 : 9.4; return [Math.sin(a) * r, Math.cos(a) * r, a]; });
export function square(box, place, o) {
  const tall = innerHeight > innerWidth, F = place.field, S0 = o.at && place.stops[o.at], pos = [...(S0 ? S0.stand : place.start)]; let y = S0?.via ? ground(F, pos[0], pos[1], 99) : ground(F, ...pos), yaw = 0, el = tall ? 0.34 : 0.3, D = tall ? 15 : 13.5;
  if (S0) { yaw = Math.atan2(pos[0] - S0.at[0], pos[1] - S0.at[1]); }
  const E = makeScene(box, { ...place.scene, fov: tall ? 52 : 44, cam: { az: yaw, el, d: D, x: pos[0], y: y + 1.9, z: pos[1] } }); if (!E) return null; const S = E.S, W = place.build(S, E), kids = []; E.floor = (x, z) => F.high(x, z);
  const add = (q, x, z, ry, how) => { q.position.set(x, 0, z); q.rotation.y = ry; q.scale.setScalar(1.05); Object.assign(q.userData, { y: ground(F, x, z), how }); S.add(q); kids.push(q); return q; };
  const me = o.mine ? lookKid(o.mine, lookColors(o.mine)) : kid(6, '#D9503C'); me.userData.i = 0; me.userData.now = ''; add(me, pos[0], pos[1], yaw + Math.PI, 'idle');
  const spots = place.spots || SPOTS, mates = new Map(), sun0 = E.sun.position.clone(), signs = o.tags, mark = marker(S), keys = new Set(); let way = [], goal = '', near = '', busy = false, drag = null, moved = 0, shot = 0, clock = 0, vx = 0, vz = 0, vy = 0, air = false, stops = o.stops, close = o.at || '', pad = [0, 0], hands = 0, pin = 0, shown = 0, cheer = 0; const ptr = new Map();
  signs.replaceChildren(); const tag = stops.map((s) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.k = s.k; b.onclick = () => E.walkTo(s.k); signs.append(b); return b; });
  // 걷는 손잡이와 뛰기 단추
  const stick = document.createElement('div'), knob = document.createElement('i'), jump = document.createElement('button'); stick.className = 'stick'; stick.setAttribute('aria-label', '밀어서 걷기'); stick.append(knob); jump.className = 'hop'; jump.type = 'button'; jump.innerHTML = `${ic.hop}<b>뛰기</b>`; signs.append(stick, jump);
  const push = (e) => { const r = stick.getBoundingClientRect(), R = r.width / 2, a = (e.clientX - r.left - R) / R, b = (e.clientY - r.top - R) / R, m = Math.max(1, Math.hypot(a, b)); pad = [a / m, b / m]; knob.style.transform = `translate(${pad[0] * R * 0.55}px,${pad[1] * R * 0.55}px)`; }, letGo = () => { pad = [0, 0]; knob.style.transform = ''; stick.classList.remove('on'); };
  stick.onpointerdown = (e) => { e.preventDefault(); stick.setPointerCapture?.(e.pointerId); stick.classList.add('on'); push(e); }; stick.onpointermove = (e) => { if (stick.classList.contains('on')) push(e); }; stick.onpointerup = stick.onpointercancel = letGo;
  const hop = () => { if (!near && !busy && !air) { vy = 9; air = true; } }; jump.onpointerdown = (e) => { e.preventDefault(); hop(); }; jump.onclick = (e) => { if (!e.detail) hop(); };
  const KEY = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' }, idle = (e) => !near && !busy && (!o.idle || o.idle()) && !/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName || '');
  const down = (e) => { if (!idle(e)) return; if (KEY[e.code]) { keys.add(KEY[e.code]); e.preventDefault(); } else if (e.code === 'Space' && e.target?.tagName !== 'BUTTON') { hop(); e.preventDefault(); } }, up = (e) => { keys.delete(KEY[e.code]); }, blur = () => { keys.clear(); letGo(); }; addEventListener('keydown', down); addEventListener('keyup', up); addEventListener('blur', blur);
  const end = E.end; E.end = () => { removeEventListener('keydown', down); removeEventListener('keyup', up); removeEventListener('blur', blur); end(); };
  // 다음에 갈 곳에 세우는 빛기둥
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 9, 28, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { k: { value: 1 } }, vertexShader: 'varying float h; void main(){ h=uv.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float k; varying float h; void main(){ gl_FragColor=vec4(1.,.8,.3,k*.55*pow(1.-h,1.6)); }' })); beam.visible = false; S.add(beam);
  E.set = (v) => { stops = v; v.forEach((s, i) => { tag[i].className = `lab ${s.state || ''}`; tag[i].innerHTML = esc(s.label || s.name); }); const n = v.find((s) => s.state === 'on'), p = n && place.stops[n.k].stand; beam.visible = !!p; if (p) beam.position.set(p[0], ground(F, p[0], p[1], 99) + 4.5, p[1]); }; E.set(stops);
  E.lamps = (n, now) => W.lamps.forEach((l, i) => l.userData.set(i < n, now)); E.lamps(o.lamps || 0, true);
  // 같이 들어와 있는 우리 반 친구들: 꾸민 모습과 별명 그대로. 나가면 사라져요
  E.friends = (list) => {
    const name = (f) => f.k + '.' + f.look + '.' + f.nick, now = new Set(list.map(name)); for (const [id, q] of mates) if (!now.has(id)) { S.remove(q); kids.splice(kids.indexOf(q), 1); mates.delete(id); }
    for (const f of list) { const id = name(f); if (mates.has(id) || !/^\d{8}$/.test(f.look)) continue; const used = new Set([...mates.values()].map((q) => q.userData.spot)); if (used.size >= spots.length) break; let n = 0; while (used.has(n)) n++; const [x, z, r] = spots[n], q = lookKid(f.look, lookColors(f.look)); add(q, x, z, r, n % 2 ? 'idle' : 'cheer'); Object.assign(q.userData, { spot: n, i: n + 1, now: '' }); if (f.nick) q.add(nameTag(f.nick)); q.visible = !near; mates.set(id, q); }
  };
  const face = (k) => { const s = place.stops[k]; me.rotation.y = Math.atan2(s.at[0] - pos[0], s.at[1] - pos[1]); };
  const arrive = () => { const k = goal; goal = ''; vx = vz = 0; if (!k) return; close = k; face(k); o.onArrive(k); };
  const jumpTo = (p, k) => { [pos[0], pos[1]] = p; y = ground(F, p[0], p[1], k && place.stops[k].via ? 99 : 0); way = []; arrive(); };
  // 높은 곳(전망대)에 있으면 계단으로 먼저 내려와요
  const plan = (to, k) => { const L = []; let from = [...pos]; const top = Object.values(place.stops).find((s) => s.via && y > F.high(...pos) + 2); if (top) { if (k && place.stops[k] === top) return [top.stand]; const d = [...top.via].reverse().slice(1); L.push(...d); from = d.at(-1); } const v = k && place.stops[k].via; return [...L, ...route(F, from, v ? v[0] : to), ...(v ? v.slice(1) : [])]; };
  E.walkTo = (k) => { if (busy || near) return; const s = place.stops[k]; goal = k; clock = performance.now(); if (E.quiet) return jumpTo(s.stand, k); way = plan(s.stand, k); };
  // 넓은 화면은 오른쪽에 설명 칸이 있어서 그만큼 장면을 왼쪽으로 밀어요(카메라가 보는 방향의 오른쪽으로)
  const slide = (s, d) => ({ ...s, x: s.x + Math.cos(s.az) * d, z: s.z - Math.sin(s.az) * d }), view1 = (s) => ({ ...s, az: yaw + turn(yaw, s.az) });
  const shot1 = (k) => { const s = tall ? place.stops[k].t : place.stops[k].near; if (tall) return view1(s); const d = s.d * (place.stops[k].fix ? 1 : Math.max(1, 1.6 * innerHeight / innerWidth)); return view1(slide({ ...s, d }, d * 0.404 * 400 / innerHeight)); };
  const others = (v) => kids.forEach((q, i) => { if (i) q.visible = v; });
  E.near = (k) => { near = k; blur(); me.visible = true; signs.hidden = true; beam.visible = false; others(false); face(k); if (!place.stops[k].fix) cheer = 1.5; const s = shot1(k); yaw = s.az; E.go(s); };
  E.back = () => { near = ''; me.visible = true; mark.visible = false; others(true); signs.hidden = false; E.set(stops); for (const k in W.turn) if (W.flat?.[k] != null) W.turn[k].rotation.y = W.flat[k]; };
  E.look1 = (k, name, v) => { const s = shot1(k), p = W.part?.(k, name), z = W.zoom?.[k]?.[name]; W.say?.(k, v); W.react?.(k, name); me.visible = !(p || z); if (z) { const q = place.stops[k], n = tall ? q.t : q.near, d = shot1(k).d * 0.66 * (z[2] || 1); return E.go(view1(slide({ ...n, d, x: q.at[0] + z[0], y: z[1] - (tall ? 1.1 * (z[2] || 1) : 0) }, tall ? 0 : d * 0.404 * 380 / innerHeight))); }
    if (p) { const d = p[1]; mark.userData.on(p[0], d * 0.13); return E.go(slide({ ...s, d, x: p[0].x, y: p[0].y - (tall ? d * 0.17 : 0), z: p[0].z }, tall ? 0 : d * 0.404 * 400 / innerHeight)); } E.go(s); };
  E.act = (k) => { me.visible = true; mark.visible = false; E.go(shot1(k)); W.act?.(k, me); cheer = 2.2; };
  E.party = () => { cheer = 2.6; };
  // 사진: 내가 앞을 보고 웃어요 → 그림 주소
  E.photo = async (k) => { const P = place.stops[k], s = slide({ ...P.near, d: P.near.d * 1.12 }, P.fix ? -1.6 : -0.6); busy = true; me.visible = true; mark.visible = false; me.rotation.y = s.az + (P.fix ? 0 : -0.25); cheer = 3; await new Promise((r) => setTimeout(r, E.quiet ? 120 : 900)); const u = await E.snap(480, 320, s); cheer = 0; face(k); E.go(shot1(k)); busy = false; return u; };
  // 손가락: 밀면 한 바퀴 둘러보고, 두 손가락으로 가까이·멀리, 톡 누르면 그리로 걸어요. 가까이 볼 때는 물건을 돌려요
  const flat = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), ray = new THREE.Raycaster(), el0 = E.canvas; el0.style.touchAction = 'none'; const gap = () => { const [a, b] = [...ptr.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  el0.addEventListener('pointerdown', (e) => { ptr.set(e.pointerId, [e.clientX, e.clientY]); drag = [e.clientX, e.clientY]; if (ptr.size === 1) moved = 0; else { moved = 99; pin = gap(); } el0.setPointerCapture?.(e.pointerId); });
  el0.addEventListener('pointermove', (e) => { if (!ptr.has(e.pointerId)) return; ptr.set(e.pointerId, [e.clientX, e.clientY]); if (ptr.size > 1) { const g = gap(); if (!near && pin) D = Math.max(7, Math.min(26, D * pin / g)); pin = g; return; } const dx = e.clientX - drag[0], dy = e.clientY - drag[1]; moved += Math.abs(dx) + Math.abs(dy); drag = [e.clientX, e.clientY]; if (near && W.turn[near]) W.turn[near].rotation.y += dx * 0.012; else if (!near && moved > 8) { hands = 2.2; yaw -= dx * 0.0075; el = Math.max(0.1, Math.min(0.95, el + dy * 0.004)); } });
  const off = (e) => { ptr.delete(e.pointerId); pin = 0; if (ptr.size === 1) drag = [...ptr.values()][0]; }; el0.addEventListener('pointercancel', off); el0.addEventListener('wheel', (e) => { e.preventDefault(); if (!near) D = Math.max(7, Math.min(26, D * (1 + e.deltaY * 0.001))); }, { passive: false });
  el0.addEventListener('pointerup', (e) => {
    const n = ptr.size; off(e); if (moved > 10 || n > 1 || busy || near) return; const r = el0.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), E.cam); const hit = W.land ? ray.intersectObject(W.land)[0] : ((p) => p && { point: p, distance: ray.ray.origin.distanceTo(p) })(ray.ray.intersectPlane(flat, new THREE.Vector3())), far = hit ? hit.distance : 200, on = new THREE.Vector3(), pole = (x, z, a, b) => { const m = Math.sqrt(ray.ray.distanceSqToSegment(new THREE.Vector3(x, a, z), new THREE.Vector3(x, b, z), on)); return [m, ray.ray.origin.distanceTo(on)]; };
    if (pole(pos[0], pos[1], y + 0.4, y + 2.4)[0] < 0.8) return hop();   // 나를 누르면 폴짝
    const k = stops.map((s) => { const p = place.stops[s.k], b = F.high(p.tag[0], p.tag[2]), [miss, d] = pole(p.tag[0], p.tag[2], b, Math.max(b + 2, p.tag[1] - 1.6)); return { k: s.k, miss, d, r: p.tag[1] - b > 6.5 ? 3 : 1.9 }; }).filter((s) => s.miss < s.r && s.d < far + 8).sort((a, b) => a.d - b.d)[0]?.k; if (k) return E.walkTo(k);
    if (!hit) return; const to = [hit.point.x, hit.point.z]; if (Math.hypot(to[0] - (F.cx || 0), to[1] - (F.cz || 0)) > F.R + 8) return; goal = ''; clock = performance.now(); if (E.quiet) return jumpTo(route(F, pos, to).at(-1)); way = plan(to); mark.visible = false;
  });
  E.onFrame = (dt, T) => {
    // 1. 어디로 갈까: 손잡이·글쇠가 먼저, 아니면 길 따라
    let ix = pad[0] + (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0), iz = pad[1] + (keys.has('d') ? 1 : 0) - (keys.has('u') ? 1 : 0), m = Math.hypot(ix, iz), tx = 0, tz = 0, k = 11; if (near || busy) m = 0; const hand = m > 0.15;
    if (hand) { way = []; goal = ''; m = Math.max(1, m); ix /= m; iz /= m; const c = Math.cos(yaw), s = Math.sin(yaw); tx = (ix * c + iz * s) * SPEED; tz = (-ix * s + iz * c) * SPEED; if (place.ice?.(pos) && !air) k = 1.3; }
    else if (way.length) { const dx = way[0][0] - pos[0], dz = way[0][1] - pos[1], d = Math.hypot(dx, dz), v = Math.min(SPEED * 1.15, way.length > 1 ? 99 : d * 7 + 1); if (d < (way.length > 1 ? 0.45 : 0.12) || d < v * dt) { [pos[0], pos[1]] = way.shift(); if (!way.length) arrive(); } else { tx = dx / d * v; tz = dz / d * v; k = 22; } if (way.length && performance.now() - clock > 9000) jumpTo(way.at(-1), goal); }
    else if (place.ice?.(pos) && !air) k = 0.9;   // 얼음 위에서는 미끄러져요
    // 2. 움직이기: 내리막은 빠르게, 오르막은 천천히
    const e = 1 - Math.exp(-k * dt); vx += (tx - vx) * e; vz += (tz - vz) * e; const v = Math.hypot(vx, vz); if (v > 0.05) { const a = vx / v, b = vz / v, hill = air ? 0 : F.high(pos[0] + a * 0.5, pos[1] + b * 0.5) - F.high(pos[0] - a * 0.5, pos[1] - b * 0.5), q = way.length ? 1 : 1 - Math.max(-0.75, Math.min(0.45, hill * 0.9)), n = step(F, pos, y, vx * q * dt, vz * q * dt); [pos[0], pos[1]] = n; }
    for (const q of mates.values()) { const a = pos[0] - q.position.x, b = pos[1] - q.position.z, d = Math.hypot(a, b); if (d < 1.2 && d > 0.01 && !near) { pos[0] += a / d * (1.2 - d); pos[1] += b / d * (1.2 - d); } }
    const g = ground(F, pos[0], pos[1], y); if (air || y > g + 0.75) { air = true; vy -= 24 * dt; y += vy * dt; if (y <= g) { y = g; vy = 0; air = false; } } else y = g;
    const go = v > 0.7; if (go && !near) me.rotation.y += turn(me.rotation.y, Math.atan2(vx, vz)) * Math.min(1, dt * 11); me.position.x = pos[0]; me.position.z = pos[1]; me.userData.y = y; cheer = Math.max(0, cheer - dt); me.userData.how = air ? 'jump' : go ? (hand || way.length ? 'run' : 'idle') : cheer ? 'cheer' : 'idle';
    // 3. 카메라: 아이 뒤를 부드럽게 따라 돌고, 집에 가리면 가까이 와요
    hands = Math.max(0, hands - dt);
    if (!near && !busy) {
      if (go && !hands) { const d = turn(yaw, me.rotation.y + Math.PI); yaw += Math.sin(d) * Math.min(1, dt * (way.length ? 2 : 1.1)) * (Math.abs(d) > 2.6 && hand ? 0 : 1) + (way.length && Math.abs(d) > 2.6 ? dt * 0.6 : 0); }
      let d = D; const c = Math.cos(el), sx = Math.sin(yaw) * c, sz = Math.cos(yaw) * c; for (const s of F.solids) { if (s.r < 1.9 || s.low) continue; const a = s.x - pos[0], b = s.z - pos[1], L = Math.hypot(sx, sz), t = (a * sx + b * sz) / L, w = Math.abs(a * sz - b * sx) / L, r = s.r + 0.5; if (t > 0 && w < r) { const q = (t - Math.sqrt(r * r - w * w)) / L; if (q > 0 && q < d && y + 1.9 + Math.sin(el) * q < (s.r > 3.5 ? 12 : 6.2)) d = Math.max(4.5, q); } }
      E.go({ az: yaw, el, d, x: pos[0], y: y + 1.9, z: pos[1] });
    }
    E.sun.position.set(sun0.x + pos[0], sun0.y, sun0.z + pos[1]); E.sun.target.position.set(pos[0], 0, pos[1]); E.sun.target.updateMatrixWorld();
    for (const l of W.lamps) l.visible = Math.hypot(l.position.x - E.cam.position.x, l.position.z - E.cam.position.z) > 5.6;   // 카메라 바로 앞의 등불은 비켜요
    for (const q of kids) act(q, T + q.userData.i * 0.7, q.userData.how); W.tick(dt, T, pos); mark.userData.tick(dt, E.cam); beam.material.uniforms.k.value += ((Math.hypot(beam.position.x - pos[0], beam.position.z - pos[1]) < 5 ? 0.12 : 1) - beam.material.uniforms.k.value) * Math.min(1, dt * 4); beam.scale.set(1 + Math.sin(T * 3) * 0.06, 1, 1 + Math.sin(T * 3) * 0.06);
    if (near) return;
    // 4. 가까이 온 곳 알려 주기
    const c = way.length ? close : stops.map((s) => { const p = place.stops[s.k]; return [s.k, Math.hypot(pos[0] - p.stand[0], pos[1] - p.stand[1])]; }).filter(([q, d]) => d < 3.4 && (!place.stops[q].via || y > F.high(...pos) + 2)).sort((a, b) => a[1] - b[1])[0]?.[0] || ''; if (c !== close) { close = c; o.onClose?.(c); }
    // 5. 이름표: 보이는 곳은 그 위에, 안 보이는 곳은 화면 가장자리에
    const now = performance.now(); if (now - shown < 30) return; shown = now; const gd = document.getElementById('guide')?.getBoundingClientRect(), base = tall ? Math.round(innerHeight - (gd?.top || innerHeight) + 12) : 22; stick.style.bottom = jump.style.bottom = `${base}px`;
    const used = [], edge = [tall ? 150 : 120, tall ? 150 : 120], low = innerHeight - base - 190; stops.map((s, i) => { const p = place.stops[s.k].tag, q = E.at(...p); return [tag[i], q, p]; }).sort((a, b) => a[1].x - b[1].x).forEach(([b, q, p]) => {
      const w = b.offsetWidth / 2 + 6, h = b.offsetHeight + 6, out = q.back || q.x < 10 || q.x > innerWidth - 10; b.classList.toggle('behind', out);
      if (out) { const s = turn(E.view.az + Math.PI, Math.atan2(p[0] - E.cam.position.x, p[2] - E.cam.position.z)) < 0 ? 1 : 0; b.classList.toggle('rt', !!s); b.style.transform = `translate(${s ? innerWidth - 8 : 8}px,${edge[s] += h}px) translate(${s ? '-100%' : '0'},-100%)`; return; }
      const x = Math.max(w, Math.min(innerWidth - w, q.x)); let v = Math.max(tall ? 142 : 134, Math.min(low, q.y)); for (let n = 0; n < 6; n++) { const u = used.find((r) => Math.abs(r[0] - x) < r[2] + w && Math.abs(r[1] - v) < h); if (!u) break; v = u[1] + h; } used.push([x, v, w]); b.style.transform = `translate(${x.toFixed(1)}px,${v.toFixed(1)}px) translate(-50%,-100%)`;
    });
  };
  // 떠나기: 배에 오르면 배가 항구를 나가요
  E.leave = () => new Promise((ok) => { if (E.quiet || !W.leave) return ok(); busy = true; near = 'port'; others(false); signs.hidden = true; beam.visible = false; W.leave(me); const s = W.sea; if (s) E.go(view1({ ...s, d: s.d * (tall ? 1.35 : 1) })); setTimeout(ok, 3600); }); E.pos = pos; Object.defineProperty(E, 'my', { get: () => ({ x: pos[0], z: pos[1], y, yaw, near, air }) }); return E;
}
