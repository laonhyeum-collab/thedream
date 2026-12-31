// 식탁: 게임이 넘겨준 물건 목록(items)을 입체로 놓고, 바뀐 것만 움직여요. 물건의 모양은 KIND 한 곳에서만 만들어요.
import { THREE, Bits, paint, rbox, mat, mesh, ease } from '../../../hub/3d/stage.js';
import { BoardStage, moveRobot, SEAT, C, M, fuse, lathe } from '../../../hub/3d/boardgame.js';
import { Fx } from '../../../hub/3d/fx.js'; import { Place } from './places.js'; import { boardTop, trim, lum } from './skins.js'; import { dress } from './robots.js'; import { Live } from './live.js'; import { PARK } from './parking.js'; import { MODELS } from './models.js'; import { sight, walk, roll, tidy } from './move.js';
export { SEAT }; const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z);
const geos = new Map(), mats = new Map(), faces = new Map(), keep = (m, k, fn) => { let v = m.get(k); if (!v) m.set(k, (v = fn())); return v; };
const solid = (c, o = {}) => keep(mats, `${c}${JSON.stringify(o)}`, () => mat(c, { roughness: 0.5, ...o }));
const ink = (c) => { const q = C(c); return q.r * 0.3 + q.g * 0.59 + q.b * 0.11 > 0.3 ? '#3A2A1E' : '#FFFFFF'; };

