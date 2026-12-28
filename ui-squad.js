/* ---------- OYUNCU ADI TAMAMLAMA / KADRO TAŞIMA ---------- */
/* ---------- KADRO: İNCELE, OYUNCU EKLE, GOL ATANLAR ---------- */
const SQL={K:"Kaleciler",D:"Defans",M:"Orta saha",F:"Forvet"};

const pmeta=(s,n)=>{const p=sqFind(s.my,n);if(p)return ` <small class="pm">${trp(p.p)}</small>`;const a=sqFindAny(n);return a?` <small class="pm">${trp(a.p.p)} · transfer (${esc(T[a.i].n)})</small>`:` <small class="pm">transfer</small>`};
const sqChips=(a,c)=>`<div class="cw">${[["A","Hepsi"],["F","Forvet"],["M","Orta saha"],["D","Defans"],["K","Kaleci"]].map(([k,l])=>`<button class="chip${c==k?" on":""}" data-a="${a}" data-v="${k}">${l}</button>`).join("")}</div>`;
function tiActiveSeason(){
  if(st.coopMode&&typeof coopState==="function"){
    const cs=coopState();
    if(cs&&cs.t){
      if(cs.t.G)return coopAsPosterSeason(cs);
      return Object.assign({},cs.t,{my:cs.hTi,mt:[],_coop:true,_gTi:cs.gTi,_gMt:[],_hName:cs.hName,_gName:cs.gName,_st2:{players:[],teams:[]}});
    }
  }
  return cur();
}
function tiSeasonStats(s,ti){
  const map=nob();
  if(!s||ti==null)return map;
  if(s._coop&&s._st2){
    (s._st2.players||[]).forEach(p=>{
      if(p.ti===ti&&(p.g||p.a||p.mom))map[nz(p.n)]={n:p.n,g:p.g||0,a:p.a||0,mom:p.mom||0};
    });
    return map;
  }
  if(ti===s.my){
    (s.pl||[]).forEach(p=>{
      if(!p||!p.n||isKK(p.n))return;
      const g=+p.g||0,a=+p.a||0,mom=+p.mom||0;
      if(g||a||mom)map[nz(p.n)]={n:p.n,g,a,mom};
    });
    return map;
  }
  const hasSim=s.G&&((s.mt||[]).length||(s.sim&&(s.sim.w>0||Object.keys(s.sim.ko||{}).length)));
  if(hasSim){
    tourneyStats(s).players.forEach(p=>{
      if(p.ti===ti&&(p.g||p.a||p.mom))map[nz(p.n)]={n:p.n,g:p.g||0,a:p.a||0,mom:p.mom||0};
    });
  }
  return map;
}
function teamOrderLine(arr,role){
  if(!Array.isArray(arr)||arr.length<2)return arr||[];
  const L=arr.slice();
  if(role==="F"){
    const w=p=>/^(LW|LF)$/.test(p.p)?0:/^(RW|RF)$/.test(p.p)?2:1;
    return L.sort((a,b)=>w(a)-w(b)||b.o-a.o);
  }
  if(role==="D"){
    const w=p=>/^(LB|LWB)$/.test(p.p)?0:/^(RB|RWB)$/.test(p.p)?2:1;
    return L.sort((a,b)=>w(a)-w(b)||b.o-a.o);
  }
  if(role==="M"){
    if(L.length===5){
      const wideL=L.filter(p=>p.p==="LM"||p.p==="LW"),wideR=L.filter(p=>p.p==="RM"||p.p==="RW");
      const cams=L.filter(p=>p.p==="CAM"),pivs=L.filter(p=>p.p==="CDM"||p.p==="CM");
      const rest=L.filter(p=>!wideL.includes(p)&&!wideR.includes(p)&&!cams.includes(p)&&!pivs.includes(p));
      const slot=[null,null,null,null,null];
      if(wideL.length)slot[0]=wideL.shift();
      if(wideR.length)slot[4]=wideR.shift();
      const rem=[...wideL,...wideR,...cams,...pivs,...rest];
      const camI=rem.findIndex(p=>p.p==="CAM");
      if(camI>=0)slot[2]=rem.splice(camI,1)[0];
      [1,3,2,0,4].forEach(idx=>{if(!slot[idx]&&rem.length)slot[idx]=rem.shift()});
      return slot.filter(Boolean);
    }
    if(L.length===4){
      const w=p=>/^(LM|LW)$/.test(p.p)?0:/^(RM|RW)$/.test(p.p)?3:/^(CDM)$/.test(p.p)?1:2;
      return L.sort((a,b)=>w(a)-w(b)||b.o-a.o);
    }
    if(L.length===3){
      const out=L.sort((a,b)=>(a.p==="LM"?0:a.p==="RM"?2:1)-(b.p==="LM"?0:b.p==="RM"?2:1)||b.o-a.o);
      const cdmI=out.findIndex(p=>p.p==="CDM");
      if(cdmI===0||cdmI===2){const tmp=out[1];out[1]=out[cdmI];out[cdmI]=tmp}
      return out;
    }
    const w=p=>/^(LM|CDM)$/.test(p.p)?0:/^(RM|CAM)$/.test(p.p)?2:1;
    return L.sort((a,b)=>w(a)-w(b)||b.o-a.o);
  }
  return L;
}
/* Kadro penceresinin 11'i: kendi takımında İlk 11 ekranındakiyle aynı, diğerlerinde varsayılan 11 */
function teamXiData(i,s){
  const L=squadOf(i);if(!L.length)return null;
  const own=!!s&&!s._coop&&i===s.my;
  let f,names,saved=false,pool=L;
  if(own){
    const x=luOf(s);saved=!!x;
    f=x&&LU_F[x.f]?x.f:luBestF(s);
    names=x?x.p.map(q=>q.n):luAuto(s,f);
    pool=seasonSquad(s,i);
  }else{
    const xi=L.filter(p=>p.t==="S").slice(0,11),used=new Set(xi.map(p=>p.n));
    L.filter(p=>!used.has(p.n)).sort((a,b)=>(a.t==="B"?0:1)-(b.t==="B"?0:1)||b.o-a.o).forEach(p=>{if(xi.length<11)xi.push(p)});
    /* eşit uyumda 11'in defans-orta saha-forvet sayısına en yakın diziliş */
    const cnt=g=>xi.filter(p=>p.g===g).length;
    const gap=k=>{const R=LU_F[k].split(",");return["D","M","F"].reduce((a,g)=>a+Math.abs(R.filter(r=>SQP[r]===g).length-cnt(g)),0)};
    const best=Object.keys(LU_F).map(k=>luFit(xi,k)).reduce((a,b)=>b.v>a.v||(b.v===a.v&&gap(b.f)<gap(a.f))?b:a);
    f=best.f;names=best.names;
  }
  const info=n=>pool.find(p=>p.n===n)||L.find(p=>p.n===n)||{n};
  const inXi=new Set(names.filter(Boolean));
  const ovr=names.map(n=>+info(n).o).filter(Boolean);
  const bench=(own?pool.filter(p=>!inXi.has(p.n)&&p.t!=="R"&&(p.t==="B"||p.t==="S")):L.filter(p=>p.t==="B"&&!inXi.has(p.n))).sort((a,b)=>b.o-a.o);
  return{f,names,info,own,saved,bench,xo:ovr.length?ovr.reduce((a,v)=>a+v,0)/ovr.length:0};
}
function teamPitchHtml(i,s){
  const xi=teamXiData(i,s);if(!xi)return `<div class="note">Bu takım için kadro verisi yok.</div>`;
  const stMap=tiSeasonStats(s,i),R=LU_F[xi.f].split(","),XY=LU_XY[xi.f].split(","),cr=badge(i,16),pale=luPale(i);
  const who=n=>`data-a="tpinfo" data-n="${esc(n)}" data-i="${i}" data-s="${s.id}"`;
  const nodes=R.map((r,k)=>{
    const n=xi.names[k];if(!n)return "";
    const p=xi.info(n),ps=stMap[nz(n)],[x,y]=XY[k].split(" ").map(Number);
    const lbl=!ps?"":ps.g||ps.a?[ps.g?ps.g+"G":"",ps.a?ps.a+"A":""].filter(Boolean).join("<i>·</i>"):ps.mom?ps.mom+"★":"";
    const off=p.g&&p.g!==SQP[r];
    return `<button class="lus xc${off?" off":""}" style="left:${luPx(x,y).toFixed(1)}%;top:${y}%" ${who(n)} aria-label="${esc(n)} (${trp(r)}, ${p.o||"–"} GEN)">${luFace(p,r,cr,pale)}${lbl?`<span class="xcs">${lbl}</span>`:""}</button>`;
  }).join("");
  const benchHtml=xi.bench.length
    ? `<div class="xi-bench"><div class="xi-bh"><span>Yedek Kulübesi</span><small>${xi.bench.length} oyuncu · dokunarak detay gör</small></div><div class="xi-bchips">`+
      xi.bench.map(p=>{
        const ps=stMap[nz(p.n)];
        const stTag=ps?` <em>${ps.g?ps.g+"G":""}${ps.a?(ps.g?" ":"")+ps.a+"A":""}</em>`:"";
        return `<button class="xi-bc" ${who(p.n)}><i class="xi-bp p-${p.g}">${esc(trp(p.p))}</i><span>${esc(totsDispName(p.n,3))}</span><b>${p.o}</b>${stTag}</button>`;
      }).join("")+`</div></div>`
    : "";
  return `<div class="xiw tixi"><div class="tixh"><b>${xi.f}</b><span>${xi.own?(xi.saved?"Kayıtlı 11’in":"En güçlü 11"):"Varsayılan 11"}</span><em>11 ort. <strong>${Math.round(xi.xo)||"–"}</strong></em></div>`+
    `<div class="lup xip${luTight(xi.f)}" role="region" aria-label="${esc(T[i].n)} İlk 11 (${xi.f})">${LU_ART}${nodes}</div></div>`+benchHtml;
}
function tiBody(i){
  const L=squadOf(i),f=st.tif||"A",tq=nz(st.tiq||""),s=tiActiveSeason();
  if(!L.length)return `<div class="note">Bu takım için kadro verisi yok.</div>`;
  const stMap=tiSeasonStats(s,i),inXi=new Set((teamXiData(i,s)||{names:[]}).names);
  const row=p=>{
    const ps=stMap[nz(p.n)];
    const bdg=ps?`<span class="sqst" aria-label="Sezon istatistiği">${ps.g?`<i class="sg">${ps.g}G</i>`:""}${ps.a?`<i class="sa">${ps.a}A</i>`:""}${ps.mom?`<i class="sm">${ps.mom}★</i>`:""}</span>`:"";
    return `<button class="sqr sqr-btn${p.t=="R"?" rz":""}${ps?" hasst":""}" data-a="tpinfo" data-n="${esc(p.n)}" data-i="${i}" data-s="${s.id}"><span class="sqn">${p.j||""}</span><span class="sqm"><span class="sqnm">${esc(p.n)}${inXi.has(p.n)?`<i class="xi" aria-label="İlk 11">●</i>`:""}</span>${bdg}</span><span class="sqp p-${p.g}">${trp(p.p)}</span><span class="sqa">${p.a}</span><span class="sqo">${rb(p.o)}</span></button>`;
  };
  let body="";
  ["K","D","M","F"].filter(g=>f=="A"||f==g).forEach(g=>{const G=L.filter(p=>p.g==g&&(!tq||nz(p.n).includes(tq)));if(G.length)body+=`<div class="rt">${SQL[g]} <small>${G.length}</small></div>`+G.map(row).join("")});
  return body+(tq&&body.indexOf("sqr")<0?`<div class="note">Bu kadroda “${esc(st.tiq)}” bulunamadı.</div>`:"");
}
function tiCareerStrip(i){
  const managed=store.seasons.filter(x=>x&&x.my===i);
  const hh=typeof h2h==="function"?h2h(i):null;
  if(!managed.length&&!hh)return "";
  const chips=[];
  if(managed.length){
    const finM=managed.filter(x=>x.res);
    const chN=finM.filter(x=>x.res.st===7).length;
    const bestS=finM.slice().sort((a,b)=>b.res.st-a.res.st)[0];
    const bestHtml=chN?`${chN} ${uiIco("trophy")}`:esc(bestS?stTxt(bestS.cfg,bestS.res.st).trim():"Aktif");
    chips.push(`<span class="ti-mc"><em>Yönettiğin</em><b>${managed.length} sezon</b><i>${bestHtml}</i></span>`);
  }
  if(hh){
    const o=hh.o;
    chips.push(`<span class="ti-mc"><em>Karşılaşma</em><b>${o.w}G ${o.d}B ${o.l}M</b><i>${o.gf}–${o.ga}</i></span>`);
  }
  return `<div class="ti-mem">${chips.join("")}</div>`;
}
function tiDlg(){
  const i=st.ti;if(i==null||!T[i])return "";
  const s=tiActiveSeason(),r=RT(s,i),L=squadOf(i),f=st.tif||"A",tiv=st.tiv==="list"?"list":"xi";
  const cb=bspec(i),sty=cb?` style="--pc1:${cb.c1};--pc2:${cb.c2}"`:"";
  let tag="";
  if(s._coop){
    if(i===s.my)tag=` · <b>★ ${esc(s._hName||"Kurucu")}</b>`;
    else if(s._gTi!=null&&i===s._gTi)tag=` · <b>◆ ${esc(s._gName||"Misafir")}</b>`;
  }else{
    const mine=i===s.my,riv=!mine&&s.my!=null&&rivals(s).includes(i);
    tag=mine?` · <b>Senin takımın</b>`:riv?` · <b>Grup rakibin</b>`:"";
  }
  const xd=teamXiData(i,s),ag=L.length?L.reduce((a,p)=>a+p.a,0)/L.length:0,xo=xd?xd.xo:0;
  const stVals=Object.values(tiSeasonStats(s,i));
  const topSc=stVals.filter(x=>x.g>0).sort((a,b)=>b.g-a.g||b.a-a.a)[0];
  const topAs=stVals.filter(x=>x.a>0).sort((a,b)=>b.a-a.a||b.g-a.g)[0];
  const snStrip=stVals.length?`<div class="ti-sn"><span class="ti-snl">${esc(s.name)}</span>${topSc?`<span class="sqst"><i class="sg">${esc(topSc.n)} · ${topSc.g}G</i></span>`:""}${topAs?`<span class="sqst"><i class="sa">${esc(topAs.n)} · ${topAs.a}A</i></span>`:""}</div>`:"";
  const swBar=L.length?`<div class="stabs seg2" style="margin:10px 0 8px" role="tablist" aria-label="Kadro görünümü"><button class="chip ui-btn ${tiv==="xi"?"on":""}" role="tab" aria-selected="${tiv==="xi"}" data-a="tiv" data-v="xi">${uiIco("ball")}<span>İlk 11 Saha</span></button><button class="chip ui-btn ${tiv==="list"?"on":""}" role="tab" aria-selected="${tiv==="list"}" data-a="tiv" data-v="list">${uiIco("list")}<span>Tam Kadro (${L.length})</span></button></div>`:"";
  const content=!L.length
    ? `<div class="note">Bu takım için kadro verisi yok.</div>`
    : (tiv==="xi"
      ? teamPitchHtml(i,s)+`<div class="note" style="margin:8px 0 0">${xd.own?"Simülasyonlarda takımın varsayılan 11’i ve yedek kulübesi baz alınır.":"Simülasyonlarda bu 11 ve yedek kulübesi baz alınır."} Oyuncuya dokunarak sezon maç dökümünü görebilirsin.</div>`
      : `<div class="note" style="margin:2px 0 4px">${L.length} oyuncu · yaş ort. ${fx(ag)} · ilk 11 ort. ${fx(xo)}</div>${sqChips("tif",f)}<input id="tiq" class="f" type="search" placeholder="Kadroda oyuncu ara" value="${esc(st.tiq||"")}" autocomplete="off" aria-label="Kadroda oyuncu ara"><div class="sqh"><span class="sqn">No</span><span class="sqm">Oyuncu</span><span class="sqp">Poz</span><span class="sqa">Yaş</span><span class="sqo">GEN</span></div><div id="tiL">${tiBody(i)}</div><div class="note">● ilk 11 · soluk satırlar rezerv · oyuncuya dokunarak sezon detayını görebilirsin.</div>`);
  return `<div class="dlg ti"><button class="tibk" data-a="no" aria-label="Kapat"></button><div class="dbox tisheet plsheet"${sty} role="dialog" aria-label="${esc(T[i].n)} kadrosu"><div class="tih">${badge(i,46)}<div class="tim"><b>${esc(T[i].n)}</b><span>${fl(T[i].c)} ${CN[T[i].c][0]}${tag}</span></div><div class="tmo2"><b class="g ${rtc(r.g)}">${r.g}</b><i>GEN</i></div></div><div class="tix"><span>HÜC<b>${r.a}</b></span><span>ORT<b>${r.o}</b></span><span>DEF<b>${r.d}</b></span></div>${tiCareerStrip(i)}${snStrip}${!s._coop&&i===s.my?`<button class="btn" data-lu="open">11’i Düzenle</button>`:""}${swBar}${content}<div class="bar"><button class="btn p" data-a="no" style="flex:1">Kapat</button></div></div></div>`}
