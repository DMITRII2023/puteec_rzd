// ============================================================
// Путеец — service worker: офлайн-режим (стратегия Network-First)
//
// Логика:
//   1. При наличии сети — запрос идёт в сеть, ответ кэшируется.
//      Пользователь всегда получает свежие файлы.
//   2. Без сети — берётся из кэша.
//   3. Навигационные запросы без сети — fallback на index.html.
//
// Версию кеша менять вручную НЕ нужно: Network-First сам подтягивает
// обновления. Версия используется только для очистки старых кешей
// при активации нового service worker'а.
// ============================================================
const CACHE = 'putees-v11';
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
  if (e.request.method !== 'GET') return;

  // Network-First: сначала сеть, потом кэш
  e.respondWith(
    fetch(e.request)
      .then(resp => {
        // Успешный ответ — обновляем кэш и возвращаем свежие данные
        if (resp && resp.ok) {
          const copy = resp.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return resp;
      })
      .catch(() => {
        // Сеть недоступна — берём из кэша
        return caches.match(e.request).then(hit => {
          if (hit) return hit;
          // Для навигационных запросов — fallback на index.html
          if (e.request.mode === 'navigate') {
            return caches.match('./index.html');
          }
          return undefined;
        });
      })
  );
});