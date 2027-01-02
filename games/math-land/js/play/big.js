// 숫자 자판 달리기: 읽을 때는 멈춰 있고, 맞는 자판을 밟으면 별 길이 열려요. 저절로 가지 않고, 아이가 누른 자판이면 옆이든 뒤든 먼 곳이든 통통 뛰어 찾아가요
import { T, add, grp, box, label, shape } from '../../../../hub/3d/toy.js';
import { Play, clear, ease, el } from './kit.js';
import { c, COL, POP } from '../tone.js';
import { star } from '../props.js';
import { slide } from '../chase/music.js';
import * as snd from '../sound.js';
const P = 8.2, X = [-8.4, 0, 8.4], SEG = 7, KEY = ['#F0B8A0', '#F4D48E', '#BFD29A', '#9CC9BC', '#F2C07E', '#E3A6A0'], TUNE = [0, 2, 4, 7, 9, 12, 14, 16];
export class BigGame extends Play {
  long = true; lane = 1; row = 0; gems = 0; hot = 0;
  build() {
    this.me.scale.setScalar(1); this.box.scale.setScalar(3.7); this.keysAt = []; const g = this.g, base = add(g, box(27.5, 1, P * 40, 0.4), c.dark, 0, 0.1, -P * 17.5); base.receiveShadow = true; for (const s of [-1, 1]) for (let i = 0; i < 20; i++) add(g, box(3.2, 3 + (i * 7) % 4, P * 2 - 0.6, 0.4), COL[(i + (s > 0) * 2) % 6], s * 16.4, 1.2, -i * P * 2 + P);
    const WAY = [[1, 0, 0, 1, 2], [1, 2, 1, 0, 0], [1, 2, 2, 1, 0], [1, 0, 1, 2, 1], [1, 2, 1, 0, 1]]; const gem = shape(star(1.35), 0.5, 0.08), rock = box(5, 3, 3.6, 0.6), ball = new T.SphereGeometry(2.1, 8, 6); this.rows = []; for (let r = 0; r <= 5 * SEG; r++) { const k = r % SEG, z = -r * P, o = { z, k, tiles: [], gem: null, bad: -1 }; if (k === 0) { const q = grp(g, 0, 0, z); add(q, box(26, 2.6, 7.2, 0.7), c.teal, 0, 1.3, 0); add(q, box(24, 0.3, 5.8, 0.14), '#2F8A82', 0, 2.55, 0); o.tiles = [q, q, q]; } else for (let l = 0; l < 3; l++) { const q = grp(g, X[l], 0, z), col = k === 1 ? '#F4E3C4' : KEY[(r + l * 2) % 6]; add(q, box(7.8, 2.6, 7.2, 0.7), col, 0, 1.3, 0); const t = add(q, box(6.6, 0.3, 5.9, 0.14), new T.MeshStandardMaterial({ color: k === 1 ? '#FFF4DC' : '#FFF1DA', roughness: 0.5 }), 0, 2.6, 0); q.userData = { r, l, t, dip: 0 }; o.tiles.push(q); } if (k > 1) { const l = WAY[((r / SEG) | 0) % 5][k - 2]; o.gemAt = l; o.gem = add(g, gem, POP.star, X[l], 5.4, z); o.ball = add(g, ball, '#fff', X[l], 5, z); o.ball.visible = false; o.ball.userData = { r, l }; if (this.item.s && (k === 3 || k === 5)) { o.bad = (l + 1 + (r % 2)) % 3; o.rock = add(g, rock, POP.king, X[o.bad], 4.2, z); o.rock.userData = { r, l: o.bad }; } } this.rows.push(o); }
    this.box.position.set(0, 2.7, 0); this.ry = this.yaw = Math.PI; this.nums = grp(g); this.count = el('p', 'pl-gem'); this.count.hidden = true; this.hud.append(this.count); this.keys([{ k: 'l', t: '◀', label: '왼쪽 자판', any: 1 }, { k: 'go', t: '밟기', go: 1, any: 1 }, { k: 'r', t: '▶', label: '오른쪽 자판', any: 1 }]);
  }
  code(e) { return { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', Space: 'go', ArrowUp: 'go', KeyW: 'go', ArrowDown: 'back', KeyS: 'back', Digit1: '1', Digit2: '2', Digit3: '3' }[e.code]; }
  set(q) { clear(this.nums); this.row = this.rows.indexOf(this.rows.find((o, i) => i === Math.max(0, this.i) * SEG)); const o = this.rows[this.row + 1]; this.out = [false, false, false]; this.marks = q.opts.map((t, l) => { o.tiles[l].userData.t.material.color.set(POP.star); const m = label(this.nums, t, 2.7, '#2E1509', X[l], 2.8, o.z, [-Math.PI / 2, 0, 0]), w = m.geometry.parameters.width; if (w > 6.3) m.scale.setScalar(6.3 / w); if (m.scale.x < 0.72) m.scale.y = 0.78; return m; }); this.lane = 1; }
  press(k) { if (this.state === 'dash') { const [a, l] = this.goal; return this.go(a + (k === 'go') - (k === 'back'), k === 'l' ? l - 1 : k === 'r' ? l + 1 : k > 0 ? k - 1 : l); } if (k === 'back') return; if (this.state !== 'ask') return; if (k === 'l' || k === 'r') { this.lane = Math.max(0, Math.min(2, this.lane + (k === 'l' ? -1 : 1))); snd.tap(); this.hop(X[this.lane], 2.7, this.rows[this.row].z, 1.4, 0.2).then(() => { this.ry = Math.PI; }); } else this.pick(k === 'go' ? this.lane : k - 1); }
  async pick(l) {
    if (this.out[l]) return this.ar.say('이 자판은 아니었어요. 다른 수를 봐요', '#F98F3F', 1600); this.act(); this.lane = l; const o = this.rows[this.row + 1], q = this.q, ok = q.opts[l] === q.ok, u = o.tiles[l].userData; await this.hop(X[l], 2.7, o.z, 4, 0.46);
    if (!ok) { u.sink = 1; this.sad = 1.2; this.shake = 0.4; slide(300, 90, 0.35, 'square', 0.06); const b = this.box.position; await this.run(0.3, (k) => { b.y = 2.7 - Math.sin(k * 1.57) * 2.2; }); this.out[l] = true; u.t.material.color.set('#B9A78A'); this.marks[l].material.opacity = 0.35; this.hot = 0; await this.hop(0, 2.7, this.rows[this.row].z, 7, 0.6, { spin: -1 }); u.sink = 0; this.lane = 1; this.ry = Math.PI; this.wrong(); return this.ready(); }
    u.dip = 1; u.t.material.color.set('#7FD39A'); this.right(X[l], 4, o.z); if (this.tries) this.hot = 0; else this.hot++; if (this.hot > 1) this.ar.shout(`연속 ${this.hot}번!`, '#FFE07A'); await this.run(0.45, () => {}); this.dash();
  }
  // ---------- 별 길: 누른 자판이면 어디든 ----------
  dash() { this.state = 'dash'; this.at1 = 1; this.busy = false; this.goal = [1, this.lane]; this.hud.classList.remove('hold'); this.askEl.classList.add('away'); this.signs(['◀', '앞으로', '▶'], ['왼쪽 칸으로 뛰기', '앞으로 뛰기', '오른쪽 칸으로 뛰기']); this.tally(); this.count.hidden = false; }
  signs(t, l) { [...this.foot.querySelectorAll('button')].forEach((b, i) => { b.textContent = t[i]; b.setAttribute('aria-label', l[i]); }); }
  tally() { this.count.textContent = this.told ? `★ ${this.gems}` : '가고 싶은 자판을 눌러 별을 모아요'; }
  rocky(k, l) { const o = this.rows[this.row + k]; return l === o.bad && o.rock.visible && !o.fly; }
  /** 지금 자리에서 누른 곳까지 가는 길의 첫 칸. 옆·앞뒤·비스듬히 한 칸씩 가고, 지우개는 비켜 가요 */
  way() {
    const [gk, gl] = this.goal, d = { [gk * 3 + gl]: 0 }, near = (k, l, f) => { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if ((a || b) && k + a > 0 && k + a < SEG + (gk === SEG) && l + b >= 0 && l + b < 3) f(k + a, l + b, 1 + Math.abs(b) * 0.01); };
    for (let n = 0; n < 21; n++) for (let k = 1; k <= SEG; k++) for (let l = 0; l < 3; l++) { const v = d[k * 3 + l]; if (v === undefined) continue; const c = v + (this.rocky(k, l) && (k !== gk || l !== gl) ? 9 : 0); near(k, l, (a, b, w) => { const i = a * 3 + b; if (!(d[i] <= c + w)) d[i] = c + w; }); }
    let best = null, m = 1e9; near(this.at1, this.lane, (k, l, w) => { const v = d[k * 3 + l] + w + (this.rocky(k, l) && (k !== gk || l !== gl) ? 9 : 0); if (v < m) { m = v; best = [k, l]; } }); return best;
  }
  /** k번째 줄 l번째 자판으로. 가는 중에 다른 곳을 누르면 거기로 바꿔 가요 */
  async go(k, l) {
    k = Math.max(1, Math.min(SEG, k)); l = k === SEG ? 1 : Math.max(0, Math.min(2, l)); this.goal = [k, l]; this.told = 1; if (this.busy || (k === this.at1 && l === this.lane)) return; this.busy = true;
    while (this.at1 !== this.goal[0] || this.lane !== this.goal[1]) { const [a, b] = this.way(); this.at1 = a; this.lane = b; await this.hop(a === SEG ? 0 : X[b], 2.7, this.rows[this.row + a].z, 2.8, 0.25, { tune: a }); if (a === SEG) return this.arrive(); await this.land(a, b); }
    this.busy = false;
  }
  async land(k, l) {
    const r = this.row + k, o = this.rows[r], b = this.box.position; snd.pop(TUNE[(r + l) % 8]); const u = o.tiles[l].userData; u.dip = 1; u.t.material.color.set('#FFE48A'); if (l === o.gemAt && o.gem.visible) { this.gems++; o.gem.visible = false; snd.pop(14); this.fx.burst(b.x, 5, b.z, { n: 14, power: 7, size: 0.28 }); this.fx.ring(b.x, 3.2, b.z, 4, '#FFF3B8', { life: 0.3 }); } else if (this.rocky(k, l)) { o.fly = 0.01; this.sad = 0.7; this.shake = 0.35; slide(240, 100, 0.2, 'square', 0.06); this.fx.burst(b.x, 4, b.z, { n: 14, power: 8, colors: [0xF5849A, 0xFFFFFF] }); await this.run(0.3, () => {}); }
    this.tally();
  }
  /** 누른 점이 어느 자판인지. 별과 지우개를 누르면 그 아래 자판이에요 */
  spot(e) {
    const R = this.rows.slice(this.row + 1, this.row + SEG + 1), h = this.hit(e, R.flatMap((o) => [o.gem?.visible && o.ball, o.rock?.visible && !o.fly && o.rock].filter(Boolean))); if (h) return [h.object.userData.r - this.row, h.object.userData.l];
    const { origin: o, direction: d } = this.ray.ray; if (d.y > -0.03) return null; const s = (2.7 - o.y) / d.y, x = o.x + d.x * s; return [Math.round(-(o.z + d.z * s) / P) - this.row, x < -4.2 ? 0 : x > 4.2 ? 2 : 1];
  }
  async arrive() { this.act(); this.lane = 1; this.fx.ring(0, 2.9, this.box.position.z, 6, '#FFF6DC', { life: 0.35 }); this.signs(['◀', '밟기', '▶'], ['왼쪽 자판', '밟기', '오른쪽 자판']); await this.run(0.35, () => {}); this.ry = Math.PI; this.count.hidden = true; this.askEl.classList.remove('away'); this.next(); }
  down(e) { this.touch = [e.clientX, e.clientY]; } moveTo(e) { const a = this.touch; if (a && this.state === 'dash' && Math.abs(e.clientX - a[0]) > 30) { this.press(e.clientX > a[0] ? 'r' : 'l'); this.touch = null; this.moved = 1; } }
  up(e) { const a = this.touch; this.touch = null; if (this.moved) { this.moved = 0; return; } if (!a) return; if (this.state === 'dash') { const s = this.spot(e); if (s) this.go(...s); return; } if (this.state !== 'ask') return; const h = this.hit(e, this.rows[this.row + 1].tiles); let o = h?.object; while (o && o.userData.l === undefined) o = o.parent; if (o) this.pick(o.userData.l); }
  tick(dt, t) { const calm = this.ar.calm, b = this.box.position; for (const o of this.rows) { if (o.gem?.visible) { o.gem.rotation.y = calm ? 0 : Math.sin(t * 2.4 + o.z) * 0.5; o.gem.position.y = 5.4 + (calm ? 0 : Math.sin(t * 3 + o.z) * 0.3); } if (o.fly) { o.fly += dt; o.rock.position.y += (14 - o.fly * 30) * dt; o.rock.position.x += 12 * dt * (X[o.bad] < 0 ? -1 : 1); o.rock.rotation.z += dt * 9; if (o.fly > 1.2) { o.rock.visible = false; o.fly = 0; } } const dash = this.state === 'dash', gz = dash && o === this.rows[this.row + this.goal[0]]; if (o.k) for (const q of o.tiles) { const u = q.userData; const aim = gz && u.l === this.goal[1] && this.busy; u.t.material.emissive.set(aim ? '#8A5A10' : '#000000'); u.dip = Math.max(0, u.dip - dt * 4); q.position.y = ease(q.position.y, u.sink ? -2.2 : aim ? 0.45 : -Math.sin(u.dip * Math.PI) * 0.6, Math.min(1, dt * 16)); } } if (this.state !== 'over') { const z = this.rows[Math.min(5 * SEG, this.row + (this.state === 'ask' || this.state === 'wait' ? 2 : 7))].z; Object.assign(this.kx, { x: ease(this.kx.x, this.state === 'dash' || this.state === 'act' ? Math.sin(t * 0.8) * 5 : 10.5, Math.min(1, dt * 3)), y: 3, z: ease(this.kx.z || z, z, Math.min(1, dt * 3)), s: 0.42, ry: -0.25 }); } }
  view() { const b = this.box.position, go = this.state === 'dash', n = this.narrow, z = this.state === 'ask' || this.state === 'wait' ? this.rows[this.row].z : b.z; return n ? [[0, 58, z + 48], [0, 1, z - (go ? 15 : 11)]] : [[0, go ? 15 : 20, z + (go ? 21 : 18)], [0, 2.4, z - (go ? 13 : 10)]]; }
}
