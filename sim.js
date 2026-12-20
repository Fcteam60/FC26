/* FC 27 Grup Ligi — 4 Katmanlı Gerçekçi Simülasyon, Puan Tablosu ve Eleme Ağacı Motoru (sim.js · v30.11) */
/* ---------- AŞAMA 1, 2 & 3: HAFTALIK SİMÜLASYON, ELEME AĞACI (BRACKET), GOL KRALLIĞI VE TURNUVA BİTİŞİ ---------- */
const SIM_MODES=[[0,"Gerçekçi","Güç farkı ve gerçek futbol skorları (1-0, 2-1, 1-1 ağırlıklı)"],[1,"Dengeli","Standart güç ve günlük form dengesi"],[2,"Sürprizli","Yüksek şans faktörü, kupa sürprizlerine açık"]];

/* ---------- v22.0: GERÇEK 36 TAKIMLI ŞAMPİYONLAR LİGİ (4 TORBA · 8 HAFTA · PLAY-OFF) ---------- */
const UCL_TPL_RAW="18-0,1-15,4-2,30-3,6-5,7-19,8-32,23-9,21-10,28-11,12-13,14-22,20-16,26-17,24-34,33-25,35-27,31-29;0-12,1-27,2-9,17-3,13-4,11-5,6-34,7-35,28-8,16-10,19-14,15-29,23-18,20-22,32-21,30-24,26-25,33-31;0-24,1-18,2-22,21-3,4-17,34-5,35-6,16-7,12-8,9-26,32-10,15-11,33-13,29-14,28-19,25-20,23-31,27-30;0-1,20-2,7-3,29-4,26-5,6-11,24-8,13-9,10-12,14-16,18-15,17-31,22-19,21-27,34-23,25-30,28-35,32-33;27-0,22-1,2-33,3-20,8-4,5-13,19-6,25-7,9-15,10-30,11-32,34-12,17-14,31-16,35-18,21-26,24-23,29-28;15-0,9-1,2-6,3-31,4-30,5-7,8-25,10-23,11-21,24-12,13-34,14-33,16-18,27-17,19-35,20-28,22-32,29-26;0-28,33-1,31-2,3-14,23-4,5-29,6-26,7-10,8-16,30-9,11-17,12-25,22-13,35-15,18-21,19-24,27-20,34-32;3-0,1-8,14-2,4-21,5-23,10-6,32-7,9-27,25-11,12-28,13-24,15-19,16-35,17-20,18-29,31-22,26-33,30-34";
const UCL_TPL=UCL_TPL_RAW.split(";").map(r=>r.split(",").map(p=>{const q=p.split("-");return[+q[0],+q[1]]}));
const UCL_ADJ=(()=>{const a=Array.from({length:36},()=>[]);UCL_TPL.forEach(r=>r.forEach(([h,aw])=>{a[h].push(aw);a[aw].push(h)}));return a})();

function genUclDraw(s){
  const P=s.P;if(!P||P.length!==36)return null;
  const potMode=s.rl.dm!=="rnd",cProt=!!s.rl.gcap;
  const src=potMode?P.slice().sort((a,b)=>V(T[b])-V(T[a])):sh(P);
  const pots=[src.slice(0,9),src.slice(9,18),src.slice(18,27),src.slice(27,36)];
  const calcPen=arr=>{
    let pen=0;
    for(let u=0;u<36;u++){
      const cu=T[arr[u]].c,cnt=nob();
      const nb=UCL_ADJ[u];
      for(let k=0;k<nb.length;k++){
        const cv=T[arr[nb[k]]].c;
        if(cv===cu)pen+=100;
        cnt[cv]=(cnt[cv]||0)+1;
      }
      for(const c in cnt)if(cnt[c]>2)pen+=10*(cnt[c]-2);
    }
    return pen;
  };
  let bestArr=null,bestPen=1e9;
  const restarts=cProt?6:1;
  for(let tr=0;tr<restarts&&bestPen>0;tr++){
    const curArr=[];
    for(let pk=0;pk<4;pk++)curArr.push(...sh(pots[pk]));
    let curP=cProt?calcPen(curArr):0;
    if(cProt){
      for(let step=0;step<200&&curP>0;step++){
        const pk=(Math.random()*4)|0,base=pk*9;
        const i=base+((Math.random()*9)|0);
        let j=base+((Math.random()*8)|0);if(j>=i)j++;
        const tmp=curArr[i];curArr[i]=curArr[j];curArr[j]=tmp;
        const np=calcPen(curArr);
        if(np<=curP)curP=np;
        else{curArr[j]=curArr[i];curArr[i]=tmp}
      }
    }
    if(curP<bestPen){bestPen=curP;bestArr=curArr.slice()}
  }
  const rOrd=sh([0,1,2,3,4,5,6,7]);
  const rounds=rOrd.map(r=>UCL_TPL[r].map(([h,aw])=>[bestArr[h],bestArr[aw]]));
  const potOf=ti=>{for(let k=0;k<4;k++)if(pots[k].includes(ti))return k;return 0};
  const seq=[];
  if(s.my!=null){
    rounds.forEach((rnd,wIdx)=>{
      const pr=rnd.find(([h,aw])=>h===s.my||aw===s.my);
      if(pr){
        const isH=pr[0]===s.my,opp=isH?pr[1]:pr[0];
        seq.push([opp,potOf(opp),isH?1:0,wIdx+1]);
      }
    });
    seq.sort((a,b)=>a[1]-b[1]||b[2]-a[2]||a[3]-b[3]);
  }
  return{ucl:true,G:[src],pots,rounds,seq,pen:bestPen};
}

function uclMySchedule(s){
  if(!isUcl(s.cfg)||!s.ucl||!Array.isArray(s.ucl.fx)||s.my==null)return [];
  const potOf=ti=>{if(!s.ucl.pots)return 0;for(let k=0;k<4;k++)if(s.ucl.pots[k]&&s.ucl.pots[k].includes(ti))return k;return 0};
  const out=[];
  s.ucl.fx.forEach((rnd,wIdx)=>{
    if(!Array.isArray(rnd))return;
    const pr=rnd.find(p=>Array.isArray(p)&&(p[0]===s.my||p[1]===s.my));
    if(pr){
      const home=pr[0]===s.my,opp=home?pr[1]:pr[0];
      out.push({w:wIdx+1,opp,home,pot:potOf(opp)});
    }
  });
  return out;
}

function uclNextMatch(s,excludeId){
  const sched=uclMySchedule(s);if(!sched.length)return null;
  const played=new Set((s.mt||[]).filter(m=>m.id!==excludeId&&m.rd==="Grup"&&m.opp!=null).map(m=>m.opp));
  return sched.find(x=>!played.has(x.opp))||null;
}

function uclWeekOfOpp(s,opp){
  if(!isUcl(s.cfg)||opp==null)return 0;
  const it=uclMySchedule(s).find(x=>x.opp===opp);
  return it?it.w:0;
}

function uclHasPlayedWeek(s,w){
  if(!isUcl(s.cfg)||s.my==null)return false;
  const it=uclMySchedule(s).find(x=>x.w===w);
  if(!it)return false;
  return (s.mt||[]).some(m=>m.rd==="Grup"&&m.opp===it.opp);
}

function ensureSim(s){
  if(!s.sim||typeof s.sim!=="object")s.sim={m:0,w:0,gm:nob(),ko:nob(),sc:nob(),as:nob(),mom:nob()};
  if(![0,1,2].includes(s.sim.m))s.sim.m=0;
  if(!Number.isInteger(s.sim.w)||s.sim.w<0)s.sim.w=0;
  s.sim.gm=toNob(s.sim.gm);
  s.sim.ko=toNob(s.sim.ko);
  s.sim.sc=toNob(s.sim.sc);
  s.sim.as=toNob(s.sim.as);
  s.sim.mom=toNob(s.sim.mom);
  return s.sim}
function poissonSample(lam){const L=Math.exp(-lam);let k=0,p=1;do{k++;p*=Math.random()}while(p>L&&k<12);return k-1}
// Katman 1: İlk 11 Diziliş, Yedek Kulübesi (B), Yaş Profili, Orta Saha & Kaleci Metrikleri (Önbellekli)
const SIM_PWC=Object.create(null);
function squadMetricsOf(i){
  if(SIM_PWC[i])return SIM_PWC[i];
  const sq=squadOf(i),t=T[i]||{g:75,a:75,o:75,d:75};
  if(!sq||!sq.length)return SIM_PWC[i]={xi:t.g,bench:t.g-4,mid:t.o,def:t.d,star:t.a,gk:t.d,avgAge:26,atkMod:0,defMod:0,tempoMod:0,ageVar:0,ageClutch:0,wbBoost:false};
  const xiL=sq.filter(p=>p.t==="S");
  const base11=xiL.length?xiL:sq.slice(0,11);
  const avgOf=(arr,fn,fb)=>arr.length?arr.reduce((a,p)=>a+fn(p),0)/arr.length:fb;
  const xi=avgOf(base11,p=>p.o,t.g);
  const benchL=sq.filter(p=>p.t==="B").map(p=>p.o).sort((a,b)=>b-a).slice(0,5);
  const bench=benchL.length?benchL.reduce((a,v)=>a+v,0)/benchL.length:xi-4;
  const mid=avgOf(base11.filter(p=>p.g==="M"),p=>p.o,t.o);
  const def=avgOf(base11.filter(p=>p.g==="D"),p=>p.o,t.d);
  const atks=sq.filter(p=>(p.g==="F"||p.g==="M")&&p.t!=="R").map(p=>p.o).sort((a,b)=>b-a).slice(0,3);
  const star=atks.length?atks.reduce((a,v)=>a+v,0)/atks.length:t.a;
  const gkP=sq.find(p=>p.g==="K"&&p.t==="S")||sq.find(p=>p.g==="K");
  const gk=gkP?gkP.o:t.d;
  const avgAge=avgOf(base11,p=>p.a||26,26);
  // İlk 11 mevkilerinden otomatik taktik & diziliş karakteri
  const cbCnt=base11.filter(p=>p.p==="CB").length;
  const wbCnt=base11.filter(p=>p.p==="LWB"||p.p==="RWB").length;
  const cdmCnt=base11.filter(p=>p.p==="CDM").length;
  const stCnt=base11.filter(p=>p.p==="ST"||p.p==="CF").length;
  const wCamCnt=base11.filter(p=>p.p==="LW"||p.p==="RW"||p.p==="CAM"||p.p==="LF"||p.p==="RF").length;
  const wbBoost=cbCnt>=3||wbCnt>=2;
  const defMod=(wbBoost?0.55:0)+(cdmCnt>=2?0.45:0)-(stCnt>=2?0.25:0);
  const atkMod=(stCnt>=2?0.50:0)+(wCamCnt>=3?0.40:0)-(cdmCnt>=2?0.20:0);
  const tempoMod=(wCamCnt>=3?0.05:0)+(stCnt>=2?0.04:0)-(cbCnt>=3?0.04:0)-(cdmCnt>=2?0.05:0);
  const ageVar=avgAge<24.5?0.035:(avgAge>27.5?-0.025:0);
  const ageClutch=Math.max(-0.55,Math.min(0.65,(avgAge-26)*0.18));
  return SIM_PWC[i]={xi,bench,mid,def,star,gk,avgAge,atkMod,defMod,tempoMod,ageVar,ageClutch,wbBoost}}

// Sezon içi canlı form ve momentum (son 3 maç -> -1.2 .. +1.2 GEN eşdeğeri)
function simTeamForm(s,ti){
  if(!s||ti==null)return 0;
  // Sonuçlar kronolojik sıra anahtarıyla toplanır: grup/lig haftası = w, eleme turları = 1000 + tur sırası
  const ev=[];
  const sim=s.sim,ucl=isUcl(s.cfg);let RDs=[];try{RDs=rds(s.cfg)}catch(e){}
  const rdKey=rd=>{const i=RDs.indexOf(rd);return 1000+(i<0?RDs.length:i)*10};
  if(sim&&sim.gm){
    Object.values(sim.gm).forEach(wkList=>{
      if(!Array.isArray(wkList))return;
      wkList.forEach((wk,wi)=>{
        if(!Array.isArray(wk))return;
        wk.forEach(arr=>{
          if(!Array.isArray(arr)||arr.length<4)return;
          if(arr[0]===ti)ev.push([wi+1,arr[2]>arr[3]?1:arr[2]<arr[3]?-1:0]);
          else if(arr[1]===ti)ev.push([wi+1,arr[3]>arr[2]?1:arr[3]<arr[2]?-1:0]);
        });
      });
    });
  }
  const myKo=new Set();
  if(s.my!=null&&Array.isArray(s.mt)){
    let gi=0;
    s.mt.forEach(m=>{
      if(!m||m.opp==null)return;
      const gf=+m.gf||0,ga=+m.ga||0;
      let key;
      if(m.rd==="Grup"){gi++;key=(ucl&&uclWeekOfOpp(s,m.opp))||gi}
      else{key=rdKey(m.rd)+(+m.lg||0)}
      if(m.rd!=="Grup")myKo.add(m.rd+"|"+m.opp);
      if(ti===s.my)ev.push([key,gf>ga?1:gf<ga?-1:0]);
      else if(m.opp===ti)ev.push([key,ga>gf?1:ga<gf?-1:0]);
    });
  }
  if(sim&&sim.ko){
    Object.entries(sim.ko).forEach(([rd,pairs])=>{
      if(!Array.isArray(pairs))return;
      pairs.forEach(p=>{
        if(!p||p.w==null)return;
        if(p.t1!==ti&&p.t2!==ti)return;
        // Kullanıcının kendi eleme maçı zaten maç kayıtlarından (mt) sayıldı; ağaçtaki kopyası çift sayılmasın
        const other=p.t1===ti?p.t2:p.t1;
        if(s.my!=null&&(ti===s.my?myKo.has(rd+"|"+other):(other===s.my&&myKo.has(rd+"|"+ti))))return;
        ev.push([rdKey(rd)+9,p.w===ti?1:-1]);
      });
    });
  }
  if(!ev.length)return 0;
  ev.sort((a,b)=>a[0]-b[0]);
  const last3=ev.slice(-3).map(e=>e[1]);
  const sum=last3.reduce((a,v)=>a+v,0);
  return Math.max(-1.2,Math.min(1.2,sum*0.40))}

function simPowerOf(s,i,isET){
  const t=RT(s,i),m=squadMetricsOf(i);
  const dOvr=t.g-(T[i]?T[i].g:t.g);
  const xi=m.xi+dOvr,bench=m.bench+dOvr,mid=m.mid+dOvr,def=m.def+dOvr,star=m.star+dOvr,gk=m.gk+dOvr;
  return{
    g:isET?(t.g*0.28+xi*0.32+star*0.15+bench*0.25):(t.g*0.36+xi*0.38+star*0.16+bench*0.10),
    a:t.a*0.45+star*0.35+xi*0.20+m.atkMod,
    o:t.o*0.50+mid*0.50,
    d:t.d*0.55+def*0.45+m.defMod,
    gk,star,xi,bench,avgAge:m.avgAge,tempoMod:m.tempoMod,ageVar:m.ageVar,ageClutch:m.ageClutch
  }}

