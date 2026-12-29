{
const $=i=>document.getElementById(i),KEY='bosver';
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),num=n=>Math.round(n).toLocaleString('tr-TR');
const key=(t=Date.now())=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const pick=(a,not)=>{const b=a.filter(x=>x!==not);return b[Math.floor(Math.random()*b.length)]},daily=a=>a[Math.floor(Date.parse(key())/864e5)%a.length];
const ROOMS=[['dunya','Dünya'],['amerika','Amerika'],['sozler','Sözler'],['hayaller','Hayaller'],['yazi','Yazı']],HOME={la:41.01,lo:28.98},PL=Object.fromEntries(PLACES.map(p=>[p.id,p]));
const QS=['Çocukken en sevdiğin yer neresiydi? Orayı kokusuyla anlat.','Bugün gördüğün en sıradan şeyi ilginçmiş gibi anlat.','Bir günlüğüne görünmez olsan nereye giderdin?','Şehrine hiç gelmemiş birine onu üç cümlede anlat.','Seni en son ne çok güldürdü?','Beş yıl sonraki sana kısa bir not bırak.','Otobüste yanında oturan yabancının hayatını uydur.','Kendi dükkânın olsa ne satardın, adı ne olurdu?','Unutamadığın bir yemeği anlat.','Bir ada senin olsa ilk üç kuralın ne olurdu?','Evindeki bir eşya konuşabilse senin hakkında ne derdi?','Kimsenin bilmediği küçük bir başarın ne?','Bir hikâye şöyle başlıyor: "Kapıyı açtığımda deniz oradaydı." Devam et.','Yağmur olmasa dünya nasıl olurdu?','Hangi yaşına bir günlüğüne dönmek isterdin, neden?','Son zamanlarda fikrini değiştirdiğin bir konu var mı?','Bir şarkıyı hiç duymamış birine sözcüklerle anlat.','Gece üçte şehirde kim uyanık, ne yapıyor?','Yarını güzel yapacak tek bir şey seç.','İki düşman bir asansörde kalıyor. İlk cümle ne?'];
// [söz, kimin, zemin, yazı rengi]
const QUOTES=[["Zamanın sınırlı, onu başkasının hayatını yaşayarak harcama.","Steve Jobs, 2005","#2456ff","#ffffff"],
["Kolay görünmesi için çok çalışmam gerekti.","Roger Federer, 2024","#ffcf33","#1b1400"],
["Denemekten asla utanma. Zahmetsizlik bir efsane.","Taylor Swift, 2022","#0f7a5a","#ffffff"],
["Sporda başarısızlık yoktur. İyi günler vardır, kötü günler vardır.","Giannis Antetokounmpo, 2023","#16181d","#f3e9d8"],
["İstemediğin işte de başarısız olabilirsin, o yüzden sevdiğin şeyi denemeye değer.","Jim Carrey, 2014","#e5202e","#ffffff"],
["Hedeflerinin seviyesine yükselmezsin, sistemlerinin seviyesine düşersin.","James Clear, 2018","#b81414","#ffffff"],
["Dibe vurmak, hayatımı yeniden kurduğum sağlam zemin oldu.","J.K. Rowling, 2008","#bfe4ff","#06223a"],
["Ben yeni Usain Bolt ya da Michael Phelps değilim. Ben ilk Simone Biles'ım.","Simone Biles, 2016","#f4f1ea","#c2101f"],
["İş bitmedi. Bitti mi? Sanmıyorum.","Kobe Bryant, 2009","#0a2540","#8fd3ff"],
["Bir şey yeterince önemliyse, büyük ihtimalle başaramayacak olsan bile denemelisin.","Elon Musk, 2014","#f7b5d0","#3d0a22"],
["Yıldızlara bakmayı unutma, ayaklarına değil.","Stephen Hawking, 2012","#ff7a1a","#200b00"],
["Çok çalışmalı, inatçı olmalısınız.","Aziz Sancar, 2021","#cdd6e0","#10141f"],
["Attığın her adım, olmak istediğin kişiye verilmiş bir oydur.","James Clear, 2018","#7bc043","#0b1f05"],
["Gerçekten çok çalışır ve nazik olursan harika şeyler olur.","Conan O'Brien, 2010","#5b2bd9","#ffffff"],
["Beklediğimiz kişiler biziz. Aradığımız değişim biziz.","Barack Obama, 2008","#0b6e8f","#ffffff"],
["Bir öğretmen, bir kitap, bir kalem dünyayı değiştirebilir.","Malala Yousafzai, 2013","#f2a7a0","#3a0d0a"]];
const DREAMS=['Bir enstrümanda tek bir şarkıyı baştan sona çal','Gece çadırda yıldızların altında uyu','Tek başına başka bir şehre git','Bir dağın zirvesine çık','Kendi paramla bir yolculuk yap','Yabancı bir dilde sohbet et'],SOZ=['Her gün 20 dakika yürüyeceğim','Her gün 10 şınav çekeceğim','Yatakta telefona bakmayacağım','Her gün birine iyilik yapacağım'];

