// 🔑 공용 로그인 — 새 수업 저장소(hub)를 쓰는 모든 앱이 이 파일 하나만 써요.
//   새 앱에 붙이는 법:
//     import { Account } from '<사이트>/hub/account.js';
//     const me = await Account.require({ app: '앱 이름' });   // 로그인 화면(아이디·비밀번호)을 띄우고 기다려요
//     await Account.call({ action: 'kvLoad' });             // 반·아이디·토큰을 알아서 붙여 보내요
//   학교·반은 선생님 교실 관리 앱에서만 바꿔요. 앱 코드는 그대로예요.
//   반은 고르지 않아요: 계정에 반이 들어 있어서 아이디·비밀번호만 넣으면 돼요.
//   선생님 계정(teacher: true)은 어느 학교·반이든 들어가요: 로그인한 뒤 반을 고르고, 화면 왼쪽 「선생님」 표로 바꿔요.
//   로그인은 기기에 남기지 않아요(태블릿을 여럿이 돌려 써요). 지금 열린 창에만 있고, 창을 닫거나 새로 열면 다시 로그인해요.
//   같은 창에서 옮겨 다니는 앱은 같은 반·계정으로 이어져요.
import { HUB_CONFIG } from './config.js';
import '../friends/friends.js';   // 말랑 친구들(<ttok-friend>)

const KEY = 'bb.account';
const API_RE = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/;
const CODE_RE = /^[a-z0-9]{8}$/;

const HAND = 'bb.hand';   // 선생님이 교실 관리에서 누른 반을 새 창에 한 번만 건네줘요
let mem = {};   // 창 저장을 못 쓰는 기기에서는 이 화면에서만 기억해요
function read() { try { return JSON.parse(sessionStorage.getItem(KEY) || 'null') || mem; } catch { return mem; } }
function write(v) { mem = v; try { sessionStorage.setItem(KEY, JSON.stringify(v)); } catch { /* 이 화면에서만 */ } }
try {
  localStorage.removeItem(KEY);   // 예전에 기기에 남겨 둔 로그인은 지워요
  const h = JSON.parse(localStorage.getItem(HAND) || 'null'), q = new URLSearchParams(location.search).get('class');
  if (h && (Date.now() - h.at > 60000 || (q && h.me.classCode === q))) { localStorage.removeItem(HAND); if (Date.now() - h.at <= 60000) write(h.me); }
} catch { /* 로그인 화면부터 */ }

function endpoint() {
  const q = new URLSearchParams(location.search).get('hub');
  return API_RE.test(q || '') ? q : (API_RE.test(HUB_CONFIG.endpoint || '') ? HUB_CONFIG.endpoint : '');
}
// 지금 반: 주소 ?class= → 이 기기에 기억한 반
function classCode() {
  const q = new URLSearchParams(location.search).get('class');
  if (CODE_RE.test(q || '')) return q;
  const s = read();
  return CODE_RE.test(s.classCode || '') ? s.classCode : '';
}

async function post(body, timeout = 25000) {
  const url = endpoint();
  if (!url) throw new Error('수업 저장소가 아직 연결되지 않았어요. 선생님께 말해 주세요.');
  const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), timeout);
  try {
    const res = await fetch(url, { method: 'POST', body: JSON.stringify(body), signal: ctrl.signal, redirect: 'follow' });
    let d; try { d = JSON.parse(await res.text()); } catch { throw new Error('저장소 대답을 읽지 못했어요. 잠시 뒤 다시 해 봐요.'); }
    if (!d.ok) throw new Error(d.error || '저장소에서 받아 주지 않았어요.');
    return d;
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('저장소 대답이 너무 늦어요. 잠시 뒤 다시 해 봐요.');
    if (e instanceof TypeError) throw new Error('인터넷 연결을 확인해 주세요.');
    throw e;
  } finally { clearTimeout(timer); }
}

