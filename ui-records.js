/* ---------- REKORLAR & RAKİP DOSYASI (v30.11) ---------- */
const rf1=v=>String(Math.round(v*100)/100).replace(".",",");
const recMs=()=>{const M=[];store.seasons.forEach((x,si)=>(x.mt||[]).forEach(m=>{if(m&&m.on&&typeof m.gf=="number"&&typeof m.ga=="number")M.push({m,x,s:x.name,cfg:x.cfg,si})}));return M};
/* Kronolojik maç listesinde pred'i sağlayan en uzun ardışık seri (+ aktif seri) */
function recStreak(M,pred){let best={n:0,a:0,b:0},cur=0,a0=0;
  M.forEach((e,i)=>{if(pred(e.m)){if(!cur)a0=i;cur++;if(cur>best.n)best={n:cur,a:a0,b:i}}else cur=0});
  return Object.assign(best,{act:cur})}
function recSpan(M,a,b){const A=M[a],B=M[b];if(!A||!B)return "";
  if(A.si===B.si)return a===b?`${A.s} · ${A.m.on}`:`${A.s} · ${A.m.on} → ${B.m.on}`;
  return `${A.s} → ${B.s}`}
const recRd=(m,cfg)=>m.rd==="Grup"?(isUcl(cfg)?"Lig Aşaması":isLg(cfg)?"Lig":"Grup"):m.rd;
function recTile(lbl,ic,cls,title,sub,right,rc,act,tcol){
  const tag=act?"button":"div",at=act?` data-a="${act.a}" data-v="${esc(act.v)}"`:"";
  const cc=tcol?` style="--tc1:${tcol[0]};--tc2:${tcol[1]}"`:"";
  return `<${tag} class="rec-tile ${cls}${tcol?" tcl":""}"${at}${cc}><span class="reci">${XGI[ic]||XGI.pts}</span><div class="recm"><span class="recl">${lbl}</span>${title}<small>${sub}</small></div><span class="rec-sc ${rc}">${right}</span></${tag}>`}
const recOppTitle=n=>{const ti=ixOf(n);return `<b class="rb">${ti!=null&&T[ti]?badge(ti,18):""}<span>${esc(n)}</span></b>`};
const recMatchTile=(lbl,ic,cls,e)=>{const r=mres(e.m),rd=recRd(e.m,e.cfg),ti=ixOf(e.m.on),tc=null;
  return recTile(lbl,ic,cls,recOppTitle(e.m.on),`${esc(e.s)}${rd?" · "+esc(rd):""}`,`${e.m.gf}–${e.m.ga}`,r,{a:"rdos",v:e.m.on},tc)};
function recSeasonTiles(){
  const R=store.seasons.map(x=>({x,o:tally(x.mt||[])})).filter(e=>e.o.n>=4);
  if(!R.length)return "";
  const pick=(f,asc)=>R.reduce((a,b)=>(asc?f(b)<f(a):f(b)>f(a))?b:a);
  const gfB=pick(e=>e.o.gf),daB=pick(e=>e.o.ga/e.o.n,true),wrB=pick(e=>e.o.w/e.o.n),csB=pick(e=>e.o.cs),adB=pick(e=>e.o.gf-e.o.ga);
  const tmOf=x=>x.my!=null&&T[x.my]?` <span class="rec-tm">(${esc(T[x.my].n)})</span>`:"";
  const row=(lbl,ic,cls,e,val,sub)=>recTile(lbl,ic,cls,`<b>${esc(e.x.name)}${tmOf(e.x)}</b>`,sub,val,"w");
  return row("En Çok Gol Atılan Sezon","fin","emr",gfB,gfB.o.gf,`${gfB.o.n} maçta ${rf1(gfB.o.gf/gfB.o.n)} gol/maç`)+
    row("En Sağlam Savunma","def","sky",daB,rf1(daB.o.ga/daB.o.n),`${daB.o.ga} gol yedin · ${daB.o.cs} temiz kasa`)+
    row("En Yüksek Galibiyet Oranı","pts","gold",wrB,"%"+Math.round(wrB.o.w/wrB.o.n*100),`${gbmT(wrB.o)} · ${wrB.o.n} maç`)+
    (csB.o.cs>0?row("En Çok Temiz Kasa","ctrl","sky",csB,csB.o.cs,`${csB.o.n} maçta`):"")+
    row("En İyi Averaj","shot","emr",adB,(adB.o.gf-adB.o.ga>0?"+":"")+(adB.o.gf-adB.o.ga),`${adB.o.gf} attı · ${adB.o.ga} yedi`)}
