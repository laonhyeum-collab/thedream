// 저장: 이 기기에는 바로, 내 계정에는 가끔(1분에 한 번·단계를 옮길 때·저장하기). 새 수업 저장소(hub)의 제출함 두 칸을 써요.
//   entry-note: 기획 노트(선생님은 제출함에서 언제든 열어 봐요) · entry-game: 완성한 엔트리 작품 주소
import { Account } from '../../../hub/account.js';
import { openStore } from '../../../hub/drafts.js';
import { clean, slim, untouched } from './plan.js';
export const NOTE = 'entry-note', GAME = 'entry-game';
export const me = () => Account.current();
export const login = () => Account.require({ app: '나만의 게임 기획 노트', cancel: true });
export const logout = () => { Account.logout(); store = localStorage; };
const who = () => { const m = me(); return m ? `${m.classCode}.${m.loginId}` : 'guest'; };
// 내 게임 목록은 로그인한 아이의 계정에 저장해요. 연습(guest)만 이 기기에. enter() 는 로그인한 뒤 한 번
let store = localStorage; export const enter = async () => { store = await openStore('entry-studio'); if (store.account) for (const k of [KEY(), OLD()]) { const v = localStorage.getItem(k); if (v && !store.getItem(k)) store.setItem(k, v); if (v) localStorage.removeItem(k); } };   // 예전에 이 기기에 둔 내 것도 계정으로
const KEY = () => 'egs.works.' + who(), OLD = () => 'egs.work.' + who(), read = (k, d) => { try { return JSON.parse(store.getItem(k)) || d; } catch { return d; } };
export const MAX = 8;
export const empty = (S) => !S.title.trim() && !S.story.trim() && !Object.values(S.flow).some((f) => f.length) && !Object.keys(S.pics).length && !S.objs.some((o) => o.n);
const box = () => ({ list: [], bugs: [], gone: {}, ...read(KEY(), {}) }), put = (b) => { try { store.setItem(KEY(), JSON.stringify(b)); return true; } catch { return false; } };
/** 이 기기에 있는 내 게임들(나중에 고친 것 먼저) */
export function works() {
  const b = box(), old = read(OLD(), null);
  if (old) { const S = clean(old); b.bugs = [...new Set([...b.bugs, ...S.bugs])]; if (!empty(S) && !untouched(S) && !b.list.some((d) => d.id === S.id)) b.list.push(slim(S)); if (put(b)) store.removeItem(OLD()); }   // 자리가 하나뿐이던 때의 작품 옮기기
  return b.list.map(clean).sort((x, y) => y.at - x.at);
}
export const bugs = () => box().bugs;
export function saveLocal(S) { const b = box(); b.bugs = [...new Set([...b.bugs, ...S.bugs])]; if (!empty(S)) { const i = b.list.findIndex((d) => d.id === S.id); if (i >= 0) b.list[i] = slim(S); else b.list.push(slim(S)); } return put(b); }
export function remove(S) { const b = box(); b.list = b.list.filter((d) => d.id !== S.id); b.gone[S.id] = Date.now(); return put(b); }
export const removed = (S) => (box().gone[S.id] || 0) >= S.at;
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
