/* Fotoğraftan maç girişi (tek oyunculu). Formu doldurur, kaydetmez. Anahtar yalnızca bu cihazda tutulur, yedeğe girmez. */
const VIS_KEY="fc26lig4_gkey",VIS_MODELS=[["gemini-3.5-flash-lite","minimal"],["gemini-3.8-flash","low"]];
let visMsg="",visBusy=false;
const visGetKey=()=>{try{return localStorage.getItem(VIS_KEY)||""}catch(e){return ""}};
function visUI(){
  const inp=(t,x)=>`<label class="chip">${t}<input type="file" accept="image/*" ${x} data-vis="1" hidden></label>`;
  return `<div class="cw" style="justify-content:center;margin:4px 0 8px">${visBusy?`<span class="note">Fotoğraf okunuyor…</span>`:inp("📷 Çek",'capture="environment"')+inp("🖼️ Yükle","multiple")}<button type="button" class="chip" data-vis="key">🔑 Anahtar</button></div>${visMsg?`<div class="note" style="text-align:center;margin-bottom:8px">${esc(visMsg)}</div>`:""}`}
async function visShrink(f){
  const im=await createImageBitmap(f),k=Math.min(1,1600/Math.max(im.width,im.height)),c=document.createElement("canvas");
  c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext("2d").drawImage(im,0,0,c.width,c.height);
  return c.toDataURL("image/jpeg",.85).split(",")[1]}
