/* ---------- ZORLUK YILDIZI VE RAKİP ANALİZİ ---------- */
const DL=["Çok kolay","Kolay","Orta","Zor","Çok zor"];
function diffOf(s){if(s.my==null||!s.P||s.P.length<2)return -1;const p=s.P.slice().sort((a,b)=>V(T[b])-V(T[a])),r=p.indexOf(s.my);return r<0?-1:Math.min(4,Math.floor(r/(p.length-1)*5))}
function difHtml(s){const d=diffOf(s);if(d<0)return "";return `<div class="dif" role="img" aria-label="Zorluk: ${DL[d]}, 5 üzerinden ${d+1}"><span>Zorluk</span><span class="stars" aria-hidden="true"><i class="lit">${"★".repeat(d+1)}</i><i class="dim">${"☆".repeat(4-d)}</i></span><b>${DL[d]}</b></div>`}
const DIM=[["g","Gen","Genel"],["a","Hüc","Hücum"],["o","Ort","Orta saha"],["d","Def","Defans"]];
const sg=n=>n>0?"+"+n:""+n;
const dcl=d=>d>0?"wr":d<0?"gd":"";
function rivals(s){if(s.my==null||!s.G)return [];if(isUcl(s.cfg)&&typeof uclMySchedule==="function")return uclMySchedule(s).map(x=>x.opp);const g=s.G.find(g=>g.includes(s.my));return g?g.filter(i=>i!==s.my):[]}
function edge(me,i){const b=T[i],d=[["hücumu","a"],["orta sahası","o"],["defansı","d"]].map(([l,k])=>[l,b[k]-me[k]]).sort((x,y)=>y[1]-x[1])[0];return d[1]>0?d[0]+" "+d[1]+" puan yüksek":"hiçbir alanda senden üstün değil"}
function genTxt(me,i){const d=T[i].g-me.g;return d>0?"genel gücü "+d+" puan yüksek":d<0?"genel gücü "+(-d)+" puan düşük":"senle aynı güçte"}
function analCard(s){
  const R=rivals(s);if(!R.length)return "";
  const me=T[s.my],gi=s.G.findIndex(g=>g.includes(s.my)),so=R.slice().sort((x,y)=>V(T[y])-V(T[x])),hi=so[0],lo=so[so.length-1];
  const sub=`<div class="ran-hd"><span class="xfpill sky">${esc(gname(s,gi))}</span><span class="ran-me">Senin gücün: <b>${me.g} GEN</b> <em>(${me.a}/${me.o}/${me.d})</em></span></div>`;
  const spot=`<div class="ran-spot${so.length>1?"":" one"}">`+
    `<button class="ran-sc hi" data-a="tinfo" data-i="${hi}" aria-label="${esc(T[hi].n)} kadrosunu incele"><div class="ran-sey"><span>EN TEHLİKELİ</span>${rbt(T[hi].g)}</div><div class="ran-stm">${badge(hi,28)}<b>${esc(T[hi].n)}</b></div><small>${esc(edge(me,hi))}</small></button>`+
    (so.length>1?`<button class="ran-sc lo" data-a="tinfo" data-i="${lo}" aria-label="${esc(T[lo].n)} kadrosunu incele"><div class="ran-sey"><span>EN KOLAY</span>${rbt(T[lo].g)}</div><div class="ran-stm">${badge(lo,28)}<b>${esc(T[lo].n)}</b></div><small>${esc(genTxt(me,lo))}</small></button>`:"")+
    `</div>`;
  const rows=so.map(i=>{
    const ti=T[i],gd=ti.g-me.g,gdCls=gd>0?"neg":gd<0?"pos":"neu",gdTxt=gd===0?"=":sg(gd);
    const pills=[["a","HÜC"],["o","ORT"],["d","DEF"]].map(([k,l])=>{
      const d=ti[k]-me[k],c=d>0?"neg":d<0?"pos":"neu";
      return `<span class="ran-p ${c}"><em>${l}</em><b>${ti[k]}</b><i>${d===0?"=":sg(d)}</i></span>`;
    }).join("");
    return `<button class="ran-r" data-a="tinfo" data-i="${i}" aria-label="${esc(ti.n)} kadrosunu incele">`+
      `<div class="ran-top">${fl(ti.c)}${badge(i,24)}<b class="ran-nm">${esc(ti.n)}</b><span class="ran-gd ${gdCls}">${gdTxt}</span>${rbt(ti.g)}<span class="ran-chv" aria-hidden="true">›</span></div>`+
      `<div class="ran-pills">${pills}</div>`+
    `</button>`;
  }).join("");
  const leg=`<div class="ran-leg"><span><i class="pos"></i>Yeşil: sen öndesin</span><span><i class="neg"></i>Kırmızı: rakip önde</span><span>Kadro için dokun</span></div>`;
  return sub+spot+`<div class="pset-lbl" style="margin:11px 0 6px">Rakiplerin Sana Göre Farkı</div><div class="ran-list">${rows}</div>`+leg}
const vsLine=(s,i)=>{if(s.my==null||i==null||!T[i])return "";const a=T[s.my],b=T[i];return h2hLine(i)+`<div class="note" style="margin:0 0 4px">Rakip sana göre: ${DIM.map(([k,l])=>`${l} ${b[k]} (<span class="${dcl(b[k]-a[k])}">${sg(b[k]-a[k])}</span>)`).join(" · ")}</div>`};

