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
/* Güç sıralaması: ekran ve poster aynı sıralamayı, aynı renk eşiğini kullanır */
const hxTone=(v,met)=>met==="g"?(v>0?"w":v<0?"l":"d"):(v>=2?"w":v<1?"l":"d");
const hxTitle=mode=>mode==="s"?"Sezon Güç Sıralaması":"Rakip Güç Sıralaması";
function hxRank(D,met){
  const R=D.rows.map(r=>({r,t:D.tot(r),cells:D.cols.map(c=>({c,q:D.cell(r,c)})).filter(e=>e.q)})).filter(e=>e.t);
  R.sort((a,b)=>hxVal(b.t,met)-hxVal(a.t,met)||b.t.n-a.t.n||TR_CMP(String(a.r.lbl),String(b.r.lbl)));
  const max=met==="g"?Math.max(1,...R.map(e=>Math.abs(e.t.gd))):3;
  R.forEach(e=>{const v=Math.abs(hxVal(e.t,met));e.tone=hxTone(hxVal(e.t,met),met);e.pct=v?Math.max(4,Math.round(v/max*100)):0});
  return R}
const hxIcon=(r,mode)=>mode==="s"?"":`<span class="hx-ic">${mode==="c"&&r.c&&FLG[r.c]?fl(r.c):r.ti!=null&&T[r.ti]?badge(r.ti,24):""}</span>`;
function heatCard(){
  const mode=hxMode(),met=hxMet(),D=hxData(mode);
  if(!D)return "";
  const tabs=`<div class="hx-tabs md" role="tablist" aria-label="Harita türü">${HX_MODES.map(([k,l])=>`<button class="chip ${mode===k?"on":""}" role="tab" aria-selected="${mode===k}" data-a="hxm" data-v="${k}">${l}</button>`).join("")}</div>`+
    `<div class="hx-tabs sm" role="tablist" aria-label="Ölçü">${[["p","Puan / Maç"],["g","Gol Farkı"]].map(([k,l])=>`<button class="chip ${met===k?"on":""}" role="tab" aria-selected="${met===k}" data-a="hxt" data-v="${k}">${l}</button>`).join("")}</div>`;
  const R=hxRank(D,met);
  /* st.hxo: açık satır; "" hepsi kapalı, tanımsız veya listede yoksa birinci açık */
  const open=st.hxo===""?null:R.some(e=>e.r.key===st.hxo)?st.hxo:R[0]&&R[0].r.key;
  const list=R.map((e,i)=>{const on=e.r.key===open;
    const det=on?`<div class="hx-det">${e.cells.map(({c,q})=>`<span class="hx-c ${hxTone(hxVal(q,met),met)}" title="${esc(`${e.r.lbl} · ${c.full}: ${q.w}G ${q.d}B ${q.l}M (${q.gf}–${q.ga})`)}"><small>${esc(c.lbl)}</small><b>${hxTxt(q,met)}</b></span>`).join("")||`<span class="hx-none">Sezon dökümü yok</span>`}</div>`:"";
    return `<li class="hx-r${on?" on":""}"><button class="hx-row" data-a="hxo" data-v="${esc(e.r.key)}" aria-expanded="${on}"><span class="hx-no">${i+1}</span>${hxIcon(e.r,mode)}<span class="hx-mid"><span class="hx-nm">${esc(e.r.lbl)}</span><span class="hx-bar"><i class="${e.tone}" style="width:${e.pct}%"></i></span></span><strong class="hx-tot ${e.tone}">${hxTxt(e.t,met)}</strong></button>${det}</li>`}).join("");
  const sub=mode==="s"?"En iyi sezondan en zoruna · ayrıntı için sezona dokun":mode==="c"?"En rahattan en zora · ayrıntı için ülkeye dokun":"En rahattan en zora · ayrıntı için kulübe dokun";
  return psetCard("compass","sky lux lx-hx",hxTitle(mode),sub,null,tabs+`<ol class="hx-rank">${list}</ol>`+
    `<div class="bar" style="margin-top:10px"><button class="btn p pset-pri" data-a="isig" style="flex:1">Poster Olarak Kaydet</button></div>`)}

