// 🧑‍🏫 함께 하기(교실 TV) — 반 테마 맵에 지금 들어온 아이들이 모여요. 선생님 열쇠가 있어야 열려요
import { hubPost } from '../account.js';
import '../look.js';
import { createWorld } from './scene3d.js';
import { today, paint, SEASON_NAME } from './world.js';

const $ = (s) => document.querySelector(s);
const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const TK = 'bb.teacherKey', code = new URLSearchParams(location.search).get('class') || '';
const key = () => { try { return sessionStorage.getItem(TK) || ''; } catch { return ''; } };
const call = (p) => hubPost({ ...p, teacherKey: key(), classCode: code });

function askKey() {
  return new Promise((ok) => {
    const g = document.createElement('div'); g.className = 'gate';
    g.innerHTML = '<div class="card"><h3>🔑 선생님 열쇠</h3><input type="password" id="k" autocomplete="new-password"><button class="btn" id="go">들어가기</button><p class="say" id="ks"></p></div>';
    document.body.append(g);
    const go = async () => { try { sessionStorage.setItem(TK, $('#k').value.trim()); } catch { /* 이번만 */ } try { ok(await call({ action: 'hubState' })); g.remove(); } catch (e) { $('#ks').textContent = e.message; } };
    $('#go').onclick = go; $('#k').onkeydown = (e) => { if (e.key === 'Enter') go(); };
  });
}
let st; try { st = key() ? await call({ action: 'hubState' }) : await askKey(); } catch { st = await askKey(); }
const cls = st.classes.find((c) => c.code === code);
if (!cls) { $('#loading').textContent = '반을 찾지 못했어요. 교실 관리 › 진도·테마에서 「함께 하기」를 눌러 열어 주세요.'; throw new Error('no class'); }
const T = await today(cls);
paint(T.theme);
$('#loading').remove();
const SPOTS = { lesson: [-3, 5], plaza: [6, 3], home: [0, 9], me: [-8, 2] };
const W = createWorld($('#map'), T.theme, { port: T.kind === 'regular', dist: 46, lookZ: 3, still: true });
$('#flag').innerHTML = T.theme.flag || '';
const school = (st.schools.find((s) => s.id === cls.school) || {}).name || '';
$('#place').textContent = `${school} ${cls.name} · ${T.kind === 'regular' ? `${T.week}주차 ${T.theme.name}` : `${SEASON_NAME[T.season] || ''} 특강`}`;
$('#hud').hidden = $('#side').hidden = false;

// 아이 자리: 있는 곳(수업·광장·홈·마이페이지) 둘레에 아이디마다 같은 자리
const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const kids = new Map();
function place(list) {
  const seen = new Set();
  for (const k of list) {
    seen.add(k.id);
    let el = kids.get(k.id);
    if (!el) { el = document.createElement('div'); el.className = 'kid'; el.innerHTML = `<kid-look size="58"></kid-look><br><b>${esc(k.id)}</b>`; $('#kids').append(el); kids.set(k.id, el); }
    el.querySelector('kid-look').setAttribute('code', k.look || '00000000');
    const [bx, bz] = SPOTS[k.place] || SPOTS.home, h = hash(k.id), a = (h % 360) * Math.PI / 180, r = 1.2 + (h % 7) * 0.45;
    el.dataset.x = bx + Math.cos(a) * r; el.dataset.z = bz + Math.sin(a) * r * 0.7;
  }
  for (const [id, el] of kids) if (!seen.has(id)) { el.remove(); kids.delete(id); }
  $('#count').innerHTML = `${list.length}<small> / ${cls.accounts}명</small>`;
  $('#ids').innerHTML = list.map((k) => `<span>${esc(k.id)}</span>`).join('');
}
W.onFrame(() => { for (const el of kids.values()) { const p = W.screen(+el.dataset.x, 0.3, +el.dataset.z); el.style.left = p.x + 'px'; el.style.top = p.y + 'px'; } });
async function poll() { try { place((await call({ action: 'hereList' })).here || []); } catch { /* 다음에 */ } }
poll(); setInterval(poll, 15000);

$('#send').onclick = async () => {
  const text = $('#note').value.trim(); if (!text) return;
  $('#send').disabled = true;
  try { await call({ action: 'msgSend', to: 'all', text }); $('#note').value = ''; $('#say').textContent = '모두에게 보냈어요'; }
  catch (e) { $('#say').textContent = e.message; } finally { $('#send').disabled = false; }
};
