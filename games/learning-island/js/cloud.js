// ☁ 배움섬 기록(별·쿠키·겨울 놀이·꾸미기·시상대 …)을 아이 계정(반 저장소)에 저장해요.
// 어느 기기로 들어와도 이어져요. 이 기기 저장(localStorage)은 화면에 빨리 보이게 하는 복사본이에요.
// 저장소 주소·로그인은 배움섬에서 로그인할 때 남긴 값(없으면 config.js)을 써요. 로그인이 없으면(미리 보기) 이 기기에만.
import { loadSession } from '../../entry-playground/js/store.js';
const ls = () => { try { return globalThis.localStorage || null; } catch { return null; } };
const safe = (s) => String(s || '').replace(/[^A-Za-z0-9가-힣_-]/g, '').slice(0, 40);
const SHARED = /^(podium\.(race|treasure)\.\d{4}-\d{2}-\d{2}|winter\.(snowmen|fireworks|giftwall))$/;
const DATE = /\d{4}-\d{2}-\d{2}/;

const conn = loadSession;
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

// ---------- 이 기기에만 쌓였던 기록 잇기 ----------
// 연결이 안 되던 때 이 기기에만 남은 기록이 있어요. 아이마다 이 기기에서 처음 한 번 계정 기록과 합치고,
// 다 올라가면 표시(MARK)를 남겨요. 그 뒤로는 계정 값이 이겨요(다른 기기에서 먹은 쿠키가 되살아나지 않게).
const LOCAL = 'island.local.';                                   // 반 코드를 모르던 때의 기록
const mark = (cls, id) => `island-synced.${safe(cls)}.${id}`;   // 'island.'로 시작하지 않아서 계정에 올라가지 않아요
const CAP = { claim: 30, help: 25 };                             // progress.js 와 같은 개수
const parse = (j) => { try { return JSON.parse(j); } catch { return null; } };
const listOf = (j) => { const v = parse(j); return Array.isArray(v) ? v : []; };
const isMe = (x) => !!x && safe(x.id) === cur.id;
// 두 기록 합치기(글자 → 글자). 수: 큰 쪽, 목록: 모두, 날짜: 나중, 그 밖(꾸미기): a. add 면 별·쿠키는 더해요
export function mergeKv(rk, a, b, add = false) {
  const x = parse(a), y = parse(b);
  if (x == null) return b;
  if (y == null) return a;
  if (typeof x === 'number' && typeof y === 'number') return JSON.stringify(add && /^(stars|cookies)\./.test(rk) ? x + y : Math.max(x, y));
  if (Array.isArray(x) && Array.isArray(y)) {
    const all = new Map([...y, ...x].map((v) => [v?.id ?? v, v]));
    return JSON.stringify([...all.values()].slice(-(CAP[rk.split('.')[0]] || 200)));
  }
  if (typeof x === 'string' && typeof y === 'string') return x > y ? a : b;
  return a;
}
const keysOf = (s, pre) => { const out = []; for (let i = 0; i < s.length; i++) { const k = s.key(i); if (k && k.startsWith(pre)) out.push(k.slice(pre.length)); } return out; };

