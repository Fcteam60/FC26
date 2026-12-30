/* ---------- SÜRÜM VE HATA GÜNLÜĞÜ ---------- */
const ELK="fc26lig4_log";const nob=()=>Object.create(null);let SWR=null;
const safeCall=(fn,fb)=>{try{return fn()}catch(_){return fb}};
function elogGet(){return safeCall(()=>{const a=JSON.parse(localStorage.getItem(ELK)||"[]");return Array.isArray(a)?a:[]},[])}
function elog(k,m,w){safeCall(()=>{const a=elogGet();a.push({t:Date.now(),k:k,m:String(m||"").slice(0,300),w:String(w||"").slice(0,200)});localStorage.setItem(ELK,JSON.stringify(a.slice(-20)))})}
addEventListener("error",e=>{elog("hata",e.message,String(e.filename||"").split("/").pop()+":"+e.lineno+":"+e.colno)});
addEventListener("unhandledrejection",e=>{const r=e.reason;elog("söz",r&&r.message?r.message:r,r&&r.stack?String(r.stack).split("\n")[1]:"")});
/* ---------- TAKIM HAVUZU VE KADROLAR (data.js dosyasından yüklenir) ---------- */
const T=RAW.split(";").map(s=>{const p=s.split(",");return{n:p[0],c:p[1],g:+p[2],a:+p[3],o:+p[4],d:+p[5]}});
const TN=T.map(t=>t.n);
const IX=Object.create(null);T.forEach((t,i)=>IX[t.n]=i);
const SQP={GK:"K",CB:"D",LB:"D",RB:"D",LWB:"D",RWB:"D",CDM:"M",CM:"M",CAM:"M",LM:"M",RM:"M",ST:"F",CF:"F",LW:"F",RW:"F",LF:"F",RF:"F"};
const SQC=nob();
function squadOf(i){const t=T[i];if(!t)return [];if(SQC[t.n])return SQC[t.n];const raw=SQ[t.n];
  return SQC[t.n]=raw?raw.split(";").map(x=>{const q=x.split(",");return{n:q[0],p:q[1],o:+q[2],a:+q[3],j:+q[4],t:q[5],g:SQP[q[1]]||"M"}}):[]}
