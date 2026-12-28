const $=id=>document.getElementById(id);
const ART=['Reh','Rothirsch','Damwild','Wildschwein','Hase','Fasan','Ente','Sonstiges Wild'];
const PROD=['Gulasch','Würste','Schnitzel','Rehrücken','Rücken','Keule','Filet','Braten','Hackfleisch','Schulter','Sonstiges'];
const MON={Hackfleisch:4,'Würste':4,Gulasch:9};
const fill=(s,a)=>a.forEach(x=>s.add(new Option(x)));fill($('art'),ART);fill($('prod'),PROD);
let db=[];try{db=JSON.parse(localStorage.wild||'[]')}catch(e){}
let editId=null,cur=null,stream=null;
const save=()=>localStorage.wild=JSON.stringify(db);
const iso=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
const de=s=>s.split('-').reverse().join('.');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const kg=g=>(g/1000).toLocaleString('de-DE')+' kg';
function show(t){stop();document.querySelectorAll('section').forEach(s=>s.classList.toggle('on',s.id==t));scrollTo(0,0);if(t=='list')render()}
function stop(){stream&&stream.getTracks().forEach(t=>t.stop());stream=null;$('v').hidden=true}
function autoBis(){if(!$('d').value)return;const d=new Date($('d').value+'T12:00'),day=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+(MON[$('prod').value]||12));d.setDate(Math.min(day,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));$('bis').value=iso(d)}
function other(){$('ow').hidden=$('prod').value!='Sonstiges'}
function form(x={}){$('f').reset();editId=x.id||null;for(const k of ['art','prod','other','g','n','note'])if(x[k]!=null&&x[k]!=='')$(k).value=x[k];$('d').value=x.d||iso(new Date());x.bis?$('bis').value=x.bis:autoBis();other();show('form')}
const name=x=>(x.prod=='Sonstiges'&&x.other)||x.prod;
function render(){const q=$('q').value.toLowerCase(),today=iso(new Date());
const l=db.filter(x=>(x.art+' '+name(x)+' '+x.note).toLowerCase().includes(q)).sort((a,b)=>a.bis.localeCompare(b.bis));
$('sum').textContent=l.reduce((s,x)=>s+x.n,0)+' Pakete · '+kg(l.reduce((s,x)=>s+x.g*x.n,0));
$('items').innerHTML=l.map(x=>`<div class="card" data-id="${esc(x.id)}"><b>${esc(x.art)} – ${esc(name(x))}</b><br>${x.n} × ${x.g} g · ${de(x.d)}<br><small class="${x.bis<today?'old':''}">bis ${de(x.bis)} ${esc(x.note)}</small><div class="row"><button data-a="take">Entnehmen</button><button class="s" data-a="qr">QR</button><button class="s" data-a="edit">Ändern</button></div></div>`).join('')}
$('items').onclick=e=>{const a=e.target.dataset.a;if(!a)return;const x=db.find(i=>i.id==e.target.closest('[data-id]').dataset.id);
if(a=='edit')form(x);if(a=='qr')label(x);if(a=='take'&&confirm('1 Paket entnehmen?')){if(--x.n<1)db=db.filter(i=>i!=x);save();render()}};
$('f').onsubmit=e=>{e.preventDefault();const x={id:editId||Date.now().toString(36),art:$('art').value,prod:$('prod').value,other:$('other').value,g:+$('g').value,n:+$('n').value,d:$('d').value,bis:$('bis').value,note:$('note').value};
db=db.filter(i=>i.id!=x.id).concat(x);save();label(x)};
$('d').onchange=autoBis;$('prod').onchange=()=>{other();autoBis()};$('q').oninput=render;
function label(x){cur=x;const c=$('lc').getContext('2d'),q=qrcode(0,'M');
qrcode.stringToBytes=qrcode.stringToBytesFuncs['UTF-8'];
const {n,...p}=x;q.addData('WILD:'+JSON.stringify(p),'Byte');q.make();
c.fillStyle='#fff';c.fillRect(0,0,600,360);c.fillStyle='#000';const m=q.getModuleCount(),s=Math.floor(300/m);
for(let r=0;r<m;r++)for(let k=0;k<m;k++)if(q.isDark(r,k))c.fillRect(20+k*s,30+r*s,s,s);
[[x.art,38],[name(x),38],[x.g+' g',34],['Eingefr. '+de(x.d),24],['Bis '+de(x.bis),24]].forEach(([t,z],i)=>{c.font=`bold ${z}px sans-serif`;c.fillText(t,345,70+i*55,240)});show('lab')}
$('share').onclick=()=>$('lc').toBlob(async b=>{const f=new File([b],'etikett.png',{type:'image/png'});
if(navigator.canShare&&navigator.canShare({files:[f]}))try{await navigator.share({files:[f]})}catch(e){}else dl(f,f.name)});
function dl(b,n){const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;a.click()}
$('back').onclick=()=>show('list');
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>b.dataset.t=='form'?form():show(b.dataset.t));
$('cam').onclick=async()=>{stop();try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}})}catch(e){$('st').textContent='Kamera nicht erlaubt.';return}
const v=$('v'),c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});v.srcObject=stream;v.hidden=false;await v.play();
(function tick(){if(!stream)return;if(v.videoWidth){c.width=v.videoWidth;c.height=v.videoHeight;x.drawImage(v,0,0);const r=jsQR(x.getImageData(0,0,c.width,c.height).data,c.width,c.height);if(r&&r.data.startsWith('WILD:'))return found(r.data.slice(5))}requestAnimationFrame(tick)})()};
const valid=p=>p&&/^\w+$/.test(p.id)&&p.g>0&&[p.d,p.bis].every(s=>/^\d{4}-\d\d-\d\d$/.test(s))&&['art','prod'].every(k=>typeof p[k]=='string');
function found(s){stop();let p;try{p=JSON.parse(s)}catch(e){}if(!valid(p)){$('st').textContent='Ungültiger Code';return}
const x=db.find(i=>i.id==p.id);if(x){$('q').value='';show('list');document.querySelector(`[data-id="${x.id}"]`).scrollIntoView();document.querySelector(`[data-id="${x.id}"]`).style.outline='3px solid var(--g)'}else form({...p,n:1})}
function parse(t){const l=t.toLowerCase(),r={},w=l.match(/(\d+(?:[.,]\d+)?)\s*(kg|g)\b/),d=l.match(/\b(\d{1,2})\.(\d{1,2})\.(\d{4}|\d\d)\b/);
if(w){const z=w[1];r.g=Math.round(w[2]=='kg'?parseFloat(z.replace(',','.'))*1000:/\.\d{3}$/.test(z)?+z.replace('.',''):parseFloat(z.replace(',','.')))}
if(d)r.d=(d[3].length==2?'20':'')+d[3]+'-'+d[2].padStart(2,'0')+'-'+d[1].padStart(2,'0');
r.art=ART.find(a=>l.includes(a.toLowerCase()))||(/hirsch/.test(l)?'Rothirsch':/sau\b|schwein/.test(l)?'Wildschwein':/reh/.test(l)?'Reh':'Sonstiges Wild');
r.prod=PROD.find(p=>l.includes(p.toLowerCase()))||(/wurst|würst/.test(l)?'Würste':'Sonstiges');return r}
$('ocrb').onclick=()=>$('ocr').click();
function load(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.append(s)})}
$('ocr').onchange=async e=>{const file=e.target.files[0];if(!file)return;e.target.value='';stop();$('st').textContent='Erkenne Text …';let w;
try{if(!window.Tesseract)await load('lib/tesseract.min.js');const base=new URL('lib/',location.href).href;
w=await Tesseract.createWorker('deu',1,{workerPath:base+'worker.min.js',corePath:base,langPath:base.slice(0,-1)});
const {data}=await w.recognize(file);$('st').textContent='';const r=parse(data.text);r.note='';form(r);alert('Bitte Angaben prüfen. Erkannt:\n'+data.text)}
catch(err){$('st').textContent='Erkennung fehlgeschlagen.'}finally{w&&w.terminate()}};
$('exp').onclick=()=>dl(new Blob([JSON.stringify(db)],{type:'application/json'}),'wildtruhe.json');
$('impb').onclick=()=>$('imp').click();
$('imp').onchange=async e=>{try{const a=JSON.parse(await e.target.files[0].text());if(!a.every(x=>valid(x)&&Number.isInteger(x.n)&&Number.isFinite(x.g)))throw 0;
if(confirm('Bestand ersetzen?')){db=a;save();render()}}catch(err){alert('Datei ungültig')}e.target.value=''};
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
show('list');
