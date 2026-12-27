// 영상 파일은 유튜브로만 보여요. 예전에 올렸던 파일이 Cloudflare 에 남아 있어도(최대 7일) 여기서 닫아요. 표지 그림만 통과해요
export const onRequest = ({ params, next }) => (/\.jpg$/.test(params.name) ? next() : new Response('없는 주소예요', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } }));
