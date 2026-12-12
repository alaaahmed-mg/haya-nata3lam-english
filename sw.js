// هيا نتعلم إنجليزي - service worker
// صفحات التنقل: الشبكة الأول (بكاش متجاوَز) والكاش بديل لما مفيش نت.
// باقي الملفات: الكاش الأول مع تعبئة الكاش أول مرة.
const CACHE = 'haya-nata3lam-v3';
const ASSETS = ['./', './index.html', './manifest.json', './4-icon-192.png', './5-icon-512.png'];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  // صفحات التنقل: الشبكة الأول، والكاش بديل لما مفيش نت
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const res = await fetch(req.url, { cache: 'reload', credentials: 'same-origin' });
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      } catch (err) {
        const hit = await caches.match(req);
        if (hit) return hit;
        const shell = await caches.match('./index.html');
        return shell || Response.error();
      }
    })());
    return;
  }

  // باقي الملفات: الكاش الأول، ولو مش موجود نجيبه من الشبكة ونحفظه
  event.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      });
    })
  );
});
