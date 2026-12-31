// 📝 나의 발명 노트 — 2회차 끝에 아이들이 하는 활동지 앱.
//   note.html?kit=essential  날짜 고르기 · ?id=e02  그날 활동지 · ?id=e02&tv=1  TV 에서 함께 보기(로그인·저장·내기 없음) · ?id=e02&f=파일&class=반  선생님 보기
// 글은 모두 회차 파일(../course/spike/)에서 와요. 회차 내용을 고치면 활동지도 같이 바뀌어요.
// 하던 것은 아이 계정에 저절로 저장되고(../drafts.js), 「선생님께 내기」를 누르면 제출함으로 가요.
import { COURSE, LESSONS, load } from '../course/spike/index.js';
import { ICON } from './blocks.js';
import { Account, hubPost } from '../account.js';
import { openStore, flushAll } from '../drafts.js';

const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const q = new URLSearchParams(location.search), main = $('#main'), TV = q.get('tv') === '1';
const parse = (v) => { try { return JSON.parse(v || 'null'); } catch { return null; } };
const keep = (o) => { const u = new URL('note.html', location.href); for (const k of ['class', 'hub', 'tv']) if (q.get(k)) u.searchParams.set(k, q.get(k)); for (const k in o) { if (o[k] == null) u.searchParams.delete(k); else u.searchParams.set(k, o[k]); } return u.href; };
const APP = '나의 발명 노트';

// ---------- 블록 색칠 ----------
const BLK = { start: ['시작', '#F5C400'], 'motor.cw': ['모터 시계 방향', '#0090F5'], 'motor.ccw': ['모터 반대 방향', '#0090F5'], speed: ['빠르기', '#0090F5'], wait: ['기다리기', '#FFAB19'], 'light.on': ['불 켜기', '#9059F6'], 'light.off': ['불 끄기', '#9059F6'], 'move.up': ['앞으로', '#FF4CCD'], 'move.right': ['오른쪽', '#FF4CCD'], 'move.left': ['왼쪽', '#FF4CCD'], loop: ['반복', '#FFAB19'], sound: ['소리', '#BD69E6'], screen: ['화면', '#1BA08C'] };
const CRAY = { '#F5C400': '노랑', '#0090F5': '파랑', '#FFAB19': '주황', '#9059F6': '보라', '#FF4CCD': '분홍', '#BD69E6': '연보라', '#1BA08C': '초록' };
const keys = (bs, out) => { for (const b of bs) { let k = BLK[`${b.b}.${b.i}`] ? `${b.b}.${b.i}` : b.b; if (k === 'light') k = 'light.on'; if (BLK[k]) out.add(k); if (b.in) keys(b.in, out); } return out; };
const usedBlocks = (A) => { const out = new Set(['start']); for (const s of A.scenes) { (s.stacks || []).forEach((x) => keys(x.blocks, out)); if (s.palette) keys(s.palette, out); (s.items || []).forEach((x) => x.blocks && keys(x.blocks, out)); } return [...out]; };
const STAR = (on) => `<svg viewBox="0 0 24 24" fill="${on ? '#F2C14E' : '#fff'}" stroke="#4A3426" stroke-width="1.6" stroke-linejoin="round"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9z"/></svg>`;

