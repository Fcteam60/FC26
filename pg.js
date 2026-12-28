/* 36 takımlı Avrupa kupaları: puan durumu ve eleme ağacı. Ekran ve paylaşım AYNI çizimi kullanır. */
const pgSw=s=>!!(s&&s.cfg&&isUcl(s.cfg)&&!s._coop);
const pgKit=(c,W,H)=>({
  t(s,x,y,z,col,al,max){c.font="700 "+z+"px "+NUMF;tx(c,max?fit(c,s,max):s,x,y,z,col,al||"center",700)},
  gold(a,b){const g=c.createLinearGradient(0,a,0,b);g.addColorStop(0,"#fff6d0");g.addColorStop(.5,"#ecc76a");g.addColorStop(1,"#a87c28");return g},
  glow(x,y,r,col){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,"rgba("+col+")");g.addColorStop(1,"rgba(0,0,0,0)");c.fillStyle=g;c.fillRect(0,0,W,H)}
});
async function pgTable(s){
  const rows=withSn(s,()=>calcGroupTable(s,0)),W=1080,H=1600,cv=mkCv(W,H),c=cv.getContext("2d"),k=pgKit(c,W,H),G="#f3dc9a",hits=[];
  await preloadLogos(rows.map(r=>r.ti));try{await document.fonts.load('700 30px "FC Sayi"')}catch(e){elog("pg",e&&e.message,"font")}
  c.fillStyle="#0a0d14";c.fillRect(0,0,W,H);k.glow(540,0,800,"23,50,86,1");
  k.t("PUAN DURUMU",48,80,66,G,"left");k.t(swName(s.cfg)+" · "+s.name,48,135,30,"#9fb0c8","left");
  [0,1].forEach(n=>{const x=40+n*510;k.t("P",x+458,195,24,"#9fb0c8");k.t("AV",x+394,195,24,"#9fb0c8");
    rows.slice(n*18,n*18+18).forEach((r,j)=>{const i=n*18+j,y=220+j*72,me=r.ti===s.my,col=i<8?"#4ade80":i<24?"#60a5fa":"#64748b";
      rr(c,x,y,490,64,18);c.fillStyle=me?"rgba(243,217,143,.18)":"rgba(255,255,255,.045)";c.fill();c.lineWidth=2;c.strokeStyle=me?G:"rgba(243,217,143,.2)";c.stroke();
      c.fillStyle=col;c.fillRect(x+4,y+14,6,36);k.t(String(i+1),x+40,y+33,28,col);drawBadge(c,r.ti,x+70,y+8,28);
      k.t(T[r.ti].n,x+118,y+33,29,me?G:"#fff","left",245);k.t((r.gd>0?"+":"")+r.gd,x+394,y+33,26,"#9fb0c8");k.t(String(r.pts),x+458,y+33,34,G);
      hits.push({x,y,w:490,h:64,ti:r.ti})})});
  k.t("1–8 Son 16  ·  9–24 Play-off  ·  25–36 Elendi",540,1535,28,"#9fb0c8");
  drawPosterFooter(c,W,H,s.name);return{cv,hits}
}
async function pgKo(s){
  initKoBracket(s,false);const ko=ensureSim(s).ko,RDs=rds(s.cfg).filter(r=>r!=="Grup");
  const W=2800,H=1650,CX=1400,cv=mkCv(W,H),c=cv.getContext("2d"),k=pgKit(c,W,H),hits=[];
  const ids=RDs.flatMap(r=>(ko[r]||[]).flatMap(p=>[p.t1,p.t2])).filter(i=>i!=null&&T[i]);await preloadLogos(ids);
  try{await document.fonts.load('700 30px "FC Sayi"')}catch(e){elog("pg",e&&e.message,"font")}
  const cup=await cvImg("cups/"+(s.cfg.sw||"ucl")+".png").catch(()=>null);
  c.fillStyle="#04060b";c.fillRect(0,0,W,H);k.glow(CX,520,1300,"34,66,112,.75");k.glow(CX,560,520,"243,205,110,.22");
  for(let i=-5;i<=5;i++){c.beginPath();c.moveTo(CX,-200);c.lineTo(CX+i*330-60,H);c.lineTo(CX+i*330+60,H);c.fillStyle="rgba(180,205,255,.018)";c.fill()}
  [[24,3],[38,1]].forEach(([m,lw])=>{c.lineWidth=lw;c.strokeStyle=k.gold(0,H);c.globalAlpha=.6;rr(c,m,m,W-2*m,H-2*m,26);c.stroke();c.globalAlpha=1});
  k.t(swUp(s.cfg),CX,85,34,"#9fb0c8");k.t("ELEME AĞACI",CX,170,116,k.gold(115,225));k.t(s.name.upN(),CX,252,30,"#9fb0c8");
  const WS=[310,310,240,230],XL=[60,400,740,1010],CNT=[4,4,2,1],Y=(n,i)=>380+1180/n*(i+.5),X=(d,r)=>d?W-XL[r]-WS[r]:XL[r];
  const pair=(r,d,i)=>(ko[RDs[r]]||[])[d*CNT[r]+i]||null;
  const link=(d,r,y1,y2,on)=>{const a=d?X(d,r):X(d,r)+WS[r],b=d?X(d,r+1)+WS[r+1]:X(d,r+1),m=(a+b)/2,q=Math.min(14,Math.abs(y2-y1)/2);
    c.save();c.beginPath();c.moveTo(a,y1);c.arcTo(m,y1,m,y2,q);c.arcTo(m,y2,b,y2,q);c.lineTo(b,y2);c.lineWidth=on?5:2;c.strokeStyle=on?"#f3d37c":"rgba(150,175,215,.3)";c.stroke();c.restore()};
  const panel=(x,y,w,h,hi)=>{c.save();c.shadowColor=hi?"rgba(243,200,90,.55)":"rgba(0,0,0,.7)";c.shadowBlur=hi?34:22;rr(c,x,y,w,h,16);
    const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,hi?"#4a3c1c":"#1b2740");g.addColorStop(1,hi?"#1f190c":"#0b111f");c.fillStyle=g;c.fill();c.restore();
    rr(c,x,y,w,h,16);c.lineWidth=hi?3:1.5;c.strokeStyle=hi?k.gold(y,y+h):"rgba(243,217,143,.3)";c.stroke()};
  const tie=(x,y,w,p)=>{const done=!!(p&&p.w!=null),mine=!!(p&&(p.t1===s.my||p.t2===s.my));
    const note=!done?"":[p.leg1&&p.leg2?p.leg1[0]+"–"+p.leg1[1]+" · "+p.leg2[0]+"–"+p.leg2[1]:"",p.pf!=null?"pen "+p.pf+"–"+p.pa:p.et?"uz.":""].filter(Boolean).join("  ");
    const h=note?132:112,y0=y-h/2;panel(x,y0,w,h,mine);
    [0,1].forEach(n=>{const ti=p?(n?p.t2:p.t1):null,yy=y0+30+n*52,lose=done&&p.w!==ti;
      if(ti==null||!T[ti]){c.fillStyle="rgba(150,175,215,.18)";c.fillRect(x+62,yy-4,w*.45,8);return}
      c.fillStyle=bspec(ti).c1;rr(c,x+5,yy-17,6,34,3);c.fill();c.save();if(lose)c.globalAlpha=.45;drawBadge(c,ti,x+22,yy-23,28);c.restore();
      k.t(T[ti].n,x+68,yy,29,lose?"#6f7f9b":ti===s.my?"#ffe9a6":"#fff","left",w-130);
      if(done){if(!lose){rr(c,x+w-52,yy-21,40,42,9);c.fillStyle=k.gold(yy-21,yy+21);c.fill()}k.t(String(n?p.g2:p.g1),x+w-32,yy+1,32,lose?"#6f7f9b":"#1d1500")}
      hits.push({x,y:yy-26,w,h:52,ti})});
    if(note)k.t(note,x+w/2,y0+h-16,20,"#8d9cb8",null,w-16)};
  const mine=p=>!!(p&&(p.t1===s.my||p.t2===s.my));
  [0,1].forEach(d=>{
    [0,1,2].forEach(r=>{for(let i=0;i<CNT[r];i++){const j=r?i>>1:i;link(d,r,Y(CNT[r],i),Y(CNT[r+1],j),mine(pair(r,d,i))&&mine(pair(r+1,d,j)))}});
    [0,1,2,3].forEach(r=>{for(let i=0;i<CNT[r];i++)tie(X(d,r),Y(CNT[r],i),WS[r],pair(r,d,i));k.t(["PLAY-OFF","SON 16","ÇEYREK FİNAL","YARI FİNAL"][r],X(d,r)+WS[r]/2,345,28,"#ecc76a")});
    c.beginPath();c.moveTo(d?X(d,3):X(d,3)+WS[3],Y(1,0));c.lineTo(CX,Y(1,0));c.lineTo(CX,1070);c.lineWidth=2;c.strokeStyle="rgba(150,175,215,.3)";c.stroke()});
  if(cup){const th=600,tw=th*cup.width/cup.height;c.save();c.shadowColor="rgba(255,214,120,.55)";c.shadowBlur=70;c.drawImage(cup,CX-tw/2,385,tw,th);c.restore()}
  const f=(ko[RDs[4]]||[])[0];k.t("FİNAL",CX,1040,54,k.gold(1010,1070));tie(CX-210,1180,420,f);
  k.t("ŞAMPİYON",CX,1350,34,"#9fb0c8");k.t(f&&f.w!=null?T[f.w].n.upN():"★  ★  ★",CX,1420,52,k.gold(1395,1445),null,600);
  k.t("FC 27 GRUP LİGİ",90,1595,28,"#ecc76a","left");return{cv,hits}
}
/* paylaşım: 36 takımlı kupada yeni çizim, diğer biçimler eskisi gibi */
const pgOldKura=kuraCv,pgOldKo=koCv;
kuraCv=async s=>pgSw(s)&&withSn(s,()=>calcGroupTable(s,0)).some(r=>r.o)?(await pgTable(s)).cv:pgOldKura(s);
koCv=async s=>pgSw(s)?(await pgKo(s)).cv:pgOldKo(s);
/* ekran: aynı canvas resim olarak, üstünde takım dokunma alanları */
const pgCache={};
const pgHolder=(kind,c="")=>`<div data-pg="${kind}" data-c="${c}" style="${kind=="ko"?"overflow-x:auto":""}">${pgCache[kind+c]||'<div class="note">Hazırlanıyor…</div>'}</div>`;
async function pgMount(){
  await pgStars();
  const s=cur();
  for(const el of document.querySelectorAll("[data-pg]")){
    const kind=el.dataset.pg,{cv,hits}=await(kind=="ko"?pgKo(s):kind=="isi"?pgHeat():kind=="kar"?pgCareer():kind=="dg"?pgCycle({c:+el.dataset.c}).then(cv=>({cv,hits:[]})):kind=="dna"?karneDnaCv(store.seasons.find(z=>z.id==el.dataset.c)).then(cv=>({cv,hits:[]})):pgTable(s)),pc=(v,t)=>(v/t*100).toFixed(3)+"%";
    const html=`<div style="position:relative;width:${kind=="ko"?"1400px":"100%"}"><img src="${cv.toDataURL()}" alt="${kind=="ko"?"Eleme ağacı":kind=="isi"?"Isı haritası":kind=="kar"?"Kariyer özeti":kind=="dg"?"Döngü kupaları":kind=="dna"?"Taktiksel DNA":"Puan durumu"}" style="display:block;width:100%;border-radius:12px">${hits.map(h=>`<button data-a="tinfo" data-i="${h.ti}" aria-label="${esc(T[h.ti].n)} kadrosunu incele" style="position:absolute;background:transparent;border:0;padding:0;left:${pc(h.x,cv.width)};top:${pc(h.y,cv.height)};width:${pc(h.w,cv.width)};height:${pc(h.h,cv.height)}"></button>`).join("")}</div>`;
    const key=kind+(el.dataset.c||"");if(pgCache[key]!==html||!el.querySelector("img")){const x=el.scrollLeft;el.innerHTML=pgCache[key]=html;el.scrollLeft=x}
  }
}
const pgOldRender=render;
render=function(){const r=pgOldRender.apply(this,arguments);safeCall(()=>{pgMount().catch(e=>elog("pg",e&&e.message,"pg.js"))});return r};

