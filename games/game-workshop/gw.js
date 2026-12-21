// 우리 게임 회사 — 우리 반 저장소 연결 · 게임 파일 만들기 (index.html · games.html 이 함께 써요)
// 저장소 주소·반 코드는 ../entry-playground/js/config.js 를 그대로 써요(선생님 열쇠는 절대 넣지 않아요).
// 주소 뒤 ?api=…/exec&class=반코드 로 바꿔 쓸 수도 있어요.
'use strict';
const GW = (() => {
  const LESSON = 'gw-maggok34';            // 제출함에서 이 수업을 가리키는 이름(학습관 수업 카드의 submit.lesson)
  const AUTH_KEY = 'entry-playground.auth'; // 배움섬·게임 월드와 같은 로그인(한 번 들어오면 같이 써요)
  let cfgP = null;
  const BASE = new URL('.', document.currentScript ? document.currentScript.src : location.href);   // gw.js 가 있는 폴더

  function config() {
    if (cfgP) return cfgP;
    cfgP = (async () => {
      let c = { endpoint: '', classCode: '' };
      try { const m = await import('../entry-playground/js/config.js'); c = { ...c, ...(m.CLASS_CONFIG || {}) }; } catch { /* 없어도 게임은 돼요 */ }
      const q = new URLSearchParams(location.search);
      if (/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(q.get('api') || '')) c.endpoint = q.get('api');
      try { const k = await import('../entry-playground/js/classroom.js'); c.classCode = k.pickClass(c.classCode); } catch { if (/^[A-Za-z0-9-]{1,30}$/.test(q.get('class') || '')) c.classCode = q.get('class'); }
      c.ok = /^https:\/\//.test(c.endpoint || '') && !!c.classCode;
      return c;
    })();
    return cfgP;
  }

  async function call(params, timeout = 20000) {
    const c = await config();
    if (!c.ok) throw new Error('우리 반 저장소가 아직 연결되지 않았어요. 선생님께 말해 주세요.');
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), timeout);
    try {
      const res = await fetch(c.endpoint, { method: 'POST', body: JSON.stringify({ ...params, classCode: c.classCode }), signal: ctrl.signal, redirect: 'follow' });
      let d; try { d = JSON.parse(await res.text()); } catch { throw new Error('저장소 대답을 읽지 못했어요. 잠시 뒤 다시 해 봐요.'); }
      if (!d.ok) throw new Error(d.error || '저장소에서 받아 주지 않았어요.');
      return d;
    } catch (e) {
      if (e.name === 'AbortError') throw new Error('저장소 대답이 너무 늦어요. 잠시 뒤 다시 해 봐요.');
      if (e instanceof TypeError) throw new Error('인터넷 연결을 확인해 주세요.');
      throw e;
    } finally { clearTimeout(timer); }
  }

  async function auth() {
    const c = await config();
    try { const a = JSON.parse(localStorage.getItem(AUTH_KEY)); if (a && a.loginId && a.token && a.classCode === c.classCode) return { loginId: a.loginId, token: a.token }; } catch { /* 없음 */ }
    return null;
  }
  // 반 코드 바꾸기(로그인 칸의 「반 코드」): 다른 학교·반 계정으로 들어갈 때
  async function setClass(code) {
    code = String(code || '').trim();
    if (!/^[A-Za-z0-9-]{1,30}$/.test(code)) throw new Error('반 코드는 영문·숫자·- 로 써 주세요');
    const c = await config(); c.classCode = code; c.ok = /^https:\/\//.test(c.endpoint || '') && !!code;
    return c;
  }
  async function login(loginId, pin) {
    const c = await config(), r = await call({ action: 'login', loginId, pin });
    try { (await import('../entry-playground/js/classroom.js')).rememberClass(c.classCode); } catch { /* 괜찮아요 */ }
    try { localStorage.setItem(AUTH_KEY, JSON.stringify({ loginId: r.loginId, token: r.token, classCode: c.classCode })); } catch { /* 괜찮아요 */ }
    return { loginId: r.loginId, token: r.token };
  }
  function logout() { try { localStorage.removeItem(AUTH_KEY); } catch { /* 괜찮아요 */ } }

  // 학생: 내 게임 내기 · 내 것 보기
  async function submit(game) {
    const a = await auth(); if (!a) throw new Error('먼저 우리 반 아이디로 들어와 주세요.');
    return call({ ...a, action: 'subSubmit', lesson: LESSON, kind: 'game', title: game.name || '내 게임', data: JSON.stringify(packGame(game)) });
  }
  async function mine() { const a = await auth(); if (!a) return null; return (await call({ ...a, action: 'subMine', lesson: LESSON })).sub; }
  // 누구나(반 코드만): 선생님이 통과시킨 게임 목록
  async function shelf() { return (await call({ action: 'subShelf', lesson: LESSON })).list || []; }

  // 게임 하나를 혼자 열리는 html 파일로: play.html + engine.js + 게임 정보
  async function buildHtml(game) {
    const g = cleanGame(game); if (!g) throw new Error('게임 정보가 올바르지 않아요.');
    const get = async (f) => { const r = await fetch(new URL(f, BASE), { cache: 'no-cache' }); if (!r.ok) throw new Error('파일을 받지 못했어요: ' + f); return r.text(); };
    const [page, eng] = await Promise.all([get('play.html'), get('engine.js')]);
    const tag = '<script src="engine.js"></script>', slot = '<script id="gamedata" type="application/json">null</script>';
    if (!page.includes(tag) || !page.includes(slot)) throw new Error('play.html 모양이 달라요.');
    const json = JSON.stringify(packGame(g)).replace(/</g, '\\u003c');
    return page.replace(tag, () => '<script>\n' + eng.replace(/<\/script/gi, '<\\/script') + '\n</script>').replace(slot, () => '<script id="gamedata" type="application/json">' + json + '</script>');
  }
  // 파일 이름은 영어로(한글 이름은 기기에 따라 「download」로 바뀌어요). 게임 안에는 한글 이름이 그대로 나와요
  const fileName = (g) => 'mygame-' + (ITEMS[g.item] ? g.item : 'game') + '.html';
  async function download(game) {
    const html = await buildHtml(game), url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = fileName(game); document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  // 바로 하기 주소(설치 없이, 아이폰은 「홈 화면에 추가」)
  const playUrl = (game) => new URL('play.html#g=' + encodeGame(game), BASE).href;
  async function shopUrl() {
    await config();
    const u = new URL('games.html', BASE), q = new URLSearchParams(location.search);
    ['api', 'class'].forEach((k) => q.get(k) && u.searchParams.set(k, q.get(k)));
    return u.href;
  }
  return { LESSON, config, call, auth, login, setClass, logout, submit, mine, shelf, buildHtml, download, playUrl, shopUrl, fileName };
})();
