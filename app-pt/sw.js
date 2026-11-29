const CACHE='escapularios-pt-v2-bonus6';
const SHELL=['./','index.html','css/app.css','css/bonus.css','js/config.js','js/estado.js','js/telas.js','js/bonus.js','js/app.js','data/modelos.json','data/guirlandas.json','data/lacos.json','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('message',e=>{
 if(e.data?.type!=='bonus-cover'||!e.ports[0])return;
 if(!/^img\/bonus-0[1-6]\.webp$/.test(e.data.src)){e.ports[0].postMessage(false);return;}
 const src=new URL(e.data.src,self.location.href).href;
 e.waitUntil(fetch(src,{method:'HEAD'}).then(r=>e.ports[0].postMessage(r.ok&&!!r.headers.get('content-type')?.startsWith('image/'))).catch(()=>e.ports[0].postMessage(false)));
});
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('escapularios-pt-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);
 if(e.request.method!=='GET'||url.origin!==location.origin||!url.pathname.startsWith(new URL('./',location.href).pathname)||url.pathname.includes('/.netlify/'))return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));}return r;}).catch(()=>caches.match(e.request).then(r=>r||(e.request.mode==='navigate'?caches.match('index.html'):Response.error()))));
});