/* ısı haritası: karttaki sekmeler aynı kalır, harita ve poster tek çizim */
async function pgHeat(){
  const mode=hxMode(),met=hxMet(),D=hxData(mode);if(!D)throw new Error("isi: veri yok");
  const cols=D.cols.slice(-12),n=cols.length,rh=92,W=1080,H=Math.max(1080,230+D.rows.length*rh+290),cv=mkCv(W,H),c=cv.getContext("2d"),k=pgKit(c,W,H),G="#f3dc9a",M="#9fb0c8";
  await preloadLogos(D.rows.map(r=>r.ti).filter(i=>i!=null));
  const fl_={};if(mode==="c")await Promise.all(D.rows.map(async r=>{if(r.c)fl_[r.c]=await flagImg(r.c)}));
  c.fillStyle="#0a0d14";c.fillRect(0,0,W,H);k.glow(540,0,800,"23,50,86,1");
  k.t("ISI HARİTASI",48,80,66,G,"left");k.t(HX_MODES.find(m=>m[0]===mode)[1]+" · "+(met==="g"?"gol farkı":"maç başı puan")+(D.cols.length>12?" · son 12 sezon":""),48,135,30,M,"left");
  const x0=300,cw=Math.min(100,660/n);
  cols.forEach((col,i)=>k.t(col.lbl,x0+i*cw+cw/2,200,22,M,"center",cw-4));k.t("Toplam",1000,200,22,G);
  D.rows.forEach((r,j)=>{const y=230+j*rh,f=fl_[r.c];
    if(f)c.drawImage(f,48,y+24,44,30);else if(r.ti!=null&&T[r.ti])drawBadge(c,r.ti,48,y+18,44);
    k.t(r.lbl,104,y+41,28,"#fff","left",185);
    cols.forEach((col,i)=>{const q=D.cell(r,col),x=x0+i*cw;rr(c,x+3,y+4,cw-6,rh-12,10);c.fillStyle=q?hxColor(hxVal(q,met),met):"rgba(255,255,255,.04)";c.fill();if(q)k.t(hxTxt(q,met),x+cw/2,y+42,24,"#fff","center",cw-10)});
    const tt=D.tot(r);if(tt)k.t(hxTxt(tt,met),1000,y+41,38,G)});
  const ex=hxExtremes(D,met);
  if(ex)[["En rahat olduğun",ex.best,"#4ade80"],["En çok zorlandığın",ex.worst,"#ff8f8f"]].forEach(([l,e,col],i)=>{const x=40+i*510,y=H-260;rr(c,x,y,490,150,22);c.fillStyle="rgba(255,255,255,.045)";c.fill();
    k.t(l,x+245,y+32,26,M);k.t(e.r.lbl,x+245,y+80,42,"#fff","center",460);k.t(hxTxt(e.t,met),x+245,y+124,34,col)});
  drawPosterFooter(c,W,H,"ISI HARİTASI");return{cv,hits:[]}
}
isiCv=async()=>(await pgHeat()).cv;

