// 보드게임 앱들이 같이 쓰는 3D 가게·식탁·로봇. 게임마다 BoardStage 를 이어받아 pts()(화면에 꼭 보여야 할 점)와 step(dt, t)만 채워요.
import { THREE, Stage, Bits, Confetti, board, paint, rbox, mat, mesh, rng, damp, clamp, calm } from './stage.js';
const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z);
export const SEAT = ['#D9482F', '#35804F', '#F2B233', '#E27A93'];   // 자리 색

/* ── 조각을 하나로 합치기 ── */
export const C = (c) => new THREE.Color(c), M = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s));
/** [모양, 색 또는 (x,y,z)=>색(비우면 모양에 있던 색), 위치] 목록을 하나로 */
export function fuse(parts) {
  const P = [], N = [], K = [];
  for (const [geo, color, m] of parts) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone(), raw = g.attributes.position.clone();
    if (m) g.applyMatrix4(m);
    const p = g.attributes.position, n = g.attributes.normal, own = color ? null : g.attributes.color, base = typeof color === 'function' || own ? null : C(color);
    for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); const c = base || (own ? { r: own.getX(i), g: own.getY(i), b: own.getZ(i) } : color(raw.getX(i), raw.getY(i), raw.getZ(i))); K.push(c.r, c.g, c.b); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3));
  g.computeBoundingBox(); return g;
}
export const bend = (g, fn) => { const p = g.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); fn(v); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; };


const wood = (a, b, seed, rep = 1) => { const t = paint(1024, 512, (c) => { c.fillStyle = a; c.fillRect(0, 0, 1024, 512); const r = rng(seed); for (let p = 0; p < 4; p++) { c.fillStyle = `rgba(40,16,4,${r() * 0.14})`; c.fillRect(0, p * 128, 1024, 128); for (let i = 0; i < 46; i++) { const y = p * 128 + r() * 128, q = r() * 9; c.strokeStyle = r() < 0.5 ? b : 'rgba(255,214,160,.13)'; c.globalAlpha = 0.12 + r() * 0.3; c.lineWidth = 0.6 + r() * 2.2; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(300, y + q, 700, y - q, 1024, y + q * 0.4); c.stroke(); } c.globalAlpha = 1; c.fillStyle = 'rgba(35,14,4,.5)'; c.fillRect(0, p * 128, 1024, 2.5); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); return t; };
export function lathe(pts, m) { return mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 72), m); }
export function makeRobot(color) {
  const g = new THREE.Group(), C = mat(color, { roughness: 0.32 }), W = mat(0xFFF7E8, { roughness: 0.4 }), D = mat(0x4A3426, { roughness: 0.35 }), body = new THREE.Group(); g.add(body);
  body.add(lathe([[0, 0], [0.95, 0], [1.12, 0.3], [1.1, 1.0], [0.86, 1.55], [0.4, 1.75], [0, 1.78]], C)); const apron = mesh(new THREE.SphereGeometry(1, 32, 20, 0, PI), W, 0, 0.72, 0.36); apron.scale.set(0.74, 0.78, 0.79); body.add(apron);
  for (const x of [-0.18, 0.18]) body.add(mesh(new THREE.SphereGeometry(0.075, 14, 10), D, x * 0, 0.7 + x * 1.4, 1.15));
  // 얼굴: 밝고 동글동글하게. 까만 눈에 반짝이, 발그레한 볼, 웃는 입
  const head = new THREE.Group(); head.position.y = 2.7; body.add(head); const ball = mesh(new THREE.SphereGeometry(1, 48, 36), mat(new THREE.Color(color).lerp(new THREE.Color(0xFFFFFF), 0.62), { roughness: 0.45 })); ball.scale.set(1.36, 1.13, 1.08); head.add(ball);
  const on = (o, x, y, lift = 0) => { const X = x / 1.36, Y = y / 1.13, z = 1.08 * Math.sqrt(1 - X * X - Y * Y); o.position.set(x, y, z + lift); o.lookAt(o.position.x + x / 1.85, o.position.y + y / 1.28, o.position.z + z / 1.17); return o; };
  const ink = new THREE.MeshStandardMaterial({ color: 0x4A2C1C, roughness: 0.25 }), glint = new THREE.MeshBasicMaterial({ color: 0xFFFFFF }), pink = new THREE.MeshBasicMaterial({ color: 0xFFA8A0 }), disc = (r, m) => new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), m);
  const eyes = [-0.47, 0.47].map((x) => { const e = new THREE.Group(), q = disc(0.24, ink), g1 = disc(0.09, glint), g2 = disc(0.045, glint); q.scale.set(1, 1.18, 0.35); g1.position.set(0.065, 0.09, 0.07); g2.position.set(-0.07, -0.09, 0.07); g1.scale.z = g2.scale.z = 0.4; e.add(q, g1, g2); on(e, x, 0.08); head.add(e); return e; });
  const happy = [-0.47, 0.47].map((x) => { const e = new THREE.Group(); e.add(new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.05, 10, 24, PI), ink)); on(e, x, 0.02, 0.01); e.visible = false; head.add(e); return e; });
  for (const x of [-0.8, 0.8]) { const c = disc(0.17, pink); c.scale.set(1.15, 0.75, 0.12); const w = new THREE.Group(); w.add(c); on(w, x, -0.22, -0.005); head.add(w); }
  const mouth = new THREE.Group(), smile = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.038, 10, 20, PI), ink); smile.rotation.z = PI; mouth.add(smile); on(mouth, 0, -0.18, 0.01); head.add(mouth);
  for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.27, 24, 18), C, s * 1.36, 0.02, 0); e.scale.x = 0.6; head.add(e); }
  const hat = new THREE.Group(); hat.position.set(0.1, 0.78, -0.12); hat.rotation.set(-0.12, 0, -0.12); hat.scale.set(1.28, 1.05, 1.28); hat.add(mesh(new THREE.CylinderGeometry(0.62, 0.6, 0.42, 40), W, 0, 0.12, 0), mesh(new THREE.CylinderGeometry(0.632, 0.625, 0.13, 40), C, 0, 0.02, 0)); const puff = mesh(new THREE.SphereGeometry(0.86, 40, 28), W, 0, 0.62, 0); puff.scale.y = 0.62; hat.add(puff); head.add(hat);
  const arms = [-1, 1].map((s) => { const a = new THREE.Group(); a.position.set(s * 1.0, 1.25, 0); const b = mesh(new THREE.CapsuleGeometry(0.2, 0.7, 6, 14), C, 0, -0.45, 0); a.add(b, mesh(new THREE.SphereGeometry(0.29, 18, 14), W, 0, -0.98, 0)); body.add(a); return a; });
  g.userData = { body, head, eyes, happy, arms, joy: 0, sad: 0, hit: 0 }; return g;
}

