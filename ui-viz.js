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
  const sig=top.split("-").map(v=>Math.min(+v,4)).join("-"),o=tally(L);
  let h=`<i class="mx-co" aria-hidden="true">A\\Y</i>`+[0,1,2,3,4].map(i=>`<i>${lb(i)}</i>`).join("");
  for(let f=0;f<5;f++){h+=`<i>${lb(f)}</i>`;for(let a=0;a<5;a++){const k=f+"-"+a,v=G[k]||0,c=f>a?"w":f<a?"l":"d";
    /* karekök ölçek: tek baskın skor diğer hücreleri söndürmesin */
    h+=`<span class="${c}${v?"":" e"}${k===sig?" sig":""}" style="--a:${v?Math.round(22+68*Math.sqrt(v/mx)):0}%">${v||""}</span>`}}
  const res=[["w","Galibiyet",o.w],["d","Beraberlik",o.d],["l","Mağlubiyet",o.l]];
  return psetCard("radar","sky lux lx-mx","Skor Matrisi","Satır attığın, sütun yediğin gol",`${L.length} maç`,
    `<div class="vz-mx">${h}</div><div class="lx-bar" aria-hidden="true">${res.map(r=>r[2]?`<i class="${r[0]}" style="flex:${r[2]}"></i>`:"").join("")}</div>`+
    `<div class="lx-trio">${res.map(r=>`<div class="${r[0]}"><b>${r[2]}</b><small>${r[1]} · %${Math.round(r[2]/o.n*100)}</small></div>`).join("")}</div>`+
    `<div class="lx-sig"><small>İmza skorun</small><b>${top}</b><span>${cnt[top]} maç</span></div>`);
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
  if(d>=3)return pick(`${me} gol oldu yağdı: ${mscTxt(m)}`,`${me} şov yaptı: ${mscTxt(m)}`,`${m.on} karşısında gol şöleni`,`Farklı tarife: ${me} rahat kazandı`);
  if(d<=-3)return pick(`Ağır gece: ${m.on} fark attı`,`${me} dağıldı: ${mscTxt(m)}`,`${m.on} affetmedi`);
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
  const rows=[rv&&["flame","Maçın havası",rv],star&&["radar","Rakipte dikkat",`${star.n} (${star.o})`],hot&&["bolt","Formdaki adamın",`${hot.n} · ${hot.g||0}G ${hot.a||0}A`],
    run>=2&&["up","Seri",run>=best?`${run} galibiyet, rekoru büyütebilirsin`:`${run} galibiyet, rekora ${best-run} maç`]].filter(Boolean);
  return rows.length?`<div class="card pglass vz-sec vz-lock"><div class="pset-h"><span class="aci">${UICO.duo}</span><div class="pset-t"><b>Soyunma Odası</b></div></div>`+
    `<div class="vzl-g">${rows.map(r=>`<div class="vzl-i k-${r[0]}"><span class="vzl-ic">${UICO[r[0]]}</span><small>${r[1]}</small><b>${esc(r[2])}</b></div>`).join("")}</div></div>`:"";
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
/* En çok yönetilen ülkeler: albümle aynı ölçüt (en az bir maçı olan sezon) */
function managedCountries(){
  const C=new Map();
  store.seasons.forEach(x=>{if(x.my==null||!T[x.my]||!(x.mt||[]).length)return;const c=T[x.my].c,q=C.get(c)||{c,n:0,teams:new Set()};q.n++;q.teams.add(x.my);C.set(c,q)});
  return [...C.values()].sort((a,b)=>b.n-a.n||b.teams.size-a.teams.size||vzCn(a.c).localeCompare(vzCn(b.c),"tr"));
}
const MC_TOP=5;
function countryRankCard(){
  const L=managedCountries();if(!L.length)return "";
  const row=(q,i)=>`<li><em>${i+1}</em>${fl(q.c)}<b>${esc(vzCn(q.c))}</b><small>${q.teams.size} takım</small><span>${q.n} sezon</span><i><u style="width:${Math.round(q.n/L[0].n*100)}%"></u></i></li>`;
  const rest=L.slice(MC_TOP);
  return psetCard("shield","emr","Yönettiğin Ülkeler","Sezon sayısına göre sıralı",`${L.length} ülke`,
    `<ol class="vz-mc">${L.slice(0,MC_TOP).map(row).join("")}</ol>`+
    (rest.length?`<details class="vz-al"><summary>+${rest.length} ülke daha</summary><ol class="vz-mc">${rest.map((q,i)=>row(q,i+MC_TOP)).join("")}</ol></details>`:""));
}
const STAR_TIERS=[["g","Altın",10,"10+"],["s","Gümüş",6,"6–9"],["b","Bronz",3,"3–5"]],STAR_TOP=9;
function starData(){
  const out=[];
  store.seasons.forEach(x=>{if(x.my==null||!T[x.my])return;const P=new Map();
    (x.pl||[]).forEach(p=>{const q=P.get(p.n)||{n:p.n,my:x.my,season:x.name,g:0,a:0,mom:0};q.g+=p.g||0;q.a+=p.a||0;q.mom+=p.mom||0;P.set(p.n,q)});
    P.forEach(q=>{q.sc=q.g+q.a+q.mom;if(q.sc>=3)out.push(q)})});
  return out.sort((a,b)=>b.sc-a.sc||b.g-a.g);
}
function starsCard(){
  const L=starData();
  if(!L.length)return "";
  const G={g:[],s:[],b:[]};L.forEach(p=>G[p.sc>=10?"g":p.sc>=6?"s":"b"].push(p));
  const first=STAR_TIERS.find(t=>G[t[0]].length)[0];
  const tile=(p,k)=>`<div class="${k}"><em>${p.sc}</em>${badge(p.my,30)}<b>${esc(p.n)}</b><small>${p.g}G · ${p.a}A · ${p.mom}★</small><span>${esc(p.season)}</span></div>`;
  const pane=([k])=>{const A=G[k],rest=A.slice(STAR_TOP);
    return `<div class="vz-sp ${k}">${A.length?`<div class="vz-st">${A.slice(0,STAR_TOP).map(p=>tile(p,k)).join("")}</div>`+
      (rest.length?`<details class="vz-al"><summary>+${rest.length} kart daha</summary><div class="vz-st">${rest.map(p=>tile(p,k)).join("")}</div></details>`:""):`<div class="vz-cap">Bu seviyede henüz kartın yok.</div>`}</div>`};
  return psetCard("spark","gold","Yıldız Kartların","Bir oyuncunun tek sezondaki katkısı",`${L.length} kart`,
    `<div class="vz-how">Puan = gol + asist + maçın adamı (★). Her kart tek bir sezona aittir.</div>`+
    `<div class="vz-tiers">`+STAR_TIERS.map(([k])=>`<input type="radio" name="vzt" id="vzt-${k}"${k===first?" checked":""}>`).join("")+
    `<div class="vz-tl">`+STAR_TIERS.map(([k,l,,r])=>`<label for="vzt-${k}" class="${k}"><b>${l} · ${G[k].length}</b><small>${r} puan</small></label>`).join("")+`</div>`+
    STAR_TIERS.map(pane).join("")+`</div>`);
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
  /* sezonun güç kaydıyla: güç güncellemesi geçmiş sezonun hedefini değiştirmez */
  const my=RT(x,x.my).g,q=x.P.filter(i=>T[i]&&RT(x,i).g>my).length/x.P.length;
  const [st,txt]=q<.12?[7,"Şampiyon ol"]:q<.3?[5,"Yarı finale kal"]:q<.6?[4,"Çeyrek finale kal"]:[1,"Gruptan çık"];
  return{st,txt,done:!!x.res&&x.res.st>=st};
}
function goalCard(s){
  const g=goalOf(s);if(!g)return "";
  const L=s.mt||[],w=L.filter(m=>mres(m)==="w").length,cs=L.filter(m=>m.ga==0).length,gf=L.reduce((a,m)=>a+m.gf,0),
    st0=!s.res?["Sürüyor","go"]:g.done?["Başarıldı","ok"]:["Tutmadı","no"],
    row=(n,v,goal)=>{const c=Math.min(v,goal),ok=v>=goal;
      return `<div class="vzg-r${ok?" ok":""}"><span class="vzg-ck">${ok?UICO.check:""}</span><span class="vzg-n">${n}</span><b>${c}<small>/${goal}</small></b><i class="vzg-b"><u style="width:${Math.round(c/goal*100)}%"></u></i></div>`};
  const G=[["5 galibiyet al",w,5],["3 maçta gol yeme",cs,3],["15 gol at",gf,15]],n=G.filter(([,v,t])=>v>=t).length,open=!!(st.hm&&st.hm.goal);
  return `<div class="pfold gold vz-goal${g.done?" ok":""}${open?" open":""}"><button class="acbtn${open?" open":""}" data-a="hm" data-k="goal" aria-expanded="${open}"><span class="aci">${UICO.boot}</span><span class="act"><b>Ana hedef · ${n}/3 hedef tamam</b></span><span class="acr"><span class="acc" aria-hidden="true">${UICO.chev}</span></span></button>`+
    (open?`<div class="acbody"><div class="vzg-main"><div><small>Ana hedef</small><b>${g.txt}</b></div><em class="vzs-pill ${st0[1]}">${st0[0]}</em><span class="vzg-tr">${UICO.trophy}</span></div><div class="vzg-list">${G.map(x=>row(...x)).join("")}</div></div>`:"")+`</div>`;
}
/* Rozet madalyaları: tek çizgi stili; glif 24×24 alanda çizilir, madalyanın içine yerleşir */
const ACH_GL={
  c1:'<path d="M5 21V4M5 4h13l-3 4.5 3 4.5H5"/>',
  c_cup:'<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v4M8 21h8M9.5 18h5"/>',
  c_lg:'<path d="M4 6h10M4 12h8M4 18h6M16 16l2 2 4-5"/>',
  c3:'<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>',
  gr:'<path d="M12 20V5M6 11l6-6 6 6M5 21h14"/>',
  fn:'<path d="M3 5h5v5H3M3 14h5v5H3M8 7.5h4v9H8M12 12h9"/>',
  f2:'<path d="M17 3l4 4-4 4M21 7H8a5 5 0 0 0-5 5M7 21l-4-4 4-4M3 17h13a5 5 0 0 0 5-5"/>',
  wk:'<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.700 19.400l1.200-6L3.400 9.300l6-.700z"/>',
  un:'<path d="M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6zM8.500 12l2.500 2.500 4.500-5"/>',
  st5:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  cs5:'<path d="M3 20V5h18v15M8 5v15M16 5v15M3 10h18M3 15h18"/>',
  ht:'<circle cx="12" cy="6" r="3.500"/><circle cx="6.500" cy="16" r="3.500"/><circle cx="17.500" cy="16" r="3.500"/>',
  bg:'<path d="M4 20V14M10 20V10M16 20V4M2 20h20"/>',
  pk2:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  cl10:'<path d="M12 2v5M12 17v5M2 12h5M17 12h5M5.500 5.500l3 3M15.500 15.500l3 3M18.500 5.500l-3 3M8.500 15.500l-3 3"/>',
  g20:'<path d="M3 8l5 1 4 4 7 1.500c2 .500 2 3.500 0 3.500H3zM7 18v2.500M12 18v2.500M17 18v2.500"/>',
  a15:'<path d="M3 19c3-9 8-12 17-12M15 3l5 4-4 5"/><circle cx="6" cy="6" r="2.500"/>',
  w10:'<path d="M3 17l6-6 4 4 8-9M15 6h6v6"/>',
  gf50:'<circle cx="12" cy="12" r="9"/><path d="M12 8l4 3-1.500 4.500h-5L8 11zM12 3v5M16 11l4.500-1.500M14.500 15.500l2.500 4M9.500 15.500L7 19.500M8 11L3.500 9.500"/>',
  s5:'<path d="M3 8h18v12H3zM9 8V5h6v3M3 13h18"/>',
  vz_eu:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  vz_land:'<path d="M21 3L3 10l7 3 3 8zM10 13l5-5"/>',
  vz_goal:'<path d="M6 4h12v17H6zM9 4V2.500h6V4M9 13l2 2 4-5"/>',
  vz_giant:'<path d="M20 4L9 15M20 4h-5M20 4v5M6 12l6 6M7.500 16.500L3 21"/>',
  lp_treble:'<path d="M3 18h18M4 15L3 6l5 4 4-6 4 6 5-4-1 9z"/>',
  lp_unbeat:'<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8 12l3 3 5-6"/>',
  lp_top:'<path d="M2 20l7-12 4 6 3-4 6 10zM9 8V3l5 2-5 2"/>'
};
const medal=id=>`<svg class="medal" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="M14 3l6 11M34 3l-6 11M20 3l4 8 4-8" stroke-width="2"/><circle cx="24" cy="29" r="16" stroke-width="2.2"/><circle cx="24" cy="29" r="12.5" stroke-width="1" opacity=".4"/><g transform="translate(14 19) scale(.833)" stroke-width="2.2">${ACH_GL[id]||ACH_GL.c_cup}</g></svg>`;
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
const wdlBar=o=>`<span class="vz-wdl" role="img" aria-label="${o.w} galibiyet, ${o.d} beraberlik, ${o.l} mağlubiyet">${[["w",o.w],["d",o.d],["l",o.l]].map(([k,v])=>v?`<i class="${k}" style="flex:${v}"></i>`:"").join("")}</span>`;
function heroCard(val,lbl,sub,tone,extra){
  return `<div class="card pglass vz-hero${tone?" "+tone:""}" role="group" aria-label="${esc(lbl)}"><b class="vz-hv">${val}</b><div class="vz-ht"><b>${esc(lbl)}</b>${sub?`<small>${esc(sub)}</small>`:""}${extra||""}</div></div>`;
}
/* Koleksiyon üç grupta: Albüm (a), Ülkeler (u), Rozetler (z) */
function collectionView(){
  const A=achList(),done=A.filter(a=>a.done).length,grp=st.kkg||"a";
  const{won,mine}=albumData(),got=T.filter((t,i)=>won.has(i)||mine.has(i)).length;
  const bar=ovgGroups("Koleksiyon grupları","kkg",grp,[["a","Albüm",`${got}/${T.length} arma`,'<path d="M5 4h14v16H5zM9 4v16M12 9h4"/>'],
    ["u","Ülkeler",`${new Set([...won].map(i=>T[i].c)).size}/${new Set(T.map(t=>t.c)).size} damga`,'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'],
    ["z","Rozetler",`${done}/${A.length} kazanıldı`,'<circle cx="12" cy="9" r="6"/><path d="M8.5 14L7 21l5-3 5 3-1.5-7"/>']]);
  if(grp==="u")return bar+countryRankCard()+passportCard();
  if(grp==="z")return bar+heroCard(`${done}/${A.length}`,"Rozet kazandın",A.length&&done==A.length?"Koleksiyon tamam":"Ayrıntılar aşağıda","gold")+
    psetCard("trophy","gold","Rozetler","Kariyer başarımları",`${done}/${A.length}`,achCard());
  return bar+starsCard()+albumCard();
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
    :heroCard(`${d.grade}<span class="vz-hp">%${d.mean}</span>`,"Kariyer notu",`${d.cur.x.name}, ${d.scope} kıyaslandı · ortalama %${d.mean}`);
}
function careerReportCard(){
  const d=careerReport();if(!d)return "";
  const rows=`<div class="kr-grid">`+d.rows.map(r=>{const now=r.fm(r.v),avg=r.fm(r.avg),low=r.lbl==="Savunma",tone=now===avg?"":(low?r.v<r.avg:r.v>r.avg)?"up":"dn",num=t=>String(t).split(" ")[0],unit=String(now).split(" ").slice(1).join(" ");
    const bt=tone==="up"?"g":!r.v?"n":r.p<40?"r":"a";
    return `<div class="vz-kr t-${bt}"><div class="vz-krh"><b>${r.lbl}</b><em class="${tone}">${tone?(tone==="up"?"▲ daha iyi":"▼ geride"):"= aynı"}</em></div><strong>${num(now)}${unit?`<small>${unit}</small>`:""}</strong><i class="kr-avg">geçmiş ort. ${num(avg)}</i>`+
    `<div class="vz-krb" role="img" aria-label="${esc(krTxt(r))}"><i style="width:${Math.max(3,r.p)}%"></i></div><small>${esc(krTxt(r))}</small></div>`}).join("")+`</div>`;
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
  /* IN: eksendeki noktalar rakamların üstüne binmesin diye iç boşluk */
  const IN=9,px=v=>L+IN+v/mx*(Rt-L-IN),py=v=>Tp+v/my*(B-IN-Tp);
  const tk=(m)=>{const st=m>3?1:.5,a=[];for(let t=0;t<=m+1e-9;t+=st)a.push(+t.toFixed(1));return a};
  const grid=tk(mx).map(t=>`<line x1="${px(t).toFixed(1)}" x2="${px(t).toFixed(1)}" y1="${Tp}" y2="${B}" style="stroke:var(--bd)" stroke-dasharray="${t?"3 3":""}"/><text x="${px(t).toFixed(1)}" y="${B+11}" font-size="9" text-anchor="middle" style="fill:var(--mut)">${fx(t).replace(",0","")}</text>`).join("")+
    tk(my).map(t=>`<line x1="${L}" x2="${Rt}" y1="${py(t).toFixed(1)}" y2="${py(t).toFixed(1)}" style="stroke:var(--bd)" stroke-dasharray="${t?"3 3":""}"/><text x="${L-5}" y="${(py(t)+3).toFixed(1)}" font-size="9" text-anchor="end" style="fill:var(--mut)">${fx(t).replace(",0","")}</text>`).join("");
  const champs=R.filter(r=>r.x.res&&r.x.res.st==7);
  const seen={};
  const dots=R.map(r=>{
    const ch=r.x.res&&r.x.res.st==7,key=r.gf.toFixed(2)+"|"+r.ga.toFixed(2),c=seen[key]=(seen[key]||0)+1,off=(c-1)*6;
    const cx=px(r.gf)+off,cy=py(r.ga)+(c%2?0:off/2),nm=r.x.name,sh=nm.replace("Sezon ","S");
    const quiet=!ch&&R.length>12;
    /* sağında yakın bir nokta varsa etiket sola yazılır */
    const crowd=cx>L+40&&R.some(q=>q!==r&&px(q.gf)>px(r.gf)&&px(q.gf)-px(r.gf)<42&&Math.abs(py(q.ga)-py(r.ga))<8);
    const cm=compMeta(seasonLegComp(r.x)||"cup"),tn=(r.x.my!=null&&T[r.x.my])?T[r.x.my].n:"";
    const tx=`${nm} · ${cm.name}${tn?" · "+tn:""} · ${fx(r.gf)} attı · ${fx(r.ga)} yedi (maç başı)${ch?" · Şampiyon":""}`;
    const hc=`<span class="vz-cp-n">${esc(nm)}${ch?` <em class="vz-cp-ch">Şampiyon</em>`:""}</span><span class="vz-cp-c cup-${cm.cls}"><i>${cm.svg}</i>${esc(cm.name)}</span>${tn?`<span class="vz-cp-t">${esc(tn)}</span>`:""}<span class="vz-cp-s">${fx(r.gf)} attı · ${fx(r.ga)} yedi (maç başı)</span>`;
    return `<g class="vz-dot${ch?" ch":""}${quiet?" quiet":""}${r.x.id==store.cur?" now":""}" tabindex="0" role="button" aria-label="${esc(tx)}" data-cap="${esc(tx)}" data-caph="${esc(hc)}">`+
      (ch?`<circle class="vz-halo" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="11"/>`:"")+
      `<circle class="vz-hit" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="11"/><circle class="vz-ring" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="11"/><circle class="vz-pt" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${ch?6.5:5}"/>`+
      ((cx>Rt-26||crowd||(cx>L+40&&R.slice(R.indexOf(r)+1).some(q=>q.gf.toFixed(2)+"|"+q.ga.toFixed(2)===key))?`<text x="${(cx-8).toFixed(1)}" y="${(cy+3).toFixed(1)}" font-size="8.5" text-anchor="end">${esc(sh)}</text>`:`<text x="${(cx+8).toFixed(1)}" y="${(cy+3).toFixed(1)}" font-size="8.5">${esc(sh)}</text>`))+`</g>`;
  }).join("");
  const avgC=k=>fx(champs.reduce((a,r)=>a+r[k],0)/champs.length);
  const info=champs.length?`<div class="lx-champ"><div class="lx-ch-h"><i class="vz-gold" aria-hidden="true"></i>Altın nokta şampiyon sezonun · ${champs.length}</div><div class="lx-duo"><div class="lx-st"><small>Maç başı attığın</small><em>${avgC("gf")}</em></div><div class="lx-st"><small>Maç başı yediğin</small><em>${avgC("ga")}</em></div></div></div>`:`<div class="note" style="margin:10px 0 0">Henüz şampiyonluk yok; ilk kupanda nokta altın olur.</div>`;
  const defs=`<defs><radialGradient id="lxG" cx="${Rt}" cy="${Tp}" r="${Rt-L}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#e9c977" stop-opacity=".2"/><stop offset="1" stop-color="#e9c977" stop-opacity="0"/></radialGradient>`+
    `<radialGradient id="lxGold" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff3cf"/><stop offset=".55" stop-color="#e9c46a"/><stop offset="1" stop-color="#a8792a"/></radialGradient>`+
    `<radialGradient id="lxBlue" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#d6ecff"/><stop offset=".55" stop-color="#6fb1ea"/><stop offset="1" stop-color="#2b6399"/></radialGradient></defs>`+
    `<rect x="${L}" y="${Tp}" width="${Rt-L}" height="${B-Tp}" style="fill:url(#lxG)"/>`;
  return psetCard("compass","sky lux lx-ad","Hücum–Savunma Haritası","Her nokta bir sezon · sağ üst en güçlü",`${R.length} sezon`,
    `<div class="vz-adm"><svg viewBox="0 0 ${W} ${H}" width="100%" role="group" aria-label="Sezonların maç başı attığı ve yediği gol haritası">${defs}${grid}`+
    `<text x="${((L+Rt)/2).toFixed(0)}" y="${H-3}" font-size="9.5" text-anchor="middle" style="fill:var(--mut)">Maç başı attığın gol →</text>`+
    `<text transform="rotate(-90 9 ${((Tp+B)/2).toFixed(0)})" x="9" y="${((Tp+B)/2).toFixed(0)}" font-size="9.5" text-anchor="middle" style="fill:var(--mut)">Maç başı yediğin gol (az = üstte)</text>${dots}</svg>`+
    `<div class="vz-cap" aria-live="polite">Sezonu, kupayı ve takımı görmek için bir noktaya dokun</div></div>${info}`);
}

