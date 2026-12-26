// ④ 실행·버그 찾기(내 게임 · 버그 고치기 문제)와 ⑤ 완성
import * as R from './run.js';
import * as P from './plan.js';
import * as Store from './store.js';
import { lint } from './lint.js';
import { walk, inner, KEYS } from './blocks.js';
import { codeHtml, esc } from './draw.js';
import { editor, bugText } from './ui-edit.js';
import { print } from './report.js';
import { MISSIONS } from '../content/bugs.js';
import { CHECKS } from '../content/ideas.js';
let box = null, tick = 0, slow = false, loud = false, busy = false, opened = '', keyfn = null;
const stage = () => { if (!box) { box = document.createElement('div'); box.className = 'tv engine'; box.innerHTML = '<div class="holder"></div><div class="veil" id="veil"></div>'; } return box; };
const veil = (h) => { const v = stage().querySelector('.veil'); v.hidden = !h; v.innerHTML = h || ''; };
export function leave() { clearInterval(tick); tick = 0; try { R.stop(); } catch { /* 아직 안 켰어요 */ } opened = ''; }
const keysOf = (S) => { const s = new Set(); const see = (b) => { if (b.t === 'is_press_some_key' || b.t === 'when_some_key_pressed') s.add(b.p[0]); }; S.objs.forEach((o) => ((S.code[o.id] || {}).k || []).forEach((h) => { see(h); walk(h.k, (b) => { see(b); inner(b, see); }); })); return [...s]; };
const ARROW = { 37: '←', 38: '↑', 39: '→', 40: '↓' };
const controls = () => `<div class="ctl"><button type="button" class="go sm" data-run>실행하기</button><button type="button" class="soft" data-stop>멈추기</button><button type="button" class="soft" data-slow aria-pressed="${slow}">천천히 ${slow ? '켜짐' : '꺼짐'}</button><button type="button" class="soft" data-loud aria-pressed="${loud}">소리 ${loud ? '켜짐' : '꺼짐'}</button></div>`;
const ANSWER = '<form id="ans" class="row" hidden><label for="an">대답 쓰기</label><input id="an" maxlength="20" autocomplete="off"><button class="go sm">확인</button></form>';
const pad = (S) => { const k = keysOf(S); return k.length ? `<div class="keys" aria-label="키보드 대신 누르는 단추">${k.map((c) => `<button type="button" data-key="${esc(c)}" class="${ARROW[c] ? 'ar a' + c : ''}">${ARROW[c] || esc((KEYS.find((q) => q[1] === c) || [c])[0])}</button>`).join('')}</div>` : ''; };
async function run(A) {
  if (busy) return; busy = true; clearInterval(tick); veil('<p>엔트리를 준비하고 있어요…</p>');
  try { await R.open(stage().querySelector('.holder'), A.W, { slow, mute: !loud, onStep: (i, n) => veil(`<p>엔트리를 준비하고 있어요… ${Math.round((i / n) * 100)}%</p>`) }); veil(''); R.go(); opened = 'on'; if (!A.M && !A.S.ran) { A.S.ran = true; A.touch(); } tick = setInterval(() => live(A), 120); }
  catch (e) { veil(`<p>${esc(e.message || '실행하지 못했어요')}</p>`); } finally { busy = false; }
}
function live(A) {
  const on = R.active(), w = R.watch(); document.querySelectorAll('#page .bk[data-b]').forEach((b) => b.classList.toggle('live', on.has(b.dataset.b)));
  const t = document.querySelector('#watch'); if (t && w) t.innerHTML = `${w.vars.length ? `<p class="vars">${w.vars.map((v) => `<span>${esc(v.name)} <b>${esc(v.value)}</b></span>`).join('')}</p>` : ''}<table><tr><th>오브젝트</th><th>x</th><th>y</th><th>방향</th><th>복제본</th></tr>${w.objs.map((o) => `<tr><td>${esc(o.name)}${o.on ? '' : ' (숨음)'}</td><td>${o.x}</td><td>${o.y}</td><td>${o.dir}°</td><td>${o.clones}</td></tr>`).join('')}</table>`;
  const q = document.querySelector('#ans'); if (q && q.hidden === R.asking()) { q.hidden = !q.hidden; q.firstElementChild.nextElementSibling.value = ''; }
  if (A.M && w) A.M.clones = Math.max(A.M.clones || 0, ...w.objs.map((o) => o.clones));
}
function wire(A, el) {
  el.querySelector('#tv').replaceWith(stage()); if (!opened) veil('<button type="button" class="bigplay" data-run aria-label="실행하기"></button>');
  const down = (k, v) => R.press(+k, v); el.querySelectorAll('[data-key]').forEach((b) => { b.onpointerdown = (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); b.classList.add('on'); down(b.dataset.key, true); }; b.onpointerup = b.onpointercancel = () => { b.classList.remove('on'); down(b.dataset.key, false); }; b.oncontextmenu = (e) => e.preventDefault(); });
  const q = el.querySelector('#ans'); if (q) q.onsubmit = (e) => { e.preventDefault(); const v = q.querySelector('input').value.trim(); if (v) R.reply(v); };
  if (!keyfn) { keyfn = (e) => { if (R.state() === 'run' && /^(Arrow|Space| )/.test(e.key === ' ' ? 'Space' : e.key) && !e.target.closest?.('input,textarea,select,dialog')) e.preventDefault(); }; addEventListener('keydown', keyfn, { passive: false }); }
}
const common = async (A, d) => { if ('run' in d) { await run(A); return true; } if ('stop' in d) { clearInterval(tick); tick = 0; R.stop(); opened = ''; veil('<button type="button" class="bigplay" data-run aria-label="실행하기"></button>'); document.querySelectorAll('.bk.live').forEach((b) => b.classList.remove('live')); return true; } if ('slow' in d) { slow = !slow; A.render(); if (R.state() === 'run') await run(A); return true; } if ('loud' in d) { loud = !loud; R.sound(loud); A.render(); return true; } return false; };

