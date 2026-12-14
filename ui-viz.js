/* Görsel istatistikler: menajer lakabı, kariyer barkodu, skor matrisi (kayıt tutmaz, anlık hesaplar) */
const vizList=s=>(s?[s]:store.seasons).flatMap(x=>(x.mt||[]).map(m=>({m,x})));
function nickCard(s){
  const L=vizList(s).map(e=>e.m),n=L.length;
  if(n<3)return "";
  const o=tally(L),gf=o.gf/n,ga=o.ga/n,
    close=L.filter(m=>mres(m)=="w"&&m.gf-m.ga<=1).length,
    pk=L.filter(m=>m.pf!=null&&m.pa!=null&&m.pf>m.pa).length;
  const R=[
    [o.cs/n>=.5,"Duvar Ustası",`${n} maçın ${o.cs} tanesinde gol yemedin`],
    [gf>=2.5,"Gol Makinesi",`Maç başı ${fx(gf)} gol`],
    [pk>=2,"Penaltı Kralı",`${pk} seri penaltı zaferi`],
    [o.w>=3&&close/o.w>=.6,"Kıl Payı Ustası",`${o.w} galibiyetin ${close} tanesi en çok tek farkla`],
    [gf>=1.8&&ga>=1.8,"Açık Büfe",`Maçlarında ortalama ${fx(gf+ga)} gol`],
    [n>=5&&!o.l,"Yenilmez",`${n} maçta mağlubiyet yok`],
    [o.d/n>=.35,"Beraberlik Elçisi",`${o.d} beraberlik`]
  ].filter(r=>r[0]);
  if(!R.length)R.push([1,"Dengeli Teknik Adam",gbmT(o)]);
  return psetCard("spark","org","Menajer Lakabın",s?"Bu sezonun skorlarına göre":"Kariyer skorlarına göre",`${n} maç`,
    `<div class="vz-nick"><b>${R[0][1]}</b><small>${R[0][2]}</small></div>`+
    (R.length>1?`<div class="vz-tags">${R.slice(1,4).map(r=>`<span>${r[1]}</span>`).join("")}</div>`:""));
}
function barcodeCard(){
  const A=vizList(),L=A.slice(-60);
  if(!L.length)return "";
  const bars=L.map(({m,x})=>{
    const r=mres(m),h=r=="d"?6:Math.min(50,14+Math.abs(m.gf-m.ga)*9);
    return `<button class="vz-b ${r}" style="--h:${h}%" title="${esc(`${x.name} · ${m.on} · ${mscTxt(m)}`)}" aria-label="${esc(`${m.on} ${mscTxt(m)}`)}" onclick="this.closest('.vz-bc').nextElementSibling.textContent=this.title"></button>`}).join("");
  return psetCard("chart","emr","Kariyer Barkodu",A.length>60?"Son 60 maç":"Her çizgi bir maç",`${L.length} maç`,
    `<div class="vz-bc">${bars}</div><div class="vz-cap" aria-live="polite">Ayrıntı için bir çizgiye dokun</div>`);
}
function matrixCard(){
  const L=vizList().map(e=>e.m);
  if(!L.length)return "";
  const G=rg5(),cnt={};let mx=0;
  L.forEach(m=>{const k=Math.min(m.gf,4)+"-"+Math.min(m.ga,4);G[k]=(G[k]||0)+1;mx=Math.max(mx,G[k]);const t=m.gf+"-"+m.ga;cnt[t]=(cnt[t]||0)+1});
  const top=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0],lb=i=>i==4?"4+":i;
  let h=`<i>A\\Y</i>`+[0,1,2,3,4].map(i=>`<i>${lb(i)}</i>`).join("");
  for(let f=0;f<5;f++){h+=`<i>${lb(f)}</i>`;for(let a=0;a<5;a++){const v=G[f+"-"+a]||0,c=f>a?"43,196,138":f<a?"229,83,75":"138,146,156";
    h+=`<span style="background:rgba(${c},${v?(.22+.55*v/mx).toFixed(2):.07})">${v||""}</span>`}}
  return psetCard("radar","sky","Skor Matrisi","Satır attığın, sütun yediğin gol",`${L.length} maç`,
    `<div class="vz-mx">${h}</div><div class="vz-cap">İmza skorun: <b>${top}</b> (${cnt[top]} maç)</div>`);
}
const rg5=()=>Object.create(null);