// 페이지를 열 때 한 번: 계정의 기록을 받아 이 기기 복사본을 바꿔요(이 기기에만 있던 내 기록은 계정으로 올려요)
export function cloudReady(who) {
  if (ready) return ready;
  ready = (async () => {
    const c = conn(); if (!c || safe(c.loginId) !== who.id) return false;
    if (c.classCode && safe(c.classCode) !== safe(who.cls)) return false;   // 다른 반 화면이면 섞지 않아요
    const pre = `island.${safe(who.cls) || 'local'}.`;
    let r; try { r = await call(c, { action: 'kvLoad' }); } catch { return false; }
    cur = { c, pre, id: who.id };
    const s = ls(); if (!s) return true;
    const mine = r.mine || {}, shared = r.shared || {}, MARK = mark(who.cls, who.id);
    const first = !s.getItem(MARK), up = [];
    const live = (rk) => { const m = DATE.exec(rk); return !m || m[0] === r.today; };   // 지난 날 기록은 두어요
    const save = (rk, v) => { try { s.setItem(pre + rk, v); return true; } catch { return false; } };

    // 1) 내 기록
    const old = pre === LOCAL ? [] : keysOf(s, LOCAL).filter(live);
    const oldMine = old.filter(mineKey);
    for (const rk of new Set([...Object.keys(mine), ...keysOf(s, pre).filter((k) => mineKey(k) && live(k)), ...oldMine])) {
      const here = s.getItem(pre + rk);
      let v = rk in mine ? (first ? mergeKv(rk, mine[rk], here) : mine[rk]) : here;
      const moving = oldMine.includes(rk);
      if (moving) v = mergeKv(rk, v, s.getItem(LOCAL + rk), true);
      if (v == null) continue;
      const kept = save(rk, v);
      if (moving && kept) { s.removeItem(LOCAL + rk); s.removeItem(MARK); }   // 못 올리면 다음에 다시 합쳐요
      if (v !== mine[rk]) up.push(put(pre + rk, v));
    }
    // 2) 반이 같이 보는 기록: 저장소 목록 + 이 기기에만 있는 것(내 것은 올리고, 아직 안 이은 친구 것은 그 친구가 들어올 때까지 두어요)
    const oldShared = old.filter((k) => SHARED.test(k));
    for (const rk of new Set([...Object.keys(shared), ...keysOf(s, pre).filter((k) => SHARED.test(k) && live(k)), ...oldShared])) {
      const podium = rk.startsWith('podium.'), items = (shared[rk] || []).filter((x) => x && typeof x === 'object');
      const here = listOf(s.getItem(pre + rk)), was = oldShared.includes(rk) ? listOf(s.getItem(LOCAL + rk)) : [];
      const has = new Set(items.map((x) => safe(x.id)));
      const friends = here.filter((x) => x && !isMe(x) && !has.has(safe(x.id)) && !s.getItem(mark(who.cls, safe(x.id))));
      const my = podium || !has.has(cur.id) ? [...was.filter(isMe), ...(first ? here.filter(isMe) : [])] : [];
      const v = JSON.stringify([...friends, ...items, ...my]);
      const kept = save(rk, v);
      if (was.some(isMe) && kept) { s.setItem(LOCAL + rk, JSON.stringify(was.filter((x) => !isMe(x)))); s.removeItem(MARK); }
      if (my.length) up.push(put(pre + rk, v));
    }
    // 처음 한 번은 다 올라갈 때까지 기다려요(바로 이어서 받은 별과 순서가 바뀌지 않게)
    if (!s.getItem(MARK) && (await Promise.all(up)).every((ok) => ok !== false)) { try { s.setItem(MARK, '1'); } catch { /* 다음에 다시 */ } }
    return true;
  })();
  return ready;
}

// 이 기기 복사본에 쓸 때마다 불러요(저장 키, JSON 글자) → 계정에도 저장. 못 올리면 false
export function put(k, v) {
  const rk = rest(k); if (!rk) return undefined;
  if (SHARED.test(rk)) {
    let list; try { list = JSON.parse(v); } catch { return undefined; }
    const my = (Array.isArray(list) ? list : []).filter((x) => x && safe(x.id) === cur.id);
    if (!my.length) return undefined;
    const one = rk.startsWith('podium.') ? my.sort((a, b) => b.right - a.right || a.ms - b.ms)[0] : my[my.length - 1];
    return call(cur.c, { action: 'kvShare', key: rk, value: JSON.stringify(one) }).then(() => true, () => false);
  } else if (mineKey(rk)) {
    return call(cur.c, { action: 'kvSet', key: rk, value: v }).then(() => true, () => false);
  }
  return undefined;
}
export const cloudOn = () => !!cur;
// 로그아웃하면 다음 아이 것으로 다시 받아요
export function cloudReset() { ready = null; cur = null; }

// 🎪 배움광장: 반 저장소에 바로 묻기(로그인한 아이만). 연결이 없으면 null
export function roomCall(params, ms = 8000) { const c = conn(); return c ? call(c, params, ms) : Promise.resolve(null); }
export const roomConnected = () => !!conn();
