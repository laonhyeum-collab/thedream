// 🧩 순서도와 블록을 HTML로 그리기(그리기만). 화면·인쇄·선생님이 보는 노트가 함께 써요.
import { B, COLOR, parts, isHat } from './blocks.js';
export const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SH = { hat: '<rect x="1.5" y="3" width="97" height="94" rx="14" ry="47"/>', end: '<rect x="1.5" y="3" width="97" height="94" rx="14" ry="47"/>', proc: '<rect x="1.5" y="3" width="97" height="94" rx="2.5" ry="10"/>', dec: '<polygon points="1.5,50 50,2 98.5,50 50,98"/>' };
/** o: { edit, sel, link(함께 밝힐 칸), warn: Map(칸 → 버그), move(옮기는 칸) } */
export function flowHtml(list, o = {}) {
  const cls = (n) => `${o.sel === n.id ? ' sel' : ''}${o.link === n.id ? ' link' : ''}${o.warn && o.warn.has(n.id) ? ' warn' : ''}${o.move === n.id ? ' moving' : ''}`;
  const slot = (key, i, last) => `<div class="arr${last ? ' last' : ''}">${o.edit ? `<button type="button" class="plus${o.ins && o.ins.key === key && o.ins.i === i ? ' on' : ''}" data-slot="${esc(key)}" data-i="${i}" aria-label="여기에 칸 넣기"></button>` : ''}</div>`;
  const run = (l, key) => l.map((n, i) => slot(key, i) + node(n)).join('') + (o.edit || !l.length ? slot(key, l.length, true) : '');
  const box = (n, sh, t) => { const T = o.edit ? 'button' : 'div'; return `<${T}${o.edit ? ' type="button"' : ''} class="nd ${sh}${cls(n)}" data-n="${esc(n.id)}"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${SH[sh]}</svg><span>${esc(t) || '<i>여기에 써 주세요</i>'}</span></${T}>`; };
  const node = (n) => {
    if (n.t === 'loop') return `<div class="lp${cls(n)}">${o.edit ? `<button type="button" class="lh" data-n="${esc(n.id)}">` : `<div class="lh" data-n="${esc(n.id)}">`}<b aria-hidden="true">↻</b> ${esc(n.x)}${o.edit ? '</button>' : '</div>'}<div class="in">${run(n.k, n.id)}</div></div>`;
    if (n.t === 'dec') return `<div class="dw">${box(n, 'dec', n.x)}<div class="yes"><em>예 ↓</em>${run(n.k, n.id)}</div>${n.k2 ? `<div class="yes no"><em>아니요 ↓</em>${run(n.k2, n.id + '/2')}</div>` : ''}</div>`;
    return box(n, n.t === 'end' ? 'end' : 'proc', n.x);
  };
  return list.map((t) => `<section class="th"><div class="col">${box(t, 'hat', t.x)}${run(t.k, t.id)}</div></section>`).join('');
}
const pic = (q) => {
  if (typeof q === 'string') return esc(q);
  if (q.kind === 'c') return `<span class="cond">${q.v ? inline(q.v) : '참'}</span>`;
  if (q.v && typeof q.v === 'object') return inline(q.v); const drop = Array.isArray(q.kind) || !/^[nas]$/.test(q.kind); return `<span class="${drop ? 'dd' : 'num'}">${esc(q.label)}${drop ? ' ▾' : ''}</span>`;
};
let CTX = null;
const inline = (b) => `<span class="${B[b.t].kind === 'c' ? 'cx' : 'val'}" style="--c:${COLOR[B[b.t].c]}">${parts(b, CTX[0], CTX[1]).map(pic).join('')}</span>`;
export function blockLine(b, S, oid) { CTX = [S, oid]; if (b.miss) return `만일 <span class="cond miss">${esc(b.miss)}</span> (이)라면`; return parts(b, S, oid).map(pic).join(''); }
export function codeHtml(scripts, S, oid, o = {}) {
  const cls = (b) => `${o.sel === b.id ? ' sel' : ''}${o.link && b.n === o.link ? ' link' : ''}${o.warn && o.warn.has(b.id) ? ' warn' : ''}${o.live && o.live.has(b.id) ? ' live' : ''}${o.move === b.id ? ' moving' : ''}`;
  const T = o.edit ? 'button type="button"' : 'div', E = o.edit ? 'button' : 'div';
  const slot = (key, i) => (o.slots ? `<button type="button" class="drop" data-slot="${esc(key)}" data-i="${i}">여기로</button>` : '');
  const run = (l, key) => l.map((b, i) => slot(key, i) + one(b)).join('') + slot(key, l.length);
  const one = (b) => {
    const D = B[b.t], c = COLOR[D.c], h = `<${T} class="bk${D.hat ? ' hat' : ''}${b.t === 'todo' || b.miss ? ' todo' : ''}${cls(b)}" style="--c:${c}" data-b="${esc(b.id)}"${b.n ? ` data-from="${esc(b.n)}"` : ''}>${blockLine(b, S, oid)}</${E}>`;
    if (D.k) return `<div class="cb" style="--c:${c}">${h}<div class="kids">${run(b.k || [], b.id) || '<p class="hole">안에 블록을 넣어요</p>'}</div>${D.k === 2 ? `<div class="els">아니면</div><div class="kids">${run(b.k2 || [], b.id + '/2') || '<p class="hole">안에 블록을 넣어요</p>'}</div>` : ''}<div class="foot"></div></div>`;
    return h;
  };
  return scripts.map((h) => `<section class="sc${h.t ? '' : ' off'}">${h.t ? one(h) : '<p class="lost">시작 블록이 없어요</p>'}${run(h.k, h.id)}</section>`).join('');
}
export { isHat };
export const FLOW_CSS = `
.th{display:block;min-width:0}.col{display:flex;flex-direction:column;align-items:center}
.nd{position:relative;display:grid;place-items:center;width:250px;max-width:100%;min-height:54px;padding:9px 20px;border:0;background:none;color:#3A2A1E;font:inherit;text-align:center;line-height:1.3}
.nd svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}.nd svg *{vector-effect:non-scaling-stroke;stroke-width:3px;fill:#fff;stroke:#F0A12E}
.nd span{position:relative}.nd i{color:#8B7560;font-style:normal}.nd.hat svg *,.nd.end svg *{fill:#E4F0CF;stroke:#5B8C1A}.nd.dec{min-height:96px;padding:18px 58px}.nd.dec svg *{fill:#FFF3C4;stroke:#D9A400}
.arr{position:relative;width:3px;height:26px;background:#B7A78F;margin:0 auto}.arr::after{content:'';position:absolute;left:-5px;bottom:-1px;border:6.5px solid transparent;border-top:9px solid #B7A78F;border-bottom:0}.arr.last::after{display:none}
.yes{align-self:stretch;margin:0 6px;padding:0 8px 8px;border:2px dashed #D9B23C;border-top:0;border-radius:0 0 18px 18px}.yes em{display:block;font-style:normal;font-size:16px;text-align:center;color:#86620A}.yes.no{margin-top:8px;border-top:2px dashed #C9917B;border-radius:18px;border-color:#C9917B}.yes.no em{color:#A5452B}
.dw{display:flex;flex-direction:column;align-items:center;max-width:100%}
.lp{max-width:100%;border:3px solid #26907F;border-radius:20px;background:#F1FAF5}.lh{display:block;width:100%;min-height:46px;padding:8px 14px;border:0;border-radius:15px 15px 0 0;background:#26907F;color:#fff;font:inherit;text-align:center}.lh b{font-weight:400}.in{padding:0 10px 12px;display:flex;flex-direction:column;align-items:center}`;
export const CODE_CSS = `
.sc{display:block;width:max-content;max-width:100%}.sc+.sc{margin-top:20px}
.bk{position:relative;display:block;width:fit-content;max-width:100%;min-height:42px;margin:0 0 2px;padding:7px 13px;border:0;border-radius:9px;background:var(--c);color:#fff;font:inherit;font-size:16px;line-height:1.65;text-align:left;box-shadow:inset 0 -3px 0 rgba(0,0,0,.16)}
.bk.hat{border-radius:22px 22px 9px 9px}.bk.todo{background:#EFE7DA;color:#5D4B3B;box-shadow:inset 0 0 0 2px #B9A88F}
.num,.dd{display:inline-block;padding:0 9px;border-radius:99px;background:#fff;color:#3A2A1E;line-height:1.5;margin:0 2px}.dd{border-radius:7px;background:rgba(255,255,255,.9)}
.val{display:inline-block;padding:1px 9px;border-radius:99px;background:var(--c);box-shadow:0 0 0 1.5px rgba(255,255,255,.75);margin:0 2px}.cond{display:inline-block;padding:1px 16px;margin:0 3px;background:#FFFDF6;color:#3A2A1E;clip-path:polygon(10px 0,calc(100% - 10px) 0,100% 50%,calc(100% - 10px) 100%,10px 100%,0 50%)}.cond.miss{color:#B3401F}
.cond .num,.cond .dd{background:#EFE3CC}.cond .val{color:#fff}
.cb{width:fit-content;max-width:100%;margin-bottom:2px}.cb>.bk{margin-bottom:0;border-radius:9px 9px 9px 0}.kids{border-left:15px solid var(--c);padding:3px 0 2px 3px;min-height:26px}.hole{margin:0;padding:7px 14px;font-size:16px;color:#7A6654}.els{width:fit-content;padding:4px 14px;background:var(--c);color:#fff;border-radius:0 8px 8px 0}.foot{width:116px;height:14px;border-radius:0 0 9px 9px;background:var(--c)}
.lost{margin:0 0 4px;padding:5px 12px;border:2px dashed #B3401F;border-radius:10px;color:#B3401F;font-size:16px;width:fit-content}`;
