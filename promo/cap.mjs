// 앱 화면 찍기: 시간을 우리가 한 칸씩 밀어서(가짜 시계) 느린 컴퓨터에서도 끊김 없는 화면을 얻어요.
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
export const WORK = process.env.WORK, BASE = process.env.BASE || 'http://localhost:8791/';
const clock = (seed) => {
  let now = 0, id = 1; const T0 = Date.UTC(2026, 11, 24, 1, 0, 0), raf = new Map(), tm = new Map(), RD = Date;
  const real = { st: setTimeout.bind(window) }; window.__real = real;
  let s = seed >>> 0; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  window.__seed = (v) => { s = v >>> 0; };
  class D extends RD { constructor(...a) { if (a.length) super(...a); else super(T0 + now); } static now() { return T0 + now; } }
  window.Date = D; performance.now = () => now;
  window.requestAnimationFrame = (f) => { raf.set(id, f); return id++; }; window.cancelAnimationFrame = (i) => raf.delete(i);
  const add = (f, ms, rep, a) => { if (typeof f !== 'function') f = () => {}; tm.set(id, { f, at: now + Math.max(rep ? 4 : 0, +ms || 0), rep: rep ? Math.max(4, +ms || 0) : 0, a }); return id++; };
  window.setTimeout = (f, ms, ...a) => add(f, ms, false, a); window.setInterval = (f, ms, ...a) => add(f, ms, true, a);
  window.clearTimeout = window.clearInterval = (i) => tm.delete(i);
  window.requestIdleCallback = (f) => add(() => f({ didTimeout: false, timeRemaining: () => 20 }), 1, false, []);
  for (const P of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) if (P) for (const k of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'drawRangeElements']) if (P.prototype[k]) { const f = P.prototype[k]; P.prototype[k] = function (...a) { if (!window.__nodraw) return f.apply(this, a); }; }   // 건너뛸 때는 그리지 않아요
  // 소리: 앱이 내는 소리를 같은 가짜 시계에 맞춰 모아 뒀다가 끝에 한 번에 구워요
  const ACs = (window.__acs = []), stop = AudioScheduledSourceNode.prototype.stop;
  AudioScheduledSourceNode.prototype.stop = function (t) { return stop.call(this, t ?? now / 1000); };
  for (const P of [OscillatorNode, AudioBufferSourceNode, ConstantSourceNode]) { const o = P.prototype.start; P.prototype.start = function (t, ...a) { return o.call(this, Math.max(t || 0, now / 1000), ...a); }; }
  window.AudioContext = window.webkitAudioContext = function () { const c = new OfflineAudioContext(2, 44100 * 240, 44100); Object.defineProperties(c, { currentTime: { get: () => now / 1000 }, state: { get: () => 'running' }, resume: { value: async () => {} }, suspend: { value: async () => {} }, close: { value: async () => {} }, baseLatency: { value: 0.01 }, outputLatency: { value: 0.01 } }); ACs.push(c); return c; };
  window.__now = () => now;
  window.__bake = async () => { const n = Math.min(44100 * 240, Math.ceil(now / 1000 * 44100)), out = new Float32Array(n * 2); for (const c of ACs) { const b = await OfflineAudioContext.prototype.startRendering.call(c); const l = b.getChannelData(0), r = b.getChannelData(1); for (let i = 0; i < n; i++) { out[2 * i] += l[i]; out[2 * i + 1] += r[i]; } } const p = new Int16Array(n * 2); for (let i = 0; i < p.length; i++) p[i] = Math.max(-1, Math.min(1, out[i])) * 32767; const u = new Uint8Array(p.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
  const seen = new WeakMap();
  const timers = (to) => { for (let k = 0; k < 4000; k++) { let b = null, bi; for (const [i, t] of tm) if (t.at <= to && (!b || t.at < b.at)) { b = t; bi = i; } if (!b) break; now = Math.max(now, b.at); if (b.rep) b.at = now + b.rep; else tm.delete(bi); try { b.f(...b.a); } catch (e) { console.error(e); } } now = to; };
  window.__tick = (dt) => {
    timers(now + dt);
    const q = [...raf.values()]; raf.clear(); for (const f of q) try { f(now); } catch (e) { console.error(e); }
    for (const a of document.getAnimations()) {
      try { let c = seen.get(a); if (c === -1) continue; if (c === undefined) { a.pause(); c = 0; } else c += dt; const end = a.effect.getComputedTiming().endTime; if (c >= end) { a.finish(); seen.set(a, -1); } else { a.currentTime = c; seen.set(a, c); } } catch { /* 넘어가요 */ }
    }
  };
};
const hand = () => {   // 화면을 누르는 손가락
  const h = document.createElement('div'); h.id = '__hand'; h.style.cssText = 'position:fixed;left:0;top:0;width:64px;height:64px;z-index:2147483647;pointer-events:none;opacity:0;transform-origin:20px 8px';
  h.innerHTML = '<svg viewBox="0 0 64 64" width="64" height="64" style="overflow:visible;filter:drop-shadow(0 5px 5px rgba(0,0,0,.35))"><circle id="__ring" cx="20" cy="8" r="0" fill="none" stroke="#fff" stroke-width="5"/><path d="M15 8a5.5 5.5 0 0 1 11 0v19l1.5 .3V22a5 5 0 0 1 10 0v7l1.3 .3V26a5 5 0 0 1 9.700 0v6l1 .3a4.600 4.600 0 0 1 8.500 2V44c0 11-7 18-17 18h-5c-7 0-11-3-15-9L6 41c-3-5 3-9 7-5l2 2z" fill="#fff" stroke="#3a2a22" stroke-width="2.600" stroke-linejoin="round"/></svg>';
  (document.body || document.documentElement).append(h); return h;
};
export async function open({ name, w, h, dpr = 1, seed = 7, touch = true, ctx = {}, route, fps = 30, base = BASE, init }) {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: touch, locale: 'ko-KR', serviceWorkers: 'block', ...ctx });
  await c.addInitScript(clock, seed); if (init) await c.addInitScript(init); if (route) await route(c);
  const p = await c.newPage(), errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  const cdp = await c.newCDPSession(p), dir = `${WORK}/frames/${name}`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  let n = 0, hx = w * 0.7, hy = h * 0.8, ho = 0, press = 0, vis = 0; const marks = {}, taps = [], times = [];
  const paint = () => p.evaluate(([mk, x, y, o, pr]) => { const el = document.getElementById('__hand') || (0, eval)('(' + mk + ')')(); const top = [...document.querySelectorAll('dialog[open]')].pop() || document.body; if (el.parentNode !== top) top.append(el); el.style.opacity = o; el.style.transform = `translate(${x - 20}px,${y - 8}px) scale(${1 - 0.14 * Math.sin(Math.min(1, pr) * Math.PI)})`; const r = el.querySelector('#__ring'); r.setAttribute('r', pr > 0 ? 6 + pr * 34 : 0); r.setAttribute('stroke-opacity', Math.max(0, 1 - pr)); }, [hand.toString(), hx, hy, ho, press]);
  const kids = async (d) => { const f = p.frames(); if (f.length > 1) for (const x of f.slice(1)) await x.evaluate((d) => window.__tick?.(d), d).catch(() => {}); };   // 앱 안의 작은 창(iframe)도 같은 시계로
  const R = {
    page: p, ctx: c, errs, marks, taps, w, h, hands: true, step: 1000 / fps,
    get n() { return n; }, get t() { return n / fps; },
    mark(k) { marks[k] = n; },
    async goto(u, wait = 1200) { await p.goto(u.startsWith('http') ? u : base + u); await p.waitForTimeout(wait); },
    async skip(sec, st = 33.3) { const k = Math.ceil(sec * 1000 / st); for (let i = 0; i < k; i++) { await p.evaluate(([d, x]) => { window.__nodraw = x; window.__tick(d); }, [st, i < k - 1]); await kids(st); } },
    async frame() { ho += ((vis && R.hands ? 1 : 0) - ho) * 0.35; if (press > 0) { press += 0.11; if (press >= 1) press = 0; } if (ho > 0.02 || press) await paint(); else if (ho) { ho = 0; await paint(); }
      times.push(Math.round(await p.evaluate((d) => { window.__tick(d); return window.__now(); }, R.step))); await kids(R.step);
      const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 88 }); fs.writeFileSync(`${dir}/${String(n++).padStart(5, '0')}.jpg`, Buffer.from(data, 'base64')); },
    async run(sec, each) { const e = n + Math.round(sec * fps); while (n < e) { await R.frame(); if (each && await each() === true) break; } },
    async pos(q) { if (Array.isArray(q)) return q; const l = typeof q === 'string' ? p.locator(q).first() : q; let bb = await l.boundingBox({ timeout: 8000 }); if (bb && (bb.y + bb.height / 2 > h - 6 || bb.y + bb.height / 2 < 6)) { await l.evaluate((e) => e.scrollIntoView({ block: 'center' })); bb = await l.boundingBox(); } if (!bb) throw new Error('안 보임: ' + q); return [bb.x + bb.width / 2, bb.y + bb.height / 2]; },
    async move(q, sec = 0.4) { const [x, y] = await R.pos(q), a = hx, b2 = hy, N = Math.max(1, Math.round(sec * fps)); vis = 1; for (let i = 1; i <= N; i++) { const k = i / N, s = k * k * (3 - 2 * k); hx = a + (x - a) * s; hy = b2 + (y - b2) * s - Math.sin(k * Math.PI) * 12; await R.frame(); } hx = x; hy = y; return [x, y]; },
    async tap(q, sec = 0.4, o = {}) { const [x, y] = await R.move(q, sec); press = 0.02; taps.push(n); await p.mouse.move(x, y); await p.mouse.down(); if (o.hold) await R.run(o.hold); await p.mouse.up(); },
    async drag(q1, q2, sec = 0.6, pre = 0.35) { const a = await R.move(q1, pre), z = await R.pos(q2), N = Math.round(sec * fps); taps.push(n); await p.mouse.move(...a); await p.mouse.down(); for (let i = 1; i <= N; i++) { const k = i / N, s = k * k * (3 - 2 * k); hx = a[0] + (z[0] - a[0]) * s; hy = a[1] + (z[1] - a[1]) * s; await p.mouse.move(hx, hy); await R.frame(); } await p.mouse.up(); taps.push(n); },
    unhand() { vis = 0; },
    boxes: {}, async box(k, q) { const b = await (typeof q === 'string' ? p.locator(q).first() : q).boundingBox(); if (b) R.boxes[k] = [b.x, b.y, b.width, b.height].map((x) => Math.round(x * dpr)); return b; },   // 편집 때 확대할 자리
    async shot(f) { const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 85 }); fs.writeFileSync(f, Buffer.from(data, 'base64')); },
    async done(extra = {}) {
      const snd = await p.evaluate(() => (window.__acs?.length ? window.__bake() : '')).catch((e) => (errs.push('소리 ' + e.message), ''));
      if (snd) { const d = Buffer.from(snd, 'base64'), hd = Buffer.alloc(44); hd.write('RIFF', 0); hd.writeUInt32LE(36 + d.length, 4); hd.write('WAVEfmt ', 8); hd.writeUInt32LE(16, 16); hd.writeUInt16LE(1, 20); hd.writeUInt16LE(2, 22); hd.writeUInt32LE(44100, 24); hd.writeUInt32LE(176400, 28); hd.writeUInt16LE(4, 32); hd.writeUInt16LE(16, 34); hd.write('data', 36); hd.writeUInt32LE(d.length, 40); fs.writeFileSync(`${dir}/app.wav`, Buffer.concat([hd, d])); }
 fs.writeFileSync(`${dir}/meta.json`, JSON.stringify({ n, w: w * dpr, h: h * dpr, fps, marks, taps, times, boxes: R.boxes, ...extra })); await b.close(); console.log(name, n, '장', (n / fps).toFixed(1) + '초', errs.length ? '오류:' + [...new Set(errs)].slice(0, 3).join(' | ').slice(0, 300) : ''); },
  };
  return R;
}