/* kayıt: her iş ayrı belge; önce tarayıcı, varsa kişiye özel veritabanı.
   f favori söz, y yazı, v uçuş, r hayal, j 30 günlük söz, u Amerika planı (s, c, h, m eski sürümlerden kalan kayıtlar) */
let items={},dirty={},W={text:'',q:'',wid:'',nr:'',nj:'',st:0},col=null,ready=!window.claude?.use;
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
let place=null,shot=0,goTo=null;
const card=p=>`<button class="card" data-p="${p.id}"><img src="img/${p.id}-s.jpg" alt="" loading="lazy"><b>${p.n}</b></button>`;
const dist=(a,b)=>{const r=Math.PI/180,c=Math.sin(a.la*r)*Math.sin(b.la*r)+Math.cos(a.la*r)*Math.cos(b.la*r)*Math.cos((a.lo-b.lo)*r);return Math.round(6371*Math.acos(Math.max(-1,Math.min(1,c))))};
const fly=id=>{if(PL[id])go(id)};
$('nx').onclick=()=>fly(pick(PLACES.map(p=>p.id),place?.id));

/* yer */
const hour=z=>{try{return new Date().toLocaleTimeString('tr-TR',{timeZone:z,hour:'2-digit',minute:'2-digit'})}catch{return''}};
const pics=()=>PHOTOS[place.id];
const STOPS={newyork:{'Özgürlük Heykeli':[40.6892,-74.0445],'Brooklyn Köprüsü':[40.7061,-73.9969],'Empire State':[40.7484,-73.9857],'Times Square':[40.758,-73.9855],'Central Park':[40.7712,-73.9742],'Gece Manhattan':null},
losangeles:{'Şehir merkezi':[34.0522,-118.2437],'Palmiyeli yollar':[34.078,-118.24],'Hollywood':[34.1341,-118.3215],'Gece manzarası':null}};
const near=(a,b)=>{const r=Math.PI/180,x=(b[1]-a[1])*r*Math.cos((a[0]+b[0])*r/2),y=(b[0]-a[0])*r;return (6371*Math.hypot(x,y)).toLocaleString('tr-TR',{maximumFractionDigits:1})};
function tour(){
  const T=STOPS[place.id];$('tour').hidden=!T;if(!T)return;const L=pics(),names=Object.keys(T),cur=L[shot].s,i=names.indexOf(cur),prev=names[i-1];
  $('th').textContent=`${place.n} içinde gez`;$('tnote').textContent=prev&&T[prev]&&T[cur]?`${prev} durağından ${cur} durağına kuş uçuşu ${near(T[prev],T[cur])} km.`:`Durak ${i+1} / ${names.length}: ${cur}`;
  $('stops').innerHTML=names.map((n,k)=>{const f=L.find(x=>x.s===n);return `<button class="card" data-s="${n}" aria-pressed="${n===cur}"><img src="img/${f.f}" alt="" loading="lazy"><b>${k+1}. ${n}</b></button>`}).join('');
  $('ns').textContent=names[i+1]?`Sıradaki durak: ${names[i+1]}`:'Baştan başla';$('ns').onclick=()=>stop(names[i+1]||names[0])}
