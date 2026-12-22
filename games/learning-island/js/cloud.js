// ☁ 배움섬 기록(별·쿠키·겨울 놀이·꾸미기·시상대 …)을 아이 계정(반 저장소)에 저장해요.
// 어느 기기로 들어와도 이어져요. 이 기기 저장(localStorage)은 화면에 빨리 보이게 하는 복사본이에요.
// 저장소 주소·로그인은 배움섬(우리 반 게임 월드)에서 들어올 때 이 기기에 남긴 값을 써요. 없으면(미리 보기) 이 기기에만.
import { CLASS_CONFIG } from '../../entry-playground/js/config.js';
const WORLD_CFG = 'entry-playground.config', WORLD_AUTH = 'entry-playground.auth';
const ls = () => { try { return globalThis.localStorage || null; } catch { return null; } };
const readRaw = (k) => { try { return JSON.parse(ls()?.getItem(k) || 'null'); } catch { return null; } };
const safe = (s) => String(s || '').replace(/[^A-Za-z0-9가-힣_-]/g, '').slice(0, 40);
const SHARED = /^(podium\.(race|treasure)\.\d{4}-\d{2}-\d{2}|winter\.(snowmen|fireworks|giftwall))$/;
const DATE = /\d{4}-\d{2}-\d{2}/;

// 지금 로그인한 아이의 저장소 연결. 주소에 저장소를 붙여 들어온 기기는 그 값, 기본 주소로 들어온 기기는 우리 반 설정(config.js)
export function conn() {
  const auth = readRaw(WORLD_AUTH), saved = readRaw(WORLD_CFG);
  if (!auth?.token || !auth?.loginId) return null;
  const fits = (c) => !!c?.endpoint && (!auth.classCode || auth.classCode === c.classCode);
  const endpoint = fits(saved) ? saved.endpoint : auth.classCode && fits(CLASS_CONFIG) ? CLASS_CONFIG.endpoint : '';
  return endpoint ? { endpoint, classCode: auth.classCode || saved.classCode || '', loginId: auth.loginId, token: auth.token } : null;
}
// 이 기기가 계정과 처음 만날 때 한 번: 예전에 기기에만 쌓인 기록이 사라지지 않게 많은 쪽·합친 쪽을 남겨요
function mergeOnce(rk, here, there) {
  let a, b; try { a = JSON.parse(here); b = JSON.parse(there); } catch { return there; }
  if (/^(stars|cookies)\./.test(rk)) return JSON.stringify(Math.max(Number(a) || 0, Number(b) || 0));
  if (/^winter\.(gifts|done|starpiece)\./.test(rk) && Array.isArray(a) && Array.isArray(b)) return JSON.stringify([...new Set([...b, ...a])]);
  return there;
}
async function call(c, params, ms = 12000) {
  const ctrl = new AbortController(), t = setTimeout(() => ctrl.abort(), ms);
  try {
    const res = await fetch(c.endpoint, { method: 'POST', body: JSON.stringify({ loginId: c.loginId, token: c.token, classCode: c.classCode, ...params }), signal: ctrl.signal, redirect: 'follow' });
    const d = JSON.parse(await res.text()); if (!d.ok) throw new Error(d.error || '저장소에서 거절했어요'); return d;
  } finally { clearTimeout(t); }
}

let ready = null, cur = null;   // cur: { c, pre, id }
const rest = (k) => (cur && k.startsWith(cur.pre) ? k.slice(cur.pre.length) : null);
const mineKey = (r) => !!cur && r.split('.').includes(cur.id);

// 페이지를 열 때 한 번: 계정의 기록을 받아 이 기기 복사본을 바꿔요(이 기기에만 있던 내 기록은 계정으로 올려요)
export function cloudReady(who) {
  if (ready) return ready;
  ready = (async () => {
    const c = conn(); if (!c || safe(c.loginId) !== who.id) return false;
    const pre = `island.${safe(who.cls) || 'local'}.`;
    let r; try { r = await call(c, { action: 'kvLoad' }); } catch { return false; }
    cur = { c, pre, id: who.id };
    const s = ls(); if (!s) return true;
    const mine = r.mine || {}, shared = r.shared || {};
    const met = `island-met.${safe(who.cls) || 'local'}.${who.id}`, first = !s.getItem(met);
    for (const k of Array.from({ length: s.length }, (_, i) => s.key(i))) {
      const rk = k && rest(k);
      if (!rk || !mineKey(rk)) continue;
      if (rk in mine) {
        const v = first ? mergeOnce(rk, s.getItem(k), mine[rk]) : mine[rk];
        if (v !== mine[rk]) { mine[rk] = v; put(k, v); }
        continue;
      }
      const m = DATE.exec(rk); if (m && m[0] !== r.today) continue;
      put(k, s.getItem(k));   // 이 기기에만 있던 내 기록 → 계정으로
    }
    try { s.setItem(met, '1'); } catch { /* 괜찮아요 */ }
    for (const [rk, v] of Object.entries(mine)) { try { s.setItem(pre + rk, v); } catch { /* 괜찮아요 */ } }
    for (const [rk, items] of Object.entries(shared)) {
      const list = rk.startsWith('podium.') ? items.filter(Boolean) : items.filter((x) => x && typeof x === 'object');
      try { s.setItem(pre + rk, JSON.stringify(list)); } catch { /* 괜찮아요 */ }
    }
    return true;
  })();
  return ready;
}

// 이 기기 복사본에 쓸 때마다 불러요(저장 키, JSON 글자) → 계정에도 저장
export function put(k, v) {
  const rk = rest(k); if (!rk) return;
  if (SHARED.test(rk)) {
    let list; try { list = JSON.parse(v); } catch { return; }
    const my = (Array.isArray(list) ? list : []).filter((x) => x && safe(x.id) === cur.id);
    if (!my.length) return;
    const one = rk.startsWith('podium.') ? my.sort((a, b) => b.right - a.right || a.ms - b.ms)[0] : my[my.length - 1];
    call(cur.c, { action: 'kvShare', key: rk, value: JSON.stringify(one) }).catch(() => {});
  } else if (mineKey(rk)) {
    call(cur.c, { action: 'kvSet', key: rk, value: v }).catch(() => {});
  }
}
export const cloudOn = () => !!cur;
// 로그아웃하면 다음 아이 것으로 다시 받아요
export function cloudReset() { ready = null; cur = null; }

// 🎪 배움광장: 반 저장소에 바로 묻기(로그인한 아이만). 연결이 없으면 null
export function roomCall(params, ms = 8000) { const c = conn(); return c ? call(c, params, ms) : Promise.resolve(null); }
export const roomConnected = () => !!conn();
