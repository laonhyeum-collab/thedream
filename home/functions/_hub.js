// 홈페이지 서버 쪽 도우미: 수업 저장소에는 정해 둔 두 가지 일(homeList, askSend)만 부탁해요. 저장소 주소는 화면으로 나가지 않아요
import { HUB_CONFIG } from '../../hub/config.js';
export async function hub(env, body) {
  const r = await fetch((env && env.HUB_URL) || HUB_CONFIG.endpoint, { method: 'POST', headers: { 'content-type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), redirect: 'follow', signal: AbortSignal.timeout(20000) });
  return r.json();
}
export const json = (d, status = 200, extra = {}) => new Response(JSON.stringify(d), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra } });
