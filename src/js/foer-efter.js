import rosette from '../filer/rosette.webp';
import {$, icon, list} from './grundlag.js';
import {examples} from '../data/eksempler.js';
import {go, keepRoute, openItem} from './visning.js';
import {data} from './katalogdata.js';
import {app} from './tilstand.js';

const photo=new Image();photo.src=rosette;
let localPic=null,fileSeq=0,focusX=50,focusY=50;
function clearLocal(){if(localPic?.img.close)localPic.img.close();localPic=null;focusX=focusY=50}
function fitsPreview(buffer){
 const bad=()=>{throw Error('FITS kræver et ukomprimeret primært billede med ét gråtoneplan eller tre RGB-planer. Eksportér evt. som PNG fra PixInsight.')};
 const header=Object.create(null),dv=new DataView(buffer),dec=new TextDecoder('ascii');
 let pos=0,ended=false;
 while(pos+80<=Math.min(buffer.byteLength,2880000)){
 const card=dec.decode(new Uint8Array(buffer,pos,80)),key=card.slice(0,8).trim();pos+=80;
 if(key==='END'){ended=true;break}
 if(card[8]==='=')header[key]=card.slice(10).split('/')[0].trim().replace(/D/g,'E')}
 const offset=Math.ceil(pos/2880)*2880,W=+header.NAXIS1,H=+header.NAXIS2,N=+header.NAXIS===2?1:+header.NAXIS3,bit=+header.BITPIX,size=Math.abs(bit)/8;
 let scale=Number(header.BSCALE??1),zero=Number(header.BZERO??0),blank=Number(header.BLANK);
 if(!ended||header.SIMPLE!=='T'||![2,3].includes(+header.NAXIS)||![1,3].includes(N)||![8,16,32,-32,-64].includes(bit)||![W,H].every(v=>Number.isSafeInteger(v)&&v>0)||offset+W*H*N*size>buffer.byteLength||!Number.isFinite(scale+zero))bad();
 const read=({8:'getUint8',16:'getInt16',32:'getInt32','-32':'getFloat32','-64':'getFloat64'})[bit];
 function val(i){let x=dv[read](offset+i*size,false);return bit>0&&x===blank?NaN:x*scale+zero}
 const vals=[];
 for(let i=0;i<W*H;i+=Math.max(1,Math.floor(W*H/30000)))for(let j=0;j<N;j++){let v=val(i+j*W*H);if(Number.isFinite(v))vals.push(v)}
 if(!vals.length)bad();
 vals.sort((a,b)=>a-b);let pct=f=>vals[Math.floor((vals.length-1)*f)],lo=pct(.002),hi=pct(.9998);if(hi<=lo){lo=vals[0];hi=vals.at(-1)}
 if(hi<=lo)throw Error('Ingen synlig variation i FITS-billedet. Prøv en anden fil.');
 let f=Math.min(1,3072/Math.max(W,H)),w=Math.max(1,Math.round(W*f)),h=Math.max(1,Math.round(H*f));
 const img=document.createElement('canvas');img.width=w;img.height=h;
 const con=img.getContext('2d'),im=con.createImageData(w,h),p=im.data;
 const mid=Math.min(.5,Math.max(.003,(pct(.5)-lo)/(hi-lo)*4));
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 let index=(H-1-Math.floor((y+.5)*H/h))*W+Math.floor((x+.5)*W/w),at=(x+y*w)*4;
 for(let j=0;j<3;j++){let z=Math.max(0,Math.min(1,(val(index+(N===1?0:j*W*H))-lo)/(hi-lo)));p[at+j]=255*z*(1-mid)/(mid+z*(1-2*mid))}
 p[at+3]=255}
 con.putImageData(im,0,0);
 return {img,W,H,note:'FITS · '+(N===1?'gråtoner':'RGB')+' · automatisk visningsstræk'+(header.BAYERPAT?' · rå Bayer-data vises uden Debayer':'')}
}
async function readPhoto(file){
 if(file.size>256*1024*1024)throw Error('Filen er over 256 MB. Vælg et mindre udsnit eller eksportér som PNG.');
 if(/\.(fits?|fts)$/i.test(file.name))return fitsPreview(await file.arrayBuffer());
 const magic=new Uint8Array(await file.slice(0,12).arrayBuffer());
 if(!((magic[0]===255&&magic[1]===216)||(magic[0]===137&&magic[1]===80)||String.fromCharCode(...magic.slice(8))==='WEBP'))throw Error('Vælg JPG, PNG, WebP eller ukomprimeret FITS. Eksportér XISF og TIFF som PNG i PixInsight.');
 const img=await createImageBitmap(file);
 return {img,W:img.width,H:img.height,note:'Lokal forhåndsvisning'}
}
const hints=[
'Se, om svage strukturer træder frem, uden at baggrundsstøjen bliver tydeligere.',
'Appen estimerer en jævn gradient fra fire områder nær hjørnerne. Kontrollér om ægte lys fra motivet forsvinder.',
'Sammenlign skygger og mellemtoner. I PixInsight påvirker STF kun skærmvisningen.',
'Se, hvor hurtigt de lyseste dele mister detaljer. I PixInsight ændrer HistogramTransformation pixelværdierne.',
'Se på et jævnt område og på svage stjerner. Sammenlign i detaljevisningen.',
'Undersøg lyse stjerner og mørke kanter. Se efter skarpe konturer og mørke ringe.',
'Hold øje med om støvbånd og svag baggrund bevarer nuancerne.',
'Se, hvor farverne bliver mere intense. Monokrome billeder har ingen farvemætning.',
'Hvid viser de områder, der vil blive påvirket. Sort beskytter, og grå giver delvis effekt.',
'Sammenlign strukturer i rød, grøn og blå. I gråtonebilleder er alle tre ens.',
'Kontrollér grønne områder. Hvis der ikke er et grønt overskud, kan forskellen være minimal.',
'Vælg en detalje med mange små stjerner. Hold øje med om svage stjerner forsvinder.'
];
const extraInfo={1:'En simpel plan beregnes pr. kanal fra hjørnernes medianer. Kontrollér altid baggrundspunkterne manuelt i DBE.',2:'En mellemtonekurve illustrerer visningsstrækket. Kildedata ændres ikke.',3:'En mellemtonekurve på forhåndsvisningen viser et muligt stræk. Originalfilen ændres ikke.',4:'Et udglatningsfilter dæmper fine variationer i din forhåndsvisning. Der tilføjes ingen støj.',7:'Farvemætningen øges over hele billedet ved at forstørre afstanden til gråtonen.',9:'Den valgte kanal vises fra den aktuelle 8-bit forhåndsvisning.',10:'Grøn dæmpes, hvor værdien ligger over gennemsnittet af rød og blå.'};
function plane(p,w,h){
 function corner(fx,fy){let a=[[],[],[]];for(let i=0;i<24;i++)for(let j=0;j<24;j++){
 const z=4*(Math.floor((fx+i/240)*w)+Math.floor((fy+j/240)*h)*w);
 for(let c=0;c<3;c++)a[c].push(p[z+c])}return a.map(v=>v.sort((x,y)=>x-y)[288])}
 let A=corner(.03,.03),B=corner(.87,.03),C=corner(.03,.87),D=corner(.87,.87);
 return A.map((v,j)=>[(B[j]+D[j]-v-C[j])/1.68,(C[j]+D[j]-v-B[j])/1.68])
}

