// 세상에 없던 앱 발명 — 새 수업 저장소(hub): 로그인 · 기획서·프롬프트 저장 · 앱 내기 · 반 앱 모음 · 칭찬 스티커
// 로그인·저장소 주소·반은 ../../../hub/account.js 하나로 해요(학교 › 반 › 아이디). 선생님 열쇠는 절대 넣지 않아요.
import { Account } from '../../../hub/account.js';
export let LESSON = 'ai-maggok56';            // 제출함에서 이 수업 이름 — 내용 파일의 lesson 으로 바꿔요
export function setLesson(v) { if (/^[a-z0-9-]{1,20}$/.test(String(v || ''))) LESSON = String(v); return LESSON; }
let cfgP = null;
export const TEACHER_KEY_NAME = 'bb.teacherKey';   // 선생님 앱과 같은 이름(이 탭에만 잠깐)

export function config() {
  if (cfgP) return cfgP;
  cfgP = (async () => {
    const q = new URLSearchParams(location.search);
    let gemUrl = q.get('gem') || '';
    if (!/^https:\/\/(gemini\.google\.com|g\.co)\/[\w\-/?=&.%]+$/.test(gemUrl)) gemUrl = '';
    return { ok: Account.configured(), gemUrl };
  })();
  return cfgP;
}
async function call(params, timeout = 25000) {
  try { return await Account.call(params, timeout); }
  catch (e) {
    if (/다시 로그인/.test(e.message)) logout();
    throw new Error(/모르는 요청|낼 수 없는 종류/.test(e.message) ? '선생님이 저장소를 새 버전으로 바꿔야 해요.' : e.message);
  }
}
export async function auth() { const me = Account.current(); return me ? { loginId: me.loginId, token: me.token } : null; }
// 로그인 화면(학교 › 반 › 아이디)을 띄워요. 저장소가 없으면 { guest: true }
export async function login(app) { return Account.require({ app }); }
export function logout() { Account.logout(); }

// 기획서·프롬프트: 내 계정 기록(어느 노트북으로 들어와도 이어져요)
const kvName = (id) => 'invent.' + id;
export async function loadWork() {
  const a = await auth(); if (!a) return null;
  const r = await call({ ...a, action: 'kvLoad' });
  try { return JSON.parse((r.mine || {})[kvName(a.loginId)] || 'null'); } catch { return null; }
}
export async function saveWork(work) {
  const a = await auth(); if (!a) throw new Error('먼저 내 아이디로 들어와 주세요.');
  return call({ ...a, action: 'kvSet', key: kvName(a.loginId), value: JSON.stringify(work) });
}
export async function submit(title, meta, html) {
  const a = await auth(); if (!a) throw new Error('먼저 내 아이디로 들어와 주세요.');
  return (await call({ ...a, action: 'subSubmit', lesson: LESSON, kind: 'app', title, data: meta, html }, 45000)).sub;
}
export async function mine() { const a = await auth(); if (!a) return null; return (await call({ ...a, action: 'subMine', lesson: LESSON })).sub; }
export async function shelf() { return (await call({ action: 'subShelf', lesson: LESSON })).list || []; }
export async function getApp(f, lesson = LESSON, extra = {}) { const a = await auth(); return call({ ...(a || {}), ...extra, action: 'subApp', lesson, f }); }
export async function cheer(f, k) {
  const a = await auth(); if (!a) throw new Error('먼저 내 아이디로 들어와 주세요.');
  return (await call({ ...a, action: 'appCheer', lesson: LESSON, f, cheer: k })).cheer;
}
