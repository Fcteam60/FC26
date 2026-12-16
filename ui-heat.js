/* ---------- KARŞILAŞMA ISI HARİTASI (v30.11) ---------- */
const HX_RDS=["Grup","Play-Off","Son 64","Son 32","Son 16","Çeyrek final","Yarı final","Final"];
const HX_RL={"Grup":"Grup","Play-Off":"Play-Off","Son 64":"Son 64","Son 32":"Son 32","Son 16":"Son 16","Çeyrek final":"ÇF","Yarı final":"YF","Final":"Final"};
const HX_MODES=[["c","Ülke × Sezon"],["r","Rakip × Sezon"],["s","Sezon × Aşama"]];
const hxMode=()=>["c","r","s"].includes(st.hxm)?st.hxm:"c";
const hxMet=()=>st.hxt==="g"?"g":"p";
const hxShort=x=>{const m=String(x.name||"").match(/(\d+)\s*$/);return m?"S"+m[1]:String(x.name||"?").slice(0,5)};
function hxCell(ML){const o=tally(ML),n=o.n;return{n,w:o.w,d:o.d,l:o.l,gf:o.gf,ga:o.ga,gd:o.gf-o.ga,ppm:n?(o.w*3+o.d)/n:0}}
const hxVal=(c,met)=>met==="g"?c.gd:c.ppm;
const hxTxt=(c,met)=>met==="g"?(c.gd>0?"+":c.gd<0?"−":"")+Math.abs(c.gd):String(Math.round(c.ppm*10)/10).replace(".",",");
/* Değer → renk: kırmızı (zor) → amber (denge) → yeşil (hâkim) */
function hxColor(v,met){const t=met==="g"?Math.max(0,Math.min(1,(v+4)/8)):Math.max(0,Math.min(1,v/3));
  const h=t<.5?8+t*2*34:42+(t-.5)*2*108;return `hsla(${h.toFixed(0)},62%,${t>.5?34:40}%,.96)`}
function hxData(mode){
  const S=store.seasons.filter(x=>(x.mt||[]).length),A=allM().filter(e=>e.m&&e.m.on&&typeof e.m.gf=="number"&&typeof e.m.ga=="number");
  if(A.length<2)return null;
  const D=Object.create(null),put=(r,c,m)=>{(D[r+"\u0001"+c]=D[r+"\u0001"+c]||[]).push(m)};
  const sCols=S.map(x=>({key:String(x.id),lbl:hxShort(x),full:x.name})),sSet=new Set(sCols.map(c=>c.key));
  let rows=[],cols=[],rowOf=null;
  if(mode==="s"){
    const rs=S;rows=rs.map(x=>({key:String(x.id),lbl:x.name,x}));
    const set=new Set(rs.map(x=>String(x.id)));
    A.forEach(e=>{if(set.has(String(e.x.id)))put(String(e.x.id),e.m.rd||"Grup",e.m)});
    const seen=new Set(A.filter(e=>set.has(String(e.x.id))).map(e=>e.m.rd||"Grup"));
    const ord=[...HX_RDS.filter(r=>seen.has(r)),...[...seen].filter(r=>!HX_RDS.includes(r))];
    cols=ord.map(r=>({key:r,lbl:HX_RL[r]||String(r).slice(0,7),full:r}));
  }else{
    cols=sCols;
    const cnt=Object.create(null),meta=Object.create(null);
    A.forEach(e=>{const ti=ixOf(e.m.on),t=ti!=null?T[ti]:null,k=mode==="c"?(t?t.c:null):e.m.on;if(!k)return;
      cnt[k]=(cnt[k]||0)+1;meta[k]=meta[k]||{ti:ti,c:t?t.c:null};
      if(sSet.has(String(e.x.id)))put(k,String(e.x.id),e.m)});
    let keys=Object.keys(cnt).filter(k=>cols.some(c=>D[k+"\u0001"+c.key]));
    if(mode==="r")keys=keys.filter(k=>cnt[k]>=2);
    keys.sort((a,b)=>cnt[b]-cnt[a]||TR_CMP(String(a),String(b)));
    rows=keys.slice(0,mode==="c"?8:10).map(k=>({key:k,lbl:mode==="c"?(CN[k]?CN[k][0]:k):k,ti:meta[k].ti,c:meta[k].c}));
  }
  if(!rows.length||!cols.length)return null;
  const cell=(r,c)=>{const L=D[r+"\u0001"+c];return L&&L.length?hxCell(L):null};
  const tot=r=>{const L=cols.flatMap(c=>D[r+"\u0001"+c.key]||[]);return L.length?hxCell(L):null};
  return{mode,rows,cols,cell:(r,c)=>cell(r.key,c.key),tot:r=>tot(r.key)}}
const hxLabel=(r,mode)=>mode==="s"?`<span class="hxl-n">${esc(r.lbl)}</span>`:
  `<span class="hxl-i">${mode==="c"&&r.c&&FLG[r.c]?fl(r.c):r.ti!=null&&T[r.ti]?badge(r.ti,18):""}</span><span class="hxl-n">${esc(r.lbl)}</span>`;
