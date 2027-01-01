// Koblinger mellem værktøjer, trin og nyheder.
import {captures, motifs, startsAt, toolsets} from '../data/forloeb.js';
import {news} from '../data/nyheder.js';
import {stepsOf, trail} from './trin.js';

// Alle forløb. Det valgte forløb og den valgte slags moduler kommer først, så links peger på det, man er i gang med.
export function flows(){
 const first=(list,x)=>[x,...list.filter(y=>y!==x)].filter(y=>list.includes(y)),out=[];
 for(const start of first(Object.keys(startsAt),trail.start))for(const motiv of first(motifs.map(m=>m.id),trail.motiv)){
  const filtre=motifs.find(m=>m.id===motiv).filtre;
  for(const filter of first(filtre,filtre.includes(trail.filter)?trail.filter:filtre.find(f=>captures[f].kamera===captures[trail.filter]?.kamera)||filtre[0]))
   for(const vaerktoej of first(Object.keys(toolsets).filter(t=>t!=='mit'||trail.vaerktoej==='mit'),trail.vaerktoej))out.push({motiv,filter,start,vaerktoej});
 }
 return out;
}
let cache={};
export const resetCache=()=>{cache={}};
function allSteps(){
 const key=[trail.motiv,trail.filter,trail.start,trail.vaerktoej].join('-');
 if(cache.key!==key)cache={key,steps:flows().flatMap(f=>stepsOf(f).map(s=>({s,f})))};
 return cache.steps;
}
export const stepHash=(f,id)=>'trin/'+f.motiv+'-'+f.filter+'/'+id;
// Forskellige trin, der opfylder en betingelse, hver med det forløb, det bedst vises i.
export function findSteps(test){
 const found=new Map();
 for(const x of allSteps())if(!found.has(x.s.id)&&test(x.s))found.set(x.s.id,x);
 return [...found.values()];
}
// Hvor et værktøj bruges: to er hovedværktøj, resten er alternativer.
export const usedIn=target=>{
 const main=findSteps(s=>s.tool===target),ids=new Set(main.map(x=>x.s.id));
 return [...main,...findSteps(s=>s.alt.some(a=>a[2]===target)).filter(x=>!ids.has(x.s.id))];
};
export const newsFor=id=>news.filter(b=>b.punkter.some(p=>p[5]===id)).map(b=>b.build);
// Det første forløb for motiv og filter, som har trinet.
export const flowWith=(motiv,filter,id)=>allSteps().find(({s,f})=>s.id===id&&f.motiv===motiv&&f.filter===filter)?.f;