export function render(A, el) {
  el.oninput = el.onchange = el.onfocusin = null; if (A.M) return renderMission(A, el);
  const S = A.S, tab = A.view.tab || 'mine', bugs = lint(S), head = `<div class="seg tabs2" role="group" aria-label="무엇을 할까요?"><button type="button" data-tab="mine" aria-pressed="${tab === 'mine'}">${A.mine ? '예시 게임' : '내 게임'} 실행하기</button><button type="button" data-tab="bugs" aria-pressed="${tab === 'bugs'}">버그 고치기 문제 <b>${S.bugs.length}/${MISSIONS.length}</b></button></div>`;
  if (tab === 'bugs') {
    el.innerHTML = `${head}<div class="mlist">${MISSIONS.map((m, i) => `<button type="button" class="card" data-m="${m.id}"><img data-pic="${esc(m.objs[m.objs.length - 1].pic)}" alt="" width="84" height="84"><span><small>문제 ${i + 1}</small><b>${esc(m.name)}</b><span>${esc(m.want)}</span></span>${S.bugs.includes(m.id) ? '<i>고쳤어요</i>' : ''}</button>`).join('')}</div>`;
    el.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.tab) { A.view.tab = b.dataset.tab; leave(); A.render(); } if (b.dataset.m) open(A, b.dataset.m); }; return;
  }
  const has = S.objs.some((o) => ((S.code[o.id] || {}).k || []).length), o = A.oid;
  el.innerHTML = `${head}<div class="desk run"><section><div id="tv"></div>${ANSWER}${controls()}${pad(S)}<div class="card"><h2>지금 값</h2><div id="watch"><p class="tip">실행하면 자리와 변수가 여기에 보여요.</p></div></div></section>
  <section class="rs">${has ? '' : '<div class="card note"><p>아직 블록이 없어요. 순서도를 먼저 그려 보세요.</p><button type="button" class="soft" data-go="flow">순서도 그리러 가기</button></div>'}<div class="card det"><h2>버그 탐정</h2>${bugs.length ? `<p class="tip">이상한 곳 ${bugs.length}군데를 찾았어요.</p><ul>${bugs.map((l, i) => { const [t, x] = bugText(l), q = S.objs.find((z) => z.id === l.oid); return `<li><img data-pic="${esc(q.pic)}" alt="" width="40" height="40"><div><b>${esc(t)}</b><span>${esc(x)}</span></div><button type="button" class="soft" data-fix="${i}">고치러 가기</button></li>`; }).join('')}</ul>` : `<p>${has ? '눈에 띄는 버그가 없어요. 바란 대로 움직이는지 직접 해 보며 확인해요.' : '블록이 생기면 이상한 곳을 찾아 줘요.'}</p>`}</div>
  <div class="card"><h2>실행되는 블록</h2><p class="tip">지금 움직이는 블록이 노랗게 빛나요. 「천천히」를 켜면 잘 보여요.</p>${A.chips()}<div class="scroll short" data-keep="rc${o}">${codeHtml((S.code[o] || { k: [] }).k, S, o)}</div></div>
  <div class="card"><h2>디버깅 기록</h2>${S.log.map((l, i) => `<div class="log"><p><b>바란 것</b> ${esc(l.want)}</p><p><b>실제로</b> ${esc(l.got)}</p><p><b>고친 곳</b> ${esc(l.fix)}</p><button type="button" class="x" data-dl="${i}">지우기</button></div>`).join('')}<div class="form"><label for="lw">바란 것</label><input id="lw" maxlength="120" placeholder="예: 상어에 닿으면 체력이 줄어야 해요" autocomplete="off"><label for="lg">실제로 일어난 것</label><input id="lg" maxlength="120" placeholder="예: 닿아도 그대로예요" autocomplete="off"><label for="lf">고친 곳</label><input id="lf" maxlength="120" placeholder="예: 「만일」을 반복 안으로 옮겼어요" autocomplete="off"><button type="button" class="soft" data-log>기록 남기기</button></div></div></section></div><div class="next"><button type="button" class="go" data-go="done">완성하러 가기</button></div>`;
  wire(A, el);
  el.onclick = async (e) => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (await common(A, d)) return;
    if (d.tab) { leave(); A.view.tab = d.tab; A.render(); }
    if (d.fix) { const l = bugs[+d.fix]; A.oid = l.oid; A.go('code'); A.view.sel = l.id; A.render(); }
    if ('log' in d) { const v = (i) => el.querySelector(i).value.trim(); if (!v('#lw') || !v('#lg')) { A.toast('바란 것과 실제로 일어난 것을 써 주세요.'); return; } const l = { want: v('#lw'), got: v('#lg'), fix: v('#lf') }; A.change((q) => { q.log.push(l); }); }
    if (d.dl) A.change((q) => { q.log.splice(+d.dl, 1); });
  };
}

