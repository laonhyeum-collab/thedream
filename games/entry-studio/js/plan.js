// 기획(작품 자료) — 새 작품, 추천 만들기, 내용 파일 펼치기, 불러온 작품 정리(계산만)
import { THEMES, STYLES, EXAMPLE, ROLES, CHECKS } from '../content/ideas.js';
import { GROUPS, WORDS, BIG } from '../content/ways.js';
import { NAMES } from './art.js';
import { B, make, newId, walk, inner } from './blocks.js';
import { refreshAll } from './flow.js';
import { lint, matches } from './lint.js';
import { checkText, badWords, norm } from '../../../myappmaker/shared/recommend.js';

export const blank = () => ({ v: 1, id: 'g' + Math.random().toString(36).slice(2, 10), title: '', topic: '', story: '', theme: '', style: '', objs: [{ id: 'o1', r: '주인공', n: '', f: '', pic: '', x: -120, y: -20, size: 60 }], rule: { move: '', init: '', hurt: '', heal: '', end: '' }, line: '', sound: '', checks: [], vars: [], sigs: [], flow: {}, code: {}, pics: {}, log: [], bugs: [], link: '', at: 0 });
const JOSA = { 을: ['을', '를'], 이: ['이', '가'], 은: ['은', '는'], 과: ['과', '와'] };
export function josa(w, k) { const c = String(w).charCodeAt(String(w).length - 1), b = c >= 0xAC00 && c <= 0xD7A3 ? (c - 0xAC00) % 28 > 0 : false; return w + (JOSA[k] ? JOSA[k][b ? 0 : 1] : k); }
export const fill = (s, m) => String(s).replace(/\{(\w)(?::(.))?\}/g, (_, k, j) => (j ? josa(m[k] || '', j) : m[k] || ''));
// 순서도 적기(content) → 칸
export function nodes(list, m) {
  return (list || []).map((q) => {
    if (typeof q === 'string') return { id: newId(), t: 'proc', x: fill(q, m) };
    if (q.loop) return { id: newId(), t: 'loop', x: fill(q.loop, m), k: nodes(q.do, m) };
    return { id: newId(), t: 'dec', x: fill(q.ask, m), k: nodes(q.yes, m), ...(q.no ? { k2: nodes(q.no, m) } : {}) };
  });
}
export const threads = (list, m) => (list || []).map(([x, k]) => ({ id: newId(), x: fill(x, m), k: nodes(k, m) }));
export const themeOf = (id) => THEMES.find((t) => t.id === id);
export const styleOf = (id) => STYLES.find((t) => t.id === id);
const RK = { h: '주인공', f: '방해물', i: '아이템' }, KEYS3 = ['h', 'f', 'i'], roleOf = (Y, k) => (Y.role && Y.role[k]) || RK[k];
// 누가 나오나 [이름, 그림]: 놀이 방식에 꼭 필요한 것(cast) → 아이가 말한 것(who) → 주제에 있는 것
const castOf = (T, Y, who = {}) => Object.fromEntries(KEYS3.map((k) => [k, (Y.cast && Y.cast[k]) || who[k] || T[k]]));
/** 추천 한 장. who: { h: [이름, 그림] } 처럼 바꿔 넣을 오브젝트 */
export function idea(tid, sid, who) {
  const T = themeOf(tid), Y = styleOf(sid), C = castOf(T, Y, who), m = { h: C.h[0], f: C.f[0], i: C.i[0], p: T.place }, ex = EXAMPLE.theme === tid && EXAMPLE.style === sid && !(who && Object.keys(who).length) ? EXAMPLE : null;
  return { tid, sid, theme: T.name, style: Y.name, title: ex ? ex.title : fill(Y.title, m), say: fill(Y.say, m), learn: Y.learn, story: ex ? ex.story : fill(Y.story, m), topic: ex ? ex.topic : `${T.name} · ${Y.name}`,
    rule: Object.fromEntries(Object.entries(Y.rule).map(([k, v]) => [k, fill(v, m)])), line: ex ? ex.line : fill(Y.line, m), sound: ex ? ex.sound : fill(Y.sound, m),
    objs: KEYS3.map((k, i) => ({ r: roleOf(Y, k), n: C[k][0], pic: C[k][1], f: (ex ? ex.feat : Y.feat)[i] })), bg: T.bg, more: T.more };
}
/** 추천을 기획서로. 순서도는 비워 두고, 아이가 그리거나 「도움 순서도」로 받아요 */
export function start(tid, sid, who) {
  const I = idea(tid, sid, who), S = blank(), Y = styleOf(sid), at = { h: [-150, -30, 60], f: [120, 50, 60], i: [30, -20, 60], ...Y.at };
  S.title = I.title.slice(0, 40); S.topic = I.topic; S.story = I.story; S.theme = tid; S.style = sid; S.rule = I.rule; S.line = I.line; S.sound = I.sound; S.vars = [...Y.vars];
  S.objs = I.objs.map((o, i) => { const [x, y, size] = at[KEYS3[i]]; return { id: 'o' + (i + 1), ...o, x, y, size: size || 60 }; }); S.objs.push({ id: 'o4', r: '배경', n: '배경', pic: 'bg:' + I.bg, f: themeOf(tid).place, x: 0, y: 0, size: 100 });
  const full = draw({ ...S, flow: {}, code: {} }); S.checks = CHECKS.filter((c) => used(full, c)).map((c) => c.id); return S;   // ⑥ 이 놀이 방식에 정말 쓰이는 기능만
}
/** 이 오브젝트에 어울리는 도움 순서도(추천으로 시작했을 때만). 이름을 바꿨으면 바꾼 이름으로 */
export function helpFlow(S, oid) {
  const Y = styleOf(S.style), T = themeOf(S.theme), o = S.objs.find((q) => q.id === oid); if (!Y || !T || !o) return null;
  const left = [...S.objs], who = {}; KEYS3.forEach((k, i) => { const r = roleOf(Y, k), q = left.find((z) => z.id === 'o' + (i + 1) && z.r === r) || left.find((z) => z.r === r); if (q) { who[k] = q; left.splice(left.indexOf(q), 1); } });
  const k = KEYS3.find((q) => who[q] === o); if (!k) return null; const N = Object.fromEntries(KEYS3.map((q) => [q, (who[q] || {}).n]));
  if (!N.h || !N.f || !N.i) return null;
  let l = Y[k]; const ex = EXAMPLE.theme === S.theme && EXAMPLE.style === S.style ? EXAMPLE : null;
  if (ex) { l = JSON.parse(JSON.stringify(l), (_, v) => (typeof v === 'string' && ex.swap[v] ? ex.swap[v] : v)); if (ex.more[k]) l = [...l, ...ex.more[k]]; }
  return threads(l, { ...N, p: T.place });
}
function draw(S) { S.objs.forEach((o) => { const f = helpFlow(S, o.id); if (f) S.flow[o.id] = f; }); refreshAll(S); return S; }
/** 예시 작품: 순서도까지 모두 채운 것 */
export const sample = (tid = EXAMPLE.theme, sid = EXAMPLE.style, who) => draw(start(tid, sid, who));
/** 손대지 않은 예시인가(예전에는 구경만 해도 아이의 작품 자리에 저장됐어요 → 내 게임으로 치지 않아요) */
export function untouched(S) {
  if (S.theme !== EXAMPLE.theme || S.style !== EXAMPLE.style || S.own || S.link || S.log.length || Object.values(S.code).some((c) => c.ed)) return false;
  const E = sample(), bare = (v) => JSON.stringify(v, (k, q) => (k === 'id' || k === 'n' && typeof q !== 'string' ? undefined : q)), look = (Q) => bare([Q.title, Q.story, Q.rule, Q.line, Q.sound, Q.objs.map((o) => [o.r, o.n, o.f, o.pic, o.x, o.y, o.size])]);
  return look(S) === look(E) && (!Object.values(S.flow).some((f) => f.length) || bare(S.flow) === bare(E.flow));
}

