// 작품·함께 보기 저장소
// - 우리 반 저장소(Apps Script) 주소가 있으면 서버 방식: 여러 기기가 같은 놀이마당을 봐요.
// - 없으면 「이 기기 미리 보기」: 선생님이 이 기기에 올린 작품만 보이고, 함께 보기는 꺼져요.

import { CLASS_CONFIG } from './config.js';

const CFG_KEY = 'entry-playground.config';
const AUTH_KEY = 'entry-playground.auth';
export const MAX_BOOTHS = 40;   // 작품 수(번호 = 보여 주는 순서, 게임관은 따로)

export function isValidEndpoint(url) {
  try { const u = new URL(url); return u.protocol === 'https:' || u.hostname === 'localhost' || u.hostname === '127.0.0.1'; } catch { return false; }
}
export function loadConfig(search = globalThis.location ? location.search : '') {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(CFG_KEY) || '{}'); } catch { /* 없음 */ }
  const q = new URLSearchParams(search);
  // 우리 반 공용 설정(config.js)이 있으면 그 값이 먼저예요. 이 기기에 예전에 기억된 다른 저장소 값은 쓰지 않아요
  // 같은 저장소의 다른 반(선생님 화면 「반 추가」)으로 들어온 기기는 그 반 코드를 기억해요
  const sameStore = CLASS_CONFIG.endpoint && saved.endpoint === CLASS_CONFIG.endpoint && saved.classCode;
  const base = CLASS_CONFIG.endpoint ? (sameStore ? { endpoint: CLASS_CONFIG.endpoint, classCode: saved.classCode } : CLASS_CONFIG) : saved;
  const cfg = { endpoint: q.get('api') || base.endpoint || '', classCode: q.get('class') || base.classCode || '' };
  if (q.get('api') || q.get('class')) saveConfig(cfg);
  return cfg;
}
export function saveConfig(cfg) {
  try { localStorage.setItem(CFG_KEY, JSON.stringify({ endpoint: cfg.endpoint || '', classCode: cfg.classCode || '' })); } catch { /* 저장 불가 */ }
}
// 아이들에게 줄 주소: 공용 설정(config.js)이 우리 반 값이면 그냥 주소, 아니면 연결 정보를 붙여요
export function studentLink(cfg, href = globalThis.location ? location.href : '') {
  const u = new URL('./', href);
  const same = cfg.endpoint === CLASS_CONFIG.endpoint && cfg.classCode === CLASS_CONFIG.classCode;
  if (cfg.endpoint && cfg.endpoint === CLASS_CONFIG.endpoint && !same) u.searchParams.set('class', cfg.classCode || '');   // 같은 저장소의 다른 반: 반 코드만
  else if (cfg.endpoint && !same) { u.searchParams.set('api', cfg.endpoint); u.searchParams.set('class', cfg.classCode || ''); }
  return u.toString();
}
// 아이 로그인(이 기기에 기억): { loginId, token, classCode, endpoint } — 어느 저장소·반에서 받은 로그인인지 같이 적어요
// 반이 바뀐 기기(다른 반 주소로 열림)에서는 예전 반 로그인을 쓰지 않아요
export function loadAuth(classCode) { try { const a = JSON.parse(localStorage.getItem(AUTH_KEY) || 'null'); return a && a.loginId && a.token && !(classCode && a.classCode && a.classCode !== classCode) ? a : null; } catch { return null; } }
export function saveAuth(a, classCode = '', endpoint = '') { try { if (a) localStorage.setItem(AUTH_KEY, JSON.stringify({ loginId: a.loginId, token: a.token, classCode, ...(endpoint ? { endpoint } : {}) })); else localStorage.removeItem(AUTH_KEY); } catch { /* 괜찮아요 */ } }
// 지금 로그인한 아이의 연결 { endpoint, classCode, loginId, token }. 로그인이 없으면 null
// 창 안에서 열리는 배움섬 놀이가 써요. 기본 주소로 들어온 기기에는 저장된 설정이 없으니 config.js 값까지 봐요
export function loadSession() {
  let saved = null; try { saved = JSON.parse(localStorage.getItem(CFG_KEY) || 'null'); } catch { /* 없음 */ }
  let a = loadAuth(), cfg = a;
  if (!a) return null;
  if (!a.endpoint) {   // 예전에 저장된 로그인(저장소 주소가 없어요)
    cfg = saved?.endpoint && saved.classCode && loadAuth(saved.classCode) ? saved : loadConfig('');
    a = loadAuth(cfg.classCode);
  }
  return a && cfg.endpoint ? { endpoint: cfg.endpoint, classCode: a.classCode || cfg.classCode || '', loginId: a.loginId, token: a.token } : null;
}

