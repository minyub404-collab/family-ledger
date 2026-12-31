/* 우리집 가계부 v2 — 오프라인 캐시 Service Worker
 * 전략: 같은 origin GET 요청은 network-first(온라인이면 항상 최신 응답 + 캐시 갱신),
 *       네트워크 실패 시 캐시 폴백. 내비게이션 실패 시 ./index.html 폴백.
 * Firebase / Gemini API 요청은 다른 origin이라 이 파일이 건드리지 않습니다.
 */
const CACHE_NAME = 'family-ledger-v5';
const PRECACHE_URLS = [
  './',
  './index.html',
  './config.js',
  './core.js',
  './app.js',
  './manifest.json',
  './icon-180.png',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

function fromCache(request) {
  return caches.match(request).then((cached) => {
    if (cached) return cached;
    if (request.mode === 'navigate') {
      return caches.match('./index.html').then((fallback) => fallback || caches.match('./'));
    }
    return undefined;
  });
}

function networkFirst(request) {
  const fetchPromise = request.mode === 'navigate'
    ? fetch(request)
    : fetch(request, { cache: 'no-cache' });

  return fetchPromise
    .then((response) => {
      if (response && response.ok && response.type === 'basic') {
        const copy = response.clone();
        caches.open(CACHE_NAME)
          .then((cache) => cache.put(request, copy))
          .catch(() => {});
        return response;
      }
      return fromCache(request).then((cached) => cached || response);
    })
    .catch(() => fromCache(request).then((cached) => {
      if (cached) return cached;
      return new Response('오프라인 상태이며 캐시된 내용이 없습니다.', {
        status: 503,
        statusText: 'Offline',
        headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    }));
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  let url;
  try { url = new URL(request.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;
  event.respondWith(networkFirst(request));
});
