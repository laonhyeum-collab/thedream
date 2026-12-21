// 앱 해 보기: 선생님 제출함의 「▶ 해 보기」로 열어요 (?l=수업&f=파일&t=1)
// 통과한 앱은 누구나, 아직 기다리는 앱은 선생님 열쇠(이 탭에만 잠깐 보관)나 만든 아이 계정으로만 열려요
import * as I from './invent.js';
import * as S from './store.js';
import '../../../friends/friends.js';

const $ = (id) => document.getElementById(id);
const q = new URLSearchParams(location.search);
const lesson = /^[a-z0-9-]{1,20}$/.test(q.get('l') || '') ? q.get('l') : S.LESSON;
const f = /^[A-Za-z0-9_-]{10,80}$/.test(q.get('f') || '') ? q.get('f') : '';
const TK = S.TEACHER_KEY_NAME;   // 선생님 앱(교실 관리)과 같은 열쇠 이름
const tkey = () => { try { return sessionStorage.getItem(TK) || ''; } catch { return ''; } };

async function load() {
  if (!f) { $('title').textContent = '앱 주소가 올바르지 않아요'; $('say').textContent = ''; return; }
  try {
    const r = await S.getApp(f, lesson, q.get('t') && tkey() ? { teacherKey: tkey() } : {});
    $('title').textContent = r.title || '앱';
    document.title = (r.title || '앱') + ' · 앱 해 보기';
    const fr = document.createElement('iframe');
    fr.setAttribute('sandbox', I.SANDBOX); fr.setAttribute('title', r.title || '앱');
    fr.srcdoc = I.previewDoc(r.html || '');
    $('stage').replaceChildren(fr);
  } catch (e) {
    $('title').textContent = '앱을 열지 못했어요';
    $('say').textContent = e.message;
    if (q.get('t') && /통과시키지 않은/.test(e.message)) askKey();
  }
}
// 새 탭에 선생님 열쇠가 없으면 여기서 한 번 넣어요(이 탭을 닫으면 지워져요)
function askKey() {
  const box = document.createElement('div');
  box.className = 'card keybox';
  box.innerHTML = '<p>아직 통과 전인 앱이에요. 선생님 열쇠를 넣으면 열 수 있어요.</p><label>선생님 열쇠<input id="k" type="password" autocomplete="new-password"></label><button class="btn go" id="kgo">열기</button>';
  $('stage').replaceChildren(box);
  $('kgo').onclick = () => { try { sessionStorage.setItem(TK, $('k').value.trim()); } catch { /* 괜찮아요 */ } $('stage').innerHTML = '<p class="say">불러오는 중…</p>'; load(); };
}
addEventListener('message', (e) => { const d = e.data; if (d && d.aiw === 1) $('err').textContent = '⚠️ ' + String(d.msg || '').slice(0, 120); });
load();