const NZC=new Map();
const nz=t=>{const k=String(t||"");let v=NZC.get(k);if(v!==undefined)return v;v=k.toLocaleLowerCase("tr").replace(/ı/g,"i").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ø/g,"o").replace(/ł/g,"l").replace(/đ/g,"d");if(NZC.size>30000)NZC.clear();NZC.set(k,v);return v};
const TR_CMP=(typeof Intl!=="undefined"&&Intl.Collator)?new Intl.Collator("tr").compare:(a,b)=>String(a||"").localeCompare(String(b||""),"tr");
const sqFind=(i,n)=>i==null?null:(squadOf(i).find(p=>nz(p.n)==nz(n))||null);
let SQ_MAP=null;
const sqFindAny=n=>{const k=nz(n);if(!k)return null;if(!SQ_MAP){SQ_MAP=new Map();for(let i=0;i<T.length;i++)squadOf(i).forEach(p=>{const pk=nz(p.n);if(!SQ_MAP.has(pk))SQ_MAP.set(pk,{p,i})})}return SQ_MAP.get(k)||null};
const EU=new Set("ESP ENG ITA GER FRA POR TUR NED BEL SCO GRE CZE UKR CRO DEN BUL SUI".split(" "));
const CN={ENG:["İngiltere","\u{1F3F4}\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}"],SCO:["İskoçya","\u{1F3F4}\u{E0067}\u{E0062}\u{E0073}\u{E0063}\u{E0074}\u{E007F}"],ESP:["İspanya","ES"],ITA:["İtalya","IT"],GER:["Almanya","DE"],FRA:["Fransa","FR"],POR:["Portekiz","PT"],TUR:["Türkiye","TR"],KSA:["Suudi Arabistan","SA"],NED:["Hollanda","NL"],ARG:["Arjantin","AR"],GRE:["Yunanistan","GR"],CZE:["Çekya","CZ"],BEL:["Belçika","BE"],UKR:["Ukrayna","UA"],CRO:["Hırvatistan","HR"],BUL:["Bulgaristan","BG"],SUI:["İsviçre","CH"],DEN:["Danimarka","DK"],USA:["ABD","US"],URU:["Uruguay","UY"],MEX:["Meksika","\u{1F1F2}\u{1F1FD}"]};
const H3=(a,b,c)=>`<rect width="24" height="5.4" fill="${a}"/><rect y="5.3" width="24" height="5.4" fill="${b}"/><rect y="10.6" width="24" height="5.4" fill="${c}"/>`;
const V3=(a,b,c)=>`<rect width="8.1" height="16" fill="${a}"/><rect x="8" width="8.1" height="16" fill="${b}"/><rect x="16" width="8" height="16" fill="${c}"/>`;
const ST=(bg,fg,cv)=>`<rect width="24" height="16" fill="${bg}"/>`+[1.78,5.33,8.89,12.44].map(y=>`<rect y="${y}" width="24" height="1.78" fill="${fg}"/>`).join("");
const FLG={
ESP:'<rect width="24" height="16" fill="#c60b1e"/><rect y="4" width="24" height="8" fill="#ffc400"/>',
ENG:'<rect width="24" height="16" fill="#fff"/><rect x="10" width="4" height="16" fill="#ce1124"/><rect y="6" width="24" height="4" fill="#ce1124"/>',
SCO:'<rect width="24" height="16" fill="#005eb8"/><path d="M0 0L24 16M24 0L0 16" stroke="#fff" stroke-width="3"/>',
ITA:V3("#009246","#fff","#ce2b37"),GER:H3("#000","#dd0000","#ffce00"),FRA:V3("#0055a4","#fff","#ef4135"),
POR:'<rect width="24" height="16" fill="#ff0000"/><rect width="9.6" height="16" fill="#006600"/><circle cx="9.6" cy="8" r="3" fill="#ffcc00"/>',
TUR:'<rect width="24" height="16" fill="#e30a17"/><circle cx="9" cy="8" r="4.2" fill="#fff"/><circle cx="10.4" cy="8" r="3.3" fill="#e30a17"/><circle cx="14.2" cy="8" r="1.4" fill="#fff"/>',
KSA:'<rect width="24" height="16" fill="#006c35"/><rect x="5" y="5" width="14" height="2" fill="#fff" opacity=".9"/><rect x="5" y="10.5" width="14" height="1.3" fill="#fff"/>',
NED:H3("#ae1c28","#fff","#21468b"),
ARG:H3("#74acdf","#fff","#74acdf")+'<circle cx="12" cy="8" r="1.7" fill="#f6b40e"/>',
GRE:ST("#0d5eaf","#fff")+'<rect width="8.9" height="8.9" fill="#0d5eaf"/><rect x="3.6" width="1.8" height="8.9" fill="#fff"/><rect y="3.6" width="8.9" height="1.8" fill="#fff"/>',
CZE:'<rect width="24" height="8" fill="#fff"/><rect y="8" width="24" height="8" fill="#d7141a"/><path d="M0 0L12 8L0 16z" fill="#11457e"/>',
BEL:V3("#000","#fae042","#ed2939"),
UKR:'<rect width="24" height="8" fill="#0057b7"/><rect y="8" width="24" height="8" fill="#ffd700"/>',
CRO:H3("#ff0000","#fff","#171796")+'<rect x="10" y="5.5" width="4" height="5" fill="#ff0000" stroke="#fff" stroke-width=".6"/>',
DEN:'<rect width="24" height="16" fill="#c8102e"/><rect x="7" width="3" height="16" fill="#fff"/><rect y="6.5" width="24" height="3" fill="#fff"/>',
BUL:H3("#fff","#00966e","#d62612"),
SUI:'<rect width="24" height="16" fill="#d52b1e"/><rect x="10" y="3" width="4" height="10" fill="#fff"/><rect x="7" y="6" width="10" height="4" fill="#fff"/>',
USA:'<rect width="24" height="16" fill="#fff"/>'+[0,4.57,9.14,13.71].map(y=>`<rect y="${y}" width="24" height="2.29" fill="#b22234"/>`).join("")+'<rect width="10" height="9.1" fill="#3c3b6e"/>',
URU:ST("#fff","#0038a8")+'<rect width="8.9" height="8.9" fill="#fff"/><circle cx="4.4" cy="4.4" r="2" fill="#fcd116"/>',MEX:V3("#006847","#fff","#ce1126")+'<circle cx="12" cy="8" r="1.6" fill="#6b4a00"/>'};
const fl=c=>`<svg class="fg" viewBox="0 0 24 16" role="img" aria-label="${CN[c][0]}">${FLG[c]||""}</svg>`;
/* kura ekranı reyting grubu (posters.js tierOf ile aynı sınırlar) */
const rtc=v=>v>=85?"r1":v>=80?"r2":v>=77?"r3":v>=75?"r4":"r5";
/* takım reytingi (oyuncu reytingi rb ile gösterilir) */
const rbt=v=>`<span class="g ${rtc(v)}">${v}</span>`;
const rb=v=>`<span class="g ${v>=85?"t1":v>=82?"t2":v>=80?"t3":v>=78?"t4":v>=75?"t5":"t6"}">${v}</span>`;
const cn=c=>fl(c)+" "+CN[c][0];