function stop(n){scene(pics().findIndex(x=>x.s===n));scrollTo({top:0,behavior:'smooth'})}
$('stops').onclick=e=>{const n=e.target.closest('.card')?.dataset.s;if(n)stop(n)};
function scene(i){const L=pics();shot=(i+L.length)%L.length;const f=L[shot],im=new Image();im.alt=f.t;im.src='img/'+f.f;$('shot').querySelector('.pics').replaceChildren(im);$('ptext').textContent=f.t;tour();$('cred').textContent=`Fotoğraf: ${f.a}, ${f.l}`;$('cred').href=f.u;
  $('phs').hidden=$('pv').hidden=$('nt').hidden=L.length<2;$('phs').innerHTML=L.map((x,k)=>`<button class="th" ${STOPS[place.id]&&x.s!==L[shot].s?'hidden':''} data-v="${k}" aria-label="${k+1}. fotoğraf" aria-pressed="${k===shot}"><img src="img/${STOPS[place.id]?x.f.replace('.jpg','-t.jpg'):x.f}" alt=""></button>`).join('');new Image().src='img/'+L[(shot+1)%L.length].f}
$('phs').onclick=e=>{const v=e.target.closest('button')?.dataset.v;if(v!==undefined){scene(+v);$('phs').querySelector('[aria-pressed=true]').focus()}};
$('pv').onclick=()=>scene(shot-1);$('nt').onclick=()=>scene(shot+1);
addEventListener('keydown',e=>{if($('r-yer').hidden||/INPUT|TEXTAREA/.test(e.target.tagName))return;if(e.key==='ArrowRight')scene(shot+1);if(e.key==='ArrowLeft')scene(shot-1)});
const info=()=>{if(place)$('pinfo').textContent=`${place.c}, orada saat ${hour(place.z)}`};setInterval(info,2e4);
function open(p){place=p;$('pname').textContent=p.n;$('gowalk').hidden=!WALKS[p.id];$('gowalk').onclick=()=>{W.wc=p.id;W.bc=0;W.wi=0;draft();go('dunya')};info();scene(0);wantState();air()}
let snd=false;const air=()=>{const a=snd&&place&&!$('r-yer').hidden;ses(1,a?place.w*.55:0);ses(2,a?place.wi*.6:0);[1,2].forEach(i=>$('a'+i).value=a?place[i===1?'w':'wi']*57:0)};
$('snd').onclick=()=>{snd=!snd;$('snd').setAttribute('aria-pressed',snd);air()};
const wish=()=>place&&list('r').find(([,v])=>v.p===place.id),wantState=()=>{const w=!!wish();$('want').textContent=w?'Hayallerinde':'Bir gün gerçekten gideceğim';$('want').setAttribute('aria-pressed',w)};
$('want').onclick=()=>{const w=wish();if(w){put(w[0],null);toast('Hayallerinden çıkarıldı.',()=>put(w[0],w[1]))}else{put(nid('r'),{k:'r',at:Date.now(),t:place.n+' yolculuğu',p:place.id,s:'',ok:0});toast('Hayallerine eklendi.')}wantState()};
$('card').onclick=()=>{if(W.text.trim()&&!W.q.startsWith(place.n))toast('Yarım kalan yazın duruyor, kartpostal onun yerine başlamadı.');else{W.q=place.n+' kartpostalı: kime yazıyorsun, ne görüyorsun?';write();draft()}go('yazi')};

