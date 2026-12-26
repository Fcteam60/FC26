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
function luOpen(){
  const s=cur();if(!s||s.my==null)return;
  const x=luOf(s),f=x&&LU_F[x.f]?x.f:"4-3-1-2";
  document.getElementById("lu")?.remove();
  const d=document.createElement("div");d.id="lu";d.className="dlg";d.style.zIndex=999;
  document.body.appendChild(d);luDraw(s,f,x?x.p.map(q=>q.n):null);
}
function luDraw(s,f,names){
  const sq=squadOf(s.my),all=[...new Set([...sq.map(p=>p.n),...(s.pl||[]).map(p=>p.n)])],roles=LU_F[f].split(",");
  if(!names){const used=new Set();names=roles.map(r=>{
    const free=sq.filter(p=>!used.has(p.n)).sort((a,b)=>(a.t!=="S")-(b.t!=="S")||b.o-a.o);
    const p=free.find(p=>p.p===r)||free.find(p=>p.g===SQP[r])||free.find(p=>p.g!=="K");
    if(p)used.add(p.n);return p?p.n:""})}
  const opts=v=>all.map(n=>`<option${n===v?" selected":""}>${esc(n)}</option>`).join("");
  const last=[...(s.mt||[])].reverse().find(m=>m.xi);
  const d=document.getElementById("lu");
  d.innerHTML=`<div class="dbox" role="dialog" aria-label="İlk 11" style="max-height:85vh;overflow:auto"><b>İlk 11’i düzenle</b>
  <select class="f" id="luf" aria-label="Diziliş">${Object.keys(LU_F).map(k=>`<option${k===f?" selected":""}>${k}</option>`).join("")}</select>
  ${roles.map((r,i)=>`<label style="display:flex;gap:8px;align-items:center"><b style="width:44px">${r}</b><select class="f luP" data-r="${r}">${opts(names[i])}</select></label>`).join("")}
  ${last?`<p>Son maçta (${esc(last.on)}) sonradan girenler</p>${all.filter(n=>!last.xi.some(q=>q.n===n)).map(n=>`<label class="chip"><input type="checkbox" class="luS" value="${esc(n)}"${(last.sub||[]).includes(n)?" checked":""}> ${esc(n)}</label>`).join("")}`:""}
  <p id="luE" role="alert"></p><div class="bar"><button class="btn" data-lu="x">Vazgeç</button><button class="btn p" data-lu="ok">Kaydet</button></div></div>`;
  d.querySelector("#luf").onchange=e=>luDraw(s,e.target.value,null);
}
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-lu]");if(!b)return;
  const a=b.dataset.lu;if(a==="open")return luOpen();
  const d=document.getElementById("lu");
  if(a==="ok"){
    const s=cur(),p=[...d.querySelectorAll(".luP")].map(el=>({n:el.value,r:el.dataset.r}));
    if(new Set(p.map(q=>q.n)).size!==11){d.querySelector("#luE").textContent="11 farklı oyuncu seçmelisin.";return}
    s.xi={f:d.querySelector("#luf").value,p};
    const last=[...(s.mt||[])].reverse().find(m=>m.xi);
    if(last)last.sub=[...d.querySelectorAll(".luS:checked")].map(el=>el.value);
    save();
  }
  d.remove();
});
