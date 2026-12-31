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
  /* oyuncular ad+kulüp ile toplanır: farklı kulüplerdeki aynı adlılar birleşmez */
  const addP=(m,p,my,v)=>{if(!v)return;const k=nz(p.n)+"|"+my,q=m.get(k)||[p.n,0];q[1]+=v;m.set(k,q)};
  list.forEach(s=>{
    loopPts(s).forEach((v,n)=>add(pts,n,v));
    (s.pl||[]).forEach(p=>{addP(g,p,s.my,+p.g||0);addP(as,p,s.my,+p.a||0)});
    const m=loopActual(s);up.push(...m.up);down.push(...m.down);
  });
  const str=n=>{const i=ixOf(n);return i!=null&&T[i]?V(T[i]):0},top=m=>[...m].sort((a,b)=>b[1]-a[1])[0];
  const best=top(pts),sur=up.sort((a,b)=>str(a)-str(b))[0],flop=down.sort((a,b)=>str(b)-str(a))[0],most=m=>[...m.values()].sort((a,b)=>b[1]-a[1])[0],gk=most(g),ak=most(as);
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
/* "Yeni sayı": son döngü ve biten kupa sayısı. Yalnız bu cihazdaki okunma bilgisi, kayıtlara karışmaz */
const GZ_KEY="fc26lig4_gzseen";
const gzSig=()=>{const d=store.seasons.filter(x=>x.loop&&x.res);if(!d.length)return 0;const c=Math.max(...d.map(x=>x.loop.c));return c*10+new Set(d.filter(x=>x.loop.c===c).map(x=>x.loop.k)).size};
const gzSeen=()=>{try{return +localStorage.getItem(GZ_KEY)||0}catch(e){return 0}};
const gzNew=()=>!(st.ht==="dg"&&st.dgg==="a"&&st.hm&&st.hm.lgz)&&gzSig()>gzSeen();
const gzRead=()=>{try{localStorage.setItem(GZ_KEY,gzSig())}catch(e){console.warn("Gazete okunma bilgisi yazılamadı",e)}};
/* Final: skor şampiyona göre. Kayıtlar tutarsızsa haber basılmaz */
function gzFinal(s){
  const {ch,ru}=s.res;if(ch==null||ru==null||!T[ch]||!T[ru])return null;
  const me=s.my===ch?ru:s.my===ru?ch:null;
  const ms=me==null?[]:(s.mt||[]).filter(m=>m.rd==="Final"&&m.opp===me).sort((a,b)=>(a.lg||0)-(b.lg||0));
  const p=s.sim&&s.sim.ko&&s.sim.ko.Final&&s.sim.ko.Final[0];
  let a=0,b=0,pa=null,pb=null,et=false,flip;
  if(ms.length){flip=s.my!==ch;ms.forEach(m=>{a+=+m.gf||0;b+=+m.ga||0;et=et||!!m.et;if(m.pf!=null&&m.pa!=null){pa=+m.pf;pb=+m.pa}})}
  else if(p&&p.g1!=null&&p.w===ch){flip=p.t1!==ch;a=+p.g1;b=+p.g2;et=!!p.et;if(p.pf!=null){pa=+p.pf;pb=+p.pa}}
  else return null;
  if(flip){[a,b]=[b,a];[pa,pb]=[pb,pa]}
  const pen=a===b&&pa!=null&&pa>pb;
  if(a<b||(a===b&&!pen))return null;
  const sc=new Map();let mom="";
  ms.forEach(m=>{Object.entries(m.sc||{}).forEach(([n,v])=>{if(!isKK(n))sc.set(n,(sc.get(n)||0)+(+v||0))});if(m.mom&&sqFind(s.my,m.mom))mom=m.mom});
  return{k:s.loop.k,ch,ru,a,b,pa,pb,pen,et,sc:[...sc],mom,my:ms.length?s.my:null,legs:ms.length>1};
}
function gzFinalHtml(f,i,c){
  const w=T[f.ch].n,l=T[f.ru].n,cup=loopNm(f.k),type=f.pen?"pen":f.et?"et":f.a-f.b>=3?"rout":f.a-f.b===1?"tight":"clear";
  const [heads,texts]={
    pen:[["Nefesler tutuldu","On bir metrenin hükmü","Kader beyaz noktada"],[`Skor eşitliği bozulmayınca söz penaltılara kaldı; ${w} soğukkanlılığını korudu.`,`${l} sonuna kadar direndi ama seri atışlarda gülen ${w} oldu.`]],
    et:[["Uzatmalarda koptu","Bitti sanıldı, bitmedi","Doksan dakika yetmedi"],[`Normal süre kazananı belirlemedi; uzatmalarda son sözü ${w} söyledi.`,`Yorgun bacaklar, ağır dakikalar: ${w} uzatmada bir adım öne geçti.`]],
    rout:[["Finalde fırtına","Tek kale final","Tartışmaya yer yok"],[`${w}, ${l} karşısında farkı açtı ve kupayı tartışmasız aldı.`,`${l} için uzun bir geceydi; ${w} finali gösteriye çevirdi.`]],
    tight:[["Tek gollük destan","İncecik bir fark","Bir gol, bir kupa"],[`İki takımı yalnız bir gol ayırdı; o gol ${w} tarafına yazıldı.`,`${l} bir golün peşinden koştu, yetişemedi.`]],
    clear:[["Kupa yerini buldu","Ağırlığını koydu","Net cevap"],[`${w}, finalde ${l} takımına üstünlüğünü kabul ettirdi.`,`Skor tabelası açık konuştu: gece ${w} takımınındı.`]]}[type];
  const key=gzSeed()+"-"+f.k,side=(ti,win)=>`<div class="${win?"win":""}">${badge(ti,46)}<b>${esc(T[ti].n)}</b></div>`;
  const note=[f.pen?`Penaltılar ${f.pa}–${f.pb}`:f.et?"Uzatma sonucu":"",f.legs?"İki maçın toplamı":""].filter(Boolean).join(", ");
  const det=f.my==null?"":[f.sc.length?`<div><dt>${esc(T[f.my].n)} golleri</dt><dd>${f.sc.map(([n,v])=>esc(n)+(v>1?` (${v})`:"")).join(", ")}</dd></div>`:"",f.mom?`<div><dt>Maçın adamı</dt><dd>${esc(f.mom)}</dd></div>`:""].join("");
  return`<article class="gz-final"><p class="gz-cup">${esc(cup)} finali</p><div class="gz-score">${side(f.ch,1)}<p><strong>${f.a}–${f.b}</strong>${note?`<small>${note}</small>`:""}</p>${side(f.ru)}</div><h6>${gzPick(heads,key,c)}</h6><p>${esc(gzPick(texts,key,c+i))}</p>${det?`<dl>${det}</dl>`:""}</article>`;
}
/* Sayının yıldızı: yalnız senin maçların. Gol 3, asist 2, maçın adamı 3; finaldeki gol ayrıca 3 */
function gzStar(list){
  const m=new Map();
  list.forEach(s=>{if(s.my==null||!T[s.my])return;(s.mt||[]).forEach(x=>{
    const get=n=>{const k=nz(n)+"|"+s.my;let p=m.get(k);if(!p)m.set(k,p={n,ti:s.my,g:0,a:0,mom:0,fg:0,hat:0});return p};
    Object.entries(x.sc||{}).forEach(([n,v])=>{v=+v||0;if(!v||isKK(n))return;const p=get(n);p.g+=v;if(v>=3)p.hat++;if(x.rd==="Final")p.fg+=v});
    Object.entries(x.as||{}).forEach(([n,v])=>{if(+v&&!isKK(n))get(n).a+=+v});
    if(x.mom&&sqFind(s.my,x.mom))get(x.mom).mom++;
  })});
  const pt=p=>p.g*3+p.a*2+p.mom*3+p.fg*3;
  return[...m.values()].sort((x,y)=>pt(y)-pt(x)||y.g-x.g||x.n.localeCompare(y.n,"tr"))[0]||null;
}
function gzStarHtml(p,c){
  const n=`<b>${esc(p.n)}</b>`,key=gzSeed()+"s";
  const [head,text]=p.hat?["Üçleyip geçti",`${n} tek maçta en az üç gol atmayı başardı. Top artık onun evinde.`]
    :p.fg?["Büyük gecenin adamı",`${n} finalde fileleri buldu. Böyle geceler kolay unutulmaz.`]
    :p.mom>=3?["Sahanın patronu",`${n} maçın adamı ödülünü ${p.mom} kez evine götürdü.`]
    :p.a>p.g?["Oyunun mimarı",`${n} attırmayı atmak kadar seviyor; hücum onun ayağından kuruluyor.`]
    :p.g?["Ağların baş belası",gzPick([`${n} rakip savunmaların not defterinde ilk sırada.`,`Gol lazım olduğunda adres belli: ${n}.`],key,c)]
    :["Gösterişsiz kahraman",`${n} skor tabelasında görünmeden farkı yarattı.`];
  const ini=p.n.split(/[\s.]+/).filter(Boolean).slice(-2).map(x=>x[0]).join("").toLocaleUpperCase("tr");
  const stats=[[p.g,"gol"],[p.a,"asist"],[p.mom,"maçın adamı"]].map(([v,t])=>`<div><dt>${t}</dt><dd>${v}</dd></div>`).join("");
  return`<article class="gz-star"><div class="gz-face" aria-hidden="true"><span>${esc(ini)}</span>${badge(p.ti,30)}</div><h6>${head}</h6><p class="gz-deck">${esc(p.n)}, ${esc(T[p.ti].n)}</p><p>${text}</p><dl class="gz-box">${stats}</dl></article>`;
}
/* ---------- İç sayfalar: Senin sezonun, Avrupa, İstatistik, Arşiv ve köşe. Yalnız okur, kayıt değiştirmez ---------- */
const GZ_TABS=["Manşet","Senin sezonun","Avrupa","İstatistik","Arşiv ve köşe"];
const gzSec=(t,h)=>`<section class="gz-sec"><h5>${t}</h5>${h}</section>`;
const gzUl=a=>a.length?`<ul class="gz-list">${a.map(x=>`<li>${x}</li>`).join("")}</ul>`:`<p>Bu sayıda yazılacak kayıt yok.</p>`;
const gzB=i=>`<b>${esc(gzName(i))}</b>`;
/* Bütün maçlar: lig aşaması (benimkiler s.mt’den, diğerleri simülasyondan) */
function gzGames(s){
  const a=[];
  Object.values((s.sim&&s.sim.gm)||{}).forEach(w=>(w||[]).forEach(ms=>(ms||[]).forEach(m=>{if(m&&m.length>=4)a.push({h:m[0],w:m[1],a:+m[2]||0,b:+m[3]||0})})));
  (s.mt||[]).forEach(m=>{if(s.my!=null&&m.rd==="Grup"&&m.opp!=null)a.push({h:s.my,w:m.opp,a:+m.gf||0,b:+m.ga||0})});
  return a.filter(g=>T[g.h]&&T[g.w]);
}
function gzMine(list){
  return list.map(s=>{
    const cup=esc(loopNm(s.loop.k)),ms=(s.mt||[]);
    if(s.my==null||!T[s.my]||!ms.length)return"";
    let w=0,d=0,f=0,g=0;ms.forEach(m=>{const x=+m.gf||0,y=+m.ga||0;f+=x;g+=y;if(x>y)w++;else if(x===y)d++});
    const l=ms.length-w-d,rate=(w*3+d)/(ms.length*3),grade=s.res.ch===s.my?"A+":rate>=.7?"A":rate>=.55?"B":rate>=.4?"C":"D";
    const turn=[...ms].sort((x,y)=>(y.rd!=="Grup")-(x.rd!=="Grup")||Math.abs(x.gf-x.ga)-Math.abs(y.gf-y.ga))[0];
    const rows=ms.map(m=>`<small>${esc(m.rd)}</small> ${gzB(m.opp)} <b>${+m.gf||0}–${+m.ga||0}</b>${m.pf!=null?` (pen. ${m.pf}–${m.pa})`:""}${m.mom?`<br><small>Maçın adamı: ${esc(m.mom)}</small>`:""}`);
    return gzSec(`${cup}: karne ${grade}`,`<p>${gzB(s.my)} ${ms.length} maçta ${w} galibiyet, ${d} beraberlik, ${l} yenilgi aldı; ${f} gol attı, ${g} gol yedi. ${s.res.ch===s.my?"Yolun sonunda kupa vardı.":l===0?"Sahada yenilmeden veda etmek ayrı bir sızı.":rate>=.55?"Gövde sağlamdı, son adım eksik kaldı.":"Soyunma odasının konuşacağı çok şey var."}</p><p>Dönüm noktası: ${gzB(turn.opp)} karşısındaki ${+turn.gf||0}–${+turn.ga||0}.</p>${gzUl(rows)}`);
  }).join("")||gzSec("Senin sezonun",gzUl([]));
}
function gzEurope(list){
  return list.map(s=>{
    const ko=(s.sim&&s.sim.ko)||{},path=[],back=[];
    Object.keys(ko).forEach(rd=>(ko[rd]||[]).forEach(p=>{
      if(!p||p.w==null||!T[p.t1]||!T[p.t2])return;
      const o=p.w===p.t1?p.t2:p.t1,sc=p.w===p.t1?`${p.g1}–${p.g2}`:`${p.g2}–${p.g1}`,pen=p.pf!=null?", penaltılarla":p.et?", uzatmada":"";
      if(p.g1!=null&&/Çeyrek|Yarı|Final/.test(rd))path.push(`<small>${esc(rd)}</small> ${gzB(p.w)} ${sc} ${gzB(o)}${pen}`);
      if(Array.isArray(p.leg1)){const d=p.w===p.t1?p.leg1[0]-p.leg1[1]:p.leg1[1]-p.leg1[0];if(d<0)back.push(`${gzB(p.w)}, ${esc(rd)} turunda ilk maçı ${-d} farkla kaybettiği ${gzB(o)} eşleşmesini çevirdi.`)}
    }));
    const G=gzGames(s),str=i=>V(T[i]);
    const big=[...G].sort((x,y)=>Math.abs(y.a-y.b)-Math.abs(x.a-x.b))[0],fest=[...G].sort((x,y)=>y.a+y.b-x.a-x.b)[0];
    const up=G.filter(g=>g.a!==g.b).map(g=>g.a>g.b?{w:g.h,l:g.w,sc:`${g.a}–${g.b}`}:{w:g.w,l:g.h,sc:`${g.b}–${g.a}`}).sort((x,y)=>str(y.l)-str(y.w)-(str(x.l)-str(x.w)))[0];
    const notes=[];
    if(big)notes.push(`Farkın gecesi: ${gzB(big.h)} ${big.a}–${big.b} ${gzB(big.w)}.`);
    if(fest)notes.push(`Gol şöleni: ${gzB(fest.h)} ${fest.a}–${fest.b} ${gzB(fest.w)}, tam ${fest.a+fest.b} gol.`);
    if(up&&str(up.l)>str(up.w))notes.push(`Büyük sürpriz: ${gzB(up.w)}, kâğıt üstünde güçlü ${gzB(up.l)} takımını ${up.sc} yendi.`);
    return gzSec(esc(loopNm(s.loop.k)),`<h6>Kupaya giden yol</h6>${gzUl(path)}${back.length?`<h6>Geri dönüşler</h6>${gzUl(back.slice(0,4))}`:""}<h6>Lig aşamasından</h6>${gzUl(notes)}`);
  }).join("");
}
function gzPlayers(list){
  const M=new Map(),get=(n,ti)=>{const k=nz(n)+"|"+ti;let p=M.get(k);if(!p)M.set(k,p={n,ti,g:0,a:0,m:0});return p};
  list.forEach(s=>{
    [["sc","g"],["as","a"],["mom","m"]].forEach(([src,f])=>Object.entries((s.sim&&s.sim[src])||{}).forEach(([key,v])=>{
      const i=key.lastIndexOf("|"),n=key.slice(0,i),ti=+key.slice(i+1);
      if(i>0&&T[ti]&&ti!==s.my&&!isKK(n))get(n,ti)[f]+=+v||0;
    }));
    if(s.my!=null&&T[s.my])(s.mt||[]).forEach(x=>{
      [[x.sc,"g"],[x.as,"a"]].forEach(([o,f])=>Object.entries(o||{}).forEach(([n,v])=>{if(+v&&!isKK(n))get(n,s.my)[f]+=+v}));
      if(x.mom&&sqFind(s.my,x.mom))get(x.mom,s.my).m++;
    });
  });
  return[...M.values()];
}
const gzRank=(P,f)=>P.filter(p=>p[f]).sort((x,y)=>y[f]-x[f]||x.n.localeCompare(y.n,"tr")).slice(0,5);
function gzStats(list){
  const P=gzPlayers(list),who=p=>`<b>${esc(p.n)}</b> <small>${esc(gzName(p.ti))}</small>`;
  const race=(t,f)=>gzSec(t,gzUl(gzRank(P,f).map((p,i)=>`${i+1}. ${who(p)} <b class="gz-num">${p[f]}</b>`)));
  const pt=p=>p.g*3+p.a*2+p.m*3,left=[...P].sort((x,y)=>pt(y)-pt(x)),xi=[];
  [["K",1],["D",4],["M",3],["F",3]].forEach(([g,n])=>left.filter(p=>(sqFind(p.ti,p.n)||{}).g===g).slice(0,n).forEach(p=>xi.push(`<small>${{K:"Kaleci",D:"Defans",M:"Orta saha",F:"Forvet"}[g]}</small> ${who(p)}`)));
  const teams=list.map(s=>{const t=gzTable(s);if(!t.length)return"";const at=[...t].sort((x,y)=>y.gf-x.gf)[0],df=[...t].sort((x,y)=>x.ga-y.ga)[0];return`${esc(loopNm(s.loop.k))}: en iyi hücum ${gzB(at.ti)} (${at.gf}), en iyi savunma ${gzB(df.ti)} (${df.ga} yenen)`}).filter(Boolean);
  return race("Gol krallığı","g")+race("Asist krallığı","a")+race("Maçın adamı","m")+gzSec("Sayının 11’i",gzUl(xi))+gzSec("Hücum ve savunma",gzUl(teams));
}
/* Köşe yazarları kurgudur. Her yazı baştan sona tek metindir (cümle havuzundan derlenmez); her yazarın 8 yazısı sırayla döner.
   {C} şampiyon, {R} finalist, {F} final skoru, {S} golcü, {G} golü, {A} asistçi, {B} senin takımın, {K} kupa. Adlara ek getirme. */