function recOppTiles(){
  const L=oppData();if(!L.length)return "";
  const mx=(f,min)=>{const c=L.filter(o=>o.m.length>=(min||2));return c.length?c.reduce((a,b)=>f(b)>f(a)?b:a):null};
  const ku=mx(o=>o.w*1000+(o.gf-o.ga)),ka=mx(o=>o.l*1000+(o.ga-o.gf)),gA=mx(o=>o.gf),gY=mx(o=>o.ga),kr=mx(o=>o.m.length,3);
  const t=(lbl,ic,cls,o,val,rc,sub)=>o?recTile(lbl,ic,cls,recOppTitle(o.n),sub,val,rc,{a:"rdos",v:o.n},(ixOf(o.n)!=null&&T[ixOf(o.n)])?teamCols(ixOf(o.n)):null):"";
  return t("Kurbanın","pts","emr",ku&&ku.w>0?ku:null,ku?ku.w+"G":"","w",ku?`${ku.m.length} maçta ${gbmT(ku)} · ${ku.gf}–${ku.ga}`:"")+
    t("Kâbusun","def","gold",ka&&ka.l>0?ka:null,ka?ka.l+"M":"","l",ka?`${ka.m.length} maçta ${gbmT(ka)} · ${ka.gf}–${ka.ga}`:"")+
    t("En Çok Gol Attığın Rakip","shot","sky",gA&&gA.gf>0?gA:null,gA?gA.gf:"","w",gA?`${gA.m.length} maçta ${rf1(gA.gf/gA.m.length)} gol/maç`:"")+
    t("En Çok Gol Yediğin Rakip","ctrl","sky",gY&&gY.ga>0?gY:null,gY?gY.ga:"","l",gY?`${gY.m.length} maçta ${rf1(gY.ga/gY.m.length)} gol/maç`:"")+
    t("En Sık Karşılaştığın","hak","gold",kr,kr?kr.m.length+"×":"","d",kr?`${gbmT(kr)} · ${kr.gf}–${kr.ga}`:"")}
function recStreakRows(M){
  const D=[["Galibiyet Serisi","emr",m=>mres(m)=="w"],["Yenilmezlik Serisi","sky",m=>mres(m)!="l"],["Gol Atma Serisi","gold",m=>m.gf>0],["Gol Yememe Serisi","sky",m=>m.ga==0],["Mağlubiyet Serisi","wr",m=>mres(m)=="l"]];
  return D.map(([lbl,cls,f])=>{const s=recStreak(M,f);if(!s.n)return "";
    const live=s.act>0&&s.act===s.n;
    return `<div class="rec-str ${cls}"><b>${s.n}</b><div class="rsm"><span class="recl">${lbl}</span><small>${esc(recSpan(M,s.a,s.b))}</small></div>${s.act>0?`<span class="rsa${live?" live":""}">${live?"SÜRÜYOR":"şu an "+s.act}</span>`:""}</div>`}).join("")}
