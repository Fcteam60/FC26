/* ---------- KURA ÜRETİMİ ---------- */
function genDraw(s,tries,tight,ms){ms=ms||900;tight=tight||1;const t0=Date.now();
  const c=s.cfg,P=s.P,z=gsz(c),G=P.length/z,gc=(isLg(c)||G<=1)?(s.rl.cap||99):(s.rl.gcap||99),pot=s.rl.dm!="rnd";
  const base=pot?potOrder(s):null;
  const tg=.55*Math.sqrt(8/z)*tight,ta=1.3*Math.sqrt(8/z)*tight;
  let best=null,bs=1e9;
  for(let tr=0;tr<tries&&(tr==0||Date.now()-t0<ms);tr++){
    const src=pot?base:sh(P),pots=[];
    for(let k=0;k<z;k++)pots.push(src.slice(k*G,k*G+G));
    const GR=rg(G).map(()=>[]),seq=[];let ok=true;
    for(const pt of pots){
      const ts=sh(pt),used=new Set(),res=[];let nodes=0;
      const dfs=k=>{if(k==ts.length)return true;if(++nodes>8000)return false;
        for(const g of sh(rg(G))){
          if(used.has(g)||GR[g].filter(i=>T[i].c==T[ts[k]].c).length>=gc)continue;
          used.add(g);res.push([ts[k],g]);GR[g].push(ts[k]);
          if(dfs(k+1))return true;
          used.delete(g);res.pop();GR[g].pop()}
        return false};
      if(!dfs(0)){ok=false;break}
      seq.push(...res)}
    if(!ok)continue;
    const gs=GR.map(g=>avg(g,"g")),as=GR.map(g=>avg(g,"a")),a=Math.max(...gs)-Math.min(...gs),b=Math.max(...as)-Math.min(...as),sc=a+b*.4;
    if(sc<bs){bs=sc;best={G:GR,seq}}
    if(!pot||(a<=tg&&b<=ta))break}
  return best}

