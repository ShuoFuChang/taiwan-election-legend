// 台灣凍蒜風雲誌 離線快取：改版時把 VER 加一
const VER='dongsuan-v10';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VER).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VER).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin===location.origin){
    // 遊戲本體：先試網路拿最新版，失敗（離線）就用快取
    e.respondWith(fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(VER).then(ca=>ca.put(r,c))}return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('./index.html'))));
  }else if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    // 字型：有快取就用，沒有就上網抓並存起來；離線抓不到就用系統字型
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const c=res.clone();caches.open(VER).then(ca=>ca.put(r,c));return res})).catch(()=>new Response('',{status:503})));
  }
});