/** 윗면 그림: e 이모지, t 큰 글자, s 작은 글자, tl·br 귀퉁이 글자, p 직접 그리기 */
function face(it, w, d) {
  const key = JSON.stringify([w, d, it.c, it.t, it.s, it.e, it.tl, it.br, it.fg, it.back, it.pips, it.pk, it.big, it.halo]);
  return keep(faces, key, () => { const K = 200 / Math.min(Math.max(w, d), Math.max(1, Math.min(w, d)) * 2.4), W = Math.round(Math.min(640, w * K)), H = Math.round(Math.min(640, d * K));
    const map = paint(W, H, (c) => {
      const fg = it.fg || ink(it.c || '#FFFDF6'), m = Math.min(W, H); c.textAlign = 'center'; c.textBaseline = 'middle';
      if (it.back) { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = m * 0.05; c.beginPath(); c.roundRect(m * 0.09, m * 0.09, W - m * 0.18, H - m * 0.18, m * 0.1); c.stroke(); c.fillStyle = 'rgba(255,255,255,.55)'; for (let y = m * 0.24, j = 0; y < H - m * 0.15; y += m * 0.17, j++) for (let x = m * (j % 2 ? 0.32 : 0.23); x < W - m * 0.15; x += m * 0.18) { c.beginPath(); c.arc(x, y, m * 0.032, 0, 7); c.fill(); } return; }
      if (it.p) it.p(c, W, H);
      const text = (str, x, y, mw, mh, font = 'Jua, sans-serif') => { const L = String(str).split('\n'); let f = mh / L.length / 1.02; const set = () => { c.font = `${f}px ${font}`; }; set(); while (f > 6 && Math.max(...L.map((l) => c.measureText(l).width)) > mw) { f *= 0.93; set(); } L.forEach((l, i) => { const Y = y + (i - (L.length - 1) / 2) * f * 1.08 + f * 0.05; if (it.halo) { c.strokeStyle = 'rgba(255,248,226,.92)'; c.lineWidth = f * 0.2; c.lineJoin = 'round'; c.strokeText(l, x, Y); } c.fillText(l, x, Y); }); };
      c.fillStyle = fg; if (it.pips !== undefined) { const P = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, 1], [-1, 1], [1, -1]], [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]]][it.pips]; for (const [x, y] of P) { c.beginPath(); c.arc(W / 2 + x * m * 0.25, H / 2 + y * m * 0.25, m * 0.1, 0, 7); c.fill(); } }
      const has = (v) => v !== undefined && v !== '', e = has(it.e), t = has(it.t), s = has(it.s), n = e + t + s; const top = has(it.tl) ? m * 0.12 : 0, HH = H - top; let y = top;
      const part = (v, k, em) => { const h = HH * k; text(v, W / 2, y + h / 2, W * 0.9, h * (em ? 0.76 : 0.82), em ? 'sans-serif' : undefined); y += h; };
      if (n === 1) { const big = Math.min(HH * 0.8, W * 0.86); text(e ? it.e : t ? it.t : it.s, W / 2, top + HH / 2, W * 0.88, e ? big * 0.88 : big, e ? 'sans-serif' : undefined); } else if (e && t && s) { part(it.e, 0.48, 1); part(it.t, 0.28); part(it.s, 0.22); } else if (e) { part(it.e, 0.62, 1); part(t ? it.t : it.s, 0.36); } else if (n) { part(it.t, 0.62); part(it.s, 0.34); }
      const f = m * (it.big || 0.2); c.font = `${f}px Jua, sans-serif`; if (has(it.tl)) { c.textAlign = 'left'; c.fillText(it.tl, m * 0.1, m * 0.16); } if (has(it.br)) { c.textAlign = 'right'; c.fillText(it.br, W - m * 0.1, H - m * 0.14); }
    }); return new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); });
}
let pen = '#3A2A1E';   // 판에 바로 쓰는 글자색(판이 어두우면 밝게)
const flat = (w, d) => keep(geos, `f${w},${d}`, () => new THREE.PlaneGeometry(w, d).rotateX(-PI / 2));
const slab = (w, h, d, r) => keep(geos, `s${w},${h},${d},${r}`, () => rbox(w, d, h, r).rotateX(-PI / 2).translate(0, h / 2, 0));
const wants = (it) => ['e', 't', 's', 'tl', 'br', 'p', 'back', 'pips'].some((k) => it[k] !== undefined);
function top(g, it, w, d, y) { if (!wants(it)) return; const o = new THREE.Mesh(flat(w, d), face(it, w, d)); o.position.y = y + 0.006; o.renderOrder = 2; g.add(o); return o; }
const KIND = {
  tile(g, it) { const w = it.w ?? 1, d = it.d ?? 1, h = it.h ?? 0.2; g.add(new THREE.Mesh(slab(w, h, d, it.r ?? Math.min(w, d) * 0.14), solid(it.c || '#FFFDF6'))); top(g, it, w * 0.94, d * 0.94, h); return h; },
  card(g, it) { return KIND.tile(g, { w: 1.3, d: 1.8, h: 0.08, r: 0.14, ...it, c: it.c || (it.back ? '#D9684C' : '#FFFDF6') }); },
  disc(g, it) { const r = (it.w ?? 0.8) / 2, h = it.h ?? 0.22; g.add(new THREE.Mesh(keep(geos, `d${r},${h},${it.n || 40}`, () => { const q = new THREE.LatheGeometry([[0, 0], [r * 0.94, 0], [r, h * 0.2], [r, h * 0.8], [r * 0.92, h], [0, h]].map(([a, b]) => new THREE.Vector2(a, b)), it.n || 40); return it.n ? q.toNonIndexed() : q; }), solid(it.c || '#FFFDF6', it.n ? { flatShading: true } : {}))); top(g, it, r * 1.6, r * 1.6, h); return h; },
  ball(g, it) { const r = (it.w ?? 0.6) / 2; const o = new THREE.Mesh(keep(geos, 'ball', () => new THREE.SphereGeometry(1, 26, 18)), solid(it.c, { roughness: 0.28 })); o.scale.setScalar(r); o.position.y = r; g.add(o); return r * 2; },
  pawn(g, it) { const s = it.w ?? 0.7; const o = new THREE.Mesh(keep(geos, 'pawn', () => new THREE.LatheGeometry([[0, 0], [0.5, 0], [0.54, 0.1], [0.46, 0.2], [0.24, 0.42], [0.2, 0.78], [0.3, 0.84], [0.2, 0.9], [0.34, 1.08], [0.36, 1.26], [0.24, 1.48], [0, 1.56]].map(([a, b]) => new THREE.Vector2(a, b)), 36)), solid(it.c, { roughness: 0.32 })); o.scale.setScalar(s); g.add(o); if (wants(it)) { const h = new THREE.Mesh(flat(s * 1.05, s * 1.05), face({ ...it, c: '#FFFDF6' }, s * 1.05, s * 1.05)), k = new THREE.Mesh(slab(s * 1.1, 0.06, s * 1.1, s * 0.5), solid('#FFFDF6')); k.position.y = s * 1.6; h.position.y = s * 1.6 + 0.07; h.renderOrder = 2; g.add(k, h); } return s * 1.6; },
  die(g, it) { const w = it.w ?? 0.8; g.add(new THREE.Mesh(slab(w, w, w, w * 0.2), solid(it.c || '#FFFDF6', { roughness: 0.35 }))); top(g, it, w * 0.86, w * 0.86, w); return w; },
  house(g, it) { const s = it.w ?? 0.7, a = new THREE.Mesh(keep(geos, 'hb', () => rbox(1, 0.7, 0.9, 0.06).translate(0, 0.35, 0)), solid(it.roof || '#FFF3DC')), b = new THREE.Mesh(keep(geos, 'hr', () => new THREE.ConeGeometry(0.86, 0.6, 4).rotateY(PI / 4).translate(0, 1, 0)), solid(it.c)); a.scale.setScalar(s); b.scale.setScalar(s); g.add(a, b); return s * 1.3; },
  /** 칸 여러 개로 된 조각: cells [[x,z]…], u 칸 크기 */
  poly(g, it) { const u = it.u ?? 1, h = it.h ?? 0.3, geo = keep(geos, `p${u},${h},${it.hex || 0},${JSON.stringify(it.cells)}`, () => { const has = new Set(it.cells.map(String)), L = []; for (const [x, z] of it.cells) { if (it.hex) L.push([new THREE.CylinderGeometry(u * 0.56, u * 0.56, h, 6), '#ffffff', M(u * (x + z / 2), h / 2, u * z * 0.866)]); else { L.push([rbox(u * 0.95, u * 0.95, h, u * 0.16).rotateX(-PI / 2), '#ffffff', M(x * u, h / 2, z * u)]); if (has.has(`${x + 1},${z}`)) L.push([new THREE.BoxGeometry(u * 0.5, h * 0.8, u * 0.68), '#ffffff', M((x + 0.5) * u, h * 0.42, z * u)]); if (has.has(`${x},${z + 1}`)) L.push([new THREE.BoxGeometry(u * 0.68, h * 0.8, u * 0.5), '#ffffff', M(x * u, h * 0.42, (z + 0.5) * u)]); } } return fuse(L); }); g.add(new THREE.Mesh(geo, solid(it.c))); return h; },
  /** 바닥에 쓴 글자 */
  text(g, it) { const w = it.w ?? 2, d = it.d ?? 0.6; top(g, { ...it, fg: (it.fg || '#3A2A1E') !== '#3A2A1E' ? it.fg : (it.y || 0) > 0.05 ? '#3A2A1E' : pen, c: it.c }, w, d, 0.01); return 0.02; },
  ring(g, it) { const r = (it.w ?? 1) / 2, o = new THREE.Mesh(keep(geos, `r${r}`, () => new THREE.TorusGeometry(r, 0.07, 10, 40).rotateX(PI / 2)), solid(it.c || '#FFC93C')); o.position.y = 0.08; g.add(o); return 0.12; },
  dot(g, it) { const r = (it.w ?? 0.36) / 2; g.add(new THREE.Mesh(keep(geos, `o${r}`, () => new THREE.CylinderGeometry(r, r, 0.08, 24).translate(0, 0.04, 0)), solid(it.c || '#FFC93C', { emissive: '#FFB000', emissiveIntensity: 0.25 }))); return 0.1; },
};
Object.assign(KIND, PARK, MODELS);
const size = (it) => { if (it.k === 'poly') { const u = it.u ?? 1; let a = 99, b = -99, c = 99, d = -99; for (const [x, z] of it.cells) { const X = it.hex ? x + z / 2 : x, Z = it.hex ? z * 0.866 : z; a = Math.min(a, X - 0.5); b = Math.max(b, X + 0.5); c = Math.min(c, Z - 0.5); d = Math.max(d, Z + 0.5); } return [a * u, b * u, c * u, d * u]; } const w = it.w ?? { card: 1.3, disc: 0.8, ball: 0.6, pawn: 0.7, die: 0.8, house: 0.7, text: 2, dot: 0.36 }[it.k] ?? 1, d = it.d ?? { card: 1.8, text: 0.6, tile: 1 }[it.k || 'tile'] ?? w, q = Math.abs(Math.sin(it.ry || 0)) > 0.7; const W = (q ? d : w) / 2, D = (q ? w : d) / 2; return [-W, W, -D, D]; };

