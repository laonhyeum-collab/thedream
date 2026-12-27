// ② 순서도와 ③ 블록 고치기. 버그 문제(④)도 같은 블록 고치기를 써요(A.W 가 지금 고치는 작품)
import { B, CATS, COLOR, PALETTE, CONDS, VALUES, make, options, parts } from './blocks.js';
import { act, ask, find, hatOf, newNode, newThread, refresh, toCode, toFlow } from './flow.js';
import { flowHtml, codeHtml, blockLine, esc } from './draw.js';
import { lint } from './lint.js';
import { LINT } from '../content/bugs.js';
import { CARDS, TIPS } from '../content/cards.js';
import * as P from './plan.js';
export const bugText = (l) => LINT[l.kind].map((s) => s.replaceAll('{v}', l.v || ''));
export const warns = (S, oid) => { const m = new Map(); lint(S).filter((l) => l.oid === oid).forEach((l) => m.set(l.id, l)); return m; };
const scroller = (h, k) => `<div class="scroll" data-keep="${k}">${h}</div>`;
// key: 칸 번호 또는 「번호/2」(아니요·아니면)
const listAt = (root, key) => { const two = key.endsWith('/2'), f = find(root, two ? key.slice(0, -2) : key); if (!f) return null; const n = f.a[f.i]; return two ? (n.k2 = n.k2 || []) : (n.k = n.k || []); };
const holds = (n, id) => n.id === id || [...(n.k || []), ...(n.k2 || [])].some((q) => holds(q, id));
function relocate(root, id, key, i) { const f = find(root, id); if (!f || !f.up && !key) return false; const n = f.a[f.i], to = listAt(root, key); if (!to || holds(n, key.replace('/2', ''))) return false; f.a.splice(f.i, 1); to.splice(f.a === to && f.i < i ? i - 1 : i, 0, n); return true; }
// 끌어서 옮기기(마우스는 바로, 손가락은 꾹 누른 뒤). 끄는 동안 화면을 다시 그려서, 손가락 따라가기는 문서 전체에서 봐요
let g = null;
const put = (x, y) => { if (g && g.ghost) g.ghost.style.transform = `translate(${x + 8}px,${y + 8}px)`; };
const slots = () => [...document.querySelectorAll('#page [data-slot]')];
const near = (x, y) => { let b = null, d = 90; slots().forEach((s) => { const r = s.getBoundingClientRect(), q = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)); if (q < d) { d = q; b = s; } }); return b; };
const hold = (e) => { if (g && g.on && e.cancelable) e.preventDefault(); };
function finish() { if (!g) return; clearTimeout(g.t); if (g.ghost) g.ghost.remove(); g.el.removeEventListener('touchmove', hold); removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp); removeEventListener('pointercancel', onCancel); g = null; }
function begin() { if (!g) return; const { A } = g; g.on = true; A.view.move = g.id; A.view.sel = A.view.ins = null; const r = g.el.cloneNode(true); r.classList.add('ghost'); r.style.width = g.el.offsetWidth + 'px'; document.body.append(r); g.ghost = r; put(g.x, g.y); A.render(); }
function onMove(e) { if (!g || e.pointerId !== g.pid) return; if (!g.on) { if (Math.hypot(e.clientX - g.x, e.clientY - g.y) < 9) return; if (g.touch) { finish(); return; } begin(); } put(e.clientX, e.clientY); const n = near(e.clientX, e.clientY); slots().forEach((q) => q.classList.toggle('hot', q === n)); }
function onUp(e) { if (!g || e.pointerId !== g.pid) return; const { A, on } = g, n = on ? near(e.clientX, e.clientY) : null; finish(); if (!on) return; if (n) n.click(); else { A.view.move = null; A.render(); } A.view.skip = Date.now(); }
function onCancel() { if (!g) return; const { A, on } = g; finish(); if (on) { A.view.move = null; A.render(); } }
function draggable(A, el, attr) {
  el.onpointerdown = (e) => { const b = e.target.closest(`[data-${attr}]`); if (!b || e.button || g || b.classList.contains('hat')) return; g = { A, id: b.dataset[attr], el: b, pid: e.pointerId, x: e.clientX, y: e.clientY, touch: e.pointerType !== 'mouse' }; b.addEventListener('touchmove', hold, { passive: false }); addEventListener('pointermove', onMove); addEventListener('pointerup', onUp); addEventListener('pointercancel', onCancel); if (g.touch) g.t = setTimeout(begin, 380); };
  el.oncontextmenu = (e) => { if (e.target.closest(`[data-${attr}]`)) e.preventDefault(); };
}
/** 휴대폰: 아래 칸에 가려지지 않게 고른 것을 위로 올려요 */
function peek(el, q) { if (innerWidth > 860) return; const n = el.querySelector(q); if (n) requestAnimationFrame(() => { const r = n.getBoundingClientRect(); if (r.top < 130 || r.bottom > innerHeight * 0.4) scrollBy(0, r.top - 170); }); }

