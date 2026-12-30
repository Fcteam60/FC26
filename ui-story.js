/* ---------- SEZON ÖZETİ HİKÂYESİ (v30.11) · 9:16 animasyonlu slaytlar, video ve PNG çıktısı ---------- */
const STORY_GAP=1500,STORY_MS=3400,STORY_IN=650,STORY_OUT=350,SW_=1080,SH_=1920;
const stGold="#f0c24b",stTx="#f8fafc",stMut="#94a3b8";
function storyData(x){
  if(!x)return null;
  const ML=(x.mt||[]).filter(m=>m&&m.on&&typeof m.gf=="number"&&typeof m.ga=="number");
  if(!ML.length)return null;
  const ti=x.my!=null&&T[x.my]?x.my:null,o=tally(ML),r=x.res||null;
  const ch=r&&r.ch!=null&&T[r.ch]?r.ch:null,ru=r&&r.ru!=null&&T[r.ru]?r.ru:null;
  let aw=null;safeCall(()=>{aw=seasonAwards(x)});
  const boot=r&&r.topG&&r.topG.n?{n:r.topG.n,v:r.topG.g,ti:r.topG.ti}:(aw&&aw.boot?{n:aw.boot.n,v:aw.boot.v,ti:ti}:null);
  const own=!(r&&r.topG&&r.topG.n);
  const mvp=r&&r.mvp&&r.mvp.n?{n:r.mvp.n,ti:r.mvp.ti,g:r.mvp.g||0,a:r.mvp.a||0}:(aw&&aw.mvp?{n:aw.mvp.n,ti:ti,g:aw.mvp.g,a:aw.mvp.a}:null);
  let bw=null;ML.forEach(m=>{if(mres(m)=="w"&&m.gf>m.ga&&(!bw||(m.gf-m.ga)>(bw.gf-bw.ga)||((m.gf-m.ga)==(bw.gf-bw.ga)&&m.gf>bw.gf)))bw=m});
  let sur=null;safeCall(()=>{if(x.G&&typeof tourneyStats==="function"){const l=surpriseList(x,tourneyStats(x));if(l&&l[0])sur=l[0]}});
  const tc=ti!=null?teamCols(ti):["#38bdf8",stGold];
  let lbl="";safeCall(()=>{lbl=r?rlb(r,x.cfg,x.grk):""});
  return{x,ti,o,ch,ru,boot,own,mvp,bw,sur,tc,lbl,champ:!!(r&&r.st==7)||(ch!=null&&ch===ti),name:x.name||"Sezon"}}
const stEase=t=>1-Math.pow(1-Math.max(0,Math.min(1,t)),3);
function stShow(c,e,dy,fn){c.save();c.globalAlpha=Math.max(0,Math.min(1,e));c.translate(0,(1-e)*(dy||50));try{fn()}finally{c.restore()}}
const stCx=(c,t,y,sz,col,wt,w)=>{c.font=(wt||700)+" "+sz+"px "+NUMF;tx(c,w?fit(c,String(t),w):t,SW_/2,y,sz,col||stTx,"center",wt||700)};
function stHead(c,D,title,col){
  drawPill(c,String(title),SW_/2-230,210,460,56,"rgba(255,255,255,.08)",null,col||D.tc[0],col||D.tc[0],26)}
