{
const $=i=>document.getElementById(i),KEY='bosver';
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),num=n=>Math.round(n).toLocaleString('tr-TR');
const key=(t=Date.now())=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const pick=(a,not)=>{const b=a.filter(x=>x!==not);return b[Math.floor(Math.random()*b.length)]},daily=a=>a[Math.floor(Date.parse(key())/864e5)%a.length];
const ROOMS=[['guc','Motivasyon'],['hayaller','Hayaller'],['muzik','Müzik'],['yazi','Yazı']],PL=Object.fromEntries(PLACES.map(p=>[p.id,p]));
const QS=['Çocukken en sevdiğin yer neresiydi? Orayı kokusuyla anlat.','Bugün gördüğün en sıradan şeyi ilginçmiş gibi anlat.','Bir günlüğüne görünmez olsan nereye giderdin?','Şehrine hiç gelmemiş birine onu üç cümlede anlat.','Seni en son ne çok güldürdü?','Beş yıl sonraki sana kısa bir not bırak.','Otobüste yanında oturan yabancının hayatını uydur.','Kendi dükkânın olsa ne satardın, adı ne olurdu?','Unutamadığın bir yemeği anlat.','Bir ada senin olsa ilk üç kuralın ne olurdu?','Evindeki bir eşya konuşabilse senin hakkında ne derdi?','Kimsenin bilmediği küçük bir başarın ne?','Bir hikâye şöyle başlıyor: "Kapıyı açtığımda deniz oradaydı." Devam et.','Yağmur olmasa dünya nasıl olurdu?','Hangi yaşına bir günlüğüne dönmek isterdin, neden?','Son zamanlarda fikrini değiştirdiğin bir konu var mı?','Bir şarkıyı hiç duymamış birine sözcüklerle anlat.','Gece üçte şehirde kim uyanık, ne yapıyor?','Yarını güzel yapacak tek bir şey seç.','İki düşman bir asansörde kalıyor. İlk cümle ne?'];
// [büyük yazı, başlık, hikâye, zemin, yazı rengi]
const STORY=[
['12','On iki yayınevi hayır dedi','J.K. Rowling ilk Harry Potter kitabını on iki yayınevine kabul ettiremedi. On üçüncüsü az sayıda bastı. Seri sonra yarım milyardan fazla sattı.','#ffcf33','#1b1400'],
['190 kg','Kendi ağırlığının üç katı','Naim Süleymanoğlu 1988 Seul Olimpiyatları\'nda 60 kilo sınıfında 190 kiloyu başının üstüne kaldırdı. Boyu 1,47 metreydi.','#e5202e','#ffffff'],
['5127','Beş bin yüz yirmi yedinci deneme','James Dyson torbasız süpürgesi çalışana kadar 5126 başarısız prototip yaptı. Bir sonraki çalıştı.','#2456ff','#ffffff'],
['8','Sekiz çocuklu evden Nobel\'e','Aziz Sancar Mardin\'in Savur ilçesinde, okuma yazma bilmeyen bir anne babanın sekiz çocuğundan biri olarak büyüdü. 2015\'te Nobel Kimya Ödülü\'nü aldı.','#0f7a5a','#ffffff'],
['12 gün','Çığın altından zirveye','Junko Tabei Everest\'te uyurken çığ altında kaldı, bilincini kaybetti. On iki gün sonra zirveye çıkan ilk kadın oldu.','#bfe4ff','#06223a'],
['89','İlk maratonunu 89 yaşında koştu','Fauja Singh eşini ve oğlunu kaybettikten sonra koşmaya başladı. İlk maratonu 2000\'de Londra\'daydı. Yüz yaşına geldiğinde hâlâ koşuyordu.','#ff7a1a','#200b00'],
['143','Tek bacakla 143 gün','Terry Fox bir bacağını kanser yüzünden kaybetti. 1980\'de protezle Kanada\'yı koşmaya çıktı, her gün neredeyse bir maraton koştu ve 5373 kilometre gitti. Adına hâlâ koşular düzenleniyor.','#f4f1ea','#c2101f'],
['3 altın','Yürüyemez denen kız','Wilma Rudolph çocuk felci geçirdi, yıllarca bacağında destekle yürüdü. 1960 Roma\'da aynı olimpiyatta üç altın alan ilk Amerikalı kadın oldu.','#f7b5d0','#3d0a22'],
['40','Kırkında baştan başladı','Vera Wang yıllarca buz pateni yaptı, sonra dergide çalıştı. İlk gelinliğini 40 yaşında, kendi düğünü için tasarladı.','#16181d','#f3e9d8'],
['15','Takıma alınmadı','Michael Jordan 15 yaşındayken lisenin A takımına seçilmedi. Genç takımda oynadı, daha çok çalıştı. Sonra altı kez NBA şampiyonu oldu.','#b81414','#ffffff']];
const DREAMS=['Bir enstrümanda tek bir şarkıyı baştan sona çal','Gece çadırda yıldızların altında uyu','Tek başına başka bir şehre git','Bir dağın zirvesine çık','Kendi paramla bir yolculuk yap','Yabancı bir dilde sohbet et'],SOZ=['Her gün 20 dakika yürüyeceğim','Her gün 10 şınav çekeceğim','Yatakta telefona bakmayacağım','Her gün birine iyilik yapacağım'];