// Katman 2: Tarafsız Saha, Hat Bazlı Çarpışma, Kaleci Duvarı, S-Eğrisi (tanh), Form, Final Temposu & Rövanş Riski
// Gol beklentisi tabanı (λ, eşit takımlar için): v30.34'te 1,24 → v30.35'te 1,45 → v30.36'da 1,68 (gerçek ŞL lig aşaması: 2024-25 3,27 · 2025-26 3,47 gol/maç)
const SIM_LAMBDA_BASE=1.68;
// Kupa bazlı gol seviyesi çarpanı (v30.38): Avrupa/Konferans Ligi gerçekte ŞL'den daha az gollüdür (turnuva geneli gol/maç: AL 2,95 · 2,71; KL 2,95 · 2,49; ŞL 3,27 · 3,47).
// Zayıf havuzlarda kaleci duvarı (referans GEN 80) negatife döndüğü için model ek gol üretiyordu; bu çarpan ilgili şablonları gerçeğe çeker. Diğer turnuvalar ve ŞL: 1.
const SIM_CUP_LAM={uel:0.75,uecl:0.69};
function simCupLam(s){const id=(s&&typeof activeCupOf==="function")?activeCupOf(s):"";return SIM_CUP_LAM[id]||1}
// Ortak skor çekirdeği: gerçek simülasyon (simMatchScore) ve Monte Carlo tahmini (mcFastScore) AYNI formülü kullanır
function simScoreCore(p1,p2,f1,f2,mode,seedAdv,hs,leg2Deficit,lamMul){
  const sAdv=(seedAdv||0)*0.65;
  let effGap=(p1.g+f1)-(p2.g+f2)+sAdv;
  if(hs)effGap+=(p1.ageClutch-p2.ageClutch);
  const attDef1=(p1.a-p2.d)*0.030,attDef2=(p2.a-p1.d)*0.030;
  const midCtrl=(p1.o-p2.o)*0.026;
  const dom=Math.tanh(effGap/8.5)*0.55; // v30.37: 0,42 → 0,55 (güç farkı sonucu biraz daha belirleyici; beraberlik ~%19,8 → ~%18,7)
  const gkWall1=Math.max(-0.08,Math.min(0.24,(p1.gk-80)*0.020));
  const gkWall2=Math.max(-0.08,Math.min(0.24,(p2.gk-80)*0.020));
  let tempo=1.0+p1.tempoMod+p2.tempoMod+((p1.a-p1.d)+(p2.a-p2.d))*0.007;
  tempo=Math.max(0.84,Math.min(1.18,tempo));
  if(hs)tempo*=0.90;
  const scale=simModeScale(mode);
  const baseJ=mode===0?0.09:mode===1?0.22:0.40;
  const j1=Math.max(0.04,baseJ+p1.ageVar),j2=Math.max(0.04,baseJ+p2.ageVar);
  let l1=SIM_LAMBDA_BASE*(lamMul||1)*tempo*Math.exp((attDef1+midCtrl+dom-gkWall2)*scale)*(1+(Math.random()*2-1)*j1);
  let l2=SIM_LAMBDA_BASE*(lamMul||1)*tempo*Math.exp((attDef2-midCtrl-dom-gkWall1)*scale)*(1+(Math.random()*2-1)*j2);
  // Çift maçlı rövanşta ilk maçı geride kapatan takım risk alır (hem gol hem kontra ihtimali artar)
  const def1=leg2Deficit||0;
  if(def1>0){
    l1*=1+Math.min(0.26,def1*0.11);
    l2*=1+Math.min(0.22,def1*0.09);
  }else if(def1<0){
    const d2=-def1;
    l2*=1+Math.min(0.26,d2*0.11);
    l1*=1+Math.min(0.22,d2*0.09);
  }
  if(mode===0){
    if(l1>2.30)l1=2.30+(l1-2.30)*0.35;
    if(l2>2.30)l2=2.30+(l2-2.30)*0.35;
  }
  l1=Math.max(0.18,Math.min(3.4,l1));
  l2=Math.max(0.18,Math.min(3.4,l2));
  return [Math.min(6,poissonSample(l1)),Math.min(6,poissonSample(l2))]}

// Katman 2: Tarafsız Saha, Hat Bazlı Çarpışma, Kaleci Duvarı, S-Eğrisi (tanh), Form, Final Temposu & Rövanş Riski
function simMatchScore(s,i1,i2,mode,seedAdv,ctx){
  const p1=simPowerOf(s,i1,false),p2=simPowerOf(s,i2,false);
  return simScoreCore(p1,p2,simTeamForm(s,i1),simTeamForm(s,i2),mode,seedAdv,!!(ctx&&ctx.highStakes),(ctx&&ctx.leg2Deficit)||0,simCupLam(s))}

// Uzatma (30 dk) gol ihtimali: taban 0.36 → eşit takımlarda uzatmaların ~%54'ü penaltıya kalır (gerçekte %50–55)
const SIM_ET_BASE=0.36,SIM_ET_CAP=0.56;
function simModeScale(m){return m===0?1.0:m===1?0.72:0.42}
// Uzatmada takımların en az bir gol atma ihtimalleri [p1,p2] (yedek derinliği + tecrübe + kura avantajı)
function simEtGoalProbs(pw1,pw2,sa,mode){
  const diff=(pw1.g-pw2.g)+(pw1.ageClutch-pw2.ageClutch)+(sa||0)*0.4;
  const k=Math.tanh(diff/8)*0.45*simModeScale(mode);
  return [Math.min(SIM_ET_CAP,SIM_ET_BASE*Math.exp(k)),Math.min(SIM_ET_CAP,SIM_ET_BASE*Math.exp(-k))]}
// Penaltı dönüştürme oranları [r1,r2] (kaleci GEN + takım GEN + tecrübe)
function simPenRates(pw1,pw2,mode){
  const pkAdv=((pw1.gk-pw2.gk)*0.008+(pw1.g-pw2.g)*0.005+(pw1.ageClutch-pw2.ageClutch)*0.015)*simModeScale(mode);
  return [Math.max(0.64,Math.min(0.85,0.75+pkAdv)),Math.max(0.64,Math.min(0.85,0.75-pkAdv))]}

// Mevkiye özel gerçekçi gol & asist ağırlıkları (ST/CF > Kanat > CAM > CM > CDM > Defans); v30.36: ST 6,5→5,0 · CF 6,2→4,8 (gol sayısı artınca gol kralı/duble taşmasın)
// Golcü seçiminde oyuncu GEN üssü (yıldız yığılmasını belirler); v30.36: 1,07 → 1,04 (daha fazla gol → duble/hat-trick şişmesin)
const SIM_SCORER_OVR=1.04;
const SIM_GW={ST:5.0,CF:4.8,LF:4.8,RF:4.8,LW:4.6,RW:4.6,CAM:3.4,LM:2.6,RM:2.6,CM:1.5,CDM:0.55,LWB:0.42,RWB:0.42,LB:0.35,RB:0.35,CB:0.30};
const SIM_AW={CAM:5.0,LW:4.2,RW:4.2,LM:4.0,RM:4.0,LF:3.6,RF:3.6,CM:3.0,CF:2.8,ST:2.4,LWB:2.0,RWB:2.0,LB:1.7,RB:1.7,CDM:1.1,CB:0.25};
// Yapay zeka maçlarında atılan golleri sıcak ayak (duble/hat-trick) ve mevki ağırlıklarıyla dağıtır
function pickSimScorer(ti,scoredCounts){
  const sq=squadOf(ti);if(!sq||!sq.length)return null;
  const cands=[];
  sq.forEach((p,idx)=>{if(p.g!=="K"&&p.t!=="R")cands.push([p,idx])});
  if(!cands.length)sq.forEach((p,idx)=>{if(p.g!=="K")cands.push([p,idx])});
  if(!cands.length)return null;
  const weights=cands.map(([p,idx])=>{
    const posW=SIM_GW[p.p]||(p.g==="F"?4.8:p.g==="M"?1.8:0.32);
    const stW=p.t==="S"?1.0:p.t==="B"?0.22:0.06;
    const ovrW=Math.pow(SIM_SCORER_OVR,Math.max(-6,(p.o||75)-75));
    const prev=scoredCounts?(scoredCounts[idx]||0):0;
    const hotW=prev>=2?0.90:1.0; // v30.34: sıcak ayak kaldırıldı; 3. gole hafif sönümleme (duble ~%12, hat-trick ~%1,1)
    return posW*stW*ovrW*hotW;
  });
  const tot=weights.reduce((a,b)=>a+b,0);
  let r=Math.random()*tot;
  for(let i=0;i<cands.length;i++){
    r-=weights[i];
    if(r<=0)return cands[i][1];
  }
  return cands[0][1]}

// Her gol için asist yapan oyuncunun kadro indisini (veya -1: asistsiz) seçer; 3'lü stoperde kanat beklere bonus verir
function simAssistsFor(ti,scorers){
  const sq=squadOf(ti);if(!sq||!sq.length||!Array.isArray(scorers))return [];
  const wbBoost=squadMetricsOf(ti).wbBoost;
  return scorers.map(sc=>{
    if(Math.random()>0.78)return -1;
    const cands=[];sq.forEach((p,idx)=>{if(idx!==sc&&p.g!=="K"&&p.t!=="R")cands.push([p,idx])});
    if(!cands.length)return -1;
    const w=cands.map(([p])=>{
      let posW=SIM_AW[p.p]||(p.g==="M"?3.0:p.g==="F"?2.6:0.8);
      if(wbBoost&&(p.p==="LWB"||p.p==="RWB"||p.p==="LB"||p.p==="RB"))posW*=1.45;
      const stW=p.t==="S"?1.0:p.t==="B"?0.22:0.06;
      const ovrW=Math.pow(1.10,Math.max(-6,(p.o||75)-75));
      return posW*stW*ovrW;
    });
    let r=Math.random()*w.reduce((a,b)=>a+b,0);
    for(let i=0;i<cands.length;i++){r-=w[i];if(r<=0)return cands[i][1]}
    return cands[0][1]})}
function simGoalAssign(ti,goals){
  const out=[];if(!goals||goals<=0||ti==null||!T[ti])return out;
  const cnt=Object.create(null);
  for(let g=0;g<goals;g++){
    const idx=pickSimScorer(ti,cnt);
    if(idx!=null){out.push(idx);cnt[idx]=(cnt[idx]||0)+1}
  }
  return out}

// Katman 4: Sanal Maç Reytingi (6.0-9.8) ile Maçın Adamı (Gol, Asist, Galibiyet, Temiz Kasa & 0-0 Kaleci/Stoper)
function pickSimMom(t1,t2,g1,g2,s1,s2,a1,a2){
  if(t1==null||t2==null||!T[t1]||!T[t2])return null;
  const cand=nob(),win=g1>g2?t1:g2>g1?t2:-1;
  const ovr1=T[t1]?T[t1].g:75,ovr2=T[t2]?T[t2].g:75;
  const ensureC=(ti,p)=>{
    if(!p||!p.n||isKK(p.n))return null;
    const k=p.n+"|"+ti;
    if(!cand[k])cand[k]={k,ti,g:0,a:0,rt:6.3+((p.o||75)-75)*0.025+(ti===win?0.55:0),ovr:p.o||75,w:ti===win?1:0};
    return cand[k];
  };
  const addP=(ti,v,pts,isG)=>{
    const sq=squadOf(ti);
    const p=typeof v==="number"?(v>=0?sq[v]:null):(v?sq.find(x=>x.n===v)||{n:v,o:75}:null);
    const c=ensureC(ti,p);if(!c)return;
    c.rt+=pts;if(isG)c.g++;else c.a++;
  };
  (Array.isArray(s1)?s1:[]).forEach(v=>addP(t1,v,1.15,true));
  (Array.isArray(s2)?s2:[]).forEach(v=>addP(t2,v,1.15,true));
  (Array.isArray(a1)?a1:[]).forEach(v=>addP(t1,v,0.72,false));
  (Array.isArray(a2)?a2:[]).forEach(v=>addP(t2,v,0.72,false));
  // Temiz kasa (Clean Sheet) katkısı: kaleci ve en iyi stoper
  const addClean=(ti,oppG,myOvr,oppOvr)=>{
    if(oppG!==0)return;
    const sq=squadOf(ti);if(!sq.length)return;
    const uBonus=oppOvr-myOvr>=4?0.30:0;
    const gk=sq.find(p=>p.g==="K"&&p.t==="S")||sq.find(p=>p.g==="K");
    if(gk){const c=ensureC(ti,gk);if(c)c.rt+=0.85+uBonus+(ti===win?0.12:0.18)}
    const cb=sq.filter(p=>p.g==="D"&&p.t==="S").sort((a,b)=>b.o-a.o)[0];
    if(cb){const c=ensureC(ti,cb);if(c)c.rt+=0.55+uBonus*0.5+(ti===win?0.10:0.08)}
  };
  addClean(t1,g2,ovr1,ovr2);
  addClean(t2,g1,ovr2,ovr1);
  const list=Object.values(cand);
  if(list.length){
    list.sort((a,b)=>b.rt-a.rt||b.g-a.g||b.w-a.w||b.ovr-a.ovr);
    return list[0].k;
  }
  const ti=win>=0?win:t1,sq=squadOf(ti);
  if(!sq.length)return null;
  const gk=sq.find(p=>p.g==="K"&&p.t==="S")||sq[0];
  return gk&&gk.n?gk.n+"|"+ti:null}

// Kullanıcının maçında kullanıcı kendi takımından Maçın Adamı seçmediyse rakipten en çok katkı veren oyuncuyu seçer
function pickOppMom(opp,og,gf,ga){
  if(opp==null||!T[opp])return "";
  const sq=squadOf(opp);
  if(Array.isArray(og)&&og.length){
    const cand=nob();
    og.forEach(o=>{
      if(!o||!o.sc||isKK(o.sc))return;
      const p=sq.find(x=>nz(x.n)===nz(o.sc));
      const n=p?p.n:o.sc;
      if(!cand[n])cand[n]={n,g:0,a:0,pts:0,ovr:p?p.o:75};
      cand[n].g++;cand[n].pts+=3;
      if(o.as&&!isKK(o.as)){
        const pa=sq.find(x=>nz(x.n)===nz(o.as));
        const na=pa?pa.n:o.as;
        if(!cand[na])cand[na]={n:na,g:0,a:0,pts:0,ovr:pa?pa.o:75};
        cand[na].a++;cand[na].pts+=2;
      }
    });
    const list=Object.values(cand);
    if(list.length){
      list.sort((a,b)=>b.pts-a.pts||b.g-a.g||b.ovr-a.ovr);
      return list[0].n;
    }
  }
  if(!sq.length)return "";
  if((+gf||0)===0||(+ga||0)===0){
    const gk=sq.find(p=>p.g==="K"&&p.t==="S")||sq.find(p=>p.g==="K");
    if(gk)return gk.n;
  }
  const stL=sq.filter(p=>p.t==="S").sort((a,b)=>b.o-a.o);
  return (stL[0]||sq[0]).n}
// Bireysel & 2P ortak "Otomatik" MOTM seçici: iki takımın gol/asist/temiz kasa katkısını birlikte değerlendirir
function autoMatchMom(meTi,oppTi,gf,ga,gls,og,pf,pa){
  if(meTi==null||oppTi==null||!T[meTi]||!T[oppTi])return null;
  const g1=+gf||0,g2=+ga||0;
  const s1=[],a1=[],s2=[],a2=[];
  (Array.isArray(gls)?gls:[]).forEach(g=>{if(g&&g.sc&&!isKK(g.sc)){s1.push(g.sc);a1.push(g.as&&!isKK(g.as)?g.as:"")}});
  (Array.isArray(og)?og:[]).forEach(o=>{if(o&&o.sc&&!isKK(o.sc)){s2.push(o.sc);a2.push(o.as&&!isKK(o.as)?o.as:"")}});
  const penW=(g1===g2&&pf!=null&&pa!=null&&pf!==pa)?(pf>pa?1:-1):0;
  const mk=pickSimMom(meTi,oppTi,g1+(penW>0?0.01:0),g2+(penW<0?0.01:0),s1,s2,a1,a2);
  if(mk){
    const sp=mk.lastIndexOf("|");
    if(sp>0)return{n:mk.slice(0,sp),ti:+mk.slice(sp+1)};
  }
  const winTi=g1>g2||penW>0?meTi:g2>g1||penW<0?oppTi:meTi;
  const n=pickOppMom(winTi,winTi===meTi?gls:og,winTi===meTi?g2:g1,winTi===meTi?g1:g2);
  return n?{n,ti:winTi}:null;
}


function fmtGoalList(ti,sL,aL){
  if(!Array.isArray(sL)||!sL.length)return "";
  const sq=squadOf(ti),out=[];
  sL.forEach((v,idx)=>{
    const sc=typeof v==="number"?(sq[v]&&sq[v].n):v;
    if(!sc)return;
    const av=Array.isArray(aL)?aL[idx]:null;
    const as=typeof av==="number"?(av>=0&&sq[av]?sq[av].n:""):(typeof av==="string"?av:"");
    out.push(isKK(sc)?"KK":`${esc(sc)}${as&&!isKK(as)?` (${esc(as)})`:""}`);
  });
  return out.join(", ")}

