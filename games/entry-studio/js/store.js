// 저장: 이 기기에는 바로, 내 계정에는 가끔(1분에 한 번·단계를 옮길 때·저장하기). 새 수업 저장소(hub)의 제출함 두 칸을 써요.
//   entry-note: 기획 노트(선생님은 제출함에서 언제든 열어 봐요) · entry-game: 완성한 엔트리 작품 주소
import { Account } from '../../../hub/account.js';
import { clean, slim } from './plan.js';
export const NOTE = 'entry-note', GAME = 'entry-game';
export const me = () => Account.current();
export const login = () => Account.require({ app: '나만의 게임 기획 노트', cancel: true });
export const logout = () => Account.logout();
const who = () => { const m = me(); return m ? `${m.classCode}.${m.loginId}` : 'guest'; };
const KEY = () => 'egs.work.' + who();
export function loadLocal() { try { const d = JSON.parse(localStorage.getItem(KEY()) || 'null'); return d ? clean(d) : null; } catch { return null; } }
export function saveLocal(S) { try { localStorage.setItem(KEY(), JSON.stringify(slim(S))); return true; } catch { return false; } }
export function packed(S) { return JSON.stringify(slim(S)).replace(/</g, '\\u003c'); }
export async function loadCloud() {
  if (!me()) return null; const { sub } = await Account.call({ action: 'subMine', lesson: NOTE }); if (!sub) return null;
  let f = ''; try { f = JSON.parse(sub.data).f; } catch { /* 없음 */ } if (!f) return null;
  const r = await Account.call({ action: 'subApp', lesson: NOTE, f }, 40000), m = String(r.html || '').match(/<script type="application\/json" id="work">([\s\S]*?)<\/script>/);
  return m ? { S: clean(JSON.parse(m[1])), msg: sub.state === 'back' ? sub.msg : '' } : null;
}
export async function saveCloud(S, html) { if (!me()) return false; if (html.length > 195000) throw new Error('그림이 너무 많아요. 쓰지 않는 그림을 지워 주세요.'); await Account.call({ action: 'subSubmit', lesson: NOTE, kind: 'app', title: S.title || '게임 기획 노트', data: JSON.stringify({ v: 1 }), html }, 45000); return true; }
export async function sendGame(S) { return (await Account.call({ action: 'subSubmit', lesson: GAME, kind: 'link', title: S.title || '내 게임', data: S.link })).sub; }
export async function gameState() { return me() ? (await Account.call({ action: 'subMine', lesson: GAME })).sub : null; }
