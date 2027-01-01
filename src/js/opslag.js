// Udseende pr. type, så farve og ikon altid betyder det samme.
import {data, favIds, menus} from './katalogdata.js';
import {packLinks, packs} from '../data/tilfoejelser.js';
import {newsFor, stepHash, usedIn} from './koblinger.js';
import {$, dlg, fav, icon, input, list} from './grundlag.js';
import {render, replaceRoute} from './visning.js';
import {examples} from '../data/eksempler.js';
import {app} from './tilstand.js';

export const types={Betjening:['#8ebffd',5],Proces:['#74e3d5',6],Script:['#bba5ff',9],'Tilføjelse':['#ffbf86',8]};

// Menusti. Kun stier med en kilde står i katalog.json; ellers bruges den generelle vej, som altid gælder.
export function menuFor(i){
 const [type,,name]=data[i],base=name.split(' · ')[0],pack=packs.find(p=>p.key===packLinks[base]);
 if(menus[i])return menus[i];
 if(type==='Proces'||pack?.kind==='Modul')return 'Process → All Processes → '+base;
 if(type==='Script'||pack?.kind==='Scripts')return 'Menuen Script. Undermenuen kan variere med versionen.';
 return '';
}

// Relaterede: værktøjer nævnt i teksten først, derefter naboer i samme emne.
// Lange navne må kun deles mellem ordene: Dynamic|Background|Extraction.
export const breakable=name=>name.replace(/([a-z])(?=[A-Z])/g,'$1<wbr>');
export const baseName=i=>data[i][2].split(' · ')[0];
const nameForms=data.map(d=>d[2].split(' · ').filter(n=>/^[A-Za-z0-9]+$/.test(n)&&(/[a-z0-9][A-Z]/.test(n)||/^[A-Z]{3,}$/.test(n))));
const mentions=(i,j)=>nameForms[j].some(n=>new RegExp('(^|[^A-Za-z0-9])'+n+'($|[^A-Za-z0-9])').test(data[i][3]+' '+data[i][4]));
export function related(i){
 return data.map((d,j)=>[j,(mentions(i,j)?100:0)+(mentions(j,i)?50:0)+(d[1]===data[i][1]?20-Math.min(10,Math.abs(i-j)):0)])
  .filter(([j,s])=>j!==i&&s).sort((a,b)=>b[1]-a[1]).slice(0,4).map(r=>r[0]);
}

export const isFav=i=>fav.has(favIds[i]);
export function mark(i){return isFav(i)?'Fjern fra favoritter':'Gem som favorit'}
function saveFav(){try{localStorage.pixguideFavoritter=JSON.stringify([...fav])}catch{$('footer span').textContent='Favoritter gemmes kun, mens denne side er åben.'}}
export function toggle(i){
 isFav(i)?fav.delete(favIds[i]):fav.add(favIds[i]);
 saveFav();
 const button=list.querySelector('[data-f="'+i+'"]');
 if(app.mode===1){
  // Kortet forsvinder fra listen. Flyt fokus til det næste, så tastaturbrugere ikke starter forfra.
  const all=[...list.querySelectorAll('.mark')],at=all.indexOf(button),focused=document.activeElement===button;
  render();
  if(focused){const left=[...list.querySelectorAll('.mark')];(left[Math.min(at,left.length-1)]||input).focus()}
 }else if(button){
  button.setAttribute('aria-pressed',isFav(i));button.setAttribute('aria-label',mark(i)+' · '+data[i][2]);
 }
}