// ---------- 버그 고치기 문제 ----------
function open(A, id) { leave(); const m = MISSIONS.find((q) => q.id === id), { S, at } = P.mission(m); A.view = { tab: 'bugs' }; A.M = { m, S, at, oid: m.objs.find((o) => o.code.some((c) => JSON.stringify(c).includes('"#'))).id, phase: 0, tried: false, hint: false }; A.render(); scrollTo(0, 0); }
function renderMission(A, el) {
  const M = A.M, m = M.m, n = MISSIONS.indexOf(m), ph = M.phase;
  const step = [`<h2>1. 무슨 일이 일어나나요?</h2><p>실행해서 살펴보고 골라요.</p><div class="opts">${m.got.map((g, i) => `<button type="button" data-got="${i}"${M.tried ? '' : ' disabled'}>${esc(g)}</button>`).join('')}</div>${M.tried ? '' : '<p class="tip">먼저 「실행하기」를 눌러요.</p>'}`, '<h2>2. 어느 블록 때문일까요?</h2><p>이상한 블록을 눌러요.</p>', '<h2>3. 고쳐서 다시 실행해요</h2><p>블록을 바꾸거나 옮긴 뒤 「실행하기」를 누르면 확인해 줘요.</p>', `<h2>고쳤어요!</h2><p>${esc(m.want)}</p><p class="tip">찾은 버그: ${esc(bugText({ kind: m.kind, v: '' })[0].replace('「」', '').trim())}</p>`][ph];
  el.innerHTML = `<div class="desk run"><section><div class="card want1"><small>문제 ${n + 1}</small><h2>${esc(m.name)}</h2><p><b>바란 것</b> ${esc(m.want)}</p></div><div id="tv"></div>${controls()}${pad(M.S)}<div class="card"><div id="watch"><p class="tip">실행하면 자리와 변수가 여기에 보여요.</p></div></div></section><section class="rs"><div class="card quest">${step}<p class="hint" role="status">${M.hint ? esc(m.hint) : ''}</p><div class="acts">${ph === 3 ? (n < MISSIONS.length - 1 ? '<button type="button" class="go sm" data-nx>다음 문제</button>' : '') : '<button type="button" data-hint>도움말 보기</button>'}${ph === 2 ? '<button type="button" data-again>처음 블록으로</button>' : ''}<button type="button" data-list>문제 고르기</button></div></div>${m.objs.length > 1 ? A.chips() : ''}<div class="twoe${ph === 2 ? ' ed' : ''}"><div class="card board code" id="codebox"></div>${ph === 2 ? '<aside class="card side" id="side"></aside>' : ''}</div></section></div>`;
  wire(A, el);
  editor(A, el, ph === 2 ? { title: '블록' } : { title: '블록', find: (id) => { if (ph !== 1) { A.toast(ph === 0 ? '먼저 무슨 일이 일어나는지 골라요.' : '문제를 다 풀었어요!'); return; } if (M.at.includes(id)) { M.phase = 2; A.view.sel = id; A.toast('찾았어요! 이제 고쳐 봐요.'); A.render(); } else { M.miss = (M.miss || 0) + 1; if (M.miss > 1) M.hint = true; A.toast('그 블록은 괜찮아요. 다른 곳을 살펴봐요.'); A.render(); } } });
  el.onclick = async (e) => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if ('run' in d) { M.tried = true; await run(A); if (A.M !== M) return; if (M.phase === 0) A.render(); if (M.phase === 2) { const ok = P.solved(m, M.S); setTimeout(() => { if (A.M !== M || M.phase !== 2) return; if (ok) { M.phase = 3; if (!A.S.bugs.includes(m.id)) { const me = A.mine || A.S; if (me.bugs !== A.S.bugs) A.S.bugs.push(m.id); me.bugs.push(m.id); me.at = Date.now(); Store.saveLocal(me); } A.render(); party(A); } else { M.bad = (M.bad || 0) + 1; if (M.bad > 1) M.hint = true; A.toast('아직이에요. 바란 것과 견주어 보고 다시 고쳐 봐요.'); A.render(); } }, 1600); } return; }
    if (await common(A, d)) return;
    if (d.got) { if (+d.got === m.a) { M.phase = 1; A.toast('잘 봤어요!'); } else A.toast('다시 한번 살펴봐요.'); A.render(); }
    if ('hint' in d) { M.hint = true; A.render(); } if ('again' in d) { const f = P.mission(m); A.snap(); M.S = f.S; M.at = f.at; A.view.sel = null; A.render(); } if ('list' in d) { leave(); A.M = null; A.view = { tab: 'bugs' }; A.render(); } if ('nx' in d) open(A, MISSIONS[n + 1].id);
  };
}
/** 색종이 */
export function party(A) {
  if (A.calm) return; const c = document.createElement('canvas'); c.className = 'party'; document.body.append(c); const W = (c.width = innerWidth), H = (c.height = innerHeight), g = c.getContext('2d'), C = ['#FFD23F', '#E5432F', '#6DB05A', '#26907F', '#F28C28', '#F59BB3'], p = Array.from({ length: 130 }, (_, i) => ({ x: W * (i % 2 ? 0.1 : 0.9), y: H * 0.75, vx: (i % 2 ? 1 : -1) * (2 + Math.random() * 11), vy: -9 - Math.random() * 13, r: Math.random() * 6, s: 7 + Math.random() * 9, c: C[i % 6] })); let n = 0;
  const f = () => { g.clearRect(0, 0, W, H); p.forEach((q) => { q.x += q.vx; q.y += q.vy; q.vy += 0.32; q.vx *= 0.985; q.r += 0.14; g.save(); g.translate(q.x, q.y); g.rotate(q.r); g.fillStyle = q.c; g.fillRect(-q.s / 2, -q.s / 4, q.s, (q.s / 2) * Math.abs(Math.cos(q.r * 1.7)) + 2); g.restore(); }); if (++n < 150) requestAnimationFrame(f); else c.remove(); }; f();
}

