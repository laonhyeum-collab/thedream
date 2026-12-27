// 🎬 「게임 섞기」 미리보기: 고른 게임의 진짜 블록을 sim.js 로 읽어 혼자 놀게 하고 그려요. 엔트리 실행이 아니라 맛보기예요
import { picUrl } from './pics.js';
import { sample, styleOf } from './plan.js';
import { Sim } from './sim.js';
const img = (u) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = u; });
const KEY = { 37: '←', 38: '↑', 39: '→', 40: '↓', 32: '스페이스', 87: 'w', 65: 'a', 83: 's', 68: 'd' };
export class Preview {
  constructor(cv) { this.cv = cv; this.g = cv.getContext('2d'); this.last = 0; this.acc = 0; this.on = false; this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches; }
  async set(tid, sid, who) {
    const k = tid + sid + JSON.stringify(who || {}); this.k = k; const S = sample(tid, sid, who), pics = {}; await Promise.all(S.objs.map(async (o) => { pics[o.pic] = await img(await picUrl(o.pic, {})); })); if (this.k !== k) return;
    this.pics = pics; this.bg = pics[S.objs.find((o) => o.r === '배경').pic]; this.sim = new Sim(S, styleOf(sid).auto); this.end = 0; if (this.calm) for (let i = 0; i < 100 && !this.sim.over; i++) this.sim.step(); this.draw();
  }
  start() { if (this.on) return; this.on = true; const loop = (n) => { if (!this.on) return; const dt = Math.max(0, Math.min(0.1, (n - this.last) / 1000 || 0)); this.last = n; if (this.sim && !this.calm && this.cv.isConnected) { this.acc += dt; while (this.acc > 1 / 60) { this.acc -= 1 / 60; this.sim.step(); } if (this.sim.over && (this.end += dt) > 1.6) { this.sim.reset(); this.end = 0; } this.draw(); } requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
  stop() { this.on = false; }
  draw() {
    const { cv, g, sim: s } = this; if (!s) return; const k = cv.width / 480; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, 480, 270); if (this.bg) g.drawImage(this.bg, 0, 0, 480, 270); g.translate(240, 135); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const order = s.S.objs.map((o) => o.id), list = [...s.ents].sort((a, b) => order.indexOf(b.o.id) - order.indexOf(a.o.id)), wob = this.calm ? 0 : Math.sin(s.t * 8) * 0.05;
    for (const e of list) { const im = this.pics[e.o.pic]; if (!e.vis || !im) continue; const a = (im.naturalWidth || 1) / (im.naturalHeight || 1), h = (e.size * 2) / (1 + a), w = h * a, d = ((e.dir % 360) + 360) % 360, maze = e.o.pic === '미로'; g.save(); g.translate(e.x, -e.y); g.rotate((e.rot * Math.PI) / 180 + (maze ? 0 : wob)); if (d > 180 && !maze) g.scale(-1, 1); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore(); }
    g.font = '15px Jua, sans-serif'; for (const e of list) { if (!e.say || e.gone) continue; const w = g.measureText(e.say).width + 22, x = Math.max(-236 + w / 2, Math.min(236 - w / 2, e.x)), y = Math.max(-118, Math.min(100, -e.y - e.size * 0.62 - 16)); g.fillStyle = '#fff'; g.strokeStyle = '#8A5A3B'; g.lineWidth = 2; g.beginPath(); g.roundRect(x - w / 2, y - 14, w, 28, 11); g.fill(); g.stroke(); g.fillStyle = '#3A2A1E'; g.fillText(e.say, x, y + 1); }
    const ring = (x, y, r, o) => { g.globalAlpha = o; g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.arc(x, -y, r, 0, 7); g.stroke(); g.strokeStyle = '#E8742A'; g.lineWidth = 3; g.stroke(); g.globalAlpha = 1; };
    if (s.hand && s.t - s.hand.t < 0.35) ring(s.hand.x, s.hand.y, 12 + (s.t - s.hand.t) * 60, 1 - (s.t - s.hand.t) * 2.6); if (s.auto.mouse || s.auto.stamp) ring(s.mouse.x, s.mouse.y, 9, 0.9);
    g.setTransform(k, 0, 0, k, 0, 0); g.font = '15px Jua, sans-serif'; g.textAlign = 'left'; let y = 12; for (const [n, v] of Object.entries(s.vars)) { if (s.hidden.has(n)) continue; const t = `${n} ${v}`, w = g.measureText(t).width + 22; g.fillStyle = 'rgba(255,253,246,.94)'; g.beginPath(); g.roundRect(10, y, w, 26, 13); g.fill(); g.fillStyle = '#3A2A1E'; g.fillText(t, 21, y + 14); y += 31; }
    let x = 470; g.textAlign = 'center'; [...s.keys].filter((q) => KEY[q]).slice(0, 4).forEach((q) => { const w = Math.max(28, g.measureText(KEY[q]).width + 16); x -= w; g.fillStyle = '#FFF6DE'; g.strokeStyle = '#8A5A3B'; g.lineWidth = 2; g.beginPath(); g.roundRect(x, 234, w, 27, 8); g.fill(); g.stroke(); g.fillStyle = '#3A2A1E'; g.fillText(KEY[q], x + w / 2, 248); x -= 5; });
    if (s.over) { g.fillStyle = 'rgba(60,40,20,.45)'; g.fillRect(0, 0, 480, 270); g.font = '40px Jua, sans-serif'; g.lineWidth = 9; g.strokeStyle = '#fff'; g.fillStyle = '#C2452A'; g.strokeText('게임 끝!', 240, 136); g.fillText('게임 끝!', 240, 136); }
  }
}
