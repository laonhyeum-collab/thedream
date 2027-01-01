// 화면 잇기: 처음 화면 · 다섯 단계 책갈피 · 저장 · 되돌리기. 각 단계는 ui-plan / ui-edit / ui-run 에 있어요
import * as P from './plan.js';
import * as Store from './store.js';
import { refreshAll } from './flow.js';
import { lint } from './lint.js';
import { esc } from './draw.js';
import { report } from './report.js';
import * as Plan from './ui-plan.js';
import * as Edit from './ui-edit.js';
import * as Run from './ui-run.js';
const $ = (s, r = document) => r.querySelector(s);
const STEPS = [['plan', '기획'], ['flow', '순서도'], ['code', '블록'], ['run', '실행·버그'], ['done', '완성']];
let SC = null, hist = [], tLocal = 0, dirty = false, cloudAt = 0, saving = null, ready = false;
export const A = {
  S: P.blank(), step: 'plan', oid: 'o1', view: {}, M: null, mine: null, esc,   // mine: 예시를 구경하는 동안 맡아 둔 내 게임
  get W() { return this.M ? this.M.S : this.S; },
  get w() { return this.M ? this.M.oid : this.oid; },
  setO(id) { if (this.M) this.M.oid = id; else this.oid = id; this.view.sel = null; this.view.ins = null; this.view.move = null; this.view.link = null; },
  snap() { hist.push([this.M ? this.M.m.id : '', JSON.stringify(this.W), this.w]); if (hist.length > 40) hist.shift(); $('#undo').disabled = false; },
  /** 바꾸기: 되돌릴 수 있게 남기고, 저장하고, 다시 그려요 */
  change(fn, draw = true) { this.snap(); fn(this.W); this.touch(); if (draw) this.render(); },
  touch() { if (this.M || this.mine) return; this.S.at = Date.now(); dirty = true; $('#saved').textContent = ''; clearTimeout(tLocal); tLocal = setTimeout(() => { if (!Store.saveLocal(this.S)) toast('저장할 자리가 부족해요. 쓰지 않는 그림을 지워 주세요.'); else if (!Store.me()) $('#saved').textContent = '이 기기에 저장됨'; }, 500); if (Date.now() - cloudAt > 60000) this.cloud(); },
  async cloud(loud = false) {
    if (!Store.me() || saving || !ready || this.mine) return saving; if (!dirty && !loud) return; dirty = false; cloudAt = Date.now(); $('#saved').textContent = '저장하는 중…';
    saving = (async () => { try { const S = this.S; await Store.saveCloud(S, await report(S, { who: Store.me().loginId, data: Store.packed(S) })); $('#saved').textContent = '내 계정에 저장됨'; if (loud) toast('내 계정에 저장했어요. 다른 기기에서도 이어서 할 수 있어요.'); } catch (e) { dirty = true; $('#saved').textContent = '계정에 저장하지 못했어요'; if (loud) toast(e.message); } finally { saving = null; } })(); return saving;
  },
  /** 지금 게임을 「내 게임」에 남겨요 */
  stash() { clearTimeout(tLocal); return Store.saveLocal(this.S); },
  room() { if (Store.works().filter((w) => w.id !== this.S.id).length < Store.MAX - (Store.empty(this.S) ? 0 : 1)) return true; toast(`내 게임은 ${Store.MAX}개까지 둘 수 있어요. 「내 게임 열기」에서 쓰지 않는 것을 지워 주세요.`); return false; },
  go(step) { if (this.step === 'run' && step !== 'run') Run.leave(this); this.M = null; this.view = {}; this.step = step; refreshAll(this.S); this.render(); scrollTo(0, 0); this.cloud(); },
  /** 예시 구경 시작·끝. 구경하는 동안에는 저장하지 않아요 */
  look(S) { this.mine = this.mine || this.S; hist = []; S.bugs = this.mine.bugs; this.S = S; this.oid = 'o1'; document.body.classList.add('demo'); },
  back(keep) { if (!this.mine) return; if (!keep) this.S = this.mine; this.mine = null; hist = []; this.oid = (this.S.objs.find((o) => o.r !== '배경') || this.S.objs[0]).id; document.body.classList.remove('demo'); if (keep) this.touch(); },
  render() {
    const S = this.S, n = S.title.trim(), done = [!P.missing(S).length, S.objs.some((o) => (S.flow[o.id] || []).some((t) => t.k.length)), S.objs.some((o) => ((S.code[o.id] || {}).k || []).some((h) => h.k.length)) && !lint(S).some((l) => l.kind === 'todo'), !!S.ran, !!S.link];
    $('#name').textContent = this.M ? '버그 고치기 문제' : n || '새 게임'; $('#undo').disabled = !hist.length;
    $('#tabs').innerHTML = STEPS.map(([k, t], i) => `<button type="button" data-step="${k}" class="t${i}"${k === this.step ? ' aria-current="step"' : ''}><b>${i + 1}</b><span>${t}</span>${done[i] ? '<i aria-label="했어요">✓</i>' : ''}</button>`).join('');
    const page = $('#page'), y = scrollY; page.onclick = page.oninput = page.onchange = page.onfocusin = null; const keep = [...page.querySelectorAll('[data-keep]')].map((e) => [e.dataset.keep, e.scrollTop, e.scrollLeft]); page.dataset.step = this.step;
    ({ plan: Plan.render, flow: Edit.renderFlow, code: Edit.renderCode, run: Run.render, done: Run.renderDone })[this.step](this, page);
    keep.forEach(([k, a, b]) => { const e = page.querySelector(`[data-keep="${k}"]`); if (e) { e.scrollTop = a; e.scrollLeft = b; } }); scrollTo(0, y);
  },
  toast, ask, askText, dialog, close: () => $('#dlg').close(),
  /** 오브젝트 고르기 줄 */
  chips(S = this.W, cur = this.w) { return `<div class="objs" role="group" aria-label="오브젝트 고르기">${S.objs.filter((o) => o.r !== '배경').map((o) => `<button type="button" data-o="${esc(o.id)}" aria-pressed="${o.id === cur}"><img data-pic="${esc(o.pic)}" alt="" width="40" height="40"><span>${esc(o.n || o.r)}</span></button>`).join('')}</div>`; },
};
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(t.x); t.x = setTimeout(() => t.classList.remove('on'), 3600); }
function dialog(html, onClick) { const d = $('#dlg'); d.innerHTML = html; d.onclick = (e) => { const b = e.target.closest('button'); if (b && 'close' in b.dataset) { d.close(); return; } if (onClick) onClick(e, b); }; if (!d.open) d.showModal(); return d; }
function ask(h, p, yes, no = '그만두기') { return new Promise((ok) => { const d = dialog(`<h2 id="dlg-h">${esc(h)}</h2><p>${esc(p)}</p><div class="row end"><button type="button" class="soft" data-n>${esc(no)}</button><button type="button" class="go sm" data-y>${esc(yes)}</button></div>`, (e, b) => { if (!b) return; ok('y' in b.dataset); d.onclose = null; d.close(); }); d.onclose = () => { d.onclose = null; ok(false); }; }); }
/** 낱말 하나 받기 */
function askText(h, label, yes) { return new Promise((ok) => { const d = dialog(`<h2 id="dlg-h">${esc(h)}</h2><div class="form"><label for="wd">${esc(label)}</label><input id="wd" maxlength="12" autocomplete="off" spellcheck="false"></div><div class="row end"><button type="button" class="soft" data-n>그만두기</button><button type="button" class="go sm" data-y>${esc(yes)}</button></div>`, (e, b) => { if (b) end('y' in b.dataset); }), i = d.querySelector('#wd'), end = (y) => { const v = y ? i.value.trim() : ''; d.onclose = null; d.close(); ok(v); }; d.onclose = () => { d.onclose = null; ok(''); }; i.onkeydown = (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); end(true); } }; i.focus(); }); }
// 그림은 그린 다음에 채워요
import { picUrl } from './pics.js';
new MutationObserver(() => paintPics()).observe(document.body, { childList: true, subtree: true });
function paintPics() { document.querySelectorAll('img[data-pic]').forEach(async (i) => { const p = i.dataset.pic; i.removeAttribute('data-pic'); i.dataset.p = p; const u = await picUrl(p || '', A.W); if (i.dataset.p !== p) return; if (u) i.src = u; else i.classList.add('none'); }); }