/* Amerika: seçilen şehir ve yol haritası tek belgede ('amerika') */
const CITY={
newyork:['Hiç uyumayan, her dilin konuşulduğu şehir. Araban olmadan yaşayabilirsin.',['Köşedeki dükkândan peynirli yumurtalı bagel alıyorsun, metroya iniyorsun.','Bryant Park\'ta öğle yemeği. Yan masada dört ayrı dil konuşuluyor.','Brooklyn\'e yürüyerek dönüyorsun, köprüden şehir tek tek yanıyor.','Gece on birde canın pizza çekiyor. Açık yer bulmak iki dakika sürüyor.']],
losangeles:['Yıl boyu güneş, okyanus ve dağ aynı gün içinde. Araba şart.',['Kapıyı açıyorsun, aralık ayında tişört havası.','Taco kamyonunun önünde sıradasın, gölge ararken palmiyeye yaslanıyorsun.','Santa Monica\'da güneş okyanusa iniyor, iskelede dönme dolap yanıyor.','Griffith tepesinden bakıyorsun, ışıklar ufka kadar gidiyor.']],
sanfrancisco:['Teknoloji şirketleri, sis ve dik yokuşlar. Çok güzel, çok pahalı.',['Sis Golden Gate\'i yutmuş, sadece kulelerin ucu görünüyor.','Kampüste laptoplar açık, birileri dünyayı değiştirecek uygulamayı anlatıyor.','Dolores Park\'ta çimdesin, şehir ayağının altında.','Yazın bile akşam mont giyiyorsun. Buraya alışmanın ilk işareti bu.']],
miami:['Sıcak deniz, renkli binalar, her yerde İspanyolca.',['İşten önce yüzüyorsun. Su ılık.','Little Havana\'da ayaküstü bir Küba kahvesi içiyorsun.','Beş dakikalık yağmur bitti, gökyüzü pembe.','Ocean Drive\'da neonlar yandı, müzik sokağa taşıyor.']],
chicago:['Dev gökdelenler, deniz gibi bir göl, sert kış. New York\'tan daha ucuz.',['Göl kıyısında koşuyorsun, karşı kıyı görünmüyor.','Trenler binaların arasından, başının üstünden geçiyor.','Nehir kenarında gökdelenler altın rengine dönüyor.','Derin tavada pişmiş pizzayı çatalla yiyorsun. Buna pizza denir mi, tartışma bitmiyor.']],
seattle:['Orman, dağ ve kahve. Kışın sık sık ince ince yağar.',['Kahven elinde Pike Place\'e giriyorsun, balıkçılar balık fırlatıyor.','Bulut açıldı, ufukta bir anda Rainier Dağı.','Feribotla adaya geçiyorsun, şehir arkanda küçülüyor.','Yağmur camda. Küçük bir kulüpte tanımadığın bir grup çalıyor.']]};
const WAYS=[['Okul','Bir üniversite ya da dil okulu seni kabul eder, öğrenci vizesine (F-1) başvurursun.'],['İş','Amerika\'daki bir işveren senin için başvuru yapar. En bilinen çalışma vizesi H-1B.'],['Yaz işi','Üniversite öğrencisiysen Work and Travel ile yazın çalışıp gezebilirsin (J-1). Denemek için iyi bir yol.'],['Green Card çekilişi','Açıldığı yıllarda resmi başvurusu internetten yapılır, çok az kişi kazanır. O yıl açık mı, resmi siteden bak.']];
const STEPS=['Şehrini seç','Nasıl gideceğine karar ver','Pasaportunu çıkar ya da yenile','İlk ay için gereken parayı hesapla','Orada yaşayan biriyle konuş','Filmleri Türkçe altyazısız izlemeye başla','Bir kez gezmeye git, yerinde gör'];
const plan=()=>items.amerika||{k:'u',at:0,city:'',done:{},own:[]};
const setPlan=o=>put('amerika',{...plan(),at:Date.now(),...o});
function usa(){
  const p=plan(),c=CITY[p.city]?p.city:'',x=PL[c||'newyork'],km=dist(HOME,x);
  $('uh').textContent=c?`${x.n}, orada saat ${hour(x.z)}. İstanbul'dan ${num(km)} km uzakta.`:'Önce şehrini seç. Fikrini istediğin zaman değiştirebilirsin.';
  const im=$('ui');if(im.dataset.c!==x.id){im.dataset.c=x.id;im.src='img/'+PHOTOS[x.id][0].f;const f=PHOTOS[x.id][0];$('uc').textContent=`Fotoğraf: ${f.a}, ${f.l}`;$('uc').href=f.u}
  $('ut').textContent=c?`Bir gün ${x.n}`:'Amerika\'da yaşamak';
  $('ucity').innerHTML=Object.keys(CITY).map(k=>`<article><button class="card" data-c="${k}" aria-pressed="${k===c}"><img src="img/${k}-s.jpg" alt="" loading="lazy"><b>${PL[k].n}</b></button><p>${CITY[k][0]}</p><a href="#${k}">Fotoğraflarına bak</a></article>`).join('');
  $('ufly').innerHTML=PLACES.filter(q=>q.c==='ABD').map(q=>{const d=dist(HOME,q);return `<button class="card" data-p="${q.id}"><img src="img/${q.id}-s.jpg" alt="" loading="lazy"><b>${q.n}<br><small>${num(d)} km</small></b></button>`}).join('');
  $('uday').hidden=!c;if(c)$('uday').innerHTML=`<h2>${x.n} şehrinde sıradan bir gün</h2><ol>${CITY[c][1].map((t,i)=>`<li><b>${['Sabah','Öğle','Akşam','Gece'][i]}</b><p>${t}</p></li>`).join('')}</ol>`;
  const all=[...STEPS,...(p.own||[])],dn=p.done||{},k=all.filter(t=>dn[t]||(t===STEPS[0]&&c)).length;
  $('uk').textContent=`${all.length} adımdan ${k} tanesi tamam.`;$('ub').style.width=k/all.length*100+'%';
  if(!($('ul').contains(document.activeElement)&&document.activeElement.type==='text'))$('ul').innerHTML=all.map((t,i)=>`<li><label><input type="checkbox" data-t="${esc(t)}" ${dn[t]||(i===0&&c)?'checked':''} ${i===0?'disabled':''}><span>${esc(t)}</span></label>${i>=STEPS.length?`<button data-x="${esc(t)}">Sil</button>`:''}</li>`).join('')}
