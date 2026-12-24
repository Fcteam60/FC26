/* ---------- AVRUPA DÖNGÜSÜ: Konferans → Avrupa → ŞL (1 tam sezon) ---------- */
const LOOP_KEYS=["uecl","uel","ucl"],LOOP_LBL=["co","eu","cl"];
const loopNm=k=>CUP_PRESETS.find(p=>p.id===LOOP_KEYS[k]).name;
const loopLast=()=>{for(let i=store.seasons.length-1;i>=0;i--)if(store.seasons[i].loop)return store.seasons[i];return null};
function loopStart(){
  const n=T.map((t,i)=>i).sort((a,b)=>V(T[b])-V(T[a])).map(i=>T[i].n);
  /* Konferans: ŞL ve AL dışında kalanların her güç bandından. Güç sırası 36 dilime bölünür, her dilimden 1 takım */
  const rest=n.slice(56),co=Array.from({length:36},(_,i)=>{const lo=Math.floor(i*rest.length/36),hi=Math.floor((i+1)*rest.length/36);return rest[lo+Math.floor(Math.random()*(hi-lo))]});
  const pool=rest.filter(x=>!co.includes(x));
  for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
  return{c:1,k:0,cl:n.slice(0,28),eu:n.slice(28,56),co,pool};
}
/* Döngü turnuvaları normal sezon sırasında numaralanır, sonunda (d) taşır */
const isBlank=x=>!x.loop&&!x.res&&x.my==null&&!x.G&&!(x.mt||[]).length&&!(x.pl||[]).length;
function loopRenumber(){
  const auto=/^(?:Sezon (\d+)(?: \(d\))?|D\d+ · .+)$/,first=store.seasons.findIndex(x=>x.loop);
  if(first<0)return;
  let n=Math.max(0,...store.seasons.slice(0,first).map(x=>{const m=auto.exec(x.name||"");return m&&m[1]?+m[1]:0}));
  const own=auto.exec(store.seasons[first].name||"");
  if(!n&&own&&own[1])n=+own[1]-1;
  store.seasons.slice(first).forEach(x=>{if(auto.test(x.name||""))x.name="Sezon "+(++n)+(x.loop?" (d)":"")});
  store.nx=n;
}
/* Döngü Karnesi: her döngüde üç kupada yönettiğin takım ve vardığın yer */
function loopKarneHtml(){
  const L=store.seasons.filter(x=>x.loop);
  if(!L.length)return"";
  const cs=[...new Set(L.map(x=>x.loop.c))].reverse();
  const won=s=>!!s&&!!s.res&&s.my!=null&&s.res.ch===s.my;
  const body=cs.map(c=>{
    const by=LOOP_KEYS.map((_,k)=>L.filter(x=>x.loop.c===c&&x.loop.k===k).pop());
    const rows=by.map((s,k)=>{
      const my=s&&s.my!=null&&T[s.my]?s.my:null;
      const txt=!s?"Henüz oynanmadı":my==null?(s.res?"Takımsız tamamlandı":"Takım seçilmedi"):!s.res?"Devam ediyor":won(s)?"Şampiyon":rlb(s.res,s.cfg,s.grk);
      return`<li class="${won(s)?"win":""}">${my!=null?badge(my,28):`<i class="lk-no" aria-hidden="true"></i>`}<span><b>${esc(loopNm(k))}${my!=null?" · "+esc(T[my].n):""}</b><small>${esc(txt)}</small></span></li>`;
    }).join("");
    const n=by.filter(won).length;
    return`<section class="lk-c"><h4>Döngü ${c}<em>${n===3?"Üçleme!":n+"/3 kupa"}</em></h4><ul>${rows}</ul></section>`;
  }).join("");
  const tot=L.filter(won).length;
  return uvFold("lkr","gold","shield","Döngü Karnesi","Üç kupadaki yolculuğun",tot+" kupa",body);
}
/* Gerçekte kim yükseldi/düştü: sıradaki turnuvanın kayıtlı listesinden (ülke takasları geri alınarak). Sıradaki yoksa tablodan */
function loopActual(s){
  const L=store.seasons.filter(x=>x.loop),nx=L[L.indexOf(s)+1],k=s.loop.k;
  if(!nx||nx.loop.k!==(k+1)%3||nx.loop.c!==(k===2?s.loop.c+1:s.loop.c))return withSn(s,()=>loopMoves(s));
  const a=loopNorm(cp(s.loop)),b=loopNorm(cp(nx.loop));
  [...(b.sw||[])].reverse().forEach(([o,i])=>["cl","eu","co","pool"].forEach(key=>{b[key]=b[key].map(n=>n===o?i:n===i?o:n)}));
  const moved=to=>a[LOOP_LBL[k]].filter(n=>b[to].includes(n));
  return{up:k<2?moved(LOOP_LBL[k+1]):[],down:moved(["pool","co","eu"][k])};
}
/* Kulüp Katsayısı: son 3 döngü; galibiyet 2, beraberlik 1, tur atlama 1; ŞL tam, Avrupa %75, Konferans %50 */
const LOOP_W=[.5,.75,1];
function loopCoef(){
  const L=store.seasons.filter(x=>x.loop&&x.res);
  const last=Math.max(0,...L.map(x=>x.loop.c)),pts=new Map();
  L.filter(x=>x.loop.c>last-3).forEach(s=>withSn(s,()=>{
    const add=(i,v)=>{if(T[i])pts.set(T[i].n,(pts.get(T[i].n)||0)+v*LOOP_W[s.loop.k])};
    (s.G||[]).forEach((g,gi)=>calcGroupTable(s,gi).forEach(r=>add(r.ti,2*r.w+r.d)));
    Object.values((s.sim&&s.sim.ko)||{}).forEach(ps=>(ps||[]).forEach(p=>{
      if(!p||p.w==null)return;
      const two=Array.isArray(p.leg1)&&Array.isArray(p.leg2);
      (two?[p.leg1,p.leg2]:[[p.g1,p.g2]]).forEach(([a,b])=>{
        if(a==null||b==null)return;
        if(+a===+b){add(p.t1,1);add(p.t2,1)}else add(+a>+b?p.t1:p.t2,2);
      });
      add(p.w,1);
    }));
  }));
  return[...pts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],"tr"));
}
/* Asansör: gerçek hareketler; ülke sınırı takasları sayılmaz */
function loopLifts(){
  const L=store.seasons.filter(x=>x.loop),up=new Map(),down=new Map();
  const inc=(m,n)=>m.set(n,(m.get(n)||0)+1);
  L.forEach(s=>{
    if(!s.res)return;
    const m=loopActual(s);
    m.up.forEach(n=>inc(up,n));m.down.forEach(n=>inc(down,n));
  });
  /* ŞL'de kalıcı: en az 2 ŞL oynanmış ve hepsinde yer almış, hiç düşmemiş */
  const cl=L.filter(x=>x.loop.k===2&&x.res).map(x=>loopNorm(cp(x.loop)).cl);
  const stay=cl.length>1?cl[0].filter(n=>!down.has(n)&&cl.every(a=>a.includes(n))):[];
  const top=m=>[...m].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],"tr")).slice(0,5);
  return{up:top(up),down:top(down),stay};
}
function loopStatsHtml(){
  const done=store.seasons.filter(x=>x.loop&&x.res);
  if(!done.length)return"";
  const hm=st.hm||{};
  const row=(n,v,pre)=>{const i=ixOf(n),mine=done.some(s=>s.my!=null&&T[s.my]&&T[s.my].n===n);
    return`<li class="${mine?"win":""}">${pre||""}${i!=null&&T[i]?badge(i,22):""}<span><b>${esc(n)}</b></span><em>${v}</em></li>`};
  let coef="",lift="";
  /* Hesap ağır olduğu için yalnızca kart açıkken yapılır */
  if(hm.lkc){
    const full=new Set(done.filter(x=>x.loop.k===2).map(x=>x.loop.c)).size;
    coef=`<section class="lk-c">${full<3?`<p class="note" style="margin-top:0">Geçici: ${full}/3 döngü tamamlandı.</p>`:""}<ul>${loopCoef().slice(0,15).map(([n,v],i)=>row(n,v.toLocaleString("tr-TR"),`<i class="lk-rk">${i+1}</i>`)).join("")}</ul><p class="note">Galibiyet 2, beraberlik 1, tur atlama 1 puan. Avrupa %75, Konferans %50. Renkli satır: yönettiğin kulüp.</p></section>`;
  }
  if(hm.lka){
    const m=loopLifts(),grp=(t,a)=>a.length?`<section class="lk-c"><h4>${t}</h4><ul>${a.join("")}</ul></section>`:"";
    lift=grp("En çok yükselen",m.up.map(([n,v])=>row(n,v+" kez")))+grp("En çok düşen",m.down.map(([n,v])=>row(n,v+" kez")))+grp(`ŞL’den hiç inmeyen (${m.stay.length})`,m.stay.slice(0,10).map(n=>row(n,"")));
  }
  return uvFold("lkc","gold","trophy","Kulüp Katsayısı","Son 3 döngünün sıralaması","İlk 15",coef)+uvFold("lka","emr","up","Asansör Takımları","En çok çıkan ve inen kulüpler",done.length+" turnuva",lift);
}
/* Geçmiş › Sezonlar: kapanır açılır döngü geçmişi (döngü seç → kupaya dokun) */
function loopHistoryHtml(){
  const L=store.seasons.filter(x=>x.loop);
  if(!L.length)return"";
  const hm=st.hm||{},cs=[...new Set(L.map(x=>x.loop.c))],sel=cs.includes(st.lhc)?st.lhc:cs[cs.length-1];
  const blanks=store.seasons.filter(x=>isBlank(x)&&x.id!==store.cur).length;
  const team=n=>{const i=ixOf(n);return`<li>${i!=null&&T[i]?badge(i,18):""}<span>${esc(n)}</span></li>`};
  const group=(cls,ic,t,a)=>`<div class="lh-grp ${cls}"><h4><i aria-hidden="true">${ic}</i>${t}</h4><ul>${a.map(team).join("")}</ul></div>`;
  const list=L.filter(x=>x.loop.c===sel);
  const lastDone=[...list].reverse().find(x=>x.res);
  const cups=list.map(s=>{
    const k=s.loop.k,key=LOOP_KEYS[k],done=!!s.res;
    const ch=done&&s.res.ch!=null&&T[s.res.ch]?s.res.ch:null;
    /* "lhx": açık/kapalı durumu varsayılandan farklı */
    const open=done&&((s===lastDone)!==!!hm["lhx"+s.id]);
    const head=`<span class="lh-top"><span class="lh-ic"><img src="./cups/${key}.png?v=${VER}" alt=""></span><span class="lh-t"><b>${esc(loopNm(k))}</b><small>${esc(s.name)}</small></span>`+
      (done?`<span class="lh-chev" aria-hidden="true">${UICO.chev}</span>`:`<span class="lh-live">Devam ediyor</span>`)+`</span>`+
      (ch!=null?`<span class="lh-ch">${badge(ch,32)}<span><b>${esc(T[ch].n)}</b><small>Şampiyon</small></span></span>`:"");
    let body="";
    if(open){
      const m=loopActual(s);
      body=`<div class="lh-body">${k<2?group("up","▲",loopNm(k+1)+"’ne yükselen",m.up):""}${group("down","▼",k===0?"Rezerve düşen":k===1?"Konferans’a düşen":"Avrupa’ya düşen",m.down)}${(s.loop.sw||[]).length?`<p class="lh-sw">Ülke sınırı: ${esc(loopSwapTxt(s.loop))}</p>`:""}</div>`;
    }
    return`<section class="lh-cup ${key}${open?" open":""}">${done?`<button class="lh-hd" data-a="hm" data-k="lhx${s.id}" aria-expanded="${open}">${head}</button>`:`<div class="lh-hd">${head}</div>`}${body}</section>`;
  }).join("");
  const tabs=cs.length>1?`<div class="lh-tabs">${[...cs].reverse().map(c=>`<button class="chip ${c===sel?"on":""}" data-a="lhc" data-v="${c}">Döngü ${c}</button>`).join("")}</div>`:"";
  const foot=blanks?`<div class="lh-foot"><button class="btn pset-sec" data-a="loopclean">${blanks} boş sezonu temizle</button></div>`:"";
  return loopKarneHtml()+loopStatsHtml()+uvFold("lh","gold","trophy","Döngü Geçmişi","Yükselen ve düşenler",`Döngü ${cs[cs.length-1]}`,tabs+cups+foot);
}
/* Üç kupada da ülke başına en fazla 10 takım: fazlalık, alt listedeki en güçlü uygun takımla yer değiştirir.
   Yeni yükselenler korunur; önce aynı kupada en son sırada bitiren eski takım çıkar. */
