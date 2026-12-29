const $=q=>document.querySelector(q), orig='<!doctype html>'+document.documentElement.outerHTML;
const paths=['M3 4h6l3 2 3-2h6v16h-6l-3 2-3-2H3z M12 6v16','M6 3h12v18l-6-4-6 4z','M3 7l9-5 9 5-9 5z M3 12l9 5 9-5 M3 17l9 5 9-5','M3 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0 M15 15l6 6','M4 12h16m-6-6 6 6-6 6','M3 5h5m4 0h9M3 12h10m4 0h4M3 19h4m4 0h10M8 3h4v4H8zM13 10h4v4h-4zM7 17h4v4H7z','M8 3H4v4M16 3h4v4M8 21H4v-4M16 21h4v-4M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0','M4 4h16v16H4z M4 16l5-6 4 5 3-3 4 5','M12 2v20M2 12h20M6 6l12 12M6 18L18 6','M3 4h18v16H3z M7 9l3 3-3 3m6 0h4'];
const icon=i=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[i]+'"/></svg>';
let mode=0,az=false,active,fav=new Set(),promptEvent;
// Favoritter gemmes med opslagets faste id. Version 1.0.0 gemte listens numre; de oversættes med den oprindelige rækkefølge.
function readFav(saved,old){
 try{if(saved!=null)return new Set(JSON.parse(saved))}catch{}
 try{return new Set(JSON.parse(old||'[]').map(n=>oldOrder[n]).filter(Boolean))}catch{return new Set()}
}
try{fav=readFav(localStorage.pixguideFavoritter,localStorage.pixguide)}catch{}
const input=$('input'),group=$('select'),list=$('section'),dlg=$('dialog');
$('.search').insertAdjacentHTML('afterbegin',icon(3));
[...new Set(data.map(d=>d[1]))].forEach(t=>group.add(new Option(t,t)));
['Katalog','Favoritter','Guider','Trin for trin','Før/efter','Tilføjelser'].forEach((t,i)=>{let b=document.createElement('button');b.innerHTML=icon(i===3?5:i===4?7:i===5?8:i)+t;b.onclick=()=>{if(i===4)backMode=mode;mode=i;if(i===5)packFilters=['','','',''];if(location.protocol==='https:')history.replaceState(null,'',location.pathname+(i===5?'#tilfoejelser':i===4?'#visuel':''));input.value=group.value='';render()};$('nav').append(b)});
const norm=s=>s.toLowerCase().replaceAll('α','a').replace(/[^a-z0-9æøå]+/g,' ').trim();
const isFav=i=>fav.has(favIds[i]);
function mark(i){return isFav(i)?'Fjern fra favoritter':'Gem som favorit'}
function toggle(i){isFav(i)?fav.delete(favIds[i]):fav.add(favIds[i]);try{localStorage.pixguideFavoritter=JSON.stringify([...fav])}catch{$('footer span').textContent='Favoritter gemmes kun, mens denne side er åben.'}render()}
function openItem(i){active=i;let [type,topic,name,info,tip]=data[i];$('dialog small').textContent=type+' · '+topic;$('dialog h2').textContent=name;$('dialog p').textContent=info;$('dialog aside').innerHTML='<b>Godt råd</b>'+tip;$('#showExample').hidden=mode===4||!examples.some(e=>name.startsWith(e[0]));const key=packLinks[name.split(' · ')[0]];$('#findPack').hidden=!key;$('#findPack').onclick=()=>{dlg.close();mode=5;packFilters=[packs.find(p=>p.key===key).title,'','',''];render();window.scrollTo(0,0)};$('#save').innerHTML=icon(1)+mark(i);if(!dlg.open)dlg.showModal()}
$('#close').onclick=()=>dlg.close();$('#save').onclick=()=>{toggle(active);openItem(active)};
