{
const $=i=>document.getElementById(i),KEY='bosver';
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),num=n=>Math.round(n).toLocaleString('tr-TR');
const key=(t=Date.now())=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const pick=(a,not)=>{const b=a.filter(x=>x!==not);return b[Math.floor(Math.random()*b.length)]},daily=a=>a[Math.floor(Date.parse(key())/864e5)%a.length];
const ROOMS=[['dunya','Dünya'],['pencere','Pencere'],['tren','Tren'],['canli','Canlı'],['amerika','Amerika'],['ilham','İlham']],HOME={la:41.01,lo:28.98},PL=Object.fromEntries(PLACES.map(p=>[p.id,p]));
const SOZ=['Her gün 20 dakika yürüyeceğim','Her gün 10 şınav çekeceğim','Yatakta telefona bakmayacağım','Her gün birine iyilik yapacağım'];

/* kayıt: her iş ayrı belge; önce tarayıcı, varsa kişiye özel veritabanı.
   f favori söz, v kaydedilen video, iv saklanan motivasyon videosu, gun sosyal medyasız gün sayacı, j 30 günlük söz, u Amerika planı. Diğer türler kaldırılan bölümlerden kalan kayıtlardır, silinmez */
let items={},dirty={},W={nj:''},col=null,ready=!window.claude?.use;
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
let tt;function toast(t,undo){const e=$('toast');e.hidden=false;e.firstChild.textContent=t;e.lastChild.hidden=!undo;e.lastChild.onclick=()=>{undo();e.hidden=true};clearTimeout(tt);tt=setTimeout(()=>e.hidden=true,undo?7000:2500)}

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
function open(p){place=p;$('pname').textContent=p.n;$('gowalk').hidden=!WALKS[p.id];$('gowalk').onclick=()=>{W.wc=p.id;W.kt='';W.ev=0;W.wi=0;draft();go('dunya')};info();scene(0);air()}
let snd=false;const air=()=>{const a=snd&&place&&!$('r-yer').hidden;ses(1,a?place.w*.55:0);ses(2,a?place.wi*.6:0)};
$('snd').onclick=()=>{snd=!snd;$('snd').setAttribute('aria-pressed',snd);air()};

