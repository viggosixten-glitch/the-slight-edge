/* Edge service worker: appen startar även utan nät.
   Sidan hämtas från nätet först (så att nya versioner kommer direkt) och sparas i cachen.
   Svarar inte nätet inom 3 s, eller saknas nät, visas den sparade versionen. */
const C='edge-v1',PAGE='index.html';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./',PAGE,'manifest.webmanifest','icon-180.png'])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  if(r.mode==='navigate'){
    const net=fetch(r).then(res=>{if(res.ok){const cp=res.clone();e.waitUntil(caches.open(C).then(c=>c.put(PAGE,cp)))}return res});
    e.respondWith(new Promise(done=>{
      let over=false;const fall=()=>caches.match(PAGE).then(m=>{if(m&&!over){over=true;done(m)}return m});
      const t=setTimeout(fall,3000);
      net.then(res=>{clearTimeout(t);if(!over){over=true;done(res)}}).catch(()=>{clearTimeout(t);fall().then(m=>{if(!m&&!over){over=true;done(Response.error())}})});
    }));
    return;
  }
  e.respondWith(caches.match(r).then(m=>m||fetch(r)));
});
