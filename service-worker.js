'use strict';

const prefix = 'daily-usage-app:' + self.registration.scope + ':';
const name = prefix + 'f9e073a467a056ab';
const shell = ['./index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(name).then(cache => cache.addAll(shell)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(prefix) && key !== name).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return;
  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request).catch(() => caches.open(name).then(cache => cache.match('./index.html'))));
    return;
  }
  if (shell.some(path => new URL(path, self.registration.scope).href === url.href)) {
    event.respondWith(caches.open(name).then(cache => cache.match(event.request)).then(saved => saved || fetch(event.request)));
  }
});
