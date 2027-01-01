// Lister og adresser.
function card(i,tag){
 const [type,,name,info]=data[i],[color,symbol]=types[type];
 return '<article style="--c:'+color+'"><div class="row"><span class="kind">'+icon(symbol)+'<b>'+type+'</b></span><button class="mark" data-f="'+i+'" aria-pressed="'+isFav(i)+'" aria-label="'+mark(i)+' · '+name+'">'+icon(1)+'</button></div><button class="read" data-i="'+i+'"><'+tag+' class="name">'+breakable(name)+'</'+tag+'><p>'+info+'</p><span class="more">Se råd '+icon(4)+'</span></button></article>';
}
const small=matchMedia('(max-width:690px)'),topicOpen=new Map();

function catalogue(){
 const {words,corrected}=parseQuery(input.value),result=words.length?search(toolDocs,words):null;
 const fits=i=>(!mode||isFav(i))&&(!group.value||data[i][1]===group.value);
 let ids=(result?result.all:data.map((_,i)=>i)).filter(fits),note='';
 const packHits=result&&!mode&&!group.value&&(!typeFilter||typeFilter==='Tilføjelse')?search(packDocs,words).all:[];
 if(result&&!ids.length&&!packHits.length&&words.length>1){
  ids=result.some().filter(fits);
  if(ids.length)note='Ingen opslag har alle ordene. Her er dem, der passer bedst.';
 }
 if(corrected&&(ids.length||packHits.length))note='Viser resultater for "'+corrected+'". '+note;

 const count=type=>ids.filter(i=>data[i][0]===type).length;
 $('#types').hidden=!ids.length&&!typeFilter;
 $('#types').innerHTML=Object.entries(types).map(([type,[color,symbol]])=>'<button data-type="'+type+'" style="--c:'+color+'" aria-pressed="'+(typeFilter===type)+'">'+icon(symbol)+type+' <i>'+count(type)+'</i></button>').join('');
 if(typeFilter)ids=ids.filter(i=>data[i][0]===typeFilter);
 if(az)ids.sort((a,b)=>data[a][2].localeCompare(data[b][2],'da'));
 $('strong').textContent=!ids.length&&packHits.length?packHits.length+' under Tilføjelser':ids.length+' opslag';$('#sort').textContent=az?'Emnevis':'A–Z';$('#note').textContent=note;

 const packList=packHits.length?'<div class="packHits"><h2>Under Tilføjelser</h2>'+packHits.map(i=>'<button data-pack="'+packs[i].key+'">'+icon(8)+'<span><b>'+packs[i].title+'</b>'+packs[i].why+'</span>'+icon(4)+'</button>').join('')+'</div>':'';
 let html;
 if(!mode&&!az&&!words.length&&!group.value){
  const topics=new Map();
  ids.forEach(i=>topics.set(data[i][1],[...(topics.get(data[i][1])||[]),i]));
  html=[...topics].map(([topic,items])=>'<details class="topic" data-topic="'+topic+'"'+((topicOpen.get(topic)??!small.matches)?' open':'')+'><summary><h2>'+topic+'</h2><i>'+items.length+'</i></summary><div class="grid">'+items.map(i=>card(i,'h3')).join('')+'</div></details>').join('');
 }else html=ids.map(i=>card(i,'h2')).join('');
 list.innerHTML=(ids.length?html:'')+packList||'<p id="empty">'+(mode&&!favIds.some(id=>fav.has(id))?'Tryk på bogmærket ved et opslag i kataloget for at gemme det her.':'Ingen match. Prøv et andet søgeord eller vælg alle emner.')+'</p>';
 if(mode)favTools();
}