/* ---------- RASTGELE TAKIM: SİNEMATİK ÇEKİLİŞ ---------- */
/* Pencere body'ye ayrı eklenir; böylece render() animasyonu sıfırlamaz. st.slot açık olduğunu bildirir. */
const FCD_COL={Chelsea:"#1f5bff",Napoli:"#1ea7ff",Liverpool:"#e01e37",Ajax:"#d81f3c","Real Madrid":"#7a5cff",Tottenham:"#3453c4",Monaco:"#e5233b",Arsenal:"#ef1c2d","Man United":"#e02a20",Lyon:"#2456c9","Atlético Madrid":"#d8262f",Brentford:"#e3182d",
  Genk:"#0a4da2","Málaga CF":"#0080c9","Stade Brestois 29":"#e30613",Lecce:"#f2c200",Anderlecht:"#6a2c91","FC Lorient":"#f47920","Birmingham City":"#1a47b8","AJ Auxerre":"#0055a4",Middlesbrough:"#e4002b","Inter Miami":"#f28cb1",Monza:"#e4002b","Rosario Central":"#0a48a8",Genoa:"#b4162b","Tigres U.A.N.L.":"#fdb913",AZ:"#db0021","Cruz Azul":"#0047ab",Palermo:"#e884a8",Cagliari:"#a4123f",Monterrey:"#1b3f7a","Elche CF":"#007a3d","Racing de Santander":"#00874a","RCD Mallorca":"#e20613",Rangers:"#1b458f",Parma:"#f2c200",Southampton:"#d71920","FC Schalke 04":"#004d9d",Venezia:"#f26522"};
