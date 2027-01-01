import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const file = name => read('dist/'+name,'utf8');
const html=file('index.html');
const js=html.split('<script>')[1].split('</script>')[0];
new vm.Script(js);
new vm.Script(file('sw.js'));
for(const f of ['index.html','sw.js'])assert(!/\{\{[A-Z]+\}\}/.test(file(f)),f+' er ikke bygget færdig');
const manifest=JSON.parse(file('app.webmanifest'));
assert.equal(manifest.start_url,'./');
for (const icon of manifest.icons) assert(read('dist/'+icon.src).length>100);
for(const hash of ['tilfoejelser','visuel'])assert(js.includes("['"+hash+"'"),'ældre delte links skal stadig virke: #'+hash);
for(const m of ['description','og:title','og:image','twitter:card'])assert(html.includes('"'+m+'"'),'mangler '+m);
for(const f of ['deling.png','apple-touch.png','favicon.svg'])assert(read('dist/'+f).length>500,f);
const start=js.indexOf('const community='), end=js.indexOf('const packLinks=');
assert(start>=0 && end>start);
const packs=vm.runInNewContext(js.slice(start,end)+'\npacks',{}, {timeout:2000});
assert(packs.length>=27);
assert.equal(new Set(packs.map(p=>p.key)).size,packs.length);
assert(packs.some(p=>p.key==='ez' && p.tools.length>=6));
for(const p of packs){
  assert(p.title && p.label && p.why && p.use && p.refs.length, p.key);
  for(const url of [p.site,p.repo,...[...p.refs,...p.videos].map(v=>v[1])])
    assert(['https:','http:'].includes(new URL(url).protocol),url);
}
// Katalog: faste id'er må aldrig genbruges eller forsvinde, for brugernes favoritter peger på dem.
const src=name=>JSON.parse(read('src/data/'+name,'utf8'));
const katalog=src('katalog.json'), gamle=src('favoritter-1.0.0.json');
for(const k of katalog)for(const felt of ['id','type','emne','navn','beskrivelse','raad'])
  assert(typeof k[felt]==='string'&&k[felt].trim(),(k.id||k.navn)+' mangler '+felt);
for(const k of katalog)assert(['Betjening','Proces','Script','Tilføjelse'].includes(k.type),k.id+' har ukendt type');
const ids=katalog.map(k=>k.id);
assert.equal(new Set(ids).size,ids.length,'to opslag har samme id');
assert(ids.every(id=>/^[a-z0-9-]+$/.test(id)));
assert.equal(gamle.length,192);
for(const id of gamle)assert(ids.includes(id),'id fra 1.0.0 mangler: '+id);

// Favoritter: gamle numre oversættes, nye id'er har forrang, og ødelagte data giver en tom liste.
const fs0=js.indexOf('function readFav('), fs1=js.indexOf('try{fav=readFav');
assert(fs0>=0&&fs1>fs0);
const readFav=vm.runInNewContext(js.slice(fs0,fs1)+';(a,b)=>[...readFav(a,b)]',{oldOrder:gamle});
const lig=(a,b)=>assert.deepEqual([...a],b);
lig(readFav(undefined,'[0,48,999]'),['process-explorer','dynamicbackgroundextraction']);
lig(readFav('["pixelmath"]','[0]'),['pixelmath']);
lig(readFav('[]','[0]'),[]);
lig(readFav('{ødelagt','[1]'),['script']);
lig(readFav(undefined,'{ødelagt'),[]);
lig(readFav(undefined,undefined),[]);

console.log(katalog.length,'katalogopslag,',packs.length,'opslag,',new Set(packs.flatMap(p=>p.videos.map(v=>v[1]))).size,'videolinks. OK');

// Linktjek: afprøves uden netværk.
const {collect,check,target}=await import('./linktjek.mjs');
const links=collect();
assert(links.length>=80 && links.filter(l=>l.type==='repo').length>=26 && links.filter(l=>l.type==='video').length>=38);
const svar=(status,body='')=>async()=>new Response(body,{status});
const status=async(type,fetcher)=>(await check({url:'https://eksempel.dk/a',type,steder:[]},{fetcher,wait:0})).status;
assert.equal(target({url:'https://eksempel.dk/a',type:'repo'}),'https://eksempel.dk/a/updates.xri');
assert.equal(await status('side',svar(200)),'ok');
assert.equal(await status('side',svar(404)),'dødt');
assert.equal(await status('side',svar(403)),'usikkert');
assert.equal(await status('side',svar(503)),'usikkert');
assert.equal(await status('video',svar(400)),'dødt');
assert.equal(await status('repo',svar(200,'<xri version="1.0">')),'ok');
assert.equal(await status('repo',svar(200,'<html>Parkeret domæne</html>')),'dødt');
assert.equal(await status('side',async()=>{throw Object.assign(new TypeError('x'),{cause:{code:'ENOTFOUND'}})}),'dødt');
assert.equal(await status('side',async()=>({ok:true,status:200,redirected:true,url:'https://nyt.dk/b'})),'flyttet');
assert.equal(await status('side',async()=>({ok:true,status:200,redirected:true,url:'https://www.eksempel.dk/a/'})),'ok');
console.log(links.length,'links klar til linktjek. OK');

// Offline: den gemte udgave vises, når nettet fejler eller er langsomt, og nettet vinder, når det er hurtigt.
const offline=async(net,{saved=true,after=0}={})=>{
  const handlers={},store=new Map(saved?[['https://x.dk/','gemt']]:[]);
  const cache={match:async k=>store.get(k),put:async(k,v)=>store.set(k,v.body),addAll:async()=>{}};
  vm.runInNewContext(file('sw.js'),{self:{registration:{scope:'https://x.dk/'},addEventListener:(n,f)=>handlers[n]=f},caches:{open:async()=>cache,keys:async()=>[]},URL,
    Response:{error:()=>'fejl'},Promise,fetch:net,setTimeout:(f,ms,v)=>setTimeout(f,after,v)});
  let svar;handlers.fetch({request:{url:'https://x.dk/#trin',method:'GET'},respondWith:p=>svar=p,waitUntil:()=>{}});
  return svar;
};
const ny={ok:true,redirected:false,body:'ny',clone(){return this}};
assert.equal(await offline(async()=>ny,{after:50}),ny);
assert.equal(await offline(()=>new Promise(()=>{})),'gemt');
assert.equal(await offline(async()=>{throw 0},{after:50}),'gemt');
assert.equal(await offline(async()=>{throw 0},{saved:false}),'fejl');
console.log('Offline. OK');
