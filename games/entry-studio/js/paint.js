// 🖍️ 오브젝트 그림판: 붓·채우기·지우개·동그라미·네모 · 예시 그림을 불러와 고쳐 그리기. 결과는 배경이 투명한 작은 그림이에요
const N = 320;
export const INKS = ['#3A2A1E', '#FFFFFF', '#FFE0C4', '#E5432F', '#F28C28', '#FFD23F', '#6DB05A', '#26907F', '#5BB8CF', '#3E6FB5', '#8E6BB8', '#F59BB3', '#8A5A3B', '#9A958F'];
const TOOLS = [['pen', '붓'], ['fill', '채우기'], ['line', '선'], ['rect', '네모'], ['oval', '동그라미'], ['erase', '지우개']];
export class Paint {
  constructor(box, { bg = false } = {}) {
    this.w = N; this.h = bg ? 180 : N; this.bg = bg; this.ink = '#E5432F'; this.size = 10; this.tool = 'pen'; this.hist = [];
    box.innerHTML = `<div class="paint${bg ? ' wide' : ''}"><canvas width="${this.w * 2}" height="${this.h * 2}" tabindex="0" aria-label="그림 그리는 곳"></canvas><div class="ptools"><div class="seg" role="group" aria-label="도구">${TOOLS.map(([k, n]) => `<button type="button" data-t="${k}" aria-pressed="${k === 'pen'}">${n}</button>`).join('')}</div><div class="inks" role="group" aria-label="색">${INKS.map((c, i) => `<button type="button" data-ink="${c}" style="--i:${c}" aria-label="색 ${i + 1}" aria-pressed="${c === this.ink}"></button>`).join('')}<label class="mix">다른 색<input type="color" value="#E5432F"></label></div><div class="seg" role="group" aria-label="굵기">${[[4, '가늘게'], [10, '보통'], [22, '굵게']].map(([v, n]) => `<button type="button" data-w="${v}" aria-pressed="${v === 10}">${n}</button>`).join('')}</div><div class="seg"><button type="button" data-undo>되돌리기</button><button type="button" data-clear>모두 지우기</button></div></div></div>`;
    const c = (this.c = box.querySelector('canvas')), g = (this.g = c.getContext('2d', { willReadFrequently: true })); g.scale(2, 2); g.lineCap = g.lineJoin = 'round'; if (bg) { g.fillStyle = '#fff'; g.fillRect(0, 0, this.w, this.h); }
    box.querySelector('.ptools').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset, on = (s) => box.querySelectorAll(s).forEach((q) => q.setAttribute('aria-pressed', q === b)); if (d.t) { this.tool = d.t; on('[data-t]'); } if (d.ink) { this.ink = d.ink; on('[data-ink]'); } if (d.w) { this.size = +d.w; on('[data-w]'); } if ('undo' in d) this.undo(); if ('clear' in d) { this.snap(); this.wipe(); } };
    box.querySelector('input').oninput = (e) => { this.ink = e.target.value; box.querySelectorAll('[data-ink]').forEach((q) => q.setAttribute('aria-pressed', false)); };
    const at = (e) => { const r = c.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * this.w, ((e.clientY - r.top) / r.height) * this.h]; }; let from = null, base = null, prev = null;
    c.onpointerdown = (e) => { e.preventDefault(); this.snap(); try { c.setPointerCapture(e.pointerId); } catch { /* 괜찮아요 */ } from = prev = at(e); if (this.tool === 'fill') { this.flood(...from); from = null; return; } base = g.getImageData(0, 0, c.width, c.height); this.stroke(from, [from[0] + 0.01, from[1]]); };
    c.onpointermove = (e) => { if (!from) return; for (const ev of e.getCoalescedEvents ? (e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]) : [e]) { const p = at(ev); if (this.tool === 'pen' || this.tool === 'erase') { this.stroke(prev, p); prev = p; } else { g.putImageData(base, 0, 0); this.shape(from, p); } } };
    c.onpointerup = c.onpointercancel = () => { from = null; };
  }
  snap() { this.hist.push(this.g.getImageData(0, 0, this.c.width, this.c.height)); if (this.hist.length > 15) this.hist.shift(); this.dirty = true; }
  undo() { const d = this.hist.pop(); if (d) this.g.putImageData(d, 0, 0); }
  wipe() { this.g.clearRect(0, 0, this.w, this.h); if (this.bg) { this.g.fillStyle = '#fff'; this.g.fillRect(0, 0, this.w, this.h); } }
  stroke(a, b) { const g = this.g; g.save(); if (this.tool === 'erase') { if (this.bg) g.strokeStyle = '#fff'; else g.globalCompositeOperation = 'destination-out'; g.lineWidth = this.size * 2; } else { g.strokeStyle = this.ink; g.lineWidth = this.size; } g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); g.restore(); }
  shape(a, b) { const g = this.g; g.strokeStyle = g.fillStyle = this.ink; g.lineWidth = this.size; g.beginPath(); if (this.tool === 'line') { g.moveTo(...a); g.lineTo(...b); g.stroke(); } else { if (this.tool === 'rect') g.roundRect(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 8); else g.ellipse((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.abs(b[0] - a[0]) / 2, Math.abs(b[1] - a[1]) / 2, 0, 0, 7); g.fill(); } }
  flood(x, y) {
    const { width: W, height: H } = this.c, D = this.g.getImageData(0, 0, W, H), d = D.data, X = Math.floor(x * 2), Y = Math.floor(y * 2), i0 = (Y * W + X) * 4, s = [d[i0], d[i0 + 1], d[i0 + 2], d[i0 + 3]], n = parseInt(this.ink.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255], seen = new Uint8Array(W * H), st = [Y * W + X];
    const like = (k) => { const i = k * 4; return s[3] < 40 ? d[i + 3] < 130 : d[i + 3] >= 40 && Math.abs(d[i] - s[0]) + Math.abs(d[i + 1] - s[1]) + Math.abs(d[i + 2] - s[2]) < 90; };
    while (st.length) { const k = st.pop(); if (seen[k]) continue; seen[k] = 1; if (!like(k)) continue; const q = k % W; if (q > 0) st.push(k - 1); if (q < W - 1) st.push(k + 1); if (k >= W) st.push(k - W); if (k < W * (H - 1)) st.push(k + W); const i = k * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; }
    this.g.putImageData(D, 0, 0);
  }
  async load(src) { const i = new Image(); i.src = src; await i.decode(); this.snap(); this.wipe(); const k = Math.min(this.w / i.naturalWidth, this.h / i.naturalHeight) * 0.96, w = i.naturalWidth * k, h = i.naturalHeight * k; this.g.drawImage(i, (this.w - w) / 2, (this.h - h) / 2, w, h); }
  /** 그린 곳만 잘라 작은 그림으로. 아무것도 없으면 '' */
  result() {
    const { width: W, height: H } = this.c, out = document.createElement('canvas'), o = out.getContext('2d'); if (this.bg) { out.width = 480; out.height = 270; o.drawImage(this.c, 0, 0, 480, 270); return out.toDataURL('image/jpeg', 0.75); }
    const d = this.g.getImageData(0, 0, W, H).data; let x0 = W, y0 = H, x1 = -1, y1 = -1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } if (x1 < 0) return '';
    const w = x1 - x0 + 1, h = y1 - y0 + 1, k = Math.min(1, 200 / Math.max(w, h)); out.width = Math.max(8, Math.round(w * k)); out.height = Math.max(8, Math.round(h * k)); o.drawImage(this.c, x0, y0, w, h, 0, 0, out.width, out.height); const u = out.toDataURL('image/webp', 0.88); return u.startsWith('data:image/webp') ? u : out.toDataURL('image/png');
  }
}
