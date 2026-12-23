// 채널 그림 뽑기: 저장소 맨 위를 8770 으로 열고  FONT=<Pretendard ttf 폴더> node channel.mjs <폴더>
// 조명 자리를 조금씩 옮겨 여러 번 그린 뒤 섞어서 그림자를 부드럽게 해요
import { createRequire } from 'node:module'; import { execFileSync } from 'node:child_process'; import { readFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright'), N = +(process.env.N || 24);
const gl = JSON.parse(execFileSync('python3', ['-c', `
import sys,json; sys.path.insert(0,'.')
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
src=open('glyphs.py').read(); ns={}; exec(src[:src.index('here =')],ns)
t=TTFont(sys.argv[1]); cm=t.getBestCmap(); gs=t.getGlyphSet(); u=t['head'].unitsPerEm; o={}
for c in 'x2{}':
    p=DecomposingRecordingPen(gs); gs[cm[ord(c)]].draw(p); o[c]=[0,[[op]+[v/u for q in a for v in q] for op,a in ns['flat'](p.value)]]
print(json.dumps(o))`, process.env.FONT + '/Pretendard-ExtraBold.ttf'], { cwd: new URL('.', import.meta.url).pathname }));
const face = (n, w) => `@font-face{font-family:P;font-weight:${w};src:url(data:font/ttf;base64,${readFileSync(`${process.env.FONT}/Pretendard-${n}.ttf`).toString('base64')})}`;
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.on('pageerror', (e) => console.log('오류', e.message));
await p.goto('http://localhost:8770/math-drill/tools/video/3d/page3d.html'); await p.waitForFunction('window.ready3d'); await p.addStyleTag({ content: face('Black', 900) + face('SemiBold', 600) });
for (const [name, w, h, k] of [['banner', 2560, 1440, 1], ['profile', 800, 800, 2]]) {
  await p.setViewportSize({ width: w, height: h });
  await p.evaluate(async ([name, w, h, k, gl, N]) => {
    const { THREE } = await import('./lib3d.js'), M = await import('./channel.js?' + Date.now()); document.body.innerHTML = '<canvas id="o"></canvas>'; document.body.style.cssText = `width:${w}px;height:${h}px`;
    const c = document.createElement('canvas'), R = new THREE.WebGLRenderer({ canvas: c, antialias: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(w * k, h * k, false); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; 
    const cam = new THREE.PerspectiveCamera(17, w / h, 1, 120), S = M[name](cam, gl), W = w * k, H = h * k; S.environment = M.env(R); S.environmentIntensity = 0.86;
    const L = new THREE.DirectionalLight(0xFFFFFF, 2.3); L.castShadow = true; L.shadow.mapSize.set(4096, 4096); Object.assign(L.shadow.camera, { left: -11, right: 11, top: 7, bottom: -7, far: 60 }); L.shadow.bias = -0.0004; L.shadow.normalBias = 0.015; S.add(L, L.target);
    const sum = new Float32Array(W * H * 4), px = new Uint8Array(W * H * 4), G = R.getContext();
    for (let i = 0; i < N; i++) { const a = i * 2.39996, r = Math.sqrt((i + 0.5) / N) * 3.4; L.position.set(-5 + Math.cos(a) * r, 11 + Math.sin(a) * r * 0.5, 9 + Math.sin(a) * r); R.render(S, cam); G.readPixels(0, 0, W, H, G.RGBA, G.UNSIGNED_BYTE, px); for (let j = 0; j < px.length; j++) sum[j] += px[j]; }
    const o = document.getElementById('o'); o.width = W; o.height = H; o.style.cssText = `width:${w}px;height:${h}px`; const x = o.getContext('2d'), im = x.createImageData(W, H);
    for (let y = 0; y < H; y++) for (let q = 0; q < W; q++) { const s = ((H - 1 - y) * W + q) * 4, d = (y * W + q) * 4, n = Math.random() - 0.5; for (let e = 0; e < 3; e++) im.data[d + e] = sum[s + e] / N + n; im.data[d + 3] = 255; } x.putImageData(im, 0, 0);
    if (name === 'banner') { const t = document.createElement('div'); t.style.cssText = `position:absolute;left:0;right:0;top:${h / 2 - 118}px;text-align:center;color:${M.INK};font-family:P;line-height:1`; t.innerHTML = '<div style="font-weight:900;font-size:158px;letter-spacing:-7px">블록<span style="color:#14B3AC">앤</span>비트</div><div style="font-weight:600;font-size:46px;margin-top:32px;letter-spacing:-1px">한 칸씩 쌓으면 어려운 것도 쉬워져요</div>'; document.body.append(t); }
    await document.fonts.ready; await Promise.all([document.fonts.load('900 20px P', '블록앤비트'), document.fonts.load('600 20px P', '한칸씩쌓으면')]);
  }, [name, w, h, k, gl, N]);
  await p.screenshot({ path: `${process.argv[2]}/${name}.png` });
}
await b.close();