/** 로봇 움직임: 숨쉬기·눈 깜빡임·만세(joy)·시무룩(sad)·종 치기(hit) */
export function moveRobot(bot, t, dt, i = 0, on = false) {
  const u = bot.userData, p = t * 1.8 + i * 2; u.joy = Math.max(0, u.joy - dt); u.sad = Math.max(0, u.sad - dt); u.hit = Math.max(0, u.hit - dt * 2.4); const j = u.joy > 0 && !calm ? Math.abs(Math.sin(t * 7 + i)) : 0; u.body.position.y = j * 0.45; u.body.scale.y = 1 + Math.sin(p) * 0.012; u.head.rotation.set(u.sad > 0 ? 0.12 : on ? -0.16 : -0.3, Math.sin(p * 0.5) * 0.14, Math.sin(p * 0.7) * 0.05); u.arms.forEach((a, k) => { const q = k ? 1 : -1; a.rotation.z = q * (u.joy > 0 ? 2.5 + j * 0.3 : 0.35 + Math.sin(p) * 0.04); a.rotation.x = k ? -Math.sin(u.hit * PI) * 1.9 : 0; }); const b = (t + i * 1.3) % 3.7 < 0.13 ? 0.12 : 1; const glad = u.joy > 0; u.eyes.forEach((e) => { e.scale.y = b; e.visible = !glad; }); u.happy.forEach((e) => { e.visible = glad; }); 
}