/* maç günü afişi */
matchdayCv=async q=>{
  const s=q.x,opp=q.opp,rd=q.rd||"Grup",lg=q.lg||0,me=s&&s.my!=null&&T[s.my]?s.my:null;
  if(me==null||opp==null||!T[opp])throw new Error("Maç günü afişi için takımlar eksik");
  await preloadLogos([me,opp]);try{await document.fonts.load('700 30px "FC Sayi"')}catch(e){elog("pg",e&&e.message,"font")}
  const wi=typeof mcGetWhatIf==="function"?mcGetWhatIf(s,opp,rd,lg):null,has=!!(wi&&wi.base&&wi.w&&wi.l);
  const a=RT(s,me),b=RT(s,opp),W=1080,H=has?1690:1560,cv=mkCv(W,H),c=cv.getContext("2d"),k=pgKit(c,W,H),G="#f3dc9a",M="#9fb0c8",face=(await cvXiStyle(false)).au;
  c.fillStyle="#0a0d14";c.fillRect(0,0,W,H);
  [[me,[[0,0],[610,0],[470,700],[0,700]]],[opp,[[610,0],[W,0],[W,700],[470,700]]]].forEach(([ti,p])=>{c.beginPath();p.forEach((v,i)=>i?c.lineTo(...v):c.moveTo(...v));c.fillStyle="rgb("+cvMacTint(ti)+")";c.fill()});
  const fade=c.createLinearGradient(0,480,0,700);fade.addColorStop(0,"rgba(10,13,20,0)");fade.addColorStop(1,"#0a0d14");c.fillStyle=fade;c.fillRect(0,480,W,222);
  const stage=rd==="Grup"?(isUcl(s.cfg)?"Lig aşaması":"Grup")+(lg?" · "+lg+". maç":""):rd;
  k.t(s.name+" · "+(isUcl(s.cfg)?swName(s.cfg)+" · ":"")+stage,540,60,30,"#fff","center",980);
  drawBadge(c,me,100,130,220);drawBadge(c,opp,760,130,220);k.t("VS",540,250,200,G);
  [[me,a,220],[opp,b,860]].forEach(([ti,r,x])=>{k.t(T[ti].n.upN(),x,430,50,"#fff","center",390);k.t(Math.round(r.g)+" GEN",x,490,32,G)});
  k.t("MAÇ GÜNÜ",540,605,128,G);
  [["Hücum","a"],["Orta saha","o"],["Savunma","d"]].forEach(([l,key],i)=>{const y=735+i*82,va=Math.round(a[key]),vb=Math.round(b[key]);
    k.t(String(va),90,y,44,va>=vb?G:"#fff");k.t(String(vb),990,y,44,vb>=va?G:"#fff");k.t(l,540,y-10,28,M);
    c.fillStyle=va>=vb?G:"#46546e";c.fillRect(534-340*va/100,y+18,340*va/100,8);c.fillStyle=vb>=va?G:"#46546e";c.fillRect(546,y+18,340*vb/100,8)});
  const pr=predict(s,opp)||{w:34,d:32,l:34};
  k.t("Galibiyet %"+pr.w,60,995,32,"#4ade80","left");k.t("Beraberlik %"+pr.d,540,995,32,"#cbd5e1");k.t("Mağlubiyet %"+pr.l,1020,995,32,"#ff8f8f","right");
  let x=60;[[pr.w,"#4ade80"],[pr.d,"#64748b"],[pr.l,"#ff8f8f"]].forEach(([v,col])=>{c.fillStyle=col;c.fillRect(x,1025,Math.max(0,960*v/100-4),14);x+=960*v/100});
  k.t("KİLİT OYUNCULAR",540,1100,32,G);
  [[me,200],[opp,680]].forEach(([ti,px])=>{const p=squadOf(ti).slice().sort((m,n)=>n.o-m.o)[0];if(!p)return;c.drawImage(face,px,1135,200,244);
    k.t(String(p.o),px+54,1196,62,"#2b1f04");k.t(trp(p.p),px+54,1244,26,"#2b1f04");drawBadge(c,ti,px+106,1177,68);k.t(luName(p.n),px+100,1311,34,"#fff","center",176)});
  const hh=h2h(opp);k.t(hh?"Aranızda: "+hh.o.w+"G "+hh.o.d+"B "+hh.o.l+"M · son "+hh.last.gf+"–"+hh.last.ga:"İlk karşılaşma",540,1435,30,M);
  if(has){const isFin=rd===RN[2],ucl8=wi.ucl&&wi.inGrp&&wi.base.q+wi.base.po>=95,isSf=!wi.inGrp&&!wi.lg&&rd===RN[4];
    const pick=r=>isFin?r.ch:isSf?r.fin:wi.lg?r.ch:ucl8?r.q:wi.ucl&&wi.inGrp?r.q+r.po:wi.inGrp?r.q:r.nextRd;
    const l=isFin?"Kupa şansı":isSf?"Final şansı":wi.lg?"Şampiyonluk":ucl8?"İlk 8":wi.ucl&&wi.inGrp?"İlk 24":"Tur şansı";
    [[wi.isLeg2?"2. maçı alırsan":"Kazanırsan",wi.w,"#4ade80"],["Kaybedersen",wi.l,"#ff8f8f"]].forEach(([cap,r,col],i)=>{const x=40+i*510;rr(c,x,1475,490,120,22);c.fillStyle="rgba(255,255,255,.045)";c.fill();k.t(cap,x+245,1507,28,M);k.t(l+" %"+pick(r),x+245,1558,46,col)})}
  drawPosterFooter(c,W,H,today());return cv
};
/* ekrandaki ısı haritası kartında tablo yerine posterin çizimi */
const pgOldHeat=heatCard;
heatCard=()=>pgOldHeat().replace(/<div class="hx-wrap">[\s\S]*(?=<div class="bar")/,()=>pgHolder("isi"));

