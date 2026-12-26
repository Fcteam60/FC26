/* İlk 11: s.xi = güncel 11, m.xi = o maçın 11'i, m.sub = sonradan girenler */
const LU_F={"4-3-1-2":"GK,LB,CB,CB,RB,CM,CDM,CM,CAM,ST,ST","4-3-3":"GK,LB,CB,CB,RB,CM,CDM,CM,LW,ST,RW","4-2-3-1":"GK,LB,CB,CB,RB,CDM,CDM,LM,CAM,RM,ST","4-4-2":"GK,LB,CB,CB,RB,LM,CM,CM,RM,ST,ST","3-5-2":"GK,CB,CB,CB,LM,CM,CDM,CM,RM,ST,ST"};
let LU_NOW=null;
const luOf=s=>s.xi||((store.seasons||[]).filter(x=>x!==s&&x.my===s.my&&x.xi&&x.id<s.id).sort((a,b)=>b.id-a.id)[0]||{}).xi||null;
function luStamp(s,m,old){
  const x=old?(old.xi?{p:old.xi}:null):luOf(s);if(!x)return;
  m.xi=x.p.map(q=>({n:q.n,r:q.r}));
  const inXi=new Set(m.xi.map(q=>nz(q.n)));
  m.sub=[...new Set([...((old&&old.sub)||[]),...Object.keys(m.sc||{}),...Object.keys(m.as||{}),m.mom].filter(n=>n&&!isKK(n)&&!inXi.has(nz(n))))];
}
/* Sezonda 11 kaydı yoksa null döner; çağıran eski hesabı kullanır */
function luStat(s,name){
  const ms=s.mt||[];if(!ms.some(m=>m.xi))return null;
  const k=nz(name),p=seasonSquad(s,s.my).find(q=>nz(q.n)===k),g={};let n=0,cs=0;
  ms.forEach(m=>{
    const q=m.xi?m.xi.find(q=>nz(q.n)===k):(p&&p.t==="S"?{r:p.p}:null);
    if(q){n++;const c=SQP[q.r]||"M";g[c]=(g[c]||0)+1;if(!+m.ga&&(c==="K"||c==="D"))cs++}
    else if((m.sub||[]).some(x=>nz(x)===k))n++;
  });
  return{m:n,cs,grp:Object.keys(g).sort((a,b)=>g[b]-g[a])[0]||null};
}
const LU_TR={GK:"KL",LB:"SLB",CB:"STP",RB:"SĞB",LWB:"SLKB",RWB:"SĞKB",CDM:"DOS",CM:"MO",CAM:"OOS",LM:"SLO",RM:"SĞO",LW:"SLK",RW:"SĞK",ST:"SF",CF:"SF",LF:"SLF",RF:"SĞF"};
const trp=p=>LU_TR[p]||p;
const LU_XY={"4-3-1-2":"50 90,11 70,36 74,64 74,89 70,25 48,50 56,75 48,50 32,30 11,70 11","4-3-3":"50 90,11 70,36 74,64 74,89 70,27 47,50 55,73 47,17 19,50 12,83 19","4-2-3-1":"50 90,11 70,36 74,64 74,89 70,35 54,65 54,17 31,50 33,83 31,50 11","4-4-2":"50 90,11 70,36 74,64 74,89 70,11 45,36 49,64 49,89 45,32 17,68 17","3-5-2":"50 90,23 73,50 75,77 73,11 46,30 42,50 56,70 42,89 46,32 15,68 15"};
const luName=n=>n?n.split(" ").slice(n.includes(" ")?1:0).join(" "):"Seç";
const luInfo=(s,n)=>seasonSquad(s,s.my).find(p=>p.n===n)||squadOf(s.my).find(p=>p.n===n)||{};
const luAvg=(s,names)=>{const o=names.map(n=>+luInfo(s,n).o).filter(Boolean);return o.length?Math.round(o.reduce((a,b)=>a+b,0)/o.length):"–"};
function luPitch(s,f,names,edit,all){
  const xy=LU_XY[f].split(",");
  return `<div class="lup${edit?"":" mini"}">${LU_F[f].split(",").map((r,i)=>{const [x,y]=xy[i].split(" "),pos=`style="left:${x}%;top:${y}%"`;
    if(!edit)return `<span class="lus" ${pos}></span>`;
    const p=luInfo(s,names[i]),off=p.g&&p.g!==SQP[r];
    return `<label class="lus${r==="GK"?" gk":""}${off?" off":""}" ${pos}><u>${p.o||"–"}</u><b>${esc(luName(names[i]))}</b><i>${trp(r)}</i><select data-i="${i}" aria-label="${trp(r)} oyuncusu">${all.map(n=>`<option${n===names[i]?" selected":""}>${esc(n)}</option>`).join("")}</select></label>`}).join("")}</div>`;
}
function luAuto(s,f){
  const sq=squadOf(s.my),used=new Set();
  return LU_F[f].split(",").map(r=>{
    const free=sq.filter(p=>!used.has(p.n)).sort((a,b)=>(a.t!=="S")-(b.t!=="S")||b.o-a.o);
    const p=free.find(p=>p.p===r)||free.find(p=>p.g===SQP[r])||free.find(p=>p.g!=="K");
    if(p)used.add(p.n);return p?p.n:""});
}
function luCard(s){
  if(s._coop||s.my==null)return "";
  const x=luOf(s),f=x&&LU_F[x.f]?x.f:"4-3-1-2";
  return `<button class="lucard" data-lu="open">${luPitch(s,f,null,false)}<span class="lut"><b>İlk 11</b><em>${f}</em><small>Güç ${luAvg(s,x?x.p.map(q=>q.n):luAuto(s,f))}, ${x?"kayıtlı":"henüz kaydedilmedi"}</small></span><span class="lugo">${x?"Düzenle":"Kadronu Kur"}</span></button>`;
}
let LU_D=null;
function luOpen(){
  const s=cur();if(!s||s.my==null)return;
  const x=luOf(s),f=x&&LU_F[x.f]?x.f:"4-3-1-2",last=[...(s.mt||[])].reverse().find(m=>m.xi);
  LU_D={s,f,last,names:x?x.p.map(q=>q.n):luAuto(s,f),subs:new Set((last&&last.sub)||[])};
  document.getElementById("lu")?.remove();
  const d=document.createElement("div");d.id="lu";d.className="dlg";d.style.zIndex=999;
  document.body.appendChild(d);
  d.onchange=e=>{const el=e.target,i=el.dataset.i;
    if(i!=null){const N=LU_D.names,j=N.indexOf(el.value);if(j>=0)N[j]=N[+i];N[+i]=el.value;luDraw()}
    else if(el.classList.contains("luS"))el.checked?LU_D.subs.add(el.value):LU_D.subs.delete(el.value)};
  luDraw();
}
function luDraw(){
  const {s,f,names,last,subs}=LU_D;
  const all=[...new Set([...squadOf(s.my).map(p=>p.n),...(s.pl||[]).map(p=>p.n)])];
  document.getElementById("lu").innerHTML=`<div class="dbox lubox" role="dialog" aria-label="İlk 11"><div class="luh"><h3>İlk 11</h3><p><b>${luAvg(s,names)}</b><span>takım gücü</span></p></div>
  <div class="luf">${Object.keys(LU_F).map(k=>`<button class="${k===f?"on":""}" aria-pressed="${k===f}" data-lu="f" data-f="${k}">${k}</button>`).join("")}</div>
  ${luPitch(s,f,names,true,all)}<p class="note">Değiştirmek için oyuncuya dokun.${names.some((n,i)=>{const g=luInfo(s,n).g;return g&&g!==SQP[LU_F[f].split(",")[i]]})?" Kırmızı: mevkisi dışında.":""}</p>
  ${last?`<details><summary>Son maçta sonradan girenler (${esc(last.on)})</summary>${all.filter(n=>!last.xi.some(q=>q.n===n)).map(n=>`<label class="chip"><input type="checkbox" class="luS" value="${esc(n)}"${subs.has(n)?" checked":""}> ${esc(n)}</label>`).join("")}</details>`:""}
  <p id="luE" role="alert"></p><div class="bar lubar"><button class="btn" data-lu="x">Vazgeç</button><button class="btn p" data-lu="ok" style="flex:1">Kaydet</button></div></div>`;
}
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-lu]");if(!b)return;
  const a=b.dataset.lu;if(a==="open")return luOpen();
  if(a==="f"){LU_D.f=b.dataset.f;LU_D.names=luAuto(LU_D.s,LU_D.f);return luDraw()}
  const d=document.getElementById("lu");
  if(a==="ok"){
    const {s,f,names,last,subs}=LU_D,roles=LU_F[f].split(",");
    if(new Set(names.filter(Boolean)).size!==11){d.querySelector("#luE").textContent="11 farklı oyuncu seçmelisin.";return}
    s.xi={f,p:names.map((n,i)=>({n,r:roles[i]}))};
    if(last)last.sub=[...subs].filter(n=>!last.xi.some(q=>q.n===n));
    save();d.remove();render();return;
  }
  d.remove();
});