const mixed = (l, rand) => l.map((v) => [rand(), v]).sort((x, y) => x[0] - y[0]).map((v) => v[1]);
const has = (raw, q, kw) => kw.split(' ').filter((k) => { const n = norm(k); return n.length > 1 ? q.includes(n) : raw.split(/\s+/).some((w) => w === k); });
/** 만들고 싶은 게임을 글로 쓰면 → { note, tid, who, ways: [놀이 방식 id…], sure } . 알맞지 않은 말은 앱 메이커의 안전 필터로 걸러요 */
export function match(text, rand = Math.random) {
  const raw = String(text || '').trim(), c = checkText(raw), ex = c.existing[0], q = norm(raw + ' ' + (ex ? ex.q : '')), none = { note: '', tid: '', who: {}, ways: [], sure: false };
  if (!raw) return { ...none, note: '만들고 싶은 게임을 한 줄로 써 주세요.' };
  if (c.privacy.length) return { ...none, note: `${c.privacy.join('·')} 같은 개인정보는 쓰지 않아요. 만들고 싶은 게임만 적어 주세요.` };
  if ([c.blocked, c.hate, c.politics, c.ethics].some((l) => l.length)) return { ...none, note: '그 내용은 우리 수업에서 만들지 않아요. 다른 게임을 떠올려 볼까요?' };
  const LOOSE = /^(둘이|친구랑|친구와|같이하는|대결|2인용|이인용|공부|아이템|탐험|먹는|먹고|잡기|받아|모아|시합|문제|운)$/, score = (l) => l.reduce((a, k) => a + (LOOSE.test(k) ? 1 : k.length + 1), 0), top = (l) => l.filter((v) => v[1] > 0).sort((x, y) => y[1] - x[1]).map((v) => v[0]);
  const who = {}, S = `(${[...NAMES].sort((a, b) => b.length - a.length).join('|')})`, take = (k, re) => { const m = raw.match(re); if (m && !who[k] && !Object.values(who).some((w) => w[0] === m[1])) who[k] = [m[1], m[1]]; };
  take('f', new RegExp(`${S}(?:을|를|한테서|에게서|에서)?\\s*(?:피하|피해|막|물리|도망)`)); take('f', new RegExp(`${S}(?:이|가)\\s*(?:쫓|따라오|달려|떨어지|내려오|방해)`));
  take('i', new RegExp(`${S}(?:을|를)?\\s*(?:모으|모아|먹|받|찾|잡|던|줍|배달|나르|뽑|낚|차|튕)`)); take('h', new RegExp(`(?:^|\\s)${S}(?:이|가|로|으로|은|는|의)(?=\\s)`));
  const tid = top(THEMES.map((t) => [t.id, score(has(raw, q, `${t.name} ${t.kw}`))]))[0] || '', big = BIG.find(([kw]) => has(raw, q, kw).length);
  const hit = top(STYLES.map((y) => [y.id, score(has(raw, q, WORDS[y.id])) + (q.includes(norm(y.name)) ? 9 : 0)]));
  if (c.horror.length || c.violence.length) return { note: `${c.horror.length ? '무서운 것' : '싸우고 다치는 것'} 대신 이렇게 노는 게임은 어때요? 나오는 것은 아래에서 골라요.`, tid, who, ways: [...new Set([...hit, ...(c.horror.length ? ['chase', 'hunt'] : ['throw', 'defend'])])].slice(0, 3), sure: true };
  if (big) return { note: `${big[2]}은 똑같이 만들기 어려워요. 엔트리로는 이런 놀이부터 시작할 수 있어요.`, tid, who, ways: [...new Set([...hit, ...big[1]])].slice(0, 4), sure: true };
  if (hit.length) return { note: ex ? `「${ex.label}」의 이름과 그림은 쓸 수 없지만, 비슷하게 노는 내 게임을 만들 수 있어요.` : '이렇게 노는 게임이 가장 비슷해요.', tid, who, ways: [...new Set([...hit, ...GROUPS.find(([, l]) => l.includes(hit[0]))[1]])].slice(0, 3), sure: true };
  return { note: tid || Object.keys(who).length ? '무엇이 나오는지는 알겠어요! 이제 어떻게 노는지 골라 봐요. 이런 것은 어때요?' : '딱 맞는 놀이 방식을 찾지 못했어요. 이 가운데 비슷한 것이 있나요?', tid, who, ways: mixed(GROUPS.map(([, l]) => l[Math.floor(rand() * l.length)]), rand).slice(0, 4), sure: false };
}
/** 아이가 쓴 글에 알맞지 않은 말·개인정보가 있나 → 알려 줄 말(없으면 '') */
export function textCheck(s) { const c = checkText(s); if (c.privacy.length) return `${c.privacy.join('·')} 같은 개인정보는 지워 주세요.`; const b = badWords(c); return b.length ? '우리 수업에 맞지 않는 말이 있어요. 다른 말로 바꿔 볼까요?' : ''; }
/** 기획 가운데 꼭 필요한 것 */
export function missing(S) {
  const m = []; if (!S.title.trim()) m.push('게임 이름'); if (!S.story.trim()) m.push('게임 이야기');
  if (!S.objs.some((o) => o.r === '주인공' && o.n.trim())) m.push('주인공 이름'); if (!S.rule.move.trim()) m.push('조작 방법'); if (!S.rule.end.trim()) m.push('끝나는 조건'); return m;
}
/** ⑥ 기능이 코드에 정말 있나 */
export function used(S, chk) {
  let ok = false; const see = (b) => { chk.use.forEach((u) => { const [t, p] = u.split(':'); if (b.t === t && (!p || String(b.p[0]).startsWith(p))) ok = true; }); };
  S.objs.forEach((o) => ((S.code[o.id] || {}).k || []).forEach((h) => { see(h); walk(h.k, (b) => { see(b); inner(b, see); }); })); return ok;
}
// 버그 문제 적기 → 작품
export function mission(M) {
  const S = blank(), at = []; S.title = M.name; S.objs = [];
  const mk = (q) => { if (!q[0]) return { id: newId(), t: null, p: [], k: q[2].map(mk) }; const mark = q[0][0] === '#', b = make(mark ? q[0].slice(1) : q[0], q[1]); if (B[b.t].hat || b.k) b.k = (q[2] || []).map(mk); if (mark) at.push(b.id); return b; };
  M.objs.forEach((o) => { const { code, ...r } = o; S.objs.push({ f: '', size: 60, ...r }); S.code[o.id] = { k: code.map(mk), ed: true }; });
  S.objs.push({ id: 'bg', r: '배경', n: '배경', pic: 'bg:' + M.bg, f: '', x: 0, y: 0, size: 100 }); return { S, at };
}

