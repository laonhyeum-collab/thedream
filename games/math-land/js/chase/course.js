// 지우개 대왕 쫓기: 그림을 모르는 계산만. 세 줄 길, 점프, 별 줄, 방해물, 숫자 문, 마지막 밟기
export const LANE = 5.2, X = [-LANE, 0, LANE], KINDS = ['count', 'pick', 'next', 'count', 'prev', 'pick'];
const any = (r, n) => Math.floor(r() * n);
/** 9까지의 수 문제. see: 물음판에 그릴 것, doors: 문에 그릴 것 */
export function question(kind, r = Math.random, avoid = 0) {
  let n; do n = kind === 'next' ? 2 + any(r, 8) : kind === 'prev' ? 1 + any(r, 8) : 2 + any(r, 8); while (n === avoid);
  const near = [n - 1, n + 1, n - 2, n + 2, n - 3, n + 3].filter((v) => v > 0 && v < 10), list = [n, near[0], near[1 + any(r, 2)]]; for (let i = 2; i; i--) { const j = any(r, i + 1); [list[i], list[j]] = [list[j], list[i]]; }
  return { kind, want: n, list, ...(kind === 'count' ? { ask: '몇 개일까요?', see: n, doors: 'num' } : kind === 'pick' ? { ask: `${n}만큼 있는 문은?`, doors: 'dot' } : kind === 'next' ? { ask: `${n - 1}보다 1만큼 더 큰 수는?`, doors: 'num' } : { ask: `${n + 1}보다 1만큼 더 작은 수는?`, doors: 'num' }) };
}
const G = 46, JUMP = 18.5;
export class Run {
  constructor({ level = 1, need = 6, r = Math.random } = {}) {
    Object.assign(this, { level, need, r, d: 0, lane: 1, x: 0, y: 0, vy: 0, base: 25 + level * 3.5, speed: 12, boost: 0, slow: 0, safe: 0, stars: 0, got: [], first: 0, tries: 0, hits: 0, items: [], ev: [], phase: 'run', stomp: 0, gap: need * 10, kingLane: 1, t: 0, kinds: [] });
    this.end = 40; this.q = null; this.last = 0; this.section();
  }
  put(type, s, lane, o = {}) { const it = { type, s, lane, x: X[lane] ?? 0, y: 0, on: true, ...o }; this.items.push(it); return it; }
  line(s, lane, n = 6, hop = false) { for (let i = 0; i < n; i++) this.put('star', s + i * 3.6, lane, { y: 1.7 + (hop ? Math.sin((i + 0.5) / n * Math.PI) * 3 : 0) }); }
  /** 한 마디: 놀이 조각 서넛 → 숫자 문. 물음은 마디가 시작될 때 보여 줘요 */
  section() {
    let s = this.end; const r = this.r, k = this.kinds.pop() ?? KINDS[this.got.length % KINDS.length], first = !this.tries && !this.got.length, kit = first ? ['stars', 'pencil', 'pad'] : ['pencil', 'books', 'pad', 'stars', ...(this.level > 1 || this.got.length > 2 ? ['marble'] : []), ...(this.level > 1 ? ['crumb', 'double'] : ['books'])];
    for (let i = 0, was = ''; i < (first ? 3 : 4); i++) { let p; do p = first ? kit[i] : kit[any(r, kit.length)]; while (p === was && !first); was = p; const l = any(r, 3);
      if (p === 'stars') { this.line(s, l, 5); this.line(s + 20, (l + 1) % 3, 5); s += 44; }
      else if (p === 'pencil') { this.line(s + 2, l, 6, true); this.put('pencil', s + 11, 1, { wide: 9, h: 1.7 }); s += 36; }
      else if (p === 'double') { for (const a of [11, 41]) { this.line(s + a - 9, l, 6, true); this.put('pencil', s + a, 1, { wide: 9, h: 1.7 }); } s += 64; }
      else if (p === 'books') { for (let a = 0; a < 3; a++) if (a !== l) this.put('book', s + 14, a, { h: 6 }); this.line(s + 4, l, 6); s += 42; }
      else if (p === 'marble') { for (let a = 0; a < 3; a++) if (a !== l) this.put('marble', s + 46 + a * 5, a, { h: 3.2, v: 9 }); this.line(s + 12, l, 7); s += 56; }
      else if (p === 'crumb') { for (let a = 0; a < 3; a++) if (a !== l) this.put('crumb', s + 18 + a * 4, a, { h: 3, fall: 1.1 }); this.line(s + 12, l, 5); s += 46; }
      else { this.put('pad', s + 2, l); this.line(s + 12, l, 8); s += 52; } }
    this.q = question(k, r, this.last); this.last = this.q.want; this.put('gate', s + 34, 1, { q: this.q, first: this.retry !== true }); this.retry = false; this.end = s + 62; this.ev.push(['ask', this.q]);
  }
  go(k) { if (this.phase === 'over') return; const l = Math.max(0, Math.min(2, this.lane + k)); if (l !== this.lane) { this.lane = l; this.ev.push(['side', k]); } else this.ev.push(['wall', k]); }
  to(l) { if (l !== this.lane) this.go(Math.sign(l - this.lane)); }
  jump() { if (this.phase === 'stomp') { if (this.y > 0.05 || this.hit) return; this.vy = 25; this.y = 0.1; this.hit = 1; this.ev.push(['jump']); return; } if (this.phase !== 'run') return; if (this.y > 0.05) { if (this.vy < 0) this.want = 0.16; return; } this.vy = JUMP; this.y = 0.06; this.want = 0; this.ev.push(['jump']); }
  step(dt) {
    this.t += dt; this.boost = Math.max(0, this.boost - dt); this.slow = Math.max(0, this.slow - dt); this.safe = Math.max(0, this.safe - dt); this.want = Math.max(0, (this.want || 0) - dt);
    const top = this.phase === 'over' ? 0 : this.slow ? this.base * 0.5 : this.boost ? this.base * 1.55 : this.base; this.speed += (top - this.speed) * Math.min(1, dt * (top < this.speed && !this.slow ? 1.6 : 4)); this.d += this.speed * dt; this.x += (X[this.lane] - this.x) * (1 - Math.exp(-15 * dt));
    if (this.y > 0 || this.vy > 0) { this.y += this.vy * dt; this.vy -= G * dt; if (this.y <= 0) { const v = this.vy; this.y = this.vy = 0; if (this.hit) this.bop(); else { this.ev.push(['land', -v]); if (this.want) this.jump(); } } }
    for (const it of this.items) { if (!it.on) continue; if (it.v && it.s - this.d < 75) it.s -= it.v * dt; if (it.fall > 0 && it.s - this.d < 62) { if (!it.warn) { it.warn = 1; this.ev.push(['throw', it]); } it.fall -= dt; if (it.fall <= 0) this.ev.push(['drop', it]); }
      const z = it.s - this.d; if (z < -6) { it.on = false; continue; } if (z > 3.5) continue; const side = Math.abs(it.x - this.x);
      if (it.type === 'star') { if (z < 1.8 && side < 2.3 && Math.abs(it.y - this.y - 1.6) < 2.5) { it.on = false; this.stars++; this.ev.push(['star', it]); if (this.stars % 20 === 0 && this.phase === 'run') { this.boost = Math.max(this.boost, 1.8); this.ev.push(['boost']); } } }
      else if (it.type === 'pad') { if (z < 1.5 && side < 2.4 && this.y < 1.4 && !it.used) { it.used = 1; this.boost = 1.6; this.ev.push(['boost', it]); } }
      else if (it.type === 'gate') { if (z < 0) { it.on = false; this.pass(it); } }
      else if (!it.used && z < 1.1 && z > -1.4 && side < (it.wide || 2.5) && this.y < it.h && !(it.fall > 0)) { it.used = 1; if (this.boost && it.type !== 'book') this.ev.push(['smash', it]); else if (!this.safe) { this.hits++; this.slow = 0.75; this.safe = 1.4; this.boost = 0; this.ev.push(['bump', it]); } } }
    if (this.items.length > 90) this.items = this.items.filter((i) => i.on);
    const g = this.phase === 'run' ? (this.need - this.got.length) * 10 - (this.boost ? 3 : 0) + (this.slow ? 4 : 0) : 0; this.gap += (g - this.gap) * Math.min(1, dt * 1.6);
  }
  pass(it) {
    const l = X.reduce((b, v, i) => (Math.abs(v - this.x) < Math.abs(X[b] - this.x) ? i : b), 0), v = it.q.list[l], ok = v === it.q.want; this.tries++;
    if (ok) { if (it.first) this.first++; this.got.push(v); this.boost = 1.9; this.ev.push(['right', it, l, v]); if (this.got.length >= this.need) { this.phase = 'stomp'; this.q = null; this.hit = 0; this.ev.push(['final']); return; } }
    else { this.slow = 0.9; this.safe = 1.4; this.kinds.push(it.q.kind); this.retry = true; this.ev.push(['wrong', it, l, v]); }
    this.section();
  }
  bop() { this.hit = 0; this.stomp++; this.ev.push(['bop', this.stomp]); if (this.stomp >= 3) { this.phase = 'over'; this.ev.push(['win']); } }
  /** 별 셋: 한 번에 맞힌 수로 */
  grade() { return this.first >= this.need - 1 ? 3 : this.first >= this.need / 2 ? 2 : 1; }
}
