// 💾 수업 앱에서 만들던 것은 모두 아이 계정에 저장해요. 모든 수업 앱이 이 부품 하나만 써요
//     const store = await openStore('picture-book');   // 로그인한 아이의 저장 칸(localStorage 처럼 getItem · setItem · removeItem)
//   처음 온 아이는 비어 있고, 하던 아이는 어느 태블릿에서 로그인해도 자기 것이 나와요.
//   기기에는 아직 계정에 못 보낸 것만 잠깐 두고(인터넷이 끊겼을 때), 보내고 나면 지워요.
//   로그인하지 않았으면(연습) 이 기기의 localStorage 를 그대로 돌려줘요.
import { Account } from './account.js';

const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) | 0; return s.length + '.' + h; };
const open = new Map(), old = (e) => /모르는 요청/.test(e.message), again = (e) => /다시 로그인/.test(e.message);
const ls = { get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* 자리가 없으면 계정에만 */ } }, del(k) { try { localStorage.removeItem(k); } catch { /* 괜찮아요 */ } } };

export async function openStore(name) {
  const me = Account.current(); if (!me) return localStorage;
  const id = `${name}.${me.classCode}.${me.loginId}`; if (open.has(id)) return open.get(id);
  const spare = 'bb.unsent.' + id, mine = () => { const a = Account.current(); return a && a.loginId === me.loginId && a.classCode === me.classCode; };
  let file = true, got; for (;;) { const box = curtain(); try { got = await load(); box.remove(); break; } catch (e) { if (again(e)) { box.remove(); Account.logout(); location.reload(); return new Promise(() => {}); } await retry(box); } }
  let rev = got.rev, data = got.data || {}, sent = '', dirty = false, timer = 0, going = null;
  const left = ls.get(spare); if (left) { if (left.rev >= rev || (left.sent && left.sent === hash(JSON.stringify(data)))) { data = left.data; dirty = true; } else ls.del(spare); }   // 못 보낸 것이 있고, 그 뒤로 다른 기기에서 저장하지 않았으면 그것부터

  async function load() {   // 저장소가 예전 것이면 작은 칸(kv)에라도 계정에 둬요
    let r = null; try { r = await Account.call({ action: 'draftLoad', name }, 40000); file = true; } catch (e) { if (!old(e)) throw e; file = false; }
    if (r?.data) return { rev: r.rev, data: JSON.parse(r.data) };
    const kv = JSON.parse((await Account.call({ action: 'kvLoad' })).mine?.[`${name}.${me.loginId}`] || 'null'); return kv?.data ? { rev: file ? 0 : kv.rev, data: kv.data } : { rev: 0, data: null };
  }
  async function send() {
    while (dirty && mine()) {
      dirty = false; const text = JSON.stringify(data); sent = hash(text); ls.set(spare, { rev, sent, data });
      try {
        if (file) rev = (await Account.call({ action: 'draftSave', name, data: text }, 45000)).rev;
        else { const value = `{"rev":${rev + 1},"data":${text}}`; if (value.length > 8000) throw new Error('선생님이 저장소를 새 버전으로 바꿔야 해요'); await Account.call({ action: 'kvSet', key: `${name}.${me.loginId}`, value }); rev += 1; }
        if (dirty) ls.set(spare, { rev, sent, data }); else ls.del(spare); tell('');
      } catch (e) { dirty = true; tell(again(e) ? '다시 로그인하면 저장돼요' : '아직 계정에 저장하지 못했어요. 인터넷이 되면 다시 저장해요'); if (!again(e)) later(8000); return false; }
    }
    return !dirty;
  }
  const flush = () => { clearTimeout(timer); return (going ||= send().finally(() => { going = null; })); }, later = (ms) => { clearTimeout(timer); timer = setTimeout(flush, ms); };
  const change = () => { dirty = true; ls.set(spare, { rev, sent, data }); later(5000); };
  const store = {
    account: true, getItem: (k) => (k in data ? data[k] : null), setItem(k, v) { v = String(v); if (data[k] === v) return; data = { ...data, [k]: v }; change(); }, removeItem(k) { if (!(k in data)) return; data = { ...data }; delete data[k]; change(); },
    key: (i) => Object.keys(data)[i] ?? null, get length() { return Object.keys(data).length; }, flush, get saved() { return !dirty && !going; },
  };
  open.set(id, store); if (dirty) later(300); return store;
}
/** 남은 것을 모두 계정에 저장해요(마을로 돌아가기·나가기 전에 불러요). 다 됐으면 true */
export async function flushAll() { return (await Promise.all([...open.values()].map(async (s) => (s.saved ? true : s.flush())))).every(Boolean); }
window.bbFlush = flushAll;
addEventListener('pagehide', flushAll); document.addEventListener('visibilitychange', () => { if (document.hidden) flushAll(); });

// ---------- 알림 ----------
const css = 'color:#4A3426;font:20px Jua,system-ui,sans-serif;text-align:center;word-break:keep-all';
function curtain() { const b = document.createElement('div'); b.id = 'bb-load'; b.setAttribute('role', 'status'); b.style.cssText = css + ';position:fixed;inset:0;z-index:9980;display:grid;place-items:center;align-content:center;gap:14px;background:#FFF8EC;padding:20px'; b.append(Object.assign(document.createElement('p'), { textContent: '내 것을 불러오고 있어요' })); document.body.append(b); return b; }
function retry(box) {   // 못 불러왔을 때 빈 화면으로 시작하면 예전 것을 덮을 수 있어서, 불러올 때까지 기다려요
  box.firstChild.textContent = '내 것을 아직 불러오지 못했어요. 인터넷을 확인해 주세요.'; const b = Object.assign(document.createElement('button'), { type: 'button', textContent: '다시 불러오기' }); b.style.cssText = 'font:inherit;min-height:56px;padding:8px 24px;border:3px solid #4A3426;border-radius:16px;background:#F2C14E;color:#4A3426;cursor:pointer'; box.append(b);
  return new Promise((ok) => { b.onclick = () => { box.remove(); ok(); }; });
}
function tell(text) { let b = document.getElementById('bb-unsaved'); if (!text) return void b?.remove(); if (!b) { b = Object.assign(document.createElement('p'), { id: 'bb-unsaved' }); b.setAttribute('role', 'status'); b.style.cssText = css + ';position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:9970;margin:0;background:#FBD9C0;border:3px solid #4A3426;border-radius:14px;padding:6px 16px;font-size:17px;max-width:calc(100vw - 24px);pointer-events:none'; document.body.append(b); } b.textContent = text; }