/* kayıt: her iş ayrı belge; önce tarayıcı, varsa kişiye özel veritabanı.
   k: s müzik, y yazı, v uçuş, r hayal, j 30 günlük söz (c, h, m eski sürümden kalan kayıtlar) */
let items={},dirty={},W={text:'',q:'',wid:'',grid:{},bpm:110,sid:'',nr:'',nj:'',st:0},col=null,ready=!window.claude?.use;
const ls=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage[KEY+k]||'null');localStorage[KEY+k]=JSON.stringify(v);return true}catch{return null}};
items=ls('i')||{};dirty=ls('d')||{};
const say=t=>$('where').textContent=t,draft=()=>ls('w',W);
const flush={};
async function send(id){
  if(!col||flush[id])return;flush[id]=1;
  while(id in dirty){const v=dirty[id];try{v?await col.doc(id).set(v):await col.doc(id).delete();if(dirty[id]===v){delete dirty[id];ls('d',dirty);say('')}}catch{say('Kaydedilemedi');setTimeout(()=>send(id),15e3);break}}
  delete flush[id]}
function put(id,v){if(v)items[id]=v;else delete items[id];dirty[id]=v;const a=ls('i',items),b=ls('d',dirty);if(!col&&ready&&!(a&&b))say('Bu tarayıcı kayıt tutmuyor');send(id);render()}
const nid=k=>k+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
let tt;function toast(t,undo){const e=$('toast');e.hidden=false;e.firstChild.textContent=t;e.lastChild.hidden=!undo;e.lastChild.onclick=()=>{undo();e.hidden=true};clearTimeout(tt);tt=setTimeout(()=>e.hidden=true,7000)}

const list=k=>Object.entries(items).filter(([,v])=>v.k===k).sort((a,b)=>b[1].at-a[1].at);

/* dünya */
let place=null,phase='o',goTo=null,n=0;
const seen=()=>new Set(list('v').map(([,v])=>v.p)),here=()=>PL[list('v')[0]?.[1].p]||PL.istanbul;
const card=(p,cls='')=>`<button class="card ${cls}" data-p="${p.id}">${draw(p.id,p.th,'c'+n++)}<b>${p.n}</b></button>`;
$('strip').innerHTML=PLACES.map(p=>card(p)).join('');
const webgl=Globe.init($('globe'),PLACES,fly);Globe.look(here());
function fly(id){
  const a=here(),b=PL[id];if(!b||Globe.flying())return;if(location.hash&&location.hash!=='#dunya'){goTo=id;return go('dunya')}
  if(a===b)return go(id);scrollTo(0,0);const km=Globe.km(a,b);document.body.classList.add('fly');$('hud').hidden=false;$('hud').children[0].textContent=a.n+' → '+b.n;
  Globe.fly(a,b,t=>$('hud').children[1].textContent=num(km*t)+' / '+num(km)+' km',()=>{document.body.classList.remove('fly');$('hud').hidden=true;put(nid('v'),{k:'v',p:id,f:a.id,km,at:Date.now()});go(id)})}