/* Rakip Gücü: dört güç grubu · galibiyet oranı, G/B/M çubuğu ve açılır maç listesi */
const OPT_TIERS=[["85+ GEN",84.5,1e9],["80–84 GEN",79.5,84.5],["75–79 GEN",74.5,79.5],["74 ve altı",-1e9,74.5]],OPT_LIST=15;
function oppPowerData(A){
  return(A||[]).map(e=>{const m=e.m||e,x=e.x||cur();const oi=m.opp!=null&&T[m.opp]?m.opp:ixOf(m.on);
    if(oi==null||!T[oi])return null;
    return{m,x,g:RT(x,oi).g}}).filter(Boolean);
}
function oppPowerCard(A){
  const P=oppPowerData(A);
  if(P.length<2)return "";
  const bands=OPT_TIERS.map(([lbl,a,b])=>{const L=P.filter(p=>p.g>a&&p.g<b);if(!L.length)return null;
    const ms=L.map(p=>p.m),o=tally(ms),xm=ms.filter(m=>m.stats&&m.stats.myXg!=null&&m.stats.oppXg!=null);
    return{lbl,L,o,gd:(o.gf-o.ga)/o.n,wr:Math.round(o.w/o.n*100),xgd:xm.length?xm.reduce((s,m)=>s+(+m.stats.myXg-+m.stats.oppXg),0)/xm.length:null}}).filter(Boolean);
  const bad=bands.filter(b=>b.o.n>=2&&b.gd<0).sort((a,b)=>a.gd-b.gd||a.wr-b.wr)[0];
  const sg=v=>(v>0?"+":"")+fx(v);
  const rows=bands.map(b=>{
    const list=b.L.slice(-OPT_LIST).reverse().map(p=>`<div class="opx-m"><i class="fd ${mres(p.m)}"></i><span><b>${esc(p.m.on)}</b><small>${p.g} GEN${p.x&&p.x.name?" · "+esc(p.x.name):""}</small></span><em>${esc(mscTxt(p.m))}</em></div>`).join("");
    return `<details class="opx${b===bad?" bad":""}"><summary>`+
      `<div class="opx-top"><b class="opx-t">${b.lbl}</b>${b===bad?`<span class="opx-w">En çok zorlandığın</span>`:""}<b class="opx-p">%${b.wr}<small>galibiyet</small></b></div>`+
      sbar(b.o)+
      `<div class="opx-sub"><span>${b.o.n} maç · ${gbmT(b.o)}</span><span>Gol farkı <b class="${b.gd>0?"gd":b.gd<0?"wr":""}">${sg(b.gd)}</b>/maç</span>${b.xgd!=null?`<span>xG farkı <b class="${b.xgd>=0?"gd":"wr"}">${xgS2(b.xgd)}</b></span>`:""}</div>`+
      `<span class="opx-more"></span></summary><div class="opx-list">${list}${b.L.length>OPT_LIST?`<div class="vz-cap">Son ${OPT_LIST} maç gösteriliyor.</div>`:""}</div></details>`}).join("");
  const info=bad?`En çok <b>${bad.lbl}</b> rakiplerde tökezledin: ${gbmT(bad.o)}, maç başı ${sg(bad.gd)} gol farkı.`:
    "Hiçbir rakip seviyesinde ortalama gol farkın negatif değil.";
  return psetCard("radar","sky","Rakip Gücü","Rakibin GEN gücüne göre sonuçların",`${P.length} maç`,
    `<div class="opx-list-all">${rows}</div><div class="vz-lg"><span><i class="w"></i>Galibiyet</span><span><i class="d"></i>Beraberlik</span><span><i class="l"></i>Mağlubiyet</span></div>`+
    `<div class="note" style="margin:8px 0 0">${info}</div>`);
}