let ALLDL_DONE=false;
function ensureAllPlayersDatalist(){
  if(ALLDL_DONE)return;const dl=$("allpl");if(!dl)return;
  const seen=new Set(),out=[];
  pidx().slice().sort((a,b)=>b.p.o-a.p.o).forEach(o=>{const k=nz(o.p.n);if(!seen.has(k)){seen.add(k);out.push(`<option value="${esc(o.p.n)}">${esc(T[o.i].n)} · ${o.p.p} ${o.p.o}</option>`)}});
  dl.innerHTML=out.join("");ALLDL_DONE=true}
document.addEventListener("focusin",e=>{if(e.target&&e.target.getAttribute&&e.target.getAttribute("list")=="allpl")ensureAllPlayersDatalist()});
function trBox(kind,s){
  const ti=st.trtm!=null?st.trtm:(st.mop!=null&&st.mop!==s.my?st.mop:(s.my===0?1:0)),tL=squadOf(ti),ord="FMDK";
  const tOpts=T.map((t,idx)=>({t,idx})).filter(o=>o.idx!==s.my).sort((a,b)=>TR_CMP(a.t.n,b.t.n)).map(({t,idx})=>`<option value="${idx}" ${idx===ti?"selected":""}>${esc(t.n)} (${t.c} · ${t.g})</option>`).join("");
  const pOpts=tL.slice().sort((a,b)=>ord.indexOf(a.g)-ord.indexOf(b.g)||b.o-a.o).map(p=>`<option value="${esc(p.n)}">${esc(p.n)} · ${trp(p.p)} (${p.o})</option>`).join("");
  const isSc=kind.startsWith("sc:"),isAs=kind.startsWith("as:"),gIdx=isSc||isAs?(+kind.split(":")[1]+1):0;
  const lbl=isSc?`${gIdx}. gol için golcü`:isAs?`${gIdx}. gol için asistçi`:"Maçın Adamı";
  return `<div class="gq" style="margin:6px 0 8px"><div class="pt" style="margin-bottom:6px"><b>Başka takımdan / transfer (${lbl})</b><button class="chip" data-a="trclose" style="min-height:30px;padding:2px 8px">Kapat</button></div><div class="lb">1. Oyuncu ara veya adını direkt yaz (tüm FC 27 veritabanı):</div><div class="bar" style="margin:4px 0 8px"><input id="trinp" class="f" style="flex:1;margin:0" maxlength="30" placeholder="Örn: Osimhen, Mbappé, Haaland…" list="allpl" autocomplete="off"><button class="btn p" data-a="tradd" data-k="${kind}">Seç</button></div><div class="lb">2. Veya kulüp seçip kadrosundan bul:</div><div class="rr" style="margin:4px 0 0"><select id="trtm" class="sel" style="flex:1">${tOpts}</select><select id="trpl" class="sel" data-k="${kind}" style="flex:1"><option value="">Oyuncu seç…</option>${pOpts}</select></div></div>`}
