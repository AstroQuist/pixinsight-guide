// Katalog, guider og kilder fra JSON-filerne i den form, appen bruger.
import katalog from '../data/katalog.json';
import guider from '../data/guider.json';
import kilder from '../data/kilder.json';
import oldOrder from '../data/favoritter-1.0.0.json';

export const data=katalog.map(k=>[k.type,k.emne,k.navn,k.beskrivelse,k.raad]);
export const favIds=katalog.map(k=>k.id);
export const menus=katalog.map(k=>k.menu||'');
export const guides=guider.map(g=>[g.titel,g.trin.map(t=>[t.titel,t.tekst])]);
export const refs=kilder.map(k=>[k.navn,k.url]);
export {oldOrder};