/* Kale Karnesi: kalesini kapattığın maçlar; kaleci adı İlk 11 kaydından gelir */
function keeperCard(list){
  const M=(list||[]).filter(x=>x&&x.my!=null).slice().sort((a,b)=>a.id-b.id).flatMap(x=>x.mt||[]);
  if(!M.length)return"";
  let cs=0,ga=0,run=0,best=0;const K=new Map();
  M.forEach(m=>{
    const y=+m.ga||0;ga+=y;if(!y){cs++;run++;best=Math.max(best,run)}else run=0;
    const q=(m.xi||[]).find(q=>q.r==="GK");
    if(q){const k=K.get(q.n)||{n:q.n,m:0,cs:0,ga:0};k.m++;k.ga+=y;if(!y)k.cs++;K.set(q.n,k)}
  });
  const num=v=>v.toLocaleString("tr-TR",{minimumFractionDigits:2,maximumFractionDigits:2});
  const tile=(v,t)=>`<span><b>${v}</b>${t}</span>`;
  const rows=[...K.values()].sort((a,b)=>b.m-a.m||b.cs-a.cs).slice(0,5).map(k=>`<li><b>${esc(k.n)}</b><span>${k.m} maç · ${k.cs} temiz kale</span><em>${num(k.ga/k.m)}<small>yenen/maç</small></em></li>`).join("");
  return psetCard("shield","sky","Kale Karnesi","Temiz kale ve yenen gol",`${M.length} maç`,
    `<div class="ks">${tile(cs,"Temiz kale")}${tile(num(ga/M.length),"Yenen / maç")}${tile(run,"Süren seri")}${tile(best,"En uzun seri")}</div>`+
    (rows?`<ul class="ks-list">${rows}</ul>`:`<div class="note" style="margin:8px 0 0">İlk 11 kaydettiğin maçlarda kaleci adları da burada görünür.</div>`));
}

