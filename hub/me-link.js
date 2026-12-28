// 앱 머리글의 「🏠 홈으로」(학생 첫 화면) · 「🙂 마이페이지」 단추: 지금 주소의 반(?class=)·저장소(?hub=)를 그대로 넘겨요
(() => {
  const q = new URLSearchParams(location.search);
  let list = false; const root = new URL('../../', location.href).href;   // 앱 모음에서 열었나요
  try { if (document.referrer.split(/[?#]/)[0].replace(/index\.html$/, '') === root) sessionStorage.setItem('bb.from', 'list'); else if (q.get('class')) sessionStorage.removeItem('bb.from'); list = sessionStorage.getItem('bb.from') === 'list'; } catch { /* 홈으로 */ }
  document.querySelectorAll('a[data-me]').forEach((a) => {
    const u = new URL(a.getAttribute('href'), location.href);
    ['class', 'hub'].forEach((k) => { if (q.get(k)) u.searchParams.set(k, q.get(k)); });
    a.href = u.href;
    if (a.hasAttribute('data-exit') && list) { a.href = root; a.textContent = '← 앱 모음'; }
    if (a.hasAttribute('data-exit') && window.top !== window) a.style.display = 'none';   // 마을·교안 안에서 열리면 바깥에 돌아가기 단추가 있어요
  });
})();