/* kariyer özeti: karttaki sayılar ve paylaşım görseli tek çizim */
const pgBase=(W,H)=>{const cv=mkCv(W,H),c=cv.getContext("2d"),k=pgKit(c,W,H);c.fillStyle="#0a0d14";c.fillRect(0,0,W,H);k.glow(540,0,800,"23,50,86,1");return{cv,c,k}};
const pgBox=(c,x,y,w,h,hi)=>{rr(c,x,y,w,h,22);c.fillStyle=hi?"rgba(243,217,143,.16)":"rgba(255,255,255,.045)";c.fill();c.lineWidth=2;c.strokeStyle=hi?"#f3dc9a":"rgba(243,217,143,.2)";c.stroke()};
async function pgCareer(){
  const mode=st.hmod||"all",d=careerData(mode),t=d.t,tot=t.w+t.d+t.l,G="#f3dc9a",M="#9fb0c8";
  const extra=[d.ga&&["Skor katkısı lideri",d.ga.n,d.ga.v+" G+A"],d.mom&&["Maçın adamı lideri",d.mom.n,d.mom.v+" MOTM"],d.duo&&["Altın ikili",d.duo.n,d.duo.tot+" ortak gol"],d.best>=0&&["En iyi sonuç",(mode=="lg"?SNL:SN)[d.best],""]].filter(Boolean);
  const lead=[d.g&&["En golcü",d.g,"GOL"],d.a&&["Asist lideri",d.a,"ASİST"]].filter(Boolean);
  const own=n=>{const s=store.seasons.filter(s=>s.my!=null&&(s.pl||[]).some(p=>p.n===n)).pop();return s?s.my:null};
  await preloadLogos(lead.map(l=>own(l[1].n)).filter(i=>i!=null));const face=(await cvXiStyle(false)).au;
  const W=1080,H=640+(lead.length?480:0)+extra.length*100+90,{cv,c,k}=pgBase(W,H);
  k.t(mode=="lg"?"LİG KARİYERİ":mode=="cup"?"KUPA KARİYERİ":"MENAJER KARİYERİ",48,80,66,G,"left");k.t((store.owner?store.owner+" · ":"")+d.n+" biten sezon · "+tot+" maç",48,135,30,M,"left");
  [["Şampiyonluk",d.ch],["Galibiyet oranı","%"+(tot?Math.round(t.w/tot*100):0)],["Averaj",(t.gf>t.ga?"+":"")+(t.gf-t.ga)]].forEach(([l,v],i)=>{const x=40+i*340;pgBox(c,x,190,320,220,!i);k.t(String(v),x+160,280,104,G);k.t(l,x+160,372,28,M)});
  [["Galibiyet",t.w,"#4ade80"],["Beraberlik",t.d,"#cbd5e1"],["Mağlubiyet",t.l,"#ff8f8f"],["Gol",t.gf,"#fff"],["Yenen",t.ga,"#fff"]].forEach(([l,v,col],i)=>{const x=40+i*204;pgBox(c,x,430,188,170);k.t(String(v),x+94,500,60,col);k.t(l,x+94,570,26,M)});
  let y=630;
  if(lead.length){lead.forEach(([l,o,u],i)=>{const px=lead.length>1?190+i*400:390,ti=own(o.n);c.drawImage(face,px,y,300,366);k.t(String(o.v),px+82,y+92,92,"#2b1f04");k.t(u,px+82,y+165,36,"#2b1f04");if(ti!=null)drawBadge(c,ti,px+159,y+62,102);k.t(o.n,px+150,y+264,48,"#fff","center",264);k.t(l,px+150,y+408,32,M)});y+=470}
  extra.forEach(([l,n,v])=>{pgBox(c,40,y,1000,86);k.t(l,70,y+44,28,M,"left");k.t(n,390,y+44,36,"#fff","left",430);k.t(v,1010,y+44,32,G,"right");y+=100});
  drawPosterFooter(c,W,H,today());return{cv,hits:[]}
}
kariyerCv=async()=>(await pgCareer()).cv;
const pgOldCareer=careerCard;
careerCard=mode=>pgOldCareer(mode).replace(/<div class="car-kpi">[\s\S]*(?=<div class="bar")/,()=>pgHolder("kar"));