/* ---------- ESKİ SÜRÜMDEN (64 takımlı havuz) GEÇİŞ ---------- */
const OLDN="Real Madrid,Barcelona,Atlético Madrid,Athletic Bilbao,Villarreal,Real Betis,Real Sociedad,Osasuna,Liverpool,Man City,Arsenal,Chelsea,Newcastle,Aston Villa,Man United,Tottenham,Inter,Milan,Napoli,Juventus,Roma,Atalanta,Lazio,Como,Bayern,Dortmund,Leipzig,Leverkusen,Frankfurt,Stuttgart,Hoffenheim,Wolfsburg,PSG,Marseille,Monaco,Lyon,Lille,Lens,Rennes,Nice,Sporting,Benfica,Porto,Braga,Galatasaray,Fenerbahçe,Beşiktaş,Al Hilal,Al Nassr,PSV,Ajax,Feyenoord,Al Ahli,Al Ittihad,Union SG,PAOK,Boca Juniors,River Plate,Celtic,Rangers,Olympiacos,AEK,Slavia Praha,Club Brugge".split(",");
const ALIAS={"Inter":"Lombardia FC","Inter Milan":"Lombardia FC","Milan":"Milano FC","AC Milan":"Milano FC","Atalanta":"Bergamo Calcio","Atalanta BC":"Bergamo Calcio","Lazio":"Latium","SS Lazio":"Latium","Paris Saint-Germain":"PSG","Arsenal FC":"Arsenal","FC Barcelona":"Barcelona","Manchester City":"Man City","Bayern München":"Bayern","FC Bayern München":"Bayern","Liverpool FC":"Liverpool","Manchester United":"Man United","Chelsea FC":"Chelsea","Tottenham Hotspur":"Tottenham","Borussia Dortmund":"Dortmund","SSC Napoli":"Napoli","Juventus FC":"Juventus","AS Roma":"Roma","Newcastle United":"Newcastle","Bayer 04 Leverkusen":"Leverkusen","RB Leipzig":"Leipzig","Galatasaray SK":"Galatasaray","Fenerbahçe SK":"Fenerbahçe","Sunderland AFC":"Sunderland","Athletic Club":"Athletic Bilbao","Real Betis Balompié":"Real Betis","Villarreal CF":"Villarreal","SL Benfica":"Benfica","FC Porto":"Porto","Everton FC":"Everton","Brighton & Hove Albion":"Brighton","VfB Stuttgart":"Stuttgart","AFC Bournemouth":"Bournemouth","Olympiacos FC":"Olympiacos","TSG 1899 Hoffenheim":"Hoffenheim","RC Lens":"Lens","Olympique Lyonnais":"Lyon","AS Monaco":"Monaco","Stade Rennais":"Rennes","Fulham FC":"Fulham","RC Celta":"Celta Vigo","Sporting CP":"Sporting","SC Freiburg":"Freiburg","Lille OSC":"Lille","Beşiktaş JK":"Beşiktaş","Bologna FC":"Bologna","Valencia CF":"Valencia","Olympique de Marseille":"Marseille","CA Osasuna":"Osasuna","Al Ahli SFC":"Al Ahli","Al Qadsiah FC":"Al Qadsiah","West Ham United":"West Ham","AEK Athens":"AEK","Borussia Mönchengladbach":"M'gladbach","Eintracht Frankfurt":"Frankfurt","Torino FC":"Torino","Getafe CF":"Getafe","OGC Nice":"Nice","Panathinaikos FC":"Panathinaikos","Wolverhampton Wanderers":"Wolverhampton","1. FSV Mainz 05":"Mainz 05","RCD Espanyol":"Espanyol","Sevilla FC":"Sevilla","Club Brugge KV":"Club Brugge","RC Deportivo A Coruña":"Deportivo","RC Deportivo":"Deportivo","SK Slavia Praha":"Slavia Praha","1. FC Köln":"Köln","1. FC Union Berlin":"Union Berlin","Udinese Calcio":"Udinese","FC Augsburg":"Augsburg","Levante UD":"Levante","RC Strasbourg Alsace":"Strasbourg","Celtic FC":"Celtic","Sporting Clube de Braga":"Braga","VfL Wolfsburg":"Wolfsburg","Deportivo Alavés":"Alavés","Estudiantes de La Plata":"Estudiantes","Girona FC":"Girona"};Object.setPrototypeOf(ALIAS,null);

