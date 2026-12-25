/* ---------- DÖNGÜ POSTASI: döngü başına bir gazete sayısı (Kıl Payı, Fişi Sen Çektin, Lanetler, Ödül Gecesi) ---------- */
const gzName=i=>T[i]?T[i].n:"?";
const gzCrest=(n,sz)=>{const i=ixOf(n);return i!=null&&T[i]?badge(i,sz):""};
const gzChamp=s=>s&&s.res&&s.res.ch!=null&&T[s.res.ch]?T[s.res.ch].n:null;
const gzTable=s=>withSn(s,()=>calcGroupTable(s,0));
/* Bir turnuvanın iki çizgisi: yükselme (ilk 8) ve düşme (son 8) */
function gzCuts(s){
  const tb=gzTable(s);if(tb.length<16)return{tb,cuts:[]};
  const up=new Set(loopMoves(s).up),cuts=[];
  if(s.loop.k<2){const inn=tb.filter((r,i)=>i<8&&up.has(gzName(r.ti))),out=tb.find(r=>!up.has(gzName(r.ti)));cuts.push({t:"up",safe:inn[inn.length-1],out,below:tb.filter(r=>!up.has(gzName(r.ti)))})}
  cuts.push({t:"down",safe:tb[tb.length-9],out:tb[tb.length-8],below:tb.slice(-8)});
  return{tb,cuts:cuts.filter(c=>c.safe&&c.out)};
}
function gzClose(list){
  const a=[];
  list.forEach(s=>gzCuts(s).cuts.forEach(({t,safe,out})=>{
    const dp=safe.pts-out.pts,dg=safe.gd-out.gd,df=safe.gf-out.gf;
    if(dp<0||dp>1)return;
    const by=dp?"1 puan":dg?`${Math.abs(dg)} averaj`:df?`${Math.abs(df)} atılan gol`:"ikili ölçütler";
    const w=(dp?100:dg?10+Math.abs(dg):1);
    a.push({w,k:s.loop.k,t,by,safe:gzName(safe.ti),out:gzName(out.ti),pts:[safe.pts,out.pts]});
  }));
  return a.sort((x,y)=>x.w-y.w).slice(0,4);
}
/* Senden aldığı sonuç farklı olsaydı (seni yenseydi) çizgiyi puanla geçecek kulüpler */
function gzPlug(list){
  const a=[];
  list.forEach(s=>{
    if(s.my==null||!T[s.my])return;
    gzCuts(s).cuts.forEach(({t,safe,below})=>below.forEach(v=>{
      if(v.ti===s.my)return;
      const ms=(s.mt||[]).filter(m=>m.rd==="Grup"&&m.opp===v.ti&&+m.gf>=+m.ga);
      const m=ms[ms.length-1];if(!m)return;
      const win=+m.gf>+m.ga,need=safe.pts-(safe.ti===s.my?(win?3:1):0),would=v.pts+(win?3:2);
      if(would>need)a.push({n:gzName(v.ti),me:gzName(s.my),sc:`${m.gf}–${m.ga}`,k:s.loop.k,t,gap:safe.pts-v.pts,win});
    }));
  });
  return a.sort((x,y)=>x.gap-y.gap).slice(0,3);
}
/* Lanetler: seçili sayıya kadar biten turnuvalardan */
function gzCurses(c){
  const a=[],jinx=[];
  LOOP_KEYS.forEach((_,k)=>{
    const L=store.seasons.filter(x=>x.loop&&x.loop.k===k&&x.loop.c<=c&&x.res),ch=L.map(gzChamp);
    if(L.length<2)return;
    const rep=ch.map((n,i)=>i>0&&n&&n===ch[i-1]),last=rep.length-1;
    if(rep[last]&&!rep.slice(0,last).some(Boolean)&&L.length>2)a.push({broke:1,t:"Lanet bozuldu",p:gzPick([`${loopNm(k)} tarihinde ilk kez bir şampiyon unvanını korudu: ${ch[last]}.`,`Büyü bozuldu: ${ch[last]}, ${loopNm(k)} tahtında üst üste oturan ilk takım.`],c+ch[last])});
    else if(!rep.some(Boolean)&&L.length>2)a.push({t:"Taç laneti",p:gzPick([`${loopNm(k)} kupasını ${L.length} sayıdır hiçbir şampiyon üst üste kazanamadı.`,`${loopNm(k)} tahtı kimseye iki kez üst üste yaramıyor. Seri: ${L.length} sayı.`,`Falcılara göre ${loopNm(k)} kupası sadakati sevmiyor; ${L.length} sayıdır unvan korunamadı.`],c,k)});
    const mine=L.filter(x=>x.my!=null);
    if(mine.length>1&&!mine.some(x=>x.res.ch===x.my))jinx.push(`${loopNm(k)} (${mine.length} deneme)`);
  });
  if(jinx.length)a.push({t:"Menajerin kâbusu",p:gzPick([`Henüz kazanamadığın kupalar: ${jinx.join(", ")}.`,`Vitrinde hâlâ boş duran raflar: ${jinx.join(", ")}.`,`Uykularını kaçıran liste: ${jinx.join(", ")}.`],c)});
  return a.slice(0,3);
}
function gzAwards(c,list){
  const pts=new Map(),g=new Map(),as=new Map(),up=[],down=[];
  const add=(m,n,v)=>{if(v)m.set(n,(m.get(n)||0)+v)};
  list.forEach(s=>{
    loopPts(s).forEach((v,n)=>add(pts,n,v));
    (s.pl||[]).forEach(p=>{add(g,p.n,+p.g||0);add(as,p.n,+p.a||0)});
    const m=loopActual(s);up.push(...m.up);down.push(...m.down);
  });
  const str=n=>{const i=ixOf(n);return i!=null&&T[i]?V(T[i]):0},top=m=>[...m].sort((a,b)=>b[1]-a[1])[0];
  const best=top(pts),sur=up.sort((a,b)=>str(a)-str(b))[0],flop=down.sort((a,b)=>str(b)-str(a))[0],gk=top(g),ak=top(as);
  return[["Yılın kulübü",best&&best[0],best&&gzPick(["Döngünün en çok puan toplayanı","Puan tablosunun gerçek patronu","İstikrarın öbür adı"],gzSeed(),c),1],
    ["En büyük sürpriz",sur,gzPick(["Yükselenler arasında en mütevazı kadro","Küçük bütçe, büyük sıçrama","Kâğıt üstünde şansı en azdı"],gzSeed(),c),1],
    ["Büyük hayal kırıklığı",flop,gzPick(["Düşenler arasında en güçlü kadro","İsim vardı, sonuç yoktu","Bu kadroyla bu son beklenmiyordu"],gzSeed(),c),1],
    ["Senin gol kralın",gk&&gk[0],gk&&gk[1]+" gol"],["Senin asist kralın",ak&&ak[0],ak&&ak[1]+" asist"]].filter(x=>x[1]);
}
/* Aynı sayı hep aynı metinle basılır; listede sıradaki haber sıradaki kalıbı alır */
const gzPick=(a,key,i=0)=>a[([...String(key)].reduce((h,ch)=>(h*31+ch.charCodeAt(0))>>>0,7)+i)%a.length];
const gzSeed=()=>(loopDone()[0]||{}).id||0;
/* Manşet: şampiyonun nasıl geldiğine göre farklı hikâye */
function gzLead(c,list){
  const s=list[list.length-1],n=gzChamp(s),k=s.loop.k,mine=s.my!=null&&s.res.ch===s.my,cup=loopNm(k),key=gzSeed();
  const treble=list.length===3&&list.every(x=>x.my!=null&&x.res.ch===x.my);
  const prev=gzChamp(store.seasons.filter(x=>x.loop&&x.loop.c===c-1&&x.loop.k===k&&x.res).pop());
  const t=gzTable(s),i=t.findIndex(r=>gzName(r.ti)===n),r=t[i];
  const way=!r?"":i>=8?"late":!r.l?"unbeaten":!i?"leader":r.gf>=18?"goals":"solid";
  const heads=treble?["Üç kupa, tek menajer","Avrupa’da ne varsa topladın","Müzede yer kalmadı","Bu döngü senin adınla anılacak"]
    :mine?["Kupa senin ellerinde","Kulübeden zirveye","İmza sende","Şehir bu gece uyumuyor","Planın tıkır tıkır işledi"]
    :prev===n?["Tahttan inmiyorlar","Hanedan sürüyor","Yine onlar","Taç yerinden kıpırdamadı"]
    :({late:["Geriden gelip aldılar","Kimse beklemiyordu","Sessizce geldiler","Hesapları altüst ettiler"],
      unbeaten:["Yenilmez armada","Kimse deviremedi","Kusursuz yürüyüş"],
      leader:["Baştan sona lider","Zirveyi hiç bırakmadılar","Favori şaşırtmadı"],
      goals:["Gol yağmuruyla taç","Fileler dayanamadı","Hücumun zaferi"]})[way]
    ||(prev?["Taç el değiştirdi","Yeni kral sahnede","Devir değişti","Kupa yeni adresinde"]:["Avrupa’nın yeni sahibi","İlk taç takıldı","Tarihe ilk satır","Bir efsane başlıyor"]);
  const open=gzPick([`${cup} kupasında son söz ${n} takımının oldu.`,`${n}, ${cup} sahnesinde perdeyi kupayla kapattı.`,`Aylar süren maraton bitti: ${cup} artık ${n} camiasının.`,`Konfetiler ${n} için patladı ve ${cup} yeni sahibini buldu.`,`${cup} defteri kapandı, kapağında ${n} yazıyor.`,`Gecenin sonunda kupayı havaya kaldıran ${n} oldu.`],key,c);
  const x=r?`${r.pts} puan, ${r.w} galibiyet, ${r.gf} gol`:"";
  const form=!r?"":gzPick({
    late:[`Lig aşamasında ${i+1}. sırada kalan ekip asıl yüzünü eleme gecelerinde gösterdi.`,`${i+1}. sıradan yola çıkan bu takıma kupa yakıştıran pek yoktu.`,`Yavaş başladılar, ${i+1}. sırayla yetindiler; sonrası bambaşka bir takımdı.`],
    unbeaten:[`Lig aşamasında bir kez bile yenilmediler: ${x}.`,`Rakipleri onları lig aşamasında deviremedi; karne ${x}.`],
    leader:[`Lig aşamasının da zirvesi onlarındı: ${x}.`,`İlk haftalardan verdikleri mesaj netti: ${x} ve liderlik.`,`Sıralamanın tepesinden elemelere girdiler, ${x} topladılar.`],
    goals:[`Lig aşamasında ${r.gf} golle savunmaların uykusunu kaçırdılar.`,`Forvet hattı durmadı: lig aşamasında tam ${r.gf} gol.`],
    solid:[`Lig aşamasını ${i+1}. sırada, ${x} ile tamamladılar.`,`Gürültü çıkarmadan ${i+1}. sıraya yerleştiler: ${x}.`,`Karneleri sağlamdı: ${i+1}. sıra, ${x}.`]}[way],key,c+1);
  const old=prev&&prev!==n?gzPick([`Bir önceki şampiyon ${prev} bu kez izlemekle yetindi.`,`Son sahibi ${prev} için ise vitrinde boş bir raf kaldı.`,`${prev} cephesinde sessizlik var: unvan gitti.`,`Geçen döngünün kahramanı ${prev} tahtı devretti.`],key,c+2):"";
  const me=mine?gzPick(["Kulübedeki imza ise sana ait.","Soyunma odasında konuşulan tek isim sensin.","Yönetim şimdiden heykel için ölçü alıyor.","Taraftar adını tribünden indirmiyor."],key,c+3):"";
  return{n,k,h:gzPick(heads,key,c),body:[open,form,old,me].filter(Boolean).join(" ")};
}
function loopGazetteHtml(){
  const done=store.seasons.filter(x=>x.loop&&x.res);
  if(!done.length)return"";
  const cs=[...new Set(done.map(x=>x.loop.c))],c=cs.includes(st.gzc)?st.gzc:cs[cs.length-1];
  const fold=body=>uvFold("lgz","gold","spark","Döngü Postası","Manşetler, kıl payı anlar, ödüller","Sayı "+cs[cs.length-1],body);
  if(!(st.hm&&st.hm.lgz))return fold("");
  const list=LOOP_KEYS.map((_,k)=>done.filter(x=>x.loop.c===c&&x.loop.k===k).pop()).filter(Boolean);
  const full=list.length===3,lead=gzLead(c,list),close=gzClose(list),plug=gzPlug(list),curse=gzCurses(c);
  const key=gzSeed()+"-"+c,say=(a,i=0,extra="")=>gzPick(a,key+extra,i);
  const sec=(t,h,cls)=>`<section class="gz-sec ${cls||""}"><h5>${t}</h5>${h}</section>`;
  const briefs=list.slice(0,-1).map(s=>{const n=gzChamp(s);return n?`<article>${gzCrest(n,34)}<h6>${esc(loopNm(s.loop.k))}</h6><p>${say([x=>`Kupa ${x} müzesine gitti.`,x=>`${x} mutlu sona ulaştı.`,x=>`Zafer turunu ${x} attı.`,x=>`Bayraklar ${x} için dalgalandı.`,x=>`Son gülen ${x} oldu.`,x=>`${x} adını kupaya kazıdı.`],s.loop.k,"b")(`<b>${esc(n)}</b>`)}</p></article>`:""}).join("");
  const UP=[(a,b)=>`${a} üst kupa biletini kaptı, ${b} kapıda kaldı.`,(a,b)=>`Son bileti ${a} aldı. ${b} için bavullar boşa hazırlandı.`,(a,b)=>`${a} rahat bir nefes aldı; ${b} kıl payı dışarıda.`,(a,b)=>`${b} merdivenin son basamağında takıldı, yukarı çıkan ${a}.`,(a,b)=>`Fotofinişte ${a} önde. ${b} o geceyi uzun süre unutamayacak.`,
    (a,b)=>`Kapı kapanmadan içeri ${a} girdi, ${b} eşikte kaldı.`,
    (a,b)=>`${a} için şampanyalar patladı; ${b} soyunma odasında sessizlik.`,
    (a,b)=>`Yukarıya tek koltuk vardı, oturan ${a} oldu. ${b} ayakta kaldı.`,
    (a,b)=>`${b} elini uzattı ama tutamadı. Yükseliş ${a} takımının.`,
    (a,b)=>`Asansöre son binen ${a}; kapılar ${b} yüzüne kapandı.`,
    (a,b)=>`İnce hesabın galibi ${a}. ${b} cephesi şimdi “keşke” diyor.`,
    (a,b)=>`${a} bir üst kata taşınıyor, ${b} kolileri geri açıyor.`];
  const DN=[(a,b)=>`${a} ipten döndü, ${b} düşme hattında kaldı.`,(a,b)=>`${a} son anda paçayı kurtardı. Fatura ${b} takımına kesildi.`,(a,b)=>`Uçurumun kenarında ${a} tutundu, ${b} tutunamadı.`,(a,b)=>`${b} için kâbus gerçek oldu; ${a} ucuz atlattı.`,(a,b)=>`Can simidi ${a} takımına yetti, ${b} dalgalara kaldı.`,
    (a,b)=>`${a} düşüşün kıyısından döndü; ${b} o kadar şanslı değildi.`,
    (a,b)=>`Alarm zilleri ${a} için sustu, ${b} için çalmaya devam ediyor.`,
    (a,b)=>`${a} derin bir oh çekti. ${b} taraftarı ise yasta.`,
    (a,b)=>`Sandalye kapmacada ayakta kalan ${b} oldu; ${a} son anda oturdu.`,
    (a,b)=>`${a} kapıdan döndü, ${b} kapının dışında kaldı.`,
    (a,b)=>`Kurtuluş biletini ${a} kaptı. ${b} için alt kat görünüyor.`,
    (a,b)=>`İkisinden biri gidecekti: ${a} kaldı, ${b} düşme hattında.`];
  const cl=close.map((x,i)=>`<li><em>${x.by}</em><p>${gzPick(x.t==="up"?UP:DN,gzSeed()+x.t,c*4+i)(`<b>${esc(x.safe)}</b>`,`<b>${esc(x.out)}</b>`)}<small>${esc(loopNm(x.k))}, puanlar ${x.pts[0]} ve ${x.pts[1]}</small></p></li>`).join("");
  const PH=[n=>`${n}: hesabı sen bozdun`,n=>`${n} seni unutmayacak`,n=>`${n} cephesinde sana öfke`,n=>`Hayaller yıkıldı: ${n}`,n=>`${n} için kara gece`,
    n=>`${n} dosyasında tek şüpheli: sen`,
    n=>`Suçlu aranıyor, ${n} seni gösteriyor`,
    n=>`${n} taraftarından sana sitem`,
    n=>`Bir maç, bir yıkım: ${n}`,
    n=>`${n} için affedilmez gece`,
    n=>`Fişi sen çektin, ${n} karanlıkta`,
    n=>`${n} defterine adını yazdı`];
  const PB=[(me,r)=>`${me} karşısında ${r} pahalıya patladı. Kazansalardı puanları çizgiyi aşacaktı.`,(me,r)=>`Her şey ${me} maçında düğümlendi: ${r}. Üç puanı alsalardı puanla çizginin üstündeydiler.`,(me,r)=>`Taraftarları hâlâ o akşamı konuşuyor. ${me} önünde ${r}; galibiyet olsa puanları yetecekti.`,(me,r)=>`Fişi çeken ${me} oldu: ${r}. O maçı kazansalar tablo onlar için bambaşkaydı.`,(me,r)=>`${me} merhamet göstermedi ve geriye ${r} kaldı. Galibiyet gelseydi çizgi geride kalacaktı.`,
    (me,r)=>`${me} sahada işini yaptı: ${r}. Rakip kazanabilseydi puanı çizgiyi geçecekti.`,
    (me,r)=>`Geriye dönüp bakınca her şey ortada. ${me} maçı ${r} yerine galibiyet olsa kurtulmuşlardı.`,
    (me,r)=>`Tek bir galibiyet yetecekti. ${me} buna izin vermedi: ${r}.`,
    (me,r)=>`${r}. ${me} için sıradan bir akşam, rakip için bütün bir sezonun kırılma anı.`,
    (me,r)=>`Soyunma odasında aynı maç dönüp duruyor: ${me} karşısında ${r}. Kazansalar puan hesabı tutuyordu.`,
    (me,r)=>`${me} o gün kapıyı kilitledi. ${r} yerine üç puan gelseydi çizginin üstündeydiler.`,
    (me,r)=>`Muhabirimiz sordu, cevap tek kelimeydi: ${me}. ${r} olmasa, yerine galibiyet gelse puanları yeterdi.`];
  const pl=plug.map((x,i)=>`<article><h6>${gzPick(PH,gzSeed(),c*3+i)(esc(x.n))}</h6><p>${gzPick(PB,gzSeed()+"p",c*3+i)(`<b>${esc(x.me)}</b>`,`${x.sc} biten ${x.win?"yenilgi":"beraberlik"}`)}</p></article>`).join("");
  const aw=full?gzAwards(c,list).map(([t,n,why,club],i)=>{const key="gzo"+c+"-"+i,o=!!st.hm[key];
    return`<li class="${o?"open":""}"><button data-a="hm" data-k="${key}" aria-expanded="${o}"><span>${t}</span>${o?`<b>${club?gzCrest(n,26):""}${esc(n)}</b><small>${esc(why)}</small>`:`<i aria-hidden="true">★</i><small>${say(["Zarfı aç","Ve kazanan…","Mührü kır","Davullar çalsın"],i)}</small>`}</button></li>`}).join(""):"";
  const tabs=cs.length>1?`<div class="lh-tabs">${[...cs].reverse().map(x=>`<button class="chip ${x===c?"on":""}" data-a="gzc" data-v="${x}">Sayı ${x}</button>`).join("")}</div>`:"";
  const li=ixOf(lead.n),club=li!=null&&T[li]?bspec(li).c1:"#8a6a25",ls=list[list.length-1];
  const tb=gzTable(ls),pos=tb.findIndex(r=>gzName(r.ti)===lead.n),r=tb[pos];
  const box=r?`<dl class="gz-box">${[[pos+1+".","sıra"],[r.pts,"puan"],[r.w,"galibiyet"],[r.gf,"gol"]].map(([v,t])=>`<div><dt>${t}</dt><dd>${v}</dd></div>`).join("")}</dl>`:"";
  return fold(tabs+`<div class="gz" lang="tr">
<div class="gz-mast"><div class="gz-ears"><span>Kuruluş: Döngü 1</span><i>★ ★ ★</i><span>${say(["Fiyatı: bir kupa","Fiyatı: üç puan","Fiyatı: bir hat-trick","Fiyatı: alın teri"])}</span></div><h4>Döngü Postası</h4><div class="gz-date"><span>Sayı ${c}</span><span>${full?"Sezon sonu baskısı":"Ara baskı"}</span><span>${list.length}/3 kupa</span></div></div>
<article class="gz-lead"><h3>${lead.h}</h3><p class="gz-deck">${esc(lead.n||"")}, ${esc(loopNm(lead.k))} şampiyonu</p>
<figure style="--club:${club}"><div class="gz-photo"><span class="gz-cr">${gzCrest(lead.n,128)}</span><img src="./cups/${LOOP_KEYS[lead.k]}.png?v=${VER}" alt=""></div><figcaption>${say([x=>`${x}, kupayla objektif karşısında.`,x=>`Gecenin karesi: ${x} ve gümüş sevgilisi.`,x=>`${x} arması, yeni yol arkadaşının yanında.`,x=>`Foto muhabirimiz ${x} kutlamalarından bildiriyor.`,x=>`Uzun yolun ödülü: ${x} ve kupa.`])(esc(lead.n||""))}</figcaption></figure>${box}<p class="gz-drop">${esc(lead.body)}</p></article>`+
(briefs?`<div class="gz-briefs">${briefs}</div>`:"")+
sec("Kıl payı",cl?`<ul class="gz-close">${cl}</ul>`:`<p>${say(["Bu sayıda çizgiler net ayrıldı.","Fotofiniş yok: herkes yerini erkenden belli etti.","Hesap makinelerine bu kez iş düşmedi."])}</p>`)+
sec("Fişi sen çektin",pl||`<p>${say(["Bu kez kimsenin hayalini yıkmadın.","Vicdanın rahat: sana beddua eden kulüp yok.","Kimsenin kapısına kara haberi sen götürmedin."])}</p>`,"gz-plug")+
(curse.length?sec("Lanetler köşesi",curse.map(x=>`<article class="${x.broke?"broke":""}"><h6>${esc(x.t)}</h6><p>${esc(x.p)}</p></article>`).join(""),"gz-curse"):"")+
sec("Ödül gecesi",aw?`<ul class="gz-aw">${aw}</ul>`:`<p>Zarflar Şampiyonlar Ligi bitince açılacak.</p>`,"gz-night")+`</div>`);
}
