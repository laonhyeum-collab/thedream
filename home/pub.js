// 공개용으로 옮긴 앱마다 build.mjs 가 붙여 넣어요: 홈으로 가는 단추 · 선생님이 숨긴 앱은 주소로 들어와도 쉬는 중으로 보여요
(function () {
  var id = document.currentScript.dataset.app; if (window.top !== window || id === 'math-concept') return;   // 수학 개념은 늘 열려 있고, 위에 「← 수학」이 있어요
  fetch('/api/home').then(function (r) { return r.json(); }).then(function (d) {
    // 관리자 앱에서 에듀랜드·코딩·사고력 어디에도 고르지 않은 놀이예요(아직 한 번도 정하지 않았으면 모두 열려 있어요)
    var L = (d.ok && d.edu && d.edu.list || []).map(function (x) { return String(x).split('|'); }); if (id === 'math-box' || !L.some(function (x) { return /^h[ct]-/.test(x[0]); })) return;
    if (L.some(function (x) { return x[2] !== '0' && (x[0].replace(/^h[ct]-/, '') === id && x[0] !== id || (x[0] === id && d.edu.open)); })) return;
    var b = document.createElement('div');
    b.style.cssText = 'position:fixed;inset:0;z-index:2147483647;display:grid;place-content:center;justify-items:center;gap:16px;padding:24px;background:#fff;color:#1F2A44;font:20px/1.5 Jua,sans-serif;text-align:center';
    b.innerHTML = '<p>이 놀이는 지금 쉬고 있어요.</p><a href="/">다른 놀이 보기</a>'; b.lastChild.style.cssText = 'background:#1F2A44;color:#fff;border-radius:12px;padding:12px 24px;text-decoration:none'; document.body.appendChild(b);
  }).catch(function () {});

  // 「← 홈」: 보던 칸(코딩·사고력)으로 돌아가요. 첫 화면의 빈 모서리에 떠요. 놀이 중(그만하기 같은 단추가 있을 때)에는 잘못 누르지 않게 숨어요
  var a = document.createElement('div'), home = document.createElement('a'), spots = [[0, 0], [1, 0], [0, 1], [1, 1]];
  var from = ''; try { from = sessionStorage.getItem('bb.k') || ''; } catch (e) { /* 처음 묶음으로 */ }
  a.id = 'bb-home'; a.style.cssText = 'position:absolute;z-index:900;display:none;gap:8px';   // style 속성은 보안 설정(CSP)이 있는 앱에서 막혀요
  home.href = from === 'code' || from === 'think' ? '/#' + from : '/'; home.textContent = '← 홈'; home.setAttribute('aria-label', '블록앤비트 홈으로'); a.appendChild(home);
  [home].forEach(function (e) { e.style.cssText = 'display:inline-flex;align-items:center;height:48px;padding:0 18px;border-radius:24px;background:#fff;color:#1F2A44;font:400 18px/1 Jua,Pretendard,sans-serif;text-decoration:none;white-space:nowrap;box-shadow:0 2px 10px rgba(31,42,68,.28)'; });
  function seen(e) { var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden' ? r : null; }
  var down = 0, was = ''; function push(n) { if (n === 1) { was = document.body.style.marginTop; document.body.style.marginTop = '66px'; } else if (down === 1) document.body.style.marginTop = was; down = n; }   // 1 내렸어요 2 내려도 자리가 없어요
  function place() {
    if (!a.isConnected) document.body.appendChild(a);
    var H = document.documentElement, all = document.body.querySelectorAll('button,a,h1,h2,p,span,b,li,label,input,select,summary,img'), boxes = [], play = !!document.fullscreenElement, i, r, t;
    for (i = 0; i < all.length && !play; i++) { t = all[i]; if (a.contains(t) || !(r = seen(t))) continue; if (t.tagName === 'BUTTON' && /^[^가-힣A-Za-z0-9]*(그만하기|그만|나가기|끝내기|처음으로|다시 시작)/.test(t.textContent.trim())) play = true; if (t.tagName === 'IMG' ? r.width < H.clientWidth * 0.8 : t.childElementCount === 0 || [].some.call(t.childNodes, function (n) { return n.nodeType === 3 && n.data.trim(); }) || t.tagName === 'BUTTON' || t.tagName === 'A') boxes.push(r); }
    if (play) { a.style.display = 'none'; if (down === 1) push(0); return; }
    // 빈 모서리를 찾아요 → 없으면 화면을 한 줄만큼 내려서 맨 위에
    var W = H.clientWidth, V = innerHeight, best = null;
    function find() {
      a.style.display = 'flex'; var w = a.offsetWidth, h = a.offsetHeight; best = null;
      for (i = 0; i < spots.length && !best; i++) { var x = spots[i][0] ? W - w - 12 : 12, y = spots[i][1] ? V - h - 12 : 12, sy = spots[i][1] ? 0 : scrollY; if (!boxes.some(function (b) { return b.left < x + w + 4 && b.right > x - 4 && b.top + sy < y + h + 4 && b.bottom + sy > y - 4; })) best = [x, y, spots[i][1]]; }
      return best;
    }
    if (!find()) { if (down === 0) { push(1); return setTimeout(place, 0); } if (down === 1) push(2); find(); }
    if (!best) { a.style.display = 'none'; return; }   // 빈 모서리가 없으면 가리지 않아요
    a.style.position = best[2] ? 'fixed' : 'absolute'; a.style.left = best[0] + 'px'; a.style.top = best[1] + 'px';
  }
  setInterval(place, 500); addEventListener('resize', place); if (document.body) place(); else addEventListener('DOMContentLoaded', place);
})();
