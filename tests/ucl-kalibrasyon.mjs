/* ŞL kalibrasyon ölçümü (v30.37): node tests/ucl-kalibrasyon.mjs [sezon=300] — npm test'e dahil değildir */
import vm from "vm";
import path from "path";
import { fileURLToPath } from "url";
import { boot } from "./harness.mjs";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { ctx, errs } = boot(ROOT);
if (errs.length) { console.error(errs); process.exit(1); }
const N = +(process.argv[2] || 300);
const out = vm.runInContext(`(function(N){
  const EU=["FRA","ENG","ESP","GER","ITA","TUR","POR","GRE","NED","BEL","CZE","SCO"];
  const A={matches:0,goals:0,draws:0,nil:0,s11:0,s20:0,
    p1:0,p8:0,p24:0,p36:0,maxGF:0,minGA:0,maxGA:0,noDraw:0,
    topG:0,topA:0,dbl:0,tm:0,ht:0,topGmax:0,topGgt16:0};
  for(let it=0;it<N;it++){
    const s=mk(1,1);
    s.cfg={N:36,gs:36,q:24,gl:1,kl:2,fl:1,ucl:1};
    s.rl=Object.assign(cp(DEFR),{rg:"eu",gmin:77,gmax:99,cap:10,gcap:0,pick:"top",dm:"pot"});
    const cnt={};const P=[];
    T.map((t,i)=>i).filter(i=>EU.includes(T[i].c)&&T[i].g>=77).sort((a,b)=>V(T[b])-V(T[a])).forEach(i=>{
      const c=T[i].c;cnt[c]=cnt[c]||0;if(cnt[c]>=10)return;cnt[c]++;if(P.length<36)P.push(i)});
    s.P=P;s.my=null;
    const d=genUclDraw(s);s.G=d.G;s.ucl={pots:d.pots,fx:d.rounds};
    ensureSim(s).m=0;
    for(let w=0;w<8;w++)simNextWeek(s);
    for(let k=0;k<8;k++){simKoStage(s,false);const f=s.sim.ko["Final"];if(f&&f[0]&&f[0].w!=null)break}
    // lig aşaması
    const tab=calcGroupTable(s,0);
    A.p1+=tab[0].pts;A.p8+=tab[7].pts;A.p24+=tab[23].pts;A.p36+=tab[35].pts;
    A.maxGF+=Math.max(...tab.map(r=>r.gf));A.minGA+=Math.min(...tab.map(r=>r.ga));A.maxGA+=Math.max(...tab.map(r=>r.ga));
    A.noDraw+=tab.filter(r=>r.d===0).length;
    const gm=s.sim.gm[0]||[];
    const tally={}; const sc={},as={};
    const addS=(ti,list,alist)=>{
      const c={};(list||[]).forEach(ix=>{const k=ix+"|"+ti;c[k]=(c[k]||0)+1;sc[k]=(sc[k]||0)+1});
      A.tm++;const mx=Math.max(0,...Object.values(c));if(mx>=2)A.dbl++;if(mx>=3)A.ht++;
      (alist||[]).forEach(ix=>{if(ix>=0){const k=ix+"|"+ti;as[k]=(as[k]||0)+1}});
    };
    gm.forEach(wk=>wk.forEach(m=>{
      const g1=m[2],g2=m[3];A.matches++;A.goals+=g1+g2;if(g1===g2){A.draws++;if(g1===0)A.nil++;if(g1===1)A.s11++}
      if((g1===2&&g2===0)||(g1===0&&g2===2))A.s20++;
      addS(m[0],m[4],m[6]);addS(m[1],m[5],m[7]);
    }));
    // eleme
    Object.values(s.sim.ko).forEach(pairs=>pairs.forEach(p=>{
      if(!p||p.w==null)return;
      const two=Array.isArray(p.leg1);
      const parts=(arr,aarr,ti)=>{
        if(two){
          const n1=ti===p.t1?p.leg1[0]:p.leg1[1];
          // leg2 uzatma golleri leg2'ye eklenmiş; leg1 sınırı n1
          addS(ti,arr.slice(0,n1),aarr.slice(0,n1));
          addS(ti,arr.slice(n1),aarr.slice(n1));
        }else addS(ti,arr,aarr);
      };
      parts(p.s1||[],p.a1||[],p.t1);parts(p.s2||[],p.a2||[],p.t2);
    }));
    const maxOf=o=>Math.max(0,...Object.values(o));
    const tg=maxOf(sc);A.topG+=tg;if(tg>A.topGmax)A.topGmax=tg;if(tg>16)A.topGgt16++;
    A.topA+=maxOf(as);
  }
  const L=A.matches;
  return {
    gpm:A.goals/L,draw:A.draws/L*100,nil:A.nil/L*100,s11:A.s11/L*100,s20:A.s20/L*100,
    p1:A.p1/N,p8:A.p8/N,p24:A.p24/N,p36:A.p36/N,
    maxGF:A.maxGF/N,minGA:A.minGA/N,maxGA:A.maxGA/N,noDraw:A.noDraw/N,
    topG:A.topG/N,topGmax:A.topGmax,topGgt16:A.topGgt16/N*100,topA:A.topA/N,
    dbl:A.dbl/A.tm*100,ht:A.ht/N
  }})(${N})`, ctx);
console.log(JSON.stringify(Object.fromEntries(Object.entries(out).map(([k, v]) => [k, +v.toFixed(2)])), null, 1));