/* Amerika: seçilen şehir ve yol haritası tek belgede ('amerika') */
const CITY={
newyork:['Hiç uyumayan, her dilin konuşulduğu şehir. Araban olmadan yaşayabilirsin.'],
losangeles:['Yıl boyu güneş, okyanus ve dağ aynı gün içinde. Araba şart.'],
sanfrancisco:['Teknoloji şirketleri, sis ve dik yokuşlar.'],
miami:['Sıcak deniz, renkli binalar, her yerde İspanyolca.'],
chicago:['Dev gökdelenler, deniz gibi bir göl, sert kış.'],
seattle:['Orman, dağ ve kahve. Kışın sık sık ince ince yağar.']};
/* g: saat ve o saatte olan, b: şehir bilgisi, f: fotoğraf numaraları. */
const GUN={
newyork:{"f":[5,2,7],"g":[[7,"Köşedeki dükkândan peynirli yumurtalı bagel alıyorsun, metroya iniyorsun."],[9,"Metrodan çıkınca gökdelenlerin arasındasın. Herkes hızlı yürüyor, bir haftada sen de öyle yürüyorsun."],[12,"Bryant Park'ta öğle yemeği. Yan masada dört ayrı dil konuşuluyor."],[15,"Bir şey almaya çıktın, üç sokak ötede film çekiyorlar. Kimse dönüp bakmıyor bile."],[18,"İşten çıkıp Central Park'a giriyorsun. Beş dakika sonra şehrin sesi kesiliyor."],[20,"Brooklyn'e yürüyerek dönüyorsun, köprüden şehir tek tek yanıyor."],[23,"Canın pizza çekiyor. Açık yer bulmak iki dakika sürüyor."]],"b":[["Hava","Temmuzda gündüz 29 derece, nemli. Ocakta 4 derece, gece eksiye iniyor, kar yağıyor."],["Ulaşım","Araba gerekmez. Metro gece de çalışıyor."],["Mahalleler","Astoria: sakin, her mutfaktan yemek. Williamsburg: genç ve hareketli. Upper West Side: parkın yanı, aileler."],["Ne yenir","Katlanarak yenen dilim pizza, bagel, pastırmalı sandviç, Çin Mahallesi'nde mantı."],["Hafta sonu","Trenle iki saatten kısa sürede Hudson vadisine git, dağ yürüyüşü yap, akşam şehre dön."],["Alışman gereken","Evler küçük, sokaklar gürültülü, yazın metro istasyonları fırın gibi."]]},
losangeles:{"f":[6,1,5],"g":[[7,"Kapıyı açıyorsun, aralık ayında tişört havası."],[8,"Otoyoldasın. On beş kilometre bir saat sürebiliyor, herkesin bir podcast'i var."],[12,"Taco kamyonunun önünde sıradasın, gölge ararken palmiyeye yaslanıyorsun."],[15,"Kahvecide yan masadaki senaryosunu yazıyor. Burada herkesin bir projesi var."],[17,"Hollywood yazısına çıkan yoldasın. Bir yanda dağ, öbür yanda şehir."],[19,"Santa Monica'da güneş okyanusa iniyor, iskelede dönme dolap yanıyor."],[21,"Griffith tepesinden bakıyorsun, ışıklar ufka kadar gidiyor."]],"b":[["Hava","Temmuzda gündüz 29, ocakta 20 derece. Yağmur az, hep kışın yağar."],["Ulaşım","Araba neredeyse şart. Metro var ama her yere gitmiyor."],["Mahalleler","Silver Lake: kafeler ve müzisyenler. Pasadena: ağaçlı sokaklar, müstakil evler. Culver City: film stüdyoları."],["Ne yenir","Taco, Kore mangalı, In-N-Out burger, çilekli donut."],["Hafta sonu","Kışın sabah dağda kayak, akşam şehirde yemek. Joshua Tree çölü iki buçuk saat."],["Alışman gereken","Trafik gününü planlar. Ağustostan sonra orman yangını ve duman olabiliyor."]]},
sanfrancisco:{"f":[2,1,3],"g":[[7,"Sis Golden Gate'i yutmuş, sadece kulelerin ucu görünüyor."],[9,"Tramvay dik yokuşu tırmanıyor. Yürüsen spor salonuna gerek kalmaz."],[12,"Kampüste laptoplar açık, birileri dünyayı değiştirecek uygulamayı anlatıyor."],[15,"Yanından içinde şoför olmayan bir taksi geçiyor. Bakan sadece sensin."],[17,"Dolores Park'ta çimdesin, şehir ayağının altında."],[19,"Mission'da kolun kadar bir burrito alıyorsun, yarısı yarına kalıyor."],[21,"Yazın bile akşam mont giyiyorsun. Buraya alışmanın ilk işareti bu."]],"b":[["Hava","Temmuzda gündüz 19, ocakta 14 derece. En sıcak ay eylül, yazın sis var."],["Ulaşım","Şehir küçük, arabasız yaşanır. Otobüs, tramvay ve BART treni var."],["Mahalleler","Mission: renkli duvarlar, en güneşli yer. Sunset: sakin, okyanusa yakın, sisli. Noe Valley: aileler, güzel evler."],["Ne yenir","Mission burritosu, ekşi mayalı ekmek içinde deniz tarağı çorbası, dim sum."],["Hafta sonu","Muir Woods'ta dev sekoyalar, Napa'da bağlar. Yosemite dört saat."],["Alışman gereken","Yokuşlar ve yazın bile süren sis. Arabada çanta bırakılmaz, camı kırarlar."]]},
miami:{"f":[3,4,1],"g":[[7,"Güneş yeni doğdu, hava şimdiden 25 derece. Koşacaksan şimdi koş."],[9,"Asansörde günaydını önce İspanyolca, sonra İngilizce söylüyorlar."],[12,"Little Havana'da ayaküstü bir Küba kahvesi içiyorsun. Küçücük ama akşama kadar yetiyor."],[15,"Wynwood'da bütün duvarlar resim. Geçen ay baktığın duvar değişmiş."],[17,"Beş dakikalık yağmur bitti, gökyüzü pembe."],[20,"Akşam yemeği burada geç başlar. Masada Küba, Peru ve Kolombiya yan yana."],[22,"Ocean Drive'da neonlar yandı, müzik sokağa taşıyor."]],"b":[["Hava","Temmuzda gündüz 32, ocakta 24 derece. Kar yok, yazın her gün kısa sağanak var."],["Ulaşım","Çoğu yerde araba lazım. Merkezde ücretsiz Metromover treni dolaşıyor."],["Mahalleler","Coral Gables: ağaçlı, şık, müstakil evler. Brickell: gökdelenler ve bankalar. Coconut Grove: yeşil ve sakin."],["Ne yenir","Küba sandviçi, ropa vieja, empanada, misket limonlu turta."],["Hafta sonu","Everglades'te timsah izle ya da köprülerin üstünden Key West'e sür."],["Alışman gereken","Haziran kasım arası kasırga mevsimi. Yazın nem yüzünden dışarıda uzun durulmaz."]]},
chicago:{"f":[1,2,3],"g":[[7,"Göl kıyısında koşuyorsun, karşı kıyı görünmüyor."],[9,"Trenler binaların arasından, başının üstünden geçiyor."],[12,"Millennium Park'ta Fasulye'nin önünden geçiyorsun. Turistler hâlâ kendi yansımasını çekiyor."],[15,"Rüzgâr köşeyi döner dönmez yüzüne çarpıyor. Buranın adı boşuna Rüzgârlı Şehir değil."],[18,"Nehir kenarında gökdelenler altın rengine dönüyor."],[20,"Derin tavada pişmiş pizzayı çatalla yiyorsun. Buna pizza denir mi, tartışma bitmiyor."],[22,"Küçük bir blues kulübündesin. Sahne ile masan arasında iki metre var."]],"b":[["Hava","Temmuzda gündüz 29 derece. Ocakta gündüz 0, gece eksi 8, bazen çok daha soğuk."],["Ulaşım","Araba şart değil. \"L\" treni şehri dolaşıyor, havaalanına da gidiyor."],["Mahalleler","Lincoln Park: parkın ve gölün yanı. Andersonville: sakin, küçük dükkânlar. Oak Park: şehrin dibinde müstakil evler."],["Ne yenir","Derin tava pizza, ketçapsız sosisli, İtalyan usulü dana sandviç, karamelli peynirli patlamış mısır."],["Hafta sonu","Yazın Wrigley Field'da beyzbol, kışın buz pateni. Milwaukee trenle bir buçuk saat."],["Alışman gereken","Kış uzun. İyi bir mont burada lüks değil, ihtiyaç."]]},
seattle:{"f":[1,2,3],"g":[[7,"Yağmur var ama kimsede şemsiye yok. Kapüşonu çekip çıkıyorsun."],[9,"Kahven elinde Pike Place'e giriyorsun, balıkçılar balık fırlatıyor."],[12,"Bulut açıldı, ufukta bir anda Rainier Dağı."],[15,"Göl kıyısında oturuyorsun, önünden bir deniz uçağı kalkıyor."],[18,"Feribotla adaya geçiyorsun, şehir arkanda küçülüyor."],[20,"Kerry Park'tasın. Space Needle tam karşında, pencereler tek tek yanıyor."],[22,"Yağmur camda. Küçük bir kulüpte tanımadığın bir grup çalıyor."]],"b":[["Hava","Temmuzda gündüz 26 derece, kuru ve güneşli. Ocakta 8 derece, gri ve ıslak."],["Ulaşım","Merkezde arabasız olur, tren havaalanına gidiyor. Dağlar için araba lazım."],["Mahalleler","Ballard: eski balıkçı semti, kafeler. Capitol Hill: müzik ve gece hayatı. Queen Anne: tepede manzaralı müstakil evler."],["Ne yenir","Somon, istiridye, teriyaki tavuk, pho. Kahve her köşede."],["Hafta sonu","Rainier Dağı'nda yürüyüş, Olympic yağmur ormanı. Vancouver üç saat."],["Alışman gereken","Kışın hava dört buçukta kararıyor, günlerce güneş görünmeyebiliyor."]]}};
const WAYS=[['Okul','Bir üniversite ya da dil okulu seni kabul eder, öğrenci vizesine (F-1) başvurursun.'],['İş','Amerika\'daki bir işveren senin için başvuru yapar. En bilinen çalışma vizesi H-1B.'],['Yaz işi','Üniversite öğrencisiysen Work and Travel ile yazın çalışıp gezebilirsin (J-1). Denemek için iyi bir yol.'],['Green Card çekilişi','Açıldığı yıllarda resmi başvurusu internetten yapılır, çok az kişi kazanır. O yıl açık mı, resmi siteden bak.']];
const STEPS=['Şehrini seç','Nasıl gideceğine karar ver','Pasaportunu çıkar ya da yenile','İlk ay için gereken parayı hesapla','Orada yaşayan biriyle konuş','Filmleri Türkçe altyazısız izlemeye başla','Bir kez gezmeye git, yerinde gör'];
const plan=()=>items.amerika||{k:'u',at:0,city:'',done:{},own:[]};
const setPlan=o=>put('amerika',{...plan(),at:Date.now(),...o});
function usa(){
  const p=plan(),c=CITY[p.city]?p.city:'',x=PL[c||'newyork'],km=dist(HOME,x);
  $('uh').textContent=c?`${x.n}, orada saat ${hour(x.z)}. İstanbul'dan ${num(km)} km uzakta.`:'Önce şehrini seç. Fikrini istediğin zaman değiştirebilirsin.';
  const im=$('ui'),f=!c&&PHOTOS.newyork.find(q=>q.f==='newyork-4.jpg')||PHOTOS[x.id][0];if(im.dataset.c!==f.f){im.dataset.c=f.f;im.src='img/'+f.f;$('uc').textContent=`Fotoğraf: ${f.a}, ${f.l}`;$('uc').href=f.u}
  $('ut').textContent=c?`Bir gün ${x.n}`:'Amerika\'da yaşamak';
  $('ucity').innerHTML=Object.keys(CITY).map(k=>`<article><button class="card" data-c="${k}" aria-pressed="${k===c}"><img src="img/${k}-s.jpg" alt="" loading="lazy"><b>${PL[k].n}</b></button><p>${CITY[k][0]}</p><a href="#${k}">Fotoğraflarına bak</a></article>`).join('');
  $('ufly').innerHTML=PLACES.filter(q=>q.c==='ABD'&&!CITY[q.id]).map(q=>{const d=dist(HOME,q);return `<button class="card" data-p="${q.id}"><img src="img/${q.id}-s.jpg" alt="" loading="lazy"><b>${q.n}<br><small>${num(d)} km</small></b></button>`}).join('');
  $('uday').hidden=!c;if(c){const G=GUN[c],sa=+new Intl.DateTimeFormat('en-GB',{hour:'2-digit',hourCycle:'h23',timeZone:x.z}).format(new Date()),s=G.g.findLastIndex(([t])=>t<=sa),now=s<0?G.g.length-1:s;
    $('uday').innerHTML=`<div class="head"><div><h2>${x.n} şehrinde sıradan bir gün</h2><p class="soft">Orada saat şimdi ${hour(x.z)}.</p></div><a class="go" href="#y-${c}">Sokaklarında yürü</a></div>
<div class="gf">${G.f.map(n=>`<img src="img/${c}-${n}.jpg" alt="" loading="lazy">`).join('')}</div>
<ol>${G.g.map(([t,m],i)=>`<li${i===now?' class="now"':''}><b>${String(t).padStart(2,'0')}.00${i===now?' <em>Şu an</em>':''}</b><p>${m}</p></li>`).join('')}</ol>
<h3>${x.n} hakkında bilmen gerekenler</h3><dl>${G.b.map(([k,m])=>`<div><dt>${k}</dt><dd>${m}</dd></div>`).join('')}</dl>`}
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

/* ilham: konu başına karışık deste. Deste bitmeden söz tekrar etmez, bitince yeniden karılır */
const KONU=['Başla','Pes etme','Cesaret','Hedef','Disiplin','Kendine inan'],FON=['newyork','chicago','sanfrancisco','seattle','fuji','yosemite','grandcanyon','tromso','paris','lasvegas'].flatMap(k=>(PHOTOS[k]||[]).map(f=>[k,f])).filter(([,f])=>f.f);
let deste=[],desteAd='';
function karis(a,s){a=[...a];for(let i=a.length-1;i>0;i--){s=(s*1664525+1013904223)>>>0;const j=s%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function soyle(d=0){
  W.is??=Math.floor(Math.random()*1e9);W.ii=(W.ii|0)+d;W.ik??=-1;
  const L=ILHAM.filter(q=>W.ik<0||q[2]>>W.ik&1);if(W.ii<0)W.ii=0;const tur=Math.floor(W.ii/L.length),ad=W.ik+'/'+W.is+'/'+tur;if(ad!==desteAd){desteAd=ad;deste=karis(L,W.is+tur*7919)}
  return deste[W.ii%L.length]}
let simdi=null;
function story(d=0){
  const s=simdi=soyle(d);$('quote').textContent=s[0];$('quote').className=s[0].length>75?'uz':'';$('who').textContent=s[1];$('sp').disabled=!W.ii;
  $('konu').innerHTML=`<button data-k="-1" aria-pressed="${!W.iv&&W.ik===-1}">Hepsi</button><button data-k="v" aria-pressed="${!!W.iv}">Videolar</button>`+KONU.map((k,i)=>`<button data-k="${i}" aria-pressed="${!W.iv&&i===W.ik}">${k}</button>`).join('');$('story').classList.toggle('vid',!!W.iv);if(W.iv)vAc();else vKapat();
  const f=FON[(W.ii+W.is)%FON.length][1],e=$('sfon');if(e.dataset.f!==f.f){e.dataset.f=f.f;const im=new Image();im.alt='';im.src='img/'+f.f;e.append(im);while(e.children.length>2)e.firstChild.remove();$('scr').textContent=`Fotoğraf: ${f.a}, ${f.l}`;$('scr').href=f.u}
  favState()}
const favId=()=>simdi&&list('f').find(([,v])=>v.t===simdi[0])?.[0],favState=()=>{const on=!!favId();$('fav').textContent=on?'Saklandı':'Sakla';$('fav').setAttribute('aria-pressed',on);
  $('favs').innerHTML=list('f').map(([,v])=>`<li>${esc(v.t)} <span>${esc(v.w)}</span></li>`).join('');$('favbox').hidden=!list('f').length};
$('fav').onclick=()=>{const f=favId();put(f||nid('f'),f?null:{k:'f',at:Date.now(),t:simdi[0],w:simdi[1]})};
const soyGec=d=>{story(d);draft();if(oto)otoKur()};$('sn').onclick=()=>soyGec(1);$('sp').onclick=()=>soyGec(-1);
$('konu').onclick=e=>{const k=e.target.dataset.k;if(k===undefined)return;if(k==='v'){W.iv=1;otoDur()}else{W.iv=0;W.ik=+k;W.ii=0}soyGec(0);$('konu').querySelector('[aria-pressed=true]').scrollIntoView?.({block:'nearest',inline:'center'})};
let oto=0;const otoKur=()=>{clearTimeout(oto);oto=setTimeout(()=>{if($('r-ilham').hidden)return otoDur();soyGec(1)},Math.max(7000,simdi[0].length*110))},otoDur=()=>{clearTimeout(oto);oto=0;$('soto').setAttribute('aria-pressed',false)};
$('soto').onclick=()=>{if(oto)otoDur();else{otoKur();$('soto').setAttribute('aria-pressed',true)}};
$('spay').onclick=async()=>{const t=`"${simdi[0]}" ${simdi[1]}`;try{if(navigator.share)await navigator.share({text:t});else{await navigator.clipboard.writeText(t);toast('Söz kopyalandı.')}}catch(e){if(e.name!=='AbortError')toast(t)}};
{let x=0,y=0;$('story').addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});$('story').addEventListener('touchend',e=>{const t=e.changedTouches[0],dx=t.clientX-x;if(!W.iv&&!e.target.closest('#konu')&&Math.abs(dx)>60&&Math.abs(dx)>2*Math.abs(t.clientY-y))soyGec(dx<0?1:-1)},{passive:true})}
addEventListener('keydown',e=>{if($('r-ilham').hidden||W.iv||e.ctrlKey||e.metaKey||e.altKey||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;if(e.key==='ArrowRight'||e.key===' '&&e.target===document.body){e.preventDefault();soyGec(1)}else if(e.key==='ArrowLeft')soyGec(-1)});
function soz(){
  if(document.activeElement?.id==='newJ'&&$('jx').contains(document.activeElement))return;
  const j=list('j').find(([,v])=>!v.end);
  if(!j){$('jx').innerHTML=`<h2>Kendine 30 günlük bir söz ver</h2><p class="soft" style="margin:10px 0 20px">Tek bir şey seç, küçük olsun. Bir gün kaçırırsan sıfırlanmaz, kaldığın yerden devam edersin.</p><form class="add" id="addJ"><input type="text" id="newJ" maxlength="100" aria-label="Sözün" placeholder="Her gün ne yapacaksın?" required><button class="go">Başla</button></form><div class="row chips">${SOZ.map(s=>`<button data-s="${s}">${s}</button>`).join('')}</div>`;
    $('newJ').value=W.nj;$('newJ').oninput=e=>{W.nj=e.target.value;draft()};const add=t=>{W.nj='';document.activeElement?.blur();put(nid('j'),{k:'j',at:Date.now(),t,d:{}});draft()};$('addJ').onsubmit=e=>{e.preventDefault();const t=$('newJ').value.trim();if(t)add(t)};$('jx').querySelector('.chips').onclick=e=>{if(e.target.dataset.s)add(e.target.dataset.s)};return}
  const[id,v]=j,c=Object.keys(v.d||{}).length,t=key(),done=!!v.d?.[t];
  $('jx').innerHTML=`<h2>${esc(v.t)}</h2><p class="soft" style="margin-top:10px">${c>=30?'30 gün tamam. Verdiğin sözü tuttun.':`${c} gün yaptın, ${30-c} gün kaldı.`}</p><div id="days">${Array.from({length:30},(_,i)=>`<i class="${i<c?'y':''}">${i+1}</i>`).join('')}</div><div class="row">${c>=30?'<button class="go" id="jn">Yeni söz ver</button>':`<button class="go" id="jd" ${done?'disabled':''}>${done?'Bugünkü tamam':'Bugün yaptım'}</button>${done?'<button id="ju">Geri al</button>':''}<button id="jn">Sözü değiştir</button>`}</div>`;
  if($('jd'))$('jd').onclick=()=>put(id,{...v,d:{...v.d,[key()]:1}});if($('ju'))$('ju').onclick=()=>{const d={...v.d};delete d[t];put(id,{...v,d})};
  $('jn').onclick=()=>{put(id,{...v,end:1});if(c<30)toast('Söz kapatıldı.',()=>put(id,v))}}

/* ses */
let ac;const audio=()=>{ac??=new(window.AudioContext||webkitAudioContext)();ac.resume();return ac};
let nb;const noise=()=>{if(!nb){nb=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const s=ac.createBufferSource();s.buffer=nb;s.loop=true;return s};

/* arka plan sesleri */
const AMB=[['Yağmur','highpass',1100,.16,0,0],['Dalga','lowpass',420,.55,.09,.42],['Rüzgâr','bandpass',480,.5,.13,.3],['Ateş','lowpass',170,.8,0,0]],on=[];
function ses(i,v){if(!v&&!on[i])return;audio();
  if(!on[i]){const[,ty,fr,g,lf,dep]=AMB[i],n=noise(),f=ac.createBiquadFilter(),m=ac.createGain(),o=ac.createGain();f.type=ty;f.frequency.value=fr;m.gain.value=g;o.gain.value=0;n.connect(f).connect(m).connect(o).connect(ac.destination);n.start(0,Math.random()*2);
    if(lf){const l=ac.createOscillator(),d=ac.createGain();l.frequency.value=lf;d.gain.value=dep;l.connect(d).connect(m.gain);l.start()}
    if(i===3)setInterval(()=>{if(o.gain.value<.01||Math.random()>.45)return;const c=noise(),h=ac.createBiquadFilter(),q=ac.createGain(),t=ac.currentTime;h.type='bandpass';h.frequency.value=900+Math.random()*2500;q.gain.setValueAtTime(.5*Math.random(),t);q.gain.exponentialRampToValueAtTime(.001,t+.04);c.connect(h).connect(q).connect(o);c.start(t,Math.random()*2);c.stop(t+.05)},110);
    on[i]=o}
  on[i].gain.setTargetAtTime(v,ac.currentTime,.4)}


/* dünya: tam ekran yürüyüş. claude.ai çerçevesi dışarıdan video göstermez, orada bağlantı verilir */
const boxed=!!window.claude,SITE='https://talhagks.github.io/works/';let sound=false,find='';
const CITIES=Object.entries(WALKS).sort((a,b)=>a[1].n.localeCompare(b[1].n,'tr'));
const KITA={'Kuzey Amerika':['ABD','Kanada','Meksika'],'Güney Amerika':['Arjantin','Brezilya','Şili'],Avrupa:['Almanya','Avusturya','Belçika','Çekya','Danimarka','Finlandiya','Fransa','Hollanda','İngiltere','İrlanda','İskoçya','İspanya','İsveç','İsviçre','İtalya','Macaristan','Norveç','Polonya','Portekiz','Rusya','Sırbistan','Yunanistan'],Asya:['Çin','Güney Kore','Japonya','Malezya','Singapur','Tayland','Tayvan'],Okyanusya:['Avustralya','Yeni Zelanda']},kita=c=>Object.keys(KITA).find(k=>KITA[k].includes(c))||'Diğer';
/* W.ev: 0 şehirler, yoksa liste adı; W.ek: listenin bölümü */
const MOD={mah:{ad:'Dünya',alt:'Amerikan mahallelerinde yürü',bas:'Amerikan mahalleleri',ras:'Rastgele mahalle',v:EVLER},
pencere:{ad:'Pencere',alt:'Başka bir pencereden bak',bas:'Manzara seç',ras:'Rastgele pencere',v:KANAL.pencere},
tren:{ad:'Tren',alt:'Öne otur, yolu izle',bas:'Yol seç',ras:'Rastgele tren',v:KANAL.tren},
canli:{ad:'Canlı',alt:'Şu an ne oluyor, bak',bas:'Kamera seç',ras:'Rastgele kamera',v:KANAL.canli}};
const turlar=x=>W.nt?x.night:x.day;
const pool=all=>CITIES.filter(([,x])=>turlar(x).length&&(all||!W.kt||kita(x.c)===W.kt));
const kitalar=()=>{const n={};pool(1).forEach(([,x])=>n[kita(x.c)]=(n[kita(x.c)]||0)+1);$('wkt').innerHTML='<option value="">Her yer</option>'+[...Object.keys(KITA),'Diğer'].filter(k=>n[k]).map(k=>`<option value="${k}">${k} (${n[k]})</option>`).join('');$('wkt').value=n[W.kt]?W.kt:W.kt=''};
/* simgeler: 24 birimlik çizgiler */
const IK={dunya:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c4 4 4 14 0 18c-4-4-4-14 0-18"/>',pencere:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M12 3v18M4 12h16"/>',tren:'<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M9 14h.01M15 14h.01M9 17l-2 4M15 17l2 4"/>',canli:'<circle cx="12" cy="12" r="2"/><path d="M8.5 8.5a5 5 0 0 0 0 7M15.5 8.500a5 5 0 0 1 0 7M5.5 5.500a9.2 9.2 0 0 0 0 13M18.5 5.500a9.2 9.2 0 0 1 0 13"/>',amerika:'<path d="M5 21V4h14l-3.5 4.500L19 13H5"/>',ilham:'<path d="M13 2L5 13.5h6L10 22l9-12h-6.5z"/>',ay:'<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>',
ses:'<path d="M4 9v6h4l5 4V5L8 9zM16.5 9a4.2 4.2 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>',sessiz:'<path d="M4 9v6h4l5 4V5L8 9zM17 9.500l5 5M22 9.500l-5 5"/>',harita:'<path d="M12 21c5-5.5 7-8 7-11a7 7 0 0 0-14 0c0 3 2 5.5 7 11z"/><circle cx="12" cy="10" r="2.5"/>',kaydet:'<path d="M6 3h12v18l-6-4.500L6 21z"/>',paylas:'<path d="M12 15V3M8 7l4-4 4 4M5 12v8h14v-8"/>',durdur:'<path d="M8 5v14M16 5v14"/>',oynat:'<path d="M7 4l12 8-12 8z"/>',tam:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',kucult:'<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',rast:'<path d="M3 7h4l9 10h5M3 17h4l2.5-2.800M13.5 9.800L16 7h5M18 4l3 3-3 3M18 14l3 3-3 3"/>',geri:'<path d="M15 5l-7 7 7 7"/>',ileri:'<path d="M9 5l7 7-7 7"/>',kapa:'<path d="M5 5l6 7-6 7M13 5l6 7-6 7"/>',ac:'<path d="M4 6h16M4 12h16M4 18h16"/>'};
const ikon=k=>`<svg class="ik" viewBox="0 0 24 24" aria-hidden="true">${IK[k]}</svg>`,iw=(ids,k,t,on)=>ids.split(' ').forEach(i=>{const b=$(i);if(b.dataset.s!==k+t){b.dataset.s=k+t;b.innerHTML=ikon(k)+`<span>${t}</span>`;b.title=t}if(on!==undefined)b.setAttribute('aria-pressed',on)});
iw('wprev vp','geri','Önceki video');iw('wnext vn','ileri','Sonraki video');iw('whide','kapa','Menüyü gizle');iw('wshow','ac','Menü');iw('wmap','harita','Harita');iw('wshare','paylas','Paylaş');
/* kaydedilen videolar: tür v. Yeri her seferinde listelerden bulunur, listeden çıkan video gösterilmez */
let kl=false;const YER={};
for(const [k,x] of CITIES)for(const nt of [0,1])(nt?x.night:x.day).forEach(([id],wi)=>YER[id]??=[x.n,{ev:0,wc:k,nt,wi,kt:''}]);
for(const m in MOD)for(const k in MOD[m].v)MOD[m].v[k].v.forEach(([id,,,y],wi)=>YER[id]??=[(m==='mah'?'Mahalle: ':'')+[MOD[m].v[k].n,y].filter(Boolean).join(', '),{ev:m,ek:k,wi}]);
const kayit=()=>list('v').filter(([,v])=>YER[v.v]);
const kayitDur=()=>{const on=list('v').some(([,v])=>v.v===cur().id);iw('wk2','kaydet',on?'Kayıtlı':'Kaydet',on);$('wkl').textContent=`Kaydettiklerin (${kayit().length})`;$('wkl').setAttribute('aria-pressed',kl);$('wlis').textContent=MOD[W.ev]?.bas||'Şehirler';$('wlis').setAttribute('aria-pressed',!kl)};
function cur(){
  if(W.ev){if(!MOD[W.ev])W.ev='mah';const M=MOD[W.ev].v;if(!M[W.ek])W.ek=Object.keys(M)[0];const E=M[W.ek],L=E.v,i=((W.wi|0)%L.length+L.length)%L.length,[id,by,sec,c]=L[i];return{n:E.n,c:c||(W.ev==='mah'?'ABD':''),id,by,sec,i,len:L.length}}
  if(!WALKS[W.wc])W.wc=pick(CITIES.map(x=>x[0]));
  const C=WALKS[W.wc],L=(W.nt&&C.night.length)||!C.day.length?C.night:C.day,i=((W.wi|0)%L.length+L.length)%L.length,[id,by,sec]=L[i];
  return{n:C.n,c:C.c,id,by,sec,i,len:L.length}}
const cmd=(func,args='')=>$('stage').querySelector('iframe')?.contentWindow.postMessage(JSON.stringify({event:'command',func,args}),'https://www.youtube-nocookie.com');
/* YouTube kaliteyi oynatıcının boyutuna göre seçer: en az 720p istemesi için büyük çizilip ekrana küçültülür */
function fit(){const s=$('stage'),f=s.querySelector('iframe');if(!f||!s.clientWidth)return;const w=Math.max(s.clientWidth,innerWidth<821?1280:1600),k=s.clientWidth/w;f.style.width=w+'px';f.style.height=s.clientHeight/k+'px';f.style.transform=`scale(${k})`}
new ResizeObserver(fit).observe($('stage'));
const HD={tiny:'144p',small:'240p',medium:'360p',large:'480p',hd720:'720p',hd1080:'1080p',hd1440:'1440p',hd2160:'4K',highres:'4K üstü'};
/* şehrin saati ve havası. Hava Open-Meteo'dan gelir, gelmezse sadece saat görünür */
const HAVA=c=>c===0?'açık':c<3?'parçalı bulutlu':c===3?'bulutlu':c<49?'sisli':c<58?'çiseliyor':c<68?'yağmurlu':c<78?'karlı':c<83?'sağanak yağışlı':c<87?'kar yağışlı':'fırtınalı',hava={};
function saatYaz(){const K=!W.ev&&KONUM[W.wc],h=K&&hava[W.wc],t=K?'Saat '+hour(K[2])+(h?.t!==undefined?`, ${h.t} derece, ${h.d}`:''):'';$('wsaat').textContent=[cur().c,t&&t[0].toLowerCase()+t.slice(1)].filter(Boolean).join(', ');$('whava').hidden=h?.t===undefined}
async function havaAl(){const k=W.wc,K=!W.ev&&KONUM[k];saatYaz();if(!K||boxed||Date.now()-(hava[k]?.at||0)<9e5)return;hava[k]={...hava[k],at:Date.now()};
  try{const j=await(await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${K[0]}&longitude=${K[1]}&current=temperature_2m,weather_code`)).json(),t=Math.round(j.current.temperature_2m);if(Number.isFinite(t)){hava[k]={at:Date.now(),t,d:HAVA(j.current.weather_code)};saatYaz()}}catch{}}
setInterval(()=>{if(!$('r-yuru').hidden)havaAl()},2e4);
/* altyazı hiç çıkmasın: YouTube'da kapatan ayar yok, altyazı parçası her yüklendiğinde boşaltılır */
let altN=0,altO,altT=[];const altYok=()=>{cmd('setOption',['captions','track',{}]);cmd('unloadModule',['captions']);cmd('unloadModule',['cc'])},altTek=()=>{altT.forEach(clearTimeout);altT=[0,700,1500,3000,6000,12000].map(t=>setTimeout(altYok,t))};
/* kaldığın yer: video başına saniye, son 200 video */
let kal=ls('kal')||{},kalAt=0;const kalYaz=t=>{const v=cur();if(!v.sec||!(t>0))return;delete kal[v.id];kal[v.id]=Math.floor(t);if(Date.now()-kalAt>5000){kalAt=Date.now();const k=Object.keys(kal);k.slice(0,-200).forEach(x=>delete kal[x]);ls('kal',kal)}};
/* gezdiğin şehirler: bir dakika kalınca sayılır */
let gezT;const gezKur=()=>{clearTimeout(gezT);const k=W.wc;if(!W.ev&&!W.gz?.[k])gezT=setTimeout(()=>{if(oyn&&!document.hidden&&!W.ev&&W.wc===k&&!$('r-yuru').hidden){W.gz={...W.gz,[k]:1};draft();cities()}else gezKur()},6e4)},gezSay=()=>CITIES.filter(([k])=>W.gz?.[k]).length;
/* uyku: süre dolunca video durur */
let uyT,uy=0;const UY=[0,15,30,60],uyYaz=()=>iw('wuy','ay',uy?uy+' dk':'Uyku',!!uy);
let oyn=true;const oynat=o=>{oyn=o;iw('vd pd',o?'durdur':'oynat',o?'Durdur':'Oynat')},sesYaz=()=>iw('ts vs',sound?'ses':'sessiz','Ses',sound);
function walk(){
  const v=cur(),at=v.sec&&kal[v.id]>30&&kal[v.id]<v.sec-60?kal[v.id]:W.ev&&W.ev!=='tren'?0:30+Math.floor(Math.random()*v.sec*.4),url='https://www.youtube.com/watch?v='+v.id;
  if(boxed)$('stage').innerHTML=`<div class="closed"><div><p>claude.ai sayfasında video oynatılamıyor.</p><p><a class="go" href="${SITE}">Siteyi aç</a></p><p><a href="${url}&t=${at}s">Bu videoyu YouTube'da aç</a></p></div></div>`;
  else{const f=document.createElement('iframe');f.src=`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&mute=1&controls=0${v.sec?`&loop=1&playlist=${v.id}`:''}&playsinline=1&rel=0&iv_load_policy=3&enablejsapi=1${at?'&start='+at:''}`;f.allow='autoplay; fullscreen; encrypted-media; picture-in-picture';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';f.title=v.n+' yürüyüşü';
    f.onload=()=>{f.contentWindow?.postMessage('{"event":"listening"}','https://www.youtube-nocookie.com');cmd('addEventListener',['onError']);cmd('addEventListener',['onApiChange']);altN=0;altTek();if(sound)setTimeout(()=>cmd('unMute'),900)};const y=document.createElement('p');y.id='yuk';y.textContent=v.n+' açılıyor…';$('stage').replaceChildren(y,f);fit()}
  oynat(true);sesYaz();havaAl();gezKur();document.title=[v.n,v.c].filter(Boolean).join(', ')+' · Boşver';
  $('wname').textContent=v.n;$('wtour').textContent=`${v.sec?'Video':'Kamera'} ${v.i+1} / ${v.len}`;$('wby').textContent='Çeken: '+v.by;$('wby').href=url;$('wq').textContent='';
  const M=MOD[W.ev],s=!M||W.ev==='mah';iw('wrand','rast',M?M.ras:'Rastgele şehir');
  $('wmap').hidden=$('seg').hidden=!s;$('seg').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.g===(W.ev==='mah'?'m':W.nt?'1':'0')));cities()}
function cities(){
  kayitDur();$('wkt').hidden=$('wfind').hidden=!!W.ev||kl;
  if(kl){const id=cur().id;$('cities').innerHTML=(kayit().map(([,v])=>`<button data-f="${v.v}" aria-pressed="${v.v===id}">${YER[v.v][0]}</button>`).join('')||'<p class="soft">Henüz yok. Beğendiğin videoda "Kaydet" düğmesine bas.</p>');return}
  if(W.ev){$('cities').innerHTML=Object.entries(MOD[W.ev].v).map(([k,x])=>`<button data-c="${k}" aria-pressed="${k===W.ek}">${x.n}<small>${x.v.length} video</small></button>`).join('');return}
  kitalar();$('wlis').textContent=gezSay()?`Şehirler (${gezSay()} / ${CITIES.length} gezdin)`:'Şehirler';const q=find.toLocaleLowerCase('tr'),g={};
  pool().filter(([,x])=>`${x.n} ${x.c} ${kita(x.c)}`.toLocaleLowerCase('tr').includes(q)).forEach(([k,x])=>(g[kita(x.c)]??=[]).push(`<button data-c="${k}" aria-pressed="${k===W.wc}">${x.n}<small>${W.gz?.[k]?'<i>gezdin</i> ':''}${x.c}</small></button>`));
  $('cities').innerHTML=[...Object.keys(KITA),'Diğer'].filter(k=>g[k]).map(k=>`<h3>${k}</h3>${g[k].join('')}`).join('')||'<p class="soft">Böyle bir yer yok.</p>';
  const on=$('cities').querySelector('[aria-pressed=true]');if(on)$('cities').scrollTop=Math.max(0,on.offsetTop-$('cities').clientHeight/3)}
$('wk2').onclick=()=>{const v=cur(),f=list('v').find(([,x])=>x.v===v.id);if(f){put(f[0],null);toast('Kayıttan çıktı.',()=>{put(f[0],f[1]);cities()})}else{put(nid('v'),{k:'v',at:Date.now(),v:v.id});toast('Kaydedildi.')}cities()};
$('wkl').onclick=()=>{kl=true;cities()};$('wlis').onclick=()=>{kl=false;cities()};
const pickWalk=o=>{Object.assign(W,o);draft();walk()};
$('cities').onclick=e=>{const T=e.target.closest('button');if(!T)return;const f=T.dataset.f;if(f){Object.assign(W,YER[f][1]);draft();return go(KANAL[W.ev]?W.ev:'dunya')}const c=T.dataset.c;if(c===undefined)return;pickWalk(W.ev?{ek:c,wi:0}:{wc:c,wi:0});};
$('wkt').onchange=e=>{W.kt=e.target.value;draft();cities();if(!$('cities').querySelector('[aria-pressed=true]'))$('cities').scrollTop=0};
$('wfind').oninput=e=>{find=e.target.value;cities()};
$('wprev').onclick=()=>pickWalk({wi:(W.wi|0)-1});$('wnext').onclick=()=>pickWalk({wi:(W.wi|0)+1});
/* her video eşit şansla gelsin */
const evRast=(m=W.ev)=>{const L=Object.entries(MOD[m].v).flatMap(([k,x])=>x.v.map((_,i)=>[k,i])),[k,i]=L[Math.floor(Math.random()*L.length)];return{ev:m,ek:k,wi:i}};
$('wrand').onclick=()=>pickWalk(W.ev?evRast():{wc:pick(pool().map(x=>x[0]),W.wc)||W.wc,wi:0});
$('seg').onclick=e=>{const g=e.target.dataset.g;if(g)pickWalk(g==='m'?{ev:'mah',kt:'',wi:0}:{nt:+g,ev:0,wi:0})};
const sesTog=()=>{sound=!sound;cmd(sound?'unMute':'mute');altTek();sesYaz()};$('ts').onclick=$('vs').onclick=sesTog;
$('wuy').onclick=()=>{uy=UY[(UY.indexOf(uy)+1)%UY.length];clearTimeout(uyT);uyYaz();if(uy){uyT=setTimeout(()=>{uy=0;uyYaz();cmd('pauseVideo');oynat(false)},uy*6e4);toast(uy+' dakika sonra video duracak.')}else toast('Uyku kapatıldı.')};uyYaz();
$('vd').onclick=$('pd').onclick=()=>{cmd(oyn?'pauseVideo':'playVideo');oynat(!oyn)};
/* videoya tıklayınca klavye YouTube'a geçmesin, F ve M çalışmaya devam etsin */
addEventListener('blur',()=>setTimeout(()=>{const f=document.activeElement;if(f?.tagName==='IFRAME'){f.blur();window.focus()}},250));
$('vp').onclick=()=>$('wprev').click();$('vn').onclick=()=>$('wnext').click();
$('whide').onclick=()=>$('world').classList.add('hide');$('wshow').onclick=()=>{$('world').classList.remove('hide');cities()};
/* harita: 1000 birim genişlik, 78. enlem üst kenar. V görünen alan [x,y,genişlik] */
const HX=lo=>(lo+180)/.36,HY=la=>(78-la)*1.25/.36,HB=465;let V=[0,0,1000],HS=[],hk='';
const hOran=()=>{const s=$('hsvg');return s.clientHeight/s.clientWidth||.46};
function gece(){ // güneşin tepede olduğu nokta ve karanlık yarı
  const d=new Date(),g=(d-Date.UTC(d.getUTCFullYear(),0,0))/864e5,R=Math.PI/180,B=2*Math.PI*(g-81)/364,dek=-23.44*Math.cos(2*Math.PI*(g+10)/365.24)*R,den=9.87*Math.sin(2*B)-7.53*Math.cos(B)-1.5*Math.sin(B),lo=(12-d.getUTCHours()-(d.getUTCMinutes()+den)/60)*15;
  const P=[];for(let x=-180;x<=180;x+=3)P.push(HX(x).toFixed(1)+' '+HY(Math.atan(-Math.cos((x-lo)*R)/Math.tan(dek))/R).toFixed(1));
  return{yol:`M${P.join('L')}L1000 ${dek>0?700:-300}L0 ${dek>0?700:-300}Z`,mi:(la,l)=>Math.sin(la*R)*Math.sin(dek)+Math.cos(la*R)*Math.cos(dek)*Math.cos((l-lo)*R)<0}}
function hCiz(){
  const s=$('hsvg'),o=hOran();V[2]=Math.min(Math.max(1000,HB/o),Math.max(18,V[2]));const H=V[2]*o;
  V[0]=V[2]>=1000?(1000-V[2])/2:Math.min(1000-V[2],Math.max(0,V[0]));V[1]=H>=HB?(HB-H)/2:Math.min(HB-H,Math.max(0,V[1]));
  s.setAttribute('viewBox',`${V[0]} ${V[1]} ${V[2]} ${H}`);const u=V[2]/s.clientWidth,dolu=[];
  /* adlar çakışmasın: seçili şehir önce, sonra yer kaldıkça */
  [...HS].sort((a,b)=>(b.k===W.wc)-(a.k===W.wc)).forEach(p=>{const on=p.k===W.wc,x=(p.x-V[0])/u,y=(p.y-V[1])/u;p.c.setAttribute('r',(on?8:5)*u);p.c.classList.toggle('on',on);p.t.classList.toggle('on',on);
    const g=p.n.length*7.6+14,sol=on&&x+g>s.clientWidth,k=sol?[x-g,y-10,x+7,y+10]:[x-7,y-10,x+g,y+10],ic=x>-5&&y>5&&(sol?x<s.clientWidth+5:x+g<s.clientWidth)&&y<s.clientHeight-4,ok=ic&&(on||V[2]<420)&&!dolu.some(d=>k[0]<d[2]&&k[2]>d[0]&&k[1]<d[3]&&k[3]>d[1])&&(on||!HS.some(q=>{const a=(q.x-V[0])/u,b=(q.y-V[1])/u;return q!==p&&a>x+6&&a<x+g-4&&Math.abs(b-y)<9}));
    p.t.style.display=ok?'':'none';if(ok){dolu.push(k);p.t.setAttribute('x',p.x+(sol?-10:10)*u);p.t.setAttribute('text-anchor',sol?'end':'start');p.t.setAttribute('y',p.y+4.5*u);p.t.setAttribute('font-size',13*u);p.t.setAttribute('stroke-width',3*u)}})}
function hGit(k){hk=k;const L=HS.filter(p=>!k||p.q===k);$('hkita').querySelectorAll('button').forEach(b=>{const on=b.dataset.k===k;b.setAttribute('aria-pressed',on);if(on)$('hkita').scrollLeft=b.offsetLeft-$('hkita').offsetLeft-60});if(!k)V=[0,0,1e4];else{const x=L.map(p=>p.x),y=L.map(p=>p.y),a=Math.min(...x),b=Math.max(...x),c=Math.min(...y),d=Math.max(...y),o=hOran();V[2]=Math.max((b-a)*1.25,(d-c)*1.3/o,40);V[0]=(a+b)/2-V[2]/2;V[1]=(c+d)/2-V[2]*o/2}hCiz()}
function hAc(){
  if(!window.HARITA){toast('Harita daha yüklenmedi, birazdan tekrar dene.');return}
  $('hrt').hidden=false;const s=$('hsvg'),G=gece(),N='http://www.w3.org/2000/svg';
  s.innerHTML=`<path class="k" d="${HARITA.kara}"/><path class="s" d="${HARITA.sinir}"/><path class="g" d="${G.yol}"/>`;
  HS=CITIES.filter(([k])=>KONUM[k]).map(([k,x])=>{const [la,lo]=KONUM[k],p={k,n:x.n,u:x.c,q:kita(x.c),x:HX(lo),y:HY(la),c:document.createElementNS(N,'circle'),t:document.createElementNS(N,'text')};p.c.setAttribute('cx',p.x);p.c.setAttribute('cy',p.y);if(G.mi(la,lo))p.c.classList.add('n');if(W.gz?.[k])p.c.classList.add('z');p.t.textContent=x.n;return p});
  s.append(...HS.map(p=>p.c),...HS.map(p=>p.t));
  $('hkita').innerHTML=['',...Object.keys(KITA)].map(k=>`<button data-k="${k}">${k||'Dünya'}</button>`).join('');hBilgi();hGit(innerWidth<821?kita(WALKS[W.wc]?.c||'ABD'):'');$('hkapat').focus()}
const hKapat=()=>{$('hrt').hidden=true;$('hsvg').replaceChildren();HS=[]};
const hBilgi=p=>$('hbilgi').textContent=p?`${p.n}, ${p.u}. Orada saat ${hour(KONUM[p.k][2])}`:'Bir noktaya bas, orada yürü. Sarı: orada gece.'+(gezSay()?' Yeşil: gezdiğin.':'');
const hYakin=(e,m)=>{const s=$('hsvg').getBoundingClientRect(),u=V[2]/s.width,x=V[0]+(e.clientX-s.left)*u,y=V[1]+(e.clientY-s.top)*u;let b=null,bd=m*u;HS.forEach(p=>{const d=Math.hypot(p.x-x,p.y-y);if(d<bd){bd=d;b=p}});return b};
const hZum=(cx,cy,f)=>{const s=$('hsvg').getBoundingClientRect(),o=V[2],fx=(cx-s.left)/s.width,fy=(cy-s.top)/s.width,n=Math.min(Math.max(1000,HB/hOran()),Math.max(18,o*f));V[0]+=(o-n)*fx;V[1]+=(o-n)*fy;V[2]=n;hCiz()};
$('wmap').onclick=hAc;$('hkapat').onclick=hKapat;$('hkita').onclick=e=>{const k=e.target.dataset.k;if(k!==undefined)hGit(k)};
{const s=$('hsvg'),P=new Map();let yol=0;
s.onwheel=e=>{e.preventDefault();hZum(e.clientX,e.clientY,e.deltaY>0?1.2:1/1.2)};
s.onpointerdown=e=>{if(!P.size)yol=0;else yol=99;P.set(e.pointerId,e);s.setPointerCapture(e.pointerId)};
s.onpointermove=e=>{const o=P.get(e.pointerId);if(!o){const p=hYakin(e,16);s.style.cursor=p?'pointer':'';hBilgi(p);return}
  const u=V[2]/s.clientWidth;if(P.size===1){yol+=Math.hypot(e.clientX-o.clientX,e.clientY-o.clientY);if(yol>6){V[0]-=(e.clientX-o.clientX)*u;V[1]-=(e.clientY-o.clientY)*u;hCiz()}}
  else{const q=[...P.values()].find(x=>x.pointerId!==e.pointerId),a=Math.hypot(o.clientX-q.clientX,o.clientY-q.clientY),b=Math.hypot(e.clientX-q.clientX,e.clientY-q.clientY);if(a&&b)hZum((e.clientX+q.clientX)/2,(e.clientY+q.clientY)/2,a/b)}
  P.set(e.pointerId,e)};
s.onpointerup=e=>{P.delete(e.pointerId);if(yol>6||P.size)return;const p=hYakin(e,24);if(p){hKapat();W.kt='';pickWalk({ev:0,wc:p.k,wi:0})}};s.onpointercancel=e=>P.delete(e.pointerId);
new ResizeObserver(()=>{if(!$('hrt').hidden)hCiz()}).observe(s)}
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('hrt').hidden){hKapat();e.stopImmediatePropagation()}});
/* tam ekran: iPhone sayfa öğesini tam ekran yapamaz, orada video bütün sayfayı kaplar */
const full=on=>{document.body.classList.toggle('full',on);iw('wfull pf',on?'kucult':'tam',on?'Küçült':'Büyüt')};full(false);
const fullTog=()=>{const on=!document.body.classList.contains('full');full(on);if(on)$('world').requestFullscreen?.().catch(()=>{});else if(document.fullscreenElement)document.exitFullscreen()};
$('pf').hidden=$('pd').hidden=$('ts').hidden=$('wuy').hidden=boxed;$('wfull').onclick=$('pf').onclick=fullTog;
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)full(false)});
addEventListener('keydown',e=>{if(!$('hrt').hidden||!document.body.classList.contains('walking')||boxed||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)&&e.target.type!=='checkbox'||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();if(k==='f')fullTog();else if(k==='m')sesTog();else if(k==='arrowright')$('wnext').click();else if(k==='arrowleft')$('wprev').click();else if(k===' '&&e.target===document.body){e.preventDefault();$('vd').click()}else if(e.key==='Escape'&&document.body.classList.contains('full')&&!document.fullscreenElement)full(false)});
$('wshare').onclick=async()=>{const v=cur(),u=SITE+'#'+(W.ev==='mah'?'e-'+W.ek:W.ev||'y-'+W.wc);try{if(navigator.share)await navigator.share({title:'Boşver: '+v.n,url:u});else{await navigator.clipboard.writeText(u);toast('Bağlantı kopyalandı.')}}catch(e){if(e.name!=='AbortError')toast(u)}};
addEventListener('message',e=>{const f=$('stage').querySelector('iframe');if(!f||e.source!==f.contentWindow)return;try{const m=JSON.parse(e.data),q=HD[m.info?.playbackQuality];if(q)$('wq').textContent='Kalite: '+q;const ps=m.info?.playerState;if(m.info?.currentTime)kalYaz(m.info.currentTime);if(ps===1||ps===2){if(ps===1&&!oyn)altTek();oynat(ps===1)}if(m.event==='onApiChange'&&altN++<60){clearTimeout(altO);altO=setTimeout(altYok,200)}if(m.event==='onError'){toast('Video açılmadı, sıradakine geçtim.');const v=cur();pickWalk(v.len>1?{wi:(W.wi|0)+1}:{wc:pick(pool().map(x=>x[0]),W.wc)||W.wc,wi:0})}}catch{}});

