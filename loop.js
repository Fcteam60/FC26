/* ---------- AVRUPA DÖNGÜSÜ: Konferans → Avrupa → ŞL (1 tam sezon) ---------- */
const LOOP_KEYS=["uecl","uel","ucl"],LOOP_LBL=["co","eu","cl"];
const loopNm=k=>CUP_PRESETS.find(p=>p.id===LOOP_KEYS[k]).name;
const loopLast=()=>{for(let i=store.seasons.length-1;i>=0;i--)if(store.seasons[i].loop)return store.seasons[i];return null};
function loopStart(){
  const n=T.map((t,i)=>i).sort((a,b)=>V(T[b])-V(T[a])).map(i=>T[i].n);
  return{c:1,k:0,cl:n.slice(0,28),eu:n.slice(28,56),co:n.slice(56,92),pool:n.slice(92)};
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
/* Geçmiş › Sezonlar: döngü sezonu bazında şampiyon, yükselen ve düşen */
function loopHistoryHtml(){
  const L=store.seasons.filter(x=>x.loop);
  if(!L.length)return"";
  const blanks=store.seasons.filter(x=>isBlank(x)&&x.id!==store.cur).length;
  const line=(t,a)=>`<p style="margin:6px 0"><b>${t}:</b> ${a.map(esc).join(", ")}</p>`;
  const one=s=>{
    const k=s.loop.k,head=`<b>${esc(loopNm(k))}</b> · ${esc(s.name)}`;
    if(!s.res)return`<p style="margin:10px 0">${head} · devam ediyor</p>`;
    const m=withSn(s,()=>loopMoves(s)),ch=s.res.ch!=null&&T[s.res.ch];
    return`<div style="margin:10px 0"><p style="margin:6px 0">${head}${ch?` · Şampiyon: ${esc(ch.n)}`:""}</p>${k<2?line("⬆ "+loopNm(k+1)+"’ne yükselen",m.up):""}${line(k===0?"⬇ Rezerve düşen":k===1?"⬇ Konferans’a düşen":"⬇ Avrupa’ya düşen",m.down)}${(s.loop.sw||[]).length?`<p style="margin:6px 0">Ülke sınırı: ${esc(loopSwapTxt(s.loop))}</p>`:""}</div>`;
  };
  const cs=[...new Set(L.map(x=>x.loop.c))].reverse();
  return`<div class="card pglass"><div class="pset-lbl">Döngü Geçmişi</div>${cs.map((c,i)=>`<details${i?"":" open"}><summary style="padding:8px 0;cursor:pointer"><b>Döngü ${c}</b></summary>${L.filter(x=>x.loop.c===c).map(one).join("")}</details>`).join("")}${blanks?`<button class="btn pset-sec" data-a="loopclean" style="width:100%;margin-top:10px">${blanks} boş sezonu temizle</button>`:""}</div>`;
}
/* Üç kupada da ülke başına en fazla 10 takım: fazlalık, alt listedeki en güçlü uygun takımla yer değiştirir.
   Yeni yükselenler korunur; önce ülkenin en zayıf eski takımı çıkar. */
const LOOP_CAP=10,LOOP_DOWN={cl:["eu","co","pool"],eu:["co","pool"],co:["pool"]};
function loopCap(w){
  const cur=LOOP_LBL[w.k],by=new Map(T.map(t=>[t.n,t])),keep=new Set(w.up||[]);
  const num=c=>w[cur].filter(n=>by.get(n)&&by.get(n).c===c).length;
  w.sw=[];
  for(;;){
    const over=w[cur].find(n=>by.get(n)&&num(by.get(n).c)>LOOP_CAP);
    if(!over)return w;
    const c=by.get(over).c;
    const out=w[cur].filter(n=>by.get(n)&&by.get(n).c===c).sort((a,b)=>(keep.has(a)-keep.has(b))||V(by.get(a))-V(by.get(b)))[0];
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
function loopNext(s){
  const w=cp(s.loop),k=w.k,m=loopMoves(s),up=k<2?m.up:[],cur=LOOP_LBL[k];
  w[cur]=w[cur].filter(n=>!up.includes(n)&&!m.down.includes(n));
  if(k===0){w.eu=w.eu.concat(up);w.pool=w.pool.concat(m.down)}
  if(k===1){w.cl=w.cl.concat(up);w.co=w.co.concat(m.down)}
  if(k===2){w.eu=w.eu.concat(m.down);w.co=w.co.concat(w.pool.slice(0,8));w.pool=w.pool.slice(8);w.c++}
  w.k=(k+1)%3;
  w.up=up;
  return w;
}
function loopGo(){
  const last=loopLast();
  if(last&&!last.res){store.cur=last.id;sync();st.tab=last.lk?1:0;return"Devam eden döngü turnuvasına geçildi"}
  const w=loopCap(last?loopNext(last):loopStart()),P=w[LOOP_LBL[w.k]].map(n=>ixOf(n));
  if(P.length!==36||P.some(i=>i===undefined))return"Döngü kurulamadı: takım listesi uyuşmuyor";
  const p=CUP_PRESETS.find(x=>x.id===LOOP_KEYS[w.k]),cur0=cur(),reuse=isBlank(cur0);
  /* Açık olan sezon boşsa yenisini açma, onu kullan */
  const id=reuse?cur0.id:Math.max(Date.now(),...store.seasons.map(x=>+x.id+1||0)),s=reuse?cur0:mk(id,0,cur0);
  if(reuse)store.seasons.splice(store.seasons.indexOf(cur0),1);
  const auto=/^Sezon (\d+)$/.exec(reuse?s.name:""),no=auto?+auto[1]:nextNo();
  s.name=`Sezon ${no} (d)`;store.nx=Math.max(no,nextNo()-1);s.cfg=cp(p.cfg);fixC(s.cfg);
  s.rl=Object.assign(cp(DEFR),cp(p.rl),{rg:"all",gmin:0,gmax:99,cap:LOOP_CAP});
  s.cup=p.id;s.loop=w;s.P=P;s.lk=true;s.sn=snapOf(s);s.dn=0;
  store.seasons.push(s);store.cur=id;sync();st.mode=null;st.coopMode=false;st.cpM=null;st.tab=1;
  return s.name+" · "+loopNm(w.k)+" hazır. Takımını rastgele seç"+(w.sw.length?`. Ülke sınırı: ${w.sw.length} takım değişti`:"");
}
function loopCardHtml(){
  const l=loopLast(),k=!l?0:l.res?(l.loop.k+1)%3:l.loop.k;
  const t=!l?"Döngüyü başlat: Konferans Ligi":l.res?`Sıradaki turnuva: ${loopNm(k)}`:`Döngüye devam et: ${loopNm(k)}`;
  return`<button class="btn p pset-pri" data-a="loopgo" style="width:100%;margin-top:10px">${t}</button>`;
}
/* Sonuç ekranı: kim yükseldi, kim düştü */
function loopResultHtml(s){
  if(!s.loop||!s.res)return"";
  const m=loopMoves(s),k=s.loop.k;
  const row=(t,a)=>`<p style="margin:8px 0"><b>${t}:</b> ${a.map(esc).join(", ")}</p>`;
  return`<div class="kinfo">${k<2?row(loopNm(k+1)+"’ne yükselen",m.up):""}${row(k===0?"Rezerve düşen":k===1?"Sonraki Konferans’a düşen":"Sonraki Avrupa’ya düşen",m.down)}${loopLast()===s?loopCardHtml():""}</div>`;
}