/* ---------- TURNUVA MANTIĞI ---------- */
const SN=["Grup aşamasında elendi","Son 64’te elendi","Son 32’de elendi","Son 16’da elendi","Çeyrek finalde elendi","Yarı finalde elendi","Finalde kaybetti","Şampiyon "];
const SNL={0:"Ligde alt sıralar",4:"Ligde orta sıralar",5:"Ligi 3. bitirdi",6:"Ligi 2. bitirdi",7:"Lig Şampiyonu "};
const SNU={0:"Lig aşamasında elendi",2:"Play-Off’ta elendi"};
const RSU={0:"Lig",2:"PO"};
const LGN=[4,6,8,10,12,14,16,18,20,22,24];
const lmW=c=>c.lm||8,potsOf=(a,c)=>{const n=lmW(c)===6?6:4,z=36/n;return Array.from({length:n},(_,i)=>a.slice(i*z,i*z+z))};
const swName=c=>c.sw==="uel"?"Avrupa Ligi":c.sw==="uecl"?"Konferans Ligi":"Şampiyonlar Ligi";
/* AL/KL eşitlik: deplasman golü, galibiyet, rakip puanı */
function swTie(a,b,tbl,fx){const H=new Set((fx||[]).flat().map(p=>p[0]+"-"+p[1])),ag=r=>(r.x||[]).reduce((n,[o,g])=>n+(H.has(o+"-"+r.ti)?g:0),0),op=r=>(r.x||[]).reduce((n,[o])=>n+(tbl[o]?tbl[o].pts:0),0);return ag(b)-ag(a)||b.w-a.w||op(b)-op(a)}
/* Ülke koruması yalnız 8 haftalık ŞL kurasında çalışır, orada da her eşleşmeyi engelleyemez (genUclDraw) */
const cProtOn=c=>!c.sw&&lmW(c)!==6;
const swShort=c=>c.sw==="uel"?"AL":c.sw==="uecl"?"KL":"ŞL",swUp=c=>swName(c).toLocaleUpperCase("tr");
const isUcl=c=>!!(c&&c.ucl);
const isLg=c=>!!(c&&!c.ucl&&(c.lg||(c.q===0&&c.gs>0)));
const stTxt=(c,st)=>isLg(c)?(SNL[st]||SN[st]):isUcl(c)?(SNU[st]||SN[st]):SN[st];
const totWeeks=c=>isUcl(c)?lmW(c):(isLg(c)?(c.N-1)*(c.gl||1):(c.gs?(c.gs-1)*(c.gl||1):0));
const RN={64:"Son 64",32:"Son 32",16:"Son 16",8:"Çeyrek final",4:"Yarı final",2:"Final"};
const RKM={64:1,32:2,16:3,8:4,4:5};
const DEFC={N:32,gs:4,q:2,gl:1,kl:1,fl:1};
const DEFR={rg:"all",xc:[],gmin:0,gmax:99,amin:0,mmin:0,dmin:0,cap:0,gcap:1,pick:"top",dm:"pot"};
const RGN={all:"Tüm bölgeler",eu:"Sadece Avrupa takımları",non:"Avrupa dışı takımlar"};
const cp=o=>JSON.parse(JSON.stringify(o));
const pw=n=>n>=2&&(n&(n-1))==0;
const rg=n=>Array.from({length:n},(_,i)=>i);
const GL=i=>i<26?String.fromCharCode(65+i):String.fromCharCode(64+Math.floor(i/26))+String.fromCharCode(65+i%26);
const gsz=c=>isUcl(c)?36:(isLg(c)?c.N:(c.gs||2));
const nG=c=>(isLg(c)||isUcl(c))?1:(c.N/gsz(c));
const adv=c=>isUcl(c)?24:(isLg(c)?0:(c.gs?nG(c)*c.q:c.N));
const gsOpts=N=>[4,8,16,32,64].filter(x=>x<=N&&N%x==0);
const qOpts=(N,gs)=>{const G=N/gs,o=[];for(let q=1;q<gs;q++)if(pw(G*q))o.push(q);return o};
function fixC(c){
  ["N","gs","q","gl","kl","fl"].forEach(k=>{if(k in c)c[k]=+c[k]||0});["gl","kl","fl"].forEach(k=>{if(k in c)c[k]=c[k]===2?2:1});
  if(isUcl(c)){c.N=36;c.gs=36;c.q=24;c.gl=1;if(c.kl!==1&&c.kl!==2)c.kl=2;if(c.fl!==1&&c.fl!==2)c.fl=1;c.ucl=1;delete c.lg;return c}
  delete c.ucl;delete c.sw;delete c.lm;
  if(isLg(c)){if(!LGN.includes(c.N))c.N=16;c.gs=c.N;c.q=0;c.lg=1;return c}
  delete c.lg;
  if(![4,8,16,32,64].includes(c.N))c.N=16;
  if(c.gs>0){const go=gsOpts(c.N);if(!go.includes(c.gs))c.gs=go.includes(4)?4:go[0];
    const qo=qOpts(c.N,c.gs);if(!qo.includes(c.q))c.q=qo.includes(2)?2:qo[0]}
  return c}
