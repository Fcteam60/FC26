/* AL/KL şablonu kalibrasyon ölçümü (v30.38): node tests/preset-kalibrasyon.mjs <uel|uecl> [sezon=200] — npm test'e dahil değildir */
import vm from "vm";
import path from "path";
import { fileURLToPath } from "url";
import { boot } from "./harness.mjs";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { ctx, errs } = boot(ROOT);
if (errs.length) { console.error(errs); process.exit(1); }
const id = process.argv[2] || "uel", N = +(process.argv[3] || 200);
const out = vm.runInContext(`(function(id,N){
  const pr=CUP_PRESETS.find(p=>p.id===id);
  const A={gm:0,gg:0,gd:0,nil:0,km:0,kg:0,p1:0,p4:0,p5:0,p8:0,topG:0,topA:0,dbl:0,tm:0,ht:0,tg:0,tgm:0};
  for(let it=0;it<N;it++){
    if(!store)store={seasons:[]};
    const s=mk(1,1);s.cfg=cp(pr.cfg);s.rl=Object.assign(cp(DEFR),cp(pr.rl));s.cup=id;
    s.P=chooseP(s);s.my=null;
    const d=genDraw(s,1500,1);s.G=d.G;ensureSim(s).m=0;
    for(let w=0;w<totWeeks(s.cfg);w++)simNextWeek(s);
    for(let k=0;k<8;k++){simKoStage(s,false);const f=s.sim.ko["Final"];if(f&&f[0]&&f[0].w!=null)break}
    s.G.forEach((g,gi)=>{const t=calcGroupTable(s,gi);A.p1+=t[0].pts;A.p4+=t[3].pts;A.p5+=t[4].pts;A.p8+=t[7].pts;
      A.tg+=g.reduce((a,ti)=>a+T[ti].g,0)/g.length;A.tgm++;});
    const sc={},as={};
    const addS=(ti,list,al)=>{const c={};(list||[]).forEach(ix=>{const k=ix+"|"+ti;c[k]=(c[k]||0)+1;sc[k]=(sc[k]||0)+1});
      A.tm++;const mx=Math.max(0,...Object.values(c));if(mx>=2)A.dbl++;if(mx>=3)A.ht++;
      (al||[]).forEach(ix=>{if(ix>=0){const k=ix+"|"+ti;as[k]=(as[k]||0)+1}})};
    Object.values(s.sim.gm).forEach(wl=>wl.forEach(wk=>wk.forEach(m=>{A.gm++;A.gg+=m[2]+m[3];if(m[2]===m[3]){A.gd++;if(!m[2])A.nil++}
      addS(m[0],m[4],m[6]);addS(m[1],m[5],m[7])})));
    Object.values(s.sim.ko).forEach(ps=>ps.forEach(p=>{if(!p||p.w==null)return;const two=Array.isArray(p.leg1);A.km+=two?2:1;A.kg+=p.g1+p.g2;
      const part=(arr,al,ti)=>{if(two){const n1=ti===p.t1?p.leg1[0]:p.leg1[1];addS(ti,arr.slice(0,n1),al.slice(0,n1));addS(ti,arr.slice(n1),al.slice(n1))}else addS(ti,arr,al)};
      part(p.s1||[],p.a1||[],p.t1);part(p.s2||[],p.a2||[],p.t2)}));
    const mo=o=>Math.max(0,...Object.values(o));A.topG+=mo(sc);A.topA+=mo(as);
  }
  const M=A.gm;
  return {teamsAvgGEN:A.tg/A.tgm,grpGpm:A.gg/M,grpDraw:A.gd/M*100,grpNil:A.nil/M*100,
    koGpm:A.km?A.kg/A.km:0,allGpm:(A.gg+A.kg)/(A.gm+A.km),
    p1:A.p1/(N*4),p4:A.p4/(N*4),p5:A.p5/(N*4),p8:A.p8/(N*4),
    topG:A.topG/N,topA:A.topA/N,dbl:A.dbl/A.tm*100,ht:A.ht/N}})("${id}",${N})`, ctx);
console.log(JSON.stringify(Object.fromEntries(Object.entries(out).map(([k, v]) => [k, +v.toFixed(2)]))));
