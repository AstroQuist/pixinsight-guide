// Visninger, adresser og historik.
import {data, favIds, guides, refs} from './katalogdata.js';
import {appUrl, baseName, breakable, copyText, download, favTools, isFav, mark, offerFavs, showItem, toggle, types} from './opslag.js';
import {$, dlg, esc, fav, group, icon, input, list, modeOf, orig, views} from './grundlag.js';
import {parseQuery, search} from './soegning.js';
import {packDocs, prepare, searchElsewhere, toolDocs} from './indeks.js';
import {packLinks, packs} from '../data/tilfoejelser.js';
import {addons} from './tilfoejelser.js';
import {newsView} from './nyt.js';
import {projectsView, resume} from './billeder.js';
import {faultView} from './fejl.js';
import {gearView} from './udstyr.js';
import {enterVisual, visualGuide} from './foer-efter.js';
import {fixTrail, openStep, trail, trailStep, workflow} from './trin.js';
import {examples} from '../data/eksempler.js';
import {app} from './tilstand.js';

function card(i,tag){
 const [type,,name,info]=data[i],[color,symbol]=types[type];
 return '<article style="--c:'+color+'"><div class="row"><span class="kind">'+icon(symbol)+'<b>'+type+'</b></span><button class="mark" data-f="'+i+'" aria-pressed="'+isFav(i)+'" aria-label="'+mark(i)+' · '+name+'">'+icon(1)+'</button></div><button class="read" data-i="'+i+'"><'+tag+' class="name">'+breakable(name)+'</'+tag+'><p>'+info+'</p><span class="more">Se råd '+icon(4)+'</span></button></article>';
}
const small=matchMedia('(max-width:690px)'),topicOpen=new Map();

// Resultater uden for kataloget. Et mål, der begynder med http, åbner i en ny fane.
const hitRow=({titel,tekst,til},symbol)=>{
 const out=til.startsWith('http'),inner=icon(symbol)+'<span><b>'+titel+(out?' ↗':'')+'</b>'+tekst+'</span>';
 return out?'<a href="'+til+'" target="_blank" rel="noopener">'+inner+'</a>':'<button data-go="'+til+'">'+inner+'</button>';
};
const hitIcons={'Find fejl':3,'Tilføjelser':8,'Trin for trin':5,'Vejledninger':2,'Nyt i PixInsight':10,'Før og efter':7,'Guider':2};
function hitGroup([navn,poster]){
 const row=p=>hitRow(p,hitIcons[navn]),rest=poster.slice(3);
 return '<div class="hits"><h2>'+navn+' <i>'+poster.length+'</i></h2>'+poster.slice(0,3).map(row).join('')+(rest.length?'<details><summary>Vis '+rest.length+' mere</summary>'+rest.map(row).join('')+'</details>':'')+'</div>';
}

