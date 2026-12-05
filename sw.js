const CACHE = 'atlas-planner-v2.1';
const ASSETS = [
  './', './index.html', './manifest.webmanifest', './icon.svg',
  './icon-192.png', './icon-512.png', './icon-maskable-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cached = await caches.match(event.request);
    if (cached) return cached;
    try {
      const response = await fetch(event.request);
      if (response && response.ok) {
        const copy = response.clone();
        const cache = await caches.open(CACHE);
        cache.put(event.request, copy);
      }
      return response;
    } catch (error) {
      return (await caches.match('./index.html')) || Response.error();
    }
  })());
});

// The push event is ready for a future push service (VAPID + backend required).
self.addEventListener('push', event => {
  let payload = { title: 'ATLAS', body: 'Você tem uma atualização.' };
  try { if (event.data) payload = { ...payload, ...event.data.json() }; } catch (_) {}
  event.waitUntil(self.registration.showNotification(payload.title || 'ATLAS', {
    body: payload.body || 'Você tem uma atualização.',
    icon: './icon-192.png',
    badge: './icon-192.png',
    tag: payload.tag || 'atlas-update',
    data: { url: payload.url || './index.html' }
  }));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || './index.html', self.location.origin).href;
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of windows) {
      if ('focus' in client) { await client.focus(); if ('navigate' in client) await client.navigate(target); return; }
    }
    if (self.clients.openWindow) await self.clients.openWindow(target);
  })());
});

// Periodic Background Sync is optional and browser-controlled. This only asks open clients to refresh local UI.
self.addEventListener('periodicsync', event => {
  if (event.tag === 'atlas-refresh') {
    event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clients => {
      clients.forEach(client => client.postMessage({ type: 'ATLAS_REFRESH' }));
    }));
  }
});


// Retry refreshing the application shell after connectivity returns.
// User records remain local in this version; this is not cloud-data synchronization.
self.addEventListener('sync', event => {
  if (event.tag === 'atlas-shell-refresh') {
    event.waitUntil((async () => {
      const cache = await caches.open(CACHE);
      for (const resource of ['./', './index.html', './manifest.webmanifest']) {
        try {
          const response = await fetch(resource, { cache: 'no-store' });
          if (response && response.ok) await cache.put(resource, response);
        } catch (_) {
          // Keep the last valid cached copy if the connection is still unavailable.
        }
      }
    })());
  }
});
