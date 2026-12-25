// 블록앤비트 공개용 홈페이지 — 놀이 · 수학 영상 · 문의. 로그인도, 모으는 기록도 없어요
import { KINDS, mergeApps, shown, ytOf } from './list.js';
const $ = (id) => document.getElementById(id), KEEP = 'bb.home', phone = matchMedia('(max-width:760px),(orientation:portrait) and (max-width:1100px)');
const mk = (tag, cls, html, on) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; if (on) e.onclick = on; return e; };
const old = () => { try { return JSON.parse(localStorage.getItem(KEEP)) || null; } catch { return null; } };
let saved = old(), apps = shown(mergeApps(saved)), kind = '', units = [], maths = [], grade = '', at = 0;

// ---------- 놀이 ----------
const SPOTS = { d: [[59, 43], [71.5, 39], [84, 45], [61, 60], [80, 63], [70.5, 70]], m: [[22, 44], [50, 37], [78, 45], [22, 66], [78, 68], [50, 80]] };
function drawPlay() {
  const kinds = KINDS.filter(([k]) => apps.some((a) => a.k.includes(k)));
  if (!kinds.some(([k]) => k === kind)) kind = kinds.length ? kinds[0][0] : '';
  $('kinds').replaceChildren(...kinds.map(([k, n]) => { const b = mk('button', k === kind ? 'on' : '', n, () => { kind = k; drawPlay(); }); b.setAttribute('aria-pressed', k === kind); return b; }));
  // 수학은 놀이상자 하나 대신 단원 놀이를 하나씩 바로 보여요
  const cards = apps.filter((a) => a.k.includes(kind)).flatMap((a) => (a.id === 'math-box' && kind === 'math' && maths.length ? maths : [{ ...a, img: `img/${a.id}.webp` }]));
  $('row').replaceChildren(...cards.map((a) => { const e = mk('a', 'g', `<img src="${a.img}" alt="" width="320" height="180" loading="lazy"><b>${a.name}</b><span>${a.line}</span>`); e.href = a.open; return e; }));
  if (!kinds.length) $('row').append(mk('p', 'sub', '놀이를 준비하고 있어요.'));
  // 섬에는 맨 앞 여섯 개
  $('signs').replaceChildren(...apps.slice(0, 6).map((a, i) => { const e = mk('a', 'sign', `<img src="img/${a.id}.webp" alt="${a.name}">`), p = SPOTS[phone.matches ? 'm' : 'd'][i]; e.href = a.open; e.style.left = p[0] + '%'; e.style.top = p[1] + '%'; return e; }));
  const q = $('qa').value; $('qa').replaceChildren(...['정하지 않았어요', ...apps.map((a) => a.name), '수학 영상'].map((t) => new Option(t))); if ([...$('qa').options].some((o) => o.value === q)) $('qa').value = q;
}
phone.onchange = () => { drawPlay(); drawVideo(); };

// ---------- 수학 영상: 단원을 누르면 개념과 영상이 함께 나와요 ----------
// 유튜브에 올린(선생님이 확인한) 영상만 세요. 영상이 없는 단원은 개념만 보여요
const PER = 6, vset = () => (saved && saved.vids) || {}, seen = (u) => u.v.filter((id) => ytOf(id, vset()) && !(vset()[id] || {}).off);
function drawVideo() {
  const gs = [...new Set(units.map((u) => u.g))]; if (!gs.includes(grade)) { grade = gs[0] || ''; at = 0; }
  $('grades').replaceChildren(...gs.map((g) => { const b = mk('button', g === grade ? 'on' : '', g, () => { grade = g; at = 0; drawVideo(); }); b.setAttribute('aria-pressed', g === grade); return b; }));
  const list = units.filter((u) => u.g === grade), pages = Math.ceil(list.length / PER); at = Math.max(0, Math.min(at, pages - 1));
  $('vg').replaceChildren(...list.slice(at * PER, at * PER + PER).map((u) => {
    const v = seen(u), e = mk('a', v.length ? 'has' : 'fig', `<img alt="" width="320" height="168"><b>${u.unit}</b><small>${u.g}-${u.sem} ${v.length ? `· 개념과 영상 ${v.length}편` : '<i>영상 곧 열려요</i>'}</small>`);
    e.firstChild.src = v.length ? `math-drill/video/${v[0]}.jpg` : 'data:image/svg+xml,' + encodeURIComponent(u.fig); e.href = `math-drill/concept.html#u=${u.u}`; return e;
  }));
  if (!list.length) $('vg').append(mk('p', 'sub', '곧 열려요.'));
  const [a, b] = $('pager').querySelectorAll('button'); $('pager').hidden = pages < 2; a.disabled = !at; b.disabled = at >= pages - 1; $('pager').querySelector('span').textContent = `${at + 1} / ${pages}`;
  a.onclick = () => { at--; drawVideo(); }; b.onclick = () => { at++; drawVideo(); };
}
document.querySelectorAll('dialog').forEach((d) => { d.querySelector('[data-x]').onclick = () => d.close(); d.addEventListener('click', (e) => { if (e.target === d) d.close(); }); });
$('privacy').onclick = () => $('pd').showModal();

// ---------- 문의 ----------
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

// ---------- 화면 셋 (주소 #play · #video · #ask, 뒤로 가기도 돼요) ----------
function page() {
  const p = ['play', 'video', 'ask'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'play';
  for (const k of ['play', 'video', 'ask']) $('pg-' + k).hidden = k !== p;
  $('on').querySelectorAll('a').forEach((a) => { const on = a.hash === '#' + p; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  scrollTo(0, 0);
}
addEventListener('hashchange', page);
drawPlay(); page();
import('./games/math-box/js/units.js').then(({ BOXES }) => {
  const g = (b) => b.where.replace(/^(초|중)\D*(\d)\D+(\d).*$/, '$1$2-$3');
  maths = BOXES.map((b) => ({ name: b.title, line: `${g(b)} ${b.name}`, img: `games/math-box/img/${b.game}.jpg`, open: `games/math-box/#u=${b.id}` })).map((x, i) => [x, i]).sort((a, b) => { const p = a[0].line.slice(0, 4), q = b[0].line.slice(0, 4); return (q[0] === '초') - (p[0] === '초') || p.localeCompare(q) || a[1] - b[1]; }).map((x) => x[0]); drawPlay();
}).catch(() => {});
fetch('units.json').then((r) => r.json()).then((v) => { units = v; drawVideo(); }).catch(() => drawVideo());
// 선생님이 교실 관리에서 정한 앱·묶음·순서. 못 받으면 지난번 것(처음이면 기본 목록)을 그대로 보여요
fetch('/api/home').then((r) => r.json()).then((d) => {
  if (!d.ok) return; const now = d.home || null; if (JSON.stringify(now) === JSON.stringify(saved)) return;
  saved = now; try { localStorage.setItem(KEEP, JSON.stringify(now)); } catch { /* 이번만 */ }
  apps = shown(mergeApps(saved)); drawPlay(); drawVideo();
}).catch(() => {});