function scorerUI(s,gf,sc){
  ensureMgls(gf);
  const L=squadOf(s.my),gls=st.mgls||[];
  const opts=["F","M","D","K"].map(g=>{const G=L.filter(p=>p.g==g);return G.length?`<optgroup label="${SQL[g]}">${G.map(p=>`<option value="${esc(p.n)}">${esc(p.n)} · ${trp(p.p)} ${p.o}</option>`).join("")}</optgroup>`:""}).join("");
  const ex=s.pl.filter(p=>!isKK(p.n)&&!L.some(x=>nz(x.n)==nz(p.n)));
  const stPl=s.pl.filter(p=>!isKK(p.n)&&(p.g||0)+(p.a||0)+(p.mom||0)>0).sort((a,b)=>((b.g||0)*2+(b.a||0))-((a.g||0)*2+(a.a||0)));
  const stOpt=stPl.length?`<optgroup label="Bu sezon skora katkı verenler">${stPl.map(p=>`<option value="${esc(p.n)}">${esc(p.n)} (${p.g||0}G · ${p.a||0}A)</option>`).join("")}</optgroup>`:"";
  const exOpt=ex.length?`<optgroup label="Transferler / Eklenenler">${ex.map(p=>`<option value="${esc(p.n)}">${esc(p.n)}${p.g||p.a?` (${p.g||0}G · ${p.a||0}A)`:""}</option>`).join("")}</optgroup>`:"";
  const plMap=nob();s.pl.forEach(p=>{if(p&&p.n)plMap[nz(p.n)]=p});
  const jChip=(act,gi,n,mode,on)=>{
    const sqP=sqFind(s.my,n),statP=plMap[nz(n)];
    const grp=sqP?sqP.g:"U",num=sqP&&sqP.j?sqP.j:(sqP?sqP.p:"★");
    const shortN=typeof totsDispName==="function"?totsDispName(n,3):n;
    const cnt=mode==="sc"?(statP&&statP.g?`${statP.g}G`:""):mode==="as"?(statP&&statP.a?`${statP.a}A`:""):(statP&&statP.mom?`${statP.mom}★`:"");
    const gAttr=gi!=null?` data-g="${gi}"`:"";
    return `<button class="jchip${on?" on":""}" data-a="${act}"${gAttr} data-n="${esc(n)}" aria-label="${esc(n)}"><i class="jn p-${grp}">${esc(num)}</i><span class="jnm">${esc(shortN)}</span>${cnt?`<em class="jct">${cnt}</em>`:""}</button>`;
  };
  // Hızlı golcü adayları (10 dokunmatik forma çipi)
  const qSc=[],addSc=n=>{if(n&&!isKK(n)&&!qSc.includes(n)&&qSc.length<10)qSc.push(n)};
  s.pl.filter(p=>(p.g||0)>0).sort((a,b)=>b.g-a.g||(b.a||0)-(a.a||0)).forEach(p=>addSc(p.n));
  ex.forEach(p=>addSc(p.n));
  s.pl.filter(p=>(p.a||0)+(p.m||0)>0).sort((a,b)=>(b.a||0)-(a.a||0)).forEach(p=>addSc(p.n));
  L.filter(p=>p.t!="R"&&(p.g=="F"||p.g=="M")).sort((a,b)=>(a.g=="F"?0:1)-(b.g=="F"?0:1)||b.o-a.o).forEach(p=>addSc(p.n));
  L.filter(p=>p.t!="R"&&p.g=="D").sort((a,b)=>b.o-a.o).forEach(p=>addSc(p.n));
  s.pl.forEach(p=>addSc(p.n));
  // Hızlı asistçi adayları (10 dokunmatik forma çipi)
  const qAs=[],addAs=n=>{if(n&&!isKK(n)&&!qAs.includes(n)&&qAs.length<10)qAs.push(n)};
  s.pl.filter(p=>(p.a||0)>0).sort((a,b)=>b.a-a.a||(b.g||0)-(a.g||0)).forEach(p=>addAs(p.n));
  ex.forEach(p=>addAs(p.n));
  s.pl.filter(p=>(p.g||0)+(p.m||0)>0).sort((a,b)=>(b.g||0)-(a.g||0)).forEach(p=>addAs(p.n));
  L.filter(p=>p.t!="R"&&(p.g=="M"||p.g=="F")).sort((a,b)=>(a.g=="M"?0:1)-(b.g=="M"?0:1)||b.o-a.o).forEach(p=>addAs(p.n));
  L.filter(p=>p.t!="R"&&p.g=="D").sort((a,b)=>b.o-a.o).forEach(p=>addAs(p.n));
  s.pl.forEach(p=>addAs(p.n));
  const doneCnt=gls.filter(g=>g&&g.sc).length;
  let h=`<div class="lb" style="margin-top:4px">Gol ve asist detayları (${doneCnt}/${gf} gol seçildi)</div>`;
  gls.forEach((g,idx)=>{
    const hasSc=!!(g&&g.sc),og=hasSc&&isKK(g.sc),hasAs=hasSc&&!og&&!!g.as,noAs=hasSc&&!og&&!hasAs&&!!g.na;
    const isCompact=og||hasAs||noAs;
    const scTrKey="sc:"+idx,asTrKey="as:"+idx,selKey=(hasSc?"as":"sc")+":"+idx,selOpen=st.glsel===selKey;
    if(isCompact){
      h+=`<div class="glbox done compact${og?" og":""}">`+
        `<span class="glnum">#${idx+1}</span>`+
        `<div class="glc-m">`+
          (og?`<b class="ui-lbl">${uiIco("ball")}<span>Kendi Kalesine (KK)</span></b>`:`<b class="ui-lbl">${uiIco("ball")}<span>${esc(g.sc)}</span></b>${hasAs?`<span class="glc-as ui-lbl">${uiIco("assist")}<span>${esc(g.as)}</span></span>`:`<span class="glc-na">Asist yok</span>`}`)+
        `</div>`+
        `<div class="glc-acts">`+
          (noAs?`<button class="chip glc-btn" data-a="glasopen" data-g="${idx}" title="Asist ekle">+ Asist</button>`:"")+
          (hasAs?`<button class="chip glc-btn ui-btn" data-a="glasclr" data-g="${idx}" title="Asisti kaldır" aria-label="Asisti kaldır">${uiIco("assist")}<span>✕</span></button>`:"")+
          `<button class="chip glc-btn" data-a="glclr" data-g="${idx}" title="Golcüyü değiştir" aria-label="Golcüyü değiştir">✎</button>`+
        `</div>`+
      `</div>`;
      return;
    }
    h+=`<div class="glbox${hasSc?" done":""}">`;
    h+=`<div class="glhd"><span class="glnum">${idx+1}. GOL</span>${hasSc?`<button class="chip" data-a="glclr" data-g="${idx}" style="min-height:28px;padding:2px 10px;font-size:12px">Golcüyü değiştir</button>`:`<span class="lb">Golü kim attı?</span>`}</div>`;
    if(!hasSc){
      h+=`<div class="qk jgrid">${qSc.map(n=>jChip("glsc",idx,n,"sc",false)).join("")}<button class="jchip kk" data-a="glsc" data-g="${idx}" data-n="KK"><i class="jn">KK</i><span class="jnm">Kendi Kal.</span></button>${opts||ex.length||stPl.length?`<button class="jchip more${selOpen?" on":""}" data-a="glsel" data-k="${selKey}"><span class="jnm">Tüm Kadro ${selOpen?"▴":"▾"}</span></button>`:""}<button class="jchip more${st.trm==scTrKey?" on":""}" data-a="tropen" data-k="${scTrKey}"><span class="jnm">+ Transfer</span></button></div>`;
      if(st.trm==scTrKey)h+=trBox(scTrKey,s);
      if(selOpen&&(opts||ex.length||stPl.length))h+=`<select class="sel f" data-glsc="${idx}" style="margin-top:6px"><option value="">Tüm kadrodan golcü seç…</option><option value="KK">⚽ Kendi Kalesine (KK)</option>${stOpt}${exOpt}${opts}</select>`;
    }else{
      const asCand=qAs.filter(n=>nz(n)!==nz(g.sc));
      h+=`<div class="pt" style="margin-bottom:6px"><span class="ui-lbl">${uiIco("ball")}<b>Gol: ${esc(g.sc)}</b>${pmeta(s,g.sc)}</span><span class="lb">Asist bekleniyor</span></div>`;
      h+=`<div class="qk jgrid"><button class="jchip na" data-a="glasno" data-g="${idx}"><span class="jnm">Asist yok ✓</span></button>${asCand.map(n=>jChip("glas",idx,n,"as",false)).join("")}${opts||ex.length||stPl.length?`<button class="jchip more${selOpen?" on":""}" data-a="glsel" data-k="${selKey}"><span class="jnm">Tüm Kadro ${selOpen?"▴":"▾"}</span></button>`:""}<button class="jchip more${st.trm==asTrKey?" on":""}" data-a="tropen" data-k="${asTrKey}"><span class="jnm">+ Transfer</span></button></div>`;
      if(st.trm==asTrKey)h+=trBox(asTrKey,s);
      if(selOpen&&(opts||ex.length||stPl.length))h+=`<select class="sel f" data-glas="${idx}" style="margin-top:6px"><option value="">Tüm kadrodan asistçi seç…</option>${stOpt}${exOpt}${opts}</select>`;
    }
    h+=`</div>`;
  });
  return h}
