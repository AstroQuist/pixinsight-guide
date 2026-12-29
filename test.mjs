import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const file = name => read('dist/'+name,'utf8');
const html=file('index.html');
const js=html.split('<script>')[1].split('</script>')[0];
new vm.Script(js);
new vm.Script(file('sw.js'));
const manifest=JSON.parse(file('app.webmanifest'));
assert.equal(manifest.start_url,'./');
for (const icon of manifest.icons) assert(read('dist/'+icon.src).length>100);
assert(html.includes('#tilfoejelser'));
const start=js.indexOf('const community='), end=js.indexOf('const packLinks=');
assert(start>=0 && end>start);
const packs=vm.runInNewContext(js.slice(start,end)+'\npacks',{}, {timeout:2000});
assert(packs.length>=27);
assert.equal(new Set(packs.map(p=>p.key)).size,packs.length);
assert(packs.some(p=>p.key==='ez' && p.tools.length>=6));
for(const p of packs){
  assert(p.title && p.label && p.why && p.use && p.refs.length, p.key);
  for(const url of [p.site,p.repo,...[...p.refs,...p.videos].map(v=>v[1])])
    assert(['https:','http:'].includes(new URL(url).protocol),url);
}
console.log(packs.length,'opslag,',new Set(packs.flatMap(p=>p.videos.map(v=>v[1]))).size,'videolinks. OK');
