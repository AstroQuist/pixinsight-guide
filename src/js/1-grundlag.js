const $=q=>document.querySelector(q), orig='<!doctype html>'+document.documentElement.outerHTML;
const paths=['M3 4h6l3 2 3-2h6v16h-6l-3 2-3-2H3z M12 6v16','M6 3h12v18l-6-4-6 4z','M3 7l9-5 9 5-9 5z M3 12l9 5 9-5 M3 17l9 5 9-5','M3 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0 M15 15l6 6','M4 12h16m-6-6 6 6-6 6','M3 5h5m4 0h9M3 12h10m4 0h4M3 19h4m4 0h10M8 3h4v4H8zM13 10h4v4h-4zM7 17h4v4H7z','M8 3H4v4M16 3h4v4M8 21H4v-4M16 21h4v-4M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0','M4 4h16v16H4z M4 16l5-6 4 5 3-3 4 5','M12 2v20M2 12h20M6 6l12 12M6 18L18 6','M3 4h18v16H3z M7 9l3 3-3 3m6 0h4'];
paths.push('M12 3v4M12 17v4M3 12h4M17 12h4M12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6M5.6 5.6l2.2 2.2M16.2 16.2l2.2 2.2M5.6 18.4l2.2-2.2M16.2 7.8l2.2-2.2');
const icon=i=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[i]+'"/></svg>';
let mode=0,az=false,typeFilter='',active,fav=new Set(),promptEvent;
// Favoritter gemmes med opslagets faste id. Version 1.0.0 gemte listens numre; de oversættes med den oprindelige rækkefølge.
function readFav(saved,old){
 try{if(saved!=null)return new Set(JSON.parse(saved))}catch{}
 try{return new Set(JSON.parse(old||'[]').map(n=>oldOrder[n]).filter(Boolean))}catch{return new Set()}
}
try{fav=readFav(localStorage.pixguideFavoritter,localStorage.pixguide)}catch{}
const input=$('input'),group=$('select'),list=$('section'),dlg=$('dialog');
$('.search').insertAdjacentHTML('afterbegin',icon(3));
[...new Set(data.map(d=>d[1]))].forEach(t=>group.add(new Option(t,t)));
group.options[0].text='Alle '+(group.options.length-1)+' emner';
// Faner. Adressen efter # styrer visningen, så tilbageknap, genindlæsning og delte links virker.
const views=[['katalog','Katalog',0],['favoritter','<span class="lang">Favoritter</span><span class="kort">Gemt</span>',1],['guider','Guider',2],['trin','Trin<span> for trin</span>',5],['visuel','Før/efter',7],['tilfoejelser','<span class="lang">Tilføjelser</span><span class="kort">Moduler</span>',8],['nyt','Nyt',10]];
views.forEach(([hash,label,i])=>{const b=document.createElement('button');b.innerHTML=icon(i)+'<span>'+label+'</span>';b.onclick=()=>openView(hash);$('nav').append(b)});
