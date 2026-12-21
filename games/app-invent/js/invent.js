// 세상에 없던 앱 발명 — 발명 카드 · 기획서 · 프롬프트 만들기 · 고치기 주문 · 작업대 미리보기 (화면 없이 쓰는 부분)
// 카드·예시·도움말·문구는 코드에 두지 않고 내용 파일(content/*.js)에서 읽어요. useContent()로 바꿔 끼워요.
import DEFAULT from '../content/maggok-56.js';

export let C = DEFAULT;
export let GENRES = [], SYSTEMS = [], TOPICS = [], EXAMPLES = [], HELP = [], PLAN_FIELDS = [], CHEERS = [];
export function useContent(c) {
  C = { ...DEFAULT, ...(c || {}) };
  ({ genres: GENRES, systems: SYSTEMS, topics: TOPICS, examples: EXAMPLES, help: HELP, planFields: PLAN_FIELDS, cheers: CHEERS } = C);
  return C;
}
useContent(DEFAULT);
// 내용 파일 이름: 영문 소문자·숫자·- 만 (주소 ?set= 으로 고를 때)
export const setName = (v) => (/^[a-z0-9-]{1,30}$/.test(String(v || '')) ? String(v) : '');

// 1차시에 보여 주는 조합 예시(기획안 6차 예시 갤러리에서)
// 막혔을 때 보는 도움 카드(기획안 6차 수준별 운영)

const byId = (list, id) => list.find((x) => x.id === id) || null;
export const genre = (id) => byId(GENRES, id);
export const system = (id) => byId(SYSTEMS, id);
export const topic = (id) => byId(TOPICS, id);

// 카드 뽑기: rnd()는 0~1 (시험할 때 바꿔 넣어요)
export function draw(rnd = Math.random) {
  const pick = (list) => list[Math.min(list.length - 1, Math.floor(rnd() * list.length))].id;
  return { g: pick(GENRES), s: pick(SYSTEMS), t: pick(TOPICS) };
}
// 다시 뽑기 찬스: 세 장 중 한 장만, 한 번만. 같은 카드가 또 나오지 않게 해요
export function redraw(cards, which, rnd = Math.random) {
  const list = { g: GENRES, s: SYSTEMS, t: TOPICS }[which];
  if (!list) return cards;
  const rest = list.filter((x) => x.id !== cards[which]);
  return { ...cards, [which]: rest[Math.min(rest.length - 1, Math.floor(rnd() * rest.length))].id };
}
export function formula(cards) {
  if (!cards) return '';
  const g = genre(cards.g), s = system(cards.s), t = topic(cards.t);
  return [g && g.name, s && s.name, t && t.name].filter(Boolean).join(' + ');
}

// 글 다듬기: 줄바꿈·꺾쇠 빼고 길이 자르기
const clip = (v, n) => String(v == null ? '' : v).replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
export function cleanPlan(p) {
  const o = {};
  for (const f of PLAN_FIELDS) o[f.k] = clip(p && p[f.k], f.max);
  return o;
}
export function planDone(p) { return (C.planNeed || []).every((k) => clip(p && p[k], 99).length > 0); }

// ① 기획서 → Gem에게 보낼 프롬프트 초안(기획안 6차 주문 카드 ①~③의 빈칸을 모은 모양)
export function promptDraft(st) {
  const p = cleanPlan(st.plan), s = st.sys ? system(st.sys) : null;
  const lines = ['[내 앱 기획서]', `앱 이름: ${p.name || '(아직 안 정함)'}`];
  lines.push(st.mode === 'card' && st.cards ? `발명 공식: ${formula(st.cards)}` : `내 아이디어: ${clip(st.idea, 80) || '(자유 아이디어)'}`);
  if (p.who) lines.push(`누가 쓰나요: ${p.who}`);
  if (p.does) lines.push(`사용자가 하는 일: ${p.does}`);
  if (p.one) lines.push(`한 문장 소개: ${p.one}`);
  lines.push(`화면 순서: 시작 → ${p.s1 || '?'} → ${p.s2 || '?'} → 끝`);
  if (s) lines.push(`특별 시스템: ${s.name} — ${s.how}`);
  if (p.look) lines.push(`색과 분위기: ${p.look}`);
  lines.push('', C.promptAsk);
  return lines.join('\n');
}

