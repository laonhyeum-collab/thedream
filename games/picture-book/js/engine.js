// ▶ 한 쪽을 움직여요 — 계산만(화면 없음). 물건마다 자기 블록 줄을 따로, 함께 움직여요
//   const s = new Show(page); s.start(); 매 화면마다 s.tick(dt) → s.actors 를 그려요 · s.tap(id) · s.on = (일, 값) => {}
import { compile } from './blocks.js';
export const EDGE = { x: 6.5, z0: -3.5, z1: 2.5 }, STEP = 0.4, SIZES = [0.6, 0.9, 1.25, 1.7, 2.3];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (k) => k * k * (3 - 2 * k);
const TIME = { jump: 0.6, spin: 0.8, wave: 1.3, dance: 0.9, big: 0.45, small: 0.45, hide: 0.3, show: 0.3, mood: 0.35, sound: 0.55, sky: 0.3, send: 0.05, home: 0.6 };
export const sayTime = (t) => Math.min(4.5, 1.1 + String(t).length * 0.13);

export class Show {
  constructor(page) {
    this.on = () => {}; this.t = 0; this.sky = -1; this.running = false; this.done = false;
    this.actors = page.objs.map((o) => ({ id: o.id, k: o.k, x0: o.x, z0: o.z, dir0: o.f ? -1 : 1, size: SIZES[o.s] ?? 1, scripts: o.sc.map((s) => ({ w: s.w, ...compile(s.b) })), ...this.fresh(o) })); this.tasks = []; this.touch = new Map();
  }
  fresh(o) { return { x: o.x, z: o.z, y: 0, turn: 0, grow: 1, alpha: 1, dir: o.f ? -1 : 1, mood: 0, act: '', say: '', tilt: 0 }; }
  start() { this.running = true; this.actors.forEach((a) => this.actors.forEach((b) => { if (a !== b) this.touch.set(a.id + '.' + b.id, this.near(a, b)); })); this.fire('open'); return this; }
  fire(when, only) { for (const a of this.actors) if (only === undefined || a.id === only) a.scripts.forEach((s, i) => { if (s.w === when && s.steps.length) { this.tasks = this.tasks.filter((q) => q.a !== a || q.i !== i); this.tasks.push({ a, i, s, n: 0, k: 0, from: null }); this.done = false; } }); }
  tap(id) { const a = this.actors.find((q) => q.id === id); if (!a || a.alpha < 0.5) return false; const has = a.scripts.some((s) => s.w === 'tap' && s.steps.length); this.fire('tap', id); return has; }
  near(a, b) { return a.alpha > 0.5 && b.alpha > 0.5 && Math.hypot(a.x - b.x, a.z - b.z) < 0.75 + 0.45 * Math.min(1.5, (a.size * a.grow + b.size * b.grow) / 2); }
  tick(dt) {
    if (!this.running) return; this.t += dt;
    for (const q of [...this.tasks]) { let left = dt, guard = 0; while (left > 0 && this.tasks.includes(q) && guard++ < 40) left = this.step(q, left); }
    // 새로 만났을 때만
    for (const a of this.actors) for (const b of this.actors) { if (a === b) continue; const k = a.id + '.' + b.id, now = this.near(a, b); if (now && !this.touch.get(k)) this.fire('meet', a.id); this.touch.set(k, now); }
    if (!this.done && !this.tasks.length) { this.done = true; this.on('end'); }
  }
  /** 한 블록을 dt 만큼. 남은 시간을 돌려줘요 */
  step(q, dt) {
    const { a, s } = q, b = s.steps[q.n]; if (!q.from) { q.from = { x: a.x, z: a.z, grow: a.grow, alpha: a.alpha }; q.bump = false; this.begin(q, b); this.on('step', { id: a.id, script: q.i, at: b.at }); }
    const n = b.n || 1, len = 'right left far near'.includes(b.t) ? STEP * n : b.t === 'say' ? sayTime(b.text) : b.t === 'wait' ? n : (TIME[b.t] || 0.3) * ('jump spin dance'.includes(b.t) ? n : 1), use = Math.min(dt, len - q.k); q.k += use; const k = len ? Math.min(1, q.k / len) : 1; this.pose(q, b, k, n);
    if (k < 1) return 0; this.finish(q, b); q.k = 0; q.from = null; q.n++;
    if (q.n >= s.steps.length) { if (s.loop) { q.n = 0; if (len < 0.01) return 0; } else { this.tasks = this.tasks.filter((x) => x !== q); this.on('step', { id: a.id, script: q.i, at: -1 }); return 0; } } return Math.max(0, dt - use);
  }
  begin(q, b) {
    const a = q.a; if (b.t === 'right') a.dir = 1; if (b.t === 'left') a.dir = -1; if (b.t === 'say') { a.say = b.text; q.saying = b.text; this.on('say', a.id); } if (b.t === 'mood') { a.mood = b.v; this.on('mood', a.id); } if (b.t === 'sound') this.on('sound', b.v); if (b.t === 'sky') { this.sky = b.v >= 4 ? -1 : b.v; this.on('sky', this.sky); } if (b.t === 'send') { this.on('send', { id: a.id, v: b.v }); this.fire('got' + b.v); } if (b.t === 'big' || b.t === 'small') q.to = clamp(a.grow * (b.t === 'big' ? 1.35 : 0.74), 0.4, 2.5);
    if (b.t === 'hide' || b.t === 'show') this.on('puff', a.id);
  }
  pose(q, b, k, n) {
    const a = q.a, f = q.from, e = ease(k), go = (x, z) => { const X = clamp(x, -EDGE.x, EDGE.x), Z = clamp(z, EDGE.z0, EDGE.z1); if ((X !== x || Z !== z) && !q.bump) { q.bump = true; this.on('bump', a.id); } a.x = X; a.z = Z; };
    if (b.t === 'right' || b.t === 'left') { go(f.x + n * k * (b.t === 'right' ? 1 : -1), a.z); a.act = 'walk'; } else if (b.t === 'far' || b.t === 'near') { go(a.x, f.z + n * k * (b.t === 'far' ? -1 : 1)); a.act = b.t === 'far' ? 'walkfar' : 'walknear'; }
    else if (b.t === 'jump') { a.y = Math.abs(Math.sin(k * n * Math.PI)) * 1.15; a.act = 'jump'; } else if (b.t === 'spin') { a.turn = k * n * Math.PI * 2; a.act = 'spin'; } else if (b.t === 'dance') { a.act = 'dance'; a.tilt = Math.sin(k * n * Math.PI * 4) * 0.28; } else if (b.t === 'wave') { a.act = 'wave'; a.tilt = Math.sin(k * Math.PI * 6) * 0.1; }
    else if (b.t === 'big' || b.t === 'small') a.grow = f.grow + (q.to - f.grow) * e; else if (b.t === 'hide') a.alpha = f.alpha * (1 - e); else if (b.t === 'show') a.alpha = f.alpha + (1 - f.alpha) * e; else if (b.t === 'home') { a.x = f.x + (a.x0 - f.x) * e; a.z = f.z + (a.z0 - f.z) * e; a.act = 'walk'; } else if (b.t === 'say') a.act = 'talk';
  }
  finish(q, b) { const a = q.a; if (b.t === 'jump') a.y = 0; if (b.t === 'spin') a.turn = 0; if (b.t === 'dance' || b.t === 'wave') a.tilt = 0; if (b.t === 'say' && a.say === q.saying) a.say = ''; if (b.t === 'home') a.dir = a.dir0; a.act = ''; }
  get endless() { return this.tasks.some((q) => q.s.loop); }
}
