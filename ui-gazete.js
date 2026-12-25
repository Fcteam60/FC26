/* ---------- DÖNGÜ POSTASI: döngü başına bir gazete sayısı (Kıl Payı, Fişi Sen Çektin, Lanetler, Ödül Gecesi) ---------- */
const gzName=i=>T[i]?T[i].n:"?";
const gzCrest=(n,sz)=>{const i=ixOf(n);return i!=null&&T[i]?badge(i,sz):""};
const gzChamp=s=>s&&s.res&&s.res.ch!=null&&T[s.res.ch]?T[s.res.ch].n:null;
const gzTable=s=>withSn(s,()=>calcGroupTable(s,0));
/* Bir turnuvanın iki çizgisi: yükselme (ilk 8) ve düşme (son 8) */
function gzCuts(s){
  const tb=gzTable(s);if(tb.length<16)return{tb,cuts:[]};
  const up=new Set(loopMoves(s).up),cuts=[];
  if(s.loop.k<2){const inn=tb.filter((r,i)=>i<8&&up.has(gzName(r.ti))),out=tb.find(r=>!up.has(gzName(r.ti)));cuts.push({t:"up",safe:inn[inn.length-1],out,below:tb.filter(r=>!up.has(gzName(r.ti)))})}
  cuts.push({t:"down",safe:tb[tb.length-9],out:tb[tb.length-8],below:tb.slice(-8)});
  return{tb,cuts:cuts.filter(c=>c.safe&&c.out)};
}
function gzClose(list){
  const a=[];
  list.forEach(s=>gzCuts(s).cuts.forEach(({t,safe,out})=>{
    const dp=safe.pts-out.pts,dg=safe.gd-out.gd,df=safe.gf-out.gf;
    if(dp<0||dp>1)return;
    const by=dp?"1 puan":dg?`${Math.abs(dg)} averaj`:df?`${Math.abs(df)} atılan gol`:"ikili ölçütler";
    const w=(dp?100:dg?10+Math.abs(dg):1);
    a.push({w,k:s.loop.k,t,by,safe:gzName(safe.ti),out:gzName(out.ti),pts:[safe.pts,out.pts]});
  }));
  return a.sort((x,y)=>x.w-y.w).slice(0,4);
}
/* Senden aldığı sonuç farklı olsaydı (seni yenseydi) çizgiyi puanla geçecek kulüpler */
function gzPlug(list){
  const a=[];
  list.forEach(s=>{
    if(s.my==null||!T[s.my])return;
    gzCuts(s).cuts.forEach(({t,safe,below})=>below.forEach(v=>{
      if(v.ti===s.my)return;
      const ms=(s.mt||[]).filter(m=>m.rd==="Grup"&&m.opp===v.ti&&+m.gf>=+m.ga);
      const m=ms[ms.length-1];if(!m)return;
      const win=+m.gf>+m.ga,need=safe.pts-(safe.ti===s.my?(win?3:1):0),would=v.pts+(win?3:2);
      if(would>need)a.push({n:gzName(v.ti),me:gzName(s.my),sc:`${m.gf}–${m.ga}`,k:s.loop.k,t,gap:safe.pts-v.pts,win});
    }));
  });
  return a.sort((x,y)=>x.gap-y.gap).slice(0,3);
}
/* Lanetler: seçili sayıya kadar biten turnuvalardan */
function gzCurses(c){
  const a=[],jinx=[];
  LOOP_KEYS.forEach((_,k)=>{
    const L=store.seasons.filter(x=>x.loop&&x.loop.k===k&&x.loop.c<=c&&x.res),ch=L.map(gzChamp);
    if(L.length<2)return;
    const rep=ch.map((n,i)=>i>0&&n&&n===ch[i-1]),last=rep.length-1;
    if(rep[last]&&!rep.slice(0,last).some(Boolean)&&L.length>2)a.push({broke:1,t:"Lanet bozuldu",p:`${loopNm(k)} tarihinde ilk kez bir şampiyon unvanını korudu: ${ch[last]}.`});
    else if(!rep.some(Boolean)&&L.length>2)a.push({t:"Taç laneti",p:`${loopNm(k)} kupasını ${L.length} sayıdır hiçbir şampiyon üst üste kazanamadı.`});
    const mine=L.filter(x=>x.my!=null);
    if(mine.length>1&&!mine.some(x=>x.res.ch===x.my))jinx.push(`${loopNm(k)} (${mine.length} deneme)`);
  });
  if(jinx.length)a.push({t:"Menajerin kâbusu",p:`Henüz kazanamadığın kupalar: ${jinx.join(", ")}.`});
  return a.slice(0,3);
}
function gzAwards(c,list){
  const pts=new Map(),g=new Map(),as=new Map(),up=[],down=[];
  const add=(m,n,v)=>{if(v)m.set(n,(m.get(n)||0)+v)};
  list.forEach(s=>{
    loopPts(s).forEach((v,n)=>add(pts,n,v));
    (s.pl||[]).forEach(p=>{add(g,p.n,+p.g||0);add(as,p.n,+p.a||0)});
    const m=loopActual(s);up.push(...m.up);down.push(...m.down);
  });
  const str=n=>{const i=ixOf(n);return i!=null&&T[i]?V(T[i]):0},top=m=>[...m].sort((a,b)=>b[1]-a[1])[0];
  const best=top(pts),sur=up.sort((a,b)=>str(a)-str(b))[0],flop=down.sort((a,b)=>str(b)-str(a))[0],gk=top(g),ak=top(as);
  return[["Yılın kulübü",best&&best[0],best&&"Döngünün en çok puan toplayanı",1],
    ["En büyük sürpriz",sur,"Yükselenler arasında en mütevazı kadro",1],
    ["Büyük hayal kırıklığı",flop,"Düşenler arasında en güçlü kadro",1],
    ["Senin gol kralın",gk&&gk[0],gk&&gk[1]+" gol"],["Senin asist kralın",ak&&ak[0],ak&&ak[1]+" asist"]].filter(x=>x[1]);
}
/* Manşet: en büyük biten kupanın hikâyesi */
function gzLead(c,list){
  const s=list[list.length-1],n=gzChamp(s),k=s.loop.k,mine=s.my!=null&&s.res.ch===s.my;
  const treble=list.length===3&&list.every(x=>x.my!=null&&x.res.ch===x.my);
  const prev=gzChamp(store.seasons.filter(x=>x.loop&&x.loop.c===c-1&&x.loop.k===k&&x.res).pop());
  const h=treble?"Üç kupa, tek menajer":mine?"Kupa senin ellerinde":prev===n?"Tahttan inmiyorlar":prev?"Taç el değiştirdi":"Avrupa’nın yeni sahibi";
  const t=gzTable(s),i=t.findIndex(r=>gzName(r.ti)===n),r=t[i];
  const body=`${loopNm(k)} kupasında son söz ${n} takımının oldu.`+(r?` Lig aşamasını ${i+1}. sırada, ${r.pts} puanla tamamlayan ekip ${r.w} galibiyet aldı ve ${r.gf} gol attı.`:"")+
    (prev&&prev!==n?` Bir önceki şampiyon ${prev} bu kez izlemekle yetindi.`:"")+(mine?" Kulübedeki imza ise sana ait.":"");
  return{n,h,body,k};
}
function loopGazetteHtml(){
  const done=store.seasons.filter(x=>x.loop&&x.res);
  if(!done.length)return"";
  const cs=[...new Set(done.map(x=>x.loop.c))],c=cs.includes(st.gzc)?st.gzc:cs[cs.length-1];
  const fold=body=>uvFold("lgz","gold","spark","Döngü Postası","Manşetler, kıl payı anlar, ödüller","Sayı "+cs[cs.length-1],body);
  if(!(st.hm&&st.hm.lgz))return fold("");
  const list=LOOP_KEYS.map((_,k)=>done.filter(x=>x.loop.c===c&&x.loop.k===k).pop()).filter(Boolean);
  const full=list.length===3,lead=gzLead(c,list),close=gzClose(list),plug=gzPlug(list),curse=gzCurses(c);
  const sec=(t,h,cls)=>`<section class="gz-sec ${cls||""}"><h5>${t}</h5>${h}</section>`;
  const briefs=list.slice(0,-1).map(s=>{const n=gzChamp(s);return n?`<article>${gzCrest(n,34)}<h6>${esc(loopNm(s.loop.k))}</h6><p>Kupa <b>${esc(n)}</b> müzesine gitti.</p></article>`:""}).join("");
  const cl=close.map(x=>`<li><em>${x.by}</em><p><b>${esc(x.safe)}</b> ${x.t==="up"?"üst kupa biletini kaptı":"ipten döndü"}, <b>${esc(x.out)}</b> ${x.t==="up"?"kapıda kaldı":"düşme hattında kaldı"}.<small>${esc(loopNm(x.k))}, puanlar ${x.pts[0]} ve ${x.pts[1]}</small></p></li>`).join("");
  const pl=plug.map(x=>`<article><h6>${esc(x.n)}: hesabı sen bozdun</h6><p><b>${esc(x.me)}</b> karşısında ${x.win?"kaybettikleri":"berabere kaldıkları"} ${x.sc} biten maç pahalıya patladı. Kazansalardı puanları ${x.t==="up"?"yükselme":"kalma"} çizgisini aşacaktı.</p></article>`).join("");
  const aw=full?gzAwards(c,list).map(([t,n,why,club],i)=>{const key="gzo"+c+"-"+i,o=!!st.hm[key];
    return`<li class="${o?"open":""}"><button data-a="hm" data-k="${key}" aria-expanded="${o}"><span>${t}</span>${o?`<b>${club?gzCrest(n,26):""}${esc(n)}</b><small>${esc(why)}</small>`:`<i aria-hidden="true">★</i><small>Zarfı aç</small>`}</button></li>`}).join(""):"";
  const tabs=cs.length>1?`<div class="lh-tabs">${[...cs].reverse().map(x=>`<button class="chip ${x===c?"on":""}" data-a="gzc" data-v="${x}">Sayı ${x}</button>`).join("")}</div>`:"";
  return fold(tabs+`<div class="gz" lang="tr">
<header class="gz-mast"><h4>Döngü Postası</h4><div><span>Sayı ${c}</span><span>${full?"Sezon sonu baskısı":"Ara baskı"}</span><span>${list.length}/3 kupa</span></div></header>
<article class="gz-lead"><h3>${lead.h}</h3><p class="gz-deck">${esc(lead.n||"")} ${esc(loopNm(lead.k))} şampiyonu</p>
<figure>${gzCrest(lead.n,112)}<img src="./cups/${LOOP_KEYS[lead.k]}.png?v=${VER}" alt=""><figcaption>${esc(lead.n||"")}, kupayla objektif karşısında.</figcaption></figure><p class="gz-drop">${esc(lead.body)}</p></article>`+
(briefs?`<div class="gz-briefs">${briefs}</div>`:"")+
sec("Kıl payı",cl?`<ul class="gz-close">${cl}</ul>`:`<p>Bu sayıda çizgiler net ayrıldı.</p>`)+
sec("Fişi sen çektin",pl||`<p>Bu kez kimsenin hayalini yıkmadın.</p>`,"gz-plug")+
(curse.length?sec("Lanetler köşesi",curse.map(x=>`<article class="${x.broke?"broke":""}"><h6>${esc(x.t)}</h6><p>${esc(x.p)}</p></article>`).join(""),"gz-curse"):"")+
sec("Ödül gecesi",aw?`<ul class="gz-aw">${aw}</ul>`:`<p>Zarflar Şampiyonlar Ligi bitince açılacak.</p>`,"gz-night")+`</div>`);
}
