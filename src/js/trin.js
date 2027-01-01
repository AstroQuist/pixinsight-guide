// Trin for trin: valg, overblik og det enkelte trin. Selve indholdet ligger i src/data/forloeb.js.
import {cameras, captures, motifs, phases, startsAt, stepsFor, toolsets, tracks} from '../data/forloeb.js';
import {baseName, breakable} from './opslag.js';
import {data, favIds} from './katalogdata.js';
import {$, esc, icon, list} from './grundlag.js';
import {guidesChecked, objectGuides} from '../data/objektguider.js';
import {news} from '../data/nyheder.js';
import {go, keepRoute, openItem} from './visning.js';
import {gear, hasOwnModules, ownsAlt} from './udstyr.js';
import {active, createProject, leave, saveProjects, toProject, touch} from './billeder.js';
import {printList} from './tjekliste.js';
import {flowWith} from './koblinger.js';
import {examples} from '../data/eksempler.js';
import {enterVisual} from './foer-efter.js';

export let trail={motiv:'galakse',filter:'osc',start:'stak',vaerktoej:'ind',forloeb:{}},persist=true;
try{Object.assign(trail,JSON.parse(localStorage.pixguideTrin||'{}'))}catch{persist=false}
export function saveTrail(){try{localStorage.pixguideTrin=JSON.stringify(trail)}catch{persist=false}}
export function fixTrail(){
 const m=motifs.find(x=>x.id===trail.motiv)||motifs[0];trail.motiv=m.id;
 if(!m.filtre.includes(trail.filter))trail.filter=m.filtre.find(f=>gear.filtre.includes(f))||m.filtre.find(f=>captures[f].kamera===captures[trail.filter]?.kamera)||m.filtre[0];
 if(!startsAt[trail.start])trail.start='stak';if(!toolsets[trail.vaerktoej]||trail.vaerktoej==='mit'&&!hasOwnModules())trail.vaerktoej='ind';
 if(!trail.forloeb||typeof trail.forloeb!=='object')trail.forloeb={};
}
export const stepsOf=f=>stepsFor(f.motiv,f.filter,f.start,f.vaerktoej,gear.moduler);
const currentSteps=()=>stepsOf(trail);
// Det gemte for det valgte forløb: afkrydsede trin og det trin, man står ved. Begge dele er trin-id'er.
function record(){
 const project=active();if(project)return project;
 const key=[trail.motiv,trail.filter,trail.start,trail.vaerktoej].join('-');
 let r=trail.forloeb[key];
 if(!r||!Array.isArray(r.gjort)){
  r=trail.forloeb[key]={gjort:[],staar:null};
  // Før 1.7.1 blev kun et trinnummer gemt.
  const old=+trail.naaet?.[key]||0,steps=currentSteps();
  if(old){r.gjort=steps.slice(0,old).map(s=>s.id);r.staar=steps[old]?.id||'slut';delete trail.naaet[key]}
 }
 return r;
}
// Trinets plads i forløbet. Er trinet udgået, bruges det første, der mangler.
function position(steps,r){
 if(r.staar==='slut')return steps.length;
 const at=steps.findIndex(s=>s.id===r.staar);
 return at>=0?at:r.staar?Math.max(0,steps.findIndex(s=>!r.gjort.includes(s.id))):0;
}

const trailHash=()=>'trin/'+trail.motiv+'-'+trail.filter;
export const badge={betalt:'Betalt',gratis:'Gratis tilføjelse',indbygget:'Indbygget'};
const months=['jan.','feb.','marts','april','maj','juni','juli','aug.','sep.','okt.','nov.','dec.'];
const when=d=>d?months[+d.slice(5)-1]+' '+d.slice(0,4):'dato ikke oplyst';

// Vælger et forløb ud fra en adresse. Med et trin-id vælges også trinet, hvis det findes i forløbet.
export function openStep(motiv,filter,id){
 if(!motifs.some(m=>m.id===motiv))return false;
 // Et link til et andet forløb må ikke ændre det billede, man arbejder på.
 if(trail.motiv!==motiv||captures[filter]&&trail.filter!==filter)leave();
 trail.motiv=motiv;if(captures[filter])trail.filter=filter;fixTrail();
 const f=id&&flowWith(trail.motiv,trail.filter,id);
 if(f){if(trail.start!==f.start||trail.vaerktoej!==f.vaerktoej)leave();trail.start=f.start;trail.vaerktoej=f.vaerktoej;record().staar=id;saveProjects()}
 saveTrail();return !!f;
}
// Kort navn på det trin, man står ved. Bruges på tilbageknappen.
export function trailStep(){
 fixTrail();
 const steps=currentSteps(),n=position(steps,record()),s=steps[n];
 return s?'trin '+(n+1)+': '+s.titel:'Trin for trin';
}
const bigScreen=()=>matchMedia('(min-width:1100px)').matches;
const phasesIn=steps=>Object.keys(phases).filter(p=>steps.some(s=>s.fase===p));
const stepState=(j,n,isDone)=>'class="'+(j===n?'current ':'')+(isDone?'done':'')+'"'+(j===n?' aria-current="step"':'');