function simMetaLine(t1,t2,g1,g2,s1,s2,a1,a2,leg1,leg2){
  const parts=[];
  if(Array.isArray(leg1)&&Array.isArray(leg2)&&leg1.length>=2&&leg2.length>=2){
    parts.push(`1.M: ${leg1[0]}–${leg1[1]} · 2.M: ${leg2[0]}–${leg2[1]}`);
  }
  const gStr1=fmtGoalList(t1,s1,a1),gStr2=fmtGoalList(t2,s2,a2);
  if(gStr1)parts.push(`${uiIco("ball")} ${esc(T[t1].n)}: ${gStr1}`);
  if(gStr2)parts.push(`${uiIco("ball")} ${esc(T[t2].n)}: ${gStr2}`);
  const mk=pickSimMom(t1,t2,g1,g2,s1,s2,a1,a2);
  if(mk){const sp=mk.lastIndexOf("|");parts.push(`★ ${esc(sp>0?mk.slice(0,sp):mk)}`)}
  return parts.join(" · ")}

// v18.24: Fikstür maç detaylarını yapılandırılmış (sütunlu) olarak üretir
function fxGoalItems(ti,sL,aL){
  if(!Array.isArray(sL)||!sL.length)return [];
  const sq=squadOf(ti),out=[];
  sL.forEach((v,idx)=>{
    const sc=typeof v==="number"?(sq[v]&&sq[v].n):v;
    if(!sc)return;
    const av=Array.isArray(aL)?aL[idx]:null;
    const as=typeof av==="number"?(av>=0&&sq[av]?sq[av].n:""):(typeof av==="string"?av:"");
    const kk=isKK(sc);
    out.push({n:sc,as:as&&!isKK(as)?as:"",kk});
  });
  return out}
const fxCol=(items,side)=>`<ul class="fxg ${side}">${items.map(g=>`<li><i class="fxb${g.kk?" kk":""}" aria-hidden="true"></i><span class="fxt"><span class="fxn">${g.kk?"Kendi kalesine":esc(g.n)}</span>${g.as?` <span class="fxa">${esc(g.as)}</span>`:""}</span></li>`).join("")}</ul>`;
function fxDet(hi,ai,mom){
  if(!hi.length&&!ai.length&&!mom)return "";
  return `<div class="fdet">${hi.length||ai.length?`<div class="fgl">${fxCol(hi,"h")}${fxCol(ai,"a")}</div>`:""}${mom?`<div class="fmom"><span class="st" aria-hidden="true">★</span><span>Maçın adamı</span><b>${esc(mom)}</b></div>`:""}</div>`}
function fxSimDet(t1,t2,g1,g2,s1,s2,a1,a2){
  let mom="";
  const mk=pickSimMom(t1,t2,g1,g2,s1,s2,a1,a2);
  if(mk){const sp=mk.lastIndexOf("|");mom=sp>0?mk.slice(0,sp):mk}
  return fxDet(fxGoalItems(t1,s1,a1),fxGoalItems(t2,s2,a2),mom)}
function fxUserDet(s,m,away){
  const conv=l=>(Array.isArray(l)?l:[]).filter(g=>g&&g.sc).map(g=>({n:g.sc,as:g.as||"",kk:isKK(g.sc)}));
  const mom=m.mom||(m.omom||(m.opp!=null?pickOppMom(m.opp,m.og,m.gf,m.ga):""));
  const myL=conv(m.gls),opL=conv(m.og);
  return away?fxDet(opL,myL,mom):fxDet(myL,opL,mom)}

// Tüm simüle edilen maçlardan (grup + eleme) Turnuva Gol/Asist/MOTM Krallığını hesaplar
function rebuildSimScorers(s){
  const sim=ensureSim(s),sc=nob(),as=nob(),mom=nob();
  let hasMatchScorers=false;
  const addA=(ti,list)=>{
    if(ti==null||!T[ti]||!Array.isArray(list))return;
    const sq=squadOf(ti);
    list.forEach(v=>{const n=typeof v==="number"&&v>=0&&sq[v]?sq[v].n:(typeof v==="string"&&v?v:null);if(!n||isKK(n))return;const key=n+"|"+ti;as[key]=(as[key]||0)+1});
  };
  const add=(ti,list)=>{
    if(ti==null||!T[ti]||!Array.isArray(list)||!list.length)return;
    hasMatchScorers=true;
    const sq=squadOf(ti);
    list.forEach(v=>{
      const n=typeof v==="number"?(sq[v]&&sq[v].n):v;
      if(!n||isKK(n))return;
      const key=n+"|"+ti;
      sc[key]=(sc[key]||0)+1;
    });
  };
  const addM=(t1,t2,g1,g2,s1,s2,a1,a2)=>{
    const mk=pickSimMom(t1,t2,g1,g2,s1,s2,a1,a2);
    if(mk)mom[mk]=(mom[mk]||0)+1;
  };
  Object.values(sim.gm||{}).forEach(wkList=>{
    if(!Array.isArray(wkList))return;
    wkList.forEach(matches=>{
      if(!Array.isArray(matches))return;
      matches.forEach(m=>{
        if(Array.isArray(m)&&m.length>=6){
          add(m[0],m[4]);add(m[1],m[5]);addA(m[0],m[6]);addA(m[1],m[7]);
          addM(m[0],m[1],+m[2]||0,+m[3]||0,m[4],m[5],m[6],m[7]);
        }
      });
    });
  });
  Object.values(sim.ko||{}).forEach(pairs=>{
    if(!Array.isArray(pairs))return;
    pairs.forEach(p=>{
      if(p&&p.w!=null&&p.t1!==s.my&&p.t2!==s.my){
        add(p.t1,p.s1);add(p.t2,p.s2);addA(p.t1,p.a1);addA(p.t2,p.a2);
        if(Array.isArray(p.s1)&&Array.isArray(p.s2)){
          if(Array.isArray(p.leg1)&&Array.isArray(p.leg2)&&p.leg1.length>=2&&p.leg2.length>=2){
            const l1a=+p.leg1[0]||0,l1b=+p.leg1[1]||0;
            addM(p.t1,p.t2,l1a,l1b,p.s1.slice(0,l1a),p.s2.slice(0,l1b),(p.a1||[]).slice(0,l1a),(p.a2||[]).slice(0,l1b));
            addM(p.t1,p.t2,+p.leg2[0]||0,+p.leg2[1]||0,p.s1.slice(l1a),p.s2.slice(l1b),(p.a1||[]).slice(l1a),(p.a2||[]).slice(l1b));
          }else{
            addM(p.t1,p.t2,+p.g1||0,+p.g2||0,p.s1,p.s2,p.a1,p.a2);
          }
        }
      }
    });
  });
  // Eğer sezon bitip maç bazlı golcü dizileri budandıysa mevcut özet haritalarını koru
  const hasAnyKo=Object.values(sim.ko||{}).some(arr=>Array.isArray(arr)&&arr.some(p=>p&&p.w!=null));if(hasMatchScorers||!Object.keys(sim.sc||{}).length||(sim.w===0&&!hasAnyKo)){sim.sc=sc;sim.as=as;sim.mom=mom}
  return sim.sc}

// Bitmiş sezonlarda s.sim.sc özeti oluştuktan sonra alt maçlardaki golcü dizilerini budayarak JSON/IndexedDB boyutunu ~%70 küçültür
function pruneSimDetails(s,force){
  const hasDet=x=>{
    if(!x||!x.sim)return false;
    for(const wkList of Object.values(x.sim.gm||{})){
      if(!Array.isArray(wkList))continue;
      for(const ms of wkList){
        if(Array.isArray(ms)&&ms.some(m=>Array.isArray(m)&&m.length>4))return true;
      }
    }
    for(const pairs of Object.values(x.sim.ko||{})){
      if(Array.isArray(pairs)&&pairs.some(p=>p&&(p.s1||p.s2||p.a1||p.a2)))return true;
    }
    return false;
  };
  const doOne=x=>{
    if(!x||!x.sim||!hasDet(x))return;
    rebuildSimScorers(x);
    Object.values(x.sim.gm||{}).forEach(wkList=>{
      if(!Array.isArray(wkList))return;
      wkList.forEach(matches=>{
        if(!Array.isArray(matches))return;
        matches.forEach(m=>{if(Array.isArray(m)&&m.length>4)m.length=4});
      });
    });
    Object.values(x.sim.ko||{}).forEach(pairs=>{
      if(!Array.isArray(pairs))return;
      pairs.forEach(p=>{if(p){delete p.s1;delete p.s2;delete p.a1;delete p.a2}});
    });
  };
  if(force){if(s)doOne(s);return}
  const allFin=(store&&Array.isArray(store.seasons)?store.seasons:[]).filter(x=>x&&x.res);
  const keep=new Set(allFin.slice(-6).map(x=>x.id));
  allFin.forEach(x=>{if(!keep.has(x.id))doOne(x)});
  if(s&&s.res&&!keep.has(s.id))doOne(s);
}

function tourneyTopScorers(s,limit){
  const sim=ensureSim(s);
  const scObj=(sim.sc&&Object.keys(sim.sc).length)?sim.sc:{};
  const map=nob();
  Object.entries(scObj).forEach(([key,g])=>{
    if(!g||g<=0)return;
    const sp=key.lastIndexOf("|"),n=sp>0?key.slice(0,sp):key,ti=sp>0?+key.slice(sp+1):-1;
    if(ti===s.my||!T[ti])return;
    const k=nz(n)+"|"+ti;
    map[k]={n,ti,g:+g,a:0,mine:false};
  });
  (s.mt||[]).forEach(m=>{
    if(m.opp==null||!T[m.opp]||!Array.isArray(m.og))return;
    m.og.forEach(o=>{
      if(!o||!o.sc||isKK(o.sc))return;
      const k=nz(o.sc)+"|"+m.opp;
      if(!map[k])map[k]={n:o.sc,ti:m.opp,g:0,a:0,mine:false};
      map[k].g+=1;
      if(o.as&&!isKK(o.as)){
        const ak=nz(o.as)+"|"+m.opp;
        if(map[ak])map[ak].a=(map[ak].a||0)+1;
      }
    });
  });
  if(s.my!=null&&T[s.my]){
    (s.pl||[]).forEach(p=>{
      if(!p||!p.n||isKK(p.n)||!(p.g>0))return;
      const k=nz(p.n)+"|"+s.my;
      map[k]={n:p.n,ti:s.my,g:+p.g,a:+(p.a||0),mine:true};
    });
  }
  const list=Object.values(map).sort((a,b)=>b.g-a.g||(b.mine?1:0)-(a.mine?1:0)||(b.a||0)-(a.a||0)||TR_CMP(a.n,b.n));
  return limit?list.slice(0,limit):list}


// Turnuva geneli istatistikler: simüle maçlar + senin maçların (rakip golcüleri otomatik üretilmiş m.og)
function tourneyStats(s){
  const sim=ensureSim(s),P=nob(),TM=nob(),matches=[];
  if(!Object.keys(sim.mom||{}).length&&(sim.w>0||Object.keys(sim.ko||{}).length))rebuildSimScorers(s);
  const ent=(n,ti)=>{if(!n||isKK(n)||ti==null||!T[ti])return null;const k=nz(n)+"|"+ti;return P[k]=P[k]||{n,ti,g:0,a:0,mom:0,ht:0,mine:ti===s.my}};
  const pk=key=>{const sp=key.lastIndexOf("|");return sp>0?[key.slice(0,sp),+key.slice(sp+1)]:[key,-1]};
  Object.entries(sim.sc||{}).forEach(([k,v])=>{const[n,ti]=pk(k);if(ti===s.my)return;const e=ent(n,ti);if(e)e.g+=+v||0});
  Object.entries(sim.as||{}).forEach(([k,v])=>{const[n,ti]=pk(k);if(ti===s.my)return;const e=ent(n,ti);if(e)e.a+=+v||0});
  Object.entries(sim.mom||{}).forEach(([k,v])=>{const[n,ti]=pk(k);if(ti===s.my)return;const e=ent(n,ti);if(e)e.mom+=+v||0});
  if(s.my!=null)(s.pl||[]).forEach(p=>{if(!p||!p.n||isKK(p.n))return;const e=ent(p.n,s.my);if(e){e.g+=+p.g||0;e.a+=+p.a||0;e.mom+=+p.mom||0}});
  const hat=(names,ti)=>{const c=nob();names.forEach(n=>{if(n&&!isKK(n))c[n]=(c[n]||0)+1});Object.entries(c).forEach(([n,v])=>{if(v>=3){const e=ent(n,ti);if(e)e.ht++}})};
  const tm=ti=>TM[ti]=TM[ti]||{ti,o:0,w:0,d:0,l:0,gf:0,ga:0,cs:0};
  const addM=(t1,t2,g1,g2,rd)=>{
    if(!T[t1]||!T[t2]||!Number.isFinite(g1)||!Number.isFinite(g2))return;
    const a=tm(t1),b=tm(t2);a.o++;b.o++;a.gf+=g1;a.ga+=g2;b.gf+=g2;b.ga+=g1;
    if(g2===0)a.cs++;if(g1===0)b.cs++;
    if(g1>g2){a.w++;b.l++}else if(g1<g2){b.w++;a.l++}else{a.d++;b.d++}
    matches.push({t1,t2,g1,g2,rd})};
  const nmOf=(ti,list)=>{const sq=squadOf(ti);return (Array.isArray(list)?list:[]).map(v=>typeof v==="number"?(sq[v]&&sq[v].n):v)};
  Object.values(sim.gm||{}).forEach(wk=>Array.isArray(wk)&&wk.forEach(ms=>Array.isArray(ms)&&ms.forEach(m=>{
    if(!Array.isArray(m))return;addM(m[0],m[1],m[2],m[3],isUcl(s.cfg)?"Lig Aşaması":isLg(s.cfg)?"Lig":"Grup");
    if(m.length>=6){hat(nmOf(m[0],m[4]),m[0]);hat(nmOf(m[1],m[5]),m[1])}})));
  Object.entries(sim.ko||{}).forEach(([rd,pairs])=>Array.isArray(pairs)&&pairs.forEach(p=>{
    if(!p||p.w==null||p.t1===s.my||p.t2===s.my)return;
    const n1=nmOf(p.t1,p.s1),n2=nmOf(p.t2,p.s2);
    if(Array.isArray(p.leg1)&&Array.isArray(p.leg2)&&p.leg1.length>=2&&p.leg2.length>=2){
      const l1a=+p.leg1[0]||0,l1b=+p.leg1[1]||0;
      addM(p.t1,p.t2,l1a,l1b,rd+" (1. Maç)");
      addM(p.t1,p.t2,+p.leg2[0]||0,+p.leg2[1]||0,rd+" (2. Maç)");
      hat(n1.slice(0,l1a),p.t1);hat(n1.slice(l1a),p.t1);
      hat(n2.slice(0,l1b),p.t2);hat(n2.slice(l1b),p.t2);
    }else{
      addM(p.t1,p.t2,p.g1,p.g2,rd);
      hat(n1,p.t1);hat(n2,p.t2);
    }}));
  (s.mt||[]).forEach(m=>{
    if(s.my==null||m.opp==null)return;const rLbl=m.rd==="Grup"?(isUcl(s.cfg)?"Lig Aşaması":isLg(s.cfg)?"Lig":"Grup"):m.rd;addM(s.my,m.opp,m.gf,m.ga,rLbl+(m.lg?" ("+m.lg+". Maç)":""));
    const mSc=Array.isArray(m.gls)&&m.gls.length?m.gls.map(g=>g.sc):Object.entries(m.sc||{}).flatMap(([n,c])=>Array.from({length:+c||0},()=>n));
    hat(mSc,s.my);
    const og=m.og||[];hat(og.map(o=>o.sc),m.opp);
    og.forEach(o=>{const e=ent(o.sc,m.opp);if(e)e.g++;if(o.as){const a=ent(o.as,m.opp);if(a)a.a++}});
    if(!m.mom){
      const om=m.omom||pickOppMom(m.opp,og,m.gf,m.ga);
      if(om){const em=ent(om,m.opp);if(em)em.mom++}
    }});
  const players=Object.values(P);players.forEach(e=>{e.mvp=3*e.g+2*e.a+2*e.mom});
  return{players,teams:Object.values(TM),matches}}