async function visAsk(files,key,squad){
  const prompt=`EA FC maç sonu ekran fotoğrafları (Türkçe). Yalnızca JSON döndür; görünmeyen alanı null yap, tahmin etme.
{"home":takım,"away":takım,"score":[ev,dep],"pens":[ev,dep],"extraTime":bool,"pos":[ev,dep],"shots":[ev,dep],"shotAcc":[ev,dep],"passAcc":[ev,dep],"xg":[ev,dep],"players":[{"n":ad,"g":gol,"a":asist,"r":puan}],"events":[{"scorer":ad,"assist":ad}]}
players: Oyuncu Performansı listesi. events: yalnızca Etkinlikler ekranı varsa. Oyuncu adlarını mümkünse bu listedeki yazımla ver: ${squad.join(", ")}`;
  const parts=[{text:prompt}];
  for(const f of files)parts.push({inline_data:{mime_type:"image/jpeg",data:await visShrink(f)}});
  let r,m;
  /* Model bulunamaz, kotası dolu veya meşgulse sıradaki model denenir. */
  for(const [name,level] of VIS_MODELS){
    m=name;
    const body=JSON.stringify({contents:[{parts}],generationConfig:{responseMimeType:"application/json",thinkingConfig:{thinkingLevel:level}}});
    r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`,{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":key},body});
    if(r.ok||![404,429,500,503].includes(r.status))break;
  }
  if(!r.ok){
    let why="";try{why=String((await r.json()).error.message).slice(0,140)}catch(e){why=""}
    throw new Error((r.status==429?"Kota doldu":r.status==503?"Servis meşgul, biraz sonra tekrar dene":r.status==400||r.status==403?"Anahtar veya istek reddedildi":"Servis hatası")+" ("+r.status+" · "+m+")"+(why?": "+why:""))}
  const d=await r.json();
  return JSON.parse(d.candidates[0].content.parts.map(p=>p.text||"").join(""))}
/* Asistleri gollere dağıtır: kimse kendi golüne asist yapamaz. */
function visPair(goals,assists){
  const G=goals.map(sc=>({sc,as:""}));
  assists.forEach(a=>{
    const g=G.find(x=>!x.as&&x.sc!==a);
    if(g){g.as=a;return}
    const f=G.find(x=>!x.as),o=f&&G.find(x=>x.as&&x.as!==f.sc&&x.sc!==a);
    if(o){f.as=o.as;o.as=a}});
  return G.map(g=>({sc:g.sc,as:g.as,na:!g.as}))}
function visApply(d,my,op,squad){
  const clean=t=>nz(t).replace(/[^a-z0-9]/g,"");
  const same=(a,b)=>{const x=clean(a),y=clean(b);return !!x&&!!y&&(x.includes(y)||y.includes(x))};
  const find=n=>n?squad.find(x=>clean(x)===clean(n)):null,warn=[];
  let side=null;
  if(d.home||d.away){
    const L=same(d.home,my)+same(d.away,op),R=same(d.away,my)+same(d.home,op);
    side=L>R?0:R>L?1:confirm(`Ekranda: ${d.home||"?"} – ${d.away||"?"}\nSenin takımın (${my}) soldaki mi?\nTamam: soldaki · İptal: sağdaki`)?0:1;
  }
  const pl=(d.players||[]).map(p=>({n:find(p.n),g:+p.g||0,a:+p.a||0,r:parseFloat(String(p.r).replace(",","."))||0}));
  const known=pl.filter(p=>p.n);
  if(pl.length&&known.length<Math.ceil(pl.length/2))throw new Error("Oyuncu listesi senin kadronla uyuşmuyor");
  if(side!=null){
    const at=(v,i)=>Array.isArray(v)&&v[i]!=null&&v[i]!==""?v[i]:null,me=side,you=1-side;
    if(at(d.score,0)!=null&&at(d.score,1)!=null){st.mg=+d.score[me];st.mo=+d.score[you]}
    if(at(d.pens,0)!=null&&at(d.pens,1)!=null&&st.mrd!=="Grup"){st.mp=1;st.mpf=+d.pens[me];st.mpa=+d.pens[you]}
    if(d.extraTime&&st.mrd!=="Grup")st.mu=1;
    st.mst=st.mst||defMst();
    [[me,"my"],[you,"opp"]].forEach(([i,p])=>{
      [["pos","Pos"],["shots","Shots"],["passAcc","Pass"],["xg","Xg"]].forEach(([k,f])=>{const v=at(d[k],i);if(v!=null){st.mst[p+f]=String(v).replace("%","");st.madv=true}});
      const sh=at(d.shots,i),ac=at(d.shotAcc,i);
      if(sh!=null&&ac!=null)st.mst[p+"Sot"]=String(Math.round(parseFloat(sh)*parseFloat(ac)/100));
    });
  }
  const ev=(d.events||[]).map(e=>({sc:find(e.scorer),as:find(e.assist)||""})).filter(e=>e.sc);
  const scorers=[];
  known.slice().sort((a,b)=>b.g-a.g).forEach(p=>{for(let i=0;i<p.g;i++)scorers.push(p.n)});
  if(scorers.length||ev.length){
    let gls;
    if(ev.length&&(!scorers.length||ev.length===scorers.length))gls=ev.map(e=>({sc:e.sc,as:e.as,na:!e.as}));
    else{
      const as=[];known.slice().sort((a,b)=>b.a-a.a).forEach(p=>{for(let i=0;i<p.a;i++)as.push(p.n)});
      gls=visPair(scorers,as);
      if(as.length&&new Set(scorers).size>1)warn.push("asist eşleşmesi tahmini, kontrol et");
    }
    if(side==null&&gls.length>(st.mg||0))st.mg=gls.length;
    st.mgls=gls;
  }
  ensureMgls(st.mg||0);
  if(known.length){
    const n=st.mgls.filter(g=>g.sc).length;
    if(n!==(st.mg||0))warn.push(`${st.mg||0} golün ${n} tanesinin golcüsü bulundu (KK veya listede görünmeyen yedek olabilir)`);
    const best=known.slice().sort((a,b)=>b.r-a.r)[0];
    if(best.r&&(st.mg||0)>(st.mo||0))st.mmom=best.n;
  }
  return "Form dolduruldu, kontrol edip kaydet"+(warn.length?" · "+warn.join(" · "):"")}
addEventListener("click",e=>{
  if(!e.target.closest||!e.target.closest('[data-vis="key"]'))return;
  const k=prompt("Gemini API anahtarını yapıştır (silmek için boş bırak):",visGetKey());
  if(k===null)return;
  try{localStorage.setItem(VIS_KEY,k.trim());visMsg=k.trim()?"Anahtar kaydedildi":"Anahtar silindi"}catch(x){visMsg="Anahtar kaydedilemedi"}
  render()});
addEventListener("change",async e=>{
  if(!e.target.dataset||!e.target.dataset.vis||visBusy)return;
  const files=[...e.target.files].slice(0,3),key=visGetKey(),s=cur(),op=st.mop;
  if(!files.length)return;
  if(!key){visMsg="Önce 🔑 Anahtar düğmesinden Gemini anahtarını gir";render();return}
  const squad=squadOf(s.my).map(p=>p.n).concat(s.pl.map(p=>p.n)),med=st.med;
  visBusy=true;visMsg="";render();
  try{
    const d=await visAsk(files,key,[...new Set(squad)]);
    if(st.qs&&st.mop===op&&st.med===med&&cur()===s)visMsg=visApply(d,T[s.my].n,T[op].n,squad);
  }catch(x){visMsg=x instanceof SyntaxError||x instanceof TypeError?"Okunamadı: bağlantıyı ve fotoğrafı kontrol et":x.message}
  visBusy=false;render()});
