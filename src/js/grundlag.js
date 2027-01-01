import {data, oldOrder} from './katalogdata.js';
import {readFav} from './lager.js';

export const $=q=>document.querySelector(q), orig='<!doctype html>'+document.documentElement.outerHTML;
const paths=['M3 4h6l3 2 3-2h6v16h-6l-3 2-3-2H3z M12 6v16','M6 3h12v18l-6-4-6 4z','M3 7l9-5 9 5-9 5z M3 12l9 5 9-5 M3 17l9 5 9-5','M3 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0 M15 15l6 6','M4 12h16m-6-6 6 6-6 6','M3 5h5m4 0h9M3 12h10m4 0h4M3 19h4m4 0h10M8 3h4v4H8zM13 10h4v4h-4zM7 17h4v4H7z','M8 3H4v4M16 3h4v4M8 21H4v-4M16 21h4v-4M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0','M4 4h16v16H4z M4 16l5-6 4 5 3-3 4 5','M12 2v20M2 12h20M6 6l12 12M6 18L18 6','M3 4h18v16H3z M7 9l3 3-3 3m6 0h4'];
paths.push('M12 3v4M12 17v4M3 12h4M17 12h4M12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6M5.6 5.6l2.2 2.2M16.2 16.2l2.2 2.2M5.6 18.4l2.2-2.2M16.2 7.8l2.2-2.2');
export const icon=i=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[i]+'"/></svg>';
export let fav=new Set();
try{fav=readFav(localStorage.pixguideFavoritter,localStorage.pixguide,oldOrder)}catch{}
export const input=$('#q'),group=$('#emne'),list=$('#list'),dlg=$('#item');
$('.search').insertAdjacentHTML('afterbegin',icon(3));
[...new Set(data.map(d=>d[1]))].forEach(t=>group.add(new Option(t,t)));
group.options[0].text='Alle '+(group.options.length-1)+' emner';
// Visninger. Adressen efter # styrer visningen, så tilbageknap, genindlæsning og delte links virker.
// Rækkefølgen er mode-nummeret. Visninger uden ikon ligger som undersider til en anden (under).
export const views=[
 {hash:'katalog',navn:'Katalog',ikon:0,titel:'Find dit værktøj',fane:'Alle opslag'},
 {hash:'favoritter',navn:'Favoritter',under:0,titel:'Dine favoritter'},
 {hash:'guider',navn:'Guider',under:3,plads:4,titel:'Guider og arbejdsgange'},
 {hash:'trin',navn:'Trin for trin',ikon:5,titel:'Trin for trin',fane:'Forløb'},
 {hash:'visuel',navn:'Før og efter',ikon:7},
 {hash:'tilfoejelser',navn:'Tilføjelser',ikon:8},
 {hash:'nyt',navn:'Nyt',ikon:10,titel:'Nyt i PixInsight'},
 {hash:'billeder',navn:'Mine billeder',under:3,titel:'Mine billeder',plads:1},
 {hash:'fejl',navn:'Find fejl',under:3,titel:'Find fejl',plads:2},
 {hash:'udstyr',navn:'Mit udstyr',under:3,titel:'Mit udstyr',plads:3}];
export const modeOf=hash=>views.findIndex(v=>v.hash===hash);
// Tekst fra brugeren skal altid igennem her, før den sættes ind i siden.
export const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