function circleRounds(teams,doubleLeg){
  const n=teams.length;if(n<2||n%2!==0)return [];
  const fixed=teams[0];let rot=teams.slice(1);const rounds=[];
  for(let r=0;r<n-1;r++){
    const cur=[fixed,...rot],pairs=[];
    for(let i=0;i<n/2;i++){const a=cur[i],b=cur[n-1-i];pairs.push(r%2===1&&i===0?[b,a]:[a,b])}
    rounds.push(pairs);rot=[rot[rot.length-1],...rot.slice(0,-1)];
  }
  if(doubleLeg){const rev=rounds.map(rnd=>rnd.map(([a,b])=>[b,a]));return rounds.concat(rev)}
  return rounds}
function simWeekPairs(s,gi,w){
  if(isUcl(s.cfg)&&s.ucl&&Array.isArray(s.ucl.fx)){
    const rnd=s.ucl.fx[w-1];if(!Array.isArray(rnd))return [];
    return rnd.filter(p=>Array.isArray(p)&&p[0]!==s.my&&p[1]!==s.my);
  }
  const g=s.G&&s.G[gi];if(!g||g.length<2)return [];
  const gl=s.cfg.gl||1,hasMe=s.my!=null&&g.includes(s.my);
  if(!hasMe){const rnds=circleRounds(g,gl===2);return rnds[w-1]||[]}
  const myGm=(s.mt||[]).filter(m=>m.rd==="Grup"),m=myGm[w-1];
  const opp=m&&m.opp!=null&&g.includes(m.opp)?m.opp:null;
  const ord=[s.my,...g.filter(x=>x!==s.my)],baseRnds=circleRounds(ord,false);
  const half=g.length-1,isSec=w>half;
  if(opp!=null){
    const fnd=baseRnds.find(rnd=>rnd.some(([a,b])=>(a===s.my&&b===opp)||(b===s.my&&a===opp)));
    if(fnd)return fnd.filter(([a,b])=>a!==s.my&&b!==s.my).map(([a,b])=>isSec?[b,a]:[a,b]);
  }
  const sim=ensureSim(s),usedPairs=new Set(),startIdx=isSec?half:0;
  const gSim=Array.isArray(sim.gm[gi])?sim.gm[gi]:[];
  for(let k=startIdx;k<w-1;k++){
    const wk=gSim[k];
    if(Array.isArray(wk))wk.forEach(arr=>{if(Array.isArray(arr)&&arr.length>=2){const a=arr[0],b=arr[1];usedPairs.add(a<b?a+"|"+b:b+"|"+a)}});
  }
  const unused=baseRnds.find(rnd=>rnd.filter(([a,b])=>a!==s.my&&b!==s.my).every(([a,b])=>!usedPairs.has(a<b?a+"|"+b:b+"|"+a)));
  const fallback=unused||baseRnds[(w-1)%half]||[];
  return fallback.filter(([a,b])=>a!==s.my&&b!==s.my).map(([a,b])=>isSec?[b,a]:[a,b])}
function calcGroupTable(s,gi){
  const g=(s.G&&s.G[gi])||[],tbl=nob();
  g.forEach(ti=>{tbl[ti]={ti,o:0,w:0,d:0,l:0,gf:0,ga:0,gd:0,pts:0}});
  const addM=(t1,t2,g1,g2)=>{
    const r1=tbl[t1],r2=tbl[t2];
    if(r1){r1.o++;r1.gf+=g1;r1.ga+=g2;r1.gd=r1.gf-r1.ga;if(g1>g2){r1.w++;r1.pts+=3}else if(g1===g2){r1.d++;r1.pts+=1}else r1.l++}
    if(r2){r2.o++;r2.gf+=g2;r2.ga+=g1;r2.gd=r2.gf-r2.ga;if(g2>g1){r2.w++;r2.pts+=3}else if(g1===g2){r2.d++;r2.pts+=1}else r2.l++}
  };
  if(s.my!=null&&g.includes(s.my)){
    const maxGl=s.cfg.gl||1,oppCnt=nob();
    (s.mt||[]).filter(m=>m.rd==="Grup"&&m.opp!=null&&g.includes(m.opp)).forEach(m=>{
      oppCnt[m.opp]=(oppCnt[m.opp]||0)+1;
      if(oppCnt[m.opp]<=maxGl)addM(s.my,m.opp,+m.gf||0,+m.ga||0);
    });
  }
  const sim=ensureSim(s),gSim=sim.gm[gi]||[];
  gSim.forEach(wkList=>{if(Array.isArray(wkList))wkList.forEach(arr=>{if(Array.isArray(arr)&&arr.length>=4)addM(arr[0],arr[1],+arr[2]||0,+arr[3]||0)})});
  return g.map(ti=>tbl[ti]).sort((a,b)=>b.pts-a.pts||b.gd-a.gd||b.gf-a.gf||(isUcl(s.cfg)?(b.w-a.w):0)||V(RT(s,b.ti))-V(RT(s,a.ti)))}
function simNextWeek(s){
  if(!s.G||(!s.cfg.gs&&!isLg(s.cfg)&&!isUcl(s.cfg)))return null;
  const sim=ensureSim(s),totW=totWeeks(s.cfg);
  if(sim.w>=totW)return "Tüm grup/lig haftaları zaten simüle edildi";
  const myGm=(s.mt||[]).filter(m=>m.rd==="Grup").length,targetW=sim.w+1;
  if(!s.res&&s.my!=null){
    if(isUcl(s.cfg)){
      if(!uclHasPlayedWeek(s,targetW)){
        const it=uclMySchedule(s).find(x=>x.w===targetW);
        return `Önce kendi ${targetW}. hafta maçını${it&&T[it.opp]?" ("+T[it.opp].n+")":""} girmelisin`;
      }
    }else if(myGm<targetW){
      return `Önce kendi ${targetW}. hafta maçını girmelisin`;
    }
  }
  if(typeof mcSaveSnap==="function")mcSaveSnap(s);
  s.G.forEach((g,gi)=>{
    sim.gm[gi]=Array.isArray(sim.gm[gi])?sim.gm[gi]:[];
    const pairs=simWeekPairs(s,gi,targetW);
    sim.gm[gi][targetW-1]=pairs.map(([t1,t2])=>{
      const [g1,g2]=simMatchScore(s,t1,t2,sim.m);
      const s1=simGoalAssign(t1,g1),s2=simGoalAssign(t2,g2);
      return [t1,t2,g1,g2,s1,s2,simAssistsFor(t1,s1),simAssistsFor(t2,s2)];
    });
  });
  sim.w=targetW;
  rebuildSimScorers(s);
  if(sim.w>=totW){
    const lg=isLg(s.cfg),ucl=isUcl(s.cfg),qMax=ucl?24:(s.cfg.q||2);
    if(!lg&&(s.cfg.gs||ucl)){
      s.gqs=s.gqs||nob();
      s.G.forEach((g,gi)=>{
        const rows=calcGroupTable(s,gi);
        s.gqs[gi]=rows.slice(0,qMax).map(r=>r.ti);
        if(s.my!=null&&g.includes(s.my)){
          const myRk=rows.findIndex(r=>r.ti===s.my)+1;
          if(myRk>0){
            s.grk=myRk;st.grk=myRk;
            if(myRk<=qMax)s.gq=1;
          }
        }
      });
      initKoBracket(s,true);
    }else if(lg&&s.my!=null){
      const rows=calcGroupTable(s,0),myRk=rows.findIndex(r=>r.ti===s.my)+1;
      if(myRk>0){s.grk=myRk;st.grk=myRk}
    }
    return `${targetW}. hafta simüle edildi · ${ucl?"Lig Aşaması tamamlandı · Play-Off & Son 16 kuruldu!":(lg?"Lig":"Grup")+" aşaması tamamlandı!"}`;
  }
  return `${targetW}. hafta maçları simüle edildi`}
function simUndoWeek(s){
  const sim=ensureSim(s);if(sim.w<=0)return null;
  const w=sim.w,totW=totWeeks(s.cfg);
  Object.keys(sim.gm).forEach(gi=>{if(Array.isArray(sim.gm[gi]))sim.gm[gi].splice(w-1,1)});
  sim.w=w-1;
  sim.ko=nob();
  if(sim.w<totW){s.gqs=nob();s.gq=null;s.grk=null;st.grk=null}
  delete s.pSnap;
  rebuildSimScorers(s);
  return `${w}. hafta simülasyonu geri alındı`}

/* ---------- AŞAMA 2: ELEME AĞACI (BRACKET) VE TUR SİMÜLASYONU ---------- */
function buildInitialKoPairs(s){
  if(isLg(s.cfg)||!s.G)return [];
  const mkP=(t1,t2,l1,l2,sa)=>({t1,t2,l1,l2,sa:sa||0,g1:null,g2:null,et:0,pf:null,pa:null,w:null,s1:[],s2:[],a1:[],a2:[]});
  if(!s.cfg.gs){
    return s.G.filter(g=>g.length>=2).map((g,idx)=>mkP(g[0],g[1],`E${idx+1}`,`E${idx+1}`,0));
  }
  const G=s.G.length,q=s.cfg.q||2,gqs=s.gqs||{};
  for(let gi=0;gi<G;gi++){
    if(!Array.isArray(gqs[gi])||gqs[gi].length<q)return [];
  }
  if(G>=2&&G%2===0&&q===2){
    const topHalf=[],botHalf=[];
    for(let gi=0;gi<G;gi+=2){
      topHalf.push(mkP(gqs[gi][0],gqs[gi+1][1],`${GL(gi)}1`,`${GL(gi+1)}2`,1));
      botHalf.push(mkP(gqs[gi+1][0],gqs[gi][1],`${GL(gi+1)}1`,`${GL(gi)}2`,1));
    }
    return topHalf.concat(botHalf);
  }
  if(G>=2&&G%2===0&&q===4){
    // 4'er çıkanlı gruplarda (örn. 4 grup × 8 takım) 1.'ler çeyrek finalde birbirine düşmesin ve aynı grup takımları 4 ayrı çeyreğe dağılsın:
    const q1=[],q2=[],q3=[],q4=[];
    for(let gi=0;gi<G;gi+=2){
      const nxt=(gi+2)%G;
      q1.push(mkP(gqs[gi][0],gqs[gi+1][3],`${GL(gi)}1`,`${GL(gi+1)}4`,1.2));
      q1.push(mkP(gqs[nxt][1],gqs[nxt+1][2],`${GL(nxt)}2`,`${GL(nxt+1)}3`,0.5));
      q3.push(mkP(gqs[gi+1][0],gqs[gi][3],`${GL(gi+1)}1`,`${GL(gi)}4`,1.2));
      q3.push(mkP(gqs[nxt+1][1],gqs[nxt][2],`${GL(nxt+1)}2`,`${GL(nxt)}3`,0.5));
    }
    return q1.concat(q2,q3,q4);
  }
  // Genel çapraz eşleşme: 1 vs sonuncu ile 2 vs sondan ikinciyi yan yana diz ki üst turda iki grup lideri hemen çarpışmasın
  const seeds=[];
  for(let rk=0;rk<q;rk++){
    for(let gi=0;gi<G;gi++){
      seeds.push({ti:gqs[gi][rk],lbl:`${GL(gi)}${rk+1}`,rk});
    }
  }
  const half=Math.floor(seeds.length/2),rawP=[];
  for(let i=0;i<half;i++){
    const a=seeds[i],b=seeds[seeds.length-1-i];
    rawP.push(mkP(a.ti,b.ti,a.lbl,b.lbl,a.rk<b.rk?1:0));
  }
  const out=[];
  for(let i=0;i<Math.ceil(rawP.length/2);i++){
    out.push(rawP[i]);
    const revIdx=rawP.length-1-i;
    if(revIdx>i)out.push(rawP[revIdx]);
  }
  return out}

function buildUclBracket(s){
  const q=s.gqs&&s.gqs[0];
  if(!Array.isArray(q)||q.length<24)return null;
  const mkP=(t1,t2,l1,l2,sa)=>({t1,t2,l1,l2,sa:sa||0,g1:null,g2:null,et:0,pf:null,pa:null,w:null,s1:[],s2:[],a1:[],a2:[]});
  const coin=a=>Math.random()<0.5?[a[0],a[1]]:[a[1],a[0]];
  // Official UEFA paired seeding symmetry: #1/#2 only meet in Final; #1-#4 only in Semis
  const [s1,s2]=coin([0,1]),[s3,s4]=coin([2,3]),[s5,s6]=coin([4,5]),[s7,s8]=coin([6,7]);
  const [p9,p10]=coin([8,9]),[p11,p12]=coin([10,11]),[p13,p14]=coin([12,13]),[p15,p16]=coin([14,15]);
  const [p17,p18]=coin([16,17]),[p19,p20]=coin([18,19]),[p21,p22]=coin([20,21]),[p23,p24]=coin([22,23]);
  const poPairs=[
    [p15,p17],[p9,p23],[p11,p21],[p13,p19],
    [p14,p20],[p12,p22],[p10,p24],[p16,p18]
  ].map(([a,b])=>mkP(q[a],q[b],`#${a+1}`,`#${b+1}`,0.8));
  const r16Seeds=[s1,s7,s5,s3,s4,s6,s8,s2];
  const r16Pairs=r16Seeds.map((sd,idx)=>mkP(q[sd],null,`#${sd+1}`,`PO${idx+1}`,1.0));
  return{po:poPairs,r16:r16Pairs};
}

function initKoBracket(s,forceReset){
  if(isLg(s.cfg)||!s.G)return null;
  const sim=ensureSim(s),RDs=rds(s.cfg).filter(r=>r!=="Grup");
  if(!RDs.length)return null;
  if(forceReset)sim.ko=nob();
  if(isUcl(s.cfg)){
    if(!Array.isArray(sim.ko["Play-Off"])||!sim.ko["Play-Off"].length){
      const ub=buildUclBracket(s);
      if(ub){sim.ko["Play-Off"]=ub.po;sim.ko["Son 16"]=ub.r16}
    }
    syncUserMatchesToBracket(s);
    return sim.ko;
  }
  const firstRd=RDs[0];
  if(!Array.isArray(sim.ko[firstRd])||!sim.ko[firstRd].length){
    const initP=buildInitialKoPairs(s);
    if(initP.length)sim.ko[firstRd]=initP;
  }
  syncUserMatchesToBracket(s);
  return sim.ko}