function hxInsight(D,met){
  const R=D.rows.map(r=>({r,t:D.tot(r)})).filter(e=>e.t&&e.t.n>=2);
  if(R.length<2)return "";
  const v=e=>hxVal(e.t,met),best=R.reduce((a,b)=>v(b)>v(a)?b:a),worst=R.reduce((a,b)=>v(b)<v(a)?b:a);
  if(best===worst)return "";
  const tile=(cls,cap,e)=>`<div class="lx-st ${cls}"><small>${cap}</small><b>${esc(e.r.lbl)}</b><em>${hxTxt(e.t,met)}<i>${met==="g"?"gol farkı":"puan/maç"}</i></em></div>`;
  return `<div class="lx-duo">${tile("up","En rahat olduğun",best)}${tile("dn","En çok zorlandığın",worst)}</div>`}
function heatCard(){
  const mode=hxMode(),met=hxMet(),D=hxData(mode);
  if(!D)return "";
  const tabs=`<div class="hx-tabs md" role="tablist" aria-label="Harita türü">${HX_MODES.map(([k,l])=>`<button class="chip ${mode===k?"on":""}" role="tab" aria-selected="${mode===k}" data-a="hxm" data-v="${k}">${l}</button>`).join("")}</div>`+
    `<div class="hx-tabs sm" role="tablist" aria-label="Ölçü">${[["p","Puan / Maç"],["g","Gol Farkı"]].map(([k,l])=>`<button class="chip ${met===k?"on":""}" role="tab" aria-selected="${met===k}" data-a="hxt" data-v="${k}">${l}</button>`).join("")}</div>`;
  const head=`<i class="hx-h l"></i>${D.cols.map(c=>`<i class="hx-h" title="${esc(c.full)}">${esc(c.lbl)}</i>`).join("")}<i class="hx-h t">Toplam</i>`;
  const body=D.rows.map(r=>{
    const cs=D.cols.map(c=>{const q=D.cell(r,c);
      if(!q)return `<i class="hx-c e">·</i>`;
      const ttl=`${r.lbl} · ${c.full}: ${q.w}G ${q.d}B ${q.l}M (${q.gf}–${q.ga})`;
      return `<i class="hx-c" style="background:${hxColor(hxVal(q,met),met)}" title="${esc(ttl)}">${hxTxt(q,met)}</i>`}).join("");
    const t=D.tot(r);
    return `<div class="hx-l">${hxLabel(r,mode)}</div>${cs}${t?`<i class="hx-c t" style="background:${hxColor(hxVal(t,met),met)}" title="${esc(r.lbl)} toplam: ${t.w}G ${t.d}B ${t.l}M">${hxTxt(t,met)}</i>`:`<i class="hx-c e">·</i>`}`}).join("");
  const grid=`<div class="hx-wrap"><div class="hx" style="--hn:${D.cols.length}">${head}${body}</div></div>`;
  const leg=(D.cols.length>5?`<div class="hx-hint">Diğer sütunlar için tabloyu yana kaydır ↔</div>`:"")+`<div class="hx-leg"><span>${met==="g"?"Ağır kayıp (−4)":"Kayıp (0 puan)"}</span><i style="background:linear-gradient(90deg,${hxColor(met==="g"?-4:0,met)},${hxColor(met==="g"?0:1.5,met)},${hxColor(met==="g"?4:3,met)})"></i><span>${met==="g"?"Net üstün (+4)":"Galibiyet (3)"}</span></div>`;
  const sub=mode==="c"?"Rakip ülkelere karşı sezon sezon performans":mode==="r"?"En sık karşılaştığın kulüplerle sezon sezon":"Her sezonda hangi turda nasıl oynadın";
  return psetCard("compass","sky lux lx-hx","Karşılaşma Isı Haritası",sub,null,tabs+grid+leg+hxInsight(D,met)+
    `<div class="bar" style="margin-top:10px"><button class="btn p pset-pri" data-a="isig" style="flex:1">Poster Olarak Kaydet</button></div>`)}