function stBadgeBig(c,ti,cy,w){if(ti==null||!T[ti])return;const h=Math.round(w*53/46);drawBadge(c,ti,SW_/2-w/2,cy-h/2,w)}
const stSlides={
  cover(c,D,e){
    stShow(c,e,60,()=>{stBadgeBig(c,D.ti,700,320)});
    stShow(c,stEase((e-.15)/.85),50,()=>{stCx(c,(D.ti!=null?T[D.ti].n:"Takımım").upN(),1000,78,stTx,700,940);stCx(c,D.name.upN()+" · SEZON ÖZETİ",1080,34,stMut,600,900)});
    stShow(c,stEase((e-.3)/.7),40,()=>{if(D.lbl)drawPill(c,D.lbl,SW_/2-380,1160,760,72,D.champ?"rgba(240,194,75,.22)":"rgba(255,255,255,.08)",null,D.champ?stGold:D.tc[0],D.champ?"#fbeaa8":stTx,30)})},
  stats(c,D,e){
    stShow(c,e,40,()=>stCx(c,"SEZONUN RAKAMLARI",330,54,stTx,700));
    const o=D.o,ad=o.gf-o.ga,cards=[["MAÇ",o.n,D.tc[0]],["GALİBİYET",o.w,"#3ee6a8"],["ATILAN GOL",o.gf,stGold],["YENİLEN GOL",o.ga,"#7dd3fc"]];
    cards.forEach(([l,v,col],k)=>{const gx=70+(k%2)*470,gy=470+Math.floor(k/2)*340,ee=stEase((e-k*.12)/.8);
      stShow(c,ee,60,()=>{glassBox(c,gx,gy,470-20,300,28,"rgba(255,255,255,.14)",null);
        tx(c,Math.round(v*ee),gx+225,gy+140,150,col,"center",700);tx(c,l,gx+225,gy+250,28,stMut,"center",700)})});
    stShow(c,stEase((e-.5)/.5),40,()=>{
      drawPill(c,`${o.w}G ${o.d}B ${o.l}M`,SW_/2-420,1190,260,64,"rgba(255,255,255,.08)",null,"rgba(255,255,255,.2)",stTx,30);
      drawPill(c,`AVERAJ ${ad>0?"+":ad<0?"−":""}${Math.abs(ad)}`,SW_/2-140,1190,280,64,"rgba(255,255,255,.08)",null,"rgba(255,255,255,.2)",stTx,30);
      drawPill(c,`${o.cs} TEMİZ KASA`,SW_/2+160,1190,260,64,"rgba(255,255,255,.08)",null,"rgba(255,255,255,.2)",stTx,26)})},
  champion(c,D,e){
    stShow(c,e,40,()=>stHead(c,D,"ŞAMPİYON",stGold));
    stShow(c,stEase((e-.1)/.9),70,()=>stBadgeBig(c,D.ch,780,360));
    stShow(c,stEase((e-.3)/.7),50,()=>{stCx(c,T[D.ch].n.upN(),1150,80,stGold,700,940);
      stCx(c,D.ch===D.ti?"BU KUPA SENİN!":(D.ru!=null?"FİNALİST · "+T[D.ru].n:D.name),1240,38,D.ch===D.ti?"#fbeaa8":stMut,600,900)})},
  scorer(c,D,e){
    const b=D.boot,m=D.mvp;
    stShow(c,e,40,()=>stHead(c,D,b?(D.own?"TAKIMIN GOLCÜSÜ":"GOL KRALI"):"SEZONUN MVP'Sİ",stGold));
    if(b){
      stShow(c,stEase((e-.1)/.9),60,()=>{stCx(c,b.n.upN(),520,84,stTx,700,940);
        tx(c,Math.round(b.v*stEase(e)),SW_/2,860,330,stGold,"center",700);stCx(c,"GOL",1060,44,stMut,700)});
      if(b.ti!=null&&T[b.ti])stShow(c,stEase((e-.3)/.7),40,()=>{stBadgeBig(c,b.ti,1230,150);stCx(c,T[b.ti].n,1350,34,stMut,600,800)});
    }
    if(m&&(!b||m.n!==b.n))stShow(c,stEase((e-.5)/.5),40,()=>{
      glassBox(c,90,b?1450:560,900,170,26,"rgba(255,255,255,.14)",null);
      tx(c,"SEZONUN MVP'Sİ",130,(b?1450:560)+48,22,stGold,"left",700);
      tx(c,fit(c,m.n,600),130,(b?1450:560)+105,46,stTx,"left",700);
      tx(c,`${m.g}G ${m.a}A`,950,(b?1450:560)+105,44,stMut,"right",700)})},
  surprise(c,D,e){
    const s=D.sur;
    stShow(c,e,40,()=>stHead(c,D,"SÜRPRİZ TAKIM","#3ee6a8"));
    stShow(c,stEase((e-.1)/.9),70,()=>stBadgeBig(c,s.ti,740,320));
    stShow(c,stEase((e-.3)/.7),50,()=>{stCx(c,T[s.ti].n.upN(),1080,74,stTx,700,940);
      stCx(c,`GÜÇ SIRASI #${s.pRk} → SONUÇ #${s.aRk}`,1170,36,stMut,600,940);
      tx(c,"+"+Math.round(s.diff*stEase(e)),SW_/2,1380,200,"#3ee6a8","center",700);stCx(c,"BASAMAK YUKARIDA",1500,32,stMut,700)})},
  bestwin(c,D,e){
    const m=D.bw,oi=ixOf(m.on),rd=recRd(m,D.x.cfg);
    stShow(c,e,40,()=>stHead(c,D,"EN BÜYÜK GALİBİYET",D.tc[0]));
    stShow(c,stEase((e-.1)/.9),60,()=>{tx(c,`${m.gf}–${m.ga}`,SW_/2,700,300,stGold,"center",700)});
    stShow(c,stEase((e-.3)/.7),50,()=>{if(oi!=null&&T[oi])stBadgeBig(c,oi,1050,190);
      stCx(c,m.on.upN(),1230,62,stTx,700,940);stCx(c,(rd||"")+(rd?" · ":"")+D.name,1310,34,stMut,600,900)})},
  outro(c,D,e){
    stShow(c,e,60,()=>stBadgeBig(c,D.ti,760,240));
    stShow(c,stEase((e-.2)/.8),50,()=>{stCx(c,"SEZON KAPANDI",1030,70,stTx,700);stCx(c,"FC 27 GRUP LİGİ",1120,44,stGold,700);stCx(c,"Bir sonraki sezonda görüşürüz",1200,32,stMut,600)})}
};
function storyList(D){
  const L=["cover","stats"];
  if(D.ch!=null)L.push("champion");
  if(D.boot||D.mvp)L.push("scorer");
  if(D.sur)L.push("surprise");
  if(D.bw)L.push("bestwin");
  L.push("outro");return L}
