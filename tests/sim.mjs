/* FC 27 Grup Ligi · Simülasyon Kalibrasyon Testleri (v30.34): form sırası, ortak skor çekirdeği, uzatma ve golcü dağılımı */
import vm from "vm";
import path from "path";
import { fileURLToPath } from "url";
import { boot } from "./harness.mjs";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { ctx, errs } = boot(ROOT);
const ev = s => vm.runInContext(s, ctx);
let pass = 0, fail = 0;
const check = (name, ok, info) => { if (ok) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (info ? " → " + info : "")); } };
console.log("\nFC 27 Grup Ligi · Simülasyon Kalibrasyon Testleri\n");
check("Betikler hatasız yüklendi", errs.length === 0, errs.join(" | "));

/* Form: son 3 maç KRONOLOJİK olmalı (yapay zekâ maçları + kullanıcıyla oynanan maçlar karışık) */
const form1 = ev(`(function(){
  const s={cfg:{},my:0,mt:[{opp:5,rd:"Grup",gf:2,ga:0}],sim:{m:0,w:4,ko:{},gm:{0:[[[5,7,0,2]],[[5,8,3,0]],[[5,9,2,1]],[[5,10,1,0]]]}}};
  return simTeamForm(s,5)})()`);
check("Form: 1. haftada kullanıcıya yenilen takımın son 3 maçı 2-3-4. hafta (galibiyetler)", Math.abs(form1 - 1.2) < 1e-9, String(form1));
const form2 = ev(`(function(){
  const s={cfg:{},my:0,mt:[{opp:5,rd:"Grup",gf:1,ga:0},{opp:5,rd:"Final",gf:1,ga:0}],sim:{m:0,w:0,gm:{},ko:{"Final":[{t1:0,t2:5,w:0}]}}};
  return [simTeamForm(s,5),simTeamForm(s,0)]})()`);
check("Form: kullanıcının eleme maçı ağaçta + maç kaydında çift sayılmaz", Math.abs(form2[0] + 0.8) < 1e-9 && Math.abs(form2[1] - 0.8) < 1e-9, JSON.stringify(form2));

/* Ortak skor çekirdeği: Monte Carlo ile gerçek simülasyon aynı dağılımı üretir */
check("mcFastScore ayrı formül içermez (simScoreCore'u çağırır)", /simScoreCore/.test(ev("String(mcFastScore)")) && !/Math\.tanh/.test(ev("String(mcFastScore)")));
const same = ev(`(function(){
  const s={rl:{},cfg:{},my:null,sim:{m:0,w:0,gm:{},ko:{},sc:{},as:{},mom:{}}};
  const idx=T.map((t,i)=>i).sort((a,b)=>T[b].g-T[a].g),a=idx[5],b=idx[60];
  const c={pwr:{[a]:simPowerOf(s,a,false),[b]:simPowerOf(s,b,false)},frm:{},mode:0};
  const N=30000;let w1=0,w2=0,g1=0,g2=0;
  for(let k=0;k<N;k++){const x=simMatchScore(s,a,b,0),y=mcFastScore(c,a,b,0,false,0);if(x[0]>x[1])w1++;if(y[0]>y[1])w2++;g1+=x[0]+x[1];g2+=y[0]+y[1]}
  return [Math.abs(w1-w2)/N,Math.abs(g1-g2)/N]})()`);
check("Skor dağılımı: sim ≡ Monte Carlo (galibiyet farkı <%1,5, gol farkı <0,05)", same[0] < 0.015 && same[1] < 0.05, JSON.stringify(same));

/* Gol seviyesi: üst düzey kulüpler arası maç başına gol ~3,2–3,55 (gerçek ŞL lig aşaması: 2024-25 3,27 · 2025-26 3,47) */
const gpm = ev(`(function(){
  const s={rl:{},cfg:{},my:null,sim:{m:0,w:0,gm:{},ko:{},sc:{},as:{},mom:{}}};
  const pool=T.map((t,i)=>i).filter(i=>T[i].g>=77).slice(0,36);let G=0,D=0,N=30000;
  for(let k=0;k<N;k++){const a=pool[(Math.random()*pool.length)|0];let b=pool[(Math.random()*pool.length)|0];if(a===b){k--;continue}
    const r=simMatchScore(s,a,b,0);G+=r[0]+r[1];if(r[0]===r[1])D++}
  return [G/N,D/N]})()`);
