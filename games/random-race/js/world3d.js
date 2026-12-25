// 랜덤뽑기 경주장 — 맑은 날 운동회·노을 도시 트랙(입체). 순서를 정하는 계산(race.js·kart.js)은 그대로 읽기만 해요.
import { THREE, Stage, Many, Crowd, Bits, Confetti, tag, icon, paint, rbox, mat, mesh, rng, lerp, clamp, damp, ease } from '../../../hub/3d/stage.js';
import { FIELD, barEnds } from './race.js';
import { TRACK, LAP, ITEM_BOXES, PUDDLES, trackPoint, lapOf } from './kart.js';
import { DropView } from './drop-view.js';
import { capColor } from './chars.js';
import { makeRacer } from './chars3d.js';
import { look, sound } from './drop-fx.js';
import { NEON, Lights, Sparks, Trails, Rings, Fireworks, glowMat, daySky, neonSign } from './neon3d.js';

const K = 1 / 20, V = (x, y, z) => new THREE.Vector3(x, y, z), X = (x) => (x - 800) * K, Z = (y) => (y - 320) * K;
const flat = (m) => { m.rotation.x = -Math.PI / 2; m.castShadow = false; return m; };
const checker = (n, m) => paint(n * 32, m * 32, (c) => { for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { c.fillStyle = (i + j) % 2 ? '#2B1710' : '#FFFFFF'; c.fillRect(i * 32, j * 32, 32, 32); } });
let PAL = {};   // 지금 장소의 아치·관중석 색
function arch(S, x, z, w, txt, color, ry) {
  const g = new THREE.Group(), m = mat(PAL.post, { roughness: 0.4 }); g.position.set(x, 0, z); g.rotation.y = ry;
  for (const s of [-1, 1]) { g.add(mesh(new THREE.CylinderGeometry(0.55, 0.65, 7, 20), m, (s * w) / 2, 3.5, 0), new THREE.Mesh(new THREE.SphereGeometry(0.7, 20, 14), glowMat('#FFE45C')).translateX((s * w) / 2).translateY(7.7)); for (const y of [1, 2.4, 3.8, 5.2]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.1, 8, 28), glowMat(color)); r.position.set((s * w) / 2, y, 0); r.rotation.x = Math.PI / 2; g.add(r); } }
  g.add(mesh(rbox(w + 1.4, 2.4, 0.7, 0.3), m, 0, 7.2, 0)); for (const s of [1, -1]) { const b = neonSign(txt, Math.min(9, w * 0.62), 1.9, color); b.position.set(0, 7.2, s * 0.42); b.rotation.y = s > 0 ? 0 : Math.PI; g.add(b); } S.add(g);
}
function stand(S, x, z, len, ry, seats, color) {   // 계단 관중석(지붕 끝에 네온 띠)
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; for (let r = 0; r < 4; r++) g.add(mesh(new THREE.BoxGeometry(len, 0.9 * (r + 1), 1.6), mat(PAL.step[r % 2]), 0, 0.45 * (r + 1), -r * 1.6)); g.add(mesh(new THREE.BoxGeometry(len + 1, 0.3, 7.6), mat(PAL.roof), 0, 8.6, -2.6)); const e = new THREE.Mesh(new THREE.BoxGeometry(len + 1.1, 0.24, 0.2), glowMat(color)); e.position.set(0, 8.6, 1.25); const f = e.clone(); f.position.set(0, 0.95, 0.84); f.scale.set(1, 0.5, 1); g.add(e, f);
  for (const s of [-1, 1]) g.add(mesh(new THREE.CylinderGeometry(0.16, 0.16, 8.6, 8), mat(PAL.pole), (s * len) / 2, 4.3, -5.6)); S.add(g); g.updateMatrixWorld();
  const n = Math.floor(len / 1.35); for (let r = 0; r < 4; r++) for (let i = 0; i < n; i++) if ((i * 7 + r * 3) % 9) { const p = V((i - (n - 1) / 2) * 1.35, 0.9 * (r + 1) - 0.1, -r * 1.6).applyMatrix4(g.matrixWorld); seats.push([p.x, p.y, p.z, ry]); }
}
// 전구 줄: 두 점 사이에 늘어진 알록달록 불빛
function strings(S, lines) { const all = []; for (const [a, b, n, sag] of lines) for (let i = 0; i <= n; i++) { const u = i / n; all.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u) - sag * 4 * u * (1 - u), lerp(a[2], b[2], u)]); } const L = new Lights(S, all.length, 1.5); all.forEach((p, i) => L.set(i, ...p, NEON[i % 5])); L.push(); return L; }

// 만국기: 두 점 사이에 늘어진 세모 깃발
function flags(S, lines) { const all = []; for (const [a, b, n, sag] of lines) for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; all.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u) - sag * 4 * u * (1 - u), a[2]]); } const s = new THREE.Shape(); s.moveTo(-0.5, 0); s.lineTo(0.5, 0); s.lineTo(0, -1.1); const m = new Many(S, new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), all.length, false); all.forEach((p, i) => { m.set(i, ...p); m.color(i, ['#F0453A', '#FFC93C', '#3FA66B', '#FFFFFF', '#FF8A3D'][i % 5]); }); }