const GZ_W=[
["Necati Çaycı","kahvehane muhabiri",[
["Kimin çayı soğudu",
"Bizim kahvede maç seyretmenin bir raconu vardır: ilk düdükte kaşık sesi kesilir, gol olmadan kimse hesap istemez. {K} finali gecesi racon tutmadı. Daha takımlar ısınırken emekli postacıyla berber kapışmıştı bile; biri {C} diyor, öteki {R} diye masaya vuruyordu.",
"Skor tabelası {F} gösterdiğinde berber sustu. Berberin sustuğunu en son elektrikler kesildiğinde görmüştüm, o da makası bulamadığı içindi. Postacı ise hiç sevinmedi, sadece bardağını uzattı: “Tazele.” Haklı çıkan adamın sakinliği kadar sinir bozucu şey yoktur.",
"Gençler gece boyu {S} konuştu. {G} golmüş, rakamı duvara tebeşirle yazdılar. Köşedeki amca dinledi dinledi, “Golü atan güzel de, o topu oraya kim yolladı?” dedi. {A} adı masaya öyle geldi. Bu kahvede asistin hakkını bir tek emekliler arar, çünkü ömür boyu pası onlar verip alkışı başkasına bırakmışlardır.",
"Kepengi indirirken {R} formalı bir çocuk gördüm, kaldırımda oturuyordu. Bir şey demedim, bir bardak çay bıraktım yanına. Teselli dediğin zaten fazla konuşmaz."],
["Veresiye defterine geçsin",
"Otuz yıldır ocak başındayım, şunu öğrendim: insan parasını inkâr eder, ettiği lafı hiç inkâr edemez, çünkü ben yazarım. Sezon başında kim ne dediyse veresiye defterinin arkasında duruyor. {C} için “bunlardan bir şey olmaz” diyen üç kişi var. Üçü de bu hafta kahveye arka kapıdan giriyor.",
"Final {F} bitti, muhtar hemen “şans” dedi. Muhtar her şeye şans der; kendi seçildiği güne de. Şansla bir maç alınır, iki maç alınır. Kupayı baştan sona taşımak için insanın bileği olacak. Tepsiyi bir kere dökmeden götürmek kolaydır, asıl her akşam götüreceksin.",
"{S} için ayrı sayfa açtım, {G} gole {G} çay yazdım. Gelirse içer, gelmezse çırak içer, o da zaten içiyor. {A} için de bir tost ayırdım; güzel pası veren aç kalmasın.",
"{R} tarafına gelince, kimse gülmesin. Finalde kaybetmek okeyde son taşı beklerken masanın devrilmesidir. Seneye yine otururlar. Bu kahvede “seneye” lafının vadesi hiç dolmaz."]]],
["Erman Derman","teşhis ve reçete köşesi",[
["Kupayı alkışlayın, aklınızı kaybetmeyin",
"Baştan söyleyeyim, birazdan kızacaksınız. {C} şampiyon oldu diye herkes destan yazıyor. Yazın tabii. Ama destan yazanların yarısı üç ay önce aynı takım için kriz toplantısı istiyordu. Bu ülkede hafıza, devre arasına kadar bile dayanmıyor.",
"Final {F}. Ben skora değil, maçtan önceki yüzlere bakarım. {C} sahaya işini yapmaya çıktı, {R} ise finale çıkmış olmanın fotoğrafını çektirmeye. Finale gelmekle yetinen takım, finali gelene bırakır. Bu kadar basit, süslemeye gerek yok.",
"{S} {G} gol atmış, helal olsun. Fakat bir takımın bütün umudu tek adamın ayağındaysa ben ona hücum planı demem, dua derim. O çocuk bir hafta nezle olsa ne yapacaksınız? Cevabı olan yönetici beri gelsin.",
"Reçetem şu: kutlayın, ama pazartesi aynaya bakın. Kupa, kusurları tedavi etmez; sadece bir yaz boyunca üstünü örter."],
["Kaybedene sarılmayın, soru sorun",
"Her final sonrası aynı tören: kaybedene başımız dik deniyor, omuzlar sıvazlanıyor, herkes evine gidiyor. {R} için bunu yapmayacağım. O kadar yolu gelen takım teselliyi değil, hesabı hak eder.",
"Tabela {F} yazdı. Şimdi hakemden, çimden, takvimden bahsedecekler. Bahsetmesinler. Büyük maçı kaybettiren çoğu zaman rakibin yaptığı değil, sizin cesaret edemediğiniz şeydir. Skoru korumaya razı olan, sonunda hatırayı korur.",
"{C} cephesinde ise kimse masal anlatmasın: istediler, aldılar. {S} {G} golle manşetleri topladı; bence {A} olmasa o manşetlerin yarısı boş kalırdı. Alkışı atana, maaş zammını attırana verin.",
"Darılan olacak, biliyorum. Darılsın. Gelecek sayıda haksız çıkarsam yazarım; şimdiye kadar o yazıya pek sıra gelmedi."]]],
["Emre Azcan","taktik ve veri yazarı",[
["Skorun anlatmadığı",
"Bir final doksan dakikada oynanır, fakat doksan dakikada kazanılmaz. {K} sonunda tabelada {F} yazıyor; bu sayı kimin güldüğünü söyler, neden güldüğünü söylemez. {C} hikâyesini tek geceden okumak, bir romanın son sayfasına bakıp konusunu tahmin etmeye benzer.",
"Eleme turnuvası acımasız bir örneklemdir. Bir direk, bir sekme, bir erken kart bütün modeli bozabilir. Bu yüzden şampiyonu “en iyi” ilan etmekte hep temkinliyim. Ama {C} için şu söylenebilir: şansın payını küçülten takım, sonunda şanslı görünür.",
"{S} hanesindeki {G} gol dikkat çekici. Daha ilginç olan, golün öncesi. {A} gibi bir pasör varsa savunma bir seçim yapmak zorunda kalır: adamı mı kapatacak, pası mı? İkisini birden yapmaya çalışan genellikle hiçbirini yapamaz.",
"{R} için acele hüküm vermeyin. Kaybedilen bir final, kötü bir sezonun değil, ince bir farkın belgesidir. Asıl sınav, o farkı kapatırken bozulmayan şeyi bozmamak."],
["Tekrar edebilir mi?",
"Şampiyonluktan sonra sorulan soru genellikle “nasıl kazandılar” olur. Bence daha zoru şu: bir daha kazanabilirler mi? {C} bu gece ilk sorunun cevabını verdi. İkincisi için elimizde henüz yalnızca bir iz var.",
"{F} biten finalde fark, büyük planlardan çok küçük alışkanlıklarda aranmalı: top kaybından sonraki ilk üç saniye, ikinci topa kimin koştuğu, yorgunken alınan kararın sadeliği. Bunlar manşet olmaz. Kupa ise çoğu zaman tam buradan çıkar.",
"{S} {G} golle sayının yüzü oldu. Yine de bir uyarı: tek kaynaktan beslenen üretim, rakip o kaynağı tanıyana kadar verimlidir. {A} tarafından açılan ikinci yol, bu yüzden bir süs değil sigortadır.",
"{R} aynı yoldan yürümeye devam ederse yeniden finalde görmek beni şaşırtmaz. Futbol sabrı her zaman ödüllendirmez; sabırsızlığı ise neredeyse her zaman cezalandırır."]]],
["Fatih Ertim","emekli teknik direktör",[
["Kulübeden görünen",
"Ben finali topa bakarak seyretmem. Yedek kulübesine bakarım. Oynamayan adam golde ayağa fırlıyorsa o takım bir takımdır. {C} kulübesi o gece oturmayı unutmuştu. Kupanın kime gideceğini ben oradan anladım, tabeladaki {F} sonradan geldi.",
"Gençlere hep söylerdim: final, hazırlığın değil karakterin maçıdır. Taktik tahtasında her hoca haklıdır. Dakika yetmiş olup bacaklar ağırlaşınca tahta susar, geriye oyuncunun arkadaşı için bir koşu daha yapıp yapmayacağı kalır.",
"{S} {G} gol atmış, tebrik ederim. Yanıma çağırsam önce golü değil, savunmaya kaç kere döndüğünü sorardım. Sonra {A} için ayağa kalkardım. Golü kendisi atabilecekken arkadaşına bırakan çocuk, soyunma odasının direğidir.",
"{R} hocası bu gece uyuyamayacak. Bilirim, ben de bir finalden sonra sabaha kadar aynı değişikliği düşünmüştüm. Yıllar geçti, hâlâ düşünürüm. Evladım, kendini yeme; yarın o çocukların karşısına dik çık."],
["Madalyanın iki yüzü",
"Kazanan soyunma odasının kokusunu bilirim, kaybedeninkini daha iyi bilirim. Birinde kimse kimseyi duymaz, ötekinde bir kramponun yere düşüşü bile duyulur. {K} gecesi {C} birinci odadaydı, {R} ikincisinde. Aralarında yalnızca {F} vardı.",
"{C} hocasını kutlarım. Kupayı kaldıran kaptandır ama o kupaya giden yolda kimin küstürülmediğine, kimin doğru gün dinlendirildiğine kimse bakmaz. Hocalık, gazetelerin yazmadığı işlerin toplamıdır.",
"{S} için söyleyeceğim: {G} gol güzel, sakın başını döndürmesin. Alkış dediğin kiracıdır, erken taşınır. {A} gibi sessiz çalışanların kıymetini de bilin, takımı kışın onlar ısıtır.",
"{R} çocukları, o gümüş madalyayı çekmeceye atmayın, görebileceğiniz yere asın. İnsan en çok canını yakan şeye bakarak çalışır."]]]];
/* Yazarların senin takımın için paragrafı: [kupayı aldıysa, alamadıysa] */
const GZ_ME=[
["Bir de bizim {B} var tabii. Kupayı aldığı gece çayları ben ısmarladım; deftere yazmadım, bunu da tarihe not düşün.","{B} soranlara cevabım hazır: bu sefer olmadı. Sandalyesi duruyor, çayı demde, kimse de yerine oturtmuyor."],
["{B} kupayı aldı, menajerine tek lafım var: kadroyu “kazanan bozulmaz” diye dondurursan seneye bu köşede başka türlü anılırsın.","{B} için de açık konuşayım: kupa başkasının müzesinde. Eksik bir transferle kapanacak gibi görünmüyor, önce ne istediğinize karar verin."],
["{B} açısından şampiyonluk güçlü bir veri, ama tek veri. Zirvedeki takımın ilk işi, neyin işlediğini unutmadan yazmaktır.","{B} için sonuç eksik, süreç ise incelenmeye değer. Yazın yapılacak en pahalı hata, işleyen parçayı da değiştirmek olur."],
["{B} hocasına bir ağabey tavsiyesi: bu gece kutla, yarın en çok sevinen oyuncuna en sert idmanı yaptır.","{B} hocasına da sözüm var: kupa gelmediyse soyunma odasında suçlu arama. Önce “ben neyi eksik yaptım” de, çocuklar arkandan gelir."]];
/* Ek yazılar: yazar sırası GZ_W ile aynı */
;[
[ /* Necati Çaycı */
["Berberin tahmini","Berber her turnuva öncesi aynanın köşesine bir isim yazar. On yıldır tutturamadı, yine de ciddiyetinden bir şey kaybetmedi. Bu sefer {R} yazmıştı.","Final {F} bitince aynayı silmeye kalktı, bırakmadık. O yazı orada duracak. {C} kupayı aldı, biz de bir ay tıraş olurken gülecek bir şey bulduk.","{S} için {G} gol diyorlar. Berber, onu en baştan bildiğini iddia ediyor. Aynada öyle bir yazı yok."],
["Kumandayı kim sakladı","{K} finali gecesi kumanda kayboldu. Yarım saat herkes birbirinden şüphelendi. Sonunda muhtarın cebinden çıktı; uğur sayıyormuş.","Uğuru kime yaradıysa artık: {C} güldü, {R} üzüldü, tabela {F} dedi. Muhtar iki taraftan birini tuttuğunu hâlâ söylemiyor, seçim yaklaşıyor çünkü.","Gençler {S} diye ayağa kalktı, {G} golü tek tek saydılar. Ben bardak saydım. İki eksik var, faili belli değil."],
["Sessiz masa","Bizde bir masa vardır, maçta konuşmaz. Dört emekli, tek bakışla anlaşır. Onlar ayağa kalktıysa bilin ki sahada iş büyüktür.","O gece bir kere kalktılar: {A} topu öyle bir bıraktı ki en yaşlıları “işte bu” dedi. Sonra oturup bir yıl daha sustular.","{C} sevindi, {F} yazıldı, masa hesabı ödeyip gitti. {R} için de tek kelime ettiler: “Olur.” Bu kahvede bundan şefkatli laf yoktur."],
["Çırağın ilk finali","Çırak bu yaz başladı, hayatında ilk kez final gecesi nöbet tuttu. Ona tek şey öğrettim: penaltıda, frikikte tepsiyle televizyonun önünden geçilmez.","Geçti. Hem de iki kere. {F} biten gecenin yarısını adamların küfür etmeden kızma çabasını dinleyerek geçirdik.","Sabah geldi, {C} atkısı takmış. Dün {R} tutuyordu. Kovacaktım, {S} attığı {G} golü ezbere sayınca vazgeçtim."],
["Çay parasına iddia","Kahvede kumar yasak, çayına iddia serbest. Defterde bu dönem en kabarık sayfa {C} diyenlerin değil, gülüp geçenlerin.","Final {F}. Tahsilat üç gün sürdü. Biri hasta numarası yaptı, biri köyüne gitti; ikisini de bekliyorum.","{R} diyen bakkal parayı peşin verdi, yüzüne bakamadım. Adam yenilmeyi biliyor. {S} hayranları ise bedava çay istiyor; {G} gol attı diye ocak bedava yanmıyor."],
["Radyodan dinleyen amca","Köşedeki amca televizyona bakmaz, radyodan dinler. “Gözümle görünce inanmıyorum” der.","{K} gecesi kulaklığı çıkarıp {F} diye bağırdı; biz daha gole bakıyorduk. {C} kazandığını ondan yarım dakika önce öğrenmiş olduk, tadı kaçtı.","Ona {S} nasıl oynadı dedim. “Sesten belli, {G} golcü adam başka anlatılır” dedi. İtiraz edemedim."]
],
[ /* Erman Derman */
["Şampiyonluk sarhoşluğu","{C} taraftarına bir müjde, bir uyarı. Müjde: kupa sizin. Uyarı: en kötü transfer kararları böyle haftalarda alınır.","{F} biten finalin kahramanlarına üç yıllık zam yağacak. Bir gece iyi oynayana ömürlük sözleşme verip sonra “kadro yaşlandı” diye ağlayan çok kulüp gördük.","{S} {G} gol attı, ödüllendirin. Ama hesap makinesiyle, göz yaşıyla değil."],
["Hakemi rahat bırakın","{R} cephesinden beklenen şarkı gecikmez: bir taç, bir faul, bir uzatma dakikası. Yirmi yıldır aynı plak.","Tabela {F}. Bir takım doksan dakikada sizden fazlasını yapmışsa mesele düdük değildir. {C} sahada çözüm aradı, siz mazeret arıyorsunuz.","Kızacaksınız, kızın. Sonra maçı sesini kapatıp bir daha izleyin. Kızgınlığınız devre arasında geçer."],
["Yıldız mı, takım mı","Herkes {S} diyor. {G} gol, afiş, forma satışı. Güzel. Peki o golleri hazırlayanların adını sayın desem kaç kişi sayabilir?","{A} sayabileceğiniz ilk isim olmalı. Bizde golü atan düğün sahibi, pası veren davul zurna parasını ödeyen misafirdir.","{C} kupayı tek adamla almadı. Öyle anlatanlar ya maçı izlemedi ya da forma satıyor."],
["Finalde güzel oyun aramayın","Maçtan sonra “keyifsiz final” diyenler oldu. Keyif istiyorsanız lunapark açık.","Final alınır, seyredilmez. {C} bunu biliyordu; {F} ile eve kupayı götürdü. {R} güzel görünmek istediyse fotoğraf stüdyosuna gitmeliydi.","Estetik meraklılarına reçetem: müzeye gidin. Orada da en çok kupalara bakılıyor."],
["Başkana açık mektup","Sayın {R} başkanı. Yarın bir açıklama yapacaksınız, “projemize güveniyoruz” diyeceksiniz. Projenin adı var, kendisini gören yok.","{F} size bir şey söylüyor: iyi olmak yetmiyor. Eksiği biliyorsanız alın, bilmiyorsanız bilen birini alın.","Hocayı kovmak en ucuz tiyatrodur. Seyircisi boldur, faydası yoktur."],
["Ben yanılmışsam","Arada yanıldığım olur, itiraf ederim; yılda bir, o da kalabalık olmayan bir günde.","{C} için başta burun kıvıranlara katılmış olabilirim. {F} biten final beni mahcup etmedi, sadece düzeltti. İkisi farklı şeyler.","Ama şunu geri almıyorum: kupa bir cevaptır, bütün sorular değil. Gelecek döngüde yine sorarım."]
],
[ /* Emre Azcan */
["Boş alanın hikâyesi","Televizyon topu gösterir; maç ise çoğu zaman topun olmadığı yerde kurulur. {K} finalini bir de kenarlardaki boşluklara bakarak düşünün.","{S} {G} golü tek başına üretmedi. Her golün arkasında bir savunmacıyı yanlış yöne çeken, istatistiğe girmeyen bir koşu vardır.","Tabela {F} diyor. {C} güldü, ama benim not defterimde en çok işaret görünmeyen koşuların yanında."],
["Yorgunluğun vergisi","Uzun bir turnuvanın sonunda takımlar en iyi hallerini değil, kalan hallerini sahaya koyar.","Yorulan ayaktan önce karar yavaşlar: pas yarım saniye gecikir, pres bir adım geç gelir. {F} biten finali {C} lehine okurken bu yarım saniyeleri hesaba katmak gerek.","Rotasyon sıkıcı bir kelimedir. Kupayı kaldırırken kimse anmaz, kaybederken herkes arar. {R} için de {C} için de yazın ilk sorusu bu olmalı."],
["Pasörün ekonomisi","Gol pahalı bir olaydır, asist ise onun muhasebesi. {A} bu sayıda defteri en iyi tutan isimlerden.","İyi pasör topu boş adama değil, birazdan boşalacak adama verir. Bu fark küçüktür, sonuçları büyüktür.","{S} hanesindeki {G} gol manşette kalacak. Ben transfer masasında önce pas yolunu kimin açtığını sorardım."],
["Hikâyeye karşı","Sonucu bildikten sonra her şey kaçınılmaz görünür. {C} kazandı; artık herkes bunun belli olduğunu söylüyor. Değildi.","{F} ile biten bir maçta iki takım arasında kalın bir duvar aramak boşuna. {R} birkaç anı farklı yaşasa bu sayfada başka bir kahramanlık destanı okurdunuz.","Bu, şampiyonu küçültmez. Belirsizliğin içinde doğru kalmak, kesinlik içinde parlamaktan zordur."],
["Kadro derinliği","İlk on bir manşeti, yedek kulübesi takvimi kazanır. {C} yolun tamamında bu ikinci işi yönetmek zorundaydı.","Sonradan giren oyuncunun değeri attığı golle sınırlı değil; oyunun hızını değiştirip rakibin planını eskitir.","{F} sonrası {R} kadrosuna bakarken yıldız eksikliği değil, alternatif eksikliği aramak daha verimli olur."],
["Gol krallığı ne söyler","{S} {G} golle zirvede. Bu sayı bir oyuncuyu anlatır, ama ona kaç kez fırsat hazırlandığını da anlatır.","Golcüyü sistemden ayırıp değerlendirmek cazip ve yanıltıcıdır. Aynı ayak başka bir takımda yarı yarıya suskun kalabilir.","{C} şampiyonluğunda ders şu: en iyi planlar golcüye bağımlı olmadan golcüyü besler."]
],
[ /* Fatih Ertim */
["İlk on biri açıklamak","Hocalığın en zor saati final sabahıdır. On bir adı okursun, sevinen on bir kişiye bakmazsın; gözün okunmayanlarda kalır.","{C} hocası o sabahı iyi yönetmiş. Kulübedeki küs olsaydı {F} ile biten gece başka biterdi.","{R} hocasına da selam olsun. Hangi ismi yazsan sonradan “öteki” denir. O yük bizim mesleğin kirasıdır."],
["Devre arası","Devre arasında on beş dakikan var; üçü yürümeye, beşi nefese gider. Kalanında uzun konuşan hoca kendine konuşur.","Ben finallerde tek cümle söylerdim: yanındakini yalnız bırakma. {C} oyuncuları bunu duymuş gibiydi.","Tabela {F} oldu, biri güldü biri ağladı. {R} çocukları, o cümle seneye de geçerli."],
["Kaleciye dair","Golcüye şiir yazarlar, kaleciye mazeret. {S} {G} gol atmış, ne güzel. Ben yine de önce kaleye bakarım.","Final gecesi kalecinin bağırışı bütün savunmanın pusulasıdır. Sesi titreyen kalecinin önünde kimse düz duramaz.","{C} kupayı kaldırırken kaleci en arkada kalmıştır yine. Kaptan, onu öne çağır."],
["Genç oyuncuya","Evladım, {K} finalini televizyondan izledin, kendini orada hayal ettin. İyi ettin, hayalsiz adam koşamaz.","Ama bil: {S} attığı {G} golün her birinden önce kimsenin görmediği yüzlerce idman var. {A} o pası ilk denemede öğrenmedi.","{C} sevincine bak, {R} yüzünü de unutma. Bu işe ikisine de razıysan gir."],
["Kaptanlık","Kol bandı bir parça kumaştır, ağırlığını giyen bilir. Kaptan en iyi oynayan değil, kötü oynarken saklanmayandır.","{F} biten maçta kim topu istedi, ona bakın. {C} tarafında isteyen çoktu. {R} bir ara topu birbirine bıraktıysa yazın konuşacağı konu budur.","Büyük takımın bir kaptanı olmaz, dört beş tane olur; birine band verilir."],
["Emekliliğin finali","Final geceleri evde oturamıyorum. Ayağa kalkıp olmayan yedek kulübesine “ısın” diye sesleniyorum. Hanım alıştı.","Bu sefer {F} yazılana kadar oturmadım. {C} hocasının yerinde olmak isterdim, sonra {R} hocasının halini gördüm, koltuğuma döndüm.","Yine de sorarsanız, o kenar çizgisine bir kez daha çıkarım. İnsan uykusuzluğunu da özlüyor."]
]
].forEach((a,i)=>GZ_W[i][2].push(...a));
/* Takım paragrafının ek çeşitleri: her çift [kupa senin, kupa başkasının] */
const GZ_ME_EK=[
[["{B} sevincinden masaya çıkan oldu. Sandalye kırıldı, parasını istemiyorum.","{B} bu gece konuşulmasın dediler. Konuşulmadı, tam dört dakika."],["{B} için deftere yeni sayfa açtım: başlığı şampiyon, borçlusu çok.","{B} üzgünlerine tavsiyem çaya iki şeker. Bugünlük ocaktan."]],
[["{B} kazandı, övgü bekliyorsunuz. Buyurun: iyi iş. Şimdi yedeklere bakın.","{B} için “şanssızdık” cümlesini yasaklıyorum. Bir sonrakine geçin."],["{B} zirvede. Zirvede en sık rastlanan hastalık rehavettir, aşısı da yoktur.","{B} yönetimi sabır isteyecek. Sabır güzel şeydir, plan varsa."]],
[["{B} için kupa doğru işlerin ödülü; yine de hangilerinin doğru olduğunu ayırmak gerek.","{B} açısından tek sonuca bakıp planı yırtmak erken olur."],["{B} bundan sonra analiz edilen takım olacak. Rakipler ders çalışırken aynı kalmak risk.","{B} için en yararlı soru: hangi maçta, hangi bölümde kontrol elden gitti?"]],
[["{B} soyunma odasına selam: madalyayı takın, yarın çıkarın.","{B} çocukları, üzülmek serbest, küsmek yasak."],["{B} hocası şimdi oynamayanlara teşekkür etsin. Kupada onların da parmağı var.","{B} için sabah yeniden başlar. Sahaya ilk inen kim olacak, onu merak ediyorum."]]];
GZ_ME_EK.forEach((a,i)=>GZ_ME[i]=[GZ_ME[i],...a]);
function gzColumns(c,list){
  const s=list[list.length-1],P=gzPlayers(list),top=gzRank(P,"g")[0],as=gzRank(P,"a").find(p=>!top||p.n!==top.n),mine=s.my!=null&&T[s.my];
  const fin=Object.entries((s.sim&&s.sim.ko)||{}).filter(([rd])=>/^Final/.test(rd)).flatMap(([,a])=>a||[]).find(p=>p&&p.w!=null&&p.g1!=null);
  let F="o malum skor";
  if(fin){const one=fin.w===fin.t1;F=one?`${fin.g1}–${fin.g2}`:`${fin.g2}–${fin.g1}`;if(fin.pf!=null)F+=` (penaltılar ${one?fin.pf:fin.pa}–${one?fin.pa:fin.pf})`;else if(fin.et)F+=" (uzatmada)"}
  const v={C:gzChamp(s)||"şampiyon",R:s.res.ru!=null&&T[s.res.ru]?T[s.res.ru].n:"finalist",F,S:top?top.n:"gol kralı",G:top?top.g:0,A:as?as.n:"oyun kurucu",B:mine?T[s.my].n:"",K:loopNm(s.loop.k)};
  const fill=t=>t.replace(/\{(\w)\}/g,(_,x)=>esc(v[x]));
  return GZ_W.map(([who,role,essays],w)=>{
    const [title,...ps]=essays[(c+w)%essays.length];
    if(mine)ps.splice(ps.length-1,0,GZ_ME[w][c%GZ_ME[w].length][s.res.ch===s.my?0:1]);
    return`<article class="gz-col"><h6>${fill(title)}</h6><p class="gz-by">${who}, ${role}</p>${ps.map(p=>`<p>${fill(p)}</p>`).join("")}</article>`;
  }).join("");
}
function gzArchive(c,list){
  const all=store.seasons.filter(x=>x.loop&&x.res&&x.loop.c<=c),titles=new Map(),faced=new Map();let big=null;
  all.forEach(s=>{
    const n=gzChamp(s);if(n)titles.set(n,(titles.get(n)||0)+1);
    (s.mt||[]).forEach(m=>{if(s.my==null||!T[m.opp])return;const o=gzName(m.opp),r=faced.get(o)||[0,0,0];r[+m.gf>+m.ga?0:+m.gf<+m.ga?2:1]++;faced.set(o,r)});
    gzGames(s).forEach(g=>{if(!big||Math.abs(g.a-g.b)>Math.abs(big.a-big.b))big={...g,c:s.loop.c}});
  });
  const nat=new Map();loopCoef(all).forEach(([n,v])=>{const k=loopCtry(n);if(k)nat.set(k,(nat.get(k)||0)+v)});
  const top=m=>[...m].sort((a,b)=>b[1]-a[1]).slice(0,5);
  const rec=big?[`En farklı lig maçı: ${gzB(big.h)} ${big.a}–${big.b} ${gzB(big.w)} (Döngü ${big.c})`]:[];
  const riv=[...faced].sort((a,b)=>b[1][0]+b[1][1]+b[1][2]-a[1][0]-a[1][1]-a[1][2]).slice(0,3).map(([n,r])=>`<b>${esc(n)}</b>: ${r[0]} galibiyet, ${r[1]} beraberlik, ${r[2]} yenilgi`);
  const next=list.map(s=>{const m=loopActual(s);return[m.up.length?`${esc(loopNm(s.loop.k))} kulvarından yükselenler: ${m.up.map(esc).join(", ")}`:"",m.down.length?`Düşenler: ${m.down.map(esc).join(", ")}`:""].filter(Boolean).join("<br>")}).filter(Boolean);
  const curse=gzCurses(c).map(x=>`<b>${esc(x.t)}</b>: ${esc(x.p)}`);
  return gzSec("Köşe yazıları",gzColumns(c,list))+gzSec("Hanedanlar",gzUl(top(titles).map(([n,v])=>`<b>${esc(n)}</b>: ${v} kupa`)))+gzSec("Rekorlar",gzUl(rec))+gzSec("Ezeli rakiplerin",gzUl(riv))+gzSec("Ülke yarışı (son 3 döngü)",gzUl(top(nat).map(([k,v])=>`${esc(CN[k][0])}: ${Math.round(v)} puan`)))+gzSec("Lanetler köşesi",gzUl(curse))+gzSec("Gelecek döngü beklentileri",gzUl(next));
}
function loopGazetteHtml(){
  const done=store.seasons.filter(x=>x.loop&&x.res);
  if(!done.length)return"";
  const cs=[...new Set(done.map(x=>x.loop.c))],c=cs.includes(st.gzc)?st.gzc:cs[cs.length-1];
  const fold=body=>uvFold("lgz","gold","spark","Döngü Postası","Manşetler, kıl payı anlar, ödüller",gzNew()?"Yeni sayı":"Sayı "+cs[cs.length-1],body);
  if(!(st.hm&&st.hm.lgz))return fold("");
  gzRead();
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
  const finals=list.map(gzFinal).filter(Boolean).reverse().map((x,i)=>gzFinalHtml(x,i,c)).join(""),star=gzStar(list);
  const tabs=cs.length>1?`<div class="lh-tabs">${[...cs].reverse().map(x=>`<button class="chip ${x===c?"on":""}" data-a="gzc" data-v="${x}">Sayı ${x}</button>`).join("")}</div>`:"";
  const li=ixOf(lead.n),club=li!=null&&T[li]?bspec(li).c1:"#8a6a25",ls=list[list.length-1];
  const tb=gzTable(ls),pos=tb.findIndex(r=>gzName(r.ti)===lead.n),r=tb[pos];
  const box=r?`<dl class="gz-box">${[[pos+1+".","sıra"],[r.pts,"puan"],[r.w,"galibiyet"],[r.gf,"gol"]].map(([v,t])=>`<div><dt>${t}</dt><dd>${v}</dd></div>`).join("")}</dl>`:"";
  const pg=GZ_TABS[st.gzp]?st.gzp:0;
  return fold(tabs+`<div class="gz" lang="tr">
<div class="gz-mast"><div class="gz-ears"><span>Kuruluş: Döngü 1</span><i>★ ★ ★</i><span>${say(["Fiyatı: bir kupa","Fiyatı: üç puan","Fiyatı: bir hat-trick","Fiyatı: alın teri"])}</span></div><h4>Döngü Postası</h4><div class="gz-date"><span>Sayı ${c}</span><span>${full?"Sezon sonu baskısı":"Ara baskı"}</span><span>${list.length}/3 kupa</span></div></div>
<nav class="gz-nav" aria-label="Gazete sayfaları">${GZ_TABS.map((t,i)=>`<button class="${i===pg?"on":""}" data-a="gzp" data-v="${i}" aria-pressed="${i===pg}">${t}</button>`).join("")}</nav>
`+(pg?[gzMine,gzEurope,gzStats,l=>gzArchive(c,l)][pg-1](list)+(pg===1?(star?sec("Sayının yıldızı",gzStarHtml(star,c)):"")+sec("Fişi sen çektin",pl||"<p>Bu kez kimsenin hayalini yıkmadın.</p>","gz-plug"):pg===2?sec("Kıl payı",cl?`<ul class="gz-close">${cl}</ul>`:"<p>Bu sayıda çizgiler net ayrıldı.</p>"):""):`<article class="gz-lead"><h3>${lead.h}</h3><p class="gz-deck">${esc(lead.n||"")}, ${esc(loopNm(lead.k))} şampiyonu</p>
<figure style="--club:${club}"><div class="gz-photo"><span class="gz-cr">${gzCrest(lead.n,128)}</span><img src="./cups/${LOOP_KEYS[lead.k]}.png?v=${VER}" alt=""></div><figcaption>${say([x=>`${x}, kupayla objektif karşısında.`,x=>`Gecenin karesi: ${x} ve gümüş sevgilisi.`,x=>`${x} arması, yeni yol arkadaşının yanında.`,x=>`Foto muhabirimiz ${x} kutlamalarından bildiriyor.`,x=>`Uzun yolun ödülü: ${x} ve kupa.`])(esc(lead.n||""))}</figcaption></figure>${box}<p class="gz-drop">${esc(lead.body)}</p></article>`+
(finals?sec("Final gecesi",finals):"")+
(briefs?`<div class="gz-briefs">${briefs}</div>`:"")+
sec("Ödül gecesi",aw?`<ul class="gz-aw">${aw}</ul>`:`<p>Zarflar Şampiyonlar Ligi bitince açılacak.</p>`,"gz-night"))+`</div>`);
}
