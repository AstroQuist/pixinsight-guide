// Find fejl: vælg det, du ser i billedet, og få årsag, løsning og det rigtige trin.
import {faultGroups, faults} from '../data/fejl.js';
import {$, icon, list} from './grundlag.js';
import {baseName} from './opslag.js';
import {favIds} from './katalogdata.js';
import {findSteps, stepHash} from './koblinger.js';
import {app} from './tilstand.js';

const faultCard=(f,open)=>{
 const steps=f.trin.map(id=>findSteps(s=>s.id===id)[0]);
 return '<details class="fault" id="fejl-'+f.id+'"'+(open?' open':'')+'><summary><h2>'+f.navn+'</h2><span>'+f.tegn+'</span></summary><h3>Hvorfor</h3><p>'+f.hvorfor+'</p><h3>Sådan retter du det</h3><ol>'+f.goer.map(g=>'<li>'+g+'</li>').join('')+'</ol>'
  +'<h3>Trin i processen</h3><div class="links">'+steps.map(({s,f:flow})=>'<button data-go="'+stepHash(flow,s.id)+'">'+icon(5)+s.titel+'</button>').join('')+'</div>'
  +'<h3>Værktøjer</h3><div class="links">'+f.vaerktoej.map(id=>'<button data-go="vaerktoej/'+id+'">'+baseName(favIds.indexOf(id))+'</button>').join('')+'</div></details>';
};
export function faultView(id){
 const chosen=faults.find(f=>f.id===id);
 if(chosen&&app.faultGroup&&app.faultGroup!==chosen.gruppe)app.faultGroup='';
 const shown=faults.filter(f=>!app.faultGroup||f.gruppe===app.faultGroup);
 $('#status').textContent='Hvad er galt med mit billede?';
 list.innerHTML='<div class="flow"><div class="nchips" role="group" aria-label="Område">'+[['','Alt'],...Object.entries(faultGroups)].map(([k,t])=>'<button data-group="'+k+'" aria-pressed="'+(k===app.faultGroup)+'">'+t+'</button>').join('')+'</div>'
  +shown.map(f=>faultCard(f,f===chosen)).join('')+'<p class="nintro">Prøv altid på en kopi. Rådene er vejledende og dækker de mest almindelige årsager.</p></div>';
 list.querySelectorAll('[data-group]').forEach(b=>b.onclick=()=>{app.faultGroup=b.dataset.group;faultView();list.querySelector('[data-group="'+app.faultGroup+'"]').focus()});
 if(chosen)$('#fejl-'+id).scrollIntoView({block:'start'});
}
