/* İlk 11: s.xi = güncel 11, m.xi = o maçın 11'i, m.sub = sonradan girenler */
const LU_F={"4-3-1-2":"GK,LB,CB,CB,RB,CM,CDM,CM,CAM,ST,ST","4-3-3":"GK,LB,CB,CB,RB,CM,CDM,CM,LW,ST,RW","4-2-3-1":"GK,LB,CB,CB,RB,CDM,CDM,LM,CAM,RM,ST","4-1-4-1":"GK,LB,CB,CB,RB,CDM,LM,CM,CM,RM,ST","4-4-2":"GK,LB,CB,CB,RB,LM,CM,CM,RM,ST,ST","3-5-2":"GK,CB,CB,CB,LM,CM,CDM,CM,RM,ST,ST","3-4-3":"GK,CB,CB,CB,LM,CM,CM,RM,LW,ST,RW","3-4-1-2":"GK,CB,CB,CB,LM,CM,CM,RM,CAM,ST,ST","5-3-2":"GK,LWB,CB,CB,CB,RWB,CM,CDM,CM,ST,ST","5-4-1":"GK,LWB,CB,CB,CB,RWB,LM,CM,CM,RM,ST"};
let LU_NOW=null;
/* Kayıtlı 11 yalnız takımı aralıksız yönettiğin sürece taşınır; bırakıp dönersen en güçlü 11 gelir */
const luSaved=s=>{
  if(s.xi&&(s.xi.my==null||s.xi.my===s.my))return s.xi;
  const prev=(store.seasons||[]).filter(x=>x!==s&&!x._coop&&x.my!=null&&x.id<s.id).sort((a,b)=>b.id-a.id)[0];
  return prev&&prev.my===s.my?luSaved(prev):null;
};
/* Kadroda ve oyuncu listesinde artık olmayanın yeri en uygun oyuncuyla dolar; kayıtlı veri değişmez */
const luOf=s=>{
  const x=luSaved(s);if(!x||s.my==null)return x;
  const sq=seasonSquad(s,s.my);if(!sq.length)return x;
  const has=new Set([...sq,...(s.pl||[])].map(p=>nz(p.n)));
  const gap=x.p.map((q,i)=>has.has(nz(q.n))?-1:i).filter(i=>i>=0);if(!gap.length)return x;
  const used=new Set(x.p.map(q=>nz(q.n))),pool=sq.filter(p=>!used.has(nz(p.n))).sort((a,b)=>b.o-a.o);
  const fill=luAssign(gap.map(i=>x.p[i].r),pool),p=x.p.slice();
  gap.forEach((i,k)=>{p[i]={n:fill[k],r:x.p[i].r}});
  return{...x,p};
};
const luNames=m=>[...Object.keys(m.sc||{}),...Object.keys(m.as||{}),m.mom].filter(Boolean);
/* Sezonda 11 kaydı varsa maçların en az yarısında oynamış olmalı */
const luHalf=(s,lu)=>!lu||lu.m*2>=(s.mt||[]).length;
function luStamp(s,m,old){
  const x=old?(old.xi?{p:old.xi}:null):luOf(s);if(!x)return;
  m.xi=x.p.map(q=>({n:q.n,r:q.r}));
  const inXi=new Set(m.xi.map(q=>nz(q.n)));
  m.sub=[...new Set([...((old&&old.sub)||[]).filter(n=>!luNames(old).includes(n)||luNames(m).includes(n)),...luNames(m)].filter(n=>n&&!isKK(n)&&!inXi.has(nz(n))))];
}
/* Sezonda 11 kaydı yoksa null döner; çağıran eski hesabı kullanır */
function luStat(s,name){
  const ms=s.mt||[],first=ms.find(m=>m.xi);if(!first)return null;
  const k=nz(name),p=seasonSquad(s,s.my).find(q=>nz(q.n)===k),g={},rs={};let n=0,cs=0;
  ms.forEach(m=>{
    /* 11 kaydı olmayan maçta ilk kayıtlı 11 esas alınır; gol ya da asist yapan da oynamıştır */
    const q=(m.xi||first.xi).find(q=>nz(q.n)===k),kt=!m.xi&&[m.sc,m.as].some(o=>Object.keys(o||{}).some(x=>nz(x)===k));
    if(q){n++;const c=SQP[q.r]||"M";g[c]=(g[c]||0)+1;rs[q.r]=(rs[q.r]||0)+1;if(!+m.ga&&(c==="K"||c==="D"))cs++}
    else if(kt||(m.sub||[]).some(x=>nz(x)===k))n++;
  });
  const grp=Object.keys(g).sort((a,b)=>g[b]-g[a])[0]||null;
  /* o hatta en çok oynadığı mevki; eşitlikte asıl mevkisi */
  const pos=Object.keys(rs).filter(r=>(SQP[r]||"M")===grp).sort((a,b)=>rs[b]-rs[a]||(b===(p&&p.p))-(a===(p&&p.p)))[0]||null;
  return{m:n,cs,grp,pos,rs};
}
/* Kariyer ve Evren 11'i: 11 kayıtlarında en çok oynanan hat ve mevki kadro mevkisinin önüne geçer */
const luAddRs=(o,lu)=>{if(!lu)return;o.apps=(o.apps||0)+lu.m;o.rs=o.rs||{};Object.entries(lu.rs).forEach(([r,v])=>{o.rs[r]=(o.rs[r]||0)+v})};
function luPlayed(o){
  const R=Object.entries(o.rs||{}),g={};if(!R.length)return o;
  R.forEach(([r,v])=>{const c=SQP[r]||"M";g[c]=(g[c]||0)+v});
  const top=Math.max(...Object.values(g));
  if(top*2<o.apps)return o; /* çoğunlukla sonradan girdiyse tek tük ilk 11 kaydı mevkisini değiştirmez */
  const grp=g[o.grp]===top?o.grp:Object.keys(g).find(c=>g[c]===top);
  o.pos=R.filter(([r])=>(SQP[r]||"M")===grp).sort((a,b)=>b[1]-a[1]||(b[0]===o.pos)-(a[0]===o.pos))[0][0];o.grp=grp;
  return o;
}
const LU_TR={GK:"KL",LB:"SLB",CB:"STP",RB:"SĞB",LWB:"SLKB",RWB:"SĞKB",CDM:"DOS",CM:"MO",CAM:"OOS",LM:"SLO",RM:"SĞO",LW:"SLK",RW:"SĞK",ST:"SF",CF:"SF",LF:"SLF",RF:"SĞF"};
const trp=p=>LU_TR[p]||p;
const LU_XY={"4-3-1-2":"50 91,11 70,35 74,65 74,89 70,25 47,50 53,75 47,50 32,30 11,70 11","4-3-3":"50 90,11 70,36 74,64 74,89 70,27 47,50 55,73 47,17 19,50 12,83 19","4-2-3-1":"50 90,11 70,36 74,64 74,89 70,35 54,65 54,17 31,50 33,83 31,50 11","4-1-4-1":"50 91,11 70,36 74,64 74,89 70,50 54,10 35,31 37,69 37,90 35,50 12","4-4-2":"50 90,11 70,36 74,64 74,89 70,11 41,36 45,64 45,89 41,32 16,68 16","3-5-2":"50 91,23 73,50 74,77 73,10 46,30 39,50 56,70 39,90 46,32 14,68 14","3-4-3":"50 91,23 73,50 74,77 73,10 47,37 51,63 51,90 47,17 19,50 11,83 19","3-4-1-2":"50 91,23 73,50 74,77 73,10 49,37 54,63 54,90 49,50 33,32 13,68 13","5-3-2":"50 91,10 54,30 72,50 74,70 72,90 54,28 35,50 49,72 35,32 14,68 14","5-4-1":"50 91,10 54,30 72,50 74,70 72,90 54,12 34,37 45,63 45,88 34,50 12"};
/* Turnuva, Kariyer ve Evren 11'leri İlk 11 ile aynı diziliş tanımını kullanır */
const LU_PREF={LB:["LB","LWB"],RB:["RB","RWB"],LWB:["LWB","LB"],RWB:["RWB","RB"],LM:["LM","LW","LF"],RM:["RM","RW","RF"],LW:["LW","LF","LM"],RW:["RW","RF","RM"],ST:["ST","CF"]};
const TOTS_FMTS=Object.entries(LU_F).map(([f,r])=>{const R=r.split(","),L=g=>R.filter(x=>SQP[x]===g).map(x=>LU_PREF[x]||[x]);return[f,L("F"),L("M"),L("D")]});
/* 11'deki her oyuncunun sahadaki yeri; eski kayıtlar da mevkisine en uygun yuvaya oturur */
function totsSlots(xi){
  const d=totsDispFmt(xi),f=LU_F[d]?d:"4-3-3",R=LU_F[f].split(","),XY=LU_XY[f].split(","),out=[];
  ["F","M","D","K"].forEach(g=>{
    const P=(xi[g]||[]).slice(),S=R.map((r,i)=>({r,i})).filter(q=>SQP[q.r]===g),got=[];
    [(p,r)=>p.pos===r,(p,r)=>(LU_PREF[r]||[r]).includes(p.pos),(p,r)=>(TOTS_ALT[r]||[]).includes(p.pos),()=>true].forEach(ok=>S.forEach((q,k)=>{
      if(got[k])return;const j=P.findIndex(p=>p&&ok(p,q.r));if(j>=0){got[k]=P[j];P.splice(j,1)}}));
    S.forEach((q,k)=>{if(!got[k])return;const [x,y]=XY[q.i].split(" ").map(Number);out.push({p:got[k],x:Math.max(10,Math.min(90,x)),y:q.r==="GK"?92:y,line:g})});
  });
  return out;
}
/* Beş kişilik hattı olan dizilişlerde kartlar biraz daralır */
const luTight=f=>["5-3-2","5-4-1","3-5-2","4-1-4-1"].includes(f)?" tight":"";
const luName=n=>{if(!n)return "Seç";const r=n.split(" ").slice(n.includes(" ")?1:0).join(" ");return /^jr\.?$/i.test(r)?n:r};
const luInfo=(s,n)=>seasonSquad(s,s.my).find(p=>p.n===n)||squadOf(s.my).find(p=>p.n===n)||{n};
const luAvg=(s,names)=>{const o=names.map(n=>+luInfo(s,n).o).filter(Boolean);return o.length?Math.round(o.reduce((a,b)=>a+b,0)/o.length):"–"};
/* Açık renkli kartta kaybolan beyaz armalar */
const LU_PALE=new Set(["Ajax"]);
const luPale=ti=>T[ti]&&LU_PALE.has(T[ti].n)?" pale":"";
const luTier=o=>o>=75?"au":o>=65?"ag":"br";
const luCrest=(s,w)=>typeof badge==="function"?badge(s.my,w):"";
/* Perspektif: uzak (üst) taraf daha dar */
const luPx=(x,y)=>50+(x-50)*(.86+.14*y/100);
const LU_ART=(()=>{const P=(x,y)=>`${(luPx(x,y)*4).toFixed(1)},${(y*5.3).toFixed(1)}`,
  poly=(a,c)=>`<polygon points="${a.map(q=>P(...q)).join(" ")}" ${c}/>`,box=(x,y,X,Y,c)=>poly([[x,y],[X,y],[X,Y],[x,Y]],c),
  ln='fill="none" stroke="#f0ffe8" stroke-opacity=".6" stroke-width="1.6" vector-effect="non-scaling-stroke"',
  curve=(a,c,b)=>`<path d="M${P(...a)}Q${P(...c)} ${P(...b)}" ${ln}/>`;
  return `<svg class="lubg" viewBox="0 0 400 530" preserveAspectRatio="none" aria-hidden="true">${box(0,0,100,100,'fill="#468a2f"')}${[0,2,4,6,8].map(i=>box(0,i*10,100,i*10+10,'fill="#fff" fill-opacity=".10"')).join("")}${[0,2,4,6].map(i=>box(i*100/7,0,(i+1)*100/7,100,'fill="#001a00" fill-opacity=".16"')).join("")}${box(4,3,96,97,ln)}${box(22,3,78,17,ln)}${box(36,3,64,8,ln)}${box(22,83,78,97,ln)}${box(36,92,64,97,ln)}${box(43,.8,57,3,ln)}${box(43,97,57,99.2,ln)}${curve([38,17],[50,26],[62,17])}${curve([38,83],[50,74],[62,83])}${curve([4,5.5],[7,5.5],[7,3])}${curve([93,3],[93,5.5],[96,5.5])}${curve([4,94.5],[7,94.5],[7,97])}${curve([93,97],[93,94.5],[96,94.5])}${poly([[4,50],[96,50]],ln)}<ellipse cx="200" cy="265" rx="62" ry="50" ${ln}/><circle cx="200" cy="265" r="3" fill="#eafff3" opacity=".6"/></svg>`})();
