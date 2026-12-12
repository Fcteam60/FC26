/* ---------- REKORLAR ---------- */
function recCard(){
  const S=store.seasons,M=[];S.forEach(x=>(x.mt||[]).forEach(m=>M.push({m,s:x.name,cfg:x.cfg})));
  if(!M.length)return `<div class="card pglass prec"><h3>Rekorlar</h3>${emp("Maç sonuçları girildikçe rekorlar burada toplanır.")}</div>`;
  const mxb=f=>M.reduce((a,b)=>f(b.m)>f(a.m)?b:a);
  const bw=mxb(m=>mres(m)=="w"?m.gf-m.ga:-99),mg=mxb(m=>m.gf+m.ga),ms=mxb(m=>m.gf);
  let ws=0,us=0,wb=0,ub=0;M.forEach(({m})=>{const r=mres(m);ws=r=="w"?ws+1:0;us=r!="l"?us+1:0;wb=Math.max(wb,ws);ub=Math.max(ub,us)});
  const cs=M.filter(x=>x.m.ga==0).length;
  const bs=S.filter(x=>x.res).sort((a,b)=>b.res.st-a.res.st||(b.ts.w||0)-(a.ts.w||0))[0];
  const mTile=(lbl,ic,cls,x)=>{const r=mres(x.m),rdD=x.m.rd==="Grup"?(isUcl(x.cfg)?"Lig Aşaması":isLg(x.cfg)?"Lig":"Grup"):x.m.rd;return `<div class="rec-tile ${cls}"><span class="reci">${XGI[ic]||XGI.pts}</span><div class="recm"><span class="recl">${lbl}</span><b>${esc(x.m.on)}</b><small>${esc(x.s)}${rdD?` · ${esc(rdD)}`:""}</small></div><span class="rec-sc ${r}">${x.m.gf}–${x.m.ga}</span></div>`};
  const tiles=(mres(bw.m)=="w"?mTile("En Büyük Galibiyet","pts","gold",bw):"")+
    mTile("En Çok Gol Atılan Maç","shot","sky",mg)+
    mTile("En Çok Attığın Gol","fin","emr",ms);
  const kpis=`<div class="rec-kpi">`+
    `<div class="rkpi emr${wb?"":" z"}"><b>${wb}</b><span>Galibiyet Serisi</span></div>`+
    `<div class="rkpi sky${ub?"":" z"}"><b>${ub}</b><span>Yenilmezlik</span></div>`+
    `<div class="rkpi gold${cs?"":" z"}"><b>${cs}</b><span>Temiz Kasa</span></div>`+
    `</div>`;
  const bestH=bs?`<div class="rec-best"><span class="reci">${XGI.pts}</span><div><span class="recl">En İyi Sezon</span><b>${esc(bs.name)} · ${esc(rlb(bs.res,bs.cfg,bs.grk))}</b></div></div>`:"";
  return `<div class="card pglass prec"><h3>Rekorlar<small>${M.length} maç · ${S.length} sezon</small></h3><div class="rec-list">${tiles}</div>${kpis}${bestH}</div>`}
