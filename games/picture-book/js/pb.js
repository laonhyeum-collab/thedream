// 꼬마 그림책 작가 — 우리 반 저장소: 로그인 · 그림책 내기 · 내 것 보기 · 우리 반 책장
// 저장소 주소·반 코드는 ../../entry-playground/js/config.js 를 그대로 써요(선생님 열쇠는 절대 넣지 않아요).
import { packBook } from './book-logic.js';

export const LESSON = 'pb-maggok12';          // 제출함에서 이 수업 이름(학습관 수업 카드의 submit.lesson)
const AUTH_KEY = 'entry-playground.auth';     // 배움섬·게임 월드와 같은 로그인
let cfgP = null;

export function config() {
  if (cfgP) return cfgP;
  cfgP = (async () => {
    let c = { endpoint: '', classCode: '' };
    try { const m = await import('../../entry-playground/js/config.js'); c = { ...c, ...(m.CLASS_CONFIG || {}) }; } catch { /* 없어도 만들기는 돼요 */ }
    const q = new URLSearchParams(location.search);
    if (/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(q.get('api') || '')) c.endpoint = q.get('api');
    try { const k = await import('../../entry-playground/js/classroom.js'); c.classCode = k.pickClass(c.classCode); } catch { if (/^[A-Za-z0-9-]{1,30}$/.test(q.get('class') || '')) c.classCode = q.get('class'); }
    c.ok = /^https:\/\//.test(c.endpoint || '') && !!c.classCode;
    return c;
  })();
  return cfgP;
}
async function call(params, timeout = 20000) {
  const c = await config();
  if (!c.ok) throw new Error('우리 반 저장소가 아직 연결되지 않았어요. 선생님께 말해 주세요.');
  const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), timeout);
  try {
    const res = await fetch(c.endpoint, { method: 'POST', body: JSON.stringify({ ...params, classCode: c.classCode }), signal: ctrl.signal, redirect: 'follow' });
    let d; try { d = JSON.parse(await res.text()); } catch { throw new Error('저장소 대답을 읽지 못했어요. 잠시 뒤 다시 해 봐요.'); }
    if (!d.ok) throw new Error(/모르는|종류/.test(d.error || '') ? '선생님이 저장소를 새 버전으로 바꿔야 해요.' : d.error || '저장소에서 받아 주지 않았어요.');
    return d;
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('저장소 대답이 너무 늦어요. 잠시 뒤 다시 해 봐요.');
    if (e instanceof TypeError) throw new Error('인터넷 연결을 확인해 주세요.');
    throw e;
  } finally { clearTimeout(timer); }
}
export async function auth() {
  const c = await config();
  try { const a = JSON.parse(localStorage.getItem(AUTH_KEY)); if (a && a.loginId && a.token && a.classCode === c.classCode) return { loginId: a.loginId, token: a.token }; } catch { /* 없음 */ }
  return null;
}
// 반 코드 바꾸기(로그인 칸의 「반 코드」): 다른 학교·반 계정으로 들어갈 때
export async function setClass(code) {
  code = String(code || '').trim();
  if (!/^[A-Za-z0-9-]{1,30}$/.test(code)) throw new Error('반 코드는 영문·숫자·- 로 써 주세요');
  const c = await config(); c.classCode = code; c.ok = /^https:\/\//.test(c.endpoint || '') && !!code;
  return c;
}
export async function login(loginId, pin) {
  const c = await config(), r = await call({ action: 'login', loginId, pin });
  try { (await import('../../entry-playground/js/classroom.js')).rememberClass(c.classCode); } catch { /* 괜찮아요 */ }
  try { localStorage.setItem(AUTH_KEY, JSON.stringify({ loginId: r.loginId, token: r.token, classCode: c.classCode })); } catch { /* 괜찮아요 */ }
  return { loginId: r.loginId, token: r.token };
}
export function logout() { try { localStorage.removeItem(AUTH_KEY); } catch { /* 괜찮아요 */ } }
export async function submit(book) {
  const a = await auth(); if (!a) throw new Error('먼저 우리 반 아이디로 들어와 주세요.');
  return call({ ...a, action: 'subSubmit', lesson: LESSON, kind: 'book', title: book.title || '내 그림책', data: packBook(book) });
}
export async function mine() { const a = await auth(); if (!a) return null; return (await call({ ...a, action: 'subMine', lesson: LESSON })).sub; }
export async function shelf() { return (await call({ action: 'subShelf', lesson: LESSON })).list || []; }
