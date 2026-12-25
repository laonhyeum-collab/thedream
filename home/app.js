// 블록앤비트 공개용 홈페이지 — 놀이 · 수학 영상 · 문의. 로그인도, 모으는 기록도 없어요
import { KINDS, mergeApps, shown } from './list.js';
const $ = (id) => document.getElementById(id), KEEP = 'bb.home', phone = matchMedia('(max-width:760px),(orientation:portrait) and (max-width:1100px)');
const mk = (tag, cls, html, on) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; if (on) e.onclick = on; return e; };
const old = () => { try { return JSON.parse(localStorage.getItem(KEEP)) || null; } catch { return null; } };
let saved = old(), apps = shown(mergeApps(saved)), kind = '', videos = [], grade = '', at = 0;

// ---------- 놀이 ----------
const SPOTS = { d: [[59, 43], [71.5, 39], [84, 45], [61, 60], [80, 63], [70.5, 70]], m: [[22, 44], [50, 37], [78, 45], [22, 66], [78, 68], [50, 80]] };
function drawPlay() {
  const kinds = KINDS.filter(([k]) => apps.some((a) => a.k.includes(k)));
  if (!kinds.some(([k]) => k === kind)) kind = kinds.length ? kinds[0][0] : '';
  $('kinds').replaceChildren(...kinds.map(([k, n]) => { const b = mk('button', k === kind ? 'on' : '', n, () => { kind = k; drawPlay(); $('row').scrollLeft = 0; arrows(); }); b.setAttribute('aria-pressed', k === kind); return b; }));
  $('row').replaceChildren(...apps.filter((a) => a.k.includes(kind)).map((a) => { const e = mk('a', 'g', `<img src="img/${a.id}.webp" alt="" width="320" height="180"><b>${a.name}</b><span>${a.line}</span>`); e.href = a.open; return e; }));
  if (!kinds.length) $('row').append(mk('p', 'sub', '놀이를 준비하고 있어요.'));
  // 섬에는 맨 앞 여섯 개
  $('signs').replaceChildren(...apps.filter((a) => a.id !== 'math-concept').slice(0, 6).map((a, i) => { const e = mk('a', 'sign', `<img src="img/${a.id}.webp" alt="${a.name}">`), p = SPOTS[phone.matches ? 'm' : 'd'][i]; e.href = a.open; e.style.left = p[0] + '%'; e.style.top = p[1] + '%'; return e; }));
  const q = $('qa').value; $('qa').replaceChildren(...['정하지 않았어요', ...apps.map((a) => a.name), '수학 영상'].map((t) => new Option(t))); if ([...$('qa').options].some((o) => o.value === q)) $('qa').value = q;
}
function arrows() { const r = $('row'), [a, b] = document.querySelectorAll('.rowbox .ar'); a.hidden = r.scrollLeft < 8; b.hidden = r.scrollLeft + r.clientWidth > r.scrollWidth - 8; }
document.querySelectorAll('.rowbox .ar').forEach((b, i) => { b.onclick = () => $('row').scrollBy({ left: (i ? 1 : -1) * 690, behavior: 'smooth' }); });
$('row').onscroll = arrows; addEventListener('resize', arrows); phone.onchange = () => { drawPlay(); drawVideo(); arrows(); };

// ---------- 수학 영상 ----------
const PER = 6, vset = () => (saved && saved.vids) || {}, vlist = () => videos.filter((v) => !(vset()[v.id] || {}).off);
function drawVideo() {
  const all = vlist(), gs = [...new Set(all.map((v) => v.g))]; if (!gs.includes(grade)) { grade = gs[0] || ''; at = 0; }
  $('grades').replaceChildren(...gs.map((g) => { const b = mk('button', g === grade ? 'on' : '', g, () => { grade = g; at = 0; drawVideo(); }); b.setAttribute('aria-pressed', g === grade); return b; }));
  const list = all.filter((v) => v.g === grade), pages = Math.ceil(list.length / PER); at = Math.max(0, Math.min(at, pages - 1));
  $('vg').replaceChildren(...list.slice(at * PER, at * PER + PER).map((v) => mk('button', '', `<img src="math-drill/video/${v.id}.jpg" alt="" width="320" height="168"><b>${v.title}</b><small>${v.g}-${v.sem} ${v.unit}</small>`, () => watch(v))));
  if (!list.length) $('vg').append(mk('p', 'sub', '영상을 준비하고 있어요.'));
  const [a, b] = $('pager').querySelectorAll('button'); $('pager').hidden = pages < 2; a.disabled = !at; b.disabled = at >= pages - 1; $('pager').querySelector('span').textContent = `${at + 1} / ${pages}`;
  a.onclick = () => { at--; drawVideo(); }; b.onclick = () => { at++; drawVideo(); };
}
function watch(v) {
  const yt = (vset()[v.id] || {}).yt, box = $('vs'); $('vt').textContent = v.title;
  if (/^[\w-]{11}$/.test(yt || '')) { const f = mk('iframe'); f.src = `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0&playsinline=1`; f.allow = 'autoplay; fullscreen; encrypted-media'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.title = v.title; box.replaceChildren(f); }
  else { const e = mk('video'); e.src = `math-drill/video/${v.id}.mp4`; e.poster = `math-drill/video/${v.id}.jpg`; e.controls = true; e.playsInline = true; e.title = v.title; box.replaceChildren(e); e.play().catch(() => {}); }
  $('vd').showModal();
}
$('vd').onclose = () => $('vs').replaceChildren();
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
  scrollTo(0, 0); arrows();
}
addEventListener('hashchange', page);
drawPlay(); page();
fetch('videos.json').then((r) => r.json()).then((v) => { videos = v; drawVideo(); }).catch(() => drawVideo());
// 선생님이 교실 관리에서 정한 앱·묶음·순서. 못 받으면 지난번 것(처음이면 기본 목록)을 그대로 보여요
fetch('/api/home').then((r) => r.json()).then((d) => {
  if (!d.ok) return; const now = d.home || null; if (JSON.stringify(now) === JSON.stringify(saved)) return;
  saved = now; try { localStorage.setItem(KEEP, JSON.stringify(now)); } catch { /* 이번만 */ }
  apps = shown(mergeApps(saved)); drawPlay(); drawVideo(); arrows();
}).catch(() => {});
