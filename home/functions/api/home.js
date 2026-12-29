// GET /api/home — 선생님이 정한 앱·묶음·순서. 2분 동안 기억해서 수업 저장소에 부담을 주지 않아요
import { hub, json } from '../_hub.js';
const KEEP = 120000; let memo = null, wait = null;
export async function onRequestGet({ env }) {
  const now = Date.now();
  if (!memo || now - memo.at > KEEP) {
    wait = wait || hub(env, { action: 'homeList' }).then((d) => { memo = { at: Date.now(), d: d && d.ok ? { ok: true, home: d.home || null, edu: d.edu || null } : (memo && memo.d) || { ok: false } }; }, () => { memo = { at: Date.now() - KEEP + 20000, d: (memo && memo.d) || { ok: false } }; }).finally(() => { wait = null; });
    await wait;
  }
  return json(memo.d, 200, memo.d.ok ? { 'cache-control': 'public, max-age=60' } : {});
}