$('ucity').onclick=e=>{const c=e.target.closest('.card')?.dataset.c;if(c){setPlan({city:c});$('ucity').querySelector('[aria-pressed=true]').focus()}};
$('ul').onchange=e=>{const t=e.target.dataset.t,d={...plan().done};e.target.checked?d[t]=1:delete d[t];setPlan({done:d})};
$('ul').onclick=e=>{const t=e.target.dataset?.x;if(t){const o=plan();setPlan({own:o.own.filter(y=>y!==t)});toast('Silindi.',()=>put('amerika',o))}};
$('addU').onsubmit=e=>{e.preventDefault();const t=$('newU').value.trim(),o=plan();if(t&&![...STEPS,...(o.own||[])].includes(t))setPlan({own:[...(o.own||[]),t]});$('newU').value=W.nu='';draft()};
$('newU').oninput=e=>{W.nu=e.target.value;draft()};
$('ufly').onclick=e=>{const p=e.target.closest('.card')?.dataset.p;if(p)fly(p)};
$('uw').innerHTML=WAYS.map(([a,b])=>`<div><h3>${a}</h3><p>${b}</p></div>`).join('');

/* motivasyon */
let nk='';const ink=()=>document.querySelector('nav').style.color=$('r-sozler').hidden?'':nk;
function story(){const s=QUOTES[W.st=((W.st|0)%QUOTES.length+QUOTES.length)%QUOTES.length],e=$('story');e.style.setProperty('--c',s[2]);e.style.setProperty('--k',s[3]);nk=s[3];ink();$('quote').textContent=s[0];$('who').textContent=s[1];favState()}
const favId=()=>list('f').find(([,v])=>v.t===QUOTES[W.st|0][0])?.[0],favState=()=>{const on=!!favId();$('fav').textContent=on?'Kaydedildi':'Bunu sakla';$('fav').setAttribute('aria-pressed',on);
  $('favs').innerHTML=list('f').map(([,v])=>`<li>${esc(v.t)} <span>${esc(v.w)}</span></li>`).join('');$('favbox').hidden=!list('f').length};
$('fav').onclick=()=>{const s=QUOTES[W.st|0];const f=favId();put(f||nid('f'),f?null:{k:'f',at:Date.now(),t:s[0],w:s[1]});favState()};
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

/* yapılanlar: yazı, kartpostal ve eski sürümden çizimler */
const strokes=v=>{try{return JSON.parse(v.d)}catch{return[]}};
function line(g,s,from=0){g.strokeStyle=s.c;g.lineWidth=s.w;g.lineCap=g.lineJoin='round';const p=s.p,rot=s.m>2?s.m/2:1;
  for(let a=0;a<rot;a++)for(const f of s.m>1?[1,-1]:[1]){g.save();g.translate(500,500);g.rotate(a*2*Math.PI/rot);g.scale(f,1);g.beginPath();g.moveTo(p[from]-500,p[from+1]-500);if(p.length<=from+2)g.lineTo(p[from]-499.9,p[from+1]-500);for(let i=from+2;i<p.length;i+=2)g.lineTo(p[i]-500,p[i+1]-500);g.stroke();g.restore()}}
const paint=(g,st,k=1)=>{g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,1000,1000);st.forEach(s=>line(g,s))};