/* Amerika sayfasından evlere giriş */
$('evler').innerHTML=Object.entries(EVLER).map(([k,x])=>`<a href="#e-${k}">${x.n}</a>`).join('');
$('evr').onclick=()=>{Object.assign(W,evRast('mah'));draft();go('dunya')};

/* sayfalar */
/* sosyal medyasız gün sayacı: tek belge, {at: başlangıç, r: rekor} */
const HED=[1,3,7,14,30,60,90,180,365],gunFark=at=>Math.max(0,Math.round((Date.parse(key())-Date.parse(key(at)))/864e5));
function gunYaz(){const v=items.gunsay,n=v?gunFark(v.at):0,rek=v?Math.max(v.r||0,n):0,h=HED.find(x=>x>n)||(Math.floor(n/365)+1)*365;
  if(!v){$('gun').innerHTML='<h2>Sosyal medyasız kaç gün?</h2><p class="soft" style="margin:10px 0 20px">Başlat, günleri site saysın. Girersen sıfırlarsın, rekorun kalır.</p><button class="go" id="gb">Bugün başlıyorum</button>';$('gb').onclick=()=>put('gunsay',{k:'gun',at:Date.now(),r:0});return}
  $('gun').innerHTML=`<h2>Sosyal medyasız</h2><p id="gs"><b>${num(n)}</b> gün</p><div class="bar"><i style="width:${Math.max(2,Math.min(100,n/h*100))}%"></i></div><p class="soft" style="margin:12px 0 20px">Sıradaki hedef ${h} gün, ${h-n} gün kaldı.${rek?` Rekorun ${num(rek)} gün.`:''}</p><button id="gr">Bugün girdim, sıfırla</button>`;
  $('gr').onclick=()=>{put('gunsay',{k:'gun',at:Date.now(),r:rek});toast('Olur öyle. Yeniden başladın.',()=>put('gunsay',v))}}
