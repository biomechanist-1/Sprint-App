const V='bme-6fbe2333e2',F=["./", "index.html", "app.css", "data.js", "es.js", "es2.js", "engine.js", "app.js", "icon-180.png", "icon-192.png", "icon-512.png", "manifest.webmanifest"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('bme-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url);if(u.origin!==location.origin)return;
 e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(n=>{if(n.ok)c.put(e.request,n.clone());return n}))).catch(()=>caches.match(new URL('index.html',self.registration.scope).href)))});
// the first sprint app clears every saved copy at this address when it installs: fill this one again if that happened
self.addEventListener('message',e=>{if(e.data!=='fill')return;e.waitUntil(caches.open(V).then(async c=>{const h=new Set((await c.keys()).map(r=>r.url));for(const u of F)if(!h.has(new URL(u,location.href).href))try{await c.add(new Request(u,{cache:'reload'}))}catch(x){}}))});
