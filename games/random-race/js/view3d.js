// 랜덤뽑기 경주장 — 3D 화면. 순서를 정하는 계산(race.js·kart.js)은 그대로 읽기만 해요.
import { THREE, Stage, Many, Crowd, Bits, Confetti, outdoors, balloons, board, tag, icon, paint, rbox, mat, mesh, rng, lerp, clamp, damp, ease } from '../../../hub/3d/stage.js';
import { FIELD, barEnds } from './race.js';
import { TRACK, LAP, ITEM_BOXES, PUDDLES, trackPoint } from './kart.js';

const K = 1 / 20, V = (x, y, z) => new THREE.Vector3(x, y, z), X = (x) => (x - 800) * K, Z = (y) => (y - 320) * K;
const faces = {};
// 공 선수 얼굴(앞쪽에 눈·입, 머리띠)
function faceTex(color, sad) {
  const k = color + sad; return (faces[k] ||= paint(512, 256, (c) => {
    c.fillStyle = color; c.fillRect(0, 0, 512, 256); c.fillStyle = '#FFF8EC'; c.fillRect(0, 62, 512, 20); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(0, 62, 512, 5);
    const x0 = 256; c.lineCap = 'round';
    for (const s of [-1, 1]) { const x = x0 + s * 27; if (sad) { c.strokeStyle = '#2A1712'; c.lineWidth = 7; c.beginPath(); c.moveTo(x - s * 11, 106); c.lineTo(x + s * 7, 118); c.lineTo(x - s * 11, 130); c.stroke(); } else { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, 118, 14, 19, 0, 0, 7); c.fill(); c.fillStyle = '#2A1712'; c.beginPath(); c.ellipse(x - s * 2, 121, 9, 13, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + 2, 115, 4, 0, 7); c.fill(); } c.fillStyle = 'rgba(255,120,120,.45)'; c.beginPath(); c.ellipse(x + s * 20, 141, 11, 7, 0, 0, 7); c.fill(); }
    c.fillStyle = '#7A2A24'; c.beginPath(); if (sad) c.ellipse(x0, 154, 8, 10, 0, 0, 7); else { c.moveTo(x0 - 13, 143); c.quadraticCurveTo(x0, 170, x0 + 13, 143); } c.fill();
  }));
}
const checker = (n, m) => { const t = paint(n * 32, m * 32, (c) => { for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { c.fillStyle = (i + j) % 2 ? '#3A2A20' : '#FFFFFF'; c.fillRect(i * 32, j * 32, 32, 32); } }); return t; };
function arch(S, x, z, w, txt, color, ry = 0) {
  const g = new THREE.Group(), m = mat(color, { roughness: 0.4 }); g.position.set(x, 0, z); g.rotation.y = ry;
  for (const s of [-1, 1]) { g.add(mesh(new THREE.CylinderGeometry(0.55, 0.65, 7, 20), m, (s * w) / 2, 3.5, 0), mesh(new THREE.SphereGeometry(0.8, 20, 14), mat(0xF2C14E, { roughness: 0.3 }), (s * w) / 2, 7.6, 0)); for (const y of [1.5, 3.6, 5.6]) { const r = mesh(new THREE.TorusGeometry(0.62, 0.12, 8, 24), mat(0xFFF8EC), (s * w) / 2, y, 0); r.rotation.x = Math.PI / 2; g.add(r); } }
  g.add(mesh(rbox(w + 1.4, 2, 0.7, 0.3), m, 0, 7.2, 0)); for (const s of [1, -1]) { const b = board(txt, { w: Math.min(9, w * 0.5), h: 1.5 }); b.position.set(0, 7.2, s * 0.42); b.rotation.y = s > 0 ? 0 : Math.PI; g.add(b); } S.add(g); return g;
}
function stand(S, x, z, len, ry, seats) {   // 계단 관중석
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; for (let r = 0; r < 4; r++) g.add(mesh(new THREE.BoxGeometry(len, 0.9 * (r + 1), 1.6), mat([0xF7D9A8, 0xF2C98A][r % 2]), 0, 0.45 * (r + 1), -r * 1.6)); g.add(mesh(new THREE.BoxGeometry(len + 1, 0.3, 7.6), mat(0xCF4430), 0, 8.6, -2.6)); for (const s of [-1, 1]) g.add(mesh(new THREE.CylinderGeometry(0.16, 0.16, 8.6, 8), mat(0xFFF8EC), (s * len) / 2, 4.3, -5.6)); S.add(g); g.updateMatrixWorld();
  const n = Math.floor(len / 1.35); for (let r = 0; r < 4; r++) for (let i = 0; i < n; i++) if ((i * 7 + r * 3) % 9) { const p = V((i - (n - 1) / 2) * 1.35, 0.9 * (r + 1) - 0.1, -r * 1.6).applyMatrix4(g.matrixWorld); seats.push([p.x, p.y, p.z, ry]); }
}