function syncUserMatchesToBracket(s){
  if(isLg(s.cfg)||!s.G)return;
  const sim=ensureSim(s),ko=sim.ko,RDs=rds(s.cfg).filter(r=>r!=="Grup");
  for(let rIdx=0;rIdx<RDs.length;rIdx++){
    const rd=RDs[rIdx],pairs=ko[rd];
    if(!Array.isArray(pairs)||!pairs.length)break;
    const needLegs=lgs(s.cfg,rd);
    pairs.forEach(p=>{
      if(p.t1===s.my||p.t2===s.my){
        const opp=p.t1===s.my?p.t2:p.t1,isT1=p.t1===s.my;
        const myMs=(s.mt||[]).filter(m=>m.rd===rd&&m.opp===opp).sort((a,b)=>(+a.lg||0)-(+b.lg||0)||(a.id||0)-(b.id||0));
        const uSc=[],uAs=[],oSc=[],oAs=[];
        myMs.forEach(m=>{
          if(Array.isArray(m.gls)&&m.gls.length){
            m.gls.forEach(g=>{if(g&&g.sc&&!isKK(g.sc)){uSc.push(g.sc);uAs.push(g.as&&!isKK(g.as)?g.as:"")}});
          }else{
            const asL=Object.entries(m.as||{}).flatMap(([n,c])=>!isKK(n)?Array.from({length:+c||0},()=>n):[]);
            Object.entries(m.sc||{}).forEach(([n,c])=>{
              if(isKK(n))return;
              for(let k=0;k<(+c||0);k++){uSc.push(n);uAs.push(asL.length?asL.shift():"")}
            });
          }
          (m.og||[]).forEach(o=>{if(o&&o.sc&&!isKK(o.sc)){oSc.push(o.sc);oAs.push(o.as&&!isKK(o.as)?o.as:"")}});
        });
        p.s1=isT1?uSc:oSc;p.s2=isT1?oSc:uSc;
        p.a1=isT1?uAs:oAs;p.a2=isT1?oAs:uAs;
        if(needLegs===2){
          const m1=myMs[0],m2=myMs[1];
          p.leg1=m1?(isT1?[+m1.gf||0,+m1.ga||0]:[+m1.ga||0,+m1.gf||0]):null;
          p.leg2=m2?(isT1?[+m2.gf||0,+m2.ga||0]:[+m2.ga||0,+m2.gf||0]):null;
        }
        if(myMs.length>=needLegs){
          const myGf=myMs.reduce((a,m)=>a+(+m.gf||0),0);
          const myGa=myMs.reduce((a,m)=>a+(+m.ga||0),0);
          const last=myMs[myMs.length-1];
          p.g1=isT1?myGf:myGa;
          p.g2=isT1?myGa:myGf;
          p.et=last.et?1:0;
          if(myGf===myGa&&last.pf!=null&&last.pa!=null&&last.pf!==last.pa){
            p.pf=isT1?last.pf:last.pa;
            p.pa=isT1?last.pa:last.pf;
            p.w=last.pf>last.pa?s.my:opp;
          }else if(myGf!==myGa){
            p.pf=null;p.pa=null;
            p.w=myGf>myGa?s.my:opp;
          }else{
            p.pf=null;p.pa=null;p.w=null;
          }
        }else if(p.w!=null||p.g1!=null||p.g2!=null){
          p.g1=null;p.g2=null;p.et=0;p.pf=null;p.pa=null;p.w=null;
        }
      }
    });
    if(isUcl(s.cfg)&&rd==="Play-Off"&&rIdx+1<RDs.length){
      const nextRd=RDs[rIdx+1],r16=ko[nextRd];
      if(Array.isArray(r16)&&r16.length===pairs.length){
        for(let i=0;i<pairs.length;i++){
          if(r16[i]&&r16[i].w==null)r16[i].t2=pairs[i].w!=null?pairs[i].w:null;
        }
      }
      continue;
    }
    if(!pairs.every(p=>p.w!=null)){
      for(let k=rIdx+1;k<RDs.length;k++){
        const nxt=ko[RDs[k]];
        if(Array.isArray(nxt)&&nxt.every(x=>x&&x.w==null))delete ko[RDs[k]];
      }
    }
    if(pairs.every(p=>p.w!=null)&&rIdx+1<RDs.length){
      const nextRd=RDs[rIdx+1];
      if(!Array.isArray(ko[nextRd])||!ko[nextRd].length){
        const nextP=[];
        for(let i=0;i<pairs.length;i+=2){
          if(pairs[i+1]){
            nextP.push({t1:pairs[i].w,t2:pairs[i+1].w,l1:"",l2:"",g1:null,g2:null,et:0,pf:null,pa:null,w:null,s1:[],s2:[],a1:[],a2:[]});
          }
        }
        if(nextP.length)ko[nextRd]=nextP;
      }else{
        for(let i=0;i<pairs.length;i+=2){
          const np=ko[nextRd][i/2];
          if(np&&pairs[i+1]&&np.w==null){
            np.t1=pairs[i].w;np.t2=pairs[i+1].w;
          }
        }
      }
    }
  }
}

function getAutoKoOpponent(s,rdName){
  const rd=rdName||st.mrd;
  if(!rd||rd==="Grup"||isLg(s.cfg))return null;
  initKoBracket(s,false);
  const ko=ensureSim(s).ko,pairs=ko[rd];
  if(!Array.isArray(pairs))return null;
  const m=pairs.find(p=>p.t1===s.my||p.t2===s.my);
  if(!m)return null;
  const op=m.t1===s.my?m.t2:m.t1;
  return op!=null&&T[op]?op:null}

function simOneKoTie(s,p,rd){
  const sim=ensureSim(s),legs=lgs(s.cfg,rd),sa=p.sa||0;
  const highStakes=rd===RN[4]||rd===RN[2];
  let g1=0,g2=0,s1=[],s2=[],a1=[],a2=[],et=0,pf=null,pa=null;
  if(legs===2){
    const [l1a,l1b]=simMatchScore(s,p.t1,p.t2,sim.m,sa*0.4,{highStakes});
    const [l2a,l2b]=simMatchScore(s,p.t1,p.t2,sim.m,sa*0.4,{highStakes,leg2Deficit:l1b-l1a});
    g1=l1a+l2a;g2=l1b+l2b;
    p.leg1=[l1a,l1b];p.leg2=[l2a,l2b];
    const s1_1=simGoalAssign(p.t1,l1a),a1_1=simAssistsFor(p.t1,s1_1);
    const s2_1=simGoalAssign(p.t2,l1b),a2_1=simAssistsFor(p.t2,s2_1);
    const s1_2=simGoalAssign(p.t1,l2a),a1_2=simAssistsFor(p.t1,s1_2);
    const s2_2=simGoalAssign(p.t2,l2b),a2_2=simAssistsFor(p.t2,s2_2);
    s1=s1_1.concat(s1_2);a1=a1_1.concat(a1_2);
    s2=s2_1.concat(s2_2);a2=a2_1.concat(a2_2);
  }else{
    const [l1a,l1b]=simMatchScore(s,p.t1,p.t2,sim.m,sa,{highStakes});
    g1=l1a;g2=l1b;
    s1=simGoalAssign(p.t1,g1);a1=simAssistsFor(p.t1,s1);
    s2=simGoalAssign(p.t2,g2);a2=simAssistsFor(p.t2,s2);
  }
  if(g1===g2){
    et=1;
    // Uzatmalarda yedek kulübesi derinliği (%25) ve tecrübe belirleyici
    const pw1=simPowerOf(s,p.t1,true),pw2=simPowerOf(s,p.t2,true);
    const [p1,p2]=simEtGoalProbs(pw1,pw2,sa,sim.m);
    const eg1=Math.random()<p1?1:0,eg2=Math.random()<p2?1:0;
    if(eg1){
      g1+=eg1;if(legs===2&&Array.isArray(p.leg2))p.leg2[0]+=eg1;
      const es1=simGoalAssign(p.t1,eg1);s1.push(...es1);a1.push(...simAssistsFor(p.t1,es1));
    }
    if(eg2){
      g2+=eg2;if(legs===2&&Array.isArray(p.leg2))p.leg2[1]+=eg2;
      const es2=simGoalAssign(p.t2,eg2);s2.push(...es2);a2.push(...simAssistsFor(p.t2,es2));
    }
    if(g1===g2){
      // Gerçek FIFA penaltı kuralı (erken bitiş + kaleci GEN + tecrübe)
      let k1=0,k2=0;
      const [r1,r2]=simPenRates(pw1,pw2,sim.m);
      for(let k=0;k<5;k++){
        if(Math.random()<r1)k1++;
        if(k1>k2+(5-k)||k2>k1+(4-k))break;
        if(Math.random()<r2)k2++;
        if(k1>k2+(4-k)||k2>k1+(4-k))break;
      }
      let sd=0;
      while(k1===k2&&sd<15){sd++;const m1=Math.random()<r1,m2=Math.random()<r2;if(m1!==m2){if(m1)k1++;else k2++}}
      if(k1===k2){if(Math.random()<0.5)k1++;else k2++}
      pf=k1;pa=k2;
    }
  }
  p.g1=g1;p.g2=g2;p.et=et;p.pf=pf;p.pa=pa;p.s1=s1;p.s2=s2;p.a1=a1;p.a2=a2;
  p.w=g1>g2?p.t1:g2>g1?p.t2:(pf>pa?p.t1:p.t2)}

function isUserEliminated(s){
  if(s.my==null||isLg(s.cfg))return false;
  if(s.res&&s.res.st<7)return true;
  const g=grpState(s);
  const sim=ensureSim(s),totW=totWeeks(s.cfg);
  if((s.cfg.gs||isUcl(s.cfg))&&g&&g.done&&sim.w>=totW){
    const gi=s.G.findIndex(grp=>grp.includes(s.my));
    const qL=(s.gqs&&s.gqs[gi])||[];
    const qNeed=isUcl(s.cfg)?24:(s.cfg.q||2);
    if(qL.length>=qNeed&&!qL.includes(s.my)&&!s.gq)return true;
  }
  syncUserMatchesToBracket(s);
  const ko=sim.ko,RDs=rds(s.cfg).filter(r=>r!=="Grup");
  for(const rd of RDs){
    const pairs=ko[rd];
    if(!Array.isArray(pairs))continue;
    const m=pairs.find(p=>p.t1===s.my||p.t2===s.my);
    if(m&&m.w!=null&&m.w!==s.my)return true;
  }
  return false}

function simKoStage(s,onlyCurrentRd){
  if(isLg(s.cfg))return "Lig modunda eleme turu yoktur";
  if(s.cfg.gs||isUcl(s.cfg)){
    const sim=ensureSim(s),totW=totWeeks(s.cfg);
    const qCnt=Object.values(s.gqs||{}).reduce((a,l)=>a+(l?l.length:0),0),totQ=isUcl(s.cfg)?24:(s.G.length*(s.cfg.q||2));
    if(sim.w<totW&&qCnt<totQ)return isUcl(s.cfg)?"Önce 8 haftalık Lig Aşamasını tamamlamalısın":"Önce grup aşaması maçlarını tamamlamalısın";
  }
  initKoBracket(s,false);
  const sim=ensureSim(s),ko=sim.ko,RDs=rds(s.cfg).filter(r=>r!=="Grup");
  if(!RDs.length)return "Eleme turu bulunamadı";
  let lastSimRd="";
  for(let rIdx=0;rIdx<RDs.length;rIdx++){
    const rd=RDs[rIdx];
    syncUserMatchesToBracket(s);
    const pairs=ko[rd];
    if(!Array.isArray(pairs)||!pairs.length)break;
    if(pairs.every(p=>p.w!=null))continue;
    if(pairs.some(p=>p.t1==null||p.t2==null))break;
    const userTie=pairs.find(p=>p.t1===s.my||p.t2===s.my);
    if(userTie&&userTie.w==null&&!s.res){
      const opIdx=userTie.t1===s.my?userTie.t2:userTie.t1;
      if(lastSimRd){
        rebuildSimScorers(s);
        return `${lastSimRd} simüle edildi · sıradaki maçın: ${rd}${opIdx!=null&&T[opIdx]?" ("+T[opIdx].n+")":""}`;
      }
      return `Önce ${rd} turundaki kendi maçını${opIdx!=null&&T[opIdx]?" ("+T[opIdx].n+")":""} oynamalısın`;
    }
    if(!lastSimRd&&typeof mcSaveSnap==="function")mcSaveSnap(s);
    pairs.forEach(p=>{
      if(p.w==null&&p.t1!=null&&p.t2!=null)simOneKoTie(s,p,rd);
    });
    lastSimRd=rd;
    syncUserMatchesToBracket(s);
    if(onlyCurrentRd)break;
  }
  rebuildSimScorers(s);
  const finalRd=RDs[RDs.length-1],finalPairs=ko[finalRd];
  if(finalPairs&&finalPairs[0]&&finalPairs[0].w!=null){
    const ch=finalPairs[0].w;
    return `${lastSimRd||"Final"} simüle edildi · Turnuva tamamlandı! Şampiyon: ${T[ch].n} 🏆`;
  }
  return lastSimRd?`${lastSimRd} turu maçları simüle edildi`:"Tüm eleme turları zaten tamamlandı"}

/* ---------- AŞAMA 3: TURNUVAYI SONLANDIR, OTOMATİK DERECE & GOL KRALLIĞI KARTI ---------- */
function getTourneyOutcome(s){
  if(!s.G)return null;
  const lg=isLg(s.cfg),sim=ensureSim(s);
  if(lg){
    const totW=(s.cfg.N-1)*(s.cfg.gl||1);
    const myGm=(s.mt||[]).filter(m=>m.rd==="Grup").length;
    if(sim.w<totW||myGm<totW)return null;
    const rows=calcGroupTable(s,0);
    if(!rows.length)return null;
    const ch=rows[0].ti,ru=rows[1]?rows[1].ti:null;
    const myIdx=rows.findIndex(r=>r.ti===s.my),myRk=myIdx>=0?myIdx+1:null;
    const myRow=myIdx>=0?rows[myIdx]:null;
    let stVal=0;
    if(myRk===1)stVal=7;
    else if(myRk===2)stVal=6;
    else if(myRk===3)stVal=5;
    else if(myRk&&myRk<=Math.ceil(s.cfg.N/2))stVal=4;
    return{done:true,lg:true,ch,ru,myRk,pts:myRow?myRow.pts:grpPts(s),st:stVal};
  }
  syncUserMatchesToBracket(s);
  const RDs=rds(s.cfg).filter(r=>r!=="Grup");
  if(!RDs.length)return null;
  const finalRd=RDs[RDs.length-1],fp=sim.ko&&sim.ko[finalRd]&&sim.ko[finalRd][0];
  if(!fp||fp.w==null)return null;
  const ch=fp.w,ru=fp.w===fp.t1?fp.t2:fp.t1;
  let stVal=0,myRk=s.grk||null,pts=null;
  if(s.cfg.gs&&s.my!=null){
    const gi=s.G.findIndex(g=>g.includes(s.my));
    if(gi>=0){
      const rows=calcGroupTable(s,gi),ix=rows.findIndex(r=>r.ti===s.my);
      if(ix>=0){myRk=ix+1;pts=rows[ix].pts}
    }
  }
  if(ch===s.my){stVal=7;pts=null}
  else if(ru===s.my){stVal=6;pts=null}
  else{
    for(const rd of RDs){
      const pairs=sim.ko[rd]||[];
      const m=pairs.find(p=>p.t1===s.my||p.t2===s.my);
      if(m&&m.w!=null&&m.w!==s.my){
        if(rd==="Play-Off"){stVal=2;pts=null;break}
        const kNum=+Object.keys(RN).find(k=>RN[k]===rd);
        stVal=RKM[kNum]||0;pts=null;break;
      }
    }
  }
  return{done:true,lg:false,ch,ru,myRk,pts,st:stVal}}

function snapshotSeasonAwards(s){
  if(!s||!s.G)return{topG:null,mvp:null,tots:null};
  const st2=tourneyStats(s);
  if(!st2.matches.length)return{topG:null,mvp:null,tots:null};
  const topS=tourneyTopScorers(s,1)[0]||null;
  const mvpP=st2.players.filter(o=>o.mvp>0).sort((a,b)=>b.mvp-a.mvp||b.g-a.g||b.a-a.a||TR_CMP(a.n,b.n))[0]||null;
  const xiRaw=tourneyTots(s,st2);
  const slim=p=>({n:p.n,ti:p.ti,pos:p.pos,grp:p.grp,ovr:p.ovr,g:p.g||0,a:p.a||0,mom:p.mom||0,cs:p.cs||0,mine:!!p.mine});
  return{
    topG:topS?{n:topS.n,ti:topS.ti,g:topS.g}:null,
    mvp:mvpP?{n:mvpP.n,ti:mvpP.ti,g:mvpP.g,a:mvpP.a,mom:mvpP.mom,mvp:mvpP.mvp}:null,
    tots:xiRaw?{fmt:totsFmtOf(xiRaw),F:xiRaw.F.map(slim),M:xiRaw.M.map(slim),D:xiRaw.D.map(slim),K:xiRaw.K.map(slim)}:null
  };
}
function finishTournament(s){
  const out=getTourneyOutcome(s);
  if(!out)return "Turnuvayı sonlandırmak için önce tüm turları/haftaları tamamla";
  const wasChamp=s.res&&s.res.st===7;
  const snap=snapshotSeasonAwards(s),topS=snap.topG,mvpP=snap.mvp,totsSnap=snap.tots;
  if(out.myRk)s.grk=out.myRk;
  let autoNote="";
  if(out.ch===s.my){
    autoNote=out.lg?"Lig Şampiyonu 🏆":"Turnuva Şampiyonu 🏆";
  }else{
    autoNote=`Şampiyon: ${T[out.ch].n}${out.ru!=null?` · İkinci: ${T[out.ru].n}`:""}`;
  }
  if(topS)autoNote+=` · Gol Kralı: ${topS.n} (${topS.g}G)`;
  s.res={
    st:out.st,
    grk:out.st===0&&!out.lg?out.myRk:null,
    pts:(out.st===0||out.lg)&&out.pts!==null?out.pts:null,
    ch:out.ch,
    ru:out.ru,
    topG:topS?{n:topS.n,ti:topS.ti,g:topS.g}:null,
    mvp:mvpP?{n:mvpP.n,ti:mvpP.ti,g:mvpP.g,a:mvpP.a,mom:mvpP.mom,mvp:mvpP.mvp}:null,
    tots:totsSnap,
    note:s.res&&s.res.note?s.res.note:autoNote.slice(0,200),
    date:today()
  };
  pruneSimDetails(s);
  if(out.st===7&&!wasChamp){st.cel=1;st.tab=7}
  else st.tab=7;
  return `Turnuva sonlandırıldı! 🏆 Şampiyon: ${T[out.ch].n}`}

