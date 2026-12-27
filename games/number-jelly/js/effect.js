// 숫자 콩콩이 — 효과: 별·고리·색종이(게임 위에 겹친 투명한 3D 종이), 날아가는 젤리, 큰 글자. 규칙과 순서는 app.js 가 정해요.
// 3D가 안 되는 기기는 별만 빠지고 게임은 그대로 돼요.
const W = 1600, H = 900, box = () => document.getElementById('stage');
let calm = matchMedia('(prefers-reduced-motion: reduce)').matches, gl = null;
export const isCalm = () => calm;
export function setCalm(v) { calm = v; document.body.classList.toggle('calm', v); if (gl) gl.fx.calm = v; }

/** 요소의 자리(1600×900 무대 안의 점) */
export function spot(el) { const s = box().getBoundingClientRect(), r = el.getBoundingClientRect(), k = W / s.width; return { x: (r.left + r.width / 2 - s.left) * k, y: (r.top + r.height / 2 - s.top) * k, w: r.width * k, h: r.height * k }; }

export async function startEffects() {
  try {
    const [{ THREE, hasWebGL }, { Fx }] = await Promise.all([import('../../../hub/3d/stage.js'), import('../../../hub/3d/fx.js')]);
    if (new URLSearchParams(location.search).has('flat') || !hasWebGL()) return;
    const c = document.createElement('canvas'); c.className = 'fx'; c.setAttribute('aria-hidden', 'true'); box().append(c);
    const R = new THREE.WebGLRenderer({ canvas: c, alpha: true, antialias: true }); R.setPixelRatio(1); R.setSize(W, H, false); R.setClearColor(0, 0);
    const S = new THREE.Scene(), cam = new THREE.OrthographicCamera(0, W / 100, H / 100, 0, 0.1, 60); cam.position.z = 30; S.add(new THREE.HemisphereLight(0xffffff, 0xfff0dc, 3));
    gl = { R, S, cam, fx: new Fx(S), until: 0, on: false, t: 0 }; gl.fx.calm = calm; wake(0.1);
  } catch (e) { console.warn('효과 없이 해요', e); }
}
// 효과가 있을 때만 그려요(쉬는 동안에는 컴퓨터를 안 써요)
function wake(sec) {
  gl.until = Math.max(gl.until, performance.now() + sec * 1000); if (gl.on) return; gl.on = true; let last = 0;
  const tick = (now) => { const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now; gl.t += dt; gl.fx.move(dt, gl.t); gl.R.render(gl.S, gl.cam); if (now < gl.until) requestAnimationFrame(tick); else { gl.on = false; gl.fx.stop(); gl.fx.move(0, gl.t); gl.R.render(gl.S, gl.cam); } };
  requestAnimationFrame(tick);
}
export function burst(p, colors, n = 40, power = 4.5) { if (!gl) return; gl.fx.burst(p.x / 100, (H - p.y) / 100, 0, { n, colors, power, size: 0.13, life: 0.9 }); wake(1.6); }
export function ring(p, size, color) { if (!gl) return; gl.fx.ring(p.x / 100, (H - p.y) / 100, 0, size, color, { stand: true }); wake(0.8); }
export function party() { if (!gl) return; gl.fx.party(gl.t, { x: 8, y: 0, z: -2, w: 17 }); wake(7); if (!calm) for (let i = 0; i < 9; i++) setTimeout(() => burst({ x: 200 + Math.random() * 1200, y: 120 + Math.random() * 380 }, [[0xFFD23D, 0xFF5D6C, 0x5CC96B, 0xFF9EC4][i % 4], 0xFFFFFF], 46, 6), 200 + i * 330); }

/** 그림(html)이 a 자리에서 b 자리로 포물선을 그리며 날아가요 */
export function fly(html, a, b, ms = 560) {
  if (calm) return Promise.resolve();
  const d = document.createElement('div'); d.className = 'flying'; d.innerHTML = html; box().append(d); const up = Math.min(a.y, b.y) - 90, at = (p, s, r) => `translate(${p.x}px, ${p.y}px) translate(-50%, -50%) scale(${s}) rotate(${r}deg)`;
  const m = d.animate([{ transform: at(a, 0.6, -20) }, { transform: at({ x: (a.x + b.x) / 2, y: up }, 1.35, 12), offset: 0.55, easing: 'ease-in' }, { transform: at(b, 1, 0) }], { duration: ms, easing: 'ease-out', fill: 'both' });
  return Promise.race([m.finished.catch(() => {}), new Promise((r) => setTimeout(r, ms + 300))]).then(() => d.remove());
}
export function shout(text, color = '#ffe45c') { const d = document.createElement('p'); d.className = 'shout'; d.setAttribute('aria-hidden', 'true'); d.textContent = text; d.style.color = color; box().append(d); setTimeout(() => d.remove(), 1300); }