// Smalt overblik: fasernes navne og et tal pr. trin, så vejledningen kan ses samtidig.
function miniMap(steps,n,done){
 const used=phasesIn(steps),cut=used.indexOf('straek');
 return '<ol class="mini" id="miniMap" aria-label="Overblik over processen">'+used.map((p,c)=>'<li class="'+(p===steps[n]?.fase?'her ':'')+(cut>=0&&c>=cut||trail.start==='strakt'?'strakt':'')+'"><b>'+phases[p]+'</b><div>'
  +steps.map((s,j)=>s.fase!==p?'':'<button data-step="'+j+'" '+stepState(j,n,done.has(s.id))+' aria-label="Trin '+(j+1)+': '+s.titel+(done.has(s.id)?', færdigt':'')+'" title="'+s.titel+'">'+(done.has(s.id)?'✓':j+1)+'</button>').join('')+'</div></li>').join('')+'</ol>';
}
// Hele forløbet som et kort: faser fra venstre mod højre, og under dem de billeder, der behandles for sig.
function flowMap(steps,n,done){
 const used=phasesIn(steps),col=s=>used.indexOf(s.fase)+1,cut=used.indexOf('straek')+1;
 const tag=(t,ud)=>'<i class="spor '+t+'">'+(ud?'↓ ':'↑ ')+tracks[t][0]+(ud?' for sig':' på igen')+'</i>';
 const lanes=Object.keys(tracks).map(t=>[t,steps.find(s=>s.ud.includes(t)),steps.find(s=>s.ind.includes(t))]).filter(l=>l[1]&&l[2]);
 return '<div class="kort-flow" id="flowMap" style="--n:'+used.length+'">'
  +(cut?'<p class="band" style="grid-column:1/'+cut+'">Linear</p><p class="band strakt" style="grid-column:'+cut+'/-1">Non-Linear</p>':'')
  +'<ol>'+used.map(p=>'<li'+(p===steps[n]?.fase?' class="her"':'')+'><h2>'+phases[p]+'</h2>'+(p==='straek'?'<p class="skift">Herfra er billedet Non-Linear</p>':'')+'<ol>'
   +steps.map((s,j)=>s.fase!==p?'':'<li><button data-step="'+j+'" '+stepState(j,n,done.has(s.id))+'><b>'+(done.has(s.id)?'✓':j+1)+'</b><span>'+s.titel+'<small>'+breakable(baseName(favIds.indexOf(s.tool)))+'</small>'+s.ud.map(t=>tag(t,1)).join('')+s.ind.map(t=>tag(t,0)).join('')+'</span></button></li>').join('')+'</ol></li>').join('')+'</ol>'
  +lanes.map(([t,a,b])=>'<p class="bane '+t+'" style="grid-column:'+col(a)+'/'+(col(b)+1)+'"><span>'+tracks[t][1]+'</span></p>').join('')+'</div>';
}

function pick(name,label,options,value,mine){
 const row=([v,t])=>'<option value="'+v+'"'+(v===value?' selected':'')+'>'+t+'</option>',own=mine?options.filter(o=>mine.includes(o[0])):[],rest=options.filter(o=>!own.includes(o));
 const html=own.length&&rest.length?'<optgroup label="Mit udstyr">'+own.map(row).join('')+'</optgroup><optgroup label="Andet">'+rest.map(row).join('')+'</optgroup>':options.map(row).join('');
 return '<label>'+label+'<select data-pick="'+name+'">'+html+'</select></label>';
}
function choicesHtml(m,kamera){
 const {motiv,filter,start,vaerktoej}=trail;
 const kameraer=Object.entries(cameras).filter(([k])=>m.filtre.some(f=>captures[f].kamera===k));
 return '<div class="choices">'+pick('motiv','Motiv',motifs.map(x=>[x.id,x.navn]),motiv)+pick('kamera','Kamera',kameraer,kamera,gear.filtre.map(f=>captures[f].kamera))
  +pick('filter','Filtre',m.filtre.filter(f=>captures[f].kamera===kamera).map(f=>[f,captures[f].navn]),filter,gear.filtre)
  +pick('start','Start med',Object.entries(startsAt),start)+pick('vaerktoej','Moduler',Object.entries(toolsets).filter(([k])=>k!=='mit'||hasOwnModules()),vaerktoej)+'</div>';
}
// Hvilket billede man arbejder på, eller muligheden for at gemme forløbet som et.
const projectHtml=p=>'<div class="working">'+(p?'<span>Billede: <b>'+esc(p.navn)+'</b></span><button class="sq" data-view="billeder">Mine billeder</button><button class="sq" id="leave">Luk billedet</button>'
 :'<form id="keep"><input id="keepName" maxlength="80" aria-label="Navn på billedet" placeholder="Navn på dit billede" autocomplete="off"><button class="sq">Gem som billede</button></form>')+'<button class="sq" id="printList">Tjekliste</button></div>';
