/* ---------- SEZON ANA EKRANI, 5'Lİ GEZİNME, HIZLI SKOR PANELİ ---------- */
const crs=(i,w)=>`<div style="display:flex;justify-content:center;margin-bottom:2px">${badge(i,w||36)}</div>`;
const PITCH='<svg viewBox="0 0 96 64" aria-hidden="true"><rect x="4" y="4" width="88" height="56" rx="3"/><path d="M48 4v56"/><circle cx="48" cy="32" r="9"/><rect x="4" y="20" width="12" height="24"/><rect x="80" y="20" width="12" height="24"/></svg>';
const TOTS_FMTS=[
  ["4-3-3",[["LW","LF","LM"],["ST","CF"],["RW","RF","RM"]],[["CDM","CM"],["CM","CAM"],["CDM","CM"]],[["LB","LWB"],["CB"],["CB"],["RB","RWB"]]],
  ["4-4-2",[["ST","CF"],["ST","CF"]],[["LM","LW","LF"],["CDM","CM"],["CM","CAM"],["RM","RW","RF"]],[["LB","LWB"],["CB"],["CB"],["RB","RWB"]]],
  ["4-5-1",[["ST","CF"]],[["LM","LW","LF"],["CDM","CM"],["CAM","CM"],["CDM","CM"],["RM","RW","RF"]],[["LB","LWB"],["CB"],["CB"],["RB","RWB"]]],
  ["3-5-2",[["ST","CF"],["ST","CF"]],[["LM","LW","LF"],["CDM","CM"],["CAM","CM"],["CDM","CM"],["RM","RW","RF"]],[["CB"],["CB"],["CB"]]],
  ["3-4-3",[["LW","LF","LM"],["ST","CF"],["RW","RF","RM"]],[["LM","LW","LF"],["CDM","CM"],["CM","CAM"],["RM","RW","RF"]],[["CB"],["CB"],["CB"]]],
  ["5-3-2",[["ST","CF"],["ST","CF"]],[["CDM","CM"],["CM","CAM"],["CDM","CM"]],[["LWB","LB"],["CB"],["CB"],["CB"],["RWB","RB"]]],
  ["5-4-1",[["ST","CF"]],[["LM","LW","LF"],["CDM","CM"],["CM","CAM"],["RM","RW","RF"]],[["LWB","LB"],["CB"],["CB"],["CB"],["RWB","RB"]]]
];
const TOTS_ALT={
  LB:["LWB","RB","RWB","CB"],LWB:["LB","RWB","RB","CB"],
  RB:["RWB","LB","LWB","CB"],RWB:["RB","LWB","LB","CB"],
  CB:["LB","RB","LWB","RWB"],
  CDM:["CM","CAM"],CM:["CDM","CAM"],CAM:["CM","CDM","CF"],
  LM:["LW","LF","RM","RW","CAM","CM"],RM:["RW","RF","LM","LW","CAM","CM"],
  LW:["LF","LM","RW","RF","RM","ST","CF"],RW:["RF","RM","LW","LF","LM","ST","CF"],
  ST:["CF","LF","RF","LW","RW"]
};
const totsFmtOf=xi=>xi?(xi.fmt||`${(xi.D||[]).length}-${(xi.M||[]).length}-${(xi.F||[]).length}`):"4-3-3";
const totsDispFmt=xi=>{const f=totsFmtOf(xi);return f==="4-5-1"?"4-2-3-1":f};
function tourneyTots(s,st2){
  if(s&&s.res&&s.res.tots&&["F","M","D","K"].every(k=>Array.isArray(s.res.tots[k])&&s.res.tots[k].length&&s.res.tots[k].every(p=>p&&T[p.ti]))){
    const t=s.res.tots;
    return Object.assign({},t,{fmt:t.fmt||`${t.D.length}-${t.M.length}-${t.F.length}`});
  }
  if(!st2||!st2.teams||!st2.teams.length)return null;
  const tmMap=nob();st2.teams.forEach(t=>{if(t.o>0)tmMap[t.ti]=t});
  const pool=nob();
  const put=(n,ti,pos,grp,ovr,g,a,mom)=>{
    if(!n||isKK(n)||ti==null||!T[ti]||!tmMap[ti])return;
    const k=nz(n)+"|"+ti;
    if(!pool[k])pool[k]={k,n,ti,pos:pos||"CM",grp:grp||"M",ovr:ovr||75,g:0,a:0,mom:0,mine:ti===s.my};
    if(g)pool[k].g=Math.max(pool[k].g,g);
    if(a)pool[k].a=Math.max(pool[k].a,a);
    if(mom)pool[k].mom=Math.max(pool[k].mom,mom);
  };
  (st2.players||[]).forEach(p=>{
    const f=sqFind(p.ti,p.n)||(sqFindAny(p.n)&&sqFindAny(p.n).p);
    put(p.n,p.ti,f?f.p:"CM",f?f.g:"M",f?f.o:76,p.g||0,p.a||0,p.mom||0);
  });
  Object.values(tmMap).forEach(tm=>{
    const sq=squadOf(tm.ti);if(!sq.length)return;
    sq.filter(p=>p.t==="S").forEach(p=>put(p.n,tm.ti,p.p,p.g,p.o,0,0,0));
    ["K","D","M","F"].forEach(gCode=>{
      sq.filter(p=>p.g===gCode).sort((a,b)=>(a.t==="S"?0:1)-(b.t==="S"?0:1)||b.o-a.o).slice(0,gCode==="K"?1:4)
        .forEach(p=>put(p.n,tm.ti,p.p,p.g,p.o,0,0,0));
    });
  });
  const koDepth=nob();
  if(s&&s.sim&&s.sim.ko){
    const RDs=rds(s.cfg).filter(r=>r!=="Grup");
    RDs.forEach((rd,ri)=>{
      const bonus=rd===RN[2]?2.2:rd===RN[4]?1.3:ri>=RDs.length-3?0.7:0.35;
      (s.sim.ko[rd]||[]).forEach(pr=>{
        if(pr.t1!=null)koDepth[pr.t1]=Math.max(koDepth[pr.t1]||0,bonus);
        if(pr.t2!=null)koDepth[pr.t2]=Math.max(koDepth[pr.t2]||0,bonus);
        if(rd===RN[2]&&pr.w!=null)koDepth[pr.w]=Math.max(koDepth[pr.w]||0,3.2);
      });
    });
  }
  const list=Object.values(pool).map(p=>{
    const tm=tmMap[p.ti],cs=tm?tm.cs:0,gaPm=tm&&tm.o?tm.ga/tm.o:1.5,wr=tm&&tm.o?tm.w/tm.o:0,dp=koDepth[p.ti]||0;
    let sc=0;
    if(p.grp==="K")sc=p.mom*5.8+cs*5.2+Math.max(0,2.2-gaPm)*4.0+wr*2.2+dp*1.2+p.ovr*0.12+p.g*5+p.a*3;
    else if(p.grp==="D")sc=p.g*5.2+p.a*3.8+p.mom*4.5+cs*3.4+Math.max(0,2.0-gaPm)*2.4+wr*1.6+dp*1.0+p.ovr*0.10;
    else if(p.grp==="M")sc=p.g*3.8+p.a*3.2+p.mom*3.5+wr*1.5+dp*0.7+p.ovr*0.08;
    else sc=p.g*4.0+p.a*2.5+p.mom*3.5+wr*1.2+dp*0.7+p.ovr*0.08;
    return Object.assign(p,{sc,cs,mvp:3*p.g+2*p.a+2*p.mom,z:0});
  });
  const keepers=list.filter(p=>p.grp==="K").sort((a,b)=>b.sc-a.sc||b.mvp-a.mvp||b.ovr-a.ovr||TR_CMP(a.n,b.n));
  if(!keepers.length)return null;
  ["D","M","F"].forEach(gCode=>{
    const arr=list.filter(p=>p.grp===gCode).sort((a,b)=>b.sc-a.sc||b.mvp-a.mvp||b.ovr-a.ovr||TR_CMP(a.n,b.n));
    if(!arr.length)return;
    const body=arr.length>=12?arr.slice(5):arr;
    const mu=body.reduce((a,p)=>a+p.sc,0)/body.length;
    const vr=body.reduce((a,p)=>a+(p.sc-mu)*(p.sc-mu),0)/body.length;
    const sd=Math.max(2.5,Math.sqrt(vr));
    arr.forEach(p=>{p.z=(p.sc-mu)/sd});
  });
  const outfield=list.filter(p=>p.grp!=="K").sort((a,b)=>b.z-a.z||b.sc-a.sc||b.mvp-a.mvp||b.ovr-a.ovr||TR_CMP(a.n,b.n));
  let best=null;
  TOTS_FMTS.forEach(([fmtName,fSlots,mSlots,dSlots])=>{
    const used=new Set(),reqs=[];
    dSlots.forEach((pref,idx)=>reqs.push({line:"D",idx,pref,grp:"D"}));
    mSlots.forEach((pref,idx)=>reqs.push({line:"M",idx,pref,grp:"M"}));
    fSlots.forEach((pref,idx)=>reqs.push({line:"F",idx,pref,grp:"F"}));
    reqs.sort((a,b)=>a.pref.length-b.pref.length||(a.line==="D"?0:a.line==="F"?1:2)-(b.line==="D"?0:b.line==="F"?1:2));
    const res={F:new Array(fSlots.length),M:new Array(mSlots.length),D:new Array(dSlots.length)};
    let pen=0,ok=true;
    for(const rq of reqs){
      let p=outfield.find(x=>!used.has(x.k)&&rq.pref.includes(x.pos));
      if(!p){
        const alts=TOTS_ALT[rq.pref[0]]||[];
        p=outfield.find(x=>!used.has(x.k)&&alts.includes(x.pos));
        if(p)pen+=0.65;
      }
      if(!p){
        p=outfield.find(x=>!used.has(x.k)&&x.grp===rq.grp);
        if(p)pen+=1.4;
      }
      if(!p){ok=false;break}
      used.add(p.k);
      res[rq.line][rq.idx]=p;
    }
    if(!ok)return;
    if(res.M.length===3){
      const cdmI=res.M.findIndex(p=>p.pos==="CDM");
      if(cdmI===0||cdmI===2){const tmp=res.M[1];res.M[1]=res.M[cdmI];res.M[cdmI]=tmp}
    }
    const zSum=[...res.F,...res.M,...res.D].reduce((a,p)=>a+p.z,0)-pen+(fmtName==="4-3-3"?0.02:0);
    if(!best||zSum>best.zSum)best={fmt:fmtName,zSum,F:res.F,M:res.M,D:res.D,K:[keepers[0]]};
  });
  if(!best)return null;
  return{F:best.F,M:best.M,D:best.D,K:best.K,fmt:best.fmt};
}
function totsOrderLine(arr,role){
  if(!Array.isArray(arr)||arr.length<2)return arr||[];
  const L=arr.slice();
  if(role==="M"&&L.length===3){
    const cdmI=L.findIndex(p=>p.pos==="CDM");
    if(cdmI===0||cdmI===2){const tmp=L[1];L[1]=L[cdmI];L[cdmI]=tmp}
    return L;
  }
  return L;
}
function totsFindMvp(xi){
  const all=[...(xi.F||[]),...(xi.M||[]),...(xi.D||[]),...(xi.K||[])];
  if(!all.length)return null;
  const score=p=>3*(p.g||0)+2*(p.a||0)+2*(p.mom||0);
  const top=all.slice().sort((a,b)=>score(b)-score(a)||(b.sc||0)-(a.sc||0)||(b.ovr||0)-(a.ovr||0))[0];
  return top&&(score(top)>0||top.cs>0)?top:null;
}
function totsDispName(n,cols){
  const s=String(n||"").trim(),ps=s.split(/\s+/);
  if(ps.length<=1)return s;
  const last=ps[ps.length-1];
  if(cols>=4)return s.length>9?last:s;
  return s.length>11?last:s;
}
function totsKpiHtml(xi){
  const all=[...(xi.F||[]),...(xi.M||[]),...(xi.D||[]),...(xi.K||[])];
  const g=all.reduce((n,p)=>n+(p.g||0),0),a=all.reduce((n,p)=>n+(p.a||0),0),m=all.reduce((n,p)=>n+(p.mom||0),0);
  return `<div class="leg-kpi">`+
    `<div><b>${g+a}</b><span>11 TOPLAM G+A</span></div>`+
    `<div><b>${g}G · ${a}A</b><span>GOL &amp; ASİST</span></div>`+
    `<div><b>${m}★</b><span>MOTM</span></div>`+
  `</div>`;
}
function totsPitchHtml(xi,sid,gTi){
  const mvpP=totsFindMvp(xi),fmtStr=totsDispFmt(xi);
  const F=totsOrderLine(xi.F,"F"),M=totsOrderLine(xi.M,"M"),D=totsOrderLine(xi.D,"D"),K=xi.K||[];
  const bSz=n=>n===4?34:n===5?35:38;
  const node=(p,cols)=>{
    const isMvp=mvpP&&p.n===mvpP.n&&p.ti===mvpP.ti;
    const isGu=gTi!=null&&p.ti===gTi;
    const parts=[];
    if(p.g)parts.push(`${p.g}G`);
    if(p.a)parts.push(`${p.a}A`);
    if(p.mom)parts.push(`${p.mom}<i class="tots-star">★</i>`);
    if(!parts.length)parts.push(p.cs?`${p.cs} TK`:`${p.ovr} GEN`);
    const sep=cols>=4?`<i class="tots-dot">·</i>`:` <i class="tots-dot">·</i> `;
    const statHtml=parts.join(sep);
    const cls=`tots-pl${isMvp?" mvp":""}${p.mine?" mine":""}${isGu?" cp-gpl":""}`;
    const sidAttr=sid!=null?` data-s="${sid}"`:"";
    const nmTxt=totsDispName(p.n,cols);
    const minePip=p.mine&&!isMvp?`<i class="tots-mine-pip" aria-hidden="true">★</i>`:(isGu&&!isMvp?`<i class="tots-guest-pip" aria-hidden="true">◆</i>`:"");
    return `<button class="${cls}" data-a="tpinfo" data-n="${esc(p.n)}" data-i="${p.ti}"${sidAttr} aria-label="${esc(p.n)} (${esc(T[p.ti].n)}) sezon istatistikleri">`+
      (isMvp?`<span class="tots-mvp">MVP</span>`:"")+
      `<span class="tots-bdg">${minePip}${badge(p.ti,bSz(cols))}<i class="tots-pos p-${p.grp}">${esc(p.pos)}</i></span>`+
      `<span class="tots-nm${(cols>=4&&nmTxt.length>=10)||(cols<=3&&nmTxt.length>=12)?" long":""}">${esc(nmTxt)}</span>`+
      `<span class="tots-st">${statHtml}</span>`+
    `</button>`;
  };
  return `<div class="tots-pitch" role="region" aria-label="Turnuvanın En İyi 11'i ${esc(fmtStr)} dizilişi">`+
    `<svg class="tots-lines" viewBox="0 0 360 470" preserveAspectRatio="none" aria-hidden="true">`+
      `<polygon points="50,16 310,16 350,454 10,454"/>`+
      `<polygon points="112,16 248,16 258,74 102,74"/>`+
      `<polygon points="145,16 215,16 219,39 141,39"/>`+
      `<path d="M154,74 Q180,92 206,74"/>`+
      `<line x1="33" y1="214" x2="327" y2="214"/>`+
      `<ellipse cx="180" cy="214" rx="54" ry="37"/>`+
      `<circle cx="180" cy="214" r="3" fill="currentColor"/>`+
      `<polygon points="92,370 268,370 286,454 74,454"/>`+
      `<polygon points="133,416 227,416 233,454 127,454"/>`+
      `<path d="M148,370 Q180,350 212,370"/>`+
    `</svg>`+
    `<div class="tots-rows">`+
      `<div class="tots-row r${F.length} frow">${F.map(p=>node(p,F.length)).join("")}</div>`+
      `<div class="tots-row r${M.length} mrow">${M.map(p=>node(p,M.length)).join("")}</div>`+
      `<div class="tots-row r${D.length} drow">${D.map(p=>node(p,D.length)).join("")}</div>`+
      `<div class="tots-row r1 krow">${K.map(p=>node(p,1)).join("")}</div>`+
    `</div>`+
  `</div>`;
}
function tourneyPlayerDetail(s,name,ti){
  if(!s||!name||ti==null||!T[ti])return null;
  const k=nz(name),sq=squadOf(ti),f=sq.find(p=>nz(p.n)===k)||(sqFindAny(name)&&sqFindAny(name).p);
  const st2=s._st2||tourneyStats(s);
  const pStat=(st2.players||[]).find(p=>p.ti===ti&&nz(p.n)===k);
  const tmStat=(st2.teams||[]).find(t=>t.ti===ti);
  const matches=[],nmOf=(tIdx,v)=>{const q=squadOf(tIdx);return typeof v==="number"?(q[v]&&q[v].n):v};
  const pushM=(oppTi,rd,gf,ga,g,a,mom)=>{
    if(g||a||mom)matches.push({oppTi,oppName:T[oppTi]?T[oppTi].n:"Rakip",rd,gf,ga,g,a,mom});
  };
  const scanHuman=(actorTi,list)=>{
    (list||[]).forEach(m=>{
      if(!m||actorTi==null||m.opp==null)return;
      const rdBase=m.rd==="Grup"?(isUcl(s.cfg)?"Lig Aşaması":isLg(s.cfg)?"Lig":"Grup"):m.rd;
      const rd=rdBase+(m.lg?` (${m.lg}.M)`:"");
      if(ti===actorTi){
        let g=0,a=0;
        if(Array.isArray(m.gls)&&m.gls.length){
          m.gls.forEach(gl=>{if(gl&&gl.sc&&nz(gl.sc)===k)g++;if(gl&&gl.as&&nz(gl.as)===k)a++});
        }else{
          Object.entries(m.sc||{}).forEach(([pn,v])=>{if(nz(pn)===k)g+=+v||0});
          Object.entries(m.as||{}).forEach(([pn,v])=>{if(nz(pn)===k)a+=+v||0});
        }
        let mom=!!(m.mom&&nz(m.mom)===k);
        if(!mom&&m.h2h&&!m.mom&&!m.gMom&&typeof coopAutoH2hMom==="function"){
          const am=coopAutoH2hMom(m,actorTi);if(am&&am.ti===actorTi&&nz(am.n)===k)mom=true;
        }
        pushM(m.opp,rd,+m.gf||0,+m.ga||0,g,a,mom);
      }else if(ti===m.opp){
        let g=0,a=0;
        (m.og||[]).forEach(o=>{if(o&&o.sc&&nz(o.sc)===k)g++;if(o&&o.as&&nz(o.as)===k)a++});
        let om=m.h2h?(m.gMom||""):(!m.mom?(m.omom||pickOppMom(m.opp,m.og,m.gf,m.ga)):"");
        if(!om&&m.h2h&&!m.mom&&!m.gMom&&typeof coopAutoH2hMom==="function"){
          const am=coopAutoH2hMom(m,actorTi);if(am&&am.ti===m.opp)om=am.n;
        }
        const mom=!!(om&&nz(om)===k);
        pushM(actorTi,rd,+m.ga||0,+m.gf||0,g,a,mom);
      }
    });
  };
  scanHuman(s.my,s.mt);
  if(s._coop&&s._gTi!=null&&Array.isArray(s._gMt)){
    scanHuman(s._gTi,s._gMt.filter(m=>m&&!m.h2h&&m.opp!==s.my));
  }
  const sim=ensureSim(s);
  let pruned=false;
  Object.values(sim.gm||{}).forEach(wkList=>{
    if(!Array.isArray(wkList))return;
    wkList.forEach((wk,wIdx)=>{
      if(!Array.isArray(wk))return;
      wk.forEach(m=>{
        if(!Array.isArray(m)||m.length<4)return;
        const [t1,t2,g1,g2,s1,s2,a1,a2]=m;
        if(t1!==ti&&t2!==ti)return;
        if(m.length<6){if((+g1||0)+(+g2||0)>0)pruned=true;return}
        const is1=t1===ti,oppTi=is1?t2:t1;
        const scL=is1?s1:s2,asL=is1?a1:a2;
        const g=(Array.isArray(scL)?scL:[]).filter(v=>nz(nmOf(ti,v))===k).length;
        const a=(Array.isArray(asL)?asL:[]).filter(v=>nz(nmOf(ti,v))===k).length;
        const mk=pickSimMom(t1,t2,+g1||0,+g2||0,s1,s2,a1,a2);
        const mom=!!(mk&&nz(mk.split("|")[0])===k&&+mk.split("|")[1]===ti);
        pushM(oppTi,`${isUcl(s.cfg)?"Lig Aş.":isLg(s.cfg)?"Lig":"Grup"} · ${wIdx+1}.H`,is1?+g1||0:+g2||0,is1?+g2||0:+g1||0,g,a,mom);
      });
    });
  });
  Object.entries(sim.ko||{}).forEach(([rd,pairs])=>{
    if(!Array.isArray(pairs))return;
    pairs.forEach(p=>{
      if(!p||p.w==null||(p.t1!==ti&&p.t2!==ti)||p.t1===s.my||p.t2===s.my||(s._gTi!=null&&(p.t1===s._gTi||p.t2===s._gTi)))return;
      if(!Array.isArray(p.s1)||!Array.isArray(p.s2)){if((+p.g1||0)+(+p.g2||0)>0)pruned=true;return}
      const is1=p.t1===ti,oppTi=is1?p.t2:p.t1;
      const checkLeg=(lRd,lg1,lg2,ls1,ls2,la1,la2)=>{
        const scL=is1?ls1:ls2,asL=is1?la1:la2;
        const g=(Array.isArray(scL)?scL:[]).filter(v=>nz(nmOf(ti,v))===k).length;
        const a=(Array.isArray(asL)?asL:[]).filter(v=>nz(nmOf(ti,v))===k).length;
        const mk=pickSimMom(p.t1,p.t2,lg1,lg2,ls1,ls2,la1,la2);
        const mom=!!(mk&&nz(mk.split("|")[0])===k&&+mk.split("|")[1]===ti);
        pushM(oppTi,lRd,is1?lg1:lg2,is1?lg2:lg1,g,a,mom);
      };
      if(Array.isArray(p.leg1)&&Array.isArray(p.leg2)&&p.leg1.length>=2&&p.leg2.length>=2){
        const l1a=+p.leg1[0]||0,l1b=+p.leg1[1]||0;
        checkLeg(`${rd} · 1.M`,l1a,l1b,p.s1.slice(0,l1a),p.s2.slice(0,l1b),(p.a1||[]).slice(0,l1a),(p.a2||[]).slice(0,l1b));
        checkLeg(`${rd} · 2.M`,+p.leg2[0]||0,+p.leg2[1]||0,p.s1.slice(l1a),p.s2.slice(l1b),(p.a1||[]).slice(l1a),(p.a2||[]).slice(l1b));
      }else{
        checkLeg(rd,+p.g1||0,+p.g2||0,p.s1,p.s2,p.a1,p.a2);
      }
    });
  });
  let archP=null;
  if(s.res&&s.res.tots){
    const allA=[...(s.res.tots.F||[]),...(s.res.tots.M||[]),...(s.res.tots.D||[]),...(s.res.tots.K||[])];
    archP=allA.find(x=>x&&x.ti===ti&&nz(x.n)===k)||null;
  }
  const tgA=s.res&&s.res.topG&&s.res.topG.ti===ti&&nz(s.res.topG.n)===k?s.res.topG:null;
  const mvA=s.res&&s.res.mvp&&s.res.mvp.ti===ti&&nz(s.res.mvp.n)===k?s.res.mvp:null;
  const g=Math.max(pStat?pStat.g:0,archP?archP.g||0:0,tgA?+tgA.g||0:0,mvA?+mvA.g||0:0,matches.reduce((acc,m)=>acc+m.g,0));
  const a=Math.max(pStat?pStat.a:0,archP?archP.a||0:0,mvA?+mvA.a||0:0,matches.reduce((acc,m)=>acc+m.a,0));
  const mom=Math.max(pStat?pStat.mom:0,archP?archP.mom||0:0,mvA?+mvA.mom||0:0,matches.filter(m=>m.mom).length);
  const ht=pStat?pStat.ht:matches.filter(m=>m.g>=3).length;
  const cs=tmStat?tmStat.cs:(archP?archP.cs||0:0);
  const tmO=tmStat?tmStat.o:0;
  return{
    n:f?f.n:name,ti,pos:f?f.p:(archP?archP.pos:"CM"),grp:f?f.g:(archP?archP.grp:"M"),
    ovr:f?f.o:(archP?archP.ovr:75),age:f?f.a:null,mine:ti===s.my,
    g,a,mom,ht,cs,tmO,mvp:3*g+2*a+2*mom,matches,pruned,sName:s.name
  };
}
function tpDlg(){
  const q=st.tpi;if(!q)return "";
  const s=st.coopMode?tiActiveSeason():(store.seasons.find(x=>x.id===q.sid)||cur());
  const d=tourneyPlayerDetail(s,q.n,q.ti);if(!d)return "";
  const cb=bspec(d.ti),sty=cb?` style="--pc1:${cb.c1};--pc2:${cb.c2}"`:"";
  const sub=`<span class="sqp p-${d.grp}" style="display:inline-flex;margin-right:5px">${esc(d.pos)}</span>${d.age?d.age+" yaş · ":""}${esc(T[d.ti].n)}`;
  const kpis=`<div class="pset-kpi" style="margin-top:10px">`+
    `<div class="pk2 emr"><b>${d.g}</b><span>Gol</span></div>`+
    `<div class="pk2 sky"><b>${d.a}</b><span>Asist</span></div>`+
    `<div class="pk2 gold"><b>${d.mom}</b><span>MOTM ★</span></div>`+
    `</div>`;
  const pills=[
    `<span class="dnam pos"><b>${d.g+d.a}</b><em>G+A</em></span>`,
    `<span class="dnam"><b>${d.mvp}</b><em>MVP Puanı</em></span>`
  ];
  if(d.tmO)pills.push(`<span class="dnam"><b>${d.tmO}</b><em>Takım Maçı</em></span>`);
  if(d.ht)pills.push(`<span class="dnam pos"><b>${d.ht}×</b><em>Hat-Trick</em></span>`);
  if(d.grp==="K"||d.grp==="D")pills.push(`<span class="dnam"><b>${d.cs}</b><em>Temiz Kasa</em></span>`);
  const metaHtml=`<div class="dnamets" style="margin:0 0 10px">${pills.join("")}</div>`;
  let matchHtml="";
  if(d.matches.length){
    const rows=d.matches.map(m=>{
      const rCls=m.gf>m.ga?"w":m.gf<m.ga?"l":"d";
      const bdgs=[];
      if(m.g)bdgs.push(`<i class="sg">${m.g}G</i>`);
      if(m.a)bdgs.push(`<i class="sa">${m.a}A</i>`);
      if(m.mom)bdgs.push(`<i class="sm">★ MOTM</i>`);
      return `<div class="tp-m">`+
        `${badge(m.oppTi,22)}`+
        `<div class="tp-mi"><b>${esc(m.oppName)}</b><small>${esc(m.rd)}</small></div>`+
        `<span class="podt-sc ${rCls}">${m.gf}–${m.ga}</span>`+
        `<span class="sqst">${bdgs.join("")}</span>`+
      `</div>`;
    }).join("");
    matchHtml=`<div class="pl-sec"><div class="pset-lbl">${esc(d.sName)} · Skor & Katkı Maçları (${d.matches.length})</div><div class="tp-mlist">${rows}</div></div>`;
  }else if(d.pruned&&(d.g||d.a||d.mom)){
    matchHtml=`<div class="pl-sec"><div class="note" style="margin:0">Bu sezon tamamlandığı için maç bazlı rakip dökümü arşivde sıkıştırıldı; sezon toplamları yukarıda gösteriliyor.</div></div>`;
  }else{
    matchHtml=`<div class="pl-sec"><div class="note" style="margin:0">${d.grp==="K"||d.grp==="D"?"Bu sezon gol/asist katkısı yerine savunma ve temiz kasa performansıyla öne çıktı.":"Bu sezon için kayıtlı gol/asist maçı bulunmuyor."}</div></div>`;
  }
  const leftBtn=d.mine&&!s._coop
    ? `<button class="btn pset-sec" data-a="pinfo" data-n="${esc(d.n)}" style="flex:1">Kariyer Profili</button>`
    : `<button class="btn pset-sec" data-a="tinfo" data-i="${d.ti}" data-v="${st.ti===d.ti?"list":"xi"}" style="flex:1">${st.ti===d.ti?"Tam Kadro Listesi":"Takım Kadrosu"}</button>`;
  return `<div class="dlg ti"><button class="tibk" data-a="tpclose" aria-label="Kapat"></button><div class="dbox tisheet plsheet"${sty} role="dialog" aria-modal="true" aria-label="${esc(d.n)} sezon performansı">`+
    `<div class="tih">${badge(d.ti,46)}<div class="tim"><b>${esc(d.n)}</b><span>${sub}</span></div><div class="tmo2"><b>${d.ovr}</b><i>GEN</i></div></div>`+
    kpis+metaHtml+matchHtml+
    `<div class="bar">${leftBtn}<button class="btn p" data-a="tpclose" style="flex:1">Kapat</button></div>`+
  `</div></div>`;
}
function totsPitchCard(s,st2){
  const xi=tourneyTots(s,st2);if(!xi)return "";
  const fmtStr=totsDispFmt(xi);
  const pitch=totsKpiHtml(xi)+totsPitchHtml(xi,s.id)+`<div class="bar" style="margin:10px 0 0"><button class="btn pset-sec" data-a="totsg" data-id="${s.id}" style="width:100%"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg><span>En İyi 11’i Görsel Olarak Paylaş</span></button></div><div class="note" style="margin:8px 0 0">Rol uyumlu ve mevki dengeli performans puanına göre en uygun formasyon otomatik seçilir. Oyuncuya dokunarak kime gol/asist attığını görebilirsin.</div>`;
  return psetCard("trophy","gold","Turnuvanın En İyi 11’i",(s.res&&s.res.tots?"Sezon arşivi":"Canlı performans seçkisi")+" · "+fmtStr,"TOTS",pitch);
}
function totsDlg(){
  const x=store.seasons.find(y=>y.id==st.totsv);if(!x)return "";
  const xi=tourneyTots(x,tourneyStats(x));if(!xi)return "";
  const mvp=x.res&&x.res.mvp,fmtStr=totsDispFmt(xi);
  return `<div class="dlg ti"><button class="tibk" data-a="no" aria-label="Kapat"></button><div class="dbox tisheet" role="dialog" aria-modal="true" aria-label="${esc(x.name)} En İyi 11">`+
    `<div class="tots-dlg-hd"><div><b>${esc(x.name)} · En İyi 11 (${esc(fmtStr)})</b><small>${mvp?`Turnuva MVP: ${esc(mvp.n)} (${mvp.g}G ${mvp.a}A ${mvp.mom}★)`:esc(fmt(x.cfg))}</small></div><button class="mb sc-ic" data-a="no" aria-label="Kapat">✕</button></div>`+
    totsKpiHtml(xi)+totsPitchHtml(xi,x.id)+
    `<div class="bar" style="margin:10px 0 0"><button class="btn p pset-pri" data-a="totsg" data-id="${x.id}" style="flex:1">Görsel Olarak Paylaş</button><button class="btn pset-sec" data-a="no">Kapat</button></div>`+
  `</div></div>`;
}
/* Turnuva › İstatistik: katlanabilir kart. Kapalıyken başlığın altında liderin adı görünür. Açık/kapalı durumu st.fo'da. */
const tsFold=(key,ic,tone,ttl,lead,body)=>`<details class="card pglass tsf ${tone}"${st.fo&&st.fo[key]?" open":""} ontoggle="(st.fo=st.fo||{}).${key}=this.open"><summary><span class="tsf-em"><i>${UICO[ic]}</i></span><span class="tsf-t"><b>${ttl}</b><small>${lead}</small></span><span class="tsf-ch" aria-hidden="true">${UICO.chev}</span></summary><div class="tsf-b">${body}</div></details>`;
function tstatView(s){
  if(!s.G||!s.G.length)return `<div class="card pglass">${emp("Turnuva istatistikleri kura sonrası burada görünür.")}</div>`;
  const st2=tourneyStats(s);
  if(!st2.matches.length)return `<div class="card pglass">${emp("Henüz oynanmış maç yok. İstatistikler maçlar oynandıkça dolar.")}</div>`;
  const P=st2.players,TMS=st2.teams;
  const prow=(o,i,val)=>`<button class="row tb${o.mine?" myrow":""}" data-a="tpinfo" data-n="${esc(o.n)}" data-i="${o.ti}" data-s="${s.id}">${i<3?`<span class="mdl m${i+1}">${i+1}</span>`:`<span class="lb" style="width:20px;font-weight:700;text-align:center">${i+1}</span>`}${badge(o.ti,22)}<span class="n"><b>${o.mine?"★ ":""}${esc(o.n)}</b> <small class="pm">${esc(T[o.ti].n)}</small></span><span class="g">${val}</span></button>`;
  const CROWN='<svg class="lcr" viewBox="0 0 24 20" aria-hidden="true"><path d="M2 17h20l1.5-11-6 4.5L12 2 6.5 10.5.5 6z"/><rect x="2" y="18" width="20" height="2" rx="1"/></svg>';
  const lead=(o,big,unit,sub)=>`<button class="lead tb" data-a="tpinfo" data-n="${esc(o.n)}" data-i="${o.ti}" data-s="${s.id}"><span class="lbd">${CROWN}${badge(o.ti,40)}</span><span class="ln"><b>${o.mine?"★ ":""}${esc(o.n)}</b><small>${esc(T[o.ti].n)}</small><small class="lsub">${sub}</small></span><span class="lnum"><b>${big}</b><i>${unit}</i></span></button>`;
  const podium=(arr,big,unit,sub,val)=>arr.length?lead(arr[0],big(arr[0]),unit,sub(arr[0]))+arr.slice(1).map((o,j)=>prow(o,j+1,val(o))).join(""):"";
  const trow=(o,i,val)=>`<button class="row tb${o.ti===s.my?" myrow":""}" data-a="tinfo" data-i="${o.ti}">${i<3?`<span class="mdl m${i+1}">${i+1}</span>`:`<span class="lb" style="width:20px;font-weight:700;text-align:center">${i+1}</span>`}${badge(o.ti,22)}<span class="n"><b>${o.ti===s.my?"★ ":""}${esc(T[o.ti].n)}</b></span><span class="g">${val}</span></button>`;
  const by=(f,tie)=>(a,b)=>(b[f]-a[f])||(tie?tie(a,b):0)||TR_CMP(a.n,b.n);
  const mvp=P.filter(o=>o.mvp>0).sort(by("mvp",(a,b)=>b.g-a.g||b.a-a.a)).slice(0,5);
  const gol=P.filter(o=>o.g>0).sort(by("g",(a,b)=>b.a-a.a)).slice(0,10);
  const asi=P.filter(o=>o.a>0).sort(by("a",(a,b)=>b.g-a.g)).slice(0,10);
  const ht=P.filter(o=>o.ht>0).sort(by("ht",(a,b)=>b.g-a.g)).slice(0,5);
  const gt=TMS.filter(o=>o.o>0);
  const topGf=gt.slice().sort((a,b)=>b.gf-a.gf||(b.gf-b.ga)-(a.gf-a.ga)).slice(0,5);
  const topDef=gt.slice().sort((a,b)=>a.ga/a.o-b.ga/b.o||b.o-a.o).slice(0,5);
  const topW=gt.slice().sort((a,b)=>b.w-a.w||(b.gf-b.ga)-(a.gf-a.ga)).slice(0,5);
  const topCs=gt.filter(o=>o.cs>0).sort((a,b)=>b.cs-a.cs||a.ga-b.ga||b.o-a.o).slice(0,5);
  const topAv=gt.slice().sort((a,b)=>(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf).slice(0,5);
  const M=st2.matches,totG=M.reduce((a,m)=>a+m.g1+m.g2,0);
  const big=M.slice().sort((a,b)=>Math.abs(b.g1-b.g2)-Math.abs(a.g1-a.g2)||(b.g1+b.g2)-(a.g1+a.g2))[0];
  const hi=M.slice().sort((a,b)=>(b.g1+b.g2)-(a.g1+a.g2))[0];
  const mline=m=>`<div class="simm"><button class="tl" data-a="tinfo" data-i="${m.t1}">${esc(T[m.t1].n)}</button><b>${m.g1}–${m.g2}</b><button class="tl" data-a="tinfo" data-i="${m.t2}">${esc(T[m.t2].n)}</button></div>`;
  let h=totsPitchCard(s,st2);
  if(mvp.length)h+=tsFold("tsMvp","trophy","gold","Turnuva MVP’si",`${esc(mvp[0].n)} · ${mvp[0].mvp} puan`,`<div class="tsf-n">Puan: 3×gol + 2×asist + 2×MOTM</div>`+podium(mvp,o=>o.mvp,"puan",o=>`${o.g}G · ${o.a}A · ${o.mom}★`,o=>`${o.mvp}p<small class="mvpd">${o.g}G · ${o.a}A · ${o.mom}★</small>`));
  if(gol.length)h+=tsFold("tsGol","boot","gold","Gol Krallığı",`${esc(gol[0].n)} · ${gol[0].g} gol`,podium(gol,o=>o.g,"gol",o=>`${o.a} asist`,o=>`${o.g}G`));
  h+=tsFold("tsAsi","play","sky","Asist Krallığı",asi.length?`${esc(asi[0].n)} · ${asi[0].a} asist`:"Henüz asist yok",asi.length?podium(asi,o=>o.a,"asist",o=>`${o.g} gol`,o=>`${o.a}A`):`<div class="note" style="margin:0">Asist verisi oynanan maçlardan toplanır; henüz asist kaydı yok.</div>`);
  if(ht.length)h+=tsFold("tsHt","spark","sky","Hat-Trick Yapanlar",`${ht.length} oyuncu · tek maçta 3+ gol`,ht.map((o,i)=>prow(o,i,`${o.ht}×`)).join(""));
  h+=tsFold("tsGf","bolt","emr","En Golcü Takımlar",topGf.length?`${esc(T[topGf[0].ti].n)} · ${topGf[0].gf} gol`:"",topGf.map((o,i)=>trow(o,i,`${o.gf} gol`)).join(""));
  h+=tsFold("tsDef","shield","sky","En Az Gol Yiyen Takımlar",topDef.length?`${esc(T[topDef[0].ti].n)} · maç başı ${(topDef[0].ga/topDef[0].o).toFixed(2).replace(".",",")}`:"",topDef.map((o,i)=>trow(o,i,`${(o.ga/o.o).toFixed(2)} <small>(${o.ga})</small>`)).join(""));
  h+=tsFold("tsWin","flame","emr","En Çok Kazanan Takımlar",topW.length?`${esc(T[topW[0].ti].n)} · ${topW[0].w} galibiyet`:"",topW.map((o,i)=>trow(o,i,`${o.w} G`)).join(""));
  if(topCs.length)h+=tsFold("tsCs","shield","emr","En Çok Temiz Kasa",`${esc(T[topCs[0].ti].n)} · ${topCs[0].cs} maç`,topCs.map((o,i)=>trow(o,i,`${o.cs} maç <small>(${o.o}M)</small>`)).join(""));
  if(topAv.length)h+=tsFold("tsAv","bolt","sky","En İyi Averaj",`${esc(T[topAv[0].ti].n)} · ${topAv[0].gf-topAv[0].ga>0?"+":""}${topAv[0].gf-topAv[0].ga}`,topAv.map((o,i)=>{const av=o.gf-o.ga;return trow(o,i,`${av>0?"+":""}${av} <small>(${o.gf}/${o.ga})</small>`)}).join(""));
  h+=surpriseTeamsCard(s,st2);
  const sumBody=`<div class="pset-kpi" style="margin-bottom:10px">`+
    `<div class="pk2 sky"><b>${M.length}</b><span>Toplam Maç</span></div>`+
    `<div class="pk2 emr"><b>${totG}</b><span>Toplam Gol</span></div>`+
    `<div class="pk2 sky"><b>${(totG/M.length).toFixed(2).replace(".",",")}</b><span>Gol / Maç</span></div>`+
    `</div>`+
    (big?`<div class="pset-lbl" style="margin-top:4px">En Farklı Skor · ${esc(big.rd)}</div>${mline(big)}`:"")+
    (hi?`<div class="pset-lbl" style="margin-top:8px">En Gollü Maç · ${esc(hi.rd)}</div>${mline(hi)}`:"");
  h+=tsFold("tsSum","radar","emr","Turnuva Özeti",`${M.length} maç · ${totG} gol`,sumBody);
  return h+`<p class="note">Rakip ve yapay zekâ maçlarındaki golcü ve asistçiler kadro gücüne göre simüle edilir; senin takımının verileri girdiğin maçlardan gelir.</p>`}
function fixtureView(s){
  if(!s.G||!s.G.length)return emp("Henüz kura çekilmedi. Fikstür kura sonrası burada görünür.");
  const sim=ensureSim(s),gl=s.cfg.gl||1,ucl=isUcl(s.cfg),myGm=(s.mt||[]).filter(m=>m.rd==="Grup");
  const totW=ucl?lmW(s.cfg):(Math.max(0,...s.G.map(g=>Math.max(0,g.length-1)))*gl);
  const maxW=Math.min(totW||Infinity,Math.max(sim.w||0,myGm.length));
  const koHtml=koBracketCard(s);
  if(!totW)return koHtml?(mcLiveBar(s)+koHtml):emp("Bu turnuvada oynanacak grup/lig maçı bulunamadı.");
  const selW=(st.fxw===999||(st.fxw>=1&&st.fxw<=totW))?st.fxw:(maxW||1);
  const fxSide=(i,cls,st2)=>`<button class="ftm ${cls}${st2?" "+st2:""}" data-a="tinfo" data-i="${i}" aria-label="${esc(T[i].n)} kadrosunu incele">${badge(i,34)}<span class="nm">${esc(T[i].n)}</span></button>`;
  const row=(t1,t2,done,g1,g2,mine,det)=>{
    const w1=done&&g1>g2,w2=done&&g2>g1,myHome=t1===s.my,myG=myHome?g1:g2,opG=myHome?g2:g1,res=mine&&done?(myG>opG?" w":myG<opG?" l":" d"):"";
    const sc=done
      ?`<div class="fsc" role="img" aria-label="${esc(T[t1].n)} ${g1}, ${esc(T[t2].n)} ${g2}"><span${w2?' class="lose"':""}>${g1}</span><i></i><span${w1?' class="lose"':""}>${g2}</span></div>`
      :`<div class="fsc vs"><span>vs</span></div>`;
    return `<div class="fxm${mine?" mine":""}${res}"><div class="fmt">${fxSide(t1,"h",w1?"win":w2?"lose":"")}${sc}${fxSide(t2,"a",w2?"win":w1?"lose":"")}</div>${det||""}</div>`};
  const seqC=nob();
  const nextOpp=(gi,w)=>{
    if(!seqC[gi]){
      const riv=grpRivals(s,gi),cnt=nob(),sq=[];
      myGm.forEach(m=>{if(m.opp!=null)cnt[m.opp]=(cnt[m.opp]||0)+1});
      for(let k=myGm.length;k<totW;k++){const o=nextGrpOpp(riv,i=>cnt[i]||0,gl);sq.push(o===undefined?null:o);if(o!==undefined)cnt[o]=(cnt[o]||0)+1}
      seqC[gi]=sq}
    const o=seqC[gi][w-myGm.length-1];return o==null?null:o};
  const othersPairs=(gi,w,opp)=>{
    const g=s.G[gi],half=g.length-1;if(half<1)return [];
    const base=circleRounds([s.my,...g.filter(x=>x!==s.my)],false),isSec=w>half;
    const fnd=opp==null?null:base.find(r=>r.some(([a,b])=>(a===s.my&&b===opp)||(b===s.my&&a===opp)));
    return (fnd||base[(w-1)%half]||[]).filter(([a,b])=>a!==s.my&&b!==s.my).map(([a,b])=>isSec?[b,a]:[a,b])};
  const wkData=(gi,w)=>{
    const g=s.G[gi],mn=s.my!=null&&g.includes(s.my),its=[];let played=0,total=0,myOpp=null;
    if(ucl){
      const uSched=uclMySchedule(s),uMe=uSched.find(x=>x.w===w);
      if(uMe&&T[uMe.opp]){
        total++;
        const m=myGm.find(x=>x.opp===uMe.opp)||myGm[w-1];
        if(m&&m.opp===uMe.opp){
          played++;
          its.push(uMe.home?row(s.my,uMe.opp,true,m.gf,m.ga,true,fxUserDet(s,m,false)):row(uMe.opp,s.my,true,m.ga,m.gf,true,fxUserDet(s,m,true)));
        }else{
          its.push(uMe.home?row(s.my,uMe.opp,false,0,0,true,""):row(uMe.opp,s.my,false,0,0,true,""));
        }
      }
      const wkM=sim.gm[0]&&sim.gm[0][w-1];
      if(wkM&&wkM.length){wkM.forEach(m=>{const[t1,t2,g1,g2,s1,s2,a1,a2]=m;if(T[t1]&&T[t2]){played++;total++;its.push(row(t1,t2,true,g1,g2,false,fxSimDet(t1,t2,g1,g2,s1,s2,a1,a2)))}})}
      else simWeekPairs(s,0,w).forEach(([t1,t2])=>{if(T[t1]&&T[t2]){total++;its.push(row(t1,t2,false,0,0,false,""))}});
      return {h:its.join(""),played,total};
    }
    if(mn){
      const m=myGm[w-1];total++;
      if(m&&m.opp!=null&&T[m.opp]){played++;myOpp=m.opp;its.push(row(s.my,m.opp,true,m.gf,m.ga,true,fxUserDet(s,m)))}
      else if(w>myGm.length){myOpp=nextOpp(gi,w);if(myOpp!=null&&T[myOpp])its.push(row(s.my,myOpp,false,0,0,true,""))}
    }
    const wkM=sim.gm[gi]&&sim.gm[gi][w-1];
    if(wkM&&wkM.length){wkM.forEach(m=>{const[t1,t2,g1,g2,s1,s2,a1,a2]=m;if(T[t1]&&T[t2]){played++;total++;its.push(row(t1,t2,true,g1,g2,false,fxSimDet(t1,t2,g1,g2,s1,s2,a1,a2)))}})}
    else (mn?othersPairs(gi,w,myOpp):simWeekPairs(s,gi,w)).forEach(([t1,t2])=>{if(T[t1]&&T[t2]){total++;its.push(row(t1,t2,false,0,0,false,""))}});
    return {h:its.join(""),played,total}};
  const wkTabs=`<div class="wktabs" role="group" aria-label="Hafta seç">${rg(totW).map(i=>`<button class="chip ${selW===i+1?"on":""}${i+1>maxW?" up":""}" data-a="fxw" data-v="${i+1}" ${selW===i+1?'aria-current="true"':""}>${i+1}. Hafta</button>`).join("")}${totW>1?`<button class="chip ${selW===999?"on":""}" data-a="fxw" data-v="999">Tümü</button>`:""}</div>`;
  const weeks=selW===999?rg(totW).map(i=>i+1):[selW];
  const order=s.G.map((g,gi)=>gi).sort((a,b)=>(s.G[b].includes(s.my)?1:0)-(s.G[a].includes(s.my)?1:0));
  const body=weeks.map(w=>{
    let pl=0,tt=0;
    const blks=order.map(gi=>{const d=wkData(gi,w);pl+=d.played;tt+=d.total;return d.h?`<div class="wkblk">${s.G.length>1?`<div class="fgh"><span>${gname(s,gi)}</span></div>`:""}<div class="fml">${d.h}</div></div>`:""}).join("");
    const pct=tt?Math.round(pl/tt*100):0;
    return `<section class="fxw"><div class="fwh"><h3>${w}. Hafta</h3>${tt?`<span class="fwp"><b>${pl}/${tt}</b> maç oynandı</span>`:""}</div>${tt?`<div class="fwbar" role="progressbar" aria-label="Oynanan maç" aria-valuemin="0" aria-valuemax="${tt}" aria-valuenow="${pl}"><i style="width:${pct}%"></i></div>`:""}${blks||`<div class="note">Bu hafta için maç yok.</div>`}</section>`}).join("");
  if(koHtml){
    const fxv=st.fxv==="grp"?"grp":"ko";
    const swBar=`<div class="stabs seg2" style="margin:0 0 10px" role="tablist" aria-label="Fikstür görünümü"><button class="chip ui-btn ${fxv==="ko"?"on":""}" role="tab" aria-selected="${fxv==="ko"}" data-a="fxv" data-v="ko">${uiIco("tree")}<span>Eleme Ağacı</span></button><button class="chip ui-btn ${fxv==="grp"?"on":""}" role="tab" aria-selected="${fxv==="grp"}" data-a="fxv" data-v="grp">${uiIco("cal")}<span>${ucl?"Lig Aşaması Fikstürü":"Grup Fikstürü"}</span></button></div>`;
    return swBar+(fxv==="ko"?(mcLiveBar(s)+koHtml):(fdrStrip(s)+rankRaceCard(s)+wkTabs+body));
  }
  return fdrStrip(s)+rankRaceCard(s)+wkTabs+body}
const emp=t=>`<div class="emp">${PITCH}${t}</div>`;
const qOk=s=>!!(s.lk&&s.my!=null&&s.G&&s.P);
const NAV5=[["Sezon",'<path d="M5 21V4M5 5h11l-2 3.5L16 12H5"/>',[7,0,1],7],["Turnuva",'<path d="M4 6h5M4 18h5M9 6v12M9 12h6M15 12h5"/>',[2,3,8,9],2],["İstat.",'<path d="M5 20V10M12 20V4M19 20v-7"/>',[4],4],["Geçmiş",'<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5v1a3 3 0 0 0 3 3M16 6h3v1a3 3 0 0 1-3 3M12 13v4M8 20h8"/>',[5],5],["Ayarlar",'<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>',[6],6]];
const tabPre=t=>t==0||t==1?`<div class="bar"><button class="chip backpill" data-t="7">‹ Sezon</button></div>`:t==2||t==3||t==8||t==9?`<div class="ptabs ttabs" role="tablist" aria-label="Turnuva bölümleri">${[[2,"Kura"],[3,"Gruplar"],[8,"Fikstür"],[9,"İstatistik"]].map(([id,lb])=>`<button class="chip ${t==id?"on":""}" role="tab" aria-selected="${t==id}" ${t==id?'aria-current="page"':""} data-t="${id}">${lb}</button>`).join("")}</div>`:"";
const FDL={w:"Galibiyet (G)",d:"Beraberlik (B)",l:"Mağlubiyet (M)"};
const dotsOf=ms=>ms.slice(-5).map(m=>{const r=mres(m);return `<i class="fd ${r}" role="img" aria-label="${FDL[r]}" title="${FDL[r]}: ${esc(m.on)} ${m.gf}-${m.ga}"></i>`}).join("");
const SBI={
  edit:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19.2 8.8a2.1 2.1 0 0 0-3-3L5 17z"/><path d="M14 7l3 3"/></svg>',
  card:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="3"/><circle cx="9" cy="10.2" r="1.5"/><path d="M4 17.5l5-4.5 3.5 3 3-2.5 4.5 4"/></svg>',
  del:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V4.5h4V7M7 7l.8 12.5h8.4L17 7M10.5 11v5M13.5 11v5"/></svg>'
};
const sbF2=x=>(+x).toFixed(2).replace(".",","),sbFP=x=>"%"+Math.round(+x),sbFI=x=>String(Math.round(+x));
function sbCmp(label,a,b,f){
  const has=a!=null&&b!=null,lead=has&&a!==b?(a>b?"l":"r"):"";
  const cls=(side)=>lead?(lead==side?" ld":" lo"):"";
  const bar=has&&(a>0||b>0)?`${a>0?`<i class="${lead=="r"?"dim":""}" style="flex:${a}"></i>`:""}${b>0?`<i class="o${lead=="l"?" dim":""}" style="flex:${b}"></i>`:""}`:"";
  return `<div class="sbr"><b class="a${cls("l")}">${a==null?"—":f(a)}</b><span>${label}</span><b class="b${cls("r")}">${b==null?"—":f(b)}</b><div class="sbb">${bar}</div></div>`;
}
function sbRow(s,m,isFirst){
  const r=mres(m),oi=m.opp!=null&&T[m.opp]?m.opp:ixOf(m.on),me=s.my!=null&&T[s.my]?s.my:null;
  const sub=m.pf!=null&&m.pa!=null?`<small>P ${m.pf}–${m.pa}</small>`:m.et?`<small>UZ</small>`:"";
  // --- Goller / asistler / maçın adamı: sarmalanan rozetler (tek satırda kesilmez) ---
  const evs=[];
  if(Array.isArray(m.gls)&&m.gls.some(g=>g&&g.sc)){
    m.gls.filter(g=>g&&g.sc).forEach(g=>evs.push(isKK(g.sc)?`<span class="sbev og">${uiIco("ball")}<b>Kendi Kalesine (KK)</b></span>`:`<span class="sbev">${uiIco("ball")}<b>${esc(g.sc)}</b>${g.as?`<em class="ui-lbl">${uiIco("assist")}<span>${esc(g.as)}</span></em>`:""}</span>`));
  }else{
    Object.entries(m.sc||{}).filter(e=>e[1]>0).forEach(([n,g])=>evs.push(`<span class="sbev${isKK(n)?" og":""}">${uiIco("ball")}<b>${isKK(n)?"Kendi Kalesine (KK)":esc(n)}</b>${g>1?`<em>×${g}</em>`:""}</span>`));
    Object.entries(m.as||{}).filter(e=>e[1]>0).forEach(([n,a])=>evs.push(`<span class="sbev as">${uiIco("assist")}<b>${esc(n)}</b>${a>1?`<em>×${a}</em>`:""}</span>`));
  }
  const oppMom=!m.mom&&(m.omom||(m.opp!=null?pickOppMom(m.opp,m.og,m.gf,m.ga):""));
  if(m.mom)evs.push(`<span class="sbev mom" title="Maçın adamı"><i>★</i><b>${esc(m.mom)}</b></span>`);
  else if(oppMom)evs.push(`<span class="sbev mom" title="Maçın adamı"><i>★</i><b>${esc(oppMom)}</b><em>${esc(m.on)}</em></span>`);
  const evHtml=evs.length?`<div class="sbevs">${evs.join("")}</div>`:"";
  // --- İstatistik paneli: Sen – Rakip karşılaştırma çubukları ---
  const des=matchDeserve(m),eff=xgEffInfo(m),stObj=m.stats;
  let panel="";
  if(stObj){
    const rows=[];
    if(stObj.myXg!=null||stObj.oppXg!=null)rows.push(sbCmp("xG",stObj.myXg,stObj.oppXg,sbF2));
    if(stObj.myPos!=null)rows.push(sbCmp("Topla oynama",stObj.myPos,stObj.oppPos??(100-stObj.myPos),sbFP));
    if(stObj.myShots!=null||stObj.oppShots!=null)rows.push(sbCmp("Şut",stObj.myShots,stObj.oppShots,sbFI));
    if(stObj.mySot!=null||stObj.oppSot!=null)rows.push(sbCmp("İsabetli şut",stObj.mySot,stObj.oppSot,sbFI));
    if(stObj.myPass!=null||stObj.oppPass!=null)rows.push(sbCmp("Pas isabeti",stObj.myPass,stObj.oppPass,sbFP));
    const chips=[];
    if(stObj.oppSot!=null){const sv=Math.max(0,stObj.oppSot-(+m.ga||0));chips.push(`<span class="sbchip" title="Kaleci kurtarışı: rakibin isabetli şutlarından gole dönüşmeyenler">Kurtarış <b>${sv}/${stObj.oppSot}</b></span>`)}
    if(eff)chips.push(`<span class="xgeff ${eff.cls}" title="${esc(eff.t)} · Gol − xG: attığın gol ile pozisyonlarının değeri arasındaki fark">Gol − xG: ${eff.s}</span>`);
    if(rows.length||chips.length){
      const open=(st.mexp&&m.id in st.mexp)?!!st.mexp[m.id]:!!isFirst;
      const sumMini=[];
      if(stObj.myXg!=null&&stObj.oppXg!=null)sumMini.push(`xG ${sbF2(stObj.myXg)}–${sbF2(stObj.oppXg)}`);
      if(stObj.myPos!=null)sumMini.push(`%${Math.round(stObj.myPos)} top`);
      if(stObj.myShots!=null)sumMini.push(`${stObj.myShots} şut`);
      panel=`<button class="sbtog${open?" open":""}" data-a="mexp" data-id="${m.id}" data-def="${isFirst?1:0}" aria-expanded="${open}"><span class="ui-lbl">${uiIco("chart")}<span>Maç İstatistikleri${!open&&sumMini.length?` <small>· ${sumMini.join(" · ")}</small>`:""}</span></span><i>${open?"▴":"▾"}</i></button>`+
        (open?`<div class="sbst">${rows.length?`<div class="sbsth"><span>Sen</span><span>Rakip</span></div>${rows.join("")}`:""}${chips.length?`<div class="sbchips">${chips.join("")}</div>`:""}</div>`:"");
    }
  }
  const why=deserveWhy(m,des);
  const callout=des?`<div class="sbv ${des.k}"><b><span aria-hidden="true">${des.ic}</span>${esc(des.t)}</b>${why?`<p>${esc(why)}</p>`:""}</div>`:"";
  const impChips=[];
  if(Array.isArray(m.pr)&&m.pr.length>=3){
    if(r==="w"&&m.pr[0]<=28)impChips.push(`<span class="sbsurp pos">Sürpriz Zafer · %${m.pr[0]} şansla</span>`);
    else if(r==="d"&&m.pr[0]<=22)impChips.push(`<span class="sbsurp sky">Değerli Puan · %${m.pr[0]} gal. şansı</span>`);
    else if(r==="l"&&m.pr[0]>=60)impChips.push(`<span class="sbsurp neg">Sürpriz Kayıp · %${m.pr[0]} favoriyken</span>`);
  }
  if(m.imp){
    if(Math.abs(+m.imp.dq||0)>=4)impChips.push(`<span class="sbsurp ${m.imp.dq>0?"pos":"neg"}">${esc(m.imp.ql||"Tur")} ${m.imp.dq>0?"+":"−"}%${Math.abs(m.imp.dq)}</span>`);
    if(Math.abs(+m.imp.dch||0)>=3)impChips.push(`<span class="sbsurp ${m.imp.dch>0?"gold":"neg"}">Kupa ${m.imp.dch>0?"+":"−"}%${Math.abs(m.imp.dch)}</span>`);
  }
  const impHtml=impChips.length?`<div class="sbimps">${impChips.join("")}</div>`:"";
  const crest=i=>i!=null&&i>=0&&T[i]?badge(i,38):`<span class="sbph" aria-hidden="true">${uiIco("ball")}</span>`;
  const myN=me!=null?esc(T[me].n):"Takımım";
  const act=`<div class="sbact"><button class="mb" data-a="medit" data-id="${m.id}" aria-label="Maçı düzenle" title="Maçı düzenle">${SBI.edit}</button><button class="mb" data-a="mkart" data-id="${m.id}" aria-label="Maç kartı oluştur" title="Maç kartı oluştur">${SBI.card}</button><button class="mb dl" data-a="mdel" data-id="${m.id}" aria-label="Maçı sil" title="Maçı sil">${SBI.del}</button></div>`;
  const gIdx=m.rd=="Grup"?((s.mt||[]).filter(q=>q.rd=="Grup").indexOf(m)+1):0;
  const mDt=(()=>{if(m.dt)return m.dt;const ts=+m.id;if(!Number.isFinite(ts)||ts<1e12)return "";try{return new Date(ts).toLocaleDateString("tr-TR",{day:"numeric",month:"short"})}catch(e){return ""}})();
  const mSub=[gIdx?`${gIdx}. Hafta`:"",mDt].filter(Boolean).join(" · ");
  const sbCol=` style="--c1:${me!=null?bspec(me).c1:"var(--ac)"};--c2:${oi!=null&&oi>=0&&T[oi]?bspec(oi).c1:"#f97316"}"`;
  return `<div class="sbcard sb-${r}${des&&(des.k=="unlucky"||des.k=="undeserved")?" "+des.k:""}"${sbCol}><div class="sbtop"><div class="sbtop-l"><span class="sbrd">${esc(m.rd==="Grup"?(isUcl(s.cfg)?"Lig Aşaması":isLg(s.cfg)?"Lig":"Grup"):m.rd)}${m.lg?" · "+m.lg+". maç":""}</span>${mSub?`<span class="sbdt">${esc(mSub)}</span>`:""}</div>${act}</div><div class="sbmain"><div class="sbtm hm">${crest(me)}<span class="n">${myN}</span></div><div class="sbsc ${r}" aria-label="${{w:"Galibiyet",d:"Beraberlik",l:"Mağlubiyet"}[r]}">${m.gf} – ${m.ga}${sub}</div><div class="sbtm aw">${crest(oi)}<span class="n">${esc(m.on)}</span></div></div>${panel}${impHtml}${callout}${evHtml}</div>`}
function matchLog(s){const ms=s.mt||[],showM=st.mall?ms.slice().reverse():ms.slice(-8).reverse();
  return `<div class="card pglass mlog"><h3>Maç günlüğü<span class="fm">${dotsOf(ms)}</span></h3>`+
  (ms.length?`<div class="rt sbhd"><span>${st.mall?"Tüm maçlar ("+ms.length+")":"Son maçlar"}</span></div>`+vzBtn()+showM.map((m,idx)=>vzIsC()?vzRow(m):sbRow(s,m,idx===0)).join("")+(ms.length>8?`<div class="bar" style="margin:8px 0 0"><button class="chip" data-a="mall" style="width:100%">${st.mall?"Daha az göster":"Tüm maçları göster ("+ms.length+")"}</button></div>`:""):emp("Maç sonuçlarını Turnuva › Gruplar ekranından girebilirsin. G-B-M, gol ve oyuncu golleri otomatik güncellenir."))+`</div>`}
const sheetHtml=(s,fresh)=>`<button class="qbk${fresh?" in":""}" data-a="qx" aria-label="Kapat"></button><div class="sheet${fresh?" in":""}" role="dialog" aria-label="Maç sonucu">${matchCard(s,true)}</div>`;
function grpState(s){
  if(s.my==null||!s.G||(!s.cfg.gs&&!isUcl(s.cfg)))return null;
  const gi=s.G.findIndex(g=>g.includes(s.my));if(gi<0)return null;
  const need=totWeeks(s.cfg),ms=s.mt||[],gm=ms.filter(m=>m.rd=="Grup");
  let pts=0,gf=0,ga=0;
  gm.forEach(m=>{const a=+m.gf||0,b=+m.ga||0;gf+=a;ga+=b;pts+=a>b?3:a==b?1:0});
  const ko=ms.some(m=>m.rd!="Grup"),done=gm.length>=need,gq=s.gq==1||ko;
  const rem=grpRivals(s,gi).filter(i=>gm.filter(m=>m.opp===i).length<s.cfg.gl);
  return{gi,need,played:gm.length,pts,gd:gf-ga,done,ko,gq,pend:done&&!gq&&!s.res,rem}}
function grpBox(s){
  const g=grpState(s);if(!g)return "";
  const lg=isLg(s.cfg),ucl=isUcl(s.cfg),gd=(g.gd>0?"+":g.gd<0?"−":"")+Math.abs(g.gd),gs=s.cfg.gs||4;
  const pct=g.need?Math.min(100,Math.round(g.played/g.need*100)):0;
  const gdCls=g.gd>0?" pos":g.gd<0?" neg":"";
  const rows=calcGroupTable(s,g.gi),hasTbl=rows.some(r=>r.o>0);
  const myRk=hasTbl?(rows.findIndex(r=>r.ti===s.my)+1):0;
  const qMax=ucl?8:(s.cfg.q||2),rkCls=myRk===1?" r1":(!lg&&myRk>0&&myRk<=qMax)?" rq":(ucl&&myRk>8&&myRk<=24)?" rpo":"";
  const gl=(lg||ucl)?"★":GL(g.gi);
  let h=`<div class="card pgrp">
    <div class="pgh">
      <span class="pgl">${gl}</span>
      <div class="pgt">
        <b>${ucl?swName(s.cfg)+" Durumu":lg?"Lig Durumu":"Grubum"}</b>
        <small>${ucl?"<span>36 takım · "+lmW(s.cfg)+" maç</span> <span>İlk 8 Son 16 · 9–24 Play-Off</span>":lg?`${s.cfg.N} takımlı lig`:`${gname(s,g.gi)} · ${gs} takım`}</small>
      </div>
      ${myRk?`<span class="pgrk${rkCls}">${myRk}. Sıra</span>`:""}
    </div>
    <div class="pgprog" role="progressbar" aria-label="Oynanan maç" aria-valuemin="0" aria-valuemax="${g.need}" aria-valuenow="${g.played}">
      <div class="pgpt"><span>İlerleme</span><b>${g.played} / ${g.need} maç</b></div>
      <div class="pgpb"><i style="width:${pct}%"></i></div>
    </div>
    <div class="pgkpi">
      <div class="pk"><span>Oynanan</span><b>${g.played}<small>/${g.need}</small></b></div>
      <div class="pk hi"><span>Puan</span><b>${g.pts}</b></div>
      <div class="pk${gdCls}"><span>Averaj</span><b>${gd}</b></div>
    </div>`;
  if(!lg&&!ucl&&s.cfg.gs&&!g.done&&hasTbl&&rows.length>qMax){
    const myRow=rows.find(r=>r.ti===s.my);
    if(myRow){
      const myRem=Math.max(0,g.need-myRow.o),myPts=myRow.pts,myMax=myPts+myRem*3;
      const others=rows.filter(r=>r.ti!==s.my);
      const aheadLocked=others.filter(r=>r.pts>myMax).length;
      const canBeatMe=others.filter(r=>r.pts+Math.max(0,g.need-r.o)*3>=myPts).length;
      let mCls="",mTxt="";
      if(canBeatMe<qMax){mCls="ok";mTxt="✓ Gruptan çıkmayı garantiledin!"}
      else if(aheadLocked>=qMax){mCls="dead";mTxt="✗ Matematiksel olarak gruptan çıkma şansın kalmadı"}
      else if(myRem<=2){
        const potSorted=others.map(r=>r.pts+Math.max(0,g.need-r.o)*3).sort((a,b)=>b-a);
        const needLock=Math.max(0,(potSorted[qMax-1]||0)+1-myPts);
        if(needLock>0&&needLock<=myRem*3){mCls="info";mTxt=`${uiIco("boot")}<span>Çıkmayı garantilemek için kalan ${myRem} maçta ${needLock} puan yetiyor</span>`}
        else{mCls="warn";mTxt=myRem===1?`${uiIco("flame")}<span>Son maç · Gruptan çıkış kaderini bu maç belirleyecek</span>`:`${uiIco("bolt")}<span>Son ${myRem} maç · Çıkış hattı için kritik viraj</span>`}
      }
      if(mTxt)h+=`<div class="pgmath ${mCls}">${mTxt}</div>`;
    }
  }
  if(!g.done&&g.rem.length){
    h+=`<div class="pgrem">
      <div class="pgrl">Kalan ${lg?"lig":"grup"} rakipleri (${g.rem.length})</div>
      <div class="pgchips">${g.rem.map(i=>`<button class="pgchip" data-a="tinfo" data-i="${i}" aria-label="${esc(T[i].n)} kadrosunu incele">${badge(i,16)}<span>${esc(T[i].n)}</span></button>`).join("")}</div>
    </div>`;
  }
  if(lg){
    const sim=ensureSim(s),totW=totWeeks(s.cfg);
    if(g.done&&!s.res){
      const out=getTourneyOutcome(s);
      h+=out&&out.done
        ? `<div class="gq"><b>Lig tamamlandı!</b><div class="note" style="margin:2px 0 8px">Ligi <b>${out.myRk}. sırada</b> (${g.pts} puan, ${gd} averaj) bitirdin. Şampiyon: <b>${esc(T[out.ch].n)}</b>.</div><button class="btn p cta ui-btn" data-a="fintrn">${uiIco("trophy")}<span>Turnuvayı Sonlandır ve Kaydet</span></button></div>`
        : `<div class="pgmath info">${uiIco("bolt")}<span>Tüm lig maçlarını tamamladın (${g.pts} puan) · kesin sıralama için kalan haftaları simüle et</span></div>`;
    }
    if(sim.w<totW&&g.played>sim.w)h+=`<div class="bar" style="margin:10px 0 0"><button class="btn p ui-btn" data-a="simw" style="flex:1">${uiIco("bolt")}<span>${sim.w+1}. Hafta Maçlarını Simüle Et</span></button></div>`;
    return h+`</div>`;
  }
  const sim=ensureSim(s),totW=totWeeks(s.cfg);
  if(ucl&&!g.done&&hasTbl&&myRk>0){
    const zMsg=myRk<=8?`✓ İlk 8’desin (${myRk}.) · Doğrudan Son 16 hattı`:myRk<=24?`${myRk}. sırasın · Play-Off hattı (İlk 8’e ${Math.max(0,rows[7].pts-rows[myRk-1].pts+1)} puan)`:`${myRk}. sırasın · Elenme hattı (İlk 24’e ${Math.max(0,rows[23].pts-rows[myRk-1].pts+1)} puan)`;
    h+=`<div class="pgmath ${myRk<=8?"ok":myRk<=24?"info":"dead"}">${zMsg}</div>`;
  }
  if(g.done&&sim.w<totW&&!s.res){
    h+=`<div class="pgmath info">${uiIco("bolt")}<span>${ucl?lmW(s.cfg)+" lig maçını tamamladın":"Grup maçlarını tamamladın"} · sıralamayı ve eleme ağacını kesinleştirmek için son haftayı simüle et</span></div>`;
  }else if(g.gq&&!s.res){
    h+=`<div class="pgst ok">✓ ${ucl?(s.grk<=8?`Lig aşamasını ${s.grk}. bitirdin · Doğrudan Son 16’dasın`:`Lig aşamasını ${s.grk}. bitirdin · Play-Off turundasın`):`Gruptan ${s.grk?s.grk+". sırada ":""}çıktın · Eleme turundasın`}</div>`;
  }else if(g.done&&sim.w>=totW&&!g.gq&&!s.res){
    h+=`<div class="pgmath warn">${uiIco("trophy")}<span>${ucl?"Lig aşamasında":"Grupta"} ${s.grk||myRk}. sırada kaldın · Eleme ağacını takip edip turnuvayı sonlandırabilirsin</span></div>`;
  }
  const canSimG=ucl?uclHasPlayedWeek(s,sim.w+1):(g.played>sim.w);
  if(sim.w<totW&&canSimG)h+=`<div class="bar" style="margin:10px 0 0"><button class="btn p ui-btn" data-a="simw" style="flex:1">${uiIco("bolt")}<span>${sim.w+1}. Hafta Maçlarını Simüle Et</span></button></div>`;
  const gi=gInfo(s);
  if(gi){
    const isDead=gi.includes("☠");
    h+=`<div class="pgft${isDead?" dead":""}">${esc(gi)}</div>`;
  }
  return h+`</div>`}
function koBox(s){
  if(!s.G||s.my==null||isLg(s.cfg))return "";
  const g=grpState(s),koM=(s.mt||[]).filter(m=>m.rd!="Grup");
  const sim=ensureSim(s),totW=totWeeks(s.cfg);
  if((s.cfg.gs||isUcl(s.cfg))&&!(g&&g.gq)&&!koM.length&&sim.w<totW)return "";
  const R=rds(s.cfg).filter(r=>r!="Grup");if(!R.length)return "";
  initKoBracket(s,false);
  const rows=R.map(rd=>{
    const ms=koM.filter(m=>m.rd==rd);
    const pairs=sim.ko[rd]||[],myTie=pairs.find(p=>p.t1===s.my||p.t2===s.my);
    if(!ms.length){
      const autoOp=myTie?(myTie.t1===s.my?myTie.t2:myTie.t1):null;
      const hasOp=autoOp!=null&&T[autoOp],doneCnt=pairs.filter(p=>p.w!=null).length;
      const byeTag=isUcl(s.cfg)&&rd==="Play-Off"&&!myTie&&s.gq?" · İlk 8 (Bay geçti)":"";
      return `<div class="kord ${hasOp?"cur":"np"}"><div class="koht"><span>${rd}${hasOp?` · Rakip: ${esc(T[autoOp].n)}`:byeTag}</span><small>${pairs.length?`${doneCnt}/${pairs.length} eşleşme`:"Bekleniyor"}</small></div></div>`;
    }
    const op=ms[0].on,sc=ms.map(mscTxt).join(" , "),gf=ms.reduce((a,m)=>a+m.gf,0),ga=ms.reduce((a,m)=>a+m.ga,0),last=ms[ms.length-1];
    const needL=lgs(s.cfg,rd),doneL=ms.length>=needL;
    const pWin=last.pf!=null&&last.pa!=null&&last.pf!==last.pa?(last.pf>last.pa?1:-1):0;
    const w=!doneL?"cur":(gf>ga||pWin>0?"win":gf<ga||pWin<0?"":"cur");
    return `<div class="kord ${w||"lose"}"><div class="koht"><span>${rd} · ${esc(op)}</span><b>${sc}</b></div><div class="lb">Toplam: ${gf}–${ga}${last.pf!=null&&last.pa!=null?` · Penaltı: ${last.pf}–${last.pa}`:last.et?" · Uzatma":""}</div></div>`;
  }).join("");
  const out=getTourneyOutcome(s);
  const activeRd=R.find(rd=>Array.isArray(sim.ko[rd])&&sim.ko[rd].some(p=>p.w==null));
  let koSimBar="";
  if(out&&out.done&&!s.res){
    koSimBar=`<div class="bar" style="margin:8px 0 0"><button class="btn p cta ui-btn" data-a="fintrn" style="flex:1">${uiIco("trophy")}<span>Turnuvayı Sonlandır (Şampiyon: ${esc(T[out.ch].n)})</span></button></div>`;
  }else if(activeRd){
    const myTie=(sim.ko[activeRd]||[]).find(p=>p.t1===s.my||p.t2===s.my);
    const myOp=myTie?(myTie.t1===s.my?myTie.t2:myTie.t1):null;
    const waitMe=!!(myTie&&myTie.w==null&&myOp!=null&&T[myOp]&&!s.res);
    const canSimAll=(isUserEliminated(s)||!!s.res)&&R.indexOf(activeRd)<R.length-1;
    koSimBar=`<div class="bar" style="margin:8px 0 0">${waitMe?`<button class="btn p ui-btn" data-a="qs" style="flex:1">${uiIco("ball")}<span>${activeRd} Maçını Gir (Rakip: ${esc(T[myOp].n)})</span></button>`:`<button class="btn p ui-btn" data-a="simko" style="flex:1">${uiIco("bolt")}<span>${activeRd} Turunu Simüle Et</span></button>${canSimAll?`<button class="btn ui-btn" data-a="simallko" style="flex:1">${uiIco("ff")}<span>Finale Kadar Simüle Et</span></button>`:""}`}</div>`;
  }
  return cd("Eleme yolu",`<div class="kobr">${rows}</div>`+koSimBar)}
function tmini(s){
  const t=RT(s,s.my),tr=t.g>=85?1:t.g>=80?2:t.g>=75?3:0,gi=s.G?s.G.findIndex(g=>g.includes(s.my)):-1;
  const bar=v=>Math.max(12,Math.min(100,Math.round((v-55)/40*100)));
  const stats=[["HÜC",t.a],["ORT",t.o],["DEF",t.d]].map(([l,v])=>`<div class="tmst"><div class="tmsh"><span>${l}</span><b>${v}</b></div><i class="tmsb"><u style="width:${bar(v)}%"></u></i></div>`).join("");
  return `<button class="tmini ptmini t${tr}" data-t="1" aria-label="${esc(t.n)} takım kartını aç">
    <div class="ptm-top">
      <div class="ptm-bdg">${badge(s.my,46)}</div>
      <div class="ptm-info">
        <div class="ptm-nm"><span>★</span><b>${esc(t.n)}</b></div>
        <div class="ptm-sub">${fl(t.c)} <span>${CN[t.c][0]}</span>${gi>=0?`<em class="ptm-grp">${gname(s,gi)}</em>`:""}</div>
      </div>
      <div class="ptm-ovr"><b>${t.g}</b><span>GEN</span></div>
      <span class="ptm-chv" aria-hidden="true">›</span>
    </div>
    <div class="ptm-stats">${stats}</div>
  </button>`}
function seasonStatBox(s){
  const t=s.ts||{},w=t.w||0,d=t.d||0,l=t.l||0,n=w+d+l;
  if(!n)return "";
  const gf=t.gf||0,ga=t.ga||0,gd=gf-ga,wr=Math.round(w/n*100),ms=s.mt||[];
  const gdStr=(gd>0?"+":gd<0?"−":"")+Math.abs(gd);
  return `<div class="card pstat">
    <div class="psh">
      <h3>Sezon Performansı</h3>
      <span class="pswr">%${wr} Galibiyet</span>
    </div>
    ${sbar({w,d,l})}
    <div class="psgbm">
      <div class="psg w"><b>${w}</b><span>Galibiyet</span></div>
      <div class="psg d"><b>${d}</b><span>Beraberlik</span></div>
      <div class="psg l"><b>${l}</b><span>Mağlubiyet</span></div>
    </div>
    <div class="psbot">
      <div class="psbox">
        <span>Atılan / Yenen Gol</span>
        <b>${gf} <small>/</small> ${ga} <em class="${gd>0?"pos":gd<0?"neg":""}">(${gdStr})</em></b>
      </div>
      <div class="psbox fm">
        <span>Son Form</span>
        <div class="fm">${dotsOf(ms)||`<small class="lb">—</small>`}</div>
      </div>
    </div>
  </div>`}
const PITCH_ART=`<div class="pitchart" aria-hidden="true"><svg viewBox="0 0 320 190" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="6" width="308" height="178" rx="10"/><path d="M160 6V184"/><circle cx="160" cy="95" r="28"/><circle cx="160" cy="95" r="2.5" fill="currentColor"/><path d="M6 52H52V138H6M314 52H268V138H314"/><path d="M6 76H24V114H6M314 76H296V114H314"/></svg><p>Maçları girdikçe istatistikler ve rozetler kendiliğinden oluşur.</p></div>`;
function homeView(s){
  const ms=s.mt||[],has=s.my!=null,fin=!!s.res;
  const S=[["Kurulum",s.lk,"t",0],["Takım",has,"t",1],["Kura",!!s.G,"t",2],["Oyna",ms.length>0||fin,"t",3],["Bitir",fin,...(fin?["a","gofin"]:["t",3])]];
  const ci=S.findIndex(x=>!x[1]);
  let h=`<div class="prog pprog">${S.map((x,i)=>`<button class="stp ${x[1]?"dn":i==ci?"cu":""}" data-${x[2]}="${x[3]}"><i>${x[1]?"✓":i+1}</i><span>${x[0]}</span></button>`).join("")}</div>`;
  let ey="",ttl="",txt="",mid="",main="",sec="",opCol="",mdBtn="";
  const playIc='<svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="7 4 20 12 7 20 7 4"/></svg>';
  if(!s.lk){
    ttl="Turnuvayı Kur";txt="Hazır bir şablon seç veya kendi lig kurallarını belirle.";
    mid=`<div class="ph-head"><span class="ph-em">${UICO.sliders}</span><div><div class="rs">${esc(ttl)}</div><div class="hn">${esc(txt)}</div></div></div>`;
    main=`<button class="btn p ph-cta" data-t="0">${playIc}<span>Kurulumu Başlat</span></button>`;
  }else if(!has){
    ey="ADIM 2 · TAKIM SEÇİMİ";ttl="Takımını Seç";txt="Kura çekiminden önce sahaya çıkacağın kulübü belirle.";
    mid=`<div class="ph-head"><span class="ph-em">${UICO.shield}</span><div><div class="rs">${esc(ttl)}</div><div class="hn">${esc(txt)}</div></div></div>`;
    main=`<button class="btn p ph-cta" data-t="1">${playIc}<span>Takımı Seç</span></button>`;
  }else if(!s.G){
    ey="ADIM 3 · KURA ÇEKİMİ";ttl="Kura Zamanı";txt=T[s.my].n+" hazır. Gruplar ve eşleşmeler kurayla belirlenecek.";
    mid=`<div class="ph-head"><div class="ph-crest">${badge(s.my,46)}</div><div><div class="rs">${esc(ttl)}</div><div class="hn">${esc(txt)}</div></div></div>`;
    main=`<button class="btn p ph-cta" data-t="2">${UICO.spark}<span>Kurayı Çek</span></button>`;
  }else if(!fin){
    const gi=s.G.findIndex(g=>g.includes(s.my)),riv=gi>=0?grpRivals(s,gi):[];
    const nxGrp=s.cfg.gs?nextGrpOpp(riv,i=>ms.filter(m=>m.opp===i&&m.rd=="Grup").length,s.cfg.gl):(ms.length?undefined:riv[0]);
    const stg=autoStage(s),nxKo=nxGrp===undefined&&stg!=="Grup"?getAutoKoOpponent(s,stg):null;
    const opp=nxGrp!==undefined?nxGrp:(nxKo!=null&&T[nxKo]?nxKo:null);
    const gz=grpState(s);
    if(opp!=null&&T[opp]){
      const me=RT(s,s.my),op=RT(s,opp),df=me.g-op.g,hh=h2h(opp);
      const cbOp=bspec(opp);if(cbOp&&cbOp.c1)opCol=` style="--op1:${cbOp.c1}"`;
      const mdLg=stg!=="Grup"&&lgs(s.cfg,stg)>1?Math.min(2,ms.filter(m=>m.rd===stg&&m.opp===opp).length+1):0;
      mdBtn=`<button class="ph-mdbtn" data-a="mdpos" data-i="${opp}" data-v="${esc(stg)}" data-k="${mdLg}" aria-label="Maç günü afişi oluştur">${uiIco("spark")}<span>Afiş</span></button>`;
      const uclM=isUcl(s.cfg)&&stg==="Grup"?uclNextMatch(s):null;
      ey=stg==="Grup"?(uclM?`${swUp(s.cfg)} · ${uclM.w}. HAFTA · ${uclM.home?"İÇ SAHA":"DEPLASMAN"}`:isLg(s.cfg)?"SIRADAKİ LİG MAÇI":`SIRADAKİ MAÇ · ${gname(s,gi).upN()}`):`SIRADAKİ MAÇ · ${stg.upN()}`;
      st.lk=opp;const vsSub=hh?`${hh.o.w}G ${hh.o.d}B ${hh.o.l}M`:(df===0?"Eşit güç":(df>0?`+${df} GEN`:`${df} GEN`));
      mid=`<div class="ph-vs">`+
        `<div class="ph-tm">${badge(s.my,50)}<b>${esc(me.n)}</b><span class="ph-g">${me.g} GEN</span></div>`+
        `<div class="ph-mid"><span class="ph-vsb">VS</span><span class="ph-sub">${esc(vsSub)}</span></div>`+
        `<button class="ph-tm op" data-a="tinfo" data-i="${opp}" aria-label="${esc(op.n)} kadrosunu incele">${badge(opp,50)}<b>${esc(op.n)}</b><span class="ph-g">${op.g} GEN · Kadro ›</span></button>`+
        `</div>`;
    }else{
      const sim0=ensureSim(s),totW0=totWeeks(s.cfg);
      const out0=getTourneyOutcome(s),elim0=isUserEliminated(s);
      const needSimEnd=gz&&gz.done&&sim0.w<totW0;
      const poPairs0=isUcl(s.cfg)&&sim0.ko&&Array.isArray(sim0.ko["Play-Off"])?sim0.ko["Play-Off"]:[];
      const uclWaitPo=isUcl(s.cfg)&&!elim0&&sim0.w>=totWeeks(s.cfg)&&poPairs0.length>0&&poPairs0.some(p=>p.w==null)&&!poPairs0.some(p=>p.t1===s.my||p.t2===s.my);
      if(out0&&out0.done){
        ey="TURNUVA TAMAMLANDI";
        ttl=`Şampiyon: ${T[out0.ch].n}`;
        txt="Tüm maçlar tamamlandı; şampiyonu, MVP’yi ve En İyi 11’i arşive kaydet.";
      }else if(needSimEnd){
        ey="SON HAFTA SİMÜLASYONU";
        ttl=`${sim0.w+1}. Haftayı Simüle Et`;
        txt=isLg(s.cfg)?"Tüm lig maçların tamamlandı; kesin puan durumu için kalan haftayı simüle et.":"Lig/Grup maçların tamamlandı; diğer maçları simüle edip eleme ağacını kur.";
      }else if(uclWaitPo){
        ey="PLAY-OFF BEKLENİYOR · İLK 8 (BAY)";
        ttl="Son 16’da Rakibini Bekliyorsun";
        txt="İlk 8’de bitirdiğin için Play-Off’u bay geçtin. Play-Off turunu simüle edip rakibini gör.";
      }else if(elim0){
        ey="ELENDİN · TURNUVA DEVAM EDİYOR";
        ttl="Eleme Aşaması Devam Ediyor";
        txt="Kalan eleme turlarını simüle ederek turnuvanın şampiyonunu görebilirsin.";
      }else if(isLg(s.cfg)){
        ey="LİG TAMAMLANDI";
        ttl="Lig Maçları Bitti";
        txt="Son haftaları simüle edip turnuvayı sonlandır.";
      }else{
        ey="SAHAYA ÇIK";
        ttl="Sahaya Çık";
        txt="Sıradaki maçı Turnuva ekranından gir.";
      }
      mid=`<div class="ph-head"><div class="ph-crest">${badge(out0&&out0.done?out0.ch:s.my,46)}</div><div><div class="rs">${esc(ttl)}</div><div class="hn">${esc(txt)}</div></div></div>`;
    }
    const sim1=ensureSim(s),totW1=totWeeks(s.cfg),out1=getTourneyOutcome(s),elim1=isUserEliminated(s);
    const needSimCta=opp==null&&gz&&gz.done&&sim1.w<totW1;
    const poPairs1=isUcl(s.cfg)&&sim1.ko&&Array.isArray(sim1.ko["Play-Off"])?sim1.ko["Play-Off"]:[];
    const uclWaitPo1=opp==null&&isUcl(s.cfg)&&!elim1&&sim1.w>=totWeeks(s.cfg)&&poPairs1.length>0&&poPairs1.some(p=>p.w==null)&&!poPairs1.some(p=>p.t1===s.my||p.t2===s.my);
    if(opp==null&&out1&&out1.done){
      main=`<button class="btn p ph-cta" data-a="fintrn">${UICO.trophy}<span>Turnuvayı Sonlandır</span></button>`;
    }else if(needSimCta){
      main=`<button class="btn p ph-cta" data-a="simw">${UICO.bolt}<span>${sim1.w+1}. Haftayı Simüle Et</span></button>`;
    }else if(uclWaitPo1){
      main=`<button class="btn p ph-cta" data-a="simko">${UICO.bolt}<span>Play-Off Turunu Simüle Et</span></button>`;
    }else if(opp==null&&elim1){
      main=`<button class="btn p ph-cta" data-t="8">${UICO.trophy}<span>Eleme Ağacını Takip Et ›</span></button>`;
    }else{
      const isDE=!s.cfg.gs&&!isLg(s.cfg)&&!isUcl(s.cfg);
      main=`<button class="btn p ph-cta" data-t="${isDE?8:3}">${playIc}<span>${isDE?"Eleme Ağacı · Skoru Gir":"Maç Merkezi · Skoru Gir"}</span></button>`;
    }
  }else{
    const ch=s.res.st==7,ts=s.ts||{};
    ey=ch?"ŞAMPİYONLUK SEZONU":"SEZON TAMAMLANDI";
    ttl=rlb(s.res,s.cfg,s.grk);
    txt=`${ts.w||0}G · ${ts.d||0}B · ${ts.l||0}M · ${ts.gf||0}/${ts.ga||0} gol`;
    const chCup=ch?((activeCupOf(s)||(isLg(s.cfg)?"lg":"cup"))):"";
    mid=`<div class="ph-head"><div class="ph-crest">${badge(s.my,48)}</div><div class="ph-htxt"><div class="rs">${esc(ttl)}</div><div class="hn">${esc(txt)}</div></div>${chCup?`<span class="ph-chcup cup-${chCup}" aria-hidden="true">${cupSvg(true,chCup,"hero")}</span>`:""}</div>`;
    main=`<button class="btn p ph-cta" data-a="${s.loop?"loopgo":"ns"}">${UICO.spark}<span>${s.loop?"Sıradaki Turnuvaya Geç":"Yeni Sezon Başlat"}</span></button>`;
    sec=`<button class="btn ph-sec" data-a="karne" data-id="${s.id}">${UICO.trophy}<span>Karneyi Paylaş</span></button>`;
  }
  const cupWm=!fin?activeCupOf(s):"";
  const wmHtml=cupWm&&CUP_SVGS[cupWm]?`<span class="ph-wm" aria-hidden="true">${CUP_SVGS[cupWm]}</span>`:"";
  const topR=`${!fin?stkPill():""}${mdBtn}`;
  const topBar=ey||topR?`<div class="ph-top">${ey?`<span class="ph-ey"><i class="ph-dot"></i>${esc(ey)}</span>`:""}<div class="ph-topr">${topR}</div></div>`:"";
  const acts=`<div class="ph-acts${sec?" two":""}">${main}${sec}</div>`;
  h+=`<div class="big hero phero${fin&&s.res.st==7?" gold":""}${opCol?" has-vs":""}"${opCol}>${wmHtml}${topBar}${mid}${acts}</div>`;h+=lockerStrip(s,st.lk)+goalCard(s);st.lk=null;
  if(!s.lk)h+=PITCH_ART;h+=iosPwaRemind()+bkRemind();
  const fold=(id,ic,tone,ttl,sub,pill,bodyFn)=>{const op=!!(st.hm&&st.hm[id]);return `<div class="pfold ${tone}${op?" open":""}"><button class="acbtn${op?" open":""}" data-a="hm" data-k="${id}" aria-expanded="${op}"><span class="aci">${UICO[ic]}</span><span class="act"><b>${ttl}</b>${sub?`<small>${sub}</small>`:""}</span><span class="acr">${pill?`<span class="xfpill">${pill}</span>`:""}<span class="acc" aria-hidden="true">${UICO.chev}</span></span></button>${op?`<div class="acbody">${bodyFn()}</div>`:""}</div>`};
  if(has){
    h+=tmini(s)+seasonPaceStrip(s)+grpBox(s)+koBox(s)+seasonStatBox(s);
    const hasAw=(s.pl||[]).some(p=>(p.g||0)+(p.a||0)+(p.mom||0)+(p.m||0)>0);
    if(hasAw){const aw=seasonAwards(s);if(aw)h+=fold("aw","trophy","gold","Sezon Ödülleri",s.res?"Kesinleşti":"Canlı liderler",esc(aw.mvp.n.split(" ").pop())+" · "+aw.mvp.g+"G",()=>awardsCard(s,true))}
    const rvL=!fin?rivals(s):[];
    if(rvL.length)h+=fold("an","radar","sky","Rakip Analizi","Grup rakipleriyle güç farkın",rvL.length+" rakip",()=>analCard(s));
    h+=fold("oy","sliders","emr","Oyun Ayarları","Zorluk, yarı süresi ve kontrol",esc(oyTxt(s)||"Seçilmedi"),()=>oyCard(s,true));
  }
  return h}