let gunK=key();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&gunK!==key()){gunK=key();render()}});
function render(){favState();kayitDur();usa();soz();gunYaz();vSakYaz()}
function go(r){location.hash===('#'+r)?route():location.hash=r}
function route(){
  let h=location.hash.slice(1);if(h==='sozler')h='ilham';
  const y=/^([ye])-(.+)$/.exec(h);if(y&&y[1]==='e')Object.assign(W,{ev:'mah',ek:y[2],wi:0});else if(y&&WALKS[y[2]])Object.assign(W,{wc:y[2],ev:0,kt:'',wi:0});
  const ka=KANAL[h]?h:'';if(ka){if(W.ev!==ka)Object.assign(W,evRast(ka))}else if(KANAL[W.ev]&&!PL[h]&&h!=='amerika'&&h!=='ilham')Object.assign(W,{ev:0,wi:0});
  const r=PL[h]?'yer':!ka&&ROOMS.some(x=>x[0]===h&&h!=='dunya')?h:'yuru';
  document.querySelectorAll('.room').forEach(e=>e.hidden=e.id!=='r-'+r);document.body.classList.toggle('walking',r==='yuru');if(r!=='yuru'&&document.body.classList.contains('full'))fullTog();
  $('toast').hidden=true;if(!$('hrt').hidden)hKapat();document.title='Boşver';if(r==='yuru')walk();else $('stage').replaceChildren();if(r==='yer')open(PL[h]);else if(snd){snd=false;$('snd').setAttribute('aria-pressed','false');air()}
  $('nav').querySelectorAll('a').forEach(a=>{const c=a.getAttribute('href')==='#'+(r==='yer'||r==='yuru'?ka||'dunya':r);c?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});if(r==='ilham')story();else{otoDur();vKapat()}scrollTo(0,0);document.querySelector('aside').scrollTop=0}