// ---------- 그림: 선을 점으로 저장해요 [색 번호, 굵기, x, y, x, y …] (0~1000) ----------
const INK = ['#4A3426', '#D9402E', '#F58A1F', '#FFC91F', '#2E9B57', '#2C7BC0', '#C4257A', '#B98255', '#A9A59E', '#FFFFFF'], RATIO = 0.6, MAXD = 60000;
//   all: 폰처럼 세로로 긴 종이에 그린 그림도 잘리지 않게 전체를 맞춰 보여요
function paint(cv, lines, all) {
  const w = cv.width, h = cv.height, c = cv.getContext('2d'); let x0 = 0, y0 = 0, x1 = 1000, y1 = 1000 * RATIO;
  if (all) for (const l of lines) for (let i = 2; i + 1 < l.length; i += 2) { x0 = Math.min(x0, l[i] - 20); x1 = Math.max(x1, l[i] + 20); y0 = Math.min(y0, l[i + 1] - 20); y1 = Math.max(y1, l[i + 1] + 20); }
  const u = Math.min(w / (x1 - x0), h / (y1 - y0)), ox = (w - u * (x0 + x1)) / 2, oy = (h - u * (y0 + y1)) / 2; c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.lineCap = c.lineJoin = 'round';
  for (const l of lines) { c.strokeStyle = INK[l[0]] || INK[0]; c.lineWidth = Math.max(1, l[1] * u); c.beginPath(); c.moveTo(ox + l[2] * u, oy + l[3] * u); if (l.length < 6) c.lineTo(ox + l[2] * u + 0.1, oy + l[3] * u); for (let i = 4; i + 1 < l.length; i += 2) c.lineTo(ox + l[i] * u, oy + l[i + 1] * u); c.stroke(); }
  return { u, ox, oy };
}
// 저장소에서 온 활동지는 모양을 다시 확인하고 써요
const str = (v, n) => String(v == null ? '' : v).slice(0, n);
function clean(d) {
  d = d && typeof d === 'object' ? d : {}; const obj = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o : {});
  const num = (v) => (Number.isFinite(+v) ? Math.round(+v) : 0), cells = {}, color = {}, star = {};
  for (const [k, v] of Object.entries(obj(d.cells))) if (/^\d+\.\d+$/.test(k)) cells[k] = str(v, 60);
  for (const [k, v] of Object.entries(obj(d.color))) if (BLK[k] && CRAY[v]) color[k] = v;
  for (const [k, v] of Object.entries(obj(d.star))) if (/^\d$/.test(k)) star[k] = Math.max(0, Math.min(3, num(v)));
  return { draw: (Array.isArray(d.draw) ? d.draw : []).filter((l) => Array.isArray(l) && l.length >= 4).slice(0, 2000).map((l) => l.map(num)), name: str(d.name, 30), cells, color, star, rec: str(d.rec, 60), chg: str(d.chg, 300), res: str(d.res, 300), ans: str(d.ans, 500) };
}
const starSum = (d) => Object.values(d.star).reduce((a, b) => a + b, 0);

// ---------- 날짜 고르기 ----------
async function menu() {
  const kit = q.get('kit') === 'prime' ? 'prime' : 'essential', two = LESSONS.filter((l) => l.kit === kit && l.part === 2), Ls = await Promise.all(two.map((l) => load(l.id)));
  main.innerHTML = `<h2>나의 발명 노트</h2><p class="lead">${esc(COURSE.kits[kit].name)} · 오늘 활동지를 골라요</p><div class="days">${Ls.map((L, i) => `<a href="${esc(keep({ id: two[i].id }))}"><img src="img/${esc(L.model)}.jpg" alt=""><div><small>${L.day}일째 · ${esc(L.date)}</small>${esc(L.title)}</div></a>`).join('')}</div>`;
}

