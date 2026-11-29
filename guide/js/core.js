// 따라 만들기 길잡이 — 화면과 상관없는 규칙(시험 가능한 부분)
// 학생 정보는 저장하지 않아요. 자리 번호(1~60)만 씁니다.

export const PRESENCE_BASE = 9000;     // 함께 보기 w 값 = 9000 + 교안 번호 (메타버스 지도 너비와 겹치지 않음)
export const MAX_SEAT = 60;
export const HINT_LEVELS = 3;          // 힌트 1 → 힌트 2 → 정답

const isStr = (v) => typeof v === 'string' && v.trim().length > 0;
const isImg = (v) => typeof v === 'string' && /^[A-Za-z0-9_.-]+\.(png|jpe?g|gif)$/i.test(v);

export function validateLesson(l) {
  const errors = [];
  if (!l || typeof l !== 'object') return { ok: false, errors: ['교안 파일이 비어 있어요'] };
  if (!/^[a-z0-9-]{2,40}$/.test(l.id || '')) errors.push('id');
  if (!Number.isInteger(l.code) || l.code < 1 || l.code > 999) errors.push('code(1~999)');
  if (!isStr(l.title)) errors.push('title');
  if (!isStr(l.goal)) errors.push('goal');
  if (!Array.isArray(l.steps) || l.steps.length < 1 || l.steps.length > 30) errors.push('steps(1~30)');
  else l.steps.forEach((s, i) => {
    if (!isStr(s.goal)) errors.push(`steps[${i}].goal`);
    if (s.img != null && !isImg(s.img)) errors.push(`steps[${i}].img`);
    if (!Array.isArray(s.hints) || s.hints.length !== 2 || !s.hints.every(isStr)) errors.push(`steps[${i}].hints(2개)`);
    if (!s.answer || !isStr(s.answer.text)) errors.push(`steps[${i}].answer.text`);
    if (s.answer && s.answer.img != null && !isImg(s.answer.img)) errors.push(`steps[${i}].answer.img`);
  });
  if (!Array.isArray(l.challenges) || l.challenges.length < 1) errors.push('challenges(1개 이상)');
  else l.challenges.forEach((c, i) => { if (!isStr(c.title) || !isStr(c.text)) errors.push(`challenges[${i}]`); });
  return { ok: errors.length === 0, errors };
}

// 교안에 쓰인 그림 이름 모두 (교안 파일에서 꺼낼 목록)
export function lessonImages(l) {
  const set = new Set();
  if (l.finished && l.finished.img) set.add(l.finished.img);
  for (const s of l.steps) { if (s.img) set.add(s.img); if (s.answer && s.answer.img) set.add(s.answer.img); }
  return [...set];
}

export function parseSeat(v) {
  const s = String(v ?? '').trim();
  if (!/^\d{1,2}$/.test(s)) return null;
  const n = Number(s);
  return n >= 1 && n <= MAX_SEAT ? n : null;
}

// 학생 진행 상태: step = 0..N-1 (N = 모두 끝, 도전 미션 보기), hint = 지금 단계에서 연 힌트 수(0~3)
export class Progress {
  constructor(total, saved) {
    this.total = total;
    this.step = 0; this.hint = 0; this.hintsUsed = 0;
    if (saved && Number.isInteger(saved.step) && saved.step >= 0 && saved.step <= total) {
      this.step = saved.step;
      this.hint = Number.isInteger(saved.hint) && saved.hint >= 0 && saved.hint <= HINT_LEVELS && saved.step < total ? saved.hint : 0;
      this.hintsUsed = Number.isInteger(saved.hintsUsed) && saved.hintsUsed >= 0 ? saved.hintsUsed : 0;
    }
  }
  get finished() { return this.step >= this.total; }
  done() { if (this.finished) return false; this.step++; this.hint = 0; return true; }
  back() { if (this.step <= 0) return false; this.step--; this.hint = 0; return true; }
  openHint() { if (this.finished || this.hint >= HINT_LEVELS) return false; this.hint++; this.hintsUsed++; return true; }
  toJSON() { return { step: this.step, hint: this.hint, hintsUsed: this.hintsUsed }; }
}

// 함께 보기(presence)로 보내는 값 — 이름 없이 자리 번호만
export function presencePayload(lesson, seat, p) {
  return { nick: `S${seat}`, x: p.step, y: p.hint, w: PRESENCE_BASE + lesson.code, avatar: {} };
}
export function teacherPayload(lesson) {
  return { nick: 'T', x: -1, y: 0, w: PRESENCE_BASE + lesson.code, avatar: {} };
}

// 선생님 화면: 받은 목록 → 자리 번호 순 진행 막대 (같은 자리는 가장 최근 것)
export function roster(lesson, others) {
  const w = PRESENCE_BASE + lesson.code;
  const bySeat = new Map();
  for (const o of others || []) {
    if (!o || o.w !== w) continue;
    const m = /^S(\d{1,2})$/.exec(o.nick || '');
    if (!m) continue;
    const seat = Number(m[1]);
    if (seat < 1 || seat > MAX_SEAT) continue;
    const step = Math.max(0, Math.min(lesson.steps.length, Math.round(Number(o.x) || 0)));
    const hint = Math.max(0, Math.min(HINT_LEVELS, Math.round(Number(o.y) || 0)));
    const prev = bySeat.get(seat);
    if (!prev || (o.age ?? 0) < prev.age) bySeat.set(seat, { seat, step, hint, age: o.age ?? 0 });
  }
  const rows = [...bySeat.values()].sort((a, b) => a.seat - b.seat);
  const total = lesson.steps.length;
  return rows.map((r) => ({ ...r, finished: r.step >= total, percent: Math.round((r.step / total) * 100), stuck: r.step < total && r.hint >= 2 }));
}

export function summary(lesson, rows) {
  const total = lesson.steps.length;
  const perStep = Array.from({ length: total + 1 }, () => 0);
  rows.forEach((r) => perStep[Math.min(r.step, total)]++);
  return { count: rows.length, finished: perStep[total], stuck: rows.filter((r) => r.stuck).length, perStep };
}
