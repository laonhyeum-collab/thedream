// 유튜브 채널에 새로 올라간 영상 찾기: node math-drill/tools/video/youtube/check.mjs
// 새 영상을 올릴 때나 선생님이 「유튜브 올렸어」라고 하면 돌려요. 「새로 올라옴」은 어느 단원 영상인지 보고 home/list.js 의 YT 에 넣어요
// 우리 영상을 고친 때보다 먼저 올라간 것은 예전 판이라 넣지 않고, 선생님께 다시 올려 달라고 알려요. (채널 소식에는 최근 15편만 나와요)
import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { YT } from '../../../../home/list.js';
const KEEP = ['6lHnxYyavA4'];   // 예전 판이지만 선생님이 그대로 쓰기로 한 영상 (2026-12-26)
const CH = 'UCyYTN8OvOJnvCOKi1HIQenw', ROOT = fileURLToPath(new URL('../../../../', import.meta.url));
// Node 의 fetch 는 HTTPS_PROXY 를 안 봐서 curl 을 써요
const xml = execFileSync('curl', ['-sf', '-m', '20', 'https://www.youtube.com/feeds/videos.xml?channel_id=' + CH], { encoding: 'utf8' }), by = Object.fromEntries(Object.entries(YT).map(([k, v]) => [v, k]));
for (const e of xml.split('<entry>').slice(1)) {
  const g = (t) => (e.match(new RegExp(`<${t}>([^<]*)`)) || [])[1], y = g('yt:videoId'), up = new Date(g('published')), id = by[y];
  const made = id && new Date(execFileSync('git', ['log', '-1', '--format=%cI', '--', `math-drill/video/${id}.mp4`], { cwd: ROOT, encoding: 'utf8' }).trim());
  console.log(!id ? '새로 올라옴' : made > up && !KEEP.includes(y) ? '예전 판   ' : '연결됨    ', y, up.toISOString().slice(0, 16), id || '', g('title'));
}
