// 🪄 「교안 만들기」 기본 템플릿 — 내용(JSON)만 넣으면 교안 쪽이 만들어져요.
//   표지 → 목표 → (앱 열기) → 활동 → 미션 → 정리(확인 문제 · 오늘 배운 것)
//   모양을 바꾸고 싶으면 이 파일과 auto.css 만 고치면, 이미 만든 교안까지 한꺼번에 바뀌어요.
import { drawQrs } from './shell.js';

export const SUBJECTS = [
  { id: 'entry', name: '엔트리', cat: 'coding', emoji: '🧩' },
  { id: 'game', name: '게임 만들기', cat: 'coding', emoji: '🎮' },
  { id: 'lego', name: '레고 스파이크', cat: 'coding', emoji: '🧱' },
  { id: 'vibe', name: '바이브코딩', cat: 'coding', emoji: '💬' },
  { id: 'ppt', name: '파워포인트', cat: 'make', emoji: '🖼️' },
  { id: 'invent', name: '만들기·발명', cat: 'make', emoji: '💡' },
  { id: 'math', name: '수학', cat: 'math', emoji: '➗' },
  { id: 'music', name: '음악', cat: 'music', emoji: '🎵' },
  { id: 'play', name: '놀이', cat: 'play', emoji: '🎲' },
  { id: 'life', name: '생활', cat: 'life', emoji: '🌱' },
  { id: 'etc', name: '기타', cat: 'common', emoji: '📚' },
];
export const subjectOf = (id) => SUBJECTS.find((s) => s.id === id) || SUBJECTS[SUBJECTS.length - 1];
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const str = (v, n) => String(v ?? '').replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ').trim().slice(0, n);
const list = (v, max, f) => (Array.isArray(v) ? v : []).slice(0, max).map(f);
const lines = (v, max, n) => list(v, max, (x) => str(x, n)).filter(Boolean);

// 빠진 칸이 있어도 화면이 깨지지 않게 모양을 맞춰요
export function normalize(c) {
  c = c && typeof c === 'object' ? c : {};
  return {
    title: str(c.title, 30) || '새 교안', sub: str(c.sub, 60), emoji: str(c.emoji, 8), memo: str(c.memo, 600),
    goals: list(c.goals, 4, (g) => ({ emoji: str(g?.emoji, 8) || '🎯', text: str(g?.text, 60) })).filter((g) => g.text),
    acts: list(c.acts, 8, (a) => ({ title: str(a?.title, 30), emoji: str(a?.emoji, 8) || '✏️', minutes: Math.max(0, Math.min(90, Math.round(+a?.minutes) || 0)), steps: lines(a?.steps, 6, 90), point: str(a?.point, 60), tip: str(a?.tip, 120), memo: str(a?.memo, 600) })).filter((a) => a.title || a.steps.length),
    missions: list(c.missions, 3, (m) => ({ title: str(m?.title, 30), emoji: str(m?.emoji, 8) || '🏆', steps: lines(m?.steps, 5, 80) })).filter((m) => m.title || m.steps.length),
    quiz: list(c.quiz, 5, (q) => { const opts = lines(q?.opts, 3, 40); return { q: str(q?.q, 120), opts, a: Math.max(0, Math.min(opts.length - 1, Math.round(+q?.a) || 0)), why: str(q?.why, 120) }; }).filter((q) => q.q && q.opts.length > 1),
    learned: list(c.learned, 4, (l) => ({ emoji: str(l?.emoji, 8) || '⭐', word: str(l?.word, 20), text: str(l?.text, 50) })).filter((l) => l.word || l.text),
  };
}

// 글이 많아도 화면 밖으로 넘치지 않게 글자를 조금씩 줄여요
function shrink(root) {
  const pg = root.querySelector('.pg'); if (!pg) return;
  for (let k = 1; k >= 0.4; k -= 0.05) {
    pg.style.setProperty('--k', k.toFixed(2));
    const over = [pg, ...pg.querySelectorAll('[data-fit]')].some((el) => el.scrollHeight > el.clientHeight + 2 || el.scrollWidth > el.clientWidth + 2);
    if (!over) return;
  }
}

const KID = (i) => new URL(`../../games/entry-playground/img/kid-${i}.webp`, import.meta.url).href;
const li = (a) => a.map((s) => `<li>${esc(s)}</li>`).join('');