/* döngü görseli (uygulama içi önizleme ve paylaşım aynı) */
const pgCycle=async x=>{
  const list=loopCycle(x.c);
  const has=i=>i!=null&&!!T[i],G="#f3dc9a",M="#9fb0c8";await preloadLogos([...new Set(list.flatMap(s=>s?[s.res&&s.res.ch,s.my]:[]).filter(has))]);
  const cups=await Promise.all(LOOP_KEYS.map(n=>cvImg("cups/"+n+".png").catch(()=>null)));
  const W=1080,H=1350,{cv,c,k}=pgBase(W,H),won=list.filter(s=>s&&s.res&&has(s.my)&&s.res.ch===s.my).length;
  k.t("DÖNGÜ "+x.c,48,80,66,G,"left");k.t("Avrupa döngüsü · "+(won===3?"üçleme!":won+"/3 kupa"),48,135,30,M,"left");
  list.forEach((s,i)=>{const y=190+i*360,col=["#4ade80","#fb923c","#60a5fa"][i],ch=s&&s.res?s.res.ch:null,my=s?s.my:null,win=has(my)&&ch===my,q=(s&&s.ts)||{},im=cups[i];
    pgBox(c,40,y,1000,335,win);c.fillStyle=col;c.fillRect(44,y+30,7,275);
    if(im){const h=270,w=h*im.width/im.height;c.drawImage(im,165-w/2,y+32,w,h)}
    k.t(loopNm(i),310,y+48,40,col,"left",690);k.t("Şampiyon",310,y+105,24,M,"left");if(has(ch))drawBadge(c,ch,310,y+128,56);k.t(has(ch)?T[ch].n:"—",385,y+164,44,G,"left",610);
    k.t(has(my)?"Sen: "+T[my].n:!s?"Sırada":s.res?"Takımsız tamamlandı":"Oynanıyor",310,y+245,34,"#fff","left",580);
    if(has(my)){k.t(win?"Şampiyon":s.res?rlb(s.res,s.cfg,s.grk).trim():"Devam ediyor",310,y+282,26,M,"left",580);k.t((q.w||0)+"G "+(q.d||0)+"B "+(q.l||0)+"M · Gol "+(q.gf||0)+"–"+(q.ga||0),310,y+314,24,M,"left",580);drawBadge(c,my,940,y+236,56)}});
  drawPosterFooter(c,W,H,"DÖNGÜ "+x.c);return cv
};

