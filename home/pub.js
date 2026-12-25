// 공개용으로 옮긴 앱마다 build.mjs 가 붙여 넣어요: 선생님이 숨긴 앱은 주소로 들어와도 쉬는 중으로 보여요
(function () {
  var id = document.currentScript.dataset.app; if (window.top !== window) return;
  fetch('/api/home').then(function (r) { return r.json(); }).then(function (d) {
    var a = d.ok && d.home && d.home.apps, me = a && a.filter(function (x) { return x.id === id; })[0]; if (!a || (me && me.on)) return;
    var b = document.createElement('div');
    b.setAttribute('style', 'position:fixed;inset:0;z-index:2147483647;display:grid;place-content:center;justify-items:center;gap:16px;padding:24px;background:#fff;color:#1F2A44;font:20px/1.5 Jua,sans-serif;text-align:center');
    b.innerHTML = '<p style="margin:0">이 놀이는 지금 쉬고 있어요.</p><a href="/" style="background:#1F2A44;color:#fff;border-radius:12px;padding:12px 24px;text-decoration:none">다른 놀이 보기</a>'; document.body.appendChild(b);
  }).catch(function () {});
})();