const resRanks=c=>{if(isLg(c))return[0,4,5,6,7];if(isUcl(c))return[0,2,3,4,5,6,7];const o=c.gs?[0]:[];for(let t=adv(c);t>=4;t/=2)o.push(RKM[t]);return o.concat([6,7])};
const leg=n=>n==2?"çift maç":"tek maç";
function koPath(c){if(isLg(c))return "Eleme yok (puan usulü lig)";if(isUcl(c))return "Play-Off (9–24) → Son 16 → Çeyrek final → Yarı final → Final";const o=[];for(let t=adv(c);t>=2;t/=2)o.push(RN[t]);return o.join(" → ")}
function matchInfo(c){
  let gm=0,pt=0,km=0;
  if(isUcl(c)){gm=18*lmW(c);pt=lmW(c);km=8*c.kl+8*c.kl+4*c.kl+2*c.kl+c.fl;return{gm,pt,km,tot:gm+km}}
  if(isLg(c)){gm=(c.N*(c.N-1)/2)*c.gl;pt=(c.N-1)*c.gl;return{gm,pt,km:0,tot:gm}}
  if(c.gs){gm=nG(c)*(c.gs*(c.gs-1)/2)*c.gl;pt=(c.gs-1)*c.gl}
  for(let t=adv(c);t>=2;t/=2)km+=(t/2)*(t==2?c.fl:c.kl);
  return{gm,pt,km,tot:gm+km}}
