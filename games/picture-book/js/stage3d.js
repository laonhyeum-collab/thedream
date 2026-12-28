// 🎭 입체 무대: 한 쪽을 보여 주고, 놓은 것을 손가락으로 옮기고, ▶ 움직여요. 만들기 · 책 보기 · 표지 · 책장이 함께 써요
//   const st = new Stage(box, { edit, onPick(id), onMove(id, x, z), onTap(id) }); st.show(page); st.play(onStep) → 끝나면 onEnd; st.stop()
import { THREE, makeScene, C } from '../../../hub/voyage/scene.js';
import { lookKid } from '../../../hub/3d/photo.js';
import { act } from '../../../hub/3d/kid.js';
import { lookColors } from '../../../hub/look.js';
import { friend3d } from '../../../friends/friends3d.js';
import { Fx } from '../../../hub/3d/fx.js';
import { propModel, SCENES } from './props3d.js';
import { Show, SIZES, EDGE } from './engine.js';
import { play as sound } from './sounds.js';
const KID = 0.66, PAL = 1.45, SNAP = (v) => Math.round(v * 4) / 4, SKY = [['#FFFFFF', 0.07, 1.6], ['#8FC7CF', 0.05, 7], ['#FF9FB5', 0.09, 1.2], ['#FFD23D', 0.09, 0.9]];
const VIEW = (a) => { const wide = 14.6 / a / 0.611, d = Math.max(wide, 11.5); return { az: 0, el: 0.24, d, x: 0, y: 0.95, z: -0.6 }; };   // fov 34: 가로 14.6 칸이 다 보이게