export function showItem(i){
 app.active=i;
 const [type,topic,name,info,tip]=data[i],menu=menuFor(i),key=packLinks[baseName(i)];
 dlg.style.setProperty('--c',types[type][0]);
 $('#itemType').innerHTML=icon(types[type][1])+'<small>'+type+' · '+topic+'</small>';
 $('#itemName').innerHTML=breakable(name);$('#itemInfo').textContent=info;
 $('#itemTip').innerHTML='<b>Godt råd</b>'+tip;
 $('#itemMenu').hidden=!menu;$('#itemMenu').innerHTML='<b>Find det i PixInsight</b>'+menu;
 $('#showExample').hidden=app.mode===4||!examples.some(e=>name.startsWith(e[0]));
 $('#findPack').hidden=!key;
 $('#itemRelated').innerHTML='<b>Se også</b>'+related(i).map(j=>'<button data-rel="'+j+'">'+breakable(baseName(j))+'</button>').join('');
 const used=usedIn(favIds[i]),builds=newsFor(favIds[i]);
 $('#itemUse').hidden=!used.length&&!builds.length;
 $('#itemUse').innerHTML='<b>Her møder du det</b>'+used.slice(0,4).map(({s,f})=>'<button data-go="'+stepHash(f,s.id)+'">'+icon(5)+s.titel+'</button>').join('')
  +builds.map(b=>'<button data-go="nyt/'+b+'">'+icon(10)+'Ændret i build '+b+'</button>').join('');
 $('#save').innerHTML=icon(1)+mark(i);$('#save').setAttribute('aria-pressed',isFav(i));
 $('#shareItem').textContent='Kopiér link';
 if(!dlg.open)dlg.showModal();
 dlg.scrollTop=0;
}
export async function copyText(text,button,done){
 const before=button.textContent;
 try{await navigator.clipboard.writeText(text);button.textContent=done}
 catch{button.textContent='Kunne ikke kopiere'}
 setTimeout(()=>{if(button.isConnected)button.textContent=before},2500);
}
export const appUrl=()=>location.protocol==='file:'?'https://astroquist.github.io/pixinsight-guide/':location.origin+location.pathname;

// Favoritter mellem enheder: et link eller en fil med de faste id'er.
function readIds(text){
 try{const v=JSON.parse(text);return (Array.isArray(v)?v:v.favoritter).filter(id=>favIds.includes(id))}catch{return []}
}
function addFavs(ids){const n=ids.filter(id=>!fav.has(id)).length;ids.forEach(id=>fav.add(id));saveFav();return n}
export function favTools(){
 const box=document.createElement('div');box.id='favTools';
 box.innerHTML=(fav.size?'<button id="favLink" class="sq">Kopiér link til anden enhed</button><button id="favSave" class="sq">Gem som fil</button>':'')
  +'<label class="sq">Hent fra fil<input type="file" accept=".json,application/json"></label><span role="status"></span>';
 list.append(box);
 const status=box.querySelector('span');
 if(fav.size){
  $('#favLink').onclick=e=>copyText(appUrl()+'#hent/'+[...fav].join(','),e.target,'Kopieret. Åbn det på den anden enhed');
  $('#favSave').onclick=()=>download(JSON.stringify({app:'PixGuide',favoritter:[...fav]},null,1),'application/json','pixguide-favoritter.json');
 }
 box.querySelector('input').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  const ids=file.size<1e6?readIds(await file.text()):[];
  if(!ids.length){status.textContent='Filen indeholder ingen favoritter fra PixGuide.';return}
  const n=addFavs(ids);render();
  $('#favTools span').textContent=n?n+(n===1?' favorit':' favoritter')+' tilføjet.':'Du har allerede alle favoritterne i filen.';
 };
}
export function offerFavs(ids){
 const box=document.createElement('div');box.id='favOffer';
 const n=ids.filter(id=>!fav.has(id)).length;
 box.innerHTML='<p>'+(n?'Linket indeholder '+n+(n===1?' ny favorit':' nye favoritter')+'. Dine egne bliver bevaret.':'Der er ingen nye favoritter i linket.')+'</p>'+(n?'<button id="favYes">Tilføj</button>':'')+'<button id="favNo" class="sq">'+(n?'Nej tak':'OK')+'</button>';
 list.prepend(box);
 if(n)$('#favYes').onclick=()=>{addFavs(ids);replaceRoute('favoritter')};
 $('#favNo').onclick=()=>replaceRoute('favoritter');
}
export function download(text,type,name){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