export function b64ToBytes(b64) {
  const bin = atob(b64);
  const u8 = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  return u8;
}
export function bytesToB64(u8) {
  let s = '';
  for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
  return btoa(s);
}

// ---------- 서버 ----------
export function serverStore(cfg, fetchImpl = globalThis.fetch && globalThis.fetch.bind(globalThis)) {
  let auth = null;
  async function call(params, timeout = 25000) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeout);
    try {
      const res = await fetchImpl(cfg.endpoint, { method: 'POST', body: JSON.stringify({ ...(auth || {}), ...params, classCode: cfg.classCode }), signal: ctrl.signal, redirect: 'follow' });
      let data;
      try { data = JSON.parse(await res.text()); } catch { throw new Error('저장소 응답을 읽지 못했어요 (주소·배포 설정 확인)'); }
      if (!data.ok) throw new Error(data.error || '저장소에서 거절했어요');
      return data;
    } catch (e) {
      if (e.name === 'AbortError') throw new Error('저장소 응답이 너무 늦어요. 잠시 뒤 다시 해 보세요');
      if (e instanceof TypeError) throw new Error('저장소에 연결하지 못했어요 (배포 「액세스: 모든 사용자」, 주소 끝 /exec 확인)');
      throw e;
    } finally { clearTimeout(timer); }
  }
  return {
    mode: 'server',
    setAuth(a) { auth = a ? { loginId: a.loginId, token: a.token } : null; },
    async login(loginId, pin) { return call({ action: 'login', loginId, pin }); },
    async me() { return call({ action: 'me' }); },
    async info() { return call({ action: 'ping' }); },
    async setClassName(teacherKey, name) { return call({ action: 'setClassName', teacherKey, name }); },
    async setSubject(teacherKey, subject) { return call({ action: 'setSubject', teacherKey, subject }); },
    async saveThumb(id, data) { return call({ action: 'saveThumb', id, data }); },
    async teacherThumb(teacherKey, id, data) { return call({ action: 'teacherThumb', teacherKey, id, data }); },
    async saveNick(nick) { return call({ action: 'saveNick', nick }); },
    async saveLook(look) { return call({ action: 'saveLook', look }); },
    async works(teacherKey) { const r = await call({ action: 'works', ...(teacherKey ? { teacherKey } : {}) }); return { works: r.works || [], top: r.top || [], festival: !!r.festival, className: r.className || '', subject: r.subject || '' }; },
    async classes(teacherKey) { return (await call({ action: 'classes', teacherKey })).classes || []; },
    async addClass(teacherKey, newCode, name, subject) { return (await call({ action: 'addClass', teacherKey, newCode, name, subject })).classes || []; },
    async setFestival(teacherKey, on) { return call({ action: 'setFestival', teacherKey, on: !!on }); },
    async lessonList(teacherKey) { return call({ action: 'lessonList', teacherKey }, 40000); },
    async lessonPick(teacherKey, id, on) { return call({ action: 'lessonPick', teacherKey, id, on: !!on }, 40000); },
    async lessonView(teacherKey, id) { return call({ action: 'lessonView', teacherKey, id }, 30000); },
    async lessonBank(teacherKey) { return call({ action: 'lessonBank', teacherKey }, 30000); },
    async work(id) {
      const r = await call({ action: 'work', id }, 90000);
      return r.kind === 'link' ? { kind: 'link', link: r.link } : { kind: 'file', bytes: b64ToBytes(r.data) };
    },
    async like(id, sid) { return call({ action: 'like', id, sid }); },
    async presence(me) { return call({ action: 'presence', ...me }, 10000); },
    leave(sid) {
      try { navigator.sendBeacon && navigator.sendBeacon(cfg.endpoint, new Blob([JSON.stringify({ ...(auth || {}), action: 'presence', classCode: cfg.classCode, sid, leave: true })], { type: 'text/plain' })); } catch { /* 괜찮아요 */ }
    },
    // 선생님
    async checkKey(teacherKey) { return call({ action: 'checkKey', teacherKey }); },
    async upload(teacherKey, { no, title, hall = '', bytes }) { return call({ action: 'upload', teacherKey, no, title, hall, data: bytesToB64(bytes) }, 180000); },
    async setLink(teacherKey, { no, title, hall = '', link }) { return call({ action: 'setLink', teacherKey, no, title, hall, link }); },
    async edit(teacherKey, { id, no, title, hall }) { return call({ action: 'edit', teacherKey, id, no, title, hall }); },
    async remove(teacherKey, id) { return call({ action: 'remove', teacherKey, id }); },
    async accounts(teacherKey) { return call({ action: 'accounts', teacherKey }); },
    // 📨 쪽지
    async noteSend(teacherKey, { title, url, to }) { return call({ action: 'noteSend', teacherKey, title, url, to }); },
    async noteList(teacherKey) { return call({ action: 'noteList', teacherKey }); },
    async noteDelete(teacherKey, id) { return call({ action: 'noteDelete', teacherKey, id }); },
    async noteRead(id) { return call({ action: 'noteRead', id }); },
    async createAccounts(teacherKey, { prefix, from, count }) { return call({ action: 'createAccounts', teacherKey, prefix, from, count }); },
    async resetPin(teacherKey, loginId, pin) { return call({ action: 'resetPin', teacherKey, loginId, ...(pin ? { pin } : {}) }); },
    async removeAccount(teacherKey, loginId) { return call({ action: 'removeAccount', teacherKey, loginId }); },
    // 🎪 배움광장(선생님이 진행)
    async roomState(teacherKey) { return call({ action: 'roomState', teacherKey }, 10000); },
    async roomCmd(teacherKey, cmd, more = {}) { return call({ action: 'roomCmd', teacherKey, cmd, ...more }); },
    async roomReports(teacherKey) { return (await call({ action: 'roomReports', teacherKey })).reports || []; },
  };
}

