// 🍳 냉장고 셰프 — 화면
import { ENDPOINT } from './config.js';
import { QUICK, CATS, SAMPLES, splitItems, markHave, findSample, sampleRecipe, same, norm } from './logic.js';

const $ = (s) => document.querySelector(s);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const EP_KEY = 'recipe-chef.endpoint';
const endpoint = () => (localStorage.getItem(EP_KEY) || ENDPOINT || '').trim();

const st = { have: [], servings: 2, busy: false, token: 0, cat: 'lunch' };

// ---------- AI 연결 ----------
async function api(params, ms = 60000) {
  const ep = endpoint(); if (!ep) throw new Error('no-endpoint');
  const ctrl = new AbortController(), t = setTimeout(() => ctrl.abort(), ms);
  try {
    const res = await fetch(ep, { method: 'POST', body: JSON.stringify(params), signal: ctrl.signal, redirect: 'follow' });
    const d = JSON.parse(await res.text());
    if (!d.ok) throw new Error(d.error || 'AI 연결에서 거절했어요');
    return d;
  } catch (e) { if (e.name === 'AbortError') throw new Error('AI가 너무 오래 걸려요. 다시 해 볼까요?'); throw e; }
  finally { clearTimeout(t); }
}
function paintMode() {
  const on = !!endpoint(), b = $('#mode');
  b.classList.toggle('on', on); b.textContent = on ? '🤖 AI 셰프 연결됨' : '📘 예시 레시피 모드';
}

// ---------- 입력 ----------
function paintMine() {
  const box = $('#mine'); box.replaceChildren();
  if (!st.have.length) box.append(el('span', 'empty', '아직 넣은 재료가 없어요'));
  st.have.forEach((h, i) => {
    const c = el('span', 'it', h), x = el('button', '', '✕'); x.type = 'button'; x.title = `${h} 빼기`;
    x.onclick = () => { st.have.splice(i, 1); paintMine(); };
    c.append(x); box.append(c);
  });
  $('#quick').querySelectorAll('button').forEach((b) => b.classList.toggle('got', st.have.some((h) => same(h, b.dataset.v))));
}
function addItems(text) {
  for (const v of splitItems(text)) if (!st.have.some((h) => norm(h) === norm(v)) && st.have.length < 20) st.have.push(v);
  paintMine();
}
function setup() {
  paintRec();
  for (const q of QUICK) {
    const b = el('button', '', q); b.type = 'button'; b.dataset.v = q;
    b.onclick = () => { const i = st.have.findIndex((h) => same(h, q)); if (i >= 0) st.have.splice(i, 1); else addItems(q); paintMine(); };
    $('#quick').append(b);
  }
  for (let n = 1; n <= 4; n++) {
    const b = el('button', n === st.servings ? 'on' : '', `${n}인분`); b.type = 'button';
    b.onclick = () => { st.servings = n; $('#serv').querySelectorAll('button').forEach((x, i) => x.classList.toggle('on', i + 1 === n)); };
    $('#serv').append(b);
  }
  $('#ing').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); addItems(e.target.value); e.target.value = ''; } });
  $('#addIng').onclick = () => { addItems($('#ing').value); $('#ing').value = ''; $('#ing').focus(); };
  $('#dish').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); make(); } });
  $('#make').onclick = make;
  // ⚙ 선생님 설정
  $('#mode').onclick = () => { $('#ep').value = endpoint(); $('#epMsg').textContent = ''; $('#setup').showModal(); };
  $('#epTest').onclick = async () => {
    const v = $('#ep').value.trim(); $('#epMsg').textContent = '확인하는 중…';
    if (!/^https:\/\/script\.google(usercontent)?\.com\//.test(v)) { $('#epMsg').textContent = '⚠️ https://script.google.com/… 으로 시작하는 웹 앱 주소를 넣어 주세요'; return; }
    try {
      const res = await fetch(v, { method: 'POST', body: JSON.stringify({ action: 'ping' }), redirect: 'follow' });
      const d = JSON.parse(await res.text());
      $('#epMsg').textContent = d.ok ? '✅ 연결됐어요! 「저장」을 눌러요' : `⚠️ ${d.error}`;
    } catch (e) { $('#epMsg').textContent = '⚠️ 연결이 안 돼요. 배포 → 액세스 「모든 사용자」인지 확인해 주세요'; }
  };
  $('#epSave').onclick = () => {
    const v = $('#ep').value.trim();
    if (v) localStorage.setItem(EP_KEY, v); else localStorage.removeItem(EP_KEY);
    paintMode(); $('#setup').close();
  };
  paintMine(); paintMode();
}