function koTreeHtml(s,ko,RDs){
  const ucl=isUcl(s.cfg);
  const firstCnt=ucl?8:((ko[RDs[0]]&&ko[RDs[0]].length)||Math.max(1,Math.floor(adv(s.cfg)/2)));
  const cols=RDs.map((rd,rIdx)=>{
    const expCnt=ucl?(rIdx===0?8:Math.max(1,Math.round(8/Math.pow(2,rIdx-1)))):Math.max(1,Math.round(firstCnt/Math.pow(2,rIdx)));
    const isStraight=ucl&&rIdx===0;
    const pairs=Array.isArray(ko[rd])?ko[rd]:[];
    const doneCnt=pairs.filter(p=>p&&p.w!=null).length;
    const isFirst=rIdx===0,isLast=rIdx===RDs.length-1;
    const slots=rg(expCnt).map(pIdx=>{
      const p=pairs[pIdx]||null;
      const done=!!(p&&p.w!=null),mine=!!(p&&(p.t1===s.my||p.t2===s.my));
      const w1=done&&p.w===p.t1,w2=done&&p.w===p.t2;
      const sideCls=isLast?"":isStraight?" straight":(pIdx%2===0?" top":" bot");
      const armCls=mine?" mine":done?" dn":"";
      const tmRow=(ti,g,isW,isL)=>{
        if(ti==null||!T[ti])return `<div class="bkt-tm tbd"><span class="bkt-ph">?</span><span class="n">Bekleniyor</span><b class="bkt-sc">—</b></div>`;
        const isMe=ti===s.my,isChamp=isLast&&isW;
        const nmStr=`${isChamp?uiIco("trophy","bkt-crn"):""}${isMe?`<i class="bkt-st" aria-hidden="true">★</i> `:""}${esc(T[ti].n)}`;
        return `<button class="bkt-tm${isW?" w":isL?" l":""}${isMe?" me":""}${isChamp?" ch":""}" data-a="tinfo" data-i="${ti}" aria-label="${esc(T[ti].n)} kadrosunu incele"><span class="bkt-cr">${badge(ti,22)}</span><span class="n">${nmStr}</span><b class="bkt-sc">${done?g:"·"}</b></button>`;
      };
      let meta="";
      if(done){
        const tags=[];
        if(Array.isArray(p.leg1)&&Array.isArray(p.leg2)&&p.leg1.length>=2&&p.leg2.length>=2)tags.push(`<span class="bkt-tag">${p.leg1[0]}–${p.leg1[1]} · ${p.leg2[0]}–${p.leg2[1]}</span>`);
        if(p.pf!=null&&p.pa!=null)tags.push(`<span class="bkt-tag pk">PEN ${p.pf}–${p.pa}</span>`);
        else if(p.et)tags.push(`<span class="bkt-tag et">UZATMA</span>`);
        if(tags.length)meta=`<div class="bkt-ft">${tags.join("")}</div>`;
      }
      const node=`<div class="bkt-node${mine?" mine":""}${done?" dn":""}${isLast?" fin":""}">`+
        tmRow(p?p.t1:null,p?p.g1:null,w1,done&&!w1)+
        tmRow(p?p.t2:null,p?p.g2:null,w2,done&&!w2)+
        meta+`</div>`;
      const ckFin=isLast?((typeof activeCupOf==="function"?activeCupOf(s):"")||"cup"):"";
      const slotInner=isLast&&typeof cupSvg==="function"?`<div class="bkt-finw"><div class="bkt-crown cup-${ckFin}" aria-hidden="true">${cupSvg(true,ckFin,"bkt")}</div>${node}</div>`:node;
      return `<div class="bkt-slot${isFirst?" fst":""}${isLast?" lst":""}${sideCls}${armCls}">${slotInner}${!isLast&&!isStraight?`<i class="bkt-arm" aria-hidden="true"></i>`:""}</div>`;
    }).join("");
    const colDone=doneCnt>=expCnt&&expCnt>0;
    return `<div class="bkt-col${isLast?" fin":""}${colDone?" cdone":""}"><div class="bkt-chd"><span class="bkt-cpill">${isLast?uiIco("trophy"):""}${esc(rd)}<em>${doneCnt}/${expCnt}</em></span></div><div class="bkt-colb">${slots}</div></div>`;
  }).join("");
  return `<div class="bkt-wrap" role="region" aria-label="Eleme ağacı diyagramı"><div class="bkt-tree">${cols}</div></div><div class="note" style="margin:7px 0 0">Yatay kaydırarak tüm eleme turlarını takip edebilir, gol detayları için «Detaylı Liste» görünümüne geçebilirsin.</div>`;
}
function koBracketCard(s){
  if(isLg(s.cfg)||!s.G)return "";
  initKoBracket(s,false);
  const sim=ensureSim(s),ko=sim.ko,RDs=rds(s.cfg).filter(r=>r!=="Grup");
  if(!RDs.some(rd=>Array.isArray(ko[rd])&&ko[rd].length))return "";
  const out=getTourneyOutcome(s),userElim=isUserEliminated(s);
  let activeRd=RDs.find(rd=>Array.isArray(ko[rd])&&ko[rd].some(p=>p.w==null));
  let simBtns="";
  if(activeRd){
    const pairs=ko[activeRd]||[];
    const userTie=pairs.find(p=>p.t1===s.my||p.t2===s.my);
    const opTmp=userTie?(userTie.t1===s.my?userTie.t2:userTie.t1):null;
    const needUser=!!(userTie&&userTie.w==null&&opTmp!=null&&T[opTmp]&&!s.res);
    if(needUser){
      const opp=opTmp;
      simBtns=`<div class="bar" style="margin:0 0 10px"><button class="btn p qgo ui-btn" data-a="qs" style="flex:1">${uiIco("ball")}<span>${activeRd} Maçını Gir (Rakip: ${esc(T[opp].n)})</span></button></div>`;
    }else{
      const canSimAll=(userElim||!!s.res)&&RDs.indexOf(activeRd)<RDs.length-1;
      simBtns=`<div class="bar" style="margin:0 0 10px"><button class="btn p ui-btn" data-a="simko" style="flex:1">${uiIco("bolt")}<span>${activeRd} Turunu Simüle Et</span></button>${canSimAll?`<button class="btn ui-btn" data-a="simallko" style="flex:1">${uiIco("ff")}<span>Finale Kadar Simüle Et</span></button>`:""}</div>`;
    }
  }else if(out&&out.done&&!s.res){
    simBtns=`<div class="gq" style="margin:0 0 10px;border-color:var(--gold)"><b class="ui-lbl">${uiIco("trophy")}<span>Turnuva Maçları Tamamlandı!</span></b><div class="note" style="margin:3px 0 8px">Şampiyon: <b>${esc(T[out.ch].n)}</b>${out.ru!=null?` · Finalist: <b>${esc(T[out.ru].n)}</b>`:""}. Turnuvayı sonlandırıp geçmişe ve karneye kaydedebilirsin.</div><button class="btn p cta ui-btn" data-a="fintrn">${uiIco("trophy")}<span>Turnuvayı Sonlandır ve Kaydet</span></button></div>`;
  }
  const canTree=RDs.length>=2,bkv=canTree?(st.bkv==="list"?"list":"tree"):"list";
  const viewSw=canTree?`<div class="stabs seg2" style="margin:0 0 10px" role="tablist" aria-label="Eleme görünümü"><button class="chip ui-btn ${bkv==="tree"?"on":""}" role="tab" aria-selected="${bkv==="tree"}" data-a="bkv" data-v="tree">${uiIco("tree")}<span>Ağaç Görünümü</span></button><button class="chip ui-btn ${bkv==="list"?"on":""}" role="tab" aria-selected="${bkv==="list"}" data-a="bkv" data-v="list">${uiIco("list")}<span>Detaylı Liste</span></button></div>`:"";
  let content="";
  if(bkv==="tree"){
    content=koTreeHtml(s,ko,RDs);
  }else{
    content=RDs.filter(rd=>Array.isArray(ko[rd])&&ko[rd].length).map(rd=>{
      const pairs=ko[rd];
      const items=pairs.map(p=>{
        const mine=p.t1===s.my||p.t2===s.my,done=p.w!=null;
        const w1=p.w===p.t1,w2=p.w===p.t2,isFin=rd===RDs[RDs.length-1],isTwo=Array.isArray(p.leg1)&&Array.isArray(p.leg2)&&p.leg1.length>=2&&p.leg2.length>=2;
        const ck='<i class="bkck" role="img" aria-label="Turu geçti" title="Turu geçti">✓</i>';
        const scStr=done?`${p.g1}–${p.g2}${p.pf!=null?` <small>(P ${p.pf}-${p.pa})</small>`:p.et?` <small>(UZ)</small>`:""}${isTwo?` <small class="bkleg" title="1.M ${p.leg1[0]}–${p.leg1[1]} · 2.M ${p.leg2[0]}–${p.leg2[1]}">RÖVANŞLI</small>`:""}`:"vs";
        const det=done?simMetaLine(p.t1,p.t2,p.g1,p.g2,p.s1,p.s2,p.a1,p.a2,p.leg1,p.leg2):"";
        const t1H=p.t1!=null&&T[p.t1]?`${w1?ck:""}${p.l1?`<small class="bksd">${p.l1}</small>`:""}<span class="n">${nm(p.t1)}</span>${badge(p.t1,18)}`:`<span class="n lb">Bekleniyor</span>`;
        const t2H=p.t2!=null&&T[p.t2]?`${badge(p.t2,18)}<span class="n">${nm(p.t2)}</span>${p.l2?`<small class="bksd">${p.l2}</small>`:""}${w2?ck:""}`:`<span class="n lb">${p.l2||"Bekleniyor"}</span>`;
        return `<div class="bktie${mine?" mine":""}${done?" dn":""}${isFin?" fin":""}">`+
          `<span class="bktm hm${w1?" w":""}">${t1H}</span>`+
          `<b class="bksc">${scStr}</b>`+
          `<span class="bktm aw${w2?" w":""}">${t2H}</span>`+
          (det?`<div class="simdet">${det}</div>`:"")+
          `</div>`;
      }).join("");
      const isF=rd===RDs[RDs.length-1],cntTx=`${pairs.filter(p=>p.w!=null).length}/${pairs.length} eşleşme`;
      return `<div class="bkrd${isF?" fin":""}">${isF?`<div class="bkfh"><b class="ui-lbl">${uiIco("trophy")}<span>FİNAL</span></b><small>${cntTx}</small></div>`:`<div class="rt" style="margin:6px 0 4px"><b>${rd}</b> <small>${cntTx}</small></div>`}<div class="bkgrid">${items}</div></div>`;
    }).join("");
  }
  const shBtn=`<div class="bar" style="margin:10px 0 0"><button class="btn pset-sec" data-a="kog" style="width:100%"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg><span>Eleme Ağacını Görsel Olarak Paylaş</span></button></div>`;
  return `<div class="card pglass pko" style="margin:0 0 12px"><h3><span class="ui-lbl">${uiIco("trophy")}<span>Eleme Ağacı (Bracket)</span></span><small>${out&&out.done?`Şampiyon: ${esc(T[out.ch].n)}`:(userElim?"Elendin · Turnuva devam ediyor":koPath(s.cfg))}</small></h3>${simBtns}${viewSw}${content}${shBtn}</div>`}


/* ---------- v21.2: HAFTANIN BÜLTENİ (Simülasyon Sonrası Kompakt Özet) ---------- */
function weekBulletinData(s){
  if(!s||!s.G||(!s.cfg.gs&&!isLg(s.cfg)))return null;
  const sim=ensureSim(s),w=sim.w||0;
  if(w<=0)return null;
  const lg=isLg(s.cfg)||isUcl(s.cfg);
  const myGi=s.my!=null?s.G.findIndex(g=>g.includes(s.my)):-1;
  const groupMatches=[],allMatches=[],hatTricks=[];
  const nmOf=(ti,v)=>{const q=squadOf(ti);return typeof v==="number"?(q[v]&&q[v].n):v};
  Object.entries(sim.gm||{}).forEach(([giStr,wkList])=>{
    const gi=+giStr,wk=Array.isArray(wkList)?wkList[w-1]:null;
    if(!Array.isArray(wk))return;
    wk.forEach(m=>{
      if(!Array.isArray(m)||m.length<4)return;
      const [t1,t2,g1,g2,s1,s2]=m;
      if(!T[t1]||!T[t2])return;
      const r1=RT(s,t1),r2=RT(s,t2);
      const obj={gi,t1,t2,g1:+g1||0,g2:+g2||0,r1,r2,tot:(+g1||0)+(+g2||0)};
      allMatches.push(obj);
      if(!lg&&gi===myGi)groupMatches.push(obj);
      const checkHt=(ti,scL)=>{
        if(!Array.isArray(scL)||scL.length<3)return;
        const cnt=nob();
        scL.forEach(v=>{const n=nmOf(ti,v);if(n&&!isKK(n))cnt[n]=(cnt[n]||0)+1});
        Object.entries(cnt).forEach(([n,c])=>{if(c>=3)hatTricks.push({n,ti,g:c})});
      };
      checkHt(t1,s1);checkHt(t2,s2);
    });
  });
  // Kullanıcının o haftadaki kendi maçını da sürpriz, hat-trick ve en gollü maç taramasına kat
  if(s.my!=null&&T[s.my]){
    const myGm=(s.mt||[]).filter(m=>m.rd==="Grup");
    const uIt=isUcl(s.cfg)?uclMySchedule(s).find(x=>x.w===w):null;
    const um=uIt?(myGm.find(m=>m.opp===uIt.opp)||null):myGm[w-1];
    if(um&&um.opp!=null&&T[um.opp]){
      const r1=RT(s,s.my),r2=RT(s,um.opp);
      allMatches.push({gi:myGi,t1:s.my,t2:um.opp,g1:+um.gf||0,g2:+um.ga||0,r1,r2,tot:(+um.gf||0)+(+um.ga||0),mine:true});
      const mySc=Array.isArray(um.gls)&&um.gls.length?um.gls.map(g=>g&&g.sc):Object.entries(um.sc||{}).flatMap(([n,c])=>Array.from({length:+c||0},()=>n));
      const cntMy=nob();mySc.forEach(n=>{if(n&&!isKK(n))cntMy[n]=(cntMy[n]||0)+1});
      Object.entries(cntMy).forEach(([n,c])=>{if(c>=3)hatTricks.push({n,ti:s.my,g:c,mine:true})});
      const cntOp=nob();(um.og||[]).forEach(o=>{if(o&&o.sc&&!isKK(o.sc))cntOp[o.sc]=(cntOp[o.sc]||0)+1});
      Object.entries(cntOp).forEach(([n,c])=>{if(c>=3)hatTricks.push({n,ti:um.opp,g:c,mine:false})});
    }
  }
  if(!allMatches.length)return null;
  let upset=null,upScore=0;
  allMatches.forEach(m=>{
    const gap=m.r1.g-m.r2.g;
    if(gap>=2&&m.g2>m.g1){
      const sc=gap+(m.g2-m.g1)*1.2;
      if(sc>upScore){upScore=sc;upset={m,dog:m.t2,fav:m.t1,gap,draw:false}}
    }else if(gap<=-2&&m.g1>m.g2){
      const sc=(-gap)+(m.g1-m.g2)*1.2;
      if(sc>upScore){upScore=sc;upset={m,dog:m.t1,fav:m.t2,gap:-gap,draw:false}}
    }else if(Math.abs(gap)>=5&&m.g1===m.g2){
      const sc=Math.abs(gap)*0.55;
      if(sc>upScore){upScore=sc;upset={m,dog:gap>0?m.t2:m.t1,fav:gap>0?m.t1:m.t2,gap:Math.abs(gap),draw:true}}
    }
  });
  const hiMatch=allMatches.slice().sort((a,b)=>b.tot-a.tot||Math.abs(b.g1-b.g2)-Math.abs(a.g1-a.g2))[0]||null;
  const topClash=lg?allMatches.slice().sort((a,b)=>(b.r1.g+b.r2.g)-(a.r1.g+a.r2.g)||b.tot-a.tot).slice(0,2):[];
  hatTricks.sort((a,b)=>b.g-a.g);
  return{w,lg,myGi,groupMatches,topClash,upset,hatTrick:hatTricks[0]||null,hiMatch,cnt:allMatches.length};
}

