// 징검다리 폴짝: 한 번에 뛸 거리를 셈하면 그 간격으로 징검돌이 놓여요. 딱 맞으면 아이가 직접 눌러서 건너요
import { T, add, grp, cyl, box, label, shape, canvas, rn } from '../../../../hub/3d/toy.js';
import { clear, ease, el } from './kit.js';
import { PadPlay } from './pad.js';
import { dot } from './problems6.js';
import { star } from '../props.js';
import { c, POP } from '../tone.js';
import { slide } from '../chase/music.js';
import * as snd from '../sound.js';
const A = -11, B = 11, Y = 3.4;
export class DecGame extends PadPlay {
  GO = '놓기'; dot = true; boxes() { return ['한 번에']; }
  wide = [[0, 21, 41], [0, 3.2, 0]]; tall = [[0, 34, 84], [0, 12, 0]]; at1 = 0;
  view() { return innerHeight < 561 && !this.narrow ? [[0, 22, 54], [0, 5, 0]] : super.view(); }
  build() {
    const g = this.g, wave = canvas(1024, 256, (x) => { x.fillStyle = '#2C7F78'; x.fillRect(0, 0, 1024, 256); x.lineCap = 'round'; for (let i = 0; i < 70; i++) { x.strokeStyle = `rgba(214,244,226,${0.08 + rn(i) * 0.2})`; x.lineWidth = 3; const a = rn(i + 5) * 1000, b = rn(i + 9) * 250; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + 22, b - 7, a + 44, b); x.stroke(); } }); wave.wrapS = wave.wrapT = T.RepeatWrapping; this.wave = wave; const w = new T.Mesh(new T.PlaneGeometry(B - A + 1, 13).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: wave, roughness: 0.25 })); w.position.set(0, 1.5, 0); w.receiveShadow = true; g.add(w); for (const s of [-1, 1]) { add(g, box(7.4, Y, 14, 0.5), '#8A5A36', s * (B + 3.7), Y / 2, 0); add(g, box(7.5, 0.5, 14.1, 0.24), '#6C8A45', s * (B + 3.7), Y - 0.1, 0); add(g, box(B - A, 1.9, 0.6, 0.2), '#8A5A36', 0, 0.9, s * 6.6); } this.rule = grp(g); this.stones = grp(g); this.flag = grp(g, B + 5, Y, -3); add(this.flag, cyl(0.16, 0.16, 6), c.wood, 0, 3, 0); add(this.flag, box(3.4, 2, 0.2, 0.1), POP.go, 1.7, 5, 0); this.box.scale.setScalar(2.9); Object.assign(this.kx, { x: B + 3.6, y: Y + 0.1, z: -4.4, s: 0.3, ry: -0.5 }); this.pad(); this.count = el('p', 'pl-gem'); this.count.hidden = true; this.hud.append(this.count); this.home();
  }
  home() { this.box.position.set(A - 1.6, Y + 0.15, 1); this.ry = 1.2; this.at1 = this.goal = 0; }
  set(q) { this.q ||= q; clear(this.rule); clear(this.stones); const r = this.rule; add(r, box(B - A, 0.9, 0.5, 0.15), '#D9A035', 0, 2.1, 7.2); for (let i = 0; i <= 10; i++) add(r, box(0.14, i % 5 ? 0.34 : 0.6, 0.1, 0.03), c.dark, A + i * 2.2, 2.3, 7.5); const m = label(r, `${dot(q.L)} m`, 2, '#4A2A1A', 0, 1.1, 7.9), w = m.geometry.parameters.width; add(r, box(w + 1.2, 1.9, 0.3, 0.14), '#FFF1D2', 0, 1.15, 7.6); this.reset(); this.home(); }
  async go() {
    const q = this.q, v = Math.round(+this.val[0] * 100), u = (B - A) / q.L; if (!(v > 0)) return this.ar.say('0보다 큰 수를 적어요', '#F98F3F', 1600); if (+this.val[0] * 100 !== v && Math.abs(+this.val[0] * 100 - v) > 1e-6) return this.ar.say('소수 둘째 자리까지만 적어요', '#F98F3F', 1800); this.memo(false); this.act(); clear(this.stones); const at = (i) => A + i * v * u, ok = v === q.want; this.st = []; for (let i = 1; i <= q.n; i++) { const x = Math.min(at(i), B + 9 + i), last = i === q.n && ok, s = grp(this.stones, last ? B + 2 : x, 16, 1), water = x < B + 0.3 && !last; if (!last) { const wd = Math.min(1.25, Math.max(0.5, v * u * 0.42)); add(s, cyl(wd, wd * 1.1, 1.9, 30), i % 2 ? '#E7C27C' : '#D9A860', 0, -0.95, 0); } const gem = add(s, shape(star(0.85), 0.34, 0.08), POP.star, 0, last ? 2.8 : 2.2, 0); this.st.push({ s, gem, x: last ? B + 2 : x, y: water ? 2.9 : Y + (last ? 0.15 : 1.9) }); }
    const all = 0.35 + q.n * 0.12; let n = 0; await this.run(all, (k) => this.st.forEach((o, i) => { const s = Math.max(0, Math.min(1, (k * all - i * 0.12) / 0.35)); o.s.position.y = ease(16, o.y, s * s); if (s === 1 && i >= n) { n = i + 1; snd.plop(); this.fx.burst(o.x, o.y, 1.5, { n: 7, power: 5, size: 0.22, colors: [0xD6F4E2, 0xFFFFFF] }); } }));
    if (!ok) { const less = v < q.want; this.sad = 1.3; slide(300, 90, 0.35, 'square', 0.06); this.shake = 0.3; await this.run(0.9, () => {}); await this.run(0.4, (k) => this.st.forEach((o) => { o.s.position.y = o.y - k * 5; })); clear(this.stones); const r = v / q.want; this.wrong(Math.abs(r - 10) < 0.01 || Math.abs(r - 0.1) < 0.001 || Math.abs(r - 100) < 0.1 ? '소수점 자리를 다시 봐요.' : less ? '강 건너까지 못 가요. 조금 모자라요.' : '강보다 더 멀리 가요.'); this.fresh = 1; return this.ready(); }
    this.right(0, 8, 2); this.ar.shout(`한 번에 ${dot(v)} m!`, '#FFE07A'); this.keys([{ k: 'hop', t: '폴짝!', go: 1, any: 1, label: '다음 돌로 뛰기' }]); this.told || this.ar.say('이제 직접 건너요. 돌을 누르거나 「폴짝」을 눌러요', '#FFD23D', 2600); this.told = 1; this.state = 'dash'; this.hud.classList.remove('hold');
  }
  press(k) { if (this.state === 'dash') return this.walk(this.goal + 1); if (k !== 'hop') super.press(k); }
  code(e) { return this.state === 'dash' ? { Space: 'hop', Enter: 'hop', ArrowRight: 'hop' }[e.code] : super.code(e); }
  up(e) { if (this.state !== 'dash') return; const x = this.plane(e, 1)[0]; let b = 0, d = Math.abs(x - (A - 1.6)); this.st.forEach((o, i) => { const v = Math.abs(o.x - x); if (v < d || (i === this.st.length - 1 && x > B)) { d = v; b = i + 1; } }); this.walk(b); }
  /** 누른 돌까지 하나씩 폴짝폴짝. 뒤로도 갈 수 있어요 */
  async walk(k) { this.goal = Math.max(0, Math.min(this.st.length, k)); if (this.busy) return; this.busy = true; while (this.at1 !== this.goal) { this.at1 += Math.sign(this.goal - this.at1); const o = this.st[this.at1 - 1]; await this.hop(o ? o.x : A - 1.6, o ? o.y + 0.02 : Y + 0.15, 1, 3.4, 0.32, { tune: this.at1 }); if (!o) continue; snd.pop(this.at1 * 2 + 3); o.s.position.y = o.y - 0.25; this.run(0.25, (q) => { o.s.position.y = o.y - 0.25 * (1 - q); }); if (o.gem.visible) { o.gem.visible = false; this.fx.burst(o.x, o.y + 2, 1, { n: 12, power: 6, size: 0.26 }); } if (this.at1 === this.st.length) { this.busy = false; return this.land(); } } this.busy = false; }
  async land() { this.act(); this.cheer = 1.6; this.fx.ring(B + 2, Y + 1, 1, 6, '#FFF3B8', { life: 0.4 }); snd.great(); await this.run(0.9, () => {}); this.pad(); this.next(); }
  tick(dt, t) { if (!this.ar.calm) { this.wave.offset.x = Math.sin(t * 0.3) * 0.04; this.wave.offset.y = t * 0.03; } this.st?.forEach((o, i) => { o.gem.rotation.y = this.ar.calm ? 0 : Math.sin(t * 2.4 + i) * 0.5; }); }
}