function show(work) { $('#start').hidden = work; $('#work').hidden = !work; document.body.classList.toggle('working', work); if (SC) work ? SC.stop() : SC.start(); if (!work) { Run.leave(A); who(); } }
function who() { const m = Store.me(), w = $('#who'); w.replaceChildren(); const b = document.createElement('button'); b.type = 'button'; b.className = 'link'; if (m) { w.append(`${m.loginId} 아이디로 하고 있어요 `); b.textContent = '로그아웃'; b.onclick = async () => { await A.cloud(); await window.bbFlush?.(); Store.logout(); A.S = P.blank(); ready = false; hist = []; who(); open(); }; } else { w.append('로그인하면 다른 기기에서도 이어서 해요 '); b.textContent = '로그인하기'; b.onclick = async () => { const r = await Store.login(); if (r && !r.cancel && !r.guest) { ready = false; who(); await open(); } }; } w.append(b); }
/** 내 게임들 준비: 이 기기의 목록에 계정에 있는 것을 합쳐요. 지난 게임을 저절로 열지는 않아요 */
async function open() {
  if (!ready) {
    await Store.enter(); Store.works();
    if (Store.me()) { $('#go').disabled = true; try { const c = await Store.loadCloud(); if (c) { take(c.S); if (c.msg) toast('선생님 말씀: ' + c.msg); } ready = true; } catch (e) { toast(e.message); } finally { $('#go').disabled = false; } } else ready = true;
  }
  if (Store.empty(A.S)) A.S.bugs = [...Store.bugs()]; shelfBtn();
}
function take(S) { if (Store.empty(S) || P.untouched(S) || Store.removed(S)) { if (S.bugs.length) Store.saveLocal({ ...P.blank(), bugs: S.bugs }); return; } const l = Store.works().find((w) => w.id === S.id); if (!l || S.at > l.at) Store.saveLocal(S); }
function shelfBtn() { const n = Store.works().length, b = $('#mine'); b.hidden = !n; b.textContent = `내 게임 열기 (${n})`; }
function load(S) { hist = []; A.S = S; A.S.bugs = [...Store.bugs()]; A.M = null; A.oid = (S.objs.find((o) => o.r !== '배경') || S.objs[0]).id; }
const day = (t) => (t ? new Date(t).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' }) : '');
function shelf() {
  const l = Store.works(); if (!l.length) { $('#dlg').close(); shelfBtn(); return; }
  dialog(`<div class="row"><h2 id="dlg-h">내 게임</h2><button type="button" class="soft" data-close>닫기</button></div><p class="tip">${Store.me() ? '내 계정에 저장된 내 게임이에요. 어느 기기에서 로그인해도 나와요.' : '이 기기에서 만든 게임이에요. 다른 친구의 게임이 있을 수도 있으니 이름을 잘 보고 열어요.'}</p><div class="shelf">${l.map((S, i) => { const o = S.objs.find((q) => q.pic && q.r !== '배경') || {}; return `<div><button type="button" data-load="${i}"><i></i><span><b>${esc(S.title || '이름 없는 게임')}</b>${esc(day(S.at))}</span></button><button type="button" class="x" data-rm="${i}" aria-label="${esc(S.title || '이름 없는 게임')} 지우기">지우기</button></div>`; }).join('')}</div>`, async (e, b) => {
    if (!b) return; const d = b.dataset;
    if (d.load) { load(l[+d.load]); $('#dlg').close(); show(true); A.go('plan'); }
    if (d.rm) { const S = l[+d.rm]; if (await ask('이 게임을 지울까요?', `「${S.title || '이름 없는 게임'}」을 지우면 되돌릴 수 없어요.`, '지우기')) { Store.remove(S); if (A.S.id === S.id) A.S = P.blank(); } shelf(); }
  });
  document.querySelectorAll('.shelf i').forEach(async (i, n) => { const o = l[n].objs.find((q) => q.pic && q.r !== '배경'), u = o && await picUrl(o.pic, l[n]); if (u) i.style.backgroundImage = `url("${u}")`; });
}
$('#go').onclick = async () => { await open(); A.S = P.blank(); if (!A.room()) { shelf(); return; } load(A.S); Plan.reset(); show(true); A.go('plan'); };
$('#mine').onclick = async () => { await open(); shelf(); };
$('#ex').onclick = async () => { await open(); A.look(P.sample()); show(true); A.go('run'); const b = $('#page .bigplay'); if (b) b.click(); };
$('#demo').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if ('mine' in b.dataset) { if (!A.room()) return; A.back(true); A.go('plan'); toast('이제 내 게임이에요. 마음대로 바꿔 봐요.'); } else { A.back(); show(false); scrollTo(0, 0); } };
$('#bugs').onclick = async () => { await open(); show(true); A.go('run'); A.view.tab = 'bugs'; A.render(); };
$('#home').onclick = () => { A.cloud(); A.M = null; if (!A.mine) A.stash(); A.back(); show(false); shelfBtn(); scrollTo(0, 0); };
$('#undo').onclick = () => { while (hist.length) { const [m, j, o] = hist.pop(); if (m !== (A.M ? A.M.m.id : '')) continue; if (A.M) { A.M.S = JSON.parse(j); A.M.oid = o; } else { A.S = JSON.parse(j); A.oid = o; A.touch(); } A.view.sel = A.view.ins = A.view.move = null; A.render(); toast('한 번 되돌렸어요'); return; } A.render(); };
$('#save').onclick = async () => {
  Store.saveLocal(A.S);
  if (!Store.me()) {
    const r = await Store.login(); if (!r || r.cancel || r.guest) { toast('이 기기에 저장했어요'); return; } const S = A.S; ready = false; who(); await open(); if (!ready) return;
    const same = Store.works().find((w) => w.id === S.id); if (same && same.title !== S.title) S.id = P.blank().id;   // 계정에 있던 다른 게임을 덮지 않게
    if (!Store.saveLocal(S)) toast('저장할 자리가 부족해요.');
  }
  dirty = true; await A.cloud(true);
};
$('#tabs').onclick = (e) => { const b = e.target.closest('[data-step]'); if (b) A.go(b.dataset.step); };
$('#page').addEventListener('click', (e) => { const b = e.target.closest('[data-o]'); if (b) { A.setO(b.dataset.o); A.render(); } const g = e.target.closest('[data-go]'); if (g) A.go(g.dataset.go); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (!$('#work').hidden) Store.saveLocal(A.mine || A.S); A.cloud(); if (SC) SC.stop(); } else if (SC && $('#work').hidden) SC.start(); });
let calm = matchMedia('(prefers-reduced-motion: reduce)').matches || localStorage.getItem('egs.calm') === '1';
const setCalm = () => { $('#calm').textContent = calm ? '편안한 화면 켜짐' : '편안한 화면 꺼짐'; $('#calm').setAttribute('aria-pressed', calm); document.body.classList.toggle('calm', calm); A.calm = calm; if (SC) SC.calm(calm); };
$('#calm').onclick = () => { calm = !calm; try { localStorage.setItem('egs.calm', calm ? '1' : '0'); } catch { /* 이번만 */ } setCalm(); };
who(); setCalm(); open();
(async () => { try { await document.fonts.load('40px Jua', '나만의 게임'); } catch { /* 다른 글꼴 */ } try { SC = (await import('./scene.js')).scene($('#stage')); } catch { SC = null; } setCalm(); if (SC && $('#work').hidden) SC.start(); if (!SC) $('#start').classList.add('flat'); })();
globalThis.__egs = A;   // 시험할 때만 봐요
