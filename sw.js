// 每次改動程式都要更新這個版本號，手機才會抓新版
const V = 'bus-1.23.0';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'vendor/leaflet.js', 'vendor/leaflet.css',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
oninstall = e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))));
// 同網域還有別的 App（稜線），只清自己的舊快取
onactivate = e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('bus-') && k !== V).map(k => caches.delete(k))))
  .then(() => clients.claim()));
onmessage = e => { if (e.data === 'update') skipWaiting(); };
onfetch = e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('.apk')) return;
  e.respondWith(caches.open(V).then(async c =>
    await c.match(e.request, { ignoreSearch: true }) ||
    (e.request.mode === 'navigate' && await c.match('index.html')) || fetch(e.request)));
};
