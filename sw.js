// 意大利语拆词器：离线缓存。查过或下载过的文件都会保存在手机里。
const CACHE='itwd-v2';
const CORE=['./','index.html','manifest.json','icon-192.png','icon-512.png','icon-180.png','data/morph.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET')return;
  if(u.origin!==location.origin){
    // 字体：有网就用，没网就算了
    e.respondWith(caches.open(CACHE).then(async c=>{const hit=await c.match(e.request);if(hit)return hit;
      try{const r=await fetch(e.request);if(r.ok||r.type==='opaque')c.put(e.request,r.clone());return r}catch(err){return new Response('',{status:504})}}));
    return;
  }
  e.respondWith(caches.open(CACHE).then(async c=>{
    const hit=await c.match(e.request,{ignoreSearch:true});
    if(hit&&!u.pathname.endsWith('/')&&!u.pathname.endsWith('index.html'))return hit;
    try{const r=await fetch(e.request);if(r.ok)c.put(e.request,r.clone());return r}
    catch(err){return hit||c.match('index.html')}
  }));
});
