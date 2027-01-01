// 앱 머리글의 「🏠 홈으로」(학생 첫 화면) · 「🙂 마이페이지」 단추: 지금 주소의 반(?class=)·저장소(?hub=)를 그대로 넘겨요
(() => {
  const q = new URLSearchParams(location.search);
  let list = false; const root = new URL('../../', location.href).href;   // 앱 모음에서 열었나요
  try { if (document.referrer.split(/[?#]/)[0].replace(/index\.html$/, '') === root) sessionStorage.setItem('bb.from', 'list'); else if (q.get('class')) sessionStorage.removeItem('bb.from'); list = sessionStorage.getItem('bb.from') === 'list'; } catch { /* 홈으로 */ }
  // 앱 모음에서 열었거나, 로그인하지 않고 반 링크도 없이 바로 열었으면 「앱 모음」으로(로그인 화면으로 보내지 않아요). 앱 안에서 로그인하면 「홈으로」로 바뀌어요
  const kid = () => { try { return !!(JSON.parse(sessionStorage.getItem('bb.account') || '{}') || {}).token; } catch { return false; } };
  const L = [...document.querySelectorAll('a[data-me]')].map((a) => { const u = new URL(a.getAttribute('href'), location.href); ['class', 'hub'].forEach((k) => { if (q.get(k)) u.searchParams.set(k, q.get(k)); }); return [a, u.href, a.innerHTML]; });
  const aim = () => L.forEach(([a, home, html]) => {
    const away = a.hasAttribute('data-exit') && (list || !(kid() || q.get('class'))), to = away ? root : home; if (a.href === to && a.dataset.aim) return;
    a.dataset.aim = 1; a.href = to; if (away) a.textContent = '← 앱 모음'; else a.innerHTML = html;
  });
  aim(); setInterval(aim, 700); L.forEach(([a]) => { if (a.hasAttribute('data-exit') && window.top !== window) a.style.display = 'none'; });   // 마을·교안 안에서 열리면 바깥에 돌아가기 단추가 있어요
})();
