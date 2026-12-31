// 저장소 답이 느리거나 끊겨도 아이들이 건 게임이 첫 화면에 저절로 나오는지(아무것도 누르지 않아요)
//   저장소 루트에서 python3 -m http.server 8790 을 켠 뒤  node games/island-maker/tests/e2e-list.mjs
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = process.env.BASE || 'http://localhost:8790/games/', b = await chromium.launch(), G = (name) => JSON.stringify({ ver: 1, kind: 'mix', move: 'run', goal: 'reach', foe: 'pop', hero: '소방관', foeArt: '몬스터', place: '숲', level: 'easy', twist: [], seed: 1, name });
let bad = 0;
// lists: mkList 가 몇 번째에 얼마 뒤 어떻게 답하는지 [밀리초, 되나] · draft: 만들던 게임을 받는 데 걸리는 시간(0 = 없음)
async function run(what, lists, draft) {
  const c = await b.newContext({ viewport: { width: 1024, height: 768 } }), p = await c.newPage(); let n = 0;
  await c.route('https://script.google.com/**', async (q) => { const m = JSON.parse(q.request().postData() || '{}'); let d = { ok: true }, wait = 50; if (m.action === 'mkList') { const [w, good] = lists[Math.min(n++, lists.length - 1)]; wait = w; d = good ? { ok: true, list: [{ id: 'mk_별빛02_1', by: '별빛02', title: '친구 게임', data: G('친구 게임'), at: '2026-01-02', likes: 1 }] } : { ok: false, error: '잠깐 바빠요' }; } if (m.action === 'kvLoad') { wait = draft || 50; d = { ok: true, mine: draft ? { 'maker.draft.별빛01': JSON.stringify({ g: JSON.parse(G('만들던 것')), won: false, id: '' }) } : {} }; } await new Promise((r) => setTimeout(r, wait)); await q.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(d) }).catch(() => {}); });
  await c.addInitScript(() => { localStorage.setItem('entry-playground.config', JSON.stringify({ endpoint: 'https://script.google.com/macros/s/TEST/exec', classCode: 'c1' })); localStorage.setItem('entry-playground.auth', JSON.stringify({ loginId: '별빛01', token: 't', classCode: 'c1' })); });
  await p.goto(ROOT + 'island-maker/'); const t = Date.now(), first = Math.min(...lists.filter((l) => l[1]).map((l) => l[0])); let at = 0; while (Date.now() - t < 9000) { if (await p.locator('.frame', { hasText: '친구 게임' }).count()) { at = Date.now() - t; break; } await p.waitForTimeout(100); }
  const good = at > 0 && at < first + 2500; if (!good) bad++; console.log(good ? '✔' : '✖', what, at ? `${at}ms` : '안 보임', good ? '' : '| 화면: ' + (await p.textContent('.empty').catch(() => '')).slice(0, 40)); await c.close();
}
await Promise.all([run('보통', [[300, 1]], 0), run('만들던 게임이 먼저 옴', [[1500, 1], [1500, 1]], 300), run('첫 답은 왔는데 두 번째 답이 아주 느림', [[1000, 1], [30000, 1]], 400), run('첫 답은 왔는데 두 번째가 실패', [[1000, 1], [1500, 0]], 400), run('처음 한 번 실패', [[400, 0], [400, 1]], 0)]);
await b.close(); if (bad) { console.log(`실패 ${bad}`); process.exit(1); }
