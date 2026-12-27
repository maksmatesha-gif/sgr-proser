// При каждом обновлении сайта меняйте номер версии
const V='prosert-v3';
const CORE=["./", "offline.html", "style.css", "trust-card.css", "script.js", "js/trust-card.js", "js/hero3d.js", "img/logo-120.png", "img/icon-192.png", "prices.html", "sertifikaciya.html", "contacts.html", "sgr.html", "guide.html", "politika-konfidencialnosti.html", "nsps.html", "deklaracii.html", "tech-docs.html"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.allSettled(CORE.map(u=>c.add(new Request(u,{cache:'reload'}))))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
// Сначала сеть (цены и тексты всегда свежие), без интернета — из кэша
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  const own=u.origin===location.origin, font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(r.method!=='GET'||!(own||font))return;
  e.respondWith(fetch(r,own?{cache:'no-cache'}:{}).then(res=>{
    if(res.ok){const copy=res.clone();e.waitUntil(caches.open(V).then(c=>c.put(r,copy)))}
    return res;
  }).catch(async()=>(await caches.match(r,{ignoreSearch:own}))||(r.mode==='navigate'?caches.match('offline.html'):Response.error())));
});
