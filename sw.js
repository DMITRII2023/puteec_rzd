// ============================================================
// Путеец — service worker: офлайн-режим
// При каждом обновлении файлов приложения меняй номер версии
// в названии кеша (например, putees-v6 -> putees-v7) — кеш перезапишется.
// ============================================================
const CACHE = 'putees-v7';
const ASSETS = [
  './', './index.html', './safety.html',
  './style.css', './data.js', './app.js', './safety.js',
  './icon-192.png', './icon-512.png'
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
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(hit => hit || fetch(e.request).then(resp => {
      if (resp && resp.ok) {
        const copy = resp.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return resp;
    }).catch(() => {
      if (e.request.mode === 'navigate') return caches.match('./index.html');
      return undefined;
    }))
  );
});
