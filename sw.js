const root=self.registration.scope
const prefix='spy-mouse:'+root
const cacheName=prefix+'1.7.0'
const home=new URL('index.html',root).href
const files=['index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'].map(p=>new URL(p,root).href)
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(cacheName)
 await c.addAll(files.map(url=>new Request(url,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return
 const u=new URL(e.request.url)
 u.search='';u.hash=''
 const key=u.href===root?home:u.href
 if(!files.includes(key))return
 e.respondWith((async()=>{
  const c=await caches.open(cacheName)
  const hit=await c.match(key)
  if(hit)return hit
  const res=await fetch(key)
  if(res.ok)await c.put(key,res.clone()).catch(()=>{})
  return res
 })())
})