/* sezon karnesi 1/2 */
karneCv=async(x,p,targetCv)=>{
  if(!x||x.my==null||!x.ts)throw new Error("Karne için sezon verisi yok");
  const G="#f3dc9a",M="#9fb0c8",q=x.ts,v=n=>q[n]||0,mt=x.mt||[];
  const top=f=>{const L=(x.pl||[]).filter(o=>o[f]>0).sort((a,b)=>b[f]-a[f]);return L.length?{n:L.filter(o=>o[f]==L[0][f]).map(o=>o.n).join(", "),v:L[0][f]}:null};
  const g=top("g"),a=top("a"),mom=top("mom"),aw=seasonAwards(x)||{},sig=typeof seasonSigMatch==="function"?seasonSigMatch(x):null;
  const rows=[g&&["Altın ayakkabı",g.n,g.v+" gol"],a&&["Oyun kurucu",a.n,a.v+" asist"],mom&&["Maçın adamı",mom.n,mom.v+" kez"],aw.wk&&["Genç yıldız ("+aw.wk.age+")",aw.wk.n,aw.wk.g+"G "+aw.wk.a+"A"],aw.duo&&["Altın ikili",aw.duo.n,aw.duo.tot+" ortak gol"],sig&&["Dönüm noktası",(sig.rd==="Grup"&&isUcl(x.cfg)?"Lig aşaması":sig.rd)+" · "+(sig.on||(T[sig.opp]||{}).n||""),sig.gf+"–"+sig.ga]].filter(Boolean);
  const stars=[aw.mvp&&["MVP",aw.mvp.n],g&&["En golcü",g.n.split(", ")[0]],a&&["Asist lideri",a.n.split(", ")[0]]].filter(Boolean);
  await preloadLogos([x.my]);const face=(await cvXiStyle(false)).au,sq=seasonSquad(x,x.my);
  const W=1080,H=(stars.length?1190:700)+rows.length*88+(mt.length?70+Math.ceil(mt.length/2)*68:0)+90,{cv,c,k}=pgBase(W,H);
  drawBadge(c,x.my,430,40,220);k.t(T[x.my].n.upN(),540,330,62,"#fff","center",980);k.t(x.name+" · Sezon karnesi",540,390,30,M);
  const oc=(x.res?rlb(x.res,x.cfg,x.grk).trim():"Devam ediyor").split(" · ");k.t(oc[0],540,455,50,G,"center",980);if(oc[1])k.t(oc.slice(1).join(" · "),540,500,30,M);
  [["Galibiyet",v("w")],["Beraberlik",v("d")],["Mağlubiyet",v("l")],["Gol",v("gf")+"–"+v("ga")]].forEach(([l,n],i)=>{const px=40+i*255;pgBox(c,px,520,235,150);k.t(String(n),px+117,580,60,G);k.t(l,px+117,642,26,M)});
  let y=700;
  if(stars.length){stars.forEach(([l,n],i)=>{const px=540-stars.length*165+i*330+35,o=sq.find(z=>nz(z.n)===nz(n)),st_=(x.pl||[]).find(z=>z.n===n)||{};c.drawImage(face,px,y,260,317);
      if(o){k.t(String(o.o),px+70,y+78,80,"#2b1f04");k.t(trp(o.p),px+70,y+142,34,"#2b1f04")}drawBadge(c,x.my,px+138,y+54,88);k.t(luName(n),px+130,y+229,44,"#fff","center",228);
      k.t(l,px+130,y+350,30,M);k.t((st_.g||0)+"G · "+(st_.a||0)+"A",px+130,y+395,40,G)});y+=440}
  rows.forEach(([l,n,val])=>{pgBox(c,40,y,1000,76);k.t(l,65,y+39,26,M,"left",290);k.t(n,370,y+39,32,"#fff","left",460);k.t(val,1015,y+39,30,G,"right");y+=88});
  if(mt.length){k.t("Maç sonuçları",540,y+30,32,G);y+=70;mt.forEach((m,i)=>{const px=40+(i%2)*510,py=y+Math.floor(i/2)*68,r=mres(m),col=r=="w"?"#4ade80":r=="d"?"#cbd5e1":"#ff8f8f";pgBox(c,px,py,490,58);c.fillStyle=col;c.fillRect(px+4,py+11,6,36);
      k.t((m.rd==="Grup"&&isUcl(x.cfg)?"Lig":m.rd)+" · "+(m.on||(T[m.opp]||{}).n||""),px+28,py+30,26,"#fff","left",350);k.t(m.gf+"–"+m.ga,px+468,py+30,32,col,"right")})}
  drawPosterFooter(c,W,H,x.name);
  if(targetCv){targetCv.width=W;targetCv.height=H;targetCv.getContext("2d").drawImage(cv,0,0);return targetCv}
  return cv
};
/* sezon karnesi 2/2: taktiksel DNA */
karneDnaCv=async x=>{
  const d=calcTacticalDNA(x,true);if(!d)return null;await preloadLogos([x.my]);
  const G="#f3dc9a",M="#9fb0c8",W=1080,H=1450,{cv,c,k}=pgBase(W,H),f=v=>v==null?"–":(Math.round(v*100)/100).toLocaleString("tr");
  k.t(d.title,48,80,62,G,"left",830);k.t("Taktiksel DNA · "+x.name+" · "+T[x.my].n+" · "+d.n+" maç",48,135,28,M,"left",830);drawBadge(c,x.my,920,40,110);
  c.font="500 28px system-ui,sans-serif";let line="",ly=200;String(d.desc||"").split(" ").forEach(w=>{if(c.measureText(line+w).width>980){tx(c,line,540,ly,28,"#e2e8f0","center",500);line="";ly+=38}line+=w+" "});tx(c,line,540,ly,28,"#e2e8f0","center",500);
  const cy=620,R=240,A=[["Hücum",d.atk,0,-1],["Kontrol",d.ctrl,1,0],["Direnç",d.aggr,0,1],["Bitiricilik",d.eff,-1,0]];
  const poly=(fn,col,fill)=>{c.beginPath();A.forEach(([,n,px,py],i)=>c[i?"lineTo":"moveTo"](540+px*R*fn(n),cy+py*R*fn(n)));c.closePath();if(fill){c.fillStyle=fill;c.fill()}c.lineWidth=3;c.strokeStyle=col;c.stroke()};
  [.25,.5,.75,1].forEach(z=>poly(()=>z,"rgba(243,217,143,.18)"));poly(n=>n/100,G,"rgba(243,217,143,.28)");
  A.forEach(([l,n,px,py])=>{const a=540+px*(R+115),b=cy+py*(R+62);k.t(String(Math.round(n)),a,b-14,58,G);k.t(l,a,b+32,28,M)});
  [["Üretilen xG (maç)",f(d.mXg)],["Yenen xG (maç)",f(d.oXg)],["Şut (maç)",f(d.mShots)],["Topla oynama",d.mPos==null?"–":"%"+Math.round(d.mPos)]].forEach(([l,n],i)=>{const px=40+(i%2)*510,py=1010+Math.floor(i/2)*135;pgBox(c,px,py,490,118);k.t(n,px+245,py+45,54,"#fff");k.t(l,px+245,py+94,26,M)});
  [["Hak edilen",d.deservedCnt,"#4ade80"],["Şanslı",d.stealCnt,"#60a5fa"],["Şanssız",d.unluckyCnt,"#ff8f8f"]].forEach(([l,n,col],i)=>{const px=40+i*340;pgBox(c,px,1285,320,95);k.t(String(n||0),px+80,1333,52,col);k.t(l,px+200,1333,28,M)});
  drawPosterFooter(c,W,H,x.name);return cv
};
/* yıldız kartları: 11 görsellerindeki kart yüzü */
let pgStarDone=false;
const pgStars=async()=>{if(pgStarDone||!document.querySelector(".vz-st"))return;pgStarDone=true;
  const st_=await cvXiStyle(false),url=im=>{const c=mkCv(300,366);c.getContext("2d").drawImage(im,0,0,300,366);return c.toDataURL()};
  const el=document.createElement("style");
  el.textContent=`.vz-st{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:18px 7px!important;padding:14px 2px!important;background:radial-gradient(120% 45% at 50% 0,rgba(243,205,110,.16),transparent 70%),linear-gradient(#0b0f17,#07090e);border-radius:18px;border:1px solid rgba(243,217,143,.22)}
  .vz-st>div{display:block!important;position:relative;border:0!important;box-shadow:none!important;background:none!important;padding:0 0 62px!important;container-type:inline-size;color:#2b1f04!important;overflow:visible!important}
  .vz-st>div::before{content:"";display:block;aspect-ratio:1/1.22;background:url(${url(st_.au)}) center/100% 100% no-repeat;filter:drop-shadow(0 8px 10px rgba(0,0,0,.65))}
  .vz-sp.s .vz-st>div::before{background-image:url(${url(st_.ag)})}
  .vz-sp.b .vz-st>div::before{background-image:url(${url(st_.br)})}
  .vz-st>div>*{position:absolute;margin:0;line-height:1.1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .vz-st>div>em{left:13%;top:15cqw;font-size:31cqw!important;font-style:normal;color:#2b1f04!important}
  .vz-st>div>:nth-child(2){left:51%;top:21cqw;width:35%!important;height:auto!important}
  .vz-st>div>b{left:4%;right:4%;top:82cqw;text-align:center;color:#fff!important;font-size:13.5cqw!important}
  .vz-st>div>small{display:grid!important;grid-template-columns:repeat(3,1fr);left:4px;right:4px;bottom:16px;padding:5px 0 4px;text-align:center;background:linear-gradient(180deg,#1d2130,#0d1018);border:1px solid rgba(236,199,106,.55);box-shadow:inset 0 1px 0 rgba(255,246,208,.18),0 6px 14px rgba(0,0,0,.5);border-radius:11px}
  .vz-st>div>small i{font-style:normal;font-size:19px;font-weight:700;color:#ffe9a6;border-left:1px solid rgba(236,199,106,.22)}.vz-st>div>small i:first-child{border:0}
  .vz-st>div>small u{display:block;text-decoration:none;font-size:9px;letter-spacing:.08em;color:#b9a97c}
  .vz-st>div>span{left:0;right:0;bottom:0;text-align:center;font-size:10.5px!important;letter-spacing:.16em;text-transform:uppercase;color:#c9b27a!important}
  .vz-sp.g>.vz-st>div:nth-child(-n+3)::before{background-image:url(${url(st_.mvp)});filter:drop-shadow(0 0 9px rgba(243,200,90,.75))}
  .vz-sp.g>.vz-st>div:nth-child(-n+3)>:is(em,b){color:#ffe9a6!important}
  .vz-sp.g>.vz-st>div:nth-child(-n+3)>small{border-color:#f3d37c;box-shadow:0 0 14px rgba(243,200,90,.35)}`;
  document.head.appendChild(el)};

