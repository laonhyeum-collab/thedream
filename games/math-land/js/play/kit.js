// 단원 놀이가 같이 쓰는 틀: 무대, 물음, 다섯 문제 진행, 틀렸을 때 도움, 대왕과 말랑이, 결과
// 놀이마다 만들 것: build() 무대 · set(q) 문제 놓기 · press(k) 단추 · tick(dt, t) 움직임 · cam / tall 카메라
// 움직이는 동안(act)에는 물음이 바뀌지 않고, 물음을 읽는 동안에는 아무것도 재촉하지 않아요
import { T, add, grp, box, canvas, friend3d } from '../../../../hub/3d/toy.js';
import { Fx } from '../../../../hub/3d/fx.js';
import { Arena } from '../../../../hub/3d/arena.js';
import { Look, grain } from '../look.js';
import { COL } from '../tone.js';
import { dusk, makeKing } from '../chase/world.js';
import { slide } from '../chase/music.js';
import { ASKS } from '../path/units.js';
import { mission, stars, MAKE } from './problems4.js';
import { MAKE6 } from './problems6.js';
import { MAKE1 } from './problems1.js';
import { MAKE2 } from './problems2.js';
import { MAKE3 } from './problems3.js';
import { MAKE5 } from './problems5.js';
import { MAKE1B } from './problems1b.js';
import { MAKE2B } from './problems2b.js';
import { MAKE3B } from './problems3b.js';
import { MAKE4B } from './problems4b.js';
import { MAKE5B } from './problems5b.js';
import { MAKE6B } from './problems6b.js';
const SETS = { ...MAKE1, ...MAKE2, ...MAKE3, ...MAKE, ...MAKE5, ...MAKE6, ...MAKE1B, ...MAKE2B, ...MAKE3B, ...MAKE4B, ...MAKE5B, ...MAKE6B };
import * as snd from '../sound.js';
export const el = (t, k, s = '') => Object.assign(document.createElement(t), { className: k, textContent: s }), ease = (a, b, k) => a + (b - a) * k, smooth = (t) => t * t * (3 - 2 * t), GLOW = { n: 30, power: 9, up: 8, size: 0.3, colors: [0xFFD23D, 0xFFFFFF, 0x4FC788, 0xF98F3F] };
/** {3/4}는 위아래로 쌓은 분수로 보여 줘요 */
export const rich = (e, s) => { e.replaceChildren(...s.split(/(\{\d+\/\d+\})/).filter(Boolean).map((v) => { const m = v.match(/^\{(\d+)\/(\d+)\}$/); if (!m) return v; const f = el('span', 'fr'); f.setAttribute('role', 'img'); f.setAttribute('aria-label', `${m[2]}분의 ${m[1]}`); f.append(el('i', '', m[1]), el('i', '', m[2])); return f; })); return e; };
export class Play {
  constructor(R, root, ar, { who, item, done, quit, rand }) {
    Object.assign(this, { R, root, ar, who, item, done, quit, time: 0, quality: 0, live: true, jobs: [], i: -1, first: 0, state: 'wait', shake: 0, fn: 0, set1: mission(item.unit.id, item.s, rand, SETS) }); this.S = new T.Scene(); this.cam = new T.PerspectiveCamera(40, 1, 0.5, 700); this.look = new Look(R, this.S, this.cam, { bloom: 0.18 }); this.fx = new Fx(this.S, { stars: 200, dots: 200 }); this.at = new T.Vector3(); this.eye = new T.Vector3(); this.v = new T.Vector3(); this.ray = new T.Raycaster(); this.sq = 0;
    const h = (this.hud = el('section', 'play hold')); h.setAttribute('aria-label', item.unit.game); h.innerHTML = '<div class="pl-pips" role="img"></div><button type="button" class="mid pl-quit">길로 가기</button><div class="pl-ask" aria-live="polite"><small></small><b></b><p></p><div class="pl-pic"></div><em hidden></em></div><div class="pl-foot"></div><section class="pl-end" hidden><div class="card"><h2></h2><p class="ch-stars"></p><p class="pl-note"></p><div class="row"></div></div></section>'; root.append(h); const q = (s) => h.querySelector(s); Object.assign(this, { askEl: q('.pl-ask'), foot: q('.pl-foot'), pipEl: q('.pl-pips'), pic: q('.pl-pic'), tipEl: q('.pl-ask em'), end: q('.pl-end') }); q('.pl-ask small').textContent = `${item.unit.game} · ${item.s + 1}단계 ${item.unit.stages[item.s]}`; for (let i = 0; i < ASKS; i++) this.pipEl.append(el('i', '')); q('.pl-quit').onclick = () => { snd.tap(); this.quit(); }; this.onkey = (e) => { if (e.target instanceof HTMLButtonElement && ['Enter', 'Space'].includes(e.code)) return; const k = this.code?.(e); if (k && (this.state === 'ask' || this.state === 'dash')) { e.preventDefault(); this.press(k); } }; addEventListener('keydown', this.onkey);
  }
  // ---------- 무대 ----------
  async load() {
    const { S, R, item } = this, D = (this.D = dusk(R, S)); S.fog.near = 130; const wood = canvas(1024, 1024, (x) => { for (let i = 0; i < 6; i++) { x.fillStyle = ['#7A4830', '#6D3F29', '#865137'][i % 3]; x.fillRect(i * 171, 0, 171, 1024); x.fillStyle = 'rgba(40,18,8,.6)'; x.fillRect(i * 171, 0, 3, 1024); } for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(${i % 3 ? '46,20,8' : '220,160,110'},${0.04 + (i % 7) * 0.014})`; x.fillRect((i * 97) % 1024, (i * 251) % 800, 2, 90 + (i * 37) % 180); } }); wood.wrapS = wood.wrapT = T.RepeatWrapping; wood.repeat.set(6, 6);
    const f = (this.floor = new T.Mesh(new T.PlaneGeometry(300, 300).rotateX(-Math.PI / 2), grain(new T.MeshStandardMaterial({ map: wood, roughness: 0.85 }), { bump: 0.02, tint: 0.06, mirror: this.look.mirror, gloss: 0.4, ground: 0.001 }))); f.receiveShadow = true; S.add(f); this.look.hide = [f]; if (!this.long) { const m = new T.Mesh(new T.CylinderGeometry(25, 25.6, 0.5, 80), new T.MeshStandardMaterial({ color: item.unit.tone, roughness: 0.85 })); m.receiveShadow = true; m.scale.z = 0.66; m.position.y = -0.2; S.add(m); }
    this.g = grp(S); this.box = grp(S); this.me = await friend3d(this.who); this.box.add(this.me); const k = makeKing(S); this.K = k.K; this.kp = k.kp; this.kx = { x: 0, y: 0, z: 0, s: 0.5 }; if (!this.long) for (const [x, z, t] of [[-27, -16, 0], [29, -19, 1]]) { let y = 0; for (let i = 0; i < 4 + t; i++) { add(this.g, box(12, 2.6, 9, 0.3), COL[(i * 2 + t) % 6], x + (i % 2), y + 1.3, z); add(this.g, box(11.4, 1.7, 9.1, 0.1), '#FFF6E2', x + (i % 2) + 0.2, y + 1.3, z); y += 2.6; } } this.build(); this.set(this.set1[0]); this.paint(this.set1[0]); this.snap = true; D.back.position.set(0, -22, -210);
  }
  async start() { if (!(await this.ar.count({ beep: (g) => snd.pop(g ? 12 : 0) })) || !this.live) return; this.next(); }
  // ---------- 진행 ----------
  next() { this.i++; if (this.i >= ASKS) return this.win(); const q = (this.q = this.set1[this.i]); this.tries = 0; if (this.i) { this.set(q); this.paint(q); } this.ready(); snd.pop(7); }
  ready() { this.state = 'ask'; this.hud.classList.remove('hold'); this.onready?.(); }
  act() { this.state = 'act'; this.hud.classList.add('hold'); }
  paint(q) { const a = this.askEl; rich(a.querySelector('b'), q.ask); const p = a.querySelector('p'); rich(p, q.sub || ''); p.hidden = !q.sub; this.tip(''); this.pic.replaceChildren(); this.draw?.(q); a.classList.toggle('pic', !!q.pic); this.pips(); a.classList.remove('go'); void a.offsetWidth; a.classList.add('go'); }
  tip(s) { rich(this.tipEl, s); this.tipEl.hidden = !s; this.askEl.classList.toggle('tipped', !!s); }
  pips() { const n = Math.max(0, this.i); [...this.pipEl.children].forEach((e, k) => { e.className = k < n ? 'on' : k === n ? 'now' : ''; }); this.pipEl.setAttribute('aria-label', `${ASKS}문제 가운데 ${n}개 풀었어요`); }
  /** 맞혔을 때: 진행 칸을 채우고 대왕이 깜짝 놀라요 */
  right(x, y, z) { if (!this.tries) this.first++; snd.good(); this.tip(''); this.fx.burst(x, y, z, GLOW); this.fx.ring(x, y, z, 7, '#FFF3B8', { stand: true, life: 0.45 }); this.cheer = 1.8; this.scare = 1.8; this.pipEl.children[this.i].className = 'on'; this.askEl.classList.add('ok'); setTimeout(() => this.askEl.classList.remove('ok'), 900); }
  /** 틀렸을 때: 처음엔 생각할 거리, 두 번째부터는 거의 다 알려 줘요. 몇 번이든 다시 해요 */
  wrong(s = '') { this.tries++; snd.soft(); this.laugh = 1.4; this.tip((s ? s + ' ' : '') + this.q.help[Math.min(1, this.tries - 1)]); this.askEl.classList.remove('no'); void this.askEl.offsetWidth; this.askEl.classList.add('no'); }
  async win() {
    this.state = 'over'; this.hud.classList.add('hold', 'over'); const n = stars(this.first), K = this.kx, x = K.x, y = K.y, s = K.s; snd.great(); this.scare = this.cheer = 99; this.ar.shout('미션 성공!', '#FFE07A'); this.fx.party(this.time, { x: this.at.x, y: this.at.y - 8, z: this.at.z - 2, w: 26 }); this.kspin = 1; await this.run(1.9, (k) => { K.x = x + k * 16; K.y = y + Math.sin(k * Math.PI) * 9; K.s = s * (1 - k * 0.5); }); this.K.visible = false; const E = this.end; E.querySelector('h2').textContent = `${this.item.s + 1}단계를 깼어요!`; E.querySelector('.ch-stars').replaceChildren(...[1, 2, 3].map((i) => el('i', i <= n ? 'on' : '', '★'))); E.querySelector('.ch-stars').setAttribute('aria-label', `별 ${n}개`); E.querySelector('.pl-note').textContent = this.first === ASKS ? '다섯 문제를 모두 한 번에 맞혔어요!' : `한 번에 맞힌 문제 ${this.first}개. 다시 하면 별을 더 모을 수 있어요`; const b = el('button', 'big', '길 그리러 가기'); b.type = 'button'; b.onclick = () => { b.disabled = true; snd.tap(); this.done(n); }; E.querySelector('.row').replaceChildren(b); E.hidden = false; b.focus({ preventScroll: true });
  }
  // ---------- 단추 ----------
  /** [{ k, t 글, go 주황 단추, hold 누르고 있으면 되풀이, label }] */
  keys(list) { const w = el('div', 'pl-keys'); for (const q of list) { if (q.cut) { w.append(el('i', 'cut')); continue; } const b = el('button', q.go ? 'go' : '', q.t); b.type = 'button'; if (q.label) b.setAttribute('aria-label', q.label); const f = () => { if (this.state === 'ask' || q.any) this.press(q.k); }; if (q.hold) { let t = 0; const stop = () => { clearInterval(t); t = 0; }; b.addEventListener('pointerdown', (e) => { e.preventDefault(); stop(); f(); t = setTimeout(() => { t = setInterval(() => (this.live ? f() : stop()), 110); }, 330); }); for (const s of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(s, stop); b.addEventListener('click', (e) => { if (!e.detail) f(); }); b.addEventListener('contextmenu', (e) => e.preventDefault()); } else b.onclick = f; b.dataset.k = q.k; w.append(b); } this.foot.replaceChildren(w); return w; }
  /** 더하고 빼는 손잡이: [{ k, name, get() }]. −는 k-, +는 k+ 로 눌려요 */
  dials(list, go) { const w = el('div', `pl-keys pl-dials d${list.length}`); this.dialList = list.map((d) => { const q = el('div', 'dial'), t = el('span'); for (const s of ['-', '+']) { const b = el('button', '', s === '-' ? '−' : '+'); b.type = 'button'; b.dataset.k = d.k + s; b.setAttribute('aria-label', `${d.name} ${s === '-' ? '줄이기' : '늘리기'}`); this.holdKey(b, () => this.state === 'ask' && this.press(d.k + s)); q.append(b); if (s === '-') q.append(t); } w.append(q); return { ...d, t, q }; }); const g = el('button', 'go', go); g.type = 'button'; g.dataset.k = 'go'; g.onclick = () => this.state === 'ask' && this.press('go'); w.append(g); this.foot.replaceChildren(w); this.dialShow(); }
  dialShow() { for (const d of this.dialList) { rich(d.t, d.get()); const off = !!d.off?.(); d.q.classList.toggle('off', off); d.q.querySelectorAll('button').forEach((b) => { b.disabled = off; }); } }
  holdKey(b, f) { let t = 0; const stop = () => { clearInterval(t); clearTimeout(t); t = 0; }; b.addEventListener('pointerdown', (e) => { e.preventDefault(); stop(); f(); t = setTimeout(() => { t = setInterval(() => (this.live ? f() : stop()), 130); }, 380); }); for (const s of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(s, stop); b.addEventListener('click', (e) => { if (!e.detail) f(); }); b.addEventListener('contextmenu', (e) => e.preventDefault()); }
  // ---------- 움직임 ----------
  run(sec, f) { return new Promise((r) => this.jobs.push({ t: 0, sec, f, r })); }
  /** 말랑이가 통통 뛰어요 */
  async hop(x, y, z, h = 3, sec = 0.42, { spin = 0, tune = 0 } = {}) { const b = this.box.position, a = b.clone(); this.sq = 1; slide(300 + tune * 40, 620 + tune * 60, 0.13, 'sine', 0.07); this.face(x - a.x, z - a.z); await this.run(sec, (k) => { b.set(ease(a.x, x, k), ease(a.y, y, k) + Math.sin(k * Math.PI) * h, ease(a.z, z, k)); this.air = Math.sin(k * Math.PI); this.me.rotation.x = spin ? -k * 6.283 * spin : 0; }); this.me.rotation.x = 0; this.air = 0; this.sq = -1; this.fx.burst(x, y + 0.2, z, { n: 5, power: 3, up: 2, size: 0.2, life: 0.4, g: 5, colors: [0xFFF6DC, 0xFFE9B0] }); }
  face(x, z) { if (Math.abs(x) + Math.abs(z) > 0.2) this.ry = Math.atan2(x, z); }
  size(w, h, q) { this.cam.aspect = w / h; if (innerHeight < 561 && innerWidth > innerHeight) Arena.aim(this.cam, innerWidth, innerHeight, { l: innerWidth * 0.3, r: this.side || 0, t: 40, b: this.side ? 0 : 56 }); else this.cam.clearViewOffset(); this.cam.updateProjectionMatrix(); this.quality = q; this.look.size(Math.round(w), Math.round(h)); this.look.shiny = q < 1; this.snap = true; if (this.box) { this.seats(); this.layout?.(); } }
  get narrow() { return this.cam.aspect < 0.85; }
  /** 화면의 점을 무대의 한 높이·한 깊이로 옮겨요 */
  hit(e, list) { this.ray.setFromCamera(new T.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), this.cam); return this.ray.intersectObjects(list, true)[0]; }
  plane(e, z = 0) { this.ray.setFromCamera(new T.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), this.cam); const o = this.ray.ray, k = (z - o.origin.z) / o.direction.z; return [o.origin.x + o.direction.x * k, o.origin.y + o.direction.y * k]; }
  frame(dt) {
    const t = (this.time += dt), calm = this.ar.calm, K = this.K, n = this.kx; this.fx.calm = calm; for (const j of [...this.jobs]) { j.t += dt; const k = Math.min(1, j.t / j.sec); j.f(k); if (k === 1) { this.jobs.splice(this.jobs.indexOf(j), 1); j.r(); } } this.tick(dt, t);
    this.cheer = Math.max(0, (this.cheer || 0) - dt); this.scare = Math.max(0, (this.scare || 0) - dt); this.laugh = Math.max(0, (this.laugh || 0) - dt); this.sq = ease(this.sq, 0, 1 - Math.exp(-8 * dt)); const air = this.air || 0, bob = calm || air ? 0 : Math.abs(Math.sin(t * (this.cheer ? 9 : 2.6))) * (this.cheer ? 0.18 : 0.05), q = this.sq * 0.18 + air * 0.08; this.me.position.y = bob; this.me.scale.set(1 - q * 0.5, 1 + q, 1 - q * 0.5); this.yaw = this.ry === undefined ? this.yaw : (this.yaw ?? this.ry) + Math.atan2(Math.sin(this.ry - (this.yaw ?? this.ry)), Math.cos(this.ry - (this.yaw ?? this.ry))) * (1 - Math.exp(-10 * dt)); this.me.rotation.y = this.yaw || 0; const mood = this.sad > 0 ? 'cry' : this.cheer || air ? 'cheer' : 'smile'; this.sad = Math.max(0, (this.sad || 0) - dt); if (mood !== this.mood) this.me.mood((this.mood = mood));
    const jump = calm ? 0 : Math.abs(Math.sin(t * (this.laugh ? 9 : 3))) * (this.laugh ? 0.9 : 0.6), sc = this.scare > 0; K.position.set(n.x, n.y + jump, n.z); K.scale.setScalar(n.s); K.rotation.set(0, n.ry ?? -n.x * 0.02, this.kspin ? -t * 9 : sc && !calm ? Math.sin(t * 34) * 0.06 : 0); this.kp.grin.visible = !sc; this.kp.oh.visible = sc; this.kp.sweat.forEach((m) => { m.visible = sc; }); this.kp.brow.forEach((b, j) => { b.rotation.z = (j ? 1 : -1) * (sc ? -0.4 : 0.35); }); this.kp.arm.forEach((a, j) => { a.rotation.z = (j ? 1 : -1) * (this.laugh ? 1.4 + Math.sin(t * 22) * 0.5 : 0.3 + Math.sin(t * 6) * 0.25); });
    const [p, l] = this.view(), k = this.snap ? 1 : 1 - Math.exp(-5 * dt); this.snap = false; this.eye.lerp(this.v.set(...p), k); this.at.lerp(this.v.set(...l), k); this.shake = Math.max(0, this.shake - dt * 1.6); const s = calm ? 0 : this.shake * this.shake; this.cam.position.copy(this.eye); this.cam.position.x += Math.sin(t * 61) * s; this.cam.position.y += Math.sin(t * 53) * s; this.cam.lookAt(this.at); this.cam.updateMatrixWorld(); const D = this.D, z = this.long ? this.at.z : 0; D.sun.position.set(38, 50, z - 58); D.sun.target.position.set(0, 4, z); D.fill.position.set(-14, 26, z + 34); D.fill.target.position.set(0, 0, z); D.back.position.z = z - 210; if (this.long) this.floor.position.z = Math.round(z / 50) * 50; this.fx.move(dt, t);
  }
  /** 무대 크기(span: 너비 w, 높이 h, 가운데 높이 y, 내려다보는 정도 k)만 정하면 물음과 단추 사이에 꼭 들어오게 카메라를 놓아요 */
  view() {
    const S = (this.narrow && this.spanN) || this.span; if (this.snap || !(++this.fn % 20)) { const r = this.foot.firstElementChild?.getBoundingClientRect(); this.footB = r?.height ? Math.min(0.42, 1.02 - r.top / innerHeight) : 0; } if (!S) return this.narrow ? this.tall : this.wide; const n = this.narrow, pad = this.side > 0, low = innerHeight < 561 && !n, [t, b0] = low ? (pad ? [0.06, 0.06] : [0.13, 0.13]) : n ? [0.27, pad ? 0.31 : 0.2] : [0.24, pad ? 0.31 : 0.17], b = pad ? b0 : Math.max(b0, this.footB || 0), wf = low ? (0.68 - (pad ? 340 / innerWidth : 0)) * (pad ? 1.25 : 1) : 0.95, T2 = 0.728, d = Math.max(S.h / (T2 * (1 - t - b)), S.w / (T2 * this.cam.aspect * wf)), y = S.y + (t - b) / 2 * T2 * d, x = S.x || 0, z = S.z || 0; return [[x, y + d * (S.k ?? 0.2), z + d], [x, y, z]];
  }
  /** 말랑이와 대왕의 자리: cast = { me: [x, y, z, 크기, 방향], king: [...], meN, kingN } (N은 세운 휴대폰) */
  seats() { const C = this.cast; if (!C || !this.K) return; const m = (this.narrow && C.meN) || C.me, k = (this.narrow && C.kingN) || C.king; if (m) { this.box.position.set(m[0], m[1], m[2]); this.box.scale.setScalar(m[3]); this.ry = m[4] || 0; } if (k) Object.assign(this.kx, { x: k[0], y: k[1], z: k[2], s: k[3], ry: k[4] || 0 }); }
  /** 나 말고 다른 말랑 친구들 n명 */
  pals(n, skip = 0) { const ids = ['gom', 'dwaeji', 'daram', 'peng', 'mal', 'goyang', 'gae', 'yang', 'horang', 'girin', 'so', 'tokki', 'wonsung', 'byeong'].filter((k) => k !== this.who).slice(skip, skip + n); return Promise.all(ids.map((k) => friend3d(k))); }
  render(n) { const R = this.R; if (n % (this.quality > 1 ? 2 : 1) === 0) R.shadowMap.needsUpdate = true; if (this.quality > 1) { R.toneMapping = T.NeutralToneMapping; R.setRenderTarget(null); R.render(this.S, this.cam); } else { R.toneMapping = T.NoToneMapping; this.look.render(this.at); R.toneMapping = T.NeutralToneMapping; } }
  /** 누른 물건의 번호(userData.i). 없으면 -1 */
  which(e, list) { let o = this.hit(e, list)?.object; while (o && o.userData.i === undefined) o = o.parent; return o ? o.userData.i : -1; }
  tick() {} down() {} moveTo() {} up() {}
  close() { this.live = false; this.jobs = []; removeEventListener('keydown', this.onkey); this.hud.remove(); this.S.traverse((m) => { m.geometry?.dispose?.(); for (const k of [m.material].flat()) { k?.map?.dispose?.(); k?.dispose?.(); } }); this.S.environment?.dispose(); for (const t of [this.look.main, this.look.ref, ...this.look.small.flat()]) t.dispose(); }
}
/** 그늘에서도 밝게 보이는 이름표 종이 */
export const CARD = new T.MeshStandardMaterial({ color: '#FFF8E8', emissive: '#FFF0D0', emissiveIntensity: 0.38, roughness: 0.7 });
/** 물건이 갈 곳(userData.to)으로 통통 따라가게 해요. 누를 때마다 바로 움직이고 기다릴 일이 없어요 */
export const follow = (o, dt, k = 9, hop = 0.35) => { const t = o.userData.to, p = o.position, u = o.userData; if (!t) return; const q = 1 - Math.exp(-k * dt), b = (u.base ??= p.y); p.x += (t[0] - p.x) * q; p.z += (t[2] - p.z) * q; u.base = b + (t[1] - b) * q; const d = Math.hypot(t[0] - p.x, t[1] - u.base, t[2] - p.z); p.y = u.base + Math.min(d, 6) * hop; };
export const sendTo = (o, x, y, z, now) => { o.userData.to = [x, y, z]; if (now) { o.position.set(x, y, z); o.userData.base = y; } };
/** 지난 문제의 물건 치우기 (같이 쓰는 모양은 두고 글자 그림만 버려요) */
export const clear = (g) => { g.traverse((m) => { for (const k of [m.material].flat()) if (k?.map) { k.map.dispose(); k.dispose(); } }); g.clear(); };
