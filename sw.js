const CACHE='workout-v1';
const ASSETS=[
  './',
  './index.html',
  './manifest.json'
];

// On install: cache all local assets
self.addEventListener('install',e=>{
  e.waitUntil(
    caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())
  );
});

// On activate: clean old caches
self.addEventListener('activate',e=>{
  e.waitUntil(
    caches.keys().then(keys=>Promise.all(
      keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))
    )).then(()=>self.clients.claim())
  );
});

// Fetch: serve from cache first, fall back to network
self.addEventListener('fetch',e=>{
  // For external resources (fonts, chart.js) — network first, cache fallback
  if(!e.request.url.startsWith(self.location.origin)){
    e.respondWith(
      fetch(e.request).then(res=>{
        const clone=res.clone();
        caches.open(CACHE).then(c=>c.put(e.request,clone));
        return res;
      }).catch(()=>caches.match(e.request))
    );
    return;
  }
  // For local files — cache first, network fallback
  e.respondWith(
    caches.match(e.request).then(cached=>{
      if(cached)return cached;
      return fetch(e.request).then(res=>{
        const clone=res.clone();
        caches.open(CACHE).then(c=>c.put(e.request,clone));
        return res;
      });
    })
  );
});
