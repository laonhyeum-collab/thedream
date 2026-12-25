// 🧮 계산만: 상품 더미의 물리, 집게의 움직임, 잡혔는지 판단. 그림은 몰라요 (바닥 y=0, 위로 갈수록 음수, 단위는 100 = 1칸)
const { Engine, Bodies, Body, Composite } = window.Matter;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
export const CHUTE = 75, WALL = 150, PARK = 118, W = 592, DT = 1 / 60;

export class Claw {
  /** on(이름, 값): 그림·소리·글자에게 알려 줘요. next(): 다음에 넣을 것 {size, …} 또는 null */
  constructor({ on = () => {}, next }) { this.on = on; this.next = next; this.toys = []; this.Hu = 640; this.reset({ speed: 230, sway: 0, grip: 0.6, grow: 0 }); }
  reset(m) { this.m = m; Object.assign(this, { x: PARK, v: 0, pv: 0, a: 0, av: 0, vy: 0, t: 0, state: 'idle', key: 0, misses: 0, k: 1, held: null, over: null, hit: null }); this.want = this.pose.idle(1); this.f = { ...this.want }; this.y = this.top; }
  get top() { return -this.Hu + 128; }
  get hx() { return this.x + Math.sin(this.a) * 95; }
  get size() { const g = this.m.grow; return !g ? 1 : this.misses >= g * 2 ? 1.3 : this.misses >= g ? 1.15 : 1; }
  pose = {
    open: (k) => ({ ex: 74 * k, ey: 34 * k, tx: 84 * k, ty: 104 * k }), idle: (k) => ({ ex: 56 * k, ey: 40 * k, tx: 26 * k, ty: 98 * k }),
    shut: (k) => ({ ex: 48 * k, ey: 42 * k, tx: 9 * k, ty: 94 * k }), hold: (r) => ({ ex: r * 1.12, ey: r * 0.72, tx: r * 0.66, ty: r * 1.8 }),
  };
  put(q, x, y) {
    const b = Bodies.circle(x, y, q.size, { friction: 0.12, frictionStatic: 0.2, frictionAir: 0.015, restitution: 0.12, density: 0.002, inertia: Infinity });
    const o = { q, b, r: q.size, tilt: (Math.random() - 0.5) * 0.5, turn: (Math.random() - 0.5) * 0.7, z: (Math.random() - 0.5) * 0.3, lean: 0, sq: 0, sv: 0, vy: 0 }; this.toys.push(o); Composite.add(this.eng.world, b); return o;
  }
  fill(n = this.Hu > 720 ? 12 : 9) {
    this.eng = Engine.create({ positionIterations: 10, velocityIterations: 8 }); this.eng.gravity.y = 1.1; this.toys = []; const st = { isStatic: true, friction: 0.7 };
    Composite.add(this.eng.world, [Bodies.rectangle(375, 50, 1200, 100, st), Bodies.rectangle(WALL - 50, -2000, 100, 4200, st), Bodies.rectangle(W + 50, -2000, 100, 4200, st)]);
    for (let i = 0; i < n; i++) { const q = this.next(); if (!q) break; this.put(q, 215 + (i % 3) * 150 + Math.random() * 20, -90 - Math.floor(i / 3) * 150); }
    for (let i = 0; i < 420; i++) Engine.update(this.eng, 1000 / 60);
  }
  /** 지금 내려가면 무엇에 닿는지 */
  probe(x = this.hx) { let best = null; for (const o of this.toys) { const dx = o.b.position.x - x; if (Math.abs(dx) > o.r * 0.96) continue; const y = o.b.position.y - Math.sqrt(o.r ** 2 - dx ** 2); if (!best || y < best.y) best = { o, y, dx }; } return best; }
  /** 한가운데에서 이만큼 안이면 꼭 잡혀요(확률 없음) */
  grip(o) { return o.r * Math.min(0.92, this.m.grip * this.k); }
  set(s) { this.state = s; this.t = 0; this.on('state', s); }
  drop() {
    if (this.state !== 'idle') return; if (this.hx < WALL + 30) { this.on('early'); return; }
    this.key = 0; this.v = 0; this.vy = 0; this.want = this.pose.open(this.k); this.set('open'); this.on('drop');
  }
  free(o, vx, vy) { this.held = null; o.b.collisionFilter.mask = 0xffffffff; Body.setStatic(o.b, false); o.b.inertia = Infinity; o.b.inverseInertia = 0; Body.setVelocity(o.b, { x: vx, y: vy }); }
  /** 뽑은 것을 받은 뒤 다음 판 준비 */
  again() { if (this.state !== 'won') return; const q = this.next(); if (q) this.put(q, 230 + Math.random() * 300, -this.Hu - 90); this.set('idle'); }

