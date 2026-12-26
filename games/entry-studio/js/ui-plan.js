// ① 기획: 「게임 섞기」(주제 × 놀이 방식, 바로 움직이는 미리보기)와 활동지 여섯 칸, 오브젝트 그림 고르기·그리기·넣기
import { THEMES, STYLES, CHECKS, ROLES, FEATS } from '../content/ideas.js';
import { GROUPS } from '../content/ways.js';
import * as P from './plan.js';
import { refreshAll } from './flow.js';
import { NAMES, KIDS, BACKS } from './art.js';
import { picUrl } from './pics.js';
import { Preview } from './preview.js';
import { Paint } from './paint.js';
import { processPicture } from '../../../myappmaker/shared/picture.js';
let mix = null, PV = null;
const pick = (l) => l[Math.floor(Math.random() * l.length)];
const used = (A) => A.S.title || A.S.story || Object.values(A.S.flow).some((f) => f.length);

export function render(A, el) {
  if (!('mix' in A.view)) A.view.mix = !used(A) && !A.S.own;
  if (PV) PV.stop(); clearInterval(turn);
  if (A.view.mix) renderMix(A, el); else renderSheet(A, el);
}

// ---------- 게임 섞기 ----------
let turn = 0;
const fresh = () => ({ t: '', y: '', who: {}, g: '', wish: '', res: null });
export const reset = () => { mix = fresh(); };
function renderMix(A, el) {
  const e = A.esc; if (!mix) mix = fresh(); clearInterval(turn);
  el.innerHTML = `<section class="mixer"><div class="card wish"><label for="like">어떤 게임을 만들고 싶어요?</label><div class="row"><input id="like" maxlength="60" value="${e(mix.wish)}" placeholder="예: 고양이가 물고기를 잡는 낚시 게임" autocomplete="off"><button type="button" class="go sm" data-find>찾기</button></div><div id="found" role="status"></div></div>
  <div class="show"><div class="tv"><canvas width="960" height="540" aria-label="고른 게임 미리보기"></canvas><p class="cap" id="cap"></p><button type="button" class="go sm quick" data-use hidden>시작하기</button></div><div class="card" id="mx"></div></div>
  <div class="choose"><h2>무엇이 나오는 게임?</h2><div class="tiles" id="ts">${THEMES.map((t) => `<button type="button" data-t="${t.id}"><img data-pic="${e(t.h[1])}" alt="" width="54" height="54"><span>${e(t.name)}</span></button>`).join('')}</div>
  <h2>어떻게 노는 게임?</h2><p class="tip">${STYLES.length}가지가 있어요. 누르면 어떻게 노는지 바로 보여요.</p><div class="gtabs" role="group" aria-label="놀이 방식 묶음">${['', ...GROUPS.map(([n]) => n)].map((n) => `<button type="button" data-g="${e(n)}">${n || '모두'}</button>`).join('')}</div>
  <div id="ys">${GROUPS.map(([n, l]) => `<section data-in="${e(n)}"><h3>${e(n)}</h3><div class="ways">${l.map(P.styleOf).map((y) => `<button type="button" data-y="${y.id}"><b>${e(y.name)}</b><span>${e(y.learn)}</span></button>`).join('')}</div></section>`).join('')}</div></div></section>`;
  PV = new Preview(el.querySelector('canvas')); PV.calm = A.calm; const $ = (s) => el.querySelector(s);
  // 아직 안 고른 것은 하나씩 돌려 가며 보여 줘요(고른 것으로 치지 않아요)
  const demo = () => { const t = mix.t || pick(THEMES).id, y = mix.y || pick(STYLES).id; $('#cap').textContent = P.idea(t, y, mix.who).title; $('#cap').hidden = !!(mix.t && mix.y); PV.set(t, y, mix.who).then(() => PV.start()); };
  const paint = () => {
    clearInterval(turn); const both = mix.t && mix.y; el.querySelectorAll('[data-t]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.t === mix.t)); el.querySelectorAll('[data-y]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.y === mix.y)); el.querySelectorAll('[data-g]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.g === mix.g)); el.querySelectorAll('[data-in]').forEach((s) => { s.hidden = !!mix.g && s.dataset.in !== mix.g; });
    const R = mix.res; $('#found').innerHTML = R ? `<p>${e(R.note)}</p>${R.ways.length ? `<div class="hits">${R.ways.map((y) => `<button type="button" data-hit="${y}" aria-pressed="${mix.y === y}"><b>${e(P.styleOf(y).name)}</b><span>${e(P.idea(mix.t || R.tid || 'space', y, mix.who).say)}</span></button>`).join('')}</div>` : ''}` : '';
    $('.quick').hidden = !both; const other = '<div class="two"><button type="button" class="soft" data-dice>아무거나 섞기</button><button type="button" class="soft" data-own>내가 직접 정하기</button></div>';
    if (both) { const I = P.idea(mix.t, mix.y, mix.who); $('#mx').innerHTML = `<h2>${e(I.title)}</h2><p>${e(I.story)}</p><div class="cast">${I.objs.map((o) => `<figure><img data-pic="${e(o.pic)}" alt="" width="52" height="52"><figcaption>${e(o.n)}<small>${e(o.r)}</small></figcaption></figure>`).join('')}</div><button type="button" class="go" data-use>이 게임으로 시작하기</button><div class="two"><button type="button" class="soft" data-full>순서도까지 채워서 시작하기</button><button type="button" class="soft" data-own>내가 직접 정하기</button></div>`; }
    else { $('#mx').innerHTML = `<h2>${mix.t ? '이제 어떻게 노는지 골라요' : mix.y ? '이제 무엇이 나오는지 골라요' : '내 게임을 골라 봐요'}</h2><p>${mix.t || mix.y ? '하나만 더 고르면 내 게임이 정해져요.' : '만들고 싶은 게임을 글로 쓰거나, 주제와 놀이 방식을 하나씩 골라요.'}</p>${other}`; if (!A.calm) turn = setInterval(() => { if (!el.isConnected || !$('canvas') || PV.on === false) clearInterval(turn); else if (!document.hidden) demo(); }, 7000); }
    demo();
  };
  paint();
  const find = () => { mix.wish = $('#like').value.trim(); const r = P.match(mix.wish); mix.res = r; if (r.ways.length || r.tid) { mix.who = r.who; mix.t = r.tid || ''; mix.y = r.sure ? r.ways[0] : ''; mix.g = ''; if (r.sure && !mix.t) mix.t = pick(THEMES).id; } paint(); };
  el.onclick = async (ev) => {
    const b = ev.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.t) { mix.t = d.t; mix.who = {}; paint(); } if (d.y || d.hit) { mix.y = d.y || d.hit; if (d.hit && !mix.t) mix.t = pick(THEMES).id; paint(); } if ('g' in d) { mix.g = d.g; paint(); } if ('dice' in d) { mix = { ...fresh(), t: pick(THEMES).id, y: pick(STYLES).id }; paint(); } if ('find' in d) find();
    if ('use' in d || 'full' in d) {
      const old = A.S, keep = Object.values(old.flow).some((f) => f.length) || Object.values(old.code).some((c) => c.ed); if (keep && !A.room()) return;   // 순서도를 그린 게임은 「내 게임」에 남겨 두고 새로 만들어요
      if (keep) A.stash(); else A.snap(); A.S = 'full' in d ? P.sample(mix.t, mix.y, mix.who) : P.start(mix.t, mix.y, mix.who); if (!keep) A.S.id = old.id; A.S.bugs = old.bugs; A.oid = 'o1'; A.touch(); A.view.mix = false; clearInterval(turn); el.onclick = null; mix = fresh();
      if ('full' in d) { A.toast('순서도와 블록을 채워 두었어요. 살펴보고 내 마음대로 바꿔 봐요.'); A.go('flow'); } else { A.render(); scrollTo(0, 0); }
    }
    if ('own' in d) { clearInterval(turn); A.S.own = true; if (mix.wish && !A.S.story && !P.textCheck(mix.wish)) { A.S.story = mix.wish; A.touch(); } A.view.mix = false; el.onclick = null; A.render(); scrollTo(0, 0); }
  };
  $('#like').onkeydown = (ev) => { if (ev.key === 'Enter' && !ev.isComposing) find(); };
}