function catalogue(){
 const emptyFavs=app.mode===1&&!favIds.some(id=>fav.has(id));
 for(const q of ['.search','.filters','#types'])$(q).hidden=emptyFavs;
 if(emptyFavs){
  $('#status').textContent='Du har ingen favoritter endnu';
  list.innerHTML='<div class="empty"><p>Tryk på bogmærket '+icon(1)+' ved et opslag i kataloget. Så ligger det her, og du kan flytte listen til en anden enhed.</p><button class="main" data-view="katalog">Gå til kataloget</button></div>';
  favTools();return;
 }
 if(input.value)prepare();
 const {words,corrected}=parseQuery(input.value),result=words.length?search(toolDocs,words):null;
 const fits=i=>(!app.mode||isFav(i))&&(!group.value||data[i][1]===group.value);
 let ids=(result?result.all:data.map((_,i)=>i)).filter(fits),note='';
 const everywhere=result&&!app.mode&&!group.value&&!app.typeFilter;
 const packHits=result&&!app.mode&&!group.value&&(!app.typeFilter||app.typeFilter==='Tilføjelse')?search(packDocs,words).all:[];
 const hits=[...(packHits.length?[['Tilføjelser',packHits.map(i=>({titel:packs[i].title,tekst:packs[i].why,til:'tilfoejelser/'+packs[i].key}))]]:[]),...(everywhere?searchElsewhere(words):[])];
 const others=hits.reduce((n,h)=>n+h[1].length,0);
 if(result&&!ids.length&&!others&&words.length>1){
  ids=result.some().filter(fits);
  if(ids.length)note='Ingen opslag har alle ordene. Her er dem, der passer bedst.';
 }
 if(corrected&&(ids.length||others))note='Viser resultater for "'+corrected+'". '+note;

 const count=type=>ids.filter(i=>data[i][0]===type).length;
 $('#types').hidden=!ids.length&&!app.typeFilter;
 $('#types').innerHTML=Object.entries(types).map(([type,[color,symbol]])=>'<button data-type="'+type+'" style="--c:'+color+'" aria-pressed="'+(app.typeFilter===type)+'">'+icon(symbol)+type+' <i>'+count(type)+'</i></button>').join('');
 if(app.typeFilter)ids=ids.filter(i=>data[i][0]===app.typeFilter);
 if(app.az)ids.sort((a,b)=>data[a][2].localeCompare(data[b][2],'da'));
 $('#status').textContent=ids.length+' opslag'+(others?' og '+others+' andre steder':'');
 $('#sort').textContent=app.az?'Emnevis':'A–Z';$('#note').textContent=note;

 let html;
 if(!app.mode&&!app.az&&!words.length&&!group.value){
  const topics=new Map();
  ids.forEach(i=>topics.set(data[i][1],[...(topics.get(data[i][1])||[]),i]));
  html=[...topics].map(([topic,items])=>'<details class="topic" data-topic="'+topic+'"'+((topicOpen.get(topic)??!small.matches)?' open':'')+'><summary><h2>'+topic+'</h2><i>'+items.length+'</i></summary><div class="grid">'+items.map(i=>card(i,'h3')).join('')+'</div></details>').join('');
 }else html=ids.map(i=>card(i,'h2')).join('');
 const more=hits.map(hitGroup).join('');
 list.innerHTML=(ids.length?html:'')+(more?'<div class="elsewhere">'+more+'</div>':'')||'<p class="empty">Ingen match. Prøv et andet søgeord, eller vælg alle emner.</p>';
 if(app.mode)favTools();
}

function setTitle(){document.title=(app.mode?views[app.mode].navn:'PixGuide')+' · '+(app.mode?'PixGuide':'Dansk håndbog til PixInsight')}
function guideView(){
 $('#status').textContent='Fra optagelse til færdigt billede';
 list.innerHTML=guides.map(([title,r],j)=>'<details '+(j===1?'open':'')+'><summary><h2>'+title+'</h2></summary>'+r.map(([a,b])=>'<h3>'+a+'</h3><p>'+b+'</p>').join('')+'</details>').join('')+'<details><summary><h2>Kilder</h2></summary>'+refs.map(([a,u])=>'<p><a href="'+u+'">'+a+'</a></p>').join('')+'</details>';
}
// Menuen viser hovedvisningerne. Undersiderne ligger som faner under overskriften.
function menu(){
 const mode=app.mode,top=views[mode].under??mode;
 [...$('#nav').children].forEach(b=>{const on=b.dataset.view===views[top].hash;b.classList.toggle('on',on);on?b.setAttribute('aria-current',top===mode?'page':'true'):b.removeAttribute('aria-current')});
 const sub=views.map((v,i)=>[v,i]).filter(([v,i])=>i===top||v.under===top).sort((a,b)=>(a[0].plads||0)-(b[0].plads||0)||(b[1]===top)-(a[1]===top));
 $('#tabs').hidden=sub.length<2;
 $('#tabs').innerHTML=sub.length<2?'':sub.map(([v,i])=>'<button data-view="'+v.hash+'"'+(i===mode?' aria-current="page"':'')+'>'+(v.fane||v.navn)+(v.hash==='favoritter'&&fav.size?' <i>'+favIds.filter(id=>fav.has(id)).length+'</i>':'')+'</button>').join('');
 const on=$('#tabs [aria-current]');if(on)$('#tabs').scrollLeft=on.offsetLeft-60;
}
export function render(){
 const mode=app.mode,part=()=>hashNow().split('/')[1];
 document.body.className=mode===5?'addons':mode===4?'visual':mode>=2?'slim':'';
 menu();
 $('.filters').hidden=$('.search').hidden=mode>=2;$('#startflow').hidden=$('#whatswrong').hidden=mode!==0;$('#types').hidden=mode>=2;
 $('#note').textContent='';$('#tools').innerHTML='';
 if(views[mode].titel)$('#title').textContent=views[mode].titel;
 setTitle();
 [catalogue,catalogue,guideView,workflow,visual,addons,()=>newsView(part()),()=>projectsView(),()=>faultView(part()),gearView][mode]();
}
function visual(){
 visualGuide();
 if(app.backMode===4||history.state?.trin)return;
 list.insertAdjacentHTML('beforeend','<button class="sq" id="vback">← Tilbage til '+views[app.backMode].navn+'</button>');
 $('#vback').onclick=()=>history.state?.depth?history.back():go(views[app.backMode].hash);
}