/** 버그 문제를 풀었나: 바란 짜임이 있고, 그 버그가 남지 않았고, 정해 준 값도 맞아야 해요 */
export function solved(M, S) {
  if (!M.fix.every((f) => matches(S, f)) || lint(S).some((l) => M.no.includes(l.kind))) return false; if (!M.val) return true; let ok = false;
  S.objs.forEach((o) => ((S.code[o.id] || {}).k || []).forEach((h) => { if (h.t === 'when_run_button_click') (h.k || []).forEach((b) => { if (b.t === 'set_variable' && b.p[0] === M.val[0] && b.p[1] === M.val[1]) ok = true; }); })); return ok;
}

// 저장된 작품 정리: 모르는 블록·칸·그림은 버려요(다른 곳에서 온 파일도 여기를 지나요)
const str = (v, n) => String(v == null ? '' : v).slice(0, n), nu = (v, a, b, d) => (Number.isFinite(+v) ? Math.max(a, Math.min(b, +v)) : d), ID = (v) => (/^[\w~]{1,24}$/.test(v) ? v : newId());
export const PIC_RE = /^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/;
function cleanParam(v, d) { if (d > 6) return null; if (v == null) return null; if (typeof v === 'number') return Number.isFinite(v) ? v : 0; if (typeof v === 'object') return B[v.t] && B[v.t].kind ? { t: v.t, p: B[v.t].d.map((q, i) => cleanParam((v.p || [])[i], d + 1) ?? q) } : null; return str(v, 60); }
function cleanBlock(b, d) {
  if (!b || d > 14 || !B[b.t] || B[b.t].kind) return null; const D = B[b.t], o = { id: ID(b.id), t: b.t, p: D.d.map((q, i) => cleanParam((b.p || [])[i], 0) ?? q) };
  if (b.n) o.n = ID(b.n); if (b.miss) o.miss = str(b.miss, 60); if (D.k || D.hat) o.k = cleanList(b.k, d); if (D.k === 2) o.k2 = cleanList(b.k2, d); return o;
}
const cleanList = (l, d = 0) => (Array.isArray(l) ? l : []).slice(0, 80).map((b) => cleanBlock(b, d + 1)).filter(Boolean);
function cleanNode(n, d) {
  if (!n || d > 14 || !['proc', 'dec', 'loop', 'end'].includes(n.t)) return null; const o = { id: ID(n.id), t: n.t, x: str(n.x, 80) };
  if (n.b && B[n.b.t] && !B[n.b.t].kind) { const b = cleanBlock({ ...n.b, id: 'x' }, 0); o.b = { t: b.t, p: b.p }; o.bx = str(n.bx, 80); }
  if (n.t === 'dec' || n.t === 'loop') o.k = (Array.isArray(n.k) ? n.k : []).slice(0, 80).map((q) => cleanNode(q, d + 1)).filter(Boolean); if (n.t === 'dec' && Array.isArray(n.k2)) o.k2 = n.k2.slice(0, 80).map((q) => cleanNode(q, d + 1)).filter(Boolean); return o;
}
export function clean(d) {
  const S = blank(); if (!d || typeof d !== 'object') return S;
  if (/^g\w{4,12}$/.test(d.id)) S.id = d.id; else S.id = 'gold0';   // 예전 작품은 하나뿐이었어요
  Object.assign(S, { title: str(d.title, 40), topic: str(d.topic, 80), story: str(d.story, 400), theme: themeOf(d.theme) ? d.theme : '', style: styleOf(d.style) ? d.style : '', line: str(d.line, 200), sound: str(d.sound, 200), at: +d.at || 0, link: /^https:\/\/[^\s<>"']{4,300}$/.test(d.link) ? d.link : '' });
  Object.keys(S.rule).forEach((k) => { S.rule[k] = str((d.rule || {})[k], 120); }); S.checks = CHECKS.map((c) => c.id).filter((c) => (d.checks || []).includes(c));
  S.vars = (Array.isArray(d.vars) ? d.vars : []).slice(0, 8).map((v) => str(v, 12)).filter(Boolean); S.sigs = (Array.isArray(d.sigs) ? d.sigs : []).slice(0, 12).map((v) => str(v, 16)).filter(Boolean); S.bugs = (Array.isArray(d.bugs) ? d.bugs : []).slice(0, 20).map((v) => str(v, 12));
  for (const [k, v] of Object.entries(d.pics || {})) if (/^\w{1,12}$/.test(k) && typeof v === 'string' && v.length < 60000 && PIC_RE.test(v)) S.pics[k] = v;
  S.objs = (Array.isArray(d.objs) ? d.objs : []).slice(0, 12).filter((o) => o && /^\w{1,12}$/.test(o.id)).map((o) => ({ id: o.id, r: ROLES.includes(o.r) ? o.r : '기타', n: str(o.n, 16), f: str(o.f, 80), pic: /^(img:\w{1,12}|bg:[가-힣]{1,8}|kid[0-5]|[가-힣]{1,8})$/.test(o.pic) ? o.pic : '', ...(/^img:\w{1,12}$/.test(o.pic2) ? { pic2: o.pic2 } : {}), x: nu(o.x, -240, 240, 0), y: nu(o.y, -135, 135, 0), size: nu(o.size, 10, 400, 60), ...(o.sc === 'end' ? { sc: 'end' } : {}) }));
  if (!S.objs.length) S.objs = blank().objs;
  S.objs.forEach((o) => { const f = (d.flow || {})[o.id], c = (d.code || {})[o.id]; if (Array.isArray(f)) S.flow[o.id] = f.slice(0, 12).map((t) => { const h = t && t.b && B[t.b.t] && B[t.b.t].hat ? cleanBlock({ ...t.b, id: 'x' }, 0) : null; return { id: ID(t && t.id), x: str(t && t.x, 80), ...(h ? { b: { t: h.t, p: h.p }, bx: str(t.bx, 80) } : {}), k: (Array.isArray(t && t.k) ? t.k : []).slice(0, 80).map((n) => cleanNode(n, 0)).filter(Boolean) }; });
    if (c && c.ed && Array.isArray(c.k)) S.code[o.id] = { ed: true, fx: !!c.fx, k: c.k.slice(0, 20).map((h) => (h && h.t && B[h.t] && B[h.t].hat ? cleanBlock(h, 0) : { id: ID(h && h.id), t: null, p: [], k: cleanList(h && h.k) })) }; });
  S.ran = !!d.ran; S.own = !!d.own; S.log = (Array.isArray(d.log) ? d.log : []).slice(0, 30).map((l) => ({ want: str(l.want, 120), got: str(l.got, 120), fix: str(l.fix, 120) }));
  refreshAll(S); return S;
}
/** 저장할 때: 순서도에서 다시 만들 수 있는 코드는 빼요 */
export function slim(S) { const o = { ...S, code: {} }; for (const [k, c] of Object.entries(S.code)) if (c.ed) o.code[k] = c; const live = new Set(S.objs.flatMap((q) => [q.pic, q.pic2]).filter((p) => /^img:/.test(p || '')).map((p) => p.slice(4))); o.pics = Object.fromEntries(Object.entries(S.pics).filter(([k]) => live.has(k))); return o; }