// ---------- ⭐ 추천 레시피(미리 넣어 둔 레시피 — AI 없이 바로) ----------
function paintRec() {
  const tabs = $('#recTabs'), cards = $('#recCards'); tabs.replaceChildren(); cards.replaceChildren();
  for (const [id, name] of CATS) {
    const b = el('button', id === st.cat ? 'on' : '', name); b.type = 'button';
    b.onclick = () => { st.cat = id; paintRec(); };
    tabs.append(b);
  }
  const ORDER = ['꼬마 김밥', '유부초밥', '참치마요 주먹밥', '계란말이', '소시지 야채볶음', '햄치즈 토스트', '에그마요 샌드위치', '프렌치토스트', '떡볶이', '바나나 팬케이크', '과일 꼬치', '콘치즈'];
  const rank = (t) => { const i = ORDER.indexOf(t); return i < 0 ? 99 : i; };
  for (const r of SAMPLES.filter((x) => x.cat === st.cat).sort((a, b) => rank(a.title) - rank(b.title))) {
    const c = el('button', 'rcard'); c.type = 'button';
    c.append(el('span', 'em', r.emoji), el('b', '', r.title), el('span', 'meta', `⏱ ${r.minutes}분 · ${r.level}`));
    c.onclick = () => openPreset(r);
    cards.append(c);
  }
}
function openPreset(s) {
  addItems($('#ing').value); $('#ing').value = '';
  $('#dish').value = s.title; $('#msg').textContent = '';
  const have = [...st.have], token = ++st.token;
  const r = markHave(sampleRecipe(s, st.servings, have), have);
  show(r, have, token);
  if (endpoint()) loadPhoto(r, token);   // AI가 연결돼 있으면 실제 같은 사진도 만들어요
}

