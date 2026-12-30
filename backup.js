/* ---------- YEDEK, İÇE AKTARMA, ÇÖP KUTUSU, SIFIRLAMA ---------- */
const newId=()=>{const ids=new Set(store.seasons.map(x=>x.id));let n=Date.now();while(ids.has(n))n++;return n};
const nMatch=()=>store.seasons.reduce((a,x)=>a+((x.mt||[]).length),0);
const dTR=t=>new Date(Number(t)).toLocaleDateString("tr-TR");
function vS(s){
  if(!s||typeof s!="object"||s.id==null||!Number.isSafeInteger(+s.id)||typeof s.name!="string")return false;
  s.id=+s.id;
  if(s.mt!=null&&!Array.isArray(s.mt))return false;
  if(s.delM!=null&&!Array.isArray(s.delM))delete s.delM;
  if(s.delM)s.delM=s.delM.map(x=>+x).filter(Number.isFinite);
  if(s.pl!=null&&!Array.isArray(s.pl))return false;
  if(s.ts!=null&&typeof s.ts!="object")return false;
  if(s.tb!=null&&typeof s.tb!="object")return false;
  if(s.sn!=null&&typeof s.sn!="object")return false;
  if(s.gqs!=null&&typeof s.gqs!="object")return false;
  if(s.gqs){Object.keys(s.gqs).forEach(k=>{if(!Array.isArray(s.gqs[k]))delete s.gqs[k];else s.gqs[k]=s.gqs[k].map(x=>+x).filter(Number.isInteger)})}
  if(s.sim!=null&&typeof s.sim!="object")delete s.sim;
  /* Eleme alanları HTML'e doğrudan basılır: skorlar sayı olmalı, etiketlerde işaretleme olamaz */
  if(s.sim&&s.sim.ko&&typeof s.sim.ko=="object")for(const p of Object.values(s.sim.ko).flat()){
    if(!p||typeof p!="object")continue;
    for(const [k,d] of [["g1",0],["g2",0],["pf",null],["pa",null]])if(p[k]!=null)p[k]=Number.isFinite(+p[k])?+p[k]:d;
    for(const k of ["leg1","leg2"])if(p[k]!=null)p[k]=Array.isArray(p[k])&&p[k].length>=2&&p[k].every(x=>Number.isFinite(+x))?p[k].map(Number):null;
    for(const k of ["l1","l2"])if(p[k]!=null)p[k]=String(p[k]).replace(/[<>&"']/g,"").slice(0,24)}
  if(s.ucl!=null){
    if(typeof s.ucl!="object")delete s.ucl;
    else{
      if(s.ucl.pots!=null&&!Array.isArray(s.ucl.pots))delete s.ucl.pots;
      if(s.ucl.fx!=null&&!Array.isArray(s.ucl.fx))delete s.ucl.fx;
      if(Array.isArray(s.ucl.pots))s.ucl.pots=s.ucl.pots.map(pt=>Array.isArray(pt)?pt.map(x=>+x).filter(Number.isInteger):[]);
      if(Array.isArray(s.ucl.fx))s.ucl.fx=s.ucl.fx.map(rnd=>Array.isArray(rnd)?rnd.filter(p=>Array.isArray(p)&&p.length>=2&&Number.isInteger(+p[0])&&Number.isInteger(+p[1])).map(p=>[+p[0],+p[1]]):[]);
    }
  }
  if(s.res!=null&&!(typeof s.res=="object"&&Number.isInteger(s.res.st)&&s.res.st>=0&&s.res.st<=7))return false;
  /* Döngü alanları: sıra ve tur numarası geçerli, kulüp listeleri metin olmalı */
  if(s.loop!=null){const w=s.loop,str=a=>Array.isArray(a)&&a.every(n=>typeof n=="string");
    if(typeof w!="object"||![0,1,2].includes(w.k)||!Number.isSafeInteger(w.c)||w.c<1||!["cl","eu","co","pool"].every(k=>str(w[k]))||(w.up!=null&&!str(w.up))||(w.sw!=null&&!(Array.isArray(w.sw)&&w.sw.every(p=>str(p)&&p.length==2))))return false;
    if(w.r!=null&&w.r!==2)delete w.r}
  if(s.ts)for(const k of ["w","d","l","gf","ga"])if(s.ts[k]!=null)s.ts[k]=Number.isFinite(+s.ts[k])?+s.ts[k]:0;
  s.date=String(s.date||"");
  if(s.rt!=null&&!Number.isFinite(s.rt))delete s.rt;
  if(s.res){s.res.date=String(s.res.date||"");if(s.res.pts!=null&&!Number.isFinite(+s.res.pts))s.res.pts=null;if(s.res.grk!=null&&!Number.isFinite(+s.res.grk))s.res.grk=null}
  /* Ödül alanları HTML'e doğrudan basılır: sayılar sayı, mevki grubu bilinen harf olmalı */
  if(s.res){const t=s.res.tots;for(const p of [s.res.topG,s.res.mvp,...(t&&typeof t=="object"?["F","M","D","K"].flatMap(g=>Array.isArray(t[g])?t[g]:[]):[])]){
    if(!p||typeof p!="object")continue;
    for(const k of ["g","a","mom","m"])if(p[k]!=null)p[k]=Number.isFinite(+p[k])?+p[k]:0;
    if(p.grp!=null&&!["F","M","D","K"].includes(p.grp))delete p.grp;
    if(p.pos!=null)p.pos=String(p.pos).replace(/[<>&"']/g,"").slice(0,8)}}
  if(s.pSnap!=null){
    if(typeof s.pSnap!="object")delete s.pSnap;
    else{
      const ps=s.pSnap;
      ["ch","q","po","top3","fin","nextRd"].forEach(k=>{if(ps[k]!=null){if(Number.isFinite(+ps[k]))ps[k]=+ps[k];else delete ps[k]}});
      if(ps.curKoRd!=null)ps.curKoRd=String(ps.curKoRd).slice(0,24);
      if(ps.qLbl!=null)ps.qLbl=String(ps.qLbl).slice(0,24);
      if(ps.ch==null&&ps.q==null)delete s.pSnap;
    }
  }
  /* Oyuncu sayaçları, maç sırası ve istatistikler de HTML'e basılır: sayı olmalı */
  if(s.pl){s.pl=s.pl.filter(p=>p&&typeof p=="object");
    for(const p of s.pl){p.n=String(p.n||"");
      for(const o of [p,p.b])if(o&&typeof o=="object")for(const k of ["g","a","m","mom","k"])if(o[k]!=null)o[k]=Number.isFinite(+o[k])?+o[k]:0}}
  for(const m of (s.mt||[])){
    if(!m||typeof m!="object"||!Number.isFinite(+m.gf)||!Number.isFinite(+m.ga))return false;
    m.gf=+m.gf;m.ga=+m.ga;for(const k of ["pf","pa"])if(m[k]!=null){if(Number.isFinite(+m[k]))m[k]=+m[k];else delete m[k]}if(m.id!=null){if(Number.isSafeInteger(+m.id))m.id=+m.id;else delete m.id}m.on=String(m.on||"");m.rd=String(m.rd||"");
    if(m.gls!=null){if(!Array.isArray(m.gls))delete m.gls;else m.gls=m.gls.filter(g=>g&&typeof g=="object"&&g.sc).map(g=>({sc:String(g.sc||"").slice(0,30),as:String(g.as||"").slice(0,30)}))}
    if(m.stats!=null&&typeof m.stats!="object")m.stats=null;
    if(m.stats)for(const k of Object.keys(m.stats)){const v=m.stats[k];if(v!=null){const n=parseFloat(String(v).replace(",","."));m.stats[k]=Number.isFinite(n)?n:null}}
    if(m.lg!=null){if(Number.isFinite(+m.lg))m.lg=+m.lg;else delete m.lg}
    if(m.imp!=null){
      if(typeof m.imp!="object"||(!Number.isFinite(+m.imp.dq)&&!Number.isFinite(+m.imp.dch)))delete m.imp;
      else m.imp={dq:Number.isFinite(+m.imp.dq)?Math.round(+m.imp.dq):0,dch:Number.isFinite(+m.imp.dch)?Math.round(+m.imp.dch):0,ql:String(m.imp.ql||"Tur").slice(0,16)};
    }
  }
  return true}
function vBk(o){
  if(!o||typeof o!="object"||!okS(o))return null;
  if(!o.seasons.every(vS))return null;
  o.trash=Array.isArray(o.trash)?o.trash.filter(t=>t&&vS(t.s)):[];
  if(o.delS!=null&&!Array.isArray(o.delS))delete o.delS;
  if(o.delS)o.delS=o.delS.map(x=>+x).filter(Number.isFinite);
  o.delK=Array.isArray(o.delK)?o.delK.map(String):[];
  if(o.ach!=null&&!Array.isArray(o.ach))delete o.ach;
  if(o.achd!=null&&typeof o.achd!="object")delete o.achd;
  return o}
function b64Dec(s){const bin=atob(s.replace(/\s+/g,""));if(typeof TextDecoder!="undefined"){const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new TextDecoder("utf-8").decode(u)}return decodeURIComponent(escape(bin))}
function b64Enc(s){if(typeof TextEncoder!="undefined"){const u=new TextEncoder().encode(s);let b="";for(let i=0;i<u.length;i++)b+=String.fromCharCode(u[i]);return btoa(b)}return btoa(unescape(encodeURIComponent(s)))}
function parseBk(t){t=(t||"").trim();if(!t)return null;let o;
  try{o=JSON.parse(t)}catch(e){try{o=JSON.parse(b64Dec(t))}catch(e2){return null}}
  return vBk(o)}
/* rt: sezonun çöpten "geri getirildiği" zaman */
const keepRt=(out,a,b)=>{const r=Math.max(a.rt||0,b.rt||0);if(r)out.rt=r};
/* Geri getirme, ondan eski silmeyi geçersiz kılar. Silme zamanı çöp kaydından okunur */
function revived(loc,inc,ids,keys){
  const at=(b,s)=>Math.max(0,...(b.trash||[]).filter(t=>sameS(t.s,s)).map(t=>+t.t||0));
  const R=[];
  /* bu cihazda geri getirilmiş: yedekte daha yeni bir silme yoksa kalır */
  loc.seasons.forEach(s=>{if(s.rt&&isDel(s,ids,keys)&&!(at(inc,s)>s.rt))R.push(s)});
  /* yedekte geri getirilmiş: yalnız buradaki silmenin daha eski olduğu biliniyorsa döner */
  inc.seasons.forEach(s=>{if(s.rt&&isDel(s,ids,keys)){const d=at(loc,s);if(d&&d<s.rt)R.push(s)}});
  return R}
function mergeSeasons(loc,inc){
  /* Sezon bir tarafta sıfırlandıysa sıfırlama öncesi kopyanın verisi geri gelmez */
  const wl=loc.wt||0,wi=inc.wt||0;
  if(wl!==wi){const w=cp(wl>wi?loc:inc);w.delM=[...new Set([...(loc.delM||[]),...(inc.delM||[])])];keepRt(w,loc,inc);return w}
  const newer=(inc.ut||0)>(loc.ut||0)?inc:loc,older=newer===inc?loc:inc;
  const sOld=cp(older),sNew=cp(newer);
  rePl(sOld);rePl(sNew);
  const out=cp(sNew),delSet=new Set([...(sOld.delM||[]),...(sNew.delM||[])]);
  out.delM=Array.from(delSet);keepRt(out,loc,inc);
  if(!out.xi&&sOld.xi)out.xi=sOld.xi;
  const mMap=new Map();
  (sOld.mt||[]).forEach(m=>{if(m&&m.id!=null&&!delSet.has(m.id))mMap.set(m.id,cp(m))});
  (sNew.mt||[]).forEach(m=>{if(m&&m.id!=null&&!delSet.has(m.id))mMap.set(m.id,cp(m))});
  /* id'siz maçlar içerikle eşlenir: iki taraftaki sayının büyüğü kadar tutulur */
  const sig=m=>{const j=ixOf(m.on);return JSON.stringify([m.rd||"",j!==undefined?j:m.opp!=null?m.opp:m.on,m.lg||0,m.gf,m.ga,m.pf??null,m.pa??null,m.et?1:0,(m.gls||[]).map(g=>[g.sc,g.as||""])])};
  const noId=a=>(a.mt||[]).filter(m=>m&&m.id==null),extra=noId(sNew),left=extra.map(sig);
  noId(sOld).forEach(m=>{const i=left.indexOf(sig(m));if(i<0)extra.push(m);else left[i]=null});
  out.mt=extra.concat(Array.from(mMap.values())).sort((a,b)=>(a.id||0)-(b.id||0));
  const pMap=new Map();
  (sOld.pl||[]).forEach(p=>{if(p&&p.n)pMap.set(nz(p.n),cp(p))});
  (sNew.pl||[]).forEach(p=>{
    if(!p||!p.n)return;
    const k=nz(p.n),prev=pMap.get(k),np=cp(p);
    if(prev){
      const ob=prev.b||{},nb=np.b||{};
      np.b=Object.assign(nob(),{
        g:Math.max(+ob.g||0,+nb.g||0),
        a:Math.max(+ob.a||0,+nb.a||0),
        m:Math.max(+ob.m||0,+nb.m||0),
        mom:Math.max(+ob.mom||0,+nb.mom||0),
        k:Math.max(+ob.k||0,+nb.k||0)
      });
      if(!np.r&&prev.r)np.r=prev.r;
    }
    pMap.set(k,np);
  });
  out.pl=Array.from(pMap.values());
  if(sOld.tb&&typeof sOld.tb==="object"){
    out.tb=toNob(out.tb);
    K5.forEach(k=>{if(!out.tb[k]&&sOld.tb[k])out.tb[k]=sOld.tb[k]});
  }
  const simO=ensureSim(sOld),simN=ensureSim(out);
  if(simO.w>simN.w)simN.w=simO.w;
  Object.keys(simO.gm||{}).forEach(gi=>{
    const wO=simO.gm[gi],wN=simN.gm[gi];
    if(!Array.isArray(wO))return;
    if(!Array.isArray(wN)){simN.gm[gi]=cp(wO);return}
    wO.forEach((wk,idx)=>{if(Array.isArray(wk)&&wk.length&&(!Array.isArray(wN[idx])||!wN[idx].length))wN[idx]=cp(wk)});
  });
  Object.keys(simO.ko||{}).forEach(rd=>{
    const pO=simO.ko[rd],pN=simN.ko[rd];
    if(!Array.isArray(pO)||!pO.length)return;
    if(!Array.isArray(pN)||!pN.length){simN.ko[rd]=cp(pO);return}
    pO.forEach((tie,idx)=>{if(tie&&tie.w!=null&&pN[idx]&&pN[idx].w==null)pN[idx]=cp(tie)});
  });
  Object.entries(simO.sc||{}).forEach(([k,v])=>{if((+v||0)>(simN.sc[k]||0))simN.sc[k]=+v});
  Object.entries(simO.as||{}).forEach(([k,v])=>{if((+v||0)>(simN.as[k]||0))simN.as[k]=+v});
  Object.entries(simO.mom||{}).forEach(([k,v])=>{if((+v||0)>(simN.mom[k]||0))simN.mom[k]=+v});
  if(sOld.gqs&&typeof sOld.gqs==="object"){
    out.gqs=toNob(out.gqs);
    Object.keys(sOld.gqs).forEach(gi=>{if((!Array.isArray(out.gqs[gi])||!out.gqs[gi].length)&&Array.isArray(sOld.gqs[gi]))out.gqs[gi]=sOld.gqs[gi].slice()});
  }
  if(!out.gq&&sOld.gq)out.gq=sOld.gq;
  if(!out.grk&&sOld.grk)out.grk=sOld.grk;
  if(!out.fxMix&&sOld.fxMix)out.fxMix=1;
  if(!out.ucl&&sOld.ucl)out.ucl=cp(sOld.ucl);
  if(!out.res&&sOld.res&&!((sNew.uf||0)>(sOld.ut||0)))out.res=cp(sOld.res); // uf: sonlandırma geri alındı
  reTs(out);rePl(out);
  if(out.G&&!isLg(out.cfg))syncUserMatchesToBracket(out);
  rebuildSimScorers(out);
  if(out.res&&(loc.sq||inc.sq))out.sq=Object.assign({},inc.sq,loc.sq); // bu cihazdaki kayıtlı kadro öncelikli
  return out}
async function mergeBk(o,force){
  const snapOk=await snapKeep("fc26lig4_birlesme_oncesi");
  if(!snapOk&&!force){
    ask("Birleştirmeden önceki durum saklanamadı (depolama dolu olabilir). Yine de birleştirilsin mi? Birleştirme geri alınamayabilir; emin değilsen vazgeç ve önce yedek al.",async()=>{const r=await mergeBk(o,true);fixTots();await save();return r});
    return null}
  DROP=[];mig(o);const dr=[...new Set(DROP)];DROP=[];let add=0,upd=0,same=0,skp=0;
  const delSSet=new Set([...(store.delS||[]),...(o.delS||[])]);
  store.delS=Array.from(delSSet);
  /* eski sürümde silinmiş, çöp kutusunda duran kayıtların anahtarları da sayılır */
  const delKeys=new Set([store,o].flatMap(b=>[...(b.delK||[]),...(b.trash||[]).filter(t=>delSSet.has(t.s.id)).map(t=>sKey(t.s))]));
  revived(store,o,delSSet,delKeys).forEach(s=>{delSSet.delete(s.id);delKeys.delete(sKey(s))});
  store.delS=Array.from(delSSet);store.delK=Array.from(delKeys);
  const gone=store.seasons.filter(x=>isDel(x,delSSet,delKeys));
  store.seasons=store.seasons.filter(x=>!gone.includes(x));
  o.seasons.forEach(s=>{
    if(isDel(s,delSSet,delKeys)){skp++;return}
    const l=store.seasons.find(x=>sameS(x,s));
    if(l){
      const merged=mergeSeasons(l,s);
      if(JSON.stringify(merged)!==JSON.stringify(l)){store.seasons[store.seasons.indexOf(l)]=merged;upd++}
      else same++;
      return}
    if(store.seasons.some(x=>x.id==s.id))s.id=newId();
    store.seasons.push(s);add++});
  if(!store.seasons.length){store.nx=1;store.seasons.push(mk(Date.now(),1));store.cur=store.seasons[0].id}
  else if(!store.seasons.some(x=>x.id==store.cur))store.cur=store.seasons[store.seasons.length-1].id;
  store.trash=trimTrash(gone.map(s=>({s,t:Date.now()})).concat(store.trash||[],o.trash||[]).filter(t=>t&&t.s&&!store.seasons.some(x=>sameS(x,t.s))));
  store.ach=Array.from(new Set((store.ach||[]).concat(o.ach||[])));store.achd=Object.assign(nob(),toNob(o.achd),toNob(store.achd));
  norm();store.seasons.sort((a,b)=>a.id-b.id);sync();
  st.tab=7;
  return "Birleştirildi "+(snapOk?"(önceki durum Kurtarma’ya saklandı)":"(UYARI: önceki durum saklanamadı, depolama dolu olabilir)")+": "+add+" yeni, "+upd+" birleştirilen, "+same+" aynı sezon"+(skp?" · "+skp+" silinmiş sezon atlandı":"")+(gone.length?" · "+gone.length+" sezon diğer cihazda silindiği için Son silinenler’e taşındı":"")+(dr.length?" · "+dr.length+" takım güncel listede yok, atlandı":"")}
function readImp(f){
  if(f.size>20e6){ask("Dosya çok büyük, geçerli bir yedek olmayabilir.");render();return}
  const r=new FileReader();
  r.onload=()=>{const o=parseBk(String(r.result||""));if(!o)ask("Bu dosya geçerli bir yedek değil.");else st.imp={o,src:f.name};render()};
  r.onerror=()=>{ask("Dosya okunamadı.");render()};
  r.readAsText(f)}
const impDlg=()=>{const o=st.imp.o,n=o.seasons.length,m=o.seasons.reduce((a,s)=>a+((s.mt||[]).length),0);
  return `<div class="dlg"><button class="tibk" data-a="no" aria-label="Kapat"></button><div class="dbox pmodal" role="dialog" aria-modal="true"><div class="pm-hd"><span class="aci">${UICO.upload}</span><div><b>Yedeği Yükle</b><small>${n} sezon · ${m} maç (${esc(st.imp.src||"yedek")})</small></div></div>${impWarn(o)}<button class="btn p pset-pri opt pm-opt" data-a="impm"><span>Birleştir</span><small>Aynı sezonların maçları güvenle birleşir; sildiğin kayıtlar geri gelmez</small></button><button class="btn pset-sec opt pm-opt" data-a="impr"><span>Hepsini değiştir</span><small>Bu cihazdaki tüm kayıtlar yedekle değiştirilir</small></button><div class="bar"><button class="btn pset-sec" data-a="no" style="flex:1">Vazgeç</button></div></div></div>`};
async function exportFile(){
  const pl=store.lb,pm=store.lbm;
  store.tn=TN;store.v=4;store.app=VER;store.lb=Date.now();store.lbm=nMatch();delete store.bksn;
  const name=bkName(),json=JSON.stringify(store);
  let ok=false;
  try{
    const f=new File([json],name,{type:"application/json"});
    if(navigator.canShare&&navigator.canShare({files:[f]})){
      try{await navigator.share({files:[f]});ok=true}
      catch(e){if(e&&e.name=="AbortError"){store.lb=pl;store.lbm=pm;return}}}
    if(!ok){const u=URL.createObjectURL(f),a=document.createElement("a");a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);ok=true}
  }catch(e){elog("yedek",e&&e.message)}
  if(!ok){store.lb=pl;store.lbm=pm;ask("Yedek dosyası oluşturulamadı. Yedek kodunu kopyalamayı dene.");render();return}
  await save(true);render();ntf("Yedek alındı: "+name)}
const bkInfo=()=>store.lb?"Son yedek: <b>"+dTR(store.lb)+"</b> · o günden beri <b>"+Math.max(0,nMatch()-(store.lbm||0))+"</b> maç eklendi.":"Henüz yedek almadın.";
function isIosBrowser(){
  try{
    const ua=navigator.userAgent||"";
    const isIOS=/iPad|iPhone|iPod/.test(ua)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
    const isStandalone=("standalone" in navigator&&navigator.standalone===true)||(typeof matchMedia=="function"&&matchMedia("(display-mode: standalone)").matches);
    return isIOS&&!isStandalone;
  }catch(e){return false}
}
function iosPwaRemind(){
  if(store.iosok||st.iosWarnDismissed||!isIosBrowser())return "";
  return `<div class="big" role="alert" style="text-align:left;border:2px solid var(--gold)"><b class="ui-lbl">${uiIco("phone")}<span>Verilerinizin Silinmemesi İçin Uygulamayı Ana Ekranınıza Ekleyin</span></b><div class="note" style="margin:4px 0 8px">iOS Safari, ana ekrana eklenmeyen sitelerin tarayıcı verilerini (<code>IndexedDB</code> / <code>localStorage</code>) 7 gün sonra otomatik silebilir. Verilerinizin silinmemesi için uygulamayı ana ekranınıza ekleyin: Safari alt çubuğundan <b>Paylaş</b> simgesine ve ardından <b>"Ana Ekrana Ekle"</b> seçeneğine dokunun.</div><button class="chip" data-a="iosok">Anladım, gizle</button></div>`;
}
function bkRemind(){
  if(store.bksn&&Date.now()<store.bksn)return "";
  const s=cur(),t=nMatch(),nw=Math.max(0,t-(store.lbm||0)),days=store.lb?(Date.now()-store.lb)/864e5:0;
  const sFin=!!(s&&s.res&&(nw>=1||!store.lb||(s.ut&&store.lb&&s.ut>store.lb)));
  const need=sFin||(store.lb?(nw>=10||(nw>=1&&days>=14)||days>=30):t>=5);
  if(!need)return "";
  const msg=sFin?(store.lb?`${esc(s.name)} bitti · son yedekten beri ${nw} yeni kayıt.`:`${esc(s.name)} bitti · henüz hiç yedek almadın.`):(store.lb?(nw>0?`Son yedekten (${dTR(store.lb)}) beri ${nw} maç eklendi.`:`Son yedeğinin üzerinden ${Math.floor(days)} gün geçti.`):`${t} maç kaydettin, henüz yedek yok. Verilerini güvenceye al.`);
  return `<div class="bks pbks" role="status"><span class="pbks-ic">${UICO.backup}</span><div class="bkt"><b>Yedek Zamanı</b><span>${msg}</span> <button class="bkl" data-t="6">Ayarlar ›</button></div><button class="btn pbks-btn" data-a="exf">Yedekle</button><button class="pbks-x" data-a="bksnooze" aria-label="7 gün ertele" title="7 gün ertele">✕</button></div>`}
const sfBan=()=>`<div class="big" role="alert" style="text-align:left"><b class="wr">Değişiklikler kaydedilemedi.</b><div class="note" style="margin:4px 0 8px">Tarayıcı depolaması dolu ya da kapalı olabilir (özel sekme?). Sekmeyi kapatırsan son girdiğin veriler kaybolur. Şimdi yedek al.</div><button class="btn p" data-t="6">Yedek al</button></div>`;
/* Çöp en çok 10 kayıt tutar (yeniden eskiye). Taşınca önce en eski boş sezonlar atılır */
function trimTrash(L){
  for(let i=L.length-1;i>=0&&L.length>10;i--)if(isBlank(L[i].s))L.splice(i,1);
  return L.slice(0,10)}
function delSeason(id){
  const x=store.seasons.find(q=>q.id==id);if(!x)return;
  store.delS=Array.from(new Set([...(store.delS||[]),x.id]));
  store.delK=Array.from(new Set([...(store.delK||[]),sKey(x)]));
  store.trash=trimTrash([{s:x,t:Date.now()}].concat(store.trash||[]));
  const kept=store.trash.some(t=>t.s===x);
  store.seasons=store.seasons.filter(q=>q.id!=id);
  const fresh=!store.seasons.length;
  if(fresh){store.nx=1;store.seasons.push(mk(Date.now(),1))}else store.nx=Math.max(0,...store.seasons.map(q=>{const m=/^Sezon (\d+)(?: \(d\))?$/.exec(q.name||"");return m?+m[1]:0}))
  if(fresh||store.cur==id)store.cur=store.seasons[store.seasons.length-1].id;
  sync();st.mode=null;
  return fresh?"Sezon silindi, boş yeni sezon açıldı":!kept?"Boş sezon silindi":"Sezon silindi · Ayarlar › Son silinenler’den geri getirilebilir"}
function restoreSeason(id){
  const j=(store.trash||[]).findIndex(t=>t.s.id==id);if(j<0)return;
  const s=store.trash.splice(j,1)[0].s;
  store.delS=(store.delS||[]).filter(x=>x!=s.id);
  store.delK=(store.delK||[]).filter(k=>k!==sKey(s));
  if(store.seasons.some(x=>x.id==s.id))s.id=newId();
  s.rt=Date.now();
  store.seasons.push(s);norm();store.seasons.sort((a,b)=>a.id-b.id);
  return "Sezon geri getirildi: "+s.name}
const slug=s=>String(s||"").replace(/ı/g,"i").replace(/İ/g,"I").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^A-Za-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,20);
const bkName=()=>"fc27-yedek-"+(slug(store.owner)?slug(store.owner)+"-":"")+new Date().toISOString().slice(0,10)+".json";
function ownDiff(o){return !!(o&&o.owner&&store.owner&&nz(o.owner)!==nz(store.owner))}
function verGt(a,b){const x=String(a).split(".").map(Number),y=String(b).split(".").map(Number);for(let i=0;i<3;i++){const p=x[i]||0,q=y[i]||0;if(p!==q)return p>q}return false}
function impWarn(o){let h="";
  if(ownDiff(o))h+=`<div class="note wr" role="alert" style="margin:0 0 8px">Bu yedek <b>${esc(o.owner)}</b> adına, bu cihazdaki kayıtlar <b>${esc(store.owner)}</b> adına. “Hepsini değiştir” kendi kayıtlarını siler. Emin değilsen vazgeç.</div>`;
  if(o&&o.app&&verGt(o.app,VER))h+=`<div class="note wr" role="alert" style="margin:0 0 8px">Bu yedek daha yeni bir sürümde (v${esc(o.app)}) alınmış. Önce uygulamayı güncelle.</div>`;
  return h}
const bkHasData=o=>[...(o.seasons||[]),...(o.trash||[]).map(t=>t&&t.s)].some(x=>x&&!isBlank(x));
/* Kopyayı yazar; yer yoksa diğer kopyalar silinir ("okunamayan kayıt" ve korunanlar hariç), yine olmazsa geri konur */
async function keepCopy(k,raw,safe=[]){
  if(await kv.set(k,raw))return true;
  const held=[];
  for(const x of RCV.map(x=>x[0]).filter(x=>x!==k&&!safe.includes(x)&&!x.includes("_bozuk"))){
    const v=rcvGet(x);if(!v)continue;
    held.push([x,v]);await kv.del(x);
    if(await kv.set(k,raw))return true}
  for(const [x,v] of held)await kv.set(x,v);
  return false}
async function snapKeep(k){
  let oldRaw=null,old=null;
  try{oldRaw=(await kv.get(k))||rcvGet(k);old=JSON.parse(oldRaw)}catch(e){elog("kopya",k+": "+(e&&e.message))}
  const full=!!old&&bkHasData(old);
  /* Verisiz kayıt, verili kopyanın üzerine yazmaz (art arda sıfırlama kopyayı boşaltmasın) */
  if(full&&!bkHasData(store))return true;
  const raw=JSON.stringify(store);
  /* Sıfırlama kopyasının ikinci yuvası var: eski dolu kopya önce oraya taşınır, taşınamazsa hiçbir şey ezilmez */
  const two=k==="fc26lig4_sifirlanan",prev=k+"_onceki";
  if(two&&full&&oldRaw!==raw&&!(await keepCopy(prev,oldRaw,[k])))return false;
  return keepCopy(k,raw,two?[prev]:[])}
const ownDlg=()=>`<div class="dlg"><div class="dbox pmodal" role="dialog" aria-modal="true"><div class="pm-hd"><span class="aci">${UICO.shield}</span><div><b>Bu Kimin Kayıtları?</b><small>Yedek dosya adına ve Düello profiline yazılır</small></div></div><input id="ow" class="f" maxlength="20" placeholder="Adın" value="${esc(store.owner||"")}" aria-label="Ad" autocomplete="off"><div class="bar"><button class="btn p pset-pri" data-a="owns" style="flex:1">Kaydet</button><button class="btn pset-sec" data-a="owno">Şimdilik atla</button></div></div></div>`;
async function resetAll(){
  if(!(await snapKeep("fc26lig4_sifirlanan")))return "Sıfırlanmadı: eski kayıt güvenliğe alınamadı (depolama dolu olabilir). Önce yedek al ya da Kurtarma kayıtlarını sil.";
  const th=store.theme,pa=store.pal,mo=store.motion,cb=store.cupBg,qd=store.quick,ow=store.owner;
  store=freshStore();if(ow)store.owner=ow;
  if(th)store.theme=th;if(pa)store.pal=pa;if(mo!==undefined)store.motion=mo;if(cb!==undefined)store.cupBg=cb;if(qd!==undefined)store.quick=qd;
  norm();sync();st.tab=7;st.bk="";return "Tüm veriler sıfırlandı"}
function trashCard(){const L=store.trash||[];if(!L.length)return "";
  return psetCard("trash","org","Son Silinenler","Silinen sezonlar buradan geri alınabilir",`${L.length}/10`,
    L.map(t=>`<div class="pc"><div class="pt"><span class="n">${esc(t.s.name)}</span><button class="btn" data-a="trs" data-id="${esc(t.s.id)}">Geri getir</button></div><div class="lb">${t.s.my!=null&&T[t.s.my]?esc(T[t.s.my].n)+" · ":""}${(t.s.mt||[]).length} maç · silinme: ${dTR(t.t)}</div></div>`).join("")+`<div class="bar" style="margin:8px 0 0"><button class="btn" data-a="trse" style="width:100%">Çöpü boşalt</button></div>`)}
/* RCV ve rcvGet artık storage.js üzerinden yüklenir */
function rcvCard(){const L=RCV.filter(([k])=>rcvGet(k));if(!L.length)return "";
  return psetCard("shield","sky","Kurtarma Kopyaları","Otomatik saklanan güvenlik kopyaları",`${L.length} kayıt`,
    `<div class="note" style="margin:0 0 8px">Ham veriyi yedek kutusuna alıp “Geri yükle”yi deneyebilirsin.</div>`+L.map(([k,l])=>`<div class="pc"><div class="pt"><span class="n">${l}</span><span class="xfpill">${Math.max(1,Math.round(rcvGet(k).length/1024))} KB</span></div><div class="bar" style="margin:6px 0 0"><button class="btn" data-a="rcv" data-k="${k}" style="flex:1">Yedek kutusuna al</button><button class="btn" data-a="rcvx" data-k="${k}">Sil</button></div></div>`).join(""))}
const resetCard=()=>`<div class="pfold dgr${st.rstopen?" open":""}"><button class="acbtn dgrbtn${st.rstopen?" open":""}" data-a="rstopen" aria-expanded="${!!st.rstopen}"><span class="aci">${UICO.bug}</span><span class="act"><b>Veri Sıfırlama</b><small>Tehlikeli bölge · tüm kayıtları temizler</small></span><span class="acr"><span class="acc" aria-hidden="true">${UICO.chev}</span></span></button>${st.rstopen?`<div class="acbody"><div class="note" style="margin:0 0 10px">Tüm sezonları ve ayarları siler. Silmeden önce eski kayıt otomatik olarak Kurtarma bölümüne kopyalanır.</div><button class="btn kreset" data-a="rst" style="margin-top:0">Tüm verileri sıfırla</button></div>`:""}</div>`;