// ---------- 활동지 ----------
async function sheet(id) {
  const b = LESSONS.find((l) => l.id === id), a = LESSONS.find((l) => l.kit === b.kit && l.day === b.day && l.part === 1), [A, B] = await Promise.all([load(a.id), load(id)]);
  const lesson = 'lego-' + id, ess = b.kit === 'essential', ms = B.scenes.filter((s) => s.kind === 'mission'), rate = B.scenes.find((s) => s.kind === 'rubric').rows, fin = B.scenes.find((s) => s.kind === 'final'), remix = B.scenes.find((s) => s.kind === 'list'), blk = usedBlocks(A), T = ms[0].table;
  document.title = `${APP} · ${L_(B)}`;
  if (q.get('f')) return view();

  let me = TV ? {} : Account.configured() ? await Account.require({ app: APP, guest: false, cancel: true }) : { guest: true };
  if (me.cancel) { location.replace(keep({ kit: b.kit })); return; }   // 닫기: 로그인 없이 들어가지 않고 활동지 고르는 화면으로
  if (!me.loginId) me = null;
  // 날마다 저장 칸이 따로예요(그림이 많아도 넉넉하게). TV 에서 함께 볼 때는 아무 데도 저장하지 않아요
  const store = TV ? null : await openStore(lesson), KEY = 'lego.note.' + id; let saved = store && parse(store.getItem(KEY)), sent = null;
  if (me && store) { const was = `lego.note.${me.classCode}.${me.loginId}.${id}`; try { const v = parse(localStorage.getItem(was)); if (v) { if (!saved) { saved = v; store.setItem(KEY, JSON.stringify(clean(v))); } localStorage.removeItem(was); } } catch { /* 괜찮아요 */ } }   // 예전에 이 기기에만 저장한 것은 계정으로 옮겨요
  if (me) { try { sent = (await Account.call({ action: 'subMine', lesson })).sub; } catch { /* 저장소가 안 되면 하던 것만 */ } }
  if (!saved && sent) { try { saved = JSON.parse((await Account.call({ action: 'subApp', lesson, f: JSON.parse(sent.data).f })).html); } catch { /* 새로 시작 */ } }
  let D = clean(saved), at = 0;
  let wait = 0; const write = () => { clearTimeout(wait); wait = 0; try { store?.setItem(KEY, JSON.stringify(D)); } catch { /* 자리가 없어도 계속해요 */ } }, save = () => { if (store && !wait) wait = setTimeout(write, 400); };   // 글자마다 저장하지 않게 조금 모아서
  addEventListener('pagehide', () => wait && write(), true); document.addEventListener('visibilitychange', () => document.hidden && wait && write(), true); const later = window.bbFlush; window.bbFlush = () => { if (wait) write(); return later(); };   // 마을로 돌아가기는 이것을 불러요
  const leave = async () => { if (wait) write(); return flushAll(); };

  const table = (T) => `<table class="tb"><tr>${T.cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr>${T.rows.map((r, y) => `<tr><td>${esc(r)}</td>${T.cols.slice(1).map((c, x) => `<td><input data-c="${y}.${x}" maxlength="60" aria-label="${esc(r)} ${esc(c)}" value="${esc(D.cells[`${y}.${x}`])}"></td>`).join('')}</tr>`).join('')}</table>`;
  const bindTable = () => $$('[data-c]').forEach((i) => { i.oninput = () => { D.cells[i.dataset.c] = i.value; save(); }; });
  const bind = (sel, k) => { const e = $(sel); e.value = D[k]; e.oninput = () => { D[k] = e.value; save(); }; return e; };

  const S = {
    draw: { tip: '손가락으로 쓱쓱 그려요', show() {
      let col = 0, wid = 10, cur = null;
      main.innerHTML = `<h2>내가 만든 것을 그려요</h2><p class="lead">${esc(A.scenes.find((s) => s.kind === 'build').name)}</p><div class="easel"><canvas></canvas><div class="pens">${INK.map((c, i) => `<button data-p="${i}" style="background:${c}" aria-label="${i === 9 ? '지우개' : '색 ' + (i + 1)}">${i === 9 ? '<span style="font-size:15px">지움</span>' : ''}</button>`).join('')}${[10, 22, 44].map((w) => `<button data-w="${w}" aria-label="굵기 ${w}"><span class="dot" style="width:${w * 0.55 + 4}px;height:${w * 0.55 + 4}px"></span></button>`).join('')}<button class="t" data-u>되돌리기</button></div></div><label class="name">이름 짓기<input id="nm" maxlength="30" autocomplete="off"></label>`;
      const cv = $('canvas'); let m = null; const re = () => { const r = devicePixelRatio || 1; cv.width = cv.clientWidth * r; cv.height = cv.clientHeight * r; m = paint(cv, D.draw); }; re(); S.draw.size = re;
      const mark = () => { $$('[data-p]').forEach((b) => b.classList.toggle('on', +b.dataset.p === col)); $$('[data-w]').forEach((b) => b.classList.toggle('on', +b.dataset.w === wid)); }; mark();
      $$('[data-p]').forEach((b) => { b.onclick = () => { col = +b.dataset.p; mark(); }; }); $$('[data-w]').forEach((b) => { b.onclick = () => { wid = +b.dataset.w; mark(); }; });
      $('[data-u]').onclick = () => { D.draw.pop(); re(); save(); };
      const pt = (e) => { const r = cv.getBoundingClientRect(), k = cv.width / r.width; return [Math.round(((e.clientX - r.left) * k - m.ox) / m.u), Math.round(((e.clientY - r.top) * k - m.oy) / m.u)]; };
      let len = JSON.stringify(D.draw).length;
      cv.onpointerdown = (e) => { if (cur) return; if (len > MAXD) { $('#tip').textContent = '그림이 꽉 찼어요! 되돌리기로 조금 지워요'; return; } cv.setPointerCapture(e.pointerId); cur = { id: e.pointerId, l: [col, col === 9 ? wid * 2 : wid, ...pt(e)] }; D.draw.push(cur.l); re2(); };
      const re2 = () => { const c = cv.getContext('2d'), l = cur.l, n = l.length, x0 = n > 5 ? l[n - 4] : l[2], y0 = n > 5 ? l[n - 3] : l[3]; c.strokeStyle = INK[l[0]]; c.lineWidth = l[1] * m.u; c.lineCap = 'round'; c.beginPath(); c.moveTo(m.ox + x0 * m.u, m.oy + y0 * m.u); c.lineTo(m.ox + l[n - 2] * m.u + 0.1, m.oy + l[n - 1] * m.u); c.stroke(); };
      cv.onpointermove = (e) => { if (!cur || e.pointerId !== cur.id) return; const p = pt(e), l = cur.l, n = l.length; if (Math.abs(p[0] - l[n - 2]) + Math.abs(p[1] - l[n - 1]) < 5) return; l.push(...p); re2(); };
      cv.onpointerup = cv.onpointercancel = (e) => { if (!cur || e.pointerId !== cur.id) return; len += JSON.stringify(cur.l).length; cur = null; save(); };
      bind('#nm', 'name');
    } },
    table: { tip: '해 보고 바로 적어요', show() {
      main.innerHTML = `<h2>${esc(ms[0].name)}</h2><p class="lead">${esc(ms[0].text)}</p>${table(T)}${ess ? '' : `<label class="f"><span>${esc(ms[1].name)} · 우리 모둠 기록</span><input id="rec" maxlength="60" autocomplete="off"></label>`}`; bindTable(); if (!ess) bind('#rec', 'rec');
    } },
    color: { tip: '색을 고르고, 블록을 눌러요', show() {
      const cols = [...new Set(blk.map((k) => BLK[k][1]))]; let col = cols[0];
      main.innerHTML = `<h2>오늘 쓴 블록에 색칠해요</h2><p class="lead">동그라미와 같은 색을 골라요</p><div class="cray">${cols.map((c) => `<button data-k="${c}" style="background:${c}" aria-label="${CRAY[c]}"></button>`).join('')}</div><div class="blks">${blk.map((k) => `<button class="blk ${esc(k)}${D.color[k] ? ' in' : ''}" data-b="${k}"><div style="background:${D.color[k] || '#fff'}">${ICON[k]}</div><em style="background:${BLK[k][1]}"></em>${BLK[k][0]}</button>`).join('')}</div>`;
      const mark = () => $$('[data-k]').forEach((b) => b.classList.toggle('on', b.dataset.k === col)); mark(); $$('[data-k]').forEach((b) => { b.onclick = () => { col = b.dataset.k; mark(); }; });
      const done = () => { if (blk.every((k) => D.color[k])) $('#tip').textContent = '모두 색칠했어요! 최고!'; }; done();
      $$('[data-b]').forEach((b) => { b.onclick = () => { const k = b.dataset.b, ok = BLK[k][1] === col; b.classList.remove('ok', 'no'); void b.offsetWidth; b.classList.add(ok ? 'ok' : 'no'); if (!ok) { $('#tip').textContent = '동그라미 색을 다시 봐요!'; return; } D.color[k] = col; b.classList.add('in'); b.firstElementChild.style.background = col; $('#tip').textContent = '딩동댕!'; save(); done(); }; });
    } },
    change: { tip: '하나만 바꾸고 비교해요', show() {
      main.innerHTML = `<h2>내가 바꾼 것과 결과</h2><p class="lead">${remix.items.map(esc).join(' · ')}</p><div class="two"><label class="f"><span>이렇게 바꿨더니</span><textarea id="chg" maxlength="300"></textarea></label><label class="f"><span>이렇게 됐어요</span><textarea id="res" maxlength="300"></textarea></label></div>`; bind('#chg', 'chg'); bind('#res', 'res');
    } },
    answer: { tip: '낱말을 쓰면 노랗게 켜져요', show() {
      main.innerHTML = `<h2>마지막 질문</h2><p class="lead" style="color:var(--ink);font-size:1.15em">${esc(fin.ask)}</p><div class="chips">${B.words.map((w) => `<button>${esc(w)}</button>`).join('')}</div><textarea id="ans" maxlength="500" style="flex:1" aria-label="대답"></textarea>`;
      const t = bind('#ans', 'ans'), lit = () => $$('.chips button').forEach((c) => c.classList.toggle('on', t.value.includes(c.textContent))); lit(); t.addEventListener('input', lit);
      $$('.chips button').forEach((c) => { c.onclick = () => { t.setRangeText(c.textContent, t.selectionStart, t.selectionEnd, 'end'); t.dispatchEvent(new Event('input')); t.focus(); }; });
    } },
    star: { tip: '별을 눌러요', show() {
      main.innerHTML = `<h2>오늘 나는?</h2><ul class="rate">${rate.map((r, i) => `<li>${esc(r)}<span>${[1, 2, 3].map((n) => `<button data-s="${i}.${n}" aria-label="별 ${n}개">${STAR(n <= (D.star[i] || 0))}</button>`).join('')}</span></li>`).join('')}</ul>`;
      $$('[data-s]').forEach((b) => { b.onclick = () => { const [i, n] = b.dataset.s.split('.').map(Number); D.star[i] = D.star[i] === n && n === 1 ? 0 : n; save(); $$(`[data-s^="${i}."]`).forEach((x, k) => { x.innerHTML = STAR(k < D.star[i]); }); }; });
    } },
    send: { tip: '', show() {
      const st = sent && { wait: '선생님이 보고 있어요', ok: '선생님이 통과시켜 줬어요!', back: '선생님이 다시 해 보래요' }[sent.state];
      main.innerHTML = `<div class="done"><ttok-friend size="120" key="lego-note" mood="cheer"></ttok-friend><h2>다 했어요!</h2>${ess ? '<canvas width="840" height="504"></canvas>' : ''}<p class="lead" style="margin:0">${D.name ? `「${esc(D.name)}」 · ` : ''}별 ${starSum(D)}개</p>${st ? `<p class="note">${st}${sent.msg ? ` · ${esc(sent.msg)}` : ''}</p>` : ''}<p class="say" aria-live="polite">${TV ? '내 태블릿에서 아이디로 들어가면 저장하고 낼 수 있어요' : ''}</p><div class="row">${TV ? `<a class="ui-btn go big" href="${esc(mine)}">아이디로 들어가기</a>` : `<button class="ui-btn go big" id="send">${sent ? '고쳐서 다시 내기' : '선생님께 내기'}</button>`}<a class="ui-btn" id="more" href="${esc(keep({ kit: b.kit }))}">다른 날 보기</a></div></div>`; $('#more').onclick = home;
      if (ess) paint($('canvas'), D.draw, true);
      if (!TV) $('#send').onclick = async () => {
        const btn = $('#send'), say = $('.say'), tell = (t, bad) => { say.textContent = t; say.className = bad ? 'say bad' : 'say'; }; btn.disabled = true;
        try {
          if (!me) { const m = await Account.require({ app: APP, cancel: true }); if (!m.loginId) { btn.disabled = false; return tell('아이디로 들어가야 낼 수 있어요', true); } me = m; top(); }
          tell('보내는 중…'); if (wait) write();
          sent = (await Account.call({ action: 'subSubmit', lesson, kind: 'app', title: str(`${b.day}일째 · ${D.name || L_(B)}`, 30), data: JSON.stringify({ note: id, star: starSum(D) }), html: JSON.stringify(D) }, 60000)).sub;
          S.send.show(); $('.say').textContent = '선생님께 보냈어요!';
        } catch (e) { btn.disabled = false; if (/로그인/.test(e.message)) { me = null; Account.logout(); } tell(e.message, true); }
      };
    } },
  };
  const home = async (e) => { if (TV || e.ctrlKey || e.metaKey) return; e.preventDefault(); const to = e.currentTarget.href; await leave(); location.href = to; };   // 활동지 고르기: 하던 것을 계정에 저장하고 나가요
  const mine = keep({ id, tv: null });   // 아이디로 들어가서 쓰는 주소
  const order = ess ? ['draw', ...(T ? ['table'] : []), 'color', 'star', 'send'] : ['table', 'change', 'answer', 'star', 'send'];
  const top = () => { $('#top').hidden = false; $('#top').innerHTML = `<img src="img/${esc(B.model)}.jpg" alt=""><b><small>${b.day}일째 · ${esc(B.date)}</small>${esc(B.title)}</b><span class="steps">${order.map((_, i) => `<i class="${i === at ? 'now' : i < at ? 'on' : ''}"></i>`).join('')}</span><a class="ui-btn back" href="${esc(keep({ kit: b.kit }))}">활동지 고르기</a>${TV ? `<a class="who" href="${esc(mine)}">아이디로 들어가기</a>` : `<button class="who">${me ? `${esc(me.loginId)} · 로그아웃` : '들어가기'}</button>`}`;
    $('.back').onclick = home;
    if (!TV) $('.who').onclick = async () => { if (me) { if (!(await leave()) && !confirm('아직 계정에 저장하지 못한 것이 있어요. 그래도 로그아웃할까요?')) return; Account.logout(); location.reload(); } else { const m = await Account.require({ app: APP, guest: false, cancel: true }); if (m.loginId) location.reload(); } }; };
  const go = (n) => { at = Math.max(0, Math.min(order.length - 1, n)); top(); $('#foot').hidden = false; $('#tip').textContent = S[order[at]].tip; $('#prev').style.visibility = at ? '' : 'hidden'; $('#next').style.visibility = at < order.length - 1 ? '' : 'hidden'; main.scrollTop = 0; S[order[at]].show(); };
  $('#prev').onclick = () => go(at - 1); $('#next').onclick = () => go(at + 1);
  addEventListener('resize', () => { if (order[at] === 'draw' && S.draw.size) S.draw.size(); });
  go(0);

  // ---------- 선생님 보기 ----------
  async function view() {
    let k = ''; try { k = sessionStorage.getItem('bb.teacherKey') || ''; } catch { /* 없음 */ }
    main.classList.add('view'); document.body.style.overflow = 'auto'; main.textContent = '불러오는 중…';
    let r; const p = { action: 'subApp', lesson, f: q.get('f'), classCode: q.get('class') || '' };
    try { r = k ? await hubPost({ ...p, teacherKey: k }) : await Account.call(p); } catch (e) { main.textContent = `${e.message} · 선생님 앱의 제출함에서 다시 열어 주세요.`; return; }
    let d; try { d = clean(JSON.parse(r.html)); } catch { main.textContent = '활동지를 읽지 못했어요.'; return; }
    const t = (h, v) => `<h3>${esc(h)}</h3><p class="a">${esc(v) || '아직 안 썼어요'}</p>`;
    main.innerHTML = `<h2>${esc(B.title)}</h2><p class="lead">${b.day}일째 · ${esc(B.date)} · ${esc(B.kitName)}</p>${ess ? `<canvas width="1240" height="744"></canvas>${t('지은 이름', d.name)}` : ''}${T ? `<h3>${esc(ms[0].name)}</h3><table class="tb"><tr>${T.cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr>${T.rows.map((r0, y) => `<tr><td>${esc(r0)}</td>${T.cols.slice(1).map((_, x) => `<td>${esc(d.cells[`${y}.${x}`])}</td>`).join('')}</tr>`).join('')}</table>` : ''}${ess ? `<h3>블록 색칠</h3><p class="a">${blk.filter((x) => d.color[x]).length} / ${blk.length}개</p>` : t(`${ms[1].name} 기록`, d.rec) + t('이렇게 바꿨더니', d.chg) + t('이렇게 됐어요', d.res) + t(fin.ask, d.ans)}<h3>오늘 나는?</h3><ul class="rate">${rate.map((x, i) => `<li>${esc(x)}<span>${[1, 2, 3].map((n) => STAR(n <= (d.star[i] || 0))).join('')}</span></li>`).join('')}</ul>`;
    if (ess) paint($('canvas'), d.draw, true);
  }
}
function L_(L) { return L.title; }
const id = q.get('id');
if (LESSONS.some((l) => l.id === id && l.part === 2)) sheet(id); else menu();