async function storyPrep(x){
  const D=storyData(x);if(!D)return null;
  const idx=[D.ti,D.ch,D.ru,D.boot&&D.boot.ti,D.mvp&&D.mvp.ti,D.sur&&D.sur.ti,D.bw?ixOf(D.bw.on):null].filter(i=>i!=null&&i>=0&&T[i]);
  if(typeof preloadLogos==="function")await preloadLogos(idx);
  D.slides=storyList(D);
  const bg=mkCv(SW_,SH_);dkBg(bg.getContext("2d"),SW_,SH_,D.tc[0],D.tc[1],false,"");D.bg=bg;
  return D}
/* Zaman çizelgesindeki bir ana göre tek kare çizer; still=true → slayt tamamen yerinde, ilerleme çubuğu sade */
function storyFrame(c,D,ms,still,slideIdx){
  const n=D.slides.length,total=n*STORY_MS;
  let i,loc;
  if(still){i=Math.max(0,Math.min(n-1,slideIdx||0));loc=STORY_MS*.55}
  else{ms=Math.max(0,Math.min(total-1,ms));i=Math.floor(ms/STORY_MS);loc=ms-i*STORY_MS}
  c.save();const cw=c.canvas&&c.canvas.width;c.setTransform(cw?cw/SW_:1,0,0,cw?cw/SW_:1,0,0);
  c.drawImage(D.bg,0,0);
  const e=still?1:stEase(loc/STORY_IN),out=still?1:(loc>STORY_MS-STORY_OUT?Math.max(0,(STORY_MS-loc)/STORY_OUT):1);
  c.globalAlpha=out;
  try{stSlides[D.slides[i]](c,D,e)}catch(err){if(typeof elog==="function")elog("story",err&&err.message,D.slides[i])}
  c.globalAlpha=1;
  // üst ilerleme çubukları
  const bw=(SW_-120-(n-1)*10)/n;
  for(let k=0;k<n;k++){const x=60+k*(bw+10),fill=k<i?1:k>i?0:(still?1:loc/STORY_MS);
    c.fillStyle="rgba(255,255,255,.22)";rr(c,x,70,bw,8,4);c.fill();
    if(fill>0){c.fillStyle="#f8fafc";rr(c,x,70,Math.max(8,bw*fill),8,4);c.fill()}}
  tx(c,"FC 27 GRUP LİGİ",SW_/2,SH_-96,28,stGold,"center",700);
  c.restore()}
/* ---------- Oynatıcı + diyalog ---------- */
let _stRaf=0;
function storyLoop(ts){
  const S=st.story;
  if(!S||!S.D){_stRaf=0;return}
  const cv=document.getElementById("storyCv");
  if(cv&&cv.getContext){
    const c=cv.getContext("2d"),k=cv.width/SW_,total=S.D.slides.length*STORY_MS;
    if(!S.paused&&!S.rec){S.t=(S.t||0)+Math.min(80,S.last?ts-S.last:16);if(S.t>=total+600)S.t=0}
    S.last=ts;
    c.setTransform(k,0,0,k,0,0);storyFrame(c,S.D,Math.min(S.t||0,total-1))}
  _stRaf=requestAnimationFrame(storyLoop)}
