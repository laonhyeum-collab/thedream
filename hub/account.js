// 🔑 공용 로그인 — 새 수업 저장소(hub)를 쓰는 모든 앱이 이 파일 하나만 써요.
//   새 앱에 붙이는 법:
//     import { Account } from '<사이트>/hub/account.js';
//     const me = await Account.require({ app: '앱 이름' });   // 로그인 화면(학교 › 반 › 아이디·비밀번호)을 띄우고 기다려요
//     await Account.call({ action: 'kvLoad' });             // 반·아이디·토큰을 알아서 붙여 보내요
//   학교·반은 선생님 교실 관리 앱에서만 바꿔요. 앱 코드는 그대로예요.
//   주소에 ?class=반코드 가 있으면(선생님 앱의 반 QR) 학교·반 고르기를 건너뛰어요.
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
  async login(code, school, className, loginId, pin) {
    const r = await post({ action: 'login', classCode: code, loginId, pin });
    write({ classCode: code, school, className, loginId: r.loginId, token: r.token });
    return this.current() || { loginId: r.loginId, token: r.token, classCode: code, school, className };
  },
  // 나가기: 계정만 지우고 반은 기억해요(다음 아이가 같은 반이면 아이디만)
  logout() { const s = read(); write({ classCode: s.classCode, school: s.school, className: s.className }); },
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
  let data = null, school = null, cls = null;
  const done = (v) => { wrap.remove(); resolve(v); };
  if (opts.cancel) wrap.querySelector('.x').onclick = () => done({ cancel: true });

  if (!Account.configured()) {
    box.innerHTML = `${friend}<h2>🔑 들어가기</h2><p class="sub">수업 저장소가 아직 연결되지 않았어요.<br>선생님께 말해 주세요.</p>${opts.guest === false ? '' : '<button class="go" data-guest>이 기기에서만 연습하기</button>'}`;
    const g = box.querySelector('[data-guest]'); if (g) g.onclick = () => done({ guest: true });
    return;
  }
  const head = (h, sub) => `${friend}<h2>${h}</h2>${title ? `<p class="sub">${title}</p>` : ''}${sub || ''}`;
  const crumb = () => `<div class="crumb">${school ? `<span>🏫 ${esc(school.name)}</span>` : ''}${cls ? `<span>👥 ${esc(cls.name)}</span>` : ''}</div>`;

  function stepSchool() {
    school = null; cls = null;
    const sc = data.schools.filter((s) => data.classes.some((c) => c.school === s.id));
    if (sc.length === 1) { school = sc[0]; return stepClass(true); }
    box.innerHTML = head('🏫 우리 학교를 골라요') + `<div class="list">${sc.map((s) => `<button class="pick" data-s="${esc(s.id)}">${esc(s.name)}</button>`).join('') || '<p class="empty">아직 반이 없어요. 선생님께 말해 주세요.</p>'}</div>`;
    box.querySelectorAll('[data-s]').forEach((b) => { b.onclick = () => { school = sc.find((s) => s.id === b.dataset.s); stepClass(false); }; });
  }
  function stepClass(only) {
    cls = null;
    const list = data.classes.filter((c) => c.school === school.id);
    box.innerHTML = head('👥 우리 반을 골라요') + crumb() + `<div class="list">${list.map((c) => `<button class="pick" data-c="${esc(c.code)}"><span>${esc(c.name)}</span>${c.kind === 'special' ? `<small>${esc(c.term || '특강')}</small>` : ''}</button>`).join('')}</div>${only ? '' : '<button class="back" data-back>← 학교 다시 고르기</button>'}`;
    box.querySelectorAll('[data-c]').forEach((b) => { b.onclick = () => { cls = list.find((c) => c.code === b.dataset.c); stepLogin(); }; });
    const bk = box.querySelector('[data-back]'); if (bk) bk.onclick = stepSchool;
  }
  function stepLogin(fixed) {
    box.innerHTML = head('🔑 아이디로 들어가요') + crumb()
      + '<label>아이디<input id="bbId" maxlength="20" autocomplete="off" autocapitalize="off" spellcheck="false"></label>'
      + '<label>비밀번호<input id="bbPin" type="password" maxlength="10" inputmode="numeric" autocomplete="new-password"></label>'
      + `<button class="go" id="bbGo">들어가기</button><p class="say" id="bbSay" aria-live="polite"></p>${fixed ? '' : '<button class="back" data-back>← 반 다시 고르기</button>'}`;
    const id = box.querySelector('#bbId'), pin = box.querySelector('#bbPin'), go = box.querySelector('#bbGo'), say = box.querySelector('#bbSay');
    pin.addEventListener('input', () => { const v = pin.value.replace(/[^0-9]/g, ''); if (v !== pin.value) pin.value = v; });   // 비밀번호는 숫자만
    const bk = box.querySelector('[data-back]'); if (bk) bk.onclick = () => stepClass(false);
    id.focus();
    const submit = async () => {
      if (!id.value.trim() || !pin.value.trim()) { say.textContent = '아이디와 비밀번호를 넣어 주세요'; say.className = 'say bad'; return; }
      go.disabled = true; say.textContent = '들어가는 중…'; say.className = 'say';
      try { done(await Account.login(cls.code, school ? school.name : '', cls.name, id.value.trim(), pin.value.trim())); }
      catch (e) { say.textContent = e.message; say.className = 'say bad'; go.disabled = false; }
    };
    go.onclick = submit; pin.onkeydown = (e) => { if (e.key === 'Enter') submit(); };
  }

  box.innerHTML = head('🔑 들어가기', '<p class="sub">불러오는 중…</p>');
  Account.classList().then((d) => {
    data = { schools: d.schools || [], classes: d.classes || [] };
    const code = classCode();
    const hit = data.classes.find((c) => c.code === code);
    if (hit) { cls = hit; school = data.schools.find((s) => s.id === hit.school) || null; return stepLogin(new URLSearchParams(location.search).get('class') === code); }
    stepSchool();
  }).catch((e) => { box.innerHTML = head('🔑 들어가기') + `<p class="say bad">${esc(e.message)}</p><button class="go" data-retry>다시 해 보기</button>`; box.querySelector('[data-retry]').onclick = () => { wrap.remove(); openSheet(opts, resolve); }; });
}

// 선생님 앱처럼 로그인 화면 없이 저장소만 부를 때
export { post as hubPost };