// ---------- 이 기기 미리 보기(IndexedDB) ----------
function idb() {
  return new Promise((ok, bad) => {
    const r = indexedDB.open('entry-playground', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('works', { keyPath: 'id' });
    r.onsuccess = () => ok(r.result);
    r.onerror = () => bad(new Error('이 기기에 저장할 수 없어요(시크릿 창이면 일반 창에서 열어 주세요)'));
  });
}
async function tx(mode, fn) {
  const db = await idb();
  return new Promise((ok, bad) => {
    const t = db.transaction('works', mode);
    const st = t.objectStore('works');
    let out;
    Promise.resolve(fn(st)).then((v) => { out = v; });
    t.oncomplete = () => ok(out);
    t.onerror = () => bad(t.error);
  });
}
const req = (r) => new Promise((ok, bad) => { r.onsuccess = () => ok(r.result); r.onerror = () => bad(r.error); });
const LIKE_KEY = 'entry-playground.locallikes';

export function localStore() {
  const likes = () => { try { return JSON.parse(localStorage.getItem(LIKE_KEY) || '{}'); } catch { return {}; } };
  const all = () => tx('readonly', (st) => req(st.getAll()));
  async function put(entry) {
    const list = await all();
    await tx('readwrite', (st) => { list.filter((w) => w.no === entry.no).forEach((w) => st.delete(w.id)); st.put(entry); });
    return { work: entry };
  }
  return {
    mode: 'local',
    async works() {
      const l = likes();
      const works = (await all()).map((w) => ({ id: w.id, no: w.no, title: w.title, hall: w.hall || '', kind: w.kind, link: w.link || '', size: w.size || 0, likes: l[w.id] ? 1 : 0, today: l[w.id] ? 1 : 0, thumb: w.thumb || '' })).sort((a, b) => a.no - b.no);
      return { works, top: works.filter((w) => w.today).slice(0, 3), festival: true };
    },
    async work(id) {
      const w = await tx('readonly', (st) => req(st.get(id)));
      if (!w) throw new Error('작품을 찾지 못했어요');
      return w.kind === 'link' ? { kind: 'link', link: w.link } : { kind: 'file', bytes: new Uint8Array(w.bytes) };
    },
    async like(id) { const l = likes(); const already = !!l[id]; l[id] = 1; try { localStorage.setItem(LIKE_KEY, JSON.stringify(l)); } catch { /* 괜찮아요 */ } return { already, likes: 1 }; },
    async presence() { return { others: [], interval: 3000 }; },
    async noteRead() { return { read: false }; },
    leave() {},
    async checkKey() { return {}; },
    async upload(_k, { no, title, hall = '', bytes }) { return put({ id: 'L' + Date.now().toString(36) + no, no, title, hall, kind: 'file', size: bytes.length, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) }); },
    async setLink(_k, { no, title, hall = '', link }) { return put({ id: 'L' + Date.now().toString(36) + no, no, title, hall, kind: 'link', link }); },
    async edit(_k, { id, no, title, hall }) {
      const list = await all();
      const w = list.find((x) => x.id === id);
      if (!w) throw new Error('작품을 찾지 못했어요');
      await tx('readwrite', (st) => {
        if (no != null && no !== w.no) list.filter((x) => x !== w && x.no === no).forEach((x) => { x.no = w.no; st.put(x); });
        if (no != null) w.no = no;
        if (title != null) w.title = title || w.title;
        if (hall != null) w.hall = hall;
        st.put(w);
      });
      return {};
    },
    async remove(_k, id) { await tx('readwrite', (st) => st.delete(id)); return {}; },
    async saveThumb(id, data) { const w = await tx('readonly', (st) => req(st.get(id))); if (w) { w.thumb = data; await tx('readwrite', (st) => st.put(w)); } return { saved: !!w }; },
    async teacherThumb(_k, id, data) { return this.saveThumb(id, data); },
  };
}

