/* La Pineta V122. Independent standard directory scope. Offline core uses an integrity-verified, complete HTML file. */
const CACHE = 'pineta-guida-core-122-gallery5-save-translations';
const BASE = new URL('./',self.location.href);
const PAGE = new URL('index.html',BASE).href;
const INTEGRITY = "sha256-8JLSWqlwrDogd5bY+GjRiMO03c1rbrkM8G6wBYTnUbo= sha256-wqlO4qAeBHjeUU0DrtL7ct55bdvRGY+nZzPr+wfIRKk=";
const MANAGER_PAGE = new URL("gestori.html",BASE).href;
const MANAGER_INTEGRITY = "sha256-LDLgI55Z1IeCl6wwM7GajHKWzIN1QwwmxSdxOlO6uqM= sha256-aqTUaRiVRuUud+N5flXKbpPrgJ/XCopliqQ+v2jsSRg=";
const GALLERY = new URL('foto-casa.json',BASE).href;
const EXTRA = [
  "gestori.html",
  "foto-casa.json",
  "app-icon-192.png",
  "app-icon-512.png",
  "favicon.ico?v=113",
  "apple-touch-icon.png?v=88",
  "favicon-32.png",
  "manifest-it.webmanifest",
  "guida-it.html",
  "posizione-it.html",
  "la-pineta-guida-it.jpg",
  "la-pineta-posizione-it.jpg",
  "manifest-en.webmanifest",
  "guida-en.html",
  "posizione-en.html",
  "la-pineta-guida-en.jpg",
  "la-pineta-posizione-en.jpg",
  "manifest-de.webmanifest",
  "guida-de.html",
  "posizione-de.html",
  "la-pineta-guida-de.jpg",
  "la-pineta-posizione-de.jpg",
  "manifest-fr.webmanifest",
  "guida-fr.html",
  "posizione-fr.html",
  "la-pineta-guida-fr.jpg",
  "la-pineta-posizione-fr.jpg",
  "manifest-es.webmanifest",
  "guida-es.html",
  "posizione-es.html",
  "la-pineta-guida-es.jpg",
  "la-pineta-posizione-es.jpg",
  "manifest-pl.webmanifest",
  "guida-pl.html",
  "posizione-pl.html",
  "la-pineta-guida-pl.jpg",
  "la-pineta-posizione-pl.jpg"
];
const url = p=>new URL(p,BASE).href;
const allowed=new Map(EXTRA.map(p=>[new URL(p,BASE).pathname,url(p)]));
let coreTask=null,extraTask=null;
function ensurePage(){
 if(coreTask)return coreTask;
 coreTask=(async()=>{
   const saved=await caches.match(PAGE,{cacheName:CACHE});
   if(saved?.ok)return;
   const response=await fetch(new Request(PAGE,{cache:'reload',integrity:INTEGRITY}));
   if(!response.ok||response.status!==200)throw Error('Incomplete guide');
   const c=await caches.open(CACHE);
   await c.put(PAGE,response);
 })().finally(()=>{coreTask=null;});
 return coreTask;
}
async function loadExtra(key){
 const existing=await caches.match(key,{cacheName:CACHE});
 if(existing?.ok)return existing;
 const response=await fetch(new Request(key,key===MANAGER_PAGE?{cache:'reload',integrity:MANAGER_INTEGRITY}:{cache:'default'}));
 if(response.ok){try{const c=await caches.open(CACHE);await c.put(key,response.clone());}catch{}}
 return response;
}
function warmExtras(){
 if(extraTask)return extraTask;
 extraTask=Promise.allSettled(EXTRA.map(p=>loadExtra(url(p)))).finally(()=>{extraTask=null;});
 return extraTask;
}
self.addEventListener('install',event=>event.waitUntil((async()=>{await ensurePage();const manager=await loadExtra(MANAGER_PAGE);if(!manager.ok)throw Error('Incomplete manager page');await self.skipWaiting();})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 // Only clean previous releases in this new permanent scope after the new core is complete.
 try{for(const key of await caches.keys())if(key.startsWith('pineta-guida-core-')&&key!==CACHE)await caches.delete(key);}catch{}
 await self.clients.claim();
})()));
self.addEventListener('message',event=>{
 if(event.data?.type==='PINETA_ENSURE_OFFLINE_GUIDA')event.waitUntil((async()=>{await ensurePage();await warmExtras();})().catch(()=>{}));
});
const fallbackText={
 it:['Guida non ancora disponibile offline','Connettiti a Internet e riapri la guida per salvare tutti i contenuti.','Riprova'],
 en:['Guide not yet available offline','Connect to the Internet and reopen the guide to save its contents.','Retry'],
 de:['Guide noch nicht offline verfügbar','Mit dem Internet verbinden und den Guide erneut öffnen.','Erneut versuchen'],
 fr:['Guide pas encore disponible hors ligne','Connectez-vous à Internet et rouvrez le guide.','Réessayer'],
 es:['Guía todavía no disponible sin conexión','Conéctate a Internet y vuelve a abrir la guía.','Reintentar'],
 pl:['Przewodnik nie jest jeszcze dostępny offline','Połącz się z Internetem i ponownie otwórz przewodnik.','Spróbuj ponownie']
};
function fallback(target){
 const lang=target.searchParams.get('appLang')||target.searchParams.get('lang')||'it';
 const code=Object.hasOwn(fallbackText,lang)?lang:'it';
 const t=fallbackText[code];
 return new Response('<!doctype html><html lang="'+code+'"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>La Pineta</title><style>body{font-family:system-ui,sans-serif;background:#fcfaf6;color:#12283d;text-align:center;padding:15vh 24px}h1{font-size:26px}a{display:inline-block;background:#315c43;color:white;padding:13px 22px;border-radius:8px;text-decoration:none}</style><h1>La Pineta</h1><h2>'+t[0]+'</h2><p>'+t[1]+'</p><a href="'+BASE.href+'?appLang='+code+'">'+t[2]+'</a></html>',{status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
}
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET')return;
 const target=new URL(request.url);
 if(target.origin!==BASE.origin || !target.pathname.startsWith(BASE.pathname))return;
 if(request.mode==='navigate'&&(target.pathname===BASE.pathname||target.pathname===new URL(PAGE).pathname)){
   event.respondWith((async()=>{
      try{const saved=await caches.match(PAGE,{cacheName:CACHE});if(saved?.ok)return saved;}catch{}
      // If storage was cleared after installing, rebuild it without losing a successful online navigation.
      try{await ensurePage();const saved=await caches.match(PAGE,{cacheName:CACHE});if(saved?.ok)return saved;}catch{}
      // Storage errors must not block an online start.
      try{const r=await fetch(new Request(PAGE,{cache:'no-store',integrity:INTEGRITY}));if(r.ok)return r;}catch{}
      return fallback(target);
   })());
   return;
 }
 if(target.pathname===new URL(GALLERY).pathname){event.respondWith((async()=>{const c=new AbortController(),timer=setTimeout(()=>c.abort(),12000);try{const r=await fetch(new Request(GALLERY,{cache:'no-store',signal:c.signal}));if(r.ok){try{const c=await caches.open(CACHE);await c.put(GALLERY,r.clone());}catch{}return r;}}catch{}finally{clearTimeout(timer);}return (await caches.match(GALLERY,{cacheName:CACHE}))||Response.error();})());return;}
 const key=allowed.get(target.pathname);
 if(key)event.respondWith((async()=>{try{return await loadExtra(key);}catch{return Response.error();}})());
});
