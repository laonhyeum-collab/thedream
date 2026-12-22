// 🧱 레고 스파이크 교안(TV) — 목록 화면 + ?id=e01 회차 화면.
// 글은 모두 ../course/spike/ 회차 파일에 있어요. 이 파일은 화면 모양만 그려요.
import { COURSE, LESSONS, load } from '../course/spike/index.js';

const $ = (s) => document.querySelector(s);
const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const li = (a) => (a || []).map((x) => `<li>${esc(x)}</li>`).join('');
const q = new URLSearchParams(location.search);
const id = q.get('id');

if (!id || !LESSONS.some((l) => l.id === id)) list(); else tv(await load(id));

function list() {
  document.title = COURSE.title;
  $('#ctitle').textContent = COURSE.title;
  $('#cols').innerHTML = Object.entries(COURSE.kits).map(([kit, k]) => {
    const mine = LESSONS.filter((l) => l.kit === kit);
    const days = [...new Set(mine.map((l) => l.day))];
    return `<section class="col"><h2>${esc(k.name)}<small>${esc(k.grade)}</small></h2>${days.map((d) => {
      const two = mine.filter((l) => l.day === d);
      return `<div class="day"><b><em>${esc(two[0].date)}</em>${esc(two[0].title)}</b><div class="two">${two.map((l) => `<a href="?id=${l.id}"><i>${l.n}회차</i><br>${esc(l.topic.join(' · '))}</a>`).join('')}</div></div>`;
    }).join('')}</section>`;
  }).join('');
  $('#list').hidden = false;
}

function block(b) {
  const inner = b.inner ? `<div class="in">${b.inner.map(block).join('')}</div>` : '';
  return `<div class="blk ${esc(b.k)}${b.gap ? ' gap' : ''}">${esc(b.t)}${inner}</div>`;
}

