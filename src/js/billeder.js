// Mine billeder: et gemt forløb pr. billede med egne flueben og noter. Alt ligger i browseren.
import {cameras, captures, motifs, startsAt, toolsets} from '../data/forloeb.js';
import {$, esc, list} from './grundlag.js';
import {download} from './opslag.js';
import {go} from './visning.js';
import {saveTrail, stepsOf, trail} from './trin.js';

// test() gør alt til tekst, så undefined ville blive godtaget som ordet "undefined".
const fits=(v,form)=>typeof v==='string'&&form.test(v);
const stepId=/^[a-z-]{1,40}$/;
const text=(v,max)=>typeof v==='string'?v.slice(0,max):'';
// Kun kendte felter slipper ind, også fra en fil.
function cleanProject(p){
 const m=motifs.find(x=>x.id===p?.motiv);
 if(!m||!m.filtre.includes(p.filter)||!text(p.navn,80).trim())return null;
 const noter={};
 for(const [id,t] of Object.entries(p.noter&&typeof p.noter==='object'?p.noter:{}))if(stepId.test(id)&&text(t,2000).trim())noter[id]=text(t,2000);
 return {id:fits(p.id,/^[a-z0-9]{6,20}$/)?p.id:newId(),navn:text(p.navn,80).trim(),motiv:p.motiv,filter:p.filter,start:startsAt[p.start]?p.start:'stak',vaerktoej:toolsets[p.vaerktoej]?p.vaerktoej:'ind',
  gjort:Array.isArray(p.gjort)?[...new Set(p.gjort)].filter(x=>fits(x,stepId)):[],staar:fits(p.staar,stepId)?p.staar:null,noter,aendret:fits(p.aendret,/^\d{4}-\d\d-\d\d$/)?p.aendret:today()};
}
const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const shownDate=d=>d.split('-').reverse().map(Number).join('.');

export const store={aktiv:null,liste:[]};
let stored=true;
try{
 const saved=JSON.parse(localStorage.pixguideBilleder||'{}');
 store.liste=(Array.isArray(saved.liste)?saved.liste:[]).map(cleanProject).filter(Boolean);
 store.aktiv=store.liste.some(p=>p.id===saved.aktiv)?saved.aktiv:null;
}catch{stored=false}
export function saveProjects(){try{localStorage.pixguideBilleder=JSON.stringify(store)}catch{stored=false}}
export const active=()=>store.liste.find(p=>p.id===store.aktiv);
// Valgene i Trin for trin og det aktive billede følges ad.
const same=p=>['motiv','filter','start','vaerktoej'].every(k=>p[k]===trail[k]);
export function toProject(){const p=active();if(p&&!same(p)){for(const k of ['motiv','filter','start','vaerktoej'])p[k]=trail[k];touch(p)}}
export function touch(p){p.aendret=today();saveProjects()}
export function leave(){store.aktiv=null;saveProjects()}
export function openProject(id){
 store.aktiv=id;const p=active();
 for(const k of ['motiv','filter','start','vaerktoej'])trail[k]=p[k];
 saveProjects();saveTrail();
}
// Ved start følger valgene det billede, man sidst arbejdede på.
export function resume(){if(active())openProject(store.aktiv)}
export function createProject(navn,from){
 const p=cleanProject({navn,motiv:trail.motiv,filter:trail.filter,start:trail.start,vaerktoej:trail.vaerktoej,gjort:[...from.gjort],staar:from.staar,noter:{}});
 if(!p)return null;
 store.liste.unshift(p);store.aktiv=p.id;saveProjects();return p;
}

