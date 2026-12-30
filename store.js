/* ---------- VERİ ---------- */
const today=()=>new Date().toLocaleDateString("tr-TR");
const esc=x=>String(x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const nextNo=()=>{const L=store.seasons.map(x=>{const m=/^Sezon (\d+)(?: \(d\))?$/.exec(x.name||"");return m?+m[1]:0});return Math.max(0,...L)+1};
const mk=(id,n,prev)=>({id,name:"Sezon "+n,date:today(),G:null,my:null,res:null,pl:[],mt:[],ts:nob(),cfg:prev?cp(prev.cfg):cp(DEFC),rl:prev?cp(prev.rl):cp(DEFR),P:null,lk:false,oy:prev&&prev.oy?cp(prev.oy):Object.assign(nob(),{d:"",h:"",c:""})});
/* Eski kurulumlarda ilk sezonun kimliği her cihazda 1'di: bu kimlikler tek başına ayırt edici değildir */
const sKey=s=>s.id+"|"+s.date+"|"+s.name;
/* Aynı sezon mu? Yeni sezonlarda id zaman damgasıdır, ad sonradan değişebilir; eski küçük id'lerde ad da gerekir */
const sameS=(a,b)=>a.id==b.id&&a.date==b.date&&(a.id>=1e9||a.name==b.name);
const isDel=(s,ids,keys)=>s.id<1e9?keys.has(sKey(s)):ids.has(s.id);
const freshStore=()=>{const s=mk(Date.now(),1);return{v:4,tn:TN,cur:s.id,nx:1,seasons:[s]}};
const okS=o=>o&&Array.isArray(o.seasons)&&o.seasons.length;
let DROP=[];
function remap(o){
  const tn=o.tn;
  if(!tn||(tn.length==T.length&&tn.every((n,i)=>n==TN[i])))return o;
  const m2=i=>{const nk=ALIAS[tn[i]]||tn[i];const j=IX[nk];return j===undefined?null:j};
  const m=i=>{const j=m2(i);if(j===null&&tn[i]!==undefined)DROP.push(tn[i]);return j};
  const rmMap=mp=>{
    if(!mp||typeof mp!=="object")return nob();
    const out=nob();
    Object.entries(mp).forEach(([k,v])=>{
      const sp=k.lastIndexOf("|");
      if(sp>0){const ti=m2(+k.slice(sp+1));if(ti!=null)out[k.slice(0,sp)+"|"+ti]=(out[k.slice(0,sp)+"|"+ti]||0)+(+v||0)}
    });
    return out};
  const rmS=s=>{
    if(s.G)s.G=s.G.map(g=>g.map(m).filter(x=>x!==null));
    if(s.ucl&&typeof s.ucl=="object"){if(Array.isArray(s.ucl.pots))s.ucl.pots=s.ucl.pots.map(pt=>Array.isArray(pt)?pt.map(m2).filter(x=>x!=null):[]);if(Array.isArray(s.ucl.fx))s.ucl.fx=s.ucl.fx.map(rnd=>Array.isArray(rnd)?rnd.map(pr=>{if(!Array.isArray(pr)||pr.length<2)return null;const a=m2(pr[0]),b=m2(pr[1]);return a!=null&&b!=null?[a,b]:null}).filter(Boolean):[])}
    if(s.gqs&&typeof s.gqs=="object")Object.keys(s.gqs).forEach(k=>{if(Array.isArray(s.gqs[k]))s.gqs[k]=s.gqs[k].map(m).filter(x=>x!==null)});
    if(s.sim&&typeof s.sim=="object"){
      if(s.sim.gm&&typeof s.sim.gm=="object")Object.keys(s.sim.gm).forEach(k=>{if(Array.isArray(s.sim.gm[k]))s.sim.gm[k]=s.sim.gm[k].map(wk=>Array.isArray(wk)?wk.map(a=>{if(!Array.isArray(a)||a.length<4)return null;const t1=m2(a[0]),t2=m2(a[1]);if(t1==null||t2==null)return null;if(a.length>=8)return [t1,t2,+a[2]||0,+a[3]||0,Array.isArray(a[4])?a[4]:[],Array.isArray(a[5])?a[5]:[],Array.isArray(a[6])?a[6]:[],Array.isArray(a[7])?a[7]:[]];return a.length>4?[t1,t2,+a[2]||0,+a[3]||0,Array.isArray(a[4])?a[4]:[],Array.isArray(a[5])?a[5]:[]]:[t1,t2,+a[2]||0,+a[3]||0]}).filter(Boolean):[])});
      if(s.sim.ko&&typeof s.sim.ko=="object")Object.keys(s.sim.ko).forEach(rd=>{if(Array.isArray(s.sim.ko[rd]))s.sim.ko[rd]=s.sim.ko[rd].map(p=>{if(!p||typeof p!="object")return null;const t1=p.t1!=null?m2(p.t1):null,t2=p.t2!=null?m2(p.t2):null,w=p.w!=null?m2(p.w):null;if((p.t1!=null&&t1==null)||(p.t2!=null&&t2==null))return null;if(t1==null&&t2==null)return null;return Object.assign({},p,{t1,t2,w})}).filter(Boolean)});
      if(s.sim.sc)s.sim.sc=rmMap(s.sim.sc);
      if(s.sim.as)s.sim.as=rmMap(s.sim.as);
      if(s.sim.mom)s.sim.mom=rmMap(s.sim.mom);
      rebuildSimScorers(s);
    }
    if(s.res&&typeof s.res=="object"){if(s.res.ch!=null)s.res.ch=m2(s.res.ch);if(s.res.ru!=null)s.res.ru=m2(s.res.ru);if(s.res.topG&&s.res.topG.ti!=null)s.res.topG.ti=m2(s.res.topG.ti);if(s.res.mvp&&s.res.mvp.ti!=null)s.res.mvp.ti=m2(s.res.mvp.ti);if(s.res.tots&&typeof s.res.tots=="object"){let okT=true;["F","M","D","K"].forEach(k=>{if(Array.isArray(s.res.tots[k])){s.res.tots[k]=s.res.tots[k].map(p=>{if(!p)return null;const ti=m2(p.ti);return ti!=null?Object.assign({},p,{ti}):null}).filter(Boolean)}else okT=false});if(!okT||s.res.tots.K.length!==1||s.res.tots.D.length<3||s.res.tots.M.length<3||s.res.tots.F.length<1||(s.res.tots.D.length+s.res.tots.M.length+s.res.tots.F.length)!==10)s.res.tots=null}}
    if(s.my!=null)s.my=m(s.my);
    if(s.xi&&s.xi.my!=null){const j=m2(s.xi.my);if(j===null)delete s.xi;else s.xi.my=j}
    if(s.P)s.P=s.P.map(m).filter(x=>x!==null);
    if(s.sn&&typeof s.sn=="object"){const nsn=nob();Object.entries(s.sn).forEach(([k,v])=>{const nk=ALIAS[k]||k;if(IX[nk]!==undefined)nsn[nk]=v});s.sn=nsn}
    (s.mt||[]).forEach(q=>{if(q&&q.opp!=null)q.opp=m2(q.opp)})};
  o.seasons.forEach(rmS);(o.trash||[]).forEach(t=>{if(t&&t.s)rmS(t.s)});
  return o}
/* v31.17: döngü sezonu adında "(d)" yok. Eski kayıtlar, çöp kutusu ve silinmiş sezon anahtarları (id|tarih|ad) birlikte çevrilir */
function dropLoopTag(o){
  const re=/^(Sezon \d+) \(d\)$/,fix=s=>{if(s&&typeof s.name=="string")s.name=s.name.replace(re,"$1")};
  o.seasons.forEach(fix);(o.trash||[]).forEach(t=>t&&fix(t.s));
  if(o.delK)o.delK=o.delK.map(k=>String(k).replace(/\|(Sezon \d+) \(d\)$/,"|$1"));
}
/* Biten sezonun kadrosu sezona yazılır (s.sq), sonraki transferler eski sezonu değiştirmez.
   Anahtar kulüp adıdır. Kendi takımın tam kadro, diğerlerinde yalnızca ilk 11 kaleci ve savunma. */
function stampSquad(s){
  if(!s)return;
  if(!s.res){delete s.sq;return}
  if(s.sq)return;
  const sq={};
  new Set([...(s.G||[]).flat(),s.my,s.res.ch,s.res.ru]).forEach(ti=>{
    if(ti==null||!T[ti])return;
    const L=squadOf(ti).filter(p=>ti===s.my||(p.t==="S"&&(p.g==="K"||p.g==="D")));
    if(L.length)sq[T[ti].n]=L.map(p=>[p.n,p.p,p.o,p.a,p.j,p.t].join(",")).join(";");
  });
  s.sq=sq;
}
function seasonSquad(s,ti){
  const t=T[ti],sq=s&&s.res&&s.sq;
  const k=t&&sq&&(sq[t.n]!=null?t.n:Object.keys(sq).find(n=>ALIAS[n]===t.n));
  if(!k)return squadOf(ti);
  return sq[k].split(";").map(x=>{const q=x.split(",");return{n:q[0],p:q[1],o:+q[2],a:+q[3],j:+q[4],t:q[5],g:SQP[q[1]]||"M"}});
}
function mig(o){
  DROP=[];
  if(!(o.v>=4)){
    const RK=[0,3,4,5,6,7];
    o.tn=OLDN.map(n=>ALIAS[n]||n);
    o.seasons.forEach(s=>{
      if(s.res)s.res.st=RK[s.res.st]!=null?RK[s.res.st]:0;
      s.cfg={N:64,gs:8,q:2,gl:1,kl:1,fl:1};s.rl=cp(DEFR);
      s.P=(s.G||[]).flat();s.lk=s.P.length>0;if(!s.lk)s.P=null});
    o.v=4}
  remap(o);dropLoopTag(o);o.seasons.forEach(stampSquad);o.tn=TN;return o}
let st={tab:0,dr:null,k:0,isGenerating:false},store=freshStore(),loadWarn="";
const K5=["w","d","l","gf","ga"];
const mres=m=>m.gf>m.ga?"w":m.gf<m.ga?"l":(m.pf!=null&&m.pa!=null&&m.pf!==m.pa?(m.pf>m.pa?"w":"l"):"d");
const mscTxt=m=>`${m.gf}–${m.ga}${m.pf!=null&&m.pa!=null?` (P ${m.pf}–${m.pa})`:m.et?" (UZ)":""}`;
function ixOf(n){if(IX[n]!==undefined)return IX[n];const a=ALIAS[n];return a!==undefined&&IX[a]!==undefined?IX[a]:undefined}
function msum(s){const r=Object.assign(nob(),{w:0,d:0,l:0,gf:0,ga:0});(s.mt||[]).forEach(m=>{const a=+m.gf||0,b=+m.ga||0;r[mres(m)]++;r.gf+=a;r.ga+=b});return r}
function reTs(s){const m=msum(s),b=s.tb||nob();s.ts=s.ts||nob();K5.forEach(k=>{s.ts[k]=Math.max(0,(+b[k]||0)+m[k])})}
function baseOf(s){const m=msum(s),b=nob();K5.forEach(k=>{const d=(+(s.ts||{})[k]||0)-m[k];if(d)b[k]=d});return b}
const isKK=n=>{const k=nz(n);return k==="kk"||k==="kendi kalesine"};
function plMsum(s){
  const M=nob();
  const ensure=(n)=>{if(isKK(n))return null;const k=nz(n);if(!k)return null;return M[k]=M[k]||{n:String(n).trim(),g:0,a:0,m:0,mom:0}};
  (s.mt||[]).forEach(m=>{
    const seen=new Set();
    Object.entries(m.sc||{}).forEach(([n,g])=>{if(+g>0){const o=ensure(n);if(o){o.g+=+g;seen.add(nz(n))}}});
    Object.entries(m.as||{}).forEach(([n,a])=>{if(+a>0){const o=ensure(n);if(o){o.a+=+a;seen.add(nz(n))}}});
    if(m.mom){const o=ensure(m.mom);if(o){o.mom+=1;seen.add(nz(m.mom))}}
    seen.forEach(k=>{if(M[k])M[k].m+=1});
  });
  return M}
function rePl(s){
  s.pl=(s.pl||[]).filter(p=>p&&!isKK(p.n));
  const M=plMsum(s);
  const byK=new Map();
  s.pl.forEach(p=>{
    const k=nz(p.n);if(!k)return;
    if(!byK.has(k))byK.set(k,p);
  });
  Object.entries(M).forEach(([k,mv])=>{
    if(!byK.has(k)){
      const f=sqFindAny(mv.n);
      const np={n:f?f.p.n:mv.n,g:0,a:0,m:0,mom:0,k:0,b:Object.assign(nob(),{g:0,a:0,m:0,mom:0,k:0})};
      s.pl.push(np);byK.set(k,np);
    }
  });
  s.pl.forEach(p=>{
    const k=nz(p.n),mv=M[k]||{g:0,a:0,m:0,mom:0};
    if(!p.b||typeof p.b!="object"){
      p.b=Object.assign(nob(),{
        g:Math.max(0,(p.g||0)-mv.g),
        a:Math.max(0,(p.a||0)-mv.a),
        m:Math.max(0,(p.m||0)-mv.m),
        mom:Math.max(0,(p.mom||0)-mv.mom),
        k:p.k||0
      });
    }else{
      p.b=toNob(p.b);
    }
    ["g","a","m","mom","k"].forEach(f=>{
      const base=mv[f]||0,man=+p.b[f]||0;
      p[f]=Math.max(0,base+man);
    });
    if((p.g>0||p.a>0)&&p.m==0)p.m=1;
  });
}
function snapOf(s){const q=nob();(s.P||[]).forEach(i=>{const t=T[i];if(t)q[t.n]=[t.g,t.a,t.o,t.d]});return q}
function hasSn(s){return !!s&&!!s.sn&&typeof s.sn=="object"&&Object.keys(s.sn).length>0}
function withSn(s,fn){
  if(!hasSn(s))return fn();
  const bak=[];
  T.forEach(t=>{const q=s.sn[t.n];if(Array.isArray(q)&&q.length==4&&q.every(Number.isFinite)){bak.push([t,t.g,t.a,t.o,t.d]);t.g=q[0];t.a=q[1];t.o=q[2];t.d=q[3]}});
  try{return fn()}finally{bak.forEach(([t,g,a,o,d])=>{t.g=g;t.a=a;t.o=o;t.d=d})}}
const RT=(s,i)=>{const t=T[i],q=hasSn(s)&&s.sn[t.n];return Array.isArray(q)&&q.length==4?{n:t.n,c:t.c,g:q[0],a:q[1],o:q[2],d:q[3]}:t};
const toNob=o=>{const n=nob();if(o&&typeof o=="object"&&!Array.isArray(o))Object.entries(o).forEach(([k,v])=>{if(k!=="__proto__"&&k!=="constructor"&&k!=="prototype")n[k]=v});return n};
/* Kayıttaki boş (null) sezon ve maçları ayıklar; ayıklanan sayısını döner */
function dropEmpty(o){
  const isO=x=>!!x&&typeof x=="object";let n=0;
  const keep=a=>{const r=a.filter(isO);n+=a.length-r.length;return r};
  o.seasons=keep(o.seasons);o.seasons.forEach(s=>{if(Array.isArray(s.mt))s.mt=keep(s.mt)});
  return n}
const norm=()=>(dropEmpty(store),store.seasons).forEach(s=>{
  s.pl=s.pl||[];s.mt=s.mt||[];s.delM=Array.isArray(s.delM)?s.delM:[];s.ts=toNob(s.ts);s.oy=Object.assign(nob(),{d:"",h:"",c:""},s.oy&&typeof s.oy=="object"?toNob(s.oy):{});
  s.cfg=Object.assign(cp(DEFC),s.cfg||{});fixC(s.cfg);
  s.rl=Object.assign(cp(DEFR),s.rl||{});s.rl.xc=s.rl.xc||[];["cap","gcap","gmin","gmax","amin","mmin","dmin"].forEach(k=>{s.rl[k]=+s.rl[k]||0});
  if(s.G===undefined)s.G=null;
  if(s.G&&!s.fxMix&&(s.cfg.gs||isLg(s.cfg))&&(!s.sim||!s.sim.w)&&!(s.mt||[]).some(m=>m.rd==="Grup")){s.G=mixG(s,s.G);s.fxMix=1}
  s.gqs=(s.gqs&&typeof s.gqs=="object")?toNob(s.gqs):nob();ensureSim(s);if(!Object.keys(s.sim.sc||{}).length)rebuildSimScorers(s);
  s.P=s.P||null;s.lk=!!s.lk&&!!s.P;
  (s.mt||[]).forEach(m=>{const j=ixOf(m.on);if(j!==undefined){m.opp=j;m.on=T[j].n}else if(m.opp!=null&&T[m.opp]){m.on=T[m.opp].n}m.sc=toNob(m.sc);m.as=toNob(m.as);if(m.stats===undefined||typeof m.stats!="object")m.stats=null});
  if(s.sn!=null&&typeof s.sn!="object")s.sn=null;
  if(s.sn){s.sn=toNob(s.sn);Object.entries(s.sn).forEach(([k,v])=>{if(!(Array.isArray(v)&&v.length===4&&v.every(Number.isFinite)))delete s.sn[k]})}
  if(s.lk&&s.P&&!hasSn(s))s.sn=snapOf(s);
  if(s.tb==null||typeof s.tb!="object")s.tb=baseOf(s);else s.tb=toNob(s.tb);
  reTs(s);rePl(s)});if(store.achd)store.achd=toNob(store.achd);
norm();
const cur=()=>store.seasons.find(s=>s.id==store.cur)||store.seasons[0];
const defMst=()=>({myPos:"",oppPos:"",myShots:"",oppShots:"",mySot:"",oppSot:"",myPass:"",oppPass:"",myXg:"",oppXg:""});
const sync=()=>{st.ti=null;st.tiv="xi";st.pi=null;st.tpi=null;st.uvpi=null;st.totsv=null;st.guide=false;st.dr=null;st.k=0;st.mg=0;st.mo=0;st.mu=0;st.mp=0;st.mpf=0;st.mpa=0;st.mgls=[];st.msc=nob();st.mas=nob();st.mmom="";st.mop=null;st.mlg=null;st.qs=false;st.trm=null;st.glsel=null;st.scdot=null;st.fxw=0;st.fxv=null;st.bkv=null;st.med=null;st.mall=false;st.sall=false;st.sfq="";st.madv=false;st.mst=defMst();st.mexp=nob();st.fined=false;if(!st.stab)st.stab="m"};
function refreshQuota(reRender){
  if(typeof estimateStorage!=="function")return Promise.resolve(null);
  return estimateStorage().then(est=>{
    if(est){st.qest=est;if(reRender&&st.tab==6)render()}
    return est;
  }).catch(()=>null);
}
if(typeof setSaveStatusCallback==="function"){
  setSaveStatusCallback(ok=>{const prev=!!st.sf;st.sf=!ok;refreshQuota(false);if(prev!==st.sf)render()});
}
let lastSavedRaw="";
const save=(immediate)=>{
  if(st.readFail)return Promise.resolve(false); // okuma hatasında mevcut kaydı boş veriyle ezme (v18.3)
  if(st.staleTab){ntfReload("Başka bir sekmede değişiklik yapıldı, veri kaybı yaşamamak için sayfayı yenileyin.");return Promise.resolve(false)}
  store.seasons.forEach(stampSquad);achScan(true);store.v=4;store.tn=TN;
  const raw=lastSavedRaw=JSON.stringify(store);
  safeCall(()=>{if(store.theme!==undefined)localStorage.setItem("fc26lig4_theme",store.theme);if(store.pal!==undefined)localStorage.setItem("fc26lig4_pal",store.pal||"");if(store.motion!==undefined)localStorage.setItem("fc26lig4_motion",String(store.motion))})
  if(typeof duelInvalidateSummary==="function")duelInvalidateSummary();
  if(typeof duelSchedulePush==="function")duelSchedulePush();
  if(typeof queueSave==="function")return queueSave(raw,!!immediate);
  return kv.set("fc26lig4",raw).then(ok=>{const prev=!!st.sf;st.sf=!ok;if(prev!==st.sf)render();return ok})};
const nm=i=>(cur().my===i?"★ ":"")+esc(T[i].n);
const rlb=(r,c,grk)=>{const rk=r.grk||grk;let t=c?stTxt(c,r.st):SN[r.st];if(r.st===0&&c&&!isLg(c)&&rk)t=isUcl(c)?`Lig aşamasında ${rk}. oldun ve elendin`:`Grupta ${rk}. oldun ve elendin`;return t+(r.pts!=null?" · "+r.pts+" puan":"")};
const ask=(m,fn)=>{st.ask={m,fn}};
const sum=(a,f)=>a.reduce((s,p)=>s+p[f],0);
const DIFF=[["Kısıtlama yok (tüm takımlar)",0],["Güçlüleri çıkar",.15],["Orta güç",.4],["Zayıf takımlar",.6]];
const dcut=(s,d)=>Math.min(s.P.length-1,Math.round(s.P.length*(DIFF[d]?DIFF[d][1]:0)));
const cd=(t,b)=>`<div class="card pglass"><h3>${t}</h3>${b}</div>`;
const tsT=k=>store.seasons.reduce((a,x)=>a+(x.ts[k]||0),0);
function deadGrpIdx(s){
  if(!s||!s.G||!s.cfg||!s.cfg.gs||isLg(s.cfg)||s.G.length<2)return -1;
  if(s.G.some(g=>!g||!g.length))return -1;
  const gAvg=g=>g.reduce((a,i)=>a+RT(s,i).g,0)/g.length;
  const vAvg=g=>g.reduce((a,i)=>a+V(RT(s,i)),0)/g.length;
  return s.G.map((g,i)=>[gAvg(g),vAvg(g),i]).sort((a,b)=>b[0]-a[0]||b[1]-a[1]||a[2]-b[2])[0][2]}
function gInfo(s){
  if(!s.G)return "";
  if(isUcl(s.cfg)&&s.ucl&&Array.isArray(s.ucl.fx)&&s.my!=null){
    const sc=uclMySchedule(s);if(!sc.length)return "";
    const myAvg=sc.reduce((a,x)=>a+RT(s,x.opp).g,0)/sc.length;
    const all36=(s.G[0]||[]).map(ti=>{
      const ops=[];
      s.ucl.fx.forEach(rnd=>{if(Array.isArray(rnd))rnd.forEach(p=>{if(p[0]===ti)ops.push(p[1]);else if(p[1]===ti)ops.push(p[0])})});
      const av=ops.length?ops.reduce((a,o)=>a+RT(s,o).g,0)/ops.length:0;
      return[av,ti];
    }).sort((a,b)=>b[0]-a[0]);
    const rk=all36.findIndex(x=>x[1]===s.my)+1;
    return `${lmW(s.cfg)} rakip ort. ${fx(myAvg)} · Fikstür zorluğu ${rk}/${all36.length}`;
  }
  const gi=s.G.findIndex(g=>g.includes(s.my));if(gi<0)return "";
  const rv=s.G[gi].filter(i=>i!==s.my);if(!rv.length)return "";
  const gAvg=g=>g.reduce((a,i)=>a+RT(s,i).g,0)/g.length;
  const vAvg=g=>g.reduce((a,i)=>a+V(RT(s,i)),0)/g.length;
  if(isLg(s.cfg)||s.G.length<=1)return "Rakip ortalaması "+fx(rv.reduce((a,i)=>a+RT(s,i).g,0)/rv.length);
  const r=s.G.map((g,i)=>[gAvg(g),vAvg(g),i]).sort((a,b)=>b[0]-a[0]||b[1]-a[1]||a[2]-b[2]).findIndex(x=>x[2]==gi)+1;
  return "Rakip ortalaması "+fx(rv.reduce((a,i)=>a+RT(s,i).g,0)/rv.length)+" · "+(s.cfg.gs?"Grup":"Eşleşme")+" gücü "+r+"/"+s.G.length+(deadGrpIdx(s)===gi?" · ☠ Ölüm grubu":"")}
function tsCard(list){const S=list||store.seasons,tK=k=>S.reduce((a,x)=>a+((x.ts||{})[k]||0),0),w=tK("w"),d=tK("d"),l=tK("l"),n=w+d+l;if(!n)return "";
  const gf=tK("gf"),ga=tK("ga"),gd=gf-ga,wr=Math.round(w/n*100);
  const gdStr=(gd>0?"+":gd<0?"−":"")+Math.abs(gd);
  return psetCard("shield","emr","Takım Toplamları","Tüm maçların kümülatif özeti",`${n} maç`,
    `${sbar({w,d,l})}`+
    `<div class="psgbm" style="margin:9px 0">`+
      `<div class="psg w"><b>${w}</b><span>Galibiyet</span></div>`+
      `<div class="psg d"><b>${d}</b><span>Beraberlik</span></div>`+
      `<div class="psg l"><b>${l}</b><span>Mağlubiyet</span></div>`+
    `</div>`+
    `<div class="pset-kpi" style="margin:0">`+
      `<div class="pk2 emr"><b>%${wr}</b><span>Galibiyet</span></div>`+
      `<div class="pk2 sky"><b>${gf}/${ga}</b><span>Gol (${gdStr})</span></div>`+
      `<div class="pk2 sky"><b>${fx(gf/n)}</b><span>Gol / Maç</span></div>`+
    `</div>`
  )}
function weak(x){if(x.my==null||!x.P||x.P.length<4)return false;return withSn(x,()=>{const p=x.P.slice().sort((a,b)=>V(T[b])-V(T[a]));return p.indexOf(x.my)>=Math.floor(p.length*.6)})}
function achList(raw){const out=achRaw();return raw?out:out.map(a=>a.done?a:(Array.isArray(store.ach)&&store.ach.includes(a.id)?Object.assign({},a,{done:true}):a))}
function achRaw(){
  const S=store.seasons,f=S.filter(x=>x.res),M=[];
  S.forEach(x=>(x.mt||[]).forEach(m=>M.push(m)));
  const top=k=>Math.max(0,...S.map(x=>Math.max(0,...(x.pl||[]).map(p=>p[k]||0))));
  const champ=f.filter(x=>x.res.st==7).length;
  const cupCh=f.filter(x=>!isLg(x.cfg)&&x.res.st==7).length;
  const lgCh=f.filter(x=>isLg(x.cfg)&&x.res.st==7).length;
  const pkWins=M.filter(m=>m.pf!=null&&m.pa!=null&&m.pf>m.pa).length;
  const clCnt=clutchStats(S).reduce((a,o)=>a+o.ga,0);
  let run=0,streak=0;M.forEach(m=>{if(mres(m)=="w"){run++;streak=Math.max(streak,run)}else run=0});
  const B=(id,ic,name,desc,cur,goal)=>({id,ic,name,desc,cur:Math.min(cur,goal),goal,done:cur>=goal}),Y=(id,ic,name,desc,ok)=>B(id,ic,name,desc,ok?1:0,1);
  return [
    ...vzBadges(f,M),
    ...loopBadges(S),
    Y("c1","🏆","İlk Zafer","Kariyerindeki ilk turnuva veya lig şampiyonluğunu kazan.",champ>=1),
    Y("c_cup","🏆","Kupa Beyi","Eleme usulü bir kupa turnuvasında şampiyonluğa ulaş.",cupCh>=1),
    Y("c_lg","🥇","Lig Maratoncusu","Puan usulü bir lig sezonunu 1. sırada tamamla.",lgCh>=1),
    B("c3","👑","Hanedanlık (3 Kupa)","Kariyerinde toplam 3 kez şampiyonluk kupası kaldır.",champ,3),
    Y("gr","🎟️","Grup Lideri / Çıkışı","Gruplu bir turnuvada grup aşamasını geçip eleme turuna yüksel.",f.some(x=>!isLg(x.cfg)&&x.cfg.gs&&x.res.st>=1)),
    Y("fn","🥈","Final Sahnesi","Bir kupa turnuvasında adını finale yazdır.",f.some(x=>!isLg(x.cfg)&&x.res.st>=6)),
    Y("f2","🔥","Final Abonesi","Üst üste 2 sezonda final oyna veya ilk 2’de bitir.",S.some((x,i)=>i&&x.res&&S[i-1].res&&x.res.st>=6&&S[i-1].res.st>=6)),
    Y("wk","🦁","Peri Masalı (Underdog)","Turnuvanın güç olarak son dilimindeki zayıf bir takımla şampiyon ol.",f.some(x=>x.res.st==7&&weak(x))),
    Y("un","🛡️","Namağlup Zafer","En az 3 maç oynanan bir sezonu hiç yenilgi almadan tamamla.",S.some(x=>{const t=x.ts||{};return !!x.res&&(t.w||0)+(t.d||0)+(t.l||0)>=3&&!t.l})),
    B("st5","⚡","5’te 5 Galibiyet Serisi","Arka arkaya 5 maç kazanarak durdurulamaz bir seri yakala.",streak,5),
    B("cs5","🧤","Demir Perde (5 Temiz Kasa)","Toplam 5 maçı kalende hiç gol görmeden tamamla.",M.filter(m=>m.ga==0).length,5),
    Y("ht","⚽","Hat-Trick Kahramanı","Bir maçta aynı oyuncunla en az 3 gol at.",M.some(m=>Object.entries(m.sc||{}).some(([k,g])=>!isKK(k)&&g>=3))),
    Y("bg","💥","Tarihi Fark (4+ Gol)","Bir maçı en az 4 gol farkla kazan.",M.some(m=>m.gf-m.ga>=4)),
    B("pk2","🎯","Penaltı Ustası","Seri penaltı atışlarına giden 2 eleme maçını kazan.",pkWins,2),
    B("cl10","🌟","Büyük Maç Oyuncusu","Eleme ve final turlarında oyuncularınla toplam 10 gol/asist katkısına ulaş.",clCnt,10),
    B("g20","👟","Altın Ayakkabı (20+ Gol)","Tek bir sezonda bir oyuncunla 20 veya daha fazla gol at.",top("g"),20),
    B("a15","🎩","Asist Kralı (15+ Asist)","Tek bir sezonda bir oyuncunla 15 veya daha fazla asist yap.",top("a"),15),
    B("w10","📈","10 Galibiyet Barajı","Kariyerinde toplam 10 maç galibiyetine ulaş.",tsT("w"),10),
    B("gf50","🚀","50 Gol Barajı","Kariyerinde rakip filelere toplam 50 gol gönder.",tsT("gf"),50),
    B("s5","🎖️","Tecrübeli Menajer (5 Sezon)","Kariyerinde 5 sezonu tamamla.",f.length,5)
  ]}
function achScan(noWrite){try{
  const R=achList(true),now=R.filter(a=>a.done).map(a=>a.id);
  let prev=Array.isArray(store.ach)?store.ach.slice():null;
  if(prev&&store.achv!==2)prev=prev.filter(id=>now.includes(id));
  const all=prev?prev.concat(now.filter(id=>!prev.includes(id))):now.slice(),nw=prev?R.filter(a=>a.done&&!prev.includes(a.id)):[];
  if(nw.length){st.nb=(st.nb||[]).concat(nw.map(a=>a.name));const d=store.achd=toNob(store.achd);nw.forEach(a=>{d[a.id]=today()})}
  if(store.achv!==2||nw.length||JSON.stringify(all)!=JSON.stringify(store.ach)){store.ach=all;store.achv=2;if(!noWrite){if(typeof queueSave==="function")queueSave(JSON.stringify(store),false);else kv.set("fc26lig4",JSON.stringify(store))}}
}catch(e){elog("ach",e&&e.message)}}
function achCard(){
  const A=achList(),so=A.slice().sort((x,y)=>(y.done-x.done)||(y.cur/y.goal-x.cur/x.goal));
  const doneN=A.filter(a=>a.done).length,progN=A.filter(a=>!a.done&&a.cur>0).length,lockN=A.length-doneN-progN;
  const totPct=A.length?Math.round(doneN/A.length*100):0;
  const hd=`<div class="ach-hd">`+
    `<div class="ach-ht"><span>Genel Tamamlanma</span><b>${doneN}/${A.length} <em>(%${totPct})</em></b></div>`+
    `<div class="ach-hbar" role="progressbar" aria-label="Rozet tamamlanma oranı" aria-valuemin="0" aria-valuemax="${A.length}" aria-valuenow="${doneN}"><i style="width:${Math.max(doneN?5:0,totPct)}%"></i></div>`+
    `<div class="ach-pills"><span class="ap ok"><b>${doneN}</b> Kazanıldı</span><span class="ap pr"><b>${progN}</b> İlerliyor</span><span class="ap lk"><b>${lockN}</b> Kilitli</span></div>`+
    `</div>`;
  const cards=so.map(a=>{
    const pct=a.goal>0?Math.min(100,Math.round(a.cur/a.goal*100)):0;
    const state=a.done?"un":a.cur>0?"prog":"lk";
    const dt=(store.achd||{})[a.id];
    const badgeR=a.done
      ? `<span class="ach-st ok">✓ Kazanıldı${dt?` · ${esc(dt)}`:""}</span>`
      : (a.goal>1?`<span class="ach-st ${a.cur>0?"pr":"lk"}">${a.cur}/${a.goal} <em>%${pct}</em></span>`:`<span class="ach-st lk">Kilitli</span>`);
    const bar=(!a.done&&a.goal>1)?`<div class="ach-bar" role="progressbar" aria-label="${esc(a.name)}" aria-valuemin="0" aria-valuemax="${a.goal}" aria-valuenow="${a.cur}"><i style="width:${pct}%"></i></div>`:"";
    return `<div class="ach-c ${state}">`+
      `<div class="ach-em" aria-hidden="true">${medal(a.id)}${a.done?`<i class="ach-ck">✓</i>`:""}</div>`+
      `<div class="ach-b">`+
        `<div class="ach-top"><b>${esc(a.name)}</b>${badgeR}</div>`+
        `<p class="ach-ds">${esc(a.desc||"")}</p>`+
        bar+
      `</div>`+
    `</div>`;
  }).join("");
  return hd+`<div class="ach-list">${cards}</div>`}
function chartCard(list){const all=(list||store.seasons).filter(x=>x.res);
  // Sadece son 10 biten sezon (liste yeniden eskiye gelirse baştan, değilse sondan alınır)
  const newestFirst=all.length>1&&store.seasons.indexOf(all[0])>store.seasons.indexOf(all[all.length-1]);
  const f=newestFirst?all.slice(0,10).reverse():all.slice(-10);
  if(f.length<2)return psetCard("chart","emr","Sezon Grafikleri","Derece ve gol/asist gelişimi",null,`<div class="note" style="margin:0">Grafik için bu kategoride en az 2 biten sezon gerekli.</div>`);
  const n=f.length,L=46,R=294,B=118,Hh=98,slot=(R-L)/n,cx=i=>L+slot*(i+.5),ev=Math.ceil(n/10);
  const ax=f.map((x,i)=>i%ev?"":`<text x="${cx(i)}" y="134" font-size="10" text-anchor="middle" style="fill:var(--mut)">${esc(x.name.replace("Sezon ","S"))}</text>`).join("");
  const gl=(y,t,solid)=>`<line x1="${L}" x2="${R}" y1="${y}" y2="${y}" style="stroke:var(--bd)" ${solid?"":'stroke-dasharray="3 3" opacity=".75"'}/><text x="${L-5}" y="${y+3}" font-size="9" text-anchor="end" style="fill:var(--mut)">${t}</text>`;
  const defs1=`<defs><linearGradient id="chGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f6d876"/><stop offset="100%" stop-color="#c8961e" stop-opacity=".75"/></linearGradient><linearGradient id="chAc" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="var(--ac)"/><stop offset="100%" stop-color="var(--ac)" stop-opacity=".45"/></linearGradient></defs>`;
  const rk=[...new Set(f.flatMap(x=>resRanks(x.cfg).concat([x.res.st])))].sort((a,b)=>a-b),yk=r=>B-rk.indexOf(r)/Math.max(1,rk.length-1)*Hh,bw=Math.min(30,slot*.58);
  const allLg=f.every(x=>isLg(x.cfg)),allUcl=f.every(x=>isUcl(x.cfg)),LRS={0:"Alt",4:"Orta",5:"3.",6:"2.",7:"Şamp."};
  const c1=defs1+rk.map((r,idx)=>gl(yk(r),allLg?(LRS[r]||RS[r]):allUcl?(RSU[r]||RS[r]):RS[r],idx===0)).join("")+f.map((x,i)=>{const h=Math.max(4,B-yk(x.res.st));return `<rect x="${(cx(i)-bw/2).toFixed(1)}" y="${(B-h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="4" fill="url(#${x.res.st==7?"chGold":"chAc"})"><title>${esc(x.name)}: ${stTxt(x.cfg,x.res.st)}</title></rect>`}).join("");
  const defs2=`<defs><linearGradient id="chG2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="var(--ac)"/><stop offset="100%" stop-color="var(--ac)" stop-opacity=".42"/></linearGradient><linearGradient id="chA2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f6d876"/><stop offset="100%" stop-color="#c8961e" stop-opacity=".7"/></linearGradient></defs>`;
  const gv=f.map(x=>sum(x.pl,"g")),av=f.map(x=>sum(x.pl,"a")),mx=Math.max(5,...gv,...av),yv=v=>B-v/mx*Hh,bw2=Math.min(15,slot*.34),tk=[...new Set([0,Math.round(mx/2),mx])];
  const bar=(x,v,id)=>`<rect x="${x.toFixed(1)}" y="${yv(v).toFixed(1)}" width="${bw2.toFixed(1)}" height="${(v>0?Math.max(3,B-yv(v)):0).toFixed(1)}" rx="3" fill="url(#${id})"/>`;
  const lab=(v,x)=>n<=12&&v>0?`<text x="${x.toFixed(1)}" y="${(yv(v)-4).toFixed(1)}" font-size="8.5" font-weight="700" text-anchor="middle" style="fill:var(--tx)">${v}</text>`:"";
  const c2=defs2+tk.map((v,idx)=>gl(yv(v),v,idx===0)).join("")+f.map((x,i)=>{const xa=cx(i)-bw2-1,xb=cx(i)+1;return bar(xa,gv[i],"chG2")+bar(xb,av[i],"chA2")+lab(gv[i],xa+bw2/2)+lab(av[i],xb+bw2/2)}).join("");
  return psetCard("chart","emr","Sezon Grafikleri","Derece ve gol/asist gelişimi",all.length>n?`Son ${n} sezon`:`${n} sezon`,
    `<div class="pset-lbl" style="margin:0 0 4px">Ulaşılan Derece <small style="text-transform:none;font-weight:400">(altın: şampiyonluk)</small></div>`+
    `<div class="svgbox"><svg viewBox="0 0 300 140" style="width:100%" role="img" aria-label="Sezonlara göre ulaşılan derece">${c1}${ax}</svg></div>`+
    `<div class="pset-lbl" style="margin:12px 0 4px">Gol ve Asist Üretimi</div>`+
    `<div class="ch-leg"><span><i style="background:var(--ac)"></i>Gol <b>${gv.reduce((a,v)=>a+v,0)}</b></span><span><i style="background:#e9b93a"></i>Asist <b>${av.reduce((a,v)=>a+v,0)}</b></span><small>Her sezonda soldaki gol, sağdaki asist</small></div>`+
    `<div class="svgbox"><svg viewBox="0 0 300 140" style="width:100%" role="img" aria-label="Sezonlara göre gol ve asist">${c2}${ax}</svg></div>`
  )}
function cmpCard(){
  const S=store.seasons;if(S.length<2)return "";
  const a=S.find(x=>x.id==st.ca)||S[0],b=S.find(x=>x.id==st.cb)||S.find(x=>x.id!==a.id)||S[1];
  const o=x=>S.map(y=>`<option value="${y.id}" ${y.id==x.id?"selected":""}>${esc(y.name)}${y.my!=null&&T[y.my]?" · "+esc(T[y.my].n):""}</option>`).join("");
  const info=x=>{
    const t=x.ts||{},w=+t.w||0,d=+t.d||0,l=+t.l||0,n=w+d+l,gf=+t.gf||0,ga=+t.ga||0,gd=gf-ga;
    const pts=w*3+d,wr=n?w/n*100:0,ppm=n?pts/n:0,gfm=n?gf/n:0,gam=n?ga/n:0;
    const pg=sum(x.pl||[],"g"),pa=sum(x.pl||[],"a"),pga=pg+pa;
    const topP=(x.pl||[]).filter(p=>p&&!isKK(p.n)&&(p.g||0)>0).sort((p1,p2)=>p2.g-p1.g||(p2.a||0)-(p1.a||0))[0]||null;
    const xgMs=(x.mt||[]).filter(m=>m.stats&&m.stats.myXg!=null);
    const xgAvg=xgMs.length?xgMs.reduce((acc,m)=>acc+(+m.stats.myXg||0),0)/xgMs.length:null;
    const tm=x.my!=null&&T[x.my]?RT(x,x.my):null,cb=tm?bspec(x.my):null;
    const stCls=x.res?(x.res.st==7?"gold":"fin"):"live";
    const stShort=x.res?rlb(x.res,x.cfg,x.grk).split(" · ")[0]:"Devam ediyor";
    const fmtShort=isUcl(x.cfg)?"36T · "+swName(x.cfg):isLg(x.cfg)?`${x.cfg.N}T · Lig`:`${x.cfg.N}T`+(x.cfg.gs?` · ${x.cfg.gs}’lü Grup`:" · Eleme");
    return{x,w,d,l,n,gf,ga,gd,pts,wr,ppm,gfm,gam,pg,pa,pga,topP,xgAvg,tm,cb,stCls,stShort,fmtShort};
  };
  const A=info(a),B=info(b);
  const swIc='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h11M14 4l4 3-4 3M17 17H6M10 14l-4 3 4 3"/></svg>';
  const selBar=`<div class="cmp-sel"><select id="ca" class="sel" aria-label="1. sezon">${o(a)}</select><button class="mb sc-ic cmp-sw" data-a="cmpsw" aria-label="Sezonları yer değiştir" title="Yer değiştir">${swIc}</button><select id="cb" class="sel" aria-label="2. sezon">${o(b)}</select></div>`;
  const side=(I,cls)=>{
    const cr=I.tm?badge(I.x.my,42):`<span class="sbph" style="width:42px;height:46px">${uiIco("ball")}</span>`;
    return `<div class="cmp-tm ${cls}">${cr}<b class="cmp-tn">${I.tm?esc(I.tm.n):"Takım yok"}</b>`+
      `<div class="cmp-sub">${I.tm?`<span class="cmp-ovr">${I.tm.g} GEN</span>`:""}<span>${esc(I.fmtShort)}</span></div>`+
      `<span class="sc-st ${I.stCls} cmp-st">${esc(I.stShort)}</span>`+
      `<div class="cmp-rec"><span>${I.w}G</span>·<span>${I.d}B</span>·<span>${I.l}M</span><em>(${I.n}M)</em></div>`+
      (I.n?sbar({w:I.w,d:I.d,l:I.l}):`<div class="msb"><i class="d" style="flex:1;opacity:.25"></i></div>`)+
      `</div>`;
  };
  const vsSty=` style="--ca1:${A.cb?A.cb.c1:"#12b886"};--cb1:${B.cb?B.cb.c1:"#38bdf8"}"`;
  const vsStage=`<div class="cmp-vs"${vsSty}>${side(A,"l")}<div class="cmp-mid"><span class="cmp-vsb">VS</span></div>${side(B,"r")}</div>`;
  const barRow=(lbl,va,vb,fa,fb,lowBetter,subA,subB)=>{
    const has=va!=null&&vb!=null;
    const lead=!has||Math.abs(va-vb)<1e-6?"":(lowBetter?(va<vb?"l":"r"):(va>vb?"l":"r"));
    let pA=50,pB=50;
    if(has){
      const a0=Math.max(0,va),b0=Math.max(0,vb);
      if(va<0||vb<0){
        const mn=Math.min(va,vb),sh=Math.abs(mn)+1;
        const sa=va+sh,sb=vb+sh,tot=sa+sb;
        if(tot>0){pA=sa/tot*100;pB=sb/tot*100}
      }else if(a0+b0>0){
        if(lowBetter){
          const ia=1/(a0+0.35),ib=1/(b0+0.35),tot=ia+ib;
          pA=ia/tot*100;pB=ib/tot*100;
        }else{pA=a0/(a0+b0)*100;pB=b0/(a0+b0)*100}
      }
    }
    return `<div class="cmp-r">`+
      `<div class="cmp-rh">`+
        `<b class="a${lead=="l"?" ld":lead=="r"?" lo":""}">${fa}${subA?`<small>${subA}</small>`:""}</b>`+
        `<span>${lbl}</span>`+
        `<b class="b${lead=="r"?" ld":lead=="l"?" lo":""}">${fb}${subB?`<small>${subB}</small>`:""}</b>`+
      `</div>`+
      `<div class="cmp-bar"><i class="a${lead=="r"?" dim":""}" style="flex:${pA.toFixed(1)}"></i><i class="b${lead=="l"?" dim":""}" style="flex:${pB.toFixed(1)}"></i></div>`+
    `</div>`;
  };
  const dStr=v=>(v>0?"+":v<0?"−":"")+Math.abs(v);
  const rows=[
    barRow("Galibiyet Oranı",A.n?A.wr:null,B.n?B.wr:null,A.n?"%"+Math.round(A.wr):"—",B.n?"%"+Math.round(B.wr):"—",false),
    barRow("Maç Başı Puan",A.n?A.ppm:null,B.n?B.ppm:null,A.n?xgN2(A.ppm):"—",B.n?xgN2(B.ppm):"—",false),
    barRow("Atılan Gol / Maç",A.n?A.gfm:null,B.n?B.gfm:null,A.n?xgN2(A.gfm):"—",B.n?xgN2(B.gfm):"—",false,A.n?` (${A.gf})`:"",B.n?` (${B.gf})`:""),
    barRow("Yenen Gol / Maç",A.n?A.gam:null,B.n?B.gam:null,A.n?xgN2(A.gam):"—",B.n?xgN2(B.gam):"—",true,A.n?` (${A.ga})`:"",B.n?` (${B.ga})`:""),
    barRow("Gol Averajı",A.n?A.gd:null,B.n?B.gd:null,A.n?dStr(A.gd):"—",B.n?dStr(B.gd):"—",false),
    barRow("Oyuncu Katkısı (G+A)",A.pga,B.pga,`${A.pg}G · ${A.pa}A`,`${B.pg}G · ${B.pa}A`,false)
  ];
  if(A.xgAvg!=null&&B.xgAvg!=null){
    rows.push(barRow("Ortalama xG / Maç",A.xgAvg,B.xgAvg,xgN2(A.xgAvg),xgN2(B.xgAvg),false));
  }
  const footCells=[];
  if(A.topP||B.topP){
    footCells.push(`<div class="cmp-fitem"><span>En Golcü</span><div class="cmp-fpair"><b class="ui-lbl">${A.topP?`${uiIco("ball")}<span>${esc(A.topP.n)} (${A.topP.g}G)</span>`:"—"}</b><b class="ui-lbl" style="justify-content:flex-end">${B.topP?`${uiIco("ball")}<span>${esc(B.topP.n)} (${B.topP.g}G)</span>`:"—"}</b></div></div>`);
  }
  const footHtml=footCells.length?`<div class="cmp-foot">${footCells.join("")}</div>`:"";
  const sameNote=a.id===b.id?`<div class="note" style="margin:8px 0 0;text-align:center">Farklı bir sezon seçerek karşılaştırmayı görebilirsin.</div>`:"";
  return psetCard("radar","sky","Sezon Karşılaştır","Head-to-Head sezon performansı","H2H",
    selBar+vsStage+`<div class="cmp-bars">${rows.join("")}</div>`+footHtml+sameNote
  )}
function fmtBytes(b){
  if(!Number.isFinite(b)||b<=0)return "0 KB";
  if(b<1024*1024)return Math.max(1,Math.round(b/1024))+" KB";
  if(b<1024*1024*1024)return (b/(1024*1024)).toFixed(2).replace(".",",")+" MB";
  return (b/(1024*1024*1024)).toFixed(2).replace(".",",")+" GB";
}
const psetCard=(ic,tone,ttl,sub,pill,body)=>`<div class="card pglass pset ${tone}"><div class="pset-h"><span class="aci">${UICO[ic]}</span><div class="pset-t"><b>${ttl}</b>${sub?`<small>${sub}</small>`:""}</div>${pill?`<span class="xfpill ${tone}">${pill}</span>`:""}</div>${body}</div>`;
function quotaCard(){
  const q=st.qest,mode=(q&&q.mode)||((typeof kv!=="undefined"&&kv.mode)?kv.mode():"idb");
  const rawLen=(lastSavedRaw?lastSavedRaw.length:JSON.stringify(store).length)*2;
  const appB=q&&q.appBytes?Math.max(rawLen,q.appBytes):rawLen;
  const usedB=q&&q.usage?Math.max(appB,q.usage):appB;
  const quotaB=q&&q.quota?q.quota:(mode==="ls"?5*1024*1024:0);
  const pctVal=quotaB>0?Math.min(100,(usedB/quotaB)*100):0;
  const pctStr=quotaB>0?(pctVal<0.1&&usedB>0?"<%0,1":"%"+pctVal.toFixed(pctVal<1?2:1).replace(".",",")):"Dinamik";
  const barW=quotaB>0?Math.max(3,Math.round(pctVal)):4;
  const leg=(typeof legacyLsInfo==="function")?legacyLsInfo():{hasLegacy:false,bytes:0};
  const legHtml=leg.hasLegacy?`<div class="pset-sub"><div class="pt"><span class="n">Eski localStorage taşıma yedeği</span><span class="xfpill">${fmtBytes(leg.bytes)}</span></div><div class="note" style="margin:4px 0 8px">IndexedDB’ye geçiş sırasında güvenlik için saklanan eski kopya. Uygulama artık bunu okumaz.</div><button class="btn pset-b" data-a="oldlsx" style="width:100%">Eski localStorage kopyasını sil</button></div>`:"";
  const body=`<div class="pset-kpi">`+
    `<div class="pk2 emr"><b>${fmtBytes(appB)}</b><span>Uygulama Verisi</span></div>`+
    `<div class="pk2 sky"><b>${fmtBytes(usedB)}</b><span>Tarayıcı Toplamı</span></div>`+
    `<div class="pk2 sky"><b>${quotaB>0?fmtBytes(quotaB):"Sınırsız"}</b><span>Toplam Kota</span></div>`+
    `</div>`+
    `<div class="pset-bar"><div class="pset-bl"><span>Depolama Doluluğu</span><b>${pctStr} dolu</b></div><div class="dnabar" style="margin:0" role="progressbar" aria-label="Depolama doluluk oranı" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pctVal)}"><i style="width:${barW}%"></i></div></div>`+
    `<div class="note" style="margin:8px 0 0">${mode==="idb"?"Verilerin yüksek kapasiteli IndexedDB veritabanında güvenle saklanıyor.":"IndexedDB açılamadığı için 5 MB sınırlı localStorage kullanılıyor."}</div>`+legHtml;
  return psetCard("db",mode==="idb"?"emr":"org","Depolama ve Kota","Tarayıcı hafıza durumu",mode==="idb"?"IndexedDB":"localStorage",body);
}
const PALETTES=[
  ["","Zümrüt Saha","#0d9464","#2dd496"],
  ["ucl","Şampiyonlar Gecesi","#2563eb","#60a5fa"],
  ["gold","Kraliyet Altını","#b8860b","#f0c24b"],
  ["crimson","Kızıl Arena","#be123c","#fb7185"],
  ["club","Kulübümün Rengi","var(--club1,#0d9464)","var(--club2,#f0c24b)"]
];
function setView(){const dk=store.theme||"",pl=store.pal||"",motOn=store.motion===0?0:1;if(!st.qest)refreshQuota(true);
  const palName=(PALETTES.find(x=>x[0]===pl)||PALETTES[0])[1];
  const palHtml=`<div class="pset-lbl" style="margin-top:12px">Renk Paleti</div>`+
    `<div class="pal-grid" role="radiogroup" aria-label="Renk paleti seçimi">`+
    PALETTES.map(([v,l,c1,c2])=>`<button class="pal-btn${pl===v?" on":""}" data-a="pal" data-v="${v}"><span class="pal-sw" style="background:linear-gradient(135deg,${c1},${c2})"></span><span>${l}</span></button>`).join("")+
    `</div>`;
  const setCupId=(store.cupBg!==0)?activeCupOf(cur()):"";
  const setCupNm=setCupId==="ucl"?"Şampiyonlar Ligi":setCupId==="uel"?"Avrupa Ligi":setCupId==="uecl"?"Konferans Ligi":"";
  const setCupNote=setCupNm?`<div class="pgmath info" style="margin:0 0 10px"><span>Şu an <b>${setCupNm}</b> arka planı aktif olduğu için koyu cam ve turnuva renkleri uygulanıyor. Tema ve palet tercihlerin diğer formatlarda veya <b>Turnuva Arka Planı</b> kapatıldığında geçerli olur.</span></div>`:"";
  const appPref=psetCard("theme","emr","Görünüm ve Deneyim","Tema, renk paleti ve animasyon tercihleri",setCupNm||(dk=="light"?"Açık":dk=="dark"?"Koyu":"Oto"),
    setCupNote+
    `<div class="pset-lbl">Tema</div>`+
    `<div class="stabs seg3" role="radiogroup" aria-label="Tema seçimi">${[["","Otomatik"],["light","Taktik Tahtası"],["dark","Gece Stadyumu"]].map(([v,l])=>`<button class="chip ${dk==v?"on":""}" data-a="theme" data-v="${v}">${l}</button>`).join("")}</div>`+
    palHtml+
    `<div class="pset-lbl" style="margin-top:12px">Turnuva Arka Planı</div>`+
    `<div class="note" style="margin:0 0 8px">Şampiyonlar, Avrupa ve Konferans Ligi şablonlarında özel turnuva arka planı ve yüksek kontrastlı koyu cam atmosferi.</div>`+
    `<div class="stabs seg2" style="margin:0" role="radiogroup" aria-label="Turnuva arka planı">${[[1,"Açık"],[0,"Kapalı"]].map(([v,l])=>`<button class="chip ${(store.cupBg===0?0:1)==v?"on":""}" data-a="cupbg" data-v="${v}">${l}</button>`).join("")}</div>`+
    `<div class="pset-lbl" style="margin-top:12px">Hareket ve Efektler</div>`+
    `<div class="note" style="margin:0 0 8px">Sekme geçişi, kart parlaması, kura ve takım seçimi animasyonu, konfeti ve havai fişek.</div>`+
    `<div class="stabs seg2" style="margin:0" role="radiogroup" aria-label="Hareket tercihi">${[[1,"Açık"],[0,"Kapalı"]].map(([v,l])=>`<button class="chip ${motOn==v?"on":""}" data-a="mot" data-v="${v}">${l}</button>`).join("")}</div>`+
    `<div class="pset-lbl" style="margin-top:12px">Hızlı Çekiliş</div>`+
    `<div class="note" style="margin:0 0 8px">Takım çekilişinde makarayı atlar, sonucu doğrudan gösterir.</div>`+
    `<div class="stabs seg2" style="margin:0" role="radiogroup" aria-label="Hızlı çekiliş">${[[1,"Açık"],[0,"Kapalı"]].map(([v,l])=>`<button class="chip ${(store.quick===1?1:0)==v?"on":""}" data-a="qdraw" data-v="${v}">${l}</button>`).join("")}</div>`
  );
  const bkPill=store.lb?dTR(store.lb):"Yedek yok";
  const bkCard=psetCard("backup",store.lb?"emr":"org","Yedekleme","Sezonların yalnızca bu tarayıcıda saklanır",bkPill,
    `<div class="pset-stat${store.lb?"":" warn"}">${bkInfo()}${st.pers===false?`<br><span class="wr ui-lbl">${uiIco("bug")}<span>Tarayıcı kalıcı depolama iznini onaylamadı; düzenli dosya yedeği alman önerilir.</span></span>`:""}</div>`+
    `<div class="pset-acts"><button class="btn p pset-pri" data-a="exf">${UICO.backup}<span>Yedeği İndir</span></button><button class="btn pset-sec" data-a="imfb">${UICO.upload}<span>Dosyadan Yükle</span></button></div>`+
    `<input type="file" id="imf" accept=".json,application/json,text/plain" hidden>`+
    (st.bkadv?`<div class="pset-sub"><div class="pset-lbl" style="margin-top:0">Yedek Kodu (Gelişmiş)</div><textarea id="bk" class="f" rows="4" placeholder="Yedek kodu burada görünür ya da buraya yapıştır">${st.bk?esc(st.bk):""}</textarea><div class="bar" style="margin:6px 0"><button class="btn" data-a="ex">Oluştur</button><button class="btn" data-a="cpb">Kopyala</button><button class="btn p" data-a="im">Geri yükle</button></div><button class="chip" data-a="bkadv" style="width:100%">Yedek kodunu gizle</button></div>`:`<button class="pset-link" data-a="bkadv"><span>Yedek kodu ile aktar (gelişmiş)</span><span>›</span></button>`)
  );
  const poolCard=psetCard("shield","sky","Takım Havuzu","EA FC 27 güncel kadroları",`${T.length} takım`,
    `<div class="dnamets" style="margin:0 0 8px"><span class="dnam"><b>${T.length}</b><em>Takım</em></span><span class="dnam"><b>${new Set(T.map(t=>t.c)).size}</b><em>Ülke</em></span><span class="dnam"><b>FC 27</b><em>Veritabanı</em></span></div>`+
    `<div class="note" style="margin:0">Brezilya takımları hariç güncel kulüp kadroları dahildir.</div>`+
    `<details class="dnatip"><summary>Yasal uyarı ve telif bilgisi</summary><p>Bu uygulama ticari olmayan, reklamsız, açık kaynaklı bağımsız bir turnuva takip aracıdır. Electronic Arts Inc. (EA Sports), FIFA, UEFA veya herhangi bir futbol kulübü/federasyonu ile resmi bağlantısı ya da onayı yoktur. Tüm ticari markalar ve kulüp görselleri ilgili sahiplerinin mülkiyetindedir.</p></details>`
  );
  const guideCard=psetCard("app","sky","Kullanım Kılavuzu","Adım adım rehber ve kısayollar","7 bölüm",
    `<div class="note" style="margin:0 0 10px">Kurulum, simülasyon, xG/xPts analizi, 11 PNG poster türü, Düello ve yedekleme hakkında kısa, çevrimdışı rehber.</div>`+
    `<button class="btn pset-sec ui-btn" data-a="guide" style="width:100%">${uiIco("book")}<span>Kullanım Kılavuzunu Aç</span></button>`
  );
  const errN=elogGet().length,rcvN=RCV.filter(([k])=>rcvGet(k)).length;
  const sysBadge=errN?`${errN} hata`:rcvN?`${rcvN} kurtarma`:"Sağlıklı";
  const sysOpen=!!st.sysopen;
  const sysFold=`<div class="pfold ${errN?"org":"sky"}${sysOpen?" open":""}"><button class="acbtn${sysOpen?" open":""}" data-a="sysopen" aria-expanded="${sysOpen}"><span class="aci">${UICO.db}</span><span class="act"><b>Sistem & Tanılama</b><small>Depolama kotası, kurtarma, hata raporu ve havuz</small></span><span class="acr"><span class="xfpill ${errN?"org":"sky"}">${sysBadge}</span><span class="acc" aria-hidden="true">${UICO.chev}</span></span></button>${sysOpen?`<div class="acbody sys-body">${quotaCard()+rcvCard()+errCard()+poolCard}</div>`:""}</div>`;
  return appPref+bkCard+appCard()+guideCard+trashCard()+sysFold+resetCard()}

sync();