function grpCard(g,gi){
  const s=cur(),ravg=f=>g.reduce((a,i)=>a+RT(s,i)[f],0)/g.length;
  const d=st.dr,hl=st.tab==2&&d&&st.k>0&&st.k<=d.seq.length&&d.seq[st.k-1][1]==gi,mn=s.my!=null&&g.includes(s.my);
  const dd=deadGrpIdx(s)===gi,pc=g.length?Math.max(6,Math.min(100,(ravg("g")-70)/18*100)):0;
  const qL=(s.gqs&&s.gqs[gi])||[],qMax=s.cfg.q||2,lg=isLg(s.cfg);
  const sim=ensureSim(s),rows=(s.cfg.gs||lg||isUcl(s.cfg))?calcGroupTable(s,gi):[];
  const hasPlayed=rows.some(r=>r.o>0);
  if(st.tab==2||(!hasPlayed&&!isUcl(s.cfg))){
    const gl=lg?"★":s.cfg.gs?GL(gi):gi+1,avg=f=>g.length?fx(ravg(f)):"—";
    const sorted=g.slice().sort((x,y)=>{const qx=qL.indexOf(x),qy=qL.indexOf(y);if(qx>=0||qy>=0)return (qx<0?99:qx)-(qy<0?99:qy);return V(RT(s,y))-V(RT(s,x))});
    const hasQ=qL.length>0;
    const kgsCell=(lbl,f)=>{
      const v=g.length?ravg(f):0,w=Math.max(20,Math.min(100,Math.round((v-66)/24*100)));
      const tc=v>=83?" s1":v>=80?" s2":"";
      return `<span class="kgs-c${tc}"><em>${lbl}</em><b>${avg(f)}</b><i class="kgs-m"><u style="width:${w}%"></u></i></span>`;
    };
    const head=`<div class="kgh"><span class="kgl">${gl}</span><div class="kgt"><b>${gname(s,gi)}</b><small>${g.length} takım${mn?` · <i class="kgm">★ Senin grubun</i>`:""}</small></div>${dd?`<span class="kg-dead">${uiIco("flame")}<span>Ölüm Grubu</span></span>`:(hasQ?`<span class="xfpill emr">${qL.length} Çıktı</span>`:"")}</div>`+
      (g.length?`<div class="kgs-wrap"><div class="kgs kgs4"><span class="hi"><em>GEN</em><b>${avg("g")}</b></span>${kgsCell("HÜC","a")}${kgsCell("ORT","o")}${kgsCell("DEF","d")}</div></div>`:"");
    const statItem=(lbl,val,isBest)=>{
      const tc=val>=85?" s1":isBest?" s2":"";
      return `<span class="kr-m${tc}"><i>${lbl}</i><b>${val}</b></span>`;
    };
    const rowsHtml=sorted.map((i,idx)=>{
      const ti=RT(s,i),qr=qL.indexOf(i),isQ=qr>=0,isMe=i===s.my;
      const isCut=hasQ&&isQ&&qr===qL.length-1&&idx<sorted.length-1;
      const isElim=hasQ&&!isQ;
      const qTag=isQ?`<span class="kr-q">✓ Çıktı</span>`:"";
      const rkCls=isQ?(qr===0?" q1":" q"):"";
      const tName=isMe?`<i class="pt-st">★</i> ${esc(ti.n)}`:esc(ti.n);
      const mx=Math.max(ti.a,ti.o,ti.d);
      return `<button class="row tb kr${isQ?" qrow":""}${isQ&&idx<3?" p"+(idx+1):""}${isMe?" kme":""}${isCut?" qcut":""}${isElim?" elim":""}" data-a="tinfo" data-i="${i}" aria-label="${esc(ti.n)} kadrosunu incele">`+
        `<span class="kr-rk${rkCls}">${idx+1}</span>`+
        `<span class="kr-cr">${badge(i,32)}</span>`+
        `<span class="n kn">`+
          `<span class="kt-r"><span class="kr-fl" title="${esc(CN[ti.c][0])}">${fl(ti.c)}</span><span class="kt">${tName}</span>${qTag}</span>`+
          `<span class="kr-st" aria-label="Hücum ${ti.a}, Orta saha ${ti.o}, Defans ${ti.d}">${statItem("HÜC",ti.a,ti.a===mx)}<s class="kr-sep" aria-hidden="true"></s>${statItem("ORT",ti.o,ti.o===mx)}<s class="kr-sep" aria-hidden="true"></s>${statItem("DEF",ti.d,ti.d===mx)}</span>`+
        `</span>`+
        `<span class="kr-r">${rb(ti.g)}<span class="chev" aria-hidden="true">›</span></span>`+
      `</button>`;
    }).join("");
    return `<div class="card kgc${hl?" hl":""}${mn?" mine":""}${dd?" dead":""}">${head}<div class="kr-list">${rowsHtml||(g.length?"":`<div class="row empty">—</div>`)}</div></div>`;
  }
  const ucl=isUcl(s.cfg);
  const maxW=Math.max(sim.w,mn?(s.mt||[]).filter(m=>m.rd==="Grup").length:0);
  const gl=(lg||ucl)?"★":s.cfg.gs?GL(gi):gi+1;
  const calIc='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/></svg>';
  const head=`<div class="pt-hd">`+
    `<span class="kgl">${gl}</span>`+
    `<div class="kgt"><b>${gname(s,gi)}</b><small>Gen ${fx(ravg("g"))}${ucl?" · İlk 8 Son 16 · 9–24 Play-Off":lg?" · Puan Ligi":` · İlk ${qMax} çıkar`}${mn&&!ucl?` · <i class="kgm">★ Senin grubun</i>`:""}</small></div>`+
    `${maxW?`<span class="xfpill ${mn?"sky":"emr"}">${ucl?`${maxW}/${lmW(s.cfg)} Hafta`:`${maxW}. Hafta`}</span>`:""}`+
    `</div><i class="gb kgb"><u style="width:${pc}%"></u></i>`;
  if(pgSw(s)&&rows.some(r=>r.o))return `<div class="card">${pgHolder("tbl")}</div>`;
  let uclStrip="";
  if(ucl&&s.my!=null&&rows.length>=24){
    const myI=rows.findIndex(r=>r.ti===s.my);
    if(myI>=0){
      const mr=rows[myI],rk=myI+1,p8=rows[7].pts,p24=rows[23].pts;
      const zCls=rk<=8?"ok":rk<=24?"po":"out";
      const zTxt=rk<=8?"Doğrudan Son 16 Hattında":rk<=24?`Play-Off Hattında · İlk 8’e ${Math.max(0,p8-mr.pts+1)} puan`:`Elenme Hattında · İlk 24’e ${Math.max(0,p24-mr.pts+1)} puan`;
      uclStrip=`<div class="ucl-me ${zCls}"><b>${rk}. Sıra</b><span>${zTxt}</span><em>${mr.pts} P</em></div>`;
    }
  }
  const bodyRows=rows.map((r,idx)=>{
    const i=r.ti,ti=RT(s,i),rk=idx+1;
    const isPo=ucl&&rk>=9&&rk<=24;
    const isQ=ucl?(rk<=8):(!lg&&idx<qMax),qr=qL.indexOf(i);
    const okQ=ucl?(rk<=8):(isQ||qr>=0),lead1=idx===0&&(okQ||lg);
    const tier=lead1?" t1":okQ?" t2":isPo?" tpo":"";
    const isCut=ucl?(rk===8||rk===24):(!lg&&idx===qMax-1&&idx<rows.length-1);
    const cutCls=ucl&&rk===24?" qcut qcut-po":(isCut?" qcut":"");
    const avStr=(r.gd>0?"+":r.gd<0?"−":"")+Math.abs(r.gd);
    const avCls=r.gd>0?" pos":r.gd<0?" neg":"";
    const tName=i===s.my?`<i class="pt-st">★</i> ${esc(ti.n)}`:esc(ti.n);
    return `<button class="gtbl row tb pt-r${okQ?" qrow":""}${tier}${i===s.my?" myrow":""}${cutCls}" data-a="tinfo" data-i="${i}" aria-label="${esc(ti.n)} kadrosunu incele">`+
      `<span class="grk2${isQ?" q":""}${isPo?" qpo":""}${lead1?" q1":""}">${rk}</span>`+
      `<span class="gnm">${badge(i,20)}<span class="n">${tName}</span></span>`+
      `<span class="pt-n">${r.o}</span><span class="pt-n">${r.w}</span><span class="pt-n mut">${r.d}</span><span class="pt-n mut">${r.l}</span><span class="pt-n pt-ag">${r.gf}</span><span class="pt-n mut pt-ag">${r.ga}</span><span class="pt-av${avCls}">${avStr}</span><b class="gpts">${r.pts}</b>`+
      `</button>`;
  }).join("");
  const legItems=ucl
    ? `<span><i class="lg1"></i>1. Lider</span><span><i class="lg2"></i>2–8 Son 16</span><span><i class="lgpo"></i>9–24 Play-Off</span>${mn?`<span><i class="lgm"></i>Senin takımın</span>`:""}`
    : `<span><i class="lg1"></i>${lg?"Lider":"1. sıra"}</span>${lg?"":`<span><i class="lg2"></i>Gruptan çıkar</span>`}${mn?`<span><i class="lgm"></i>Senin takımın</span>`:""}`;
  return `<div class="card kgc ptbl${mn?" mine":""}${dd?" dead":""}${st.ptdet?" ptdet":""}">${head}${uclStrip}`+
  `<div class="gtbl hd pt-col"><span class="grk2">#</span><span class="gnm">TAKIM</span><span title="Oynanan">O</span><span title="Galibiyet">G</span><span title="Beraberlik">B</span><span title="Mağlubiyet">M</span><span class="pt-ag" title="Attığı Gol">AG</span><span class="pt-ag" title="Yediği Gol">YG</span><span title="Averaj">AV</span><span class="gpts" title="Puan">P</span></div>`+
  `<div class="pt-rows">${bodyRows}</div>`+
  `<div class="gleg pt-leg">${legItems}<button class="pt-dtog" data-a="ptdet" aria-pressed="${!!st.ptdet}">${st.ptdet?"AG·YG Gizle":"+ AG·YG"}</button></div>`+
  (maxW?`<button class="fxlink pfxlink" data-t="8"><span class="pfx-l">${calIc}<span>Hafta sonuçları ve fikstür</span></span><span class="pfx-r">›</span></button>`:"")+
  `</div>`}

const mixG=(s,G)=>(s.cfg.gs||isLg(s.cfg))?G.map(g=>sh(g)):G.map(g=>g.slice());