// 고치기 주문 틀(기획안 6차 4차시): 「___」 버튼을 눌렀더니 ___ 이(가) 돼. 원래는 ___ 이(가) 되길 바랐어.
export function fixOrder({ what = '', got = '', want = '', error = '' } = {}) {
  const a = clip(what, 40) || '___', b = clip(got, 60) || '___', c = clip(want, 60) || '___';
  const lines = [`「${a}」을(를) 눌렀더니 ${b} 이(가) 돼. 원래는 ${c} 이(가) 되길 바랐어.`];
  if (clip(error, 200)) lines.push(`앱에 이런 오류가 나와: ${clip(error, 200)}`);
  lines.push(C.fixTail);
  return lines.join('\n');
}

// Gem 대답을 통째로 붙여도 코드만 골라내요: ```html … ``` → <!DOCTYPE …> ~ </html> → 그대로
export function extractHtml(text) {
  let t = String(text == null ? '' : text).replace(/\r\n?/g, '\n');
  const fence = /```(?:html|HTML)?[^\n]*\n([\s\S]*?)```/g;
  let m, best = '';
  while ((m = fence.exec(t))) if (m[1].length > best.length) best = m[1];
  if (best) t = best;
  const start = t.search(/<!doctype html|<html[\s>]/i);
  if (start > 0) t = t.slice(start);
  const end = t.toLowerCase().lastIndexOf('</html>');
  if (end >= 0) t = t.slice(0, end + 7);
  return t.trim();
}
export const MAX_CODE = 200000;
export function looksLikeHtml(t) { return /<\s*(html|body|div|canvas|script|h1|button|style)\b/i.test(String(t || '')); }

// 작업대 미리보기: 아이 코드를 막힌 칸(sandbox iframe)에서 돌려요.
// - 막힌 칸에서는 기기 저장소(localStorage)를 못 써서 많은 앱이 멈춰요 → 잠깐 쓰는 저장소로 바꿔 줘요
// - 오류가 나면 작업대에 알려 줘요(고치기 주문에 붙여 넣기)
// 같은 줄에 넣어서 오류 줄 번호가 아이 코드와 같게 해요
const GUARD = '<script>(function(){function mem(){var d={};return{getItem:function(k){k=String(k);return Object.prototype.hasOwnProperty.call(d,k)?d[k]:null},setItem:function(k,v){d[String(k)]=String(v)},removeItem:function(k){delete d[String(k)]},clear:function(){d={}},key:function(i){return Object.keys(d)[i]||null},get length(){return Object.keys(d).length}}}'
  + "['localStorage','sessionStorage'].forEach(function(n){try{window[n].getItem('x')}catch(e){try{Object.defineProperty(window,n,{value:mem(),configurable:true})}catch(e2){}}});"
  + "function send(m){try{parent.postMessage({aiw:1,msg:String(m).slice(0,300)},'*')}catch(e){}}"
  + "window.addEventListener('error',function(e){if(e&&e.message)send(e.message+(e.lineno?' (코드 '+e.lineno+'번째 줄)':''))});"
  + "window.addEventListener('unhandledrejection',function(e){var r=e&&e.reason;send(r&&r.message?r.message:r)});"
  + '})();</script>';
export function previewDoc(code) {
  const c = String(code || '');
  const head = /<head\b[^>]*>/i.exec(c);
  if (head) return c.slice(0, head.index + head[0].length) + GUARD + c.slice(head.index + head[0].length);
  const html = /<html\b[^>]*>/i.exec(c);
  if (html) return c.slice(0, html.index + html[0].length) + GUARD + c.slice(html.index + html[0].length);
  return GUARD + c;
}
// 막힌 칸 규칙: 스크립트·알림창·입력칸은 되고, 이 사이트 저장소·로그인 정보·바깥 창은 못 건드려요
export const SANDBOX = 'allow-scripts allow-modals allow-forms allow-pointer-lock';

// 저장소에 함께 내는 앱 정보(코드는 따로 파일로 가요)
export function appMeta(st) {
  const p = cleanPlan(st.plan);
  return JSON.stringify({ v: 1, formula: st.mode === 'card' && st.cards ? formula(st.cards) : '자유 아이디어', one: p.one, sys: st.sys || '' });
}

export const searchAsk = (what) => String(C.searchAsk || '').replace('{what}', clip(what, 60));
