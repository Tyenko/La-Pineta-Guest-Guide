const CACHE = 'la-pineta-guide-v100';
const url = path => new URL(path, self.registration.scope).href;
const FILES = ['index.html','manifest.webmanifest','app-icon-192.png','app-icon-512.png','favicon.ico?v=88','apple-touch-icon.png?v=88','favicon-32.png','posizione.html','la-pineta-biglietto.png','la-pineta-posizione.png','la-pineta-guida.png','guida-it.html','posizione-it.html','manifest-it.webmanifest','la-pineta-posizione-en.png','la-pineta-guida-en.png','guida-en.html','posizione-en.html','manifest-en.webmanifest','la-pineta-posizione-de.png','la-pineta-guida-de.png','guida-de.html','posizione-de.html','manifest-de.webmanifest','la-pineta-posizione-fr.png','la-pineta-guida-fr.png','guida-fr.html','posizione-fr.html','manifest-fr.webmanifest','la-pineta-posizione-es.png','la-pineta-guida-es.png','guida-es.html','posizione-es.html','manifest-es.webmanifest','la-pineta-posizione-pl.png','la-pineta-guida-pl.png','guida-pl.html','posizione-pl.html','manifest-pl.webmanifest'];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(FILES.map(path => new Request(url(path), {cache:'reload'})));
    // Do not activate until all guide assets have been saved successfully.
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('la-pineta-guide-') && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const target = new URL(request.url);
  const scope = new URL(self.registration.scope);
  if (target.origin !== scope.origin || !target.pathname.startsWith(scope.pathname)) return;
  const canonical = target.pathname === scope.pathname || target.pathname === new URL('index.html',scope).pathname ? url('index.html') :
    target.pathname === new URL('posizione.html',scope).pathname ? url('posizione.html') :
    FILES.find(path=>/^(guida|posizione)-(it|en|de|fr|es|pl)\.html$/.test(path)&&target.pathname===new URL(path,scope).pathname) ? target.origin+target.pathname : null;
  if (request.mode === 'navigate' && canonical) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const response = await fetch(request);
        if (response.ok) return response;
        if (response.status < 500) return response;
      } catch {}
      return (await cache.match(canonical)) || Response.error();
    })());
    return;
  }
  const asset = FILES.find(path => new URL(path,scope).pathname === target.pathname);
  if (!asset || canonical) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    return (await cache.match(url(asset))) || fetch(request);
  })());
});
