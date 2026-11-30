const V='purku-v2';
const SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png',
 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css','https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'];
const TILES='purku-tiles-v2',MAXT=1500;
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==V&&n!==TILES).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
const trim=async()=>{const c=await caches.open(TILES),k=await c.keys();for(let i=0;i<k.length-MAXT;i++)await c.delete(k[i])};
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET')return;
  // data ja sivu: verkko ensin, välimuisti varalla
  if(u.origin===location.origin&&(u.pathname.endsWith('data.json')||u.pathname.endsWith('/')||u.pathname.endsWith('index.html'))){
    e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(V).then(c=>c.put(u.pathname.endsWith('data.json')?'data.json':e.request,cp));return r})
      .catch(()=>caches.match(u.pathname.endsWith('data.json')?'data.json':e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))));return}
  // karttalaatat: välimuisti ensin, tallennetaan selatut
  if(/tile\.openstreetmap\.org|arcgisonline\.com/.test(u.host)){
    e.respondWith(caches.open(TILES).then(c=>c.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{if(r.ok||r.type==='opaque'){c.put(e.request,r.clone());trim()}return r}))));return}
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));
});