check("Gol seviyesi: maç başına 3,2–3,55 gol", gpm[0] > 3.2 && gpm[0] < 3.55, gpm[0].toFixed(2));
check("Beraberlik oranı %17–25", gpm[1] > 0.17 && gpm[1] < 0.25, (gpm[1] * 100).toFixed(1) + "%");


/* Kupa bazlı gol seviyesi (v30.38): AL/KL şablonları ŞL'den az gollü; ŞL ve özel turnuvalar etkilenmez */
const cupG = id => ev(`(function(){
  const s={rl:{},cfg:{},cup:${JSON.stringify(id)},my:null,sim:{m:0,w:0,gm:{},ko:{},sc:{},as:{},mom:{}}};
  const pool=T.map((t,i)=>i).filter(i=>T[i].g>=75&&T[i].g<=78).slice(0,40);let G=0,N=20000;
  for(let k=0;k<N;k++){const a=pool[(Math.random()*pool.length)|0];let b=pool[(Math.random()*pool.length)|0];if(a===b){k--;continue}
    const r=simMatchScore(s,a,b,0);G+=r[0]+r[1]}
  return G/N})()`);
const gUel = cupG("uel"), gUecl = cupG("uecl"), gNone = cupG("");
check("Kupa çarpanı: Avrupa Ligi, çarpansız aynı havuzdan en az %15 daha az gollü", gUel < gNone * 0.85, gUel.toFixed(2) + " vs " + gNone.toFixed(2));
check("Kupa çarpanı: Konferans Ligi, Avrupa Ligi'nden daha az gollü", gUecl < gUel, gUecl.toFixed(2) + " vs " + gUel.toFixed(2));
check("Kupa çarpanı: şablon dışı turnuvalarda çarpan 1", ev("simCupLam({rl:{},cfg:{}})") === 1 && ev("simCupLam({rl:{},cfg:{},cup:\"ucl\"})") === 1);

/* Uzatma / penaltı */
const et = ev(`(function(){
  const s={rl:{},cfg:{},my:null,sim:{m:0,w:0,gm:{},ko:{},sc:{},as:{},mom:{}}};
  const idx=T.map((t,i)=>i).sort((a,b)=>T[b].g-T[a].g),a=idx[40],b=idx[41];
  let e=0,pk=0;for(let k=0;k<15000;k++){const p={t1:a,t2:b,sa:0};simOneKoTie(s,p,"Final");if(p.et){e++;if(p.pf!=null)pk++}}
  return pk/e})()`);
check("Uzatma: eşit takımlarda uzatmaların %48–60'ı penaltıya kalır", et > 0.48 && et < 0.60, (et * 100).toFixed(1) + "%");
const penOk = ev(`(function(){const p=simPenRates({gk:80,g:80,ageClutch:0},{gk:80,g:80,ageClutch:0},0);return p[0]===0.75&&p[1]===0.75})()`);
check("Penaltı: eşit takımlar %75 dönüştürür", penOk);

/* Golcü dağılımı */
const g = ev(`(function(){
  const idx=T.map((t,i)=>i).sort((a,b)=>T[b].g-T[a].g);let multi=0,ht=0,M=0;
  for(const ti of [idx[0],idx[30],idx[90]]){for(let k=0;k<12000;k++){M++;const n=poissonSample(1.3);if(n<2)continue;
    const c={};simGoalAssign(ti,n).forEach(i=>c[i]=(c[i]||0)+1);const mx=Math.max(...Object.values(c));if(mx>=2)multi++;if(mx>=3)ht++}}
  return [multi/M,ht/M]})()`);
check("Golcüler: duble ve üstü takım-maç başına %9–14", g[0] > 0.09 && g[0] < 0.14, (g[0] * 100).toFixed(1) + "%");
check("Golcüler: hat-trick takım-maç başına ≤ %1,6", g[1] > 0.006 && g[1] < 0.016, (g[1] * 100).toFixed(2) + "%");

console.log(`\nSonuç: ${pass} geçti, ${fail} başarısız.`);
process.exit(fail ? 1 : 0);
