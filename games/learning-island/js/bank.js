// 배움섬 공통 문제 은행 — 수업 활동지 문제를 그대로 써요(새 내용 추가 없음)
// 파일: 수업 게임은 games/<id>/data/worksheet.json, 교안 활동지는 file(games/ 기준 경로)
// 문제 형식: choice(고르기) · ox · blank(빈칸) · order(순서). 활동지의 write(글쓰기)는 게임에서 빼요.
// subject: 반 수업 과목(선생님 페이지에서 반마다 정해요). 그 과목 묶음만 문제로 나와요
export const SOURCES = [
  { id: 'robot-maze', label: '코딩 ① 순차', subject: 'coding' },
  { id: 'snow-match', label: '코딩 ② 반복', subject: 'coding' },
  { id: 'signal-tap', label: '코딩 ③ 조건', subject: 'coding' },
  // 레고 사이언스(교안 마무리 활동지): 새 차시는 lessons/에 파일을 넣고 한 줄 추가. 맨 아래가 「오늘 수업」
  { id: 'lego-31', label: '레고 깃털·모피·가족', subject: 'lego', file: 'learning-island/lessons/lego-31.json' },
];
export const fileOf = (s) => s.file || `${s.id}/data/worksheet.json`;
export const NO_QUESTIONS = '오늘의 문제 없음';
// 주소의 subj(배움섬이 넘겨줘요). 없으면 코딩
export function subjectOf(search = globalThis.location?.search || '') {
  const v = new URLSearchParams(search).get('subj') || '';
  return /^[a-z0-9-]{1,20}$/.test(v) ? v : 'coding';
}
export const hasSubject = (subject) => SOURCES.some((s) => s.subject === subject);
export const SUBJ_KO = { coding: '코딩', lego: '레고', itq: 'ITQ', ppt: '파워포인트', vibe: '바이브코딩', etc: '기타' };
// 문제 은행에 들어온 묶음(들어온 순서 = 고른 순서, 맨 끝이 오늘 수업)
export function sourcesOf(bank) { const m = new Map(); for (const q of bank) if (!m.has(q.src)) m.set(q.src, { id: q.src, label: q.tag }); return [...m.values()]; }
// 반 저장소에 묻기(배움섬에서 로그인한 아이). 연결이 없으면 null
const cloudAsk = (p) => import('./cloud.js').then((m) => m.roomCall(p, 10000)).catch(() => null);
export const TYPE_KO = { choice: '고르기', ox: 'OX', blank: '빈칸', order: '순서' };

export function normalize(raw, src) {
  const out = [];
  (raw?.questions || []).forEach((q, i) => {
    const base = { id: `${src.id}-${i + 1}`, src: src.id, tag: src.label, q: String(q.q || ''), why: String(q.why || ''), map: Array.isArray(q.map) ? q.map : null };
    if (q.type === 'choice' && Array.isArray(q.options) && Number.isInteger(q.answer) && q.options[q.answer] != null) out.push({ ...base, type: 'choice', options: q.options.map(String), answer: q.answer });
    else if (q.type === 'ox' && typeof q.answer === 'boolean') out.push({ ...base, type: 'ox', answer: q.answer });
    else if (q.type === 'blank' && Array.isArray(q.answer) && q.answer.length) out.push({ ...base, type: 'blank', answer: q.answer.map(String) });
    else if (q.type === 'order' && Array.isArray(q.items) && q.items.length > 1) out.push({ ...base, type: 'order', items: q.items.map(String) });
  });
  return out;
}
const clean = (s) => String(s).replace(/\s+/g, '').toLowerCase();
// 정답 확인: choice → 번호, ox → true/false, blank → 글자(띄어쓰기 무시), order → 순서 배열
export function isRight(q, v) {
  if (q.type === 'choice') return Number(v) === q.answer;
  if (q.type === 'ox') return v === q.answer;
  if (q.type === 'blank') return q.answer.some((a) => clean(a) === clean(v));
  if (q.type === 'order') return Array.isArray(v) && v.length === q.items.length && v.every((x, i) => x === q.items[i]);
  return false;
}
export function answerText(q) {
  if (q.type === 'choice') return q.options[q.answer];
  if (q.type === 'ox') return q.answer ? 'O' : 'X';
  if (q.type === 'blank') return q.answer[0];
  if (q.type === 'order') return q.items.join(' → ');
  return '';
}
export function rng(seed) { let s = (seed >>> 0) || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
export function shuffle(arr, r = Math.random) { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// 한 판 문제: 수업 묶음마다 고르게 섞어 n개(문제가 모자라면 있는 만큼)
export function pickRound(all, n = 10, r = Math.random, types = null) {
  const pool = types ? all.filter((q) => types.includes(q.type)) : all;
  const bySrc = new Map();
  for (const q of shuffle(pool, r)) { if (!bySrc.has(q.src)) bySrc.set(q.src, []); bySrc.get(q.src).push(q); }
  const lists = [...bySrc.values()], out = [];
  while (out.length < n && lists.some((l) => l.length)) for (const l of lists) if (l.length && out.length < n) out.push(l.shift());
  return out;
}
// 브라우저: 이 반 과목의 활동지를 불러와요
// 1) 선생님이 이 반에 고른 「이번 주 수업」(드라이브 문제 파일) → 2) 없으면 앱에 들어 있는 문제
export async function loadBank(base = new URL('../../', import.meta.url), fetchImpl = globalThis.fetch, subject = subjectOf(), remote = cloudAsk) {
  if (remote) {
    try {
      const r = await remote({ action: 'lessonBank' });
      const all = [];
      for (const l of (r && Array.isArray(r.lessons) ? r.lessons : [])) {
        const id = 'L-' + String(l.id || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40);
        all.push(...normalize(l, { id, label: `${SUBJ_KO[r.subject || subject] || ''} ${String(l.title || '')}`.trim(), subject }));
      }
      if (all.length) return all;
    } catch { /* 앱에 든 문제로 */ }
  }
  const all = [];
  for (const s of SOURCES.filter((x) => x.subject === subject)) {
    try { const res = await fetchImpl(new URL(fileOf(s), base)); if (res.ok) all.push(...normalize(await res.json(), s)); } catch { /* 그 묶음은 건너뛰어요 */ }
  }
  return all;
}