function made(){
  const L=Object.entries(items).filter(([,v])=>'cy'.includes(v.k)).sort((a,b)=>b[1].at-a[1].at);$('none').hidden=L.length>0;
  $('made').innerHTML=L.map(([id,v])=>`<article data-id="${esc(id)}">${v.k==='c'?'<canvas width="300" height="300"></canvas>':`<p><b>${esc(v.q)}</b><br>${esc(v.t)}</p>`}<span class="soft">${v.k==='c'?'Çizim':'Yazı'}, ${new Date(v.at).toLocaleDateString('tr-TR',{day:'numeric',month:'long'})}</span><div class="row">${v.k==='c'?'':'<button data-a="open">Aç</button>'}<button data-a="del">Sil</button></div></article>`).join('');
  $('made').querySelectorAll('canvas').forEach(c=>paint(c.getContext('2d'),strokes(items[c.closest('article').dataset.id]),.3))}
$('made').onclick=e=>{const a=e.target.dataset?.a,id=e.target.closest('article')?.dataset.id,v=items[id];if(!v||!a)return;
  if(a==='del'){put(id,null);return toast('Silindi.',()=>put(id,v))}
  if(v.k==='y'){W.text=v.t;W.q=v.q;W.wid=id;write();go('yazi')}draft();scrollTo(0,0)};

