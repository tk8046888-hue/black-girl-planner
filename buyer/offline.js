const base = new URL('./',self.location.href)
const cacheName = 'dayleaf-2027-v2-' + base.pathname
const entry = new URL('index.html',base).href
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(cacheName)
  let response=await fetch(entry,{cache:'reload'})
  if(!response.ok)response=await fetch(new URL('life.html',base),{cache:'reload'})
  if(!response.ok)throw Error('Planner page missing')
  await cache.put(entry,response)
  await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url)
  if(request.method!=='GET'||url.origin!==base.origin||request.mode!=='navigate')return
  if(!['','index.html','life.html'].some(name=>url.pathname===base.pathname+name))return
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName)
    try{
      const result=await fetch(request)
      if(result.ok)await cache.put(entry,result.clone())
      return result
    }catch{
      return (await cache.match(entry))||Response.error()
    }
  })())
})
