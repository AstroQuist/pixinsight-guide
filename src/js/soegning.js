// Fælles søgning for katalog og tilføjelser: æøå/ae-oe-aa, synonymer på dansk og engelsk samt små stavefejl.

const norm=s=>s.toLowerCase().replaceAll('α','a').replace(/[^a-z0-9æøå]+/g,' ').trim();
const fold=s=>norm(s).replaceAll('æ','ae').replaceAll('ø','oe').replaceAll('å','aa');
const synonyms=[
 'skarphed skarp skarpere sharpen sharpening sharp dekonvolution deconvolution sløring blur deblur',
 'støj støjreduktion støjdæmpning noise denoise grynet',
 'stræk strække strakt stretch stretching nonlinear',
 'linear lineær lineært lineære',
 'smalbånd narrowband dualband sho hoo',
 'gradient gradienter lysforurening vignettering',
 'stjerne stjerner star stars',
 'maske masker mask masks',
 'farve farver color colour colors colours',
 'stak stakning stakke stack stacking integration',
 'beskær beskæring crop',
 'justering registrering align alignment registration',
 'kalibrering kalibrér calibration calibrate',
 'kontrast contrast',
 'baggrund background',
 'mosaik mosaic',
 'mætning saturation',
 'veil slørtågen',
 'galakse galakser galaxy galaxies',
 'tåge tåger nebula nebulae',
 'supernovarest remnant',
 'komet kometer comet',
 'koordinater himmelkoordinater astrometri platesolve platesolving wcs',
 'eksport eksportér export',
 'glorie glorier halo halos'
].map(g=>g.split(' ').map(fold));
const synonymsFor=w=>synonyms.find(g=>g.includes(w))||[];

export function makeDoc(name,topic,rest){
 const all=' '+fold([name,topic,rest].join(' '))+' ';
 return {name:' '+fold(name)+' ',topic:' '+fold(topic)+' ',all,glued:all.replaceAll(' ','')};
}
// Korte ord skal passe helt, så "ez" ikke rammer midt i andre ord.
const inText=(text,w)=>w.length<4?text.includes(' '+w+' '):text.includes(w);
function wordScore(doc,w){
 if(doc.name.includes(' '+w+' '))return 100;
 if(doc.name.startsWith(' '+w))return 70;
 if(inText(doc.name,w))return 45;
 if(inText(doc.topic,w))return 20;
 if(inText(doc.all,w)||w.length>3&&doc.glued.includes(w))return 10;
 const via=text=>synonymsFor(w).some(s=>s!==w&&text.includes(' '+s+(s.length<5?' ':'')));
 return via(doc.name)?9:via(doc.topic)?8:via(doc.all)?4:0;
}
// Antal rettelser mellem to ord, hvor to ombyttede bogstaver tæller som én.
function distance(a,b){
 const d=Array.from({length:a.length+1},(_,i)=>[i]);
 for(let j=0;j<=b.length;j++)d[0][j]=j;
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){
  d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]!==b[j-1]));
  if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1);
 }
 return d[a.length][b.length];
}
// Alle tekster, der kan søges i. De bruges også til at rette stavefejl.
const corpus=[];
export function addDocs(docs){corpus.push(...docs);return docs}
let vocabulary;
function correct(w){
 if(w.length<5)return;
 if(!vocabulary){
  vocabulary=new Map();
  for(const doc of corpus)for(const v of doc.all.split(' '))if(v.length>3)vocabulary.set(v,(vocabulary.get(v)||0)+1);
  for(const v of synonyms.flat())if(v.length>3&&!vocabulary.has(v))vocabulary.set(v,1);
 }
 const max=w.length>7?2:1;let best,score=Infinity;
 for(const [v,count] of vocabulary){
  if(Math.abs(v.length-w.length)>max)continue;
  const n=distance(w,v);
  if(n<=max&&n-count/1e4<score){best=v;score=n-count/1e4}
 }
 return best;
}
const known=w=>corpus.some(doc=>wordScore(doc,w));
// Retter stavefejl én gang for hele appen, så katalog og tilføjelser viser det samme.
export function parseQuery(q){
 let fixed=false;
 const words=fold(q).split(' ').filter(Boolean).map(w=>{
  if(known(w))return w;
  const better=correct(w);
  if(better)fixed=true;
  return better||w;
 });
 return {words,corrected:fixed?words.join(' '):''};
}
export function search(docs,words){
 const rate=need=>docs.map((doc,i)=>{
  const s=words.map(w=>wordScore(doc,w)),hits=s.filter(Boolean).length;
  return {i,hits,score:s.reduce((a,b)=>a+b,0),ok:need==='all'?hits===words.length:hits>0};
 }).filter(r=>r.ok).sort((a,b)=>b.hits-a.hits||b.score-a.score||a.i-b.i).map(r=>r.i);
 return {all:rate('all'),some:()=>rate('some')};
}
