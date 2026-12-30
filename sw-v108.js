/* La Pineta V108 — independent installable guide; scope is exactly prova-parallax-v108.html. */
const CACHE = "pineta-v108-offline-1";
const PAGE = new URL('./prova-parallax-v108.html', self.location.href).href;
const FILES = [
  "prova-parallax-v108.html",
  "app-icon-192.png",
  "app-icon-512.png",
  "favicon.ico?v=88",
  "apple-touch-icon.png?v=88",
  "favicon-32.png",
  "manifest-it-v108.webmanifest",
  "guida-it-v108.html",
  "posizione-it-v108.html",
  "la-pineta-guida-it-v108.jpg",
  "la-pineta-posizione-it-v108.jpg",
  "manifest-en-v108.webmanifest",
  "guida-en-v108.html",
  "posizione-en-v108.html",
  "la-pineta-guida-en-v108.jpg",
  "la-pineta-posizione-en-v108.jpg",
  "manifest-de-v108.webmanifest",
  "guida-de-v108.html",
  "posizione-de-v108.html",
  "la-pineta-guida-de-v108.jpg",
  "la-pineta-posizione-de-v108.jpg",
  "manifest-fr-v108.webmanifest",
  "guida-fr-v108.html",
  "posizione-fr-v108.html",
  "la-pineta-guida-fr-v108.jpg",
  "la-pineta-posizione-fr-v108.jpg",
  "manifest-es-v108.webmanifest",
  "guida-es-v108.html",
  "posizione-es-v108.html",
  "la-pineta-guida-es-v108.jpg",
  "la-pineta-posizione-es-v108.jpg",
  "manifest-pl-v108.webmanifest",
  "guida-pl-v108.html",
  "posizione-pl-v108.html",
  "la-pineta-guida-pl-v108.jpg",
  "la-pineta-posizione-pl-v108.jpg"
];
const url = p => new URL(p, PAGE).href;
const allowed = new Map(FILES.map(p => [new URL(p,PAGE).pathname,url(p)]));
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(FILES.map(p=>new Request(url(p),{cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if(request.method!=='GET')return;
  const target=new URL(request.url);
  if(target.origin!==self.location.origin)return;
  const pagePath=new URL(PAGE).pathname;
  if(request.mode==='navigate'){
    if(target.pathname!==pagePath)return;
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE);
      try{
        const response=await fetch(request);
        if(response.ok){await cache.put(PAGE,response.clone());return response;}
        if(response.status<500)return response;
      }catch{}
      return (await cache.match(PAGE))||Response.error();
    })());
    return;
  }
  const key=allowed.get(target.pathname);
  if(!key)return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    return (await cache.match(key))||fetch(request);
  })());
});