export function projectsView(message=''){
 $('#status').textContent=store.liste.length?store.liste.length+(store.liste.length===1?' billede':' billeder'):'Gem et forløb pr. billede';
 const motif=p=>motifs.find(m=>m.id===p.motiv).navn;
 list.innerHTML='<div class="flow"><p class="nintro">Et billede husker sit motiv, dine flueben og de værdier, du skriver undervejs. '+(stored?'Det gemmes kun i denne browser, så gem dem også som fil.':'Lagring er slået fra, så billederne forsvinder, når fanen lukkes.')+'</p>'
  +'<form class="boks" id="newProject"><label>Navn på nyt billede<input id="projectName" maxlength="80" placeholder="Fx Veil Nebula, august" autocomplete="off"></label><button class="main">Opret</button><p>Begynder med det motiv og de filtre, der er valgt nu: '+motifs.find(m=>m.id===trail.motiv).navn+' · '+captures[trail.filter].navn+'. Du kan ændre dem bagefter.</p></form>'
  +'<div class="projects">'+store.liste.map(p=>{
   const steps=stepsOf(p),done=steps.filter(s=>p.gjort.includes(s.id)).length,notes=Object.keys(p.noter).length;
   return '<article data-project="'+p.id+'"><small>'+motif(p)+'</small><h2>'+esc(p.navn)+'</h2><p>'+cameras[captures[p.filter].kamera]+' · '+captures[p.filter].navn+'<br>'+done+' af '+steps.length+' trin færdige'+(notes?' · '+notes+(notes===1?' note':' noter'):'')+' · ændret '+shownDate(p.aendret)+'</p><progress max="'+steps.length+'" value="'+done+'" aria-label="Fremdrift for '+esc(p.navn)+'"></progress>'
    +'<div class="alts"><button class="main" data-do="open">'+(p.id===store.aktiv?'Fortsæt':'Åbn')+'</button><button data-do="rename">Omdøb</button><button data-do="delete">Slet</button></div></article>';
  }).join('')+'</div>'
  +'<div id="favTools">'+(store.liste.length?'<button class="sq" id="projectsSave">Gem alle som fil</button>':'')+'<label class="sq">Hent fra fil<input type="file" id="projectsLoad" accept=".json,application/json"></label><span role="status">'+esc(message)+'</span></div></div>';
 $('#newProject').onsubmit=e=>{
  e.preventDefault();
  if(createProject($('#projectName').value,{gjort:[],staar:null}))go('trin');else $('#projectName').focus();
 };
 list.querySelector('.projects').onclick=e=>{
  const b=e.target.closest('[data-do]');if(!b)return;
  const card=b.closest('[data-project]'),p=store.liste.find(x=>x.id===card.dataset.project);
  if(b.dataset.do==='open'){openProject(p.id);go('trin')}
  if(b.dataset.do==='rename'){
   card.querySelector('h2').innerHTML='<input class="rename" aria-label="Nyt navn" maxlength="80" value="'+esc(p.navn)+'">';
   const input=card.querySelector('.rename');input.focus();input.select();
   let cancelled=false;
   input.onkeydown=k=>{if(k.key==='Enter')input.blur();if(k.key==='Escape'){cancelled=true;input.blur()}};
   input.onblur=()=>{if(!cancelled&&input.value.trim()){p.navn=input.value.trim().slice(0,80);touch(p)}projectsView()};
  }
  // To tryk, så et billede ikke slettes ved et uheld.
  if(b.dataset.do==='delete'){
   if(!b.classList.contains('sure')){b.classList.add('sure');b.textContent='Slet helt?';b.onblur=()=>{b.classList.remove('sure');b.textContent='Slet'};return}
   b.onblur=null;store.liste=store.liste.filter(x=>x!==p);if(store.aktiv===p.id)store.aktiv=null;saveProjects();projectsView('Billedet er slettet.');
  }
 };
 if($('#projectsSave'))$('#projectsSave').onclick=()=>download(JSON.stringify({app:'PixGuide',billeder:store.liste},null,1),'application/json','pixguide-billeder.json');
 $('#projectsLoad').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  let found=[];
  try{const v=JSON.parse(file.size<5e6?await file.text():'');found=(Array.isArray(v)?v:v.billeder).map(cleanProject).filter(Boolean)}catch{}
  // Findes billedet i forvejen, beholdes ens eget, og det fra filen kommer ind som en kopi, hvis det er anderledes.
  let n=0;
  for(const p of found){
   const mine=store.liste.find(x=>x.id===p.id);
   if(mine&&JSON.stringify(mine)===JSON.stringify(p))continue;
   if(mine){p.id=newId();p.navn=(p.navn+' (fra fil)').slice(0,80)}
   store.liste.push(p);n++;
  }
  saveProjects();projectsView(n?n+(n===1?' billede':' billeder')+' hentet.':found.length?'Du har allerede billederne i filen.':'Filen indeholder ingen billeder fra PixGuide.');
 };
}
