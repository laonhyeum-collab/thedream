// 놀이상자: 수학 놀이상자처럼 한 묶음의 놀이를 모아 보여요. 주소 끝의 #class · #play 로 묶음을 골라요. 보일 앱과 순서는 교실 관리에서 정한 대로예요
import { KINDS, mergeApps, shown } from '../list.js';
const $ = (id) => document.getElementById(id), KEEP = 'bb.home', SUB = { class: '선생님과 다 같이 하는 놀이예요', play: '혼자서, 친구와 둘이서 놀아요' };
let saved = null; try { saved = JSON.parse(localStorage.getItem(KEEP)); } catch { /* 기본 목록 */ }
function draw() {
  const k = SUB[location.hash.slice(1)] ? location.hash.slice(1) : 'play', name = `${KINDS.find((x) => x[0] === k)[1]} 놀이상자`, list = shown(mergeApps(saved)).filter((a) => a.k.includes(k) && a.id !== 'math-box');
  document.title = `${name} | 블록앤비트`; $('t').textContent = name; $('s').textContent = list.length ? SUB[k] : '놀이를 준비하고 있어요';
  try { sessionStorage.setItem('bb.k', k); } catch { /* 없어도 돼요 */ }
  $('b').replaceChildren(...list.map((a) => { const e = document.createElement('article'); e.className = 'box'; e.innerHTML = `<img class="shot" src="/img/${a.id}.webp" alt="" width="640" height="360" loading="lazy"><div class="in"><h2>${a.name}</h2><p>${a.line}</p><div class="steps"><a class="main" href="/${a.open}" aria-label="${a.name} 놀이하기"><b>▶</b>놀이하기</a></div></div>`; return e; }));
}
addEventListener('hashchange', draw); draw();
fetch('/api/home').then((r) => r.json()).then((d) => { if (d.ok) { saved = d.home || null; draw(); } }).catch(() => {});