function recCard(){
  const M=recMs(),S=store.seasons;
  if(!M.length)return `<div class="card pglass prec"><h3>Rekorlar</h3>${emp("Maç sonuçları girildikçe rekorlar burada toplanır.")}</div>`;
  const best=(f)=>M.reduce((a,b)=>f(b)>f(a)||(f(b)===f(a)&&f(a)>0&&b.m.gf>a.m.gf)?b:a);
  const bw=best(e=>mres(e.m)=="w"?e.m.gf-e.m.ga:-99),bl=best(e=>mres(e.m)=="l"?e.m.ga-e.m.gf:-99),mg=best(e=>e.m.gf+e.m.ga),ms=best(e=>e.m.gf),my=best(e=>e.m.ga);
  const T0=tally(M.map(e=>e.m)),wsr=recStreak(M,m=>mres(m)=="w"),usr=recStreak(M,m=>mres(m)!="l");
  const P=[],add=(...a)=>(P.push(a),"");(mres(bw.m)=="w"&&bw.m.gf>bw.m.ga?add("En Büyük Galibiyet","pts","gold",bw):"")+
    (mres(bl.m)=="l"&&bl.m.ga>bl.m.gf?add("En Ağır Mağlubiyet","def","wr",bl):"")+
    add("En Çok Gol Atılan Maç","shot","sky",mg)+
    add("En Çok Attığın Gol","fin","emr",ms)+
    (my.m.ga>0?add("En Çok Yediğin Gol","ctrl","wr",my):"");
  const tiles=P.filter((p,i)=>P.findIndex(q=>q[3].m===p[3].m)===i).map(p=>recMatchTile(P.filter(q=>q[3].m===p[3].m).map(q=>q[0]).reverse().join(" · "),p[1],p[2],p[3])).join("");
  const kpis=`<div class="rec-kpi">`+
    `<div class="rkpi emr${wsr.n?"":" z"}"><b>${wsr.n}</b><span>Galibiyet Serisi</span></div>`+
    `<div class="rkpi sky${usr.n?"":" z"}"><b>${usr.n}</b><span>Yenilmezlik</span></div>`+
    `<div class="rkpi gold${T0.cs?"":" z"}"><b>${T0.cs}</b><span>Temiz Kasa</span></div>`+
    `</div>`;
  const bs=S.filter(x=>x.res).sort((a,b)=>(b.res.st===7)-(a.res.st===7)||isLg(a.cfg)-isLg(b.cfg)||b.res.st-a.res.st||(b.ts.w||0)-(a.ts.w||0))[0];
  const bestH=bs?`<div class="rec-best"><span class="reci">${XGI.pts}</span><div><span class="recl">En İyi Sezon</span><b>${esc(bs.name)} · ${esc(rlb(bs.res,bs.cfg,bs.grk))}</b></div></div>`:"";
  /* Krallık kartlarıyla aynı başlık (tsFold): kapalıyken öne çıkan rekor görünür */
  const bwOk=mres(bw.m)=="w"&&bw.m.gf>bw.m.ga;
  const main=tsFold("main","trophy","gold","Rekorlar",bwOk?`En büyük galibiyet ${bw.m.gf}–${bw.m.ga} · ${esc(bw.m.on)}`:`${M.length} maç · ${S.length} sezon`,
    `<div class="tsf-n">${M.length} maç · ${S.length} sezon</div><div class="rec-list">${tiles}</div>${kpis}${bestH}`);
  const strk=tsFold("strk","flame","emr","Seri Rekorları",wsr.n?`${wsr.n} maçlık galibiyet serisi`:"Kariyer boyunca en uzun seriler",`<div class="rec-strs">${recStreakRows(M)}</div>`);
  const st1=recSeasonTiles(),top=st1?S.map(x=>({x,o:tally(x.mt||[])})).filter(e=>e.o.n>=4).reduce((a,b)=>b.o.gf>a.o.gf?b:a):null;
  const seas=st1?tsFold("seas","spark","sky","Sezon Rekorları",`${esc(top.x.name)} · ${top.o.gf} gol`,`<div class="tsf-n">En az 4 maçlık sezonlar arasında</div><div class="rec-list">${st1}</div>`):"";
  const ot=recOppTiles(),kur=ot?oppData().filter(o=>o.m.length>=2&&o.w>0).sort((a,b)=>b.w*1000+(b.gf-b.ga)-(a.w*1000+(a.gf-a.ga)))[0]:null;
  const opp=ot?tsFold("opp","radar","emr","Rakip Rekorları",kur?`Kurbanın ${esc(kur.n)} · ${kur.w}G`:"Bir rakibe dokun, dosyasını aç",`<div class="tsf-n">Bir rakibe dokun, dosyasını aç</div><div class="rec-list">${ot}</div>`):"";
  return main+strk+seas+opp}

