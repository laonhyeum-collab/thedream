// 🎨 그림만: 문방구 앞 거리, 뽑기 기계, 집게, 상품. 계산(claw.js)을 읽어서 보여 줘요
import { THREE, Stage, Many, mat, mesh, paint, rbox, rng, board, damp, ease } from '../../../hub/3d/stage.js';
import { Fx } from '../../../hub/3d/fx.js';
import { Arena } from '../../../hub/3d/arena.js';
import { model, mood, isFriend, join, ball, cyl, cap, tor, cone, box } from './dolls.js';
import { WALL, W } from './claw.js';
const CX = W / 200, X = (x) => x / 100 - CX, HX = CX, HZ = 1.15, lum = (c) => new THREE.MeshBasicMaterial({ color: c });
const vc = (parts, o = {}) => { const m = new THREE.Mesh(join(parts), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, ...o })); m.castShadow = m.receiveShadow = true; return m; };
const COL = ['#E8402C', '#FFD23D', '#7CC24A', '#FFF3DF', '#FF9A3C', '#F58AA5', '#2FA58A'];

export class View {
  constructor(canvas) {
    this.st = new Stage(canvas, { top: '#BFE6F2', bottom: '#FFF1CF', fog: null, fov: 28, sun: [-7, 13, 12], area: 14, hemi: 1.75, sunPower: 2.2 }); this.canvas = canvas; this.map = new Map(); this.calm = false; this.t = 0; this.focus = 0; this.joy = 0; this.fx = null; this.shelf = []; this.pad = { l: 0, r: 0, t: 0, b: 0 }; this.intro = 0;
  }
  /** 화면 모양에 맞춘 기계 키. tall: 세로 화면 */
  build(m, Hu, tall) {
    this.m = m; this.Hu = Hu; this.H = Hu / 100; this.tall = tall; this.base = tall ? 4.4 : 1.35; this.st.clear(); this.map.clear(); const S = this.st.S; this.fx = new Fx(S, { rings: 6 }); this.fx.calm = this.calm; this.street(S); this.machine(S, m); this.claw(S); this.marker(S); this.intro = this.calm ? 1 : 0;
  }
  street(S) {
    const gy = -this.base, H = this.H, r = rng(5);
    const brick = paint(512, 512, (c) => { c.fillStyle = '#F6C766'; c.fillRect(0, 0, 512, 512); for (let y = 0; y < 8; y++) for (let x = -1; x < 5; x++) { c.fillStyle = ['#F9D07A', '#F4C05A', '#F7CB70'][(x * 3 + y * 5 + 9) % 3]; c.beginPath(); c.roundRect(x * 128 + (y % 2) * 64 + 4, y * 64 + 4, 120, 56, 8); c.fill(); } }); brick.wrapS = brick.wrapT = THREE.RepeatWrapping; brick.repeat.set(9, 5);
    const wall = mesh(new THREE.PlaneGeometry(38, 21), mat(0xffffff, { map: brick, roughness: 0.9 }), 0, gy + 10.5, -2.6); wall.castShadow = false; S.add(wall);
    const tile = paint(256, 256, (c) => { c.fillStyle = '#D9A874'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 4; i++) { c.fillStyle = i % 3 ? '#E8BD8B' : '#E2B27C'; c.beginPath(); c.roundRect((i % 2) * 128 + 4, (i >> 1) * 128 + 4, 120, 120, 10); c.fill(); } }); tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(14, 9);
    const fl = mesh(new THREE.PlaneGeometry(38, 24), mat(0xffffff, { map: tile, roughness: 0.95 }), 0, gy, 9.4); fl.rotation.x = -Math.PI / 2; fl.castShadow = false; S.add(fl); S.add(mesh(box(38, 0.5, 0.25), mat(0xB4603E), 0, gy + 0.25, -2.45));
    // 줄무늬 차양과 전구
    const ay = Math.max(H + 1.75, gy + 8.6), P = []; for (let i = -14; i <= 14; i++) { const c = i % 2 ? '#FFF6E4' : '#E8402C'; P.push([box(1.0, 0.09, 2.3), c, i, ay, -1.55, 0.42], [cyl(0.5, 0.5, 0.08, 20, false, -Math.PI / 2, Math.PI), c, i, ay - 0.47, -0.5, Math.PI / 2, 0, 0, 1, 1, 1]); } const aw = vc(P); aw.castShadow = false; S.add(aw);
    const L = []; for (let i = 0; i < 46; i++) L.push([-13.5 + i * 0.6, ay - 1.15 - Math.sin((i % 6) / 6 * Math.PI) * 0.28, -0.4]); this.lampP = L; this.lamps = new Many(S, new THREE.SphereGeometry(0.1, 10, 8), lum(0xffffff), L.length, false); L.forEach((p, i) => { this.lamps.set(i, ...p); this.lamps.color(i, 0xFFE9A0); }); S.add(vc(L.slice(1).map((p, i) => { const q = L[i], dx = p[0] - q[0], dy = p[1] - q[1]; return [box(Math.hypot(dx, dy), 0.025, 0.025), '#6A3420', (p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + 0.09, -0.42, 0, 0, Math.atan2(dy, dx)]; })));
    // 진열창 둘
    for (const s of [-1, 1]) {
      const x0 = s * 7.3, w = 5.8, h = 4.6, y0 = gy + 1.5, G = [[box(w + 0.5, h + 0.5, 0.1), '#7A4A2E', x0, y0 + h / 2, -2.52], ...[[0, h + 0.12, w + 0.7, 0.26], [0, -0.12, w + 0.7, 0.26]].map(([x, y, a, b]) => [box(a, b, 0.9), '#2F8F78', x0 + x, y0 + y, -2.2]), ...[-1, 1].map((d) => [box(0.26, h, 0.9), '#2F8F78', x0 + d * (w / 2 + 0.22), y0 + h / 2, -2.2])];
      for (let k = 0; k < 3; k++) { const y = y0 + k * h / 3; if (k) G.push([box(w, 0.1, 0.8), '#C98650', x0, y - 0.05, -2.15]); let x = x0 - w / 2 + 0.35;
        while (x < x0 + w / 2 - 0.5) { const q = Math.floor(r() * 5), c = COL[Math.floor(r() * 7)], c2 = COL[Math.floor(r() * 7)];
          if (q === 0) { for (let i = 0; i < 5; i++) { const t = 0.7 + r() * 0.28; G.push([box(0.13, t, 0.5), COL[Math.floor(r() * 7)], x, y + t / 2, -2.15]); x += 0.145; } x += 0.2; }
          else if (q === 1) { G.push([ball(0.36, 18), c, x + 0.3, y + 0.36, -2.05], [tor(0.35, 0.035, undefined, 20), '#FFFFFF', x + 0.3, y + 0.36, -2.05, 0.6, 0.4]); x += 0.9; }
          else if (q === 2) { G.push([cyl(0.26, 0.22, 0.46), c, x + 0.25, y + 0.23, -2.1]); for (let i = 0; i < 5; i++) G.push([cyl(0.035, 0.035, 0.7, 6), COL[i], x + 0.25 + (i - 2) * 0.09, y + 0.6, -2.1, 0, 0, (2 - i) * 0.12]); x += 0.75; }
          else if (q === 3) { for (let i = 0; i < 3; i++) G.push([box(0.85, 0.15, 0.55), COL[(i * 2 + k + 3) % 7], x + 0.42 + (i % 2) * 0.05, y + 0.08 + i * 0.16, -2.1, 0, i * 0.08]); x += 1.1; }
          else { G.push([box(0.62, 0.3, 0.4), c, x + 0.35, y + 0.28, -2.05], [box(0.34, 0.24, 0.38), c2, x + 0.3, y + 0.54, -2.05], ...[0.14, 0.56].map((d) => [cyl(0.12, 0.12, 0.46, 14), '#33201A', x + d, y + 0.13, -2.05, Math.PI / 2])); x += 0.95; } } }
      S.add(vc(G)); [0, 1, 2].forEach((i) => { const id = this.shelf[i * 2 + (s < 0 ? 0 : 1)]; if (!id) return; const d = model({ doll: id }); d.scale.setScalar(0.56); d.position.set(x0 - s * [1.9, 0.5, -0.9][i], y0 + h / 3 * [1, 2, 0][i] + 0.6, -1.72); S.add(d); });   // 뽑은 친구들이 진열장에 앉아요
      const gl = mesh(new THREE.PlaneGeometry(w, h), this.glass(), x0, y0 + h / 2, -1.7); gl.castShadow = gl.receiveShadow = false; S.add(gl);
    }
    const sg = board('문방구', { w: 3.6, h: 1, bg: '#CF4430', fg: '#FFF3DF', edge: 0xFFD23D }); sg.position.set(7.3, Math.min(ay - 1.9, gy + 7), -2.2); S.add(sg);
    // 캡슐 뽑기통과 공 상자
    [[-4.7, '#FFD23D', '#E8402C'], [-6.5, '#7CC24A', '#FFF3DF']].forEach(([x, a, b], n) => { const G = [[cyl(0.5, 0.62, 0.5), '#7A4A2E', x, gy + 0.25, 0.4], [box(1.25, 1.2, 1.1), a, x, gy + 1.1, 0.4], [box(0.8, 0.4, 0.1), '#FFFBF0', x, gy + 1.42, 0.96], [cyl(0.17, 0.17, 0.14, 18), '#D9D0C2', x - 0.25, gy + 0.95, 0.98, Math.PI / 2], [box(0.34, 0.08, 0.1), '#8F877A', x - 0.25, gy + 0.95, 1.06], [box(0.36, 0.3, 0.08), '#33201A', x + 0.3, gy + 0.85, 0.94], [cyl(0.5, 0.72, 0.3), b, x, gy + 3.12, 0.4]]; for (let i = 0; i < 40; i++) { const q = r() * 6.28, d = Math.sqrt(r()) * 0.6, y = gy + 1.85 + r() * 0.75; G.push([ball(0.15, 10), COL[i % 7], x + Math.cos(q) * d, y, 0.4 + Math.sin(q) * d]); } S.add(vc(G, { roughness: 0.35 })); const o = mesh(new THREE.SphereGeometry(0.82, 24, 16), mat(0xffffff, { transparent: true, opacity: 0.22, roughness: 0.05, depthWrite: false }), x, gy + 2.4, 0.4); o.castShadow = false; S.add(o); });
    const B = []; for (const [x, y, w] of [[5, 0, 2], [5, 0.85, 1.7]]) { B.push([box(w, 0.8, 1.3), '#8A5230', x, gy + y + 0.4, 0.5]); for (let i = 0; i < 3; i++) B.push([box(w + 0.06, 0.2, 1.36), i % 2 ? '#D6965A' : '#E3A768', x, gy + y + 0.14 + i * 0.26, 0.5]); } [['#FF9A3C', -0.5, 0.9], ['#E8402C', 0.05, 0.4], ['#FFD23D', 0.5, 0.8], ['#7CC24A', -0.3, 0.2]].forEach(([c, x, z]) => B.push([ball(0.33, 18), c, 5 + x, gy + 1.9, z], [tor(0.325, 0.03, undefined, 20), '#FFFFFF', 5 + x, gy + 1.9, z, 0.5, x])); S.add(vc(B));
    const b2 = board('공 있어요', { w: 1.3, h: 0.42 }); b2.position.set(5, gy + 0.45, 1.2); S.add(b2);
  }
  glass() { return new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: (this.gt ||= null) || paint(256, 256, (c) => { c.clearRect(0, 0, 256, 256); const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(255,255,255,.34)'); g.addColorStop(1, 'rgba(255,255,255,.04)'); c.fillStyle = 'rgba(255,255,255,.035)'; c.fillRect(0, 0, 256, 256); c.fillStyle = g; for (const [a, b] of [[176, 40], [226, 10]]) { c.beginPath(); c.moveTo(a, 0); c.lineTo(a + b, 0); c.lineTo(a + b - 92, 256); c.lineTo(a - 92, 256); c.fill(); } }) }); }
  machine(S, m) {
    const H = this.H, B = this.base, c = m.cabinet, C = X(WALL), hole = HX + C; const box3 = (w, h, d, col, x, y, z, r = 0.12) => { const o = mesh(rbox(w, h, d, r), mat(col, { roughness: 0.32 }), x, y, z); S.add(o); return o; };
    // 받침, 기둥, 지붕
    box3(2 * HX + 0.75, B, 2 * HZ + 0.6, c, 0, -B / 2 - 0.02, 0, 0.2); for (const x of [-1, 1]) for (const z of [-1, 1]) box3(0.3, H + 0.2, 0.3, c, x * (HX + 0.18), H / 2, z * (HZ + 0.1), 0.1);
    const roof = box3(2 * HX + 0.75, 0.3, 2 * HZ + 0.6, c, 0, H + 0.12, 0, 0.12); roof.castShadow = false; const sign = box3(2 * HX + 0.45, 1.15, 0.7, c, 0, H + 0.78, 0.75, 0.3); sign.castShadow = false;
    const title = `${m.name} · ${m.level}`, st = paint(1024, 176, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#FFFDF2'); q.addColorStop(1, '#FFE7A6'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.font = '112px Jua, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = '#4A2418'; g.lineWidth = 22; g.strokeText(title, w / 2, h / 2 + 8); g.fillStyle = m.cabinet === '#f2a922' ? '#FFD23D' : '#FFE45C'; g.fillText(title, w / 2, h / 2 + 8); });
    const sp = mesh(new THREE.PlaneGeometry(2 * HX - 0.1, 0.84), new THREE.MeshBasicMaterial({ map: st }), 0, H + 0.78, 1.115); sp.castShadow = false; S.add(sp);
    // 안쪽 벽: 별무늬
    const wt = paint(512, 512, (g) => { g.fillStyle = m.wall; g.fillRect(0, 0, 512, 512); g.fillStyle = 'rgba(255,255,255,.5)'; for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) { const a = x * 90 + (y % 2) * 45 + 20, b = y * 86 + 40; g.beginPath(); for (let i = 0; i < 10; i++) { const t = i * Math.PI / 5 - 1.57, q = i % 2 ? 7 : 15; g.lineTo(a + Math.cos(t) * q, b + Math.sin(t) * q); } g.fill(); } });
    const bw = mesh(new THREE.PlaneGeometry(2 * HX, H), mat(0xffffff, { map: wt, roughness: 0.9, emissive: m.wall, emissiveIntensity: 0.28 }), 0, H / 2, -HZ); bw.castShadow = false; S.add(bw); for (const s of [-1, 1]) { const o = mesh(new THREE.PlaneGeometry(2 * HZ, H), mat(m.wall, { side: THREE.DoubleSide, transparent: true, opacity: 0.4, depthWrite: false }), s * HX, H / 2, 0); o.rotation.y = -s * Math.PI / 2; o.castShadow = false; S.add(o); }
    // 바닥과 출구 구멍
    S.add(mesh(box(2 * HX - hole, 0.12, 2 * HZ), mat(0xFFF0CC), C + (2 * HX - hole) / 2, -0.06 + 0.03, 0)); const pit = mesh(box(hole - 0.1, 0.05, 2 * HZ - 0.2), lum(0x3A1A12), -HX + hole / 2, 0.012, 0); pit.castShadow = false; S.add(pit);
    const rim = mat(m.trim, { roughness: 0.35 }); for (const z of [-HZ + 0.08, HZ - 0.08]) S.add(mesh(box(hole, 0.12, 0.14), rim, -HX + hole / 2, 0.05, z)); for (const x of [-HX + 0.06, C - 0.04]) S.add(mesh(box(0.12, 0.12, 2 * HZ), rim, x, 0.05, 0));
    const gm = mat(0xffffff, { transparent: true, opacity: 0.3, roughness: 0.05, depthWrite: false }); const part = mesh(box(0.06, 2.2, 2 * HZ - 0.1), gm, C, 1.1, 0); part.castShadow = false; part.renderOrder = 3; S.add(part, mesh(box(0.1, 0.09, 2 * HZ - 0.1), rim, C, 2.22, 0));
    const ex = board('출구', { w: 0.95, h: 0.46, bg: '#E8402C', fg: '#FFFFFF', edge: 0xFFFFFF }); ex.position.set(-HX + hole / 2, 1.95, -HZ + 0.12); S.add(ex); this.arrow = vc([[box(0.16, 0.5, 0.1), '#E8402C', 0, 0.18, 0], [cone(0.3, 0.4, 3), '#E8402C', 0, -0.2, 0, Math.PI, 0, 0, 1, 1, 0.4]]); this.arrow.position.set(-HX + hole / 2, 1.2, -HZ + 0.2); S.add(this.arrow);
    // 받침 앞: 나오는 문과 별 장식
    S.add(mesh(rbox(1.5, 0.86, 0.14, 0.16), rim, -HX + hole / 2 + 0.1, -0.68, HZ + 0.3)); const dr = mesh(rbox(1.24, 0.6, 0.1, 0.1), mat(0x33201A, { roughness: 0.2 }), -HX + hole / 2 + 0.1, -0.68, HZ + 0.36); S.add(dr);
    if (!this.tall) { const nt = board('두근두근 뽑기', { w: 3, h: 0.6, bg: '#FFFBF0', fg: '#4A3426', edge: 0x4A2418 }); nt.position.set(1.05, -0.68, HZ + 0.34); S.add(nt); }
    // 앞 유리와 전구
    const gl = mesh(new THREE.PlaneGeometry(2 * HX, H), this.glass(), 0, H / 2, HZ + 0.12); gl.castShadow = gl.receiveShadow = false; gl.renderOrder = 6; S.add(gl);
    const P = []; for (let i = 0; i <= 18; i++) { const x = -HX - 0.08 + i * (2 * HX + 0.16) / 18; P.push([x, H + 1.28, 1.08], [x, H + 0.28, 1.08]); } for (let i = 1; i < H * 2; i++) P.push([-HX - 0.18, i * 0.5, HZ + 0.27], [HX + 0.18, i * 0.5, HZ + 0.27]); this.bulbs = new Many(S, new THREE.SphereGeometry(0.075, 12, 8), lum(0xffffff), P.length, false); P.forEach((p, i) => { this.bulbs.set(i, ...p); this.bulbs.color(i, m.trim); }); this.nb = P.length; this.beat = -1;
    // 레일
    S.add(vc([[box(2 * HX, 0.16, 0.2), '#D9D0C2', 0, H - 0.22, 0], [box(2 * HX, 0.05, 0.24), '#9A9084', 0, H - 0.31, 0]], { metalness: 0.35, roughness: 0.3 }));
  }
  claw(S) {
    const metal = { metalness: 0.45, roughness: 0.22 }, g = (this.head = new THREE.Group()); this.cart = vc([[box(0.85, 0.3, 0.6), '#E8402C', 0, 0, 0], [box(0.6, 0.12, 0.62), '#FFD23D', 0, 0, 0], [cyl(0.16, 0.22, 0.2), '#B7AEA0', 0, -0.22, 0]], { roughness: 0.3 }); this.cable = mesh(cyl(0.035, 0.035, 1, 8), mat(0x6A5E52), 0, 0, 0);
    g.add(vc([[cyl(0.3, 0.36, 0.34), '#EFE8DC', 0, 0.2, 0], [ball(0.3, 22), '#EFE8DC', 0, 0.37, 0, 0, 0, 0, 1, 0.8, 1], [cyl(0.37, 0.37, 0.13), '#E8402C', 0, 0.2, 0], [ball(0.09, 12), '#FFD23D', 0, 0.2, 0.36], [cyl(0.1, 0.13, 0.16), '#9A9084', 0, 0.66, 0]], metal));
    const arm = mat(0xE4DCCE, metal), jo = mat(0xB0A698, metal), tip = mat(0xE8402C, { roughness: 0.4 }), stick = cyl(0.09, 0.09, 1, 14), kn = ball(0.13, 14), tg = ball(0.16, 16);
    this.fingers = [0, Math.PI, -Math.PI / 2].map((a) => { const q = { a, u: mesh(stick, arm), l: mesh(stick, arm), j: mesh(kn, jo), t: mesh(tg, tip) }; g.add(q.u, q.l, q.j, q.t); return q; }); S.add(this.cart, this.cable, g);
  }
  marker(S) {
    this.dots = new Many(S, new THREE.SphereGeometry(0.045, 8, 6), lum(0xffffff), 24, false); this.ring = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.045, 8, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false, transparent: true })); this.ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.085, 8, 40), new THREE.MeshBasicMaterial({ color: 0x4A2418, depthTest: false, transparent: true })); for (const r of [this.ring, this.ring2]) { r.rotation.x = Math.PI / 2; r.scale.z = 0.4; S.add(r); } this.ring2.renderOrder = 7; this.ring.renderOrder = 8;
  }
  setCalm(v) { this.calm = v; if (this.fx) this.fx.calm = v; }
  toys(c) {
    const now = new Set(c.over ? [...c.toys, c.over] : c.toys); for (const [o, g] of this.map) if (!now.has(o)) { this.st.S.remove(g); this.map.delete(o); }
    for (const o of now) { let g = this.map.get(o); if (!g) { g = model(o.q); this.map.set(o, g); this.st.S.add(g); } const p = o.b.position, r = o.r / 100, held = o === c.held || o === c.over; g.position.set(X(p.x), -p.y / 100 - r * o.sq, (o.zz = damp(o.zz ?? o.z, held ? 0 : o.z, 6, 0.016))); g.rotation.set(0.05, o.turn, -(o.tilt + o.lean)); if (g.body) { const cam = this.st.cam.position; g.rotation.set(0, Math.atan2(cam.x - g.position.x, cam.z - g.position.z), -(o.tilt * 0.6 + o.lean)); if (o === c.held) o.sad = 0; mood(g, o.q.doll, o === c.over ? 'cheer' : held ? 'wow' : this.t < (o.sad || 0) ? 'cry' : 'smile'); } g.scale.set(r * (1 + o.sq * 0.5), r * (1 - o.sq), r * (1 + o.sq * 0.5)); }
  }
  at(o) { const p = o.b.position; return [X(p.x), -p.y / 100, 0.6]; }
  /** 잡았을 때·놓쳤을 때·뽑았을 때의 효과 */
  boom(kind, c, who) {
    const x = X(c.hx), y = -c.y / 100; if (kind === 'clamp') { this.fx.ring(x, y - 0.4, 0.75, 1.1, 0xFFFFFF, { stand: true }); if (c.res !== 'none') this.fx.burst(x, y - 0.4, 0.7, { n: 22, colors: [0xFFD23D, 0xFFFFFF, 0xFF8A3C], power: 2.4, size: 0.1, g: 6 }); if (!this.calm) this.st.shake = 0.12; }
    if (kind === 'slip' && who) who.sad = this.t + 2.2;
    if (kind === 'slip') this.fx.burst(x, y - 0.9, 0.7, { n: 14, colors: [0xFFFFFF, 0xF58AA5], power: 1.8, size: 0.08 });
    if (kind === 'thud' && !this.calm) this.st.shake = Math.max(this.st.shake, 0.05);
    if (kind === 'win') { this.joy = 4; const wx = X(75); this.fx.ring(wx, 0.6, 1.3, 2.6, 0xFFD23D, { life: 0.7, stand: true }); this.fx.burst(wx, 0.6, 1.3, { n: 70, colors: [0xFFD23D, 0xE8402C, 0xFFFFFF, 0x7CC24A, 0xFF8A3C], power: 4.2, up: 5.5, size: 0.13, life: 1.3 }); this.fx.party(this.t, { x: 0, y: this.tall ? -5 : -3, z: 1.6, w: 9 }); this.st.shake = this.calm ? 0 : 0.25; }
  }
  draw(c, dt) {
    this.t += dt; const t = this.t, st = this.st, H = this.H; this.toys(c); const hx = X(c.hx), hy = -c.y / 100, cx = X(c.x), k = c.k;
    this.cart.position.set(cx, H - 0.25, 0); this.head.position.set(hx, hy, 0); this.head.rotation.z = c.a; this.head.scale.setScalar(1); { const a = new THREE.Vector3(cx, H - 0.5, 0), b = new THREE.Vector3(hx, hy + 0.7, 0); this.stick(this.cable, a, b); }
    for (const q of this.fingers) { const p = (rho, y) => new THREE.Vector3(Math.cos(q.a) * rho / 100, -y / 100, Math.sin(q.a) * rho / 100), f = c.f, a = p(24, -10), e = p(f.ex * 1.04, f.ey), z = p(f.tx, f.ty); this.stick(q.u, a, e, k); this.stick(q.l, e, z, k); q.j.position.copy(e); q.j.scale.setScalar(k); q.t.position.copy(z); q.t.scale.setScalar(k); }
    // 내려갈 자리
    const show = this.m.guide > 0 && c.state === 'idle' && c.hx > WALL + 12, aim = show ? c.probe() : null, good = this.m.guide > 1 && aim && Math.abs(aim.dx) < c.grip(aim.o) * 0.85, y1 = aim ? -aim.y / 100 : 0.05, y0 = hy - 1.15 * k; this.ring.visible = this.ring2.visible = show; if (show) { for (const r of [this.ring, this.ring2]) { r.position.set(hx, y1 + 0.02, 0); const s = k * (1 + (this.calm ? 0 : Math.sin(t * 6) * 0.05)); r.scale.set(s, s, 0.5); } this.ring.material.color.set(good ? 0x8BE04A : 0xFFFFFF); }
    for (let i = 0; i < 24; i++) { const y = y0 - 0.12 - i * 0.24 - (this.calm ? 0 : (t * 0.5) % 0.24); if (show && y > y1 + 0.1) { this.dots.set(i, hx, y, 0); this.dots.color(i, good ? 0x5BB52A : 0xFFFFFF); } else this.dots.set(i, 0, -99, 0, 0, 0, 0, 0.001); }
    // 전구, 화살표
    this.joy = Math.max(0, this.joy - dt); const beat = this.calm ? 0 : Math.floor(t * (this.joy ? 9 : 3)); if (beat !== this.beat) { this.beat = beat; for (let i = 0; i < this.nb; i++) this.bulbs.color(i, (i + beat) % (this.joy ? 2 : 3) === 0 ? 0xFFFFF0 : this.m.trim === '#ffd257' ? 0xF2A922 : 0xE8402C); this.lampP.forEach((_, i) => this.lamps.color(i, (i + beat) % 4 === 0 ? 0xFFFFFF : [0xFFD23D, 0xFF8A3C, 0xF58AA5][i % 3])); } this.arrow.position.y = 1.15 + (this.calm ? 0 : Math.sin(t * 4) * 0.08);
    this.fx.move(dt, t); if (this.fx.on && !this.joy) this.fx.stop(); this.camera(c, hx, hy, dt); st.render(dt);
  }
  stick(m, a, b, k = 1) { const d = b.clone().sub(a), l = d.length(); m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(k, l, k); m.quaternion.setFromUnitVectors(UP, d.divideScalar(l)); }
  camera(c, hx, hy, dt) {
    const cam = this.st.cam, w = this.canvas.clientWidth, h = this.canvas.clientHeight, p = this.pad, top = this.H + 1.5, bot = this.tall ? -0.55 : -this.base - 0.1, tan = Math.tan(this.st.baseFov * Math.PI / 360), fh = Math.max(100, h - p.t - p.b), fw = Math.max(100, w - p.l - p.r);
    const D = Math.max((top - bot) / (2 * tan) * h / fh, (2 * HX + 0.95) / (2 * tan * (w / h)) * w / fw) + HZ + 0.4, mid = (top + bot) / 2; Arena.aim(cam, w, h, p);
    const S = c.state, near = this.calm ? 0 : ['down', 'close', 'up'].includes(S) ? 0.5 : S === 'carry' || S === 'settle' ? 0.3 : S === 'give' || S === 'won' ? 0.75 : 0; this.focus = damp(this.focus, near, 2.6, dt); const f = this.focus, give = S === 'give' || S === 'won', tx = give ? X(75) : hx, ty = give ? 1 : hy - 0.6; this.fxx = damp(this.fxx ?? tx, tx, 4, dt); this.fyy = damp(this.fyy ?? ty, ty, 4, dt);
    this.intro = Math.min(1, this.intro + dt / 1.7); const n = ease(this.intro), far = 1 - n, d = D * (1 - f * 0.2) * (1 - far * 0.35), lx = this.fxx * f * 0.5, ly = mid + (this.fyy - mid) * f * 0.45, sway = this.calm ? 0 : Math.sin(this.t * 0.4) * 0.1;
    P.set(lx * 1.1 + sway + (this.calm ? 0 : hx * 0.1) + far * 7, ly + 0.9 + far * 1.5, d); Q.set(lx, ly - 0.05, 0); this.st.cameraTo(P, Q, 0, dt);
  }
}
const UP = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), Q = new THREE.Vector3();