if(document.head)document.head.appendChild(Object.assign(document.createElement("style"),{textContent:".pop-nm,.pop-nm *{white-space:normal!important}"}));

donguCv=async x=>{if(!loopFull(x.c))throw new Error("döngü bitmedi");return pgCycle(x)};
/* döngü sekmesi: kupa vitrini yerine paylaşım görselinin aynısı (seçili döngü) */
const pgOldLoop=loopHistoryHtml;
loopHistoryHtml=()=>pgOldLoop().replace(/<ul class="lh-shelf" aria-label="Döngü (\d+) şampiyonları">[\s\S]*?<\/ul>/,(m,c)=>pgHolder("dg",c));
/* sezon DNA kartı: radar yerine paylaşım görseli; ayrıntılar altında kalır */
const pgOldDna=tacticalDnaCard;
tacticalDnaCard=(s,o)=>{const h=pgOldDna(s,o);return o&&o.career?h:h.replace(/<div class="dnaradar">[\s\S]*?<\/svg>\s*<\/div>/,()=>pgHolder("dna",s.id))};

/* yıldız kartı dökümü: gol · asist · ★ üç sütun */
const pgOldStars=starsCard;
starsCard=()=>pgOldStars().replace(/<small>(\d+)G · (\d+)A · (\d+)★<\/small>/g,(m,g,a,y)=>`<small><i>${g}<u>GOL</u></i><i>${a}<u>ASİST</u></i><i>${y}<u>★</u></i></small>`);
