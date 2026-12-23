// 채널 그림 뽑기: 저장소 맨 위를 8770 으로 열고  FONTS=<@fontsource 가 있는 node_modules> node channel.mjs <폴더>
import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.on('pageerror', (e) => console.log('오류', e.message));
await p.route('**/__f/**', (r) => r.fulfill({ path: process.env.FONTS + '/' + r.request().url().split('/__f/')[1] }));
await p.goto('http://localhost:8770/math-drill/tools/video/3d/page3d.html'); await p.addStyleTag({ url: 'http://localhost:8770/__f/@fontsource/jua/index.css' }); await p.waitForFunction('window.ready3d');
await p.evaluate(() => document.fonts.load('40px Jua', '수학코딩우리가만든앱 · 시작반복움직이기약'));
for (const [name, w, h] of [['banner', 2560, 1440], ['profile', 800, 800]]) {
  await p.setViewportSize({ width: w, height: h });
  await p.evaluate(async ([name, w, h]) => { const { THREE } = await import('./lib3d.js'), M = await import('./channel.js?' + Date.now());
    document.body.innerHTML = '<canvas id="k"></canvas>'; document.body.style.cssText = `width:${w}px;height:${h}px`; const c = document.getElementById('k'); c.style.cssText = `width:${w}px;height:${h}px`;
    const R = new THREE.WebGLRenderer({ canvas: c, antialias: true, preserveDrawingBuffer: true }); R.setPixelRatio(name === 'profile' ? 2 : 1); R.setSize(w, h, false); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
    const cam = new THREE.PerspectiveCamera(24, w / h, 0.1, 160), S = M[name](cam); R.render(S, cam); }, [name, w, h]);
  await p.screenshot({ path: `${process.argv[2]}/${name}.png` });
}
await b.close();
