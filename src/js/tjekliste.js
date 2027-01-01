// Tjekliste til udskrift eller PDF. Den ligger skjult på siden og vises kun, når der udskrives.
import {cameras, captures, motifs, startsAt} from '../data/forloeb.js';
import {$, esc} from './grundlag.js';
import {baseName, breakable} from './opslag.js';
import {favIds} from './katalogdata.js';
import {news} from '../data/nyheder.js';

export function printList(steps,{motiv,filter,start},record,navn){
 const done=new Set(record.gjort),m=motifs.find(x=>x.id===motiv);
 $('#print').innerHTML='<h1>'+esc(navn||m.navn)+'</h1><p>'+[navn&&m.navn,cameras[captures[filter].kamera],captures[filter].navn,'Start: '+startsAt[start]].filter(Boolean).join(' · ')+'</p><table><thead><tr><th></th><th>Trin</th><th>Forslag til start</th><th>Kontrollér</th><th>Mine værdier</th></tr></thead><tbody>'
  +steps.map((s,i)=>'<tr><td>'+(done.has(s.id)?'☑':'☐')+'</td><td><b>'+(i+1)+'. '+s.titel+'</b><br>'+breakable(baseName(favIds.indexOf(s.tool)))+'</td><td>'+s.forslag+'</td><td>'+s.kontrol+'</td><td>'+esc(record.noter?.[s.id]||'').replaceAll('\n','<br>')+'</td></tr>').join('')
  +'</tbody></table><p>PixGuide by AstroQuist · skrevet til PixInsight 1.9.6 build '+news[0].build+' · tallene er udgangspunkter</p>';
 print();
}