// ---------- 기획서 여섯 칸 ----------
const RULES = [['move', '조작 방식', '예: 방향키로 움직여요'], ['init', '초기 상태', '예: 체력 100으로 시작해요'], ['hurt', '피해 판정', '예: 상어에 닿으면 체력이 10 줄어요'], ['heal', '회복 판정', '예: 산호를 먹으면 체력이 20 늘어요'], ['end', '종료 조건', '예: 체력이 0보다 작으면 끝나요']];
function renderSheet(A, el) {
  const S = A.S, e = A.esc, inp = (k, v, ph, max, area) => (area ? `<textarea data-k="${k}" id="i-${k}" rows="2" maxlength="${max}" placeholder="${e(ph)}">${e(v)}</textarea>` : `<input data-k="${k}" id="i-${k}" maxlength="${max}" value="${e(v)}" placeholder="${e(ph)}" autocomplete="off">`);
  el.innerHTML = `<div class="sheet"><section class="card"><div class="row"><h2>1. 게임 이름</h2><button type="button" class="soft" data-mix>게임 섞기로 고르기</button></div><label class="sr" for="i-title">게임 이름</label>${inp('title', S.title, '예: 바다 탐험', 40)}<h2><label for="i-story">2. 게임 이야기</label></h2>${inp('story', S.story, '누가, 어디에서, 무엇을 하는 게임인가요?', 400, true)}<p class="warn" id="chk" role="status"></p></section>
  <section class="card"><h2>3. 오브젝트</h2><div class="olist">${S.objs.map((o) => `<div class="obj" data-id="${e(o.id)}"><button type="button" class="pic${o.r === '배경' ? ' wide' : ''}" data-pick aria-label="${e(o.n || o.r)} 그림 바꾸기"><img data-pic="${e(o.pic)}" alt="" width="72" height="72"><span>그림 바꾸기</span></button><div class="of"><div class="row"><label class="sr" for="r-${o.id}">구분</label><select id="r-${o.id}" data-f="r">${ROLES.map((r) => `<option${r === o.r ? ' selected' : ''}>${r}</option>`).join('')}</select><label class="sr" for="n-${o.id}">이름</label><input id="n-${o.id}" data-f="n" maxlength="16" value="${e(o.n)}" placeholder="이름" autocomplete="off"><button type="button" class="x" data-del aria-label="${e(o.n || o.r)} 지우기">지우기</button></div><label class="sr" for="f-${o.id}">하는 일</label><input id="f-${o.id}" data-f="f" maxlength="80" value="${e(o.f)}" placeholder="무엇을 하나요?" autocomplete="off">${o.r === '배경' ? '' : `<div class="hints">${FEATS[o.r].filter((f) => f !== o.f).slice(0, 3).map((f) => `<button type="button" data-feat="${e(f)}">${e(f)}</button>`).join('')}</div>`}</div></div>`).join('')}</div>
  <div class="row wrap"><button type="button" class="soft" data-add="기타">오브젝트 더하기</button>${S.objs.some((o) => o.r === '배경') ? '' : '<button type="button" class="soft" data-add="배경">배경 더하기</button>'}${S.theme ? P.themeOf(S.theme).more.filter(([n]) => !S.objs.some((o) => o.n === n)).map(([n, p]) => `<button type="button" class="add" data-more="${e(n)}" data-mp="${e(p)}"><img data-pic="${e(p)}" alt="" width="34" height="34">${e(n)}</button>`).join('') : ''}</div></section>
  <section class="card"><h2>처음 자리</h2><p class="tip">그림을 끌어서 놓아요. 누르면 크기와 자리를 숫자로 바꿔요.</p><div class="place" id="place"></div><div id="spot"></div></section>
  <section class="card"><h2>4. 게임 규칙</h2>${RULES.map(([k, n, ph]) => `<div class="rule"><label for="i-rule.${k}">${n}</label>${inp('rule.' + k, S.rule[k], ph, 120)}</div>`).join('')}</section>
  <section class="card"><h2>5. 대사와 소리</h2><div class="rule"><label for="i-line">대사</label>${inp('line', S.line, '예: 앗, 조심!', 200)}</div><div class="rule"><label for="i-sound">소리</label>${inp('sound', S.sound, '예: 아이템을 먹으면 띵', 200)}</div></section>
  <section class="card"><h2>6. 사용할 코딩 기능</h2><div class="checks">${CHECKS.map((c) => `<label><input type="checkbox" data-c="${c.id}"${S.checks.includes(c.id) ? ' checked' : ''}><span>${e(c.name)}</span></label>`).join('')}</div></section>
  <section class="next"><p id="miss"></p><button type="button" class="go" data-next>순서도 그리러 가기</button></section></div>`;
  const miss = () => { const m = P.missing(S); el.querySelector('#miss').textContent = m.length ? `아직 비어 있어요: ${m.join(', ')}` : '기획서를 다 썼어요!'; };
  miss(); place(A, el);
  el.onfocusin = (ev) => { if (ev.target.matches('input:not([type=checkbox]),textarea')) A.snap(); };
  el.oninput = (ev) => {
    const t = ev.target, k = t.dataset.k, box = t.closest('[data-id]');
    if (k) { if (k.startsWith('rule.')) S.rule[k.slice(5)] = t.value; else S[k] = t.value; el.querySelector('#chk').textContent = P.textCheck([S.title, S.story, S.line, ...Object.values(S.rule)].join(' ')); }
    if (box && t.dataset.f && t.dataset.f !== 'r') { S.objs.find((o) => o.id === box.dataset.id)[t.dataset.f] = t.value; }
    miss(); A.touch(); document.querySelector('#name').textContent = S.title || '새 게임';
  };
  el.onchange = (ev) => {
    const t = ev.target, box = t.closest('[data-id]');
    if (t.dataset.c) A.change((q) => { q.checks = CHECKS.map((c) => c.id).filter((c) => (c === t.dataset.c ? t.checked : q.checks.includes(c))); }, false);
    if (box && t.dataset.f === 'r') A.change((q) => { const o = q.objs.find((z) => z.id === box.dataset.id); o.r = t.value; if ((o.r === '배경') !== /^bg:/.test(o.pic)) o.pic = o.r === '배경' ? 'bg:숲' : ''; });
    else if (box) refreshAll(S);
  };
  el.onclick = async (ev) => {
    const b = ev.target.closest('button'); if (!b) return; const d = b.dataset, box = b.closest('[data-id]'), id = box && box.dataset.id;
    if ('mix' in d) { A.view.mix = true; mix = fresh(); el.oninput = el.onchange = el.onfocusin = null; A.render(); }
    if ('next' in d) A.go('flow');
    if (d.add || d.more) { if (S.objs.length >= 12) { A.toast('오브젝트는 12개까지 만들 수 있어요.'); return; } A.change((q) => { let n = 1; while (q.objs.some((o) => o.id === 'o' + n)) n++; const bg = d.add === '배경'; q.objs.push({ id: 'o' + n, r: d.more ? '기타' : d.add, n: d.more || (bg ? '배경' : ''), f: '', pic: d.mp || (bg ? 'bg:숲' : ''), x: 0, y: 40, size: bg ? 100 : 60 }); }); }
    if ('del' in d) { const o = S.objs.find((q) => q.id === id); if (S.objs.filter((q) => q.r !== '배경').length < 2 && o.r !== '배경') { A.toast('오브젝트가 하나는 있어야 해요.'); return; } if ((S.flow[id] || []).length && !(await A.ask(`${o.n || o.r} 지우기`, '이 오브젝트의 순서도와 블록도 함께 지워져요.', '지우기'))) return; A.change((q) => { q.objs = q.objs.filter((z) => z.id !== id); delete q.flow[id]; delete q.code[id]; if (A.oid === id) A.oid = q.objs.find((z) => z.r !== '배경').id; refreshAll(q); }); }
    if (d.feat) A.change((q) => { q.objs.find((o) => o.id === id).f = d.feat; });
    if ('pick' in d) picker(A, id);
  };
}
// 무대에 놓기
async function place(A, el) {
  const S = A.S, p = el.querySelector('#place'), bg = S.objs.find((o) => o.r === '배경' && o.sc !== 'end'); const u = bg ? await picUrl(bg.pic, S) : ''; p.style.backgroundImage = u ? `url("${u}")` : '';
  p.innerHTML = S.objs.filter((o) => o.r !== '배경' && o.sc !== 'end').map((o) => `<button type="button" data-p="${o.id}" aria-label="${A.esc(o.n || o.r)}" style="left:${((o.x + 240) / 480) * 100}%;top:${((135 - o.y) / 270) * 100}%;width:${(Math.max(26, o.size) / 480) * 100}%"><img data-pic="${A.esc(o.pic || '별')}" alt=""></button>`).join('');
  let g = null; const spot = (o) => { el.querySelector('#spot').innerHTML = `<div class="row wrap spot"><b>${A.esc(o.n || o.r)}</b>${[['x', 'x', -240, 240], ['y', 'y', -135, 135], ['size', '크기', 10, 400]].map(([k, n, a, b]) => `<label>${n}<input type="number" inputmode="numeric" data-s="${k}" min="${a}" max="${b}" value="${Math.round(o[k])}"></label>`).join('')}<label>나오는 화면<select data-s="sc"><option value="game">게임 화면</option><option value="end"${o.sc === 'end' ? ' selected' : ''}>종료 화면</option></select></label></div>`; el.querySelector('#spot').onchange = (ev) => { const k = ev.target.dataset.s, v = ev.target.value; A.change((q) => { const z = q.objs.find((w) => w.id === o.id); if (k === 'sc') { if (v === 'end') z.sc = 'end'; else delete z.sc; } else z[k] = Math.max(+ev.target.min, Math.min(+ev.target.max, +v || 0)); }); }; };
  p.onpointerdown = (ev) => { const b = ev.target.closest('[data-p]'); if (!b) return; ev.preventDefault(); A.snap(); const o = S.objs.find((q) => q.id === b.dataset.p); g = { b, o, x: ev.clientX, y: ev.clientY, ox: o.x, oy: o.y }; b.setPointerCapture(ev.pointerId); spot(o); };
  p.onpointermove = (ev) => { if (!g) return; const r = p.getBoundingClientRect(), c = (v, m) => Math.round(Math.max(-m, Math.min(m, v))); g.o.x = c(g.ox + ((ev.clientX - g.x) / r.width) * 480, 230); g.o.y = c(g.oy - ((ev.clientY - g.y) / r.height) * 270, 125); g.b.style.left = ((g.o.x + 240) / 480) * 100 + '%'; g.b.style.top = ((135 - g.o.y) / 270) * 100 + '%'; };
  p.onpointerup = p.onpointercancel = () => { if (g) { spot(g.o); g = null; A.touch(); } };
  p.onclick = (ev) => { const b = ev.target.closest('[data-p]'); if (b) spot(S.objs.find((q) => q.id === b.dataset.p)); };
}

