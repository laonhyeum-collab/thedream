// 배움섬 기록 — 반별로 따로(저장 키 앞에 반 코드). 다른 반 기록은 절대 섞이지 않아요.
// 로그인한 아이는 계정에 저장(cloud.js), 이 기기 값은 복사본이에요.
// ⭐ 별: 맞힌 문제 1개 = 1개, 완주 +2. 누적 순위는 보여 주지 않아요(그 판 등수만).
import { put } from './cloud.js';
import { loadSession } from '../../entry-playground/js/store.js';
const WORLD_CFG = 'entry-playground.config', WORLD_AUTH = 'entry-playground.auth';
const ls = () => { try { return globalThis.localStorage || null; } catch { return null; } };
function readJSON(k, d) { try { const v = JSON.parse(ls()?.getItem(k) || 'null'); return v ?? d; } catch { return d; } }
function writeJSON(k, v) { const j = JSON.stringify(v); try { ls()?.setItem(k, j); } catch { /* 괜찮아요 */ } put(k, j); }   // ☁ 계정에도

export const safe = (s) => String(s || '').replace(/[^A-Za-z0-9가-힣_-]/g, '').slice(0, 40);
// 반 코드·아이디: 주소(?class=) → 로그인한 반 → 이 기기에 기억된 반 → 기본값
export function whoAmI(search = globalThis.location?.search || '', fallbackClass = '') {
  const q = new URLSearchParams(search);
  const cfg = readJSON(WORLD_CFG, {}), auth = readJSON(WORLD_AUTH, null);
  const cls = safe(q.get('class') || loadSession()?.classCode || cfg.classCode || fallbackClass) || 'local';
  const id = safe(q.get('me') || auth?.loginId) || '나';
  const nick = String(q.get('nick') || '').replace(/[^A-Za-z0-9가-힣 ]/g, '').trim().slice(0, 8);
  return { cls, id, nick };
}
// 화면에 보이는 이름: 별명이 있으면 별명, 없으면 아이디
export const nameOf = (r) => (r && (r.name || r.id)) || '';
export const key = (cls, ...parts) => ['island', safe(cls) || 'local', ...parts].join('.');
export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function getStars(who) { return Math.max(0, Number(readJSON(key(who.cls, 'stars', who.id), 0)) || 0); }
export function addStars(who, n) { const v = getStars(who) + Math.max(0, Math.floor(n)); writeJSON(key(who.cls, 'stars', who.id), v); return v; }
export const starsFor = (right, finished) => right + (finished ? 2 : 0);

// 오늘의 시상대(게이트별, 그 반만): 맞힌 수 많은 순 → 빠른 순, 한 사람은 가장 좋은 기록 하나
export function rankPodium(list) {
  const best = new Map();
  for (const r of list) { const b = best.get(r.id); if (!b || r.right > b.right || (r.right === b.right && r.ms < b.ms)) best.set(r.id, r); }
  return [...best.values()].sort((a, b) => b.right - a.right || a.ms - b.ms);
}
export function savePodium(who, gate, rec, date = today()) {
  const k = key(who.cls, 'podium', gate, date);
  const list = readJSON(k, []); list.push({ id: who.id, name: who.nick || '', right: rec.right, total: rec.total, ms: rec.ms, look: rec.look || null });
  writeJSON(k, list.slice(-200)); return rankPodium(list);
}
export const getPodium = (who, gate, date = today()) => rankPodium(readJSON(key(who.cls, 'podium', gate, date), []));

// 🥠 포춘쿠키: 하루 1개 + 게이트 한 판마다 1개. 셋 중 하나(정리·보너스 문제·응원). 꾸미기 아이템은 안 나와요.
export const CHEERS = ['오늘도 끝까지 해냈어요! 👏', '틀린 문제는 다시 보면 내 것이 돼요.', '천천히 읽으면 더 잘 보여요.', '친구와 같이 풀면 더 재미있어요!', '어제보다 한 걸음 더! 🚀'];
export function cookieCount(who) { return Math.max(0, Number(readJSON(key(who.cls, 'cookies', who.id), 0)) || 0); }
export function addCookie(who, n = 1) { const v = cookieCount(who) + n; writeJSON(key(who.cls, 'cookies', who.id), v); return v; }
export function crackCookie(who, bank, r = Math.random) {
  const c = cookieCount(who); if (c <= 0) return null;
  writeJSON(key(who.cls, 'cookies', who.id), c - 1);
  const roll = Math.floor(r() * 3);
  const withWhy = bank.filter((q) => q.why);
  if (roll === 0 && withWhy.length) { const q = withWhy[Math.floor(r() * withWhy.length)]; return { kind: 'sum', text: `오늘 수업 한 줄: ${q.why}` }; }
  if (roll === 1 && bank.length) return { kind: 'bonus', q: bank[Math.floor(r() * bank.length)] };
  return { kind: 'cheer', text: CHEERS[Math.floor(r() * CHEERS.length)] };
}
// 하루 한 번 쿠키
export function dailyCookie(who, date = today()) {
  const k = key(who.cls, 'daily', who.id);
  if (readJSON(k, '') === date) return false;
  writeJSON(k, date); addCookie(who, 1); return true;
}

// 🎪 배움광장 별: 한 판(gid)에 한 번만 받아요(계정에 기록)
export function claimOnce(who, tag) {
  const k = key(who.cls, 'claim', who.id), list = readJSON(k, []);
  if (!Array.isArray(list) || list.includes(tag)) return false;
  writeJSON(k, [...list, tag].slice(-30)); return true;
}
// 💡 도움방: 틀린 문제를 계정에 모아 둬요(같은 문제는 한 번, 최근 25개)
export function addHelp(who, qs, date = today()) {
  const k = key(who.cls, 'help', who.id), list = readJSON(k, []), have = new Set((Array.isArray(list) ? list : []).map((x) => x.id));
  const add = qs.filter((q) => q && q.id && !have.has(q.id)).map((q) => ({ id: q.id, q: String(q.q).slice(0, 80), a: String(q.a || '').slice(0, 40), why: String(q.why || '').slice(0, 80), tag: q.tag || '', d: date }));
  const next = [...(Array.isArray(list) ? list : []), ...add].slice(-25);   // 계정 기록 한 칸(8천 자) 안에
  writeJSON(k, next); return next;
}
export const getHelp = (who) => { const v = readJSON(key(who.cls, 'help', who.id), []); return Array.isArray(v) ? v : []; };
