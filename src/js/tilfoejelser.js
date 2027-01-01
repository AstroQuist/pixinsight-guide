import {extra, packs, packsChecked, videoCount} from '../data/tilfoejelser.js';
import {parseQuery, search} from './soegning.js';
import {packDocs} from './indeks.js';
import {stepHash, usedIn} from './koblinger.js';
import {$, icon, list} from './grundlag.js';
import {ownsPack} from './udstyr.js';
import {app} from './tilstand.js';

const packLink=(label,url)=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+label+' ↗</a>';

// Det vigtigste står på kortet. Resten foldes ud, så listen er til at overskue på en telefon.
function packCard(p,open){
 const section=(titel,html)=>html?'<h3>'+titel+'</h3>'+html:'',links=l=>'<div class="pref">'+l.map(([n,u])=>packLink(n,u)).join('')+'</div>',used=usedIn('pack:'+p.key).slice(0,5);
 return '<article class="pack"><div class="ptop"><span class="fee '+(p.paid?'paid':'')+'">'+p.label+'</span><span>'+(ownsPack(p.key)?'Har du · ':'')+p.kind+'</span></div><h2>'+p.title+'</h2><div class="maker">'+p.maker+'</div>'
  +'<p>'+p.why+'</p>'+(p.warn?'<div class="pwarning">'+p.warn+'</div>':'')
  +'<button class="copyRepo" data-key="'+p.key+'">'+icon(2)+' Kopiér adresse</button><span class="copyStatus" role="status"></span>'
  +'<details'+(open?' open':'')+'><summary>Brug, videoer og links</summary>'
  +(p.rec?'<p><b>'+p.rec+'</b></p>':'')+'<p>'+p.use+'</p>'
  +section('Adresse til PixInsight','<code tabindex="0">'+p.repo+'</code><p>'+p.note+'</p><div class="pref">'+packLink('Website',p.site)+'</div>')
  +section('Pris',p.prices?'<div class="prices">'+p.prices.map(([n,v])=>'<div><b>'+n+'</b><span>'+v+' USD</span></div>').join('')+'Listepris pr. licens. Tjek den aktuelle pris hos RC Astro.</div>':'')
  +section('Bruges i Trin for trin',used.length?'<div class="links">'+used.map(({s,f})=>'<button data-go="'+stepHash(f,s.id)+'">'+s.titel+'</button>').join('')+'</div>':'')
  +section(p.tools?p.tools.length+' værktøjer':'',p.tools?'<ul>'+p.tools.map(n=>'<li>'+n+'</li>').join('')+'</ul>':'')
  +section('YouTube',p.videos.length?'<div class="yt">'+p.videos.map(([n,u])=>packLink(n,u)).join('')+'</div>':'')
  +section('Hvorfor er det med?','<p>'+p.proof+'</p>'+links(p.refs))+'</details></article>';
}
export function addons(){
 list.innerHTML='<div class="pintro"><div><small>Gennemgået '+packsChecked+'</small><h1>Tilføjelser</h1><p>'+packs.length+' moduler og scripts · '+videoCount+' YouTube-videoer · '+new Set(packs.map(p=>p.repo)).size+' installationsadresser</p></div><button id="installHelp">Sådan installerer du '+icon(4)+'</button></div><details id="phelp"><summary>Installation og opdateringer</summary><ol><li>Kopiér adressen fra det ønskede kort. Tilføj kun hver adresse én gang.</li><li>Åbn <b>Resources → Updates → Manage Repositories</b> i PixInsight. Vælg <b>Add</b>, indsæt hele adressen og bekræft med <b>OK</b>.</li><li>Vælg <b>Resources → Updates → Check for Updates</b>. Gennemgå de tilbudte pakker og følg vejledningen til genstart.</li><li>Find moduler under <b>Process</b> og scripts under <b>Script</b>. Kontrollér udviklerens versionskrav, hvis en pakke mangler.</li></ol><p>En repository-URL er en adresse til opdateringer. Den behøver ikke vise en hjemmeside i browseren. Videoerne viser arbejdsgange, og nogle er lavet med ældre udgaver. Brug adresserne på kortene, og kontrollér versionskravene. Kontrollér altid kilden, og behold store bogstaver og eventuel afsluttende skråstreg.</p></details><div class="pfilter"><label>Søg<input type="search" placeholder="Fx EZ, GAME eller FAME" id="ps"></label>'+[['Alle priser','Gratis','Betaling','Gratis basis'],['Alle typer','Modul','Scripts'],['Alle opgaver',...[...new Set(packs.flatMap(p=>p.tags))].sort((a,b)=>a.localeCompare(b,'da'))]].map((values,i)=>'<label>'+['Pris','Type','Opgave'][i]+'<select>'+values.map((v,j)=>'<option value="'+(j?v:'')+'">'+v+'</option>').join('')+'</select></label>').join('')+'</div><div id="plinks"><button id="recent" aria-pressed="false">Nye opslag · '+extra.length+'</button><button id="videos" aria-pressed="false">Med YouTube</button><button id="bundles" aria-pressed="false">Med værktøjsliste</button></div><div class="pcount"><b role="status"></b><button id="clearP">Nulstil filtre</button></div><div class="pgrid"></div><details class="pcriteria"><summary>Hvordan er værktøjerne valgt?</summary><p>Udvalget bygger på gentagne henvisninger i astrofotografers vejledninger, brugerdiskussioner og faglige oversigter. Hvert kort viser eksempler. Ved nye udgaver kan omtalen gælde den oprindelige metode eller det oprindelige script. Videoer er udvalgt efter titel, beskrivelse og tilgængelige kapiteloplysninger. Rækkefølgen er en redaktionel anbefaling til deep-sky-fotografering. Der findes ikke sammenlignelige installationstal for alle udvidelser.</p><p>Gennemgået '+packsChecked+' ud fra udviklernes vejledninger og tilgængelige pakkelister. En versionsangivelse i pakkelisten viser, hvilke installationer pakken tilbydes til. Der er ikke udført en prøveinstallation. Priser og kompatibilitet kan ændre sig. Gratis betyder uden købspris til brug i PixInsight. Selve PixInsight kræver egen licens.</p></details>';
 const toggles=[...list.querySelectorAll('#plinks button')],isOn=i=>toggles[i].getAttribute('aria-pressed')==='true';
 toggles.forEach((b,i)=>b.onclick=()=>{b.setAttribute('aria-pressed',!isOn(i));refresh()});
 const controls=[...list.querySelectorAll('.pfilter input,.pfilter select')];
 function refresh(){
 app.packFilters=controls.map(c=>c.value);
 const [q,fee,kind,tag]=app.packFilters;
 const {words,corrected}=parseQuery(q),order=words.length?search(packDocs,words).all:packs.map((_,i)=>i);
 const found=order.map(i=>packs[i]).filter(p=>(!isOn(0)||extra.includes(p))&&(!isOn(1)||p.videos.length)&&(!isOn(2)||p.tools)&&(!kind||p.kind===kind)&&(!fee||(fee==='Gratis basis'?p.mixed:fee==='Betaling'?p.paid:!p.paid||p.mixed))&&(!tag||p.tags.includes(tag)));
 $('.pcount b').textContent=found.length+' af '+packs.length+' opslag'+(corrected&&found.length?' · viser "'+corrected+'"':'');
 $('.pgrid').innerHTML=found.map(p=>packCard(p,found.length===1)).join('')||'<p>Ingen match. Prøv et andet ord eller nulstil filtrene.</p>';
 }
 controls.forEach((c,i)=>{c.value=app.packFilters[i];c.oninput=refresh});
 $('#clearP').onclick=()=>{toggles.forEach(b=>b.setAttribute('aria-pressed',false));controls.forEach(c=>c.value='');refresh()};
 $('#installHelp').onclick=()=>{let h=$('#phelp');h.open=!h.open;if(h.open)h.scrollIntoView({block:'nearest'})};
 $('.pgrid').onclick=async e=>{
 const b=e.target.closest('.copyRepo');if(!b)return;
 const url=packs.find(p=>p.key===b.dataset.key).repo,info=b.nextElementSibling;
 try{await navigator.clipboard.writeText(url);info.textContent='Adressen er kopieret. Indsæt den i PixInsight.'}
 catch{const d=b.parentElement.querySelector('details'),r=document.createRange();d.open=true;r.selectNodeContents(d.querySelector('code'));const sel=getSelection();sel.removeAllRanges();sel.addRange(r);info.textContent='Adressen er markeret. Brug Kopiér eller Ctrl+C.'}
 };
 refresh()
}