function resetUclR16Results(s){
  const ko=ensureSim(s).ko;
  if(!Array.isArray(ko["Son 16"])||!ko["Son 16"].length){
    const ub=buildUclBracket(s);
    if(ub)ko["Son 16"]=ub.r16;
    return;
  }
  ko["Son 16"].forEach(p=>{
    if(!p)return;
    p.g1=null;p.g2=null;p.et=0;p.pf=null;p.pa=null;p.w=null;
    p.leg1=null;p.leg2=null;p.s1=[];p.s2=[];p.a1=[];p.a2=[];
  });
}


/* ==========================================================================
   v27.0: Canlı Monte Carlo Olasılık Motoru & "Ya Kazanırsam?" (ΔP) Senaryosu
   - Tüm 4 formatı (36T İsviçre ŞL, Grup+Eleme, Puan Ligi, Direkt Eleme) destekler
   - Önbellekli + parçalı (setTimeout 0) çalışır; mobil arayüzü dondurmaz
   ========================================================================== */
const _mcCache=new Map(),_mcWiCache=new Map();
let _mcJobId=0,_mcWiJobId=0;

function mcStateKey(s){
  if(!s||!s.G||s.my==null)return "";
  const sim=ensureSim(s),mt=s.mt||[];
  const gSig=s.G.map(g=>Array.isArray(g)?g.join(","):"").join(";");
  const mSig=mt.map(m=>`${m.id}:${m.opp}:${m.rd}:${m.lg||0}:${m.gf}:${m.ga}:${m.pf??""}:${m.pa??""}`).join(",");
  let koSig="";
  Object.entries(sim.ko||{}).forEach(([rd,arr])=>{
    if(Array.isArray(arr)&&arr.length){
      koSig+=rd+":"+arr.map(p=>p?`${p.t1??""}-${p.t2??""}=${p.w??""}${Array.isArray(p.leg1)?`(${p.leg1[0]}:${p.leg1[1]})`:""}`:"").join(",")+";";
    }
  });
  return `${s.id}|${sim.m||0}|${sim.w||0}|${s.my}|${s.res?s.res.st:"-"}|${gSig}|${mSig}|${koSig}`;
}

function mcFastScore(ctx,t1,t2,seedAdv,highStakes,leg2Deficit){
  const p1=ctx.pwr[t1],p2=ctx.pwr[t2];
  if(!p1||!p2)return [1,1];
  return simScoreCore(p1,p2,ctx.frm[t1]||0,ctx.frm[t2]||0,ctx.mode,seedAdv,highStakes,leg2Deficit,ctx.lamMul)}

function mcSampleCond(ctx,t1,t2,want,seedAdv,highStakes,leg2Deficit){
  for(let k=0;k<8;k++){
    const [a,b]=mcFastScore(ctx,t1,t2,seedAdv,highStakes,leg2Deficit);
    if((want==="w"&&a>b)||(want==="d"&&a===b)||(want==="l"&&a<b))return [a,b];
  }
  return want==="w"?[2,1]:want==="l"?[1,2]:[1,1];
}

function mcFastKoWinner(ctx,t1,t2,sa,legs,highStakes,presetLeg1,presetLeg2){
  let g1=0,g2=0;
  if(legs===2){
    let l1a=0,l1b=0,l2a=0,l2b=0;
    if(Array.isArray(presetLeg1)&&presetLeg1.length>=2){l1a=+presetLeg1[0]||0;l1b=+presetLeg1[1]||0}
    else{[l1a,l1b]=mcFastScore(ctx,t1,t2,sa*0.4,highStakes,0)}
    if(Array.isArray(presetLeg2)&&presetLeg2.length>=2){l2a=+presetLeg2[0]||0;l2b=+presetLeg2[1]||0}
    else{[l2a,l2b]=mcFastScore(ctx,t1,t2,sa*0.4,highStakes,l1b-l1a)}
    g1=l1a+l2a;g2=l1b+l2b;
  }else{
    [g1,g2]=mcFastScore(ctx,t1,t2,sa,highStakes,0);
  }
  if(g1!==g2)return g1>g2?t1:t2;
  const pw1=ctx.pwrET[t1],pw2=ctx.pwrET[t2];
  if(pw1&&pw2){
    const [p1,p2]=simEtGoalProbs(pw1,pw2,sa,ctx.mode);
    if(Math.random()<p1)g1++;
    if(Math.random()<p2)g2++;
    if(g1!==g2)return g1>g2?t1:t2;
    const [r1,r2]=simPenRates(pw1,pw2,ctx.mode);
    let k1=0,k2=0;
    for(let k=0;k<5;k++){
      if(Math.random()<r1)k1++;
      if(k1>k2+(5-k)||k2>k1+(4-k))break;
      if(Math.random()<r2)k2++;
      if(k1>k2+(4-k)||k2>k1+(4-k))break;
    }
    if(k1!==k2)return k1>k2?t1:t2;
    const pWin1=r1/(r1+r2);
    return Math.random()<pWin1?t1:t2;
  }
  return Math.random()<0.5?t1:t2;
}

function mcBuildCtx(s){
  if(!s||!s.G||!s.G.length||s.my==null||!T[s.my])return null;
  const cfg=s.cfg,ucl=isUcl(cfg),lg=isLg(cfg),hasGrp=!!(cfg.gs||ucl||lg);
  const sim=ensureSim(s),totW=totWeeks(cfg),my=s.my;
  const RDs=lg?[]:rds(cfg).filter(r=>r!=="Grup");
  const out=getTourneyOutcome(s);
  if(s.res||(out&&out.done)){
    const isCh=s.res?s.res.st===7:(out&&out.ch===my);
    const isFin=s.res?s.res.st>=6:(out&&(out.ch===my||out.ru===my));
    const myRk=lg?((out&&out.myRk)||s.grk||(s.res&&s.res.grk)||null):null;
    const qOk=lg||isCh||isFin||(s.res?s.res.st>=1:!!s.gq);
    const top3Ok=s.res?s.res.st>=5:(myRk!=null&&myRk<=3);
    const topHalfOk=s.res?s.res.st>=4:(myRk!=null&&myRk<=Math.ceil(cfg.N/2));
    return{done:true,elim:!lg&&!isCh&&!qOk,ucl,lg,hasGrp,koOnly:!hasGrp,myRk,ch:isCh?100:0,fin:isFin?100:0,q:qOk?100:0,po:0,top3:top3Ok?100:0,topHalf:topHalfOk?100:0,nextRd:isCh?100:0,qLbl:ucl?"İlk 8":lg?"İlk 3":hasGrp?"Tur":"Tur"};
  }
  if(isUserEliminated(s)){
    return{done:false,elim:true,ucl,lg,hasGrp,koOnly:!hasGrp,ch:0,fin:0,q:0,po:0,top3:0,topHalf:0,nextRd:0,qLbl:ucl?"İlk 8":lg?"İlk 3":hasGrp?"Tur":"Tur"};
  }
  const pwr=nob(),pwrET=nob(),frm=nob(),tieV=nob();
  const teamSet=new Set((s.P||[]).concat(s.G.flat()));
  teamSet.forEach(ti=>{
    if(ti!=null&&T[ti]){
      pwr[ti]=simPowerOf(s,ti,false);
      pwrET[ti]=simPowerOf(s,ti,true);
      frm[ti]=simTeamForm(s,ti);
      tieV[ti]=V(RT(s,ti));
    }
  });
  const inGrp=hasGrp&&(sim.w||0)<totW;
  const baseTbl=[],remPairs=[];
  let myGi=-1;
  if(inGrp){
    const gl=cfg.gl||1;
    s.G.forEach((g,gi)=>{
      if(g.includes(my))myGi=gi;
      const tbl=nob();
      g.forEach(ti=>{tbl[ti]={ti,pts:0,gf:0,ga:0,w:0}});
      const addM=(t1,t2,g1,g2)=>{
        const r1=tbl[t1],r2=tbl[t2];
        if(r1){r1.gf+=g1;r1.ga+=g2;if(g1>g2){r1.w++;r1.pts+=3}else if(g1===g2)r1.pts+=1}
        if(r2){r2.gf+=g2;r2.ga+=g1;if(g2>g1){r2.w++;r2.pts+=3}else if(g1===g2)r2.pts+=1}
      };
      const userCnt=nob(),aiCnt=nob();
      if(g.includes(my)){
        (s.mt||[]).filter(m=>m.rd==="Grup"&&m.opp!=null&&g.includes(m.opp)).forEach(m=>{
          userCnt[m.opp]=(userCnt[m.opp]||0)+1;
          if(userCnt[m.opp]<=gl)addM(my,m.opp,+m.gf||0,+m.ga||0);
        });
      }
      const gSim=Array.isArray(sim.gm[gi])?sim.gm[gi]:[];
      for(let wi=0;wi<Math.min(sim.w||0,gSim.length);wi++){
        const wk=gSim[wi];
        if(Array.isArray(wk))wk.forEach(arr=>{
          if(Array.isArray(arr)&&arr.length>=4){
            const a=arr[0],b=arr[1];
            addM(a,b,+arr[2]||0,+arr[3]||0);
            const pk=a<b?a+"|"+b:b+"|"+a;
            aiCnt[pk]=(aiCnt[pk]||0)+1;
          }
        });
      }
      baseTbl[gi]=g.map(ti=>tbl[ti]);
      const rem=[];
      if(ucl&&s.ucl&&Array.isArray(s.ucl.fx)){
        const uSched=uclMySchedule(s);
        for(let w=1;w<=totW;w++){
          const uMe=uSched.find(x=>x.w===w);
          if(uMe&&!uclHasPlayedWeek(s,w))rem.push({t1:my,t2:uMe.opp,u:1,w});
          if(w>(sim.w||0)){
            const fxW=s.ucl.fx[w-1]||[];
            fxW.forEach(p=>{if(Array.isArray(p)&&p.length>=2&&p[0]!==my&&p[1]!==my)rem.push({t1:p[0],t2:p[1],u:0,w})});
          }
        }
      }else{
        for(let a=0;a<g.length;a++){
          for(let b=a+1;b<g.length;b++){
            const ta=g[a],tb=g[b];
            if(ta===my||tb===my){
              const opp=ta===my?tb:ta,dn=userCnt[opp]||0;
              for(let r=dn;r<gl;r++)rem.push({t1:my,t2:opp,u:1});
            }else{
              const pk=ta<tb?ta+"|"+tb:tb+"|"+ta,dn=aiCnt[pk]||0;
              for(let r=dn;r<gl;r++)rem.push({t1:ta,t2:tb,u:0});
            }
          }
        }
      }
      remPairs[gi]=rem;
    });
  }
  let koSnap=null,curKoRd="";
  if(!inGrp&&!lg&&RDs.length){
    koSnap=nob();
    const srcKo=sim.ko||nob();
    const hasExisting=RDs.some(rd=>Array.isArray(srcKo[rd])&&srcKo[rd].length);
    if(hasExisting){
      RDs.forEach(rd=>{
        const arr=srcKo[rd];
        if(Array.isArray(arr)&&arr.length){
          koSnap[rd]=arr.map(p=>({t1:p.t1,t2:p.t2,sa:p.sa||0,w:p.w!=null?p.w:null,leg1:Array.isArray(p.leg1)?[+p.leg1[0]||0,+p.leg1[1]||0]:null}));
        }
      });
    }else if(ucl){
      const ub=buildUclBracket(s);
      if(ub){
        koSnap["Play-Off"]=ub.po.map(p=>({t1:p.t1,t2:p.t2,sa:p.sa||0,w:null,leg1:null}));
        koSnap["Son 16"]=ub.r16.map(p=>({t1:p.t1,t2:p.t2,sa:p.sa||0,w:null,leg1:null}));
      }
    }else{
      const initP=buildInitialKoPairs(s);
      if(initP.length)koSnap[RDs[0]]=initP.map(p=>({t1:p.t1,t2:p.t2,sa:p.sa||0,w:null,leg1:null}));
    }
    // Sync any partial Leg 1 played by user in active KO round
    for(let rIdx=0;rIdx<RDs.length;rIdx++){
      const rd=RDs[rIdx],pairs=koSnap[rd];
      if(!Array.isArray(pairs))continue;
      const up=pairs.find(p=>p.w==null&&(p.t1===my||p.t2===my));
      if(up){
        curKoRd=rd;
        const needL=lgs(cfg,rd),opp=up.t1===my?up.t2:up.t1;
        if(needL===2&&!up.leg1&&opp!=null){
          const myMs=(s.mt||[]).filter(m=>m.rd===rd&&m.opp===opp).sort((a,b)=>(+a.lg||0)-(+b.lg||0)||(a.id||0)-(b.id||0));
          if(myMs.length===1){
            up.leg1=up.t1===my?[+myMs[0].gf||0,+myMs[0].ga||0]:[+myMs[0].ga||0,+myMs[0].gf||0];
          }
        }
        break;
      }
    }
    if(!curKoRd){
      for(let rIdx=RDs.length-1;rIdx>=0;rIdx--){
        const pairs=koSnap[RDs[rIdx]];
        if(Array.isArray(pairs)&&pairs.some(p=>p&&p.w===my)){
          if(rIdx+1<RDs.length)curKoRd=RDs[rIdx+1];
          break;
        }
      }
    }
  }
  const qLbl=ucl?"İlk 8":lg?"İlk 3":inGrp?"Gruptan Çıkma":"Turu Geçme";
  return{done:false,elim:false,cfg,ucl,lg,hasGrp,inGrp,my,myGi,mode:sim.m||0,lamMul:simCupLam(s),RDs,curKoRd,pwr,pwrET,frm,tieV,baseTbl,remPairs,koSnap,Gcnt:s.G.length,N:cfg.N,qMax:ucl?24:(cfg.q||2),qLbl};
}