function stepHtml(s,n,total,isDone,project){
 const i=favIds.indexOf(s.tool),pro=/xterminator/.test(s.tool),extraScript=!pro&&data[i][0]==='Tilføjelse',out=u=>u.startsWith('http');
 return '<small>Trin '+(n+1)+' af '+total+(isDone?' · Færdigt':'')+'</small><h2>'+s.titel+'</h2><button class="tool">'+breakable(baseName(i))+' '+icon(4)+'</button>'+(pro?'<span class="art betalt">Betalt modul fra RC Astro</span>':extraScript?'<span class="art gratis">Ekstra script</span>':'')
  +'<p>'+s.tekst+'</p><aside><b>Forslag til start</b>'+s.forslag+'</aside><h3>Kontrollér resultatet</h3><p>'+s.kontrol+'</p>'
  +(s.alt.length?'<h3>Andre værktøjer</h3><div class="alts">'+s.alt.map((a,j)=>[a,j]).sort((x,y)=>ownsAlt(y[0])-ownsAlt(x[0])).map(([a,j])=>'<button data-alt="'+j+'"'+(out(a[2])?' title="Åbner i en ny fane"':'')+'>'+a[0]+(out(a[2])?' ↗':'')+'<span class="art '+a[1]+'">'+badge[a[1]]+'</span>'+(ownsAlt(a)?'<span class="art har">Har du</span>':'')+'</button>').join('')+'</div>':'')
  +(project?'<label class="note">Mine værdier og noter<textarea id="note-text" maxlength="2000" rows="3" placeholder="Fx Amount 0,18 og Kernel Radius 48">'+esc(project.noter[s.id]||'')+'</textarea></label>':'')
  +'<div class="row"><button id="prev"'+(n?'':' disabled')+'>Tilbage</button><span class="row">'+(isDone?'<button id="undo">Fjern flueben</button>':'<button id="skip">Spring over</button>')+'<button id="forward">'+(isDone?'Næste trin':'Færdig, næste trin')+'</button></span></div>';
}
function endHtml(steps,done){
 const left=steps.filter(s=>!done.has(s.id));
 return '<small>Sidste trin er nået</small><h2>'+(left.length?'Der er '+left.length+' trin uden flueben':'Dit billede er færdigt')+'</h2><p>'+(left.length?'Det er helt i orden at springe trin over. Klik på et trin, hvis du vil tilbage til det.':'Du har gennemgået alle trin. Vælg et nyt motiv ovenfor, eller start forfra.')+'</p>'
  +(left.length?'<div class="alts">'+left.map(s=>'<button data-step="'+steps.indexOf(s)+'">'+(steps.indexOf(s)+1)+' · '+s.titel+'</button>').join('')+'</div>':'')
  +'<div class="row"><button id="prev">Tilbage</button><button id="forward">Start forfra</button></div>';
}

