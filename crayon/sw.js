// Works offline. Uses only its own cache and only this folder, so the Sprint App is untouched.
// Change the number whenever the app changes: every phone then moves to the new version.
const C='crayon-11',F=['./','index.html','pages.js?v=11','scenes.js?v=11','voice.js?v=11','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('crayon-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
 const saved=()=>caches.open(C).then(c=>c.match(e.request,{ignoreSearch:true}));
 if(e.request.mode!=='navigate')return e.respondWith(caches.open(C).then(c=>c.match(e.request)).then(r=>r||fetch(e.request.url,{cache:'no-cache'}).catch(saved)));
 // the page itself: always ask for the newest, and use the saved one if there is no internet
 e.respondWith(Promise.race([fetch(e.request.url,{cache:'no-store'}),new Promise((_,no)=>setTimeout(no,5000))]).then(r=>r.ok?r:saved()).catch(saved))});
