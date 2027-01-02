// 둥근 방패: 지름과 반지름으로 원주와 넓이를 구해 방패를 완성해요
import { T, add, grp, box, cyl, ball, tor, shape } from '../../../../hub/3d/toy.js';
import { clear } from './kit.js';
import { PadPlay } from './pad.js';
import { tag, HINT } from './pick.js';
import { c } from '../tone.js';
import { josa } from './problems4.js';
import { slide } from '../chase/music.js';
import * as snd from '../sound.js';
const A = '#D9603F', B = '#E9A63A', PALE = '#EBDDB8', sec = (r, a, b) => { const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(Math.cos(a) * r, Math.sin(a) * r); s.absarc(0, 0, r, a, b, false); s.lineTo(0, 0); return s; };
export class ShieldGame extends PadPlay {
  GO = '완성'; side = 340; dot = true; span = { w: 20, h: 10.4, y: 5.4, k: 0.1 }; spanN = { w: 15, h: 12.6, y: 5.8, k: 0.1 }; cast = { me: [-9.4, 0, 3.4, 2.5, 0.5], king: [9.6, 0, 2.6, 0.31, -0.4], meN: [-5.8, 0, 7, 2, 0.5], kingN: [6, 0, 7, 0.22, -0.4] };
  build() { const g = this.g; add(g, box(24, 11.6, 0.8, 0.5), '#B98F60', 0, 5.8, -4); add(g, box(23, 0.6, 0.5, 0.2), '#D6B07A', 0, 10.6, -3.4); for (const x of [-9, 9]) { const s = grp(g, x, 7.4, -3.3); add(s, cyl(1.9, 1.9, 0.3, 36), x < 0 ? c.teal : c.leaf, 0, 0, 0, [Math.PI / 2, 0, 0]); add(s, tor(1.9, 0.18), c.gold, 0, 0, 0.1); add(s, ball(0.5, 18), c.gold, 0, 0, 0.2); } add(g, box(7, 1, 3, 0.3), '#8A5233', 0, 0.5, -0.6); this.art = grp(g); this.pad(); }
  boxes(q) { return [/넓이/.test(q.ask) ? 'cm²' : /몇 배/.test(q.ask) ? '배' : 'cm']; }
  set(q) { this.q ||= q; this.reset(); this.layout(); }
  layout() {
    const q = this.q; if (!q) return; const f = q.fig, N = this.narrow, G = this.art, R = (this.R0 = N ? 4.1 : 4.2); clear(G); this.w = []; const g = (this.disk = grp(G, 0, 5.5, 0)), line = (x0, y0, x1, y1, k = '#FFF6E2') => { add(g, box(Math.hypot(x1 - x0, y1 - y0), 0.16, 0.12, 0.04), k, (x0 + x1) / 2, (y0 + y1) / 2, 0.5, [0, 0, Math.atan2(y1 - y0, x1 - x0)]); for (const [x, y] of [[x0, y0], [x1, y1]]) add(g, ball(0.18, 12), k, x, y, 0.5); }, t = (s, x, y, hot) => tag(g, s, x, y, 0.8, N ? 1.1 : 1.15, hot ? { col: HINT } : {});
    if (f.k === 'roll') { add(g, tor(R * 0.86, 0.34), A, 0, 0, 0); for (let i = 0; i < 4; i++) add(g, box(R * 1.7, 0.16, 0.16, 0.05), B, 0, 0, 0, [0, 0, i * Math.PI / 4]); line(-R * 0.86, 0, R * 0.86, 0); t(`${f.d}cm`, 0, 1); return; }
    if (f.k === 'half') { add(g, shape(sec(R * 1.15, 0, Math.PI), 0.4, 0.05), A, 0, -1.8, 0); g.children[0].position.y = -1.8; line(0, -1.8, R * 1.15, -1.8); t(`${f.r}cm`, R * 0.58, -0.8); return; }
    if (f.k === 'square') { add(g, box(R * 2, R * 2, 0.4, 0.05), A, 0, 0, -0.1); add(g, cyl(R, R, 0.4, 64), PALE, 0, 0, 0.12, [Math.PI / 2, 0, 0]); line(0, 0, R, 0, '#4A2A1A'); t(`${f.r}cm`, R * 0.5, 0.95); return; }
    const n = 16; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, k = grp(g); add(k, shape(sec(R, -Math.PI / n, Math.PI / n), 0.4, 0), i % 2 ? A : f.k === 'ring' ? A : B, 0, 0, 0); k.rotation.z = a; k.a = a; this.w.push(k); } this.rim = add(g, tor(R, 0.2), c.gold, 0, 0, 0.1); if (f.k === 'ring') { const b = R * Math.max(0.26, f.b / f.r); add(g, cyl(b, b, 0.5, 48), PALE, 0, 0, 0.08, [Math.PI / 2, 0, 0]); line(0, 0, 0, -R); t(`${f.r}cm`, 0.1, -R * 0.68); line(0, 0, b * 0.8, b * 0.6, '#4A2A1A'); t(`${f.b}cm`, b * 0.3, b * 0.75 + 0.7); return; }
    if (f.r) { line(0, 0, R, 0); t(`${f.r}cm`, R / 2, 0.95); } else if (f.d) { line(-R, 0, R, 0); t(`${f.d}cm`, 0, 0.95); } if (f.ask) { line(f.ask === 'd' ? -R : 0, 0, R, 0); t('□', f.ask === 'd' ? 0 : R / 2, 0.95, 1); } if (f.c) t(`원주 ${f.c}cm`, 0, -R + 0.1);
  }
  async go() {
    const q = this.q, v = Math.round(+this.val[0] * 1000); this.memo(false); this.act(); snd.tap(); await this.run(0.5, (u) => { this.disk.rotation.z = Math.sin(u * 9) * 0.08 * (1 - u); }); if (v !== q.want) { this.sad = 1; const s = this.val[0]; this.reset(); this.wrong(`${josa(s, '은', '는')} 아니에요.`); return this.ready(); }
    this.right(0, 6, 2); this.ar.shout(`${v / 1000}${this.boxes(q)[0]}!`, '#FFE07A'); if (this.ar.calm) await this.run(1.2, () => {}); else if (/넓이/.test(q.ask) && this.w.length && q.fig.k === 'disc') { const L = this.w, R = this.R0, n = L.length, w = R * Math.PI / n, z = this.disk.children.filter((m) => !L.includes(m)); z.forEach((m) => { m.visible = false; }); await this.run(1.3, (u) => { const k = u * u * (3 - 2 * u); L.forEach((g, i) => { const up = i % 2, r = (up ? 1 : -1) * Math.PI / 2, from = g.a > Math.PI ? g.a - Math.PI * 2 : g.a; g.rotation.z = from + (r - from) * k; g.position.set((i - (n - 1) / 2) * w * k, (up ? -1 : 1) * R / 2 * k, 0); }); }); await this.run(0.9, () => {}); } else { slide(200, 500, 0.9, 'sine', 0.05); await this.run(1.3, (u) => { this.disk.rotation.z = -u * u * (3 - 2 * u) * Math.PI * 2; this.disk.position.x = Math.sin(u * Math.PI * 2) * 1.6; }); } this.next();
  }
}