// meta: { subject, course, school, grade, n, app: { url, label } }  →  { pages, quiz }
export function buildPages(content, meta) {
  const c = normalize(content), sub = subjectOf(meta.subject), em = esc(c.emoji || sub.emoji);
  const pages = [];
  const add = (id, html, extra = {}) => pages.push({ id, html, memo: '', ...extra, onShow: (root) => { drawQrs(root); shrink(root); } });

  add('cover', () => `<section class="pg au-cover">
    <div class="au-txt" data-fit><span class="tag">${sub.emoji} ${esc(meta.course || sub.name)}${meta.n ? ` · ${+meta.n}차시` : ''}</span>
      <h1>${esc(c.title)}</h1>${c.sub ? `<p class="au-sub">${esc(c.sub)}</p>` : ''}
      <p class="au-who">${[meta.grade, meta.school].filter(Boolean).map(esc).join(' · ')}</p></div>
    <div class="au-pic"><i class="au-sun"></i><b class="au-em">${em}</b><i class="au-hill"></i><img class="k0" src="${KID(0)}" alt=""><img class="k1" src="${KID(1)}" alt=""></div>
  </section>`, { memo: c.memo });

  if (c.goals.length) add('goal', () => `<section class="pg"><span class="tag y">오늘의 목표</span><h2>오늘 이걸 할 수 있어요</h2>
    <div class="au-cards" style="--n:${c.goals.length}">${c.goals.map((g) => `<div class="card" data-fit><i data-fit>${esc(g.emoji)}</i><b>${esc(g.text)}</b></div>`).join('')}</div></section>`);

  if (meta.app?.url) add('open', () => `<section class="pg"><span class="tag">준비</span><h2>앱을 열어요</h2>
    <div class="row"><div class="col" style="justify-content:center"><ul class="check"><li>QR을 찍거나 주소를 넣어요</li><li><b>${esc(meta.app.label)}</b> 화면이 보이면 준비 끝!</li></ul></div>
    <div class="col card getcard"><b class="big">${esc(meta.app.label)}</b><div class="qr" data-qr="${esc(meta.app.url)}"></div><div class="url">${esc(meta.app.url.replace(/^https?:\/\//, ''))}</div></div></div></section>`);

  c.acts.forEach((a, i) => add(`act${i + 1}`, () => `<section class="pg"><div class="au-head"><span class="tag">활동 ${i + 1}</span>${a.minutes ? `<span class="tag y">⏱ ${a.minutes}분</span>` : ''}</div><h2>${esc(a.title)}</h2>
    <div class="row"><div class="col au-steps" data-fit><ul class="check">${li(a.steps)}</ul>${a.tip ? `<div class="tip">💡 ${esc(a.tip)}</div>` : ''}</div>
    <div class="au-side" data-fit><b class="au-num">${i + 1}</b><i>${esc(a.emoji)}</i>${a.point ? `<p>${esc(a.point)}</p>` : ''}</div></div></section>`, { memo: a.memo }));

  if (c.missions.length) add('mission', () => `<section class="pg"><span class="tag g">미션 코너</span><h2>🎯 다 한 친구는 미션 도전!</h2>
    <div class="au-miss" style="--n:${c.missions.length}">${c.missions.map((m, i) => `<div class="card" data-fit><i>${esc(m.emoji)}</i><b>미션 ${i + 1} · ${esc(m.title)}</b><ol>${li(m.steps)}</ol></div>`).join('')}</div></section>`);

  if (c.quiz.length) add('quiz', () => `<section class="pg${c.quiz.some((q) => q.q.length > 48 || q.why.length > 48 || q.opts.some((o) => o.length > 18)) ? ' long' : ''}"><span class="tag g">정리 · 확인 문제</span><div id="quiz" class="quiz"></div></section>`);

  if (c.learned.length) add('end', () => `<section class="pg"><span class="tag">정리</span><h2>오늘 배운 것</h2>
    <div class="au-cards low" style="--n:${c.learned.length}">${c.learned.map((l) => `<div class="card" data-fit><i data-fit>${esc(l.emoji)}</i><b>${esc(l.word)}</b><span>${esc(l.text)}</span></div>`).join('')}</div>
    <div class="card au-star"><span class="big"><b>오늘 내 실력은?</b></span><span class="stars5" id="stars5">☆☆☆☆☆</span></div></section>`);

  return { pages, quiz: c.quiz.map((q) => ({ q: esc(q.q), opts: q.opts.map((o) => [null, esc(o)]), a: q.a, why: esc(q.why) })) };
}
