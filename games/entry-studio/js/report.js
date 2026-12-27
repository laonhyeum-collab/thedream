// 📄 기획 노트 한 부(인쇄·PDF·선생님이 보는 노트). 안에 작품 자료(#work)를 함께 넣어 다시 불러올 수 있어요
import { esc, flowHtml, codeHtml, FLOW_CSS, CODE_CSS } from './draw.js';
import { CHECKS } from '../content/ideas.js';
import { picUrl } from './pics.js';
import { used } from './plan.js';
const small = new Map();
async function mini(pic, S) {
  const u = await picUrl(pic, S); if (!u || u.startsWith('data:image/svg') || u.length < 9000) return u; const k = pic + u.length; if (small.has(k)) return small.get(k);
  const i = new Image(); i.src = u; try { await i.decode(); } catch { return ''; } const c = document.createElement('canvas'), s = Math.min(1, 130 / Math.max(i.width, i.height)); c.width = i.width * s; c.height = i.height * s; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); let r = c.toDataURL('image/webp', 0.8); small.set(k, r); return r;
}
export async function report(S, { who = '', data = '' } = {}) {
  const pics = Object.fromEntries(await Promise.all(S.objs.map(async (o) => [o.id, await mini(o.pic, S)])));
  const row = (h, t) => (t ? `<tr><th>${h}</th><td>${esc(t)}</td></tr>` : ''), R = S.rule;
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(S.title || '게임 기획 노트')}</title>${data ? '' : `<link rel="stylesheet" href="${new URL('../../../hub/theme.css', import.meta.url).href}">`}<style>
@page{size:A4;margin:14mm}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:0 auto;max-width:820px;padding:16px;font:16px/1.5 Jua,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;color:#3A2A1E;background:#fff;word-break:keep-all;overflow-wrap:anywhere}h1{font-weight:400;font-size:30px;margin:0}h2{font-weight:400;font-size:21px;margin:22px 0 8px;color:#4A7314}h3{font-weight:400;font-size:18px;margin:16px 0 6px}
table{border-collapse:collapse;width:100%}th,td{border:1.5px solid #DCCDB2;padding:6px 10px;text-align:left;font-weight:400;vertical-align:middle}th{background:#F4F0E0;white-space:nowrap;width:1%}td img{height:54px;max-width:96px;object-fit:contain;display:block}.page{break-before:page}.th,.sc{margin-bottom:18px}.two{display:flex;flex-wrap:wrap;gap:20px}ul{margin:0;padding-left:22px}${FLOW_CSS}${CODE_CSS}.nd,.bk,.lh{break-inside:avoid}.flow{display:flex;flex-wrap:wrap;gap:22px;align-items:flex-start}</style></head><body>
<h1>${esc(S.title || '이름 없는 게임')}</h1><p>${who ? '아이디 ' + esc(who) : '이름: ____________'}</p><h2>게임 기획</h2><table>${row('게임 이야기', S.story)}${row('조작 방식', R.move)}${row('초기 상태', R.init)}${row('피해 판정', R.hurt)}${row('회복 판정', R.heal)}${row('종료 조건', R.end)}${row('대사', S.line)}${row('소리', S.sound)}</table>
<h2>오브젝트</h2><table><tr><th>그림</th><th>구분</th><th>이름</th><th>역할</th></tr>${S.objs.map((o) => `<tr><td>${pics[o.id] ? `<img src="${esc(pics[o.id])}" alt="">` : ''}</td><td>${esc(o.r)}</td><td>${esc(o.n)}</td><td>${esc(o.f)}</td></tr>`).join('')}</table>
${S.checks.length ? `<h2>사용할 코딩 기능</h2><ul>${CHECKS.filter((c) => S.checks.includes(c.id)).map((c) => `<li>${esc(c.name)}${used(S, c) ? ' (코드에 있어요)' : ''}</li>`).join('')}</ul>` : ''}
${S.objs.filter((o) => (S.flow[o.id] || []).length || ((S.code[o.id] || {}).k || []).length).map((o) => `<div class="page"><h2>${esc(o.n || o.r)}</h2><h3>순서도</h3><div class="flow">${flowHtml(S.flow[o.id] || [])}</div><h3>엔트리 블록${(S.code[o.id] || {}).ed ? ' (직접 고친 코드)' : ''}</h3>${codeHtml((S.code[o.id] || { k: [] }).k, S, o.id)}</div>`).join('')}
${S.log.length ? `<div class="page"><h2>디버깅 기록</h2><table><tr><th>바란 것</th><th>실제로 일어난 것</th><th>고친 곳</th></tr>${S.log.map((l) => `<tr><td>${esc(l.want)}</td><td>${esc(l.got)}</td><td>${esc(l.fix)}</td></tr>`).join('')}</table></div>` : ''}
${data ? `<script type="application/json" id="work">${data}</script>` : ''}</body></html>`;
}
export async function print(S, who) {
  const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0'; f.title = '인쇄'; document.body.append(f); f.srcdoc = await report(S, { who }); await new Promise((r) => { f.onload = r; }); await new Promise((r) => setTimeout(r, 200)); f.contentWindow.focus(); f.contentWindow.print(); setTimeout(() => f.remove(), 60000);
}