// 입체 경주 화면. 순위·당첨 장면·느린 화면 규칙은 데굴데굴 레이스(DropView)와 같이 써요
export class WorldView extends DropView {
  constructor(overlay, canvas, bloomCv) { super(overlay); this.canvas = canvas; this.bloomCv = bloomCv; }
  start(race) {
    const kart = race.kind === 'kart'; if (!this.st) this.st = new Stage(this.canvas, { area: 30, fov: 46 }); const st = this.st; st.clear(); st.shake = 0; const S = st.S;
    Object.assign(this, { race, kart, t: 0, seen: 0, shot: kart ? 2 : 1, shotT: 0, slow: 1, won: null, winT: 0, vic: false, joy: 0.35, party: false }); this.fx.clear(); look.day = !kart; this.theme = { deep: kart ? '#5A1F14' : '#1F4F2A' };
    this.looks = new Map(race.runners.map((p) => { this.pic(p.id); return [p.id, { c: capColor(p.id) }]; }));
    const seats = []; kart ? this.kartWorld(st, seats) : this.fieldWorld(st, seats); this.crowd = new Crowd(S, seats); this.bits = new Bits(S, 160); this.conf = new Confetti(S); this.sparks = new Sparks(S, 420, 0.85); this.rings = new Rings(S);
    this.sticks = new Lights(S, seats.length, 0.9); this.seats = seats; seats.forEach((q, i) => this.sticks.set(i, 0, -999, 0, NEON[(i * 7) % 5], 0.8));
    const n = race.runners.length; this.R = race.runners.map((p) => { const c = capColor(p.id), o = { y: 0, vy: 0, c, ball: makeRacer(p.id), tag: tag(p.short, '#1D1411', '#FFFFFF', 1.05), tag2: p.label === p.short ? null : tag(p.label, c, '#2B1710', 1.05) }; for (const q of [o.tag, o.tag2]) if (q) { q.renderOrder = 5; S.add(q); } S.add(o.ball); return o; });
    this.trails = new Trails(S, this.R.map((o) => o.c), kart ? { len: 20, low: 0.1, high: 0.8 } : { len: 14, low: 0.2, high: 1.5 }); this.under = new Lights(S, n, kart ? 4.6 : 3.4);
    this.crown = icon('👑', 1.5); S.add(this.crown); this.stars = new Many(S, new THREE.OctahedronGeometry(0.2), glowMat('#FFE45C'), n * 3, false);
    if (kart) this.kartParts(S, n); else { this.foot = new Many(S, new THREE.CapsuleGeometry(0.2, 0.22, 4, 10), mat(0xffffff), n * 2); this.hand = new Many(S, new THREE.SphereGeometry(0.2, 12, 10), mat(0xffffff), n * 2); this.R.forEach((o, i) => { for (const j of [0, 1]) { this.foot.color(i * 2 + j, 0xFFF8EC); this.hand.color(i * 2 + j, o.c); } }); }
    st.fit(); this.resize();
  }
  resize() { super.resize(); this.st?.fit(); }

