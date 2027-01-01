// Søgning i hele appen: katalog, tilføjelser, trin, vejledninger, nyheder, eksempler og guider.
import {data, guides} from './katalogdata.js';
import {packs} from '../data/tilfoejelser.js';
import {motifs, phases} from '../data/forloeb.js';
import {objectGuides} from '../data/objektguider.js';
import {news, newsAreas} from '../data/nyheder.js';
import {faults} from '../data/fejl.js';
import {examples} from '../data/eksempler.js';
import {addDocs, makeDoc, search} from './soegning.js';
import {findSteps, stepHash} from './koblinger.js';

export const toolDocs=addDocs(data.map(d=>makeDoc(d[2],d[1],d[0]+' '+d[3]+' '+d[4])));
export const packDocs=addDocs(packs.map(p=>makeDoc([p.title,p.key].join(' '),[...p.tags,...(p.tools||[])].join(' '),[p.maker,p.why,p.note,p.use,p.rec,p.paid?'Betaling':'Gratis',p.kind,p.key==='db'?'HOO dual band OSC':p.key==='seti'?'HOO SHO automatisk':p.key==='mask'?'color mask':''].join(' '))));

// Hver post: [titel, kort tekst, mål, søgetekst]. Et mål er en adresse i appen eller et link ud.
let groups;
function build(){
 const all=findSteps(()=>true);
 groups={
  'Find fejl':faults.map(f=>[f.navn,f.tegn,'fejl/'+f.id,[f.hvorfor,...f.goer].join(' ')]),
  'Trin for trin':[...motifs.map(m=>[m.navn,'Hele forløbet trin for trin','trin/'+m.id+'-'+m.filtre[0],'forløb guide workflow '+m.id]),
   ...all.map(({s,f})=>[s.titel,phases[s.fase]+' · '+s.tekst,stepHash(f,s.id),[s.forslag,s.kontrol,s.tool,...s.alt.map(a=>a[0])].join(' ')])],
  'Vejledninger':[...new Map(motifs.flatMap(m=>objectGuides[m.id].map(g=>[g[1],[g[0],(g[2]==='video'?'Video':'Artikel')+' · '+g[5],g[1],m.navn]]))).values()],
  'Nyt i PixInsight':news.flatMap(b=>b.punkter.map(p=>[p[1],'Build '+b.build+' · '+newsAreas[p[0]]+' · '+p[2],'nyt/'+b.build,p[3].join(' ')+' '+p[4]])),
  'Før og efter':examples.map(e=>[e[1],e[0]+' · '+e[2],'visuel/'+e[0].toLowerCase(),e[3]+' '+e[4]]),
  'Guider':guides.flatMap(([titel,trin])=>trin.map(([t,tekst])=>[t,titel+' · '+tekst,'guider',''])),
 };
 for(const g in groups)groups[g]=groups[g].map(x=>({titel:x[0],tekst:x[1],til:x[2],doc:makeDoc(x[0],'',x[1]+' '+x[3])}));
 addDocs(Object.values(groups).flat().map(x=>x.doc));
}
export function prepare(){if(!groups)build()}
export function searchElsewhere(words){
 prepare();
 return Object.entries(groups).map(([navn,poster])=>[navn,search(poster.map(p=>p.doc),words).all.map(i=>poster[i])]).filter(g=>g[1].length);
}