// ---------- 그림 고르기 · 그리기 · 넣기 ----------
export function picker(A, id, tab = 'ex', second = false) {
  const S = A.S, o = S.objs.find((q) => q.id === id), bg = o.r === '배경', e = A.esc, key = second ? 'pic2' : 'pic'; let pad = null, file = null;
  const set = (v) => { A.change((q) => { const z = q.objs.find((w) => w.id === id); z[key] = v; if (!second) { delete z.pic2; if (!z.n && NAMES.includes(v)) z.n = v; } refreshAll(q); }); A.close(); };
  const mine = (u) => { const live = new Set(S.objs.flatMap((q) => [q.pic, q.pic2])), sum = Object.entries(S.pics).filter(([k]) => live.has('img:' + k)).reduce((a, [, v]) => a + v.length, 0); if (sum + u.length > 130000) { A.toast('내 그림이 너무 많아요. 다른 그림을 예시 그림으로 바꾼 뒤 다시 넣어 주세요.'); return; } let n = 1; while (S.pics['p' + n]) n++; S.pics['p' + n] = u; set('img:p' + n); };
  const T = [['ex', '예시 그림'], ['draw', '직접 그리기'], ['file', '그림 파일 넣기']];
  const d = A.dialog(`<div class="row"><h2 id="dlg-h">${e(o.n || o.r)} ${second ? '두 번째 모양' : '그림'}</h2><button type="button" class="soft" data-close>닫기</button></div><div class="seg tabs3" role="group" aria-label="그림 넣는 방법">${T.map(([k, n]) => `<button type="button" data-tab="${k}" aria-pressed="${k === tab}">${n}</button>`).join('')}</div><div id="pk"></div>`, async (ev, b) => {
    if (!b) return; const q = b.dataset;
    if (q.tab) picker(A, id, q.tab, second); if (q.pic) set(q.pic);
    if (q.from) { const u = await picUrl(q.from, S); if (u) pad.load(u); }
    if ('ok' in q) { const u = pad.result(); if (!u) A.toast('아직 그린 것이 없어요. 붓으로 그려 봐요.'); else if (u.length > 58000) A.toast('그림이 너무 복잡해요. 조금 지우고 다시 해 봐요.'); else mine(u); }
    if ('use' in q && file) mine(file);
    if ('next2' in q) picker(A, id, 'draw', true);
  });
  d.classList.toggle('wide', tab === 'draw'); d.onclose = () => { d.classList.remove('wide'); d.onclose = null; };
  const box = d.querySelector('#pk');
  if (tab === 'ex') {
    const T0 = P.themeOf(S.theme), first = T0 ? [T0.h[1], T0.f[1], T0.i[1], ...T0.more.map((m) => m[1])] : [], list = bg ? Object.keys(BACKS).map((n) => 'bg:' + n) : [...new Set([...first, ...NAMES])], tile = (p, n) => `<button type="button" data-pic="${e(p)}" aria-pressed="${o[key] === p}"><img data-pic="${e(p)}" alt="" width="76" height="76"><span>${e(n)}</span></button>`;
    box.innerHTML = `<div class="gal${bg ? ' bgs' : ''}">${bg ? '' : KIDS.map((k, i) => tile(k, `어린이 ${i + 1}`)).join('')}${list.map((p) => tile(p, p.replace('bg:', ''))).join('')}</div>${bg || second ? '' : '<p class="tip">「다음 모양으로 바꾸기」 블록에 쓸 두 번째 모양도 그릴 수 있어요. <button type="button" class="soft" data-next2>두 번째 모양 그리기</button></p>'}`;
  } else if (tab === 'draw') {
    box.innerHTML = `<div id="pad"></div><div class="row wrap end"><button type="button" class="soft" data-from="${e(o.pic || '별')}">지금 그림 불러와 고치기</button><button type="button" class="go sm" data-ok>이 그림 쓰기</button></div>`; pad = new Paint(box.querySelector('#pad'), { bg }); if (second && o.pic) picUrl(o.pic, S).then((u) => u && pad.load(u));
  } else {
    box.innerHTML = `<div class="drop1"><label class="go sm file">그림 파일 고르기<input type="file" accept="image/png,image/jpeg,image/webp" class="sr"></label><p class="tip">파일을 여기에 끌어다 놓아도 돼요. 내가 그린 그림이나 써도 되는 그림만 넣어요. 얼굴이 나온 사진은 넣지 않아요.</p>${bg ? '' : '<label class="ck"><input type="checkbox" id="white" checked><span>하얀 바탕 지우기</span></label>'}<div id="seen"></div></div>`;
    let last = null; const take = async (f) => { if (!f) return; last = f; const s = box.querySelector('#seen'); s.textContent = '그림을 다듬는 중…'; try { const w = box.querySelector('#white'), r = await processPicture(f, bg ? { max: [480, 270], ratio: '16:9' } : { max: [200, 200], ratio: '1:1', clear: true }, { clearWhite: !!(w && w.checked), maxChars: bg ? 58000 : 40000 }); file = r.dataUrl; s.innerHTML = `<img src="${file}" alt="넣을 그림"><button type="button" class="go sm" data-use>이 그림 쓰기</button>`; } catch (x) { file = null; s.textContent = x.message || '그림을 열지 못했어요.'; } };
    box.querySelector('input[type=file]').onchange = (ev) => take(ev.target.files[0]); const w = box.querySelector('#white'); if (w) w.onchange = () => take(last);
    const z = box.querySelector('.drop1'); z.ondragover = (ev) => { ev.preventDefault(); z.classList.add('over'); }; z.ondragleave = () => z.classList.remove('over'); z.ondrop = (ev) => { ev.preventDefault(); z.classList.remove('over'); take(ev.dataTransfer.files[0]); };
  }
}
