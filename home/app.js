// 블록앤비트 공개용 홈페이지 — 첫 화면(블록 네 칸) · 수학 · 코딩 · 사고력 · 문의. 에듀랜드는 games/eduland 로 가요. 로그인도, 모으는 기록도 없어요
import { INSTA, MAIL, STUFF, ytOf } from './list.js';
import { APPS, homePicks } from './games/eduland/js/catalog.js';
const $ = (id) => document.getElementById(id), KEEP = 'bb.home', KEEP2 = 'bb.edu';
const mk = (tag, cls, html, on) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; if (on) e.onclick = on; return e; };
const old = (k) => { try { return JSON.parse(localStorage.getItem(k)) || null; } catch { return null; } }, keep = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* 이번만 */ } };
let saved = old(KEEP), edu = old(KEEP2), units = [], games = new Map(), grade = ''; try { grade = sessionStorage.getItem('bb.g') || ''; } catch { /* 처음 학년부터 */ }

// ---------- 코딩 · 사고력: 관리자 앱에서 고른 놀이. 자료(STUFF)가 있으면 그 위에 놓아요 ----------
function drawGames() {
  const picks = homePicks(edu);
  document.querySelectorAll('.games').forEach((box) => { const L = picks[box.dataset.c].map((id) => APPS.find((a) => a.id === id)); box.replaceChildren(...L.map((a) => { const e = mk('a', 'game', `<img src="thumbs/${a.id}.jpg" alt="" width="480" height="270" loading="lazy"><b>${a.name}</b>`); e.href = a.path; e.addEventListener('click', () => { try { sessionStorage.setItem('bb.k', box.dataset.c); } catch { /* 없어도 돼요 */ } }); return e; })); if (!L.length) box.append(mk('p', 'none', '새 놀이를 고르고 있어요. 다른 칸을 먼저 둘러보세요.')); });
  document.querySelectorAll('.stuff').forEach((box) => { const L = STUFF[box.dataset.c]; box.hidden = !L.length; box.replaceChildren(...L.map((x) => { const e = mk('a', '', `<b>${x.title}</b><span>${x.line || ''}</span>`); e.href = x.open; return e; })); });
  const q = $('qa').value; $('qa').replaceChildren(...['정하지 않았어요', '수학 개념과 영상', '에듀랜드', ...new Set(Object.values(picks).flat())].map((t) => new Option((APPS.find((a) => a.id === t) || { name: t }).name))); if ([...$('qa').options].some((o) => o.value === q)) $('qa').value = q;
}
// ---------- 수학: 단원마다 개념 → 영상 → 놀이. 없는 것은 보이지 않아요 ----------
const vset = () => (saved && saved.vids) || {}, seen = (u) => u.v.filter((id) => ytOf(id, vset()) && !(vset()[id] || {}).off);   // 유튜브에 올린(선생님이 확인한) 영상만 세요
function drawMath() {
  if (!units.length) return; const gs = [...new Set(units.map((u) => u.g))]; if (!gs.includes(grade)) grade = gs[0] || '';
  $('grades').replaceChildren(...gs.map((g) => { const b = mk('button', g === grade ? 'on' : '', g, () => { grade = g; try { sessionStorage.setItem('bb.g', g); } catch { /* 없어도 돼요 */ } drawMath(); }); b.type = 'button'; b.setAttribute('aria-pressed', g === grade); return b; }));
  $('units').replaceChildren(...[1, 2].map((sem) => { const L = units.filter((u) => u.g === grade && u.sem === sem); if (!L.length) return ''; const box = mk('section', 'sem', `<h3>${sem}학기</h3>`), ol = mk('ol'); box.append(ol);
    ol.append(...L.map((u) => { const v = seen(u), g = games.get(u.u), to = `math-drill/concept.html#u=${u.u}`, li = mk('li', '', `<b>${u.unit}</b><div class="steps"><a class="c" href="${to}">개념</a>${v.length ? `<a class="v" href="${to}&at=v">영상</a>` : ''}${g ? `<a class="g" href="${to}&at=g">놀이</a>` : ''}</div>`); if (g) { const im = mk('img'); im.src = `games/math-box/img/${g.game}.jpg`; im.alt = ''; im.loading = 'lazy'; li.prepend(im); } else { const im = mk('img', 'fig'); im.src = 'data:image/svg+xml,' + encodeURIComponent(u.fig); im.alt = ''; li.prepend(im); } return li; })); return box; }));
}
document.querySelectorAll('dialog').forEach((d) => { d.querySelector('[data-x]').onclick = () => d.close(); d.addEventListener('click', (e) => { if (e.target === d) d.close(); }); });
$('privacy').onclick = () => $('pd').showModal();

