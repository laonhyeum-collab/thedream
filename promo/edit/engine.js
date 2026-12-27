// 영상 편집 도구: 캔버스 한 장에 화면·자막·그림을 한 프레임씩 그려요. render.mjs 가 이 쪽을 열고 프레임을 받아 가요.
import { draw as FRD } from './friends.js';
export const M = { meta: {}, dur: {}, vids: {} };
const cache = new Map(), imgs = new Map();
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
export const ease = (k) => { k = clamp(k); return k * k * (3 - 2 * k); }, out = (k) => 1 - (1 - clamp(k)) ** 3, back = (k) => { k = clamp(k); const c = 1.9; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; };
export const spring = (t, f = 3.2, d = 6) => (t <= 0 ? 0 : 1 - Math.exp(-d * t) * Math.cos(f * Math.PI * t));
export const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const url = (n, i) => `/work/frames/${n}/${String(i).padStart(5, '0')}.jpg`;
const loadBlob = async (u) => createImageBitmap(await (await fetch(u)).blob());
export async function meta(n) { return (M.meta[n] ||= await (await fetch(`/work/frames/${n}/meta.json`)).json()); }
export async function img(k, u) { if (!imgs.has(k)) { const i = new Image(); i.src = u; await i.decode().catch(() => { throw new Error('그림을 못 열어요 ' + u); }); imgs.set(k, i); } return imgs.get(k); }
// 글자 사이의 고무줄 같은 크기 변화까지 한곳에서
export class G {
  constructor(w, h) { this.W = w; this.H = h; this.cv = document.createElement('canvas'); this.cv.width = w; this.cv.height = h; this.c = this.cv.getContext('2d'); this.v = h > w; this.log = []; this.want = null; }
  begin(f) { this.f = f; this.T = f / 30; this.log[f] = []; const c = this.c; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none'; c.shadowColor = 'transparent'; c.clearRect(0, 0, this.W, this.H); }
  // 모으는 단계(want가 있으면)에서는 필요한 프레임 이름만 적어요
  idx(n, at, t, o = {}) { const m = M.meta[n]; if (!m) throw new Error('촬영 없음 ' + n); let b = typeof at === 'number' ? at : m.marks[at]; if (b === undefined) throw new Error(`${n} 표시 없음 ${at} / ${Object.keys(m.marks)}`); return clamp(Math.round(b + ((o.off || 0) + Math.max(0, t) * (o.speed ?? 1)) * 30), 0, Math.min(m.n - 1, o.max !== undefined ? (typeof o.max === 'number' ? o.max : m.marks[o.max]) : 1e9)); }
  clip(n, at, t, o = {}) {   // 촬영한 화면을 상자에 채워 그리기. crop=[x,y,w,h](0~1), zoom, fx/fy(확대 중심)
    const i = this.idx(n, at, t, o), k = `${n}/${i}`; if (o.vol !== 0 && !o.mute) this.log[this.f].push([n, i, o.vol ?? 1]);
    if (this.want) { this.want.set(k, url(n, i)); return; }
    const b = cache.get(k); if (!b) return; this.pic(b, o);
  }
  still(n, i, o = {}) { this.clip(n, i, 0, { ...o, vol: 0 }); }
  pic(b, o = {}) {
    if (this.want) return; const { x = 0, y = 0, w = this.W, h = this.H, r = 0, zoom = 1, fx = 0.5, fy = 0.5, a = 1, rot = 0, sh = 0, line, lw = 6, fit = 'cover', blur = 0, filter } = o, c = this.c, cr = o.crop || [0, 0, 1, 1];
    let sx = cr[0] * b.width, sy = cr[1] * b.height, sw = cr[2] * b.width, s2 = cr[3] * b.height; const ar = w / h; let dx = x, dy = y, dw = w, dh = h;
    if (fit === 'cover') { if (sw / s2 > ar) { const nw = s2 * ar; sx += (sw - nw) * fx; sw = nw; } else { const nh = sw / ar; sy += (s2 - nh) * fy; s2 = nh; } } else { const k = Math.min(w / sw, h / s2); dw = sw * k; dh = s2 * k; dx = x + (w - dw) / 2; dy = y + (h - dh) / 2; }
    if (zoom !== 1) { const nw = sw / zoom, nh = s2 / zoom; sx += (sw - nw) * fx; sy += (s2 - nh) * fy; sw = nw; s2 = nh; }
    c.save(); c.globalAlpha *= a; if (rot) { c.translate(x + w / 2, y + h / 2); c.rotate(rot); c.translate(-x - w / 2, -y - h / 2); }
    if (sh) { c.save(); c.shadowColor = `rgba(0,0,0,${o.sha ?? 0.35})`; c.shadowBlur = sh; c.shadowOffsetY = sh * 0.4; c.fillStyle = '#fff'; this.path(dx, dy, dw, dh, r); c.fill(); c.restore(); }
    c.save(); if (r) { this.path(dx, dy, dw, dh, r); c.clip(); } if (blur || filter) c.filter = `${blur ? `blur(${blur}px)` : ''} ${filter || ''}`; c.imageSmoothingQuality = 'high'; c.drawImage(b, sx, sy, sw, s2, dx, dy, dw, dh); c.restore();
    if (line) { c.strokeStyle = line; c.lineWidth = lw; this.path(dx, dy, dw, dh, r); c.stroke(); } c.restore();
  }
  image(k, o) { if (this.want) return; const i = imgs.get(k); if (!i) throw new Error('그림 없음 ' + k); this.pic(i, { fit: 'contain', ...o }); }
  path(x, y, w, h, r) { const c = this.c; c.beginPath(); c.roundRect(x, y, w, h, r); }
  fill(col, a = 1) { const c = this.c; c.save(); c.globalAlpha *= a; c.fillStyle = Array.isArray(col) ? this.grad(col) : col; c.fillRect(-60, -260, this.W + 120, this.H + 520); c.restore(); }
  grad(cols, x0 = 0, y0 = 0, x1 = 0, y1 = this.H) { const g = this.c.createLinearGradient(x0, y0, x1, y1); cols.forEach((k, i) => g.addColorStop(i / (cols.length - 1), k)); return g; }
  box(x, y, w, h, r, col, o = {}) { const c = this.c; c.save(); c.globalAlpha *= o.a ?? 1; if (o.rot) { c.translate(x + w / 2, y + h / 2); c.rotate(o.rot); c.translate(-x - w / 2, -y - h / 2); } if (o.sh) { c.shadowColor = `rgba(0,0,0,${o.sha ?? 0.28})`; c.shadowBlur = o.sh; c.shadowOffsetY = o.sh * 0.35; } if (col) { c.fillStyle = Array.isArray(col) ? this.grad(col, x, y, x, y + h) : col; this.path(x, y, w, h, r); c.fill(); } c.shadowColor = 'transparent'; if (o.line) { c.strokeStyle = o.line; c.lineWidth = o.lw || 5; this.path(x, y, w, h, r); c.stroke(); } c.restore(); }
  font(sz, f = 'Pretendard', wt = 800) { return `${wt} ${sz}px "${f}", "Pretendard", "Noto Color Emoji", sans-serif`; }
  wid(s, sz, f, wt) { this.c.font = this.font(sz, f, wt); return this.c.measureText(s).width; }
  // 한 줄 글자. st=테두리색 sw=테두리 굵기 · parts: '가[나]다' 대괄호 안은 hi색
  text(s, x, y, sz, o = {}) {
    const c = this.c, { col = '#fff', hi = '#FFD83D', st, sw = sz * 0.16, f = 'Pretendard', wt = 800, al = 'center', a = 1, sc = 1, rot = 0, sh = 0, max, ls = 0, base = 'middle' } = o; if (a <= 0 || sc <= 0) return 0;
    c.save(); c.letterSpacing = `${ls}px`; c.font = this.font(sz, f, wt); const seg = String(s).split(/(\[[^\]]*\])/).filter(Boolean).map((p) => (p[0] === '[' ? [p.slice(1, -1), hi] : [p, col])); let tw = seg.reduce((q, p) => q + c.measureText(p[0]).width, 0), k = sc; if (max && tw > max) k *= max / tw;
    c.globalAlpha *= a; c.translate(x, y); c.rotate(rot); c.scale(k, k); c.textBaseline = base; c.textAlign = 'left'; c.lineJoin = 'round'; let px = al === 'center' ? -tw / 2 : al === 'right' ? -tw : 0; const x0 = px;
    if (st) { c.save(); if (sh) { c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = sh; c.shadowOffsetY = sh * 0.4; } c.strokeStyle = st; c.lineWidth = sw; for (const [p] of seg) { c.strokeText(p, px, 0); px += c.measureText(p).width; } c.restore(); px = x0; } else if (sh) { c.shadowColor = o.shc || 'rgba(0,0,0,.45)'; c.shadowBlur = sh; c.shadowOffsetY = sh * 0.25; }
    for (const [p, q] of seg) { c.fillStyle = q; c.fillText(p, px, 0); px += c.measureText(p).width; } c.restore(); return tw * k;
  }
  // 여러 줄 자막: 줄마다 통통 튀어나와요
  lines(ls, x, y, sz, t, o = {}) { const lh = o.lh || sz * 1.22; ls.forEach((l, i) => { const k = t - i * (o.gap ?? 0.09); const s = o.how === 'fade' ? 1 : o.how === 'none' ? 1 : lerp(0.55, 1, back(k / 0.26)); this.text(l, x, y + i * lh, sz, { ...o, sc: (o.sc || 1) * s, a: (o.a ?? 1) * clamp(k / 0.1) }); }); }
  // 바탕이 있는 글자 띠
  tag(s, x, y, sz, o = {}) { const { bg = '#111', pad = sz * 0.5, r = sz * 0.45, al = 'center', a = 1, sc = 1, rot = 0 } = o; if (sc <= 0 || a <= 0) return; const c = this.c, plain = s.replace(/[[\]]/g, ''); let w = this.wid(plain, sz, o.f, o.wt); const k = o.max && w > o.max ? o.max / w : 1; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot); c.scale(sc * k, sc * k); const x0 = al === 'center' ? -w / 2 : al === 'right' ? -w : 0; this.box(x0 - pad, -sz * 0.72, w + pad * 2, sz * 1.44, r, bg, { sh: o.sh, line: o.line, lw: o.lw }); this.text(s, x0, sz * 0.02, sz, { ...o, al: 'left', a: 1, sc: 1, rot: 0, max: 0, sh: 0 }); c.restore(); return w * k + pad * 2; }
  para(s, w, sz, o = {}) { const words = String(s).split(' '), ls = []; let l = ''; for (const q of words) { const n = l ? l + ' ' + q : q; if (this.wid(n.replace(/[[\]]/g, ''), sz, o.f, o.wt) > w && l) { ls.push(l); l = q; } else l = n; } if (l) ls.push(l); return ls; }
  shake(p) { if (p <= 0) return; this.c.translate((rnd(this.f * 3.1) - 0.5) * p, (rnd(this.f * 7.7) - 0.5) * p); }
  at(x, y, sc, rot, fn) { const c = this.c; c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(sc, sc); fn(); c.restore(); }
  flash(k, col = '#fff') { if (k > 0) this.fill(col, clamp(k)); }
  rays(x, y, col, t, n = 14, a = 0.5) { const c = this.c; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(t * 0.25); c.fillStyle = col; for (let i = 0; i < n; i++) { c.rotate((Math.PI * 2) / n); c.beginPath(); c.moveTo(0, 0); c.lineTo(2600, -2600 * Math.PI / n / 2); c.lineTo(2600, 2600 * Math.PI / n / 2); c.fill(); } c.restore(); }
  confetti(t, o = {}) { if (t < 0) return; const c = this.c, n = o.n || 90, cols = o.cols || ['#FFD83D', '#FF6B6B', '#51CF66', '#FF922B', '#F783AC', '#fff']; for (let i = 0; i < n; i++) { const a = rnd(i) * 6.283, v = 500 + rnd(i + 50) * 1300, x = (o.x ?? this.W / 2) + Math.cos(a) * v * (1 - Math.exp(-t * 2.2)) / 1.6, y = (o.y ?? this.H * 0.45) + Math.sin(a) * v * (1 - Math.exp(-t * 2.2)) / 1.6 + 620 * t * t * 0.6; c.save(); c.translate(x, y); c.rotate(t * (3 + rnd(i) * 8) + i); c.globalAlpha *= clamp(2.6 - t); c.fillStyle = cols[i % cols.length]; c.fillRect(-9, -5 * Math.abs(Math.cos(t * 9 + i)), 18, 11 * Math.abs(Math.cos(t * 9 + i)) + 2); c.restore(); } }
  bar(x, y, w, h, k, col, bg = 'rgba(0,0,0,.35)', o = {}) { this.box(x, y, w, h, h / 2, bg, o); if (k > 0.01) this.box(x, y, Math.max(h, w * clamp(k)), h, h / 2, col); }
  ring(x, y, r, k, col, lw = 16, bg) { const c = this.c; c.save(); c.lineWidth = lw; c.lineCap = 'round'; if (bg) { c.strokeStyle = bg; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); } c.strokeStyle = col; c.beginPath(); c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(k)); c.stroke(); c.restore(); }
  circle(x, y, r, col, o = {}) { const c = this.c; c.save(); c.globalAlpha *= o.a ?? 1; if (col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } if (o.line) { c.strokeStyle = o.line; c.lineWidth = o.lw || 6; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); } c.restore(); }
  // 회사 표시: 흰 알약 안에 로고와 이름
  logo(x, y, h, o = {}) { if (this.want) return; const w = h * 4.1; this.box(x - w / 2, y - h / 2, w, h, h * 0.32, o.bg || '#fff', { a: o.a, sh: o.sh ?? 18, sha: 0.2 }); this.image('mark', { x: x - w / 2 + h * 0.16, y: y - h * 0.34, w: h * 0.68, h: h * 0.68, a: o.a ?? 1 }); this.image('word', { x: x - w / 2 + h * 1.0, y: y - h * 0.3, w: h * 2.9, h: h * 0.6, a: o.a ?? 1 }); }
  // 끝 화면 가운데 묶음: 앱 이름 · 한 줄 · QR(가로) 또는 '프로필 링크'(세로) · 로고
  end(t, o) { const v = this.v, W = this.W, H = this.H, f = o.f || 'Jua', cx = v ? W / 2 : W * 0.36, qx = W * 0.79, col = o.col || '#fff', wt = o.wt || 400; const n = Array.isArray(o.name) ? o.name : [o.name], sz = o.sz || (v ? 150 : 132), y0 = v ? (o.hero ? 820 + sz * 0.95 : H * (o.y ?? 0.36)) : H * (o.y ?? 0.36);
    if (o.hero && v) { const [hn, hf, hc] = o.hero, hk = back((t - 0.05) / 0.35), hw = o.hw || 860, hh = o.hh || 560; if (hk > 0) this.at(W / 2, 450, hk, -0.025, () => this.clip(hn, hf, t, { x: -hw / 2, y: -hh / 2, w: hw, h: hh, crop: hc, r: 46, sh: 40, line: o.hl || '#fff', lw: 14, vol: 0, speed: o.hs ?? 1, max: o.hm, filter: o.hf })); }
    if (o.top) this.text(o.top, cx, v && o.hero ? 812 : y0 - sz * 1.05, sz * 0.4, { col: o.sub || col, f, wt, a: clamp(t / 0.2), max: v ? W * 0.86 : W * 0.62 });
    this.lines(n, cx, y0, sz, t - 0.08, { col, hi: o.hi, st: o.st, sw: o.sw, f, wt, max: v ? W * 0.88 : W * 0.62, sh: o.sh ?? 0, lh: sz * 1.12 });
    const gk = o.gap || 1, y1 = y0 + n.length * sz * 1.12 * gk + (v ? 26 : 8); (Array.isArray(o.say) ? o.say : [o.say]).filter(Boolean).forEach((s, i) => this.text(s, cx, y1 + i * sz * 0.52 * gk, sz * 0.4, { col: o.sub || col, f: o.f2 || f, wt: o.wt2 || wt, a: clamp((t - 0.35) / 0.25), max: v ? W * 0.86 : W * 0.62 }));
    const k = back((t - 0.55) / 0.3), y2 = y1 + (Array.isArray(o.say) ? o.say.length : 1) * sz * 0.52 * gk + (v ? 60 : 40);
    if (t > 0.55) this.tag(o.cta || (this.open ? '설치 없이 바로 · blockandbit.pages.dev' : '더 많은 놀이 · blockandbit.pages.dev'), cx, y2, o.cs || (v ? 50 : 42), { bg: o.btn || '#FFD83D', col: o.btnc || '#2b2118', f: o.f2 || f, wt: o.wt2 || wt, sc: k, r: 60, pad: 44, sh: 14, max: v ? W * 0.84 : W * 0.6 });
    if (!v && this.qr && t > 0.4) { const s = 330, q = back((t - 0.4) / 0.35); this.at(qx, H * 0.42, q, 0, () => { this.box(-s / 2 - 26, -s / 2 - 26, s + 52, s + 118, 34, '#fff', { sh: 30 }); this.image('qr', { x: -s / 2, y: -s / 2, w: s, h: s }); this.text(this.open ? '찍으면 바로 열려요' : '블록앤비트 놀이 모음', 0, s / 2 + 44, 36, { col: '#2b2118', f: 'Pretendard', wt: 800 }); }); }
    this.logo(v ? W / 2 : cx, v ? Math.max(H * 0.79, y2 + 150) : H * 0.87, v ? 104 : 92, { a: clamp((t - 0.7) / 0.3) });
  }
}
export async function prep(g, draw) { const w = (g.want = new Map()); draw(); g.want = null; await Promise.all([...w].map(async ([k, u]) => { if (!cache.has(k)) cache.set(k, await loadBlob(u)); })); if (cache.size > 40) for (const [k, b] of cache) { if (cache.size <= 24) break; if (!w.has(k)) { cache.delete(k); b.close(); } } }
// 장면 이어 붙이기: scenes=[{d, draw(g,t,d), say, at, sfx:[[이름,t,vol]]}]
export function build(v) {
  const sc = v.scenes(M); let T = 0; const aud = { voice: [], sfx: [] };
  for (const s of sc) { s.t0 = T; let need = 0; for (const [id, at] of (s.say ? (Array.isArray(s.say) ? s.say : [[s.say, s.at || 0]]) : []).map((x) => (Array.isArray(x) ? x : [x, s.at || 0]))) { const L = (M.dur[id] ?? 2); aud.voice.push([id, T + at]); need = Math.max(need, at + L); } if (s.d === undefined) s.d = need + (s.pad ?? 0.25); s.d = Math.round(s.d * 30) / 30; for (const [n, at, vol = 1] of s.sfx || []) aud.sfx.push([n, T + at, vol]); T += s.d; }
  return { ...v, sc, total: T, N: Math.round(T * 30), aud };
}
export async function frame(g, V, f) {
  const T = f / 30, s = V.sc.findLast((x) => x.t0 <= T + 1e-6), t = T - s.t0;
  const draw = () => { g.qr = V.qr; g.open = V.open; g.begin(f); g.c.save(); if (g.v && V.shift && s !== V.sc.at(-1)) g.c.translate(0, V.shift); s.draw(g, t, s.d); g.c.restore(); if (V.over) { g.c.save(); V.over(g, T, V.total, s); g.c.restore(); } FRD(g, V, T); };
  await prep(g, draw); draw(); return g.cv;
}
