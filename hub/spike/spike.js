// 🧱 레고 스파이크 교안(TV) — 목록 + ?id=e01 회차 화면.
// 글·코드 블록은 ../course/spike/ 회차 파일에, 3D 그림은 stage.js에 있어요. 이 파일은 화면만 그려요.
import { COURSE, LESSONS, load } from '../course/spike/index.js';
import { createStage } from './stage.js';

const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const q = new URLSearchParams(location.search), id = q.get('id');
const safeStage = (o) => { try { return createStage($('#world'), o); } catch { return { view() {}, onSay() {}, reset() {}, idle() {}, act: () => new Promise((ok) => setTimeout(ok, 500)) }; } };   // 3D가 안 되는 기기에서도 글은 보여요

// ---------- 코드 블록 ----------
const S = (d, x = '') => `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/>${x}</svg>`;
const REEL = '<circle cx="24" cy="24" r="12.5" fill="#fff" stroke="none"/><g fill="#0072C4" stroke="none"><circle cx="24" cy="17" r="3"/><circle cx="24" cy="31" r="3"/><circle cx="17" cy="24" r="3"/><circle cx="31" cy="24" r="3"/></g>';
const NINE = (f) => `<svg viewBox="0 0 48 48">${[0, 1, 2].map((a) => [0, 1, 2].map((b) => `<rect x="${3 + a * 15}" y="${3 + b * 15}" width="12" height="12" rx="2" fill="${f}"/>`).join('')).join('')}</svg>`;
const ICON = {
  start: '<svg viewBox="0 0 48 48"><path d="M14 8 L38 24 L14 40Z" fill="#fff" stroke="#fff" stroke-width="5" stroke-linejoin="round"/></svg>',
  'motor.cw': S('M10 36 A19 19 0 1 1 41 32 M46 23 L41 33 L32 28', REEL), 'motor.ccw': S('M38 36 A19 19 0 1 0 7 32 M2 23 L7 33 L16 28', REEL),
  speed: `<svg viewBox="0 0 48 48"><g transform="translate(-2,-7)">${REEL.replace('12.5', '15')}</g><g fill="#BFE8C9"><rect x="22" y="38" width="5" height="8"/><rect x="29" y="33" width="5" height="13"/><rect x="36" y="27" width="5" height="19"/><rect x="43" y="20" width="5" height="26"/></g></svg>`,
  wait: '<svg viewBox="0 0 48 48" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"><path d="M12 5 H36 M12 43 H36 M15 5 V13 L24 24 L33 13 V5 M15 43 V35 L24 24 L33 35 V43"/><path d="M18 42 L24 34 L30 42Z" fill="#fff"/></svg>',
  'light.on': NINE('#FFE469'), 'light.green': NINE('#4FD07A'), 'light.off': NINE('#5C2FC0'), sound: S('M6 18 H14 L25 8 V40 L14 30 H6Z M32 17 Q36 24 32 31 M38 11 Q46 24 38 37'), screen: S('M4 8 H44 V36 H4Z M17 43 H31 M9 31 L19 20 L26 27 L32 21 L39 29'),
  'move.up': S('M24 42 V8 M11 20 L24 7 L37 20'), 'move.right': S('M9 32 A16 16 0 1 1 38 33 M44 23 L38 34 L27 29'), 'move.left': S('M39 32 A16 16 0 1 0 10 33 M4 23 L10 34 L21 29'), loop: S('M8 20 A17 17 0 0 1 39 15 M40 5 V16 H29 M40 28 A17 17 0 0 1 9 33 M8 43 V32 H19'),
};
const LEVEL = { slow: '느리게', mid: '보통', fast: '빠르게' };
let bn = 0;
function icon(b) {
  const k = bn++;
  if (b.b === 'loop') return `<div class="lp${b.in.length ? '' : ' none'}" data-k="${k}">${b.in.map(icon).join('')}${ICON.loop}<u>${esc(b.v)}</u></div>`;
  const v = b.v != null ? b.v : b.b === 'speed' ? LEVEL[b.i] : '';
  return `<div class="ic ${esc(b.b)}${b.idea ? ' idea' : ''}" data-k="${k}">${ICON[`${b.b}.${b.i}`] || ICON[b.b] || ''}${v !== '' ? `<u${b.b === 'speed' ? ' style="font-size:calc(2.5*var(--u));padding:.1em .5em;white-space:nowrap"' : ''}>${esc(v)}</u>` : ''}</div>`;
}
// 글 블록: [고르는 칸] (숫자 칸) {#색}
const words = (t) => esc(t).replace(/\[([^\]]+)\]/g, '<b>$1</b>').replace(/\(([-\dA-F.]+)\)/g, '<s>$1</s>').replace(/\{(#[0-9A-Fa-f]{6})\}/g, '<i style="background:$1"></i>').replace(/&lt;<\/b>/g, '&lt;</b>');
const word = (b) => `<div class="w ${esc(b.b)}" data-k="${bn++}">${words(b.t).replace(/>([^<>]+)</g, '><span>$1</span><').replace(/^([^<]+)/, '<span>$1</span>').replace(/([^>]+)$/, '<span>$1</span>')}</div>`;
const stack = (s, icons) => { const name = s.name ? `<p>${esc(s.name)}</p>` : ''; return `<div class="stk">${name}<div class="${icons ? 'icons' : 'wd'}">${s.blocks.map(icons ? icon : word).join('')}</div></div>`; };

// ---------- 목록 ----------
function list() {
  document.body.classList.add('home'); document.title = COURSE.title;
  safeStage({ place: 'park', model: 'carousel' }).view({ dist: 40, shift: 0.34, el: 0.3 });
  let kit = q.get('kit') === 'prime' ? 'prime' : 'essential';
  const draw = () => {
    const mine = LESSONS.filter((l) => l.kit === kit), days = [...new Set(mine.map((l) => l.day))];
    $('#stage').innerHTML = `<span class="ui-tag">레고 스파이크 교안</span><h1>${esc(COURSE.title.replace('레고 스파이크 ', ''))}</h1><p class="lead soft">오늘 할 회차를 골라요.</p><div class="ui-tabs">${Object.entries(COURSE.kits).map(([k, v]) => `<button data-kit="${k}" class="${k === kit ? 'on' : ''}">${esc(v.name)} · ${esc(v.grade)}</button>`).join('')}</div><div class="days">${days.map((d) => { const two = mine.filter((l) => l.day === d); return `<div class="dy"><span>${esc(two[0].date)}</span><b>${esc(two[0].title)}</b><div>${two.map((l) => `<a class="ui-btn${l.part === 1 ? ' go' : ''}" href="?id=${l.id}">${l.n}회차 <small>${l.part === 1 ? '만들기·코딩' : '놀이 미션'}</small></a>`).join('')}</div></div>`; }).join('')}</div>`;
    $$('[data-kit]').forEach((b) => { b.onclick = () => { kit = b.dataset.kit; draw(); }; });
  };
  draw();
}

// ---------- 회차 ----------
function lesson(L) {
  document.title = `${L.n}회차 · ${L.title}`;
  const W = safeStage({ place: L.place, model: L.model }), box = $('#stage'), bub = $('#say'); let i = 0, run = 0, bt = 0, tick = 0;
  const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
  // 소리·화면 블록은 3D 모델이 아니라 이 화면이 직접 보여 줘요
  let ac = null;
  const TUNE = { horn: [[196, 0, 0.9], [247, 0, 0.9]], tada: [[523, 0, 0.16], [659, 0.17, 0.16], [784, 0.34, 0.16], [1047, 0.51, 0.55]] };
  const beep = (n) => { try { ac = ac || new AudioContext(); ac.resume(); for (const [f, at, len] of TUNE[n] || TUNE.tada) { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + 0.03 + at; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.22, t + 0.04); g.gain.setValueAtTime(0.22, t + len * 0.7); g.gain.linearRampToValueAtTime(0.0001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + 0.02); } } catch { /* 소리를 못 내는 기기 */ } };
  const OWN = { sound: (n, t) => { beep(n); say(t, 1500); return wait(1500); }, screen: (p, t) => { $('#pad span').textContent = p; $('#pad p').textContent = t; $('#pad').hidden = false; return wait(1200); } };
  const say = (t, ms = 1100) => { bub.textContent = t; bub.hidden = false; clearTimeout(bt); bt = setTimeout(() => { bub.hidden = true; }, ms); };
  W.onSay(say);
  const stop = () => { run++; clearInterval(tick); $$('.run').forEach((e) => e.classList.remove('run')); bub.hidden = true; $('#pad').hidden = true; };
  // 블록을 하나씩 켜면서 모델을 움직여요
  async function play(blocks, root) {
    stop(); const me = run; W.reset(); let k = 0; const els = $$('[data-k]', root);
    const go = async (list) => { for (const b of list) { if (me !== run) return; const e = els[k++]; if (b.b === 'loop') { const s = k; for (let n = 0; n < b.v; n++) { k = s; e.lastElementChild.textContent = `${n + 1}번째`; await go(b.in); } e.lastElementChild.textContent = b.v; continue; } e.classList.add('run'); try { await (b.a && OWN[b.a[0]] ? OWN[b.a[0]](...b.a.slice(1)) : b.a ? W.act(...b.a) : W.act('set')); } catch { return; } e.classList.remove('run'); } };
    await go(blocks);
  }
  const H = (t, tag) => `${tag ? `<span class="ui-tag">${esc(tag)}</span>` : ''}<h2>${esc(t)}</h2>`;
  const li = (a, f) => a.map((x, n) => `<li>${f(x, n)}</li>`).join('');
  const bold = (n) => `<b>${n + 1}</b>`;
  const V = {
    cover: (s) => { W.view({ dist: 40, shift: 0.22 }); box.innerHTML = `<span class="ui-tag">${esc(L.kitName)} ${L.n}회차 · ${esc(L.date)}</span><h1>${esc(L.title)}</h1>${s.mission ? `<p class="lead">오늘의 놀이 미션</p><p><span class="core" style="font-size:calc(5.6*var(--u))">${esc(s.mission)}</span></p>` : `<ol class="big">${li(s.goals, (g, n) => bold(n) + `<div>${esc(g)}</div>`)}</ol>`}<div class="words">오늘의 낱말 ${L.words.map((w) => `<i>${esc(w)}</i>`).join(' ')}</div>`; },
    talk: (s) => { W.view({ dist: 36, el: 0.24 }); box.innerHTML = `${H(s.title)}<p class="lead">${s.lines.map(esc).join('<br>')}</p>${s.ask.map((a, n) => `<button class="ask" data-n="${n}">${esc(a[0])}<em class="wait">생각해 보고 눌러요</em></button>`).join('')}`; $$('.ask').forEach((b) => { b.onclick = () => { const e = $('em', b); e.textContent = s.ask[b.dataset.n][1]; e.className = ''; }; }); },
    build: (s) => { W.view({ dist: 28, el: 0.42 }); box.innerHTML = `${H(s.title, s.name)}<ul class="big">${li(s.parts, (p, n) => bold(n) + `<div>${esc(p[0])}<small>${esc(p[1])}</small></div>`)}</ul><p class="lead soft" style="margin-top:.8em;font-size:calc(3.1*var(--u))">그림을 끌면 돌려 볼 수 있어요.</p>`; },
    check: (s) => { W.view({ dist: 28, el: 0.42, az: -0.5 }); box.innerHTML = `${H(s.title)}<ul class="big">${li(s.checks, (c) => `<button class="tick" aria-label="확인"></button><div>${esc(c)}</div>`)}</ul>`; $$('.tick').forEach((b) => { b.onclick = () => { const on = b.parentNode.classList.toggle('done'); b.textContent = on ? '✓' : ''; }; }); },
    code: (s) => {
      W.view({ dist: 34 }); bn = 0;
      if (s.palette) { box.innerHTML = `${H(s.title, s.tag)}<div class="pal">${s.palette.map(icon).join('')}</div><p class="lead">${esc(s.say)}</p>`; return; }
      let st = s.stacks; const bug = st.some((x) => x.blocks.some((b) => b.fix));
      const draw = () => { bn = 0; box.innerHTML = `${H(s.title, s.tag)}<div id="code">${st.map((x) => stack(x, s.icons)).join('')}</div>${s.say ? `<p class="lead">${esc(s.say)}</p>` : ''}${st[0].note ? `<p class="lead soft" style="font-size:calc(2.6*var(--u))">${esc(st[0].note)}</p>` : ''}<div id="why"></div><div class="row"><button class="ui-btn go" id="play">▶ 실행하기</button>${bug ? '<button class="ui-btn" id="fix">정답 보기</button>' : ''}</div>`; const all = st.flatMap((x) => x.blocks); $('#play').onclick = () => play(all, $('#code')); if (bug) $('#fix').onclick = () => { stop(); W.reset(); const fixed = [], why = []; let n = 0; st = s.stacks.map((x) => ({ ...x, blocks: x.blocks.map((b) => { const k = n++; if (!b.fix) return b; fixed.push(k); why.push(b.fix.why); return { ...b, ...b.fix, fix: null }; }) })); draw(); const els = $$('[data-k]'); fixed.forEach((k) => els[k].classList.add('bug')); $('#why').innerHTML = why.map((w) => `<p class="why">✓ ${esc(w)}</p>`).join(''); $('#fix').textContent = '고장 난 코드 보기'; $('#fix').onclick = () => { stop(); W.reset(); st = s.stacks; draw(); }; }; };
      draw();
    },
    try: (s) => { W.view({ dist: 36 }); let on = 0; const draw = () => { bn = 0; box.innerHTML = `${H(s.title)}${s.items.map((t, n) => `<${n === on ? 'div' : 'button'} class="tryb${n === on ? ' on' : ''}" data-n="${n}"><span class="t2">${esc(t.tag)}</span>${esc(t.t)}${n === on ? `<small>${esc(t.d)}</small><div class="icons">${t.blocks.map(icon).join('')}</div>` : ''}</${n === on ? 'div' : 'button'}>`).join('')}<div class="row" style="margin-top:calc(1.4*var(--u))"><button class="ui-btn go" id="play">▶ 실행하기</button></div>`; $$('button.tryb').forEach((b) => { b.onclick = () => { stop(); W.reset(); on = +b.dataset.n; draw(); }; }); $('#play').onclick = () => play(s.items[on].blocks, $('.tryb.on .icons')); }; draw(); },
    steps: (s) => { W.view({ dist: 36, az: 0.6 }); box.innerHTML = `${H(s.title)}<ul class="big">${li(s.steps, (p) => `<div>${esc(p[0])}<small>${esc(p[1])}</small></div>`)}</ul><div class="lv"><b>기본</b><span>${esc(s.basic)}</span><b class="h">도전</b><span>${esc(s.hard)}</span></div>`; },
    mission: (s) => {
      W.view({ dist: s.win ? 44 : 38, az: s.win ? -0.3 : 0.35 });
      box.innerHTML = `${H(s.name, s.title)}<p class="lead">${esc(s.text)}</p>${s.rule ? `<ol class="big">${li(s.rule, (r, n) => bold(n) + `<div>${esc(r)}</div>`)}</ol>` : ''}${s.cards ? `<div class="cards">${s.cards.map((c) => `<button><span>${esc(c[0])}</span>${esc(c[1])}</button>`).join('')}</div>` : ''}${s.table ? `<table><tr>${s.table.cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr>${s.table.rows.map((r) => `<tr><td>${esc(r)}</td>${s.table.cols.slice(1).map(() => '<td contenteditable="true"></td>').join('')}</tr>`).join('')}</table>` : ''}${s.timer ? `<div class="time" id="time">1:00</div><div class="row"><button class="ui-btn go" id="tgo">▶ 시작</button><button class="ui-btn" id="tre">처음으로</button></div>` : ''}`;
      $$('.cards button').forEach((b) => { b.onclick = () => b.classList.toggle('on'); });
      if (s.timer) { let left = s.timer * 10; const show = () => { const x = Math.ceil(left / 10); $('#time').textContent = left > 0 ? `${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}` : '끝!'; }; show(); $('#tgo').onclick = () => { clearInterval(tick); if (left <= 0) left = s.timer * 10; const end = performance.now() + left * 100; tick = setInterval(() => { left = Math.max(0, Math.round((end - performance.now()) / 100)); show(); if (left <= 0) clearInterval(tick); }, 100); }; $('#tre').onclick = () => { clearInterval(tick); left = s.timer * 10; show(); }; }
    },
    list: (s) => { W.view({ dist: 36, az: 0.7 }); box.innerHTML = `${H(s.title)}${s.lead ? `<p class="lead soft">${esc(s.lead)}</p>` : ''}<ul class="big">${li(s.items, (x, n) => bold(n) + `<div>${esc(x)}</div>`)}</ul>`; },
    final: (s) => { W.view({ dist: 38, az: -0.2 }); box.innerHTML = `${H(s.title)}<p class="lead">${esc(s.ask)}</p><p style="margin:.6em 0"><span class="core">${esc(s.core)}</span></p>${s.finale ? `<p class="lead soft" style="margin-top:.8em">${esc(s.finale)}</p>` : ''}`; },
    rubric: (s) => { W.view({ dist: 40, az: 0.1 }); box.innerHTML = `${H(s.title)}<ul class="big rate">${li(s.rows, (r) => `<div>${esc(r)}</div><span class="star">${[1, 2, 3].map((n) => `<button aria-label="별 ${n}개">⭐</button>`).join('')}</span>`)}</ul>`; $$('.star').forEach((g) => $$('button', g).forEach((b, n) => { b.onclick = () => $$('button', g).forEach((x, m) => x.classList.toggle('on', m <= n)); })); },
    end: (s) => { W.view({ dist: 44, el: 0.3, az: 0.5 }); box.innerHTML = `<span class="ui-tag">${esc(L.kitName)} ${L.n}회차</span><h1>${esc(s.title)}</h1><p class="lead">${esc(s.next)}</p><div class="row"><a class="ui-btn go" href="./?kit=${L.kit}">회차 목록으로</a></div>`; },
  };
  // 내용이 많은 장면은 화면에 들어올 때까지 글씨를 조금씩 줄여요
  const fit = () => { box.style.removeProperty('--u'); const small = innerWidth <= 760, unit = small ? 'min(.86vh,1.9vw)' : 'min(1vh,.5625vw)', kids = [...box.children], h = () => kids.at(-1).offsetTop + kids.at(-1).offsetHeight - kids[0].offsetTop; for (let k = 1; k > 0.6 && ((!small && h() > innerHeight * 0.87) || $$('.w,.lp', box).some((e) => e.offsetWidth > box.clientWidth - 8)); k -= 0.04) box.style.setProperty('--u', `calc(${unit}*${k.toFixed(2)})`); };
  new MutationObserver(fit).observe(box, { childList: true }); addEventListener('resize', fit); document.fonts && document.fonts.ready.then(fit);
  const memo = $('#memo'), note = (s) => { memo.innerHTML = `<h3>선생님 메모</h3>${(s.memo || []).length ? `<ul>${s.memo.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>` : ''}<h3>참고 자료</h3><ul>${L.links.map((l) => `<li><a href="${esc(l[1])}" target="_blank" rel="noopener">${esc(l[0])}</a></li>`).join('')}</ul>`; };
  const show = (n) => { i = Math.max(0, Math.min(L.scenes.length - 1, n)); stop(); W.idle(); const s = L.scenes[i]; V[s.kind](s); note(s); $('#pg').textContent = `${i + 1} / ${L.scenes.length}`; };
  $('#nav').hidden = false; $('#nav a').href = `./?kit=${L.kit}`; $('#prev').onclick = () => show(i - 1); $('#next').onclick = () => show(i + 1); $('#memoBtn').onclick = () => { memo.hidden = !memo.hidden; };
  addEventListener('keydown', (e) => { if (e.target.isContentEditable) return; if (e.key === 'ArrowRight' || e.key === 'PageDown') show(i + 1); if (e.key === 'ArrowLeft' || e.key === 'PageUp') show(i - 1); });
  show(+q.get('scene') - 1 || 0);
}
if (LESSONS.some((l) => l.id === id)) lesson(await load(id)); else list();
