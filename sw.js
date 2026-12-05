const CACHE = 'atlas-planner-v3.0';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(APP_SHELL);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => key.startsWith('atlas-planner-') && key !== CACHE)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

async function refreshAppShell() {
  const cache = await caches.open(CACHE);
  for (const path of APP_SHELL) {
    const url = new URL(path, self.registration.scope);
    const response = await fetch(url.href, { cache: 'no-store' });
    if (response && response.ok) await cache.put(url.href, response.clone());
  }
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response && response.ok) {
          const cache = await caches.open(CACHE);
          await cache.put(new URL('./index.html', self.registration.scope).href, response.clone());
        }
        return response;
      } catch (_) {
        return (await caches.match(new URL('./index.html', self.registration.scope).href))
          || (await caches.match(new URL('./', self.registration.scope).href))
          || Response.error();
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cached = await caches.match(request);
    const update = fetch(request).then(async response => {
      if (response && response.ok) {
        const cache = await caches.open(CACHE);
        await cache.put(request, response.clone());
      }
      return response;
    });
    if (cached) {
      event.waitUntil(update.catch(() => {}));
      return cached;
    }
    try { return await update; } catch (_) { return Response.error(); }
  })());
});

// Atualização do shell quando a conexão retorna. Não sincroniza dados pessoais.
self.addEventListener('sync', event => {
  if (event.tag === 'atlas-refresh-shell') event.waitUntil(refreshAppShell());
});
self.addEventListener('periodicsync', event => {
  if (event.tag === 'atlas-periodic-refresh') event.waitUntil(refreshAppShell());
});

self.addEventListener('push', event => {
  let payload = { title: 'ATLAS', body: 'Você tem uma atualização.' };
  try { if (event.data) payload = { ...payload, ...event.data.json() }; } catch (_) {}
  event.waitUntil(self.registration.showNotification(payload.title || 'ATLAS', {
    body: payload.body || 'Você tem uma atualização.',
    icon: './icon-192.png', badge: './icon-192.png',
    tag: payload.tag || 'atlas-update',
    data: { url: payload.url || './index.html' }
  }));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || './index.html', self.registration.scope).href;
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of windows) {
      if ('focus' in client) { await client.focus(); if ('navigate' in client) await client.navigate(target); return; }
    }
    if (self.clients.openWindow) await self.clients.openWindow(target);
  })());
});