$('nav').innerHTML='<a href="#dunya"><svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" rx="24" fill="#ff5a3c"/><path d="M16 74L41 32l15 24 9-14 19 32z" fill="#05070d"/><circle cx="71" cy="26" r="8" fill="#05070d"/></svg>Boşver</a>'+ROOMS.map(r=>`<a href="#${r[0]}">${ikon(r[0])}${r[1]}</a>`).join('')+'<span id="where" role="status"></span><button id="yuk1" hidden>Uygulamayı yükle</button>';addEventListener('hashchange',route);

/* motivasyon videoları: düğmeler videonun altında, oynatıcı yürüyüştekiyle aynı ölçekte (en az 720p) */
let vS=null,vOyn=false,vSur=0,vT=0,vAt=0,vC=[],vCs=0,vSuruk=false;
const vK='https://www.youtube-nocookie.com',vF=()=>$('ivs').querySelector('iframe'),vCmd=(func,args='')=>vF()?.contentWindow.postMessage(JSON.stringify({event:'command',func,args}),vK);
const vDk=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'),vAlt=()=>{vCmd('setOption',['captions','track',{}]);vCmd('unloadModule',['captions']);vCmd('unloadModule',['cc'])};
const vFit=()=>{const s=$('ivs'),f=vF();if(!f||!s.clientWidth)return;const w=Math.max(s.clientWidth,1280),k=s.clientWidth/w;f.style.width=w+'px';f.style.height=s.clientHeight/k+'px';f.style.transform=`scale(${k})`};new ResizeObserver(vFit).observe($('ivs'));
const vYaz=()=>{iw('ivo',vOyn?'durdur':'oynat',vOyn?'Durdur':'Oynat');if(!vSuruk)$('ivr').value=vSur?vT/vSur*1000:0;$('ivz').textContent=vDk(vT)+' / '+vDk(vSur)};
function vHaz(v){vS=v;W.il=v[0];vSur=v[3];vT=kal[v[0]]>20&&kal[v[0]]<v[3]-20?kal[v[0]]:0;vOyn=false;$('ivn').textContent=v[1];$('ivk').textContent=v[2];vSakYaz();
  const im=new Image();im.alt='';im.onload=()=>{if(im.naturalWidth<=120&&!im.dataset.y){im.dataset.y=1;im.src=`https://i.ytimg.com/vi/${v[0]}/hqdefault.jpg`}};im.onerror=()=>im.dataset.y?im.remove():(im.dataset.y=1,im.src=`https://i.ytimg.com/vi/${v[0]}/hqdefault.jpg`);im.src=`https://i.ytimg.com/vi/${v[0]}/maxresdefault.jpg`;
  const b=document.createElement(boxed?'a':'button');b.className='go';b.id='ivb';if(boxed){b.href='https://www.youtube.com/watch?v='+v[0];b.target='_blank';b.rel='noopener';b.textContent="YouTube'da aç"}else{b.innerHTML=ikon('oynat')+(vT?'Kaldığın yerden izle':'İzle');b.onclick=()=>vOynat(v)}
  $('ivs').replaceChildren(im,b);vYaz();document.querySelectorAll('#ivl button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.v===v[0]))}
function vOynat(v){if(boxed)return vHaz(v);if(vS!==v||!vF())vHaz(v);const f=document.createElement('iframe');f.src=`${vK}/embed/${v[0]}?autoplay=1&controls=0&playsinline=1&rel=0&iv_load_policy=3&enablejsapi=1${vT?'&start='+Math.floor(vT):''}`;f.allow='autoplay; fullscreen; encrypted-media';f.referrerPolicy='strict-origin-when-cross-origin';f.title=v[1];
  f.onload=()=>{f.contentWindow?.postMessage('{"event":"listening"}',vK);vCmd('addEventListener',['onError']);vCmd('addEventListener',['onApiChange']);vCs=0;vC.forEach(clearTimeout);vC=[0,700,1500,3000,6000].map(t=>setTimeout(vAlt,t))};$('ivs').replaceChildren(f);vFit();vOyn=true;vYaz();draft()}
const vSira=()=>vOynat(ILVID[(ILVID.indexOf(vS)+1)%ILVID.length]),vGit=t=>{vT=Math.max(0,Math.min(vSur-1,t));vCmd('seekTo',[vT,true]);vYaz()};
function vTam(o=!$('iv').classList.contains('tam')){$('iv').classList.toggle('tam',o);document.body.classList.toggle('kilit',o);if(o)document.documentElement.requestFullscreen?.().catch(()=>{});else if(document.fullscreenElement)document.exitFullscreen?.();iw('ivt',o?'kucult':'tam',o?'Küçült':'Tam ekran')}
const vSak=id=>list('iv').find(([,x])=>x.v===id),vKart=v=>`<button data-v="${v[0]}" aria-pressed="${vS===v}"><span class="kp">${boxed?'':`<img src="https://i.ytimg.com/vi/${v[0]}/mqdefault.jpg" alt="" loading="lazy" width="320" height="180" onerror="this.remove()">`}<i>${vDk(v[3])}</i></span><b>${esc(v[1])}</b><small>${esc(v[2])}</small></button>`;
function vSakYaz(){if(vS){const s=!!vSak(vS[0]);iw('ivf','kaydet',s?'Saklandı':'Sakla',s)}const L=list('iv').map(([,x])=>ILVID.find(v=>v[0]===x.v)).filter(Boolean),e=$('ivsak');if(e)e.innerHTML=L.length?`<h3>Sakladıkların</h3><div class="ivg">${L.map(vKart).join('')}</div>`:''}
$('ivf').onclick=()=>{const f=vSak(vS[0]);put(f?f[0]:nid('iv'),f?null:{k:'iv',at:Date.now(),v:vS[0]})};
function vAc(){if(!$('ivl').innerHTML)$('ivl').innerHTML='<div id="ivsak"></div>'+ILVG.map((g,i)=>`<h3>${g}</h3><div class="ivg">${ILVID.filter(v=>v[4]===i).map(vKart).join('')}</div>`).join('');
  $('iv').hidden=$('ivl').hidden=false;if(!vF())vHaz(vS||ILVID.find(v=>v[0]===W.il)||daily(ILVID));vSakYaz()}
function vKapat(){if($('iv').classList.contains('tam'))vTam(false);vC.forEach(clearTimeout);$('ivs').replaceChildren();$('iv').hidden=$('ivl').hidden=true;vOyn=false}
$('ivl').onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;vOynat(ILVID.find(v=>v[0]===b.dataset.v));$('story').scrollIntoView({behavior:'smooth'})};
$('ivo').onclick=()=>{if(!vF())return vOynat(vS);vCmd(vOyn?'pauseVideo':'playVideo');vOyn=!vOyn;vYaz()};$('ivx').onclick=vSira;$('ivy').onclick=()=>vOynat(pick(ILVID,vS));$('ivt').onclick=()=>vTam();
$('ivr').oninput=()=>{vSuruk=true;$('ivz').textContent=vDk($('ivr').value/1000*vSur)+' / '+vDk(vSur)};$('ivr').onchange=()=>{vSuruk=false;vGit($('ivr').value/1000*vSur)};
iw('ivx','ileri','Sıradaki');iw('ivy','rast','Rastgele');iw('ivt','tam','Tam ekran');if(boxed)$('ivo').hidden=$('ivt').hidden=$('ivr').hidden=$('ivz').hidden=true;
addEventListener('message',e=>{const f=vF();if(!f||e.source!==f.contentWindow)return;try{const m=JSON.parse(e.data),i=m.info||{};if(i.duration>1)vSur=i.duration;if(i.currentTime>0){vT=i.currentTime;if(Date.now()-vAt>5000){vAt=Date.now();delete kal[vS[0]];kal[vS[0]]=Math.floor(vT);ls('kal',kal)}}
  if(i.playerState===1||i.playerState===2)vOyn=i.playerState===1;if(i.playerState===0){delete kal[vS[0]];ls('kal',kal);return vSira()}
  if(m.event==='onApiChange'&&vCs++<40)setTimeout(vAlt,200);if(m.event==='onError'){toast('Video açılmadı, sıradakine geçtim.');return vSira()}vYaz()}catch{}});
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&$('iv').classList.contains('tam'))vTam(false)});
addEventListener('keydown',e=>{if($('iv').hidden||boxed||e.ctrlKey||e.metaKey||e.altKey||e.target.type==='range')return;const k=e.key.toLowerCase();if(k==='f')vTam();else if(k===' '&&e.target===document.body){e.preventDefault();$('ivo').click()}else if(k==='arrowright'&&vF())vGit(vT+10);else if(k==='arrowleft'&&vF())vGit(vT-10);else if(k==='escape'&&$('iv').classList.contains('tam'))vTam(false)});

