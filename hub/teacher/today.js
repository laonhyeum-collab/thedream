// 🎁 특강 반 「오늘 수업」 — 차시를 고르면 아이 마을에 그 차시 활동지와 수업 앱이 나와요. 특강 탭과 진도·테마 탭이 같이 써요
//   차시 내용은 ../course/special/ 에 있어요. 활동지를 고치면 그 반, 그 차시에만 저장돼요
import { courseOf, lessonNo, lessonName, toolOf, sheetOf } from '../course/special/index.js';
import { SPECIAL } from '../course/world/index.js';
const OLD = '저장소가 예전 것이라 고친 활동지를 넣지 못했어요. Code.gs를 새 버전으로 배포하면 쓸 수 있어요';
const MAX = 5;

export function todayBox({ $, esc, call, act, link, see, done }) {
  const box = $('#sheetBox'); let cur = null, list = [];
  const first = async (co, n) => (co ? sheetOf(co, n) : (await SPECIAL()).default.sheet);

  // ---------- 활동지 고치기 ----------
  const sheetSay = (t, bad) => { $('#sheetSay').textContent = t; $('#sheetSay').className = 'say' + (bad ? ' bad' : ''); };
  const err = (e) => sheetSay(/모르는 요청/.test(e.message) ? OLD : e.message, true);
  function paint() {
    $('#sheetList').innerHTML = list.map((q, i) => `<fieldset class="qedit" data-i="${i}"><legend>${i + 1}번</legend>
      <div class="inline"><input data-k="q" maxlength="120" value="${esc(q.q)}" placeholder="문제" aria-label="${i + 1}번 문제"><button class="btn small warn" type="button" data-del>지우기</button></div>
      <div class="opts">${[0, 1, 2, 3].map((k) => `<label class="opt"><input type="radio" name="a${i}" value="${k}" ${q.answer === k ? 'checked' : ''} aria-label="보기 ${k + 1}이 정답"><input data-c="${k}" maxlength="40" value="${esc(q.choices[k] || '')}" placeholder="보기 ${k + 1}${k > 1 ? ' (비워도 돼요)' : ''}" aria-label="${i + 1}번 보기 ${k + 1}"></label>`).join('')}</div>
      <label class="opt any"><input type="radio" name="a${i}" value="-1" ${q.answer === -1 ? 'checked' : ''}>아무거나 골라도 맞아요</label>
      <input data-k="why" maxlength="80" value="${esc(q.why || '')}" placeholder="맞히면 보여 줄 한 줄 (비워도 돼요)" aria-label="${i + 1}번 맞히면 보여 줄 말"></fieldset>`).join('') || '<p class="hint">문제가 없어요. 이대로 저장하면 이 차시에는 편지가 오지 않아요.</p>';
    $('#sheetAdd').disabled = list.length >= MAX;
    $('#sheetList').querySelectorAll('[data-del]').forEach((b) => { b.onclick = () => { read(); list.splice(+b.closest('[data-i]').dataset.i, 1); paint(); }; });
  }
  function read() {
    list = [...$('#sheetList').querySelectorAll('[data-i]')].map((f) => { const a = $('input[type=radio]:checked', f); return { q: $('[data-k=q]', f).value.trim(), choices: [...f.querySelectorAll('[data-c]')].map((x) => x.value.trim()), answer: a ? +a.value : null, why: $('[data-k=why]', f).value.trim() }; });
  }
  // 빈 보기는 빼고, 정답 자리를 다시 맞춰요
  function tidy() {
    return list.map((q, i) => {
      const no = `${i + 1}번 문제: `, keep = q.choices.map((c, k) => [c, k]).filter(([c]) => c), answer = q.answer === -1 ? -1 : keep.findIndex(([, k]) => k === q.answer);
      if (!q.q) throw new Error(no + '문제 글을 써 주세요'); if (keep.length < 2) throw new Error(no + '보기를 2개 이상 써 주세요');
      if (new Set(keep.map(([c]) => c)).size < keep.length) throw new Error(no + '똑같은 보기가 있어요');
      if (q.answer == null || (q.answer !== -1 && answer < 0)) throw new Error(no + '정답 앞의 동그라미를 골라 주세요');
      return { q: q.q, choices: keep.map(([c]) => c), answer, why: q.why };
    });
  }
  async function openSheet(c, co, n) {
    const mine = !!c.sheets?.[n], base = await first(co, n); let now = base;
    if (mine) now = (await call({ action: 'sheetGet', classCode: c.code, n })).sheet || base;
    cur = { c, n, base }; list = now.map((q) => ({ ...q, choices: [...q.choices] }));
    $('#sheetTitle').textContent = `${c.name} · ${co ? lessonName(co, n) : `${n}차시`} 활동지`;
    $('#sheetTip').textContent = `아이 마을에 편지로 와요. 문제는 ${MAX}개까지, 정답 앞의 동그라미를 골라요. 이미 푼 아이도 바꾼 활동지를 다시 풀어요.`;
    $('#sheetReset').hidden = !mine; sheetSay(''); paint(); box.showModal(); box.scrollTop = 0;
  }
  $('#sheetClose').onclick = () => box.close();
  $('#sheetAdd').onclick = () => { read(); list.push({ q: '', choices: [], answer: null, why: '' }); paint(); $('#sheetList').lastElementChild.querySelector('input').focus(); };
  const save = (btn, make) => act(btn, async () => { try { const d = await call({ action: 'sheetSave', classCode: cur.c.code, n: cur.n, sheet: make() }); box.close(); done(d); } catch (e) { err(e); } });
  $('#sheetForm').onsubmit = (e) => { e.preventDefault(); read(); save($('#sheetOk'), tidy); };
  $('#sheetReset').onclick = (e) => { if (confirm('고친 것을 지우고 처음 활동지로 돌아갈까요?')) save(e.target, () => null); };

  // ---------- 반 카드 안의 「오늘 수업」 ----------
  return function box1(c) {
    const co = courseOf(c), n = lessonNo(c), L = co?.lessons[n - 1], tool = co && toolOf(co, n), all = co ? co.lessons.length : 12, el = document.createElement('div'); el.className = 'today';
    const mine = !!c.sheets?.[n], unit = co?.unit || '차시';
    el.innerHTML = `<div class="today-top"><b>오늘 수업</b>${c.port ? '<span class="tag">마쳤어요</span>' : ''}</div>
      <select data-t="week" aria-label="${esc(c.name)} 오늘 몇 ${unit}">${Array.from({ length: all }, (_, i) => `<option value="${i + 1}" ${i + 1 === n ? 'selected' : ''}>${esc(co ? lessonName(co, i + 1) : `${i + 1}차시`)}</option>`).join('')}</select>
      <p class="hint" data-t="what"></p>
      <div class="row">${c.port ? (n < all ? `<button class="btn main" data-t="next">다음 ${unit}로</button>` : '') + '<button class="btn" data-t="port">수업 마침 취소</button>' : '<button class="btn main" data-t="port">수업 마침 (등불 켜기)</button>'}</div>
      <div class="row">${L?.tv ? `<a class="btn small" target="_blank" href="${esc(link(L.tv, c))}">TV 교안</a>` : ''}<button class="btn small" data-t="sheet">활동지 ${L && !L.sheet && !mine ? '넣기' : '고치기'}</button><button class="btn small" data-t="see">아이 화면</button></div>`;
    const what = (k) => { $('[data-t=what]', el).textContent = [k ? `활동지 ${k}문제${mine ? '(고친 것)' : ''}` : '활동지 없음', co ? tool?.name || '교구로 만들기' : '', L && !L.tv ? 'TV 교안 없음' : ''].filter(Boolean).join(' · '); };
    if (mine) call({ action: 'sheetGet', classCode: c.code, n }).then((d) => what((d.sheet || []).length), () => first(co, n).then((s) => what(s.length))); else first(co, n).then((s) => what(s.length));
    const edit = (btn, p) => act(btn, async () => done(await call({ action: 'classEdit', classCode: c.code, ...p })));
    $('[data-t=week]', el).onchange = (e) => edit(e.target, { week: +e.target.value });
    $('[data-t=port]', el).onclick = (e) => edit(e.target, { week: n, port: !c.port });
    const nx = $('[data-t=next]', el); if (nx) nx.onclick = () => edit(nx, { week: n + 1 });
    $('[data-t=see]', el).onclick = (e) => act(e.target, () => see(c));   // 선생님 계정으로 로그인 없이 바로
    $('[data-t=sheet]', el).onclick = (e) => act(e.target, () => openSheet(c, co, n));
    return el;
  };
}