const fmt=c=>isUcl(c)?"36 takım · "+(lmW(c)===6?6:4)+" torba · "+lmW(c)+" lig maçı · ilk 8 Son 16, 9–24 Play-Off":c.N+" takım · "+(isLg(c)?"puan usulü lig · "+(c.gl==2?"çift devre":"tek devre")+" · eleme yok":(c.gs?nG(c)+" grup × "+c.gs+" takım · gruptan "+c.q+" çıkar":"direkt eleme"));
const gname=(s,i)=>isUcl(s.cfg)?swName(s.cfg)+" Tablosu":isLg(s.cfg)?"Lig Tablosu":(s.cfg.gs?"Grup "+GL(i):"Eşleşme "+(i+1));
const hasKO=c=>isUcl(c)||(!isLg(c)&&adv(c)>=4);

/* ---------- KURALLAR ---------- */
const rgOk=(r,t)=>r.rg=="all"||(r.rg=="eu")==EU.has(t.c);
const elig=r=>T.map((_,i)=>i).filter(i=>{const t=T[i];
  return rgOk(r,t)&&!r.xc.includes(t.c)&&t.g>=r.gmin&&t.g<=r.gmax&&t.a>=r.amin&&t.o>=r.mmin&&t.d>=r.dmin});
const lim=s=>s.cfg.sw?99:Math.min(s.rl.cap||99,(!isLg(s.cfg)&&!isUcl(s.cfg)&&nG(s.cfg)>1&&s.rl.gcap)?nG(s.cfg)*s.rl.gcap:99);
function avail(s){const cnt=nob();elig(s.rl).forEach(i=>cnt[T[i].c]=(cnt[T[i].c]||0)+1);const l=lim(s);
  return Object.values(cnt).reduce((a,n)=>a+Math.min(n,l),0)}
const V=t=>t.g*10+(t.a+t.o+t.d)/3;
const $=id=>document.getElementById(id);
const sh=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const avg=(g,f)=>g.reduce((s,i)=>s+T[i][f],0)/g.length;
const fx=n=>(+n).toFixed(1).replace(".",",");
/* Kura kuralları yalnızca ayarları değiştirilmemiş hazır kupa şablonlarında çalışır */
const UCL_CORE=26,UCL_CORE_CAP=8,POT_BLUR=.75;
const tplOf=s=>{const p=CUP_PRESETS.find(p=>cupPresetOn(s.cfg,s.rl,p));return p?p.id:""};
/* Hemen önceki sezon diğer kupaysa (KL↔AL) onun takımları */
function prevCupTeams(s,id){
  const other={uel:"uecl",uecl:"uel"}[id],i=other?store.seasons.indexOf(s):-1,p=i>0?store.seasons[i-1]:null;
  return new Set(p&&p.P&&activeCupOf(p)===other?p.P:[])}
