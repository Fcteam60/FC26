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
  const ex=hxExtremes(D,met);
  if(!ex)return "";
  const{best,worst}=ex;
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
  /* v30.49: kartla aynı elit görünüm · gece laciverti + şampanya altını */
  const idx=D.rows.filter(r=>r.ti!=null).map(r=>r.ti);
  if(idx.length&&typeof preloadLogos==="function")await preloadLogos(idx);
  const fimgs={};
  if(mode==="c")await Promise.all(D.rows.map(async r=>{if(r.c)fimgs[r.c]=await flagImg(r.c)}));
  const W=1080,P=44,labW=300,totW=96,n=D.cols.length,gridX=P+labW,avail=W-P-gridX-totW-22,cw=Math.min(104,Math.floor(avail/n));
  const gx=gridX,rows=D.rows.length,rh=74,hh=62,HH=214,gridH=hh+rows*rh+18,H=Math.max(1080,HH+gridH+318);
  const cv=mkCv(W,H),c=cv.getContext("2d");
  const G="#e2c27a",GH="#f6e3b0",MUT="#98a3b3",gold=a=>`rgba(226,194,122,${a})`;
  const lg=(x0,y0,x1,y1,st)=>{const g=c.createLinearGradient(x0,y0,x1,y1);st.forEach(([o,col])=>g.addColorStop(o,col));return g};
  const box=(x,y,w,h,r,fill,stroke,lw)=>{rr(c,x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw||1.5;c.stroke()}};
  const jewel=(x,y,w,h,col)=>{c.save();c.shadowColor="rgba(0,0,0,.4)";c.shadowBlur=10;c.shadowOffsetY=4;box(x,y,w,h,13,col);c.restore();
    box(x,y,w,h,13,lg(0,y,0,y+h,[[0,"rgba(255,255,255,.14)"],[.45,"rgba(255,255,255,0)"],[1,"rgba(0,0,0,.28)"]]),"rgba(255,255,255,.18)")};
  c.fillStyle=lg(0,0,0,H,[[0,"#111a29"],[.5,"#0a0f19"],[1,"#0c121d"]]);c.fillRect(0,0,W,H);
  const gl=c.createRadialGradient(W/2,-60,20,W/2,-60,720);gl.addColorStop(0,gold(.2));gl.addColorStop(1,gold(0));c.fillStyle=gl;c.fillRect(0,0,W,760);
  box(14,14,W-28,H-28,30,null,lg(0,0,W,H,[[0,gold(.8)],[.3,gold(.16)],[.7,gold(.1)],[1,gold(.55)]]),2);
  // başlık
  const mt=HX_MODES.find(m=>m[0]===mode)[1].upN();
  tx(c,"KARŞILAŞMA ISI HARİTASI",W/2,58,22,G,"center",800);
  tx(c,mt,W/2,116,54,"#fbf6ea","center",700);
  c.fillStyle=lg(P,0,W-P,0,[[0,gold(0)],[.5,gold(.75)],[1,gold(0)]]);c.fillRect(P,156,W-2*P,1.5);
  tx(c,(met==="g"?"HÜCRE: GOL FARKI":"HÜCRE: PUAN / MAÇ")+(cut?" · SON 12 SEZON · TOPLAM TÜM SEZONLAR":""),W/2,184,19,MUT,"center",600);
  const gy=HH;
  box(P-10,gy,W-2*P+20,gridH,24,"rgba(255,255,255,.022)",gold(.2));
  D.cols.forEach((col,k)=>{const x=gx+k*cw;c.font="700 19px "+NUMF;tx(c,fit(c,col.lbl,cw-6),x+cw/2,gy+hh/2+2,19,MUT,"center",700);c.fillStyle=gold(.35);c.fillRect(x+6,gy+hh-6,cw-12,1.5)});
  const tX=gx+n*cw+10;
  tx(c,"TOPLAM",tX+totW/2,gy+hh/2+2,17,GH,"center",800);c.fillStyle=gold(.7);c.fillRect(tX+4,gy+hh-6,totW-8,1.5);
  D.rows.forEach((r,ri)=>{
    const y=gy+hh+ri*rh,cy=y+rh/2;
    if(ri){c.fillStyle=gold(.07);c.fillRect(P+8,y,labW-24,1)}
    let lx=P+14;
    if(mode==="c"&&fimgs[r.c]){c.drawImage(fimgs[r.c],lx,cy-14,42,28);box(lx,cy-14,42,28,2,null,"rgba(255,255,255,.22)",1);lx+=56}
    else if(mode!=="s"&&r.ti!=null){drawBadge(c,r.ti,lx,cy-19,32);lx+=46}
    c.font="700 25px "+NUMF;
    tx(c,fit(c,r.lbl,gx-lx-12),lx,cy+1,25,"#f4f1ea","left",700);
    D.cols.forEach((col,k)=>{
      const q=D.cell(r,col),x=gx+k*cw+4,w=cw-8;
      if(!q){box(x,y+7,w,rh-14,13,"rgba(255,255,255,.018)","rgba(255,255,255,.06)",1);tx(c,"·",x+w/2,cy,22,"rgba(152,163,179,.5)","center",700);return}
      jewel(x,y+7,w,rh-14,hxColor(hxVal(q,met),met));
      tx(c,hxTxt(q,met),x+w/2,cy+1,27,"#ffffff","center",700);
    });
    const t=D.tot(r);
    if(t){jewel(tX,y+7,totW,rh-14,hxColor(hxVal(t,met),met));box(tX,y+7,totW,rh-14,13,null,G,2.5);tx(c,hxTxt(t,met),tX+totW/2,cy+1,29,"#ffffff","center",700)}
  });
  // gösterge
  const ly=gy+gridH+36,lw=520,lx=(W-lw)/2;
  box(lx,ly,lw,10,5,lg(lx,0,lx+lw,0,[[0,hxColor(met==="g"?-4:0,met)],[.5,hxColor(met==="g"?0:1.5,met)],[1,hxColor(met==="g"?4:3,met)]]));
  tx(c,met==="g"?"−4 ve altı":"0 puan",lx-16,ly+5,19,MUT,"right",600);tx(c,met==="g"?"+4 ve üstü":"3 puan",lx+lw+16,ly+5,19,MUT,"left",600);
  // özet kutuları
  const ex=hxExtremes(D,met);
  if(ex){const by=ly+40,bw=(W-2*P-16)/2,bh=132;
    [["EN RAHAT OLDUĞUN",ex.best,"#4fd6a6"],["EN ÇOK ZORLANDIĞIN",ex.worst,"#ef7b85"]].forEach(([cap,e,col],i)=>{
      const x=P+i*(bw+16);
      box(x,by,bw,bh,20,"rgba(255,255,255,.032)",gold(.24));
      tx(c,cap,x+26,by+30,17,MUT,"left",800);
      c.font="700 31px "+NUMF;tx(c,fit(c,e.r.lbl,bw-52),x+26,by+68,31,"#f4f1ea","left",700);
      const v=hxTxt(e.t,met);c.font="800 36px "+NUMF;const vw=c.measureText(v).width;
      tx(c,v,x+26,by+106,36,col,"left",800);
      tx(c,met==="g"?"gol farkı":"puan/maç",x+38+vw,by+110,18,MUT,"left",600);
    })}
  drawPosterFooter(c,W,H,"ISI HARİTASI · "+mt);
  return cv}
function hxExtremes(D,met){
  const R=D.rows.map(r=>({r,t:D.tot(r)})).filter(e=>e.t&&e.t.n>=2);if(R.length<2)return null;
  const v=e=>hxVal(e.t,met),best=R.reduce((a,x)=>v(x)>v(a)?x:a),worst=R.reduce((a,x)=>v(x)<v(a)?x:a);
  return best===worst?null:{best,worst}}