const fcdColor=i=>FCD_COL[T[i].n]||(CLBC[T[i].n]?teamCols(i)[0]:"#1f5bff");
const slotDlg=()=>"";
function openDraw(pool,accept){
  if(st.slot)return;
  const N=12,A=360/N,R=300,D=4600,still=rm();
  const rnd=a=>a[Math.random()*a.length|0];
  let fin=rnd(pool),list,k,els,pos=0,raf=0,fx=0,timers=[],anims=[],bus=null,ro=null,phase="reel",P=[];
  const ac=sfxReady();
  const el=document.createElement("div");el.className="fcd";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label","Takım çekilişi");el.tabIndex=-1;el.style.outline="none";
  el.innerHTML=`<div class="fcd-s"><i class="fcd-beam a"></i><i class="fcd-beam b"></i><div class="fcd-h">Takım çekilişi</div><div class="fcd-ped"></div><div class="fcd-w"></div><button type="button" class="fcd-btn fcd-go">Atla</button><div class="fcd-r"><i class="fcd-ray"></i><i class="fcd-sw"></i><i class="fcd-sw"></i><canvas></canvas><div class="fcd-halo"></div><button type="button" class="fcd-btn fcd-ok">Bu takımla devam et</button><button type="button" class="fcd-re">Tekrar çek</button></div><i class="fcd-vg"></i><i class="fcd-k"></i><i class="fcd-x"></i></div>`;
  document.body.appendChild(el);
  const q=c=>el.querySelector(c),s=q(".fcd-s"),w=q(".fcd-w"),h=q(".fcd-h"),ov=q(".fcd-k"),halo=q(".fcd-halo"),cv=el.querySelector("canvas");
  const later=(f,ms)=>timers.push(setTimeout(f,ms));
  const anim=(e,f,o)=>{const a=e.animate&&e.animate(f,o);if(a)anims.push(a);return a};
  const buzz=p=>safeCall(()=>navigator.vibrate&&navigator.vibrate(p));
  /* tüm sesler tek çıkıştan geçer: bağlantı kesilince zamanlanmış olanlar da susar */
  const newBus=()=>{safeCall(()=>bus&&bus.disconnect());bus=safeCall(()=>{const g=ac.createGain();g.connect(ac.destination);return g},null)};
  const tone=(f,d,g=.12,type="triangle",at=0)=>safeCall(()=>{const o=ac.createOscillator(),n=ac.createGain(),t=ac.currentTime+at;o.type=type;o.frequency.value=f;n.gain.value=g;n.gain.setValueAtTime(g,t);n.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(n).connect(bus);o.start(t);o.stop(t+d)});
  const stopRise=()=>{safeCall(()=>{if(ro){ro.stop();ro.disconnect()}});ro=null};
  const rise=()=>safeCall(()=>{const t=ac.currentTime,f=ac.createBiquadFilter(),g=ac.createGain();ro=ac.createOscillator();f.type="lowpass";f.frequency.value=500;ro.type="sawtooth";ro.frequency.setValueAtTime(40,t);ro.frequency.exponentialRampToValueAtTime(160,t+D/1000);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.14,t+D/1000);ro.connect(f).connect(g).connect(bus);ro.start()});
  const halt=()=>{timers.forEach(clearTimeout);timers=[];anims.forEach(a=>a.cancel());anims=[];cancelAnimationFrame(raf);cancelAnimationFrame(fx);P=[];stopRise();buzz(0)};
  const fit=e=>{let n=parseFloat(getComputedStyle(e).fontSize);while(n>11&&e.scrollWidth>e.clientWidth+1)e.style.fontSize=--n+"px"};
  const draw=p=>els.forEach((e,i)=>{const d=((i-p)%N+N*1.5)%N-N/2,a=Math.abs(d);e.style.transform=`translateZ(${-R}px) rotateY(${d*A}deg) translateZ(${R}px)`;e.style.opacity=a<3.2?1-a*.25:0});
  const burst=(y,n)=>{if(still)return;for(let i=0;i<n;i++){const a=Math.random()*7,v=2+Math.random()*9;P.push({x:cv.width/2,y:cv.height*y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-3,l:1,c:["#fbe9ad","#d9ae4a","#a87b28"][i%3]})}};
  const sparks=()=>{const g=cv.getContext("2d"),W=cv.width,H=cv.height;g.clearRect(0,0,W,H);
    if(Math.random()<.04)P.push({x:Math.random()*W,y:H*(.62+Math.random()*.2),vx:0,vy:0,l:.09,c:"#fff"});
    if(Math.random()<.3)P.push({x:Math.random()*W,y:H,vx:0,vy:-.6-Math.random(),l:1,c:"#f3d98b",d:1});
    P=P.filter(p=>(p.l-=p.d?.004:.011)>0);
    for(const p of P){p.x+=p.vx;p.y+=p.vy;if(!p.d){p.vy+=.09;p.vx*=.96;p.vy*=.98}const z=p.d?2:5;g.globalAlpha=p.l;g.fillStyle=p.c;g.save();g.translate(p.x,p.y);g.rotate(p.l*9+p.x*.02);g.scale(Math.abs(Math.cos(p.l*30+p.y*.05))+.08,1);g.beginPath();g.moveTo(0,-z*1.6);g.lineTo(z*.7,0);g.lineTo(0,z*1.6);g.lineTo(-z*.7,0);g.fill();g.restore()}
    fx=requestAnimationFrame(sparks)};
  const card=()=>{const t=T[fin],nm=t.n.upN();q(".fcd-r").style.setProperty("--team",fcdColor(fin));
    halo.innerHTML=`<div class="fcd-sh"><i></i></div><div class="fcd-c"><div class="rt"><b class="${rtc(t.g)}">${t.g}</b><small>GEN</small>${fl(t.c)}</div><div class="cr">${badge(fin,166)}</div><div class="nm${t.n.length>11?" long":""}">${esc(nm)}</div><div class="orn">✦</div><div class="stt">${[["HÜC",t.a],["ORT",t.o],["DEF",t.d]].map(v=>`<span><b>${v[1]}</b><small>${v[0]}</small></span>`).join("")}</div></div>`;
    fit(halo.querySelector(".nm"))};
  const win=()=>{card();anim(q(".fcd-x"),[{opacity:.9},{opacity:0}],600);s.classList.add("win");cv.width=s.clientWidth;cv.height=s.clientHeight;
    buzz([60,40,160]);[523,659,784,1047].forEach((f,i)=>tone(f,.9,.1,"triangle",i*.09));tone(42,1.8,.8,"sine");tone(84,.9,.35,"sine");if(!still)fx=requestAnimationFrame(sparks)};
  const land=()=>{const cr=halo.querySelector(".cr");cr.style.visibility="";s.classList.add("done");ov.classList.remove("on");ov.innerHTML="";ov.style.background="";phase="done";burst(.4,60);later(()=>burst(.3,40),500)};
  const finish=()=>{halt();newBus();s.classList.remove("slow");h.textContent="Ve takımın…";win();land()};
  const flight=(a,b,sc)=>`translate(${a.x+a.width/2-b.x-b.width/2}px,${a.y+a.height/2-b.y-b.height/2}px) scale(${sc})`;
  const reveal=()=>{ov.innerHTML=badge(fin,220);ov.classList.add("on");const im=ov.firstElementChild,src=els[k].querySelector(".bd").getBoundingClientRect(),dst=im.getBoundingClientRect();
    im.style.animation="none";anim(im,[{transform:flight(src,dst,src.width/dst.width)},{transform:"none"}],{duration:800,easing:"cubic-bezier(.3,0,.1,1)"});anim(ov,[{background:"transparent"},{}],{duration:800});
    later(()=>{win();const cr=halo.querySelector(".cr");cr.style.visibility="hidden";const a=im.getBoundingClientRect(),b=cr.getBoundingClientRect();ov.style.background="transparent";
      anim(im,[{transform:"none"},{transform:flight(b,a,Math.min(b.width/a.width,b.height/a.height))}],{duration:750,easing:"cubic-bezier(.6,0,.2,1)",fill:"forwards"});later(land,760)},1300)};
  const reel=()=>{
    const others=pool.filter(i=>i!==fin);for(let i=others.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[others[i],others[j]]=[others[j],others[i]]}
    k=Math.random()*N|0;list=rg(N).map(i=>others.length?others[i%others.length]:fin);list[k]=fin;preloadLogos(list);
    w.innerHTML=list.map(i=>`<div class="fcd-i">${badge(i,70)}<span>${esc(T[i].n.upN())}</span><b class="${rtc(T[i].g)}">${T[i].g}</b></div>`).join("");els=[...w.children];els.forEach(e=>fit(e.querySelector("span")));
    phase="reel";pos=0;draw(0);newBus();rise();h.textContent="Takımın çekiliyor…";buzz(20);
    const to=N*4+k;let t0=null,last=0;
    const f=n=>{if(t0==null)t0=n;const p=Math.max(0,Math.min((n-t0)/D,1));pos=to*(1-Math.pow(1-p,4));draw(pos);
      const c=Math.round(pos);if(c!==last){last=c;tone(p>.7?520:900,.05,.08);if(p>.6)buzz(12)}
      s.classList.toggle("slow",p>.55&&p<1);s.classList.add("go");if(p>.7)h.textContent="Ve takımın…";
      if(p<1){raf=requestAnimationFrame(f);return}
      stopRise();els[k].classList.add("sel");s.classList.add("pick");later(reveal,1000)};
    raf=requestAnimationFrame(f)};
  const start=()=>{halt();s.className="fcd-s";halo.innerHTML="";ov.classList.remove("on");ov.innerHTML="";ov.style.background="";if(store.quick===1)finish();else reel()};
  const close=()=>{halt();safeCall(()=>bus&&bus.disconnect());bus=null;el.remove();st.slot=null};
  const ok=()=>{if(st.slot!==api)return;const t=fin;close();accept(t)};
  const api={done:()=>{if(phase!=="done")finish()},back:()=>{phase==="done"?ok():api.done()}};
  q(".fcd-go").onclick=api.done;q(".fcd-ok").onclick=ok;
  q(".fcd-re").onclick=()=>{const o=pool.filter(i=>i!==fin);if(o.length)fin=rnd(o);start()};
  el.onkeydown=e=>{if(e.key==="Escape"){e.stopPropagation();phase==="done"?ok():api.done()}};
  q(".fcd-r").onpointermove=e=>{const c=halo.querySelector(".fcd-c");if(!c||phase!=="done")return;const b=s.getBoundingClientRect();c.style.transform=`perspective(700px) rotateY(${((e.clientX-b.left)/b.width-.5)*26}deg) rotateX(${(.5-(e.clientY-b.top)/b.height)*18}deg)`};
  st.slot=api;start();el.focus({preventScroll:true});
}
function spin(s){
  if(st.slot)return;
  const PS=s.P.slice().sort((x,y)=>V(T[y])-V(T[x])),baseC=PS.slice(dcut(s,store.diff||0));
  const c=applyTeamCooldown(baseC,recentCooldownList(s),s.my),snap=JSON.stringify(store);
  const done=fin=>{s.my=fin;st.mode="rnd";save();render();scrollTo(0,0);flush("Takımın: "+T[fin].n,snap)};
  if(rm()||c.length<2){done(c[Math.random()*c.length|0]);return}
  openDraw(c,done);
}

