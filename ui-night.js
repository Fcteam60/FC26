/* ---------- HAFTA GECESİ (v30.32) ----------
   Hafta simülasyonunu canlı bir gösteriye çeviren SALT SUNUM katmanı.
   simNextWeek / simUndoWeek / sim.gm / mcSaveSnap'e dokunmaz; katman açılmadan önce durum kaydedilmiştir (main.js "simw").
   Tek global: weekNight. Gerisi IIFE içinde. Bileşen, ileride eleme turları için de genişletilebilsin diye
   "plan (olaylar) → motor (canlı satırlar) → görünüm (DOM)" olarak ayrılmıştır. */
const weekNight=(()=>{
  const H=34,SLOT=250,T0=1000,TAIL=700,DMIN=12000,DMAX=16000,KICK=450;
  const SUF=["","sin","sin","sün","sün","sin","sın","sin","sin","sun"],SUT=["","sun","sin","sun"];
  let L=null;
  const trSin=n=>{const u=n%10;return n+".’"+(u?SUF[u]:(SUT[Math.floor(n/10)%10]||"sun"))};
  const now=()=>(typeof performance!=="undefined"&&performance&&typeof performance.now==="function")?performance.now():Date.now();
  const rng32=a=>()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),a|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296};
  const nm=ti=>esc(T[ti]?T[ti].n:"?");
  const gdTxt=d=>d>0?"+"+d:String(d);
  const pickGi=s=>{if(s.my!=null){const k=s.G.findIndex(g=>g.includes(s.my));if(k>=0)return k}return 0};

  /* Çizgiler: ŞL 8 / 24; klasik grupta qMax (cfg.q||2); Puan Ligi'nde çizgi yok */
  function linesOf(s,n){
    const c=s.cfg;
    if(isUcl(c))return [{at:8,l:"↑ Doğrudan Son 16 · ↓ Play-Off"},{at:24,l:"↑ Play-Off · ↓ Elenir"}].filter(x=>x.at<n);
    if(isLg(c))return [];
    const q=c.q||2;
    return q<n?[{at:q,l:"↑ Gruptan çıkar · ↓ Elenir"}]:[]}
  /* Sıranın bölgesi: ŞL için 0 doğrudan / 1 play-off / 2 elenir; klasik için 0 çıkar / 2 elenir; çizgi yoksa -1 */
  function zoneOf(s,plan,rk){
    if(!plan.lines.length)return -1;
    if(isUcl(s.cfg))return rk<=8?0:rk<=24?1:2;
    return rk<=plan.lines[0].at?0:2}

  /* Katman açılmadan ÖNCE (simNextWeek öncesi) çağrılır: kullanıcının grubunun "önce" tablosunu kopyalar */
  function prep(s){
    try{
      if(!s||!s.G||s.res||(typeof st==="object"&&st&&st.coopMode)||store.wn===0)return null;
      const gi=pickGi(s),sim=ensureSim(s);
      return{gi,w0:sim.w,my:s.my,before:calcGroupTable(s,gi).map(r=>Object.assign({},r))}
    }catch(e){elog("gecesi",e&&e.message,"prep");return null}}

  /* Geçici puanlı canlı tablo: öndeki 3, beraberlik 1, geride 0. Grup sırasından başlayıp grpCmp ile sıralanır (calcGroupTable ile aynı) */
  function liveRows(plan,cur,cmp){
    const R=Object.create(null);
    plan.g.forEach(ti=>{const b=plan.base[ti]||{o:0,w:0,d:0,l:0,gf:0,ga:0,gd:0,pts:0};R[ti]={ti,o:b.o,w:b.w,d:b.d,l:b.l,gf:b.gf,ga:b.ga,gd:b.gd,pts:b.pts}});
    const add=(r,f,a)=>{if(!r)return;r.o++;r.gf+=f;r.ga+=a;r.gd=r.gf-r.ga;if(f>a){r.w++;r.pts+=3}else if(f===a){r.d++;r.pts+=1}else r.l++};
    plan.matches.forEach((m,i)=>{add(R[m.t1],cur[i][0],cur[i][1]);add(R[m.t2],cur[i][1],cur[i][0])});
    return plan.g.map(ti=>R[ti]).sort(cmp)}

  /* Plan: haftanın simüle edilen maçları + gol olayları (hafta tohumlu, deterministik, dakika yok, ≥250 ms aralık) */
  function buildPlan(s,ctx){
    const sim=ensureSim(s),w=sim.w,gi=ctx.gi,totW=totWeeks(s.cfg);
    if(w!==ctx.w0+1)return null;
    const wk=(sim.gm[gi]||[])[w-1];
    const matches=(Array.isArray(wk)?wk:[]).filter(a=>Array.isArray(a)&&a.length>=4).map(a=>({t1:a[0],t2:a[1],g1:+a[2]||0,g2:+a[3]||0}));
    let other=0;
    Object.keys(sim.gm).forEach(k=>{if(+k!==gi){const x=sim.gm[k]&&sim.gm[k][w-1];if(Array.isArray(x))other+=x.length}});
    const base=Object.create(null);ctx.before.forEach(r=>{base[r.ti]=r});
    const rng=rng32((Math.imul(w,2654435761)^Math.imul(gi+1,40503)^0x5bd1e995)>>>0);
    const evs=[];
    matches.forEach((m,i)=>{for(let k=0;k<m.g1;k++)evs.push([i,0]);for(let k=0;k<m.g2;k++)evs.push([i,1])});
    for(let i=evs.length-1;i>0;i--){const j=Math.floor(rng()*(i+1)),t=evs[i];evs[i]=evs[j];evs[j]=t}
    const G=evs.length;let dur=4000,ev=[];
    if(G){
      dur=DMIN+Math.floor(rng()*(DMAX-DMIN+1));
      const need=T0+TAIL+(Math.ceil(G*1.12)-1)*SLOT;
      if(need>dur)dur=Math.min(need,Math.max(DMAX,T0+TAIL+(G-1)*SLOT));
      const K=Math.floor((dur-T0-TAIL)/SLOT)+1,idx=[];
      for(let i=0;i<K;i++)idx.push(i);
      for(let i=0;i<G;i++){const j=i+Math.floor(rng()*(K-i)),t=idx[i];idx[i]=idx[j];idx[j]=t}
      const sl=idx.slice(0,G).sort((a,b)=>a-b);
      ev=evs.map((e,i)=>({t:T0+sl[i]*SLOT,m:e[0],sd:e[1]}));
    }
    const g=(s.G[gi]||[]).slice(),bRank=Object.create(null);
    ctx.before.forEach((r,i)=>{bRank[r.ti]=i+1});
    return{gi,w,totW,fin:w>=totW,g,base,matches,ev,dur,other,bRank,before:ctx.before,lines:linesOf(s,g.length)}}

  /* Doğrulama: animasyonun bittiği sıralama = calcGroupTable sonrası gerçek tablo (sıra + puan/averaj/gol/maç) */
  function verify(s,ctx){
    const plan=buildPlan(s,ctx);if(!plan)return null;
    const live=liveRows(plan,plan.matches.map(m=>[m.g1,m.g2]),grpCmp(s)),real=calcGroupTable(s,plan.gi);
    const ok=live.length===real.length&&live.every((r,i)=>{const q=real[i];return r.ti===q.ti&&r.pts===q.pts&&r.gd===q.gd&&r.gf===q.gf&&r.o===q.o});
    return{ok,live:live.map(r=>r.ti),real:real.map(r=>r.ti),plan}}

  /* ---------- Canlı bilgi satırı ve özet metinleri ---------- */
  function liveInfo(s,plan,rows){
    if(s.my==null||!rows.length){const t=rows[0];return{t:t?`Lider ${T[t.ti].n} · ${t.pts} puan`:"",k:""}}
    const idx=rows.findIndex(r=>r.ti===s.my);if(idx<0)return{t:"",k:""};
    const r=idx+1,me=rows[idx];let Ln=null,d=99;
    plan.lines.forEach(x=>{const dd=r<=x.at?x.at-r:r-(x.at+1);if(dd<d){d=dd;Ln=x}});
    let t=`Şu an ${trSin(r)}`,k="";
    const gap=(n,rk)=>n<=0?`${rk}. sıradaki ${T[rows[rk-1].ti].n} ile puan eşitliği`:`${rk}. sıradaki ${T[rows[rk-1].ti].n} ile ${n} puan fark`;
    if(Ln&&d<=1){
      const inside=r<=Ln.at;
      if(inside){const nb=rows[Ln.at];k="in";t+=" · "+gap(me.pts-nb.pts,Ln.at+1)}
      else{const nb=rows[Ln.at-1];k="out";t+=" · "+gap(nb.pts-me.pts,Ln.at)}
    }else if(r>1){const nb=rows[idx-1],n=nb.pts-me.pts;t+=" · "+(n<=0?`önündeki ${T[nb.ti].n} ile puan eşitliği`:`önündeki ${T[nb.ti].n} ile ${n} puan fark`)}
    else if(rows.length>1){const nb=rows[1],n=me.pts-nb.pts;t+=" · "+(n<=0?`2. sıradaki ${T[nb.ti].n} ile puan eşitliği`:`2. sıradaki ${T[nb.ti].n} ile ${n} puan önde`)}
    return{t,k}}

  function statusOf(s,plan,b,a){
    if(isLg(s.cfg)||!plan.lines.length)return null;
    const zb=zoneOf(s,plan,b),za=zoneOf(s,plan,a),ucl=isUcl(s.cfg),fin=plan.fin;
    if(ucl){
      if(za<zb)return za===0?{t:"İlk 8’e girdin",k:"up"}:{t:"Elenme hattından çıktın · Play-Off hattındasın",k:"up"};
      if(za>zb)return za===1?{t:"Play-Off’a düştün",k:"dn"}:{t:fin?"Elendin":"Elenme hattına düştün",k:"dn"};
      return za===0?{t:"İlk 8’deki yerini korudun",k:"up"}:za===1?{t:"Play-Off hattındasın",k:"eq"}:{t:fin?"Elendin":"Elenme hattındasın",k:"dn"}}
    if(za<zb)return{t:fin?"Gruptan çıktın":"Gruptan çıkma hattına girdin",k:"up"};
    if(za>zb)return{t:fin?"Grupta elendin":"Gruptan çıkma hattının dışına düştün",k:"dn"};
    return za===0?{t:fin?"Gruptan çıktın":"Gruptan çıkma hattındasın",k:"up"}:{t:fin?"Grupta elendin":"Gruptan çıkma hattının dışındasın",k:"dn"}}

  const koOpp=(s,rd)=>{const p=((ensureSim(s).ko||{})[rd]||[]).find(x=>x&&(x.t1===s.my||x.t2===s.my));if(!p)return null;const o=p.t1===s.my?p.t2:p.t1;return o!=null&&T[o]?o:null};
  /* Son hafta: lig aşaması sonucu + kurulan eleme / play-off durumu (simNextWeek'in kurduğu veriden okunur, değiştirilmez) */
  function finalHtml(s,plan,real){
    const c=s.cfg,L1=[],champ=real[0];
    if(s.my!=null){
      const rk=real.findIndex(r=>r.ti===s.my)+1;
      if(isUcl(c)){
        L1.push(`Lig aşamasını ${rk}. bitirdin`);
        if(rk<=8)L1.push("Doğrudan Son 16’dasın · rakibin Play-Off galibi");
        else if(rk<=24){const o=koOpp(s,"Play-Off");L1.push("Play-Off turundasın"+(o!=null?" · rakibin "+T[o].n:""))}
        else L1.push("Eleme turuna kalamadın");
      }else if(isLg(c)){
        L1.push(`Ligi ${rk}. bitirdin`);
        if(champ)L1.push(`Şampiyon: ${T[champ.ti].n}`);
      }else{
        const rd=(typeof rds==="function"?rds(c).filter(x=>x!=="Grup")[0]:null);
        if(s.gq){const o=rd?koOpp(s,rd):null;L1.push(`Gruptan ${rk}. çıktın · Eleme turundasın`+(o!=null?" · rakibin "+T[o].n:""))}
        else L1.push(`Grupta ${rk}. kaldın · Eleme turuna çıkamadın`);
      }
    }else if(champ)L1.push(`${isLg(c)?"Şampiyon":"Grup lideri"}: ${T[champ.ti].n}`);
    return L1.length?`<div class="wn-fin">${L1.map(x=>`<div>${esc(x)}</div>`).join("")}</div>`:""}

  function sumHtml(s,plan,real){
    const my=s.my,bi=plan.before.findIndex(r=>r.ti===my),ai=real.findIndex(r=>r.ti===my);let h="";
    if(my!=null&&ai>=0&&bi>=0){
      const b=bi+1,a=ai+1,d=b-a,row=real[ai],cls=d>0?"up":d<0?"dn":"eq",ch=d>0?"▲"+d:d<0?"▼"+(-d):"＝";
      h+=`<div class="wn-big"><span>${b}.</span><i aria-hidden="true">→</i><span>${a}.</span><b class="wn-ch ${cls}">${ch}</b></div>`;
      const stt=statusOf(s,plan,b,a);
      if(stt)h+=`<div class="wn-stt ${stt.k}">${esc(stt.t)}</div>`;
      h+=`<div class="wn-sm">${row.pts} puan · averaj ${gdTxt(row.gd)} · ${row.o} maç</div>`;
    }else if(real[0])h+=`<div class="wn-stt eq">Lider: ${nm(real[0].ti)} · ${real[0].pts} puan</div>`;
    if(plan.fin)h+=finalHtml(s,plan,real);
    if(plan.other)h+=`<div class="wn-sm">+${plan.other} maç diğer gruplarda oynandı</div>`;
    return h}

  /* ---------- Görünüm ---------- */
  const restart=(el,c)=>{if(!el)return;el.classList.remove(c);void el.offsetWidth;el.classList.add(c)};
  function build(s,plan,reduced){
    const mt=plan.matches,n=plan.g.length;
    const gl=isUcl(s.cfg)?"Lig Aşaması":isLg(s.cfg)?"Lig":(s.G.length>1?"Grup "+GL(plan.gi):"Grup");
    const tiles=mt.map((m,i)=>`<div class="wn-t" data-m="${i}" role="img" aria-label="${nm(m.t1)} – ${nm(m.t2)}"><span class="wn-c">${badge(m.t1,18)}</span><b class="wn-s"><span class="wn-g">0</span><i>-</i><span class="wn-g">0</span></b><span class="wn-c">${badge(m.t2,18)}</span></div>`).join("");
    const rowsH=plan.g.map(ti=>`<div class="wn-r${ti===s.my?" me":""}" data-ti="${ti}" style="transform:translateY(${((plan.bRank[ti]||1)-1)*H}px)"><div class="wn-ri"><span class="wn-rk"></span><span class="wn-dl"></span>${badge(ti,20)}<span class="wn-nm">${nm(ti)}</span><span class="wn-gd"></span><b class="wn-pt"></b></div></div>`).join("");
    const lnH=plan.lines.map(x=>`<div class="wn-ln" style="transform:translateY(${x.at*H}px)"><i>${esc(x.l)}</i></div>`).join("");
    const root=document.createElement("div");
    root.className="wn"+(reduced?" wn-still":"");root.id="wn";
    root.setAttribute("role","dialog");root.setAttribute("aria-modal","true");root.setAttribute("aria-label","Hafta Gecesi");
    root.setAttribute("data-a","wnskip");
    root.innerHTML=`<div class="wn-hd"><div class="wn-tt"><b>Hafta Gecesi</b><span>${plan.w}. Hafta · ${esc(gl)}</span></div><button class="btn wn-bt" data-a="wnskip">Atla</button></div>`
      +`<div class="wn-pg" aria-hidden="true"><i></i></div>`
      +(mt.length?`<div class="wn-sb" style="grid-template-columns:repeat(${Math.min(3,mt.length)},1fr)">${tiles}</div>`:"")
      +(plan.other?`<div class="wn-ot">+${plan.other} maç · diğer gruplarda</div>`:"")
      +`<div class="wn-lv" aria-live="polite"></div>`
      +`<div class="wn-sc"><div class="wn-tb" style="height:${n*H}px">${rowsH}${lnH}</div></div>`;
    return root}

  function initRefs(l){
    l.rowEl=Object.create(null);l.cache=Object.create(null);
    [...l.root.querySelectorAll(".wn-r")].forEach(el=>{
      const ti=+el.getAttribute("data-ti");
      l.rowEl[ti]={el,ri:el.querySelector(".wn-ri"),rk:el.querySelector(".wn-rk"),dl:el.querySelector(".wn-dl"),gd:el.querySelector(".wn-gd"),pt:el.querySelector(".wn-pt")}});
    l.tiles=[...l.root.querySelectorAll(".wn-t")].map(el=>{const g=[...el.querySelectorAll(".wn-g")];return{el,g}});
    l.info=l.root.querySelector(".wn-lv");l.bar=l.root.querySelector(".wn-pg i");l.btn=l.root.querySelector(".wn-bt");l.sc=l.root.querySelector(".wn-sc")}

  /* Satırları yerleştirir: yalnız transform (FLIP benzeri kayma) + metin; değişmeyen alanlara dokunmaz */
  function paint(l,rows){
    const s=l.s,plan=l.plan;let myMoved=false;
    rows.forEach((r,i)=>{
      const o=l.rowEl[r.ti];if(!o)return;
      const c=l.cache[r.ti]||(l.cache[r.ti]={}),rk=i+1,prev=c.rk;
      if(prev!==rk){
        c.rk=rk;o.el.style.transform=`translateY(${i*H}px)`;o.rk.textContent=rk;
        const dd=(plan.bRank[r.ti]||rk)-rk;
        o.dl.textContent=dd>0?"▲"+dd:dd<0?"▼"+(-dd):"";o.dl.className="wn-dl"+(dd>0?" up":dd<0?" dn":"");
        const z=zoneOf(s,plan,rk);o.el.className="wn-r"+(r.ti===s.my?" me":"")+(z===0?" za":z===1?" zb":z===2?" zc":"");
        if(prev!==undefined&&(prev>rk||r.ti===s.my))restart(o.ri,"fl");
        if(r.ti===s.my)myMoved=true}
      if(c.pt!==r.pts){c.pt=r.pts;o.pt.textContent=r.pts}
      if(c.gd!==r.gd){c.gd=r.gd;o.gd.textContent=gdTxt(r.gd)}});
    return myMoved}

  function keepMeVisible(l,rows){
    if(l.s.my==null||!l.sc)return;
    const i=rows.findIndex(r=>r.ti===l.s.my);if(i<0)return;
    const ch=+l.sc.clientHeight||0,st0=+l.sc.scrollTop||0,y=i*H;
    if(ch&&(y<st0+H||y>st0+ch-2*H))l.sc.scrollTop=Math.max(0,y-ch/2)}

  function showInfo(l,rows){
    const r=liveInfo(l.s,l.plan,rows);
    l.info.className="wn-lv"+(r.k?" "+r.k:"");l.info.textContent=r.t}

  function clearTm(l){if(l&&l.tm!==null){clearTimeout(l.tm);l.tm=null}}
  const myRank=(l,rows)=>l.s.my==null?0:rows.findIndex(r=>r.ti===l.s.my)+1;

  function goal(l,e){
    const cur=l.cur[e.m];cur[e.sd]++;
    const tl=l.tiles[e.m];
    if(tl){tl.g[e.sd].textContent=cur[e.sd];restart(tl.g[e.sd],"bump");restart(tl.el,"goal")}
    const rows=liveRows(l.plan,l.cur,l.cmp);paint(l,rows);
    showInfo(l,rows);
    const rk=myRank(l,rows);
    if(l.rk&&rk&&rk!==l.rk){
      const t=now();
      if(t-l.vib>600&&!rm()){l.vib=t;safeCall(()=>navigator.vibrate&&navigator.vibrate(12))}
      keepMeVisible(l,rows)}
    l.rk=rk}

  function tick(l){
    if(L!==l||l.done)return;
    l.tm=null;
    const e=l.plan.ev[l.k];if(!e){finish(l,false);return}
    l.last=now();l.k++;goal(l,e);
    if(l.k<l.plan.ev.length)sched(l,l.plan.ev[l.k].t);
    else l.tm=setTimeout(()=>{l.tm=null;finish(l,false)},Math.max(TAIL,l.plan.dur-(now()-l.t0)))}
  function sched(l,t){
    const n=now(),d=Math.max(0,t-(n-l.t0),SLOT-(n-l.last));
    l.tm=setTimeout(()=>tick(l),d)}
  /* Başlama düdüğü: tüm maçlar 0-0 (beraberlik 1 puan) → canlı tablo kayar, sonra goller akar */
  function kickoff(l){
    if(L!==l||l.done)return;
    l.tm=null;
    if(l.bar){l.bar.style.transition="transform "+l.plan.dur+"ms linear";l.bar.style.transform="scaleX(1)"}
    const rows=liveRows(l.plan,l.cur,l.cmp);paint(l,rows);showInfo(l,rows);l.rk=myRank(l,rows);keepMeVisible(l,rows);
    l.t0=now()-KICK;l.last=-1e9;
    if(l.plan.ev.length)sched(l,l.plan.ev[0].t);
    else l.tm=setTimeout(()=>{l.tm=null;finish(l,false)},Math.max(TAIL,l.plan.dur-KICK))}

  /* Final: gerçek tabloya birebir oturur. Canlı hesap ayrışırsa gerçek tabloya zorlanır ve elog'a yazılır */
  function finish(l,skipped){
    if(L!==l||l.done)return;
    clearTm(l);l.done=true;
    const s=l.s,plan=l.plan;
    try{
      const real=calcGroupTable(s,plan.gi);
      plan.matches.forEach((m,i)=>{l.cur[i]=[m.g1,m.g2];const tl=l.tiles[i];if(tl){tl.g[0].textContent=m.g1;tl.g[1].textContent=m.g2}});
      const live=liveRows(plan,l.cur,l.cmp);
      const same=live.length===real.length&&live.every((r,i)=>r.ti===real[i].ti&&r.pts===real[i].pts&&r.gd===real[i].gd);
      if(!same)elog("gecesi","sıralama uyuşmazlığı: gerçek tabloya oturtuldu","w"+plan.w+"/g"+plan.gi);
      paint(l,real);keepMeVisible(l,real);
      if(l.bar){l.bar.style.transition="none";l.bar.style.transform="scaleX(1)"}
      l.info.className="wn-lv wn-sum";l.info.innerHTML=sumHtml(s,plan,real);
      if(l.btn){l.btn.setAttribute("data-a","wnclose");l.btn.textContent="Kapat";l.btn.className="btn p wn-bt";if(l.btn.focus)safeCall(()=>l.btn.focus({preventScroll:true}))}
      l.root.removeAttribute("data-a");
      const mr=myRank(l,real),b=plan.bRank[s.my];
      if(!skipped&&mr&&b&&mr!==b&&!rm())safeCall(()=>navigator.vibrate&&navigator.vibrate(20));
    }catch(e){elog("gecesi",e&&e.message,"finish")}}

  function onVis(e){if(L&&!L.done&&(document.hidden||(e&&e.type==="pagehide")))finish(L,true)}
  function onKey(e){if(!L||!e||e.key!=="Escape")return;if(L.done)close();else finish(L,true)}
  function close(){
    const l=L;L=null;if(!l)return;
    clearTm(l);
    safeCall(()=>document.removeEventListener("visibilitychange",l.onVis));
    safeCall(()=>document.removeEventListener("keydown",l.onKey));
    safeCall(()=>removeEventListener("pagehide",l.onVis));
    safeCall(()=>l.root.remove());
    safeCall(()=>document.body.classList.remove("wn-lock"));
    safeCall(()=>{const f=l.prevFocus;if(f&&f.focus&&document.contains(f))f.focus({preventScroll:true})})}

  /* simNextWeek BAŞARIYLA döndükten, durum kaydedildikten ve render edildikten sonra çağrılır. "Önce…" uyarısı/null/aynı hafta → açılmaz */
  function open(s,ctx,msg){
    try{
      if(L)close();
      if(!s||!ctx||s.res||store.wn===0||(msg&&/^Önce/.test(String(msg))))return false;
      const plan=buildPlan(s,ctx);if(!plan)return false;
      const reduced=!!rm(),root=build(s,plan,reduced);
      const l={s,plan,ctx,root,cur:plan.matches.map(()=>[0,0]),k:0,tm:null,done:false,t0:0,last:-1e9,vib:0,rk:0,cmp:grpCmp(s),prevFocus:document.activeElement};
      l.onVis=onVis;l.onKey=onKey;
      L=l;
      document.body.appendChild(root);document.body.classList.add("wn-lock");
      initRefs(l);
      safeCall(()=>document.addEventListener("visibilitychange",l.onVis));
      safeCall(()=>document.addEventListener("keydown",l.onKey));
      safeCall(()=>addEventListener("pagehide",l.onVis));
      const before=plan.before;
      if(reduced||!plan.matches.length){finish(l,true);return true}
      paint(l,before);showInfo(l,before);keepMeVisible(l,before);
      if(l.btn&&l.btn.focus)safeCall(()=>l.btn.focus({preventScroll:true}));
      l.tm=setTimeout(()=>kickoff(l),KICK);
      return true
    }catch(e){elog("gecesi",e&&e.message,"open");close();return false}}

  function act(a){if(!L)return;if(a==="wnclose")close();else if(a==="wnskip"&&!L.done)finish(L,true)}
  const state=()=>({open:!!L,done:L?L.done:null,timer:!!(L&&L.tm!==null)});

  return{prep,open,act,close,verify,state,trSin}
})();
