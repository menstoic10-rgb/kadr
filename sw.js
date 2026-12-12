const cacheName='kadr-v7-'+self.registration.scope
const assets=['./','index.html','style.css','app.js','extras.js','posters.js','engine.js','catalog-150.js','manrope.ttf','manifest.webmanifest','icon192.png','icon512.png',...Array.from({length:150},(_,i)=>'img/'+i+'.webp'),...Array.from({length:6},(_,i)=>'img/'+i+'b.webp')]
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(assets.map(path=>new Request(path,{cache:"reload"})))).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('kadr-')&&k.endsWith('-'+self.registration.scope)&&k!==cacheName)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))
 e.respondWith(caches.open(cacheName).then(async c=>(await c.match(e.request,{ignoreSearch:true}))||fetch(e.request)))
})