/* ---------- BİLDİRİM (yeni rozet) ---------- */
const ntf=m=>{st.snap=null;$("toast").innerHTML=`<span>${esc(m)}</span><button class="btn" data-a="tx">Tamam</button>`;$("toast").hidden=false;clearTimeout(tmr);tmr=setTimeout(hideToast,5000)};
const ntfReload=m=>{st.snap=null;const el=$("toast");if(!el)return;el.innerHTML=`<span>${uiIco("bug")} ${esc(m)}</span><button class="btn" data-a="reload">Sayfayı Yenile</button>`;el.hidden=false;clearTimeout(tmr)};
const flush=(un,snap)=>{const nb=st.nb||[];st.nb=[];if(un)toast(un,snap);if(nb.length)badgeCard(nb)};
/* Rozet kartı: bildirimden ayrı, altta durur; kullanıcı kapatana kadar kalır */
const badgeClose=()=>{st.bq=[];document.querySelector(".bdg-pop")?.remove()};
const badgeCard=nb=>{
  st.bq=[...new Set([...(st.bq||[]),...nb])];
  document.querySelector(".bdg-pop")?.remove();
  const el=document.createElement("div");el.className="bdg-pop";el.setAttribute("role","status");
  el.innerHTML=`<b>${medal("c_cup")} ${st.bq.length>1?st.bq.length+" yeni rozet":"Yeni rozet"}</b><ul>${st.bq.map(n=>`<li>${esc(n)}</li>`).join("")}</ul><div class="bdg-act"><button type="button" class="btn p" data-b="go">Rozetleri Gör</button><button type="button" class="btn" data-b="x">Kapat</button></div>`;
  el.onclick=e=>{const b=e.target.closest("[data-b]");if(!b)return;badgeClose();if(b.dataset.b==="go"){st.tab=5;st.ht="k";st.kkg="z";render();scrollTo(0,0)}};
  document.body.appendChild(el);
};

