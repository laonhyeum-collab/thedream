// 엔트리 플레이어: 공개 엔진(entryjs, Apache-2.0)을 처음 한 번만 불러와 「플레이 전용(minimize)」으로 작품을 돌려요.
// 엔진 파일은 ../vendor 에 함께 들어 있어요(외부 사이트·로그인 필요 없음).
import { isGzip, parseTar, readEntFiles, linkAssets, mimeOf, riskyBlocks } from './ent.js';

const V = new URL('../vendor/', import.meta.url).href;
const SCRIPTS = [
  'lib/jquery-1.9.1.min.js', 'lib/jquery-ui-1.12.1.min.js', 'lib/lodash-4.17.21.min.js',
  'lib/createjs-2015.05.21.min.js', 'lib/velocity-1.2.3.min.js', 'lib/entry-tool-2.0.11.js',
  'entry/extern/lang/ko.js', 'entry/extern/util/static.js', 'entry/extern/util/handle.js',
  'entry/extern/util/bignumber.min.js', 'entry/extern/util/ndgmr.Collision.js', 'entry/extern/util/CanvasInput.js',
  'entry/dist/entry.min.js',
];

function addScript(src) {
  return new Promise((ok, bad) => {
    const s = document.createElement('script');
    s.src = src; s.async = false;
    s.onload = ok; s.onerror = () => bad(new Error('엔트리 엔진 파일을 불러오지 못했어요: ' + src.split('/').pop()));
    document.body.appendChild(s);
  });
}

let enginePromise = null;
export function loadEngine(onStep = () => {}) {
  if (enginePromise) return enginePromise;
  enginePromise = (async () => {
    const css = document.createElement('link');
    css.rel = 'stylesheet'; css.href = V + 'entry/dist/entry.min.css';
    document.head.appendChild(css);
    // 카메라·소리 편집기는 놀이마당에서 쓰지 않아요(빈 자리만)
    window.EntryVideoLegacy = window.EntryVideoLegacy || {};
    window.EntrySoundEditor = window.EntrySoundEditor || {};
    for (let i = 0; i < SCRIPTS.length; i++) { onStep(i + 1, SCRIPTS.length); await addScript(V + SCRIPTS[i]); }
    if (!window.Entry || typeof window.Entry.init !== 'function') throw new Error('엔트리 엔진을 시작하지 못했어요');
    return window.Entry;
  })();
  enginePromise.catch(() => { enginePromise = null; });
  return enginePromise;
}

async function gunzip(u8) {
  if (!isGzip(u8)) return u8;
  if (typeof DecompressionStream !== 'function') throw new Error('이 브라우저는 압축 파일을 열 수 없어요. 크롬·엣지·사파리 최신 버전에서 열어 주세요');
  const ds = new DecompressionStream('gzip');
  const buf = await new Response(new Blob([u8]).stream().pipeThrough(ds)).arrayBuffer();
  return new Uint8Array(buf);
}

// .ent 바이트 → { project, found, missing, risky, urls }
export async function openEnt(bytes) {
  const tar = await gunzip(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes));
  const { project, assets } = readEntFiles(parseTar(tar));
  const urls = [];
  // 소리 엔진(createjs)은 주소 끝의 확장자로 종류를 알아봐요. blob: 주소엔 확장자가 없어 소리 든 작품이 안 열렸어요 → 뒤에 #.mp3 같은 꼬리를 달아요(불러올 때는 무시돼요)
  const { found, missing } = linkAssets(project, assets, (f) => {
    const u = URL.createObjectURL(new Blob([f.data], { type: mimeOf(f.name) })); urls.push(u);
    const ext = (/\.(mp3|wav|ogg|m4a)$/i.exec(f.name) || [])[1];
    return ext ? `${u}#.${ext.toLowerCase()}` : u;
  });
  return { project, found, missing, risky: riskyBlocks(project), urls };
}

let inited = false, holder = null, lastUrls = [];
export function stop() {
  const E = window.Entry;
  try { if (E && E.engine && E.engine.state !== 'stop') E.engine.toggleStop(); } catch { /* 괜찮아요 */ }
  try { if (window.createjs && createjs.Sound) createjs.Sound.stop(); } catch { /* 괜찮아요 */ }
}

// 작품을 box 안에서 플레이 전용으로 열기. 반환: 작품 정보
export async function play(box, bytes, onStep) {
  const E = await loadEngine(onStep);
  const opened = await openEnt(bytes);
  if (!inited) {
    holder = document.createElement('div');
    holder.className = 'entry-holder';
    box.appendChild(holder);
    E.init(holder, {
      type: 'minimize', libDir: V.replace(/\/$/, ''), entryDir: '/entry',
      textCodingEnable: false, hardwareEnable: false, expansionDisable: true, aiUtilizeDisable: true, useWebGL: false,
    });
    window.onbeforeunload = null;
    inited = true;
  } else {
    if (holder.parentNode !== box) box.appendChild(holder);
    stop();
    try { E.clearProject(); } catch { /* 처음 */ }
  }
  E.loadProject(opened.project);
  lastUrls.forEach((u) => URL.revokeObjectURL(u));
  lastUrls = opened.urls;
  return opened;
}

// 지금 무대(시작 화면)를 카드용 작은 그림(JPEG data URL, 8KB 안쪽)으로
export function snapshot(w = 192, h = 108) {
  const src = document.getElementById('entryCanvas');
  if (!src || !src.width) return '';
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
  try { g.drawImage(src, 0, 0, w, h); } catch { return ''; }
  for (const q of [0.62, 0.5, 0.38, 0.28]) { let u = ''; try { u = c.toDataURL('image/jpeg', q); } catch { return ''; } if (u.length <= 8400) return u; }
  return '';
}
export function start() { const E = window.Entry; if (E && E.engine && E.engine.state !== 'run') E.engine.toggleRun(); }
export const engineState = () => (window.Entry && window.Entry.engine ? window.Entry.engine.state : 'none');
