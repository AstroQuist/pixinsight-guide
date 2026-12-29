function render(){
document.body.classList.toggle('addons',mode===5);
document.body.classList.toggle('visual',mode===4);

[...$('nav').children].forEach((b,i)=>{b.classList.toggle('on',i===mode);b.setAttribute('aria-pressed',mode===i)});
$('.filters').hidden=mode>=2;$('.search').hidden=mode>=2;$('h1').textContent=['Find dit værktøj','Dine favoritter','Guider og arbejdsgange','Trin for trin'][mode];
$('#startflow').hidden=mode>=2;
if(mode===5)return addons();
if(mode===4){visualGuide();if(backMode!==4){list.insertAdjacentHTML('beforeend','<button class="sq" id="vback">← Tilbage til '+['kataloget','favoritter','guider','din arbejdsgang','billedguiden','tilføjelser'][backMode]+'</button>');$('#vback').onclick=()=>{mode=backMode;render();window.scrollTo(0,0)}}return}
if(mode===3)return workflow();
if(mode===2){$('strong').textContent='Fra optagelse til færdigt billede';list.innerHTML=guides.map(([title,r],j)=>'<details '+(j===1?'open':'')+'><summary>'+title+'</summary>'+r.map(([a,b])=>'<h3>'+a+'</h3><p>'+b+'</p>').join('')+'</details>').join('')+'<details><summary>Kilder</summary>'+refs.map(([a,u])=>'<p><a href="'+u+'">'+a+'</a></p>').join('')+'</details>';return}
let words=norm(input.value).split(' ').filter(Boolean);
let ids=data.map((_,i)=>i).filter(i=>{let d=data[i],key=' '+norm(d.join(' '))+' ';return (!mode||isFav(i))&&(!group.value||d[1]===group.value)&&words.every(w=>w.length<4?key.includes(' '+w+' '):key.includes(w)||key.replaceAll(' ','').includes(w))});
if(az)ids.sort((a,b)=>data[a][2].localeCompare(data[b][2],'da'));else if(words.length)ids.sort((a,b)=>Number(norm(data[b][2]).includes(words[0]))-Number(norm(data[a][2]).includes(words[0])));
$('strong').textContent=ids.length+' opslag';$('#sort').textContent=az?'Emnevis':'A–Z';
list.innerHTML=ids.map(i=>{let [type,t,n,b]=data[i],k=i%5;return '<article style="--c:'+['#74e3d5','#bba5ff','#8ebffd','#ffbf86','#f8a5c9'][k]+'"><div class="row"><span>'+icon(5+k)+type+'</span><button class="mark" data-f="'+i+'" aria-pressed="'+isFav(i)+'" aria-label="'+mark(i)+' · '+n+'">'+icon(1)+'</button></div><button class="read" data-i="'+i+'"><h2>'+n+'</h2><p>'+b+'</p><div class="more">Se råd '+icon(4)+'</div></button></article>'}).join('')||'<p id="empty">'+(mode&&!favIds.some(id=>fav.has(id))?'Tryk på bogmærket ved et opslag i kataloget for at gemme det her.':'Ingen match. Prøv et andet søgeord eller vælg alle emner.')+'</p>'}
list.onclick=e=>{let b=e.target.closest('button');if(b&&mode<2)b.dataset.f!==undefined?toggle(+b.dataset.f):openItem(+b.dataset.i)};
if(location.hash==='#visuel')mode=4;
if(location.hash==='#tilfoejelser')mode=5;
input.oninput=group.onchange=render;$('#sort').onclick=()=>{az=!az;render()};render();
$('#offline').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([orig],{type:'text/html'}));a.download='PixInsight-app.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)};
if(location.protocol==='https:'&&'serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;$('#install').hidden=false});$('#install').onclick=()=>{promptEvent.prompt();$('#install').hidden=true};
let ctx=$('canvas').getContext('2d'),rand=Math.random;
ctx.translate(1190,175);ctx.rotate(-.30);ctx.globalCompositeOperation='lighter';
for(let i=0;i<85000;i++){let r=rand()**1.45*550,a=4.4*Math.log(1+r/95)+Math.PI*(i%2)+(rand()+rand()-1)*1.6,x=r*Math.cos(a),y=.36*r*Math.sin(a)+(rand()+rand()-1)*45;
ctx.fillStyle=r<80?'#ffc79325':i%4?'#6c9aff19':'#a97bfd35';ctx.fillRect(x,y,rand()*2.9,rand()*2.3)}
ctx.resetTransform();for(let i=0;i<1700;i++){let x=rand()*1600,y=rand()*370,r=rand()**7*1.7+.25;ctx.fillStyle='rgba(190,225,255,'+(.12+rand()*.63)*Math.min(1,x/830)+')';ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();if(i%91===0){ctx.fillRect(x-7,y,14,1);ctx.fillRect(x,y-7,1,14)}}