/* Büyük harf: yabancı kulüpler İngilizce, gerisi Türkçe kuralla (LIVERPOOL ↔ BEŞİKTAŞ) */
const TRK=["Galatasaray","Fenerbahçe","Beşiktaş","Trabzonspor"];
let FRS=null,FRX=null;
function frInit(){if(FRS)return;const L=T.map(t=>t.n).filter(n=>!TRK.includes(n)).sort((a,b)=>b.length-a.length);FRS=new Set(L);
  FRX=new RegExp("(^|[^\\p{L}])("+L.map(n=>n.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|")+")(?!\\p{L})","gu")}
Object.defineProperty(String.prototype,"upN",{configurable:true,writable:true,value:function(){frInit();
  return this.replace(FRX,(x,p,n)=>p+n.toLocaleUpperCase("en-US")).toLocaleUpperCase("tr")}});
function frTag(root){frInit();const w=document.createTreeWalker(root,4);let t=root.nodeType==3?root:w.nextNode();
  while(t){if(FRS.has(t.nodeValue.replace("★","").trim())&&t.parentElement)t.parentElement.lang="en";t=w.nextNode()}}
if(typeof MutationObserver==="function"){new MutationObserver(M=>M.forEach(m=>m.addedNodes.forEach(frTag))).observe(document.body,{childList:true,subtree:true});frTag(document.body)}

/* Kompakt maç günlüğü */
const vzIsC=()=>{try{return localStorage.getItem("fc27_logc")=="1"}catch(e){return false}};
function vzCompact(){try{localStorage.setItem("fc27_logc",vzIsC()?"0":"1")}catch(e){elog("ui",e&&e.message)}render()}
const vzBtn=()=>`<button class="chip vz-tg" aria-pressed="${vzIsC()}" onclick="vzCompact()">${vzIsC()?"Geniş görünüm":"Kompakt görünüm"}</button>`;
const vzRow=m=>{const r=mres(m),i=ixOf(m.on);return `<div class="vz-row"><b class="vz-r ${r}">${({w:"G",d:"B",l:"M"})[r]}</b>${i!=null&&T[i]?badge(i,20):""}<span>${esc(m.on)}</span><b>${esc(mscTxt(m))}</b></div>`};

/* Manşet, maç sonu kartı, kupa nabzı, soyunma odası */
function headline({m,x}){
  const pick=(...a)=>a[Math.max(0,(x.mt||[]).indexOf(m))%a.length];
  const me=x.my!=null&&T[x.my]?T[x.my].n:"Takımın",d=m.gf-m.ga,r=mres(m),
    hat=Object.entries(m.sc||{}).find(([k,g])=>!isKK(k)&&g>=3),pr=m.pr;
  if(hat)return `${hat[0]} sahneyi çaldı: ${hat[1]} gol!`;
  if(r=="w"&&pr&&pr[0]<=30)return `Sürpriz! ${m.on} devrildi, kazanan ${me}`;
  if(m.pf!=null&&m.pa!=null)return r=="w"?`Penaltılarda gülen taraf ${me}`:`Penaltı yıkımı: tur ${m.on} tarafında`;
  if(d>=3)return `${me} gol oldu yağdı: ${mscTxt(m)}`;
  if(d<=-3)return `Ağır gece: ${m.on} fark attı`;
  if(d==1)return pick(`${me} kıl payı kazandı`,`Tek gol yetti: ${m.on} geçildi`,`${me} zoru başardı`);
  if(r=="w")return pick(`${me} hata yapmadı`,`${me} durdurulamıyor`,`${m.on} karşısında net galibiyet`,`Üç puanlık gece: ${me} güldü`);
  if(r=="l")return `${m.on} karşısında kayıp: ${mscTxt(m)}`;
  return `${me} ile ${m.on} yenişemedi`;
}
function endCard(s,m){
  document.querySelector(".vz-end")?.remove();
  const r=mres(m),i=ixOf(m.on),el=document.createElement("button");
  el.className="vz-end "+r+(m.rd=="Final"?" fin":"")+(rm()?" still":"");el.setAttribute("aria-label","Maç sonu kartını kapat");
  el.innerHTML=`<span class="vz-card"><em>${m.rd=="Final"?"FİNAL · ":rivalry(s,i)=="Derbi"?"DERBİ · ":""}${({w:"GALİBİYET",d:"BERABERLİK",l:"MAĞLUBİYET"})[r]}</em>
    <span class="vz-sc">${s.my!=null&&T[s.my]?badge(s.my,56):""}<b>${esc(mscTxt(m))}</b>${i!=null&&T[i]?badge(i,56):""}</span>
    <strong>${esc(headline({m,x:s}))}</strong>${m.mom?`<small>★ ${esc(m.mom)}</small>`:""}<small>Kapatmak için dokun</small></span>`;
  el.onclick=()=>el.remove();document.body.appendChild(el);setTimeout(()=>el.remove(),4500);
}
function newsCard(s){
  const L=vizList(s).slice(-3).reverse();
  if(!L.length)return "";
  return psetCard("flame","org","Manşetler","Son maçlardan",null,L.map(e=>`<div class="vz-row"><span class="vz-news">${esc(headline(e))}</span><b>${esc(mscTxt(e.m))}</b></div>`).join(""));
}
function pulseCard(s){
  const L=(s.mt||[]).filter(m=>m.imp);
  if(L.length<2)return "";
  let v=0,hi=0;const Y=[0,...L.map((m,k)=>{const w=a=>Math.abs(a.imp.dch||0);if(w(m)>w(L[hi]))hi=k;return v+=+m.imp.dch||0})],
    mn=Math.min(...Y),span=Math.max(...Y)-mn||1,px=k=>(4+k*292/(Y.length-1)).toFixed(1),py=y=>(76-(y-mn)*68/span).toFixed(1),t=L[hi];
  return psetCard("chart","gold","Şampiyonluk Nabzı","Maçlarının kupa şansına toplam etkisi",`${v>0?"+":""}${v} puan`,
    `<svg viewBox="0 0 300 84" width="100%" role="img" aria-label="Kupa şansı değişim grafiği"><polyline fill="none" stroke="#f0c24b" stroke-width="2.5" stroke-linejoin="round" points="${Y.map((y,k)=>px(k)+","+py(y)).join(" ")}"/><circle cx="${px(hi+1)}" cy="${py(Y[hi+1])}" r="4.5" fill="#f0c24b"/></svg>`+
    (t.imp.dch?`<div class="vz-cap">Dönüm noktası: <b>${esc(t.on)} ${esc(mscTxt(t))}</b></div>`:""));
}
function lockerStrip(s,opp){
  if(opp==null||!T[opp])return "";
  const star=squadOf(opp).slice().sort((a,b)=>b.o-a.o)[0],
    hot=(s.pl||[]).filter(p=>(p.g||0)+(p.a||0)>0).sort((a,b)=>((b.g||0)+(b.a||0))-((a.g||0)+(a.a||0)))[0];
  let run=0,best=0;vizList().forEach(({m})=>{run=mres(m)=="w"?run+1:0;best=Math.max(best,run)});
  const rv=rivalry(s,opp);
  const rows=[rv&&["Maçın havası",rv],star&&["Rakipte dikkat",`${star.n} (${star.o})`],hot&&["Formdaki adamın",`${hot.n} · ${hot.g||0}G ${hot.a||0}A`],
    run>=2&&["Seri",run>=best?`${run} galibiyet, rekoru büyütebilirsin`:`${run} galibiyet, rekora ${best-run} maç`]].filter(Boolean);
  return rows.length?`<div class="card pglass vz-lock"><h3>Soyunma Odası</h3>${rows.map(r=>`<div class="vz-row"><span>${r[0]}</span><b>${esc(r[1])}</b></div>`).join("")}</div>`:"";
}

/* Pasaport, arma albümü, yıldız kartları */
function beaten(){const S=new Set();vizList().forEach(({m})=>{const i=ixOf(m.on);if(mres(m)=="w"&&i!=null&&T[i])S.add(i)});return S}
const vzCn=c=>CN[c]?CN[c][0]:c;
function passportCard(){
  const won=new Set([...beaten()].map(i=>T[i].c)),C=[...new Set(T.map(t=>t.c))].sort((a,b)=>won.has(b)-won.has(a)||vzCn(a).localeCompare(vzCn(b),"tr"));
  return psetCard("shield","sky","Menajer Pasaportu","Galibiyet aldığın ülkeler damgalanır",`${won.size}/${C.length}`,
    `<div class="vz-ps">${C.map(c=>`<span class="${won.has(c)?"vz-on":""}">${fl(c)}<small>${esc(vzCn(c))}</small></span>`).join("")}</div>`);
}
function albumData(){const won=beaten(),mine=new Set(store.seasons.filter(x=>x.my!=null&&(x.mt||[]).length).map(x=>x.my));return{won,mine}}
/* Armalar yalnız albüm açılınca çizilir (108 görsel boşuna yüklenmesin) */
function albumFill(d){const box=d.querySelector("div");if(!d.open||box.childElementCount)return;const{won,mine}=albumData();
  box.innerHTML=T.map((t,i)=>`<span class="${mine.has(i)?"mine":won.has(i)?"won":""}" title="${esc(t.n)}">${badge(i,34)}</span>`).join("")}
function albumCard(){
  const{won,mine}=albumData(),got=T.filter((t,i)=>won.has(i)||mine.has(i)).length;
  return psetCard("trophy","emr","Arma Albümü","Mavi çerçeve: yönettin · Renkli: yendin",`${got}/${T.length}`,
    `<details class="vz-al" ontoggle="albumFill(this)"><summary>Albümü aç</summary><div></div></details>`);
}
function starsCard(){
  const P=new Map();
  store.seasons.forEach(x=>(x.pl||[]).forEach(p=>{const k=p.n+"|"+x.my,q=P.get(k)||{n:p.n,my:x.my,g:0,a:0,mom:0};q.g+=p.g||0;q.a+=p.a||0;q.mom+=p.mom||0;P.set(k,q)}));
  const sc=p=>p.g+p.a+p.mom,L=[...P.values()].filter(p=>sc(p)>0&&p.my!=null&&T[p.my]).sort((a,b)=>sc(b)-sc(a)).slice(0,6);
  if(!L.length)return "";
  return psetCard("spark","gold","Yıldız Kartların","Gol + asist + maçın adamı: 6’da gümüş, 15’te altın",null,
    `<div class="vz-st">${L.map(p=>`<div class="${sc(p)>=15?"g":sc(p)>=6?"s":"b"}"><em>${sc(p)}</em>${badge(p.my,30)}<b>${esc(p.n)}</b><small>${p.g}G · ${p.a}A · ${p.mom}★</small></div>`).join("")}</div>`);
}
const finalLine=x=>{const f=(x.mt||[]).filter(m=>m.rd=="Final").pop();return f?`<em>Final ${esc(mscTxt(f))}</em><em>Rakip: ${esc(f.on)}</em>`:""};

/* Derbi, sezon hedefi, yeni rozetler */
const DERBY=["Galatasaray|Fenerbahçe","Galatasaray|Beşiktaş","Fenerbahçe|Beşiktaş","Boca Juniors|River Plate","Real Madrid|Barcelona","Real Madrid|Atlético Madrid","Arsenal|Tottenham","Liverpool|Everton","Liverpool|Manchester United","Manchester United|Manchester City","Inter|Milan","Roma|Lazio","Juventus|Torino","Borussia Dortmund|Schalke 04","Celtic|Rangers","Benfica|Sporting CP","Sevilla|Real Betis","Olympiacos|Panathinaikos","Al Hilal|Al Nassr","Marseille|Paris Saint-Germain","Ajax|Feyenoord"];
function rivalry(s,opp){
  const a=T[s.my]?.n,b=T[opp]?.n;if(!a||!b)return "";
  if(DERBY.includes(a+"|"+b)||DERBY.includes(b+"|"+a))return "Derbi";
  return vizList().filter(e=>e.m.on===b).length>=4?"Ezeli rakip":"";
}
function goalOf(x){
  if(x.my==null||!T[x.my]||!x.P||x.P.length<4||isLg(x.cfg))return null;
  const q=x.P.filter(i=>T[i]&&T[i].g>T[x.my].g).length/x.P.length;
  const [st,txt]=q<.12?[7,"Şampiyon ol"]:q<.3?[5,"Yarı finale kal"]:q<.6?[4,"Çeyrek finale kal"]:[1,"Gruptan çık"];
  return{st,txt,done:!!x.res&&x.res.st>=st};
}
function goalCard(s){
  const g=goalOf(s);if(!g)return "";
  const L=s.mt||[],w=L.filter(m=>mres(m)=="w").length,cs=L.filter(m=>m.ga==0).length,gf=L.reduce((a,m)=>a+m.gf,0),
    row=(n,v,ok)=>`<div class="vz-row"><span class="vz-news">${ok?"✓ ":""}${n}</span><b>${v}</b></div>`;
  return `<div class="card pglass vz-goal${g.done?" ok":""}"><h3>Sezon Hedefi</h3>${row("Ana hedef: "+g.txt,!s.res?"Sürüyor":g.done?"Başarıldı":"Tutmadı",g.done)}`+
    row("5 galibiyet al",Math.min(w,5)+"/5",w>=5)+row("3 maçta gol yeme",Math.min(cs,3)+"/3",cs>=3)+row("15 gol at",Math.min(gf,15)+"/15",gf>=15)+`</div>`;
}
function vzBadges(f,M){
  const cups=new Set(f.filter(x=>x.res.st==7).map(x=>activeCupOf(x)).filter(c=>["ucl","uel","uecl"].includes(c))).size,
    lands=new Set(f.filter(x=>T[x.my]).map(x=>T[x.my].c)).size,met=f.filter(x=>goalOf(x)?.done).length,
    giant=M.filter(m=>mres(m)=="w"&&m.pr&&m.pr[0]<=25).length;
  const B=(id,ic,name,desc,cur,goal)=>({id,ic,name,desc,cur:Math.min(cur,goal),goal,done:cur>=goal});
  return[B("vz_eu","🌍","Avrupa Fatihi","Üç Avrupa kupasını da kazan.",cups,3),B("vz_land","🧳","Dünya Turu","5 farklı ülkeden takımla sezon tamamla.",lands,5),
    B("vz_goal","📋","Yönetimin Gözdesi","3 sezonda ana hedefi tuttur.",met,3),B("vz_giant","🗡️","Dev Avcısı","Galibiyet ihtimalin %25 veya altındayken 3 maç kazan.",giant,3)];
}

/* ===== v30.17 · Sekme tepesi (tek büyük sayı/not) ve Koleksiyon sekmesi ===== */
/* tone: "win" yeşil, "loss" kırmızı, "gold" yalnız kupa/ödül, boş = nötr */
function heroCard(val,lbl,sub,tone){
  return `<div class="card pglass vz-hero${tone?" "+tone:""}" role="group" aria-label="${esc(lbl)}"><b class="vz-hv">${val}</b><div class="vz-ht"><b>${esc(lbl)}</b>${sub?`<small>${esc(sub)}</small>`:""}</div></div>`;
}
function collectionView(){
  const A=achList(),done=A.filter(a=>a.done).length;
  return psetCard("trophy","gold","Rozetler","Kariyer başarımları",`${done}/${A.length}`,achCard())+
    foldCard("f.k.pas",passportCard(),0)+foldCard("f.k.alb",albumCard(),0)+foldCard("f.k.str",starsCard(),0);
}

/* ===== v30.17 · Yeni istatistikler (kayıt tutmaz, mevcut maç ve oyuncu verisinden anlık hesaplanır) ===== */
/* "%80’inden" gibi çıkma (-den) eki; sayının okunuşuna göre */
function trPctAbl(n){
  const v=Math.max(0,Math.min(100,Math.round(+n||0)));
  const D={1:"’inden",2:"’sinden",3:"’ünden",4:"’ünden",5:"’inden",6:"’sından",7:"’sinden",8:"’inden",9:"’undan"};
  const Tn={0:"’ından",10:"’undan",20:"’sinden",30:"’undan",40:"’ından",50:"’sinden",60:"’ından",70:"’inden",80:"’inden",90:"’ından",100:"’ünden"};
  return "%"+v+(v%10?D[v%10]:Tn[v]);
}
/* Sezon başına maç ortalamaları; 3 maçtan azı karneye girmez */
const krRates=x=>{const L=(x&&x.mt)||[],o=tally(L),n=o.n;return n>=3?{x,n,gf:o.gf/n,ga:o.ga/n,wr:o.w/n,cs:o.cs/n}:null};
const krGrade=p=>p>=90?"A+":p>=80?"A":p>=70?"B+":p>=60?"B":p>=50?"C+":p>=40?"C":p>=30?"D+":p>=20?"D":"F";
const KR_M=[["gf","Gol","Golün",1,v=>fx(v)+" gol/maç"],["ga","Savunma","Savunman",-1,v=>fx(v)+" yenen/maç"],["wr","Galibiyet","Galibiyet oranın",1,v=>"%"+Math.round(v*100)],["cs","Temiz kasa","Temiz kasan",1,v=>"%"+Math.round(v*100)]];
/* Yüzdelik: geçmiş sezonların kaçından iyi (eşitlik yarım sayılır) */
function krPct(cur,past,k,dir){let b=0;past.forEach(p=>{const d=(cur[k]-p[k])*dir;if(d>1e-9)b+=1;else if(Math.abs(d)<=1e-9)b+=.5});return Math.round(b/past.length*100)}
const KR_MIN=6;
function careerReport(){
  const R=store.seasons.map(krRates).filter(Boolean);
  if(R.length<3)return null;
  const cur=R.find(r=>r.x.id==store.cur)||R[R.length-1],others=R.filter(r=>r!==cur),lgC=isLg(cur.x.cfg);
  /* Önce aynı türdeki (kupa/lig) sezonlarla kıyas; yetmezse karışık */
  let past=others.filter(r=>isLg(r.x.cfg)==lgC),mixed=false;
  if(past.length<2){past=others;mixed=true}
  if(past.length<2)return null;
  const rows=KR_M.map(([k,lbl,lb2,dir,fm])=>({k,lbl,lb2,v:cur[k],fm,avg:past.reduce((a,r)=>a+r[k],0)/past.length,p:krPct(cur,past,k,dir)}));
  const mean=Math.round(rows.reduce((a,r)=>a+r.p,0)/rows.length);
  const scope=mixed?`${past.length} sezonla (kupa ve lig karışık)`:`${past.length} ${lgC?"lig":"kupa"} sezonuyla`;
  return{cur,past,rows,mean,grade:krGrade(mean),prelim:cur.n<KR_MIN,mixed,scope};
}
const krTxt=(r)=>r.p<=0?`${r.lb2} sezonlarının hiçbirinden iyi değil`:r.p>=100?`${r.lb2} tüm sezonlarından iyi`:`${r.lb2} sezonlarının ${trPctAbl(r.p)} iyi`;
const krPrelimTxt=d=>`Yalnızca ${d.cur.n} maç var; not en az ${KR_MIN} maçta kesinleşir.`;
function careerReportHero(){
  const d=careerReport();if(!d)return "";
  return d.prelim?heroCard(d.grade,"Ön not",`${d.cur.x.name}: ${krPrelimTxt(d)}`,"prelim")
    :heroCard(d.grade,"Kariyer notu",`${d.cur.x.name}, ${d.scope} kıyaslandı · ortalama %${d.mean}`);
}
function careerReportCard(){
  const d=careerReport();if(!d)return "";
  const rows=d.rows.map(r=>`<div class="vz-kr"><div class="vz-krh"><b>${r.lbl}</b><span>${r.fm(r.v)} <i>geçmiş ort. ${r.fm(r.avg)}</i></span></div>`+
    `<div class="vz-krb" role="img" aria-label="${esc(krTxt(r))}"><i style="width:${Math.max(3,r.p)}%"></i></div><small>${esc(krTxt(r))}</small></div>`).join("");
  return psetCard("chart","sky","Kariyer Karnesi",`${esc(d.cur.x.name)} · ${d.scope} kıyas`,d.prelim?"Ön not":`${d.past.length} sezon`,rows+
    (d.prelim?`<div class="note" style="margin:8px 0 0"><b>${krPrelimTxt(d)}</b></div>`:"")+
    `<div class="vz-cap">Not, dört kıyasın ortalamasıdır (%${d.mean}). Çizgi sezonlarının yarısını gösterir.</div>`);
}

/* Hücum–Savunma Haritası: her sezon bir nokta, sağ üst = çok at, az ye */
function atkDefMapCard(){
  const R=store.seasons.map(krRates).filter(Boolean);
  if(R.length<2)return "";
  const L=36,Rt=292,Tp=10,B=190,W=300,H=222,nice=v=>Math.max(2,Math.ceil(v*2)/2);
  const mx=nice(Math.max(...R.map(r=>r.gf))),my=nice(Math.max(...R.map(r=>r.ga)));
  const px=v=>L+v/mx*(Rt-L),py=v=>Tp+v/my*(B-Tp);
  const tk=(m)=>{const st=m>3?1:.5,a=[];for(let t=0;t<=m+1e-9;t+=st)a.push(+t.toFixed(1));return a};
  const grid=tk(mx).map(t=>`<line x1="${px(t).toFixed(1)}" x2="${px(t).toFixed(1)}" y1="${Tp}" y2="${B}" style="stroke:var(--bd)" stroke-dasharray="${t?"3 3":""}"/><text x="${px(t).toFixed(1)}" y="${B+11}" font-size="9" text-anchor="middle" style="fill:var(--mut)">${fx(t).replace(",0","")}</text>`).join("")+
    tk(my).map(t=>`<line x1="${L}" x2="${Rt}" y1="${py(t).toFixed(1)}" y2="${py(t).toFixed(1)}" style="stroke:var(--bd)" stroke-dasharray="${t?"3 3":""}"/><text x="${L-5}" y="${(py(t)+3).toFixed(1)}" font-size="9" text-anchor="end" style="fill:var(--mut)">${fx(t).replace(",0","")}</text>`).join("");
  const champs=R.filter(r=>r.x.res&&r.x.res.st==7);
  let zone="";
  if(champs.length){
    const padX=.28*mx/4+.12,padY=.28*my/4+.12;
    const x0=Math.max(0,Math.min(...champs.map(r=>r.gf))-padX),x1=Math.min(mx,Math.max(...champs.map(r=>r.gf))+padX),
      y0=Math.max(0,Math.min(...champs.map(r=>r.ga))-padY),y1=Math.min(my,Math.max(...champs.map(r=>r.ga))+padY);
    zone=`<rect class="vz-zone" x="${px(x0).toFixed(1)}" y="${py(y0).toFixed(1)}" width="${(px(x1)-px(x0)).toFixed(1)}" height="${(py(y1)-py(y0)).toFixed(1)}" rx="12"/>`+
      `<text x="${px(x0).toFixed(1)}" y="${Math.max(8,py(y0)-3).toFixed(1)}" font-size="9" font-weight="700" class="vz-zl">${champs.length>1?"Şampiyonluk bölgen":"Şampiyonluk noktan"}</text>`;
  }
  const seen={};
  const dots=R.map(r=>{
    const ch=r.x.res&&r.x.res.st==7,key=r.gf.toFixed(2)+"|"+r.ga.toFixed(2),c=seen[key]=(seen[key]||0)+1,off=(c-1)*6;
    const cx=px(r.gf)+off,cy=py(r.ga)+(c%2?0:off/2),nm=r.x.name,sh=nm.replace("Sezon ","S");
    const tx=`${nm} · ${fx(r.gf)} attı · ${fx(r.ga)} yedi (maç başı)${ch?" · Şampiyon":""}`;
    return `<g class="vz-dot${ch?" ch":""}${r.x.id==store.cur?" now":""}" tabindex="0" role="button" aria-label="${esc(tx)}" data-cap="${esc(tx)}">`+
      `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${ch?6.5:5}"/>`+
      (ch||R.length<=12?(cx>Rt-26?`<text x="${(cx-8).toFixed(1)}" y="${(cy+3).toFixed(1)}" font-size="8.5" text-anchor="end">${esc(sh)}</text>`:`<text x="${(cx+8).toFixed(1)}" y="${(cy+3).toFixed(1)}" font-size="8.5">${esc(sh)}</text>`):"")+`</g>`;
  }).join("");
  const info=champs.length?`Şampiyon olduğun ${champs.length} sezonda maç başı ortalama <b>${fx(champs.reduce((a,r)=>a+r.gf,0)/champs.length)}</b> gol attın, <b>${fx(champs.reduce((a,r)=>a+r.ga,0)/champs.length)}</b> yedin.`:"Henüz şampiyonluk yok; bölgen ilk kupanla belirir.";
  return psetCard("compass","sky","Hücum–Savunma Haritası","Her nokta bir sezon · sağ üst en güçlü",`${R.length} sezon`,
    `<div class="vz-adm"><svg viewBox="0 0 ${W} ${H}" width="100%" role="group" aria-label="Sezonların maç başı attığı ve yediği gol haritası">${grid}${zone}`+
    `<text x="${((L+Rt)/2).toFixed(0)}" y="${H-3}" font-size="9.5" text-anchor="middle" style="fill:var(--mut)">Maç başı attığın gol →</text>`+
    `<text transform="rotate(-90 9 ${((Tp+B)/2).toFixed(0)})" x="9" y="${((Tp+B)/2).toFixed(0)}" font-size="9.5" text-anchor="middle" style="fill:var(--mut)">Maç başı yediğin gol (az = üstte)</text>${dots}</svg>`+
    `<div class="vz-cap" aria-live="polite">Ayrıntı için bir noktaya dokun</div></div><div class="note" style="margin:8px 0 0">${info}</div>`);
}

/* Rakip Gücü Dağılımı: her maç bir nokta, rakibin GEN gücüne karşı gol farkı */
const OPT_TIERS=[["<75 GEN",-1e9,74.5],["75–79 GEN",74.5,79.5],["80–84 GEN",79.5,84.5],["85+ GEN",84.5,1e9]];
function oppPowerData(A){
  return(A||[]).map(e=>{const m=e.m||e,x=e.x||cur();const oi=m.opp!=null&&T[m.opp]?m.opp:ixOf(m.on);
    if(oi==null||!T[oi])return null;
    return{m,x,g:RT(x,oi).g,d:Math.max(-4,Math.min(4,m.gf-m.ga)),r:mres(m)}}).filter(Boolean);
}
const OPT_MAX=240;
function oppPowerCard(A){
  let P=oppPowerData(A);
  if(P.length<4)return "";
  const capped=P.length>OPT_MAX;if(capped)P=P.slice(-OPT_MAX);
  const L=34,Rt=292,Tp=10,B=176,W=300,H=206;
  let lo=Math.floor(Math.min(...P.map(p=>p.g)))-1,hi=Math.ceil(Math.max(...P.map(p=>p.g)))+1;
  if(hi-lo<6){const c=Math.round((hi+lo)/2);lo=c-3;hi=c+3}
  const px=g=>L+(g-lo)/(hi-lo)*(Rt-L),py=d=>Tp+(4-d)/8*(B-Tp);
  /* Seviye bantları ve en çok tökezlenen bant */
  const bands=OPT_TIERS.map(([lbl,a,b])=>{const ms=P.filter(p=>p.g>a&&p.g<b);if(!ms.length)return null;
    const o=tally(ms.map(p=>p.m)),gd=(o.gf-o.ga)/o.n;return{lbl,a,b,o,gd}}).filter(Boolean);
  const bad=bands.filter(b=>b.o.n>=2&&b.gd<0).sort((a,b)=>a.gd-b.gd||a.o.w/a.o.n-b.o.w/b.o.n)[0];
  const bx=(a,b)=>[px(Math.max(lo,a)),px(Math.min(hi,b))];
  let shade="";
  if(bad){const[x0,x1]=bx(bad.a,bad.b);shade=`<rect class="vz-bad" x="${x0.toFixed(1)}" y="${Tp}" width="${Math.max(2,x1-x0).toFixed(1)}" height="${B-Tp}"/>`}
  const edges=[74.5,79.5,84.5].filter(e=>e>lo&&e<hi).map(e=>`<line x1="${px(e).toFixed(1)}" x2="${px(e).toFixed(1)}" y1="${Tp}" y2="${B}" style="stroke:var(--bd)" stroke-dasharray="3 3"/>`).join("");
  const hl=[-4,-2,0,2,4].map(d=>`<line x1="${L}" x2="${Rt}" y1="${py(d).toFixed(1)}" y2="${py(d).toFixed(1)}" style="stroke:var(--bd)" ${d?'stroke-dasharray="3 3"':'class="vz-zero"'}/><text x="${L-5}" y="${(py(d)+3).toFixed(1)}" font-size="9" text-anchor="end" style="fill:var(--mut)">${d>0?"+"+d:d}</text>`).join("");
  const xt=[];for(let g=Math.ceil(lo);g<=hi;g++)if(g%5===0)xt.push(g);
  const xl=xt.map(g=>`<text x="${px(g).toFixed(1)}" y="${B+11}" font-size="9" text-anchor="middle" style="fill:var(--mut)">${g}</text>`).join("");
  const seen={};
  const dots=P.map(p=>{
    const key=p.g+"|"+p.d,c=seen[key]=(seen[key]||0)+1,off=Math.ceil((c-1)/2)*7*((c%2)?1:-1)*(c>1?1:0);
    const tx=`${p.m.on} (${p.g} GEN) · ${mscTxt(p.m)} · ${p.x.name}`;
    return `<circle class="vz-pd ${p.r}" cx="${(px(p.g)+off).toFixed(1)}" cy="${py(p.d).toFixed(1)}" r="4.6" data-cap="${esc(tx)}"/>`;
  }).join("");
  const info=bad?`En çok <b>${bad.lbl}</b> seviyesinde tökezledin: ${gbmT(bad.o)}, maç başı ${bad.gd>0?"+":""}${fx(bad.gd)} gol farkı.`:
    "Hiçbir rakip seviyesinde ortalama gol farkın negatif değil.";
  return psetCard("radar","sky","Rakip Gücü Dağılımı",capped?`Son ${OPT_MAX} maç · rakibin GEN gücüne karşı gol farkı`:"Her nokta bir maç · rakibin GEN gücüne karşı gol farkı",capped?`son ${OPT_MAX}`:`${P.length} maç`,
    `<div class="vz-opm"><svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Rakip gücüne göre gol farkı dağılımı. Ayrıntı için aşağıdaki özet cümleyi okuyun.">${shade}${hl}${edges}${xl}`+
    `<text x="${((L+Rt)/2).toFixed(0)}" y="${H-3}" font-size="9.5" text-anchor="middle" style="fill:var(--mut)">Rakibin GEN gücü →</text>`+
    `<text transform="rotate(-90 9 ${((Tp+B)/2).toFixed(0)})" x="9" y="${((Tp+B)/2).toFixed(0)}" font-size="9.5" text-anchor="middle" style="fill:var(--mut)">Gol farkı (yukarı = galibiyet)</text>${dots}</svg>`+
    `<div class="vz-cap" aria-live="polite">Ayrıntı için bir noktaya dokun</div></div>`+
    `<div class="vz-lg"><span><i class="w"></i>Galibiyet</span><span><i class="d"></i>Beraberlik</span><span><i class="l"></i>Mağlubiyet</span>${bad?`<span><i class="z"></i>Tökezleme seviyesi</span>`:""}</div>`+
    `<div class="note" style="margin:8px 0 0">${info}</div>`);
}

/* Gol Yükü: gollerin oyunculara dağılımı, tek renkli şerit */
function goalLoadCard(list){
  const S=(list||[]).filter(Boolean),P=new Map();
  S.forEach(x=>(x.pl||[]).forEach(p=>{if(!(p.g>0))return;const k=nz(p.n)+"@"+(x.my==null?"":x.my),q=P.get(k)||{n:p.n,g:0};q.g+=p.g;P.set(k,q)}));
  const Lst=[...P.values()].sort((a,b)=>b.g-a.g||a.n.localeCompare(b.n,"tr")),tot=Lst.reduce((a,p)=>a+p.g,0);
  if(!Lst.length||tot<4)return "";
  const OP=[1,.76,.58,.44,.33,.24],top=Lst.slice(0,6),rest=Lst.slice(6).reduce((a,p)=>a+p.g,0);
  const seg=top.map((p,i)=>`<i style="flex:${p.g};opacity:${OP[i]}" title="${esc(p.n)} · ${p.g} gol"></i>`).join("")+(rest?`<i style="flex:${rest};opacity:.14" title="Diğerleri · ${rest} gol"></i>`:"");
  const sh=g=>Math.round(g/tot*100),s1=sh(Lst[0].g),s2=sh(Lst[0].g+(Lst[1]?Lst[1].g:0));
  const rows=Lst.slice(0,5).map((p,i)=>`<button class="vz-glr" data-a="pinfo" data-n="${esc(p.n)}" aria-label="${esc(p.n)} profilini aç"><i style="opacity:${OP[i]}"></i><b>${esc(p.n)}</b><span>${p.g} gol</span><em>%${sh(p.g)}</em></button>`).join("");
  let msg;
  if(Lst.length>=1&&Lst[0].g/tot>=.5)msg=`Gollerin %${s1}${trPctSuf(s1)} tek oyuncudan: <b>${esc(Lst[0].n)}</b>. Gol yükünü kadroya yaymak riski azaltır.`;
  else if(Lst.length>=2&&(Lst[0].g+Lst[1].g)/tot>=.75)msg=`Gollerin %${s2}${trPctSuf(s2)} iki oyuncudan: <b>${esc(Lst[0].n)}</b> ve <b>${esc(Lst[1].n)}</b>.`;
  else msg=`Gol yükü dengeli: en çok gol atan oyuncunun payı %${s1}.`;
  const warn=Lst[0].g/tot>=.5;
  return psetCard("boot","sky","Gol Yükü","Gollerin oyunculara dağılımı",`${tot} gol`,
    `<div class="vz-gl" role="img" aria-label="Gol dağılımı şeridi">${seg}</div>${rows}`+
    `<div class="note vz-glw${warn?" warn":""}" style="margin:8px 0 0">${warn?"<span aria-hidden=\"true\">⚠ </span>":""}${msg}</div>`);
}

/* Veri bekleyen kartlar: tek ince satır, sayfanın en altında */
const thinRow=(ic,t,m)=>`<div class="vz-thin"><span class="aci" aria-hidden="true">${UICO[ic]||""}</span><b>${t}</b><small>${m}</small></div>`;
const thinGroup=rows=>{const r=rows.filter(Boolean);return r.length?`<div class="vz-thins" role="note">${r.join("")}</div>`:""};

/* Geçmiş sekmelerinin tepesi: tek büyük sayı veya not */
function histHero(ht){
  const A=allM(),ML=A.map(e=>e.m);
  if(ht=="o"){
    const h=careerReportHero();if(h)return h;
    if(!ML.length)return "";const o=tally(ML);return heroCard(String(o.n),"Kariyer maçı",gbmT(o));
  }
  if(ht=="r"){
    let b=null;A.forEach(e=>{const d=e.m.gf-e.m.ga;if(d>0&&(!b||d>b.d||(d==b.d&&e.m.gf>b.m.gf)))b={d,m:e.m,x:e.x}});
    return b?heroCard(`${b.m.gf}–${b.m.ga}`,"En büyük galibiyetin",`${b.m.on} · ${b.x.name}`,"win"):"";
  }
  if(ht=="k"){const L=achList(),n=L.filter(a=>a.done).length;
    return heroCard(`${n}/${L.length}`,"Rozet kazandın",L.length&&n==L.length?"Koleksiyon tamam":"Pasaport, albüm ve yıldız kartların aşağıda","gold")}
  if(ht=="e"){const u=universeData("all","pts");
    return u&&u.finCnt?heroCard(String(u.finCnt),"Evren sezonu",`${u.myCh} kupa sende, ${u.aiCh} kupa yapay zekâda`):""}
  if(ht=="s"){const n=store.seasons.length,ch=store.seasons.filter(x=>x.res&&x.res.st==7).length;
    return n?heroCard(String(n),"Sezon",ch?`${ch} şampiyonluk`:"Henüz şampiyonluk yok"):""}
  if(ht=="p"){const L=oppData();return L.length?heroCard(String(L.length),"Farklı rakip",`${L.reduce((a,o)=>a+o.m.length,0)} maçta karşılaştın`):""}
  if(ht=="m"){if(!ML.length)return "";const o=tally(ML);return heroCard("%"+Math.round(o.w/o.n*100),"Galibiyet oranın",`${o.n} maçta ${gbmT(o)}`,"win")}
  return "";
}
/* İstatistik sekmesinin tepesi */
function statHero(sub,s){
  const L=(s&&s.mt)||[];
  if(sub=="m"){if(!L.length)return "";const o=tally(L);return heroCard("%"+Math.round(o.w/o.n*100),"Galibiyet oranın",`${o.n} maçta ${gbmT(o)}`,"win")}
  if(sub=="a"){
    const d=careerReport();
    if(d&&d.cur.x.id==s.id)return d.prelim?heroCard(d.grade,"Ön not",krPrelimTxt(d),"prelim"):heroCard(d.grade,"Sezon notu",`${d.scope} kıyaslandı`);
    if(!L.length)return "";const o=tally(L),ad=o.gf-o.ga;
    return heroCard((ad>0?"+":ad<0?"−":"")+Math.abs(ad),"Gol farkı",`${o.gf} attın, ${o.ga} yedin`,ad>0?"win":ad<0?"loss":"");
  }
  if(sub=="w"){const aw=typeof seasonAwards=="function"?seasonAwards(s):null;
    return aw&&aw.mvp?heroCard(String(aw.mvp.g+aw.mvp.a),"MVP katkısı (gol + asist)",aw.mvp.n,"gold"):""}
  return "";
}

/* Grafik noktaları: tek dinleyici (her noktaya ayrı onclick yazılmaz) */
if(typeof document!=="undefined"&&document.addEventListener){
  const vzCap=e=>{const d=e.target&&e.target.closest?e.target.closest("[data-cap]"):null;if(!d)return false;
    const h=d.closest(".vz-adm,.vz-opm"),c=h&&h.querySelector(".vz-cap");if(c)c.textContent=d.getAttribute("data-cap");return !!c};
  document.addEventListener("click",vzCap);
  document.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target&&e.target.closest&&e.target.closest(".vz-dot")&&vzCap(e))e.preventDefault()});
}

