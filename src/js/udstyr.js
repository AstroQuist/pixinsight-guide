// Mit udstyr: filtre og installerede moduler. Valgene sorterer og former forløbene, men skjuler aldrig noget.
import {cameras, captures} from '../data/forloeb.js';
import {packs} from '../data/tilfoejelser.js';
import {$, list} from './grundlag.js';
import {resetCache} from './koblinger.js';
import {saveTrail, trail} from './trin.js';
import {toProject} from './billeder.js';

const RC={bxt:'BlurXTerminator',nxt:'NoiseXTerminator',sxt:'StarXTerminator'};
const clean=(v,ok)=>Array.isArray(v)?[...new Set(v)].filter(x=>ok.includes(x)):[];
export const gear={filtre:[],moduler:[]};
try{
 const saved=JSON.parse(localStorage.pixguideUdstyr||'{}');
 gear.filtre=clean(saved.filtre,Object.keys(captures));
 gear.moduler=clean(saved.moduler,[...Object.keys(RC),...packs.map(p=>p.key)]);
}catch{}
// Har man værktøjet bag et alternativ? Mål er 'pack:key'; RC Astro vælges pr. modul.
export const ownsAlt=([navn,,til])=>til==='pack:rc'?gear.moduler.some(m=>RC[m]===navn):til.startsWith('pack:')&&gear.moduler.includes(til.slice(5));
export const ownsPack=key=>key==='rc'?Object.keys(RC).some(m=>gear.moduler.includes(m)):gear.moduler.includes(key);
export const hasOwnModules=()=>Object.keys(RC).some(m=>gear.moduler.includes(m));

export function gearView(){
 $('#status').textContent='Vælg det, du har';
 const box=(slags,id,navn,note='')=>'<label class="check"><input type="checkbox" data-gear="'+slags+'" value="'+id+'"'+(gear[slags].includes(id)?' checked':'')+'><span>'+navn+(note?'<small>'+note+'</small>':'')+'</span></label>';
 list.innerHTML='<div class="flow"><p class="nintro">Vælg én gang, så følger Trin for trin med. Dine filtre står først, og trinene bruger de moduler, du har. Alt andet kan stadig vælges.</p>'
  +Object.entries(cameras).map(([k,navn])=>'<fieldset><legend>'+navn+'</legend><div class="checks">'+Object.entries(captures).filter(([,c])=>c.kamera===k).map(([id,c])=>box('filtre',id,c.navn)).join('')+'</div></fieldset>').join('')
  +'<fieldset><legend>Betalte moduler fra RC Astro</legend><div class="checks">'+Object.entries(RC).map(([id,navn])=>box('moduler',id,navn)).join('')+'</div></fieldset>'
  +'<fieldset><legend>Andre tilføjelser, jeg har installeret</legend><div class="checks">'+packs.filter(p=>p.key!=='rc').map(p=>box('moduler',p.key,p.title,p.label)).join('')+'</div></fieldset>'
  +'<div class="row gearEnd"><span id="gearStatus" role="status">Dine valg gemmes i denne browser.</span><button class="main" data-view="trin">Gå til forløbet</button></div></div>';
 list.querySelectorAll('[data-gear]').forEach(el=>el.onchange=()=>{
  const slags=el.dataset.gear,hadRC=hasOwnModules();
  gear[slags]=gear[slags].filter(x=>x!==el.value);if(el.checked)gear[slags].push(el.value);
  // Første RC-modul skifter selv til "Mine moduler", og når det sidste fjernes, skiftes der tilbage.
  if(hasOwnModules()!==hadRC){trail.vaerktoej=hadRC?'ind':'mit';saveTrail()}
  if(slags==='filtre'&&gear.filtre.length&&!gear.filtre.includes(trail.filter)){trail.filter=gear.filtre[0];saveTrail()}
  toProject();resetCache();
  try{localStorage.pixguideUdstyr=JSON.stringify(gear);$('#gearStatus').textContent='Gemt.'}catch{$('#gearStatus').textContent='Lagring er slået fra. Valgene gælder kun i denne fane.'}
 });
}