const luFace=(p,r,cr,pale="")=>`<span class="luc ${luTier(+p.o)}">${cr?`<span class="lucr2${pale}" aria-hidden="true">${cr}</span>`:""}<span class="lucf"><u>${p.o||"–"}</u><i>${trp(r)}</i></span><b${p.n&&luName(p.n).length>8?' class="long"':""}>${esc(p.n?luName(p.n):"Seç")}</b></span>`;
function luPitch(s,f,names,edit){
  const xy=LU_XY[f].split(",");
  return `<div class="lup${edit?luTight(f):" mini"}">${LU_ART}${LU_F[f].split(",").map((r,i)=>{const [x,y]=xy[i].split(" ").map(Number),pos=`style="left:${luPx(x,y).toFixed(1)}%;top:${y}%"`;
    if(!edit)return `<span class="lus" ${pos}></span>`;
    const p=luInfo(s,names[i]),off=p.g&&p.g!==SQP[r];
    return `<button class="lus${off?" off":""}" ${pos} data-lu="p" data-i="${i}" aria-label="${trp(r)}: ${esc(names[i])}, değiştir">${luFace(p,r,luCrest(s,16),luPale(s.my))}</button>`}).join("")}</div>`;
}
function luLines(s,f,names){
  const roles=LU_F[f].split(",");
  return `<div class="lulines">${[["Hücum",["F"]],["Orta saha",["M"]],["Savunma",["D","K"]]].map(([t,g])=>{const v=luAvg(s,names.filter((n,i)=>g.includes(SQP[roles[i]])));
    return `<div><span>${t}</span><b>${v}</b><s><em style="width:${Math.max(6,Math.min(100,((+v||40)-40)*2))}%"></em></s></div>`}).join("")}</div>`;
}
function luSheet(s,f,names,i){
  const r=LU_F[f].split(",")[i],fit=p=>p.p===r?0:p.g===SQP[r]?1:2,cur=luInfo(s,names[i]);
  const list=[...new Map([...(s.pl||[]).map(p=>({n:p.n})),...squadOf(s.my),...seasonSquad(s,s.my)].map(p=>[p.n,p])).values()].sort((a,b)=>fit(a)-fit(b)||(b.o||0)-(a.o||0));
  const row=p=>{const at=names.indexOf(p.n),d=at!==i&&p.o&&cur.o?p.o-cur.o:null;
    return `<button class="lurow${at===i?" on":""}" data-lu="s" data-n="${esc(p.n)}"><u class="${luTier(+p.o)}">${p.o||"–"}</u><span><b>${esc(p.n)}</b><small>${p.p?trp(p.p):"Sonradan eklenen"}${at>=0?`<em>${at===i?"Seçili":"11’de"}</em>`:""}</small></span>${d==null?"":`<strong class="${d>0?"up":d<0?"dn":""}" aria-label="Reyting farkı">${d>0?"+":""}${d}</strong>`}</button>`};
  return `<div class="lushade" data-lu="c"></div><div class="lusheet"><div class="lusht">${luFace({...cur,n:names[i]},r)}<div><b>${trp(r)} için oyuncu seç</b><small>Farklar ${esc(names[i]?luName(names[i]):"bu mevki")} ile karşılaştırılır</small></div><button data-lu="c" aria-label="Kapat">✕</button></div><div class="lulist">${["Tam mevkisi","Aynı hatta","Mevkisi dışında"].map((t,k)=>{const g=list.filter(p=>fit(p)===k);return g.length?`<h4 class="f${k}">${t}<span>${g.length}</span></h4>${g.map(row).join("")}`:""}).join("")}</div></div>`;
}
/* Önce tüm tam mevkiler, sonra aynı hat, en son boşta kalan */
function luAssign(roles,pool){
  const out=roles.map(()=>""),used=new Set();
  [(p,r)=>p.p===r,(p,r)=>p.g===SQP[r],(p,r)=>r==="GK"||p.g!=="K"].forEach(ok=>roles.forEach((r,i)=>{
    if(out[i])return;const p=pool.find(p=>!used.has(p.n)&&ok(p,r));if(p){out[i]=p.n;used.add(p.n)}}));
  return out;
}
/* En güçlü 11: toplam reytingi en yüksek dağılım (aynı hatta -2, hat dışı -25) */
const LU_MEMO=new Map();
function luBest(s,f){
  return luFit(seasonSquad(s,s.my),f);
}
/* Verilen oyuncu havuzunu dizilişe en uygun şekilde yerleştirir */
function luFit(sq,f){
  const key=f+"|"+sq.map(p=>p.n+p.p+p.o).join();
  if(LU_MEMO.has(key))return LU_MEMO.get(key);
  const roles=LU_F[f].split(","),dp=new Array(2048).fill(-1e9),pick=sq.map(()=>new Int8Array(2048).fill(-1));dp[0]=0;
  sq.forEach((p,k)=>{for(let m=2047;m>=0;m--){if(dp[m]<0)continue;
    roles.forEach((r,i)=>{if(m>>i&1||(r==="GK")!==(p.g==="K"))return;
      const v=dp[m]+100+p.o-(p.p===r?0:p.g===SQP[r]?2:25),t=m|1<<i;
      if(v>dp[t]){dp[t]=v;pick[k][t]=i}})}});
  let m=0;for(let t=1;t<2048;t++)if(dp[t]>dp[m])m=t;
  const names=roles.map(()=>""),res={f,v:dp[m],names};
  for(let k=sq.length-1;k>=0;k--){const i=pick[k][m];if(i>=0){names[i]=sq[k].n;m^=1<<i}}
  LU_MEMO.set(key,res);return res;
}
const luAuto=(s,f)=>[...luBest(s,f).names];
const luBestF=s=>Object.keys(LU_F).map(f=>luBest(s,f)).reduce((a,b)=>b.v>a.v?b:a).f;
/* Sezon ekranındaki ince İlk 11 kartı: mini diziliş, hat güçleri ve ortalama. Dokununca kadro açılır. */
function luMini(f){
  const xy=LU_XY[f].split(",").map(q=>q.split(" ").map(Number)),top=Math.min(...xy.map(q=>q[1]));
  const dots=xy.map(([x,y])=>{const cx=(4+luPx(x,y)*.52).toFixed(1),cy=(1+y*.78).toFixed(1),st=y===top;
    return (st?`<circle cx="${cx}" cy="${cy}" r="5.5" fill="#ffe26c" opacity=".3"/>`:"")+`<circle cx="${cx}" cy="${cy}" r="2.8" fill="${st?"#ffe26c":"#fff"}"/>`}).join("");
  return `<svg class="xi11-p" viewBox="0 0 60 80" aria-hidden="true"><defs><linearGradient id="xiz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2a4a"/><stop offset="1" stop-color="#090c16"/></linearGradient></defs><path d="M7 1H53L59 79H1Z" fill="url(#xiz)" stroke="#f3dc9a"/><path fill="none" stroke="#f3dc9a" stroke-opacity=".3" d="M4 40H56M19 1L18 13H42L41 1M16 79L17 67H43L44 79M21 40a9 7 0 1 0 18 0a9 7 0 1 0-18 0"/>${dots}</svg>`}