function chooseP(s){
  const r=s.rl,N=s.cfg.N,l=lim(s),id=tplOf(s);let el=elig(r);
  el=r.pick=="rnd"?sh(el):el.sort((a,b)=>V(T[b])-V(T[a]));
  const cnt=nob(),P=[];
  const take=(list,max,cap)=>{for(const i of list){if(P.length>=max)break;const k=T[i].c;if(P.includes(i)||(cnt[k]||0)>=cap||(id==="uel"&&T[i].g===79&&!["Newcastle","Nottingham Forest","Sunderland","Crystal Palace"].includes(T[i].n)))continue;cnt[k]=(cnt[k]||0)+1;P.push(i)}};
  if(id==="ucl"){take(el,UCL_CORE,Math.min(l,UCL_CORE_CAP));take(sh(el),N,l);return P.sort((a,b)=>V(T[b])-V(T[a]))}
  const old=prevCupTeams(s,id);
  if(old.size)el=el.filter(i=>!old.has(i)).concat(el.filter(i=>old.has(i)));
  /* 4 İngiliz: son oynanan ŞL'de olan AL'ye alınmaz, olmayan kesin alınır (2P'de sezon geçmişi yok, dördü de alınır) */
  const hi=store.seasons.indexOf(s);
  if(id==="uel"){const eng=["Newcastle","Nottingham Forest","Sunderland","Crystal Palace"];
    const cl=store.seasons.slice(0,Math.max(0,hi)).reverse().find(x=>x.P&&((x.mt&&x.mt.length)||(x.sim&&x.sim.w>0))&&activeCupOf(x)==="ucl"),inCl=new Set(cl?cl.P:[]),isE=i=>eng.includes(T[i].n);
    el=el.filter(i=>isE(i)&&!inCl.has(i)).concat(el.filter(i=>!isE(i)))}
  take(el,N,l);
  return P}
/* Torba sırası: KL/AL'de GEN ± küçük sapma, diğerlerinde katı güç sırası */
function potOrder(s){
  const id=tplOf(s),blur=id==="uel"||id==="uecl";
  const k=new Map(s.P.map(i=>[i,blur?T[i].g+(Math.random()*2-1)*POT_BLUR:V(T[i])]));
  return s.P.slice().sort((x,y)=>k.get(y)-k.get(x))}
function ruleLines(s){
  const r=s.rl,o=[RGN[r.rg]];
  if(r.xc.length)o.push("Hariç ülkeler: "+r.xc.map(c=>CN[c][0]).join(", "));
  if(r.gmin||r.gmax<99)o.push("Genel güç: "+(r.gmin||"–")+" ile "+(r.gmax<99?r.gmax:"–")+" arası");
  if(r.amin)o.push("Hücum "+r.amin+"+");
  if(r.mmin)o.push("Orta saha "+r.mmin+"+");
  if(r.dmin)o.push("Defans "+r.dmin+"+");
  if(r.cap)o.push("Turnuvada ülke başına en fazla "+r.cap+" takım");
  o.push(isUcl(s.cfg)?(!cProtOn(s.cfg)?"Lig aşamasında ülke koruması uygulanmıyor":r.gcap?"Lig aşamasında aynı ülke eşleşmeleri azaltılır (tamamen engellenmez)":"Lig aşamasında ülke koruması kapalı"):(isLg(s.cfg)||nG(s.cfg)<=1)?(r.cap?"Tek tabloda ülke başına en fazla "+r.cap+" takım":"Tek tabloda ülke sınırı yok"):s.cfg.gs?(r.gcap?"Aynı grupta aynı ülkeden en fazla "+r.gcap+" takım":"Gruplarda ülke sınırı yok"):(r.gcap?"İlk turda aynı ülke eşleşmesin":"Eşleşmelerde ülke sınırı yok"));
  o.push("Katılımcılar: "+(r.pick=="rnd"?"rastgele seçilir":tplOf(s)==="ucl"?"en güçlü 26 sabit, 10 takım rotasyonla":"en güçlü takımlar"));
  if(tplOf(s)==="uel")o.push("79 güçten yalnızca Newcastle, Nottingham Forest, Sunderland, Crystal Palace; son ŞL'de yer alan seçilmez, almayan kesin seçilir");
  o.push("Kura: "+(r.dm=="rnd"?"tamamen rastgele":"torbalı (güç dengeli)"));
  return o}