export function workflow(){
 fixTrail();
 const {motiv,filter}=trail,m=motifs.find(x=>x.id===motiv),kamera=captures[filter].kamera;
 const steps=currentSteps(),project=active(),r=record(),done=new Set(r.gjort.filter(id=>steps.some(s=>s.id===id))),total=steps.length,n=position(steps,r),end=n===total,s=steps[n],open=trail.kort===true;
 const guides=objectGuides[motiv].filter(g=>g[3]==='begge'||g[3]===kamera);
 $('#status').textContent=m.navn+' · '+cameras[kamera].toLowerCase();
 $('#tools').innerHTML=projectHtml(project);
 list.innerHTML='<div class="flow">'+choicesHtml(m,kamera)
  +'<div class="progress"><span>'+done.size+' af '+total+' trin færdige</span><progress max="'+total+'" value="'+done.size+'" aria-label="Fremdrift"></progress><button class="sq" id="mapToggle" aria-expanded="'+open+'">'+(open?'Vis kort overblik':'Vis hele processen')+'</button></div>'
  +(open?flowMap(steps,n,done):miniMap(steps,n,done))
  +'<div class="work"><article tabindex="-1">'+(end?endHtml(steps,done):stepHtml(s,n,total,done.has(s.id),project))+'</article>'
  +'<div class="rail">'+steps.map((d,j)=>'<button data-step="'+j+'" '+stepState(j,n,done.has(d.id))+'><b>'+(done.has(d.id)?'✓':j+1)+'</b>'+d.titel+'</button>').join('')+'</div></div>'
  +'<h2 class="gh">De bedste vejledninger · '+m.navn+'</h2><p class="gn">Udvalgt '+guidesChecked+' til '+cameras[kamera].toLowerCase()+'. De fleste er på engelsk. Nogle bruger betalte moduler.</p><div class="guides">'
  +guides.map(g=>'<a href="'+g[1]+'" target="_blank" rel="noopener"><small>'+(g[2]==='video'?'Video':'Artikel')+' · '+when(g[4])+'</small><b>'+g[0]+'</b><span>'+g[5]+'</span></a>').join('')+'</div>'
  +'<div class="newsbox"><h2>Bruger du den nyeste PixInsight?</h2><p>Trinene er skrevet til 1.9.6 build '+news[0].build+'. Modellerne til MLDenoise og MLStarExtraction hentes særskilt.</p><button class="sq" id="seeNews">Se nyheder og opdatering</button></div>'
  +'<p>'+(persist?'Dine flueben gemmes i denne browser.':'Lagring er slået fra. Dine flueben huskes kun i denne fane.')+' Tallene er udgangspunkter. Prøv dem på en kopi, og spring et trin over, hvis billedet ikke bliver bedre.</p></div>';

 list.querySelectorAll('[data-pick]').forEach(el=>el.onchange=()=>{
  const name=el.dataset.pick;
  if(name==='kamera')trail.filter=m.filtre.find(f=>captures[f].kamera===el.value);else trail[name]=el.value;
  fixTrail();toProject();saveTrail();keepRoute(trailHash());workflow();list.querySelector('[data-pick="'+name+'"]').focus();
 });
 const save=()=>{saveTrail();if(project)touch(project)};
 const move=to=>{r.staar=steps[to]?.id||'slut';save();workflow();$('.work article').focus({preventScroll:true});$(open||!bigScreen()?'.work':'.progress').scrollIntoView({block:'start'})};
 const tick=on=>{r.gjort=r.gjort.filter(id=>id!==s.id);if(on)r.gjort.push(s.id)};
 $('#mapToggle').onclick=()=>{trail.kort=!open;saveTrail();workflow();$('#mapToggle').focus()};
 $('#seeNews').onclick=()=>go('nyt');
 $('#printList').onclick=()=>printList(steps,trail,r,project?.navn);
 if($('#leave'))$('#leave').onclick=()=>{leave();saveTrail();workflow();$('#keepName').focus()};
 if($('#keep'))$('#keep').onsubmit=e=>{
  e.preventDefault();
  if(createProject($('#keepName').value,r)){workflow();$('.working .sq').focus()}else $('#keepName').focus();
 };
 $('#prev').onclick=()=>move(n-1);
 list.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>move(+b.dataset.step));
 if(end){$('#forward').onclick=()=>{r.gjort=[];move(0)};return}
 $('#forward').onclick=()=>{tick(true);move(n+1)};
 if($('#skip'))$('#skip').onclick=()=>move(n+1);
 if($('#undo'))$('#undo').onclick=()=>{tick(false);move(n)};
 if($('#note-text'))$('#note-text').oninput=e=>{const t=e.target.value;if(t.trim())project.noter[s.id]=t;else delete project.noter[s.id];touch(project)};
 const i=favIds.indexOf(s.tool);
 $('.tool').onclick=()=>openItem(i);
 list.querySelectorAll('[data-alt]').forEach(b=>b.onclick=()=>{
  const to=s.alt[+b.dataset.alt][2];
  to.startsWith('pack:')?go('tilfoejelser/'+to.slice(5)):to.startsWith('http')?window.open(to,'_blank','noopener'):openItem(favIds.indexOf(to));
 });
 const ex=examples.findIndex(e=>baseName(i)===e[0]);
 if(ex>=0){$('.work aside').insertAdjacentHTML('beforebegin','<button id="see">Se før og efter →</button>');$('#see').onclick=()=>enterVisual(ex)}
}
