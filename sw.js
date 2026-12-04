/* Whisker Pop offline support: always try the network first so updates arrive,
   fall back to the saved copy when there is no signal. */
const CACHE='whiskerpop-v1-1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
function save(req,res){if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(CACHE).then(c=>c.put(req,cp)).catch(()=>{})}return res}
function timeout(ms){return new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),ms))}
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin===location.origin){
    e.respondWith(Promise.race([fetch(req,{cache:'no-cache'}),timeout(6000)]).then(r=>save(req,r))
      .catch(()=>caches.match(req,{ignoreSearch:true}).then(m=>m||caches.match('./index.html').then(x=>x||caches.match('./')))));
    return}
  if(/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)){
    e.respondWith(caches.match(req).then(m=>m||fetch(req).then(r=>save(req,r))))}
});