export const Account = {
  configured: () => !!endpoint(),
  classCode,
  endpoint,
  // 로그인한 아이: { loginId, token, classCode, school, className } 또는 null
  current() {
    const s = read(), c = classCode();
    if (s.teacher && s.loginId && s.token) {
      if (!c) return null;
      const k = (s.classes || []).find((x) => x.code === c) || {};
      teacherTag(k);
      return { teacher: true, loginId: s.loginId, token: s.token, classCode: c, school: k.school || '', className: k.name || '' };
    }
    return s.loginId && s.token && s.classCode && s.classCode === c ? { loginId: s.loginId, token: s.token, classCode: s.classCode, school: s.school || '', className: s.className || '' } : null;
  },
  // 저장소 요청: 반 코드와 (로그인했으면) 아이디·토큰을 붙여요
  async call(params, timeout) {
    const me = this.current(), c = classCode();
    const d = await post({ ...(me ? { loginId: me.loginId, token: me.token } : {}), classCode: c, ...params }, timeout);
    return d;
  },
  async classList() { return post({ action: 'classList' }); },
  // 아이디·비밀번호만 넣으면 계정이 있는 반을 저장소가 찾아요(주소에 ?class= 가 있으면 그 반에서)
  async login(loginId, pin) {
    const q = new URLSearchParams(location.search).get('class');
    const r = await post({ action: 'login', loginId, pin, ...(CODE_RE.test(q || '') ? { classCode: q } : {}) });
    const me = { classCode: r.classCode || (CODE_RE.test(q || '') ? q : ''), school: r.school || '', className: r.className || '', loginId: r.loginId, token: r.token };
    if (r.teacher) return this.asTeacher(r);
    write(me);
    return me;
  },
  // 선생님 계정으로 이 기기에 들어와요. 반이 정해졌으면 바로, 아니면 반 고르기(require 가 보여 줘요)
  asTeacher(r, code = r.classCode) {
    write({ teacher: true, loginId: r.loginId, token: r.token, classCode: code || '', classes: r.classes || [] });
    return this.current() || { teacher: true, pick: true };
  },
  // 교실 관리에서 반을 눌렀을 때: 새로 여는 창(?class=)이 1분 안에 한 번 받아 가요
  handTeacher(r, code) { try { localStorage.setItem(HAND, JSON.stringify({ at: Date.now(), me: { teacher: true, loginId: r.loginId, token: r.token, classCode: code, classes: r.classes || [] } })); } catch { /* 로그인 화면이 나와요 */ } },
  // 선생님: 어느 학교 반으로 볼지 다시 골라요
  chooseClass(app) { return new Promise((resolve) => openSheet({ app, guest: false }, resolve)); },
  // 나가기: 계정을 지워요(다음 아이는 자기 아이디로)
  logout() { write({}); },
  forgetClass() { write({}); },
  // 로그인 화면을 띄우고, 들어가면 아이 정보를 돌려줘요. 저장소가 없으면 { guest: true } (연습)
  //   opts: { app: '앱 이름', guest: false(연습 단추 없음), cancel: true(닫기 단추 → { cancel: true }) }
  require(opts = {}) {
    const me = this.current();
    if (me) return Promise.resolve(me);
    return new Promise((resolve) => openSheet(opts, resolve));
  },
};

