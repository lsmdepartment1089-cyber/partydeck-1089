const key='partydeck-shell-4.1.0'
const paths=['/','/remote/','/deck.css','/host.css','/client.js','/deck.js','/host.js','/sync.js','/cover.svg','/host.webmanifest','/host192.png','/host512.png',...Array.from({length:8},(_,i)=>'/'+i+'.mp3')]
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(paths)))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('partydeck-shell-')&&k!==key).map(k=>caches.delete(k)))))
self.onfetch=e=>{
 const u=new URL(e.request.url)
 if(u.origin!==location.origin||!paths.includes(u.pathname)||e.request.method!=='GET')return
 e.respondWith((async()=>{
 const c=await caches.open(key)
 try{
 const r=await fetch(e.request)
 if(r.status===200&&!r.redirected)await c.put(u.pathname,r.clone())
 return r
 }catch{
 const r=await c.match(u.pathname)
 if(!r)return Response.error()
 const range=e.request.headers.get('range')?.match(/^bytes=(\d+)-(\d*)$/)
 if(!range)return r
 const blob=await r.blob(),start=+range[1],end=Math.min(blob.size-1,range[2]?+range[2]:blob.size-1)
 return new Response(blob.slice(start,end+1),{status:206,headers:{'Content-Range':'bytes '+start+'-'+end+'/'+blob.size,'Content-Type':blob.type}})
 }
 })())
}