/* Açık/kapalı durumu yeniden çizimde korunur; varsayılan kapalı */
const recFold=(key,cls,head,body)=>`<details class="${cls} pfold"${st.fo&&st.fo[key]?" open":""} ontoggle="(st.fo=st.fo||{}).${key}=this.open"><summary>${head}</summary>${body}</details>`;

/* ---------- RAKİP DOSYASI (diyalog) ---------- */
function rdosData(name,scope){
  const cs=store.seasons.find(x=>x.id==store.cur),all=allM().filter(e=>e.m.on===name);
  const hasCur=!!(cs&&all.some(e=>e.x.id===cs.id));
  const L=scope==="s"&&hasCur?all.filter(e=>e.x.id===cs.id):all;
  const ML=L.map(e=>e.m),o=tally(ML),n=o.n;
  const pts=ML.reduce((a,m)=>a+({w:3,d:1,l:0})[mres(m)],0);
  const wins=L.filter(e=>e.m.gf>e.m.ga),loss=L.filter(e=>e.m.ga>e.m.gf);
  const bw=wins.length?wins.reduce((a,b)=>(b.m.gf-b.m.ga)>(a.m.gf-a.m.ga)?b:a):null;
  const bl=loss.length?loss.reduce((a,b)=>(b.m.ga-b.m.gf)>(a.m.ga-a.m.gf)?b:a):null;
  const bySeason=[];const idx=new Map();
  L.forEach(e=>{let g=idx.get(e.x.id);if(!g){g={x:e.x,ms:[]};idx.set(e.x.id,g);bySeason.push(g)}g.ms.push(e.m)});
  const stk=streaks(ML),allML=all.map(e=>e.m),ca=tally(allML);
  const cur0=cs?tally((cs.mt||[]).filter(m=>m.on===name)):null;
  return{name,scope:hasCur&&scope==="s"?"s":"k",hasCur,L,ML,o,n,pts,ppm:n?pts/n:0,bw,bl,bySeason,stk,career:ca,careerPpm:ca.n?allML.reduce((a,m)=>a+({w:3,d:1,l:0})[mres(m)],0)/ca.n:0,curO:cur0,all:all.length}}