function storyStart(x){
  storyClose();
  st.story={id:x.id,x,D:null,t:0,last:0,paused:false,rec:false,msg:"",vid:null,pngs:null,busy:true};
  render();
  storyPrep(x).then(D=>{
    if(!st.story||st.story.id!==x.id)return;
    if(!D){st.story=null;ask("Hikâye için bu sezonda en az bir maç girilmiş olmalı.");render();return}
    st.story.D=D;st.story.busy=false;render();
    if(!_stRaf)_stRaf=requestAnimationFrame(storyLoop)
  }).catch(e=>{elog("story",e&&e.message,"prep");st.story=null;ask("Hikâye hazırlanamadı.");render()})}
function stFree(S){
  safeCall(()=>{if(S.vid&&S.vid.url)URL.revokeObjectURL(S.vid.url)});
  safeCall(()=>(S.pngs||[]).forEach(p=>URL.revokeObjectURL(p.url)))}
function storyClose(){
  const S=st.story;
  if(S)stFree(S);
  st.story=null}
function storyBack(){
  const S=st.story;if(!S)return;
  stFree(S);
  S.vid=null;S.pngs=null;S.msg="";S.paused=false;S.last=0;
  if(!_stRaf&&S.D)_stRaf=requestAnimationFrame(storyLoop)}
async function storyPngs(){
  const S=st.story;if(!S||!S.D||S.rec)return;
  S.msg="Slaytlar hazırlanıyor…";S.paused=true;render();
  try{
    const D=S.D,out=[];
    for(let i=0;i<D.slides.length;i++){
      const cv=mkCv(SW_,SH_),c=cv.getContext("2d");storyFrame(c,D,0,true,i);
      const blob=await new Promise(r=>cv.toBlob(r,"image/png"));
      if(st.story!==S){out.forEach(p=>URL.revokeObjectURL(p.url));return}
      out.push({url:URL.createObjectURL(blob),blob,name:`fc27-hikaye-${i+1}.png`});
      safeCall(()=>{cv.width=0;cv.height=0})}
    (S.pngs||[]).forEach(p=>safeCall(()=>URL.revokeObjectURL(p.url)));
    S.pngs=out;S.msg=`${out.length} slayt hazır. Görsele basılı tutarak ya da İndir ile kaydedebilirsin.`}
  catch(e){elog("story",e&&e.message,"png");S.msg="Slaytlar oluşturulamadı."}
  S.paused=false;render()}
async function storyRecord(){
  const S=st.story;if(!S||!S.D||S.rec)return;
  if(typeof MediaRecorder==="undefined"||!document.createElement("canvas").captureStream){S.msg="Bu tarayıcı video kaydını desteklemiyor. PNG slaytları kullanabilirsin.";render();return}
  const D=S.D,total=D.slides.length*STORY_MS;
  S.rec=true;S.paused=true;S.msg=`Video kaydediliyor (~${Math.round(total/1000)} sn). Ekranı kapatma.`;
  safeCall(()=>{if(S.vid&&S.vid.url)URL.revokeObjectURL(S.vid.url)});S.vid=null;render();
  try{
    const cv=mkCv(SW_,SH_),c=cv.getContext("2d"),stream=cv.captureStream(30);
    const types=["video/mp4;codecs=avc1.42E01E","video/mp4","video/webm;codecs=vp9","video/webm;codecs=vp8","video/webm"];
    const mt=types.find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t))||"";
    const rec=new MediaRecorder(stream,mt?{mimeType:mt,videoBitsPerSecond:6000000}:{});
    const chunks=[];rec.ondataavailable=ev=>{if(ev.data&&ev.data.size)chunks.push(ev.data)};
    const stopped=new Promise(r=>{rec.onstop=r});
    storyFrame(c,D,0);rec.start(250);
    let last=performance.now(),t=0,cut=false;
    await new Promise(res=>{const f=()=>{if(st.story!==S)return res();const now=performance.now(),gap=now-last;last=now;
      if(gap>STORY_GAP){cut=true;return res()}
      t+=gap;storyFrame(c,D,Math.min(t,total-1));if(t<total)requestAnimationFrame(f);else res()};requestAnimationFrame(f)});
    await new Promise(r=>setTimeout(r,250));
    rec.stop();await stopped;
    safeCall(()=>stream.getTracks().forEach(t=>t.stop()));
    if(st.story!==S)return;
    if(cut){S.msg="Kayıt kesildi (uygulama arka plana geçmiş olabilir). Ekran açıkken tekrar dene.";S.rec=false;S.paused=false;S.last=0;render();return}
    const type=((rec.mimeType||mt||"video/webm").split(";")[0])||"video/webm",blob=new Blob(chunks,{type});
    if(!blob.size)throw new Error("boş video");
    const ext=type.includes("mp4")?"mp4":"webm";
    S.vid={url:URL.createObjectURL(blob),blob,type,name:`fc27-hikaye-${String(D.name).replace(/[^\wÀ-ɏ]+/g,"-").toLowerCase()}.${ext}`};
    S.msg="Video hazır. Paylaş ya da İndir ile kaydedebilirsin."}
  catch(e){elog("story",e&&e.message,"rec");S.msg="Video oluşturulamadı. PNG slaytlarını dene."}
  S.rec=false;S.paused=false;S.last=0;render()}