// Blød sløring: tre glidende gennemsnit i hver retning ligner en gaussisk sløring.
// Safari på iPhone kan ikke bruge canvas-filteret, så appen regner selv.
function blurred(src,w,h,sigma){
 const r=Math.max(1,Math.round(Math.sqrt(4*sigma*sigma+1)/2-.5)),size=2*r+1;
 let a=Float32Array.from(src),b=new Float32Array(src.length);
 const pass=(from,to,lines,length,line,step)=>{
  for(let l=0;l<lines;l++)for(let c=0;c<3;c++){
   const o=l*line+c,at=i=>from[o+Math.min(length-1,Math.max(0,i))*step];
   let sum=0;for(let i=-r;i<=r;i++)sum+=at(i);
   for(let i=0;i<length;i++){to[o+i*step]=sum/size;sum+=at(i+r+1)-at(i-r)}
  }
 };
 for(let n=0;n<3;n++){pass(a,b,h,w,4*w,4);pass(b,a,w,h,4,4*w)}
 return a;
}

export function visualGuide(){
list.innerHTML='<div class="vhead"><div><small>Rosette Nebula · NGC 2244</small><h1>Før og efter</h1></div><select aria-label="Vælg eksempel">'+examples.map((e,i)=>'<option value="'+i+'">'+(i+1)+' · '+e[1]+'</option>').join('')+'</select></div><div class="photoBox"><label>＋ Vælg eget foto<input id="choose" type="file" aria-label="Vælg eget foto" accept=".jpg,.jpeg,.png,.webp,.fit,.fits,.fts,image/jpeg,image/png,image/webp"></label><button class="sq" id="restore" hidden>Vis Rosette Nebula</button><div id="photoInfo" role="status"></div></div><div class="compare"><div><div class="frame"><canvas id="before" width="1024" height="768"></canvas><canvas id="after" width="1024" height="768"></canvas><output>Før</output><output>Efter</output><i></i><input aria-label="Skillelinje mellem før og efter" type="range" min="0" max="100" value="50"></div><div class="vtools"><div class="vbuttons"><button data-pos="100">Før</button><button data-pos="50">Delt</button><button data-pos="0">Efter</button></div><div class="vbuttons"><button id="whole">Oversigt</button><button id="detail">Detalje</button></div></div><div id="pan" hidden><label>Vandret<input id="fx" type="range" min="0" max="100" value="50"></label><label>Lodret<input id="fy" type="range" min="0" max="100" value="50"></label></div><p class="caption">Træk i billedet for at sammenligne. Eksemplerne er beregnet i browseren ud fra et udsnit af dit behandlede foto. De illustrerer principperne og er ikke kørsler af PixInsight.</p></div><article id="explain"></article></div>';
const box=$('.photoBox'),pick=$('#choose');
function status(msg='',error=false){
 const el=$('#photoInfo');el.textContent='';
 const line=document.createElement('b');line.textContent=localPic?localPic.name+' · '+localPic.W+' × '+localPic.H:'JPG, PNG, WebP eller FITS · maks. 256 MB';el.append(line);
 const note=document.createElement(error?'em':'span');note.textContent=msg||(localPic?localPic.note+' · Kun i denne fane. Filen ændres ikke.':'Vælg eller træk et foto hertil. Billedet bliver på enheden.');el.append(note);
 $('#restore').hidden=!localPic;$('.vhead small').textContent=localPic?'Eget billede · lokal visning':'Rosette Nebula · NGC 2244';
 $('.caption').textContent='Træk i billedet for at sammenligne. '+(localPic?'Effekterne beregnes på en skaleret 8-bit visning. Ved genindlæsning fjernes dit billede. ':'Eksemplerne er beregnet ud fra et udsnit af dit behandlede foto. ')+'De illustrerer principperne og er ikke kørsler af PixInsight.'}
async function loadFile(f){
 if(!f)return;
 let ticket=++fileSeq;status('Åbner billedet lokalt …');
 try{
 let result=await readPhoto(f);
 if(ticket!==fileSeq||!box.isConnected){result.img.close?.();return}
 clearLocal();localPic={...result,name:f.name};app.zoomed=false;status();show(app.ex);
 }catch(e){if(box.isConnected&&ticket===fileSeq)status(e.name==='Error'?e.message:'Billedet kunne ikke åbnes. Prøv en mindre fil eller en PNG-eksport.',true)}
}
pick.onchange=()=>{let file=pick.files[0];pick.value='';loadFile(file)};
box.ondragover=e=>{e.preventDefault();box.classList.add('drag')};box.ondragleave=()=>box.classList.remove('drag');
box.ondrop=e=>{e.preventDefault();box.classList.remove('drag');loadFile(e.dataTransfer.files[0])};
$('#restore').onclick=()=>{fileSeq++;clearLocal();status();show(app.ex)};
let raf=0;
function moveDetail(){focusX=+$('#fx').value;focusY=+$('#fy').value;cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{if(box.isConnected)draw()})}
$('#fx').oninput=$('#fy').oninput=moveDetail;status();

