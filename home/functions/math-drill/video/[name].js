// 영상 나눠 받기: 아이폰·아이패드는 영상을 조각(Range)으로 달라고 해요. 조각을 못 주면 재생이 안 돼서 여기서 잘라 줘요
export async function onRequestGet({ request, env, next }) {
  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('range') || ''); if (!range || (!range[1] && !range[2])) return tell(await next());
  const h = new Headers(request.headers); h.delete('range');
  const all = await env.ASSETS.fetch(new Request(request.url, { headers: h })); if (all.status !== 200) return all;
  const buf = await all.arrayBuffer(), size = buf.byteLength; let a = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2])), b = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
  const out = new Headers(all.headers); out.set('accept-ranges', 'bytes'); out.delete('content-length');
  if (a >= size || a > b) { out.set('content-range', `bytes */${size}`); return new Response(null, { status: 416, headers: out }); }
  out.set('content-range', `bytes ${a}-${b}/${size}`); return new Response(buf.slice(a, b + 1), { status: 206, headers: out });
}
function tell(r) { const o = new Response(r.body, r); if (r.status === 200) o.headers.set('accept-ranges', 'bytes'); return o; }