function motmUI(s){
  const L=squadOf(s.my),ex=s.pl.filter(p=>!isKK(p.n)&&!L.some(x=>nz(x.n)==nz(p.n)));
  const mom=st.mmom||"",selOpen=st.glsel==="mom";
  // Quick MOTM candidates: match scorers/assisters + GK + top rated XI
  const qM=[],addM=n=>{if(n&&!isKK(n)&&!qM.includes(n)&&qM.length<5)qM.push(n)};
  (st.mgls||[]).forEach(g=>{if(g&&g.sc&&!isKK(g.sc))addM(g.sc);if(g&&g.as&&!isKK(g.as))addM(g.as)});
  if(mom)addM(mom);
  L.filter(p=>p.t==="S"&&p.g==="K").sort((a,b)=>b.o-a.o).forEach(p=>addM(p.n));
  L.filter(p=>p.t==="S").sort((a,b)=>b.o-a.o).forEach(p=>addM(p.n));
  const mChips=qM.map(n=>{
    const sqP=sqFind(s.my,n),grp=sqP?sqP.g:"U",num=sqP&&sqP.j?sqP.j:(sqP?sqP.p:"★");
    const shortN=typeof totsDispName==="function"?totsDispName(n,3):n;
    const isOn=nz(mom)===nz(n);
    return `<button class="jchip${isOn?" on":""}" data-a="motmchip" data-n="${esc(n)}"><i class="jn p-${grp}">${esc(num)}</i><span class="jnm">${esc(shortN)}</span></button>`;
  }).join("");
  const allMomNames=new Set([...L.map(p=>p.n),...ex.map(p=>p.n)]);
  const customMom=mom&&!allMomNames.has(mom)?`<option value="${esc(mom)}" selected>${esc(mom)} (Transfer)</option>`:"";
  const momOpts=["F","M","D","K"].map(g=>{const G=L.filter(p=>p.g==g);return G.length?`<optgroup label="${SQL[g]}">${G.map(p=>`<option value="${esc(p.n)}" ${mom===p.n?"selected":""}>${esc(p.n)} · ${trp(p.p)} ${p.o}</option>`).join("")}</optgroup>`:""}).join("");
  const momEx=ex.length?`<optgroup label="Transferler / Eklenenler">${ex.map(p=>`<option value="${esc(p.n)}" ${mom===p.n?"selected":""}>${esc(p.n)}</option>`).join("")}</optgroup>`:"";
  let h=`<div class="mom-box"><div class="mom-hd"><span class="lb">Maçın Adamı (MOTM)</span><span class="mom-cur">${mom?`★ ${esc(mom)}`:"Otomatik"}</span></div>`+
    `<div class="qk jgrid"><button class="jchip na${!mom?" on":""}" data-a="motmchip" data-n=""><span class="jnm">Otomatik</span></button>${mChips}<button class="jchip more${selOpen?" on":""}" data-a="glsel" data-k="mom"><span class="jnm">Tüm Kadro ${selOpen?"▴":"▾"}</span></button><button class="jchip more${st.trm=="mom"?" on":""}" data-a="tropen" data-k="mom"><span class="jnm">+ Başka</span></button></div>`;
  if(selOpen)h+=`<select id="mmom" class="sel f" style="margin-top:6px"><option value="">Otomatik</option>${customMom}${momEx}${momOpts}</select>`;
  if(st.trm=="mom")h+=trBox("mom",s);
  h+=`</div>`;
  return h}
