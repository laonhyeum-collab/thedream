// 문제 풀기 화면: 다섯 문제. 틀리면 그림 힌트, 두 번 틀리면 풀이를 같이 보고 비슷한 문제를 한 번 더 풀어요
import { fields, judge, hint, solution, makeSet, listNote } from './quiz.js';
import { makePad, edit, keyOf } from './pad.js';
import { LEVELS } from './units.js';
import { show, conceptHref } from './app.js';
const $ = (id) => document.getElementById(id), it = (h) => h.replace(/(?<![<\/\w])x(?!\w)/g, '<i>x</i>');
let s = null;
export function startQuiz({ box, level }, done) {
  const all = makeSet(window.MD_GEN, box.id, level + 1, 9); s = { box, level, done, list: all.slice(0, 5), spare: all.slice(5, 7), i: 0, log: [], first: 5 }; show('quiz'); ask();
}
function ask() {
  const p = s.list[s.i], f = fields(p); s.f = f; s.v = f.map(() => ''); s.at = 0; s.miss = 0; s.helped = false; s.end = false;
  $('q-where').textContent = `${s.box.name} · ${LEVELS[s.level]}${s.i >= s.first ? ' · 비슷한 문제 한 번 더' : ''}`; $('q-text').innerHTML = p.q.replace(/ =$/, ' = ?'); $('q-fig').innerHTML = p.svg || '';
  $('q-dots').replaceChildren(...s.list.map((_, i) => { const li = document.createElement('li'); li.className = i === s.i ? 'now' : s.log[i] || ''; return li; }));
  $('q-fields').replaceChildren(...f.map((q, i) => { const l = document.createElement('label'); if (q.list) l.className = 'long'; if (q.pre) l.insertAdjacentHTML('beforeend', `<span>${it(q.pre)}</span>`); const o = document.createElement('output'); o.setAttribute('aria-label', `${q.pre || '답'} 칸`); o.addEventListener('click', () => { if (!s.end) { s.at = i; draw(); } }); l.append(o); if (q.post) l.append(q.post); return l; }));
  makePad($('q-pad'), press, { minus: s.box.id.startsWith('m'), comma: !!f[0].list }); $('q-note').hidden = true; $('q-pad').hidden = $('q-ok').hidden = $('q-hint').hidden = false; $('q-next').hidden = true; draw(); $('q-text').focus({ preventScroll: true });
}
const outs = () => [...$('q-fields').querySelectorAll('output')];
function draw(marks) { outs().forEach((o, i) => { o.textContent = s.v[i] || ' '; o.className = marks ? (marks[i] ? 'good' : 'bad') : i === s.at && !s.end ? 'on' : ''; }); }
function press(k) { if (s.end) return; const q = s.f[s.at]; s.v[s.at] = edit(s.v[s.at], k, { list: !!q.list }); draw(); }
function note(kind, html) { const n = $('q-note'); n.className = `note ${kind}`; n.innerHTML = html; n.hidden = false; }
const hintHtml = (p) => { const h = hint(p); return `<p>${it(h.text)}</p>${h.html}`; };
$('q-hint').addEventListener('click', () => { if (s.end) return; s.helped = true; note('', hintHtml(s.list[s.i])); });
function check() {
  if (s.end) return next(); const p = s.list[s.i], k = s.v.findIndex((v) => !v); if (k >= 0) { s.at = k; draw(); note('', '<p>빈칸을 채워 봐요</p>'); return; }
  const m = judge(p, s.v); draw(m);
  if (m.every(Boolean)) { finish(s.miss || s.helped ? 'help' : 'ok'); note('good', `<p>맞았어요!</p>${s.helped || s.miss ? solution(p) : ''}`); return; }
  s.miss++; if (s.miss === 1 || (s.f[0].list && s.miss < 3)) { s.at = m.indexOf(false); note('bad', `<p>${s.f[0].list ? listNote(p, s.v[0]) : hint(p).html ? '조금 달라요. 그림을 보고 다시 해 봐요.' : '조금 달라요. 다시 생각해 봐요.'}</p>${s.f[0].list ? '' : hintHtml(p)}`); return; }
  finish('miss'); note('bad', `<p>답은 ${p.ans} 예요. 같이 볼까요?</p>${solution(p)}`); if (s.spare.length) { s.list.push(s.spare.shift()); }
}
function finish(how) { s.end = true; s.log[s.i] = how; $('q-pad').hidden = $('q-ok').hidden = $('q-hint').hidden = true; const last = s.i + 1 >= s.list.length && !(how === 'miss' && s.spare.length); $('q-next').textContent = last ? '다 풀었어요' : '다음 문제'; $('q-next').hidden = false; $('q-next').focus({ preventScroll: true }); }
function next() { if (++s.i < s.list.length) return ask(); end(); }
function end() {
  s.done(); const ok = s.log.filter((x) => x !== 'miss').length; $('e-title').textContent = s.log.every((x) => x === 'ok') ? '모두 혼자 힘으로 풀었어요!' : '끝까지 풀었어요!'; $('e-line').textContent = `${s.list.length}문제 가운데 ${ok}문제를 맞혔어요. 이제 게임에서 써 봐요.`;
  $('e-list').replaceChildren(...s.list.map((p, i) => { const li = document.createElement('li'); li.className = s.log[i]; li.innerHTML = `<span>${p.q.replace(/ =$/, '')}</span><span class="st">${{ ok: '혼자 맞힘', help: '힌트로 맞힘', miss: '같이 풀이 봄' }[s.log[i]]}</span><span class="a">답 ${p.ans}</span>`; return li; }));
  $('e-game').textContent = `게임하기 · ${s.box.title}`; $('e-concept').href = conceptHref(s.box); show('qend', 'e-title'); s = null;
}
$('q-ok').addEventListener('click', check); $('q-next').addEventListener('click', next);
addEventListener('keydown', (e) => { if (!s || $('quiz').hidden || e.ctrlKey || e.metaKey) return; const k = keyOf(e); if (!k || (e.target.tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' '))) return; e.preventDefault(); if (k === '확인') check(); else if (k !== ',' || s.f[0].list) press(k); });