// Adresser. Hver historikpost husker søgning, filtre, rulleposition, antal skridt inde i appen (depth)
// og hvor mange opslag i træk der ligger oven på listen (items).
const setState=(state,hash)=>{try{history.replaceState(state,'',hash)}catch{history.replaceState(state,'')}};
const snapshot=()=>setState({...history.state,y:scrollY,q:input.value,g:group.value,t:app.typeFilter,az:app.az});
const isItem=hash=>hash.startsWith('vaerktoej/');
const hashNow=()=>location.hash.slice(1)||'katalog';
let shown='',fromItem=false;

// Vejen tilbage til Trin for trin følger med, indtil man vælger et nyt sted i menuen. n er antal skridt tilbage.
function trinBehind(state){
 if(hashNow().startsWith('trin'))return {n:1,tekst:trailStep()};
 return state.trin&&{...state.trin,n:state.trin.n+1};
}
function showWayBack(){
 const t=!hashNow().startsWith('trin')&&history.state?.trin;
 for(const b of [$('#backTrin'),$('#itemBack')]){b.hidden=!t||isItem(hashNow())!==(b.id==='itemBack');if(t)b.textContent='← Tilbage til '+t.tekst}
}

export function go(hash,fromMenu){
 if(hashNow()===hash)return route();
 const state=history.state||{};
 if(!isItem(hashNow()))snapshot();
 const next={depth:(state.depth||0)+1,items:isItem(hash)?(state.items||0)+1:0};
 const trin=!fromMenu&&!hash.startsWith('trin')&&trinBehind(state);if(trin)next.trin=trin;
 location.hash=hash;
 // Gemmes straks, så det også overlever en genindlæsning, før siden er tegnet.
 setState(next,'#'+hash);
}
export function replaceRoute(hash){setState({depth:history.state?.depth||0},'#'+hash);route()}
// Ny adresse uden ny historikpost, når man bladrer mellem eksempler.
export function keepRoute(hash){if(/^(visuel|trin)/.test(hashNow())){setState(history.state,'#'+hash);shown=hashNow()}}
function openView(hash){
 if(hashNow()!==hash)return go(hash,true);
 setState({depth:history.state?.depth||0});route();
}
export function openItem(i){go('vaerktoej/'+favIds[i])}
function closeItem(){
 const steps=history.state?.items||0;
 steps?history.go(-steps):replaceRoute('katalog');
}

function route(){
 if(!history.state)setState({depth:0,items:0});
 showWayBack();
 const state=history.state,hash=hashNow(),[view,arg='',part='']=hash.split('/');
 const item=view==='vaerktoej'?favIds.indexOf(arg):-1;
 if(item>=0){
  if(!shown){render();shown='katalog'}
  fromItem=true;showItem(item);document.title=baseName(item)+' · PixGuide';
  return;
 }
 const back=fromItem&&shown===hash;
 fromItem=false;
 if(dlg.open)dlg.close();
 // Når et opslag lukkes, står listen bagved uændret.
 if(back){setTitle();return}
 const next=view==='hent'?1:Math.max(0,modeOf(view));
 if(next===4){
  if(app.mode!==4)app.backMode=app.mode;
  const i=examples.findIndex(e=>e[0].toLowerCase()===arg);if(i>=0)app.ex=i;
 }
 // Et link til ét trin vælger trinet og får derefter den almindelige adresse.
 const toStep=next===3&&arg&&openStep(...arg.split('-'),part);
 if(next===3&&part)setState(state,'#trin/'+arg);
 app.mode=next;shown=hashNow();
 input.value=state.q||'';group.value=state.g||'';app.typeFilter=state.t||'';app.az=!!state.az;
 if(next===5)app.packFilters=[packs.find(p=>p.key===arg)?.title||'','','',''];
 render();
 if(view==='hent')offerFavs([...new Set(arg.split(','))].filter(id=>favIds.includes(id)));
 if(view==='vaerktoej'||modeOf(view)<0&&view!=='hent')$('#note').textContent='Linket passer ikke til noget i appen. Her er hele kataloget.';
 if(toStep)$('.work').scrollIntoView({block:'start'});else if(next===8&&arg&&state.y===undefined);else scrollTo(0,state.y||0);
}

