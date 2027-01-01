const key='pixguide-'+self.registration.scope+'-{{VERSION}}';
const home=self.registration.scope;
const files=['./','./app.webmanifest','./192.png','./512.png','./favicon.svg'].map(p=>new URL(p,home).href);
self.addEventListener('install',event=>event.waitUntil(caches.open(key).then(cache=>cache.addAll(files))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(names=>Promise.all(
  names.filter(name=>name.startsWith('pixguide-'+self.registration.scope+'-')&&name!==key).map(name=>caches.delete(name))))));
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  if(event.request.method!=='GET')return;
  url.search='';
  url.hash='';
  const path=url.href===home+'index.html'?home:url.href;
  if(!files.includes(path))return;
  event.respondWith((async()=>{
    const cache=await caches.open(key);
    const saved=await cache.match(path);
    const fresh=fetch(event.request).then(async response=>{
      if(response.ok && !response.redirected)await cache.put(path,response.clone());
      return response;
    });
    // Nettet har to sekunder. Derefter vises den gemte udgave, mens den nye hentes i baggrunden.
    event.waitUntil(fresh.catch(()=>{}));
    const slow=new Promise(done=>setTimeout(done,2000,saved));
    try {
      return saved?await Promise.race([fresh,slow]):await fresh;
    } catch(error) {
      return saved || Response.error();
    }
  })());
});