async function storyShare(files){
  const S=st.story;if(!S)return;
  try{const fs=files.map(f=>new File([f.blob],f.name,{type:f.blob.type||"application/octet-stream"}));
    if(navigator.canShare&&navigator.canShare({files:fs})){await navigator.share({files:fs});return}}
  catch(e){if(e&&e.name==="AbortError")return;elog("story",e&&e.message,"share")}
  S.msg="Bu tarayıcı doğrudan paylaşmayı desteklemiyor. İndir düğmesini kullan.";render()}
function storyDlg(){
  const S=st.story;if(!S)return "";
  const x=S.x,D=S.D,dlIc=typeof UICO!=="undefined"?UICO.backup:"";
  const hd=`<div class="pimg-hd"><span class="aci">${UICO.trophy}</span><div class="pimg-t"><b>Sezon Hikâyesi</b><small>${esc(x.name)}${D?` · ${D.slides.length} slayt · ${Math.round(D.slides.length*STORY_MS/1000)} sn`:""}</small></div></div>`;
  const stage=S.busy||!D?`<div class="st-stage st-load"><span>Hikâye hazırlanıyor…</span></div>`:
    S.vid?`<div class="st-stage"><video src="${S.vid.url}" controls playsinline autoplay loop muted></video></div>`:
    S.pngs?`<div class="st-grid">${S.pngs.map(p=>`<a href="${p.url}" download="${esc(p.name)}"><img src="${p.url}" alt="Hikâye slaydı"></a>`).join("")}</div>`:
    `<button class="st-stage st-btn" data-a="stp" aria-label="${S.paused?"Oynat":"Duraklat"}"><canvas id="storyCv" width="540" height="960"></canvas>${S.paused&&!S.rec?`<span class="st-pz">❚❚</span>`:""}</button>`;
  const busy=S.rec||S.busy||!D;
  const acts=S.vid?`<div class="pimg-acts"><button class="btn p pset-pri" data-a="stvsh">Paylaş</button><a class="btn pset-sec" href="${S.vid.url}" download="${esc(S.vid.name)}">${dlIc}<span>İndir</span></a></div><div class="pimg-acts" style="margin-top:8px"><button class="btn pset-sec" data-a="stback" style="flex:1">Önizlemeye Dön</button></div>`:
    S.pngs?`<div class="pimg-acts"><button class="btn p pset-pri" data-a="stpsh">Tümünü Paylaş</button><button class="btn pset-sec" data-a="stback">Önizlemeye Dön</button></div>`:
    `<div class="pimg-acts"><button class="btn p pset-pri" data-a="stvid"${busy?" disabled":""}>${S.rec?"Kaydediliyor…":"Video Kaydet"}</button><button class="btn pset-sec" data-a="stpng"${busy?" disabled":""}>PNG Slaytlar</button></div>`;
  return `<div class="dlg"><div class="dbox wide pimgdlg stdlg" role="dialog" aria-modal="true" aria-label="Sezon hikâyesi">${hd}${stage}<div class="pimg-nt">${esc(S.msg||"Dokunarak duraklat. Videoyu Instagram hikâyesine veya WhatsApp durumuna yükleyebilirsin.")}</div>${acts}<div class="bar" style="margin-top:8px"><button class="btn" data-a="no" style="flex:1">Kapat</button></div></div></div>`}
