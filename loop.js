/* ---------- AVRUPA DÖNGÜSÜ: Konferans → Avrupa → ŞL (1 tam sezon) ---------- */
const LOOP_KEYS=["uecl","uel","ucl"],LOOP_LBL=["co","eu","cl"];
const loopNm=k=>CUP_PRESETS.find(p=>p.id===LOOP_KEYS[k]).name;
const loopLast=()=>{for(let i=store.seasons.length-1;i>=0;i--)if(store.seasons[i].loop)return store.seasons[i];return null};
function loopStart(){
  const n=T.map((t,i)=>i).sort((a,b)=>V(T[b])-V(T[a])).map(i=>T[i].n);
  /* Konferans: ŞL ve AL dışında kalanların her güç bandından. Güç sırası 36 dilime bölünür, her dilimden 1 takım */
  const rest=n.slice(72),co=Array.from({length:36},(_,i)=>{const lo=Math.floor(i*rest.length/36),hi=Math.floor((i+1)*rest.length/36);return rest[lo+Math.floor(Math.random()*(hi-lo))]});
  const pool=rest.filter(x=>!co.includes(x));
  for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
  return{c:1,k:0,r:2,cl:n.slice(0,36),eu:n.slice(36,72),co,pool};
}
/* Döngü turnuvaları normal sezon sırasında numaralanır, adında ek işaret taşımaz */
const isBlank=x=>!x.loop&&!x.res&&x.my==null&&!x.G&&!(x.mt||[]).length&&!(x.pl||[]).length;
function loopRenumber(){
  const auto=/^(?:Sezon (\d+)(?: \(d\))?|D\d+ · .+)$/,first=store.seasons.findIndex(x=>x.loop);
  if(first<0)return;
  let n=Math.max(0,...store.seasons.slice(0,first).map(x=>{const m=auto.exec(x.name||"");return m&&m[1]?+m[1]:0}));
  const own=auto.exec(store.seasons[first].name||"");
  if(!n&&own&&own[1])n=+own[1]-1;
  store.seasons.slice(first).forEach(x=>{if(auto.test(x.name||""))x.name="Sezon "+(++n)});
  store.nx=n;
}
/* Kulübe dokununca yolculuk penceresi açan öznitelikler */
const ljA=n=>` data-a="lj" data-v="${esc(n)}" role="button" tabindex="0"`;
document.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.dataset&&e.target.dataset.a==="lj"){e.preventDefault();e.target.click()}});
/* Bir döngünün üç turnuvası: Konferans, Avrupa, ŞL (oynanmayan boş) */
const loopCycle=(c,S=store.seasons)=>LOOP_KEYS.map((_,k)=>S.filter(x=>x.loop&&x.loop.c===c&&x.loop.k===k).pop());
const loopFull=c=>loopCycle(c).every(s=>s&&s.res);
const loopPosterBtn=c=>loopFull(c)?`<button class="btn pset-sec" data-a="dgposter" data-v="${c}" style="width:100%;margin-top:10px">${UICO.trophy}<span>Döngü ${c} Posteri</span></button>`:"";
/* r:2 (v31.25): yükselme/düşme döngü sonunda; ülke sınırı takasları döngünün ilk turnuvasında durur */
const loopSws=(L,w)=>w.r===2?((L.find(x=>x.loop.c===w.c&&x.loop.k===0)||{}).loop||w).sw||[]:w.sw||[];
/* Zirveye Taşıyan: Konferans'ta yönettiğim kulüp sonradan ŞL'ye ulaştı. Ülke sınırı takasıyla girmek sayılmaz, kupayı kazanmak sayılır */
function loopSummit(S){
  const L=S.filter(x=>x.loop);
  return L.some((s,i)=>{
    if(s.loop.k!==0||!s.res||s.my==null||!T[s.my])return false;
    const n=T[s.my].n;
    return L.slice(i+1).some(x=>{
      if(x.loop.k!==2)return false;
      const w=loopNorm(cp(x.loop));
      return w.cl.includes(n)&&(!loopSws(L,w).map(p=>loopNorm({sw:[p]}).sw[0]).some(p=>p[1]===n)||(!!x.res&&!!T[x.res.ch]&&T[x.res.ch].n===n));
    });
  });
}
/* Döngü rozetleri: ilerleme, en iyi döngüdeki turnuva sayısıdır */
function loopBadges(S){
  const cs=[...new Set(S.filter(x=>x.loop).map(x=>x.loop.c))];
  const best=ok=>Math.max(0,...cs.map(c=>loopCycle(c,S).filter(s=>s&&s.res&&s.my!=null&&ok(s)).length));
  const clean=s=>{const t=s.ts||{};return(t.w||0)+(t.d||0)+(t.l||0)>0&&!t.l};
  const B=(id,ic,name,desc,cur,goal)=>({id,ic,name,desc,cur:Math.min(cur,goal),goal,done:cur>=goal});
  return[B("lp_treble","👑","Üçleme","Bir döngüde üç kupayı da kazan.",best(s=>s.res.ch===s.my),3),
    B("lp_unbeat","🛡️","Namağlup Döngü","Bir döngünün üç turnuvasını da hiç yenilmeden tamamla.",best(clean),3),
    B("lp_top","🏔️","Zirveye Taşıyan","Konferans’ta yönettiğin kulüp Şampiyonlar Ligi’ne ulaşsın.",loopSummit(S)?1:0,1)];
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
      const state=!s?"wait":won(s)?"win":s.res?"end":"live";
      return`<li class="${LOOP_KEYS[k]} ${state}"${my!=null?ljA(T[my].n):""}>${my!=null?badge(my,44):`<i class="lk-no" aria-hidden="true"></i>`}<span><i class="lk-comp">${esc(loopNm(k))}</i><b>${my!=null?esc(T[my].n):"—"}</b><small>${esc(txt)}</small>${my!=null&&s.ts&&(s.ts.w||s.ts.d||s.ts.l)?`<small class="lk-st">${s.ts.w||0}G ${s.ts.d||0}B ${s.ts.l||0}M, gol ${s.ts.gf||0}–${s.ts.ga||0}</small>`:""}</span><img class="lk-tr" src="./cups/${LOOP_KEYS[k]}.png?v=${VER}" alt=""></li>`;
    }).join("");
    const n=by.filter(won).length;
    const bar=by.map((s,k)=>`<i class="${LOOP_KEYS[k]}${won(s)?" win":s?" on":""}"></i>`).join("");
    const tt=by.reduce((a,s)=>{if(s&&s.my!=null&&s.ts)["w","d","l","gf","ga"].forEach((k,i)=>a[i]+=s.ts[k]||0);return a},[0,0,0,0,0]);
    const tot=tt[0]+tt[1]+tt[2]?`<p class="lk-tot">Toplam ${tt[0]}G ${tt[1]}B ${tt[2]}M, gol ${tt[3]}–${tt[4]}</p>`:"";
    return`<section class="lk-c lk-run"><h4>Döngü ${c}<em>${n===3?"Üçleme!":n+"/3 kupa"}</em></h4><div class="lk-bar" aria-hidden="true">${bar}</div>${tot}<ul>${rows}</ul>${loopPosterBtn(c)}</section>`;
  }).join("");
  const tot=L.filter(won).length;
  return uvFold("lkr","gold","shield","Döngü Karnesi","Üç kupadaki yolculuğun",tot+" kupa",body);
}
/* Gerçekte kim yükseldi/düştü: sıradaki turnuvanın kayıtlı listesinden (ülke takasları geri alınarak). Sıradaki yoksa tablodan */
function loopActual(s){
  const L=store.seasons.filter(x=>x.loop),k=s.loop.k,late=s.loop.r===2;
  const nx=late?L.find(x=>x.loop.c===s.loop.c+1&&x.loop.k===0):L[L.indexOf(s)+1];
  if(!nx||(!late&&(nx.loop.k!==(k+1)%3||nx.loop.c!==(k===2?s.loop.c+1:s.loop.c))))return withSn(s,()=>{const m=loopMoves(s);return{up:k<2?m.up:[],down:m.down}});
  const a=loopNorm(cp(s.loop)),b=loopNorm(cp(nx.loop));
  [...(b.sw||[])].reverse().forEach(([o,i])=>["cl","eu","co","pool"].forEach(key=>{b[key]=b[key].map(n=>n===o?i:n===i?o:n)}));
  const moved=to=>a[LOOP_LBL[k]].filter(n=>b[to].includes(n));
  return{up:k<2?moved(LOOP_LBL[k+1]):[],down:moved(["pool","co","eu"][k])};
}
/* Kulüp Katsayısı: son 3 döngü; galibiyet 2, beraberlik 1, tur atlama 1; ŞL tam, Avrupa %75, Konferans %50 */
const LOOP_W=[.5,.75,1];
/* Tek turnuvanın puanları (kupa ağırlıklı): ad → puan */
function loopPts(s){
  const pts=new Map();
  withSn(s,()=>{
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
  });
  return pts;
}
/* Katsayı penceresi: verilen biten turnuvaların son 3 döngüsü */
const loopWin=L=>{const last=Math.max(0,...L.map(x=>x.loop.c));return L.filter(x=>x.loop.c>last-3)};
const loopDone=()=>store.seasons.filter(x=>x.loop&&x.res);
function loopCoef(L){
  const pts=new Map();
  loopWin(L||loopDone()).forEach(s=>loopPts(s).forEach((v,n)=>pts.set(n,(pts.get(n)||0)+v)));
  return[...pts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],"tr"));
}
const loopCtry=n=>{const i=ixOf(n);return i!=null&&T[i]&&CN[T[i].c]?T[i].c:null};
/* Ülke Katsayısı: ülkenin toplam puanı / turnuvalardaki kulüp katılım sayısı */
function loopNations(L){
  const m=new Map(),get=c=>m.get(c)||m.set(c,{c,pts:0,n:0,mine:0,cups:[0,0,0]}).get(c);
  loopWin(L).forEach(s=>{
    const k=s.loop.k,pts=loopPts(s);
    loopNorm(cp(s.loop))[LOOP_LBL[k]].forEach(n=>{const c=loopCtry(n);if(c)get(c).n++});
    pts.forEach((v,n)=>{const c=loopCtry(n);if(c)get(c).pts+=v});
    const me=s.my!=null&&T[s.my]?T[s.my].n:null,mc=me&&loopCtry(me);
    if(mc)get(mc).mine+=pts.get(me)||0;
    const ch=s.res.ch!=null&&T[s.res.ch]?loopCtry(T[s.res.ch].n):null;
    if(ch)get(ch).cups[k]++;
  });
  return[...m.values()].filter(x=>x.n).map(x=>Object.assign(x,{avg:x.pts/x.n}))
    .sort((a,b)=>b.avg-a.avg||b.pts-a.pts||CN[a.c][0].localeCompare(CN[b.c][0],"tr"));
}
function loopNationHtml(){
  const done=loopDone(),num=(v,d=1)=>v.toLocaleString("tr-TR",{maximumFractionDigits:d});
  const rows=loopNations(done);
  /* Ok: son biten turnuvadan önceki sıralamaya göre */
  const prev=new Map(loopNations(done.slice(0,-1)).map((x,i)=>[x.c,i]));
  const clubs=loopCoef(done),now=loopNorm(cp(store.seasons.filter(x=>x.loop).pop().loop));
  const top=rows.length?rows[0].avg||1:1;
  return`<ol class="nk">`+rows.map((x,i)=>{
    const d=prev.has(x.c)?prev.get(x.c)-i:0,key="lkn"+x.c,open=!!st.hm[key];
    const mv=d>0?`<s class="up" aria-label="${d} sıra yükseldi">▲${d}</s>`:d<0?`<s class="down" aria-label="${-d} sıra düştü">▼${-d}</s>`:"";
    let det="";
    if(open){
      const lv=[["ŞL","cl"],["Avrupa","eu"],["Konferans","co"],["Rezerv","pool"]].map(([t,k])=>`<span><b>${now[k].filter(n=>loopCtry(n)===x.c).length}</b>${t}</span>`).join("");
      const best=clubs.find(([n])=>loopCtry(n)===x.c),share=x.pts?x.mine/x.pts*100:0;
      det=`<div class="nk-det"><h4>Kulüpleri şu an nerede</h4><div class="nk-g">${lv}</div>`+
        `<h4>Kazandığı kupalar</h4><div class="nk-g c3"><span><b>${x.cups[2]}</b>ŞL</span><span><b>${x.cups[1]}</b>Avrupa</span><span><b>${x.cups[0]}</b>Konferans</span></div>`+
        `<dl><div${best?ljA(best[0]):""}><dt>En iyi kulüp</dt><dd>${best?`${badge(ixOf(best[0]),22)}${esc(best[0])} <em>${num(best[1])} puan</em>`:"—"}</dd></div>`+
        `<div><dt>Senin katkın</dt><dd>${x.mine?`${num(x.mine)} puan <em>%${num(share,share<1?1:0)}</em>`:"Yok"}</dd></div></dl></div>`;
    }
    return`<li class="${i<3?"p"+(i+1):""}${x.mine?" mine":""}${open?" open":""}"><button data-a="hm" data-k="${key}" aria-expanded="${open}"><span class="nk-rk"><i>${i+1}</i>${mv}</span>${fl(x.c)}<span class="nk-n"><b>${esc(CN[x.c][0])}</b><small>${num(x.pts)} puan · ${x.n} katılım</small><u style="--w:${Math.round(x.avg/top*100)}%"></u></span><em>${num(x.avg,2)}</em></button>${det}</li>`;
  }).join("")+`</ol><p class="lk-desc">Son 3 döngüde biten turnuvalar. Oklar son turnuvadan önceki sıraya göre.</p><p class="lk-key">Altın nokta: puan katkın olan ülke</p>`;
}
/* Külkedisi: Rezerv veya Konferans'ta başlayıp ŞL'ye ulaşan. Ülke sınırı takasıyla girmek sayılmaz, kupayı kazanmak sayılır */
function loopCinderella(){
  const L=store.seasons.filter(x=>x.loop);
  if(!L.length)return[];
  const a=loopNorm(cp(L[0].loop));
  [...(a.sw||[])].reverse().forEach(([o,i])=>["cl","eu","co","pool"].forEach(key=>{a[key]=a[key].map(n=>n===o?i:n===i?o:n)}));
  const from=new Map([...a.co.map(n=>[n,"Konferans"]),...a.pool.map(n=>[n,"Rezerv"])]),out=new Map();
  L.filter(x=>x.loop.k===2).forEach(s=>{
    const w=loopNorm(cp(s.loop)),inn=new Set(loopNorm({sw:cp(loopSws(L,w))}).sw.map(p=>p[1]));
    const ch=s.res&&s.res.ch!=null&&T[s.res.ch]?T[s.res.ch].n:null;
    w.cl.forEach(n=>{
      if(!from.has(n)||(inn.has(n)&&n!==ch))return;
      const e=out.get(n)||out.set(n,{n,from:from.get(n),c:w.c,won:0}).get(n);
      if(n===ch&&!e.won)e.won=w.c;
    });
  });
  return[...out.values()].sort((a,b)=>!!b.won-!!a.won||(a.from==="Rezerv"?0:1)-(b.from==="Rezerv"?0:1)||a.c-b.c||a.n.localeCompare(b.n,"tr"));
}
function loopCinderellaHtml(){
  const a=loopCinderella();
  if(!a.length)return emp("Henüz Rezerv veya Konferans’tan ŞL’ye uzanan bir kulüp yok.");
  return`<section class="lk-lift stay"><ul>`+a.map(x=>{const i=ixOf(x.n);
    return`<li class="${store.seasons.some(s=>s.loop&&s.my!=null&&T[s.my]&&T[s.my].n===x.n)?"mine":""}"${ljA(x.n)}>${i!=null&&T[i]?badge(i,32):""}<b>${esc(x.n)}<small>${x.from} → ${x.won?"ŞL şampiyonu":"ŞL"} · Döngü ${x.won||x.c}</small></b>${x.won?`<em>Şampiyon</em>`:""}</li>`}).join("")+`</ul></section>`;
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
/* Kulüp Yolculuğu: her döngü turnuvasında bulunduğu seviye (0 Rezerv … 3 ŞL) */
const LOOP_LV=["Rezerv","Konferans","Avrupa","ŞL"];
function loopJourney(n){
  return store.seasons.filter(x=>x.loop).map(s=>{
    const w=loopNorm(cp(s.loop)),lv=["pool","co","eu","cl"].findIndex(key=>w[key].includes(n));
    return lv<0?null:{c:w.c,k:w.k,lv,name:s.name,sw:(w.sw||[]).some(p=>p.includes(n)),ch:!!s.res&&s.res.ch!=null&&!!T[s.res.ch]&&T[s.res.ch].n===n};
  }).filter(Boolean);
}
function loopJourneyGrid(a){
  const cyc=[...new Set(a.map(p=>p.c))];
  const cell=(c,k)=>{
    const p=a.find(q=>q.c===c&&q.k===k);
    if(!p)return`<td class="none">–</td>`;
    const on=p.lv===k+1,note=p.ch?"🏆 Şampiyon":on?"Oynadı":"Oynamadı";
    return`<td class="lv${p.lv}${on?" on":""}${p.ch?" ch":""}" title="${esc(p.name)}"><b>${LOOP_LV[p.lv]}${p.sw?" ◆":""}</b><small>${note}</small></td>`;
  };
  return`<table class="ljg"><thead><tr><th></th>${["Konferans","Avrupa","ŞL"].map(t=>`<th scope="col">${t}<small>turnuvası</small></th>`).join("")}</tr></thead><tbody>`+
    cyc.map(c=>`<tr><th scope="row">Döngü ${c}</th>${[0,1,2].map(k=>cell(c,k)).join("")}</tr>`).join("")+`</tbody></table>`;
}
function loopJourneyDlg(){
  const n=st.lj,a=loopJourney(n),i=ixOf(n),sw=a.filter(p=>p.sw);
  const sum=[3,2,1,0].map(lv=>[lv,a.filter(p=>p.lv===lv&&p.k+1===lv).length]).filter(q=>q[1]).map(([lv,c])=>`<span class="lv${lv}"><b>${c}</b>${LOOP_LV[lv]} oynadı</span>`).join(""),cups=a.filter(p=>p.ch).length;
  return`<div class="dlg ti"><button class="tibk" data-a="ljclose" aria-label="Kapat"></button><div class="dbox tisheet lj-box" role="dialog" aria-modal="true" aria-label="${esc(n)} döngü yolculuğu"><div class="lj-hd">${i!=null&&T[i]?badge(i,40):""}<span><b>${esc(n)}</b><small>Döngü yolculuğu · ${a.filter(p=>p.lv===p.k+1).length} kez oynadı</small></span><button class="btn pset-sec" data-a="ljclose">Kapat</button></div>`+
    (a.length?`<div class="ljg-sum">${sum}${cups?`<span class="cup"><b>${cups}</b>Kupa</span>`:""}</div>`+loopJourneyGrid(a)+`<p class="lk-desc">Her kutu, o turnuva oynanırken kulübün hangi seviyede olduğunu gösterir. Renkli kutu: kulüp o turnuvada oynadı.</p>`+
      (sw.length?`<ul class="lj-sw">${sw.map(p=>`<li>◆ ${esc(p.name)} · ${esc(loopNm(p.k))}: ${LOOP_LV[p.lv]} seviyesine ülke sınırı takasıyla geçti</li>`).join("")}</ul>`:""):emp("Bu kulüp için döngü kaydı yok."))+`</div></div>`;
}
/* Menajer Etkisi: yönetimimde yükselen kulüp bir üst kupada ne yaptı */
function loopImpact(){
  const L=store.seasons.filter(x=>x.loop),out=[];
  L.forEach((s,i)=>{
    const k=s.loop.k;
    if(k>1||!s.res||s.my==null||!T[s.my])return;
    const n=T[s.my].n;
    if(!loopActual(s).up.includes(n))return;
    const c2=s.loop.r===2?s.loop.c+1:s.loop.c,nx=L.find(x=>x.loop.c===c2&&x.loop.k===k+1),ok=!!nx;
    let r="wait";
    if(ok){
      if(!loopNorm(cp(nx.loop))[LOOP_LBL[k+1]].includes(n))r="sw";
      else if(nx.res){const m=loopActual(nx);r=m.down.includes(n)?"down":m.up.includes(n)?"up":"stay"}
    }
    out.push({n,c:s.loop.c,k,r});
  });
  return out.reverse();
}
const LOOP_FX={wait:"Bekliyor",up:"Yükseldi",stay:"Tutundu",down:"Düştü",sw:"Takasla çıktı"};
function loopImpactHtml(){
  const a=loopImpact();
  if(!a.length)return emp("Yönettiğin bir kulüp üst kupaya yükseldiğinde burada görünür.");
  const num=r=>a.filter(x=>r.includes(x.r)).length;
  return`<p class="lk-desc">Tutunan ${num(["up","stay"])} · Düşen ${num(["down"])} · Bekleyen ${num(["wait"])}</p><section class="lk-lift"><ul>`+a.map(x=>{const i=ixOf(x.n);
    return`<li${ljA(x.n)}>${i!=null&&T[i]?badge(i,32):""}<b>${esc(x.n)}<small>Döngü ${x.c} · ${esc(loopNm(x.k))} → ${esc(loopNm(x.k+1))}</small></b><em class="lj-${x.r}">${LOOP_FX[x.r]}</em></li>`}).join("")+`</ul></section>`;
}
/* Puan tablosunun altındaki kısa not: kim yükselir, kim düşer */
function loopZoneNote(s){
  if(!s.loop)return"";
  const k=s.loop.k,down=["Rezerv’e","Konferans Ligi’ne","Avrupa Ligi’ne"][k];
  return`<p class="pt-not">`+(k<2?`Döngü: ilk 8 ${loopNm(k+1)}’ne yükselir, son 8 ${down} düşer. Şampiyon ilk 8 dışındaysa 8.’nin yerine yükselir.`:`Döngü: son 8 ${down} düşer.`)+`</p>`;
}
/* Döngü sekmesinin üstü: neredesin, sırada ne var */
function loopNowHtml(){
  const l=loopLast();if(!l)return"";
  const c=l.res&&l.loop.k===2?l.loop.c+1:l.loop.c;
  const s=[...store.seasons].reverse().find(x=>x.loop&&x.my!=null&&T[x.my]);
  let me=`<p class="ln-me">Takımını henüz seçmedin.</p>`;
  if(s){
    const n=T[s.my].n,k=s.loop.k;let txt="";
    if(s.res){
      const m=loopActual(s),p=loopPending(s);
      txt=m.up.includes(n)?`${loopNm(k+1)}’ne ${p?"yükselecek":"yükseldi"}`:
        m.down.includes(n)?`${["Rezerv’e","Konferans Ligi’ne","Avrupa Ligi’ne"][k]} ${p?"düşecek":"düştü"}`:`${loopNm(k)} seviyesinde kaldı`;
    }else{
      const rows=s.G?withSn(s,()=>calcGroupTable(s,0)):[],i=rows.findIndex(r=>r.ti===s.my);
      txt=i>=0&&rows[i].o?`${loopNm(k)} · ${i+1}. sıra`:`${loopNm(k)} · henüz maç yok`;
    }
    me=`<p class="ln-me"${ljA(n)}>${badge(s.my,32)}<span><b>${esc(n)}</b><small>${esc(s.name)} · ${esc(txt)}</small></span></p>`;
  }
  return`<section class="ln-card" aria-label="Döngü durumu"><h3>Döngü ${c}</h3>${me}${loopCardHtml()}</section>`;
}
/* Güncel kademeler: son kurulan turnuvanın listeleri */
function loopTiersHtml(){
  const l=loopLast(),w=loopNorm(cp(l.loop));
  const s=[...store.seasons].reverse().find(x=>x.loop&&x.my!=null&&T[x.my]),mine=s?T[s.my].n:null;
  const L=[["cl","ŞL"],["eu","Avrupa"],["co","Konferans"],["pool","Rezerv"]];
  const own=L.findIndex(([key])=>w[key].includes(mine)),sel=st.lkt!=null?st.lkt:Math.max(0,own);
  const list=[...w[L[sel][0]]].sort((a,b)=>a.localeCompare(b,"tr"));
  return`<div class="lh-tabs lt-tabs">${L.map(([key,t],i)=>`<button class="chip ${i===sel?"on":""}" data-a="lkt" data-v="${i}" aria-pressed="${i===sel}">${t} ${w[key].length}</button>`).join("")}</div>`+
    `<div class="lh-grp"><ul>${list.map(n=>{const i=ixOf(n);return`<li class="${n===mine?"mine":""}"${ljA(n)}>${i!=null&&T[i]?badge(i,18):""}<span>${esc(n)}</span></li>`}).join("")}</ul></div>`+
    `<p class="lk-desc">${esc(l.name)} kurulurken geçerli olan listeler. Yeni hareketler sıradaki turnuva ya da döngü başlarken işlenir.</p>`;
}
/* Katsayı grafiği: seçilen kulüplerin döngü döngü puanı */
const LOOP_LINE=4;
/* Grafik verisi: döngüler, kulüp → döngü puanları, seçililer */
function loopTrendData(){
  const done=loopDone(),cs=[...new Set(done.map(x=>x.loop.c))].sort((a,b)=>a-b);
  const by=new Map();
  done.forEach(s=>loopPts(s).forEach((v,n)=>{const a=by.get(n)||by.set(n,cs.map(()=>0)).get(n);a[cs.indexOf(s.loop.c)]+=v}));
  const s=[...done].reverse().find(x=>x.my!=null&&T[x.my]),mine=s?T[s.my].n:null;
  const sel=(st.lkg||[]).slice(0,LOOP_LINE);
  const all=loopNorm(cp(store.seasons.filter(x=>x.loop).pop().loop)),lv=new Map();
  [["cl","ŞL"],["eu","Avrupa"],["co","Konferans"],["pool","Rezerv"]].forEach(([k,t])=>all[k].forEach(n=>lv.set(n,t)));
  return{cs,by,sel,mine,lv,pts:n=>by.get(n)||cs.map(()=>0)};
}
const loopCrest=(n,w)=>{const i=ixOf(n);return i!=null&&T[i]?badge(i,w):""};
function loopTrendHtml(){
  if(new Set(loopDone().map(x=>x.loop.c)).size<2)return emp("Grafik için en az 2 döngüde biten turnuva gerekir.");
  const{cs,sel,mine,pts}=loopTrendData(),sum=a=>a.reduce((x,y)=>x+y,0);
  const find=`<button class="lg-find" data-a="lgopen">+ Takım ara</button>`+
    `<p class="lk-desc">En fazla ${LOOP_LINE} kulüp seçilir. Puanlar Kulüp Katsayısı ile aynı hesaplanır; süren döngü yalnızca biten turnuvalarını içerir.</p>`;
  if(!sel.length)return emp("Grafikte görmek istediğin kulübü seç.")+find;
  const top=Math.max(2,...sel.flatMap(n=>pts(n))),W=320,H=170,x=i=>34+i*(W-46)/(cs.length-1),y=v=>12+(H-38)*(1-v/top),num=v=>v.toLocaleString("tr-TR",{maximumFractionDigits:2});
  const grid=[0,.5,1].map(f=>`<line x1="34" x2="${W-12}" y1="${y(top*f)}" y2="${y(top*f)}" class="lg-grid"/><text x="28" y="${y(top*f)+4}" text-anchor="end">${Math.round(top*f)}</text>`).join("");
  const step=Math.ceil(cs.length/8),ax=cs.map((c,i)=>(cs.length-1-i)%step?"":`<text x="${x(i)}" y="${H-6}" text-anchor="middle">D${c}</text>`).join("");
  const lines=sel.map((n,j)=>`<g class="lg-s${j}"><polyline points="${pts(n).map((v,i)=>x(i)+","+y(v)).join(" ")}"/>${pts(n).map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="3.5"/>`).join("")}</g>`).join("");
  return`<div class="lg-card"><svg class="lg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Döngü döngü katsayı puanı">${grid}${ax}${lines}</svg></div>`+
    `<ul class="lg-key">${sel.map((n,j)=>`<li class="lg-s${j}">${loopCrest(n,32)}<span><b>${esc(n)}</b><small>${n===mine?"Senin kulübün · ":""}${pts(n).map(num).join(" · ")}</small></span><em>${num(sum(pts(n)))}</em><button class="lg-del" data-a="lkg" data-v="${esc(n)}" data-sel="${esc(sel.join("|"))}" aria-label="${esc(n)} kulübünü kaldır">✕</button></li>`).join("")}</ul>`+find;
}
/* Takım arama: tüm döngü kulüpleri; kulüp veya ülke adıyla */
const loopFold=t=>String(t).toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ı/g,"i");
function loopPickList(q){
  const{sel,lv,pts}=loopTrendData(),sum=n=>pts(n).reduce((x,y)=>x+y,0),f=loopFold(q||"").trim();
  const list=[...lv.keys()].filter(n=>{const c=loopCtry(n);return!f||loopFold(n+" "+(c?CN[c][0]:"")).includes(f)})
    .sort((a,b)=>sel.includes(b)-sel.includes(a)||sum(b)-sum(a)||a.localeCompare(b,"tr"));
  if(!list.length)return emp("Bu adla kulüp yok. Başka bir kulüp veya ülke adı dene.");
  return list.map(n=>{const on=sel.includes(n),v=sum(n);return`<button class="lg-row${on?" on":""}" data-a="lkg" data-v="${esc(n)}" data-sel="${esc(sel.join("|"))}" aria-pressed="${on}">${loopCrest(n,36)}<span><b>${esc(n)}</b><small>${lv.get(n)} · ${v?v.toLocaleString("tr-TR")+" puan":"henüz puanı yok"}</small></span><i aria-hidden="true">${on?"✓":"+"}</i></button>`}).join("");
}
function loopPickDlg(){
  const n=loopTrendData().sel.length;
  return`<div class="dlg ti"><button class="tibk" data-a="lgclose" aria-label="Kapat"></button><div class="dbox tisheet lg-box" role="dialog" aria-modal="true" aria-label="Takım seç"><div class="lg-hd"><span><b>Takım seç</b><small>Seçili ${n} / ${LOOP_LINE}</small></span><button class="btn pset-sec" data-a="lgclose">Tamam</button></div>`+
    `<input id="lgq" class="f" type="search" placeholder="Kulüp veya ülke ara" aria-label="Kulüp veya ülke ara" autocomplete="off" value="${esc(st.lgq||"")}"><div id="lgl" class="lg-list">${loopPickList(st.lgq)}</div></div></div>`;
}
/* Şeref listesi: tüm döngülerin kupa sayıları */
function loopHonoursHtml(){
  const by=new Map();
  loopDone().forEach(s=>{const i=s.res.ch;if(i==null||!T[i])return;const a=by.get(i)||by.set(i,[0,0,0]).get(i);a[s.loop.k]++});
  const sum=a=>a[0]+a[1]+a[2];
  const rows=[...by].sort((a,b)=>sum(b[1])-sum(a[1])||b[1][2]-a[1][2]||b[1][1]-a[1][1]||T[a[0]].n.localeCompare(T[b[0]].n,"tr"));
  if(!rows.length)return emp("Henüz kupa kazanan yok.");
  return`<table class="lhon"><thead><tr><th scope="col">Kulüp</th><th scope="col">ŞL</th><th scope="col">AL</th><th scope="col">KL</th><th scope="col">Toplam</th></tr></thead><tbody>`+
    rows.slice(0,15).map(([i,a])=>`<tr${ljA(T[i].n)}><th scope="row">${badge(i,22)}<span>${esc(T[i].n)}</span></th><td>${a[2]||"–"}</td><td>${a[1]||"–"}</td><td>${a[0]||"–"}</td><td><b>${sum(a)}</b></td></tr>`).join("")+`</tbody></table>`;
}
function loopStatsHtml(){
  const done=store.seasons.filter(x=>x.loop&&x.res);
  if(!done.length)return{};
  const hm=st.hm||{};
  const mine=n=>done.some(s=>s.my!=null&&T[s.my]&&T[s.my].n===n);
  const crest=(n,sz)=>{const i=ixOf(n);return i!=null&&T[i]?badge(i,sz):""};
  let coef="",lift="",nat="",cin="",imp="",tiers="",trend="",hon="";
  if(hm.lkl)tiers=loopTiersHtml();
  if(hm.lkg)trend=loopTrendHtml();
  if(hm.lks)hon=loopHonoursHtml();
  /* Hesap ağır olduğu için yalnızca kart açıkken yapılır */
  if(hm.lkc){
    /* Uyarı, sıralamanın baktığı 3 döngülük pencereyi sayar */
    const last=Math.max(...done.map(x=>x.loop.c)),full=new Set(done.filter(x=>x.loop.k===2&&x.loop.c>last-3).map(x=>x.loop.c)).size;
    const top=loopCoef().slice(0,15),max=top.length?top[0][1]||1:1,num=v=>v.toLocaleString("tr-TR");
    const pod=top.slice(0,3).map(([n,v],i)=>`<li class="p${i+1}${mine(n)?" mine":""}"${ljA(n)}>${crest(n,i?44:56)}<b>${esc(n)}</b><em>${num(v)}</em><i>${i+1}</i></li>`).join("");
    const rest=top.slice(3).map(([n,v],i)=>`<li class="${mine(n)?"mine":""}"${ljA(n)}><i class="lk-rk">${i+4}</i>${crest(n,30)}<span><b>${esc(n)}</b><u style="--w:${Math.round(v/max*100)}%" aria-hidden="true"></u></span><em>${num(v)}</em></li>`).join("");
    coef=(full<3?`<div class="lk-prov"><span>Geçici: ${full}/3 döngü tamamlandı.</span><span aria-hidden="true">${[0,1,2].map(i=>`<i class="${i<full?"on":""}"></i>`).join("")}</span></div>`:"")+
      `<ol class="lk-pod">${pod}</ol>`+(rest?`<ol class="lk-tbl" start="4">${rest}</ol>`:"")+
      `<p class="lk-desc"><b>Kulüp katsayısı nedir?</b> Kulübün son 3 döngüde, biten turnuvalarda topladığı puan. Kupa zorlaştıkça puan artar. Örneğin bir galibiyet: Şampiyonlar Ligi’nde 2, Avrupa Ligi’nde 1,5, Konferans Ligi’nde 1 puan. Beraberlik ve tur atlama bunun yarısıdır.</p><p class="lk-key">Altın çerçeve: yönettiğin kulüp</p>`;
  }
  if(hm.lkm)imp=loopImpactHtml();
  if(hm.lkn)nat=loopNationHtml();
  if(hm.lkk)cin=loopCinderellaHtml();
  if(hm.lka){
    const m=loopLifts();
    const tile=(n,v)=>`<li class="${mine(n)?"mine":""}"${ljA(n)}>${crest(n,32)}<b>${esc(n)}</b>${v?`<em>${v}</em>`:""}</li>`;
    const grp=(cls,ic,t,a,more)=>a.length?`<section class="lk-lift ${cls}"><h4><i aria-hidden="true">${ic}</i>${t}</h4><ul>${a.join("")}</ul>${more||""}</section>`:"";
    lift=grp("up","▲","En çok yükselen",m.up.map(([n,v])=>tile(n,v+" kez")))+grp("down","▼","En çok düşen",m.down.map(([n,v])=>tile(n,v+" kez")))+
      grp("stay","★",`ŞL’den hiç inmeyen (${m.stay.length})`,m.stay.slice(0,10).map(n=>tile(n,"")),m.stay.length>10?`<p class="lk-more">ve ${m.stay.length-10} kulüp daha</p>`:"");
  }
  return{lkl:uvFold("lkl","emr","shield","Güncel Kademeler","Hangi kulüp nerede","4 seviye",tiers),
    lkg:uvFold("lkg","gold","up","Katsayı Grafiği","Döngü döngü yükseliş","Grafik",trend),
    lks:uvFold("lks","gold","trophy","Şeref Listesi","Kupa sayıları","Tüm döngüler",hon),
    lkc:uvFold("lkc","gold","trophy","Kulüp Katsayısı","Son 3 döngünün sıralaması","İlk 15",coef),
    lkn:uvFold("lkn","gold","trophy","Ülke Katsayısı","Kulüp başına ortalama puan","Son 3 döngü",nat),
    lkk:uvFold("lkk","emr","up","Külkedisi Hikâyeleri","Alt kademeden ŞL’ye","Zirveye",cin),
    lkm:uvFold("lkm","gold","shield","Menajer Etkisi","Yükselttiğin kulüpler tutundu mu?","Sonrası",imp),
    lka:uvFold("lka","emr","up","Asansör Takımları","En çok çıkan ve inen kulüpler",done.length+" turnuva",lift)};
}
/* r:2'de hareketler sonraki döngü başlayınca uygulanır; o ana kadar gelecek zaman yazılır */
const loopPending=s=>s.loop.r===2&&!store.seasons.some(x=>x.loop&&x.loop.c>s.loop.c);
function loopMoveTxt(s){
  const k=s.loop.k,p=loopPending(s),go=p?"yükselecek":"yükselen",fall=p?"düşecek":"düşen";
  return{up:k<2?loopNm(k+1)+"’ne "+go:"",down:(k===0?"Rezerve ":k===1?(p?"":"Sonraki ")+"Konferans’a ":(p?"":"Sonraki ")+"Avrupa’ya ")+fall};
}
/* Geçmiş › Döngü üç grupta: Durum (d), Sıralamalar (s), Arşiv (a) */
function loopGroupBar(sel,c,done){
  const fresh=gzNew();
  return`<div class="ovg" role="tablist" aria-label="Döngü grupları">${[["d","Durum",`Döngü ${c}`,'<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>'],["s","Sıralamalar",`${done} turnuva`,'<path d="M5 20V10M12 20V4M19 20v-7"/>'],["a","Arşiv",fresh?"Yeni sayı":"Geçmiş, Posta",'<path d="M4 5h16v4H4zM5.500 9v10h13V9M10 13h4"/>']].map(([k,l,sm,ic])=>`<button class="ovg-t${sel===k?" on":""}" role="tab" aria-selected="${sel===k}" data-a="dgg" data-v="${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg><b>${l}${k==="a"&&fresh?`<i class="gz-dot" role="img" aria-label="Yeni sayı"></i>`:""}</b><small>${sm}</small></button>`).join("")}</div>`;
}
/* Döngü sekmesi: seçili grubun kartları (geçmişte döngü seç → kupaya dokun) */
function loopHistoryHtml(){
  const L=store.seasons.filter(x=>x.loop);
  if(!L.length)return"";
  const hm=st.hm||{},cs=[...new Set(L.map(x=>x.loop.c))],sel=cs.includes(st.lhc)?st.lhc:cs[cs.length-1];
  const blanks=store.seasons.filter(x=>isBlank(x)&&x.id!==store.cur).length;
  const team=n=>{const i=ixOf(n);return`<li${ljA(n)}>${i!=null&&T[i]?badge(i,18):""}<span>${esc(n)}</span></li>`};
  const group=(cls,ic,t,a)=>`<div class="lh-grp ${cls}"><h4><i aria-hidden="true">${ic}</i>${t}</h4><ul>${a.map(team).join("")}</ul></div>`;
  const list=L.filter(x=>x.loop.c===sel);
  const lastDone=[...list].reverse().find(x=>x.res);
  const cups=list.map(s=>{
    const k=s.loop.k,key=LOOP_KEYS[k],done=!!s.res;
    /* "lhx": açık/kapalı durumu varsayılandan farklı */
    const open=done&&((s===lastDone)!==!!hm["lhx"+s.id]);
    const head=`<span class="lh-top"><span class="lh-ic"><img src="./cups/${key}.png?v=${VER}" alt=""></span><span class="lh-t"><b>${esc(loopNm(k))}</b><small>${esc(s.name)}</small></span>`+
      (done?`<span class="lh-chev" aria-hidden="true">${UICO.chev}</span>`:`<span class="lh-live">Devam ediyor</span>`)+`</span>`;
    let body="";
    if(open){
      const m=loopActual(s),t=loopMoveTxt(s);
      body=`<div class="lh-body">${k<2?group("up","▲",t.up,m.up):""}${group("down","▼",t.down,m.down)}${(s.loop.sw||[]).length?`<p class="lh-sw">Ülke sınırı: ${esc(loopSwapTxt(s.loop))}</p>`:""}</div>`;
    }
    return`<section class="lh-cup ${key}${open?" open":""}">${done?`<button class="lh-hd" data-a="hm" data-k="lhx${s.id}" aria-expanded="${open}">${head}</button>`:`<div class="lh-hd">${head}</div>`}${body}</section>`;
  }).join("");
  const tabs=cs.length>1?`<div class="lh-tabs">${[...cs].reverse().map(c=>`<button class="chip ${c===sel?"on":""}" data-a="lhc" data-v="${c}">Döngü ${c}</button>`).join("")}</div>`:"";
  const foot=blanks?`<div class="lh-foot"><button class="btn pset-sec" data-a="loopclean">${blanks} boş sezonu temizle</button></div>`:"";
  const grp=st.dgg||"d",bar=loopGroupBar(grp,cs[cs.length-1],L.filter(x=>x.res).length);
  const k=loopStatsHtml();
  if(grp==="a")return bar+uvFold("lh","gold","trophy","Döngü Geçmişi","Şampiyonlar ve hareketler",`Döngü ${cs[cs.length-1]}`,tabs+cups+foot+(loopFull(sel)?pgHolder("dg",sel):""))+loopGazetteHtml()+(k.lkk||"");
  if(grp==="s")return bar+(k.lkc?k.lkc+k.lkn+k.lkg+k.lks+k.lka:emp("Sıralamalar ilk turnuva bitince açılır."));
  return bar+loopNowHtml()+loopKarneHtml()+(k.lkl?k.lkl+k.lkm:"");
}
/* Üç kupada da ülke başına en fazla 10 takım: fazlalık, alt listedeki en güçlü uygun takımla yer değiştirir.
   Yeni yükselenler korunur; önce aynı kupada en son sırada bitiren eski takım çıkar. */
const LOOP_CAP=10,LOOP_DOWN={cl:["eu","co","pool"],eu:["co","pool"],co:["pool"]};
function loopCap(w){
  if(w.r===2&&w.k>0)return w; /* döngü ortasında kimse kupa değiştirmez */
  w.sw=[];
  (w.r===2?[2,1,0]:[w.k]).forEach(k=>loopCapLv(w,k));
  return w;
}
function loopCapLv(w,lv){
  const cur=LOOP_LBL[lv],by=new Map(T.map(t=>[t.n,t])),keep=new Set(w.up||[]);
  const num=c=>w[cur].filter(n=>by.get(n)&&by.get(n).c===c).length;
  /* Kim çıkar: aynı kupanın son turnuvasında en altta bitiren. Orada oynamayanlarda güç sırası */
  const prev=[...store.seasons].reverse().find(x=>x.loop&&x.loop.k===lv&&x.res);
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
/* Eksik kalan kupayı alttaki en güçlülerle 36'ya tamamla, fazlayı alta indir */
function loopFill(w){
  const str=n=>{const i=ixOf(n);return i!=null&&T[i]?V(T[i]):0},keys=["cl","eu","co","pool"];
  for(let j=0;j<3;j++){
    const a=keys[j],b=keys[j+1];
    w[b].sort((x,y)=>b==="pool"?0:str(y)-str(x));
    while(w[a].length<36&&w[b].length)w[a].push(w[b].shift());
    while(w[a].length>36)w[b].push(w[a].splice(w[a].indexOf([...w[a]].sort((x,y)=>str(x)-str(y))[0]),1)[0]);
  }
}
/* r:2 döngü sonu: üç kupanın çıkış ve düşüşleri aynı anda uygulanır */
function loopYearEnd(w){
  const by=loopCycle(w.c),m=by.map((x,k)=>{
    if(!x||!x.res)return{up:[],down:[]};
    const r=withSn(x,()=>loopMoves(x)),f=a=>loopNorm({up:a}).up.filter(n=>w[LOOP_LBL[k]].includes(n));
    return{up:k<2?f(r.up):[],down:f(r.down)};
  });
  const [co,eu,cl]=m,out=new Set([...co.up,...co.down,...eu.up,...eu.down,...cl.down]);
  ["cl","eu","co"].forEach(key=>w[key]=w[key].filter(n=>!out.has(n)));
  const fromPool=w.pool.splice(0,8);
  w.cl.push(...eu.up);w.eu.push(...co.up,...cl.down);w.co.push(...eu.down,...fromPool);w.pool.push(...co.down);
  loopFill(w);
  w.c++;w.k=0;w.up=[...co.up,...eu.up];w.sw=[];
  return w;
}
/* Eski kuralla süren döngü biterken 28/28/36 → 36/36/36: boş yerler o döngünün sıralamasından dolar */
function loopUpgrade(w){
  const by=loopCycle(w.c-1);
  const take=(k,to,from,need)=>{
    const x=by[k];if(!x||!x.res)return[];
    const r=withSn(x,()=>({rank:loopNorm({up:calcGroupTable(x,0).map(q=>T[q.ti].n)}).up,down:loopNorm({up:loopMoves(x).down}).up}));
    const got=r.rank.filter(n=>w[from].includes(n)&&!r.down.includes(n)).slice(0,need);
    w[from]=w[from].filter(n=>!got.includes(n));w[to].push(...got);
    return got;
  };
  const a=take(1,"cl","eu",36-w.cl.length),b=take(0,"eu","co",36-w.eu.length);
  loopFill(w);
  w.r=2;w.up=[...w.up,...a,...b];
  return w;
}
function loopNext(s){
  const w=loopNorm(cp(s.loop)),k=w.k;
  if(w.r===2){
    if(k===2)return loopYearEnd(w);
    w.k++;w.up=[];w.sw=[];return w;
  }
  const m=loopMoves(s),up=k<2?m.up:[],cur=LOOP_LBL[k];
  w[cur]=w[cur].filter(n=>!up.includes(n)&&!m.down.includes(n));
  if(k===0){w.eu=w.eu.concat(up);w.pool=w.pool.concat(m.down)}
  if(k===1){w.cl=w.cl.concat(up);w.co=w.co.concat(m.down)}
  if(k===2){w.eu=w.eu.concat(m.down);w.co=w.co.concat(w.pool.slice(0,8));w.pool=w.pool.slice(8);w.c++}
  w.k=(k+1)%3;
  w.up=up;
  return k===2?loopUpgrade(w):w;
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
  s.name=`Sezon ${no}`;store.nx=Math.max(no,nextNo()-1);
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
  const m=loopActual(s),k=s.loop.k,t=loopMoveTxt(s);
  const row=(t,a)=>`<p style="margin:8px 0"><b>${t}:</b> ${a.map(esc).join(", ")}</p>`;
  const late=s.loop.r===2?`<p class="note">Yükselme ve düşmeler döngü sonunda (ŞL bitince) uygulanır.</p>`:"";
  return`<div class="kinfo">${late}${k<2?row(t.up,m.up):""}${row(t.down,m.down)}${k===2?loopPosterBtn(s.loop.c):""}${loopLast()===s?loopCardHtml():""}</div>`;
}