  // ---------- 맑은 날 운동회 ----------
  fieldWorld(st, seats) {
    const S = st.S, len = 100, w = (FIELD.bottom - FIELD.top) * K + 1; PAL = { post: 0xE2553D, step: [0xFBE9C8, 0xF3D8A8], roof: 0x3FA66B, pole: 0xFFFFFF }; daySky(st, { top: '#4FB4E8', mid: '#8FD3F2', low: '#DDF4FB', ground: 0x86C95A, hills: [0x5FAF5A, 0x7CC36A, 0x4F9E5C], seed: 5 });
    const tr = paint(1024, 512, (c, W, H) => { c.fillStyle = '#C4472E'; c.fillRect(0, 0, W, H); const r = rng(3); for (let i = 0; i < 2600; i++) { c.fillStyle = r() < 0.5 ? 'rgba(255,200,170,.12)' : 'rgba(70,10,40,.14)'; c.fillRect(r() * W, r() * H, 3, 3); } }); tr.wrapS = THREE.RepeatWrapping; tr.repeat.x = 3; S.add(flat(mesh(new THREE.PlaneGeometry(len, w), new THREE.MeshStandardMaterial({ map: tr, roughness: 0.85 }), 0, 0.01, 0)));
    for (let i = 0; i <= 8; i++) { const l = flat(new THREE.Mesh(new THREE.PlaneGeometry(len, i % 8 ? 0.13 : 0.3), glowMat('#FFF6EC'))); l.position.set(0, 0.03, (i / 8 - 0.5) * (w - 0.3)); S.add(l); }
    for (const s of [-1, 1]) { const m = new Many(S, rbox(1.95, 0.75, 0.7, 0.25), glowMat('#FFFFFF'), 50, false); for (let i = 0; i < 50; i++) { m.set(i, -49 + i * 2, 0.36, s * (w / 2 + 0.45)); m.color(i, i % 2 ? 0xFFFFFF : s > 0 ? 0xFFC93C : 0x3FA66B); } }
    const line = (x, t, d) => { const m = flat(new THREE.Mesh(new THREE.PlaneGeometry(d, w), new THREE.MeshBasicMaterial(t ? { map: t } : { color: 0xffffff }))); m.position.set(x, 0.04, 0); S.add(m); };
    line(X(FIELD.start + 25), null, 0.5); line(X(FIELD.finish + 14), checker(2, 28), 2); arch(S, X(FIELD.start + 25), 0, w + 2.6, '출발', '#FFD23D', Math.PI / 2); arch(S, X(FIELD.finish + 14), 0, w + 2.6, '결승', '#FFD23D', Math.PI / 2);
    [-30, -4, 22].forEach((x, i) => stand(S, x, -w / 2 - 4, 22, 0, seats, NEON[i])); stand(S, -18, w / 2 + 4, 20, Math.PI, seats, NEON[1]); stand(S, 14, w / 2 + 4, 20, Math.PI, seats, NEON[0]);
    flags(S, [-1, 1].flatMap((s) => [0, 1, 2, 3].map((i) => [[-46 + i * 23, 11, s * (w / 2 + 1.5)], [-23 + i * 23, 11, s * (w / 2 + 1.5)], 18, 1.6])));
    const tr2 = rng(9), wood = new Many(S, new THREE.CylinderGeometry(0.4, 0.55, 4, 8), mat(0x9A6238), 26, false), leaf = new Many(S, new THREE.IcosahedronGeometry(2.6, 2), mat(0xffffff, { roughness: 1 }), 26, false); for (let i = 0; i < 26; i++) { const x = -62 + (i >> 1) * 10 + tr2() * 4, z = (i % 2 ? 1 : -1) * (w / 2 + 17 + tr2() * 6), k = 0.9 + tr2() * 0.6; wood.set(i, x, 2, z); leaf.set(i, x, 5.4 * k, z, 0, tr2() * 6, 0, k, k * 1.1, k); leaf.color(i, [0x4FA850, 0x6CBF52, 0x3F9650][i % 3]); }
    const drums = [['영차', '#FF8A3D'], ['달려라', '#FFD23D'], ['우리 반', '#7CFF8A']]; drums.forEach(([t, c], i) => { const b = neonSign(t, 6.4, 2.1, c); b.position.set(-17 + i * 26, 10.3, -w / 2 - 5.2); S.add(b); });
    this.show = { move() {} };   // 낮에는 불꽃놀이 대신 색종이
    this.water = this.race.map.puddles.map((p) => { const g = new THREE.Group(); g.position.set(X(p.x), 0.05, Z(p.y)); const d = flat(mesh(new THREE.CircleGeometry(1, 40), mat(0x1F9BE8, { roughness: 0.05, metalness: 0.2, emissive: 0x0B4FA8 }))), e = flat(new THREE.Mesh(new THREE.CircleGeometry(1.07, 40), glowMat('#8CF4FF'))); e.position.y = -0.008; const rs = [0, 0.5].map((o) => { const r = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false })); r.rotation.x = -Math.PI / 2; r.position.y = 0.02; r.userData.o = o; g.add(r); return r; }); g.add(d, e); g.scale.set(p.rx * K, 1, p.ry * K); S.add(g); return rs; }).flat();
    const strip = paint(256, 16, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#FFFFFF' : '#F0453A'; c.fillRect(i * 32, 0, 32, 16); } }); strip.rotation = Math.PI / 2;
    this.bars = this.race.map.bars.map((b) => { const g = new THREE.Group(), c = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, b.len * K - 0.6, 8, 20), new THREE.MeshBasicMaterial({ map: strip })); c.castShadow = true; c.rotation.z = Math.PI / 2; c.position.y = 0.95; const top = new THREE.Mesh(new THREE.SphereGeometry(0.62, 22, 14), glowMat('#FFE45C')); top.position.y = 1.8; g.add(c, mesh(new THREE.CylinderGeometry(0.7, 0.95, 1.7, 24), mat(0xE2553D, { roughness: 0.35 }), 0, 0.85, 0), top); g.position.set(X(b.x), 0, Z(b.y)); S.add(g); return g; });
    this.lamps = new Lights(S, this.bars.length * 3, 3.2);
  }

  // ---------- 노을 도시 트랙 ----------
  kartWorld(st, seats) {
    const S = st.S; PAL = { post: 0x9A3A22, step: [0xD98A55, 0xC77844], roof: 0x8A2E1E, pole: 0xF2C08A }; daySky(st, { top: '#D9482E', mid: '#FF8A45', low: '#FFD08A', ground: 0x9DB05A, hills: [0xB5583A, 0xC96B42, 0xA34C36], cloud: 0xFFC69A, sun: '#FFF0B0', at: [-60, 34, -140], size: 15, hemi: 0xFFE9D0, under: 0xD98A5A, light: 0xFFD9A0, seed: 12 });
    const ribbon = (a, b, y, m, vs = 1) => { const n = 220, p = [], uv = [], id = []; for (let i = 0; i <= n; i++) { const s = (i / n) * LAP, u = trackPoint(s, a), v = trackPoint(s, b); p.push(X(u.x), y, Z(u.y), X(v.x), y, Z(v.y)); uv.push(i * vs, 0, i * vs, 1); if (i < n) id.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals(); m.side = THREE.DoubleSide; const o = mesh(g, m); o.castShadow = false; S.add(o); };
    const road = paint(256, 256, (q) => { q.fillStyle = '#5B5150'; q.fillRect(0, 0, 256, 256); const r = rng(6); for (let i = 0; i < 1500; i++) { q.fillStyle = r() < 0.5 ? 'rgba(255,235,215,.09)' : 'rgba(20,8,0,.14)'; q.fillRect(r() * 256, r() * 256, 3, 3); } }), curb = (a, b) => paint(64, 16, (q) => { q.fillStyle = a; q.fillRect(0, 0, 32, 16); q.fillStyle = b; q.fillRect(32, 0, 32, 16); }), dash = paint(128, 32, (q) => { q.strokeStyle = '#FFE45C'; q.lineWidth = 7; q.lineCap = q.lineJoin = 'round'; for (const x of [22, 44]) { q.beginPath(); q.moveTo(x, 5); q.lineTo(x + 14, 16); q.lineTo(x, 27); q.stroke(); } }), c1 = curb('#FFFFFF', '#E0402E'), c2 = curb('#FFD23D', '#4A2A1E'); for (const t of [road, c1, c2, dash]) t.wrapS = THREE.RepeatWrapping; this.flow = [c1, c2, dash];
    ribbon(-75, 75, 0.04, new THREE.MeshStandardMaterial({ map: road, roughness: 0.55, metalness: 0.15 }), 0.25); ribbon(75, 88, 0.07, new THREE.MeshBasicMaterial({ map: c1 }), 1); ribbon(-88, -75, 0.07, new THREE.MeshBasicMaterial({ map: c2 }), 1); ribbon(-12, 12, 0.055, new THREE.MeshBasicMaterial({ map: dash, transparent: true, depthWrite: false }), 0.25);
    const f = trackPoint(0, 0), l = flat(new THREE.Mesh(new THREE.PlaneGeometry(1.8, 7.5), new THREE.MeshBasicMaterial({ map: checker(3, 12) }))); l.position.set(X(f.x), 0.07, Z(f.y)); S.add(l); arch(S, X(f.x), Z(f.y), 10.6, '우리 반 카트', '#FFD23D', Math.PI / 2);
    [-21, 0, 21].forEach((x, i) => { stand(S, x, -18.4, 18, 0, seats, NEON[i]); stand(S, x, 18.4, 18, Math.PI, seats, NEON[(i + 1) % 3]); });
    // 도시: 창문이 반짝이는 건물 + 옥상 간판
    const r = rng(8), wins = ['#D9894A', '#C24F3C', '#3F7F6C'].map((bg, k) => paint(128, 256, (c) => { const q = rng(20 + k); c.fillStyle = bg; c.fillRect(0, 0, 128, 256); for (let y = 10; y < 246; y += 20) for (let x = 10; x < 116; x += 19) if (q() < 0.55) { c.fillStyle = ['#FFE28A', '#FFF3C8', '#FFC46B', '#FFD97A'][Math.floor(q() * 4)]; c.globalAlpha = 0.45 + q() * 0.5; c.fillRect(x, y, 11, 12); c.globalAlpha = 1; } }));
    const city = wins.map((m) => new Many(S, new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ map: m }), 26, false)), words = ['분식', '오락실', '문방구', '만화방', '빙수', '붕어빵', '달고나', '뽑기'], roofs = [];
    for (let i = 0; i < 78; i++) { const a = (i / 78) * 6.283, far = i % 2, d = far ? 1.45 : 1.08, x = Math.cos(a) * 58 * d, z = Math.sin(a) * 40 * d, bw = 5 + r() * 4, h = (far ? 20 : 9) + r() * 14; city[i % 3].set(Math.floor(i / 3), x, h / 2, z, 0, -a, 0, bw, h, bw); roofs.push([x, h + 0.6, z]); if (!far && i % 4 === 0) { const s = neonSign(words[(i / 4) % 8], 2.6, 7.2, NEON[(i / 4) % 6], { tall: true }), k = 1 - (bw * 0.75) / Math.hypot(x, z); s.position.set(x * k, h * 0.62, z * k); s.lookAt(0, h * 0.62, 0); S.add(s); } }
    const rl = new Lights(S, roofs.length, 2.6); roofs.forEach((p, i) => rl.set(i, ...p, NEON[i % 5], 0.8)); rl.push();
    strings(S, [[[-42, 9, -14.5], [0, 10.5, -14.5], 40, 3], [[0, 10.5, -14.5], [42, 9, -14.5], 40, 3], [[-42, 9, 14.5], [0, 10.5, 14.5], 40, 3], [[0, 10.5, 14.5], [42, 9, 14.5], 40, 3]]);
    // 가운데: 커다란 뽑기 통
    const g = new THREE.Group(); g.add(mesh(rbox(7, 3, 5.6, 0.5), mat(0xE0402E, { roughness: 0.3 }), 0, 1.5, 0), mesh(new THREE.CylinderGeometry(3, 3.2, 0.5, 40), mat(0xFFD23D, { roughness: 0.3 }), 0, 3.2, 0), mesh(new THREE.CylinderGeometry(0.8, 1.2, 0.8, 24), mat(0xFFD23D), 0, 9.1, 0));
    const dome = new THREE.Mesh(new THREE.SphereGeometry(3.1, 36, 26), new THREE.MeshStandardMaterial({ color: 0xBFE8FF, transparent: true, opacity: 0.2, roughness: 0.05, metalness: 0.2, depthWrite: false })); dome.position.y = 6; g.add(dome); const caps = new Many(S, new THREE.SphereGeometry(0.62, 18, 14), mat(0xffffff, { roughness: 0.3 }), 46, false); this.caps = caps; this.capAt = Array.from({ length: 46 }, (_, i) => { const a = r() * 6.283, q = Math.sqrt(r()) * 2.1; caps.color(i, NEON[i % 6]); return [Math.cos(a) * q, 4.1 + (i / 46) * 3, Math.sin(a) * q]; });
    for (const s of [1, -1]) { const b = neonSign('뽑기', 4.6, 1.9, '#FFE45C'); b.position.set(0, 1.6, s * 2.85); b.rotation.y = s > 0 ? 0 : Math.PI; g.add(b); } S.add(g); const gl = new Lights(S, 1, 17); gl.set(0, 0, 6, 0, '#FFB04A', 0.3); gl.push();
    const lamp = []; for (let i = 0; i < 12; i++) { const s = i < 6 ? -1 : 1, x = -20 + (i % 6) * 8 + (i % 6 > 2 ? 0 : 0); if (Math.abs(x) < 5) continue; lamp.push([x, 2.8, s * 3.4]); S.add(mesh(new THREE.CylinderGeometry(0.1, 0.14, 2.6, 8), mat(0x7A3A22), x, 1.3, s * 3.4)); } const ll = new Lights(S, lamp.length, 4); lamp.forEach((p, i) => ll.set(i, ...p, NEON[i % 5])); ll.push();
    this.show = new Fireworks(S, [[-60, 44, -90], [0, 48, -100], [60, 42, -85], [100, 44, 0], [-100, 46, 10]]);
    const wt = mat(0x1F9BE8, { roughness: 0.05, metalness: 0.2, emissive: 0x0B4FA8 }); for (const q of PUDDLES) for (let s = 0; s < q.len; s += 26) { const p = trackPoint(q.s + s, q.lane), m = flat(mesh(new THREE.CircleGeometry(1.15, 28), wt)); m.position.set(X(p.x), 0.068, Z(p.y)); S.add(m); }
    const q = paint(128, 128, (d) => { d.fillStyle = '#FFC93C'; d.fillRect(0, 0, 128, 128); d.strokeStyle = '#FFFFFF'; d.lineWidth = 12; d.strokeRect(6, 6, 116, 116); d.fillStyle = '#8E2A17'; d.font = '92px Jua, sans-serif'; d.textAlign = 'center'; d.textBaseline = 'middle'; d.fillText('?', 64, 70); });
    this.boxes = ITEM_BOXES.flatMap((b) => [-50, 0, 50].map((ln) => { const p = trackPoint(b, ln), m = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 1.2), new THREE.MeshBasicMaterial({ map: q })); m.castShadow = true; m.position.set(X(p.x), 1.1, Z(p.y)); S.add(m); return m; })); this.lamps = new Lights(S, this.boxes.length, 4); this.boxes.forEach((b, i) => this.lamps.set(i, b.position.x, 1.2, b.position.z, '#FFD23D', 0.6)); this.lamps.push();
  }
  kartParts(S, n) {
    const P = (g, m, k = 1) => new Many(S, g, m, n * k), pa = mat(0xffffff, { roughness: 0.3 }), nose = new THREE.CapsuleGeometry(0.42, 0.5, 6, 16); nose.rotateX(Math.PI / 2); nose.scale(1.1, 0.6, 1); const wh = new THREE.CylinderGeometry(0.42, 0.42, 0.34, 20), hub = new THREE.CylinderGeometry(0.2, 0.2, 0.36, 12); wh.rotateX(Math.PI / 2); hub.rotateX(Math.PI / 2);
    this.k = { body: P(rbox(2.4, 0.42, 1.25, 0.18), pa), nose: P(nose, pa), side: P(rbox(1.1, 0.34, 0.34, 0.12), pa, 2), wing: P(rbox(0.35, 0.1, 1.6, 0.04), glowMat(0xFFFFFF)), post: P(new THREE.BoxGeometry(0.12, 0.5, 0.1), mat(0x4A2A20), 2), seat: P(rbox(0.25, 0.9, 1, 0.1), mat(0x4A2A20)), wheel: P(wh, mat(0x2A1C18, { roughness: 0.7 }), 4), hub: P(hub, glowMat(0xffffff), 4), fire: P(new THREE.ConeGeometry(0.3, 1.3, 12), glowMat(0xFFB02E), 2) };
    this.R.forEach((o, i) => { for (const a of ['body', 'nose']) this.k[a].color(i, o.c); this.k.side.color(i * 2, o.c); this.k.side.color(i * 2 + 1, o.c); for (let w = 0; w < 4; w++) this.k.hub.color(i * 4 + w, o.c); }); this.O = new THREE.Object3D(); this.M = new THREE.Matrix4(); this.L = new THREE.Matrix4(); this.E = new THREE.Euler(); this.Q = new THREE.Quaternion(); this.U = V(1, 1, 1);
  }
  local(x, y, z, rx = 0, ry = 0, rz = 0, s = 1) { this.L.compose(V(x, y, z), this.Q.setFromEuler(this.E.set(rx, ry, rz)), this.U.setScalar(s)); return this.L.premultiply(this.M); }


  // ---------- 순간들 ----------
  toGoal(p) { return this.kart ? TRACK.laps * LAP - p.prog : FIELD.finish - p.x; }
  decisive(st) {
    const r = this.race; if (r.done) return false; const next = r.finishedCount + 1, wanted = r.mode === 'last' ? next === r.runners.length - 1 : r.mode === 'order' ? next === 1 : r.targets.includes(next);
    if (!wanted) return false; const live = st.find((p) => !p.finished); return !!live && this.toGoal(live) < (this.kart ? 260 : 90);
  }
  win() { super.win(); this.fx.clear(); this.fx.rush(1); }
  events(st, first) {
    const { race, kart, bits, sparks, rings, fx } = this, stage = this.st, C = ['#FFE45C', '#FFFFFF'];
    while (this.seen < race.events.length) {
      const e = race.events[this.seen++], p = race.runners.find((q) => q.id === (e.target || e.id)), o = this.R[race.runners.indexOf(p)], x = X(p.x), z = Z(p.y), close = Math.abs(x - stage.look.x) < 16;
      if (e.kind === 'bar') { o.vy = 9; o.hit = 1; sparks.burst(x, 1.2, z, { n: 34, colors: ['#FF3DA5', ...C], power: 11 }); rings.add(x, z, 4.5, '#FF3DA5'); if (close) { stage.shake = 0.7; sound.boom(); } }
      if (e.kind === 'puddle') { bits.add(x, 0.3, z, { n: 14, color: [0x8CF4FF, 0xD8F6FF], power: 5, up: 7, size: 0.2 }); rings.add(x, z, 2.6, '#8CF4FF'); if (close) sound.tone(700, 0.2, 'sine', 0.05, 260); }
      if (e.kind === 'boost') { sparks.burst(x, 1, z, { n: 26, colors: ['#FF8A2A', ...C], power: 9 }); rings.add(x, z, 3.6, '#FFB02A'); if (p === first) { stage.shake = 0.35; fx.rush(0.9); } if (close) sound.tone(300, 0.4, 'sawtooth', 0.05, 1200); }
      if (e.kind === 'snow') { o.vy = 7; bits.add(x, 1.5, z, { n: 18, color: 0xffffff, power: 7, up: 6, size: 0.26 }); sparks.burst(x, 1.4, z, { n: 20, colors: ['#8CF4FF', '#FFFFFF'], power: 9 }); rings.add(x, z, 4, '#8CF4FF'); if (close) sound.tone(1600, 0.25, 'triangle', 0.05, 500); }
      if (e.kind === 'finish') { this.joy = 1; const f = kart ? trackPoint(0, 0) : { x: FIELD.finish, y: 320 }, hit = race.mode !== 'order' && race.targets.includes(e.place); sparks.burst(x, 1.5, z, { n: hit ? 70 : 8, colors: [o.c, ...C], power: hit ? 16 : 8, life: hit ? 1.4 : 0.8 }); rings.add(x, z, hit ? 9 : 4, hit ? '#FFE45C' : o.c, 0.9); if (hit) { stage.shake = 0.6; fx.rush(1); } sound.tone(hit ? 784 : 660, 0.2, 'triangle', 0.09, hit ? 1568 : 880); if (!this.party) { this.party = true; this.conf.start(X(f.x), 0, Z(f.y), 30, this.t); } }
    }
  }

  draw(raw, { waiting = 0, st: order, wait = 0 } = {}) {
    const { race, st, kart, bits, fx, sparks } = this, real = Math.min(raw, 0.05), dt = real * this.slow; this.t += dt; this.wait = wait; const t = this.t, first = this.focus(order), lead = order.find((p) => !p.finished) || order[0]; if (this.won) this.winT += real;
    this.events(order, first); if (fx.calm) st.shake = 0;
    this.joy = damp(this.joy, 0.35, 0.35, dt); this.crowd.move(t, this.joy); bits.move(dt); this.conf.move(t); sparks.move(dt); this.rings.move(dt); this.show.move(dt, !fx.calm);
    this.seats.forEach(([x, y, z, ry], i) => { const j = Math.max(0, Math.sin(t * (5 + (i % 5) * 0.4) + i * 1.7)) * this.joy, a = Math.sin(t * 3 + i) * 0.3; this.sticks.set(i, x + (0.45 + a) * Math.cos(ry), y + 1.75 + j, z + Math.cos(ry) * 0.3); }); this.sticks.push();
    const shown = new Set(waiting ? [] : order.filter((p) => !p.finished).slice(0, 3).concat(first));
    race.runners.forEach((p, i) => {
      const o = this.R[i], x = X(p.x), z = Z(p.y), r = p.r * K, sp = waiting ? 0 : Math.min(1.6, Math.hypot((x - (o.x ?? x)) / (dt || 1), (z - (o.z ?? z)) / (dt || 1)) / 3); o.x = x; o.z = z; o.sp = damp(o.sp || 0, sp, 8, dt); o.vy -= 26 * dt; o.y = Math.max(0, o.y + o.vy * dt); if (!o.y) o.vy = 0; const stun = p.stun > 0; let top;
      if (!kart) {
        const R = r * 1.12, ph = (o.ph = (o.ph || i) + dt * (waiting ? 5 : 6 + sp * 9)), hop = waiting ? Math.abs(Math.sin(ph)) * 0.12 : Math.abs(Math.sin(ph)) * 0.26, win = race.done && this.won?.includes(p), y = o.y + R + 0.32 + (win ? Math.abs(Math.sin(t * 8 + i)) * 1.2 : hop), sq = 1 + Math.cos(ph * 2) * 0.05, yaw = clamp(-Math.atan2(p.vy || 0, 90 + Math.abs(p.vx || 0)), -0.6, 0.6);
        o.ball.position.set(x, y, z); o.ball.scale.set(R * sq, R / sq, R * sq); if (stun) o.ball.rotation.set(Math.sin(t * 20) * 0.25, t * 9, 0); else o.ball.rotation.set(Math.sin(ph) * 0.09, yaw, -0.16 * Math.min(1, sp));
        for (const s of [0, 1]) { const a = ph + s * Math.PI, zz = (s ? 1 : -1) * R * 0.42; this.foot.set(i * 2 + s, x + Math.sin(a) * R * 0.6 * Math.min(1, sp + 0.1), o.y + 0.2 + Math.max(0, Math.cos(a)) * 0.35 * Math.min(1, sp + 0.2), z + zz, 0, yaw, Math.PI / 2 + Math.sin(a) * 0.5, 1); this.hand.set(i * 2 + s, x - Math.sin(a) * R * 0.7, y - R * 0.1 + (win ? R : Math.cos(a) * 0.12), z + (s ? 1 : -1) * R * 1.12, 0, 0, 0, o.away === false ? 0.001 : 1); }
        if (sp > 0.5 && !waiting && Math.random() < dt * 5) bits.add(x - R, 0.15, z, { n: 1, color: 0xE88A6A, power: 0.6, up: 1.2, size: 0.18, life: 0.5, g: 1 }); top = y + R * 1.55;
      } else {
        const boost = p.boost > 0, drift = p.drift && !p.finished ? 0.28 : 0; o.dr = damp(o.dr || 0, drift, 6, dt); o.yaw = -p.ang - o.dr - (stun ? p.spin : 0); o.wh = (o.wh || 0) - sp * dt * 22; this.M.compose(V(x, o.y + Math.abs(Math.sin(t * 17 + i)) * 0.03, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(o.dr * 0.35, o.yaw, boost ? 0.1 : 0, 'YXZ')), V(1, 1, 1).multiplyScalar(o.away === false ? 0.001 : 0.92)); const q = this.k;
        q.body.mat(i, this.local(0, 0.52, 0)); q.nose.mat(i, this.local(1.15, 0.6, 0, 0, Math.PI / 2)); q.wing.mat(i, this.local(-1.25, 1.35, 0)); q.seat.mat(i, this.local(-0.72, 1.05, 0));
        for (const s of [0, 1]) { const zz = s ? 1 : -1; q.side.mat(i * 2 + s, this.local(-0.05, 0.62, zz * 0.68)); q.post.mat(i * 2 + s, this.local(-1.22, 1.05, zz * 0.45)); q.fire.mat(i * 2 + s, this.local(-1.75, 0.55, zz * 0.35, 0, 0, Math.PI / 2, boost ? 0.9 + Math.random() * 0.7 : 0.001)); }
        for (let w = 0; w < 4; w++) { const wx = w < 2 ? 0.85 : -0.82, zz = w % 2 ? 0.78 : -0.78; q.wheel.mat(i * 4 + w, this.local(wx, 0.42, zz, 0, w < 2 ? o.dr * 0.8 : 0, o.wh)); q.hub.mat(i * 4 + w, this.local(wx, 0.42, zz, 0, w < 2 ? o.dr * 0.8 : 0, o.wh)); }
        const h = V(-0.1, 1.4, 0).applyMatrix4(this.M); o.ball.position.copy(h); o.ball.scale.setScalar(0.72); o.ball.rotation.set(0, o.yaw + Math.sin(t * 3 + i) * 0.12, 0); top = h.y + 1.1;
        if (!waiting && !stun && (o.dr > 0.2 || boost) && Math.random() < dt * 16) sparks.burst(x - Math.cos(p.ang) * 1.4, 0.3, z - Math.sin(p.ang) * 1.4, { n: 2, colors: boost ? ['#FF8A2A', '#FFE45C'] : ['#8CF4FF', '#FFFFFF'], power: 2.5, up: 2, life: 0.5 });
      }
      this.under.set(i, x, 0.35, z, o.c, (p === first ? 0.8 : 0.32) * (p.finished ? 0.3 : 1) * Math.min(1, 24 / race.runners.length));
      // 카메라에 너무 가까우면 화면을 가리지 않게 잠깐 숨겨요
      const away = st.cam.position.distanceTo(o.ball.position) > 4.2 || waiting; o.away = away; o.ball.visible = away;
      const big = shown.has(p) && o.tag2, tg = big ? o.tag2 : o.tag; o.tag.visible = away && !big; if (o.tag2) o.tag2.visible = away && !!big;
      const d = st.cam.position.distanceTo(o.ball.position), s = clamp(d * (big ? 0.055 : 0.042), 0.2, 2.2), sc = tg.material.map.image; tg.position.set(x, top + 0.3 + s * 0.5, z); tg.scale.set((sc.width / sc.height) * s, s, 1); if (p === lead && !race.done) { this.crown.position.set(x, top + 0.6 + s * 1.45, z); this.crown.scale.setScalar(s * 1.15); }
      for (let j = 0; j < 3; j++) { const a = t * 6 + (j * Math.PI * 2) / 3; this.stars.set(i * 3 + j, x + Math.cos(a) * 0.9, stun ? top + 0.1 : -99, z + Math.sin(a) * 0.9, t * 4, t * 3, 0, stun ? 1 : 0.001); }
    });
    this.under.push(); const R = race.runners; this.trails.move(dt, (i) => { const o = this.R[i], p = R[i], b = kart ? 1.3 : 0.7, a = kart ? p.ang : 0; return [o.x - Math.cos(a) * b, o.y, o.z - Math.sin(a) * b]; }, (i) => (waiting || race.done ? 0 : (R[i].boost > 0 ? 1.1 : 0.42) * Math.min(1, this.R[i].sp) * (fx.calm ? 0.4 : 1)));
    this.crown.visible = !race.done && !waiting;
    if (kart) { this.boxes.forEach((b, i) => { b.rotation.y = t * 1.8 + i; b.position.y = 1.15 + Math.sin(t * 3 + i) * 0.18; }); this.flow[0].offset.x = -t * 0.8; this.flow[1].offset.x = -t * 0.8; this.flow[2].offset.x = -t * 0.5; this.capAt.forEach(([x, y, z], i) => { const j = Math.max(0, Math.sin(t * 3 + i * 2.4)) * 0.5 * this.joy; this.caps.set(i, x, y + j, z); }); }
    else { race.map.bars.forEach((b, i) => { this.bars[i].rotation.y = -b.a; const [ax, ay, bx, by] = barEnds(b); this.lamps.set(i * 3, X(ax), 1, Z(ay), '#FF5AB8', 0.8); this.lamps.set(i * 3 + 1, X(bx), 1, Z(by), '#FF5AB8', 0.8); this.lamps.set(i * 3 + 2, X(b.x), 1.9, Z(b.y), '#FFE45C', 0.8); }); this.lamps.push(); this.water.forEach((w) => { const k = (t * 0.55 + w.userData.o) % 1; w.scale.setScalar(0.25 + k * 0.75); w.material.opacity = 0.7 * (1 - k); }); }
    this.camera(real, waiting, first, order); st.render(raw); this.glow(); this.over(real, dt);
  }
  // 빛 번짐: 입체 화면을 아주 작게 옮겨 담고, CSS가 크게 늘려 밝게 겹쳐요
  glow() {
    const b = this.bloomCv, on = this.kart && this.st.level < 2; if (b.hidden === on) b.hidden = !on; if (!on) return; const w = Math.max(2, Math.round(this.canvas.width / 8)), h = Math.max(2, Math.round(this.canvas.height / 8)); if (b.width !== w || b.height !== h) { b.width = w; b.height = h; }
    const c = b.getContext('2d'); c.globalCompositeOperation = 'copy'; c.drawImage(this.canvas, 0, 0, w, h); c.globalCompositeOperation = 'multiply'; c.drawImage(b, 0, 0); c.drawImage(b, 0, 0);
  }
  // 위에 겹치는 얇은 층: 속도 줄과 당첨 장면
  over(d, dt) {
    const { g, fx } = this; g.setTransform(this.S, 0, 0, this.S, 0, 0); g.clearRect(0, 0, this.VW, this.VH); fx.step(dt);
    if (this.won && this.winT > 1.3) this.victory(this.winT - 1.3, d); else fx.speedLines(g, this.VW, this.VH);
  }
  camera(dt, waiting, first, standings) {
    const st = this.st, near = this.decisive(standings), race = this.race, t = this.t; let p, l, k = 3.2, zoom = 1; this.shotT -= dt;
    if (race.done) { const w = this.won?.[0] || first, x = X(w.x), z = Z(w.y), a = t * 0.9; p = V(x + 6 + Math.cos(a) * 1.5, 3.4, z + Math.sin(a) * 3); l = V(x, 1.6, z); k = 4; this.shot = -1; }
    else if (!this.kart) {
      const pack = standings.filter((q) => !q.finished).slice(0, 5), z = Z(first.y) * 0.65 + 0.35 * (pack.reduce((a, q) => a + Z(q.y), 0) / (pack.length || 1)), x = X(first.x);
      if (waiting) { const v = ease(1 - this.wait / 3.2); p = V(lerp(-19, -27, v), lerp(3.2, 6.5, v), lerp(13, 9, v)); l = V(-36, 1.4, lerp(5, 0, v)); if (this.wait < 0.7) { p = V(-47, 9, 5); l = V(-30, 0, 0); } }
      else if (near) { const up = race.finishedCount > 0; p = up ? V(X(FIELD.finish) + 5, 11, Z(first.y) * 0.6 + 8) : V(X(FIELD.finish) + 7.5, 2.6, Z(first.y) + 4.5); l = V(x + 1, 1.4, Z(first.y)); k = this.shot === 9 ? 6 : 0; this.shot = 9; zoom = 0.85; }
      else {
        if (this.shotT <= 0 || this.shot > 2 || this.shot < 0) { this.shot = (this.shot + 1 + (this.shot > 2 ? 0 : 0)) % 3; if (this.shot < 0 || this.shot > 2) this.shot = 0; this.shotT = [5.5, 3.5, 7][this.shot]; k = 0; }
        const shot = x < -20 ? 2 : this.shot;   // 출발 문이 화면을 가리지 않게 처음엔 앞에서
        if (shot === 1) { p = V(x - 12.5, 7.6, z * 0.6 + 4.5); l = V(x + 5, 0.4, z * 0.8); } else if (shot === 2) { p = V(x + 11.5, 4.6, z * 0.6 + 6); l = V(x - 4, 0.8, z * 0.8); } else { p = V(x + 6, 7, z + 11); l = V(x - 2.5, 0.6, z); }
      }
    } else {
      const a = first.ang, x = X(first.x), z = Z(first.y), dx = Math.cos(a), dz = Math.sin(a);
      if (waiting) { const v = ease(1 - this.wait / 3.2); p = V(lerp(9, -14, v), lerp(3, 5.6, v), lerp(-3.5, -7, v)); l = V(lerp(-6, 0, v), 1, -10.5); }
      else if (near) { const f = trackPoint(0, 0); const up = race.finishedCount > 0; p = up ? V(X(f.x) + 3, 9.5, Z(f.y) + 8.5) : V(X(f.x) + 8, 2.2, Z(f.y) + 5); l = V(x, 1, z); k = this.shot === 9 ? 7 : 0; this.shot = 9; zoom = 0.9; }
      else {
        if (this.shotT <= 0 || this.shot > 2 || this.shot < 0) { this.shot = this.shot < 0 || this.shot > 2 ? 0 : (this.shot + 1) % 3; this.shotT = [7, 4.5, 4.5][this.shot]; k = 0; }
        if (this.shot === 1) { p = V(x + dx * 12 + dz * 3, 4.6, z + dz * 12 - dx * 3); l = V(x - dx * 3, 0.8, z - dz * 3); } else if (this.shot === 2) { p = V(x * 0.55, 13, z * 0.2 + 4); l = V(x, 0, z); } else { p = V(x - dx * 8.5, 4.3, z - dz * 8.5); l = V(x + dx * 7, 0.8, z + dz * 7); k = 5; if (first.boost > 0) zoom = 1.22; }
      }
    }
    st.cameraTo(p, l, k, dt); st.zoom(zoom, dt); st.aim(st.look.x, st.look.z);
  }
  // 작은 지도
  mini(cv, standings) {
    const c = cv.getContext('2d'), W = cv.width, H = cv.height, k = Math.min(W / FIELD.w, H / FIELD.h) * 0.96; c.clearRect(0, 0, W, H); c.beginPath(); c.roundRect(3, 3, W - 6, H - 6, 16); c.fillStyle = this.theme.deep + 'D8'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#FFD23D'; c.stroke(); c.save(); c.translate((W - FIELD.w * k) / 2, (H - FIELD.h * k) / 2); c.scale(k, k); c.lineCap = c.lineJoin = 'round';
    if (this.kart) { const path = () => { c.beginPath(); for (let q = 0; q <= LAP + 20; q += 40) { const p = trackPoint(q); q ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); } }; path(); c.strokeStyle = '#FFC93C'; c.lineWidth = 124; c.stroke(); path(); c.strokeStyle = '#5B5150'; c.lineWidth = 104; c.stroke(); c.fillStyle = '#fff'; c.fillRect(792, 60, 16, 104); } else { c.fillStyle = '#C4472E'; c.beginPath(); c.roundRect(30, 60, 1540, 520, 50); c.fill(); c.fillStyle = '#fff'; c.fillRect(FIELD.finish, 60, 20, 520); }
    const f = this.focus(standings); for (const p of [...standings].reverse()) { c.fillStyle = capColor(p.id); c.strokeStyle = '#fff'; c.lineWidth = p === f ? 14 : 7; c.beginPath(); c.arc(p.x, p.y, p === f ? 46 : 32, 0, 7); c.fill(); c.stroke(); } c.restore();
  }
  status(st) { return this.kart ? `${Math.min(TRACK.laps, lapOf(this.focus(st)))}/${TRACK.laps}바퀴` : ''; }
}