/* ---------- Güç Sıralaması Posteri (1080px PNG) ----------
   Ekrandaki kartın aynısı; posterde dokunulamadığı için bütün satırlar açık çizilir. */
async function isiCv(){
  const mode=hxMode(),met=hxMet(),D=hxData(mode);
  if(!D)throw new Error("isi: veri yok");
  const R=hxRank(D,met);
  const idx=R.map(e=>e.r.ti).filter(i=>i!=null);
  if(mode!=="s"&&idx.length&&typeof preloadLogos==="function")await preloadLogos(idx);
  const flags={};
  if(mode==="c")await Promise.all(R.map(async({r})=>{if(r.c)flags[r.c]=await flagImg(r.c)}));
  try{await document.fonts.load('700 30px "FC Sayi"')}catch(e){elog("isi",e&&e.message,"font")}
  const W=1080,P=40,IW=W-2*P,PER=10,CW=86,CH=92,GAP=10,HEAD=132,TOP=190,SP=16;
  const rowH=e=>HEAD+Math.max(1,Math.ceil(e.cells.length/PER))*(CH+GAP)+14;
  const H=Math.max(1080,TOP+R.reduce((a,e)=>a+rowH(e)+SP,0)+100);
  const cv=mkCv(W,H),c=cv.getContext("2d");
  const G="#e2c27a",GH="#f6e3b0",MUT="#98a3b3",BG={w:"#17734a",l:"#9c3328",d:"#4a5163"},BAR={w:"#2fae74",l:"#c4473a",d:"#8b93a7"},NUM={w:"#5fd9a5",l:"#ff8f85",d:GH};
  const box=(x,y,w,h,r,fill,stroke,lw)=>{rr(c,x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw||1.5;c.stroke()}};
  const bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,"#111a29");bg.addColorStop(.5,"#0a0f19");bg.addColorStop(1,"#0c121d");c.fillStyle=bg;c.fillRect(0,0,W,H);
  tx(c,hxTitle(mode).upN(),P,70,62,GH,"left",700);
  tx(c,HX_MODES.find(m=>m[0]===mode)[1]+" · "+(met==="g"?"gol farkı":"puan / maç")+" · en iyiden en zora",P,132,30,MUT,"left",600);
  let y=TOP;
  R.forEach((e,i)=>{const h=rowH(e),r=e.r;
    box(P,y,IW,h,30,"#121a29",i?"rgba(255,255,255,.1)":G,i?1.5:3);
    const cy=y+66;let x=P+30;
    tx(c,i+1,x+14,cy,40,G,"center",700);x+=52;
    if(mode==="c"&&flags[r.c]){c.drawImage(flags[r.c],x,cy-21,62,42);x+=82}
    else if(mode==="r"&&r.ti!=null&&T[r.ti]){drawBadge(c,r.ti,x,cy-28,50);x+=70}
    const bw=W-P-190-x;
    c.font="700 46px "+NUMF;tx(c,fit(c,r.lbl,bw),x,cy-18,46,"#f4f1ea","left",700);
    box(x,cy+22,bw,14,7,"#05080e");
    if(e.pct)box(x,cy+22,Math.max(14,bw*e.pct/100),14,7,BAR[e.tone]);
    tx(c,hxTxt(e.t,met),W-P-30,cy,70,NUM[e.tone],"right",700);
    e.cells.forEach(({c:col,q},k)=>{const px=P+25+(k%PER)*(CW+GAP),py=y+HEAD+Math.floor(k/PER)*(CH+GAP);
      box(px,py,CW,CH,18,BG[hxTone(hxVal(q,met),met)]);
      c.font="700 24px "+NUMF;tx(c,fit(c,col.lbl,CW-8),px+CW/2,py+25,24,"rgba(255,255,255,.85)","center",700);
      tx(c,hxTxt(q,met),px+CW/2,py+63,42,"#fff","center",700)});
    if(!e.cells.length)tx(c,"Sezon dökümü yok",P+30,y+HEAD+CH/2,26,MUT,"left",600);
    y+=h+SP});
  drawPosterFooter(c,W,H,hxTitle(mode).upN());
  return cv}