  tick(calm = false) {
    const dt = DT, S = this.state, max = this.m.speed; this.t += dt; const t = this.t;
    if (S === 'idle') this.v += clamp(this.key * max - this.v, -max * 5 * dt, max * 5 * dt); else if (S !== 'carry') this.v = 0;
    const px = this.x; this.x = clamp(this.x + this.v * dt, CHUTE, 552); const v = (this.x - px) / dt;
    const sw = calm ? 0 : S === 'carry' || S === 'idle' ? this.m.sway : this.m.sway * 0.3; this.av += (-this.a * 46 - this.av * 3.2 - (v - this.pv) / dt * 0.0096 * sw) * dt; this.pv = v; this.a = clamp(this.a + this.av * dt, -0.5, 0.5);
    if (S !== 'idle' && S !== 'carry') this.a *= Math.exp(-dt * 6);
    for (const q in this.want) this.f[q] = lerp(this.f[q], this.want[q], 1 - Math.exp(-dt * 11));

    if (S === 'idle') { this.y = this.top; this.k = lerp(this.k, this.size, 1 - Math.exp(-dt * 5)); this.want = this.pose.idle(this.k); }
    if (S === 'open' && t > 0.28) this.set('down');
    if (S === 'down') {
      this.vy = Math.min(this.vy + 900 * dt, 420); this.y += this.vy * dt; const p = this.probe(), lim = p ? p.y + 8 : -108 * this.k;
      if (this.y >= lim) { this.y = lim; this.hit = p; const d = p ? Math.abs(p.dx) : 1e9, g = p ? this.grip(p.o) : 0; this.res = d <= g ? 'ok' : d <= g * 1.5 ? 'slip' : 'none'; if (p) p.o.sv += 5; this.want = this.res === 'none' ? this.pose.shut(this.k) : this.pose.hold(p.o.r); this.set('close'); this.on('clamp', this.res); }
    }
    if (S === 'close' && t > 0.5) {
      const p = this.hit; if (this.res !== 'none') { this.held = p.o; this.offx = p.o.b.position.x - this.hx; this.offy = p.o.b.position.y - this.y; Body.setStatic(p.o.b, true); p.o.b.collisionFilter.mask = 0; } else if (p) Body.setVelocity(p.o.b, { x: Math.sign(p.dx || 1) * 3, y: -3 });
      this.from = this.y; this.set('up'); this.on('lift', this.res);
    }
    if (S === 'up') {
      const w = this.held ? 260 : 380; this.y = Math.max(this.top, this.y - w * Math.min(1, t * 3) * dt);
      if (this.held && this.res === 'slip' && this.y < lerp(this.from, this.top, 0.45)) { const o = this.held; this.free(o, Math.sign(this.hit.dx) * 2, 0); this.want = this.pose.shut(this.k); this.res = 'slipped'; this.on('slip', o); }
      if (this.y <= this.top) { if (this.held) { this.set('carry'); this.on('carry'); } else this.miss(); }
    }
    if (S === 'carry') { const far = this.x - CHUTE; this.v += clamp(-Math.min(300, far * 5 + 14) - this.v, -900 * dt, 900 * dt); if (far < 1.5) { this.v = 0; this.x = CHUTE; this.set('settle'); } }
    if (S === 'settle' && t > 0.35) { const o = this.held; this.held = null; o.fall = 0; Composite.remove(this.eng.world, o.b); this.toys.splice(this.toys.indexOf(o), 1); this.over = o; this.want = this.pose.open(this.k); this.set('give'); this.on('give', o); }
    if (S === 'give' && this.over) { const o = this.over, p = o.b.position; o.fall += 1500 * dt; p.y += o.fall * dt; if (p.y > o.r + 90) { this.over = null; this.misses = 0; this.set('won'); this.on('won', o.q); } }
    if (this.held) { const o = this.held, up = this.state === 'up', u = Math.min(1, this.t * 6), side = this.res === 'ok' ? 1 : 0.3; Body.setPosition(o.b, { x: this.hx + (up ? lerp(this.offx, 0, u * side) : 0), y: this.y + (up ? lerp(this.offy, o.r - 6, u) : o.r - 6) }); o.tilt = lerp(o.tilt, -this.a * 0.8, 1 - Math.exp(-dt * 6)); o.turn *= 0.95; }

    Engine.update(this.eng, 1000 / 60);
    for (const o of this.toys) { const q = o.b.velocity; if (!o.b.isStatic) { const hit = o.vy - q.y; if (hit > 2.5) { o.sv += Math.min(hit, 14) * 0.45; if (hit > 5) this.on('thud', o); } o.vy = q.y; o.lean = lerp(o.lean, clamp(q.x * 0.05, -0.3, 0.3), 0.12); } else { o.vy = 0; o.lean *= 0.9; } o.sv += (-o.sq * 260 - o.sv * 13) * dt; o.sq = clamp(o.sq + o.sv * dt, -0.12, 0.2); }
  }
  miss() {
    const h = this.hit; this.misses++; this.set('idle'); this.key = 0;
    this.on('miss', this.m.grow && (this.misses === this.m.grow || this.misses === this.m.grow * 2) ? 'big' : !h ? 'empty' : h.dx > 0 ? 'right' : 'left');
  }
}
