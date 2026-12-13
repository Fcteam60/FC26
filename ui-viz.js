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
  return psetCard("trophy","emr","Arma Albümü","Altın: yönettin · Renkli: yendin",`${got}/${T.length}`,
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
