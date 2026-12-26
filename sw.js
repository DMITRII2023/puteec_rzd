// ============================================================
// Путеец — service worker: офлайн-режим (стратегия Network-First)
// Версия кеша: putees-v12
// ============================================================
const CACHE = 'putees-v13';
const ASSETS = [
  './', './index.html', './safety.html', './editor.html', './doc-viewer.html',
  './style.css', './data.js', './app.js', './safety.js', './pwa.js',
  './manifest.json',
  './icon-192.png', './icon-512.png',
  './icon-maskable-192.png', './icon-maskable-512.png',
  './apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {

  // внутри self.addEventListener('fetch', ...) — первым делом:
  if (e.request.url.includes('mc.yandex.ru')) return;
  if (e.request.method !== 'GET') return;

  e.respondWith(
    fetch(e.request)
      .then(resp => {
        if (resp && resp.ok) {
          const copy = resp.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return resp;
      })
      .catch(() => {
        return caches.match(e.request).then(hit => {
          if (hit) return hit;
          if (e.request.mode === 'navigate') {
            return caches.match('./index.html');
          }
          return undefined;
        });
      })
  );
});