const LOOP_CAP=10,LOOP_DOWN={cl:["eu","co","pool"],eu:["co","pool"],co:["pool"]};
function loopCap(w){
  const cur=LOOP_LBL[w.k],by=new Map(T.map(t=>[t.n,t])),keep=new Set(w.up||[]);
  const num=c=>w[cur].filter(n=>by.get(n)&&by.get(n).c===c).length;
  w.sw=[];
  /* Kim çıkar: aynı kupanın son turnuvasında en altta bitiren. Orada oynamayanlarda güç sırası */
  const prev=[...store.seasons].reverse().find(x=>x.loop&&x.loop.k===w.k&&x.res);
  const place=new Map(prev?withSn(prev,()=>calcGroupTable(prev,0).map((r,i)=>[T[r.ti].n,i+1])):[]);
  for(;;){
    const over=w[cur].find(n=>by.get(n)&&num(by.get(n).c)>LOOP_CAP);
    if(!over)return w;
    const c=by.get(over).c;
    const out=w[cur].filter(n=>by.get(n)&&by.get(n).c===c).sort((a,b)=>(keep.has(a)-keep.has(b))||(place.get(b)||0)-(place.get(a)||0)||V(by.get(a))-V(by.get(b)))[0];
    let inn=null,from=null;
    for(const k of LOOP_DOWN[cur]){
      inn=w[k].filter(n=>by.get(n)&&by.get(n).c!==c&&num(by.get(n).c)<LOOP_CAP).sort((a,b)=>V(by.get(b))-V(by.get(a)))[0];
      if(inn){from=k;break}
    }
    if(!inn)return w;
    w[cur][w[cur].indexOf(out)]=inn;w[from][w[from].indexOf(inn)]=out;
    w.sw.push([out,inn]);
  }
}
const loopSwapTxt=w=>(w.sw||[]).map(([o,i])=>`${o} çıktı, ${i} girdi`).join("; ");
/* İlk 8 (kupayı kazanan geride kaldıysa ilk 7 + şampiyon) ve son 8 */
function loopMoves(s){
  const rank=calcGroupTable(s,0).map(r=>r.ti),ch=s.res.ch;
  let up=rank.slice(0,8);
  if(ch!=null&&!up.includes(ch))up=rank.slice(0,7).concat(ch);
  return{up:up.map(i=>T[i].n),down:rank.slice(-8).map(i=>T[i].n)};
}
/* Kayıtlı listelerde eski takım adı kalmışsa güncel ada çevir (ALIAS) */
function loopNorm(w){
  const f=n=>{const i=ixOf(n);return i!==undefined&&T[i]?T[i].n:n};
  ["cl","eu","co","pool","up"].forEach(k=>{if(Array.isArray(w[k]))w[k]=w[k].map(f)});
  if(Array.isArray(w.sw))w.sw=w.sw.map(p=>p.map(f));
  return w;
}
function loopNext(s){
  const w=loopNorm(cp(s.loop)),k=w.k,m=loopMoves(s),up=k<2?m.up:[],cur=LOOP_LBL[k];
  w[cur]=w[cur].filter(n=>!up.includes(n)&&!m.down.includes(n));
  if(k===0){w.eu=w.eu.concat(up);w.pool=w.pool.concat(m.down)}
  if(k===1){w.cl=w.cl.concat(up);w.co=w.co.concat(m.down)}
  if(k===2){w.eu=w.eu.concat(m.down);w.co=w.co.concat(w.pool.slice(0,8));w.pool=w.pool.slice(8);w.c++}
  w.k=(k+1)%3;
  w.up=up;
  return w;
}
/* Döngü turnuvasının kupası sabittir: format ve kurallar her zaman sıradaki kupanın şablonundan gelir */
function loopApplyCfg(s){
  const p=CUP_PRESETS.find(x=>x.id===LOOP_KEYS[s.loop.k]);
  s.cfg=cp(p.cfg);fixC(s.cfg);
  s.rl=Object.assign(cp(DEFR),cp(p.rl),{rg:"all",gmin:0,gmax:99,cap:LOOP_CAP});
  s.cup=p.id;
}
/* Kilidi açılmış döngü turnuvası (eski kayıtlar): şablon seçimi yok, yalnızca yeniden onay */
const loopSetupView=s=>psetCard("trophy","emr",esc(loopNm(s.loop.k)),esc(s.name)+" · döngü turnuvası","Sabit format",
  `<div class="note" style="margin:0 0 10px">Döngüde kupa ve kurallar değiştirilemez. Onayladığında ${esc(loopNm(s.loop.k))} şablonu yüklenir.</div>`+
  `<button class="btn p pset-pri" data-a="lock" style="width:100%">✓ Kurulumu Onayla</button>`);
