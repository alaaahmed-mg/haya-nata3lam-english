// هيا نتعلم إنجليزي - service worker
// استراتيجية: صفحات التنقل network-first (عشان أي تعديل يبان على reload عادي)،
// وباقي الملفات cache-first مع تعبئة الكاش أول مرة. أوفلاين: نرجع من الكاش.
const CACHE = 'haya-nata3lam-v2';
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
    event.respondWith(
      fetch(req, { cache: 'no-cache' })
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
    );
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