function mcSimKo(ctx,koMap,forced){
  const RDs=ctx.RDs,my=ctx.my,cfg=ctx.cfg,ucl=ctx.ucl;
  let usedF=false,wonCur=0,reachedFin=0,wonCh=0;
  for(let rIdx=0;rIdx<RDs.length;rIdx++){
    const rd=RDs[rIdx],pairs=koMap[rd];
    if(!Array.isArray(pairs)||!pairs.length)break;
    const legs=lgs(cfg,rd),isFin=rIdx===RDs.length-1,hs=(rd===RN[4]||rd===RN[2]);
    let myAlive=false;
    for(let pi=0;pi<pairs.length;pi++){
      const p=pairs[pi];
      if(!p||p.t1==null||p.t2==null)continue;
      const isMine=p.t1===my||p.t2===my;
      if(isMine&&isFin)reachedFin=1;
      if(p.w==null){
        if(isMine&&forced&&forced.rd===rd&&!usedF){
          usedF=true;
          const isT1=p.t1===my;
          if(legs===1){
            p.w=forced.out==="w"?my:(isT1?p.t2:p.t1);
          }else if(p.leg1!=null){
            const want2=isT1?forced.out:(forced.out==="w"?"l":forced.out==="l"?"w":"d");
            const l2=mcSampleCond(ctx,p.t1,p.t2,want2,(p.sa||0)*0.4,hs,(+p.leg1[1]||0)-(+p.leg1[0]||0));
            p.w=mcFastKoWinner(ctx,p.t1,p.t2,p.sa||0,2,hs,p.leg1,l2);
          }else{
            const want1=isT1?forced.out:(forced.out==="w"?"l":forced.out==="l"?"w":"d");
            const l1=mcSampleCond(ctx,p.t1,p.t2,want1,(p.sa||0)*0.4,hs,0);
            p.w=mcFastKoWinner(ctx,p.t1,p.t2,p.sa||0,2,hs,l1,null);
          }
        }else{
          p.w=mcFastKoWinner(ctx,p.t1,p.t2,p.sa||0,legs,hs,p.leg1);
        }
      }
      if(isMine){
        if(p.w===my){
          myAlive=true;
          if(rd===ctx.curKoRd)wonCur=1;
          if(isFin)wonCh=1;
        }
      }
    }
    // Check if user is waiting in R16 directly (UCL top 8) during Play-Off
    if(ucl&&rd==="Play-Off"){
      const r16=koMap["Son 16"];
      if(Array.isArray(r16)&&r16.length===pairs.length){
        for(let i=0;i<pairs.length;i++){
          if(r16[i]&&r16[i].w==null)r16[i].t2=pairs[i].w;
          if(r16[i]&&r16[i].t1===my)myAlive=true;
        }
      }
      if(!myAlive)break;
      continue;
    }
    if(!myAlive)break;
    if(rIdx+1<RDs.length){
      const nextRd=RDs[rIdx+1];
      if(!Array.isArray(koMap[nextRd])||!koMap[nextRd].length){
        const np=[];
        for(let i=0;i<pairs.length;i+=2){
          if(pairs[i+1])np.push({t1:pairs[i].w,t2:pairs[i+1].w,sa:0,w:null,leg1:null});
        }
        koMap[nextRd]=np;
      }else{
        for(let i=0;i<pairs.length;i+=2){
          const np=koMap[nextRd][i/2];
          if(np&&pairs[i+1]&&np.w==null){np.t1=pairs[i].w;np.t2=pairs[i+1].w}
        }
      }
    }
  }
  return{nextRd:wonCur,fin:reachedFin,ch:wonCh};
}

function mcSimOne(ctx,forced){
  const my=ctx.my;
  if(ctx.inGrp){
    const gqs=nob(),ucl=ctx.ucl,lg=ctx.lg;
    let myRk=99,usedF=false;
    for(let gi=0;gi<ctx.Gcnt;gi++){
      const rows=ctx.baseTbl[gi].map(r=>({ti:r.ti,pts:r.pts,gf:r.gf,ga:r.ga,w:r.w}));
      const byTi=nob();
      rows.forEach(r=>{byTi[r.ti]=r});
      const rem=ctx.remPairs[gi];
      for(let j=0;j<rem.length;j++){
        const pr=rem[j];
        let g1=0,g2=0;
        if(forced&&forced.rd==="Grup"&&pr.u&&pr.t2===forced.opp&&!usedF){
          usedF=true;
          [g1,g2]=mcSampleCond(ctx,pr.t1,pr.t2,forced.out,0,false,0);
        }else{
          [g1,g2]=mcFastScore(ctx,pr.t1,pr.t2,0,false,0);
        }
        const r1=byTi[pr.t1],r2=byTi[pr.t2];
        if(r1){r1.gf+=g1;r1.ga+=g2;if(g1>g2){r1.w++;r1.pts+=3}else if(g1===g2)r1.pts+=1}
        if(r2){r2.gf+=g2;r2.ga+=g1;if(g2>g1){r2.w++;r2.pts+=3}else if(g1===g2)r2.pts+=1}
      }
      rows.sort((a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||(ucl?b.w-a.w:0)||(ctx.tieV[b.ti]-ctx.tieV[a.ti]));
      if(gi===ctx.myGi)myRk=rows.findIndex(r=>r.ti===my)+1;
      if(!lg)gqs[gi]=rows.slice(0,ctx.qMax).map(r=>r.ti);
    }
    if(lg){
      return{q:myRk<=3?1:0,po:0,top3:myRk<=3?1:0,topHalf:myRk<=Math.ceil(ctx.N/2)?1:0,fin:myRk<=2?1:0,ch:myRk===1?1:0,nextRd:0};
    }
    if(ucl){
      const q8=myRk<=8?1:0,po=(myRk>=9&&myRk<=24)?1:0;
      if(!q8&&!po)return{q:0,po:0,top3:0,topHalf:0,fin:0,ch:0,nextRd:0};
      const q=gqs[0];
      const coin=a=>Math.random()<0.5?[a[0],a[1]]:[a[1],a[0]];
      const [s1,s2]=coin([0,1]),[s3,s4]=coin([2,3]),[s5,s6]=coin([4,5]),[s7,s8]=coin([6,7]);
      const [p9,p10]=coin([8,9]),[p11,p12]=coin([10,11]),[p13,p14]=coin([12,13]),[p15,p16]=coin([14,15]);
      const [p17,p18]=coin([16,17]),[p19,p20]=coin([18,19]),[p21,p22]=coin([20,21]),[p23,p24]=coin([22,23]);
      const koMap=nob();
      koMap["Play-Off"]=[[p15,p17],[p9,p23],[p11,p21],[p13,p19],[p14,p20],[p12,p22],[p10,p24],[p16,p18]].map(([a,b])=>({t1:q[a],t2:q[b],sa:0.8,w:null,leg1:null}));
      koMap["Son 16"]=[s1,s7,s5,s3,s4,s6,s8,s2].map(sd=>({t1:q[sd],t2:null,sa:1.0,w:null,leg1:null}));
      const kr=mcSimKo(ctx,koMap,null);
      return{q:q8,po,top3:0,topHalf:0,fin:kr.fin,ch:kr.ch,nextRd:0};
    }
    // Standard Group + KO
    const adv=myRk<=ctx.qMax?1:0;
    if(!adv)return{q:0,po:0,top3:0,topHalf:0,fin:0,ch:0,nextRd:0};
    const fakeS={cfg:ctx.cfg,G:new Array(ctx.Gcnt),gqs};
    const initP=buildInitialKoPairs(fakeS);
    const koMap=nob();
    koMap[ctx.RDs[0]]=initP.map(p=>({t1:p.t1,t2:p.t2,sa:p.sa||0,w:null,leg1:null}));
    const kr=mcSimKo(ctx,koMap,null);
    return{q:1,po:0,top3:0,topHalf:0,fin:kr.fin,ch:kr.ch,nextRd:0};
  }
  // KO stage (Direct KO or post-group KO)
  if(!ctx.koSnap)return{q:0,po:0,top3:0,topHalf:0,fin:0,ch:0,nextRd:0};
  const koMap=nob();
  Object.keys(ctx.koSnap).forEach(rd=>{
    koMap[rd]=ctx.koSnap[rd].map(p=>({t1:p.t1,t2:p.t2,sa:p.sa,w:p.w,leg1:p.leg1?p.leg1.slice():null}));
  });
  const kr=mcSimKo(ctx,koMap,forced);
  return{q:kr.nextRd,po:0,top3:0,topHalf:0,fin:kr.fin,ch:kr.ch,nextRd:kr.nextRd};
}

function mcFinalize(ctx,acc){
  const n=Math.max(1,acc.n),pct=v=>Math.round(v/n*100);
  const q=pct(acc.q),po=pct(acc.po),ch=pct(acc.ch),fin=pct(acc.fin),top3=pct(acc.top3),topHalf=pct(acc.topHalf),nextRd=pct(acc.nextRd);
  const elimP=ctx.ucl?Math.max(0,100-q-po):(ctx.inGrp&&!ctx.lg?Math.max(0,100-q):0);
  return{done:false,elim:false,ucl:ctx.ucl,lg:ctx.lg,inGrp:ctx.inGrp,curKoRd:ctx.curKoRd,qLbl:ctx.qLbl,n:acc.n,q,po,elimP,fin,ch,top3,topHalf,nextRd};
}

function mcQuickSync(s,iters,cacheIt){
  const key=mcStateKey(s);
  if(key){
    const hit=_mcCache.get(key);
    if(hit)return hit.res;
  }
  const ctx=mcBuildCtx(s);
  if(!ctx)return null;
  if(ctx.done||ctx.elim){
    if(cacheIt&&key){
      if(_mcCache.size>24)_mcCache.clear();
      _mcCache.set(key,{res:ctx,full:true,running:false});
    }
    return ctx;
  }
  const N=iters||120,acc={n:0,q:0,po:0,top3:0,topHalf:0,fin:0,ch:0,nextRd:0};
  for(let i=0;i<N;i++){
    const r=mcSimOne(ctx,null);
    acc.n++;acc.q+=r.q;acc.po+=r.po;acc.top3+=r.top3;acc.topHalf+=r.topHalf;acc.fin+=r.fin;acc.ch+=r.ch;acc.nextRd+=r.nextRd;
  }
  const res=mcFinalize(ctx,acc);
  if(cacheIt&&key){
    if(_mcCache.size>24)_mcCache.clear();
    _mcCache.set(key,{res,acc,ctx,full:false,running:false});
  }
  return res;
}

function mcSaveSnap(s){
  if(!s||!s.G||s.my==null||s.res)return;
  const o=mcQuickSync(s,120,true);
  if(o&&!o.done&&!o.elim){
    s.pSnap={ch:o.ch,q:o.q,po:o.po,top3:o.top3,fin:o.fin,nextRd:o.nextRd,curKoRd:o.curKoRd||"",qLbl:o.qLbl};
  }
}

function mcGet(s){
  const key=mcStateKey(s);
  if(!key)return null;
  const targetN=400;
  let entry=_mcCache.get(key);
  if(entry&&(entry.full||entry.running))return entry.res;
  let ctx=null,acc=null;
  if(entry&&entry.ctx&&entry.acc){
    ctx=entry.ctx;acc=entry.acc;
  }else{
    ctx=mcBuildCtx(s);
    if(!ctx)return null;
    if(ctx.done||ctx.elim){
      if(_mcCache.size>24)_mcCache.clear();
      _mcCache.set(key,{res:ctx,full:true,running:false});
      return ctx;
    }
    acc={n:0,q:0,po:0,top3:0,topHalf:0,fin:0,ch:0,nextRd:0};
    const initN=80;
    for(let i=0;i<initN;i++){
      const r=mcSimOne(ctx,null);
      acc.n++;acc.q+=r.q;acc.po+=r.po;acc.top3+=r.top3;acc.topHalf+=r.topHalf;acc.fin+=r.fin;acc.ch+=r.ch;acc.nextRd+=r.nextRd;
    }
    entry={res:mcFinalize(ctx,acc),acc,ctx,full:false,running:false};
    if(_mcCache.size>24)_mcCache.clear();
    _mcCache.set(key,entry);
  }
  entry.running=true;
  const myJob=++_mcJobId;
  const step=()=>{
    if(myJob!==_mcJobId){entry.running=false;return}
    const chunk=Math.min(80,targetN-acc.n);
    for(let i=0;i<chunk;i++){
      const r=mcSimOne(ctx,null);
      acc.n++;acc.q+=r.q;acc.po+=r.po;acc.top3+=r.top3;acc.topHalf+=r.topHalf;acc.fin+=r.fin;acc.ch+=r.ch;acc.nextRd+=r.nextRd;
    }
    entry.res=mcFinalize(ctx,acc);
    if(acc.n<targetN){setTimeout(step,0)}
    else{
      entry.full=true;entry.running=false;delete entry.ctx;delete entry.acc;
      const box=document.getElementById("mc_live_box");
      if(box&&box.dataset.k===key&&typeof mcLiveInner==="function"){
        box.innerHTML=mcLiveInner(s,entry.res);
      }
    }
  };
  setTimeout(step,0);
  return entry.res;
}

function mcGetWhatIf(s,opp,rd,lg){
  if(!s||opp==null||!rd||s.res)return null;
  const baseKey=mcStateKey(s);
  if(!baseKey)return null;
  const wiKey=`${baseKey}|${opp}|${rd}|${lg||0}`;
  const targetN=220;
  let entry=_mcWiCache.get(wiKey);
  if(entry&&(entry.full||entry.running))return entry.res;
  let ctx=null,accs=null,outs=null,canDraw=false,isLeg2=false;
  const buildRes=()=>{
    const b=mcGet(s),outObj={base:b,canDraw,isLeg2,ucl:ctx.ucl,lg:ctx.lg,inGrp:ctx.inGrp,rd,qLbl:ctx.qLbl,n:accs.w.n};
    outs.forEach(o=>{outObj[o]=mcFinalize(ctx,accs[o])});
    return outObj;
  };
  if(entry&&entry.ctx&&entry.accs&&entry.outs){
    ctx=entry.ctx;accs=entry.accs;outs=entry.outs;canDraw=entry.canDraw;isLeg2=entry.isLeg2;
  }else{
    ctx=mcBuildCtx(s);
    if(!ctx||ctx.done||ctx.elim)return null;
    const isGrp=rd==="Grup";
    if(isGrp&&!ctx.inGrp)return null;
    if(!isGrp&&ctx.inGrp)return null;
    if(isGrp){
      const remG=ctx.myGi>=0?ctx.remPairs[ctx.myGi]:null;
      if(!Array.isArray(remG)||!remG.some(pr=>pr.u&&pr.t2===opp))return null;
    }
    canDraw=isGrp;isLeg2=false;
    if(!isGrp){
      const needL=lgs(s.cfg,rd);
      if(needL===1&&rd===RN[2])return null;
      const up=ctx.koSnap&&ctx.koSnap[rd]&&ctx.koSnap[rd].find(p=>p.w==null&&(p.t1===s.my||p.t2===s.my));
      if(!up||(up.t1!==opp&&up.t2!==opp))return null;
      canDraw=needL===2;
      isLeg2=needL===2&&!!up.leg1;
    }
    outs=canDraw?["w","d","l"]:["w","l"];
    accs=nob();
    outs.forEach(o=>{accs[o]={n:0,q:0,po:0,top3:0,topHalf:0,fin:0,ch:0,nextRd:0}});
    const initN=60;
    outs.forEach(o=>{
      const f={opp,rd,out:o};
      for(let i=0;i<initN;i++){
        const r=mcSimOne(ctx,f);
        const a=accs[o];a.n++;a.q+=r.q;a.po+=r.po;a.top3+=r.top3;a.topHalf+=r.topHalf;a.fin+=r.fin;a.ch+=r.ch;a.nextRd+=r.nextRd;
      }
    });
    entry={res:buildRes(),accs,ctx,outs,canDraw,isLeg2,full:false,running:false};
    if(_mcWiCache.size>24)_mcWiCache.clear();
    _mcWiCache.set(wiKey,entry);
  }
  entry.running=true;
  const myJob=++_mcWiJobId;
  const step=()=>{
    if(myJob!==_mcWiJobId){entry.running=false;return}
    const chunk=Math.min(80,targetN-accs.w.n);
    outs.forEach(o=>{
      const f={opp,rd,out:o},a=accs[o];
      for(let i=0;i<chunk;i++){
        const r=mcSimOne(ctx,f);
        a.n++;a.q+=r.q;a.po+=r.po;a.top3+=r.top3;a.topHalf+=r.topHalf;a.fin+=r.fin;a.ch+=r.ch;a.nextRd+=r.nextRd;
      }
    });
    entry.res=buildRes();
    if(accs.w.n<targetN){setTimeout(step,0)}
    else{
      entry.full=true;entry.running=false;delete entry.ctx;delete entry.accs;delete entry.outs;
      const box=document.getElementById("mc_wi_box");
      if(box&&box.dataset.k===wiKey&&typeof mcWhatIfInner==="function"){
        box.innerHTML=mcWhatIfInner(entry.res);
      }
    }
  };
  setTimeout(step,0);
  return entry.res;
}
