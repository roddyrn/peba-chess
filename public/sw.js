const CACHE='peba-0.5.13',root=new URL('./',self.location.href);
const local=p=>new URL(p,root);
const fresh=req=>fetch(req,{cache:'no-store'});
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);const [response,release]=await Promise.all([fresh(root),fresh(local('release.json'))]);if(!response.ok||!release.ok)throw Error('Release unavailable');const meta=await release.json();if('peba-'+meta.version!==CACHE)throw Error('Release mismatch');await c.put(root,response);await c.addAll([...meta.assets.map(local),local('icon.svg'),local('manifest.webmanifest'),local('models/chess_set.gltf'),local('models/chess_set.bin')]);await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const req=e.request,u=new URL(req.url);if(req.method!=='GET'||u.origin!==root.origin||!u.pathname.startsWith(root.pathname))return;
if(u.pathname===local('release.json').pathname||u.pathname===local('sw.js').pathname){e.respondWith(fresh(req));return}
if(req.mode==='navigate'){e.respondWith((async()=>{const key=new URL(u);key.search='';key.hash='';try{const res=await fresh(req);if(res.ok){const c=await caches.open(CACHE);await c.put(key,res.clone())}return res}catch{return (await caches.match(key,{cacheName:CACHE}))||new Response('Sem conexão. Página indisponível offline.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})}})());return}
if(u.pathname.startsWith(local('models/royal-battle/').pathname)&&u.pathname.endsWith('.glb')){e.respondWith((async()=>{const c=await caches.open(CACHE);const cached=await c.match(req);if(cached)return cached;const res=await fetch(req);if(res.ok)try{await c.put(req,res.clone())}catch{}return res})());return}
if(u.pathname.startsWith(local('assets/').pathname)){e.respondWith((async()=>{const cached=await caches.match(req);if(cached)return cached;const res=await fetch(req);if(res.ok){const c=await caches.open(CACHE);await c.put(req,res.clone())}return res})());return}
e.respondWith((async()=>{try{const res=await fresh(req);if(res.ok){const c=await caches.open(CACHE);await c.put(req,res.clone())}return res}catch{return (await caches.match(req,{cacheName:CACHE}))||Response.error()}})());
});
