// 앱 관리(공개용 홈페이지에 보일 앱·묶음·순서·영상) · 문의함
import { KINDS, mergeApps, videoList, ytId, YT } from '../../home/list.js';
export function homeTabs({ $, esc, call, say, act, when }) {
  let apps = null, vids = {}, last = '', asks = [];
  const videos = videoList(window.MD_VIDEOS, window.MD_UNITS);
  const now = () => JSON.stringify({ apps: apps.map((a) => ({ id: a.id, on: a.on, k: a.k })), vids });
  const seg = (cls, label, items) => { const d = document.createElement('div'); d.className = 'seg ' + cls; d.setAttribute('role', 'group'); d.setAttribute('aria-label', label); d.append(...items.map(([t, on, fn, c]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.className = on ? 'on ' + (c || '') : ''; b.setAttribute('aria-pressed', on); b.onclick = fn; return b; })); return d; };
  const OLD = '저장소가 예전 것이에요. Code.gs 를 새로 배포한 뒤 다시 열어 주세요.', why = (e) => (/학교·반을 다시 골라|모르는 요청/.test(e.message) ? OLD : e.message);

  function changed(msg = '') {
    const d = now() !== last; $('#homeSave').disabled = !d; $('#homeUndo').hidden = !d;
    $('#homeCount').textContent = `공개 ${apps.filter((a) => a.on && a.k.length).length} · 숨김 ${apps.filter((a) => !a.on || !a.k.length).length}`;
    say($('#homeSay'), msg || (d ? '아직 적용하지 않았어요.' : ''));
  }
  function paint(focus) {
    $('#pubs').replaceChildren(...apps.map((a, i) => {
      const el = document.createElement('div'); el.className = 'pub' + (a.on ? '' : ' no'); el.dataset.id = a.id;
      el.innerHTML = `<img src="../../home/img/${esc(a.id)}.webp" alt=""><div><b>${esc(a.name)}</b></div>`;
      const mv = document.createElement('div'); mv.className = 'mv';
      for (const [d, t, n] of [[-1, '▲', '위로'], [1, '▼', '아래로']]) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = t; b.dataset.d = d; b.setAttribute('aria-label', `${a.name} ${n}`); b.disabled = !apps[i + d]; b.onclick = () => { [apps[i], apps[i + d]] = [apps[i + d], apps[i]]; paint([a.id, d]); changed(); }; mv.append(b); }
      el.append(
        seg('ks', `${a.name} 묶음`, KINDS.map(([k, n]) => [n, a.k.includes(k), () => { a.k = KINDS.map((x) => x[0]).filter((x) => (x === k) !== a.k.includes(x)); paint(); changed(a.k.length ? '' : `「${a.name}」은 묶음을 하나는 골라야 홈페이지에 보여요.`); }])),
        seg('st', `${a.name} 공개`, [['공개', a.on, () => { a.on = true; paint(); changed(); }, 'pubon'], ['숨김', !a.on, () => { a.on = false; paint(); changed(); }]]), mv);
      return el;
    }));
    if (focus) { const b = $(`#pubs [data-id="${focus[0]}"] [data-d="${focus[1]}"]`); if (b && !b.disabled) b.focus(); }
  }
  function paintVids() {
    $('#pubVids').replaceChildren(...videos.map((v) => {
      const s = vids[v.id] || {}, el = document.createElement('div'); el.className = 'pub v' + (s.off ? ' no' : '');
      el.innerHTML = `<img src="../../math-drill/video/${esc(v.id)}.jpg" alt="" loading="lazy"><div><b>${esc(v.title)}</b><p class="hint">${esc(v.g)}-${v.sem} ${esc(v.unit)}</p></div><input placeholder="${YT[v.id] ? '유튜브와 연결했어요' : '우리 영상 파일로 열려요'}" autocomplete="off" spellcheck="false" aria-label="${esc(v.title)} 유튜브 주소">`;
      const set = (o) => { const n = { ...(vids[v.id] || {}), ...o }; if (!n.yt) delete n.yt; if (!n.off) delete n.off; vids = { ...vids }; delete vids[v.id]; if (n.yt || n.off) vids[v.id] = n; }, inp = $('input', el);
      inp.value = s.yt ? 'https://youtu.be/' + s.yt : '';
      inp.oninput = () => { const t = inp.value.trim(), id = ytId(t); inp.classList.toggle('bad', !!t && !id); set({ yt: id }); changed(t && !id ? '유튜브 영상 주소가 맞는지 확인해 주세요.' : ''); };
      el.append(seg('st', `${v.title} 공개`, [['공개', !s.off, () => { set({ off: false }); paintVids(); changed(); }, 'pubon'], ['숨김', !!s.off, () => { set({ off: true }); paintVids(); changed(); }]]));
      return el;
    }));
  }
  const load = (home) => { apps = mergeApps(home); vids = { ...((home && home.vids) || {}) }; last = now(); paint(); paintVids(); changed(); };
  async function openApps() {
    document.documentElement.style.setProperty('--bar', $('.top').offsetHeight + 'px');
    if (apps) return; say($('#homeSay'), '불러오는 중…');
    try { load((await call({ action: 'homeList' })).home); } catch (e) { say($('#homeSay'), why(e), 'bad'); }
  }
  $('#homeSave').onclick = (e) => act(e.target, async () => {
    if ($('#pubVids input.bad')) throw new Error('빨간 칸의 유튜브 주소를 고치거나 지워 주세요');
    try { await call({ action: 'homeSave', home: JSON.parse(now()) }); } catch (x) { throw new Error(why(x)); }
    last = now(); setTimeout(() => { changed(); say($('#homeSay'), '적용했어요. 홈페이지에는 3분 안에 바뀌어 보여요.', 'good'); });
  }, $('#homeSay'));
  $('#homeUndo').onclick = () => load(JSON.parse(last));

  // ---------- 문의함 ----------
  const mark = () => { const n = asks.filter((q) => !q.done).length; $('#askTab').textContent = '문의함' + (n ? ` ${n}` : ''); };
  function paintAsk() {
    mark();
    $('#askList').replaceChildren(...asks.map((q) => {
      const el = document.createElement('div'); el.className = 'msg kid' + (q.done ? '' : ' new');
      el.innerHTML = `<div class="head"><b>${esc(q.who)}</b><span>${esc(q.app)}</span><span>${esc(when(q.at))}</span><span class="tag${q.done ? ' off' : ''}">${q.done ? '답장함' : '새 문의'}</span></div><div class="text">${esc(q.text)}</div><p class="hint">답장 받을 메일: <b>${esc(q.mail)}</b></p><div class="row"><button class="btn small" data-a="copy">메일 주소 복사</button><button class="btn small" data-a="done">${q.done ? '새 문의로 되돌리기' : '답장했어요'}</button><button class="btn small warn" data-a="del">지우기</button></div>`;
      $('[data-a=copy]', el).onclick = async () => { try { await navigator.clipboard.writeText(q.mail); say($('#askSay'), '메일 주소를 복사했어요', 'good'); } catch { say($('#askSay'), '복사하지 못했어요. 주소를 길게 눌러 복사해 주세요', 'bad'); } };
      $('[data-a=done]', el).onclick = (e) => act(e.target, async () => { await call({ action: 'askMark', id: q.id, done: !q.done }); q.done = !q.done; paintAsk(); }, $('#askSay'));
      $('[data-a=del]', el).onclick = (e) => act(e.target, async () => { if (!confirm('이 문의를 지울까요?')) return; await call({ action: 'askRemove', id: q.id }); asks = asks.filter((x) => x !== q); paintAsk(); }, $('#askSay'));
      return el;
    }));
  }
  async function openAsk() {
    say($('#askSay'), '불러오는 중…');
    try { asks = (await call({ action: 'askList' })).list || []; paintAsk(); say($('#askSay'), asks.length ? '' : '아직 문의가 없어요'); } catch (e) { say($('#askSay'), why(e), 'bad'); }
  }
  $('#askLoad').onclick = openAsk;
  const badge = () => call({ action: 'askList' }).then((d) => { asks = d.list || []; mark(); }, () => {});
  return { openApps, openAsk, badge };
}
