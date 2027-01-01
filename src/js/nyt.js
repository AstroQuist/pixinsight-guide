// Nyheder i PixInsight pr. build.
import {news, newsAreas, newsChecked, newsUpdate} from '../data/nyheder.js';
import {$, icon, list} from './grundlag.js';
import {baseName, breakable} from './opslag.js';
import {favIds} from './katalogdata.js';
import {openItem} from './visning.js';

let newsArea='';
export function newsView(openBuild){
 const latest=news[0];
 $('#status').textContent='Nyeste: 1.9.6 build '+latest.build;
 const link=([navn,url])=>'<a href="'+url+'" target="_blank" rel="noopener">'+navn+'</a>';
 const item=([area,titel,hvad,trin,pas,id])=>'<article class="nitem"><small>'+newsAreas[area]+'</small><h3>'+breakable(titel)+'</h3><p>'+hvad+'</p>'
  +(trin.length?'<h4>Sådan bruger du det</h4><ol>'+trin.map(t=>'<li>'+t+'</li>').join('')+'</ol>':'')
  +(pas?'<p class="ncare"><b>Bemærk:</b> '+pas+'</p>':'')
  +(id?'<button class="sq" data-tool="'+id+'" aria-label="Se i kataloget: '+baseName(favIds.indexOf(id))+'">Se i kataloget '+icon(4)+'</button>':'')+'</article>';
 const chosen=news.some(b=>b.build===openBuild)?openBuild:latest.build;
 list.innerHTML='<div class="nyt"><p class="nintro">Hvad der er kommet i PixInsight 1.9.6, og hvordan du bruger det. Senest gennemgået '+newsChecked+'.</p>'
  +'<details class="nupdate"><summary><h2>Sådan opdaterer du</h2></summary><ol>'+newsUpdate.map(t=>'<li>'+t+'</li>').join('')+'</ol></details>'
  +'<div class="nchips" role="group" aria-label="Område">'+[['','Alt'],...Object.entries(newsAreas)].map(([k,t])=>'<button data-area="'+k+'" aria-pressed="'+(k===newsArea)+'">'+t+'</button>').join('')+'</div>'
  +news.map(b=>{
   const items=b.punkter.filter(p=>!newsArea||p[0]===newsArea);
   return items.length?'<details class="nbuild" data-build="'+b.build+'"'+(b.build===chosen||newsArea?' open':'')+'><summary><h2>Build '+b.build+(b===latest?' <span class="art gratis">Nyeste</span>':'')+'</h2><span>'+b.dato+'</span><p>'+b.kort+'</p></summary><div class="ngrid">'+items.map(item).join('')+'</div><div class="pref">'+b.kilder.map(link).join('')+'</div></details>':'';
  }).join('')
  +'<p class="nintro">Listen er et udvalg af det, der betyder mest for astrofotografering. Den fulde liste står i de officielle nyheder. Vejledningerne er skrevet ud fra kilderne og er ikke afprøvet i programmet.</p></div>';
 list.querySelectorAll('[data-area]').forEach(b=>b.onclick=()=>{newsArea=b.dataset.area;newsView(openBuild);list.querySelector('[data-area="'+newsArea+'"]').focus()});
 list.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>openItem(favIds.indexOf(b.dataset.tool)));
 if(openBuild&&openBuild===chosen&&chosen!==latest.build)list.querySelector('[data-build="'+chosen+'"]').scrollIntoView();
}