$('hud').lastChild.onclick=()=>Globe.end();
const next=()=>{const s=seen(),h=here().id,left=PLACES.filter(p=>!s.has(p.id)&&p.id!==h);fly(pick(left.length?left:PLACES.filter(p=>p.id!==h)).id)};
$('any').onclick=$('nx').onclick=next;$('strip').onclick=$('pass').onclick=e=>{const p=e.target.closest('.card')?.dataset.p;if(p)fly(p)};
let passKey='';
function pass(){
  const v=list('v'),s=seen(),km=v.reduce((a,[,x])=>a+(+x.km||0),0),tur=km/40075;Globe.seen(s);
  $('sum').textContent=!ready?'Kayıtların yükleniyor':v.length?`Şu an ${here().n} durağındasın. ${s.size} yer gördün.`:'Dünyayı çevir, bir yere bas ve uç. İstanbul\'dan kalkıyorsun.';
  $('pn').textContent=s.size===PLACES.length?'Bütün yerleri gördün.':`${PLACES.length} yerden ${s.size} tanesini gördün.`;$('km').textContent=num(km)+' km';$('kb').style.width=(km?Math.max(1,tur%1*100):0)+'%';
  $('kt').textContent=tur>=1?`Dünyanın çevresini ${Math.floor(tur)} kez dolaştın, sıradaki tura ${num(40075*(1-tur%1))} km var.`:`Dünyanın çevresi 40.075 km. İlk tura ${num(40075-km)} km var.`;
  const k=[...s].sort().join()+'|';if(k!==passKey){passKey=k;$('pass').innerHTML=PLACES.map(p=>card(p,s.has(p.id)?'':'no')).join('')}}

/* yer */
const PHN=[['s','Sabah'],['o','Öğle'],['b','Gün batımı'],['n','Gece']];
const hour=z=>{try{return new Date().toLocaleTimeString('tr-TR',{timeZone:z,hour:'2-digit',minute:'2-digit'})}catch{return''}};
function scene(ph){phase=ph;$('shot').innerHTML=draw(place.id,ph,'s'+n++);$('ptext').textContent=place.t[PHN.findIndex(x=>x[0]===ph)];$('phs').innerHTML=PHN.map(([k,l])=>`<button data-v="${k}" aria-pressed="${k===ph}">${l}</button>`).join('')}
$('phs').onclick=e=>{const v=e.target.dataset.v;if(v){scene(v);$('phs').querySelector('[aria-pressed=true]').focus()}};
const info=()=>{if(place)$('pinfo').textContent=`${place.c}, orada saat ${hour(place.z)}`};setInterval(info,2e4);
function open(p){place=p;const h=parseInt(hour(p.z))||12;$('pname').textContent=p.n;info();scene(h<5||h>=20?'n':h<10?'s':h<17?'o':'b');wantState();air()}
let snd=false;const air=()=>{const a=snd&&place&&!$('r-yer').hidden;ses(1,a?place.w*.55:0);ses(2,a?place.wi*.6:0);[1,2].forEach(i=>$('a'+i).value=a?place[i===1?'w':'wi']*57:0)};
$('snd').onclick=()=>{snd=!snd;$('snd').setAttribute('aria-pressed',snd);air()};
const wish=()=>place&&list('r').find(([,v])=>v.p===place.id),wantState=()=>{const w=!!wish();$('want').textContent=w?'Hayallerinde':'Bir gün gerçekten gideceğim';$('want').setAttribute('aria-pressed',w)};
$('want').onclick=()=>{const w=wish();if(w){put(w[0],null);toast('Hayallerinden çıkarıldı.',()=>put(w[0],w[1]))}else{put(nid('r'),{k:'r',at:Date.now(),t:place.n+' yolculuğu',p:place.id,s:'',ok:0});toast('Hayallerine eklendi.')}wantState()};
$('card').onclick=()=>{if(W.text.trim()&&!W.q.startsWith(place.n))toast('Yarım kalan yazın duruyor, kartpostal onun yerine başlamadı.');else{W.q=place.n+' kartpostalı: kime yazıyorsun, ne görüyorsun?';write();draft()}go('yazi')};