function setTitle(){document.title=mode?['','Favoritter','Guider','Trin for trin','Før og efter','Moduler og scripts','Nyt i PixInsight'][mode]+' · PixGuide':'PixGuide · Dansk håndbog til PixInsight'}
function render(){
 document.body.classList.toggle('addons',mode===5);
 document.body.classList.toggle('visual',mode===4);
 document.body.classList.toggle('slim',mode===2||mode===3||mode===6);
 [...$('nav').children].forEach((b,i)=>{b.classList.toggle('on',i===mode);i===mode?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')});
 $('.filters').hidden=$('.search').hidden=$('#startflow').hidden=$('#types').hidden=mode>=2;
 $('#note').textContent='';
 const title=['Find dit værktøj','Dine favoritter','Guider og arbejdsgange','Trin for trin'][mode];
 if(title)$('h1').textContent=title;
 setTitle();
 if(mode===6)return newsView(hashNow().split('/')[1]);
 if(mode===5)return addons();
 if(mode===4){
  visualGuide();
  if(backMode!==4&&!history.state?.trin){
   list.insertAdjacentHTML('beforeend','<button class="sq" id="vback">← Tilbage til '+['kataloget','favoritter','guider','din arbejdsgang','billedguiden','tilføjelser','nyhederne'][backMode]+'</button>');
   $('#vback').onclick=()=>history.state?.depth?history.back():go(views[backMode][0]);
  }
  return;
 }
 if(mode===3)return workflow();
 if(mode===2){
  $('strong').textContent='Fra optagelse til færdigt billede';
  list.innerHTML=guides.map(([title,r],j)=>'<details '+(j===1?'open':'')+'><summary><h2>'+title+'</h2></summary>'+r.map(([a,b])=>'<h3>'+a+'</h3><p>'+b+'</p>').join('')+'</details>').join('')+'<details><summary><h2>Kilder</h2></summary>'+refs.map(([a,u])=>'<p><a href="'+u+'">'+a+'</a></p>').join('')+'</details>';
  return;
 }
 catalogue();
}
list.onclick=e=>{
 const topic=e.target.closest('.topic>summary')?.parentElement;
 if(topic)topicOpen.set(topic.dataset.topic,!topic.open);
 const b=e.target.closest('button');if(!b||mode>1)return;
 if(b.dataset.f!==undefined)toggle(+b.dataset.f);
 else if(b.dataset.i!==undefined)openItem(+b.dataset.i);
 else if(b.dataset.pack)go('tilfoejelser/'+b.dataset.pack);
};
$('#types').onclick=e=>{
 const type=e.target.closest('button')?.dataset.type;if(!type)return;
 typeFilter=typeFilter===type?'':type;render();$('#types [data-type="'+type+'"]').focus();
};
input.oninput=group.onchange=render;
$('#sort').onclick=()=>{az=!az;render()};
small.onchange=()=>{if(mode===0)render()};

// Adresser. Hver historikpost husker søgning, filtre, rulleposition, antal skridt inde i appen (depth)
// og hvor mange opslag i træk der ligger oven på listen (items).
history.scrollRestoration='manual';
const setState=(state,hash)=>{try{history.replaceState(state,'',hash)}catch{history.replaceState(state,'')}};
const snapshot=()=>setState({...history.state,y:scrollY,q:input.value,g:group.value,t:typeFilter,az});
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
$('#backTrin').onclick=$('#itemBack').onclick=()=>history.go(-history.state.trin.n);

function go(hash,fromMenu){
 if(hashNow()===hash)return route();
 const state=history.state||{};
 if(!isItem(hashNow()))snapshot();
 const next={depth:(state.depth||0)+1,items:isItem(hash)?(state.items||0)+1:0};
 const trin=!fromMenu&&!hash.startsWith('trin')&&trinBehind(state);if(trin)next.trin=trin;
 location.hash=hash;
 // Gemmes straks, så det også overlever en genindlæsning, før siden er tegnet.
 setState(next,'#'+hash);
}
function replaceRoute(hash){setState({depth:history.state?.depth||0},'#'+hash);route()}
// Ny adresse uden ny historikpost, når man bladrer mellem eksempler.
function keepRoute(hash){if(/^(visuel|trin)/.test(hashNow())){setState(history.state,'#'+hash);shown=hashNow()}}
function openView(hash){
 if(hashNow()!==hash)return go(hash,true);
 setState({depth:history.state?.depth||0});route();
}
function openItem(i){go('vaerktoej/'+favIds[i])}
function closeItem(){
 const steps=history.state?.items||0;
 steps?history.go(-steps):replaceRoute('katalog');
}

function route(){
 if(!history.state)setState({depth:0,items:0});
 showWayBack();
 const state=history.state,hash=hashNow(),[view,arg='']=hash.split('/');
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
 const next=view==='hent'?1:Math.max(0,views.findIndex(v=>v[0]===view));
 if(next===4){
  if(mode!==4)backMode=mode;
  const i=examples.findIndex(e=>e[0].toLowerCase()===arg);if(i>=0)ex=i;
 }
 if(next===3&&arg){
  const [motiv,filter]=arg.split('-');
  if(motifs.some(m=>m.id===motiv)){trail.motiv=motiv;if(captures[filter])trail.filter=filter;fixTrail();saveTrail()}
 }
 mode=next;shown=hash;
 input.value=state.q||'';group.value=state.g||'';typeFilter=state.t||'';az=!!state.az;
 if(next===5)packFilters=[packs.find(p=>p.key===arg)?.title||'','','',''];
 render();
 if(view==='hent')offerFavs([...new Set(arg.split(','))].filter(id=>favIds.includes(id)));
 scrollTo(0,state.y||0);
}
addEventListener('hashchange',route);
addEventListener('pagehide',()=>{if(!isItem(hashNow()))snapshot()});

$('#close').onclick=()=>dlg.close();
// Også Esc ender her, så adressen altid følger med.
dlg.onclose=()=>{if(isItem(hashNow()))closeItem()};
let pressedOutside=false;
const outside=e=>{const b=dlg.getBoundingClientRect();return e.target===dlg&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)};
dlg.onpointerdown=e=>pressedOutside=outside(e);
dlg.onclick=e=>{
 const rel=e.target.closest('[data-rel]');
 if(rel)openItem(+rel.dataset.rel);
 else if(pressedOutside&&outside(e))dlg.close();
};
$('#save').onclick=()=>{toggle(active);$('#save').innerHTML=icon(1)+mark(active);$('#save').setAttribute('aria-pressed',isFav(active))};
$('#shareItem').onclick=e=>copyText(appUrl()+'#vaerktoej/'+favIds[active],e.target,'Link kopieret');
$('#findPack').onclick=()=>go('tilfoejelser/'+packLinks[baseName(active)]);
route();

$('#offline').onclick=()=>download(orig,'text/html','PixGuide.html');
if(location.protocol==='https:'&&'serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;$('#install').hidden=false});$('#install').onclick=()=>{promptEvent.prompt();$('#install').hidden=true};
let ctx=$('canvas').getContext('2d'),rand=Math.random;
ctx.translate(1190,175);ctx.rotate(-.30);ctx.globalCompositeOperation='lighter';
for(let i=0;i<85000;i++){let r=rand()**1.45*550,a=4.4*Math.log(1+r/95)+Math.PI*(i%2)+(rand()+rand()-1)*1.6,x=r*Math.cos(a),y=.36*r*Math.sin(a)+(rand()+rand()-1)*45;
ctx.fillStyle=r<80?'#ffc79325':i%4?'#6c9aff19':'#a97bfd35';ctx.fillRect(x,y,rand()*2.9,rand()*2.3)}
ctx.resetTransform();for(let i=0;i<1700;i++){let x=rand()*1600,y=rand()*370,r=rand()**7*1.7+.25;ctx.fillStyle='rgba(190,225,255,'+(.12+rand()*.63)*Math.min(1,x/830)+')';ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();if(i%91===0){ctx.fillRect(x-7,y,14,1);ctx.fillRect(x,y-7,1,14)}}
