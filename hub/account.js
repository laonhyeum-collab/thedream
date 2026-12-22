// 🔑 공용 로그인 — 새 수업 저장소(hub)를 쓰는 모든 앱이 이 파일 하나만 써요.
//   새 앱에 붙이는 법:
//     import { Account } from '<사이트>/hub/account.js';
//     const me = await Account.require({ app: '앱 이름' });   // 로그인 화면(아이디·비밀번호)을 띄우고 기다려요
//     await Account.call({ action: 'kvLoad' });             // 반·아이디·토큰을 알아서 붙여 보내요
//   학교·반은 선생님 교실 관리 앱에서만 바꿔요. 앱 코드는 그대로예요.
//   반은 고르지 않아요: 계정에 반이 들어 있어서 아이디·비밀번호만 넣으면 돼요.
//   이 기기에서 한 번 들어가면 같은 사이트의 다른 앱도 같은 반·계정으로 열려요.
import { HUB_CONFIG } from './config.js';
import '../friends/friends.js';   // 말랑 떡 친구들(<ttok-friend>)

const KEY = 'bb.account';
const API_RE = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/;
const CODE_RE = /^[a-z0-9]{8}$/;

function read() { try { return JSON.parse(localStorage.getItem(KEY) || 'null') || {}; } catch { return {}; } }
function write(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* 저장 못 해도 이번엔 돼요 */ } }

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
    write(me);
    return me;
  },
  // 나가기: 이 기기에서 계정을 지워요(다음 아이는 자기 아이디로)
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
.bb-acc{position:fixed;inset:0;z-index:9999;background:rgba(91,62,46,.45);display:grid;place-items:center;padding:16px;font-family:Jua,"Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif;color:#5B3E2E}
.bb-acc *{box-sizing:border-box}
.bb-acc .box{width:min(440px,100%);max-height:calc(100vh - 32px);overflow:auto;background:#FFFDF7;border:3.5px solid #5B3E2E;border-radius:28px;box-shadow:0 6px 0 #5B3E2E;padding:18px 18px 20px;text-align:center}
.bb-acc h2{margin:4px 0 2px;font-weight:normal;font-size:25px}
.bb-acc .sub{margin:0 0 12px;color:#9A7B62;font-size:15px}
.bb-acc .crumb{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin:0 0 12px}
.bb-acc .crumb span{background:#FFF1DA;border:2px solid #5B3E2E;border-radius:99px;padding:2px 10px;font-size:15px}
.bb-acc .list{display:grid;gap:8px}
.bb-acc .pick{font:inherit;font-size:20px;background:#fff;border:3px solid #5B3E2E;border-radius:18px;box-shadow:0 4px 0 #5B3E2E;padding:12px 14px;cursor:pointer;color:#5B3E2E;text-align:left;display:flex;justify-content:space-between;align-items:center;gap:8px}
.bb-acc .pick:active{transform:translateY(3px);box-shadow:0 1px 0 #5B3E2E}
.bb-acc .pick small{font-size:13px;background:#FFE27A;border:2px solid #5B3E2E;border-radius:99px;padding:0 8px;white-space:nowrap}
.bb-acc label{display:block;text-align:left;margin:8px 0;font-size:17px}
.bb-acc input{display:block;width:100%;font:inherit;font-size:22px;margin-top:4px;padding:10px 12px;border:3px solid #D9C3A5;border-radius:14px;background:#fff;color:#5B3E2E;letter-spacing:2px}
.bb-acc input:focus{outline:none;border-color:#F0705A}
.bb-acc .go{font:inherit;width:100%;font-size:23px;margin-top:10px;padding:12px;border:3px solid #5B3E2E;border-radius:18px;background:#F0705A;color:#fff;box-shadow:0 4px 0 #5B3E2E;cursor:pointer}
.bb-acc .go:disabled{opacity:.5}
.bb-acc .back{font:inherit;font-size:15px;margin-top:12px;background:none;border:0;color:#9A7B62;cursor:pointer;text-decoration:underline}
.bb-acc .say{min-height:1.4em;margin:8px 0 0;font-size:16px}.bb-acc .say.bad{color:#C0392B}
.bb-acc .empty{color:#9A7B62;padding:10px}
.bb-acc .x{position:fixed;top:14px;right:14px;font:inherit;font-size:18px;background:#FFFDF7;border:3px solid #5B3E2E;border-radius:99px;padding:6px 14px;color:#5B3E2E;cursor:pointer}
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
    try { done(await Account.login(id.value.trim(), pin.value.trim())); }
    catch (e) { say.textContent = e.message; say.className = 'say bad'; go.disabled = false; }
  };
  go.onclick = submit; pin.onkeydown = (e) => { if (e.key === 'Enter') submit(); };
}

// 선생님 앱처럼 로그인 화면 없이 저장소만 부를 때
export { post as hubPost };