let _qsKbT=null;
document.addEventListener("focusin",e=>{
  const t=e.target;
  if(t&&t.matches&&t.matches("#qs .sheet input, #qs .sheet textarea")){
    clearTimeout(_qsKbT);
    const sh=document.querySelector("#qs .sheet");if(sh)sh.classList.add("kb-on");
    setTimeout(()=>safeCall(()=>t.scrollIntoView({behavior:"smooth",block:"center"})),220);
  }else if(t&&t.matches&&t.matches("#qs .sheet select")){
    setTimeout(()=>safeCall(()=>t.scrollIntoView({behavior:"smooth",block:"center"})),220);
  }
});
document.addEventListener("focusout",e=>{
  const t=e.target;
  if(t&&t.matches&&t.matches("#qs .sheet input, #qs .sheet textarea")){
    clearTimeout(_qsKbT);
    _qsKbT=setTimeout(()=>{
      const ae=document.activeElement;
      if(!ae||!ae.matches||!ae.matches("#qs .sheet input, #qs .sheet textarea")){
        const sh=document.querySelector("#qs .sheet");if(sh)sh.classList.remove("kb-on");
      }
    },140);
  }
});
addEventListener("keydown",e=>{
  if((e.key=="Enter"||e.key==" ")&&e.target&&e.target.dataset&&e.target.dataset.a=="scdot"){e.preventDefault();const dk0=e.target.dataset.k,i0=+e.target.dataset.i;scSelect(e.target,dk0,i0,true);return}
  if((e.key=="Enter"||e.key=="Next"||e.keyCode===13)&&e.target&&e.target.matches&&e.target.matches(".advbox input.tin, .cp-adv input.f")){
    e.preventDefault();
    const box=e.target.closest(".cp-adv, .advbox");
    const list=box?[...box.querySelectorAll("input.tin, input.f")]:[];
    const idx=list.indexOf(e.target);
    let nextIdx=idx+1;
    const isMyPos=(e.target.dataset&&(e.target.dataset.cpmst==="myPos"||e.target.dataset.mst==="myPos"))||e.target.id==="mst_myPos"||e.target.id==="cpmst_myPos";
    if(isMyPos&&list[nextIdx]&&list[nextIdx].value.trim()!==""){
      const n=parseInt(e.target.value);
      if(Number.isFinite(n)&&n>=0&&n<=100&&nextIdx+1<list.length)nextIdx++;
    }
    if(idx>=0&&nextIdx<list.length){list[nextIdx].focus();if(list[nextIdx].select)safeCall(()=>list[nextIdx].select())}
    else e.target.blur();
    return;
  }
  if(e.key=="Tab"){const modal=document.querySelector("#dlg .dbox, #qs .sheet");if(modal){const f=[...modal.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),a[href]')];if(f.length){const first=f[0],last=f[f.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}return}}
  if(e.key=="Escape"){if(st.cpRoomDlg){st.cpRoomDlg=false;render();return}if(st.cpM){st.cpM=null;st.cpErr="";render();return}if(st.uvpi){st.uvpi=null;render();return}if(st.tpi){st.tpi=null;render();return}if(st.dlLive||st.pi||st.totsv||st.guide||st.ti!=null||st.gs||st.ask||st.img||st.ren||st.imp){st.dlLive=null;st.pi=null;st.tpi=null;st.uvpi=null;st.totsv=null;st.guide=false;st.ti=null;st.gs=false;st.ask=null;if(typeof clrImg==="function")clrImg();else st.img=null;st.ren=null;st.imp=null;st.tiq="";render();return}if(st.qs){st.qs=false;st.med=null;st.glsel=null;render();return}}
  if(e.target&&e.target.id=="rn"){if(e.key=="Enter"){e.preventDefault();document.querySelector('[data-a="rens"]').click()}else if(e.key=="Escape"){document.querySelector('[data-a="no"]').click()}return}
  if(e.key=="Enter"&&e.target&&e.target.id=="trinp"){e.preventDefault();const b=document.querySelector('[data-a="tradd"]');if(b)b.click()}
  if(e.key=="Enter"&&e.target&&(e.target.id=="dl_rm"||e.target.id=="dl_nm")){e.preventDefault();const b=document.querySelector('[data-a="dljoin"]');if(b)b.click()}
});
