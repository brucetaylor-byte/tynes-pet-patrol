const CACHE = 'tynes-pet-patrol-v4';
const FILES = [
  './', './index.html', './styles.css', './app.js', './model.js', './manifest.webmanifest',
  './assets/icon.svg', './assets/icon-192.png', './assets/icon-512.png', './assets/icon-maskable.png',
  './assets/monte.jpg', './assets/malcolm.jpg', './assets/muji.jpg',
  './assets/monte-bowl.jpg', './assets/malcolm-bowl.jpg', './assets/muji-bowl.jpg',
  './assets/dog-food.jpg', './assets/churus.jpg', './assets/eating-table.jpg', './assets/instructions.jpg'
];
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES.map(path => new Request(new URL(path, self.registration.scope), { cache: 'reload' }))))));
self.addEventListener('activate', event => event.waitUntil((async()=>{
  for (const key of await caches.keys()) if(key.startsWith('tynes-pet-patrol-') && key !== CACHE) await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('message', event => { if(event.data?.type === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('fetch', event => {
  const request = event.request;
  if(request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith((async()=>{
    const cache = await caches.open(CACHE);
    const cached = await cache.match(request, {ignoreSearch: true});
    if(cached) return cached;
    try { return await fetch(request); }
    catch { if(request.mode === 'navigate' && new URL(request.url).pathname.startsWith(new URL(self.registration.scope).pathname)) return (await cache.match('./index.html')) || Response.error(); return Response.error(); }
  })());
});
