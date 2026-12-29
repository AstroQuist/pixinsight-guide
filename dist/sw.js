const key='pixguide-'+self.registration.scope+'-v1';
const home=self.registration.scope;
const files=['./','./app.webmanifest','./192.png','./512.png'].map(p=>new URL(p,home).href);
self.addEventListener('install',event=>event.waitUntil(caches.open(key).then(cache=>cache.addAll(files))));
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  if(event.request.method!=='GET')return;
  url.search='';
  url.hash='';
  const path=url.href===home+'index.html'?home:url.href;
  if(!files.includes(path))return;
  event.respondWith((async()=>{
    const cache=await caches.open(key);
    try {
      const response=await fetch(event.request);
      if(response.ok && !response.redirected)await cache.put(path,response.clone());
      return response;
    } catch(error) {
      return (await cache.match(path)) || Response.error();
    }
  })());
});
