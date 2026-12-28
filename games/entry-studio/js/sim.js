// 🎬 맛보기 실행(계산만): 우리 블록을 그대로 읽어 움직여 봐요. 미리보기가 진짜 만들어질 게임과 같게 움직이고, 시험에서도 써요.
//   진짜 실행은 run.js 의 엔트리 엔진이 해요. 여기는 자리·크기·변수만 어림해요(닿았나는 네모끼리).
import { B, walk } from './blocks.js';
import { MAZE } from './art.js';
const rad = (d) => (d * Math.PI) / 180, FPS = 60;
export class Sim {
  constructor(S, auto = {}, rand = Math.random) { this.S = S; this.auto = auto; this.rand = rand; this.reset(); }
  reset() {
    this.t = 0; this.over = 0; this.keys = new Set(); this.mouse = { x: 0, y: 0, down: false }; this.answer = null; this.asking = null; this.vars = {}; this.hidden = new Set(); this.threads = []; this.sent = 0; this.at = {}; this.wp = 0; this.ai = 0; this.lo = 1; this.hi = 30;
    this.ents = this.S.objs.filter((o) => o.r !== '배경' && o.sc !== 'end').map((o) => ({ o, x: o.x, y: o.y, size: o.size, dir: 90, rot: 0, vis: true, say: '', clone: false }));
    this.S.objs.forEach((o) => ((this.S.code[o.id] || {}).k || []).forEach((h) => walk(h.k, (b) => { if (/variable$/.test(b.t) && !(b.p[0] in this.vars)) this.vars[b.p[0]] = 0; })));
    this.ents.forEach((e) => this.hats(e, 'when_run_button_click'));
  }
  hats(e, t, p) { ((this.S.code[e.o.id] || {}).k || []).forEach((h) => { if (h.t === t && (p === undefined || h.p[0] === p)) this.spawn(e, h); }); }
  spawn(e, h) { if (this.threads.length > 400) return null; const th = { e, w: 0, dead: false }; th.g = this.run(h.k, e, th); this.threads.push(th); return th; }
  of(id) { return this.ents.filter((e) => e.o.id === id && !e.gone); }
  val(e, v) {
    if (v == null || typeof v !== 'object') return typeof v === 'string' && v !== '' && !Number.isNaN(+v) ? +v : v;
    const p = v.p, n = (i) => this.val(e, p[i]);
    switch (v.t) {
      case 'get_variable': return this.vars[p[0]] ?? 0; case 'get_canvas_input_value': return this.answer ?? 0; case 'coordinate_mouse': return this.mouse[p[0]];
      case 'calc_rand': return Math.floor(this.rand() * (n(1) - n(0) + 1)) + n(0); case 'calc_basic': { const a = +n(0), b = +n(1); return { PLUS: a + b, MINUS: a - b, MULTI: a * b, DIVIDE: a / b }[p[1 + 0]] ?? a; }
      case 'coordinate_object': { const q = p[0] === 'self' ? e : this.of(p[0])[0]; return q ? { x: q.x, y: q.y, direction: q.dir, size: q.size }[p[1]] : 0; }
      case 'is_press_some_key': return this.keys.has(+p[0]); case 'is_clicked': return this.mouse.down; case 'boolean_not': return !n(0); case 'boolean_and_or': return p[1] === 'AND' ? !!(n(0) && n(2)) : !!(n(0) || n(2));
      case 'boolean_basic_operator': { const a = n(0), b = n(2); return { EQUAL: a == b, NOT_EQUAL: a != b, GREATER: a > b, LESS: a < b, GREATER_OR_EQUAL: a >= b, LESS_OR_EQUAL: a <= b }[p[1]]; }   // eslint-disable-line eqeqeq
      case 'reach_something': return this.touch(e, p[0]); default: return 0;
    }
  }
  touch(e, to) {
    if (!e.vis) return false; const r = e.size * 0.42;
    if (/^wall/.test(to)) { const s = { wall_right: e.x + r >= 240, wall_left: e.x - r <= -240, wall_up: e.y + r >= 135, wall_down: e.y - r <= -135 }; return to === 'wall' ? Object.values(s).some(Boolean) : s[to]; }
    if (to === 'mouse') return Math.abs(this.mouse.x - e.x) < r && Math.abs(this.mouse.y - e.y) < r;
    return this.of(to).some((q) => { if (!q.vis || q === e) return false; if (q.o.pic === '미로') return MAZE.some(([x, y, w, h]) => e.x + r > x - 240 && e.x - r < x - 240 + w && e.y - r < 135 - y && e.y + r > 135 - y - h); const z = q.size * 0.42 + r; return Math.abs(q.x - e.x) < z && Math.abs(q.y - e.y) < z; });
  }
  cast(m) { this.sent++; return this.ents.filter((e) => !e.gone).flatMap((e) => { const n = this.threads.length; this.hats(e, 'when_message_cast', m); return this.threads.slice(n); }); }
  tap(e) { if (e && e.vis) this.hats(e, 'when_object_click'); }
  press(k) { this.ents.filter((e) => !e.gone).forEach((e) => this.hats(e, 'when_some_key_pressed', String(k))); }
  *run(list, e, th) {
    for (const b of list || []) {
      const p = b.p, n = (i) => +this.val(e, p[i]) || 0; let r;
      switch (b.t) {
        case 'message_cast': this.cast(p[0]); break; case 'message_cast_wait': { const l = this.cast(p[0]); while (l.some((q) => !q.dead)) yield 0; break; }
        case 'start_scene': this.over = this.over || this.t || 0.01; yield 1e9; break;
        case 'wait_second': yield n(0) * FPS; break; case 'wait_until_true': while (!this.val(e, p[0])) yield 0; break;
        case 'repeat_inf': for (;;) { r = yield* this.run(b.k, e, th); if (r === 'stop') break; yield 0; } break;
        case 'repeat_basic': for (let i = n(0); i > 0; i--) { r = yield* this.run(b.k, e, th); if (r === 'stop') break; yield 0; } break;
        case 'repeat_while_true': while (!!this.val(e, p[0]) === (p[1] === 'while')) { r = yield* this.run(b.k, e, th); if (r === 'stop') break; yield 0; } break;
        case 'stop_repeat': return 'stop'; case '_if': case 'if_else': { const y = p[0] ? this.val(e, p[0]) : !b.miss; r = yield* this.run(y ? b.k : b.k2, e, th); if (r === 'stop') return r; break; }
        case 'stop_object': if (p[0] === 'otherThread') this.threads.forEach((q) => { if (q.e === e && q !== th) q.dead = true; }); else if (p[0] === 'thisThread') { th.dead = true; yield 0; } else this.threads.forEach((q) => { if (p[0] === 'all' || q.e === e) q.dead = true; }); break;
        case 'create_clone': { const src = p[0] === 'self' ? e : this.of(p[0])[0]; if (src && this.ents.length < 120) { const c = { ...src, say: '', clone: true }; this.ents.push(c); this.hats(c, 'when_clone_start'); } break; }
        case 'delete_clone': if (e.clone) { e.gone = true; this.threads.forEach((q) => { if (q.e === e) q.dead = true; }); yield 0; } break;
        case 'move_direction': e.x += Math.sin(rad(e.dir)) * n(0); e.y += Math.cos(rad(e.dir)) * n(0); break; case 'move_x': e.x += n(0); break; case 'move_y': e.y += n(0); break;
        case 'locate_x': e.x = n(0); break; case 'locate_y': e.y = n(0); break; case 'locate_xy': e.x = n(0); e.y = n(1); break;
        case 'locate_xy_time': { const f = Math.max(1, Math.round(n(0) * FPS)), x = e.x, y = e.y, X = n(1), Y = n(2); for (let i = 1; i <= f; i++) { e.x = x + ((X - x) * i) / f; e.y = y + ((Y - y) * i) / f; yield 0; } break; }
        case 'locate': { const q = p[0] === 'mouse' ? this.mouse : this.of(p[0])[0]; if (q) { e.x = q.x; e.y = q.y; } break; }
        case 'see_angle_object': { const q = p[0] === 'mouse' ? this.mouse : this.of(p[0])[0]; if (q && Math.hypot(q.x - e.x, q.y - e.y) > 2) e.dir = (Math.atan2(q.x - e.x, q.y - e.y) * 180) / Math.PI; break; }
        case 'bounce_wall': { const z = e.size * 0.42, s = Math.sin(rad(e.dir)), c = Math.cos(rad(e.dir)); if ((e.x + z >= 240 && s > 0) || (e.x - z <= -240 && s < 0)) e.dir = 360 - e.dir; if ((e.y + z >= 135 && c > 0) || (e.y - z <= -135 && c < 0)) e.dir = 180 - e.dir; e.x = Math.max(-240 + z, Math.min(240 - z, e.x)); e.y = Math.max(-135 + z, Math.min(135 - z, e.y)); break; }
        case 'direction_absolute': e.dir = n(0); break; case 'direction_relative': e.dir += n(0); break; case 'rotate_absolute': e.rot = n(0); break; case 'rotate_relative': e.rot += n(0); break;
        case 'show': e.vis = true; break; case 'hide': e.vis = false; break; case 'set_scale_size': e.size = Math.max(1, n(0)); break; case 'change_scale_size': e.size = Math.max(1, e.size + n(0)); break;
        case 'dialog_time': e.say = String(p[0]); yield n(1) * FPS; e.say = ''; break; case 'dialog': e.say = String(p[0]); break; case 'remove_dialog': e.say = ''; break;
        case 'ask_and_wait': e.say = String(p[0]); this.asking = { at: this.t, e }; while (this.asking) yield 0; e.say = ''; break;
        case 'set_variable': this.vars[p[0]] = this.val(e, p[1]); break; case 'change_variable': this.vars[p[0]] = (+this.vars[p[0]] || 0) + n(1); break; case 'hide_variable': this.hidden.add(p[0]); break; case 'show_variable': this.hidden.delete(p[0]); break;
        default: break;
      }
    }
    return '';
  }
  step() {
    this.t += 1 / FPS; if (this.over) return; this.play();
    for (const th of [...this.threads]) { if (th.dead) continue; if (th.w > 1) { th.w--; continue; } const r = th.g.next(); if (r.done) th.dead = true; else th.w = r.value; if (this.over) break; }
    this.threads = this.threads.filter((q) => !q.dead); if (this.ents.some((e) => e.gone)) this.ents = this.ents.filter((e) => !e.gone);
  }
  // 혼자 놀기: 키와 마우스를 대신 눌러요
  play() {
    const a = this.auto || {}, K = this.keys, id = { h: 'o1', f: 'o2', i: 'o3' }, h = this.of('o1')[0]; K.clear(); this.mouse.down = false; if (!h) return;
    const near = (k, from = h) => this.of(id[k]).filter((e) => e.vis).sort((p, q) => Math.hypot(p.x - from.x, p.y - from.y) - Math.hypot(q.x - from.x, q.y - from.y))[0], every = (k, s) => { if (this.t - (this.at[k] || 0) < s) return false; this.at[k] = this.t; return true; };
    const toward = (x, y, from = h, W = [38, 40, 37, 39], g = 5) => { if (y > from.y + g) K.add(W[0]); if (y < from.y - g) K.add(W[1]); if (x < from.x - g) K.add(W[2]); if (x > from.x + g) K.add(W[3]); };
    const flee = (to, d = 95, sp = 60) => { const f = a.flee && near(a.flee); if (!f || Math.hypot(f.x - h.x, f.y - h.y) > d) return to; const x = h.x - f.x, y = h.y - f.y, l = Math.hypot(x, y) || 1; let X = h.x + (x / l) * sp + (-y / l) * 45, Y = h.y + (y / l) * sp + (x / l) * 45; if (Math.abs(X) > 200) X = 0; if (Math.abs(Y) > 95) Y = 0; return { x: X, y: Y }; };
    if (a.go) { const to = flee(near(a.go) || { x: 0, y: 0 }); toward(to.x, to.y); }
    if (a.cross) { const L = [-28, 42], next = L.find((y) => y > h.y + 4), row = next == null ? null : this.of('o2').filter((e) => e.vis && Math.abs(e.y - next) < 20 && e.x > h.x - 45 && e.x < h.x + 150); const lane = this.of('o2').some((e) => e.vis && Math.abs(e.y - h.y) < 44 && e.x > h.x - 45 && e.x < h.x + 90); if (!row || !row.length || (lane && h.y > -60)) K.add(38); }
    if (a.path) { const w = a.path[this.wp]; if (w) { toward(w[0], w[1], h, undefined, 3); if (K.size > 1) { const y = Math.abs(w[1] - h.y) > Math.abs(w[0] - h.x); [38, 40, 37, 39].forEach((k, i) => { if ((i < 2) !== y) K.delete(k); }); } if (Math.hypot(w[0] - h.x, w[1] - h.y) < 8) this.wp++; } }
    if (a.x) { const l = this.of(id[a.x.at(-1)]).filter((e) => e.vis).sort((p, q) => p.y - q.y), f = l[0]; if (f) { const x = a.x[0] === '-' ? (f.x > 0 ? -150 : 150) : f.x; if (x > h.x + 7) K.add(39); if (x < h.x - 7) K.add(37); } }
    if (a.dodge) { const l = this.of(id[a.dodge]).filter((e) => e.vis && e.y < 60 && e.y > h.y - 30 && Math.abs(e.x - h.x) < 58).sort((p, q) => p.y - q.y)[0]; if (l) { let d = h.x >= l.x ? 1 : -1; if (Math.abs(h.x) > 175) d = -Math.sign(h.x); K.add(d > 0 ? 39 : 37); } }
    if (a.fly) { const f = near(a.fly), up = f && f.x > h.x - 40 && f.x < h.x + 190 ? (f.y > 10 ? f.y - 92 : f.y + 92) : 10; if (h.y < Math.max(-80, Math.min(85, up))) K.add(32); }
    if (a.steer) { const q = near(a.steer) || { x: 0, y: 0 }, w = (Math.atan2(q.x - h.x, q.y - h.y) * 180) / Math.PI, d = ((w - h.dir + 540) % 360) - 180; if (d > 6) K.add(39); if (d < -6) K.add(37); }
    if (a.mouse) { const to = flee(near(a.mouse) || { x: 0, y: 0 }); this.mouse.x = to.x; this.mouse.y = to.y; }
    if (a.turn) { const q = flee(near(a.turn) || { x: 0, y: 0 }, 85); const x = Math.abs(q.x - h.x), y = Math.abs(q.y - h.y); if (x > y) K.add(q.x > h.x ? 39 : 37); else K.add(q.y > h.y ? 38 : 40); }
    if (a.carry) { const i = near(a.carry[0]), f = near(a.carry[1]), q = i && Math.hypot(i.x - h.x, i.y - h.y) < 30 ? f : i; if (q) toward(q.x, q.y); }
    if (a.duo) { const i = near('i'), f = this.of('o2')[0]; if (a.duo === 'ball') { if (i.x < 40) toward(h.x, i.y, h, [87, 83, 65, 68], 12); if (i.x > 150) toward(f.x, i.y, f, undefined, 12); } else { toward(h.x, h.y, f); const c = this.t * 1.1; toward(Math.cos(c) * 170, Math.sin(c * 1.7) * 85, h, [87, 83, 65, 68]); } }
    if (a.still && !this.vars[a.still]) { if (h && this.t > 0.2) K.add(39); }
    if (a.space) {
      const f = near('f'), i = near('i'); let s = false;
      if (a.space === 'beat') s = true; if (a.space === 'jump') s = this.of('o2').some((e) => e.x - h.x > 20 && e.x - h.x < 74); if (a.space === 'under') s = !!i && Math.abs(i.x + Math.sin(rad(i.dir)) * 28 - h.x) < 16; if (a.space === 'clear') s = !!f && Math.abs(f.x - h.x) > 95 && every('kick', 1.2);
      if (a.space === 'hit' && i && Math.abs(i.x - h.x) < 14 && every('sp', 1)) this.press(32); if (a.space === 'mash' && every('sp', 0.13)) this.press(32); if (s) K.add(32);
    }
    if (a.click && this.t > 0.6 && every('ck', a.every || 1)) { const l = a.click === '*' ? this.of(this.rand() < 0.5 ? 'o2' : 'o3') : this.of(id[a.click]).filter((e) => e.vis), e = l.sort((p, q) => Math.hypot(p.x - h.x, p.y - h.y) - Math.hypot(q.x - h.x, q.y - h.y))[0]; if (e && (a.low === undefined || e.y < a.low)) { this.hand = { x: e.x, y: e.y, t: this.t }; this.tap(e); } }
    if (a.stamp) { if (every('to', 0.9)) this.goal = { x: this.rand() * 300 - 130, y: this.rand() * 190 - 80 }; if (this.goal) { this.mouse.x += (this.goal.x - this.mouse.x) * 0.12; this.mouse.y += (this.goal.y - this.mouse.y) * 0.12; } if (this.t % 0.9 > 0.7) this.mouse.down = true; }
    if (a.play && this.t > 1.2 && every('mu', 0.42)) this.press([65, 83, 68, 70][Math.floor(this.rand() * 4)]);
    if (this.asking && this.t - this.asking.at > 1.3) { if (a.answers) this.answer = a.answers[this.ai++ % a.answers.length]; else if (a.guess) { const g = Math.floor((this.lo + this.hi) / 2), v = this.vars[a.guess]; this.answer = g; if (g < v) this.lo = g + 1; else this.hi = g - 1; } else this.answer = 1; this.asking = null; }
  }
}
