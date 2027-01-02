// 사탕 병 나누기: 비에 맞게 두 친구의 사탕 병을 채워요. 맞으면 두 친구가 폴짝폴짝 뛰어요
import { T, add, grp, cyl, friend3d } from '../../../../hub/3d/toy.js';
import { clear, ease } from './kit.js';
import { PadPlay } from './pad.js';
import { tag, HINT } from './pick.js';
import { c } from '../tone.js';
import { slide } from '../chase/music.js';
import * as snd from '../sound.js';
const GLASS = new T.MeshStandardMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.22, roughness: 0.1, depthWrite: false }), CANDY = [['#F0604D', '#FFC53D', '#F58FA3'], ['#35ADA0', '#FFC53D', '#8CC063']], FLOORS = 11, EACH = 8, H = 0.5;
export class JarGame extends PadPlay {
  GO = '채우기'; side = 340; span = { w: 21, h: 9.8, y: 4.9, k: 0.14 }; spanN = { w: 16.6, h: 13, y: 5.2, k: 0.14 }; cast = { me: [-10.4, 0, 3, 2.4, 0.5], king: [10.4, 0, 1.4, 0.3, -0.4], meN: [-5.8, 0, 11, 1.9, 0.5], kingN: [5.8, 0, 11, 0.2, -0.4] };
  boxes(q) { return q.sum ? ['왼쪽', '오른쪽'] : q.two ? ['전항', '후항'] : ['□']; }
  build() {
    const g = this.g; this.jars = [-1, 1].map((s, i) => { const k = grp(g, s * 5.6, 0, 0); add(k, cyl(2, 2.1, 0.6, 32), c.gold, 0, 0.9, 0); add(k, cyl(1.8, 1.8, 5.7, 32), GLASS, 0, 4, 0); add(k, cyl(2, 2, 0.6, 32), c.red, 0, 7, 0);
      // 사탕은 한 층에 여덟 알씩. 비만큼 아래층부터 차올라요
      k.cand = Array.from({ length: FLOORS }, (_, y) => { const f = grp(k, 0, 1.55 + y * H, 0); for (let j = 0; j < EACH; j++) { const a = (j < 6 ? j / 6 : j / 2) * 6.283 + y * 0.52, r = j < 6 ? 1.2 : 0.45; add(f, new T.SphereGeometry(0.5, 14, 10), CANDY[i][(j + y * 2) % 3], Math.sin(a) * r, 0, Math.cos(a) * r).castShadow = false; } f.visible = false; return f; }); k.lv = 0.02; k.t = grp(k); return k; });
    this.pals = []; const ids = ['gom', 'dwaeji', 'daram'].filter((v) => v !== this.who).slice(0, 2); ids.forEach(async (id, i) => { const f = await friend3d(id), b = grp(g, i ? 1.9 : -1.9, 0, 0.4); b.add(f); b.scale.setScalar(3.1); b.rotation.y = i ? -0.14 : 0.14; b.f = f; this.pals[i] = b; }); this.pad();
  }
  set(q) { this.q ||= q; this.reset(); this.layout(); }
  /** 병에 보일 수: 적은 답이 있으면 그 수 */
  num(i) { const q = this.q, v = q.pair[1][i]; if (v !== null) return v; return this.val[q.two ? i : 0] === '' ? null : +this.val[q.two ? i : 0]; }
  layout() { const q = this.q; if (!q || !this.jars) return; const N = this.narrow, mx = Math.max(...[q.pair[1], q.want].flat().filter((v) => v !== null), ...(q.pair[0] || []).filter((v) => v !== null)); this.mx = mx * 1.06; this.jars.forEach((k, i) => { k.position.x = (i ? 1 : -1) * (N ? 5.3 : 5.8); clear(k.t); const a = q.pair[0]?.[i], b = q.pair[1][i], n = this.num(i); if (q.pair[0]) tag(k.t, a === null ? (this.val[0] || '□') : String(a), 0, 8.3, 0.6, 1.25, a === null ? { col: HINT } : {}); tag(k.t, n === null ? '□' : String(n), 0, 0.9, 2.3, 1.25, b === null ? { col: HINT } : {}); k.to = n === null ? 0 : Math.min(1, n / this.mx); }); }
  show() { super.show(); if (this.jars && this.q) this.layout(); }
  async go() {
    const q = this.q, v = this.val.map(Number); if (q.two && this.val[1] === '') return this.ar.say('두 칸을 모두 적어요', '#F98F3F', 1700); this.memo(false); this.act(); snd.tap(); slide(180, 320, 0.6, 'sine', 0.06); await this.run(0.7, () => {}); const ok = q.want.every((w, i) => w === v[i]), no = (n) => `${n}${'2459'.includes(String(n).at(-1)) ? '는' : '은'}`;
    if (!ok) { this.sad = 1; const near = q.two && !q.sum && v[0] * q.want[1] === v[1] * q.want[0] && v[0], all = v[0] + v[1]; await this.run(0.4, (u) => { this.pals.forEach((b) => { b.rotation.z = Math.sin(u * 12) * 0.12; }); }); this.pals.forEach((b) => { b.rotation.z = 0; }); this.reset(); this.wrong(near ? '비율은 같아요. 더 간단하게 나타내요.' : q.sum && all !== q.sum ? `더하면 ${all}, 모두 ${q.sum}개를 나누어야 해요.` : q.two ? `${v[0]} : ${no(v[1])} 아니에요.` : `${no(v[0])} 아니에요.`); return this.ready(); }
    this.right(0, 6, 2); this.ar.shout(q.two ? `${q.want[0]} : ${q.want[1]}!` : `${q.want[0]}!`, '#FFE07A'); this.joy = 1; this.pals.forEach((b) => b.f.mood('cheer')); await this.run(1.5, () => {}); this.joy = 0; this.pals.forEach((b) => b.f.mood('smile')); this.next();
  }
  tick(dt, t) { const k = 1 - Math.exp(-7 * dt), j = this.joy && !this.ar.calm; this.jars.forEach((g) => { g.lv = ease(g.lv, g.to || 0, k); const n = g.lv < 0.01 ? 0 : Math.max(1, Math.round(g.lv * FLOORS)); g.cand.forEach((f, y) => { f.visible = y < n; }); }); this.pals.forEach((b, i) => { b.position.y = j ? Math.abs(Math.sin(t * 8 + i)) * 1.3 : 0; }); }
}