// ---------- 로그인 화면 ----------
const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CSS = `
.bb-acc{position:fixed;inset:0;z-index:9999;background:rgba(74,52,38,.32);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);display:grid;place-items:center;padding:16px;font-family:Jua,"Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif;color:#4A3426;word-break:keep-all}
.bb-acc *{box-sizing:border-box}
.bb-acc .box{width:min(420px,100%);max-height:calc(100vh - 32px);overflow:auto;background:#FFF8EC;border:3px solid #4A3426;border-radius:26px;box-shadow:0 6px 0 #4A3426;padding:20px 22px 22px;text-align:center;animation:bbUp .35s cubic-bezier(.2,1.4,.5,1)}
@keyframes bbUp{from{transform:translateY(40px);opacity:0}}
.bb-acc h2{margin:6px 0 2px;font-weight:normal;font-size:28px;line-height:1.2}
.bb-acc .sub{display:inline-block;margin:6px 0 14px;background:#4A3426;color:#FFF8EC;border-radius:99px;padding:4px 14px;font-size:15px}
.bb-acc .crumb{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin:0 0 12px}
.bb-acc .crumb span{background:#F3E4C9;border-radius:99px;padding:2px 10px;font-size:15px}
.bb-acc .list{display:grid;gap:8px}
.bb-acc .pick{font:inherit;font-size:20px;background:#fff;border:3px solid #4A3426;border-radius:16px;box-shadow:0 4px 0 #4A3426;padding:12px 14px;cursor:pointer;color:#4A3426;text-align:left;display:flex;justify-content:space-between;align-items:center;gap:8px}
.bb-acc .pick:active{transform:translateY(4px);box-shadow:none}
.bb-acc .pick small{font-size:13px;background:#F2C14E;border:2px solid #4A3426;border-radius:99px;padding:0 8px;white-space:nowrap}
.bb-acc label{display:block;text-align:left;margin:10px 0;font-size:17px;color:#7A5C46}
.bb-acc input{display:block;width:100%;font:inherit;font-size:22px;margin-top:4px;padding:10px 14px;min-height:54px;border:3px solid #E5D2B4;border-radius:16px;background:#fff;color:#4A3426;letter-spacing:2px}
.bb-acc input:focus{outline:none;border-color:#4A3426}
.bb-acc .go{font:inherit;width:100%;font-size:24px;margin-top:12px;padding:12px;min-height:58px;border:3px solid #4A3426;border-radius:16px;background:#F2C14E;color:#4A3426;box-shadow:0 4px 0 #4A3426;cursor:pointer;transition:transform .08s,box-shadow .08s}
.bb-acc .go:active:not(:disabled){transform:translateY(4px);box-shadow:none}
.bb-acc .go:disabled{opacity:.5}
.bb-acc .back{font:inherit;font-size:15px;margin-top:12px;background:none;border:0;color:#7A5C46;cursor:pointer;text-decoration:underline}
.bb-acc .say{min-height:1.4em;margin:10px 0 0;font-size:16px}.bb-acc .say.bad{color:#C2461F}
.bb-acc .empty{color:#7A5C46;padding:10px}
.bb-acc .x{position:fixed;top:14px;right:14px;font:inherit;font-size:18px;background:#FFF8EC;border:3px solid #4A3426;border-radius:16px;box-shadow:0 4px 0 #4A3426;padding:8px 16px;color:#4A3426;cursor:pointer}
`;
function openSheet(opts, resolve) {
  if (!document.getElementById('bb-acc-css')) { const s = document.createElement('style'); s.id = 'bb-acc-css'; s.textContent = CSS; document.head.append(s); }
  const wrap = document.createElement('div');
  wrap.className = 'bb-acc'; wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-modal', 'true');
  wrap.innerHTML = '<div class="box"></div>' + (opts.cancel ? '<button class="x" type="button">닫기</button>' : '');
  document.body.append(wrap);
  const box = wrap.querySelector('.box');
  const friend = '<ttok-friend size="96" key="app"></ttok-friend>';
  const title = esc(opts.app || '');
  const done = (v) => { wrap.remove(); resolve(v); };
  if (opts.cancel) wrap.querySelector('.x').onclick = () => done({ cancel: true });

  if (!Account.configured()) {
    box.innerHTML = `${friend}<h2>🔑 들어가기</h2><p class="sub">수업 저장소가 아직 연결되지 않았어요.<br>선생님께 말해 주세요.</p>${opts.guest === false ? '' : '<button class="go" data-guest>이 기기에서만 연습하기</button>'}`;
    const g = box.querySelector('[data-guest]'); if (g) g.onclick = () => done({ guest: true });
    return;
  }
  const pick = () => pickClass(box, title, done);
  if (read().teacher) return pick();
  const head = (h, sub) => `${friend}<h2>${h}</h2>${title ? `<p class="sub">${title}</p>` : ''}${sub || ''}`;

  // 아이디·비밀번호만: 계정에 반이 이미 들어 있어요
  box.innerHTML = head('🔑 아이디로 들어가요')
    + '<label>아이디<input id="bbId" maxlength="20" autocomplete="off" autocapitalize="off" spellcheck="false"></label>'
    + '<label>비밀번호<input id="bbPin" type="password" maxlength="10" inputmode="numeric" pattern="[0-9]*" autocomplete="new-password"></label>'
    + '<button class="go" id="bbGo">들어가기</button><p class="say" id="bbSay" aria-live="polite"></p>';
  const id = box.querySelector('#bbId'), pin = box.querySelector('#bbPin'), go = box.querySelector('#bbGo'), say = box.querySelector('#bbSay');
  pin.addEventListener('input', () => { const v = pin.value.replace(/[^0-9]/g, ''); if (v !== pin.value) pin.value = v; });   // 비밀번호는 숫자만
  id.focus();
  const submit = async () => {
    if (!id.value.trim() || !pin.value.trim()) { say.textContent = '아이디와 비밀번호를 넣어 주세요'; say.className = 'say bad'; return; }
    go.disabled = true; say.textContent = '들어가는 중…'; say.className = 'say';
    try { const r = await Account.login(id.value.trim(), pin.value.trim()); if (r.pick) pick(); else done(r); }
    catch (e) { say.textContent = e.message; say.className = 'say bad'; go.disabled = false; }
  };
  go.onclick = submit; pin.onkeydown = (e) => { if (e.key === 'Enter') submit(); };
}

