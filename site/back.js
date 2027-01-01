// 수업용 사이트의 모든 앱에 붙는 「돌아가기」 단추(site/add-back.mjs 가 배포할 때 넣어요. 공개용 홈페이지는 home/pub.js)
//   로그인한 아이(또는 반 링크 ?class= 로 들어온 아이)는 「← 홈」(학생 첫 화면), 앱 모음에서 열었거나 로그인 없이 주소로 바로 연 사람은 「← 앱 모음」(로그인 화면으로 보내지 않아요). 산타 마을·교안 안에서 열리면 바깥에 단추가 있어서 안 나와요
//   첫 화면의 빈 모서리에 떠요. 놀이 중(그만하기 같은 단추가 있을 때)에는 잘못 누르지 않게 숨어요
(function () {
  if (window.top !== window) return;
  var root = new URL('./', document.currentScript.src).href, q = new URLSearchParams(location.search), list = false;
  try { if (document.referrer.split(/[?#]/)[0].replace(/index\.html$/, '') === root) sessionStorage.setItem('bb.from', 'list'); else if (q.get('class')) sessionStorage.removeItem('bb.from'); list = sessionStorage.getItem('bb.from') === 'list'; } catch (e) { /* 홈으로 */ }
  var a = document.createElement('a'), spots = [[0, 0], [1, 0], [0, 1], [1, 1]]; a.id = 'bb-back';
  function aim() {   // 앱 안에서 로그인할 수도 있어서 그때그때 다시 봐요
    var kid = false; try { kid = !!(JSON.parse(sessionStorage.getItem('bb.account') || '{}') || {}).token; } catch (e) { /* 로그인 안 함 */ }
    var home = !list && (kid || q.get('class')), to = new URL(home ? 'hub/voyage/' : './', root); if (home) ['class', 'hub'].forEach(function (k) { if (q.get(k)) to.searchParams.set(k, q.get(k)); });
    if (a.href !== to.href) { a.href = to.href; a.textContent = home ? '← 홈' : '← 앱 모음'; }
  }
  aim();
  a.style.cssText = 'position:absolute;z-index:900;display:none;align-items:center;height:48px;padding:0 18px;border:2px solid #4A3426;border-radius:24px;background:#FFF8EC;color:#4A3426;font:400 18px/1 Jua,sans-serif;text-decoration:none;white-space:nowrap;box-sizing:border-box';
  function seen(e) { var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden' ? r : null; }
  var down = 0, was = ''; function push(n) { if (n === 1) { was = document.body.style.marginTop; document.body.style.marginTop = '60px'; } else if (down === 1) document.body.style.marginTop = was; down = n; }   // 1 내렸어요 2 내려도 자리가 없어요
  function place() {
    if (!a.isConnected) document.body.appendChild(a);
    aim();
    var H = document.documentElement, all = document.body.querySelectorAll('button,a,h1,h2,p,span,b,li,label,input,select,summary,img'), boxes = [], play = !!document.fullscreenElement, i, r, t, best = null;
    for (i = 0; i < all.length && !play; i++) { t = all[i]; if (t === a || !(r = seen(t))) continue; if (t.tagName === 'BUTTON' && /^[^가-힣A-Za-z0-9]*(그만하기|그만|나가기|끝내기|처음으로|다시 시작)/.test(t.textContent.trim())) play = true; if (t.tagName === 'IMG' ? r.width < H.clientWidth * 0.8 : t.childElementCount === 0 || [].some.call(t.childNodes, function (n) { return n.nodeType === 3 && n.data.trim(); }) || t.tagName === 'BUTTON' || t.tagName === 'A') boxes.push(r); }
    if (play) { a.style.display = 'none'; if (down === 1) push(0); return; }
    a.style.display = 'inline-flex'; var W = H.clientWidth, V = innerHeight, w = a.offsetWidth, h = a.offsetHeight;
    for (i = 0; i < spots.length && !best; i++) { var x = spots[i][0] ? W - w - 12 : 12, y = spots[i][1] ? V - h - 12 : 8, sy = spots[i][1] ? 0 : scrollY; if (!boxes.some(function (b) { return b.left < x + w + 4 && b.right > x - 4 && b.top + sy < y + h + 4 && b.bottom + sy > y - 4; })) best = [x, y, spots[i][1]]; }
    if (!best && down === 0) { push(1); return setTimeout(place, 0); } if (!best && down === 1) push(2);
    if (!best) { a.style.display = 'none'; return; }   // 빈 모서리가 없으면 가리지 않아요
    a.style.position = best[2] ? 'fixed' : 'absolute'; a.style.left = best[0] + 'px'; a.style.top = best[1] + 'px';
  }
  setInterval(place, 500); addEventListener('resize', place); if (document.body) place(); else addEventListener('DOMContentLoaded', place);
})();