/* Gol Yükü: gollerin oyunculara dağılımı, tek renkli şerit */
function goalLoadCard(list){
  const S=(list||[]).filter(Boolean),P=new Map();
  S.forEach(x=>(x.pl||[]).forEach(p=>{if(!(p.g>0))return;const k=nz(p.n)+"@"+(x.my==null?"":x.my),q=P.get(k)||{n:p.n,my:x.my,g:0};q.g+=p.g;P.set(k,q)}));
  const Lst=[...P.values()].sort((a,b)=>b.g-a.g||a.n.localeCompare(b.n,"tr")),tot=Lst.reduce((a,p)=>a+p.g,0);
  if(!Lst.length||tot<4)return "";
  const sh=g=>Math.round(g/tot*100),s1=sh(Lst[0].g),s2=sh(Lst[0].g+(Lst[1]?Lst[1].g:0));
  /* eşit gol atanlar aynı sırayı paylaşır */
  const rank=p=>Lst.findIndex(q=>q.g===p.g)+1,bd=(p,w)=>p.my!=null&&T[p.my]?badge(p.my,w):"";
  const btn=(p,cls,inner)=>`<button class="${cls}" data-a="pinfo" data-n="${esc(p.n)}"${plClub(p.my)} aria-label="${esc(p.n)} profilini aç">${inner}</button>`;
  const pod=Lst.slice(0,3).map((p,i)=>btn(p,`vz-pod p${i+1} m${Math.min(3,rank(p))}`,`<span class="vz-med">${rank(p)}</span>${bd(p,34)}<b>${esc(p.n)}</b><strong>${p.g} <small>gol</small></strong><em>%${sh(p.g)}</em>`)).join("");
  const rest=Lst.slice(6).reduce((a,p)=>a+p.g,0),bar=g=>`<u><i style="width:${Math.max(4,Math.round(g/Lst[0].g*100))}%"></i></u>`;
  const rows=Lst.slice(3,6).map(p=>btn(p,"vz-glr",`<span class="vz-rk">${rank(p)}</span>${bd(p,22)}<b>${esc(p.n)}</b><span>${p.g} gol</span><em>%${sh(p.g)}</em>${bar(p.g)}`)).join("");
  const others=rest?`<div class="vz-oth"><div><b>Diğer ${Lst.length-6} oyuncu</b><span>${rest} gol</span><em>%${sh(rest)}</em></div><u><i style="width:${sh(rest)}%"></i></u></div>`:"";
  let msg;
  if(Lst.length>=1&&Lst[0].g/tot>=.5)msg=`Gollerin %${s1}${trPctSuf(s1)} tek oyuncudan: <b>${esc(Lst[0].n)}</b>. Gol yükünü kadroya yaymak riski azaltır.`;
  else if(Lst.length>=2&&(Lst[0].g+Lst[1].g)/tot>=.75)msg=`Gollerin %${s2}${trPctSuf(s2)} iki oyuncudan: <b>${esc(Lst[0].n)}</b> ve <b>${esc(Lst[1].n)}</b>.`;
  else msg=`Gol yükü dengeli: en çok gol atan oyuncunun payı %${s1}.`;
  const warn=Lst[0].g/tot>=.5;
  return psetCard("boot","sky","Gol Yükü","Gollerin oyunculara dağılımı",`${tot} gol`,
    `<div class="vz-podium">${pod}</div>${rows}${others}`+
    `<div class="note vz-glw${warn?" warn":""}" style="margin:8px 0 0">${warn?`<span aria-hidden="true">${uiIco("bug")} </span>`:""}${msg}</div>`);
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
  if(ht=="e"){const u=universeData("all","pts");
    return u&&u.finCnt?heroCard(String(u.finCnt),"Evren sezonu",`${u.myCh} kupa sende, ${u.aiCh} kupa yapay zekâda`):""}
  if(ht=="s"){const n=store.seasons.length,ch=store.seasons.filter(x=>x.res&&x.res.st==7).length;
    return n?heroCard(String(n),"Sezon",ch?`${ch} şampiyonluk`:"Henüz şampiyonluk yok"):""}
  if(ht=="p"){const L=oppData();return L.length?heroCard(String(L.length),"Farklı rakip",`${L.reduce((a,o)=>a+o.m.length,0)} maçta karşılaştın`):""}
  if(ht=="m"){if(!ML.length)return "";const o=tally(ML);return heroCard("%"+Math.round(o.w/o.n*100),"Galibiyet oranın",`${o.n} maçta ${gbmT(o)}`,"win",wdlBar(o))}
  return "";
}
/* İstatistik sekmesinin tepesi */
function statHero(sub,s){
  const L=(s&&s.mt)||[];
  if(sub=="m"){if(!L.length)return "";const o=tally(L);return heroCard("%"+Math.round(o.w/o.n*100),"Galibiyet oranın",`${o.n} maçta ${gbmT(o)}`,"win",wdlBar(o))}
  if(sub=="a"){
    const d=careerReport();
    if(d&&d.cur.x.id==s.id)return d.prelim?heroCard(d.grade,"Ön not",krPrelimTxt(d),"prelim"):heroCard(d.grade,"Sezon notu",`${d.scope} kıyaslandı`);
    if(!L.length)return "";const o=tally(L),ad=o.gf-o.ga;
    return heroCard((ad>0?"+":ad<0?"−":"")+Math.abs(ad),"Gol farkı",`${o.gf} attın, ${o.ga} yedin`,ad>0?"win":ad<0?"loss":"");
  }
  /* Ödüller: MVP katkısı aşağıdaki "Sezonun MVP’si" kartında zaten var, üstte tekrar edilmez */
  return "";
}