function tv(L) {
  document.title = `${L.n}회차 · ${L.title}`;
  const tag = `<span class="ui-tag">🧱 ${esc(L.kitName)} ${L.n}회차 · ${esc(L.date)}</span>`;
  const draw = {
    cover: (s) => `<div class="cov">${tag}<h1>${esc(L.title)}</h1><p class="sub">${esc(L.part === 1 ? L.topic.join(' · ') : `놀이 미션 : ${s.mission}`)}</p>${s.goals ? `<div class="box"><h3>🎯 오늘 할 수 있어요</h3><ol>${li(s.goals)}</ol></div>` : ''}<div class="words">${L.words.map((w) => `<span>${esc(w)}</span>`).join('')}</div></div>`,
    talk: (s) => `<h2>💬 ${esc(s.title)}</h2>${s.kids || s.qa ? `<div class="grid2"><div class="box"><h3>선생님</h3><ul>${li(s.lines)}</ul></div>${s.kids ? `<div class="box kids"><h3>예상 반응</h3><ul>${li(s.kids)}</ul></div>` : `<div class="box qa">${s.qa.map(([a, b]) => `<div><b>${esc(a)}</b><p>${esc(b)}</p></div>`).join('')}</div>`}</div>` : `<ul>${li(s.lines)}</ul>`}`,
    build: (s) => `<h2>🔧 ${esc(s.title)} <span class="ui-tag">${esc(s.model)}</span></h2><div class="grid2"><div class="box"><h3>조립 설명</h3>${esc(s.where)}<h3 style="margin-top:2vh">역할</h3>${esc(s.role)}</div><div class="box"><h3>✅ 점검</h3><ol>${li(s.checks)}</ol></div></div>`,
    code: (s) => `<h2>💻 ${esc(s.title)}</h2>${s.free ? `<div class="box big">${esc(s.free)}</div><p class="note">${esc(s.how)}</p>` : `<div class="grid2 cd"><div><div class="code">${s.blocks.map(block).join('')}</div>${s.note ? `<p class="note">${esc(s.note)}</p>` : ''}</div>${s.steps ? `<div><div class="box steps">${s.steps.map(([a, b]) => `<div><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join('')}</div><div class="lvl"><div class="b"><i>🟢 기본 (3~4학년)</i>${esc(s.basic)}</div><div class="h"><i>🟠 도전 (5~6학년)</i>${esc(s.hard)}</div></div></div>` : s.how ? `<div class="box">${esc(s.how)}</div>` : s.recap ? `<div class="box">지난 시간에 만든 코드예요. 다시 실행해 보고 오늘 미션을 시작해요!</div>` : ''}</div>`}`,
    mission: (s) => `<h2>🎯 ${esc(s.title)} <span class="ui-tag">${esc(s.name)}</span></h2><div class="box big">${esc(s.text)}</div>${s.basic ? `<div class="lvl"><div class="b"><i>🟢 기본</i>완성 코드에서 숫자만 바꿔도 돼요.</div><div class="h"><i>🟠 도전</i>③단계 코드로 해요.</div></div>` : ''}`,
    contest: (s) => `<h2>🏆 ${esc(s.title)} <span class="ui-tag">${esc(s.name)}</span></h2><div class="box big">${esc(s.text)}</div><p class="note">모든 모둠이 같은 규칙·같은 횟수로 해요.${s.tip ? ' ' + esc(s.tip) : ''}</p>`,
    remix: (s) => `<h2>♻️ ${esc(s.title)}</h2><div class="box big"><ul>${li(s.items)}</ul></div><p class="note">${esc(s.note)}</p>`,
    show: (s) => `<h2>📣 ${esc(s.title)}</h2>${s.ask ? `<div class="grid2 show-g"><div class="box"><h3>우리 생활 속에서</h3><ul>${li(s.items)}</ul></div><div class="box"><h3>마지막 질문</h3>${esc(s.ask)}</div></div>${s.finale ? `<div class="box" style="margin-top:2.4vh">🎓 ${esc(s.finale)}</div>` : ''}<div class="core">⭐ ${esc(s.core)}</div><p class="note">🧹 ${esc(s.clean)}</p>` : `<div class="box big"><ul>${li(s.items)}</ul></div>`}`,
    rubric: (s) => `<h2>⭐ ${esc(s.title)}</h2><table class="rub"><tr><th>오늘 한 일</th>${s.scale.length === 2 ? '<th>⭐⭐⭐</th><th>⭐</th>' : '<th>척도</th>'}</tr>${s.scale.length === 2 ? s.rows.map((r) => `<tr><td>${esc(r)}</td><td>${esc(s.scale[1].replace(' ⭐⭐⭐', ''))}</td><td>${esc(s.scale[0].replace(' ⭐', ''))}</td></tr>`).join('') : s.rows.map((r, i) => `<tr><td>${esc(r)}</td><td class="s">${'⭐'.repeat(i + 1)}</td></tr>`).join('')}</table>`,
    end: (s) => `<div class="endc"><h1>${L.part === 2 ? '👏 ' : ''}${esc(s.title)}</h1><p class="core">${esc(s.next)}</p>${s.tips && s.tips.length ? `<div class="box tips"><h3>💡 선생님 팁</h3><ul>${li(s.tips)}</ul></div>` : ''}</div>`,
  };
  const S = L.scenes;
  let i = 0;
  const go = (n) => { i = Math.max(0, Math.min(S.length - 1, n)); $('#stage').innerHTML = `<div class="paper">${(draw[S[i].kind] || (() => ''))(S[i])}</div>`; $('#pg').textContent = `${i + 1} / ${S.length}`; };
  $('#prev').onclick = () => go(i - 1); $('#next').onclick = () => go(i + 1);
  addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === ' ') go(i + 1); if (e.key === 'ArrowLeft') go(i - 1); });
  $('#tv').hidden = false;
  go(+q.get('scene') - 1 || 0);
}