export class Table extends BoardStage {
  constructor(canvas, o = {}) {
    super(canvas, { ...o, room: null }); this.st.S.environmentIntensity = 0.32; this.st.sun.shadow.radius = 3; this.place = new Place(this.st); this.fx = new Fx(this.st.S); this.calm = false; this.jolt = 0; this.pitch = 1.12; this.sway = false; this.map = new Map(); this.items = []; this.top = new THREE.Group(); this.st.S.add(this.top); this.bots = []; this.box = null; this.base = [0, 0]; this.live = new Live(this);
  }
  /** 새 판: 장소와 로봇 수 */
  open(id, robots) { tidy(this); this.cam = null; this.drag = [0, 0]; this.over = false; this.pitch = 1.12; this.camYaw = 0; this.camAt = [0, 0, 0]; this.camNear = 14; this.camPace = 5; this.place.set(id); this.live.set(id); const look = this.place.p; pen = lum(look.t[0]) < 0.3 ? '#FFF6E2' : '#3A2A1E'; this.clear(); this.fx.stop(); for (const b of this.bots) this.st.S.remove(b); this.bots = Array.from({ length: robots }, (_, i) => { const [hat, c, c2] = look.bots[i] || [look.bots[0][0], SEAT[i + 1], look.bots[0][2]], b = dress(hat, c, c2, SEAT[i + 1]); b.traverse((o) => { if (o.isMesh) o.castShadow = true; }); this.st.S.add(b); return b; }); this.box = null; this.cur = null; }
  clear() { for (const e of this.map.values()) this.st.S.remove(e.g); this.map.clear(); this.items = []; }
  /** 물건 목록으로 다시 놓기 */
  show(items, cam) {
    this.cam = cam || null; this.lag = 0; this.items = items; const seen = new Set(); let n = 0;
    for (const it of items) {
      seen.add(it.id); const y = (it.y || 0) + (it.on && !it.roll ? 0.35 : 0), look = JSON.stringify([it.k, it.w, it.d, it.h, it.c, it.t, it.s, it.e, it.tl, it.br, it.fg, it.back, it.pips, it.pk, it.cells, it.u, it.r, it.n, it.hex, it.roof, it.big, it.roll && it.on, it.q, it.glow, it.cr, it.low, it.v, it.gem, it.want, it.hot, it.turn, it.wait, it.halo, it.gate, it.w0, it.tilt, it.max, it.cr !== undefined && it.on]); let e = this.map.get(it.id);
      if (!e) { e = { g: new THREE.Group(), x: it.x, y, z: it.z, ry: it.ry || 0 }; if (it.path?.length && !this.still) { [e.x, e.z] = [it.path[0][0], it.path[0][2] + 0.001]; } this.st.S.add(e.g); this.map.set(it.id, e); e.it = it; e.g.position.set(e.x, y, e.z); e.g.rotation.y = e.ry; if (this.box && !this.still && !it.now && !it.path?.length) { const g = e.g; g.scale.setScalar(0.01); this.tween(0.28, (v) => g.scale.setScalar(Math.max(0.01, 1 + 1.7 * (v - 1) ** 3 + 0.7 * (v - 1) ** 2)), null, Math.min(0.25, n++ * 0.012)); } }
      if (e.look !== look) { const old = e.look; e.look = look; e.g.clear(); e.h = KIND[it.k || 'tile'](e.g, it, top); e.g.children.forEach((o) => { if (o.renderOrder !== 2) o.castShadow = true; o.receiveShadow = true; }); if (old) { const g = e.g; this.tween(0.25, (v) => { g.scale.y = 1; g.scale.x = g.scale.z = 1 + Math.sin(v * PI) * 0.1; }, () => g.scale.setScalar(1)); } }
      if (e.x !== it.x || e.z !== it.z || e.y !== y || e.ry !== (it.ry || 0)) { if (it.roll) { Object.assign(e, { x: it.x, y, z: it.z, ry: it.ry || 0 }); this.live.drive(e, { ...it, y }); e.it = it; continue; } if (it.path?.length && !this.still) { this.lag = Math.max(this.lag, walk(this, e, it, y)); e.it = it; continue; } const a = [e.g.position.x, e.g.position.y, e.g.position.z, e.g.rotation.y], far = Math.hypot(it.x - a[0], it.z - a[2]), id = (e.run = (e.run || 0) + 1), hop = far > 0.05 && !it.glide ? Math.min(1.6, 0.25 + far * 0.22) : 0; const turn = Math.atan2(Math.sin((it.ry || 0) - a[3]), Math.cos((it.ry || 0) - a[3])); Object.assign(e, { x: it.x, y, z: it.z, ry: it.ry || 0 }); this.tween(it.glide || (hop ? 0.3 + Math.min(0.25, far * 0.03) : 0.16), (v) => { if (e.run !== id) return; const k = ease(v); e.g.position.set(a[0] + (it.x - a[0]) * k, a[1] + (y - a[1]) * k + Math.sin(k * PI) * hop, a[2] + (it.z - a[2]) * k); e.g.rotation.y = a[3] + (it.glide ? turn : (it.ry || 0) - a[3]) * k; }, () => { if (e.run === id) { e.g.rotation.y = it.ry || 0; if (hop && it.puff) this.live.land(it.x, y, it.z, it.puff); } }); }
      e.it = it;
    }
    for (const [id, e] of this.map) if (!seen.has(id)) { this.map.delete(id); const g = e.g, s = g.scale.x; this.tween(0.18, (v) => g.scale.setScalar(Math.max(0.01, s * (1 - v))), () => this.st.S.remove(g)); }
    if (this.cam) this.free(); else this.bound(items);
  }
  /** 네모 판 없이 장면 속에 놓기: 로봇 자리는 게임이 정해요 */
  free() { const s = this.cam.see, X = s.map((p) => p[0]), Z = s.map((p) => p[2]); this.box = [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)]; this.mid = [(this.box[0] + this.box[1]) / 2, (this.box[2] + this.box[3]) / 2]; this.st.S.remove(this.top); if (!this.live.on) this.place.fit(this.box[0] - 2, this.box[1] + 2, this.box[2] - 4, this.box[3] + 2); this.bots.forEach((o, i) => { const q = this.cam.bots?.[i]; o.visible = !!q; if (q) { o.position.set(q[0], q[1], q[2]); o.rotation.y = q[3] || 0; o.scale.setScalar(q[4] || 0.6); } }); }
  /** 주사위 던지기 */
  throw(d, done) { roll(this, d, KIND.cube, done); }
  bound(items) {
    let [a, b, c, d] = this.box || [99, -99, 99, -99]; for (const it of items) { if (it.free) continue; const [p, q, r, s] = size(it); a = Math.min(a, it.x + p); b = Math.max(b, it.x + q); c = Math.min(c, it.z + r); d = Math.max(d, it.z + s); } if (!items.length) return; const old = this.box; if (old && [a, b, c, d].every((v, i) => Math.abs(v - old[i]) < 0.02)) return; this.box = [a, b, c, d];
    const p = this.place.p, w = b - a + 1, h = d - c + 1, x = (a + b) / 2, z = (c + d) / 2; this.st.S.remove(this.top); this.top.traverse((o) => { if (o.isMesh && (o.userData.geo || o.parent === this.top)) { o.geometry.dispose(); if (o.userData.own) { o.material.map?.dispose(); o.material.dispose(); } } }); this.top = new THREE.Group();
    const q = 0.7, t = mesh(rbox(w, h, 0.5, q), solid(p.t[0], { roughness: 0.6 }), x, -0.27, z), e = mesh(rbox(w + 0.5, h + 0.5, 0.5, 0.9), solid(p.t[1]), x, -0.6, z); t.rotation.x = e.rotation.x = -PI / 2;
    const skin = mesh(new THREE.PlaneGeometry(w - 0.3, h - 0.3).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ map: boardTop(p.b, w - 0.3, h - 0.3, p.t[0], p.t[1], this.place.seedNo), transparent: true, roughness: 0.65, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }), x, -0.014, z); skin.castShadow = false; skin.renderOrder = 1; skin.userData.own = 1; this.top.add(skin);
    const geo = trim(p.trim, w, h, q, p.tc); if (geo) { const o = mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }), x, 0, z); o.userData.own = 1; this.top.add(o); }
    this.top.add(t, e); this.st.S.add(this.top);
    this.place.fit(a - 0.8, b + 0.8, c - (this.bots.length ? 2.4 : 0.6), d + 0.8); const n = this.bots.length, gap = Math.min(4.4, Math.max(2.3, (b - a) / Math.max(n, 1))), s = Math.min(0.72, 0.42 + (b - a) * 0.03); this.bots.forEach((o, i) => { o.position.set(x + (i - (n - 1) / 2) * gap, -0.7, c - 1.5); o.scale.setScalar(s); }); this.mid = [x, z]; this.st.aim(x, z);
  }
  pts() { if (!this.box) return []; if (this.cam) return sight(this); const [a, b, c, d] = this.box, [x, z] = this.mid, L = [...this.items.filter((i) => i.free === 'see').map((i) => [i.x + 2, 0, i.z]), [a - 0.8, 0, d + 0.95], [b + 0.8, 0, d + 0.95], [a - 0.8, 0, c - 0.7], [b + 0.8, 0, c - 0.7]]; for (const o of this.bots) L.push([o.position.x, 4.7 * o.scale.x - 0.7, c - 1.5], [o.position.x - 1, 0, c - 1.5], [o.position.x + 1, 0, c - 1.5]); return L.map(([X, y, Z]) => [X - 0 * x, y, Z - 0 * z]); }
  /** 화면에서 물건이 차지하는 네모 [왼, 위, 너비, 높이] */
  rect(id) { const e = this.map.get(id); if (!e) return null; const [a, b, c, d] = size(e.it), h = e.y + (e.h || 0.1); let l = 1e9, t = 1e9, r = -1e9, q = -1e9; for (const [x, z] of [[a, c], [b, c], [a, d], [b, d]]) for (const y of [e.y, h]) { const [X, Y] = this.at(e.x + x, y, e.z + z); l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); q = Math.max(q, Y); } return [l, t, r - l, q - t]; }
  /** 별이 퍼지는 곳: 물건 이름 또는 자리 번호 */
  pop(at, kind = 'good') { const e = this.map.get(at), b = typeof at === 'number' ? this.bots[at - 1] : null, [x, y, z] = e ? [e.x, e.y + 0.4, e.z] : b ? [b.position.x, 1.8, b.position.z] : [this.mid?.[0] || 0, 0.6, this.mid?.[1] || 0]; if (kind === 'bad') { this.fx.burst(x, y, z, { n: 8, colors: [0xA98F78, 0xD9C6AE], power: 2.4, size: 0.12 }); if (!this.calm) this.jolt = 0.16; if (b) b.userData.sad = 1.4; return; } this.fx.burst(x, y, z, { n: 22, colors: [0xFFC21F, 0xF28A3A, 0xE0573F, 0x2FA37C], power: 4.2, size: 0.17 }); if (!this.calm) this.fx.ring(x, 0.45, z, 1.7, '#F2A93B'); if (b) b.userData.joy = 1.3; }
  party() { this.fx.party(this.t, { x: this.mid?.[0] || 0, y: -1.5, z: this.mid?.[1] || 0, w: 20 }); this.bots.forEach((b) => { b.userData.joy = 3; }); this.boom = 0; }
  step(dt, t) {
    this.place.move(t, this.calm); this.live.step(dt, t); this.fx.calm = this.calm; this.fx.move(dt, t); this.bots.forEach((b, i) => moveRobot(b, t, dt, i, this.turn === i + 1)); this.jolt = Math.max(0, this.jolt - dt);
    this.st.canvas.style.transform = this.jolt ? `translate(${(Math.sin(t * 90) * this.jolt * 16).toFixed(1)}px, ${(Math.cos(t * 77) * this.jolt * 10).toFixed(1)}px)` : '';
    if (this.fx.on && !this.calm && (this.boom -= dt) <= 0 && this.box) { this.boom = 0.7; const [a, b, c, d] = this.box, x = a + Math.random() * (b - a), z = c + Math.random() * (d - c); this.fx.burst(x, 3.4, z, { n: 32, colors: [0xFFC21F, 0xE0573F, 0x2FA37C, 0xF28A3A], power: 6.5, size: 0.19, life: 1.3 }); this.fx.ring(x, 3.4, z, 2.4, '#F2A93B', { stand: true }); }
    
  }
}
void Bits; void lathe;