// ---------- 문의 ----------
if (INSTA) { $('insta').href = INSTA; $('insta').hidden = false; }
if (MAIL) { const a = $('mailto').querySelector('a'); a.href = `mailto:${MAIL}?subject=${encodeURIComponent('블록앤비트 문의')}`; a.textContent = MAIL; $('mailto').hidden = false; }
$('qf').onsubmit = async (e) => {
  e.preventDefault(); const t = $('qt').value.trim(), m = $('qm').value.trim(), s = $('qs');
  const bad = !t ? ['qt', '내용을 적어 주세요.'] : !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(m) ? ['qm', '답장 받을 메일을 확인해 주세요.'] : !$('qc').checked ? ['qc', '어른 확인과 동의를 눌러 주세요.'] : null;
  s.className = bad ? 'bad' : ''; if (bad) { s.textContent = bad[1]; $(bad[0]).focus(); return; }
  $('qb').disabled = true; s.textContent = '보내는 중이에요…';
  try {
    const r = await fetch('/api/ask', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ who: $('qw').value, app: $('qa').value, text: t, mail: m, hp: $('qh').value }) }), d = await r.json();
    if (!d.ok) throw new Error(d.error || '');
    $('qt').value = $('qm').value = ''; $('qc').checked = false; s.className = 'ok'; s.textContent = '문의를 잘 받았어요. 메일로 답장할게요.';
  } catch (x) { s.className = 'bad'; s.textContent = /[가-힣]/.test(x.message) ? x.message : '지금은 보내지 못했어요. 적은 글은 그대로 있으니 잠시 뒤 다시 눌러 주세요.'; }
  $('qb').disabled = false;
};

// ---------- 화면(주소가 없으면 첫 화면. #math · #code · #think · #ask, 뒤로 가기도 돼요. 예전 주소도 이어 줘요) ----------
const PAGES = ['home', 'math', 'code', 'think', 'ask'], WAS = { video: 'math', play: 'home' };
function page() {
  const h = location.hash.slice(1), p = PAGES.includes(h) ? h : WAS[h] || 'home';
  for (const k of PAGES) $('pg-' + k).hidden = k !== p; document.body.dataset.p = p;
  $('on').querySelectorAll('a').forEach((a) => { const on = a.hash === '#' + p; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  scrollTo(0, 0);
}
addEventListener('hashchange', page);
// 에듀랜드는 관리자 앱에서 열었을 때만 들어가요
function gate() { const on = !!(edu && edu.open); document.querySelectorAll('a.edu').forEach((a) => { if (on) { a.href = 'games/eduland/'; a.removeAttribute('aria-disabled'); } else { a.removeAttribute('href'); a.setAttribute('aria-disabled', 'true'); } }); $('toEdu').querySelector('p').textContent = on ? '걸어 다니며 고르는 놀이공원' : '놀이공원을 꾸미고 있어요'; }
drawGames(); gate(); page();
import('./games/math-box/js/units.js').then(({ BOXES }) => { games = new Map(BOXES.map((b) => [b.id, b])); drawMath(); }).catch(() => {});
fetch('units.json').then((r) => r.json()).then((v) => { units = v; drawMath(); }).catch(() => {});
// 선생님이 정한 것(영상 · 고른 놀이). 못 받으면 지난번 것을 그대로 보여요
fetch('/api/home').then((r) => r.json()).then((d) => { if (!d.ok) return; saved = d.home || null; edu = d.edu || null; keep(KEEP, saved); keep(KEEP2, edu); drawGames(); gate(); drawMath(); }).catch(() => {});