// ---------- 선생님 계정: 반 고르기 ----------
function pickClass(box, title, done) {
  const s = read(), by = new Map(), now = classCode();
  (s.classes || []).forEach((c) => { if (!by.has(c.school)) by.set(c.school, []); by.get(c.school).push(c); });
  box.innerHTML = `<h2>어느 반으로 볼까요?</h2>${title ? `<p class="sub">${title}</p>` : ''}`
    + (by.size ? [...by].map(([n, l]) => `<label>${esc(n)}</label><div class="list">${l.map((c) => `<button class="pick" data-c="${esc(c.code)}">${esc(c.name)}${c.code === now ? '<small>지금</small>' : ''}</button>`).join('')}</div>`).join('') : '<p class="empty">아직 반이 없어요. 교실 관리에서 먼저 만들어 주세요.</p>')
    + '<button class="back" data-out>선생님 계정에서 나가기</button>';
  box.querySelectorAll('[data-c]').forEach((b) => { b.onclick = () => {
    write({ ...read(), classCode: b.dataset.c });
    const u = new URL(location.href);
    if (u.searchParams.get('class')) { u.searchParams.set('class', b.dataset.c); location.href = u.href; if (u.href === location.href) location.reload(); return; }
    done(Account.current());
  }; });
  box.querySelector('[data-out]').onclick = () => { Account.logout(); location.reload(); };
}
// 학생 화면 왼쪽의 작은 「선생님」 표: 지금 어느 반인지 보이고, 누르면 반을 바꾸거나 나가요
function teacherTag(k) {
  if (!document.body) return; const name = ['선생님', k.school, k.name].filter(Boolean).join(' · '), had = document.getElementById('bb-teacher'); if (had?.textContent === name) return; had?.remove();
  const b = Object.assign(document.createElement('button'), { id: 'bb-teacher', type: 'button', textContent: name });
  b.title = `${k.school || ''} ${k.name || ''} · 반 바꾸기`.trim(); b.setAttribute('aria-label', b.title);
  b.style.cssText = 'position:fixed;left:0;top:50%;transform:translateY(-50%);max-height:80vh;overflow:hidden;z-index:9990;writing-mode:vertical-rl;font:17px Jua,system-ui,sans-serif;letter-spacing:1px;color:#FFF8EC;background:#4A3426;border:0;border-radius:0 14px 14px 0;padding:14px 7px;min-height:44px;cursor:pointer;opacity:.9';
  b.onclick = () => openSheet({ cancel: true, app: `지금 ${[k.school, k.name].filter(Boolean).join(' ')}` }, (r) => { if (!r.cancel) location.reload(); });
  document.body.append(b);
}

// 선생님 앱처럼 로그인 화면 없이 저장소만 부를 때
export { post as hubPost };