function luCard(s){
  if(s._coop||s.my==null)return "";
  const x=luOf(s),f=x&&LU_F[x.f]?x.f:luBestF(s),n=x?x.p.map(q=>q.n):luAuto(s,f),roles=LU_F[f].split(",");
  const line=g=>luAvg(s,n.filter((q,i)=>g.includes(SQP[roles[i]])));
  return `<button class="xi11" data-lu="open" style="--c1:rgb(${cvMacTint(s.my)})"><span class="xi11-top"><span class="xi11-wm" aria-hidden="true">${luCrest(s,50)}</span>${luMini(f)}<span class="xi11-t"><span><b>İLK 11</b><em>${f}</em></span><small>Hücum ${line(["F"])} · Orta ${line(["M"])} · Savunma ${line(["D","K"])}</small></span><span class="xi11-o"><b>${luAvg(s,n)}</b><small>GEN</small></span><span class="xi11-go" aria-hidden="true">›</span></span><span class="xi11-b">Kadro Düzenle</span></button>`;
}
let LU_D=null;
/* mid verilirse yalnız o maçın 11'i düzenlenir, güncel 11 (s.xi) değişmez */
function luOpen(mid){
  const s=cur();if(!s||s.my==null)return;
  const one=mid!=null?(s.mt||[]).find(m=>String(m.id)===String(mid)):null;
  if(mid!=null&&!one)return;
  const x=one&&one.xi?{p:one.xi,f:Object.keys(LU_F).find(k=>LU_F[k]===one.xi.map(q=>q.r).join())}:luOf(s),f=x&&LU_F[x.f]?x.f:luBestF(s),last=one||[...(s.mt||[])].reverse().find(m=>m.xi);
  LU_D={s,f,last,one,names:x?x.p.map(q=>q.n):luAuto(s,f),subs:new Set((last&&last.sub)||[])};
  document.getElementById("lu")?.remove();
  const d=document.createElement("div");d.id="lu";d.className="dlg";d.style.zIndex=999;
  document.body.appendChild(d);
  d.onchange=e=>{const el=e.target;
    if(el.classList.contains("luS"))el.checked?LU_D.subs.add(el.value):LU_D.subs.delete(el.value)};
  luDraw();
}
function luDraw(){
  const {s,f,names,last,subs,pick}=LU_D,el=document.getElementById("lu"),top=el.querySelector(".lubody")?.scrollTop||0;
  const all=[...new Set([...squadOf(s.my).map(p=>p.n),...(s.pl||[]).map(p=>p.n)])];
  const off=names.some((n,i)=>{const g=luInfo(s,n).g;return g&&g!==SQP[LU_F[f].split(",")[i]]});
  const fx=el.querySelector(".luf")?.scrollLeft||0;
  el.innerHTML=`<div class="dbox lubox" role="dialog" aria-label="İlk 11">
  <div class="luh"><span class="lucr">${luCrest(s,32)}</span><h3>${LU_D.one?"Maçın 11’i":"İlk 11"}<small>${esc(LU_D.one?"Rakip: "+LU_D.one.on:(typeof T!=="undefined"&&T[s.my]||{}).n||"")}</small></h3><p><b>${luAvg(s,names)}</b><span>11 ort.</span></p></div>
  <div class="luf">${Object.keys(LU_F).map(k=>`<button class="${k===f?"on":""}" aria-pressed="${k===f}" data-lu="f" data-f="${k}">${k}</button>`).join("")}</div>
  <div class="lubody">${luPitch(s,f,names,true)}<p class="note">${off?"Kırmızı kart: mevkisi dışında.":"Değiştirmek için karta dokun."}</p><button class="lubest" data-lu="best">⚡ En güçlü 11’i getir</button>${luLines(s,f,names)}
  ${last?`<details><summary>${LU_D.one?"Bu maçta":"Son maçta"} sonradan girenler (${esc(last.on)})</summary>${all.filter(n=>!(LU_D.one?names:last.xi.map(q=>q.n)).includes(n)).map(n=>`<label class="chip"><input type="checkbox" class="luS" value="${esc(n)}"${subs.has(n)?" checked":""}> ${esc(n)}</label>`).join("")}</details>`:""}</div>
  <p id="luE" role="alert"></p><div class="lubar"><button data-lu="x">Vazgeç</button><button data-lu="img">Paylaş</button><button class="ok" data-lu="ok">Kaydet</button></div>${pick!=null?luSheet(s,f,names,pick):""}</div>`;
  el.querySelector(".lubody").scrollTop=top;
  /* şerit yerinde kalır; seçili diziliş görünmüyorsa ortaya gelir */
  const bar=el.querySelector(".luf"),on=bar.querySelector(".on");bar.scrollLeft=fx;
  if(on&&(on.offsetLeft<bar.scrollLeft||on.offsetLeft+on.offsetWidth>bar.scrollLeft+bar.clientWidth))bar.scrollLeft=on.offsetLeft-(bar.clientWidth-on.offsetWidth)/2;
}
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-lu]");if(!b)return;
  const a=b.dataset.lu;if(a==="open")return luOpen();
  if(a==="m")return luOpen(b.dataset.id);
  if(a==="f"){LU_D.f=b.dataset.f;LU_D.names=luAssign(LU_F[LU_D.f].split(","),LU_D.names.map(n=>({...luInfo(LU_D.s,n),n})));return luDraw()}
  const d=document.getElementById("lu");
  if(a==="best"){LU_D.f=luBestF(LU_D.s);LU_D.names=luAuto(LU_D.s,LU_D.f);return luDraw()}
  if(a==="p"){LU_D.pick=+b.dataset.i;return luDraw()}
  if(a==="c"){LU_D.pick=null;return luDraw()}
  if(a==="img"){const{s,f,names}=LU_D;
    if(new Set(names.filter(Boolean)).size!==11){d.querySelector("#luE").textContent="11 farklı oyuncu seçmelisin.";return}
    /* görsel penceresi açıkken editör gizlenir, kapanınca render geri getirir */
    return mkImg("ilk11",{name:s.name,s,f,names:names.slice()})}
  if(a==="s"){const N=LU_D.names,i=LU_D.pick,k=N.indexOf(b.dataset.n);if(k>=0)N[k]=N[i];N[i]=b.dataset.n;LU_D.pick=null;return luDraw()}
  if(a==="ok"){
    const {s,f,names,last,subs}=LU_D,roles=LU_F[f].split(",");
    if(new Set(names.filter(Boolean)).size!==11){d.querySelector("#luE").textContent="11 farklı oyuncu seçmelisin.";return}
    const p=names.map((n,i)=>({n,r:roles[i]})),one=LU_D.one;
    const snap=()=>JSON.stringify([s.xi,one&&one.xi,last&&last.sub]),before=snap();
    if(one)one.xi=p;else s.xi={f,p,my:s.my};
    if(last){const inXi=new Set(last.xi.map(q=>nz(q.n)));
      last.sub=[...new Set([...subs,...luNames(last)])].filter(n=>!isKK(n)&&!inXi.has(nz(n)))}
    /* yedek birleştirme yeni olanı s.ut ile seçer */
    if(snap()!==before)s.ut=Date.now();
    save();d.remove();render();return;
  }
  d.remove();
});