// ---------- ② 순서도 ----------
const KIND = [['proc', '하는 일'], ['dec', '물어보기'], ['loop', '반복'], ['hat', '새 시작']];
export function renderFlow(A, el) {
  el.oninput = el.onchange = el.onfocusin = null; const S = A.S, o = A.oid, V = A.view, fl = S.flow[o] || [], me = S.objs.find((q) => q.id === o), W = new Map([...warns(S, o)].map(([k, v]) => { const f = find((S.code[o] || { k: [] }).k, k); return [f ? f.a[f.i].n : k, v]; })), help = P.helpFlow(S, o);
  el.innerHTML = `${A.chips()}<div class="desk"><section class="card board">${fl.length ? scroller(`<div class="flow">${flowHtml(fl, { edit: true, sel: V.sel, ins: V.ins, warn: W, move: V.move })}</div>`, 'flow' + o) : `<div class="empty"><img data-pic="${esc(me.pic || '별')}" alt="" width="110" height="110"><h2>${esc(me.n || me.r)}의 순서도를 그려요</h2><p>${esc(me.f || '무엇을 하는 오브젝트인지 떠올려 봐요.')}</p><button type="button" class="go sm" data-new>처음부터 그리기</button>${help ? '<button type="button" class="soft" data-help>도움 순서도 받기</button>' : ''}</div>`}</section><aside class="card side${V.sel || V.ins || V.move ? ' open' : ''}" id="side">${side(A, fl, W, help)}</aside></div><div class="next"><button type="button" class="go" data-go="code">블록으로 바꾸기</button></div>`;
  draggable(A, el.querySelector('.board'), 'n');
  const edit = (fn, draw = true) => { A.change((q) => { q.flow[o] = q.flow[o] || []; fn(q.flow[o]); if (!refresh(q, o) && !V.told) { V.told = 1; A.toast('블록을 직접 고쳐서 블록은 그대로 두었어요. 블록 단계에서 다시 맞출 수 있어요.'); } }, draw); };
  const put = (kind, x) => { const n = newNode(kind, x), at = V.ins; if (kind === 'hat') { const t = newThread(x); edit((l) => l.push(t), false); V.sel = null; V.ins = { key: t.id, i: 0 }; } else { if (!at) return; edit((l) => { const to = listAt(l, at.key); if (to) to.splice(at.i, 0, n); }, false); V.ins = kind === 'proc' ? { key: at.key, i: at.i + 1 } : { key: n.id, i: 0 }; } V.kind = 'proc'; A.render(); };
  el.onclick = (ev) => {
    if (V.skip && Date.now() - V.skip < 60 && !ev.target.closest('[data-slot]')) return;
    const b = ev.target.closest('button'); if (!b) return; const d = b.dataset;
    if ('new' in d) { const t = newThread(); edit((l) => l.push(t), false); V.ins = { key: t.id, i: 0 }; V.kind = 'proc'; A.render(); }
    if ('help' in d) (async () => { if (fl.length && !(await A.ask('도움 순서도로 바꿀까요?', '지금 그린 순서도가 도움 순서도로 바뀌어요. 되돌리기로 돌아올 수 있어요.', '바꾸기'))) return; A.change((q) => { q.flow[o] = P.helpFlow(q, o); delete q.code[o]; refresh(q, o); }); V.sel = V.ins = null; A.render(); })();
    if (d.slot) { const i = +d.i; if (V.move) { const id = V.move; V.move = null; edit((l) => { if (!relocate(l, id, d.slot, i)) A.toast('자기 안으로는 옮길 수 없어요.'); }, false); V.sel = id; } else { V.ins = { key: d.slot, i }; V.sel = null; V.kind = V.kind === 'hat' ? 'proc' : V.kind || 'proc'; } A.render(); }
    if (d.n) { V.sel = V.sel === d.n ? null : d.n; V.ins = V.move = null; A.render(); }
    if (d.kind) { V.kind = d.kind; if (d.kind === 'hat') V.ins = V.ins || { key: '', i: 0 }; A.render(); }
    if (d.card) { if (V.sel) { edit((l) => { const f = find(l, V.sel); f.a[f.i].x = d.card; }); } else put(V.kind, d.card); }
    if ('put' in d) { const x = el.querySelector('#own').value.trim(); if (!x) { A.toast('넣을 말을 써 주세요.'); return; } put(V.kind, x); }
    if (d.a) { const id = V.sel; if (d.a === 'move') { V.move = id; V.sel = null; A.render(); return; } if (d.a === 'close') { V.sel = V.ins = V.move = null; A.render(); return; } if (d.a === 'rm') V.sel = null; edit((l) => { const f = find(l, id); if (!f) return; const n = f.a[f.i], j = d.a === 'up' ? f.i - 1 : f.i + 1; if (d.a === 'rm') f.a.splice(f.i, 1); else if (d.a === 'no') { if (n.k2) delete n.k2; else n.k2 = []; } else if (j >= 0 && j < f.a.length) [f.a[f.i], f.a[j]] = [f.a[j], f.a[f.i]]; }); }
  };
  peek(el, '.board .sel, .board .plus.on');
  const t = el.querySelector('#txt'); if (t) { t.onfocus = () => { A.snap(); t.once = 1; }; t.oninput = () => { if (!t.once) { A.snap(); t.once = 1; } const f = find(S.flow[o], V.sel); f.a[f.i].x = t.value.slice(0, 80); refresh(S, o); A.touch(); const q = el.querySelector(`.board [data-n="${V.sel}"]`); if (q) { const s = q.querySelector('span'); if (s) s.textContent = t.value; else q.lastChild.textContent = ' ' + t.value; } el.querySelector('#see').innerHTML = seen(S, o, f.a[f.i], !f.up); }; }
  const own = el.querySelector('#own'); if (own) own.onkeydown = (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); el.querySelector('[data-put]').click(); } };
}
/** 이 말은 어떤 블록이 되나 */
function seen(S, o, n, hat) {
  const x = (n.x || '').trim(), line = (b) => `<div class="bk${B[b.t].hat ? ' hat' : ''}${b.t === 'todo' ? ' todo' : ''}" style="--c:${COLOR[B[b.t].c]}">${blockLine(b, S, o)}</div>`; if (!x) return '<p class="tip">무엇을 할지 써 보세요.</p>';
  if (hat) return '<p class="tip">이런 시작 블록이 돼요</p>' + line({ ...hatOf(S, x), id: 'z' });
  if (n.b && n.bx === n.x) return '<p class="tip">이런 블록이 돼요</p>' + line({ ...n.b, id: 'z' });
  if (n.t === 'end') return '<p class="tip">순서도의 끝을 알려 주는 칸이에요. 블록은 없어요.</p>'; let r;
  if (n.t === 'dec') { const q = ask(S, o, x, {}); r = q ? q.map((e) => make('_if', [e.c])) : null; } else if (n.t === 'loop') { const m = x.match(/(\d+)\s*(번|회)/), q = /때까지|동안/.test(x) ? ask(S, o, x, {}) : null; r = [/때까지|동안/.test(x) ? make('repeat_while_true', [q ? q[0].c : null, /동안/.test(x) ? 'while' : 'until']) : m ? make('repeat_basic', [+m[1]]) : make('repeat_inf')]; } else { r = act(S, o, x, {}); if (r.some((b) => b.t === 'todo')) r = null; }
  if (r) return r.length ? `<p class="tip">이런 블록이 돼요${r.length > 1 && n.t === 'dec' ? '(방향마다 하나씩)' : ''}</p>` + r.map(line).join('') : '<p class="tip">아무것도 안 하는 칸이라 블록이 없어요.</p>';
  const t = TIPS.find(([re]) => re.test(x)); return `<p class="warn">아직 블록으로 바꾸지 못하는 말이에요. ${esc(t ? t[1] + '.' : '아래 문장 카드에서 비슷한 것을 골라 보세요.')}</p>`;
}
function cards(S, o, kind, now) { const other = S.objs.filter((q) => q.id !== o && q.r !== '배경' && q.n); return (CARDS[kind] || []).map(([g, l]) => `<h3>${g}</h3><div class="cards">${l.flatMap((c) => (c.includes('{o}') ? other.map((q) => c.replace('{o}', q.n)) : [c])).map((c) => `<button type="button" class="k-${kind}" data-card="${esc(c)}"${c === now ? ' aria-pressed="true"' : ''}>${esc(c)}</button>`).join('')}</div>`).join(''); }
function side(A, fl, W, help) {
  const S = A.S, V = A.view, o = A.oid, close = '<button type="button" class="soft" data-a="close">닫기</button>';
  if (V.move) return `<div class="row"><h2>어디로 옮길까요?</h2>${close}</div><p>초록 동그라미를 누르면 그 자리로 옮겨요.</p>`;
  if (V.sel) {
    const f = find(fl, V.sel); if (!f) { V.sel = null; return side(A, fl, W, help); } const n = f.a[f.i], hat = !f.up, bug = W.get(n.id);
    return `<div class="row"><h2>${hat ? '시작' : { proc: '하는 일', dec: '물어보기', loop: '반복', end: '끝' }[n.t]} 고치기</h2>${close}</div>${bug ? `<p class="warn"><b>${esc(bugText(bug)[0])}</b><br>${esc(bugText(bug)[1])}</p>` : ''}<label class="sr" for="txt">칸에 쓸 말</label><textarea id="txt" rows="2" maxlength="80">${esc(n.x)}</textarea><div id="see">${seen(S, o, n, hat)}</div><div class="acts">${hat ? '' : '<button type="button" data-a="up">위로</button><button type="button" data-a="dn">아래로</button><button type="button" data-a="move">옮기기</button>'}<button type="button" class="x" data-a="rm">지우기</button>${n.t === 'dec' ? `<button type="button" data-a="no">${n.k2 ? '「아니요」 길 없애기' : '「아니요」 길 만들기'}</button>` : ''}</div>${n.t === 'end' ? '' : `<div class="pool">${cards(S, o, hat ? 'hat' : n.t, n.x)}</div>`}`;
  }
  if (V.ins) { const k = V.kind || 'proc'; return `<div class="row"><h2>무엇을 넣을까요?</h2>${close}</div><div class="kinds" role="group" aria-label="칸 모양">${KIND.map(([t, n]) => `<button type="button" class="s-${t}" data-kind="${t}" aria-pressed="${t === k}">${n}</button>`).join('')}</div><div class="row"><label class="sr" for="own">직접 쓰기</label><input id="own" maxlength="80" placeholder="직접 써도 돼요" autocomplete="off"><button type="button" class="go sm" data-put>넣기</button></div><div class="pool">${cards(S, o, k)}</div>`; }
  return `<h2>순서도 그리는 법</h2><ul class="how"><li>길 위의 <b>＋</b>를 누르고 칸을 골라요.</li><li>칸을 누르면 말을 바꾸거나 지워요.</li><li>칸을 끌면 자리가 바뀌어요.</li></ul><div class="acts">${fl.length ? '<button type="button" data-kind="hat">새 시작 만들기</button>' : ''}${help && fl.length ? '<button type="button" data-help>도움 순서도 받기</button>' : ''}</div>`;
}

