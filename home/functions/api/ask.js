// POST /api/ask — 문의 받기. 다른 사이트에서 보낸 것, 너무 긴 것, 로봇이 쓴 것은 받지 않아요
import { hub, json } from '../_hub.js';
export async function onRequestPost({ request, env }) {
  const from = request.headers.get('origin'); if (!from || new URL(from).host !== new URL(request.url).host) return json({ ok: false }, 403);
  const raw = await request.text(); if (raw.length > 6000) return json({ ok: false, error: '글이 너무 길어요. 조금 줄여 주세요.' }, 413);
  let p; try { p = JSON.parse(raw); } catch { return json({ ok: false }, 400); }
  if (!p || typeof p !== 'object') return json({ ok: false }, 400);
  if (p.hp) return json({ ok: true });
  const s = (v, n) => String(v == null ? '' : v).trim().slice(0, n);
  try { const d = await hub(env, { action: 'askSend', who: s(p.who, 20), app: s(p.app, 40), text: s(p.text, 800), mail: s(p.mail, 100) }); return json(d.ok ? { ok: true } : { ok: false, error: s(d.error, 100) }); } catch { return json({ ok: false }, 502); }
}
