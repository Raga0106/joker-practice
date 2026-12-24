/* 先連網拿最新版，連不到才用快取，所以更新後不會卡在舊版 */
const C='joker-20261224c',F=['./','data.js?v=20261224c','engine.js?v=20261224c','career.js?v=20261224c','backup.js?v=20261224c','extras.js?v=20261224c','ui.js?v=20261224c','style.css?v=20261224c','manifest.webmanifest','icon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C&&x.startsWith('joker-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!='GET')return;e.respondWith(fetch(e.request).then(r=>{if(r.ok||r.type=='opaque'){const q=r.clone();caches.open(C).then(c=>c.put(e.request,q))}return r}).catch(async()=>await caches.match(e.request)||caches.match(e.request,{ignoreSearch:true})))});