// 놓을 것 하나의 모델. 친구는 파일을 받아 오는 동안 비어 있다가 나타나요
export function model(k, ready = () => {}) {
  const [t, v] = k.split(':'), g = new THREE.Group(); g.userData = { type: t };
  if (t === 'k') { const q = lookKid(v, lookColors(v)); q.userData.i = +v[1] || 0; q.userData.now = ''; q.userData.y = 0; q.scale.setScalar(KID); g.add(q); g.userData.kid = q; g.userData.h = 1.78; ready(); }
  else if (t === 'f') { g.userData.h = PAL; friend3d(v).then((q) => { q.scale.setScalar(PAL); g.add(q); g.userData.pal = q; ready(); }).catch(() => { g.add(propModel('star')); ready(); }); }
  else { const q = propModel(v); g.add(q); g.userData.prop = q; const b = new THREE.Box3().setFromObject(q); g.userData.h = b.max.y; ready(); }
  return g;
}
export class Stage {
  constructor(box, o = {}) {
    this.o = o; this.box = box; this.items = new Map(); this.show3 = null; this.bubbles = document.createElement('div'); this.bubbles.className = 'bubbles'; this.host = document.createElement('div'); this.host.className = 'host'; box.replaceChildren(this.host, this.bubbles); this.sel = 0; this.hands();
  }
  /** 쪽을 보여 줘요. 배경이 같으면 놓은 것만 바꿔요 */
  show(page) {
    this.halt(); this.page = page; if (this.bg !== page.bg || !this.E) { this.close(); this.bg = page.bg; const B = SCENES[page.bg] || SCENES.village, a = this.host.clientWidth / Math.max(1, this.host.clientHeight) || 1.6; const E = this.E = makeScene(this.host, { sky: B.sky, fov: 34, area: 15, near: 36, far: 95, cam: VIEW(a), sun: [-14, 24, 18] }); if (!E) { this.host.innerHTML = '<p class="no3d">이 기기에서는 입체 무대를 열지 못했어요. 다른 기기에서 열어 주세요.</p>'; return; }
      if (B.dark) E.S.traverse((q) => { if (q.isHemisphereLight) q.intensity = 1.7; if (q.isDirectionalLight) q.intensity = 1.7; }); const g = new THREE.Group(); B.build(g); E.S.add(g); this.wave = g.userData.wave; this.fx = new Fx(E.S); this.snow = this.flakes(E.S); this.mark = new THREE.Mesh(new THREE.TorusGeometry(1, 0.055, 10, 48), new THREE.MeshBasicMaterial({ color: '#FFB627' })); this.mark.rotation.x = -Math.PI / 2; this.mark.visible = false; E.S.add(this.mark); E.onFrame = (dt, T) => this.frame(dt, T); this.ro?.disconnect(); this.ro = new ResizeObserver(() => { const w = this.host.clientWidth, h = this.host.clientHeight; if (w && h) E.go(VIEW(w / h), true); E.shade(); }); this.ro.observe(this.host); }
    this.sync();
  }
  /** 놓은 것들을 지금 값대로(넣고 빼고 옮기고) */
  sync() {
    if (!this.E) return; const want = new Map(this.page.objs.map((o) => [o.id, o])); for (const [id, m] of this.items) if (want.get(id)?.k !== m.userData.k) { this.E.S.remove(m); this.items.delete(id); }
    for (const o of this.page.objs) { let m = this.items.get(o.id); if (!m) { m = model(o.k, () => { this.E?.shade(); this.o.onReady?.(); }); m.userData.k = o.k; m.userData.id = o.id; this.items.set(o.id, m); this.E.S.add(m); } this.place(m, { x: o.x, z: o.z, y: 0, turn: 0, grow: 1, alpha: 1, dir: o.f ? -1 : 1, mood: 0, act: '', tilt: 0, size: SIZES[o.s] }); }
    this.E.shade();
  }
  place(m, a) { m.userData.a = a; m.position.set(a.x, a.y * (0.6 + a.size * 0.4), a.z); m.visible = a.alpha > 0.02; const s = Math.max(0.01, a.size * a.grow * (a.alpha < 1 ? 0.3 + a.alpha * 0.7 : 1)); m.scale.setScalar(s); }
  frame(dt, T) {
    const s = this.show3; if (s) s.tick(dt); this.wave?.(T); this.fx.calm = this.E.quiet; this.fx.move(dt, T);
    for (const [id, m] of this.items) {
      const a = s ? s.actors.find((q) => q.id === id) : m.userData.a, u = m.userData; if (!a) continue; if (s) this.place(m, a); if (!m.visible) continue;
      const how = a.act, walk = how.startsWith('walk'), side = how === 'walkfar' ? Math.PI : how === 'walknear' ? 0 : a.dir * (walk ? 1.25 : 0.42), aim = u.type === 'p' ? 0 : side; u.ry = (u.ry ?? aim) + (Math.atan2(Math.sin(aim - (u.ry ?? aim)), Math.cos(aim - (u.ry ?? aim)))) * Math.min(1, dt * 12); m.rotation.y = u.ry + a.turn; m.rotation.z = a.tilt;
      if (u.kid) act(u.kid, T, walk ? 'run' : how === 'jump' ? 'jump' : how === 'dance' || (a.mood === 1 && !how) ? 'cheer' : how === 'talk' ? 'talk' : how === 'wave' ? 'point' : a.mood === 2 ? 'sad' : 'idle');
      else if (u.pal) { const mood = a.mood === 1 || how === 'dance' || how === 'wave' || how === 'jump' ? 'cheer' : a.mood === 2 ? 'cry' : 'smile'; if (u.md !== mood) { u.md = mood; u.pal.mood(mood); } const hop = walk || how === 'dance' ? Math.abs(Math.sin(T * 11)) : how === 'talk' ? Math.abs(Math.sin(T * 8)) * 0.35 : Math.sin(T * 2 + id) * 0.12 + 0.12, sq = 0.94 + hop * 0.1; u.pal.position.y = walk || how === 'dance' ? hop * 0.16 : 0; u.pal.scale.set(PAL / Math.sqrt(sq), PAL * sq, PAL / Math.sqrt(sq)); }
      else if (u.prop && a.dir < 0) m.rotation.y = Math.PI + a.turn; if (u.prop && walk) m.rotation.z += Math.sin(T * 14) * 0.04;
    }
    if (s && this.E) this.E.shade(); this.fall(dt, T); this.talk();
    const sel = this.items.get(this.sel); this.mark.visible = !!(sel && !s && this.o.edit); if (this.mark.visible) { const b = Math.max(0.55, sel.userData.h * 0.42) * sel.scale.x; this.mark.position.set(sel.position.x, 0.06, sel.position.z); this.mark.scale.setScalar(b * (1 + Math.sin(T * 5) * 0.03)); }
  }
  // 말풍선: 화면 글자로 또렷하게
  talk() { const s = this.show3, on = new Map(s ? s.actors.filter((a) => a.say && a.alpha > 0.5).map((a) => [String(a.id), a]) : []); for (const el of [...this.bubbles.children]) if (!on.has(el.dataset.id) || on.get(el.dataset.id).say !== el.textContent) el.remove(); for (const [id, a] of on) { let el = this.bubbles.querySelector(`[data-id="${id}"]`); if (!el) { el = Object.assign(document.createElement('p'), { textContent: a.say }); el.dataset.id = id; this.bubbles.append(el); } const m = this.items.get(a.id), p = this.E.at(a.x, a.y + (m?.userData.h || 1.5) * a.size * a.grow + 0.15, a.z), w = el.offsetWidth / 2 + 6, W = this.box.clientWidth; el.style.transform = `translate(${Math.max(w, Math.min(W - w, p.x)).toFixed(1)}px,${Math.max(el.offsetHeight + 14, p.y).toFixed(1)}px) translate(-50%,-100%)`; } }
  flakes(S) { const n = 150, m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 5), new THREE.MeshBasicMaterial({ color: '#fff', fog: false }), n), d = new THREE.Object3D(); m.frustumCulled = false; m.visible = false; S.add(m); return { m, d, P: Array.from({ length: n }, (_, i) => [((i * 61) % 170) / 10 - 8.5, ((i * 37) % 100) / 11, ((i * 23) % 90) / 11 - 5]) }; }
  fall(dt, T) { const k = this.show3?.sky ?? -1, q = this.snow; q.m.visible = k >= 0; if (k < 0) return; const [c, r, v] = SKY[k]; if (q.k !== k) { q.k = k; q.m.material.color.set(c); } q.P.forEach((p, i) => { p[1] -= v * dt * (0.7 + (i % 5) * 0.12); if (p[1] < 0) p[1] += 9; q.d.position.set(p[0] + (k === 1 ? 0 : Math.sin(T + i) * 0.4), p[1], p[2]); q.d.rotation.set(k === 2 ? T + i : 0, i, k === 3 ? T * 2 : 0); q.d.scale.set(r, k === 1 ? r * 7 : k === 2 ? r * 0.4 : r, r); q.d.updateMatrix(); q.m.setMatrixAt(i, q.d.matrix); }); q.m.instanceMatrix.needsUpdate = true; }
  play({ onStep = () => {}, onEnd = () => {}, onMeet = () => {} } = {}) {
    this.halt(); const s = this.show3 = new Show(this.page), pos = (id) => { const a = s.actors.find((q) => q.id === id); return [a.x, a.y + 0.8, a.z + 0.3]; }; s.on = (e, v) => {
      if (e === 'step') onStep(v); if (e === 'end') onEnd(); if (e === 'sound') sound(v); if (e === 'puff') this.fx.burst(...pos(v), { n: 22, colors: [0xffffff, 0xffe9b8], power: 2.4, size: 0.1 }); if (e === 'bump') this.fx.burst(...pos(v), { n: 10, colors: [0xffd23d], power: 2, size: 0.08 });
      if (e === 'send') { const c = [0xe0573f, 0xffd23d, 0x5bc46c][v.v], p = pos(v.id); this.fx.ring(p[0], 0.08, p[2], 2.2, c); this.fx.burst(...p, { n: 14, colors: [c], power: 2.6, size: 0.09 }); }
    }; const fire = s.fire.bind(s); s.fire = (w, id) => { if (w === 'meet') onMeet(id); fire(w, id); }; s.start(); return s;
  }
  halt() { this.show3 = null; this.bubbles.replaceChildren(); }
  stop() { this.halt(); if (this.page) this.sync(); }
  get ready() { return [...this.items.values()].every((m) => m.children.length); }
  get playing() { return !!this.show3; }
  party() { this.fx?.party(performance.now() / 1000, { x: 0, y: 0, z: -1, w: 13 }); setTimeout(() => this.fx?.stop(), 3500); }
  /** 사진(미리보기 그림). 고른 표시는 빼고 찍어요 */
  snap(w = 240, h = 150, v) { if (!this.E) return ''; const on = this.mark.visible; this.mark.visible = false; const u = this.E.snap(w, h, v || VIEW(w / h)); this.mark.visible = on; return u; }
  hit(e) { const r = this.host.getBoundingClientRect(), ray = this.ray ||= new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), this.E.cam); return ray; }
  pick(e) {   // 손가락에 가까운 것: 몸에 닿으면 그것, 아니면 화면에서 가장 가까운 것(작은 물건도 잘 잡히게)
    const h = this.hit(e).intersectObjects([...this.items.values()].filter((m) => m.visible), true)[0]; if (h) { let q = h.object; while (q && q.userData.k === undefined) q = q.parent; if (q) return q.userData.id; } const r = this.host.getBoundingClientRect(); let best = 0, near = 34; for (const [id, m] of this.items) { if (!m.visible) continue; const p = this.E.at(m.position.x, m.position.y + m.userData.h * m.scale.x * 0.45, m.position.z), d = Math.hypot(p.x - (e.clientX - r.left), p.y - (e.clientY - r.top)); if (d < near) { near = d; best = id; } } return best;
  }
  hands() {
    const el = this.host, flat = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), at = new THREE.Vector3(); let d = null; el.style.touchAction = 'none';
    el.addEventListener('pointerdown', (e) => { if (!this.E) return; const id = this.pick(e); if (this.show3 || !this.o.edit) { if (id && this.show3) { const has = this.show3.tap(id); this.o.onTap?.(id, has); } return; } this.o.onPick?.(id); if (!id) return; const m = this.items.get(id), f = this.hit(e).ray.intersectPlane(flat, at); d = { id, m, x: f ? at.x - m.position.x : 0, z: f ? at.z - m.position.z : 0, sx: e.clientX, sy: e.clientY, on: false }; try { el.setPointerCapture(e.pointerId); } catch { /* 괜찮아요 */ } });
    el.addEventListener('pointermove', (e) => { if (!d) return; if (!d.on && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 8) return; d.on = true; if (!this.hit(e).ray.intersectPlane(flat, at)) return; d.m.position.x = SNAP(Math.max(-EDGE.x, Math.min(EDGE.x, at.x - d.x))); d.m.position.z = SNAP(Math.max(EDGE.z0, Math.min(EDGE.z1, at.z - d.z))); this.E.shade(); });
    for (const k of ['pointerup', 'pointercancel']) el.addEventListener(k, () => { if (d?.on) this.o.onMove?.(d.id, d.m.position.x, d.m.position.z); d = null; });
  }
  end() { this.halt(); this.ro?.disconnect(); this.close(); }
  // 무대 끄기. 친구와 아이의 몸통 자료는 모든 무대가 같이 쓰니, 먼저 빼고 꺼요(안 그러면 다른 무대에서 몸이 사라져요)
  close() { for (const m of this.items.values()) this.E?.S.remove(m); this.items.clear(); this.E?.end(); this.E = null; }
}
// 고르기 창의 그림: 물건·친구·아이 하나씩 찍어요(한 번 찍으면 기억)
let cam = null, camT = 0, line = Promise.resolve(); const shots = new Map();   // 다 찍고 쉬면 꺼서 기기를 가볍게
export function thumb(k) {
  if (shots.has(k)) return shots.get(k); const p = line = line.catch(() => {}).then(async () => {
    clearTimeout(camT); if (!cam) { const b = document.createElement('div'); b.style.cssText = 'position:fixed;left:-999px;top:0;width:180px;height:180px'; document.body.append(b); cam = makeScene(b, { sky: ['#FFFFFF', '#FFFFFF'], fov: 26, area: 5, still: true }); if (!cam) return ''; }
    const m = await new Promise((ok) => { let g; g = model(k, () => setTimeout(() => ok(g), 0)); }); if (m.userData.kid) act(m.userData.kid, 1, 'idle'); cam.S.add(m); const b = new THREE.Box3().setFromObject(m), s = b.getSize(new THREE.Vector3()), r = Math.max(s.y, s.x * 0.95, 0.4); cam.shade(); const u = cam.snap(180, 180, { az: k[0] === 'p' ? 0.35 : -0.12, el: 0.1, d: r * 2.65 + 0.4, x: (b.min.x + b.max.x) / 2, y: (b.min.y + b.max.y) / 2, z: 0 }); cam.S.remove(m); clearTimeout(camT); camT = setTimeout(() => { cam?.end(); cam = null; }, 2500); return u;
  }); shots.set(k, p); return p;
}

// 쪽 미리보기 그림: 화면 밖 무대 하나로 차례로 찍어요(친구 파일이 다 온 다음에)
let shooter = null, offT = 0, queue = Promise.resolve();
export function pageShot(page, w = 240, h = 150, near = 1) {
  return (queue = queue.catch(() => {}).then(async () => {
    clearTimeout(offT); offT = setTimeout(() => { shooter?.end(); shooter = null; }, 9000); if (!shooter) { const b = document.createElement('div'); b.style.cssText = 'position:fixed;left:-2000px;top:0;width:480px;height:320px'; document.body.append(b); shooter = new Stage(b, {}); }
    const s = shooter; s.show(JSON.parse(JSON.stringify(page))); if (!s.E) return ''; for (let i = 0; i < 60 && !s.ready; i++) await new Promise((r) => setTimeout(r, 50)); s.frame(1, 1); s.E.shade(); const v = VIEW(w / h), u = s.snap(w, h, { ...v, d: v.d * near }); clearTimeout(offT); offT = setTimeout(() => { shooter?.end(); shooter = null; }, 2500); return u;
  }));
}