/* motivasyon */
let nk='';const ink=()=>document.querySelector('nav').style.color=$('r-guc').hidden?'':nk;
function story(){const s=STORY[W.st=((W.st|0)%STORY.length+STORY.length)%STORY.length],e=$('story');e.style.setProperty('--c',s[3]);e.style.setProperty('--k',s[4]);nk=s[4];ink();const N=e.children[0];N.textContent=s[0];N.style.fontSize=s[0].length>4?'clamp(64px,18.5vw,270px)':s[0].length>3?'clamp(96px,27vw,380px)':'';e.children[1].textContent=s[1];e.children[2].textContent=s[2]}
$('sn').onclick=()=>{W.st++;story();draft()};$('sp').onclick=()=>{W.st--;story();draft()};
function soz(){
  if(document.activeElement?.id==='newJ'&&$('jx').contains(document.activeElement))return;
  const j=list('j').find(([,v])=>!v.end);
  if(!j){$('jx').innerHTML=`<h2>Kendine 30 günlük bir söz ver</h2><p class="soft" style="margin:10px 0 20px">Tek bir şey seç, küçük olsun. Bir gün kaçırırsan sıfırlanmaz, kaldığın yerden devam edersin.</p><form class="add" id="addJ"><input type="text" id="newJ" maxlength="100" aria-label="Sözün" placeholder="Her gün ne yapacaksın?" required><button class="go">Başla</button></form><div class="row chips">${SOZ.map(s=>`<button data-s="${s}">${s}</button>`).join('')}</div>`;
    $('newJ').value=W.nj;$('newJ').oninput=e=>{W.nj=e.target.value;draft()};const add=t=>{W.nj='';document.activeElement?.blur();put(nid('j'),{k:'j',at:Date.now(),t,d:{}});draft()};$('addJ').onsubmit=e=>{e.preventDefault();const t=$('newJ').value.trim();if(t)add(t)};$('jx').querySelector('.chips').onclick=e=>{if(e.target.dataset.s)add(e.target.dataset.s)};return}
  const[id,v]=j,c=Object.keys(v.d||{}).length,t=key(),done=!!v.d?.[t];
  $('jx').innerHTML=`<h2>${esc(v.t)}</h2><p class="soft" style="margin-top:10px">${c>=30?'30 gün tamam. Verdiğin sözü tuttun.':`${c} gün yaptın, ${30-c} gün kaldı.`}</p><div id="days">${Array.from({length:30},(_,i)=>`<i class="${i<c?'y':''}">${i+1}</i>`).join('')}</div><div class="row">${c>=30?'<button class="go" id="jn">Yeni söz ver</button>':`<button class="go" id="jd" ${done?'disabled':''}>${done?'Bugünkü tamam':'Bugün yaptım'}</button>${done?'<button id="ju">Geri al</button>':''}<button id="jn">Sözü değiştir</button>`}</div>`;
  if($('jd'))$('jd').onclick=()=>put(id,{...v,d:{...v.d,[key()]:1}});if($('ju'))$('ju').onclick=()=>{const d={...v.d};delete d[t];put(id,{...v,d})};
  $('jn').onclick=()=>{put(id,{...v,end:1});if(c<30)toast('Söz kapatıldı.',()=>put(id,v))}}

/* hayaller */
function dreams(){
  if($('rl').contains(document.activeElement)&&document.activeElement.type==='text')return;
  const L=list('r').sort((a,b)=>(a[1].ok||0)-(b[1].ok||0)),h=new Set(L.map(([,v])=>v.t));
  $('rs').innerHTML=DREAMS.filter(d=>!h.has(d)).map(d=>`<button data-s="${d}">${d}</button>`).join('');
  $('rl').innerHTML=L.map(([id,v])=>`<div class="dream ${v.ok?'ok':''}" data-id="${esc(id)}"><input type="checkbox" aria-label="Yaptım: ${esc(v.t)}" ${v.ok?'checked':''}><b>${esc(v.t)}</b><input type="text" maxlength="160" aria-label="İlk adım: ${esc(v.t)}" placeholder="İlk küçük adım" value="${esc(v.s||'')}"><button data-a="del">Sil</button></div>`).join('')}
const dream=t=>put(nid('r'),{k:'r',at:Date.now(),t,s:'',ok:0});
$('newR').oninput=e=>{W.nr=e.target.value;draft()};$('addR').onsubmit=e=>{e.preventDefault();const t=$('newR').value.trim();if(t)dream(t);$('newR').value=W.nr='';draft()};
$('rs').onclick=e=>{if(e.target.dataset.s)dream(e.target.dataset.s)};
$('rl').onchange=e=>{const id=e.target.closest('.dream').dataset.id,v=items[id];if(!v)return;if(e.target.type==='checkbox'){put(id,{...v,ok:e.target.checked?1:0});if(e.target.checked)toast('Bir hayal gerçek oldu.')}else put(id,{...v,s:e.target.value})};
$('rl').onclick=e=>{if(e.target.dataset?.a!=='del')return;const id=e.target.closest('.dream').dataset.id,v=items[id];put(id,null);toast('Silindi.',()=>put(id,v))};

