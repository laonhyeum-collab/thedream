/* 수학 개념 — 화면 (학년·학기·단원 → ① 개념 설명 → ② 예제 → ③ 개념 영상 → ④ 문제지 만들기 → 응용문제 자리) */
(function () {
  'use strict';
  // 문제지가 아직 없는 단원(MORE)은 학기 맨 앞이거나, after 에 적힌 단원 바로 뒤에 놓아요
  const { VIDEOS, MORE } = window.MD_VIDEOS;
  const UNITS = MORE.filter((u) => !u.after).concat(window.MD_UNITS), CONCEPTS = Object.assign({}, window.MD_CONCEPTS, Object.fromEntries(MORE.map((u) => [u.id, u.concept])));
  MORE.filter((u) => u.after).forEach((u) => UNITS.splice(UNITS.findIndex((x) => x.id === u.after) + 1, 0, u));
  const $ = (id) => document.getElementById(id);
  const radio = (name) => document.querySelector('input[name="' + name + '"]:checked').value;
  const setRadio = (name, v) => { const el = document.querySelector('input[name="' + name + '"][value="' + v + '"]'); if (el) el.checked = true; };
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  // 공개용 홈페이지에 옮겨진 화면(<html data-pub>)에서는 위쪽 단추가 「← 수학 영상 · 개념 보기 · 문제지 만들기」예요
  const PUB = document.documentElement.hasAttribute('data-pub');
  if (PUB) { document.querySelector('.tabs').innerHTML = '<a class="tab" href="/#video">← 수학 영상</a><a class="tab on" href="./concept.html" aria-current="page">📘 개념 보기</a><a class="tab" id="toDrill" href="./">🖨 문제지 만들기</a>'; document.querySelector('.lead').textContent = '학년 · 학기 · 단원을 고르면 개념 설명과 영상이 나와요. 같은 단원 문제지도 만들 수 있어요.'; }
  // 공개용: 선생님이 유튜브에 올린(확인한) 영상만 나오고, 숨긴 영상은 빼요
  let pub = null, L = null;
  if (PUB) { try { pub = JSON.parse(localStorage.getItem('bb.home')); } catch (e) { /* 처음 */ } import('/list.js').then((m) => { L = m; show(); }).catch(() => {}); fetch('/api/home').then((r) => r.json()).then((d) => { if (d.ok && JSON.stringify(d.home || null) !== JSON.stringify(pub)) { pub = d.home || null; show(); } }).catch(() => {}); }
  const yt = (id) => { const y = L ? L.ytOf(id, pub && pub.vids) : ''; return /^[\w-]{11}$/.test(y) ? y : ''; };
  const screen = (v, go) => { const y = PUB && yt(v[0]), t = esc(v[1]) + ' 개념 영상'; return y ? '<iframe src="https://www.youtube-nocookie.com/embed/' + y + '?rel=0&playsinline=1' + (go ? '&autoplay=1' : '') + '" title="' + t + '" allow="autoplay; fullscreen; encrypted-media" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>' : '<video src="./video/' + v[0] + '.mp4" poster="./video/' + v[0] + '.jpg" title="' + t + '" controls playsinline preload="none"' + (go ? ' autoplay' : '') + '></video>'; };
  const schoolName = (s) => (s === '초' ? '초등' : '중학교');

  function fillGrades() {
    const s = radio('school'), max = s === '초' ? 6 : 3, cur = $('grade').value;
    $('grade').innerHTML = Array.from({ length: max }, (_, i) => '<option value="' + (i + 1) + '">' + (i + 1) + '학년</option>').join('');
    if (cur && Number(cur) <= max) $('grade').value = cur;
  }
  function fillUnits(keepId) {
    const s = radio('school'), g = Number($('grade').value), sem = Number($('sem').value);
    const list = UNITS.filter((u) => u.school === s && u.grade === g && u.sem === sem);
    $('unit').innerHTML = list.map((u) => '<option value="' + u.id + '">' + esc(u.unit) + (CONCEPTS[u.id] ? '' : ' (개념 준비 중)') + '</option>').join('');
    if (keepId && list.some((u) => u.id === keepId)) $('unit').value = keepId;
    show();
  }
  function loadHash() {
    const p = new URLSearchParams(location.hash.slice(1));
    const u = UNITS.find((x) => x.id === p.get('u'));
    if (!u) return false;
    setRadio('school', u.school); fillGrades(); $('grade').value = String(u.grade); $('sem').value = String(u.sem); fillUnits(u.id);
    return true;
  }

  function show() {
    const u = UNITS.find((x) => x.id === $('unit').value);
    if (!u) { $('concept').innerHTML = ''; return; }
    const c = CONCEPTS[u.id];
    const noSheet = MORE.includes(u), drill = (PUB ? './' : './index.html') + (noSheet ? '' : '#u=' + u.id);
    $('toDrill').href = drill;
    try { history.replaceState(null, '', '#u=' + u.id); } catch (e) { /* file:// 등 */ }
    document.title = '수학 개념 · ' + schoolName(u.school) + ' ' + u.grade + '-' + u.sem + ' ' + u.unit + (PUB ? ' | Block & Bit' : '');
    let h = '<p class="crumb">' + schoolName(u.school) + ' ' + u.grade + '학년 ' + u.sem + '학기</p><h2 class="ctitle">' + esc(u.unit) + '</h2><p class="topic">' + esc(u.topic) + '</p>';
    if (c) {
      h += '<section class="cbox" aria-labelledby="c1"><h3 id="c1"><span class="step">1</span> 개념 설명</h3><ul class="clines">' + c.lines.map((l) => '<li>' + MD_FRAC.html(l) + '</li>').join('') + '</ul>' +
        '<div class="cfigs">' + c.figs.map((f) => '<figure>' + f + '</figure>').join('') + '</div></section>';
      h += '<section class="cbox" aria-labelledby="c2"><h3 id="c2"><span class="step">2</span> 예제 풀이</h3><p class="exq"><b>문제</b> ' + MD_FRAC.html(c.ex.q) + '</p>' + (c.ex.fig ? '<figure class="exfig">' + c.ex.fig + '</figure>' : '') +
        '<button type="button" class="btn" id="showSol" aria-expanded="false" aria-controls="sol">풀이 보기</button>' +
        '<ol class="sol" id="sol" hidden>' + c.ex.steps.map((s) => '<li>' + MD_FRAC.html(s) + '</li>').join('') + '<li class="exa">답: <b>' + MD_FRAC.html(c.ex.ans) + '</b></li></ol></section>';
    } else {
      h += '<section class="cbox"><h3><span class="step">1</span> 개념 설명</h3><p class="soon">이 단원 개념 설명은 준비 중이에요.' + (noSheet ? '' : ' 문제지는 지금도 만들 수 있어요.') + '</p></section>';
    }
    const vids = (VIDEOS[u.id] || []).filter((v) => !PUB || (yt(v[0]) && !((pub && pub.vids && pub.vids[v[0]]) || {}).off));
    h += '<section class="cbox" aria-labelledby="c3"><h3 id="c3"><span class="step">' + (c ? 3 : 2) + '</span> 개념 영상</h3>' +
      (vids.length > 1 ? '<div class="vlist" role="group" aria-label="영상 고르기">' + vids.map((v, i) => '<button type="button" class="vbtn" data-v="' + i + '" aria-pressed="' + (i === 0) + '"><img src="./video/' + v[0] + '.jpg" alt="" loading="lazy" /><span><b>' + (i + 1) + '</b> ' + esc(v[1]) + '</span></button>').join('') + '</div>' : '') +
      (vids.length ? '<div class="vwrap">' + screen(vids[0]) + '</div>' : '<p class="soon">' + (PUB ? '🎬 영상은 곧 열려요!' : '🎬 이 단원 영상은 만들고 있어요.') + '</p>') + '</section>';
    h += '<section class="cbox go" aria-labelledby="c4"><h3 id="c4"><span class="step">' + (c ? 4 : 3) + '</span> ' + (PUB ? '문제지 만들기' : '문제 풀기') + '</h3>' +
      (noSheet ? '<p class="soon">이 단원 문제지는 준비 중이에요.</p></section>' : '<p>개념을 봤으면 같은 단원 문제지를 만들어 풀어 봐요. 난이도·문제 수를 골라 인쇄하거나 PDF로 저장할 수 있어요.</p>' +
      '<a class="btn main" id="makeSheet" href="' + drill + '">🖨 이 단원 문제지 만들기</a></section>');
    if (!PUB) h += '<section class="cbox later" aria-label="응용문제"><h3>응용문제</h3><p class="soon">응용문제는 다음에 넣을 예정이에요.</p></section>';
    $('concept').innerHTML = h;
    // 순서: 개념 설명 → 개념 영상 → 게임 → 예제 → 문제지
    if (c) document.querySelector('.concept .cbox').after($('c3').closest('.cbox'));
    steps(); if (!PUB) playBox(u.id, 'c3');   // 공개용은 개념과 영상만. 놀이는 홈페이지 「놀이」에 따로 있어요
    document.querySelectorAll('.vbtn').forEach((el) => el.addEventListener('click', () => {
      const n = vids[Number(el.dataset.v)];
      document.querySelectorAll('.vbtn').forEach((x) => x.setAttribute('aria-pressed', String(x === el)));
      document.querySelector('.vwrap').innerHTML = screen(n, true);
    }));
    const b = $('showSol');
    if (b) b.addEventListener('click', () => { const s = $('sol'); s.hidden = !s.hidden; b.setAttribute('aria-expanded', String(!s.hidden)); b.textContent = s.hidden ? '풀이 보기' : '풀이 접기'; });
  }

  // 수학 놀이상자에 게임이 있는 단원이면 개념 설명 바로 아래에 게임을 넣어요. 출발하면 이 자리에서 화면 가득 펼쳐지고, 끝나면 돌아와요
  let boxes = null;
  function steps() { document.querySelectorAll('.concept .step').forEach((el, i) => { el.textContent = i + 1; }); }
  function playBox(id, head) {
    document.body.classList.remove('playing');
    (boxes = boxes || import('../../games/math-box/js/units.js').then((m) => m.BOXES).catch(() => [])).then((list) => {
      const b = list.find((x) => x.id === id), first = $(head) && $(head).closest('.cbox'); if (!b || !first || $('unit').value !== id || $('boxGame')) return;
      first.insertAdjacentHTML('afterend', '<section class="cbox go gamebox" aria-labelledby="c5"><h3 id="c5"><span class="step">2</span> 게임하기</h3><div class="gwrap"><img src="../games/math-box/img/' + b.game + '.jpg" alt="' + esc(b.title) + ' 놀이 화면" width="960" height="600" /><iframe id="boxGame" title="' + esc(b.title) + '" src="../games/math-box/?in=concept#u=' + id + '" allow="fullscreen; autoplay"></iframe></div></section>');
      const paper = document.querySelector('.cbox.go:not(.gamebox)'), c4 = $('c4');
      if (c4 && $('makeSheet')) { c4.lastChild.textContent = ' 종이 문제지'; paper.querySelector('p').textContent = '종이로 더 풀어 보고 싶을 때 문제지를 만들어 인쇄해요.'; $('makeSheet').classList.remove('main'); }
      steps();
    });
  }
  window.addEventListener('message', (e) => {
    const f = $('boxGame'); if (!f || e.source !== f.contentWindow || !e.data || !e.data.mathbox) return;
    const play = e.data.mathbox === 'play', was = document.body.classList.contains('playing');
    if (!play) f.style.height = Math.max(200, Math.min(1400, Number(e.data.height) || 0)) + 'px';
    document.body.classList.toggle('playing', play);
    if (was && !play) document.querySelector('.gamebox').scrollIntoView({ block: 'start' });
  });

  document.querySelectorAll('input[name="school"]').forEach((el) => el.addEventListener('change', () => { fillGrades(); fillUnits(); }));
  $('grade').addEventListener('change', () => fillUnits());
  $('sem').addEventListener('change', () => fillUnits());
  $('unit').addEventListener('change', show);
  window.addEventListener('hashchange', loadHash);
  if (!loadHash()) { fillGrades(); fillUnits(); }
})();