function rdosDlg(){
  const name=st.rdos;if(!name)return "";
  const d=rdosData(name,st.rdsc||"k");if(!d.all)return "";
  const ti=ixOf(name),t=ti!=null?T[ti]:null,cb=t?teamCols(ti):null;
  const sty=cb?` style="--pc1:${cb[0]};--pc2:${cb[1]}"`:"";
  const o=d.o,ad=o.gf-o.ga,adS=(ad>0?"+":"")+ad;
  const tabs=`<div class="stabs seg2 pimg-tabs" role="tablist" aria-label="Kapsam"><button class="chip ${d.scope==="k"?"on":""}" role="tab" aria-selected="${d.scope==="k"}" data-a="rdsc" data-v="k">Kariyer</button><button class="chip ${d.scope==="s"?"on":""}" role="tab" aria-selected="${d.scope==="s"}" data-a="rdsc" data-v="s"${d.hasCur?"":" disabled"}>Bu Sezon</button></div>`;
  const kpis=`<div class="pset-kpi" style="margin-top:10px"><div class="pk2 emr"><b>${o.w}-${o.d}-${o.l}</b><span>G-B-M</span></div><div class="pk2 sky"><b>${o.gf}–${o.ga}</b><span>Gol (${adS})</span></div><div class="pk2 sky"><b>${rf1(d.ppm)}</b><span>Puan / Maç</span></div></div>`;
  const pills=`<div class="dnamets" style="margin:0 0 10px"><span class="dnam"><b>${d.n}</b><em>Maç</em></span><span class="dnam pos"><b>%${d.n?Math.round(o.w/d.n*100):0}</b><em>Galibiyet</em></span><span class="dnam"><b>${o.cs}</b><em>Temiz Kasa</em></span><span class="dnam${d.stk.w?" pos":d.stk.nl?" neg":""}"><b>${d.stk.w||d.stk.nl||0}</b><em>${d.stk.w?"Galibiyet Serisi":"Galibiyetsiz"}</em></span></div>`;
  let cmp="";
  if(d.scope==="s"&&d.career.n>d.n){const df=d.ppm-d.careerPpm;cmp=`<div class="note" style="margin:0 0 10px">Bu sezon <b>${rf1(d.ppm)}</b> puan/maç · kariyerinde <b>${rf1(d.careerPpm)}</b> ${Math.abs(df)>=.4?(df>0?"— bu sezon ona karşı daha iyisin.":"— bu sezon ona karşı daha zorlandın."):"— benzer seviyede."}</div>`}
  else if(d.scope==="k"&&d.hasCur&&d.curO&&d.curO.n&&d.career.n>d.curO.n){const cp=(d.curO.w*3+d.curO.d)/d.curO.n,df=cp-d.careerPpm;cmp=`<div class="note" style="margin:0 0 10px">Bu sezon <b>${rf1(cp)}</b> puan/maç · kariyer ortalaman <b>${rf1(d.careerPpm)}</b>${Math.abs(df)>=.4?(df>0?" — formdasın.":" — bu sezon daha zorlandın."):"."}</div>`}
  const bar=d.n?`<div style="margin:0 0 10px">${sbar(o)}</div>`:"";
  const LT={w:"G",d:"B",l:"M"},last=d.L.slice(-5);
  const form=last.length?`<div class="pl-sec"><div class="pset-lbl">Son ${last.length} Maç</div><div class="mfr">${last.map(e=>`<div class="mfc" title="${esc(e.s||e.x.name)}"><i class="${mres(e.m)}">${LT[mres(e.m)]}</i><span>${e.m.gf}-${e.m.ga}</span></div>`).join("")}</div></div>`:"";
  const hl=(lbl,e,r)=>e?`<div class="rec-tile ${r==="w"?"emr":"wr"}"><span class="reci">${XGI[r==="w"?"pts":"def"]}</span><div class="recm"><span class="recl">${lbl}</span><b>${esc(e.x.name)}</b><small>${esc(recRd(e.m,e.x.cfg)||"")}</small></div><span class="rec-sc ${r}">${e.m.gf}–${e.m.ga}</span></div>`:"";
  const hls=(d.bw||d.bl)?`<div class="pl-sec"><div class="pset-lbl">Uçlar</div><div class="rec-list">${hl("En Büyük Galibiyet",d.bw,"w")}${hl("En Ağır Mağlubiyet",d.bl,"l")}</div></div>`:"";
  const seas=d.bySeason.length?`<div class="pl-sec"><div class="pset-lbl">Sezon Sezon</div>${d.bySeason.map(g=>{const so=tally(g.ms);return `<div class="row"><span class="n"><b>${esc(g.x.name)}</b><small class="pm"> ${g.ms.map(m=>`${m.gf}–${m.ga}`).join(" · ")}</small></span><span class="gbm pgbm"><i class="w${so.w?"":" z"}">${so.w}G</i><i class="d${so.d?"":" z"}">${so.d}B</i><i class="l${so.l?"":" z"}">${so.l}M</i></span></div>`}).join("")}</div>`:"";
  const sub=t?`${fl(t.c)} GEN ${t.o}${d.scope==="k"&&d.bySeason.length>1?" · "+d.bySeason.length+" sezonda":""}`:"Rakip dosyası";
  return `<div class="dlg ti"><button class="tibk" data-a="no" aria-label="Kapat"></button><div class="dbox tisheet plsheet"${sty} role="dialog" aria-modal="true" aria-label="${esc(name)} rakip dosyası">`+
    `<div class="tih">${ti!=null?badge(ti,46):`<span class="aci">${UICO.radar}</span>`}<div class="tim"><b>${esc(name)}</b><span>${sub}</span></div><div class="tmo2"><b>${d.all}</b><i>MAÇ</i></div></div>`+
    tabs+(d.n?kpis+pills+cmp+bar+form+hls+seas:`<div class="note">Bu sezon bu rakiple maç yok.</div>`)+
    `<div class="bar"><button class="btn p" data-a="no" style="flex:1">Kapat</button></div></div></div>`}