// ---------- ③ 블록 ----------
export function renderCode(A, el) {
  el.oninput = el.onchange = el.onfocusin = null; const S = A.S, o = A.oid, V = A.view, fl = S.flow[o] || [], c = S.code[o] || { k: [] };
  el.innerHTML = `${A.chips()}${c.ed ? `<div class="card note"><p>${c.fx ? '순서도가 바뀌었는데 블록은 직접 고친 그대로예요.' : '직접 고친 블록이에요. 순서도와 다를 수 있어요.'}</p><button type="button" class="soft" data-regen>순서도대로 다시 만들기</button><button type="button" class="soft" data-back>블록대로 순서도 고치기</button></div>` : ''}<div class="desk three"><section class="card board left"><h2>순서도</h2>${fl.length ? scroller(`<div class="flow small">${flowHtml(fl, { link: V.link })}</div>`, 'cf' + o) : '<p class="tip">아직 순서도가 없어요. 순서도 단계에서 먼저 그려 보세요.</p>'}</section><section class="card board code" id="codebox"></section><aside class="card side" id="side"></aside></div><div class="next"><button type="button" class="go" data-go="run">실행하러 가기</button></div>`;
  editor(A, el);
  el.querySelector('.left').onclick = (e) => { const n = e.target.closest('[data-n]'); if (!n) return; V.link = n.dataset.n; V.sel = null; const code = find((S.code[o] || { k: [] }).k, V.link); if (code) V.sel = V.link; A.render(); const q = el.querySelector('.code .link'); if (q) q.scrollIntoView({ block: 'nearest' }); };
}
/** 블록 고치기 칸(#codebox)과 옆 칸(#side). 버그 문제에서도 불러요 */
export function editor(A, el, { find: finding = false, title = '엔트리 블록' } = {}) {
  const S = A.W, o = A.w, V = A.view, c = S.code[o] || (S.code[o] = { k: [] }), box = el.querySelector('#codebox'), sd = el.querySelector('#side'), W = finding || A.M ? new Map() : warns(S, o);
  box.innerHTML = `<h2>${title}</h2>${scroller(c.k.length ? codeHtml(c.k, S, o, { edit: true, sel: V.sel, link: V.link, warn: W, slots: !!V.move, move: V.move }) : '<p class="tip">아직 블록이 없어요. 옆에서 시작 블록을 골라 보세요.</p>', 'code' + o)}`;
  const f = V.sel ? find(c.k, V.sel) : null, b = f ? f.a[f.i] : null; if (V.sel && !b) V.sel = null; if (!V.cat) V.cat = 'start';
  if (sd && !finding) { sd.classList.toggle('open', !!(b || V.move || V.pal)); sd.innerHTML = V.move ? '<div class="row"><h2>어디로 옮길까요?</h2><button type="button" class="soft" data-a="close">닫기</button></div><p>「여기로」를 누르면 그 자리로 옮겨요.</p>' : (b ? blockForm(S, o, b, W.get(b.id), f) : '<h2>블록 고치기</h2><p class="tip">블록을 누르면 숫자와 낱말을 바꿔요. 끌면 자리가 바뀌어요.</p>') + `<details class="pal"${V.pal || !b ? ' open' : ''}><summary>${b ? '이 블록 아래에 넣을 블록' : '새 블록 넣기'}</summary><div class="cats" role="group" aria-label="블록 꾸러미">${CATS.filter(([k]) => k !== 'judge' && k !== 'calc').map(([k, n, col]) => `<button type="button" data-cat="${k}" style="--c:${col}" aria-pressed="${k === V.cat}">${n}</button>`).join('')}</div><div class="blks">${PALETTE[V.cat].map((t) => `<button type="button" class="bk${B[t].hat ? ' hat' : ''}" style="--c:${COLOR[B[t].c]}" data-new="${t}">${blockLine(fresh(S, o, t), S, o)}${B[t].k === 2 ? ' / 아니면' : ''}</button>`).join('')}</div></details>`; }
  if (!finding) draggable(A, box, 'b'); else box.onpointerdown = null;
  const edit = (fn, draw = true) => A.change((q) => { const k = q.code[o]; k.ed = true; fn(k.k); }, draw);
  box.onclick = (e) => {
    if (V.skip && Date.now() - V.skip < 60 && !e.target.closest('[data-slot]')) return; const s = e.target.closest('[data-slot]'), q = e.target.closest('[data-b]');
    if (s && V.move) { const id = V.move; V.move = null; edit((l) => { if (!relocate(l, id, s.dataset.slot, +s.dataset.i)) A.toast('자기 안으로는 옮길 수 없어요.'); for (let i = l.length - 1; i >= 0; i--) if (!l[i].t && !l[i].k.length) l.splice(i, 1); }, false); V.sel = id; A.render(); return; }
    if (q) { if (finding) { finding(q.dataset.b); return; } V.sel = V.sel === q.dataset.b ? null : q.dataset.b; V.link = V.sel ? q.dataset.from || null : null; V.pal = false; V.move = null; A.render(); const n = el.querySelector('.left .link'); if (n) n.scrollIntoView({ block: 'nearest' }); }
  };
  if (sd && !finding) {
    sd.onclick = (e) => {
      const t = e.target.closest('button'); if (!t) { if (e.target.closest('summary')) V.pal = !e.target.closest('details').open; return; } const d = t.dataset;
      if (d.cat) { V.cat = d.cat; V.pal = true; A.render(); }
      if (d.new) { const n = fresh(S, o, d.new); edit((l) => { if (B[n.t].hat) { const loose = l.find((h) => !h.t); if (loose) { n.k = loose.k; l.splice(l.indexOf(loose), 1, n); } else l.push({ ...n, k: n.k || [] }); return; } const q = V.sel && find(l, V.sel); if (!q) { if (!l.length) l.push({ id: n.id + 'h', t: null, p: [], k: [n] }); else l[l.length - 1].k.push(n); } else { const z = q.a[q.i]; if (!q.up) z.k.unshift(n); else if (z.k && !z.k.length) z.k.push(n); else q.a.splice(q.i + 1, 0, n); } }, false); V.sel = n.id; V.pal = false; A.render(); }
      if (d.a === 'close') { V.sel = V.move = V.link = null; V.pal = false; A.render(); } if (d.a === 'move') { V.move = V.sel; V.sel = null; A.render(); }
      if (['up', 'dn', 'rm', 'copy', 'in'].includes(d.a)) { const id = V.sel; if (d.a === 'rm') V.sel = null; edit((l) => { const q = find(l, id); if (!q) return; const j = d.a === 'up' ? q.i - 1 : q.i + 1; if (d.a === 'rm') { q.a.splice(q.i, 1); if (!q.up && q.k) l.push(q.k); } else if (d.a === 'copy') { const n = JSON.parse(JSON.stringify(q.a[q.i])), re = (z) => { z.id = 'c' + Math.random().toString(36).slice(2, 8); (z.k || []).forEach(re); (z.k2 || []).forEach(re); }; re(n); q.a.splice(q.i + 1, 0, n); } else if (j >= 0 && j < q.a.length) [q.a[q.i], q.a[j]] = [q.a[j], q.a[q.i]]; }); }
    };
    sd.onchange = async (e) => {
      const t = e.target, path = t.dataset.path; if (!path) return; let word = '';
      if (t.value === '__new') { const v = t.dataset.new === 'v'; word = await A.askText(v ? '새 변수 만들기' : '새 신호 만들기', v ? '변수 이름(예: 점수)' : '신호 이름(예: 출발)', '만들기'); if (!word) { A.render(); return; } } edit((l) => { const q = find(l, V.sel).a[find(l, V.sel).i]; let holder = q, seg = path.split('.'); while (seg.length > 1) holder = holder.p[+seg.shift()]; const i = +seg[0], kind = B[holder.t].f[i]; delete q.miss;
        if (t.dataset.pick) { const v = t.value; holder.p[i] = v === '' ? (kind === 'c' ? null : 10) : fresh(S, o, v, true); } else if (kind === 'n' || kind === 'a') holder.p[i] = Number.isFinite(+t.value) && t.value !== '' ? +t.value : 0; else if (t.value === '__new') { holder.p[i] = word.slice(0, 12); const list = kind === 'v' ? 'vars' : 'sigs'; S[list] = [...new Set([...(S[list] || []), holder.p[i]])]; } else holder.p[i] = t.value.slice(0, 40); });
    };
  }
  if (sd && !finding) peek(el, '.code .sel');
  const rg = el.querySelector('[data-regen]'), bk = el.querySelector('[data-back]');
  if (rg) rg.onclick = async () => { if (await A.ask('순서도대로 다시 만들까요?', '직접 고친 블록이 사라지고 순서도대로 새로 만들어요. 되돌리기로 돌아올 수 있어요.', '다시 만들기')) A.change((q) => { q.code[o] = { k: toCode(q, o) }; V.sel = null; }); };
  if (bk) bk.onclick = async () => { if (await A.ask('순서도를 블록과 같게 고칠까요?', '지금 순서도가 블록과 똑같이 바뀌어요. 되돌리기로 돌아올 수 있어요.', '순서도 고치기')) { A.change((q) => { q.flow[o] = toFlow(q, o, q.code[o].k); q.code[o] = { k: toCode(q, o) }; V.sel = null; }); A.toast('순서도를 블록과 같게 고쳤어요.'); } };
}
/** 새 블록: 고를 것이 있는 칸은 작품에 있는 것으로 채워요 */
function fresh(S, o, t, plain) { const b = make(t); B[t].f.forEach((k, i) => { if (typeof k === 'string' && 'ohmv'.includes(k) && k.length === 1) { const l = options(k, S, o); if (l.length && !l.some((q) => q[1] === b.p[i])) b.p[i] = l[0][1]; if ((k === 'o' || k === 'h') && l.length) b.p[i] = l[0][1]; } if (b.p[i] && b.p[i].t === 'get_variable') b.p[i].p[0] = options('v', S, o)[0][1]; }); return plain ? { t: b.t, p: b.p } : b; }
function field(S, o, b, i, path) {
  const k = B[b.t].f[i], v = b.p[i], id = 'fd-' + path.replaceAll('.', '-'), sel = (l, cur, more = '', attr = '') => `<select id="${id}${attr.includes('pick') ? 't' : ''}" data-path="${path}"${attr}>${l.map(([n, w]) => `<option value="${esc(w)}"${String(cur) === String(w) ? ' selected' : ''}>${esc(n)}</option>`).join('')}${more}</select>`;
  const nest = (q) => `<div class="nest" style="--c:${COLOR[B[q.t].c]}">${B[q.t].f.map((_, j) => field(S, o, q, j, path + '.' + j)).join('')}</div>`, name = (t) => blockLine(fresh(S, o, t), S, o).replace(/<[^>]+>/g, '').replaceAll('&quot;', '"').replaceAll(' ▾', '');
  if (k === 'c') return `<label for="${id}t">무엇을 물어볼까요?</label>${sel([['참 (늘 맞음)', ''], ...CONDS.map((t) => [({ is_press_some_key: '키가 눌러져 있는가', reach_something: '~에 닿았는가', is_clicked: '마우스를 클릭했는가', boolean_basic_operator: '크기 비교하기', boolean_and_or: '그리고 / 또는', boolean_not: '~가 아니다' })[t], t])], v ? v.t : '', '', ' data-pick="1"')}${v ? nest(v) : ''}`;
  if (k === 'n') return `<div class="num2">${v && typeof v === 'object' ? '' : `<label class="sr" for="${id}">숫자</label><input id="${id}" type="number" step="any" inputmode="decimal" data-path="${path}" value="${esc(v)}">`}<label class="sr" for="${id}t">숫자 대신 넣을 값</label>${sel([['숫자', ''], ...VALUES.map((t) => [({ get_variable: '변수 값', get_canvas_input_value: '대답', calc_rand: '무작위 수', calc_basic: '계산하기', coordinate_mouse: '마우스 좌푯값', coordinate_object: '오브젝트 좌푯값' })[t], t])], v && v.t ? v.t : '', '', ' data-pick="1"')}</div>${v && v.t ? nest(v) : ''}`;
  if (k === 'a') return `<label for="${id}">각도(위 0 · 오른쪽 90 · 아래 180 · 왼쪽 270)</label><input id="${id}" type="number" inputmode="numeric" data-path="${path}" value="${esc(v)}">`;
  if (k === 's') return `<label for="${id}">말</label><input id="${id}" maxlength="40" data-path="${path}" value="${esc(v)}" autocomplete="off">`;
  return `<label class="sr" for="${id}">고르기</label>${sel(options(k, S, o), v, k === 'v' ? '<option value="__new">새 변수 만들기…</option>' : k === 'm' ? '<option value="__new">새 신호 만들기…</option>' : '', ` data-new="${k}"`)}`;
}
function blockForm(S, o, b, bug, f) { return `<div class="row"><h2>고른 블록</h2><button type="button" class="soft" data-a="close">닫기</button></div><div class="bk${B[b.t] && B[b.t].hat ? ' hat' : ''}${b.t === 'todo' || b.miss ? ' todo' : ''}" style="--c:${COLOR[B[b.t].c]}">${blockLine(b, S, o)}</div>${bug ? `<p class="warn"><b>${esc(bugText(bug)[0])}</b><br>${esc(bugText(bug)[1])}</p>` : ''}<div class="form">${B[b.t].f.map((_, i) => field(S, o, b, i, String(i))).join('')}</div><div class="acts">${f.up ? '<button type="button" data-a="up">위로</button><button type="button" data-a="dn">아래로</button><button type="button" data-a="move">옮기기</button><button type="button" data-a="copy">하나 더</button>' : ''}<button type="button" class="x" data-a="rm">지우기</button></div>`; }