/* yapılanlar: müzik, yazı ve eski sürümden çizimler */
const strokes=v=>{try{return JSON.parse(v.d)}catch{return[]}};
function line(g,s,from=0){g.strokeStyle=s.c;g.lineWidth=s.w;g.lineCap=g.lineJoin='round';const p=s.p,rot=s.m>2?s.m/2:1;
  for(let a=0;a<rot;a++)for(const f of s.m>1?[1,-1]:[1]){g.save();g.translate(500,500);g.rotate(a*2*Math.PI/rot);g.scale(f,1);g.beginPath();g.moveTo(p[from]-500,p[from+1]-500);if(p.length<=from+2)g.lineTo(p[from]-499.9,p[from+1]-500);for(let i=from+2;i<p.length;i+=2)g.lineTo(p[i]-500,p[i+1]-500);g.stroke();g.restore()}}
const paint=(g,st,k=1)=>{g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,1000,1000);st.forEach(s=>line(g,s))};

function made(){
  const L=Object.entries(items).filter(([,v])=>'scy'.includes(v.k)).sort((a,b)=>b[1].at-a[1].at);$('none').hidden=L.length>0;
  $('made').innerHTML=L.map(([id,v])=>`<article data-id="${esc(id)}">${v.k==='c'?'<canvas width="300" height="300"></canvas>':v.k==='s'?`<svg viewBox="0 0 160 100" preserveAspectRatio="none" aria-hidden="true">${Object.keys(v.g||{}).map(c=>{const[r,x]=c.split('-').map(Number);return `<rect x="${x*10+1}" y="${r*10+1}" width="8" height="8" rx="2" fill="${COLS[r]}"/>`}).join('')}</svg>`:`<p><b>${esc(v.q)}</b><br>${esc(v.t)}</p>`}<span class="soft">${v.k==='c'?'Çizim':v.k==='s'?'Müzik':'Yazı'}, ${new Date(v.at).toLocaleDateString('tr-TR',{day:'numeric',month:'long'})}</span><div class="row">${v.k==='c'?'':'<button data-a="open">Aç</button>'}<button data-a="del">Sil</button></div></article>`).join('');
  $('made').querySelectorAll('canvas').forEach(c=>paint(c.getContext('2d'),strokes(items[c.closest('article').dataset.id]),.3))}
$('made').onclick=e=>{const a=e.target.dataset?.a,id=e.target.closest('article')?.dataset.id,v=items[id];if(!v||!a)return;
  if(a==='del'){put(id,null);return toast('Silindi.',()=>put(id,v))}
  if(v.k==='s'){W.grid={...v.g};W.bpm=v.b;W.sid=id;grid();go('muzik')}if(v.k==='y'){W.text=v.t;W.q=v.q;W.wid=id;write();go('yazi')}draft();scrollTo(0,0)};

/* müzik */
let ac;const audio=()=>{ac??=new(window.AudioContext||webkitAudioContext)();ac.resume();return ac};
const NOTES=[['Do',523.25],['La',440],['Sol',392],['Mi',329.63],['Re',293.66],['Do',261.63],['La',220],['Sol',196],['Zil',0],['Davul',0]];
const COLS=['#ff8a70','#f7a14f','#ffd45e','#b9dc5a','#8ccf5f','#5fcf9f','#6cc5d4','#8fb0f0','#f4f7e8','#f5a3b5'];
let nb;const noise=()=>{if(!nb){nb=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const s=ac.createBufferSource();s.buffer=nb;s.loop=true;return s};
function hit(r,t){const g=ac.createGain();g.connect(ac.destination);
  const env=(v,l)=>{g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+l)};
  if(r===8){const n=noise(),f=ac.createBiquadFilter();f.type='highpass';f.frequency.value=7000;n.connect(f).connect(g);env(.13,.06);n.start(t);n.stop(t+.07)}
  else{const o=ac.createOscillator();o.connect(g);if(r===9){o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(45,t+.15);env(.6,.28)}else{o.type='triangle';o.frequency.value=NOTES[r][1];env(.2,.55)}o.start(t);o.stop(t+.6)}}
