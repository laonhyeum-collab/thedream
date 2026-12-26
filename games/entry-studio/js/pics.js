// 그림·소리 준비: 예시 그림(SVG)·아이 사진(kid.js)·내가 그린 그림 → 엔트리에 넣을 PNG. 소리는 여기서 만들어요(파일 없음).
import { svgOf, backSvg, KIDS } from './art.js';
import { SOUNDS } from './blocks.js';
const cache = new Map();
const load = (src) => new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => bad(new Error('그림을 열지 못했어요')); i.src = src; });
const svgUrl = (s) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
let studio = null;
async function kidPhoto(i) {
  try {
    if (!studio) { const [{ THREE }, K] = await Promise.all([import('../../../hub/3d/stage.js'), import('../../../hub/3d/kid.js')]); const R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); R.setSize(260, 320, false); const S = new THREE.Scene(); S.add(new THREE.HemisphereLight(0xffffff, 0xF5DDBB, 2.4)); const l = new THREE.DirectionalLight(0xFFF1DC, 2.1); l.position.set(-3, 5, 7); S.add(l); studio = { THREE, K, R, S, cam: new THREE.PerspectiveCamera(20, 260 / 320, 0.1, 50) }; }
    const { THREE, K, R, S, cam } = studio, k = K.kid(i, ['#E0573F', '#F2B33D', '#3E9B5F', '#F08A3C', '#E5889B', '#8A5A3B'][i]); S.add(k); K.act(k, 0.4, 'idle');
    const b = new THREE.Box3().setFromObject(k), c = b.getCenter(new THREE.Vector3()), h = b.max.y - b.min.y; cam.position.set(0, c.y, (h * 1.08) / 2 / Math.tan(Math.PI / 18)); cam.lookAt(0, c.y, 0); k.rotation.y = 0.25; R.setClearColor(0, 0); R.render(S, cam); const u = R.domElement.toDataURL('image/png'); S.remove(k); return u;
  } catch { return svgUrl(svgOf('별')); }
}
/** 화면에 보일 주소. pic: '상어' | 'kid0' | 'bg:숲' | 'img:이름' */
export function picUrl(pic, S) {
  if (!pic) return Promise.resolve('');
  if (pic.startsWith('img:')) return Promise.resolve((S.pics || {})[pic.slice(4)] || '');
  if (!cache.has(pic)) cache.set(pic, KIDS.includes(pic) ? kidPhoto(+pic[3]) : Promise.resolve(svgUrl(pic.startsWith('bg:') ? backSvg(pic.slice(3)) : svgOf(pic))));
  return cache.get(pic);
}
const bytes = (u) => { const b = atob(u.split(',')[1]), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; };
const png = new Map();
async function raster(key, src, bg, tilt) {
  if (png.has(key)) return png.get(key);
  const im = await load(src), W = bg ? 960 : Math.min(220, im.naturalWidth || 216), H = bg ? 540 : Math.round((W * (im.naturalHeight || 216)) / (im.naturalWidth || 216)), c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  if (bg) { const k = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k; g.drawImage(im, (W - w) / 2, (H - h) / 2, w, h); }
  else { if (tilt) { g.translate(W / 2, H * 0.94); g.rotate(0.1); g.scale(0.97, 0.9); g.translate(-W / 2, -H * 0.94); } g.drawImage(im, 0, 0, W, H); if (key.startsWith('게임끝')) { try { await document.fonts.load('40px Jua'); } catch { /* 다른 글꼴로 */ } g.font = '50px Jua, sans-serif'; g.fillStyle = '#C2452A'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('게임 끝!', W / 2, H / 2 + 2, W * 0.78); } }
  const url = c.toDataURL('image/png'), r = { url, w: W, h: H, bytes: bytes(url) }; png.set(key, r); if (png.size > 90) png.delete(png.keys().next().value); return r;
}
/** 작품에 쓰는 그림 모두 */
export async function allPics(S) {
  const out = new Map(), end = ['게임끝']; const need = [...S.objs.flatMap((o) => [o.pic, o.pic2]).filter(Boolean), ...end];
  for (const p of new Set(need)) {
    const src = await picUrl(p, S); if (!src) continue; const bg = p.startsWith('bg:') || S.objs.some((o) => o.pic === p && o.r === '배경');
    try { out.set(p, await raster(p + (p.startsWith('img:') ? src.length + src.slice(-40) : '') + bg, src, bg)); if (!bg) out.set(p + '#2', await raster(p + '#2' + (p.startsWith('img:') ? src.length + src.slice(-40) : ''), src, false, true)); } catch { /* 깨진 그림은 빼요 */ }
  }
  const blank = S.objs.filter((o) => !out.has(o.pic)); if (blank.length) { const q = await raster('별x', await picUrl('별', S), false); blank.forEach((o) => { if (o.r !== '배경') { out.set(o.pic, q); out.set(o.pic + '#2', q); } }); }
  return out;
}
let snd = null;
export function sounds() {
  if (snd) return snd; snd = {}; const R = 22050, N = { ding: [0.5, (t) => Math.sin(6283 * 1.05 * t) * Math.exp(-7 * t) + 0.4 * Math.sin(6283 * 2.1 * t) * Math.exp(-10 * t)], pop: [0.18, (t) => Math.sin(6.283 * (380 * t + 2600 * t * t)) * Math.exp(-14 * t)], boom: [0.45, (t, r) => (r() * 0.7 + Math.sin(6.283 * 70 * t)) * Math.exp(-9 * t)], tada: [0.9, (t) => [[0, 523], [0.12, 659], [0.24, 784], [0.36, 1047]].reduce((a, [s, f]) => a + (t > s ? Math.sin(6.283 * f * (t - s)) * Math.exp(-5 * (t - s)) * 0.5 : 0), 0)] };
  for (const [name, id] of SOUNDS) { const [sec, fn] = N[id], n = Math.floor(sec * R), b = new Uint8Array(44 + n * 2), v = new DataView(b.buffer); let q = 7; const r = () => ((q = (q * 16807) % 2147483647) / 2147483647) * 2 - 1, w = (o, s) => [...s].forEach((c, i) => { b[o + i] = c.charCodeAt(0); });
    w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, R, true); v.setUint32(28, R * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, fn(i / R, r) * 0.6)) * 32000, true);
    snd[id] = { name, sec, bytes: b, url: URL.createObjectURL(new Blob([b], { type: 'audio/wav' })) + '#.wav' }; }
  return snd;
}