export class BoardStage {
  constructor(canvas, { still = false, room = {} } = {}) {
    this.still = still; const st = (this.st = new Stage(canvas, { fov: 30, fog: null, sun: [-9, 22, 10], area: 17, hemi: 1.25, sunPower: 2.3, sky: 0xFFFFFF, floor: 0xE6D6C4, top: '#F6D9AE', bottom: '#E9B880' }));
    st.R.toneMapping = THREE.NeutralToneMapping; st.R.toneMappingExposure = 0.98;
    this.tw = []; this.t = 0; this.seats = []; this.cur = null; this.pad = { l: 0, r: 0, t: 0, b: 0 }; this.last = 0; this.pitch = 0.8; this.camYaw = 0; this.camAt = [0, 0, 0]; this.camNear = 14; this.camPace = 5; this.sway = true;
    this.env(); if (room) this.room(room); this.bits = new Bits(st.S, 200); this.conf = new Confetti(st.S, 220);
  }
  go() { requestAnimationFrame((m) => this.tick(m)); }
  pts() { return []; }
  step() {}
  /** 반짝이는 물건에 비칠 불빛 */
  env(power = 0.55) {
    const S = this.st.S, R = this.st.R, E = new THREE.Scene(); // 금속에 비칠 가게 불빛
    E.add(new THREE.Mesh(new THREE.BoxGeometry(20, 12, 20), new THREE.MeshBasicMaterial({ color: 0xC9A77C, side: THREE.BackSide }))); for (const [x, y, z, w, h, c] of [[0, 5.9, 0, 8, 5, 6], [-9, 2, 0, 1, 6, 5], [9, 1, 4, 1, 4, 3], [0, 1, 9, 9, 3, 3]]) E.add(Object.assign(new THREE.Mesh(new THREE.BoxGeometry(w, h > 5 ? h : 0.2 + h, x ? 8 : 0.3), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xFFF0D0).multiplyScalar(c) })), {}).translateX(x).translateY(y).translateZ(z));
    const pm = new THREE.PMREMGenerator(R); S.environment = pm.fromScene(E, 0.03).texture; S.environmentIntensity = power; pm.dispose();
  }
  room({ wall = 0xF6E7CC, panel = 0x3F5F4C, panel2 = 0x4A6E58, floor = ['#F2EADC', '#D3C2AC'], sign: name = '', shelf = null, lamp = 0xC8432F } = {}) {
    const S = this.st.S;
    const fl = paint(512, 512, (c) => { for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { c.fillStyle = (x + y) % 2 ? floor[0] : floor[1]; c.fillRect(x * 256, y * 256, 256, 256); } }); fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set(12, 12); const f = mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshStandardMaterial({ map: fl, roughness: 0.6 }), 0, -7, 0); f.rotation.x = -PI / 2; S.add(f);
    const room = new THREE.Group(); room.position.z = -17; S.add(room); this.wall = room;
    room.add(mesh(new THREE.PlaneGeometry(80, 34), mat(wall, { roughness: 1 }), 0, 9, 0), mesh(new THREE.BoxGeometry(80, 8.4, 0.5), mat(panel, { roughness: 0.8 }), 0, -2.8, 0.2), mesh(new THREE.BoxGeometry(80, 0.4, 0.9), mat(0x8A5637), 0, 1.5, 0.3));
    for (let i = -12; i <= 12; i++) room.add(mesh(rbox(2.5, 5.6, 0.2, 0.1), mat(panel2, { roughness: 0.8 }), i * 3.1, -2.2, 0.45));
    const plank = mat(0x9A6038, { roughness: 0.6 });
    for (const y of [3.3, 6.4]) { room.add(mesh(rbox(46, 0.32, 2.2, 0.1), plank, 0, y, 1.3)); for (let i = 0; i < 15; i++) { const x = -20.3 + i * 2.9; if (y > 5 && Math.abs(x) < 4) continue; const p = shelf?.(i, y > 5 ? 1 : 0); if (!p) continue; p.position.set(x, y + 0.2, 1.5); room.add(p); } }
    const sign = board(name, { w: 6.4, h: 1.7, bg: '#B93A2A', fg: '#FFF3D8', edge: 0x7A3A20 }); sign.position.set(0, 7.4, 2.4); room.add(sign);
    this.lamps = [-7.4, 0, 7.4].map((x) => { const l = new THREE.Group(); l.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 14, 6), mat(0x4A3426), 0, 8.2, 0), mesh(new THREE.ConeGeometry(1.35, 1.1, 40, 1, true), new THREE.MeshStandardMaterial({ color: lamp, side: THREE.DoubleSide, roughness: 0.35 }), 0, 0.8, 0)); const b = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 14), new THREE.MeshBasicMaterial({ color: 0xFFF2C4 })); b.position.y = 0.3; l.add(b); const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: paint(128, 128, (c) => { const q = c.createRadialGradient(64, 64, 4, 64, 64, 64); q.addColorStop(0, 'rgba(255,226,150,.6)'); q.addColorStop(1, 'rgba(255,226,150,0)'); c.fillStyle = q; c.fillRect(0, 0, 128, 128); }), depthWrite: false })); h.scale.setScalar(7); l.add(h); l.position.set(x, 9.4, 5); room.add(l); return l; });
    this.st.sun.color.set(0xFFF6EA); const warm = new THREE.PointLight(0xFFD9A8, 60, 40, 1.7); warm.position.set(0, 9, -9); S.add(warm);
  }
  makeTable(top, tw, td, tz, leg = true) {
    const own = (m) => { m.userData.own = 1; top.add(m); return m; }, tb = own(mesh(rbox(tw, td, 0.7, 1.9), new THREE.MeshStandardMaterial({ map: (this.woodTex ||= wood('#8A5636', '#54301B', 5, 0.075)), roughness: 0.42 }), 0, -0.36, tz)), rim = own(mesh(rbox(tw + 0.5, td + 0.5, 0.5, 2.1), mat(0x5E3520, { roughness: 0.45 }), 0, -0.72, tz)); tb.rotation.x = rim.rotation.x = -PI / 2;
    own(mesh(new THREE.CylinderGeometry(1.1, 1.6, 6, 32), mat(0x6B3A1E), 0, -4, tz)).visible = leg;
  }
  tween(dur, fn, done, wait = 0) { this.tw.push({ t: -wait, dur: calm ? Math.min(dur, 0.12) : dur, fn, done }); }
  view(pts = this.pts()) {
    const W = this.st.canvas.clientWidth, H = this.st.canvas.clientHeight, p = this.pad, cam = this.st.cam, c = this.scratch || (this.scratch = new THREE.PerspectiveCamera()); c.fov = cam.fov; c.aspect = W / H; c.near = 1; c.far = 300; c.clearViewOffset(); c.updateProjectionMatrix();
    const rw = Math.max(60, W - p.l - p.r), rh = Math.max(60, H - p.t - p.b), v = V(0, 0, 0), [tx, ty, tz] = this.camAt, at = (d) => { c.position.set(tx + Math.sin(this.camYaw) * Math.cos(this.pitch) * d, ty + Math.sin(this.pitch) * d, tz + Math.cos(this.camYaw) * Math.cos(this.pitch) * d); c.lookAt(tx, ty, tz); c.updateMatrixWorld(); let a = 9, b = -9, e = 9, f = -9; for (const q of pts) { v.set(...q).project(c); a = Math.min(a, v.x); b = Math.max(b, v.x); e = Math.min(e, v.y); f = Math.max(f, v.y); } return [a, b, e, f]; };
    let lo = this.camNear, hi = 120; for (let k = 0; k < 16; k++) { const m = (lo + hi) / 2, [a, b, e, f] = at(m); if (((b - a) / 2) * W > rw || ((f - e) / 2) * H > rh) lo = m; else hi = m; } const [a, b, e, f] = at(hi);
    return { d: hi, x: ((a + b) / 4 + 0.5) * W - (p.l + rw / 2), y: (0.5 - (e + f) / 4) * H - (p.t + rh / 2), p: this.pitch, w: this.camYaw, tx, ty, tz };
  }
  /** 3D 위치 → 화면 픽셀 */
  at(x, y, z) { const c = this.st.cam, v = V(x, y, z).project(c), W = this.st.canvas.clientWidth, H = this.st.canvas.clientHeight; return [(v.x / 2 + 0.5) * W, (0.5 - v.y / 2) * H]; }
  tick(ms) {
    this.go(); const raw = this.last ? (ms - this.last) / 1000 : 0.016, dt = Math.min(raw, 0.1), t = (this.t += dt), st = this.st, pts = this.pts(); this.last = ms; if (document.hidden || !pts.length) return;
    const W = st.canvas.clientWidth, H = st.canvas.clientHeight, g = this.view(pts); if (!this.cur || calm) this.cur = g; else for (const k in g) this.cur[k] = damp(this.cur[k], g[k], this.camPace, dt);
    const c = this.cur, sway = calm || !this.sway ? 0 : Math.sin(t * 0.35) * 0.35; st.cameraTo(V(c.tx + sway + Math.sin(c.w) * Math.cos(c.p) * c.d, c.ty + Math.sin(c.p) * c.d, c.tz + Math.cos(c.w) * Math.cos(c.p) * c.d), V(c.tx, c.ty, c.tz), 0, dt); st.cam.setViewOffset(W, H, c.x, c.y, W, H); st.cam.updateMatrixWorld(); st.aim(0, -1);
    const now = this.tw; this.tw = []; for (const w of now) { w.t += dt; if (w.t < 0) { this.tw.push(w); continue; } const v = clamp(w.t / w.dur); w.fn(v); if (v < 1) this.tw.push(w); else w.done?.(); }
    this.step(dt, t); this.bits.move(dt); this.conf.move(t); this.after?.(); if (!this.mute) st.render(this.still ? 0.016 : raw);
  }
}