// ---------- 만들기 ----------
async function make() {
  if (st.busy) return;
  const dish = $('#dish').value.trim();
  addItems($('#ing').value); $('#ing').value = '';
  if (!dish) { $('#msg').textContent = '🍽 만들고 싶은 요리를 먼저 적어 주세요'; $('#dish').focus(); return; }
  $('#msg').textContent = '';
  const have = [...st.have], servings = st.servings, token = ++st.token;
  const sample = findSample(dish);
  if (!endpoint()) {
    if (sample) return openPreset(sample);
    $('#msg').textContent = '📘 아직 AI가 연결되지 않아서 아래 ⭐ 추천 레시피에 있는 요리만 알려 줄 수 있어요. (선생님이 ⚙에서 AI를 연결하면 어떤 요리든 돼요)';
    $('#rec').scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  busy(true);
  showLoading(dish);
  try {
    const d = await api({ action: 'recipe', dish, have, servings });
    if (token !== st.token) return;
    const r = d.recipe;
    if (!r || r.ok === false) { $('#result').hidden = true; $('#msg').textContent = `🙅 ${(r && r.message) || '이 요리는 레시피를 만들 수 없어요'}`; return; }
    show(markHave(r, have), have, token);
    loadPhoto(r, token);
  } catch (e) {
    if (token !== st.token) return;
    if (sample) { show(markHave(sampleRecipe(sample, servings, have), have), have, token, `AI 연결이 안 돼서 예시 레시피를 보여 줘요 (${e.message})`); }
    else { $('#result').hidden = true; $('#msg').textContent = `⚠️ ${e.message}`; }
  } finally { busy(false); }
}
function busy(on) { st.busy = on; const b = $('#make'); b.disabled = on; b.textContent = on ? '🔥 레시피 만드는 중…' : '👩‍🍳 레시피 만들기'; }

function showLoading(dish) {
  const r = $('#result'); r.hidden = false; r.replaceChildren();
  const hero = el('div', 'card hero'), ph = el('div', 'photo load'), w = el('div', 'wait');
  w.append(el('i', '', '🍳'), document.createTextNode(`「${dish}」 레시피를 만들고 있어요…`));
  ph.append(w); hero.append(ph, el('div', 'info'));
  r.append(hero);
  r.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function loadPhoto(r, token) {
  const ph = $('#result .photo'); if (!ph) return;
  try {
    const d = await api({ action: 'photo', title: r.title, prompt: r.photo || '' }, 90000);
    if (token !== st.token) return;
    const img = new Image(); img.alt = `${r.title} 완성 사진(AI가 만든 그림)`; img.src = `data:${d.mime};base64,${d.data}`;
    ph.classList.remove('load'); ph.replaceChildren(img, el('span', 'ai', '🤖 AI가 만든 사진'));
  } catch {
    if (token !== st.token) return;
    ph.classList.remove('load'); ph.replaceChildren(plate(r.emoji || '🍽️'));
  }
}
const plate = (emoji) => { const p = el('div', 'plate', emoji); return p; };

function show(r, have, token, note = '') {
  if (token !== st.token) return;
  const box = $('#result'); box.hidden = false; box.replaceChildren();
  // 사진 + 이름
  const hero = el('div', 'card hero'), ph = el('div', 'photo'), info = el('div', 'info');
  if (r.sample && !endpoint()) ph.append(plate(r.emoji || '🍽️'));
  else { ph.classList.add('load'); const w = el('div', 'wait'); w.append(el('i', '', '📸'), document.createTextNode('요리 사진을 만들고 있어요…')); ph.append(w); }
  info.append(el('h2', '', r.title), el('p', 'intro', r.intro || ''));
  const bd = el('div', 'badges');
  bd.append(el('span', '', `⏱ ${r.minutes || '?'}분`), el('span', '', `⭐ ${r.level || '보통이에요'}`), el('span', '', `🍽 ${r.servings}인분`));
  bd.append(r.need ? el('span', 'need', `🛒 더 필요한 재료 ${r.need}개`) : el('span', 'ok', '✅ 재료가 다 있어요!'));
  info.append(bd);
  if (r.sample || note) info.append(el('p', 'samplenote', note || '⭐ 냉장고 셰프 추천 레시피예요.'));
  hero.append(ph, info);

  // 재료 · 양념
  const two = el('div', 'two');
  const ing = el('div', 'card'); ing.append(el('h3', '', '🥕 재료'));
  const ul = el('ul', 'list');
  for (const x of r.ingredients || []) {
    const li = el('li', x.have ? 'have' : 'need'); li.append(el('span', '', x.have ? '✅' : '🛒'), el('span', '', x.name), el('span', 'amt', x.amount || ''));
    ul.append(li);
  }
  ing.append(ul, el('p', 'legend', '✅ 가지고 있어요 · 🛒 더 필요해요'));
  const sc = el('div', 'card'); sc.append(el('h3', '', '🧂 양념 · 소스'));
  const ul2 = el('ul', 'list');
  for (const x of r.sauces || []) { const li = el('li'); li.append(el('span', '', '🥄'), el('span', '', x.name), el('span', 'amt', x.amount || '')); ul2.append(li); }
  if (!(r.sauces || []).length) ul2.append(el('li', '', '양념이 필요 없어요'));
  sc.append(ul2, el('p', 'legend', '큰술 = 밥숟가락 · 작은술 = 찻숟가락'));
  two.append(ing, sc);

  // 추천
  const tip = el('div', 'card'); tip.append(el('h3', '', '💡 셰프의 재료 추천'));
  const tips = el('div', 'tips'), rm = el('div', 'rm'), ad = el('div', 'ad');
  rm.append(el('h4', '', '➖ 빼면 더 좋아요'));
  if ((r.remove || []).length) for (const x of r.remove) { const p = el('p'); p.append(el('b', '', x.name), document.createTextNode(` — ${x.reason}`)); rm.append(p); }
  else rm.append(el('p', 'none', have.length ? '넣은 재료가 모두 잘 어울려요 👍' : '재료를 넣으면 알려 줄게요'));
  ad.append(el('h4', '', '➕ 더 넣으면 좋아요'));
  if ((r.add || []).length) for (const x of r.add) { const p = el('p'); p.append(el('b', '', x.name), document.createTextNode(` — ${x.reason}`)); ad.append(p); }
  else ad.append(el('p', 'none', '이대로도 맛있어요!'));
  tips.append(rm, ad); tip.append(tips);
  if ((r.unused || []).length) tip.append(el('p', 'unused', `🧺 이번 요리엔 안 쓰는 재료: ${r.unused.join(', ')} — 다른 요리에 써요`));

  // 순서
  const stp = el('div', 'card'); stp.append(el('h3', '', '👣 만드는 순서'));
  const ol = el('ol', 'steps');
  for (const s of r.steps || []) {
    const li = el('li'); li.append(el('p', '', s.text));
    const meta = el('div', 'meta');
    if (s.adult) meta.append(el('span', 'adult', '🔥 어른과 함께'));
    if (s.minutes) meta.append(el('span', '', `⏱ ${s.minutes}분`));
    if (s.tip) meta.append(el('span', 'tip', `💡 ${s.tip}`));
    if (meta.children.length) li.append(meta);
    li.title = '눌러서 다 한 단계 표시'; li.onclick = () => li.classList.toggle('done');
    ol.append(li);
  }
  stp.append(ol);

  const again = el('div', 'again');
  const b1 = el('button', 'btn sub', '🔄 다른 요리 만들기'); b1.type = 'button'; b1.onclick = () => { window.scrollTo({ top: 0, behavior: 'smooth' }); $('#dish').select(); };
  const b2 = el('button', 'btn sub', '🖨 레시피 인쇄'); b2.type = 'button'; b2.onclick = () => window.print();
  again.append(b1, b2);

  box.append(hero, two, tip, stp, el('p', 'safe', '🔥 불·칼·뜨거운 것은 꼭 어른과 함께! · 알레르기가 있는 재료는 빼고 만들어요' + (r.sample ? '' : ' · AI가 만든 레시피라 실제와 조금 다를 수 있어요')), again);
  box.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

setup();