/* ses */
let ac;const audio=()=>{ac??=new(window.AudioContext||webkitAudioContext)();ac.resume();return ac};
let nb;const noise=()=>{if(!nb){nb=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const s=ac.createBufferSource();s.buffer=nb;s.loop=true;return s};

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


/* dünya: tam ekran yürüyüş. claude.ai çerçevesi dışarıdan video göstermez, orada bağlantı verilir */
const boxed=!!window.claude,SITE='https://talhagks.github.io/works/';let sound=false,find='';
const CITIES=Object.entries(WALKS).sort((a,b)=>a[1].n.localeCompare(b[1].n,'tr'));
function cur(){
  if(!WALKS[W.wc])W.wc=pick(CITIES.map(x=>x[0]));
  if(W.bc){const i=((W.wi|0)%BEACHES.length+BEACHES.length)%BEACHES.length,[n,c,id,by,sec]=BEACHES[i];return{n,c,id,by,sec,i,len:BEACHES.length}}
  const C=WALKS[W.wc],L=(W.nt&&C.night.length)||!C.day.length?C.night:C.day,i=((W.wi|0)%L.length+L.length)%L.length,[id,by,sec]=L[i];
  return{n:C.n,c:C.c,id,by,sec,i,len:L.length}}
const cmd=(func,args='')=>$('stage').querySelector('iframe')?.contentWindow.postMessage(JSON.stringify({event:'command',func,args}),'https://www.youtube-nocookie.com');
function walk(){
  const v=cur(),at=30+Math.floor(Math.random()*v.sec*.4),url='https://www.youtube.com/watch?v='+v.id;
  if(boxed)$('stage').innerHTML=`<div class="closed"><div><p>claude.ai sayfasında video oynatılamıyor.</p><p><a class="go" href="${SITE}">Siteyi aç</a></p><p><a href="${url}&t=${at}s">Bu yürüyüşü YouTube'da aç</a></p></div></div>`;
  else{const f=document.createElement('iframe');f.src=`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&mute=1&controls=0&loop=1&playlist=${v.id}&playsinline=1&rel=0&iv_load_policy=3&enablejsapi=1&start=${at}`;f.allow='autoplay; fullscreen; encrypted-media; picture-in-picture';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';f.title=v.n+' yürüyüşü';
    f.onload=()=>{f.contentWindow?.postMessage('{"event":"listening"}','https://www.youtube-nocookie.com');cmd('addEventListener',['onError']);if(sound)setTimeout(()=>cmd('unMute'),900)};$('stage').replaceChildren(f)}
  $('wname').textContent=`${v.n}, ${v.c}`;$('wtour').textContent=`Tur ${v.i+1} / ${v.len}`;$('wby').textContent='Video kaynağı: '+v.by;$('wby').href=url;
  $('ts').checked=sound;$('tn').checked=!!W.nt&&!W.bc;$('tb').checked=!!W.bc;cities()}
function cities(){
  const q=find.toLocaleLowerCase('tr'),L=W.bc?BEACHES.map(([n,c],i)=>[i,n,c,i===((W.wi|0)%BEACHES.length+BEACHES.length)%BEACHES.length]):CITIES.filter(([,x])=>(W.nt?x.night:x.day).length).map(([k,x])=>[k,x.n,x.c,k===W.wc]);
  $('cities').innerHTML=L.filter(([,n,c])=>(n+' '+c).toLocaleLowerCase('tr').includes(q)).map(([k,n,c,on])=>`<button data-c="${k}" aria-pressed="${on}">${n}, ${c}</button>`).join('')||'<p class="soft">Böyle bir yer yok.</p>';
  const on=$('cities').querySelector('[aria-pressed=true]');if(on)$('cities').scrollTop=Math.max(0,on.offsetTop-$('cities').clientHeight/3)}
const pickWalk=o=>{Object.assign(W,o);draft();walk()};
$('cities').onclick=e=>{const c=e.target.dataset.c;if(c===undefined)return;pickWalk(W.bc?{wi:+c}:{wc:c,wi:0});$('world').classList.remove('open')};
$('wfind').oninput=e=>{find=e.target.value;cities()};
$('wprev').onclick=()=>pickWalk({wi:(W.wi|0)-1});$('wnext').onclick=()=>pickWalk({wi:(W.wi|0)+1});
$('wrand').onclick=$('wrand2').onclick=()=>W.bc?pickWalk({wi:Math.floor(Math.random()*BEACHES.length)}):pickWalk({wc:pick(CITIES.filter(([,x])=>(W.nt?x.night:x.day).length).map(x=>x[0]),W.wc),wi:0});
$('tn').onchange=e=>pickWalk({nt:e.target.checked?1:0,bc:0,wi:0});
$('tb').onchange=e=>pickWalk({bc:e.target.checked?1:0,wi:0});
$('ts').onchange=e=>{sound=e.target.checked;cmd(sound?'unMute':'mute')};
$('whide').onclick=()=>{$('world').classList.add('hide');$('world').classList.remove('open')};$('wshow').onclick=$('wshow2').onclick=()=>{$('world').classList.remove('hide');$('world').classList.add('open')};
$('wshare').onclick=async()=>{const v=cur(),u=SITE+'#'+(W.bc?'s-'+v.i:'y-'+W.wc);try{if(navigator.share)await navigator.share({title:'Boşver: '+v.n,url:u});else{await navigator.clipboard.writeText(u);toast('Bağlantı kopyalandı.')}}catch(e){if(e.name!=='AbortError')toast(u)}};
addEventListener('message',e=>{const f=$('stage').querySelector('iframe');if(!f||e.source!==f.contentWindow)return;try{if(JSON.parse(e.data).event==='onError'){toast('Video açılmadı, sıradakine geçtim.');const v=cur();pickWalk(v.len>1?{wi:(W.wi|0)+1}:{wc:pick(CITIES.map(x=>x[0]),W.wc),wi:0})}}catch{}});

/* sayfalar */
function render(){favState();usa();soz();dreams();made();wantState()}
function go(r){location.hash===('#'+r)?route():location.hash=r}
function route(){
  let h=location.hash.slice(1);
  const y=/^y-(.+)$/.exec(h),s=/^s-(\d+)$/.exec(h);if(y&&WALKS[y[1]])Object.assign(W,{wc:y[1],bc:0,wi:0});if(s)Object.assign(W,{bc:1,wi:+s[1]});
  const r=PL[h]?'yer':ROOMS.some(x=>x[0]===h&&h!=='dunya')?h:'yuru';
  document.querySelectorAll('.room').forEach(e=>e.hidden=e.id!=='r-'+r);$('snds').hidden=$('mades').hidden=r!=='yazi';document.body.classList.toggle('walking',r==='yuru');
  ink();$('toast').hidden=true;if(r==='yuru')walk();else $('stage').replaceChildren();if(r==='yer')open(PL[h]);else if(snd){snd=false;$('snd').setAttribute('aria-pressed','false');air()}
  $('nav').querySelectorAll('a').forEach(a=>{const c=a.getAttribute('href')==='#'+(r==='yer'||r==='yuru'?'dunya':r);c?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});scrollTo(0,0)}
$('nav').innerHTML='<a href="#dunya">Boşver</a>'+ROOMS.map(r=>`<a href="#${r[0]}">${r[1]}</a>`).join('')+'<span id="where" role="status"></span>';addEventListener('hashchange',route);

function start(d){
  Object.assign(W,ls('w')||{},d?.W||{});if(!Array.isArray(W.st))W.st=+W.st||0;else W.st=0;if(!d&&!ls('w'))W.st=Math.floor(Date.parse(key())/864e5);
  $('newR').value=W.nr||'';$('newU').value=W.nu||'';story();write();render();route()}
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
