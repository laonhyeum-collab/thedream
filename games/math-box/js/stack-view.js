// 상자 쌓기 그림: 과일 담기와 같은 과일 가게. 상자 · 둥근 기둥 · 공 모양 물건을 탑으로 쌓아요
import { FruitView } from './fruit-view.js';
import { THREE, V, rbox, mat, mesh, paint, tag } from './world.js';
const AT = V(-2.75, 0.16, -0.5), up = (m, h) => { m.position.y = h / 2; return m; };
const skin = (w, h, f) => { const t = paint(w, h, f); t.colorSpace = THREE.SRGBColorSpace; return t; };
export class StackView extends FruitView {
  start(kind, total) { super.start(kind, total); this.pitch = 0.5; }
  spot(i) { const p = super.spot(i); if (this.find) { p.y = 1.35; return p; } return V([0.6, 3, 5.2][i], i ? 0 : 0.3, [-3, -4.4, -5.6][i]); }
  /** 물건 하나. 바닥이 0 이고 높이는 userData.h */
  ware({ s, i }) {
    const g = new THREE.Group(), add = (...m) => g.add(...m), cyl = (r, h, m, y = h / 2) => mesh(new THREE.CylinderGeometry(r, r, h, 40), m, 0, y, 0); let h;
    if (s === 'box') {
      if (i === 0) { h = 1.02; add(up(mesh(rbox(1.3, h, 1.15, 0.05), mat(0xE0573F, { roughness: 0.55 })), h)); const r = mat(0xFFE08A, { roughness: 0.4 }); add(up(mesh(new THREE.BoxGeometry(0.22, h + 0.02, 1.17), r), h), up(mesh(new THREE.BoxGeometry(1.32, h + 0.02, 0.22), r), h)); }
      else if (i === 1) { h = 0.8; const face = skin(256, 160, (c) => { c.fillStyle = '#FFC94A'; c.fillRect(0, 0, 256, 160); c.fillStyle = '#FFF6E0'; c.fillRect(0, 104, 256, 56); for (const [x, y] of [[84, 58], [168, 66]]) { c.fillStyle = '#C98544'; c.beginPath(); c.arc(x, y, 36, 0, 7); c.fill(); c.fillStyle = '#5E3520'; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(x + Math.cos(k * 2.3) * 20, y + Math.sin(k * 2.3) * 20, 5, 0, 7); c.fill(); } } c.fillStyle = '#7A3A20'; c.font = '34px Jua, sans-serif'; c.textAlign = 'center'; c.fillText('과자', 128, 144); }); add(up(mesh(rbox(1.42, h, 1, 0.04), mat(0xFFC94A, { roughness: 0.6 })), h)); const p = mesh(new THREE.PlaneGeometry(1.3, h - 0.08), mat(0xffffff, { map: face, roughness: 0.6 }), 0, h / 2, 0.506); p.castShadow = false; add(p); }
      else { h = 0.95; const a = mat(0xD9A466, { roughness: 0.75 }), d = mat(0xB9824A, { roughness: 0.8 }); add(up(mesh(new THREE.BoxGeometry(1.16, h - 0.02, 1.06), d), h)); for (let k = 0; k < 3; k++) { const y = 0.16 + k * 0.315; add(mesh(rbox(1.24, 0.27, 1.14, 0.03), a, 0, y, 0)); } add(mesh(rbox(1.24, 0.06, 1.14, 0.02), a, 0, h - 0.03, 0)); for (const x of [-0.52, 0.52]) add(up(mesh(rbox(0.16, h, 1.2, 0.03), a, x), h)); }
    } else if (s === 'can') {
      const tin = mat(0xDADFDC, { roughness: 0.3, metalness: 0.35 });
      if (i === 0) { h = 1.02; const m = skin(512, 160, (c) => { c.fillStyle = '#F7A25B'; c.fillRect(0, 0, 512, 160); c.fillStyle = '#FFF6E0'; c.fillRect(0, 118, 512, 14); for (let k = 0; k < 4; k++) { c.fillStyle = '#FFE1A8'; c.beginPath(); c.arc(64 + k * 128, 62, 40, 0, 7); c.fill(); c.fillStyle = '#E8743A'; c.beginPath(); c.arc(64 + k * 128, 66, 25, 0, 7); c.fill(); c.fillStyle = '#4E9A57'; c.beginPath(); c.ellipse(74 + k * 128, 38, 14, 6, -0.5, 0, 7); c.fill(); } }); add(cyl(0.56, h, tin), cyl(0.575, h - 0.16, mat(0xffffff, { map: m, roughness: 0.5 }), h / 2)); }
      else if (i === 1) { h = 0.9; add(cyl(0.54, h - 0.2, mat(0xC8324A, { roughness: 0.2 }), (h - 0.2) / 2), cyl(0.548, 0.3, mat(0xFFF6E0, { roughness: 0.7 }), 0.34), cyl(0.58, 0.22, mat(0xFFFBF2, { roughness: 0.4 }), h - 0.11)); }
      else { h = 1.12; add(cyl(0.45, h, tin), cyl(0.47, h - 0.18, mat(0x3FA46A, { roughness: 0.35 }), h / 2), cyl(0.474, 0.26, mat(0xFFF6E0, { roughness: 0.5 }), h / 2)); }
    } else {
      const R = 0.58; h = R * 2; const m = skin(512, 256, (c) => {
        if (i === 0) { c.fillStyle = '#4FA24A'; c.fillRect(0, 0, 512, 256); c.strokeStyle = '#1F5E2E'; c.lineWidth = 18; for (let k = 0; k < 8; k++) { c.beginPath(); for (let y = 0; y <= 256; y += 16) c.lineTo(32 + k * 64 + Math.sin(y / 14 + k) * 9, y); c.stroke(); } }
        else if (i === 1) { c.fillStyle = '#CFDf9A'; c.fillRect(0, 0, 512, 256); c.strokeStyle = '#F4F2D4'; c.lineWidth = 4; for (let k = -4; k < 22; k++) { c.beginPath(); c.moveTo(k * 26, 0); c.lineTo(k * 26 + 110, 256); c.moveTo(k * 26 + 110, 0); c.lineTo(k * 26, 256); c.stroke(); } }
        else ['#E0573F', '#FFF6E0', '#F7B731', '#FFF6E0', '#4E9A57', '#FFF6E0'].forEach((q, k) => { c.fillStyle = q; c.fillRect((k * 512) / 6, 0, 512 / 6 + 1, 256); });
      }); const b = mesh(new THREE.SphereGeometry(R, 36, 26), mat(0xffffff, { map: m, roughness: 0.45 }), 0, R, 0); b.rotation.z = 0.35; add(b); g.userData.ball = b;
      if (i < 2) { const st = mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.16, 8), this.stem, 0, R, 0); b.add(st); st.position.set(0, R + 0.05, 0); }
    }
    g.userData.h = h; g.userData.s = s; return g;
  }
  stack(o) {
    this.clean(); this.tags = []; this.find = o.mode === 'find'; this.on2 = []; const big = this.find ? 1.35 : 1;
    if (this.find) this.work.add(mesh(rbox(9.4, 1.15, 2.3, 0.08), this.wood, 0, 0.575, -0.75)); else { const base = mesh(rbox(1.9, 0.16, 1.6, 0.05), mat(0xB9824A, { roughness: 0.8 }), AT.x, 0.08, AT.z); this.work.add(base); }
    this.ws = o.items.map((w, k) => { const g = this.ware(w), u = g.userData; u.k = k; u.home = this.find ? V((k % 3 - 1) * 3, k < 3 ? 1.15 : 0, k < 3 ? -0.65 : 2.5) : V((k - 2.5) * 1.6, 0, 3.1); g.scale.setScalar(big); g.position.copy(u.home); g.rotation.y = u.ry = w.s === 'box' ? [0.3, -0.25, 0.2][w.i] : 0; this.work.add(this.pop(g, k * 0.05)); this.hit.push(g); return g; });
  }
  /** 고른 물건은 콩콩 뛰고 별 고리가 둘러요 */
  choose(L) { this.ws.forEach((g, k) => { const on = L.includes(k); if (on && !g.userData.ring) { const r = (g.userData.ring = mesh(new THREE.TorusGeometry(0.92, 0.07, 10, 40), mat(0xFFB52E, { roughness: 0.4 }), 0, 0.04, 0)); r.rotation.x = Math.PI / 2; g.add(r); } if (g.userData.ring) g.userData.ring.visible = on; g.userData.y = g.userData.home.y; if (!on) g.position.y = g.userData.y; }); this.part.hop = L.map((k) => this.ws[k]); }
  top(L) { return L.reduce((y, k) => y + this.ws[k].userData.h, AT.y); }
  /** L 차례로 쌓고, 빠진 것은 제자리로 */
  tower(L) {
    this.untag();
    this.ws.forEach((g, k) => { const at = L.indexOf(k), u = g.userData, was = u.at ?? -1; if (at === was) return; u.at = at; const y = at < 0 ? 0 : this.top(L.slice(0, at)), to = at < 0 ? u.home : V(AT.x + (at % 2 ? 0.05 : -0.05), y, AT.z), r = g.rotation.y, q = at < 0 ? u.ry : u.ry * 0.25; this.fly(g, to, 0.42, 0, at < 0 ? 0.8 : 1.4, at < 0 ? null : () => { if (u.at !== at) return; this.fx.burst(to.x, 2.6 + y + 0.05, to.z + 0.6, { n: 8, colors: [0xFFE9B0, 0xffffff], power: 1.6, up: 0.8, size: 0.12, life: 0.4 }); this.tween(0.16, (v) => { g.scale.y = 1 - Math.sin(v * Math.PI) * 0.1; }); }); this.tween(0.42, (v) => { g.rotation.y = r + (q - r) * v; }); });
  }
  /** 공은 꼭대기에서 흔들흔들하다가 굴러떨어져 제자리로 */
  rollOff(L, k, done) {
    const g = this.ws[k], b = g.userData.ball, y = this.top(L), home = g.userData.home, z0 = b.rotation.z; this.untag();
    this.fly(g, V(AT.x, y, AT.z), 0.42, 0, 1.3, () => this.tween(0.5, (v) => { const w = Math.sin(v * Math.PI * 3) * 0.12 * (1 + v); g.position.x = AT.x + w; b.rotation.z = z0 - w * 2; }, () => {
      const edge = V(AT.x + 1.25, 0, AT.z + 0.9);
      this.tween(0.5, (v) => { g.position.set(AT.x + 1.25 * v, y * (1 - v * v), AT.z + 0.9 * v); b.rotation.z = z0 - v * 3; }, () => this.tween(0.6, (v) => { g.position.lerpVectors(edge, home, v); g.position.y = Math.abs(Math.sin(v * Math.PI * 2)) * 0.3 * (1 - v); b.rotation.z = z0 - 3 - v * 3.28; }, () => { b.rotation.z = z0; g.position.copy(home); done(); }));
    }));
  }
  /** 1층, 2층… 짚으며 세기. bad 층은 빨간 표 */
  floors(L, bad, tick, done) {
    this.untag(); L.forEach((k, i) => { const y = this.top(L.slice(0, i)) + this.ws[k].userData.h / 2; let on = false; this.tween(0.3, (v) => { if (!on) { on = true; tick(); const t = tag(`${i + 1}층`, i === bad ? '#E0573F' : '#FFD23D', i === bad ? '#ffffff' : '#4A2418', 0.62); t.position.set(AT.x - 1.35, y, AT.z + 0.6); t.material.depthTest = false; t.renderOrder = 6; this.work.add(t); this.tags.push(t); } this.ws[k].scale.setScalar(1 + Math.sin(v * Math.PI) * 0.07); }, null, 0.3 + i * 0.32); }); this.tween(0.1, () => {}, done, 0.6 + L.length * 0.32);
  }
  /** 찾은 모양의 성질을 보여 줘요: 상자·둥근 기둥은 쌓이고, 공은 굴러가요 */
  showOff(o, L, done) {
    this.choose([]); this.part.hop = []; const s = 1.1, G = L.map((k) => this.ws[k]); this.ws.forEach((g, k) => { if (!L.includes(k)) this.tween(0.3, (v) => { g.scale.setScalar(Math.max(0.001, 1.35 * (1 - v))); }); });
    if (o.want === 'ball') { G.forEach((g, i) => { const p = g.position.clone(), q = V((i - (G.length - 1) / 2) * 2.2, 0, 1.6), b = g.userData.ball, z = b.rotation.z; this.tween(0.45, (v) => { g.position.lerpVectors(p, q, v); }, () => this.tween(1.3, (v) => { const x = Math.sin(v * Math.PI * 2) * 1.3; g.position.x = q.x + x; b.rotation.z = z - x / 0.58; }, i ? null : done)); }); return; }
    let y = 0; G.forEach((g, i) => { const to = V(0, y, 1.2), k = g.scale.x; y += g.userData.h * s; this.fly(g, to, 0.45, 0.25 + i * 0.35, 1.2); this.tween(0.45, (v) => { g.scale.setScalar(k + (s - k) * v); g.rotation.y *= 1 - v; }, null, 0.25 + i * 0.35); }); this.tween(0.1, () => {}, done, 1 + G.length * 0.35);
  }
}
