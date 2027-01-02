// 타일 광장: 광장을 백·십·일로 나누어 곱하고 모두 더해요. 칸을 누르면 어떤 곱인지 보여 줘요
import { T, add, grp, box, cyl, label } from '../../../../hub/3d/toy.js';
import { clear, CARD, smooth } from './kit.js';
import { PadPlay } from './pad.js';
import { split } from './problems3b.js';
import { c } from '../tone.js';
import { josa } from './problems4.js';
import * as snd from '../sound.js';
const HUE = [['#F47C36', '#FFC12F', '#FFCD57'], ['#309C90', '#6BBD60', '#BCD87C']], W = (v) => (v > 99 ? 7 : v > 9 ? 5 : 3), H = (v, one) => (one ? 5 : v > 9 ? 5 : 3), D0 = new T.Object3D();
export class TileGame extends PadPlay {
  GO = '깔기'; side = 340; span = { w: 14.6, h: 7.4, y: 0.5, k: 1.25 }; spanN = { w: 11.4, h: 9, y: 0.6, k: 1.25 };
  cast = { me: [-10.6, 0, 3.6, 2.4, 0.5], king: [11.7, 0, 1.4, 0.3, -0.4], meN: [-6.6, 0, 7.6, 2, 0.5], kingN: [6.8, 0, 7.8, 0.22, -0.4] };
  build() { this.sq0 = grp(this.g); this.pad(); }
  set(q) { this.q ||= q; this.reset(); this.open = new Set(); this.wave = 0; this.layout(); }
  layout() {
    const q = this.q; if (!q) return; const G = this.sq0; clear(G); const A = split(q.a), B = split(q.b), ws = A.map(W), hs = B.map((v) => H(v, B.length < 2)), gap = 0.5, w = ws.reduce((a, b) => a + b + gap, -gap), h = hs.reduce((a, b) => a + b + gap, -gap), k = Math.min(this.narrow ? 13.6 / w : 16 / w, 9.6 / h, 1.45); G.scale.setScalar(k); G.position.set(this.narrow ? 0.8 : 0.6, 0.1, this.narrow ? 0.6 : 0.2); add(G, box(w + 1.3, 0.5, h + 1.3, 0.2), '#8B5C3F', 0, 0.1, 0);
    const bd = (t, x, z) => { const g = grp(G, x, 0.9, z); g.rotation.x = -0.75; add(g, box(0.9 + t.length * 0.62, 1.5, 0.25, 0.25), CARD); label(g, t, 1.1, '#4A2A1A', 0, 0, 0.16); }; this.Z = []; let z = -h / 2; B.forEach((b, r) => { let x = -w / 2; bd(String(b), -w / 2 - 0.7 - (0.9 + String(b).length * 0.62) / 2, z + hs[r] / 2); A.forEach((a, i) => { if (!r) bd(String(a), x + ws[i] / 2, -h / 2 - 1.3); const g = grp(G, x + ws[i] / 2, 0.4, z + hs[r] / 2), n = ws[i] * hs[r], m = new T.InstancedMesh(box(0.9, 0.3, 0.9, 0.08), new T.MeshStandardMaterial({ color: HUE[r][3 - A.length + i], roughness: 0.5 }), n); m.castShadow = m.receiveShadow = true; g.add(m); g.userData.i = this.Z.length; Object.assign(g, { m, w: ws[i], h: hs[r], a, b, tag: grp(g, 0, 1, 0) }); g.tag.rotation.x = -0.75; this.Z.push(g); x += ws[i] + gap; }); z += hs[r] + gap; }); this.Z.forEach((g) => { this.lay(g); this.mark(g); });
  }
  lay(g, k = -1) { let i = 0; for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) { const u = k < 0 ? 0 : Math.max(0, Math.min(1, k * 2.2 - (x + y) * 0.09 - g.userData.i * 0.12)); D0.position.set(x - (g.w - 1) / 2, Math.sin(u * 3.14) * 1.4, y - (g.h - 1) / 2); D0.rotation.set(u * 3.1416, 0, 0); D0.updateMatrix(); g.m.setMatrixAt(i++, D0.matrix); } g.m.instanceMatrix.needsUpdate = true; }
  /** 누른 칸: 어떤 곱인지. 한 번 틀린 뒤에는 그 칸의 답까지 */
  mark(g) { clear(g.tag); const on = this.open.has(g.userData.i); g.tag.visible = on; if (!on) return; const t = this.tries ? `${g.a}×${g.b}=${g.a * g.b}` : `${g.a}×${g.b}`, w = 0.8 + t.length * 0.5; add(g.tag, box(w, 1.35, 0.25, 0.25), CARD); label(g.tag, t, 0.95, '#4A2A1A', 0, 0, 0.16); }
  up(e) { if (this.state !== 'ask') return; const i = this.which(e, this.Z); if (i < 0) return; this.open.has(i) ? this.open.delete(i) : this.open.add(i); snd.pop(4 + i * 2); this.mark(this.Z[i]); }
  async go() {
    const q = this.q, v = +this.val[0]; this.memo(false); this.act(); snd.tap(); await this.run(0.3, () => {}); if (v !== q.want) { this.tries++; this.Z.forEach((g, i) => { this.open.add(i); this.mark(g); }); this.tries--; this.sad = 1; this.reset(); this.wrong(`${josa(String(v), '은', '는')} 아니에요.`); return this.ready(); }
    this.open.clear(); this.Z.forEach((g) => this.mark(g)); this.right(0, 3, 0); this.ar.shout(`${q.a} × ${q.b} = ${v}`, '#FFE07A'); if (!this.ar.calm) await this.run(1.5, (k) => this.Z.forEach((g) => this.lay(g, k))); else await this.run(1.2, () => {}); void smooth; void cyl; this.next();
  }
}
