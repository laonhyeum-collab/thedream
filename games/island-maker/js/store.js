// ☁ 저장: 배움섬 계정(반 저장소)을 그대로 써요. 배움섬에서 들어올 때 이 기기에 남긴 로그인 값을 읽어요.
import { cleanGame } from './parts.js';
import { loadConfig, loadAuth } from '../../entry-playground/js/store.js';
function conn() {
  // 주소에 저장소를 붙여 들어온 기기는 그 값, 아니면 배움섬의 우리 반 설정(js/config.js)
  let cfg = null, a = null; try { cfg = JSON.parse(localStorage.getItem('entry-playground.config') || 'null'); } catch { /* 없음 */ }
  if (cfg?.endpoint && cfg.classCode) a = loadAuth(cfg.classCode);
  if (!a) { cfg = loadConfig(''); a = loadAuth(cfg.classCode); }
  return cfg.endpoint && a ? { endpoint: cfg.endpoint, classCode: cfg.classCode, loginId: a.loginId, token: a.token } : null;
}
export const C = conn();
export const online = !!C;
async function call(p, ms = 20000) {
  if (!C) throw new Error('배움섬에 로그인하고 들어오면 할 수 있어요');
  const ctrl = new AbortController(), t = setTimeout(() => ctrl.abort(), ms);
  try {
    const { endpoint, ...me } = C, r = await fetch(endpoint, { method: 'POST', body: JSON.stringify({ ...me, ...p }), signal: ctrl.signal, redirect: 'follow' });
    let d; try { d = JSON.parse(await r.text()); } catch { throw new Error('저장소 답을 읽지 못했어요. 조금 뒤 다시 해요'); }
    if (!d.ok) throw new Error(/모르는 요청/.test(d.error || '') ? '오락실이 아직 준비 중이에요. 선생님께 「저장소 새 버전 배포」를 말해 주세요' : /다시 로그인/.test(d.error || '') ? '배움섬에서 다시 로그인해 주세요' : /quota|limit|한도/i.test(d.error || '') ? '오락실이 꽉 찼어요. 선생님께 말해 주세요' : d.error || '저장하지 못했어요. 다시 눌러 주세요');
    return d;
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('인터넷이 느려요. 조금 뒤 다시 눌러 주세요');
    if (e instanceof TypeError) throw new Error('인터넷이 끊겼어요. 연결을 보고 다시 눌러 주세요');
    throw e;
  } finally { clearTimeout(t); }
}
const safe = (s) => String(s).replace(/[^A-Za-z0-9가-힣_-]/g, '').slice(0, 40);
const KEY = online ? `maker.draft.${safe(C.loginId)}` : '';
const parse = (s) => { try { return cleanGame(JSON.parse(s)); } catch { return null; } };
export const store = {
  async list() { return ((await call({ action: 'mkList' })).list || []).map((x) => ({ ...x, g: parse(x.data) })).filter((x) => x.g); },
  put: (g, id) => call({ action: 'mkPut', title: g.name, data: JSON.stringify(g), ...(id ? { id } : {}) }),
  del: (id) => call({ action: 'mkDel', id }),
  like: (id) => call({ action: 'mkLike', id }),
  // 만들던 게임: 계정에 하나(다른 기기에서 이어서 해요)
  async loadDraft() { if (!online) return null; const m = (await call({ action: 'kvLoad' })).mine || {}; try { const d = JSON.parse(m[KEY] || 'null'); const g = d && cleanGame(d.g); return g ? { g, won: !!d.won, id: typeof d.id === 'string' ? d.id : '' } : null; } catch { return null; } },
  saveDraft: (d) => (online ? call({ action: 'kvSet', key: KEY, value: d ? JSON.stringify(d) : null }) : Promise.resolve()),
};