/* Grafik noktaları: tek dinleyici (her noktaya ayrı onclick yazılmaz) */
if(typeof document!=="undefined"&&document.addEventListener){
  const vzCap=e=>{const d=e.target&&e.target.closest?e.target.closest("[data-cap]"):null;if(!d)return false;
    const h=d.closest(".vz-adm,.vz-opm"),c=h&&h.querySelector(".vz-cap");if(c){const ch=d.getAttribute("data-caph");if(ch)c.innerHTML=ch;else c.textContent=d.getAttribute("data-cap");c.classList.add("pick")}
    /* seçilen sezon: halka + büyük etiket, en üste alınır */
    if(c&&d.classList.contains("vz-dot")){h.querySelectorAll(".vz-dot.sel").forEach(o=>o.classList.remove("sel"));d.classList.add("sel");const last=d.parentNode.lastElementChild;if(last!==d)d.parentNode.appendChild(d)}
    return !!c};
  document.addEventListener("click",vzCap);
  document.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target&&e.target.closest&&e.target.closest(".vz-dot")&&vzCap(e))e.preventDefault()});
}

/* v30.24 · Maç Hikâyesi: menajer kartı, sen–rakip düellosu, yolculuk, unutulmaz maçlar, hedef */
const mhV=(m,k)=>{const v=m.stats&&m.stats[k];return v==null||!Number.isFinite(+v)?null:+v};
const mhAvg=a=>{const v=a.filter(q=>q!=null);return v.length?v.reduce((s,q)=>s+q,0)/v.length:null};
const mhConv=(L,g,k)=>{const a=L.filter(m=>mhV(m,k)!=null),s=a.reduce((t,m)=>t+mhV(m,k),0);return s?a.reduce((t,m)=>t+(+m[g]||0),0)/s*100:null};
/* [ad, benim, rakibin, biçim, az olan iyi] */
function mhStats(L){const av=k=>mhAvg(L.map(m=>mhV(m,k))),pc=v=>"%"+Math.round(v);
  return[["Gol",mhAvg(L.map(m=>+m.gf||0)),mhAvg(L.map(m=>+m.ga||0)),fx],["xG",av("myXg"),av("oppXg"),fx],["Şut",av("myShots"),av("oppShots"),fx],["İsabetli şut",av("mySot"),av("oppSot"),fx],["Gole dönen şut",mhConv(L,"gf","myShots"),mhConv(L,"ga","oppShots"),pc],["Topla oynama",av("myPos"),av("oppPos"),pc],["Pas isabeti",av("myPass"),av("oppPass"),pc]].filter(r=>r[1]!=null&&r[2]!=null)}
