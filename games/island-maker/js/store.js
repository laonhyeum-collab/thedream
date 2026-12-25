// ☁ 저장: 배움섬 계정(반 저장소)을 그대로 써요. 배움섬에서 들어올 때 이 기기에 남긴 로그인 값을 읽어요.
import { cleanGame } from './parts.js';
import { conn } from '../../learning-island/js/cloud.js';
import { CLASS_CONFIG } from '../../entry-playground/js/config.js';
import { myGroupGames } from '../../entry-playground/js/group.js';
let C = conn();
export const online = () => !!C;
const rd = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
const wr = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
// 오락실 안에서 바로 로그인(배움섬과 같은 아이디) — 배움섬에도 그대로 이어져요
export async function login(id, pin) {
  const saved = rd('entry-playground.config'), at = saved?.classCode && saved.endpoint === CLASS_CONFIG.endpoint ? saved : CLASS_CONFIG, old = C;
  C = { endpoint: at.endpoint, classCode: at.classCode };
  try { const r = await call({ action: 'login', loginId: id, pin }); wr('entry-playground.auth', { loginId: r.loginId, token: r.token, classCode: at.classCode }); C = { ...C, loginId: r.loginId, token: r.token }; try { sessionStorage.setItem('island-tab-login', r.loginId); } catch { /* 광장에서 다시 로그인하면 돼요 */ } } catch (e) { C = old; throw e; }
}
// 로그인 없이 건 게임: 이 기기에만 있어요(id 가 L 로 시작)
const LOCAL = 'maker.local', DRAFT = 'maker.draft', isLocal = (id) => String(id || '').startsWith('L');
const locals = () => { const l = rd(LOCAL); return Array.isArray(l) ? l : []; };
const localList = () => locals().map((x) => ({ id: x.id, at: x.at, by: '이 기기', likes: 0, mine: true, local: true, g: cleanGame(x.g) })).filter((x) => x.g);
const localDel = (id) => wr(LOCAL, locals().filter((x) => x.id !== id));
async function call(p, ms = 20000) {
  if (!C) throw new Error('배움섬에 로그인하고 들어오면 할 수 있어요');
  const ctrl = new AbortController(), t = setTimeout(() => ctrl.abort(), ms);
  try {
    const { endpoint, ...me } = C, r = await fetch(endpoint, { method: 'POST', body: JSON.stringify({ ...me, ...p }), signal: ctrl.signal, redirect: 'follow' });
    let d; try { d = JSON.parse(await r.text()); } catch { throw new Error('저장소 답을 읽지 못했어요. 조금 뒤 다시 해요'); }
    if (!d.ok) throw Object.assign(new Error(/모르는 요청/.test(d.error || '') ? '오락실이 아직 준비 중이에요. 선생님께 「저장소 새 버전 배포」를 말해 주세요' : /다시 로그인/.test(d.error || '') ? '로그인이 풀렸어요. 다시 로그인해 주세요' : /quota|limit|한도/i.test(d.error || '') ? '오락실이 꽉 찼어요. 선생님께 말해 주세요' : d.error || '저장하지 못했어요. 다시 눌러 주세요'), { relogin: /다시 로그인/.test(d.error || '') });
    return d;
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('인터넷이 느려요. 조금 뒤 다시 눌러 주세요');
    if (e instanceof TypeError) throw new Error('인터넷이 끊겼어요. 연결을 보고 다시 눌러 주세요');
    throw e;
  } finally { clearTimeout(t); }
}
const safe = (s) => String(s).replace(/[^A-Za-z0-9가-힣_-]/g, '').slice(0, 40);
const KEY = () => `maker.draft.${safe(C.loginId)}`;
const parse = (s) => { try { return cleanGame(JSON.parse(s)); } catch { return null; } };
export const store = {
  async list() { if (!C) return localList(); return [...localList(), ...myGroupGames((await call({ action: 'mkList' })).list, C.loginId).map((x) => ({ ...x, g: parse(x.data) })).filter((x) => x.g)]; },
  async put(g, id) { const r = await call({ action: 'mkPut', title: g.name, data: JSON.stringify(g), ...(id && !isLocal(id) ? { id } : {}) }); if (isLocal(id)) localDel(id); return r; },
  putLocal(g, id) {
    const l = locals().filter((x) => x.id !== id); if (l.length >= 12) throw new Error('이 기기에는 12개까지 걸 수 있어요. 「내 게임」에서 하나를 내려 주세요');
    if (!wr(LOCAL, [{ id: isLocal(id) ? id : 'L' + Date.now().toString(36), at: new Date().toISOString(), g }, ...l])) throw new Error('이 기기에 저장할 수 없어요. 아이디로 로그인해서 걸어 주세요');
  },
  del: async (id) => (isLocal(id) ? localDel(id) : call({ action: 'mkDel', id })),
  like: (id) => call({ action: 'mkLike', id }),
  // 만들던 게임: 계정에 하나(다른 기기에서 이어서 해요)
  async loadDraft() { const fix = (d) => { const g = d && cleanGame(d.g); return g ? { g, won: !!d.won, id: typeof d.id === 'string' ? d.id : '' } : null; }; if (!C) return fix(rd(DRAFT)); const m = (await call({ action: 'kvLoad' })).mine || {}; try { return fix(JSON.parse(m[KEY()] || 'null')); } catch { return null; } },
  async saveDraft(d) { if (!C || !d) wr(DRAFT, d); if (C) await call({ action: 'kvSet', key: KEY(), value: d ? JSON.stringify(d) : null }); },
};