/* ---------- Isı Haritası Posteri (1080px PNG) ---------- */
async function isiCv(){
  const mode=hxMode(),met=hxMet(),D=hxData(mode);
  if(!D)throw new Error("isi: veri yok");
  /* 1080px postere en çok 12 sütun okunur biçimde sığar; Σ tüm sezonları kapsar */
  const cut=mode!=="s"&&D.cols.length>12;if(cut)D.cols=D.cols.slice(-12);
  const ti0=(()=>{const cs=store.seasons.find(x=>x.id==store.cur);return cs&&cs.my!=null&&T[cs.my]?cs.my:null})();
  const tc=ti0!=null?teamCols(ti0):["#38bdf8","#f0c24b"];
  const idx=D.rows.filter(r=>r.ti!=null).map(r=>r.ti);
  if(idx.length&&typeof preloadLogos==="function")await preloadLogos(idx);
  const fimgs={};
  if(mode==="c")await Promise.all(D.rows.map(async r=>{if(r.c)fimgs[r.c]=await flagImg(r.c)}));
  const W=1080,P=44,labW=300,totW=96,n=D.cols.length,gridX=P+labW,avail=W-P-gridX-totW-10,cw=Math.min(104,Math.floor(avail/n)),gx=gridX;
  const rh=70,hh=56,HH=210,rows=D.rows.length,gridH=hh+rows*rh+16,H=Math.max(1080,HH+gridH+240);
  const cv=mkCv(W,H),c=cv.getContext("2d");
  dkBg(c,W,H,tc[0],tc[1],false,"");
  drawPill(c,"KARŞILAŞMA ISI HARİTASI",44,40,340,38,"rgba(56,189,248,.18)","rgba(56,189,248,.06)","rgba(56,189,248,.52)","#7dd3fc",19);
  const mt=HX_MODES.find(m=>m[0]===mode)[1].upN();
  tx(c,mt,44,124,50,"#f8fafc","left",700);
  tx(c,(met==="g"?"HÜCRE: GOL FARKI":"HÜCRE: PUAN / MAÇ")+" · KIRMIZI ZOR · YEŞİL HÂKİM"+(cut?" · SON 12 SEZON · Σ TÜMÜ":""),44,168,20,"#94a3b8","left",600);
  const gy=HH+10;
  glassBox(c,P-6,gy-8,W-2*P+12,gridH+8,22,"rgba(255,255,255,.12)",null);
  // başlık satırı
  D.cols.forEach((col,k)=>{c.font="700 19px "+NUMF;tx(c,fit(c,col.lbl,cw-6),gx+k*cw+cw/2,gy+hh/2,19,"#94a3b8","center",700)});
  tx(c,"Σ",gx+n*cw+totW/2+4,gy+hh/2,24,"#f0c24b","center",700);
  D.rows.forEach((r,ri)=>{
    const y=gy+hh+ri*rh,cy=y+rh/2;
    c.fillStyle=ri%2?"rgba(255,255,255,.025)":"rgba(255,255,255,.0)";rr(c,P+4,y+3,W-2*P-8,rh-6,12);c.fill();
    let lx=P+22;
    if(mode==="c"&&fimgs[r.c]){c.drawImage(fimgs[r.c],lx,cy-14,42,28);lx+=56}
    else if(mode!=="s"&&r.ti!=null){drawBadge(c,r.ti,lx,cy-19,32);lx+=46}
    c.font="700 24px "+NUMF;
    tx(c,fit(c,r.lbl,labW-(lx-P)-8),lx,cy+1,24,"#f1f5f9","left",700);
    D.cols.forEach((col,k)=>{
      const q=D.cell(r,col),x=gx+k*cw+4,w=cw-8;
      if(!q){c.fillStyle="rgba(255,255,255,.045)";rr(c,x,y+8,w,rh-16,11);c.fill();return}
      c.fillStyle=hxColor(hxVal(q,met),met);rr(c,x,y+8,w,rh-16,11);c.fill();
      tx(c,hxTxt(q,met),x+w/2,cy+1,26,"#ffffff","center",700);
    });
    const t=D.tot(r);
    if(t){const x=gx+n*cw+8,w=totW-4;c.fillStyle=hxColor(hxVal(t,met),met);rr(c,x,y+8,w,rh-16,11);c.fill();c.lineWidth=2;c.strokeStyle="rgba(240,194,75,.7)";c.stroke();tx(c,hxTxt(t,met),x+w/2,cy+1,28,"#ffffff","center",700)}
  });
  // gösterge
  const ly=gy+gridH+44,lw=520,lx=(W-lw)/2,lg=c.createLinearGradient(lx,0,lx+lw,0);
  lg.addColorStop(0,hxColor(met==="g"?-4:0,met));lg.addColorStop(.5,hxColor(met==="g"?0:1.5,met));lg.addColorStop(1,hxColor(met==="g"?4:3,met));
  c.fillStyle=lg;rr(c,lx,ly,lw,16,8);c.fill();
  tx(c,met==="g"?"−4 ve altı":"0",lx-14,ly+8,20,"#94a3b8","right",600);tx(c,met==="g"?"+4 ve üstü":"3",lx+lw+14,ly+8,20,"#94a3b8","left",600);
  const ins=hxInsightText(D,met);if(ins)tx(c,fit(c,ins,W-2*P),W/2,ly+56,21,"#cbd5e1","center",600);
  drawPosterFooter(c,W,H,"ISI HARİTASI · "+mt);
  return cv}
function hxInsightText(D,met){
  const R=D.rows.map(r=>({r,t:D.tot(r)})).filter(e=>e.t&&e.t.n>=2);if(R.length<2)return "";
  const v=e=>hxVal(e.t,met),b=R.reduce((a,x)=>v(x)>v(a)?x:a),w=R.reduce((a,x)=>v(x)<v(a)?x:a);if(b===w)return "";
  return `En rahat: ${b.r.lbl} (${hxTxt(b.t,met)})  ·  En zorlandığın: ${w.r.lbl} (${hxTxt(w.t,met)})`}