export function openStore(cfg) { return cfg.endpoint && isValidEndpoint(cfg.endpoint) ? serverStore(cfg) : localStore(); }

// 파일 이름 → 작품 제목·번호 짐작: 「03_피하기 게임.ent」 → { no: 3, title: '피하기 게임' }
export function guessFromName(name) {
  const stem = String(name || '').replace(/\.(ent|pdf|png|jpe?g)$/i, '').trim();
  const m = /^(\d{1,2})(?!\d)\s*[._\-)\]번\s]*\s*(.*)$/.exec(stem);
  if (m && Number(m[1]) >= 1 && Number(m[1]) <= MAX_BOOTHS) return { no: Number(m[1]), title: (m[2] || '').trim() || `${Number(m[1])}번 작품` };
  return { no: 0, title: stem || '이름 없는 작품' };
}
// 비어 있는 번호부터 채우기
export function assignNumbers(items, taken = []) {
  const used = new Set(taken);
  for (const it of items) if (it.no) { if (used.has(it.no)) it.no = 0; else used.add(it.no); }
  let n = 1;
  for (const it of items) if (!it.no) { while (used.has(n) && n <= MAX_BOOTHS) n++; it.no = n <= MAX_BOOTHS ? n : 0; used.add(n); }
  return items;
}

// ---------- 예시 작품(samples/examples) ----------
// 걸린 작품이 하나도 없으면 학생 화면에 예시 작품(완료 작품)을 바로 걸어 둬요.
// 선생님이 작품을 하나라도 올리면 예시는 사라지고 올린 작품만 보여요.
export const EXAMPLE_PREFIX = 'EX-';
export async function loadExampleList(fetchImpl = globalThis.fetch && globalThis.fetch.bind(globalThis), base = 'samples/examples/') {
  const res = await fetchImpl(base + 'index.json');
  if (!res.ok) throw new Error('예시 작품 목록을 찾지 못했어요');
  const list = await res.json();
  return list.filter((e) => e && e.file && e.no >= 1 && e.no <= MAX_BOOTHS)
    .map((e) => ({ id: EXAMPLE_PREFIX + e.no, no: e.no, title: e.title || `${e.no}번 작품`, hall: e.hall || '', kind: 'file', file: base + e.file, example: true, size: 0, likes: 0, today: 0 }));
}
export function withExamples(inner, fetchImpl = globalThis.fetch && globalThis.fetch.bind(globalThis), base = 'samples/examples/') {
  let examples = null;
  const exList = async () => { if (!examples) { try { examples = await loadExampleList(fetchImpl, base); } catch { examples = []; } } return examples; };
  const isEx = (id) => String(id || '').startsWith(EXAMPLE_PREFIX);
  return {
    ...inner,
    showingExamples: false,
    async works() {
      const r = await inner.works();
      if (r.works.length) { this.showingExamples = false; return r; }
      const works = await exList();
      this.showingExamples = works.length > 0;
      return { works, top: [], festival: r.festival };
    },
    async work(id) {
      if (!isEx(id)) return inner.work(id);
      const ex = (await exList()).find((w) => w.id === id);
      if (!ex) throw new Error('예시 작품을 찾지 못했어요');
      const res = await fetchImpl(ex.file);
      if (!res.ok) throw new Error('예시 작품 파일을 찾지 못했어요');
      return { kind: 'file', bytes: new Uint8Array(await res.arrayBuffer()) };
    },
    async like(id, sid) { return isEx(id) ? { already: false, likes: 1 } : inner.like(id, sid); },
  };
}