let cells=[];
function grid(){$('grid').innerHTML=NOTES.map(([n],r)=>`<span>${n}</span>`+[...Array(16)].map((_,c)=>`<button data-c="${r}-${c}" class="${c%4?'':'q'} ${W.grid[r+'-'+c]?'on':''}" style="--c:${COLS[r]}" aria-label="${n}, vuruş ${c+1}" aria-pressed="${!!W.grid[r+'-'+c]}"></button>`).join('')).join('');cells=[...$('grid').querySelectorAll('button')];$('bpm').value=W.bpm;$('bpmv').textContent=W.bpm}
$('grid').onclick=e=>{const c=e.target.dataset?.c;if(!c)return;W.grid[c]?delete W.grid[c]:W.grid[c]=1;e.target.classList.toggle('on',!!W.grid[c]);e.target.setAttribute('aria-pressed',!!W.grid[c]);draft();if(W.grid[c]&&!pt){audio();hit(+c.split('-')[0],ac.currentTime+.01)}};
let pt=0,ps=0,pn=0;
function stop(){clearInterval(pt);pt=0;$('play').textContent='Çal';cells.forEach(b=>b.classList.remove('now'))}
$('play').onclick=()=>{if(pt)return stop();audio();ps=0;pn=ac.currentTime+.06;$('play').textContent='Durdur';
  pt=setInterval(()=>{if(pn<ac.currentTime-.3)pn=ac.currentTime+.05;while(pn<ac.currentTime+.12){for(let r=0;r<10;r++)if(W.grid[r+'-'+ps])hit(r,pn);const c=ps;setTimeout(()=>{if(pt)cells.forEach((b,i)=>b.classList.toggle('now',i%16===c))},Math.max(0,(pn-ac.currentTime)*1000));ps=(ps+1)%16;pn+=15/W.bpm}},25)};
const swap=(g,t)=>{const o=W.grid,s=W.sid;W.grid=g;W.sid='';grid();draft();toast(t,()=>{W.grid=o;W.sid=s;grid();draft()})};
$('rnd').onclick=()=>{const g={};let r=4;for(let c=0;c<16;c++){if(Math.random()<.62){r=Math.max(0,Math.min(7,r+Math.floor(Math.random()*5)-2));g[r+'-'+c]=1}if(c%4===0)g['9-'+c]=1;if(c%4===2)g['8-'+c]=1}swap(g,'Yeni bir ezgi geldi.')};
$('mclr').onclick=()=>swap({},'Temizlendi.');
$('bpm').oninput=e=>{W.bpm=+e.target.value;$('bpmv').textContent=W.bpm;draft()};
$('msave').onclick=()=>{if(!Object.keys(W.grid).length)return toast('Önce birkaç kutuya bas.');const n=!items[W.sid];if(n)W.sid=nid('s');put(W.sid,{k:'s',at:items[W.sid]?.at||Date.now(),g:{...W.grid},b:W.bpm});draft();toast(n?'Kaydedildi.':'Değişiklik kaydedildi.')};

/* yazı */
const wcount=()=>{const n=W.text.trim().split(/\s+/).filter(Boolean).length;$('wc').textContent=n?`${n} kelime`:''};
function write(){W.q||=daily(QS);$('q').textContent=W.q;$('wr').value=W.text;wcount()}
$('wr').oninput=e=>{W.text=e.target.value;wcount();draft()};
$('wq').onclick=()=>{W.q=pick(QS,W.q);write();draft()};
$('wsave').onclick=()=>{if(!W.text.trim())return toast('Önce bir şeyler yaz.');const id=items[W.wid]?W.wid:nid('y'),n=!items[id];put(id,{k:'y',at:items[id]?.at||Date.now(),q:W.q,t:W.text});W.text=W.wid='';W.q=pick(QS,W.q);write();draft();toast(n?'Kaydedildi.':'Değişiklik kaydedildi.')};

