// Favoritter gemmes med opslagets faste id. Version 1.0.0 gemte listens numre; de oversættes med den oprindelige rækkefølge.
export function readFav(saved,old,oldOrder){
 try{if(saved!=null)return new Set(JSON.parse(saved))}catch{}
 try{return new Set(JSON.parse(old||'[]').map(n=>oldOrder[n]).filter(Boolean))}catch{return new Set()}
}
