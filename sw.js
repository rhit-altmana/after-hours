// Cache only this game's public, versioned shell. Room signaling and recordings stay outside it.
const release='phone-03',prefix='after-hours-shell-',bucket=prefix+release
const files=['./index.html','./manifest.webmanifest','./apple-touch-icon.png','./icon-192.png','./icon-512.png','./icon-mask.png',
 ...['three.min','portrait','players','score','peer.min','game','lan','mobile'].map(n=>'./'+n+'.js?v='+release),
 './mobile.css?v='+release]
const shell=new Set(files.map(f=>new URL(f,self.registration.scope).href))
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(bucket)
 await cache.addAll(files.map(f=>new Request(new URL(f,self.registration.scope),{cache:'reload'})))
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==bucket)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const r=e.request
 if(r.method!=='GET')return
 const url=new URL(r.url),scope=new URL(self.registration.scope)
 if(url.origin!==scope.origin)return
 const page=r.mode==='navigate'&&[scope.pathname,scope.pathname+'index.html'].includes(url.pathname)
 if(!page&&!shell.has(url.href))return
 e.respondWith((async()=>{
  const cache=await caches.open(bucket)
  if(page){
   try{const live=await fetch(r,{cache:'no-cache'});if(live.ok)return live}catch{}
  }
  return (await cache.match(page?new URL('index.html',scope).href:r))||fetch(r)
 })())
})
