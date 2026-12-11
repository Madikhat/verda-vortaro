/* Офлайн-режим: файлы приложения кешируются; при наличии сети берётся свежая версия */
const CACHE = 'verda-vortaro-v2';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css', 'js/core.js', 'js/ex.js', 'js/views.js', 'js/app.js',
  'data/vocab1.js', 'data/vocab2.js', 'data/vocab3.js', 'data/vocab4.js', 'data/vocab5.js', 'data/grammar.js', 'data/affixes.js',
  'data/lessons1.js', 'data/lessons2.js', 'data/lessons3.js', 'data/lessons4.js', 'data/lessons5.js', 'data/lessons6.js', 'data/reading.js', 'data/dialogs.js',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match('index.html'))));
});
