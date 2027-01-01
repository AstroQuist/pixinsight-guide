import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {packs,packLinks} from './src/data/tilfoejelser.js';
import {motifs,startsAt,toolsets,stepsFor,phases,tracks} from './src/data/forloeb.js';
import {objectGuides} from './src/data/objektguider.js';
import {news,newsAreas,newsUpdate} from './src/data/nyheder.js';
import {examples} from './src/data/eksempler.js';
import {faults,faultGroups} from './src/data/fejl.js';
import {readFav as readFavRaw} from './src/js/lager.js';
const file = name => read('dist/'+name,'utf8');
const html=file('index.html');
const js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
new vm.Script(js);
assert(html.includes('sha256-'+createHash('sha256').update(js).digest('base64')),'scriptet passer ikke til sikkerhedsreglen');
new vm.Script(file('sw.js'));
for(const f of ['index.html','sw.js'])assert(!/\{\{[A-Z]+\}\}/.test(file(f)),f+' er ikke bygget færdig');
const manifest=JSON.parse(file('app.webmanifest'));
assert.equal(manifest.start_url,'./');
for (const icon of manifest.icons) assert(read('dist/'+icon.src).length>100);
for(const m of ['description','og:title','og:image','twitter:card'])assert(html.includes('"'+m+'"'),'mangler '+m);
for(const f of ['deling.png','apple-touch.png','favicon.svg'])assert(read('dist/'+f).length>500,f);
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
const readFav=(a,b)=>[...readFavRaw(a,b,gamle)];
const lig=(a,b)=>assert.deepEqual([...a],b);
lig(readFav(undefined,'[0,48,999]'),['process-explorer','dynamicbackgroundextraction']);
lig(readFav('["pixelmath"]','[0]'),['pixelmath']);
lig(readFav('[]','[0]'),[]);
lig(readFav('{ødelagt','[1]'),['script']);
lig(readFav(undefined,'{ødelagt'),[]);
lig(readFav(undefined,undefined),[]);

console.log(katalog.length,'katalogopslag,',packs.length,'opslag,',new Set(packs.flatMap(p=>p.videos.map(v=>v[1]))).size,'videolinks. OK');

// Alt indhold: tekst uden uventet HTML, sikre adresser og henvisninger, der findes. Det gælder også det, den ugentlige opgave skriver.
const strenge=(v,sti,ud=[])=>{
  if(typeof v==='string')ud.push([sti,v]);
  else if(v&&typeof v==='object')for(const k in v)strenge(v[k],sti+'.'+k,ud);
  return ud;
};
const forloeb=motifs.flatMap(m=>m.filtre.flatMap(f=>Object.keys(startsAt).flatMap(a=>Object.keys(toolsets).map(t=>stepsFor(m.id,f,a,t)))));
const indhold={katalog,packs,forloeb,objectGuides,news,newsUpdate,examples,faults,guider:src('guider.json'),kilder:src('kilder.json')};
for(const [sti,t] of Object.entries(indhold).flatMap(([n,v])=>strenge(v,n))){
  assert(!/[<>]/.test(t.replace(/<\/?b>/g,'').replace(/ [<>]=? /g,'')),'uventet HTML i '+sti+': '+t.slice(0,80));
  assert(!/javascript:|undefined|\[object/i.test(t),'forkert tekst i '+sti);
  assert(!/\b(strakte? billeder?|lineært? billede|lineære billeder|slørtågen|rosettetågen)\b/i.test(t),'brug Linear, Non-Linear og engelske objektnavne i '+sti+': '+t.slice(0,80));
  if(/^https?:/.test(t))assert.equal(new URL(t).protocol,'https:',sti);
}
const findes=(til,sted)=>assert(til.startsWith('pack:')?packs.some(p=>p.key===til.slice(5)):til.startsWith('https://')||ids.includes(til),sted+' peger på '+til);
for(const trin of forloeb){
  assert.equal(new Set(trin.map(t=>t.id)).size,trin.length);
  const plads=trin.map(t=>Object.keys(phases).indexOf(t.fase));
  assert(plads.every((p,i)=>p>=0&&(!i||p>=plads[i-1])),'trinene følger ikke faserne');
  for(const t of trin){assert(/^[a-z-]+$/.test(t.id)&&t.titel&&t.tekst&&t.forslag&&t.kontrol,t.id);findes(t.tool,t.id);for(const a of t.alt)findes(a[2],t.id)}
  for(const s of Object.keys(tracks))assert.equal(trin.filter(t=>t.ud.includes(s)).length,trin.filter(t=>t.ind.includes(s)).length,s);
}
// Trin-id'er må ikke forsvinde, for brugernes flueben peger på dem. Nye skrives til listen.
const faste=['sorter','stak','stak-korte','beskaer','koordinater','saml-rgb','hdr-saml','gradient','farvekalibrering','del-kanaler','saml-palet','skarphed','stoej','skil-stjerner','balance','ren-ha','kerne','straek','halo-loeft','kopi','stoej-efter','kontrast','farver','moerke-baand','luminans','ha-til-galakse','stjerner-paa','stjernehaloer','gem'];
const brugte=new Set(forloeb.flat().map(t=>t.id));
for(const id of faste)assert(brugte.has(id),'trin-id mangler: '+id);
assert.deepEqual(news.map(b=>b.build),news.map(b=>b.build).sort((a,b)=>b-a),'nyeste build skal stå øverst');
for(const b of news){assert(/^\d{4}$/.test(b.build)&&b.kilder.length,'build '+b.build);for(const [omr,titel,hvad,trin,,id] of b.punkter)assert(newsAreas[omr]&&titel&&hvad&&Array.isArray(trin)&&(!id||ids.includes(id)),b.build+': '+titel)}
for(const m of motifs)for(const g of objectGuides[m.id])assert(g.length===6&&['video','artikel'].includes(g[2])&&['farve','mono','begge'].includes(g[3])&&/^(\d{4}-\d\d)?$/.test(g[4]),g[0]);
for(const [navn,key] of Object.entries(packLinks))assert(packs.some(p=>p.key===key)&&katalog.some(k=>k.navn.startsWith(navn)),navn);
for(const e of examples)assert(e.length===6&&katalog.some(k=>k.navn.startsWith(e[0])),e[0]);
assert.equal(new Set(faults.map(f=>f.id)).size,faults.length);
for(const f of faults)assert(/^[a-z-]+$/.test(f.id)&&faultGroups[f.gruppe]&&f.navn&&f.tegn&&f.hvorfor&&f.goer.length&&f.trin.length&&f.trin.every(t=>brugte.has(t))&&f.vaerktoej.every(v=>ids.includes(v)),f.id);
// Mine moduler: kun det modul, man har, skifter trinet ud.
const medBxt=stepsFor('galakse','osc','stak','mit',['bxt']);
assert.equal(medBxt.find(t=>t.id==='skarphed').tool,'blurxterminator');assert.equal(medBxt.find(t=>t.id==='stoej').tool,'mldenoise');
console.log('Indhold:',forloeb.length,'forløb,',news.length,'builds,',examples.length,'eksempler. OK');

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