/* ---------- HAREKET TERCİHİ ---------- */
const rm=()=>store.motion===0||matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- KULÜP ARMALARI (takım adından üretilir) ---------- */
const BP=["M0 18H46V30H0Z","M23 0H46V53H23Z","M0 30L30 0H46V10L4 53H0Z","M0 10H46V17H0ZM0 24H46V31H0ZM0 38H46V45H0Z","M0 14L23 30L46 14V26L23 42L0 26Z","M0 0H23V26H0ZM23 26H46V53H23Z"];
const SHD="M3 3H43V32Q43 44 23 50Q3 44 3 32Z";
const CLBC={
"Real Madrid":["#ffffff","#d4a017",2,"RMA"],"Barcelona":["#004d98","#a50044",3,"BAR"],"PSG":["#004170","#da291c",1,"PSG"],
"Liverpool":["#c8102e","#f6eb61",0,"LIV"],"Man City":["#6cabdd","#1c2c5b",0,"MCI"],"Bayern":["#dc052d","#ffffff",5,"BAY"],
"Arsenal":["#ef0107","#ffffff",1,"ARS"],"Lombardia FC":["#010e80","#111111",3,"INT"],"Atlético Madrid":["#cb3524","#ffffff",3,"ATM"],
"Chelsea":["#034694","#dba111",0,"CHE"],"Dortmund":["#fde100","#111111",2,"BVB"],"Milano FC":["#fb090b","#111111",3,"MIL"],
"Newcastle":["#111111","#ffffff",3,"NEW"],"Aston Villa":["#670e36","#95bfe5",1,"AVL"],"Napoli":["#12a0d7","#ffffff",0,"NAP"],
"Man United":["#da291c","#fbe122",1,"MUN"],"Tottenham":["#132257","#ffffff",1,"TOT"],"Juventus":["#111111","#ffffff",3,"JUV"],
"Roma":["#8e1f2f","#f0bc42",1,"ROM"],"Athletic Bilbao":["#ee2523","#ffffff",3,"ATH"],"Galatasaray":["#a90432","#fdb912",1,"GS"],
"Fenerbahçe":["#002d72","#ffed00",3,"FB"],"Beşiktaş":["#111111","#ffffff",3,"BJK"],"Trabzonspor":["#6c1d45","#38b6ff",3,"TS"],
"Sporting":["#008057","#ffffff",0,"SCP"],"Benfica":["#e83030","#ffffff",2,"SLB"],"Porto":["#00428c","#ffffff",3,"FCP"],
"Braga":["#c8102e","#ffffff",1,"SCB"],"Leverkusen":["#e32221","#111111",0,"B04"],"Leipzig":["#dd0741","#ffffff",4,"RBL"],
"Marseille":["#2faee0","#ffffff",4,"OM"],"Monaco":["#e51b22","#ffffff",2,"ASM"],"Lyon":["#14387f","#da291c",4,"OL"],
"Lille":["#e01e13","#1d2342",4,"LIL"],"Ajax":["#ffffff","#d2122e",1,"AJA"],"PSV":["#ed1c24","#ffffff",3,"PSV"],
"Feyenoord":["#ed1c24","#ffffff",1,"FEY"],"Al Hilal":["#004b9b","#ffffff",0,"HIL"],"Al Nassr":["#fdd116","#003893",2,"NAS"],
"Al Ahli":["#006838","#ffffff",1,"AHL"],"Al Ittihad":["#f7c800","#111111",3,"ITT"],"Villarreal":["#f5e114","#005187",0,"VIL"],
"Real Betis":["#0bb363","#ffffff",3,"BET"],"Real Sociedad":["#0067b1","#ffffff",3,"RSO"],"Sevilla":["#ffffff","#d41920",2,"SEV"],
"Valencia":["#ffffff","#111111",1,"VAL"],"Bergamo Calcio":["#1e71b8","#111111",3,"ATA"],"Latium":["#87d8f7","#ffffff",0,"LAZ"],
"Fiorentina":["#482e92","#ffffff",4,"FIO"],"Bologna":["#1a2f48","#a21c26",3,"BOL"],"Celtic":["#018749","#ffffff",0,"CEL"],
"Boca Juniors":["#003399","#ffcc00",0,"BOC"],"River Plate":["#ffffff","#e41b17",2,"RIV"],
"Olympiacos":["#d00027","#ffffff",3,"OLY"],"Panathinaikos":["#00793a","#ffffff",0,"PAO"],
"AEK":["#f7c600","#111111",2,"AEK"],"PAOK":["#111111","#ffffff",3,"PAOK"],
"Club Brugge":["#00559b","#111111",3,"CLU"],"West Ham":["#7a263a","#1bb1e7",4,"WHU"],
"Everton":["#003399","#ffffff",2,"EVE"],"Brighton":["#0057b8","#ffffff",3,"BHA"],"Crystal Palace":["#1b458f","#c4122e",3,"CRY"],
"Nottingham Forest":["#dd0000","#ffffff",1,"NFO"],"Frankfurt":["#e1000f","#111111",3,"SGE"],"Stuttgart":["#ffffff","#e32219",0,"VFB"],
"Wolfsburg":["#65b32e","#ffffff",4,"WOB"],
"Deportivo":["#003399","#ffffff",3,"DEP"],"Club América":["#f5d000","#002d62",4,"AME"],"Toluca":["#c8102e","#ffffff",1,"TOL"],"Hull City":["#f5a122","#111111",3,"HUL"]
,"Sunderland":["#eb172b","#ffffff",3,"SUN"],"Brentford":["#e30613","#ffffff",3,"BRE"],"Bournemouth":["#da291c","#111111",3,"BOU"],"Como":["#0057a8","#ffffff",0,"COM"],"Leeds United":["#ffffff","#1d428a",1,"LEE"],"Hoffenheim":["#1961b5","#ffffff",0,"TSG"],"Lens":["#f5d000","#d81e05",3,"RCL"],"Rennes":["#d91b24","#111111",1,"REN"],"Fulham":["#ffffff","#cc0000",1,"FUL"],"Celta Vigo":["#8ac3ee","#ffffff",0,"CEL"],"Rayo Vallecano":["#ffffff","#d91b24",2,"RAY"],"Freiburg":["#d6001c","#111111",3,"SCF"],"Ipswich Town":["#0044a9","#ffffff",0,"IPS"],"Osasuna":["#c8102e","#0a2240",1,"OSA"],"Al Qadsiah":["#c8102e","#f5c400",0,"QAD"],"M'gladbach":["#ffffff","#1b9e4b",2,"BMG"],"Torino":["#8a1e2e","#ffffff",0,"TOR"],"Getafe":["#005999","#ffffff",0,"GET"],"Nice":["#d81920","#111111",3,"NIC"],"Sassuolo":["#00a752","#111111",3,"SAS"],"Wolverhampton":["#fdb913","#111111",0,"WOL"],"Mainz 05":["#c3141e","#ffffff",0,"M05"],"Espanyol":["#007fc8","#ffffff",3,"ESP"],"Paris FC":["#1d3263","#59a9e0",0,"PFC"],"Burnley":["#6c1d45","#99d6ea",1,"BUR"],"Coventry City":["#59b2e6","#ffffff",0,"COV"],"Slavia Praha":["#e30613","#ffffff",1,"SLA"],"Hamburger SV":["#0a3f86","#ffffff",4,"HSV"],"Köln":["#ffffff","#ed1c24",0,"KOE"],"Werder Bremen":["#1d9053","#ffffff",0,"SVW"],"Union Berlin":["#eb1923","#ffffff",0,"FCU"],"Udinese":["#111111","#ffffff",3,"UDI"],"Augsburg":["#ba3733","#1e7a44",3,"FCA"],"Levante":["#004c99","#a6192e",3,"LEV"],"Strasbourg":["#009fe3","#ffffff",0,"RCS"],"Alavés":["#00529f","#ffffff",3,"ALA"],"Estudiantes":["#d6001c","#ffffff",3,"EST"],"Girona":["#cd2534","#ffffff",3,"GIR"]
};
const bsp=nob();
function bspec(i){const n=T[i].n;if(bsp[n])return bsp[n];
  if(CLBC[n]){const [c1,c2,pi,ini]=CLBC[n];return bsp[n]={c1,c2,p:BP[pi],ini}}
  let x=2166136261;for(const ch of n)x=Math.imul(x^ch.charCodeAt(0),16777619)>>>0;
  const h=x%360,h2=(h+[30,60,150,180,210][(x>>>9)%5])%360,li=(x>>>5)&1;
  const ini=n.split(/[\s.\-']+/).filter(Boolean).map(w=>w[0]).join("").slice(0,3).upN();
  return bsp[n]={c1:`hsl(${h},55%,32%)`,c2:li?`hsl(${h2},75%,58%)`:"#f1f1ea",p:BP[(x>>>13)%6],ini}}
/* Takım vurgu renkleri (v30.11): bspec renklerinden koyu temada okunur bir çift üretir */
const _tcc=nob();
function _rgbOf(c){c=String(c||"").trim();let m=c.match(/^#([0-9a-f]{6})$/i);if(m){const n=parseInt(m[1],16);return[n>>16&255,n>>8&255,n&255]}
  m=c.match(/^#([0-9a-f]{3})$/i);if(m){const h=m[1];return[parseInt(h[0]+h[0],16),parseInt(h[1]+h[1],16),parseInt(h[2]+h[2],16)]}
  m=c.match(/^hsl\(\s*([\d.]+)\s*,\s*([\d.]+)%\s*,\s*([\d.]+)%\s*\)$/i);
  if(m){const h=+m[1]/360,s=+m[2]/100,l=+m[3]/100,f=(p,q,t)=>{t<0&&(t+=1);t>1&&(t-=1);return t<1/6?p+(q-p)*6*t:t<1/2?q:t<2/3?p+(q-p)*(2/3-t)*6:p},q=l<.5?l*(1+s):l+s-l*s,p2=2*l-q;return[f(p2,q,h+1/3),f(p2,q,h),f(p2,q,h-1/3)].map(v=>Math.round(v*255))}
  return null}
function _hslOf([r,g,b]){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;let h=0,s=0;
  if(d){s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx==r?(g-b)/d+(g<b?6:0):mx==g?(b-r)/d+2:(r-g)/d+4;h*=60}return[h,s,l]}
function _hexOf(h,s,l){h/=360;const f=(p,q,t)=>{t<0&&(t+=1);t>1&&(t-=1);return t<1/6?p+(q-p)*6*t:t<1/2?q:t<2/3?p+(q-p)*(2/3-t)*6:p},q=l<.5?l*(1+s):l+s-l*s,p=2*l-q;
  return "#"+[f(p,q,h+1/3),f(p,q,h),f(p,q,h-1/3)].map(v=>Math.round(v*255).toString(16).padStart(2,"0")).join("")}
function teamCols(i){const t=T[i];if(!t)return["#38bdf8","#f0c24b"];if(_tcc[t.n])return _tcc[t.n];
  const b=bspec(i),vv=[b.c1,b.c2].map(_rgbOf).filter(Boolean).map(_hslOf);
  const vivid=vv.filter(([h,s,l])=>s>=.2&&l>.1&&l<.93),fix=([h,s,l])=>_hexOf(h,Math.max(s,.55),Math.min(.62,Math.max(.44,l)));
  let a,c;
  if(vivid.length){a=fix(vivid[0]);c=vivid[1]?fix(vivid[1]):_hexOf(vivid[0][0],Math.max(vivid[0][1],.55),.68)}
  else{a="#cbd5e1";c="#94a3b8"}
  return _tcc[t.n]=[a,c]}
const _lImg=Object.create(null);
function logoUrl(i){const t=T[i];return(t&&typeof LOGOS!=="undefined"&&LOGOS[t.n])?LOGOS[t.n]:""}
function preloadLogos(idxs){
  const seen=new Set(),ps=[];
  (idxs||[]).forEach(i=>{
    if(i==null||!T[i]||seen.has(i))return;
    seen.add(i);
    const u=logoUrl(i);if(!u)return;
    const k=T[i].n,ex=_lImg[k];
    if(ex&&ex.complete)return;
    ps.push(new Promise(res=>{
      const im=ex||new Image();
      _lImg[k]=im;
      let done=false;const fin=()=>{if(!done){done=true;res()}};
      im.onload=fin;im.onerror=fin;
      if(!ex)im.src=u;
      setTimeout(fin,1200);
    }));
  });
  return Promise.all(ps);
}
function badgeSvg(i,w){const b=bspec(i),fs=b.ini.length>2?14:b.ini.length==2?17:21;
  return `<svg class="bd" viewBox="0 0 46 53" width="${w}" height="${Math.round(w*53/46)}" ${w<40?'aria-hidden="true"':`role="img" aria-label="${esc(T[i].n)} arması"`}><g clip-path="url(#shd-clip)"><rect width="46" height="53" fill="${b.c1}"/><path d="${b.p}" fill="${b.c2}"/></g><path d="${SHD}" fill="none" stroke="rgba(255,255,255,.9)" stroke-width="2"/><text x="23" y="29" text-anchor="middle" dominant-baseline="central" font-size="${fs}" font-weight="700" fill="#fff" style="font-family:var(--num);paint-order:stroke;stroke:rgba(0,0,0,.55);stroke-width:2.6px;stroke-linejoin:round">${esc(b.ini)}</text></svg>`}
const NARROW_CRESTS=new Set(["Estudiantes","PAOK","Sporting","Club Brugge","Freiburg","Juventus","Braga","Alavés","Hamburger SV","Union Berlin"]);
const DARK_CRESTS=new Set(["Palermo","Juventus","Tottenham","Liverpool","Beşiktaş","Newcastle","Fulham","Freiburg","PAOK","Nottingham Forest","Estudiantes","Club Brugge","M'gladbach","Sunderland","Al Ittihad","Udinese","Torino","Rennes","Nice","Lille","Strasbourg","Wolverhampton","Frankfurt","Celta Vigo","Osasuna","Alavés","Bergamo Calcio","Lombardia FC"]);
function badge(i,w){
  const u=logoUrl(i);
  if(u){
    const h=Math.round(w*53/46);
    const tall=w<=34&&T[i]&&NARROW_CRESTS.has(T[i].n)?" bd-tall":"";
    const dk=T[i]&&DARK_CRESTS.has(T[i].n)?" bd-dk":"";
    return `<img class="bd bd-img${tall}${dk}" src="${u}" width="${w}" height="${h}" ${w<40?'alt="" aria-hidden="true"':`alt="${esc(T[i].n)} arması"`} decoding="sync" onerror="this.onerror=null;this.outerHTML=badgeSvg(${i},${w})">`;
  }
  return badgeSvg(i,w);
}
function drawBadge(c,i,x,y,w){
  const t=T[i],im=t&&_lImg[t.n];
  if(im&&im.complete&&im.naturalWidth>0){
    const h=Math.round(w*53/46),sc=Math.min(w/im.naturalWidth,h/im.naturalHeight);
    const dw=im.naturalWidth*sc,dh=im.naturalHeight*sc;
    const isDk=!!(t&&DARK_CRESTS.has(t.n));
    if(w>=32||(isDk&&w>=16)){
      const cx=x+w/2,cy=y+h/2,rad=Math.max(dw,dh)*(isDk?0.60:0.56);
      const g=c.createRadialGradient(cx,cy,rad*0.1,cx,cy,rad);
      if(isDk){
        g.addColorStop(0,"rgba(248,250,252,.52)");
        g.addColorStop(0.64,"rgba(226,232,240,.24)");
        g.addColorStop(1,"rgba(255,255,255,0)");
      }else{
        g.addColorStop(0,"rgba(255,255,255,.16)");
        g.addColorStop(0.68,"rgba(255,255,255,.06)");
        g.addColorStop(1,"rgba(255,255,255,0)");
      }
      c.save();c.shadowColor="transparent";c.shadowBlur=0;c.shadowOffsetX=0;c.shadowOffsetY=0;c.fillStyle=g;c.beginPath();c.arc(cx,cy,rad,0,Math.PI*2);c.fill();c.restore();
    }
    c.drawImage(im,x+(w-dw)/2,y+(h-dh)/2,dw,dh);
    return;
  }
  const b=bspec(i),k=w/46,fs=b.ini.length>2?14:b.ini.length==2?17:21,sh=new Path2D(SHD);
  c.save();c.translate(x,y);c.scale(k,k);
  c.save();c.clip(sh);c.fillStyle=b.c1;c.fillRect(0,0,46,53);c.fillStyle=b.c2;c.fill(new Path2D(b.p));c.restore();
  c.lineWidth=2;c.strokeStyle="rgba(255,255,255,.9)";c.stroke(sh);
  c.font="700 "+fs+"px "+NUMF;c.textAlign="center";c.textBaseline="middle";c.lineJoin="round";c.lineWidth=2.6;c.strokeStyle="rgba(0,0,0,.55)";c.strokeText(b.ini,23,29);c.fillStyle="#fff";c.fillText(b.ini,23,29);
  c.restore()}

/* ---------- KART EĞİMİ (dokun / sürükle) ---------- */
const tcReset=()=>document.querySelectorAll(".tcw.on").forEach(w=>{w.classList.remove("on");["--rx","--ry","--gx","--gy"].forEach(p=>w.style.removeProperty(p))});
document.addEventListener("pointermove",e=>{
  const w=e.target.closest&&e.target.closest(".tcw");if(!w||rm())return;
  const r=w.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
  w.style.setProperty("--ry",((x-.5)*18).toFixed(1)+"deg");w.style.setProperty("--rx",((.5-y)*14).toFixed(1)+"deg");
  w.style.setProperty("--gx",(x*100).toFixed(0)+"%");w.style.setProperty("--gy",(y*100).toFixed(0)+"%");w.classList.add("on")});
document.addEventListener("pointerup",tcReset);document.addEventListener("pointercancel",tcReset);
document.addEventListener("pointerout",e=>{const w=e.target.closest&&e.target.closest(".tcw");if(w&&!(e.relatedTarget&&e.relatedTarget.closest&&e.relatedTarget.closest(".tcw")))tcReset()});

/* ---------- HAVAI FİŞEK (galibiyet) ---------- */
function fireworks(lv){if(rm())return;
  const cv=document.createElement("canvas");cv.className="fwx";cv.setAttribute("aria-hidden","true");
  const dpr=Math.min(window.devicePixelRatio||1,2),W=innerWidth,H=innerHeight;
  cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);document.body.appendChild(cv);
  const c=cv.getContext("2d");if(!c){cv.remove();return}
  c.scale(dpr,dpr);
  const PAL=[["#f8e08a","#d4a017"],["#3ee6a8","#0f9d6b"],["#ff4fa3","#ff9ad0"],["#ff7a7a","#ffb347"],["#7ab8ff","#c58bff"]];
  const nb=lv>=3?9:lv==2?7:5,per=lv>=3?100:lv==2?85:70,rk=[],P=[];
  const sched=rg(nb).map(i=>i*340+Math.random()*180);
  const t0=performance.now();let last=t0,li=0;
  function boom(x,y){const pal=PAL[Math.random()*PAL.length|0],ring=Math.random()<.4;
    for(let i=0;i<per;i++){const a=Math.PI*2*i/per+Math.random()*.08,v=ring?3.6:1.2+Math.random()*3.8;
      P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,d:.007+Math.random()*.01,c:pal[i%2],r:1.3+Math.random()*1.4})}}
  function frame(now){
    const dt=Math.min(40,now-last),k=dt/16.7;last=now;
    while(li<sched.length&&now-t0>=sched[li]){li++;
      rk.push({x:W*(.12+Math.random()*.76),y:H+8,ty:H*(.14+Math.random()*.3),vy:-(H*.016+Math.random()*3)})}
    c.globalCompositeOperation="destination-out";c.fillStyle="rgba(0,0,0,.2)";c.fillRect(0,0,W,H);
    c.globalCompositeOperation="source-over";
    for(let i=rk.length-1;i>=0;i--){const r=rk[i];r.y+=r.vy*k;r.vy*=Math.pow(.985,k);
      c.globalAlpha=1;c.fillStyle="#f5b301";c.beginPath();c.arc(r.x,r.y,2,0,6.2832);c.fill();
      if(r.y<=r.ty||r.vy>-2){boom(r.x,r.y);rk.splice(i,1)}}
    for(let i=P.length-1;i>=0;i--){const p=P[i];
      p.vx*=Math.pow(.985,k);p.vy=p.vy*Math.pow(.985,k)+.045*k;p.x+=p.vx*k;p.y+=p.vy*k;p.l-=p.d*k;
      if(p.l<=0){P.splice(i,1);continue}
      c.globalAlpha=Math.min(1,p.l*1.4);c.fillStyle=p.c;c.beginPath();c.arc(p.x,p.y,p.r,0,6.2832);c.fill()}
    c.globalAlpha=1;
    if(li<sched.length||rk.length||P.length)requestAnimationFrame(frame);else cv.remove()}
  requestAnimationFrame(frame);
  safeCall(()=>navigator.vibrate&&navigator.vibrate([60,40,60,40,160]))
  setTimeout(()=>cv.remove(),9000)}

/* ---------- KONFETİ ---------- */
function confetti(){if(rm())return;
  const d=document.createElement("div");d.className="cfx";d.setAttribute("aria-hidden","true");
  let ti=null,ck="";
  try{
    if(st.coopMode&&typeof coopState==="function"){
      const cs=coopState();
      if(cs&&cs.t){ck=activeCupOf(cs.t);ti=cs.t.res&&cs.t.res.ch!=null?cs.t.res.ch:(cs.role==="guest"?cs.gTi:cs.hTi)}
    }else{
      const s=cur();
      if(s){ck=activeCupOf(s);ti=s.my}
    }
  }catch(e){elog("ui",e&&e.message,"confetti")}
  const metal={ucl:["#eff6ff","#60a5fa"],uel:["#fde68a","#f97316"],uecl:["#a7f3d0","#34d399"]}[ck]||["#fbeaa8","#d4a017"];
  const cb=ti!=null&&T[ti]?bspec(ti):null;
  const C=[metal[0],metal[1],"#ffffff"];
  if(cb&&cb.c1)C.push(cb.c1,cb.c1);
  if(cb&&cb.c2)C.push(cb.c2);
  else C.push("#3ee6a8","#f0c24b");
  d.innerHTML=rg(76).map((_,k)=>{
    const rib=k%3!==0,w=rib?(5+Math.random()*3|0):(8+Math.random()*3|0),h=rib?(14+Math.random()*8|0):w;
    const dx=Math.round((Math.random()*2-1)*44),dur=(2.1+Math.random()*.85).toFixed(2);
    return `<i style="left:${Math.random()*100|0}%;background:${C[Math.random()*C.length|0]};animation-delay:${(Math.random()*.85).toFixed(2)}s;animation-duration:${dur}s;width:${w}px;height:${h}px;--dx:${dx}px"></i>`;
  }).join("");
  document.body.appendChild(d);
  safeCall(()=>navigator.vibrate&&navigator.vibrate([80,40,80,40,200]))
  setTimeout(()=>d.remove(),3800)}

/* Maç sesleri: üç kayıt dosyası Web Audio ile çalınır. */
const SFX_FILES={kickoff:"duduk-baslama.wav",goal:"gol.mp3",full:"duduk-bitis.wav"};
let sfxCtx=null,sfxBus=null;const sfxBufs={},sfxDone={}; /* sfxDone: çözülmüş, hemen çalınabilir sesler */
function sfxLoad(c,kind){
  sfxBufs[kind]=sfxBufs[kind]||fetch(SFX_FILES[kind]).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()})
    .then(a=>new Promise((ok,no)=>c.decodeAudioData(a,ok,no)))
    .then(buf=>{
      const d=buf.getChannelData(0);let i=0;while(i<d.length&&Math.abs(d[i])<0.02)i++;
      return sfxDone[kind]={buf,at:i<d.length?i/buf.sampleRate:0}; /* at: baştaki sessizlik atlanır */
    })
    .catch(()=>{sfxBufs[kind]=null;return null}); /* yüklenemezse sonraki basışta yeniden dener */
  return sfxBufs[kind];
}
/* Telefon uygulamayı arka plana alınca ses motoru sessiz kalabiliyor: bir sonraki dokunuşta yenisi açılır */
function sfxReset(){
  const c=sfxCtx;sfxCtx=sfxBus=null;Object.keys(sfxBufs).forEach(k=>{if(!sfxDone[k])delete sfxBufs[k]});
  if(c)safeCall(()=>c.close().catch(()=>{}));
}
if(typeof document!=="undefined")document.addEventListener("visibilitychange",()=>{if(document.hidden)sfxReset()});
function sfxReady(){
  return safeCall(()=>{
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
    if(sfxCtx&&(sfxCtx.state==="closed"||sfxCtx.state==="interrupted"))sfxReset();
    sfxCtx=sfxCtx||new AC();if(sfxCtx.state!=="running")sfxCtx.resume().catch(()=>{});
    Object.keys(SFX_FILES).forEach(k=>sfxLoad(sfxCtx,k));
    return sfxCtx;
  },null);
}
if(typeof window!=="undefined")sfxReady(); /* sesler açılışta hazırlanır */
/* "kickoff": başlama düdüğü · "goal": gol sesi · "full": bitiş düdüğü */
function sfx(kind){
  const c=sfxReady();if(!c)return;
  safeCall(()=>{
    if(sfxBus)sfxBus.disconnect(); /* art arda basışta sesler üst üste binmesin */
    const out=sfxBus=c.createGain();out.connect(c.destination);
    out.gain.value=kind==="goal"?1:2.5; /* düdük kayıtları gol sesinden kısık */
    const play=x=>{
      if(!x||sfxBus!==out)return;
      const s=c.createBufferSource();s.buffer=x.buf;s.connect(out);s.start(0,x.at);
    };
    /* hazır ses aynı anda başlar; beklenirse ekran yeniden çizilene kadar gecikir */
    if(sfxDone[kind])play(sfxDone[kind]);else sfxLoad(c,kind).then(play).catch(()=>{});
  });
}