export class RaceView {
  constructor(canvas) { this.canvas = canvas; }
  start(race, color, showNames) {
    const kart = race.kind === 'kart'; if (!this.st) this.st = new Stage(this.canvas, { area: 30, fov: 46, fog: [70, 210] }); const st = this.st; st.clear(); const S = st.S; st.level = Math.min(st.level, 3);
    Object.assign(this, { race, kart, color, t: 0, seen: 0, shot: 0, shotT: 0, slowmo: 1, party: false, joy: 0.25, names: showNames });
    const seats = []; kart ? this.kartWorld(S, seats) : this.fieldWorld(S, seats); this.crowd = new Crowd(S, seats); this.bits = new Bits(S, 220); this.conf = new Confetti(S);
    const n = race.runners.length; this.R = race.runners.map((p, i) => { const c = color(p.id), o = { y: 0, vy: 0, h: 0, tag: tag(showNames ? p.label : p.short, '#FFF8EC', '#4A3426', 1.05), mat: new THREE.MeshStandardMaterial({ map: faceTex(c, false), roughness: 0.42 }), c, sad: false }; o.ball = mesh(this.ballGeo ||= this.makeBall(), o.mat); o.tag.renderOrder = 5; S.add(o.ball, o.tag); return o; });
    this.crown = icon('👑', 1.5); S.add(this.crown); this.stars = new Many(S, new THREE.OctahedronGeometry(0.2), mat(0xFFD23F, { emissive: 0xC98A00, emissiveIntensity: 0.4 }), n * 3, false);
    if (kart) this.kartParts(S, n); else { this.foot = new Many(S, new THREE.CapsuleGeometry(0.2, 0.22, 4, 10), mat(0xffffff), n * 2); this.hand = new Many(S, new THREE.SphereGeometry(0.2, 12, 10), mat(0xffffff), n * 2); this.R.forEach((o, i) => { for (const j of [0, 1]) { this.foot.color(i * 2 + j, 0xFFF8EC); this.hand.color(i * 2 + j, o.c); } }); }
    st.fit();
  }
  makeBall() { const g = new THREE.SphereGeometry(1, 28, 20); g.rotateY(-Math.PI / 2 + Math.PI / 2); return g; }   // 그림 가운데(u=.5) = +x 앞
  // ---------- 운동장 ----------
  fieldWorld(S, seats) {
    outdoors(S, { seed: 5, spread: 95, near: 30, free: (x, z) => Math.abs(z) > 32 || Math.abs(x) > 62 });
    const len = 100, w = (FIELD.bottom - FIELD.top) * K + 1, tr = paint(1024, 512, (c, W, H) => { c.fillStyle = '#D9774A'; c.fillRect(0, 0, W, H); const r = rng(3); for (let i = 0; i < 2600; i++) { c.fillStyle = r() < 0.5 ? 'rgba(255,220,180,.13)' : 'rgba(90,30,10,.1)'; c.fillRect(r() * W, r() * H, 3, 3); } c.fillStyle = 'rgba(255,248,236,.85)'; for (let i = 0; i <= 8; i++) c.fillRect(0, (i / 8) * (H - 6), W, 6); }); tr.wrapS = THREE.RepeatWrapping; tr.repeat.x = 3;
    const f = mesh(new THREE.PlaneGeometry(len, w), new THREE.MeshStandardMaterial({ map: tr, roughness: 0.95 }), 0, 0.01, 0); f.rotation.x = -Math.PI / 2; f.castShadow = false; S.add(f);
    for (const s of [-1, 1]) { const z = s * (w / 2 + 0.45), n = 50, m = new Many(S, rbox(1.95, 0.75, 0.7, 0.25), mat(0xffffff, { roughness: 0.5 }), n); for (let i = 0; i < n; i++) { m.set(i, -49 + i * 2, 0.36, z); m.color(i, i % 2 ? 0xFFF8EC : 0xE0573F); } }
    const line = (x, t, d) => { const m = mesh(new THREE.PlaneGeometry(d, w), new THREE.MeshStandardMaterial(t ? { map: t, roughness: 0.8 } : { color: 0xffffff }), x, 0.03, 0); m.rotation.x = -Math.PI / 2; m.castShadow = false; S.add(m); };
    line(X(FIELD.start + 25), null, 0.5); line(X(FIELD.finish + 14), checker(2, 28), 2); arch(S, X(FIELD.start + 25), 0, w + 2.6, '출발', 0x3E9B5F, Math.PI / 2); arch(S, X(FIELD.finish + 14), 0, w + 2.6, '결승', 0xCF4430, Math.PI / 2);
    for (const x of [-30, -4, 22]) stand(S, x, -w / 2 - 4, 22, 0, seats); stand(S, -18, w / 2 + 4, 20, Math.PI, seats); stand(S, 14, w / 2 + 4, 20, Math.PI, seats);
    balloons(S, [...Array(22)].map((_, i) => [-44 + i * 4.2, 11.5 + Math.sin(i * 2.1) * 0.8, i % 2 ? -w / 2 - 1.6 : w / 2 + 1.6, 0.75]));
    this.water = this.race.map.puddles.map((p) => { const g = new THREE.Group(); g.position.set(X(p.x), 0.05, Z(p.y)); const d = mesh(new THREE.CircleGeometry(1, 40), mat(0x5FB4DC, { roughness: 0.08, metalness: 0.15 })), e = mesh(new THREE.CircleGeometry(1.1, 40), mat(0xA85A35, { roughness: 1 }), 0, -0.015, 0); [d, e].forEach((m) => { m.rotation.x = -Math.PI / 2; m.castShadow = false; }); const rs = [0, 0.5].map((o) => { const r = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false })); r.rotation.x = -Math.PI / 2; r.position.y = 0.02; r.userData.o = o; g.add(r); return r; }); g.add(d, e); g.scale.set(p.rx * K, 1, p.ry * K); S.add(g); return rs; }).flat();
    const strip = paint(256, 16, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#FFF8EC' : '#E0573F'; c.fillRect(i * 32, 0, 32, 16); } });
    this.bars = this.race.map.bars.map((b) => { const g = new THREE.Group(), cy = new THREE.CapsuleGeometry(0.42, b.len * K - 0.6, 8, 20); const c = mesh(cy, new THREE.MeshStandardMaterial({ map: strip, roughness: 0.35 })); strip.rotation = Math.PI / 2; c.rotation.z = Math.PI / 2; c.position.y = 0.95; g.add(c, mesh(new THREE.CylinderGeometry(0.7, 0.95, 1.7, 24), mat(0xF2B33D, { roughness: 0.35 }), 0, 0.85, 0), mesh(new THREE.SphereGeometry(0.62, 22, 14), mat(0xCF4430, { roughness: 0.3 }), 0, 1.8, 0)); g.position.set(X(b.x), 0, Z(b.y)); S.add(g); return g; });
  }
  // ---------- 카트 ----------
  kartWorld(S, seats) {
    const c = [0, 0], on = (x, z) => { const px = Math.max(-22.5, Math.min(22.5, x)), d = Math.hypot(x - px, z); return d < 16 && d > 4.5; };
    outdoors(S, { seed: 12, spread: 78, near: 0, trees: 60, free: (x, z) => !on(x, z) && !(Math.abs(z) > 14 && Math.abs(z) < 27 && Math.abs(x) < 34) && Math.hypot(Math.max(0, Math.abs(x) - 22.5), z) > 4 });
    const ribbon = (a, b, y, m, vs = 1) => { const n = 220, p = [], uv = [], id = []; for (let i = 0; i <= n; i++) { const s = (i / n) * LAP, u = trackPoint(s, a), v = trackPoint(s, b); p.push(X(u.x), y, Z(u.y), X(v.x), y, Z(v.y)); uv.push(i * vs, 0, i * vs, 1); if (i < n) id.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals(); m.side = THREE.DoubleSide; const o = mesh(g, m); o.castShadow = false; S.add(o); };
    const road = paint(256, 256, (q) => { q.fillStyle = '#8B7B70'; q.fillRect(0, 0, 256, 256); const r = rng(6); for (let i = 0; i < 1500; i++) { q.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.08)'; q.fillRect(r() * 256, r() * 256, 3, 3); } q.fillStyle = 'rgba(255,248,236,.85)'; q.fillRect(0, 124, 128, 8); }), curb = paint(64, 16, (q) => { q.fillStyle = '#E0573F'; q.fillRect(0, 0, 32, 16); q.fillStyle = '#FFF8EC'; q.fillRect(32, 0, 32, 16); }); road.wrapS = curb.wrapS = THREE.RepeatWrapping;
    ribbon(-75, 75, 0.04, new THREE.MeshStandardMaterial({ map: road, roughness: 0.95 }), 0.25); ribbon(75, 88, 0.07, new THREE.MeshStandardMaterial({ map: curb, roughness: 0.6 }), 1); ribbon(-88, -75, 0.07, new THREE.MeshStandardMaterial({ map: curb, roughness: 0.6 }), 1);
    const f = trackPoint(0, 0), l = mesh(new THREE.PlaneGeometry(1.8, 7.5), new THREE.MeshStandardMaterial({ map: checker(3, 12) }), X(f.x), 0.06, Z(f.y)); l.rotation.x = -Math.PI / 2; l.castShadow = false; S.add(l); arch(S, X(f.x), Z(f.y), 10.6, '우리 반 카트', 0xCF4430, Math.PI / 2);
    for (const x of [-21, 0, 21]) { stand(S, x, -18.4, 18, 0, seats); stand(S, x, 18.4, 18, Math.PI, seats); }
    const pond = mesh(new THREE.CircleGeometry(4.2, 48), mat(0x5FB4DC, { roughness: 0.06, metalness: 0.15 }), 0, 0.02, 0); pond.rotation.x = -Math.PI / 2; pond.scale.x = 2.4; S.add(pond);
    balloons(S, [...Array(18)].map((_, i) => { const p = trackPoint((i / 18) * LAP, 118); return [X(p.x), 4.6 + (i % 3) * 0.5, Z(p.y), 0.65]; }));
    const wt = mat(0x5FB4DC, { roughness: 0.05, metalness: 0.15 }); for (const q of PUDDLES) for (let s = 0; s < q.len; s += 26) { const p = trackPoint(q.s + s, q.lane), m = mesh(new THREE.CircleGeometry(1.15, 28), wt, X(p.x), 0.065, Z(p.y)); m.rotation.x = -Math.PI / 2; m.castShadow = false; S.add(m); }
    const q = paint(128, 128, (d) => { d.fillStyle = '#FFC93C'; d.fillRect(0, 0, 128, 128); d.strokeStyle = '#FFF8EC'; d.lineWidth = 12; d.strokeRect(6, 6, 116, 116); d.fillStyle = '#7A4A00'; d.font = '92px Jua, sans-serif'; d.textAlign = 'center'; d.textBaseline = 'middle'; d.fillText('?', 64, 70); });
    this.boxes = ITEM_BOXES.flatMap((b) => [-50, 0, 50].map((ln) => { const p = trackPoint(b, ln), m = mesh(rbox(1.15, 1.15, 1.15, 0.14), new THREE.MeshStandardMaterial({ color: 0xFFC93C, roughness: 0.2 }), X(p.x), 1.1, Z(p.y)); for (let i = 0; i < 4; i++) { const f2 = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: q })); f2.rotation.y = (i * Math.PI) / 2; f2.position.set(Math.sin(f2.rotation.y) * 0.585, 0, Math.cos(f2.rotation.y) * 0.585); m.add(f2); } S.add(m); return m; }));
  }
  kartParts(S, n) {
    const P = (g, m, k = 1) => new Many(S, g, m, n * k), pa = mat(0xffffff, { roughness: 0.3 }), nose = new THREE.CapsuleGeometry(0.42, 0.5, 6, 16); nose.rotateX(Math.PI / 2); nose.scale(1.1, 0.6, 1); const wh = new THREE.CylinderGeometry(0.42, 0.42, 0.34, 20), hub = new THREE.CylinderGeometry(0.2, 0.2, 0.36, 12); wh.rotateX(Math.PI / 2); hub.rotateX(Math.PI / 2);
    this.k = { body: P(rbox(2.4, 0.42, 1.25, 0.18), pa), nose: P(nose, pa), side: P(rbox(1.1, 0.34, 0.34, 0.12), pa, 2), wing: P(rbox(0.35, 0.1, 1.6, 0.04), mat(0xFFF8EC)), post: P(new THREE.BoxGeometry(0.12, 0.5, 0.1), mat(0x4A3426), 2), seat: P(rbox(0.25, 0.9, 1, 0.1), mat(0x4A3426)), wheel: P(wh, mat(0x3A2A20, { roughness: 0.9 }), 4), hub: P(hub, mat(0xF2C14E, { metalness: 0.4, roughness: 0.3 }), 4), fire: P(new THREE.ConeGeometry(0.3, 1.3, 12), new THREE.MeshBasicMaterial({ color: 0xFFB02E }), 2) };
    this.R.forEach((o, i) => { for (const a of ['body', 'nose']) this.k[a].color(i, o.c); this.k.side.color(i * 2, o.c); this.k.side.color(i * 2 + 1, o.c); }); this.O = new THREE.Object3D(); this.M = new THREE.Matrix4(); this.L = new THREE.Matrix4(); this.E = new THREE.Euler(); this.Q = new THREE.Quaternion(); this.U = V(1, 1, 1);
  }
  local(x, y, z, rx = 0, ry = 0, rz = 0, s = 1) { this.L.compose(V(x, y, z), this.Q.setFromEuler(this.E.set(rx, ry, rz)), this.U.setScalar(s)); return this.L.premultiply(this.M); }

  // 결정적인 순간인가? (다음 한 명이 들어오면 결과가 나오는 때) → 느린 화면
  decisive() {
    const r = this.race, need = r.mode === 'win' ? 1 : r.mode === 'top' ? r.k : r.runners.length - (r.mode === 'last' ? 1 : 0); if (r.finishedCount !== need - 1 && !(r.mode === 'order' && r.finishedCount === 0)) return false;
    const live = r.runners.filter((p) => !p.finished); return live.some((p) => (this.kart ? TRACK.laps * LAP - p.prog < 260 : FIELD.finish - p.x < 90));
  }
  pace(raw) { this.slowmo = damp(this.slowmo, this.race.done ? 0.5 : this.decisive() ? 0.32 : 1, 8, raw); return this.slowmo; }

  draw(raw, waiting, standings) {
    const { race, st, kart, bits } = this, dt = Math.min(raw, 0.05) * this.slowmo; this.t += dt; const t = this.t, first = standings.find((p) => !p.finished) || standings[0];
    while (this.seen < race.events.length) {
      const e = race.events[this.seen++], p = race.runners.find((q) => q.id === (e.target || e.id)), o = this.R[race.runners.indexOf(p)], x = X(p.x), z = Z(p.y);
      if (e.kind === 'bar') { o.vy = 9; bits.add(x, 1.2, z, { n: 14, color: [0xFFD23F, 0xFFF8EC, 0xE0573F], power: 7, up: 6 }); if (Math.abs(x - st.look.x) < 16) st.shake = 0.7; }
      if (e.kind === 'puddle') bits.add(x, 0.3, z, { n: 16, color: [0x8FD3F0, 0xD8F1FB], power: 5, up: 7, size: 0.2 });
      if (e.kind === 'boost') { bits.add(x, 1, z, { n: 14, color: [0xFFD23F, 0xFFF3B8], power: 6, up: 5 }); if (p === first) st.shake = 0.35; }
      if (e.kind === 'snow') { o.vy = 7; bits.add(x, 1.5, z, { n: 20, color: 0xffffff, power: 7, up: 6, size: 0.26 }); }
      if (e.kind === 'finish') { this.joy = 1; if (!this.party) { this.party = true; const f = kart ? trackPoint(0, 0) : { x: FIELD.finish, y: 320 }; this.conf.start(X(f.x), 0, Z(f.y), 30, t); st.shake = 0.5; } }
    }
    this.joy = damp(this.joy, 0.25, 0.35, dt); this.crowd.move(t, this.joy); bits.move(dt); this.conf.move(t);
    race.runners.forEach((p, i) => {
      const o = this.R[i], x = X(p.x), z = Z(p.y), r = p.r * K, sp = waiting ? 0 : Math.min(1.6, Math.hypot((x - (o.x ?? x)) / (dt || 1), (z - (o.z ?? z)) / (dt || 1)) / 3); o.x = x; o.z = z; o.vy -= 26 * dt; o.y = Math.max(0, o.y + o.vy * dt); if (!o.y) o.vy = 0; const stun = p.stun > 0;
      if (stun !== o.sad) { o.sad = stun; o.mat.map = faceTex(o.c, stun); }
      let top;
      if (!kart) {
        const R = r * 1.12, ph = (o.ph = (o.ph || i) + dt * (waiting ? 5 : 6 + sp * 9)), hop = waiting ? Math.abs(Math.sin(ph)) * 0.12 : Math.abs(Math.sin(ph)) * 0.26, win = race.done && p.finished && p.place <= 3, y = o.y + R + 0.32 + (win ? Math.abs(Math.sin(t * 8 + i)) * 1.2 : hop), sq = 1 + Math.cos(ph * 2) * 0.05, yaw = clamp(-Math.atan2(p.vy || 0, 90 + Math.abs(p.vx || 0)), -0.6, 0.6);
        o.ball.position.set(x, y, z); o.ball.scale.set(R * sq, R / sq, R * sq); o.ball.rotation.set(0, 0, 0); if (stun) o.ball.rotation.set(Math.sin(t * 20) * 0.25, t * 9, 0); else o.ball.rotation.set(Math.sin(ph) * 0.09, yaw, -0.16 * Math.min(1, sp));
        for (const s of [0, 1]) { const a = ph + s * Math.PI, zz = (s ? 1 : -1) * R * 0.42; this.foot.set(i * 2 + s, x + Math.sin(a) * R * 0.6 * Math.min(1, sp + 0.1), o.y + 0.2 + Math.max(0, Math.cos(a)) * 0.35 * Math.min(1, sp + 0.2), z + zz, 0, yaw, Math.PI / 2 + Math.sin(a) * 0.5, 1); this.hand.set(i * 2 + s, x - Math.sin(a) * R * 0.7, y - R * 0.1 + (win ? R : Math.cos(a) * 0.12), z + (s ? 1 : -1) * R * 1.12, 0, 0, 0, 1); }
        if (sp > 0.5 && !waiting && Math.random() < dt * 5) bits.add(x - R, 0.15, z, { n: 1, color: 0xF0C49A, power: 0.6, up: 1.2, size: 0.2, life: 0.5, g: 1 }); top = y + R;
      } else {
        const boost = p.boost > 0, drift = p.drift && !p.finished ? 0.28 : 0; o.dr = damp(o.dr || 0, drift, 6, dt); o.yaw = -p.ang - o.dr - (stun ? p.spin : 0); o.wh = (o.wh || 0) - sp * dt * 22; this.M.compose(V(x, o.y + Math.abs(Math.sin(t * 17 + i)) * 0.03, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(o.dr * 0.35, o.yaw, boost ? 0.1 : 0, 'YXZ')), V(0.92, 0.92, 0.92)); const q = this.k;
        q.body.mat(i, this.local(0, 0.52, 0)); q.nose.mat(i, this.local(1.15, 0.6, 0, 0, Math.PI / 2)); q.wing.mat(i, this.local(-1.25, 1.35, 0)); q.seat.mat(i, this.local(-0.72, 1.05, 0));
        for (const s of [0, 1]) { const zz = s ? 1 : -1; q.side.mat(i * 2 + s, this.local(-0.05, 0.62, zz * 0.68)); q.post.mat(i * 2 + s, this.local(-1.22, 1.05, zz * 0.45)); q.fire.mat(i * 2 + s, this.local(-1.75, 0.55, zz * 0.35, 0, 0, Math.PI / 2, boost ? 0.8 + Math.random() * 0.6 : 0.001)); }
        for (let w = 0; w < 4; w++) { const wx = w < 2 ? 0.85 : -0.82, zz = w % 2 ? 0.78 : -0.78; q.wheel.mat(i * 4 + w, this.local(wx, 0.42, zz, 0, w < 2 ? o.dr * 0.8 : 0, o.wh)); q.hub.mat(i * 4 + w, this.local(wx, 0.42, zz, 0, w < 2 ? o.dr * 0.8 : 0, o.wh)); }
        const h = V(-0.12, 1.32, 0).applyMatrix4(this.M); o.ball.position.copy(h); o.ball.scale.setScalar(0.62); o.ball.rotation.set(0, o.yaw + Math.sin(t * 3 + i) * 0.12, 0); top = h.y + 0.6;
        if (!waiting && (o.dr > 0.2 || boost) && Math.random() < dt * 14) bits.add(x - Math.cos(p.ang) * 1.3, 0.2, z - Math.sin(p.ang) * 1.3, { n: 1, color: boost ? 0xFFD98A : 0xF1E7DB, power: 0.8, up: 1.6, size: 0.26, life: 0.6, g: 0.5 });
      }
      const d = st.cam.position.distanceTo(o.ball.position), s = clamp(d * 0.05, 0.55, 2.2), sc = o.tag.material.map.image; o.tag.position.set(x, top + 0.35 + s * 0.5, z); o.tag.scale.set((sc.width / sc.height) * s, s, 1); if (p === first && !race.done) { this.crown.position.set(x, top + 0.6 + s * 1.45, z); this.crown.scale.setScalar(s * 1.15); }
      for (let j = 0; j < 3; j++) { const a = t * 6 + (j * Math.PI * 2) / 3; this.stars.set(i * 3 + j, x + Math.cos(a) * 0.9, stun ? top + 0.2 : -99, z + Math.sin(a) * 0.9, t * 4, t * 3, 0, stun ? 1 : 0.001); }
    });
    this.crown.visible = !race.done && !waiting;
    if (kart) this.boxes.forEach((b, i) => { b.rotation.y = t * 1.8 + i; b.position.y = 1.15 + Math.sin(t * 3 + i) * 0.18; });
    else { race.map.bars.forEach((b, i) => { this.bars[i].rotation.y = -b.a; }); this.water.forEach((w) => { const k = (t * 0.55 + w.userData.o) % 1; w.scale.setScalar(0.25 + k * 0.75); w.material.opacity = 0.7 * (1 - k); }); }
    this.camera(raw, waiting, first, standings); st.render(raw);
  }
  camera(dt, waiting, first, standings) {
    const st = this.st, race = this.race, t = this.t; let p, l, k = 3.2, zoom = 1; this.shotT -= dt;
    if (race.done) { const w = race.mode === 'last' ? standings.at(-1) : standings[0], x = X(w.x), z = Z(w.y), a = t * 0.9; p = V(x + 6 + Math.cos(a) * 1.5, 3.4, z + Math.sin(a) * 3); l = V(x, 1.6, z); k = 4; this.shot = -1; }
    else if (!this.kart) {
      const pack = standings.filter((q) => !q.finished).slice(0, 5), z = Z(first.y) * 0.65 + 0.35 * (pack.reduce((a, q) => a + Z(q.y), 0) / (pack.length || 1)), x = X(first.x);
      if (waiting) { const v = ease(1 - this.wait / 3.2); p = V(lerp(-19, -27, v), lerp(3.2, 6.5, v), lerp(13, 9, v)); l = V(-36, 1.4, lerp(5, 0, v)); if (this.wait < 0.7) { p = V(-47, 9, 5); l = V(-30, 0, 0); } }
      else if (this.decisive()) { p = V(X(FIELD.finish) + 7.5, 2.6, Z(first.y) + 4.5); l = V(x + 1, 1.4, Z(first.y)); k = this.shot === 9 ? 6 : 0; this.shot = 9; zoom = 0.85; }
      else {
        if (this.shotT <= 0 || this.shot > 2 || this.shot < 0) { this.shot = (this.shot + 1 + (this.shot > 2 ? 0 : 0)) % 3; if (this.shot < 0 || this.shot > 2) this.shot = 0; this.shotT = 6.5; k = 0; }
        if (this.shot === 1) { p = V(x - 12.5, 7.6, z * 0.6 + 4.5); l = V(x + 5, 0.4, z * 0.8); } else if (this.shot === 2) { p = V(x + 11, 4, z * 0.7 + 7); l = V(x - 3, 1, z * 0.8); } else { p = V(x - 2, 8.5, z + 12.5); l = V(x - 2, 0.6, z); }
      }
    } else {
      const a = first.ang, x = X(first.x), z = Z(first.y), dx = Math.cos(a), dz = Math.sin(a);
      if (waiting) { const v = ease(1 - this.wait / 3.2); p = V(lerp(9, -14, v), lerp(3, 5.6, v), lerp(-3.5, -7, v)); l = V(lerp(-6, 0, v), 1, -10.5); }
      else if (this.decisive()) { const f = trackPoint(0, 0); p = V(X(f.x) + 8, 2.2, Z(f.y) + 5); l = V(x, 1, z); k = this.shot === 9 ? 7 : 0; this.shot = 9; zoom = 0.9; }
      else {
        if (this.shotT <= 0 || this.shot > 2 || this.shot < 0) { this.shot = this.shot < 0 || this.shot > 2 ? 0 : (this.shot + 1) % 3; this.shotT = [7, 4.5, 4.5][this.shot]; k = 0; }
        if (this.shot === 1) { p = V(x + dx * 8.5 + dz * 2.5, 2.8, z + dz * 8.5 - dx * 2.5); l = V(x - dx * 2, 1, z - dz * 2); } else if (this.shot === 2) { p = V(x * 0.55, 13, z * 0.2 + 4); l = V(x, 0, z); } else { p = V(x - dx * 8.5, 4.3, z - dz * 8.5); l = V(x + dx * 7, 0.8, z + dz * 7); k = 5; if (first.boost > 0) zoom = 1.22; }
      }
    }
    st.cameraTo(p, l, k, dt); st.zoom(zoom, dt); st.aim(st.look.x, st.look.z);
  }
  // 작은 지도
  mini(cv, race, standings) {
    const c = cv.getContext('2d'), W = cv.width, H = cv.height, s = W / FIELD.w; c.clearRect(0, 0, W, H); c.save(); c.scale(s, s * (this.kart ? 1 : 0.62)); c.lineCap = c.lineJoin = 'round';
    if (this.kart) { c.beginPath(); for (let q = 0; q <= LAP + 20; q += 40) { const p = trackPoint(q); q ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); } c.strokeStyle = '#FFF8EC'; c.lineWidth = 150; c.stroke(); c.strokeStyle = '#8B7B70'; c.lineWidth = 116; c.stroke(); } else { c.fillStyle = '#D9774A'; c.beginPath(); c.roundRect(20, 20, 1560, 600, 60); c.fill(); c.fillStyle = '#fff'; c.fillRect(FIELD.finish, 20, 18, 600); }
    for (const p of [...standings].reverse()) { c.fillStyle = this.color(p.id); c.strokeStyle = '#fff'; c.lineWidth = 10; c.beginPath(); c.ellipse(p.x, p.y, 34, this.kart ? 34 : 50, 0, 0, 7); c.fill(); c.stroke(); } c.restore();
  }
}