function loopGo(){
  const last=loopLast();
  if(last&&!last.res){if(store.cur===last.id)return"Önce bu turnuvayı bitir";store.cur=last.id;sync();st.tab=last.lk?1:0;return"Devam eden döngü turnuvasına geçildi"}
  const w=loopCap(last?loopNext(last):loopStart()),P=w[LOOP_LBL[w.k]].map(n=>ixOf(n));
  if(P.length!==36||P.some(i=>i===undefined))return"Döngü kurulamadı: takım listesi uyuşmuyor";
  const cur0=cur(),reuse=isBlank(cur0);
  /* Açık olan sezon boşsa yenisini açma, onu kullan */
  const id=reuse?cur0.id:Math.max(Date.now(),...store.seasons.map(x=>+x.id+1||0)),s=reuse?cur0:mk(id,0,cur0);
  if(reuse)store.seasons.splice(store.seasons.indexOf(cur0),1);
  const auto=/^Sezon (\d+)$/.exec(reuse?s.name:""),no=auto?+auto[1]:nextNo();
  s.name=`Sezon ${no} (d)`;store.nx=Math.max(no,nextNo()-1);
  s.loop=w;loopApplyCfg(s);s.P=P;s.lk=true;s.sn=snapOf(s);s.dn=0;
  store.seasons.push(s);store.cur=id;sync();st.mode=null;st.coopMode=false;st.cpM=null;st.tab=1;
  return s.name+" · "+loopNm(w.k)+" hazır. Takımını rastgele seç"+(w.sw.length?`. Ülke sınırı: ${w.sw.length} takım değişti`:"");
}
function loopCardHtml(){
  const l=loopLast(),k=!l?0:l.res?(l.loop.k+1)%3:l.loop.k;
  const t=!l?"Döngüyü başlat: Konferans Ligi":l.res?`Sıradaki turnuva: ${loopNm(k)}`:`Döngüye devam et: ${loopNm(k)}`;
  const act=!l?"Döngüyü başlat":l.res?"Sıradaki turnuva":"Döngüye devam et";
  const steps=LOOP_KEYS.map((_,i)=>`<i class="${i<k?"done":i===k?"now":""}">${["Konferans","Avrupa","Şampiyonlar"][i]}</i>`).join("");
  return`<button class="lc ${LOOP_KEYS[k]}" data-a="loopgo" aria-label="${t}"><span class="lc-cup"><img src="./cups/${LOOP_KEYS[k]}.png?v=${VER}" alt=""></span><span class="lc-t"><small>${act}</small><b>${esc(loopNm(k))}</b></span><span class="lc-go" aria-hidden="true">${UICO.chev}</span><span class="lc-steps" aria-hidden="true">${steps}</span></button>`;
}
/* Sonuç ekranı: kim yükseldi, kim düştü */
function loopResultHtml(s){
  if(!s.loop||!s.res)return"";
  const m=loopActual(s),k=s.loop.k;
  const row=(t,a)=>`<p style="margin:8px 0"><b>${t}:</b> ${a.map(esc).join(", ")}</p>`;
  return`<div class="kinfo">${k<2?row(loopNm(k+1)+"’ne yükselen",m.up):""}${row(k===0?"Rezerve düşen":k===1?"Sonraki Konferans’a düşen":"Sonraki Avrupa’ya düşen",m.down)}${loopLast()===s?loopCardHtml():""}</div>`;
}
