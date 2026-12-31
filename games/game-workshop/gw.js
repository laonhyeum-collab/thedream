// 우리 게임 회사 — 새 수업 저장소(hub) 연결 · 게임 파일 만들기 (index.html · games.html 이 함께 써요)
// 로그인·저장소 주소·반은 ../../hub/account.js 하나로 해요(학교 › 반 › 아이디). 선생님 열쇠는 절대 넣지 않아요.
// 로그인은 아이디·비밀번호만(계정에 반이 들어 있어요).
'use strict';
const GW = (() => {
  const LESSON = 'gw-maggok34';            // 제출함에서 이 수업을 가리키는 이름(hub/apps.js 의 lesson 과 같아요)
  const BASE = new URL('.', document.currentScript ? document.currentScript.src : location.href);   // gw.js 가 있는 폴더
  let accP = null;
  const acc = () => (accP ||= import(new URL('../../hub/account.js', BASE).href).then((m) => m.Account));

  async function config() { const A = await acc(); return { ok: A.configured() }; }
  async function call(params, timeout = 20000) {
    const A = await acc();
    try { return await A.call(params, timeout); }
    catch (e) { if (/다시 로그인/.test(e.message)) A.logout(); throw e; }
  }
  async function auth() { const me = (await acc()).current(); return me ? { loginId: me.loginId, token: me.token } : null; }
  // 로그인 화면을 띄워요. 저장소가 없으면 { guest: true }
  async function login() { return (await acc()).require({ app: '우리 게임 회사', guest: false, cancel: true }); }
  async function logout() { await window.bbFlush?.(); (await acc()).logout(); }
  // 만들던 게임을 두는 곳: 로그인했으면 아이 계정, 아니면 이 기기
  async function store() { return (await import(new URL('../../hub/drafts.js', BASE).href)).openStore('game-workshop'); }

  // 학생: 내 게임 내기 · 내 것 보기
  async function submit(game) {
    const a = await auth(); if (!a) throw new Error('먼저 내 아이디로 들어와 주세요.');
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
    const A = await acc(), u = new URL('games.html', BASE), q = new URLSearchParams(location.search);
    if (A.classCode()) u.searchParams.set('class', A.classCode());
    if (q.get('hub')) u.searchParams.set('hub', q.get('hub'));
    return u.href;
  }
  return { LESSON, config, call, auth, login, logout, store, submit, mine, shelf, buildHtml, download, playUrl, shopUrl, fileName };
})();