/* ===== v30.20 · Katlanabilir bölümler =====
   Kapalıyken yalnızca başlık satırı çizilir (DOM küçülür). Durum st.hm[id] içinde tutulur; def=1 varsayılan açık. */
const _FD={};
function foldOpen(id,def){const v=st.hm&&st.hm[id];return v===undefined?!!def:!!v}
/* dv="1": varsayılan açık bölüm; durum hiç dokunulmadıysa varsayılandan tersine döner */
function foldToggle(id,dv){st.hm=st.hm||nob();st.hm[id]=!foldOpen(id,dv==="1")}
function foldAll(pre,open){st.hm=st.hm||nob();Object.keys(_FD).filter(k=>k.startsWith("f."+pre+".")).forEach(k=>{st.hm[k]=!!open})}
function foldHtml(id,ic,tone,ttl,sub,pill,body,def){
  _FD[id]=def?1:0;
  const op=foldOpen(id,def),icon=ic&&ic.charAt(0)==="<"?ic:(UICO[ic]||"");
  return `<div class="pfold cf ${tone}${op?" open":""}"><button class="acbtn${op?" open":""}" data-a="hm" data-k="${id}" data-v="${def?1:0}" aria-expanded="${op}"><span class="aci">${icon}</span><span class="act"><b>${ttl}</b>${sub?`<small>${sub}</small>`:""}</span><span class="acr">${pill?`<span class="xfpill ${tone}">${pill}</span>`:""}<span class="acc" aria-hidden="true">${UICO.chev}</span></span></button>${op?`<div class="acbody">${body}</div>`:""}</div>`;
}
/* Hazır kart HTML'ini (psetCard ya da <h3> başlıklı kart) katlanır hâle getirir; tanınmazsa olduğu gibi bırakır */
function foldCard(id,html,def,ic,tone){
  if(!html)return "";
  let m=/^<div class="card pglass pset (\w+)"><div class="pset-h"><span class="aci">([\s\S]*?)<\/span><div class="pset-t"><b>([\s\S]*?)<\/b>(?:<small>([\s\S]*?)<\/small>)?<\/div>(?:<span class="xfpill \w+">([\s\S]*?)<\/span>)?<\/div>([\s\S]*)<\/div>$/.exec(html);
  if(m&&!/<div class="card pglass/.test(m[6]))return foldHtml(id,m[2],m[1],m[3],m[4],m[5],m[6],def);
  m=/^<div class="card pglass \w+"><h3>([^<]*)(?:<small>([\s\S]*?)<\/small>)?<\/h3>([\s\S]*)<\/div>$/.exec(html);
  if(m&&!/<div class="card pglass/.test(m[3]))return foldHtml(id,ic||"list",tone||"sky",m[1],m[2],"",m[3],def);
  return html;
}
/* Sayfadaki tüm katlanabilir bölümleri aç/kapat (pre: sekme öneki) */
const foldBar=pre=>`<div class="vz-fb" role="group" aria-label="Bölümleri aç veya kapat"><button class="chip" data-a="hmall" data-k="${pre}" data-v="1">Tümünü aç</button><button class="chip" data-a="hmall" data-k="${pre}" data-v="0">Tümünü kapat</button></div>`;
const foldBarIf=(pre,html)=>/class="pfold cf /.test(html)?foldBar(pre):"";