/* arka plan sesleri */
const AMB=[['Yağmur','highpass',1100,.16,0,0],['Dalga','lowpass',420,.55,.09,.42],['Rüzgâr','bandpass',480,.5,.13,.3],['Ateş','lowpass',170,.8,0,0]],on=[];
$('amb').innerHTML=AMB.map(([n],i)=>`<label>${n}<input type="range" id="a${i}" min="0" max="100" value="0"></label>`).join('');
$('amb').oninput=e=>ses(+e.target.id.slice(1),e.target.value/100);
function ses(i,v){if(!v&&!on[i])return;audio();
  if(!on[i]){const[,ty,fr,g,lf,dep]=AMB[i],n=noise(),f=ac.createBiquadFilter(),m=ac.createGain(),o=ac.createGain();f.type=ty;f.frequency.value=fr;m.gain.value=g;o.gain.value=0;n.connect(f).connect(m).connect(o).connect(ac.destination);n.start(0,Math.random()*2);
    if(lf){const l=ac.createOscillator(),d=ac.createGain();l.frequency.value=lf;d.gain.value=dep;l.connect(d).connect(m.gain);l.start()}
    if(i===3)setInterval(()=>{if(o.gain.value<.01||Math.random()>.45)return;const c=noise(),h=ac.createBiquadFilter(),q=ac.createGain(),t=ac.currentTime;h.type='bandpass';h.frequency.value=900+Math.random()*2500;q.gain.setValueAtTime(.5*Math.random(),t);q.gain.exponentialRampToValueAtTime(.001,t+.04);c.connect(h).connect(q).connect(o);c.start(t,Math.random()*2);c.stop(t+.05)},110);
    on[i]=o}
  on[i].gain.setTargetAtTime(v,ac.currentTime,.4)}


/* sayfalar */
function render(){pass();soz();dreams();made();wantState()}
function go(r){location.hash===('#'+r)?route():location.hash=r}
function route(){
  const h=location.hash.slice(1),r=PL[h]?'yer':ROOMS.some(x=>x[0]===h)?h:'dunya';
  if(Globe.flying()&&r!=='dunya'){Globe.end();return}
  document.querySelectorAll('.room').forEach(e=>e.hidden=e.id!=='r-'+r);$('snds').hidden=!(r==='muzik'||r==='yazi');$('mades').hidden=!(r==='muzik'||r==='yazi');
  ink();$('toast').hidden=true;Globe.show(r==='dunya');if(r!=='muzik'&&pt)stop();if(r==='yer')open(PL[h]);else if(snd){snd=false;$('snd').setAttribute('aria-pressed','false');air()}
  $('nav').querySelectorAll('a').forEach(a=>{const c=a.getAttribute('href')==='#'+(r==='yer'?'dunya':r);c?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});scrollTo(0,0);
  if(r==='dunya'){Globe.look(here());if(goTo){const g=goTo;goTo=null;setTimeout(()=>fly(g),350)}}}
$('nav').innerHTML='<a href="#dunya">Boşver</a>'+ROOMS.map(r=>`<a href="#${r[0]}">${r[1]}</a>`).join('')+'<span id="where" role="status"></span>';addEventListener('hashchange',route);

function start(d){
  Object.assign(W,ls('w')||{},d?.W||{});if(!Array.isArray(W.st))W.st=+W.st||0;else W.st=0;if(!d&&!ls('w'))W.st=Math.floor(Date.parse(key())/864e5);
  if(!Object.keys(W.grid).length&&!W.sid)W.grid=Object.fromEntries('5-0 3-2 2-4 3-6 1-8 2-10 3-12 4-14 9-0 9-4 9-8 9-12 8-2 8-6 8-10 8-14'.split(' ').map(c=>[c,1]));
  $('newR').value=W.nr||'';if(!webgl)$('say').children[0].textContent='Nereye gidelim?';story();grid();write();render();route()}
const hot=window.claude?.hot;hot?.snapshot?.(()=>({W}));hot?.ready?hot.ready(start):start(hot?.data);
if(!ready)(async()=>{
  const off=()=>{if(!ready){ready=true;say('Yalnızca bu tarayıcıda kayıtlı');render()}},tm=setTimeout(off,1e4);
  try{const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]),id=user&&await user.id();if(!db||!id){clearTimeout(tm);return off()}
    db.collection('data/users/'+id).onSnapshot(sn=>{if(sn.metadata?.fromCache)return;clearTimeout(tm);
      const n={};sn.docs.forEach(d=>n[d.id]=d.data());for(const k in dirty)dirty[k]?n[k]=dirty[k]:delete n[k];
      const first=!col,ch=JSON.stringify(n)!==JSON.stringify(items);items=n;ls('i',items);ready=true;
      if(first){col=db.collection('data/users/'+id);say('');Object.keys(dirty).forEach(send)}if(first||ch)render()
    },()=>{clearTimeout(tm);off()})
  }catch{clearTimeout(tm);off()}})();
}
