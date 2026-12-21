// 앱 머리글의 「🙂 마이페이지」 단추: 지금 주소의 반(?class=)·저장소(?hub=)를 그대로 넘겨요
(() => {
  const q = new URLSearchParams(location.search);
  document.querySelectorAll('a[data-me]').forEach((a) => {
    const u = new URL(a.getAttribute('href'), location.href);
    ['class', 'hub'].forEach((k) => { if (q.get(k)) u.searchParams.set(k, q.get(k)); });
    a.href = u.href;
  });
})();
