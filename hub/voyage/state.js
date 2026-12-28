// 💾 내 여행 기록: 계정에 저장해요(어느 기기든 같아요). 인터넷이 끊기면 이 기기에 잠깐 두었다가 이어 저장해요
//   { w1: { answers, done, sailed }, stamps: ['korea'], pz: { korea: { tangram: 1 } }, nick } — 예전 화면(hub/world)과 같은 칸을 써요
import { Account } from '../account.js';
import { KINDS, PUZZLES } from './puzzle-data.js';
export const stampId = (stop) => (stop.home ? 'home' : stop.id);
const uniq = (a) => [...new Set(a)];
// 두 기록을 합쳐요: 한 번 한 일은 사라지지 않아요
export function merge(a = {}, b = {}) {
  const out = { ...a, ...b, stamps: uniq([...(a.stamps || []), ...(b.stamps || [])]), pz: {} }, nick = b.nick || a.nick; if (nick) out.nick = nick;
  for (const k of uniq([...Object.keys(a), ...Object.keys(b)]).filter((q) => /^w\d+$/.test(q))) { const p = a[k] || {}, q = b[k] || {}, n = Math.max((p.answers || []).length, (q.answers || []).length); out[k] = { ...p, ...q, answers: Array.from({ length: n }, (_, i) => q.answers?.[i] ?? p.answers?.[i] ?? null) }; if (a[k] && b[k] && (p.v || '') !== (q.v || '')) { out[k] = { ...q, ...(p.app ? { app: true } : {}) }; continue; }   // 선생님이 활동지를 바꿨으면 새로 푼 것만
    for (const f of ['done', 'sailed']) if (p[f] || q[f]) out[k][f] = true; }
  for (const k of uniq([...Object.keys(a.pz || {}), ...Object.keys(b.pz || {})])) out.pz[k] = { ...(a.pz || {})[k], ...(b.pz || {})[k] };
  // 마을 관광: 본 곳과 찍은 엽서도 사라지지 않아요
  if (a.tour || b.tour) { out.tour = {}; for (const k of uniq([...Object.keys(a.tour || {}), ...Object.keys(b.tour || {})])) out.tour[k] = { ...(a.tour || {})[k], ...(b.tour || {})[k] }; }
  return out;
}
export const solved = (trip, id) => KINDS.filter((k) => trip.pz?.[id]?.[k.id]).length;
export const hasPuzzle = (stop) => !stop.home && !!PUZZLES[stop.id];
export const stamped = (trip, stop) => (trip.stamps || []).includes(stampId(stop));
// 퍼즐 하나 풀기 → 네 개를 다 풀면 국기 도장
export function solve(trip, stop, kind) { trip.pz ||= {}; (trip.pz[stop.id] ||= {})[kind] = 1; const full = solved(trip, stop.id) === KINDS.length, first = full && !stamped(trip, stop); if (first) (trip.stamps ||= []).push(stampId(stop)); return first; }
// 출항: 퍼즐이 없는 나라는 떠날 때 도장을 받아요
export function sail(trip, stop) { (trip['w' + stop.week] ||= {}).sailed = true; if (!hasPuzzle(stop) && !stamped(trip, stop)) { (trip.stamps ||= []).push(stampId(stop)); return true; } return false; }
// 항구가 열리는 때: 도장을 받았거나 선생님이 「수업 마침」을 눌렀을 때
export const canSail = (trip, stop, port) => !!port || (hasPuzzle(stop) && stamped(trip, stop));

export class Book {
  constructor(me) { this.me = me; this.key = 'world.' + me.loginId; this.local = `bb.voyage.${me.classCode}.${me.loginId}`; this.trip = null; this.busy = false; this.onFail = null; }
  hold() { try { return JSON.parse(localStorage.getItem(this.local) || 'null'); } catch { return null; } }
  keep(v) { try { v ? localStorage.setItem(this.local, JSON.stringify(v)) : localStorage.removeItem(this.local); } catch { /* 이번엔 기기에 못 둬요 */ } }
  async load() {   // 불러오기에 실패하면 던져요 — 빈 기록으로 덮어쓰지 않으려고
    const r = await Account.call({ action: 'kvLoad' }); let v = null; try { v = JSON.parse((r.mine || {})[this.key] || 'null'); } catch { v = null; }
    const h = this.hold(); this.trip = merge(v || {}, h || {}); if (h) this.save(); return this.trip;
  }
  save() { this.keep(this.trip); this.dirty = true; if (!this.busy) this.push(); }
  // 나가기 전에: 다 저장될 때까지 잠깐 기다려요. 못 했으면 false(이 기기에 적어 둔 것은 그대로 남아요)
  async flush(ms = 8000) { const end = Date.now() + ms; while ((this.busy || this.dirty) && Date.now() < end) await new Promise((r) => setTimeout(r, 100)); return !this.busy && !this.dirty; }
  async push() {
    this.busy = true; let wait = 1500;
    while (this.dirty) { this.dirty = false; try { await Account.call({ action: 'kvSet', key: this.key, value: JSON.stringify(this.trip) }); if (!this.dirty) this.keep(null); wait = 1500; } catch (e) { this.dirty = true; this.onFail?.(e); if (/다시 로그인/.test(e.message)) break; await new Promise((r) => setTimeout(r, wait)); wait = Math.min(30000, wait * 2); } }
    this.busy = false;
  }
}
