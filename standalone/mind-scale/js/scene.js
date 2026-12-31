// 그림만: 젤리 스튜디오와 양팔저울. 무엇을 올릴지는 app.js 가 알려 줘요
import { THREE, Stage, mat, mesh, paint, rbox, damp, clamp, ease, hasWebGL } from '../../../hub/3d/stage.js';
import { Fx } from '../../../hub/3d/fx.js';
import { jelly, drop } from './jelly.js';
import { FEELS } from './cards.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), H = 3.35, ARM = 3.05, ROPE = 1.74, C = { say: ['#FFFDF6', 0xE8402E], do: ['#C9E58B', 0x5E9434], mine: ['#FFE08A', 0xB98212] };
const SIDE = [[-4.95, -0.2], [4.95, -0.2], [-6.15, 0.1], [6.15, 0.1], [-5.5, -1.7], [5.5, -1.7]], FRONT = [-2.5, 2.5, -1.5, 1.5, -3.5, 3.5].map((x) => [x, 1.7]);
export class Scale {
  constructor(canvas) {
    this.ok = hasWebGL(); this.canvas = canvas; this.calm = false; if (!this.ok) return;
    const st = (this.st = new Stage(canvas, { top: '#FFC53A', bottom: '#FFC53A', fog: null, sun: [-6, 12, 9], area: 10, fov: 28, hemi: 1.5, sunPower: 2, floor: 0xFFD98A })), S = (this.S = st.S); st.sun.shadow.radius = 5;
    S.background = new THREE.Color('#FFC53A'); this.bg = new THREE.Color('#FFC53A');
    const e = new THREE.Scene(); e.background = new THREE.Color(0xFFE9C4); for (const [x, y, z, w, h] of [[-6, 6, 5, 5, 6], [6, 7, 3, 3, 5], [0, 9, -2, 10, 3]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 5, 5), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); } S.environment = new THREE.PMREMGenerator(st.R).fromScene(e, 0.03).texture; S.environmentIntensity = 0.55;
    const fl = mesh(new THREE.PlaneGeometry(90, 60), new THREE.ShadowMaterial({ color: 0x7A3E00, opacity: 0.24 })); fl.rotation.x = -Math.PI / 2; fl.castShadow = false; S.add(fl);
    // 물체 밑 그늘: 화질이 낮아져 그림자가 꺼져도 떠 보이지 않아요
    const sh = paint(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 6, 64, 64, 64); g.addColorStop(0, 'rgba(110,52,0,.5)'); g.addColorStop(1, 'rgba(110,52,0,0)'); c.clearRect(0, 0, 128, 128); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }); this.shade = (o, w, d) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: sh, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.012; o.add(m); return m; }; this.shade(S, 2.9, 2.1);
    const iv = new THREE.MeshPhysicalMaterial({ color: 0xFFF7E6, roughness: 0.3, clearcoat: 0.8 }), rd = new THREE.MeshPhysicalMaterial({ color: 0xE8402E, roughness: 0.2, clearcoat: 1 }), dome = mesh(new THREE.SphereGeometry(0.85, 48, 24, 0, 6.3, 0, Math.PI / 2), iv); dome.scale.y = 0.6;
    this.beam = new THREE.Group(); this.beam.position.y = H; const bar = mesh(new THREE.CylinderGeometry(0.08, 0.08, ARM * 2, 14), iv); bar.rotation.z = Math.PI / 2; this.beam.add(bar, mesh(new THREE.SphereGeometry(0.27, 32, 24), rd)); S.add(dome, mesh(new THREE.CylinderGeometry(0.085, 0.085, H - 0.3, 16), iv, 0, H / 2 + 0.15, 0), this.beam);
    this.pans = [-1, 1].map((q) => { const g = new THREE.Group(), up = V(0, 1, 0); g.add(mesh(new THREE.SphereGeometry(0.15, 24, 18), rd), mesh(new THREE.CylinderGeometry(1.3, 1.22, 0.13, 56), iv, 0, -ROPE, 0)); for (const a of [0.12, Math.PI - 0.12, -Math.PI / 2]) { const b = V(Math.cos(a) * 1.14, -ROPE, Math.sin(a) * 1.14), k = mesh(new THREE.CylinderGeometry(0.018, 0.018, b.length(), 8), iv); k.position.copy(b).multiplyScalar(0.5); k.quaternion.setFromUnitVectors(up, b.clone().normalize()); g.add(k); } g.load = new THREE.Group(); g.load.position.y = -ROPE + 0.07; g.add(g.load); g.q = q; S.add(g); return g; });
    this.fx = new Fx(S); this.t = 0; this.a = this.av = this.goal = 0; this.kept = []; this.cards = []; this.box = { l: 0, r: 0, t: 0, b: 0 }; this.dist = 16; this.ox = this.oy = 0; this.parade(true);
  }
  tint(c) { if (this.ok) this.bg.set(c); }
  parade(on) { if (!this.ok) return; for (const k of this.show || []) { this.S.remove(k.g); drop(k.g); } this.show = on ? ['sad', 'angry', 'joy', 'shy', 'tense', 'unfair'].map((key, i) => { const g = jelly(key); this.S.add(g); this.shade(g, 2.6, 1.9); return { g, i }; }) : []; }
  /** 감정이 위에서 떨어져요. 쿵 하고 닿으면 약속이 끝나요 */
  land(key) { if (!this.ok) return Promise.resolve(); this.take(); const g = jelly(key); this.me = { g, y: this.calm ? 0.4 : 4.6, v: 0, sq: 0, sv: 0, s: 0.8, to: 0.8, up: !!FEELS[key].up, on: false }; this.pans[0].load.add(g); g.position.y = this.me.y; return new Promise((ok) => { this.me.end = ok; }); }
  take() { if (this.me) { this.me.g.parent?.remove(this.me.g); drop(this.me.g); this.me.end?.(); this.me = null; } }
  weigh(goal, n) { if (!this.ok) return; this.goal = goal; if (this.me) this.me.to = 0.66 + n * 0.11; }
  async card(text, kind, lift, goal) {
    if (!this.ok) return; await document.fonts.load('80px Jua', text).catch(() => {}); const [css, edge] = C[kind], w = 1.56, h = 0.98, g = new THREE.Group(), n = this.cards.length;
    const map = paint(840, 528, (c) => { c.fillStyle = css; c.fillRect(0, 0, 840, 528); c.fillStyle = '#33200C'; c.textAlign = 'center'; c.textBaseline = 'middle'; let f = 128, L; for (; f > 58; f -= 4) { c.font = `${f}px Jua`; L = []; for (const q of text.split(' ')) { const l = L.at(-1); if (l !== undefined && c.measureText(`${l} ${q}`).width < 740) L[L.length - 1] = `${l} ${q}`; else L.push(q); } if (L.length * f * 1.2 < 440 && L.every((l) => c.measureText(l).width < 760)) break; } L.forEach((l, i) => c.fillText(l, 420, 268 + (i - (L.length - 1) / 2) * f * 1.2)); });
    g.add(mesh(rbox(w, h, 0.1, 0.09), mat(edge, { roughness: 0.35 }))); const f = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.93, h * 0.9), new THREE.MeshBasicMaterial({ map, toneMapped: false })); f.position.z = 0.062; g.add(f);
    if (lift) for (const q of [-1, 1]) { const b = mesh(new THREE.SphereGeometry(0.26, 24, 18), new THREE.MeshPhysicalMaterial({ color: q < 0 ? 0xE8402E : 0xFFC21F, roughness: 0.2, clearcoat: 1 }), q * 0.62, 1.02, -0.12); b.scale.y = 1.18; const s = mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.42, 6), mat(0xFFF7E6), q * 0.62, 0.6, -0.12); b.userData.air = s.userData.air = true; g.add(b, s); }
    const c = { g, t: 0, goal, n }; this.cards.push(c); this.float(); this.pans[1].load.add(g); c.from = this.pans[1].load.worldToLocal(V(0, -1.2, 6)); return new Promise((ok) => { c.end = ok; });
  }
  /** 풍선은 맨 위 카드에만 */
  float() { this.cards.forEach((c, i) => c.g.traverse((o) => { if (o.userData.air) o.visible = i === this.cards.length - 1; })); }
  /** 감정 얼굴 사진(뒤집은 카드와 마지막 화면에 써요) */
  photo(key, happy = false) {
    const id = key + happy; this.pics ||= {}; if (this.pics[id]) return this.pics[id]; const R = this.st.R, n = 320, g = jelly(key, happy), s = new THREE.Scene(), c = new THREE.PerspectiveCamera(26, 1, 0.1, 50), rt = new THREE.WebGLRenderTarget(n, n, { samples: 4 }), px = new Uint8Array(n * n * 4), a = R.getClearAlpha();
    s.environment = this.S.environment; s.environmentIntensity = 0.55; s.add(g, new THREE.HemisphereLight(0xffffff, 0xFFD98A, 1.5)); const d = new THREE.DirectionalLight(0xffffff, 2); d.position.set(-6, 12, 9); s.add(d); rt.texture.colorSpace = THREE.SRGBColorSpace; c.position.set(0, 1.5, 6.1); c.lookAt(0, 0.98, 0);
    R.setRenderTarget(rt); R.setClearAlpha(0); R.clear(); R.render(s, c); R.readRenderTargetPixels(rt, 0, 0, n, n, px); R.setRenderTarget(null); R.setClearAlpha(a); rt.dispose(); drop(g);
    const k = document.createElement('canvas'); k.width = k.height = n; const x = k.getContext('2d'), im = x.createImageData(n, n); for (let y = 0; y < n; y++) im.data.set(px.subarray((n - 1 - y) * n * 4, (n - y) * n * 4), y * n * 4); x.putImageData(im, 0, 0); return (this.pics[id] = k.toDataURL());
  }
  uncard(goal) { if (!this.ok) return; const c = this.cards.pop(); if (c) { c.g.parent.remove(c.g); drop(c.g); c.end?.(); this.float(); } this.goal = goal; }
  clearCards() { for (const c of this.cards || []) { c.g.parent?.remove(c.g); drop(c.g); } this.cards = []; }
  happy() { if (!this.me) return; const o = this.me.g, g = jelly(o.userData.key, true); g.position.copy(o.position); g.scale.copy(o.scale); o.parent.add(g); o.parent.remove(o); drop(o); this.me.g = g; this.me.sv = 7; this.me.glad = true; const p = g.getWorldPosition(V(0, 0, 0)); this.fx.burst(p.x, p.y + 0.9, p.z + 0.8, { n: 40, power: 4.4, colors: [0xFFFFFF, 0xE8402E, 0xFFE08A, 0x7DBB4C] }); this.fx.ring(p.x, p.y + 0.8, p.z + 0.9, 2.1, 0xFFFFFF, { stand: true }); }
  /** 웃게 된 마음이 저울에서 내려와 구경해요 */
  keep() { if (!this.ok) return; if (this.me) { const { g } = this.me; this.S.attach(g); this.shade(g, 2.6, 1.9); this.kept.push({ g, i: this.kept.length, t: 0, from: g.position.clone(), s0: g.scale.x }); this.me = null; } this.clearCards(); this.goal = 0; }
  finale(on) { this.end = on; if (on && this.ok) { this.fx.party(this.t, { x: 0, y: -1, z: -2, w: 16 }); setTimeout(() => this.fx.stop(), 7000); } }
  reset() { if (!this.ok) return; this.take(); this.clearCards(); for (const k of this.kept) { this.S.remove(k.g); drop(k.g); } this.kept = []; this.goal = 0; this.end = false; this.fx.stop(); }
  frame(b) { this.box = b; }
  step(raw) {
    if (!this.ok || !this.canvas.clientWidth) return; const dt = Math.min(raw, 0.04), t = (this.t += dt), st = this.st, calm = this.calm, W = this.canvas.clientWidth, HH = this.canvas.clientHeight; this.fx.calm = calm;
    this.S.background.lerp(this.bg, 1 - Math.exp(-3.5 * dt));
    // 저울: 용수철처럼 출렁이다 멈춰요
    this.av += ((this.goal - this.a) * (calm ? 40 : 26) - this.av * (calm ? 12 : 3.1)) * dt; this.a += this.av * dt; this.a = clamp(this.a, -0.3, 0.3); this.beam.rotation.z = this.a;
    for (const p of this.pans) { p.position.set(Math.cos(this.a) * p.q * ARM, H + Math.sin(this.a) * p.q * ARM, 0); p.rotation.z = calm ? 0 : clamp(-this.av * 0.1 * p.q, -0.12, 0.12); }
    const m = this.me; if (m) {
      if (!m.on) { m.v -= 17 * dt; m.y += m.v * dt; if (m.y <= 0) { m.y = 0; m.on = true; m.sv = -9; this.av += (m.up ? -0.9 : 1.5) * (calm ? 0 : 1); this.goal = m.up ? -0.09 : 0.09; const p = m.g.getWorldPosition(V(0, 0, 0)); this.fx.ring(p.x, p.y + 0.1, p.z, 2.2, 0xFFFFFF); this.fx.burst(p.x, p.y + 0.2, p.z + 0.5, { n: 16, power: 3, colors: [0xFFFFFF, 0xFFE9B0] }); if (!calm) st.shake = 0.12; const f = m.end; m.end = null; f?.(); } }
      m.sv += (-m.sq * 190 - m.sv * 9) * dt; m.sq = clamp(m.sq + m.sv * dt, -0.34, 0.34); if (calm) m.sq = 0; m.s = damp(m.s, m.to, 5, dt); const br = calm ? 0 : Math.sin(t * (m.glad ? 6 : 2.4)) * (m.glad ? 0.035 : 0.014), q = m.sq + br; m.g.scale.set(m.s * (1 - q * 0.55), m.s * (1 + q), m.s * (1 - q * 0.55)); m.g.position.y = m.y + (m.glad && !calm ? Math.abs(Math.sin(t * 5)) * 0.12 : 0) + (m.up && m.on && !calm ? 0.1 + Math.sin(t * 2.2) * 0.07 : 0); m.g.rotation.y = 0.14 + (calm ? 0 : Math.sin(t * 0.9) * 0.1); this.wave(m.g, t, m.glad);
    }
    const n = this.cards.length; for (const c of this.cards) { const on = c.t < 1; c.t = Math.min(1, c.t + dt * (calm ? 4 : 1.55)); const e = ease(c.t), k = [1.18, 0.96, 0.8][n - 1] || 0.7, to = V((c.n % 2 ? 0.07 : -0.05) * (n > 1), (0.5 + c.n * 1.0) * k + 0.03, 0.62); c.y = c.y === undefined || on ? to.y : damp(c.y, to.y, 9, dt); to.y = c.y; c.g.position.lerpVectors(c.from, to, e); c.g.position.y += Math.sin(e * Math.PI) * 1.5; c.g.rotation.set(-0.08, (1 - e) * (calm ? 0 : 6.28), n > 1 ? (c.n % 2 ? -0.05 : 0.03) : 0); c.k = c.k === undefined || on ? k : damp(c.k, k, 9, dt); c.g.scale.setScalar(c.k * (0.5 + e * 0.5)); if (on && c.t >= 1) { this.goal = c.goal; if (!calm) this.av += c.goal === this.a ? 0 : Math.sign(c.goal - this.a) * 0.35; const p = c.g.getWorldPosition(V(0, 0, 0)); this.fx.burst(p.x, p.y, p.z + 0.4, { n: 14, power: 2.6 }); const f = c.end; c.end = null; f?.(); } }
    // 자리: 남은 곳이 넓으면 양옆, 좁으면 앞줄
    const fw = Math.max(80, W - this.box.l - this.box.r), fh = Math.max(80, HH - this.box.t - this.box.b), wide = fw / fh > 2.05, slots = wide ? SIDE : FRONT, need = this.end || this.show.length ? [wide ? 12.6 : 11, 5.9] : [wide ? 13.8 : 8.9, wide ? 4.9 : 5.5];
    for (const k of this.kept) { k.t = Math.min(1, k.t + dt * 1.5); const [x, z] = this.end ? [(k.i - (this.kept.length - 1) / 2) * 1.62, 1.9] : slots[k.i % 6], s = this.end ? 0.74 : wide ? 0.52 : 0.42, e = ease(k.t), g = k.g, to = V(x, 0, z); if (k.t < 1) { g.position.lerpVectors(k.from, to, e); g.position.y += Math.sin(e * Math.PI) * 1.7; } else { g.position.x = damp(g.position.x, x, 5, dt); g.position.z = damp(g.position.z, z, 5, dt); g.position.y = calm ? 0 : Math.abs(Math.sin(t * (this.end ? 5 : 3) + k.i)) * (this.end ? 0.34 : 0.07); } k.s = damp(k.s ?? k.s0, s, 5, dt); const q = calm ? 0 : Math.sin(t * 5 + k.i) * 0.03; g.scale.set(k.s * (1 - q), k.s * (1 + q), k.s * (1 - q)); g.rotation.y = damp(g.rotation.y, -x * 0.06, 4, dt); this.wave(g, t + k.i, true); }
    for (const k of this.show) { const q = calm ? 0 : Math.sin(t * 2.6 + k.i * 1.3) * 0.035; k.g.position.set((k.i - 2.5) * 1.62, calm ? 0 : Math.max(0, Math.sin(t * 2.6 + k.i * 1.3)) * 0.12, 1.9); k.g.scale.set(0.72 * (1 - q), 0.72 * (1 + q), 0.72 * (1 - q)); k.g.rotation.y = -(k.i - 2.5) * 0.07; this.wave(k.g, t + k.i, false); }
    this.fx.move(dt, t); const tan = Math.tan((st.cam.fov * Math.PI) / 360), asp = W / HH, D = Math.max(need[1] / (2 * tan * (fh / HH)), need[0] / (2 * tan * asp * (fw / W))), k = this.dist0 ? 4 : 99; this.dist0 = 1; this.dist = damp(this.dist, D, k, dt); this.ox = damp(this.ox, (this.box.r - this.box.l) / 2, k, dt); this.oy = damp(this.oy, (this.box.b - this.box.t) / 2, k, dt);
    const cy = this.end || this.show.length ? 1.55 : 1.85; st.cameraTo(V(0, cy + this.dist * 0.085, this.dist), V(0, cy, 0), 0, dt); st.cam.setViewOffset(W, HH, this.ox, this.oy, W, HH); st.render(raw);
  }
  wave(g, t, glad) { if (this.calm) return; for (const [a, z, q] of g.userData.arms || []) a.rotation.z = z + Math.sin(t * (glad ? 9 : 2.5)) * (glad ? 0.35 : 0.08) * q; const tr = g.userData.tear; if (tr) { tr.y0 ??= tr.position.y; const v = (t * 0.45) % 1; tr.position.y = tr.y0 - v * v * 0.35; tr.scale.setScalar(v < 0.85 ? 0.7 + v * 0.4 : Math.max(0.01, (1 - v) * 6)); } }
}