function mhStyle(S){const g=n=>S.find(r=>r[0]===n)||[n,1,1],[,gf,ga]=g("Gol"),[,x,ox]=g("xG"),[,s,os]=g("Şut"),[,c,oc]=g("Gole dönen şut");
  if(c>oc*1.3&&s<os*.85)return["Pusu Ustası","Az şutla vurup çok gol çıkarıyorsun."];
  if(s>os*1.15&&c<oc*.85)return["Cömert Hücumcu","Çok deniyorsun, az bitiriyorsun."];
  if(x>ox*1.15)return["Oyunun Patronu","Net pozisyonlar çoğunlukla sende."];
  if(gf>=ga&&x<ox*.85)return["Sonuç Avcısı","Oyun rakipte olsa da skoru alıyorsun."];
  return gf>ga?["Dengeli Galip","Belirgin bir açık vermeden kazanıyorsun."]:["Çıkış Arayan","Skor üstünlüğü şimdilik rakipte."]}
function mhCard(E){
  E=(E||[]).filter(e=>e.m&&e.m.stats);if(!E.length)return "";
  const L=E.map(e=>e.m),o=tally(L),S=mhStats(L),[nm,desc]=mhStyle(S),ids=new Set(E.map(e=>e.x&&e.x.id)),career=ids.size>1,key=career?"car":"cur";
  const edge=r=>(r[1]-r[2])/(Math.abs(r[1])+Math.abs(r[2])||1)*(r[4]?-1:1),R=S.filter(r=>r[0]!=="Pas isabeti").slice().sort((a,b)=>edge(b)-edge(a));
  const best=R[0],worst=R[R.length-1],recent=L.length>=15?mhStats(L.slice(-10)):null;
  const head=`<div class="card pglass mh-id"><small class="mh-ey">${career?"Tüm sezonlar":esc(E[0].x?E[0].x.name:"Bu sezon")} · ${L.length} istatistikli maç</small><b>${nm}</b><p>${desc}</p>`+
    `<div class="mh-rec"><span class="w"><b>${o.w}</b>galibiyet</span><span class="d"><b>${o.d}</b>beraberlik</span><span class="l"><b>${o.l}</b>mağlubiyet</span></div>`+
    (best&&edge(best)>0?`<em class="up">En büyük kozun: ${best[0].toLowerCase()}</em>`:"")+(worst&&edge(worst)<0?`<em class="dn">Açığın: ${worst[0].toLowerCase()}</em>`:"")+`</div>`;
  const rows=S.map(r=>{const[n,a,b,f]=r,t=a+b||1,q=recent&&recent.find(z=>z[0]===n),d=q?q[1]-a:0,tr=Math.abs(d)>Math.abs(a)*.08?`<i class="${d>0?"up":"dn"}" title="Son 10 maç: ${f(q[1])}">${d>0?"▲":"▼"}</i>`:"";
    return `<div class="mh-d${a>b?" me":a<b?" op":""}"><div><b>${f(a)} ${tr}</b><span>${n}</span><b>${f(b)}</b></div><u><i style="width:${a/t*100}%"></i><i style="width:${b/t*100}%"></i></u></div>`}).join("");
  const duel=psetCard("duo","sky","Sen ve Rakip","Maç başı ortalamalar",null,`<div class="mh-h"><span>Sen</span><span>Rakip</span></div>${rows}`+(recent?`<div class="vz-cap">▲▼ son 10 maçında belirgin artış veya düşüş.</div>`:""));
  /* yolculuk: kariyerde sezon sezon, sezonda maç maç */
  const G=new Map();E.forEach((e,i)=>{const k=career?e.x.id:i;if(!G.has(k))G.set(k,{l:career?e.x.name:`${i+1}. ${e.m.on}`,m:[]});G.get(k).m.push(e.m)});
  const gs=[...G.values()],M=[["g","Gol",g=>mhAvg(g.m.map(m=>+m.gf||0))],["y","Yenen",g=>mhAvg(g.m.map(m=>+m.ga||0)),1],["x","xG",g=>mhAvg(g.m.map(m=>mhV(m,"myXg")))],["p","Puan",g=>mhAvg(g.m.map(m=>({w:3,d:1,l:0})[mres(m)]))]];
  const pane=([k,,fn,low])=>{const v=gs.map(fn),ok=v.filter(q=>q!=null),mx=Math.max(...ok,.1),top=low?Math.min(...ok):Math.max(...ok);
    return `<div class="mh-p ${k}">${gs.map((g,i)=>v[i]==null?"":`<div class="mh-j${v[i]===top?" top":""}"><span>${esc(g.l)}</span><u><i style="width:${v[i]/mx*100}%"></i></u><b>${fx(v[i])}</b></div>`).join("")}</div>`};
  const jour=recFold(key+"J","card pglass pset sky",`<div class="pset-h"><span class="aci">${UICO.up}</span><div class="pset-t"><b>${career?"Sezon Yolculuğu":"Maç Maç Gidişat"}</b><small>${career?"Sezon ortalamaları":"Sıradaki her maç"} · altın: en iyisi</small></div></div>`,
    `<div class="mh-tabs">${M.map(([k],i)=>`<input type="radio" name="mh-${key}" id="mh-${key}-${k}" class="${k}"${i?"":" checked"}>`).join("")}<div class="mh-tl">${M.map(([k,l])=>`<label for="mh-${key}-${k}" class="${k}">${l}</label>`).join("")}</div>${M.map(pane).join("")}</div>`);
  /* unutulmaz maçlar */
  const xd=e=>mhV(e.m,"myXg")-mhV(e.m,"oppXg"),X=E.filter(e=>mhV(e.m,"myXg")!=null&&mhV(e.m,"oppXg")!=null);
  const pick=(f,sc)=>X.filter(f).sort((a,b)=>sc(b)-sc(a))[0];
  const P=[["Büyük Soygun","Pozisyonda geride, skorda önde",pick(e=>mres(e.m)==="w"&&xd(e)<0,e=>-xd(e))],["Hak Yendi","Daha iyi oynayıp kaybettin",pick(e=>mres(e.m)==="l"&&xd(e)>0,xd)],["Gösteri","En farklı galibiyetin",pick(e=>mres(e.m)==="w",e=>(e.m.gf-e.m.ga)*100+xd(e))],["Keskin Nişancı","Pozisyonundan çok gol",pick(e=>e.m.gf>=2&&e.m.gf>mhV(e.m,"myXg"),e=>e.m.gf-mhV(e.m,"myXg"))]].filter(p=>p[2]);
  const memo=P.length?recFold(key+"U","card pglass pset sky",`<div class="pset-h"><span class="aci">${UICO.spark}</span><div class="pset-t"><b>Unutulmaz Maçlar</b><small>Dokun, maç kartını aç</small></div></div>`,
    P.map(([t,s,e])=>`<button class="mh-m" data-a="mkart" data-id="${e.m.id}"><span><b>${t}</b><small>${s}</small><small>${esc(e.m.on)}${e.x?" · "+esc(e.x.name):""} · xG ${fx(mhV(e.m,"myXg"))}–${fx(mhV(e.m,"oppXg"))}</small></span><strong class="${mres(e.m)}">${esc(mscTxt(e.m))}</strong></button>`).join("")):"";
  /* sıradaki hedef */
  const sh=S.find(r=>r[0]==="Şut");let goal="";
  if(sh){const def=sh[2]>sh[1],n=def?Math.max(3,Math.round(sh[2])-1):Math.round(sh[1])+1,k=def?"oppShots":"myShots",hit=m=>mhV(m,k)!=null&&(def?mhV(m,k)<n:mhV(m,k)>=n),last=L.slice(-5);
    goal=`<div class="card pglass mh-goal"><small>Sıradaki hedef</small><b>${def?`Rakibi ${n} şutun altında tut`:`En az ${n} şut çek`}</b><div>${last.map(m=>`<i class="${hit(m)?"ok":""}">${hit(m)?"✓":"–"}</i>`).join("")}</div><small>Son ${last.length} maçta ${last.filter(hit).length} kez başardın.</small></div>`}
  /* ayrıntılar: şans mı, oyun mu */
  const xs=X.reduce((a,e)=>a+mhV(e.m,"myXg"),0),gsum=X.reduce((a,e)=>a+(+e.m.gf||0),0),pts=X.reduce((a,e)=>a+({w:3,d:1,l:0})[mres(e.m)],0),xp=X.reduce((a,e)=>{const q=calcMatchXpts(e.m.stats.myXg,e.m.stats.oppXg);return a+(q?q.xPts:0)},0);
  const D=X.map(e=>{const d=matchDeserve(e.m);return d&&d.k}),cn=k=>D.filter(q=>q===k).length;
  const luck=X.length?recFold(key+"D","card pglass pset sky",`<div class="pset-h"><span class="aci">${UICO.radar}</span><div class="pset-t"><b>Şans mı, Oyun mu?</b><small>Beklenen ve gerçekleşen</small></div></div>`,
    [["Gol",gsum,fx(xs)],["Puan",pts,fx(xp)],["Hak ettiğin sonuç",cn("deserved"),null],["Şanslı sonuç",cn("undeserved"),null],["Şanssız sonuç",cn("unlucky"),null]].map(([l,v,e])=>`<div class="mh-l"><span>${l}</span><b>${v}</b>${e?`<small>beklenen ${e}</small>`:"<small>maç</small>"}</div>`).join("")):"";
  return head+duel+goal+jour+memo+luck}