// ---------- ⑤ 완성 ----------
export function renderDone(A, el) {
  el.oninput = el.onchange = el.onfocusin = null; const S = A.S, miss = P.missing(S), bugs = lint(S).length, me = Store.me(), ck = [[!miss.length, '기획서를 다 썼어요', 'plan', miss.join(', ')], [S.objs.some((o) => (S.flow[o.id] || []).length), '순서도를 그렸어요', 'flow', ''], [!bugs, '버그 탐정이 찾은 곳을 고쳤어요', 'run', `${bugs}군데`], [!!S.ran, '실행해 봤어요', 'run', '']];
  el.innerHTML = `<div class="done"><section class="card"><h2>다 됐는지 살펴봐요</h2><ul class="ck">${ck.map(([ok, t, g, w]) => `<li class="${ok ? 'ok' : ''}"><span>${ok ? '✓' : ''}</span><p>${t}${!ok && w ? `<small>${esc(w)}</small>` : ''}</p>${ok ? '' : `<button type="button" class="soft" data-go="${g}">하러 가기</button>`}</li>`).join('')}</ul><h3>사용할 코딩 기능</h3><ul class="ck">${CHECKS.filter((c) => S.checks.includes(c.id)).map((c) => { const u = P.used(S, c); return `<li class="${u ? 'ok' : ''}"><span>${u ? '✓' : ''}</span><p>${esc(c.name)}</p></li>`; }).join('') || '<li><p>기획서에서 고르지 않았어요.</p></li>'}</ul></section>
  <section class="card"><h2>엔트리에서 완성해요</h2><ol class="how"><li>아래에서 <b>엔트리 파일</b>을 받아요.</li><li>엔트리 사이트에 로그인하고 <b>작품 만들기</b>로 가요.</li><li>위쪽 <b>파일 → 오프라인 작품 불러오기</b>로 받은 파일을 열어요.</li><li>그림·소리·장면을 더 꾸미고 저장한 뒤 공유해요.</li><li>공유한 작품 주소를 아래에 붙여 넣고 선생님께 내요.</li></ol><div class="row wrap"><button type="button" class="go sm" data-ent>엔트리 파일 받기</button><a class="soft" href="https://playentry.org/ws/new" target="_blank" rel="noopener noreferrer">엔트리 만들기 열기</a></div><div class="form hand"><label for="lk">내 엔트리 작품 주소</label><input id="lk" type="url" inputmode="url" maxlength="300" placeholder="https://playentry.org/project/…" value="${esc(S.link)}" autocomplete="off"><p class="warn" id="lw" role="status"></p><button type="button" class="go sm" data-send>${me ? '선생님께 내기' : '로그인하고 내기'}</button><p class="tip" id="ls" role="status"></p></div></section>
  <section class="card"><h2>기획 노트 뽑기</h2><p>기획서와 순서도, 블록을 종이나 PDF로 뽑아요.</p><button type="button" class="soft" data-pdf>인쇄·PDF로 뽑기</button></section></div>`;
  if (me) Store.gameState().then((s) => { const t = el.querySelector('#ls'); if (t && s) t.textContent = { wait: '선생님이 보고 계세요.', ok: '선생님이 통과시켰어요!', back: '선생님이 돌려보냈어요' + (s.msg ? ': ' + s.msg : '.') }[s.state] || ''; }).catch(() => {});
  el.onclick = async (e) => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if ('pdf' in d) { b.disabled = true; await print(S, me ? me.loginId : ''); b.disabled = false; }
    if ('ent' in d) { b.disabled = true; b.textContent = '만드는 중…'; try { const f = await R.entFile(S), a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = `${(S.title || '내 게임').replace(/[\\/:*?"<>|]/g, '')}.ent`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); } catch (x) { A.toast(x.message || '파일을 만들지 못했어요.'); } b.disabled = false; b.textContent = '엔트리 파일 받기'; }
    if ('send' in d) { const v = el.querySelector('#lk').value.trim(), w = el.querySelector('#lw'); if (!/^https:\/\/(www\.)?playentry\.org\/[\w/?=&%.-]+$/.test(v)) { w.textContent = 'https://playentry.org/ 로 시작하는 작품 주소를 붙여 넣어 주세요.'; el.querySelector('#lk').focus(); return; } w.textContent = ''; S.link = v; A.touch(); if (!me) { const r = await Store.login(); if (!r || r.cancel || r.guest) return; } b.disabled = true; b.textContent = '내는 중…'; try { await Store.sendGame(S); party(A); A.toast('선생님께 냈어요!'); A.cloud(true); } catch (x) { w.textContent = x.message; } A.render(); }
  };
}
