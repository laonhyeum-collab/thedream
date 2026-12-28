// 인터넷이 없어도 열리도록 앱 파일만 기기에 담아 둬요. 가계부 기록은 여기를 지나가지 않아요.
const VERSION = 'handal-ledger-v2';
const FILES = ['./', './index.html', './font.woff2', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
// 같은 주소에 다른 앱의 보관함도 있으니 이 앱 것만 지워요
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('handal-ledger-') && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// 화면은 새 것을 먼저 받고(2.5초 안에 안 오면 담아 둔 것), 글꼴과 그림은 담아 둔 것을 먼저 써요
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(VERSION), hit = await c.match(req, { ignoreSearch: true });
    if (hit && req.mode !== 'navigate') return hit;
    const net = fetch(req, { cache: 'no-cache' }).then(async (r) => { if (r.ok) await c.put(req, r.clone()); return r; });
    if (!hit) return net;
    e.waitUntil(net.catch(() => { }));
    return Promise.race([net.catch(() => hit), new Promise((ok) => setTimeout(ok, 2500, hit))]);
  })());
});
