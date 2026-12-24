// 개념을 본 자리에서 바로 푸는 가벼운 다섯 문제. 틀리면 힌트, 두 번 틀리면 답을 같이 보고 넘어가요. 아무것도 저장하지 않아요
import { judgeAnswer, exprOf } from './answer.mjs';
import { lightSet } from './light.mjs';
import { makePad, edit, keyOf } from '../../games/math-box/js/pad.js';
import { hint as pictureHint, solution as pictureSolution } from '../../games/math-box/js/quiz.js';
const FINAL = '013678';
/** 숫자 뒤 조사: 27을(를) → 27을, 20를 → 20을, 110예요 → 110이에요, 3로 → 3으로 */
export function josaFix(h) {
  const end = (d) => FINAL.includes(d);
  return h.replace(/(?:<span class="nu">\d*(\d)<\/span><span class="de">\d+<\/span><\/span>|(\d)((?:<\/span>)?))(을\(를\)|은\(는\)|이\(가\)|[을를](?= )|예요|로(?= ))/g, (m, nu, d, _tail, j) => {
    const k = nu ?? d, head = m.slice(0, -j.length);
    if (j === '로') return head + ('036'.includes(k) ? '으로' : '로'); if (j === '예요') return head + (end(k) ? '이에요' : '예요');
    if (j.startsWith('은')) return head + (end(k) ? '은' : '는'); if (j.startsWith('이')) return head + (end(k) ? '이' : '가'); return head + (end(k) ? '을' : '를');
  });
}
/** 식만 있는 문제에는 무엇을 할지 한마디를 붙여요 */
export function askLine(id, p) {
  if (/[가-힣]/.test(p.q)) return ''; const c = p.chk || {};
  if (c.factored) return '인수분해해 보세요'; if (id === 'm31_expand') return '전개해 보세요'; if (c.t === 'poly' || id === 'm31_sqrt') return '간단히 해 보세요';
  if (c.t === 'sys') return '연립방정식을 풀어 보세요'; if (c.t === 'quad' || c.t === 'eq') return /class="box"/.test(p.q) ? '□에 알맞은 수를 써 보세요' : '방정식을 풀어 보세요'; if (c.t === 'ineq') return '부등식을 풀어 보세요';
  return /class="box"/.test(p.q) ? '□에 알맞은 수를 써 보세요' : '계산해 보세요';
}
const RICH = ['e22_times', 'e51_gcdlcm', 'm11_lineq'];
const rich = (id, p) => RICH.includes(id) || (/^\d\*\d$/.test(p.chk?.expr || '') && p.chk.t === 'num');
const it = (h) => h.replace(/(?<![<\/\w])x(?!\w)/g, '<i>x</i>');
export function mountSolve(root, { id, lines = [], GEN, box }) {
  root.innerHTML = '<p class="sv-line">방금 본 개념으로 가볍게 다섯 문제를 풀어 봐요.</p><button type="button" class="btn main sv-go">다섯 문제 풀기</button>';
  root.querySelector('.sv-go').addEventListener('click', start);
  let s = null; const $ = (q) => root.querySelector(q);
  function start() {
    const all = lightSet(GEN, id, 5); s = { list: all, i: 0, log: [] };
    root.innerHTML = '<ol class="sv-dots" aria-hidden="true"></ol><div class="sv-q" tabindex="-1"></div><div class="sv-fig"></div><div class="sv-a"></div><div class="sv-note" role="status" hidden></div><div class="sv-pad"></div><div class="sv-row"><button type="button" class="btn sv-hint">힌트 보기</button><button type="button" class="btn main sv-ok">답 확인</button><button type="button" class="btn main sv-next" hidden>다음 문제</button></div>';
    $('.sv-hint').addEventListener('click', () => { if (s.end) return; s.helped = true; note('', hintHtml()); }); $('.sv-ok').addEventListener('click', check); $('.sv-next').addEventListener('click', next); ask();
  }
  const now = () => s.list[s.i];
  function ask() {
    const p = now(), a = p.a; Object.assign(s, { miss: 0, helped: false, end: false, at: 0, got: a.kind === 'multi' ? [] : a.kind === 'list' ? '' : a.kind === 'blank' ? a.blanks.map(() => ({})) : null });
    const say = askLine(id, p); $('.sv-q').innerHTML = (say ? `<small>${say}</small>` : '') + josaFix(p.q).replace(/ =$/, ' = ?'); $('.sv-fig').innerHTML = p.svg || ''; dots(); $('.sv-note').hidden = true; drawAnswer();
    const typed = a.kind === 'blank' || a.kind === 'list'; $('.sv-pad').hidden = !typed; if (typed) makePad($('.sv-pad'), press, { minus: a.neg, dot: a.dec, comma: a.kind === 'list' });
    $('.sv-hint').hidden = false; $('.sv-ok').hidden = a.kind === 'pick'; $('.sv-next').hidden = true; draw(); $('.sv-q').focus({ preventScroll: true });
    const box4 = root.closest('section') || root, top = box4.getBoundingClientRect().top; if (top < 0 || root.getBoundingClientRect().bottom > innerHeight) box4.scrollIntoView({ block: 'start' });
  }
  function dots() { $('.sv-dots').replaceChildren(...s.list.map((_, i) => { const li = document.createElement('li'); li.className = s.log[i] || (i === s.i ? 'now' : ''); li.textContent = s.log[i] ? '★' : ''; return li; })); }
  let cells = [];
  function cell(i, k, label) { const o = document.createElement('button'); o.type = 'button'; o.className = 'sv-cell'; o.setAttribute('aria-label', label); const n = cells.push({ i, k, o }) - 1; o.addEventListener('click', () => { if (!s.end) { s.at = n; draw(); } }); return o; }
  function drawAnswer() {
    const a = now().a, el = $('.sv-a'); cells = []; el.className = `sv-a ${a.kind}`; el.replaceChildren();
    if (a.kind === 'pick' || a.kind === 'multi') {
      if (a.kind === 'pick' && a.opts.every((o) => o.replace(/<[^>]+>|&\w+;/g, '1').length < 5)) el.classList.add('short');
      a.opts.forEach((o, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'sv-opt'; b.innerHTML = o; if (a.kind === 'multi') { b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', () => { if (s.end) return; s.got = s.got.includes(o) ? s.got.filter((x) => x !== o) : [...s.got, o]; b.setAttribute('aria-pressed', String(s.got.includes(o))); }); } else b.addEventListener('click', () => { if (s.end || b.disabled) return; s.got = i; check(); }); el.append(b); }); return;
    }
    if (a.kind === 'list') { const o = cell(0, null, '답 칸'); o.classList.add('long'); el.append(o); return; }
    let k = 0; for (const x of a.parts) {
      if (typeof x === 'string') { const t = document.createElement('span'); t.innerHTML = x; el.append(t); continue; }
      const i = k++; if (x.d === undefined) { el.append(cell(i, 'v', '답 칸')); continue; }
      const w = document.createElement('span'), f = document.createElement('span'); w.className = 'sv-mx'; f.className = 'sv-fr'; if (x.w !== undefined) w.append(cell(i, 'w', '자연수 칸')); f.append(cell(i, 'n', '분자 칸'), cell(i, 'd', '분모 칸')); w.append(f); el.append(w);
    }
  }
  const read = (c) => (c.k === null ? s.got : s.got[c.i][c.k] || '');
  function draw(marks) {
    cells.forEach((c, n) => { c.o.textContent = read(c) || ' '; c.o.classList.toggle('on', n === s.at && !s.end); c.o.classList.toggle('good', !!marks && marks[c.i]); c.o.classList.toggle('bad', !!marks && !marks[c.i]); });
    if (cells.length) $('.sv-ok').textContent = cells.some((c, n) => !read(c) && n !== s.at) && read(cells[s.at]) ? '다음 칸' : '답 확인';
  }
  function press(k) { if (s.end || !cells.length) return; const c = cells[s.at], v = edit(read(c), k, { list: c.k === null, max: 6 }); if (c.k === null) s.got = v; else s.got[c.i][c.k] = v; draw(); }
  function note(kind, html) { const n = $('.sv-note'); n.className = `sv-note ${kind}`; n.innerHTML = html; n.hidden = false; n.scrollIntoView({ block: 'nearest' }); }
  function hintHtml() {
    const p = now(); if (rich(id, p)) { const h = pictureHint(p); return `<p>${it(h.text)}</p>${h.html}`; }
    const e = exprOf(p); return `${e ? `<p>식으로 쓰면 <b>${e}</b></p>` : ''}<p>개념을 다시 떠올려 봐요</p><ul>${lines.slice(0, 2).map((l) => `<li>${l.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</li>`).join('')}</ul>`;
  }
  function check() {
    if (s.end) return next(); const a = now().a;
    const empty = cells.findIndex((c) => !read(c)); if (empty >= 0) { const typed = read(cells[s.at]); s.at = empty; draw(); if (!typed) note('', '<p>빈칸을 채워 봐요</p>'); return; }
    if (a.kind === 'multi' && !s.got.length) return note('', '<p>알맞은 것을 눌러 봐요</p>');
    const r = judgeAnswer(a, s.got), marks = r.marks || (cells.length ? [r.ok] : null); if (marks) draw(marks);
    if (a.kind === 'pick') root.querySelectorAll('.sv-opt')[s.got].classList.add(r.ok ? 'good' : 'bad');
    if (r.ok) { finish(s.miss || s.helped ? 'help' : 'ok'); note('good', '<p>맞았어요!</p>'); return; }
    if (r.note && a.kind === 'blank') { note('', `<p>${r.note}</p>`); return; }   // 크기는 맞았으니 틀린 것으로 세지 않아요
    s.miss++; if (a.kind === 'pick') root.querySelectorAll('.sv-opt')[s.got].disabled = true;
    if (s.miss < 2) { if (marks) s.at = Math.max(0, cells.findIndex((c) => !marks[c.i])); note('bad', `<p>${r.note || '조금 달라요. 한 번 더 해 봐요.'}</p>${a.kind === 'multi' ? '' : hintHtml()}`); return; }
    const p = now(), e = exprOf(p); finish('miss'); note('bad', `<p>답은 <b>${a.kind === 'multi' ? a.right.join(', ') : p.ans}</b></p>${rich(id, p) ? pictureSolution(p) : e ? `<p>${e} 를 계산해요</p>` : ''}`);
  }
  function finish(how) { s.end = true; s.log[s.i] = how; dots(); draw(cells.length && how !== 'miss' ? now().a.blanks?.map(() => true) || [true] : undefined); $('.sv-pad').hidden = $('.sv-ok').hidden = $('.sv-hint').hidden = true; const n = $('.sv-next'); n.textContent = s.i + 1 >= s.list.length ? '다 풀었어요' : '다음 문제'; n.hidden = false; n.focus({ preventScroll: true }); }
  function next() { s.i++; if (s.i < s.list.length) return ask(); end(); }
  function end() {
    const ok = s.log.filter((x) => x !== 'miss').length, n = s.list.length; s = null; cells = [];
    root.innerHTML = `<p class="sv-end" tabindex="-1">${ok === n ? '다섯 문제를 다 맞혔어요!' : '끝까지 풀었어요!'}</p><p class="sv-stars" aria-label="${n}문제 가운데 ${ok}문제">${'★'.repeat(ok)}<span>${'★'.repeat(n - ok)}</span></p><div class="sv-row">${box ? `<a class="btn main" href="${box.href}">${box.title} 하기</a>` : ''}<button type="button" class="btn${box ? '' : ' main'} sv-go">다섯 문제 더 풀기</button></div>`;
    $('.sv-go').addEventListener('click', start); $('.sv-end').focus({ preventScroll: true }); (root.closest('section') || root).scrollIntoView({ block: 'nearest' });
  }
  const key = (e) => {
    if (!root.isConnected) return removeEventListener('keydown', key); if (!s || !root.contains(document.activeElement) || e.ctrlKey || e.metaKey || !cells.length) return;
    const k = keyOf(e); if (!k) return; const tag = e.target.className || ''; if ((e.key === 'Enter' || e.key === ' ') && e.target.tagName === 'BUTTON' && !/sv-cell/.test(tag)) return;
    if (k === '확인') { e.preventDefault(); check(); return; } const a = now().a; if ((k === ',' && a.kind !== 'list') || (k === '−' && !a.neg) || (k === '.' && !a.dec)) return; e.preventDefault(); press(k);
  };
  addEventListener('keydown', key);
}
