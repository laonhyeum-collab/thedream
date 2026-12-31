// 3D 가 안 되는 기기에서 보여 주는 평면 저울. Scale 과 쓰는 법이 같아요
import { FEELS } from './cards.js';
const hex = (c) => '#' + c.toString(16).padStart(6, '0'), wait = (ms) => new Promise((f) => setTimeout(f, ms));
export class Flat {
  constructor(canvas) { this.ok = true; this.flat = true; this.el = document.createElement('div'); this.el.className = 'flat'; canvas.after(this.el); this.kept = []; this.cards = []; this.goal = 0; this.key = null; this.draw(); }
  tint(c) { this.el.parentNode.style.background = c; }
  face(k, x, y, s, glad) { const f = FEELS[k], i = '#2A1710'; return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="-46" rx="58" ry="50" fill="${hex(f.c)}"/>${[-20, 20].map((q) => (glad ? `<path d="M${q - 8} -50q8 -12 16 0" fill="none" stroke="${i}" stroke-width="5" stroke-linecap="round"/>` : `<circle cx="${q}" cy="-52" r="7" fill="${i}"/>`)).join('')}<path d="${glad ? 'M-13 -34q13 15 26 0' : 'M-10 -28q10 -11 20 0'}" fill="none" stroke="${i}" stroke-width="5" stroke-linecap="round"/></g>`; }
  draw() { const d = (this.goal * 180) / Math.PI, y = Math.sin(this.goal) * 190; this.el.innerHTML = `<svg viewBox="-330 -215 660 340" aria-hidden="true"><path d="M-62 110a62 40 0 0 1 124 0z" fill="#FFF7E6"/><rect x="-6" y="-150" width="12" height="230" fill="#FFF7E6"/><g class="beam" style="transform:rotate(${-d}deg)"><rect x="-190" y="-5" width="380" height="10" rx="5" fill="#FFF7E6"/></g><circle cy="0" r="0"/>${[-1, 1].map((q) => `<g class="pan" style="transform:translate(${q * 190}px,${-150 - y * q}px)"><path d="M0 0L-66 108M0 0L66 108" stroke="#FFF7E6" stroke-width="3"/><rect x="-78" y="108" width="156" height="9" rx="4" fill="#FFF7E6"/><circle r="10" fill="#E8402E"/>${q < 0 && this.key ? this.face(this.key, 0, 108, 1, this.glad) : ''}${q > 0 ? this.cards.map((_, i) => `<rect x="${-44 + i * 12}" y="${54 - i * 5}" width="78" height="50" rx="7" fill="#FFFDF6" stroke="#E8402E" stroke-width="4"/>`).join('') : ''}</g>`).join('')}<circle cy="-150" r="17" fill="#E8402E"/>${this.kept.map((k, i) => this.face(k, -100 + i * 40 + (i > 2 ? 0 : -20), 118, 0.3, true)).join('')}</svg>`; }
  parade() {} frame() {} step() {}
  async land(k) { this.key = k; this.glad = false; this.goal = FEELS[k].up ? -0.09 : 0.09; this.draw(); await wait(500); }
  weigh(g) { this.goal = g; this.draw(); }
  async card(t, k, l, g) { this.cards.push(t); this.goal = g; this.draw(); await wait(450); }
  uncard(g) { this.cards.pop(); this.goal = g; this.draw(); }
  happy() { this.glad = true; this.draw(); }
  keep() { if (this.key) this.kept.push(this.key); this.key = null; this.cards = []; this.goal = 0; this.draw(); }
  take() { this.key = null; this.draw(); } clearCards() { this.cards = []; this.draw(); } finale() {}
  reset() { this.kept = []; this.cards = []; this.key = null; this.goal = 0; this.draw(); }
}