const range=$('.frame input'),sel=$('.vhead select');
function split(p){range.value=p;$('.frame').style.setProperty('--pos',p+'%');$('.frame i').hidden=p==0||p==100;$('.frame output').hidden=p<17;$('.frame output+output').hidden=p>83;list.querySelectorAll('[data-pos]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.pos===+p))}
range.oninput=()=>split(range.value);list.querySelectorAll('[data-pos]').forEach(b=>b.onclick=()=>split(b.dataset.pos));
$('#whole').onclick=()=>{app.zoomed=false;draw()};$('#detail').onclick=()=>{app.zoomed=true;draw()};
function draw(){
$('#whole').setAttribute('aria-pressed',!app.zoomed);$('#detail').setAttribute('aria-pressed',app.zoomed);
if(!localPic&&!photo.naturalWidth){photo.onload=()=>{if(app.mode===4&&box.isConnected)draw()};return}
const source=localPic?.img||photo;
let crop=app.zoomed?[434,763,384,288]:[0,590,1152,864],w=1024,h=768;
$('#pan').hidden=!(app.zoomed&&localPic);
if(localPic){
 const W=source.width,H=source.height;
 if(app.zoomed){
 const cw=Math.min(W,H*4/3,Math.max(W/3,H/3)),ch=cw*.75;
 crop=[(W-cw)*focusX/100,(H-ch)*focusY/100,cw,ch];
 $('#fx').value=focusX;$('#fy').value=focusY;
 }else crop=[0,0,W,H];
 const f=Math.min(1280/crop[2],1080/crop[3]);w=Math.max(1,Math.round(crop[2]*f));h=Math.max(1,Math.round(crop[3]*f));
}
$('.frame').style.aspectRatio=w+'/'+h;
$('.frame').style.maxWidth=Math.round(650*w/h)+'px';
for(let cv of [$('#before'),$('#after')]){cv.width=w;cv.height=h}
const c=$('#before').getContext('2d',{willReadFrequently:true}),out=$('#after').getContext('2d');
c.fillStyle='#000';c.fillRect(0,0,w,h);c.imageSmoothingQuality='high';c.drawImage(source,...crop,0,0,w,h);
let b=c.getImageData(0,0,w,h),a=out.createImageData(w,h),B=b.data,A=a.data,k=[.5,1,1.8][app.level];
let blur,gradient=localPic&&app.ex===1?plane(B,w,h):null;
if([0,4,5].includes(app.ex)){
if(!localPic&&app.ex===4){let seed=41;for(let i=0;i<B.length;i+=4){seed=(Math.imul(seed,1664525)+1013904223)>>>0;let noise=(seed/4294967296-.5)*53;for(let j=0;j<3;j++)B[i+j]+=noise}c.putImageData(b,0,0)}
blur=blurred(B,w,h,app.ex===0?22:app.ex===4?(app.level===2?3:1.35):2.1)}
for(let i=0;i<B.length;i+=4){
let R=B[i],G=B[i+1],D=B[i+2],Y=.213*R+.715*G+.072*D,x=(i/4)%w,y=Math.floor(i/4/w);A[i+3]=255;
if(!localPic&&app.ex===10){B[i+1]+=36;G=B[i+1]}
for(let j=0;j<3;j++){
let q=B[i+j],v=q;
switch(app.ex){
case 0:v=q+k*.88*(q-blur[i+j]);break;
case 1:{if(gradient){v=q-k*(gradient[j][0]*(x/w-.5)+gradient[j][1]*(y/h-.5));break}let g=(1-x/w)*54+(1-y/h)*18;B[i+j]+=g;v=B[i+j]-g*k;break}
case 2:case 3:{if(localPic){let z=q/255,t=[.41,.30,.15][app.level];v=255*z*(1-t)/(t+(1-2*t)*z);break}let f=q/255,t=.075*f/(1-.925*f);B[i+j]=255*t;let mid=[.16,.075,.032][app.level];v=255*(1-mid)*t/(mid+(1-2*mid)*t);break}
case 4:v=q+(blur[i+j]-q)*Math.min(1,.82*k);break;
case 5:v=q+1.5*k*(q-blur[i+j]);break;
case 6:{let f=q/255;v=q+255*k*1.35*f*(1-f)*(2*f-1);break}
case 7:v=q+(q-Y)*k*.9*(localPic?1:Math.max(0,Math.min(1,(R-G)/45)));break;
case 8:{let t=Math.min(1,Math.max(0,(Y-[30,65,112][app.level])/75));v=255*t*t*(3-2*t);break}
case 9:v=B[i+app.level];break;
case 10:if(j===1)v=G-Math.min(1,k*.8)*Math.max(0,G-(R+D)/2);break;
case 11:if(x>2&&x<w-3&&y>2&&y<h-3){let z=i+j,l=B[z-8],r=B[z+8],u=B[z-8*w],d=B[z+8*w],edge=Math.max(0,Math.min(1,(q-(l+r+u+d)/4-7)/40));v=q-(q-Math.min(q,l,r,u,d))*edge*k*.49}break
}A[i+j]=v}}
c.putImageData(b,0,0);out.putImageData(a,0,0)}
function show(n){
if(n!==app.ex)keepRoute(visualHash(n));
app.ex=n;sel.value=app.ex;app.level=app.ex===9?0:1;if(!localPic)app.zoomed=[4,5,11].includes(app.ex);split(50);
let [tool,title,look,tryIt,warning,how]=examples[n];if(localPic){look=hints[n];how=extraInfo[n]||how}
$('#explain').innerHTML='<small>Eksempel '+(n+1)+' af '+examples.length+'</small><h2>'+title+'</h2><button class="tool">'+tool+icon(4)+'</button><p>'+look+'</p><b>'+(n===9?'Farvekanal':n===8?'Nedre grænse':'Eksempelstyrke')+'</b><div class="vbuttons">'+(n===9?['Rød','Grøn','Blå']:['Lav','Normal','Høj']).map((v,i)=>'<button data-l="'+i+'">'+v+'</button>').join('')+'</div><aside><b>Prøv i PixInsight</b>'+tryIt+'</aside><h3>Pas på</h3><p>'+warning+'</p><details><summary>Sådan vises effekten</summary><p>'+how+'</p></details><div class="row"><button id="earlier">← Forrige</button><button id="later">Næste →</button></div>';
$('#explain .tool').onclick=()=>openItem(data.findIndex(d=>d[2].startsWith(tool)));
function apply(i){app.level=i;list.querySelectorAll('[data-l]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.l===i));draw()}
list.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>apply(+b.dataset.l));
$('#earlier').onclick=()=>{show((app.ex+examples.length-1)%examples.length);$('.vhead').scrollIntoView()};$('#later').onclick=()=>{show((app.ex+1)%examples.length);$('.vhead').scrollIntoView()};apply(app.level)}
sel.onchange=()=>show(+sel.value);show(app.ex)}
const visualHash=i=>'visuel/'+examples[i][0].toLowerCase();
export function enterVisual(i){go(visualHash(i))}
