// 📺 교안(TV) — 첫 장면(도착)·마지막 장면(항구)은 나라 맵이 크게, 수업 장면은 나라 무늬 테두리만 살짝.
// 장면 글은 주차 내용 파일(tv)에서 와요. ?class=반코드 (또는 ?week=1 · ?season=winter)
import { Account } from '../account.js';
import '../../friends/friends.js';
import { createWorld } from './scene3d.js';
import { today, paint, SEASON_NAME, nextHtml } from './world.js';

const $ = (s) => document.querySelector(s);
const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const q = new URLSearchParams(location.search);
let cls = null;
if (q.get('class')) { try { cls = ((await Account.classList()).classes || []).find((c) => c.code === q.get('class')) || null; } catch { /* 저장소 없이도 */ } }
if (!cls) cls = q.get('season') ? { kind: 'special', season: q.get('season') } : { kind: 'regular', week: +q.get('week') || 1 };
const T = await today(cls), C = T.content, th = T.theme;
paint(th);
document.title = `교안 · ${T.kind === 'regular' ? `${T.week}주차 ${th.name}` : `${SEASON_NAME[T.season] || ''} 특강`}`;

let W = null;
function world(port, shift) { if (W) { W.stop(); $('#bg').replaceChildren(); } W = createWorld($('#bg'), th, { port, dist: shift ? 48 : 40, el: 0.55, shift }); return W; }
const head = T.kind === 'regular' ? `${T.week}주차 · ${th.name}` : `${SEASON_NAME[T.season] || ''} 특강`;
const SCENES = C.tv.map((s) => () => {
  const st = $('#stage');
  if (s.kind === 'arrive') {
    world(T.kind === 'regular', 0.24);
    st.innerHTML = `<div class="fade"></div><div class="cover"><span class="ui-tag"><span class="flag">${th.flag || ''}</span>${esc(head)}</span><h1>${esc(C.title || th.hello)}</h1><p class="lead">${esc(th.hello)} · ${esc(th.fact)}</p><span class="goal">🎯 ${esc(C.goal)}</span></div>`;
  } else if (s.kind === 'lesson') {
    if (W) { W.stop(); W = null; $('#bg').replaceChildren(); }
    st.innerHTML = `<div class="paper ${esc(th.pattern)}"><h2><span class="flag">${th.flag || ''}</span>${esc(s.title)}</h2><ol>${s.lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ol><div class="buddy">${s.say ? `<p class="bubble">${esc(s.say)}</p>` : ''}<ttok-friend size="200" key="world-guide" mood="cheer"></ttok-friend></div></div>`;
  } else if (s.kind === 'port') {
    const w = world(true);
    st.innerHTML = `<div class="title" style="top:22%"><h1>⛵ 출발!</h1><div class="next">${nextHtml(T.week)}</div></div>`;
    setTimeout(() => w.sail(), 600);
  } else {
    world(false);
    st.innerHTML = `<div class="title"><h1>오늘도 멋졌어요! 👏</h1><p>${esc(th.hello)}</p></div>`;
  }
});
let i = 0;
function go(n) { i = Math.max(0, Math.min(SCENES.length - 1, n)); SCENES[i](); $('#pg').textContent = `${i + 1} / ${SCENES.length}`; }
$('#prev').onclick = () => go(i - 1); $('#next').onclick = () => go(i + 1);
addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === ' ') go(i + 1); if (e.key === 'ArrowLeft') go(i - 1); });
go(+q.get('scene') - 1 || 0);
