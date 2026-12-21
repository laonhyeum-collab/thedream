// 꼬마 그림책 작가 — 새 수업 저장소(hub): 로그인 · 그림책 내기 · 내 것 보기 · 우리 반 책장
// 로그인·저장소 주소·반은 ../../../hub/account.js 하나로 해요(학교 › 반 › 아이디). 선생님 열쇠는 절대 넣지 않아요.
import { packBook } from './book-logic.js';
import { Account } from '../../../hub/account.js';

export const LESSON = 'pb-maggok12';          // 제출함에서 이 수업 이름(hub/apps.js 의 lesson 과 같아요)

export async function config() { return { ok: Account.configured() }; }
async function call(params, timeout = 20000) {
  try { return await Account.call(params, timeout); }
  catch (e) {
    if (/다시 로그인/.test(e.message)) Account.logout();
    throw new Error(/모르는|종류/.test(e.message) ? '선생님이 저장소를 새 버전으로 바꿔야 해요.' : e.message);
  }
}
export async function auth() { const me = Account.current(); return me ? { loginId: me.loginId, token: me.token } : null; }
// 로그인 화면(학교 › 반 › 아이디)을 띄워요. 닫으면 { cancel: true }
export async function login() { return Account.require({ app: '꼬마 그림책 작가', guest: false, cancel: true }); }
export function logout() { Account.logout(); }
export async function submit(book) {
  const a = await auth(); if (!a) throw new Error('먼저 내 아이디로 들어와 주세요.');
  return call({ ...a, action: 'subSubmit', lesson: LESSON, kind: 'book', title: book.title || '내 그림책', data: packBook(book) });
}
export async function mine() { const a = await auth(); if (!a) return null; return (await call({ ...a, action: 'subMine', lesson: LESSON })).sub; }
export async function shelf() { return (await call({ action: 'subShelf', lesson: LESSON })).list || []; }
