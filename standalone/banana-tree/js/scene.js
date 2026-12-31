// 그림만: 바나나 과수원 무대. 아이 여섯, 바나나 나무, 바구니. 무엇을 할지는 app.js 가 알려 줘요
import { THREE, Stage, Many, outdoors, mat, mesh, paint, rng, damp, clamp, ease, hasWebGL } from '../../../hub/3d/stage.js';
import { act } from '../../../hub/3d/kid.js';
import { makeExplorer } from '../../../games/learning-island/js/explorer.js';
import { Fx } from '../../../hub/3d/fx.js';
import { KINDS } from './cards.js';

// 여섯 아이: 머리 모양·머리색·옷·소품이 모두 달라요
const KIDS = [['#E0573F', { hair: 1, style: 0, skin: 0, hat: -1, top: 1, bottom: 0 }], ['#F2C14E', { hair: 0, style: 1, skin: 0, hat: 3, top: 3, bottom: 2 }], ['#3E9B5F', { hair: 2, style: 2, skin: 0, hat: -1, top: 2, bottom: 1 }], ['#F0913A', { hair: 5, style: 4, skin: 1, hat: 6, top: 0, bottom: 1 }], ['#3FA59B', { hair: 3, style: 5, skin: 1, hat: -1, top: 2, bottom: 0 }], ['#E27396', { hair: 4, style: 6, skin: 0, hat: -1, top: 1, bottom: 1 }]];
const WHITE = new THREE.Color(1, 1, 1), BROWN = new THREE.Color(0x6B4524), V = (x, y, z) => new THREE.Vector3(x, y, z);