let pressedOutside=false;
const outside=e=>{const b=dlg.getBoundingClientRect();return e.target===dlg&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)};
dlg.onpointerdown=e=>pressedOutside=outside(e);
dlg.onclick=e=>{
 const rel=e.target.closest('[data-rel]');
 if(rel)openItem(+rel.dataset.rel);
 else if(pressedOutside&&outside(e))dlg.close();
};

export function start(){
 history.scrollRestoration='manual';
 views.forEach(v=>{if(v.ikon===undefined)return;const b=document.createElement('button');b.dataset.view=v.hash;b.innerHTML=icon(v.ikon)+'<span>'+v.navn+'</span>';$('#nav').append(b)});
 const wrong=document.createElement('button');wrong.id='whatswrong';wrong.dataset.view='fejl';wrong.textContent='Hvad er galt med mit billede?';$('#startflow').after(wrong);
 // Alle knapper med data-go eller data-view fører et andet sted hen, uanset hvor de står.
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-go],[data-view]');if(!b)return;
  b.dataset.view?openView(b.dataset.view):go(b.dataset.go);
 });
 list.onclick=e=>{
  const topic=e.target.closest('.topic>summary')?.parentElement;
  if(topic)topicOpen.set(topic.dataset.topic,!topic.open);
  const b=e.target.closest('button');if(!b||app.mode>1)return;
  if(b.dataset.f!==undefined){toggle(+b.dataset.f);menu()}
  else if(b.dataset.i!==undefined)openItem(+b.dataset.i);
 };
 $('#types').onclick=e=>{
  const type=e.target.closest('button')?.dataset.type;if(!type)return;
  app.typeFilter=app.typeFilter===type?'':type;render();$('#types [data-type="'+type+'"]').focus();
 };
 input.oninput=group.onchange=render;
 $('#sort').onclick=()=>{app.az=!app.az;render()};
 small.onchange=()=>{if(app.mode===0)render()};
 $('#startflow').onclick=()=>openView('trin');
 $('#backTrin').onclick=$('#itemBack').onclick=()=>history.go(-history.state.trin.n);
 $('#close').onclick=()=>dlg.close();
 // Også Esc ender her, så adressen altid følger med.
 dlg.onclose=()=>{if(isItem(hashNow()))closeItem()};
 $('#save').onclick=()=>{toggle(app.active);$('#save').innerHTML=icon(1)+mark(app.active);$('#save').setAttribute('aria-pressed',isFav(app.active));menu()};
 $('#shareItem').onclick=e=>copyText(appUrl()+'#vaerktoej/'+favIds[app.active],e.target,'Link kopieret');
 $('#findPack').onclick=()=>go('tilfoejelser/'+packLinks[baseName(app.active)]);
 $('#showExample').onclick=()=>enterVisual(examples.findIndex(x=>data[app.active][2].startsWith(x[0])));
 $('#offline').onclick=()=>download(orig,'text/html','PixGuide.html');
 if(location.protocol==='https:'&&'serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();app.promptEvent=e;$('#install').hidden=false});
 $('#install').onclick=()=>{app.promptEvent.prompt();$('#install').hidden=true};
 resume();
 addEventListener('hashchange',route);
 addEventListener('pagehide',()=>{if(!isItem(hashNow()))snapshot()});
 route();
}
