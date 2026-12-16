/* Edge service worker (sedan v3.12): appen startar direkt från cachen, även utan nät.
   Ny version hämtas i bakgrunden och används vid nästa start (sidan får ett meddelande och kan ladda om).
   V följer appens version (APP_V i index.html). */
const V='3.13.2',C='edge-'+V,PAGE='index.html',FILES=['./',PAGE,'manifest.webmanifest','icon-180.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
async function refresh(){
  try{const c=await caches.open(C),old=await c.match(PAGE),res=await fetch(PAGE,{cache:'no-store'});
    if(!res.ok)return;const txt=await res.clone().text(),prev=old?await old.text():'';
    await c.put(PAGE,res);
    if(prev&&txt!==prev)(await self.clients.matchAll()).forEach(cl=>cl.postMessage('edge-updated'));
  }catch(e){}
}
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  if(r.mode==='navigate'){
    e.respondWith(caches.match(PAGE).then(m=>m||fetch(r)));
    e.waitUntil(refresh());
    return;
  }
  e.respondWith(caches.match(r).then(m=>m||fetch(r)));
});
