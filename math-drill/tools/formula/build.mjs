// 학년별 공식집 만들기:  FONTS=<node_modules> node build.mjs e1[,e2…] <저장할 폴더> [--png]
// 내용은 books/<학년>.js 에만 있어요. 한 쪽(page)이 넘치거나 비면 글자 크기를 알아서 맞춰요.
import { createRequire } from 'module';
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { fileURLToPath } from 'url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = fileURLToPath(new URL('.', import.meta.url)), [ids, out, png] = process.argv.slice(2), N = process.env.FONTS;
const b64 = (p) => readFileSync(p).toString('base64');
const font = (n, w, p, f) => `@font-face{font-family:${n};font-weight:${w};src:url(data:font/${f};base64,${b64(p)})}`;
const css = ['Regular 400', 'SemiBold 600', 'ExtraBold 800'].map((s) => { const [n, w] = s.split(' '); return font('Pre', w, `${N}/pretendard/dist/web/static/woff2/Pretendard-${n}.woff2`, 'woff2'); }).join('') +
  readFileSync(`${N}/@fontsource/jua/index.css`, 'utf8').replace(/url\(\.\/files\/([^)]+\.woff2)\)( format\('woff2'\))?,?[^;]*;/g, (_, f) => `url(data:font/woff2;base64,${b64(`${N}/@fontsource/jua/files/${f}`)});`) + readFileSync(here + 'page.css', 'utf8');
// 글 표시: *강조*  {3/4}분수  ^{2}·^2 위첨자  _{1} 아래첨자  √{5} 제곱근  ~{AB} 선분 줄  .{3} 순환마디 점
const Z = '\u0001'; // 만든 태그의 / 는 잠시 다른 글자로 바꿔 두어요(분수의 / 와 헷갈리지 않게)
export const mk = (s) => {
  s = String(s); if (s.startsWith('<')) return s; let p; s = s.replace(/ {3,}/g, '&emsp;&emsp;');
  do { p = s; s = s.replace(/√\{([^{}]*)\}/g, `<span class="rt">√<i>$1<${Z}i><${Z}span>`).replace(/\^\{([^{}]*)\}/g, `<sup>$1<${Z}sup>`).replace(/_\{([^{}]*)\}/g, `<sub>$1<${Z}sub>`).replace(/~\{([^{}]*)\}/g, `<span class="ov">$1<${Z}span>`).replace(/•\{([^{}]*)\}/g, `<span class="dt">$1<${Z}span>`).replace(/\{([^{}/]*)\/([^{}]*)\}/g, `<span class="fr"><b>$1<${Z}b><b>$2<${Z}b><${Z}span>`); } while (p !== s);
  return s.replace(/\^(\d|n|m)/g, '<sup>$1</sup>').replace(/\*([^*]+)\*/g, '<em>$1</em>').replaceAll(Z, '/');
};
const item = (v) => { if (Array.isArray(v)) return `<div class="row">${v.map((x) => (typeof x === 'string' && x.startsWith('<') ? x : `<div class="stk">${[].concat(x).map(item).join('')}</div>`)).join('')}</div>`; if (v.startsWith('<')) return `<div class="fg">${v}</div>`; const k = v[0]; return k === '=' ? `<div class="f">${mk(v.slice(1)).replace(/\n/g, '<br>')}</div>` : k === '?' ? `<div class="tip">${mk(v.slice(1))}</div>` : k === '!' ? `<div class="bad">${mk(v.slice(1))}</div>` : k === '#' ? `<div class="cap">${mk(v.slice(1))}</div>` : `<p>${mk(v)}</p>`; };
const card = (c, i) => `<section class="c${(i % 4)} ${c.w ? 'w' + c.w : ''}"><h2>${mk(c.h)}</h2><div class="in">${c.b.map(item).join('')}</div></section>`;
const kid = (n) => { try { return `data:image/png;base64,${b64(`${here}kids/${n}.png`)}`; } catch { return ''; } };
const page = (B, p, i) => `<div class="pg ${p.cls || ''}"><div class="fit"><header><span class="u">${p.u}</span><h1>${mk(p.t).replace(/<em>/g, '<b>').replace(/<\/em>/g, '</b>')}</h1>${kid(1 + i % 4) ? `<img src="${kid(1 + i % 4)}">` : ''}</header><main>${p.c.map(card).join('')}</main>${p.q ? `<div class="q"><h2>문제로 확인해요</h2><div class="qs">${p.q.map(([q, w, a], k) => `<div><p><b class="n">${k + 1}</b>${mk(q)}</p><div class="a">${w ? mk(w) + ' → ' : ''}<em>${mk(a)}</em></div></div>`).join('')}</div></div>` : ''}</div><footer>Block &amp; Bit · ${B.name} 수학 공식집 · ${i + 1}</footer></div>`;
const cover = (B) => `<div class="pg cover"><div class="lg">Block &amp; Bit</div><h1>${B.name}<br><b>수학 공식집</b></h1><p class="sub">${B.sub}</p><div class="kids">${[1, 2, 3, 4].map((k) => (kid(k) ? `<img src="${kid(k)}">` : '')).join('')}</div><div class="toc">${B.toc.map(([s, r]) => `<div><h3>${s}</h3><ol>${r.map(([n, p]) => `<li><span>${n}</span><i></i><b>${p}</b></li>`).join('')}</ol></div>`).join('')}</div></div>`;
const br = await chromium.launch(); mkdirSync(out, { recursive: true });
await Promise.all(ids.split(',').map(async (id) => {
  const B = (await import(`./books/${id}.js`)).default; const sem = {};
  B.pages.forEach((p, i) => { const [s, n] = p.u.split(' · '); const L = (sem[s] ||= []); if (!L.some((x) => x[0] === n)) L.push([n, i + 1]); }); B.toc = Object.entries(sem);
  const html = `<!doctype html><meta charset="utf-8"><style>${css}:root{--a:${B.color[0]};--al:${B.color[1]};--base:${B.size || 11}pt}</style><body class="${B.low ? 'low' : ''}">${cover(B)}${B.pages.map((p, i) => page(B, p, i)).join('')}`;
  const pg = await br.newPage({ viewport: { width: 794, height: 1123 } }); await pg.setContent(html); await pg.evaluate(() => document.fonts.ready);
  const rep = await pg.evaluate(() => [...document.querySelectorAll('.pg:not(.cover)')].map((p, i) => { const f = p.querySelector('.fit'), H = p.clientHeight - 74; let lo = 0.5, hi = 1.45; const bad = () => f.scrollHeight > H || [...f.querySelectorAll('.f,p,h2,.in,table,.row,.a')].some((e) => e.scrollWidth > e.clientWidth + 2); for (let k = 0; k < 9; k++) { const m = (lo + hi) / 2; p.style.setProperty('--z', m); if (bad()) hi = m; else lo = m; } p.style.setProperty('--z', lo); const left = H - f.scrollHeight; f.style.height = H + 'px'; return `${i + 1}쪽 크기 ${lo.toFixed(2)} 남음 ${left}`; }));
  console.log(id, rep.filter((s) => +s.match(/크기 ([\d.]+)/)[1] < 0.85 || +s.match(/남음 (-?\d+)/)[1] > 90).join(' | ') || `모두 ${rep.length}쪽 좋음`);
  await pg.pdf({ path: `${out}/${B.file}.pdf`, width: '210mm', height: '297mm', printBackground: true });
  if (png) { const P = await pg.$$('.pg'); for (let i = 0; i < P.length; i++) await P[i].screenshot({ path: `${out}/${id}-${String(i).padStart(2, '0')}.png` }); }
}));
await br.close();