// 바나나 한 개: 꼭지(원점)에서 아래로 내려가며 바깥(+x)으로 휘어요. 다섯 모가 살짝 져요
function bananaGeo() {
  const N = 26, M = 15, R = 0.62, A = 1.75, pos = [], col = [], idx = [], c = new THREE.Color();
  for (let i = 0; i <= N; i++) {
    const u = i / N, a = clamp((u - 0.12) / 0.88) * A, up = clamp((0.12 - u) / 0.12), x = R * (1 - Math.cos(a)), y = -R * Math.sin(a) - 0.16 + up * 0.16;
    const w = u < 0.12 ? 0.045 : 0.045 + 0.125 * Math.pow(Math.sin(Math.PI * clamp((u - 0.1) / 0.92)), 0.55) * (1 - 0.18 * u), r = u > 0.985 ? 0.03 : w, nx = Math.cos(a), ny = Math.sin(a);
    for (let j = 0; j < M; j++) { const q = (j / M) * Math.PI * 2, k = r * (1 + 0.05 * Math.cos(q * 5)), d = Math.cos(q) * k; pos.push(x + nx * d, y + ny * d, Math.sin(q) * k); const b = Math.max(clamp((0.1 - u) / 0.05), clamp((u - 0.94) / 0.05)); c.copy(WHITE).lerp(BROWN, b * 0.9); if (Math.cos(q * 5) > 0.8) c.multiplyScalar(0.93); col.push(c.r, c.g, c.b); }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * M + j, b = i * M + ((j + 1) % M); idx.push(a, b, a + M, b, b + M, a + M); }
  for (const [ring, flip] of [[0, 1], [N, 0]]) { const o = pos.length / 3; let x = 0, y = 0; for (let j = 0; j < M; j++) { x += pos[(ring * M + j) * 3] / M; y += pos[(ring * M + j) * 3 + 1] / M; } pos.push(x, y, 0); col.push(BROWN.r, BROWN.g, BROWN.b); for (let j = 0; j < M; j++) { const a = ring * M + j, b = ring * M + ((j + 1) % M); flip ? idx.push(o, b, a) : idx.push(o, a, b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// 바나나 잎: 길고 넓은 잎, 가운데 줄, 끝이 처져요. 결이 지고 가장자리가 조금 갈라져요
function leafGeo(len, wide) {
  const N = 30, M = 8, g = new THREE.PlaneGeometry(1, 1, M, N), p = g.attributes.position, col = [], c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const s = p.getX(i) * 2, u = p.getY(i) + 0.5, w = wide * Math.pow(Math.sin(Math.PI * clamp(0.06 + u * 0.94)), 0.6), cut = Math.abs(s) > 0.7 && Math.round(u * N) % 5 === 0 ? 0.82 : 1, x = u * len, y = Math.sin(u * 1.7) * len * 0.3 - u * u * u * len * 0.5; p.setXYZ(i, x, y - s * s * wide * 0.28 + Math.sin(u * N * 1.3) * 0.018 * Math.abs(s), s * w * cut); const e = Math.abs(s) < 0.1 ? 1.35 : 0.86 + 0.16 * Math.sin(u * N * 1.25) + 0.12 * (1 - Math.abs(s)); c.setRGB(e, e, e * 0.9); col.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}
const shade = (S, x, z, r, o = 0.3) => { const t = paint(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 6, 64, 64, 64); g.addColorStop(0, `rgba(60,64,24,${o})`); g.addColorStop(1, 'rgba(60,64,24,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }); const m = mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }), x, 0.03, z); m.rotation.x = -Math.PI / 2; m.castShadow = m.receiveShadow = false; S.add(m); return m; };

export class Orchard {
  constructor(canvas) {
    this.ok = hasWebGL(); this.canvas = canvas; this.calm = false; if (!this.ok) return;
    const st = (this.st = new Stage(canvas, { top: '#FFD79A', bottom: '#FFF4D2', fog: [34, 105], sun: [-9, 17, 12], area: 14, fov: 40, hemi: 1.75, sunPower: 2.3, floor: 0xE8D49A })), S = st.S;
    outdoors(S, { ground: 0x9CC765, trees: 34, spread: 46, near: 19, free: (x, z) => z < 6 && !(Math.abs(x) < 9 && z > -14) });
    this.t = 0; this.fx = new Fx(S); this.geo = bananaGeo(); this.mid = this.geo.clone().translate(-0.2, 0.42, 0); this.bm = Object.fromEntries(Object.entries(KINDS).map(([k, v]) => [k, this.skin(v.color)]));
    this.ground(S); this.tree(S); this.basket(S); this.fence(S);
    this.kids = KIDS.map(([c, look], i) => { const opt = { pack: false, mouth: null }, k = makeExplorer(c, i + 3, look, opt); Object.assign(k.userData, { i, now: '', y: 0, opt }); k.position.set((i - 2.5) * 1.5, 0, 2); S.add(k); return { k, x: 0, z: 0, ry: 0, how: 'idle', s: 1, show: true }; });
    this.fly = []; this.held = new THREE.Mesh(this.geo, this.bm.warm); this.held.castShadow = true; this.held.visible = false; S.add(this.held);
    this.stump = new THREE.Group(); this.stump.add(mesh(new THREE.CylinderGeometry(0.78, 0.9, 0.5, 28), mat(0x9A6B3E, { roughness: 0.9 }), 0, 0.25, 0), mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.04, 28), mat(0xE8C48C), 0, 0.51, 0)); this.stump.position.set(0, 0, 3.4); S.add(this.stump);
    this.pads = [[-3.1, 0xFFD54A], [3.1, 0x9FCB3B]].map(([x, c]) => { const m = mesh(new THREE.CylinderGeometry(2.1, 2.1, 0.06, 48), mat(c, { roughness: 0.9 }), x, 0.03, 3.6); m.castShadow = false; S.add(m); return m; });
    this.gift = new THREE.Group(); S.add(this.gift); this.cards = []; this.hot = -1; this.makeCards(S);
    this.mat = mesh(new THREE.PlaneGeometry(17, 11), new THREE.MeshStandardMaterial({ roughness: 1, map: paint(1024, 660, (c, w, h) => { c.fillStyle = '#FFF3D2'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(244,190,90,.34)'; for (let x = 0; x < 16; x += 2) c.fillRect(x * 64, 0, 64, h); for (let y = 0; y < 12; y += 2) c.fillRect(0, y * 60, w, 60); c.strokeStyle = '#E9A93A'; c.lineWidth = 14; c.strokeRect(7, 7, w - 14, h - 14); }) }), 0, 0.04, 7.5); this.mat.rotation.x = -Math.PI / 2; this.mat.castShadow = false; S.add(this.mat); this.set('tree');
  }
  skin(c) { return new THREE.MeshStandardMaterial({ color: c, vertexColors: true, roughness: 0.45 }); }
  ground(S) {
    const r = rng(5), t = paint(1024, 1024, (c) => { c.clearRect(0, 0, 1024, 1024); for (let i = 0; i < 5200; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 500, x = 512 + Math.cos(a) * d, y = 512 + Math.sin(a) * d; c.globalAlpha = 0.32 * (1 - d / 510); c.fillStyle = ['#6FA545', '#BEDD80', '#84B653', '#D8E89A'][i % 4]; c.beginPath(); c.ellipse(x, y, 3 + r() * 9, 2 + r() * 4, r() * 3, 0, 6.3); c.fill(); } c.globalAlpha = 1; const g = c.createRadialGradient(512, 512, 10, 512, 512, 62); g.addColorStop(0, '#A9743F'); g.addColorStop(0.7, '#B98650'); g.addColorStop(1, 'rgba(185,134,80,0)'); c.fillStyle = g; c.fillRect(440, 440, 144, 144); });
    const m = mesh(new THREE.PlaneGeometry(44, 44), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 1, depthWrite: false }), 0, 0.005, 0); m.rotation.x = -Math.PI / 2; m.castShadow = false; S.add(m);
    const bl = new Many(S, new THREE.ConeGeometry(0.045, 0.34, 4), mat(0xffffff, { roughness: 1 }), 420, false); for (let i = 0; i < 420; i++) { const a = r() * 6.28, d = 2 + r() * 14, x = Math.cos(a) * d, z = Math.sin(a) * d; bl.set(i, x, z > 5 || (z > 2 && Math.abs(x) < 6) ? -1 : 0.13, z, (r() - 0.5) * 0.5, r() * 3, (r() - 0.5) * 0.5); bl.color(i, [0x79B04B, 0x9CCB5C, 0x68A043][i % 3]); }
    const fl = new Many(S, new THREE.SphereGeometry(0.09, 10, 8), mat(0xffffff), 70, false); for (let i = 0; i < 70; i++) { const a = r() * 6.28, d = 5 + r() * 12, x = Math.cos(a) * d, z = Math.sin(a) * d; fl.set(i, x, z > 1 && Math.abs(x) < 6 && z < 9 ? -1 : 0.2, z, 0, 0, 0, 1, 0.6, 1); fl.color(i, [0xFFF6E0, 0xFFC94A, 0xF58A9B][i % 3]); }
    this.motes = new Many(S, new THREE.SphereGeometry(0.035, 6, 5), new THREE.MeshBasicMaterial({ color: 0xFFF2B8 }), 40, false); this.mr = Array.from({ length: 40 }, () => [r() * 18 - 9, r() * 6 + 0.6, r() * 9 - 3, r() * 6]);
  }
  tree(S) {
    const T = new THREE.Group(); S.add(T); shade(S, 0, 0, 2.6, 0.5);
    const tk = mesh(new THREE.CylinderGeometry(0.34, 0.6, 4.6, 24, 16), new THREE.MeshStandardMaterial({ roughness: 0.85, map: paint(256, 512, (c) => { c.fillStyle = '#B99A55'; c.fillRect(0, 0, 256, 512); for (let i = 0; i < 26; i++) { c.fillStyle = ['#A98745', '#C9AE68', '#9DA656'][i % 3]; c.globalAlpha = 0.5; const y = i * 20; c.beginPath(); c.moveTo(0, y); c.quadraticCurveTo(128, y + 26, 256, y); c.lineTo(256, y + 7); c.quadraticCurveTo(128, y + 34, 0, y + 7); c.fill(); } }) }), 0, 2.3, 0); T.add(tk);
    this.leaves = []; const lm = [0x6FB046, 0x86C255, 0x5C9E45].map((c) => new THREE.MeshStandardMaterial({ color: c, vertexColors: true, side: THREE.DoubleSide, roughness: 0.6 }));
    for (let i = 0; i < 11; i++) { const g = new THREE.Group(), l = new THREE.Mesh(leafGeo(3.5 + (i % 3) * 0.5, 0.62 + (i % 2) * 0.1), lm[i % 3]); l.castShadow = true; g.add(l); g.position.y = 4.5 + (i % 2) * 0.12; g.rotation.y = (i / 11) * Math.PI * 2 + 0.29; l.rotation.z = 0.24 + (i % 3) * 0.2; T.add(g); this.leaves.push([l, l.rotation.z, i * 1.3]); }
    this.bunch = {}; const stem = mat(0x8DA64A, { roughness: 0.8 });
    [['warm', -1.75], ['ask', 0], ['cheer', 1.75]].forEach(([key, x]) => {
      const g = new THREE.Group(); g.position.set(x, 3.35, x ? 0.9 : 1.35); g.userData.key = key;
      const c = new THREE.CatmullRomCurve3([V(-x * 0.85, 1.15, x ? -0.8 : -1.1), V(-x * 0.35, 1.15, -0.35), V(0, 0.75, 0), V(0, -0.35, 0)]); g.add(mesh(new THREE.TubeGeometry(c, 20, 0.075, 8), stem));
      g.fruit = [0, 1].flatMap((row) => Array.from({ length: row ? 6 : 7 }, (_, i) => { const b = new THREE.Mesh(this.geo, this.bm[key]); b.castShadow = true; b.scale.setScalar(row ? 0.9 : 1.05); b.position.y = 0.3 - row * 0.5; b.rotation.y = (i / (row ? 6 : 7)) * Math.PI * 2 + row * 0.5 + 0.3; g.add(b); return b; }));
      T.add(g); this.bunch[key] = g; });
  }
  basket(S) {
    const g = (this.bk = new THREE.Group()); g.position.set(3.1, 0, 1.9); S.add(g); this.bkShade = shade(S, 3.1, 1.9, 1.6, 0.45);
    const t = paint(512, 128, (c) => { c.fillStyle = '#C98F4B'; c.fillRect(0, 0, 512, 128); for (let y = 0; y < 4; y++) for (let x = 0; x < 16; x++) { c.fillStyle = (x + y) % 2 ? '#DDA861' : '#B47A3A'; c.beginPath(); c.roundRect(x * 32 + 2, y * 32 + 3, 28, 26, 8); c.fill(); } });
    g.add(mesh(new THREE.CylinderGeometry(1.02, 0.8, 0.85, 36, 1, true), new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.85 }), 0, 0.43, 0), mesh(new THREE.CylinderGeometry(0.93, 0.9, 0.05, 36), mat(0x8A5A2B), 0, 0.5, 0)); const rim = mesh(new THREE.TorusGeometry(1.02, 0.08, 10, 44), mat(0xB47A3A, { roughness: 0.8 }), 0, 0.86, 0); rim.rotation.x = Math.PI / 2; g.add(rim);
    this.pile = []; this.pileG = new THREE.Group(); g.add(this.pileG);
  }
  fence(S) { const p = new Many(S, new THREE.CapsuleGeometry(0.13, 0.9, 4, 10), mat(0xF3DDB0, { roughness: 0.8 }), 34), b = new Many(S, new THREE.BoxGeometry(1.5, 0.13, 0.08), mat(0xE8CC94, { roughness: 0.8 }), 68); for (let i = 0; i < 34; i++) { const a = Math.PI * (0.98 + (i / 33) * 1.04), x = Math.cos(a) * 14, z = Math.sin(a) * 11 + 1; p.set(i, x, 0.5, z); for (const j of [0, 1]) b.set(i * 2 + j, x, 0.4 + j * 0.38, z, 0, -Math.atan2(Math.cos(a) * 11, -Math.sin(a) * 14), 0); } }

  /** 바구니에 바나나 넣기. from: 나무 송이 이름, color: 다른 색 */
  drop(key = 'warm', color) {
    if (!this.ok) return; const i = this.pile.length, b = new THREE.Mesh(this.mid, color ? (this.bm[color] ||= this.skin(color)) : this.bm[key]); b.castShadow = true; const n = i % 48, ring = n < 10 ? 0 : n < 18 ? 1 : n < 24 ? 2 : n % 3, a = n * 2.4, r = 0.5 - ring * 0.18;
    const to = V(Math.cos(a) * r, 0.92 + ring * 0.17 + Math.floor(n / 24) * 0.2, Math.sin(a) * r), from = this.pileG.worldToLocal((color ? V((Math.random() - 0.5) * 2, 4.8, 1.6) : this.bunch[key].getWorldPosition(V(0, 0, 0))).clone());
    if (i >= 48) { const old = this.pile[i - 48]; if (old) this.pileG.remove(old); } this.pileG.add(b); this.pile.push(b); b.scale.setScalar(0.66); this.fly.push({ b, from, to, t: 0, rx: Math.PI / 2 + (Math.random() - 0.5) * 0.7, rz: a, end: () => { const w = b.getWorldPosition(V(0, 0, 0)); this.fx.burst(w.x, w.y + 0.2, w.z, { n: 12, power: 2.4, size: 0.09 }); } });
  }
  undrop() { const b = this.ok && this.pile.pop(); if (b) { this.fly = this.fly.filter((f) => f.b !== b); this.pileG.remove(b); } }
  empty() { if (!this.ok) return; this.clearCards(); for (const b of this.pile) if (b) this.pileG.remove(b); this.pile = []; this.fly = []; this.gift.clear(); }
  shakeBunch(key) { if (this.ok) this.bunch[key].hit = 1; }
  /** 받은 말 송이: 응원 바나나가 아이 옆에 한 개씩 달려요 */
  give() { if (!this.ok) return; const n = this.gift.children.length; if (n >= 12) return this.fx.burst(this.gift.position.x, 2, 3.6); const b = new THREE.Mesh(this.geo, this.bm.cheer); b.castShadow = true; b.scale.setScalar(0.01); b.position.y = n < 7 ? 0 : -0.32; b.rotation.y = n * 0.9 + (n < 7 ? 0 : 0.4); b.grow = 0; this.gift.add(b); const p = this.gift.position; this.fx.burst(p.x, p.y, p.z, { n: 26, colors: [0x5CCBB6, 0xFFFFFF, 0xFFD23D], power: 3.4 }); this.fx.ring(p.x, p.y - 0.4, p.z + 0.3, 1.5, 0x5CCBB6, { stand: true }); }

  set(mode, o = {}) {
    if (!this.ok) return; const fresh = mode !== this.mode; this.mode = mode; this.o = o; this.holder = undefined; this.held.visible = false; this.fx.stop(); this.side = {}; const tall = this.st.cam.aspect < 1, K = this.kids, put = (i, x, z, ry = 0, how = 'idle', show = true, y = 0) => { Object.assign(K[i], { x, z, ry, how, show }); K[i].k.userData.y = y; K[i].k.userData.opt.mouth = null; K[i].k.userData.now = ''; if (fresh) { K[i].k.position.x = x + (Math.random() - 0.5); K[i].k.position.z = z; } };
    this.stump.visible = mode === 'mime' || mode === 'mood'; this.stump.position.z = mode === 'mood' ? 2.4 : 3.4; this.stump.scale.y = mode === 'mood' ? 2.9 : 1; this.pads.forEach((p, i) => { p.visible = mode === 'side'; p.position.x = (i ? 1 : -1) * (tall ? 1.75 : 3.1); p.scale.setScalar(tall ? 0.76 : 1); }); this.gift.visible = mode === 'gift'; this.mat.visible = mode === 'board'; this.bk.visible = this.bkShade.visible = mode === 'tree' || mode === 'mood' || (mode === 'board' && !tall);
    const bx = mode === 'board' ? 6.9 : mode === 'mood' ? 0 : tall ? 0 : 2.3, bz = mode === 'board' ? 0.5 : mode === 'mood' ? 2.4 : tall ? 2.6 : 2.0; this.bk.position.set(bx, mode === 'mood' ? 1.5 : 0, bz); this.bkShade.position.set(bx, 0.03, bz); this.bk.scale.setScalar(mode === 'mood' ? 1.1 : 1);
    if (mode === 'tree' || mode === 'mood') { const w = tall ? [-1.95, -1.55, 1.6, 2] : [-4.6, -3.2, 5.2, 3.8], z = tall ? [1.4, 2.9, 3, 1.5] : [1.3, 2.3, 1.5, 2.7]; [0, 1, 2, 3].forEach((i) => put(i, mode === 'mood' && !tall ? [-3.9, -2.4, 2.5, 4][i] : w[i], mode === 'mood' && !tall ? [1.6, 2.6, 2.6, 1.6][i] : z[i], -w[i] * 0.09, i === 1 ? 'look' : 'idle')); put(4, tall ? 9 : -5.8, 0.2, 0.5, 'idle', !tall); put(5, tall ? 9 : 6.6, 0.5, -0.5, 'idle', !tall); }
    if (mode === 'board') K.forEach((_, i) => put(i, (i - 2.5) * (tall ? 0.95 : 1.7), 1.0 - Math.abs(i - 2.5) * 0.12, -(i - 2.5) * 0.06, 'idle', !tall || (i > 0 && i < 5)));
    if (mode === 'pass') K.forEach((_, i) => { const a = (i / 6) * Math.PI * 2 + 0.52, r = tall ? 1.75 : 2.7; put(i, Math.sin(a) * r, 3.4 + Math.cos(a) * r * 0.62, Math.sin(a) * -0.45); });
    if (mode === 'side') K.forEach((_, i) => put(i, (i - 2.5) * (tall ? 0.62 : 0.85), 1.7 + (i % 2) * 0.7, 0));
    if (mode === 'mime') { put(0, 0, 3.4, 0, 'idle', true, 0.53); const X = tall ? [-1.45, 1.45, -1.7, 1.7, 0] : [-2.6, 2.6, -3.9, 3.9, 5.2]; [1, 2, 3, 4, 5].forEach((i) => put(i, X[i - 1], i < 3 ? 3.3 : 2.1, -Math.sign(X[i - 1]) * 0.75, 'idle', !(tall && i === 5))); }
    if (mode === 'coach') { K.forEach((_, i) => put(i, 30, 30, 0, 'idle', i === o.kid)); put(o.kid, 0, 4.2, 0.12, 'sad'); this.calmFace(o.kid, 'line'); }
    if (mode === 'gift') { K.forEach((_, i) => put(i, (i - 2.5) * 1.6, 1.6, 0, 'idle', !tall || (i > 0 && i < 5))); put(o.kid ?? 0, tall ? -0.75 : -1, 3.9, 0.15, 'idle'); this.gift.position.set(tall ? 0.7 : 0.85, 1.75, 4.1); this.gift.scale.setScalar(1.1); }
    if (fresh) K.forEach((q) => { q.k.visible = q.show; }); this.view(fresh);
  }
  calmFace(i, mouth) { if (!this.ok) return; const u = this.kids[i].k.userData; u.opt.mouth = mouth; u.now = ''; }
  pose(i, how) { if (this.ok) this.kids[i].how = how; }
  poseAll(how) { if (this.ok) this.kids.forEach((q) => { q.how = how; }); }
  goSide(s) { if (!this.ok) return; const L = this.side, i = [0, 5, 1, 4, 2, 3].find((n) => L[n] === undefined), px = this.pads[s].position.x; if (i === undefined) { const same = Object.keys(L).filter((n) => L[n] === s); same.forEach((n) => { this.kids[n].how = 'cheer'; setTimeout(() => { this.kids[n].how = 'idle'; }, 900); }); } else { const n = Object.values(L).filter((v) => v === s).length; L[i] = s; Object.assign(this.kids[i], { x: px + [0, -1.05, 1.05, -0.6, 0.6, 0][n] * this.pads[0].scale.x, z: 3.6 + [0.4, 0.3, 0.3, -0.8, -0.8, 1.2][n] }); } this.fx.burst(px, 0.6, 3.6, { n: 14, colors: [s ? 0x9FCB3B : 0xFFD54A, 0xffffff], power: 3 }); }
  resetSide() { if (this.ok) this.set('side'); }
  hold(i) { this.holder = i; if (this.ok) { this.held.visible = true; this.pf = this.held.position.clone(); this.ht = 0; this.kids.forEach((q, n) => { q.how = n === i ? 'talk' : 'idle'; }); } }
  party() { if (this.ok) { this.fx.calm = this.calm; if (!this.calm) this.fx.party(this.t, { y: -1, z: 1, w: 14 }); } }
  pop(x = 0, y = 3, z = 4, o) { if (this.ok) this.fx.burst(x, y, z, o); }

  // ---------- 입체 카드: 두께가 있는 바나나 모양. 뒷면(웃는 얼굴)으로 서 있다가 카메라 앞으로 날아와 뒤집혀요 ----------
  makeCards(S) {
    const sh = new THREE.Shape(), X = (x) => (x - 500) / 1000, Y = (y) => (260 - y) / 1000, C = (...a) => sh.bezierCurveTo(...a.map((v, i) => (i % 2 ? Y(v) : X(v)))); sh.moveTo(X(34), Y(150)); C(12, 104, 52, 66, 102, 88); C(300, 172, 640, 176, 862, 74); C(900, 62, 950, 92, 940, 136); C(880, 390, 700, 508, 492, 508); C(270, 508, 96, 350, 34, 150);
    const st = new THREE.Shape(); [[850, 100], [905, 10], [982, 36], [930, 140]].forEach(([x, y], i) => st[i ? 'lineTo' : 'moveTo'](X(x), Y(y))); const ex = (q, d, b) => { const g = new THREE.ExtrudeGeometry(q, { depth: d, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 26 }); g.translate(0, 0, -d / 2); return g; };
    this.cg = { body: ex(sh, 0.034, 0.011), stem: ex(st, 0.03, 0.01), face: new THREE.ShapeGeometry(sh, 26) }; const p = this.cg.face.attributes.position, uv = this.cg.face.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) + 0.5, p.getY(i) / 0.52 + 0.5);
    this.cm = { stem: mat(0x7A5228, { roughness: 0.7 }) }; for (const [k, v] of Object.entries(KINDS)) this.cm[k] = { body: mat(v.edge), back: new THREE.MeshStandardMaterial({ map: paint(1000, 520, (c) => this.peel(c, v, true)), side: THREE.BackSide, roughness: 0.5 }) };
    this.veil = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0x4A3412, transparent: true, opacity: 0, depthWrite: false, fog: false })); this.veil.visible = false; S.add(this.veil);
  }
  peel(c, k, smile) {
    c.fillStyle = k.css; c.fillRect(0, 0, 1000, 520); const g = c.createLinearGradient(0, 90, 0, 510); g.addColorStop(0, 'rgba(255,255,255,.3)'); g.addColorStop(0.4, 'rgba(255,255,255,0)'); g.addColorStop(0.75, 'rgba(120,70,0,0)'); g.addColorStop(1, 'rgba(120,70,0,.2)'); c.fillStyle = g; c.fillRect(0, 0, 1000, 520);
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(115, 124); c.bezierCurveTo(300, 200, 640, 204, 850, 116); c.stroke(); if (!smile) return;
    c.fillStyle = 'rgba(255,255,255,.45)'; for (const [x, y, r] of [[190, 236, 17], [282, 330, 13], [718, 330, 13], [810, 236, 17], [330, 226, 9], [670, 226, 9]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    c.strokeStyle = '#5A3A22'; c.lineWidth = 15; for (const [a, q, y, z] of [[412, 460, 296, 254], [540, 588, 296, 254], [448, 552, 356, 420]]) { c.beginPath(); c.moveTo(a, y); c.quadraticCurveTo((a + q) / 2, z, q, y); c.stroke(); } c.fillStyle = 'rgba(240,112,90,.45)'; for (const x of [386, 614]) { c.beginPath(); c.ellipse(x, 346, 28, 17, 0, 0, 7); c.fill(); }
  }
  front(k, text, sy) {   // sy: 전화기 세로에서는 카드를 위아래로 늘려서, 글자는 늘어나지 않게 미리 눌러 그려요
    return paint(2000, 1040, (c) => { c.save(); c.scale(2, 2); this.peel(c, k); c.translate(500, 322); c.scale(1, 1 / sy); c.fillStyle = '#33200C'; c.textAlign = 'center'; c.textBaseline = 'middle'; let f = 84, L; const room = 262 * sy; for (; f > 40; f -= 3) { c.font = `${f}px Jua, sans-serif`; L = []; for (const w of text.split(' ')) { const l = L.at(-1); if (l !== undefined && c.measureText(l + ' ' + w).width < 640) L[L.length - 1] = l + ' ' + w; else L.push(w); } if (L.length * f * 1.24 + 50 < room && L.every((l) => c.measureText(l).width < 660) && (L.length < 2 || c.measureText(L.at(-1)).width < 540)) break; }
      if (L.length === 2) { const w = text.split(' '); let best = null; for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), m = Math.max(c.measureText(a).width, c.measureText(b).width * 1.22); if (!best || m < best[0]) best = [m, a, b]; } L = best.slice(1); }
      while (f > 40 && L.length > 1 && c.measureText(L.at(-1)).width > 500) c.font = `${(f -= 2)}px Jua, sans-serif`;   // 바나나는 아래가 좁아요
      const h = f * 1.24; L.forEach((l, i) => c.fillText(l, 0, (i - (L.length - 1) / 2) * h + 12)); c.font = '40px Jua, sans-serif'; c.fillText(k.name, 0, -(L.length * h) / 2 - 12); c.restore(); });
  }
  clearCards() { for (const c of this.cards) { this.st.S.remove(c.g); c.dispose?.(); } this.cards = []; this.up = null; this.veil.visible = false; this.hot = -1; }
  deal(list) {
    this.clearCards(); const r = rng(Math.floor(Math.random() * 9999) + 1);
    list.forEach((v, i) => { const m = this.cm[v.k], g = new THREE.Group(), back = new THREE.Mesh(this.cg.face, m.back); back.position.z = -0.0295; g.add(mesh(this.cg.body, m.body), mesh(this.cg.stem, this.cm.stem), back); this.st.S.add(g); this.cards.push({ g, back, i, used: false, o: 0, to: 0, d: -i * 0.055, roll: (r() - 0.5) * 0.16, h: 0 }); });
    this.lay();
  }
  /** 화면 어디에 놓일지부터 정해요. 전체 화면으로 바뀌거나 태블릿을 돌려도 카드가 잘리지 않아요 */
  lay() {
    this.view(); const cam = this.st.cam.clone(), asp = (this.asp = cam.aspect), tall = asp < 1, n = this.cards.length, col = tall ? 3 : 5, row = Math.ceil(n / col); cam.clearViewOffset(); cam.position.copy(this.eye); cam.lookAt(this.at); cam.updateMatrixWorld(); this.fov = cam.fov; const tan = Math.tan((cam.fov * Math.PI) / 360), fwd = cam.getWorldDirection(V(0, 0, 0));
    this.cards.forEach((c, i) => {
      const y = Math.floor(i / col), x = (i % col) - (Math.min(col, n - y * col) - 1) / 2, near = row > 1 ? y / (row - 1) : 0.5, sy = (tall ? 0.4 : 0.365) + near * (tall ? 0.36 : 0.35), hy = 0.72 + (row - 1 - y) * 0.18, d = V(0, 1 - sy * 2, 0.5).unproject(cam).sub(cam.position), at = cam.position.clone().addScaledVector(d, (hy - cam.position.y) / d.y), wide = 2 * tan * at.clone().sub(cam.position).dot(fwd), gap = Math.min((wide * asp * (tall ? 0.93 + near * 0.03 : 0.86 + near * 0.1)) / col, wide * 0.4);
      c.w = Math.min(gap * 0.93, wide * 0.34); c.home = V(x * gap, hy, at.z - Math.abs(x) * 0.08); c.yaw = -x * 0.07;
    });
  }
  /** 글꼴 조각은 글자를 처음 쓸 때 준비돼요. 그림에 쓰기 전에 기다려야 다른 글꼴이 섞이지 않아요 */
  async open(i, k, text) { await document.fonts.load('80px Jua', text + k.name).catch(() => {}); const c = this.cards[i]; if (!c) return; const tall = this.st.cam.aspect < 1, sy = tall ? 1.4 : 1, t = this.front(k, text, sy), f = new THREE.Mesh(this.cg.face, new THREE.MeshBasicMaterial({ map: t, toneMapped: false, fog: false })); f.position.z = 0.0295; c.dispose?.(); c.g.add(f); c.sy = sy; if (k.edge) { c.g.children[0].material = mat(k.edge); } c.dispose = () => { c.g.remove(f); t.dispose(); f.material.dispose(); }; c.to = 1; this.up = c; return new Promise((ok) => { c.end = ok; }); }
  shut(i) { const c = this.cards[i]; c.used = true; c.to = 0; return new Promise((ok) => { c.end = ok; }); }
  moveCards(dt, t) {
    if (!this.cards.length) return; if (this.asp !== this.st.cam.aspect || this.fov !== this.st.cam.fov) this.lay(); const cam = this.st.cam, q = (this.q1 ||= new THREE.Quaternion()), q2 = (this.q2 ||= new THREE.Quaternion()), eu = (this.eu ||= new THREE.Euler()), dir = cam.getWorldDirection(V(0, 0, 0)), up = V(0, 1, 0).applyQuaternion(cam.quaternion), D = 5, vh = 2 * D * Math.tan((cam.fov * Math.PI) / 360), vw = vh * cam.aspect, W = this.canvas.clientWidth, H = this.canvas.clientHeight; let veil = 0;
    for (const c of this.cards) {
      const g = c.g; c.d = Math.min(1, c.d + dt * 1.7); const deal = this.calm ? 1 : ease(clamp(c.d)); if (c.o !== c.to) { c.o = this.calm ? c.to : clamp(c.o + Math.sign(c.to - c.o) * dt * (c.to ? 1.05 : 1.6)); if (c.o === c.to) { const f = c.end; c.end = null; if (!c.to) { c.dispose?.(); c.dispose = null; this.up = null; } else if (!this.calm) this.fx.burst(cam.position.x + dir.x * 6, cam.position.y + dir.y * 6 + 1, cam.position.z + dir.z * 6, { n: 26, power: 3.2, size: 0.08, colors: [0xFFD23D, 0xFFFFFF, 0x5CCBB6] }); f?.(); } }
      const e = ease(c.o); c.h = damp(c.h, this.hot === c.i && !this.up && c.d >= 1 ? 1 : 0, 12, dt); c.f = damp(c.f || 0, c.used ? 1 : 0, 6, dt);
      const bob = this.calm ? 0 : Math.sin(t * 1.6 + c.i * 0.9) * 0.045 * (1 - c.f), home = c.home.clone(); home.y = home.y * (1 - c.f) + 0.12 * c.f + bob + c.h * 0.28; home.z += c.h * 0.2 + c.f * 0.1; if (deal < 1) { home.lerpVectors(V(0, 5.2, 0.8), home, deal); home.y += Math.sin(deal * Math.PI) * 1.2; }
      const s = Math.min(vw * 0.93, vh * (cam.aspect < 1 ? 0.6 : 0.56) * 1.92 / (c.sy || 1)), o = cam.position.clone().addScaledVector(dir, D).addScaledVector(up, vh * 0.015); g.position.lerpVectors(home, o, e); g.position.y += Math.sin(e * Math.PI) * 0.7;
      q.setFromEuler(eu.set(-0.5 - c.f * 1.0 + c.h * 0.12, c.yaw, 0)).slerp(cam.quaternion, e); const sway = this.calm ? 0 : c.o === 1 ? 1 : 0; c.sw = damp(c.sw || 0, sway, 3, dt); q2.setFromEuler(eu.set(Math.sin(t * 1.1) * 0.05 * c.sw, Math.PI * (1 - ease(clamp(e * 1.25 - 0.2))) + Math.sin(t * 0.9) * 0.13 * c.sw + (1 - deal) * 7, c.roll * (1 - e))); g.quaternion.copy(q).multiply(q2);
      const z = c.w + (s - c.w) * e; g.scale.set(z, z * (1 + ((c.sy || 1) - 1) * e), z); g.visible = c.d > 0 || this.calm; g.children[0].castShadow = g.children[1].castShadow = e < 0.4; veil = Math.max(veil, e);
      if (this.place && !this.up) { const b = c.home.clone(); if (c.used) b.y = 0.12; const a = b.project(cam), px = ((a.x + 1) / 2) * W, py = ((1 - a.y) / 2) * H, k = H / (2 * Math.tan((cam.fov * Math.PI) / 360) * cam.position.distanceTo(c.home)); this.place(c.i, Math.round(px), Math.round(py), Math.round(c.w * k * 0.98), Math.round(c.w * 0.5 * k)); }
    }
    this.veil.visible = veil > 0.01; this.veil.material.opacity = veil * 0.62; this.veil.position.copy(cam.position).addScaledVector(dir, D + 1.4); this.veil.quaternion.copy(cam.quaternion); this.veil.scale.set(vw * 2, vh * 2, 1);
  }

  /** 아래(오른쪽) 판이 가린 만큼 비켜서 비춰요 */
  view(now) {
    const st = this.st, a = st.cam.aspect, tall = a < 1, M = { board: [0, 6.6, 13.2, tall ? 1.0 : 1.15], tree: [0, 3.1, 11.6, 2.75], mood: [0, 3.6, 10.6, 2.75], pass: [0, 4.3, 12, 1.5], side: [0, 4.2, 12, 1.35], mime: [0, 2.9, 10.6, 1.75], coach: [0.5, 2.15, 9.4, 1.55], gift: [0, 2.6, 10.8, 1.65] }[this.mode], far = tall ? (this.mode === 'coach' ? 0.92 : this.mode === 'gift' ? 1.05 : 1.12) : 1;
    this.eye = V(M[0], M[1], 3 + (M[2] - 3) * far); this.at = V(0, M[3], this.mode === 'tree' ? 0.5 : this.mode === 'board' ? 4.6 : 3); if (now) st.cameraTo(this.eye, this.at, 0, 1);
  }
  inset({ r = 0, b = 0, t = 0 }) { this.ins = { r, b, t }; }
  step(raw) {
    if (!this.ok || !this.canvas.clientWidth) return; const dt = Math.min(raw, 0.05), t = (this.t += dt), st = this.st, soft = this.calm ? 0.25 : 1; this.fx.calm = this.calm;
    for (const [l, z, p] of this.leaves) l.rotation.z = z + Math.sin(t * 1.1 + p) * 0.045 * soft;
    let n = 0; for (const g of Object.values(this.bunch)) { g.hit = Math.max(0, (g.hit || 0) - dt * 1.3); g.rotation.z = Math.sin(t * 1.3 + n * 2) * 0.05 * soft + Math.sin(t * 17) * 0.17 * g.hit * soft; const want = this.mode === 'tree' ? 1.25 : 1.05; g.scale.setScalar(damp(g.scale.x, want, 9, dt)); n++; }
    this.mr.forEach(([x, y, z, q], i) => this.motes.set(i, x + Math.sin(t * 0.3 + q) * 1.2, y + Math.sin(t * 0.5 + q * 2) * 0.5, z, 0, 0, 0, this.calm ? 0.001 : 1));
    for (const q of this.kids) { const k = q.k, dx = q.x - k.position.x, dz = q.z - k.position.z, d = Math.hypot(dx, dz), near = d < 0.08; k.visible = q.show || (!near && k.visible); if (!near && d < 15) { const v = Math.min(d, 4.6 * dt); k.position.x += (dx / d) * v; k.position.z += (dz / d) * v; k.rotation.y = damp(k.rotation.y, Math.atan2(dx, dz), 12, dt); act(k, t, 'run'); } else { k.position.x = q.x; k.position.z = q.z; k.rotation.y = damp(k.rotation.y, q.ry, 8, dt); act(k, this.calm && q.how === 'cheer' ? 0.3 : t, q.how); } }
    this.fly = this.fly.filter((f) => { f.t += dt * 1.35; const v = clamp(f.t), e = ease(v); f.b.position.lerpVectors(f.from, f.to, e); f.b.position.y += Math.sin(v * Math.PI) * 0.9; f.b.rotation.set(f.rx * e + (1 - e) * v * 5, 0, f.rz * e); if (v >= 1) f.end?.(); return v < 1; });
    for (const b of this.gift.children) if (b.grow < 1) { b.grow = Math.min(1, b.grow + dt * 2.6); const e = b.grow; b.scale.setScalar(Math.max(0.01, e * (1 + Math.sin(e * Math.PI) * 0.4))); } if (this.gift.visible) this.gift.rotation.y = Math.sin(t * 0.7) * 0.3 * soft;
    if (this.held.visible && this.holder !== undefined) { const k = this.kids[this.holder].k, to = V(k.position.x + Math.sin(k.rotation.y) * 0.62, 1.3 + k.position.y * 0.5, k.position.z + 0.66); this.ht += dt; const v = clamp(this.ht / (this.hopTime || 0.3)); this.held.position.lerpVectors(this.pf, to, ease(v)); this.held.position.y += Math.sin(v * Math.PI) * 0.8; this.held.rotation.set(0, 0, 0.9 + v * Math.PI * 2 * soft); }
    this.fx.move(dt, t); const I = this.mode === 'board' ? {} : this.ins || {}, W = this.canvas.clientWidth, H = this.canvas.clientHeight; this.ir = damp(this.ir || 0, I.r || 0, 6, dt); this.ib = damp(this.ib || 0, (I.b || 0) - (I.t || 0), 6, dt);
    const sc = this.mode && I.b ? clamp(1 / Math.max(0.52, 1 - (I.b + (I.t || 0)) / H * 0.75), 1, 1.75) : 1; this.sc = damp(this.sc || 1, sc, 5, dt); const e = this.eye.clone().sub(this.at).multiplyScalar(this.sc).add(this.at); if (!this.calm && this.mode !== 'board') e.x += Math.sin(t * 0.25) * 0.25; st.cameraTo(e, this.at, 3.2, dt);
    st.cam.setViewOffset(W, H, this.ir / 2, this.ib / 2, W, H); if (this.mode === 'board') this.moveCards(dt, t); st.render(raw);
  }
}