/* uygulama: Windows'ta kurulum dosyası iner (masaustu/), diğer bilgisayarlarda tarayıcıdan yüklenir */
let yukP=null;const uyg=matchMedia('(display-mode: standalone)'),yukYaz=()=>$('yuk1').hidden=boxed||uyg.matches||!!window.bosverApp;yukYaz();uyg.addEventListener('change',yukYaz);
addEventListener('beforeinstallprompt',e=>{e.preventDefault();yukP=e;yukYaz()});addEventListener('appinstalled',()=>{yukP=null;$('yuk1').hidden=true;toast('Boşver yüklendi. Masaüstünden ya da Başlat menüsünden açabilirsin.')});
const WIN=/Windows/.test(navigator.userAgent),EXE='https://github.com/talhagks/works/releases/latest/download/Bosver-Kurulum.exe';if(WIN)$('yuk1').textContent='Uygulamayı indir';
$('yuk1').onclick=async()=>{if(WIN){$('yukm').innerHTML=`İndirme başladı. Bitince <b>Bosver-Kurulum</b> dosyasını aç, <b>Kur</b> de. Windows uyarı gösterirse <b>Ek bilgi</b>, sonra <b>Yine de çalıştır</b>. İnmediyse <a href="${EXE}">buradan indir</a>.`;$('yukd').showModal();location.href=EXE;return}
  if(yukP){const p=yukP;yukP=null;try{await p.prompt();return}catch{}}
  const u=navigator.userAgent,y=/Edg\//.test(u)?'Sağ üstteki <b>üç noktaya</b> bas, <b>Uygulamalar</b>, sonra <b>Bu siteyi uygulama olarak yükle</b>.':/Firefox\//.test(u)?'Firefox bunu her bilgisayarda desteklemiyor. Siteyi <b>Chrome, Brave ya da Edge</b> ile açıp bu düğmeye yeniden bas.':/Chrome\//.test(u)?'Adres çubuğunun sağındaki <b>yükle simgesine</b> bas. Simge yoksa tarayıcı menüsünde <b>Yayınla, kaydet ve paylaş</b>, sonra <b>Sayfayı uygulama olarak yükle</b>.':'Siteyi <b>Chrome, Brave ya da Edge</b> ile açıp bu düğmeye yeniden bas.';
  $('yukm').innerHTML=y;$('yukd').showModal()};
function start(d){
  Object.assign(W,ls('w')||{},d?.W||{});
  $('newU').value=W.nu||'';render();route()}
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
