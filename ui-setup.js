/* ---------- TAKIM VE KURA KİLİDİ ---------- */
const hasData=s=>(s.mt||[]).length>0||(s.pl||[]).length>0||!!s.res||Object.values(s.tb||{}).some(v=>v);
const tmLock=s=>!!s.G||(s.mt||[]).length>0;
function wipeS(s){s.delM=Array.from(new Set([...(s.delM||[]),...(s.mt||[]).map(m=>m.id).filter(Boolean)]));s.mt=[];s.pl=[];s.res=null;s.gq=null;s.gqs=nob();s.sim={m:0,w:0,gm:nob(),ko:nob(),sc:nob(),as:nob(),mom:nob()};s.ts=nob();s.tb=nob();delete s.pSnap;reTs(s)}
function doUnlock(s){const had=hasData(s);wipeS(s);s.lk=false;s.P=null;s.G=null;s.ucl=null;s.fxMix=0;s.my=null;s.sn=null;s.dn=0;st.mode=null;st.tp=false;st.dr=null;st.k=0;sync();return had?"Kurulum açıldı, sezon verileri sıfırlandı":"Kurulum açıldı, takım ve kura silindi"}
function doReset(s){const had=hasData(s);wipeS(s);s.G=null;s.ucl=null;s.fxMix=0;s.my=null;st.mode=null;st.dr=null;st.k=0;sync();return had?"Takım ve kura sıfırlandı, sezon verileri silindi":"Takım ve kura sıfırlandı"}
const lockNote=(s,lk)=>lk?`<div class="klock tlock"><div class="klh"><span class="kli">${KI.lock}</span><div class="klt"><b>Takım Kilitli</b><small>Kura onaylandı${(s.mt||[]).length?" ve maç girildi":""}. Değiştirmek ${hasData(s)?"kurayı ve bu sezonun maç, oyuncu, sonuç kayıtlarını sıfırlar.":"kurayı sıfırlar."}</small></div></div><button class="btn kreset" data-a="chteam">${KI.reset}<span>Takımı Değiştir</span></button></div>`:`<div class="klock tlock"><div class="klh"><span class="kli">${KI.lock}</span><div class="klt"><b>Kura Çekimi Başladı</b><small>Takım değiştirilemez. Devam etmek için önce çekilen kurayı iptal et.</small></div></div><button class="btn kreset" data-a="dcancel">${KI.reset}<span>Kurayı İptal Et</span></button></div>`;
const KI={lock:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5M12 14.5v2"/></svg>',reset:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5M4.5 4.5v4h4"/></svg>',pot:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17M3.5 12h17M6 6.5c2.2 1.6 3.4 3.4 3.4 5.5S8.2 15.9 6 17.5M18 6.5c-2.2 1.6-3.4 3.4-3.4 5.5s1.2 3.9 3.4 5.5"/></svg>'};
const lockDraw=s=>`<div class="klock"><div class="klh"><span class="kli">${KI.lock}</span><div class="klt"><b>Kura onaylandı</b><small>${s.dn>1?s.dn+". denemede kesinleşti · ":""}Yeniden çekmek için önce sıfırla.</small></div></div><button class="btn kreset" data-a="chteam">${KI.reset}<span>Kurayı ve takımı sıfırla</span></button></div>`;

/* ---------- KURULUM SEKMESİ ---------- */
const sel=(at,k,opts,c)=>`<select class="sel" data-${at}="${k}">${opts.map(([v,l])=>`<option value="${v}" ${v==c?"selected":""}>${l}</option>`).join("")}</select>`;
const rrow=(l,h)=>`<div class="rr"><span class="lb">${l}</span>${h}</div>`;
const TPLI=[
  '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M3.8 12h16.4M12 3.5a12 12 0 0 1 0 17M12 3.5a12 12 0 0 0 0 17"/></svg>',
  '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></svg>',
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5v1.5A3 3 0 0 0 8 10.5M16 6h3v1.5a3 3 0 0 1-3 3M12 13v4M8.5 20h7"/></svg>',
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h5v5H4M4 13h5v5H4M9 8.5h4v7H9M13 12h7"/></svg>',
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/><circle cx="7" cy="6" r="1.3" fill="currentColor"/><circle cx="7" cy="12" r="1.3" fill="currentColor"/><circle cx="7" cy="18" r="1.3" fill="currentColor"/></svg>',
  '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 5.2l1.7 3.6 3.9.5-2.9 2.7.7 3.9-3.4-1.9-3.4 1.9.7-3.9-2.9-2.7 3.9-.5z"/></svg>'
];
function setupBlueprint(s){
  const c=s.cfg,mi=matchInfo(c),lg=isLg(c),ucl=isUcl(c);
  const kpi2=ucl?["4 Torba","8 Lig Maçı"]:lg?["Tek Lig","Puan Usulü"]:c.gs?[`${nG(c)}×${c.gs}`,"Grup Yapısı"]:["Eleme","Grup Yok"];
  const kpis=`<div class="pset-kpi">`+
    `<div class="pk2 emr"><b>${c.N}</b><span>Takım</span></div>`+
    `<div class="pk2 sky"><b>${kpi2[0]}</b><span>${kpi2[1]}</span></div>`+
    `<div class="pk2 sky"><b>${mi.tot}</b><span>Toplam Maç</span></div>`+
    `</div>`;
  let specs=[];
  if(ucl){
    specs=[
      ["Lig Aşaması","4 torba · 8 maç (4 ev · 4 deplasman)"],
      ["Yükselme","İlk 8 Son 16 · 9–24 Play-Off"],
      ["Play-Off & Eleme",leg(c.kl)],
      ["Final Maçı",leg(c.fl)]
    ];
  }else if(lg){
    specs=[["Lig Maçları",`${leg(c.gl)} (${mi.pt} maç/takım)`],["Format","Eleme yok · puanla şampiyonluk"]];
  }else{
    if(c.gs){
      specs.push(["Gruptan Çıkan",`${c.q} takım (${adv(c)} takım elemeye)`]);
      specs.push(["Grup Maçları",`${leg(c.gl)} (${mi.pt} maç/takım)`]);
    }
    if(hasKO(c))specs.push(["Eleme Turları",leg(c.kl)]);
    specs.push(["Final Maçı",leg(c.fl)]);
  }
  const specHtml=`<div class="su-specs">${specs.map(([l,v])=>`<div class="su-sp"><span>${l}</span><b>${v}</b></div>`).join("")}</div>`;
  let pathHtml="";
  if(!lg){
    const rdsList=ucl?["Play-Off (9–24)","Son 16","Çeyrek final","Yarı final","Final"]:(()=>{const o=[];for(let t=adv(c);t>=2;t/=2)o.push(RN[t]);return o})();
    pathHtml=`<div class="su-path"><span class="pset-lbl" style="margin:0 0 6px">Eleme Yolu</span><div class="su-chain">${rdsList.map((rn,idx)=>`<span class="su-node${idx===rdsList.length-1?" fin":""}">${idx===rdsList.length-1?uiIco("trophy"):""}${rn}</span>`).join('<span class="su-arr">›</span>')}</div></div>`;
  }
  return kpis+specHtml+pathHtml}
function suTeamGrid(list){
  return `<div class="su-tgrid">${list.map(i=>`<button class="su-trow" data-a="tinfo" data-i="${i}" aria-label="${esc(T[i].n)} kadrosunu incele">${fl(T[i].c)}<span class="n">${nm(i)}</span>${rb(T[i].g)}</button>`).join("")}</div>`}
function lockedView(s){
  const PS=s.P.slice().sort((x,y)=>V(T[y])-V(T[x]));
  const rulesPills=`<div class="dnamets" style="margin:10px 0 0">${ruleLines(s).map(x=>`<span class="dnam"><em>${esc(x)}</em></span>`).join("")}</div>`;
  const mainCard=psetCard("app","emr","Kurulum Tamamlandı",esc(s.name)+" · kurallar kilitlendi","Hazır",
    setupBlueprint(s)+rulesPills+
    `<div class="su-acts" style="margin-top:12px"><button class="btn p pset-pri" data-t="1" style="flex:1.4">Takım Seçimine Geç ›</button><button class="btn pset-sec" data-a="tpl" style="flex:1">${st.tp?"Gizle":"Katılımcılar ("+s.P.length+")"}</button></div>`+
    `<button class="pset-link" data-a="unlock"><span>Kurulumu düzenle / kilidi aç</span><span>›</span></button>`
  );
  const partCard=st.tp?psetCard("shield","sky","Turnuva Katılımcıları","Güce göre sıralı",`${PS.length} takım`,suTeamGrid(PS)):"";
  return mainCard+partCard}
function setupView(s){
  if(s.lk)return lockedView(s);
  const c=s.cfg,r=s.rl,M=elig(r).length,A=avail(s),okp=A>=c.N;
  const cc=nob();T.forEach(t=>{if(rgOk(r,t))cc[t.c]=(cc[t.c]||0)+1});
  const cs=Object.keys(cc).sort((a,b)=>cc[b]-cc[a]||TR_CMP(CN[a][0],CN[b][0]));
  const gsO=gsOpts(c.N),qO=c.gs?qOpts(c.N,c.gs):[];
  const sc=[[0,"Yok"],70,72,74,75,76,77,78,80,82,84,86,88].map(v=>Array.isArray(v)?v:[v,v+"+"]);
  const gmn=[[0,"Yok"]].concat(rg(15).map(i=>[71+i,71+i])),gmx=[[99,"Yok"]].concat(rg(15).map(i=>[85-i,85-i]));
  const capO=[[0,"Sınırsız"]].concat([1,2,3,4,5,6,8,10,12].map(v=>[v,"En fazla "+v]));
  const uclMode=isUcl(c),lgMode=isLg(c),isDefRl=JSON.stringify(r)==JSON.stringify(DEFR);
  const gcO=uclMode?[[1,"UEFA Ülke Koruması (Aynı ülke yok)"],[0,"Sınırsız"]]:c.gs?[[0,"Sınırsız"],[1,"En fazla 1"],[2,"En fazla 2"],[3,"En fazla 3"],[4,"En fazla 4"],[5,"En fazla 5"]]:[[0,"Sınırsız"],[1,"Aynı ülke eşleşmesin"]];
  const modeBar=`<div class="stabs seg2" style="margin:0 0 10px" role="tablist" aria-label="Turnuva modu"><button class="chip on" role="tab" aria-selected="true">Bireysel</button><button class="chip" role="tab" aria-selected="false" data-a="cpopen">👥 Arkadaşla (2P)</button></div>`;
  const hero=modeBar+`<div class="su-hero"><div class="su-htop"><span class="ph-ey"><i class="ph-dot"></i>TURNUVA MİMARI</span><span class="xfpill emr">${esc(s.name)}</span></div><h2>Turnuvanı Tasarla</h2><p>Hazır bir şablon seç veya formatı ve havuz kurallarını dilediğin gibi özelleştir.</p></div>`;

  // 1) Turnuva Formatı Kartı
  const tplGrid=`<div class="su-tpl">${TPL.map((p,i)=>`<button class="su-tcard${p[5]?" ucl":""}${tplOn(c,p)?" on":""}" data-a="tmpl" data-v="${i}"><span class="su-tic">${TPLI[i]}</span><span class="su-tm"><b>${p[0]}</b><small>${p[1]}</small></span></button>`).join("")}</div>`;
  const segBtn=(a,k,v,l,on)=>`<button class="chip ${on?"on":""}" data-a="${a}" data-k="${k}" data-v="${v}">${l}</button>`;
  let dt=`<div class="su-div"></div>`;
  if(uclMode){
    dt+=`<div class="ucl-note"><b>Gerçek UEFA Formatı:</b> 36 takım 4 torbaya ayrılır; her takım 4 ev + 4 deplasman toplam 8 maç oynar. İlk 8 doğrudan Son 16’ya, 9–24. sıralar Play-Off’a çıkar.</div>`;
    dt+=`<div class="su-mgrid">`+
      `<div class="su-mrow"><span>Play-Off & Eleme</span><div class="stabs seg2">${segBtn("cfg","kl",1,"Tek maç",c.kl==1)}${segBtn("cfg","kl",2,"Çift maç",c.kl==2)}</div></div>`+
      `<div class="su-mrow"><span>Final Maçı</span><div class="stabs seg2">${segBtn("cfg","fl",1,"Tek maç",c.fl==1)}${segBtn("cfg","fl",2,"Çift maç",c.fl==2)}</div></div>`+
    `</div>`;
  }else{
    dt+=`<div class="pset-lbl">Aşamalar / Mod</div><div class="stabs seg3" style="margin-bottom:11px">${segBtn("gmode","",1,"Gruplu",!lgMode&&!!c.gs)}${segBtn("gmode","",0,"Direkt Eleme",!lgMode&&!c.gs)}${segBtn("gmode","",2,"Puan Ligi",lgMode)}</div>`;
    if(lgMode){
      dt+=`<div class="pset-lbl">Lig Takım Sayısı <small style="text-transform:none;font-weight:400">(en fazla 24)</small></div><div class="su-nums">${LGN.map(n=>`<button class="su-nbtn${c.N==n?" on":""}" data-a="cfg" data-k="N" data-v="${n}">${n}</button>`).join("")}</div>`;
      dt+=`<div class="su-mgrid"><div class="su-mrow"><span>Lig Maçları</span><div class="stabs seg2">${segBtn("cfg","gl",1,"1 Devre",c.gl==1)}${segBtn("cfg","gl",2,"2 Devre",c.gl==2)}</div></div></div>`;
    }else{
      dt+=`<div class="pset-lbl">Katılacak Takım Sayısı</div><div class="stabs su-s5" style="margin-bottom:11px">${[4,8,16,32,64].map(n=>segBtn("cfg","N",n,n,c.N==n)).join("")}</div>`;
      if(c.gs){
        dt+=`<div class="pset-lbl">Grup Büyüklüğü</div><div class="stabs" style="grid-template-columns:repeat(${gsO.length},1fr);margin-bottom:11px">${gsO.map(n=>segBtn("cfg","gs",n,n+"’lü",c.gs==n)).join("")}</div>`;
        dt+=`<div class="pset-lbl">Gruptan Çıkacak Takım</div><div class="stabs" style="grid-template-columns:repeat(${qO.length},1fr);margin-bottom:11px">${qO.map(n=>segBtn("cfg","q",n,n+" takım",c.q==n)).join("")}</div>`;
      }
      const mrows=[];
      if(c.gs)mrows.push(`<div class="su-mrow"><span>Grup Maçları</span><div class="stabs seg2">${segBtn("cfg","gl",1,"Tek maç",c.gl==1)}${segBtn("cfg","gl",2,"Çift maç",c.gl==2)}</div></div>`);
      if(hasKO(c))mrows.push(`<div class="su-mrow"><span>Eleme Turları</span><div class="stabs seg2">${segBtn("cfg","kl",1,"Tek maç",c.kl==1)}${segBtn("cfg","kl",2,"Çift maç",c.kl==2)}</div></div>`);
      mrows.push(`<div class="su-mrow"><span>Final Maçı</span><div class="stabs seg2">${segBtn("cfg","fl",1,"Tek maç",c.fl==1)}${segBtn("cfg","fl",2,"Çift maç",c.fl==2)}</div></div>`);
      dt+=`<div class="su-mgrid">${mrows.join("")}</div>`;
    }
  }
  const tmMatch=TPL.some(p=>tplOn(c,p)),dflt=tmMatch&&!lgMode&&!uclMode&&c.gl==1&&c.kl==1&&c.fl==1,openDt=!dflt||st.cust||lgMode||uclMode;
  const custToggle=dflt?`<button class="pset-link" data-a="cust"><span>${st.cust?"Ayrıntılı ayarları gizle":"Takım, grup ve maç sayısını özelleştir"}</span><span>${st.cust?"▴":"▾"}</span></button>`:"";
  const cupGrid=cupPresetsHtml(c,r,"cpreset");
  const card1=psetCard("trophy","emr","1 · Turnuva Formatı","Format ve hazır kupa şablonları",`${c.N} takım`,tplGrid+cupGrid+(openDt?dt:"")+custToggle);

  // 2) Gelişmiş Kurallar Katlanır Panel (.pfold)
  const advBody=`<div class="pset-lbl">Takım Bölgesi</div>`+
    `<div class="stabs seg3" style="margin-bottom:11px">${Object.keys(RGN).map(k=>segBtn("rl","rg",k,k=="all"?"Tümü":k=="eu"?"Avrupa":"Avrupa Dışı",r.rg==k)).join("")}</div>`+
    (()=>{const actC=cs.length-r.xc.filter(k=>cs.includes(k)).length;return `<details class="xfold su-ctfold"${r.xc.length?" open":""}><summary><span class="ui-lbl">${uiIco("sliders")}<span>Ülke Filtresi</span></span><span class="xfpill${r.xc.length?" org":""}">${actC}/${cs.length}</span></summary><div class="xfb">`+
      `<div class="su-cthd"><span class="pset-lbl" style="margin:0">Ülkeler <small style="text-transform:none;font-weight:400">(dokunarak çıkar / ekle)</small></span>${r.xc.length?`<button class="sf-clr" data-a="xcall">Hepsini seç</button>`:""}</div>`+
      `<div class="su-cgrid">${cs.map(k=>`<button class="su-cchip${!r.xc.includes(k)?" on":""}" data-a="xc" data-v="${k}">${fl(k)}<span>${CN[k][0]}</span><em>${cc[k]}</em></button>`).join("")}</div>`+
    `</div></details>`})()+
    (()=>{const limCnt=[r.gmin>0,r.gmax<99,r.amin>0,r.mmin>0,r.dmin>0,r.cap>0,r.gcap!==DEFR.gcap].filter(Boolean).length;return `<details class="xfold su-limfold"${limCnt?" open":""}><summary><span class="ui-lbl">${uiIco("sliders")}<span>Güç ve Ülke Sınırları</span></span><span class="xfpill ${limCnt?"sky":"mut"}">${limCnt?limCnt+" sınır aktif":"Varsayılan"}</span></summary><div class="su-fgrid" style="margin-top:10px">`+
      `<div class="su-fld"><label>Genel En Az</label>${sel("rs","gmin",gmn,r.gmin)}</div>`+
      `<div class="su-fld"><label>Genel En Çok</label>${sel("rs","gmax",gmx,r.gmax)}</div>`+
      `<div class="su-fld"><label>Hücum</label>${sel("rs","amin",sc,r.amin)}</div>`+
      `<div class="su-fld"><label>Orta Saha</label>${sel("rs","mmin",sc,r.mmin)}</div>`+
      `<div class="su-fld"><label>Defans</label>${sel("rs","dmin",sc,r.dmin)}</div>`+
      `<div class="su-fld"><label>Ülke Limiti (Turnuva)</label>${sel("rs","cap",capO,r.cap)}</div>`+
      `<div class="su-fld full"><label>${uclMode?"Lig Aşaması Ülke Koruması":c.gs?"Aynı Grupta Aynı Ülkeden":"İlk Turda Aynı Ülke"}</label>${sel("rs","gcap",gcO,r.gcap)}</div>`+
    `</div></details>`})()+
    `<div class="su-mgrid" style="margin-top:11px">`+
      `<div class="su-mrow"><span>Katılımcı Seçimi</span><div class="stabs seg2">${segBtn("rl","pick","top","En Güçlü",r.pick=="top")}${segBtn("rl","pick","rnd","Rastgele",r.pick=="rnd")}</div></div>`+
      `<div class="su-mrow"><span>Kura Yöntemi</span><div class="stabs seg2">${segBtn("rl","dm","pot","Torbalı",r.dm=="pot")}${segBtn("rl","dm","rnd","Rastgele",r.dm=="rnd")}</div></div>`+
    `</div>`;
  const card2=`<div class="pfold ${isDefRl?"mut":"sky"}${st.adv?" open":""}"><button class="acbtn${st.adv?" open":""}" data-a="adv" aria-expanded="${!!st.adv}"><span class="aci">${UICO.sliders}</span><span class="act"><b>Gelişmiş Kurallar</b><small>${isDefRl?"Varsayılan havuz ve torbalı kura":"Özel güç, bölge veya ülke kuralları aktif"}</small></span><span class="acr"><span class="xfpill ${isDefRl?"mut":"sky"}">${isDefRl?"Varsayılan":"Özel"}</span><span class="acc" aria-hidden="true">${UICO.chev}</span></span></button>${st.adv?`<div class="acbody">${advBody}</div>`:""}</div>`;

  // 3) Özet & Takım Havuzu Onay Kartı
  const poolPct=Math.min(100,Math.round((A/Math.max(1,c.N))*100));
  const poolBox=`<div class="su-pool ${okp?"ok":"bad"}">`+
    `<div class="su-ph"><span>Takım Havuzu Durumu</span><b>${A} / ${c.N} ${okp?"✓":"✗"}</b></div>`+
    `<div class="su-pbar"><i style="width:${poolPct}%"></i></div>`+
    `<div class="su-ptx">${M} takım kurallara uyuyor${A<M?` · ülke sınırından sonra <b>${A}</b> takım`:""}${okp?" turnuvaya katılabilir.":" — yeterli takım yok, kuralları gevşet veya takım sayısını azalt."}</div>`+
  `</div>`;
  const rlPills=`<div class="dnamets" style="margin:10px 0 0">${ruleLines(s).map(x=>`<span class="dnam"><em>${esc(x)}</em></span>`).join("")}</div>`;
  const elList=st.te?`<div class="su-elw"><div class="pset-lbl" style="margin:12px 0 7px">Kurallara Uyan Takımlar (${M})</div>${suTeamGrid(elig(r).sort((a,b)=>V(T[b])-V(T[a])))}</div>`:"";
  const card3=psetCard("shield",okp?"emr":"org","2 · Kurulum Özeti","Onay öncesi son kontrol",okp?"Hazır":"Yetersiz",
    setupBlueprint(s)+rlPills+poolBox+
    `<div class="su-acts"><button class="btn p pset-pri su-go" data-a="lock" ${okp?"":"disabled"}>✓ Kurulumu Onayla</button><button class="btn pset-sec" data-a="tel">${st.te?"Takımları Gizle":`Uygun Takımlar (${M})`}</button></div>`+
    elList
  );

  return hero+card1+card2+card3}
/* ---------- DİĞER SEKMELER ---------- */
function qualSummary(s){
  if(!s.cfg.gs||isLg(s.cfg)||isUcl(s.cfg)||!s.G)return "";
  const ko=ensureSim(s).ko,hasKo=Object.keys(ko).some(rd=>Array.isArray(ko[rd])&&ko[rd].length);
  if(hasKo&&s.G.length<8)return "";
  const gqs=s.gqs||{},qMax=s.cfg.q||2,totNeed=s.G.length*qMax;
  const allQ=[];s.G.forEach((g,gi)=>{((gqs[gi])||[]).forEach((ti,idx)=>allQ.push({ti,gi,rk:idx+1}))});
  if(!allQ.length)return "";
  return `<div class="card pglass" style="margin:0 0 10px"><h3>Gruptan çıkanlar <small>${allQ.length}/${totNeed} takım</small></h3><div class="pg">${allQ.map(o=>`<button class="row tb${o.ti===s.my?" kme":""}" data-a="tinfo" data-i="${o.ti}" aria-label="${esc(T[o.ti].n)} kadrosunu incele"><span class="qbdg">${GL(o.gi)}${o.rk}</span>${badge(o.ti,18)}<span class="n">${nm(o.ti)}</span>${rb(T[o.ti].g)}</button>`).join("")}</div></div>`}
function simBarHtml(s){
  if(!s.G)return "";
  const sim=ensureSim(s),lg=isLg(s.cfg),ucl=isUcl(s.cfg),hasGrp=!!s.cfg.gs||lg||ucl;
  const totW=totWeeks(s.cfg);
  const myGm=(s.mt||[]).filter(m=>m.rd==="Grup").length;
  const nextW=sim.w+1,myReady=ucl?uclHasPlayedWeek(s,nextW):(myGm>=nextW),canSim=hasGrp&&sim.w<totW&&(myReady||!!s.res),allGrpDone=!hasGrp||sim.w>=totW;
  const modeDesc=(SIM_MODES.find(x=>x[0]===sim.m)||SIM_MODES[0])[2];
  const out=getTourneyOutcome(s);
  let btnHtml="";
  if(out&&out.done){
    btnHtml=s.res
      ? `<span class="gd ui-lbl" style="font-size:13px;flex:1">${uiIco("trophy")}<span>Turnuva Tamamlandı · Şampiyon: <b>${esc(T[out.ch].n)}</b></span></span>`
      : `<button class="btn p cta ui-btn" data-a="fintrn" style="flex:1">${uiIco("trophy")}<span>Turnuvayı Sonlandır (Şampiyon: ${esc(T[out.ch].n)})</span></button>`;
  }else if(!allGrpDone){
    if(canSim)btnHtml=`<button class="btn p pset-pri" data-a="simw" style="flex:1">${UICO.bolt}<span>${nextW}. Hafta Maçlarını Simüle Et</span></button>`;
    else btnHtml=`<button class="btn p qgo ui-btn" data-a="qs" style="flex:1">${uiIco("ball")}<span>${nextW}. Hafta Maçını Gir (${myGm}/${nextW})</span></button>`;
  }else if(!hasGrp){
    btnHtml=`<span class="gd" style="font-size:13px;flex:1">✓ Direkt eleme eşleşmeleri hazır · Fikstür’den maçları gir</span>`;
  }else{
    btnHtml=`<span class="gd" style="font-size:13px;flex:1">✓ ${ucl?"Lig Aşaması (8/8)":(lg?"Lig":"Grup")+" haftaları ("+totW+"/"+totW+")"} tamamlandı · ${ucl?"Play-Off & Son 16 hazır":"Eleme ağacı hazır"}</span>`;
  }
  const needMe=!(out&&out.done)&&!allGrpDone&&!canSim;
  return `<div class="card pglass pset ${needMe?"sky":"emr"} simbar${needMe?" needme":""}" style="margin:0 0 10px">`+
    `<div class="pset-h"><span class="aci">${UICO.bolt}</span><div class="pset-t"><b>Turnuva Simülasyon Merkezi</b><small>${esc(modeDesc)}</small></div>${hasGrp?`<span class="xfpill ${needMe?"sky":"emr"}">${sim.w}/${totW} Hafta</span>`:""}</div>`+
    `<div class="stabs seg3" style="margin:0 0 10px" role="radiogroup" aria-label="Simülasyon modu">${SIM_MODES.map(([k,l])=>`<button class="chip ${sim.m===k?"on":""}" data-a="simm" data-v="${k}">${l}</button>`).join("")}</div>`+
    `<div class="bar" style="margin:0;align-items:center">${btnHtml}${hasGrp&&sim.w>0&&(!out||!s.res)?`<button class="btn pset-sec" data-a="simu" title="Son haftayı geri al">↩ Geri Al</button>`:""}</div>`+
  `</div>`;
}
const koLink=s=>{
  if(isLg(s.cfg)||!s.G)return "";
  if(!s.cfg.gs)initKoBracket(s,false);
  const ko=ensureSim(s).ko;if(!Object.keys(ko).some(rd=>Array.isArray(ko[rd])&&ko[rd].length))return "";
  return `<div class="bar" style="margin-bottom:10px"><button class="btn p qgo ui-btn" data-t="8" style="flex:1">${uiIco("trophy")}<span>Eleme Ağacı ve Maç Girişi › Fikstür</span></button></div>`};
function weekBulletinCard(s){
  if(typeof weekBulletinData!=="function")return "";
  const b=weekBulletinData(s);if(!b)return "";
  const key=s.id+"_"+b.w;
  if(st.bulHide&&st.bulHide[key])return "";
  const items=[];
  const mScore=m=>`<span class="wb-m"><button class="wb-tm" data-a="tinfo" data-i="${m.t1}">${m.t1===s.my?"★ ":""}${esc(T[m.t1].n)}</button><b>${m.g1}–${m.g2}</b><button class="wb-tm" data-a="tinfo" data-i="${m.t2}">${m.t2===s.my?"★ ":""}${esc(T[m.t2].n)}</button></span>`;
  if(!b.lg&&b.groupMatches.length){
    items.push(`<div class="wb-row"><span class="wb-tag">${esc(gname(s,b.myGi))}</span><div class="wb-val">${b.groupMatches.slice(0,2).map(mScore).join("")}</div></div>`);
  }else if(b.lg&&b.topClash.length){
    items.push(`<div class="wb-row"><span class="wb-tag">Öne Çıkan</span><div class="wb-val">${b.topClash.slice(0,1).map(mScore).join("")}</div></div>`);
  }
  if(b.upset){
    const u=b.upset,m=u.m;
    items.push(`<div class="wb-row up"><span class="wb-tag up">Sürpriz</span><div class="wb-val">${mScore(m)}<small>+${u.gap} GEN farkı</small></div></div>`);
  }
  if(b.hatTrick){
    const ht=b.hatTrick;
    items.push(`<div class="wb-row ht"><span class="wb-tag ht">Hat-Trick</span><div class="wb-val"><button class="wb-tm" data-a="tpinfo" data-n="${esc(ht.n)}" data-i="${ht.ti}" data-s="${s.id}"><b>${esc(ht.n)}</b> (${esc(T[ht.ti].n)})</button><small>${ht.g} gol</small></div></div>`);
  }else if(b.hiMatch&&b.hiMatch.tot>=4){
    items.push(`<div class="wb-row"><span class="wb-tag">En Gollü</span><div class="wb-val">${mScore(b.hiMatch)}<small>${b.hiMatch.tot} gol</small></div></div>`);
  }
  if(!items.length)return "";
  return `<div class="card pglass wbul" role="region" aria-label="${b.w}. Hafta Bülteni">`+
    `<div class="wb-hd"><span class="wb-ic">${UICO.spark}</span><b>${b.w}. Hafta Bülteni</b><span class="xfpill">${b.cnt} maç</span><button class="wb-x" data-a="bulx" data-v="${esc(key)}" aria-label="Bülteni kapat">✕</button></div>`+
    `<div class="wb-list">${items.join("")}</div>`+
  `</div>`;
}
const groupsView=s=>{
  if(!s.lk)return `<div class="big">Önce turnuvayı kur.<br><button class="btn p" data-t="0" style="margin-top:10px">Kuruluma git</button></div>`;
  if(!s.G)return `<div class="big">${isLg(s.cfg)?"Lig tablosu":"Gruplar"} henüz belirlenmedi.<br><button class="btn p" data-t="${s.my==null?1:2}" style="margin-top:10px">${s.my==null?"Takım seç":"Kuraya git"}</button></div>`;
  const lg=isLg(s.cfg),ucl=isUcl(s.cfg),hasTbl=(s.sim&&s.sim.w>0)||(s.mt||[]).some(m=>m.rd==="Grup");
  const shareBar=`<div class="bar grp-share"><button class="btn pset-sec ui-btn" data-a="kurag" style="width:100%"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg><span>${hasTbl?(ucl?"ŞL Puan Durumunu Paylaş (PNG)":lg?"Lig Puan Durumunu Paylaş (PNG)":"Puan Durumunu Paylaş (PNG)"):(ucl?"ŞL Kurasını ve 8 Rakibini Paylaş":lg?"Lig Tablosunu Paylaş (PNG)":"Kurayı Paylaş (PNG)")}</span></button></div>`;
  const ruleNote=`<div class="note grp-rules">${fmt(s.cfg)}${hasTbl?(ucl?" · Eşitlikte: Averaj (AV), Atılan Gol (AG), Galibiyet (G) ve takım gücü.":" · Puan eşitliğinde sırasıyla genel averaj (AV), atılan gol (AG) ve takım gücü baz alınır."):""}</div>`;
  const tables=`<div class="grid${hasTbl||ucl?" tblgrid":""}">${s.G.map((g,i)=>[g,i]).sort((a,b)=>b[0].includes(s.my)-a[0].includes(s.my)).map(([g,i])=>grpCard(g,i)).join("")}</div>`;
  return `<div class="grp-wrap">`+simBarHtml(s)+mcLiveBar(s)+weekBulletinCard(s)+koLink(s)+tables+shareBar+qualSummary(s)+ruleNote+`</div>`};

function stage(s,k,N,Gn,pot,last){
  const mine=last[0]===s.my,t=T[last[0]];
  const cf=mine?`<div class="cf">${rg(28).map(()=>`<i style="left:${Math.random()*100|0}%;background:hsl(${Math.random()*360|0} 80% 55%);animation-delay:${(Math.random()*.5).toFixed(2)}s"></i>`).join("")}</div>`:"";
  return `${cf}<div class="lb">${k}/${N} · ${pot?"Torba":"Tur"} ${Math.floor((k-1)/Gn)+1}</div><div class="rv"><span class="ball">${badge(last[0],24)}</span><span class="rn"><b>${esc(t.n)}</b><span>${fl(t.c)} → ${gname(s,last[1])}</span>${mine?`<b class="gd">★ Senin takımın!</b>`:""}</span></div>`}
function uclDrawView(s){
  const d=st.dr&&st.dr.ucl?st.dr:null,k=st.k||0,locked=!!(s.G&&!d);
  const pots=locked?((s.ucl&&s.ucl.pots)||[s.G[0].slice(0,9),s.G[0].slice(9,18),s.G[0].slice(18,27),s.G[0].slice(27,36)]):d?d.pots:(()=>{const src=s.rl.dm!=="rnd"?s.P.slice().sort((a,b)=>V(T[b])-V(T[a])):s.P.slice();return[src.slice(0,9),src.slice(9,18),src.slice(18,27),src.slice(27,36)]})();
  const drawn=locked?uclMySchedule(s).map(x=>[x.opp,x.pot,x.home?1:0,x.w]):(d?d.seq.slice(0,k):[]);
  const oppMap=new Map(drawn.map(q=>[q[0],q]));
  const last=d&&k>0?d.seq[k-1]:null,done=d&&k>=d.seq.length;
  let stageHtml="";
  if(d){
    const stgBody=last
      ? `<div class="lb">${k}/8 · Torba ${last[1]+1} · ${last[3]}. Hafta</div><div class="rv"><span class="ball">${badge(last[0],24)}</span><span class="rn"><b>${esc(T[last[0]].n)}</b><span>${fl(T[last[0]].c)} · <b class="${last[2]?"gd":"sky-t"}">${last[2]?"İç Saha (EV)":"Deplasman (DEP)"}</b></span></span></div>`
      : `<div>Şampiyonlar Ligi kurası hazır. 4 torbadan 8 rakibini tek tek çek!</div>`;
    stageHtml=`<div class="dock"><div class="big ${last?"":"pop"}">${stgBody}</div><div class="bar dr-acts">${done?`<button class="btn p pset-pri" data-a="use" style="flex:1">Bu kurayı kullan</button>`:`<button class="btn p pset-pri" data-a="next" style="flex:1">Sıradaki rakibi çek (${k}/8)</button><button class="btn pset-sec" data-a="all" style="flex:1">8 Rakibi Göster</button>`}</div></div>`;
  }else if(!locked){
    stageHtml=`<div class="kinfo"><div class="kih"><span class="kii">${KI.pot}</span><div class="kit"><b>UEFA Şampiyonlar Ligi Kurası</b><small>36 takım 9’arlı 4 torbaya ayrılır. Her torbadan 1 ev, 1 deplasman toplam 8 rakip çekilir.</small></div></div><div class="kchips"><span class="kchip"><b>36</b> takım</span><span class="kchip"><b>4</b> torba</span><span class="kchip"><b>8</b> hafta</span>${s.rl.gcap?`<span class="kchip kchip-w">Aynı ülke eşleşmez</span>`:""}</div></div>`;
  }
  let mySchedHtml="";
  if(drawn.length){
    const byWk=drawn.slice().sort((a,b)=>a[3]-b[3]);
    mySchedHtml=psetCard("cal","sky",`${esc(T[s.my].n)} · 8 Maçlık Fikstür`,"4 İç Saha · 4 Deplasman",`${drawn.length}/8 rakip`,
      `<div class="ucl-fx">${byWk.map(([ti,pt,hm,wk])=>`<button class="ucl-fxr" data-a="tinfo" data-i="${ti}"><span class="ucl-wk">H${wk}</span>${badge(ti,22)}<span class="n">${esc(T[ti].n)}</span><span class="ucl-pt">T${pt+1}</span><span class="ucl-ha ${hm?"h":"a"}">${hm?"EV":"DEP"}</span>${rb(RT(s,ti).g)}</button>`).join("")}</div>`
    );
  }
  const potCards=`<div class="grid">${pots.map((pt,pi)=>{
    const hasMe=pt.includes(s.my);
    const rows=pt.map(ti=>{
      const t=RT(s,ti),isMe=ti===s.my,op=oppMap.get(ti);
      return `<button class="row tb ucl-pr${isMe?" kme":""}${op?" qrow":""}" data-a="tinfo" data-i="${ti}">${badge(ti,22)}<span class="n">${isMe?"★ ":""}${esc(t.n)}</span>${op?`<span class="ucl-ha ${op[2]?"h":"a"}">${op[2]?"EV":"DEP"} · H${op[3]}</span>`:""}${rb(t.g)}</button>`;
    }).join("");
    return `<div class="card kgc${hasMe?" mine":""}"><div class="kgh"><span class="kgl">${pi+1}</span><div class="kgt"><b>Torba ${pi+1}</b><small>9 takım · Ort ${fx(pt.reduce((a,i)=>a+RT(s,i).g,0)/pt.length)}</small></div></div>${rows}</div>`;
  }).join("")}</div>`;
  return (locked?lockDraw(s):`<div class="bar dr-acts"><button class="btn p pset-pri" data-a="new" style="flex:1">Yeni kura hazırla</button><button class="btn pset-sec" data-a="bal" style="flex:1">Hızlı kura kur</button></div>`)+(s.dn&&!locked?`<div class="note" style="margin:0 0 8px">Bu sezon hazırlanan kura sayısı: <b>${s.dn}</b></div>`:"")+stageHtml+mySchedHtml+potCards;
}
function drawView(s){
  if(!s.lk)return `<div class="big">Kura için önce turnuvayı kur.<br><button class="btn p" data-t="0" style="margin-top:10px">Kuruluma git</button></div>`;
  if(s.my==null)return `<div class="big">Kurayı çekmeden önce takımını seçmelisin.<br><button class="btn p" data-t="1" style="margin-top:10px">Takım seç</button></div>`;
  if(isUcl(s.cfg))return uclDrawView(s);
  if(isLg(s.cfg)){
    if(s.G)return lockDraw(s)+`<div class="grid tblgrid">${grpCard(s.G[0],0)}</div>`;
    const ps=s.P.slice().sort((a,b)=>V(RT(s,b))-V(RT(s,a)));
    return `<div class="kinfo"><div class="kih"><span class="kii">${KI.pot}</span><div class="kit"><b>${s.cfg.N} Takımlı Puan Ligi</b><small>Tek tablo formatında tüm katılımcılar ${s.cfg.gl==2?"çift devre":"tek devre"} (${totWeeks(s.cfg)} hafta) lig usulü karşılaşır.</small></div></div><div class="kchips"><span class="kchip"><b>${s.cfg.N}</b> takım</span><span class="kchip"><b>${totWeeks(s.cfg)}</b> hafta</span></div></div>`+
      `<div class="bar dr-acts"><button class="btn p pset-pri" data-a="bal" style="flex:1">${UICO.spark}<span>Lig Fikstürünü ve Tablosunu Oluştur</span></button></div>`+
      psetCard("shield","sky","Lig Katılımcıları","Güce göre sıralı",`${ps.length} kulüp`,suTeamGrid(ps));
  }
  const c=s.cfg,Gn=nG(c),N=s.P.length,d=st.dr,k=st.k,G=s.G&&!d?s.G.map(g=>g.slice()):rg(Gn).map(()=>[]);
  if(d)d.seq.slice(0,k).forEach(([t,g])=>G[g].push(t));
  const last=d&&k>0?d.seq[k-1]:null,done=d&&k>=d.seq.length,pot=s.rl.dm!="rnd";
  const allEmpty=G.every(g=>!g.length);
  return (s.G&&!d?lockDraw(s):`<div class="bar dr-acts"><button class="btn p pset-pri" data-a="new" style="flex:1">Yeni kura hazırla</button><button class="btn pset-sec" data-a="bal" style="flex:1">En dengeli kurayı kur</button></div>`)+(s.dn&&!(s.G&&!d)?`<div class="note" style="margin:0 0 8px">Bu sezon hazırlanan kura sayısı: <b>${s.dn}</b></div>`:"")+
  (d?`<div class="dock"><div class="big ${last?"":"pop"}">${last?stage(s,k,N,Gn,pot,last):`<div>Kura hazır. Takımları tek tek çek.</div>`}</div><div class="bar dr-acts">${done?`<button class="btn p pset-pri" data-a="use" style="flex:1">Bu kurayı kullan</button>`:`<button class="btn p pset-pri" data-a="next" style="flex:1">Sıradaki takımı çek</button><button class="btn pset-sec" data-a="all" style="flex:1">Hepsini göster</button>`}</div></div>`:kInfo(s,c,Gn,N,pot))+
  `<div class="grid${allEmpty?" dr-empty":""}">${G.map((g,i)=>grpCard(g,i)).join("")}</div>`}
function kInfo(s,c,Gn,N,pot){
  const gp=s.rl.gcap,un=c.gs?"grup":"eşleşme",lg=isLg(c);
  const chips=[`<span class="kchip"><b>${N}</b> takım</span>`];
  if(!lg)chips.push(`<span class="kchip"><b>${Gn}</b> ${un}</span>`);
  if(pot)chips.push(`<span class="kchip"><b>${gsz(c)}</b> torba</span>`);
  if(gp)chips.push(`<span class="kchip kchip-w">${c.gs?`Aynı ülkeden en fazla <b>${gp}</b>`:"Aynı ülke eşleşmez"}</span>`);
  const ds=pot?`Takımlar güce göre ${gsz(c)} torbaya ayrılır; her ${c.gs?"gruba":"eşleşmeye"} her torbadan bir takım düşer.`:"Takımlar tamamen rastgele dağıtılır.";
  return `<div class="kinfo"><div class="kih"><span class="kii">${KI.pot}</span><div class="kit"><b>${pot?"Torbalı kura":"Rastgele kura"}</b><small>${ds}</small></div></div><div class="kchips">${chips.join("")}</div></div>`}

function tcard(s){
  const t=RT(s,s.my),gi=s.G?s.G.findIndex(g=>g.includes(s.my)):-1,tr=t.g>=85?1:t.g>=80?2:t.g>=75?3:0;
  const st3=[["HÜC",t.a],["ORT",t.o],["DEF",t.d]].map(([l,v])=>`<div><b>${v}</b><span>${l}</span></div>`).join("");
  return `<div class="tcw"><div class="tc t${tr}"><div class="tcin"><i class="foil"></i><i class="gl"></i><div class="tt"><div class="ovr"><b data-cu>${t.g}</b><span>GENEL</span>${fl(t.c)}</div>${badge(s.my,92)}</div><div class="tcn">★ ${esc(t.n)}</div><div class="tcc">${CN[t.c][0]}</div><div class="st3">${st3}</div>${difHtml(s)}</div></div></div><div class="tcap">${gi>=0?gname(s,gi)+" · "+gInfo(s):"Kura bekleniyor"}</div>`}
function grpPts(s){const g=(s.mt||[]).filter(m=>m.rd=="Grup");return g.length?g.reduce((a,m)=>a+(m.gf>m.ga?3:m.gf==m.ga?1:0),0):""}
const TEAM_COOLDOWN=9;
function recentCooldownList(s){
  const idx=store.seasons.findIndex(x=>x.id==s.id);
  const before=idx>=0?store.seasons.slice(0,idx):store.seasons.filter(x=>x.id!=s.id);
  const out=[],seen=new Set();
  for(let k=before.length-1;k>=0&&out.length<TEAM_COOLDOWN;k--){
    const ti=before[k]&&before[k].my;
    if(ti!=null&&T[ti]&&!seen.has(ti)){seen.add(ti);out.push(ti)}
  }
  return out;
}
function applyTeamCooldown(base,cdList,curTi){
  const list=Array.isArray(cdList)?cdList:[];
  for(let k=list.length;k>=0;k--){
    const ban=new Set(list.slice(0,k));
    const c=base.filter(i=>!ban.has(i)&&i!==curTi);
    if(c.length)return c;
  }
  for(let k=list.length;k>=0;k--){
    const ban=new Set(list.slice(0,k));
    const c=base.filter(i=>!ban.has(i));
    if(c.length)return c;
  }
  return base;
}
function teamView(s){
  if(!s.lk)return `<div class="big">Önce turnuvayı kur: kuralları ve formatı seç.<br><button class="btn p" data-t="0" style="margin-top:10px">Kuruluma git</button></div>`;
  const PS=s.P.slice().sort((x,y)=>V(T[y])-V(T[x])),dv=store.diff||0,dk=dcut(s,dv),cdList=recentCooldownList(s),pSet=new Set(s.P),cdNames=cdList.filter(i=>pSet.has(i)&&T[i]).map(i=>T[i].n);
  let h="";
  if(s.my!=null){
    const sqLen=squadOf(s.my).length;
    h+=tcard(s)+(!s.G?`<button class="btn p pset-pri tm-go" data-t="2">${UICO.spark}<span>${isLg(s.cfg)?"Lig Tablosunu Oluştur ›":"Kuraya Geç ›"}</span></button>`:"")+`<button class="tm-sqbtn" data-a="tinfo" data-i="${s.my}" aria-label="${esc(T[s.my].n)} kadrosunu incele"><span class="aci">${UICO.shield}</span><span class="tm-sqt"><b>Takımı İncele · Kadro</b><small>${sqLen?sqLen+" oyuncu · İlk 11 ve yedekler":"Kulüp detayları"}</small></span><span class="tm-sqc" aria-hidden="true">›</span></button>`+squadXrayCard(s);
  }else{
    h+=`<div class="su-hero"><div class="su-htop"><span class="ph-ey"><i class="ph-dot"></i>ADIM 2 · TAKIM SEÇİMİ</span><span class="xfpill emr">${s.P.length} kulüp</span></div><h2>Kulübünü Belirle</h2><p>${esc(fmt(s.cfg))}</p></div>`;
  }
  const lk6=tmLock(s),pend=!lk6&&!!st.dr&&s.my!=null;
  if(lk6||pend){
    h+=lockNote(s,lk6);
  }else{
    const pickBody=`<div class="su-fld" style="margin-bottom:10px"><label for="df">Rastgele Seçim Zorluğu</label><select id="df" class="sel">${DIFF.map((d,i)=>{const kc=dcut(s,i);return `<option value="${i}" ${dv==i?"selected":""}>${d[0]}${kc?` (ilk ${kc} hariç)`:""}</option>`}).join("")}</select></div>`+
      `<div class="tm-opts">`+
        `<button class="su-tcard${st.mode=="rnd"?" on":""}" data-a="pick"><span class="su-tic">${UICO.spark}</span><span class="su-tm"><b>Benim İçin Takım Seç</b><small>${(DIFF[dv]||DIFF[0])[0]} · son 9 takım tekrarsız</small></span></button>`+
        `<button class="su-tcard${st.mode=="man"?" on":""}" data-a="mman"><span class="su-tic">${UICO.sliders}</span><span class="su-tm"><b>Takımımı Kendim Seçeyim</b><small>${s.P.length} katılımcı arasından seç</small></span></button>`+
      `</div>`+
      (st.mode=="man"?`<div class="su-fld" style="margin-top:10px"><label for="mt">Katılımcı Kulüp</label><select id="mt" class="sel"><option value="">Takım seç…</option>${PS.map(i=>`<option value="${i}" ${s.my===i?"selected":""}>${T[i].n} (${T[i].c} · ${T[i].g})</option>`).join("")}</select></div>`:"")+
      `<div class="note" style="margin:10px 0 0">${dk?`Rastgele seçimde en güçlü ${dk} takım hariç tutulur.`:`${s.P.length} katılımcının tamamı arasından çekilir.`}${cdNames.length?` <b>Bu havuzdan hariç (son 9 kuralı):</b> ${esc(cdNames.join(", "))}.`:""}</div>`;
    h+=psetCard("shield","emr","Kulüp Seçimi","Kuradan önce takımını belirle",`${s.P.length} aday`,pickBody);
  }
  if(!(s.G||s.res||(s.mt||[]).length))return h;
  if(s.my==null){
    return h+`<div id="fincard">${psetCard("trophy","sky","Sezonu Bitir",esc(s.name),null,`<div class="note" style="margin:0">Önce bir takım seç.</div>`)}</div>`;
  }
  const ro=resRanks(s.cfg),lg=isLg(s.cfg);if(s.res&&!ro.includes(s.res.st)){ro.push(s.res.st);ro.sort((a,b)=>a-b)}
  const c=s.res?s.res.st:(lg?7:ro[0]),isChamp=s.res&&s.res.st==7,hasPtsAuto=!(s.res&&s.res.pts!=null)&&grpPts(s)!=="";
  const savedBanner=s.res?`<div class="fin-ban${isChamp?" gold":""}"><span class="fin-bic">${UICO.trophy}</span><div class="fin-bm"><b>${esc(rlb(s.res,s.cfg,s.grk))}</b><small>Kaydedildi · ${esc(s.res.date||"")}</small></div></div>`:"";
  if(s.res&&!st.fined){
    const noteBox=s.res.note?`<div class="sc-note" style="margin:0 0 12px">${esc(s.res.note)}</div>`:"";
    const sumBody=savedBanner+noteBox+
      `<div class="fin-acts saved">`+
        `<button class="btn p pset-pri fin-save" data-a="karne">${UICO.trophy}<span>Karneyi Paylaş</span></button>`+
        `<button class="btn pset-sec" data-a="fined">${SBI.edit}<span>Düzenle</span></button>`+
        `<button class="mb sc-ic dl fin-del" data-a="unfin" aria-label="Sonucu sil" title="Sonucu sil">${SBI.del}</button>`+
      `</div>`;
    return h+`<div id="fincard" class="fin-wrap">${psetCard("trophy",isChamp?"gold":"emr","Sezon Sonucu","Kariyer kaydı tamamlandı",esc(s.name),sumBody)}</div>`;
  }
  const rkSel=!lg&&(s.cfg.gs||isUcl(s.cfg))?`<div class="su-fld"><label for="fgrk">${isUcl(s.cfg)?"Lig Aşaması Sıran":"Gruptaki Sıran"}</label><select id="fgrk" class="sel">${rg(s.cfg.gs||4).map(i=>{const rk=(s.res&&s.res.grk)||s.grk||Math.min(s.cfg.gs||4,(s.cfg.q||2)+1);return `<option value="${i+1}" ${rk===i+1?"selected":""}>${i+1}. sıra</option>`}).join("")}</select></div>`:"";
  const ptsFld=`<div class="su-fld${!rkSel?" full":""}"><label for="pts">${lg?"Lig Puanı":"Grup Puanı"}</label><input id="pts" class="sel fin-inp" inputmode="numeric" maxlength="3" placeholder="${lg?"Toplam puan":"Grup puanı"}" value="${s.res&&s.res.pts!=null?s.res.pts:grpPts(s)}"></div>`;
  const finBody=savedBanner+
    `<div class="su-fld" style="margin-bottom:10px"><label for="stg">${lg?"Ligi Hangi Sırada Tamamladın?":"Turnuva Senin İçin Nerede Bitti?"}</label><select id="stg" class="sel">${ro.map(i=>`<option value="${i}" ${c==i?"selected":""}>${stTxt(s.cfg,i)}</option>`).join("")}</select></div>`+
    `<div id="ptw" style="display:${c==0||lg?"block":"none"}"><div class="su-fgrid" style="margin-bottom:${hasPtsAuto?"6px":"10px"}">${rkSel}${ptsFld}</div>${hasPtsAuto?`<div class="fin-hint">✓ ${lg?"Ligdeki":"Gruptaki"} puanın maç kayıtlarından otomatik hesaplandı, dilersen değiştirebilirsin.</div>`:""}</div>`+
    `<div class="su-fld" style="margin-bottom:12px"><label for="note">Sezon Notu <small style="font-weight:400">(isteğe bağlı)</small></label><input id="note" class="sel fin-inp" maxlength="200" placeholder="Örn: Penaltılarla elendik, harika sezondu…" value="${s.res?esc(s.res.note||""):""}"></div>`+
    `<div class="fin-acts${s.res?" saved":""}">`+
      `<button class="btn p pset-pri fin-save" data-a="fin">✓ ${s.res?"Sonucu Güncelle":"Sezonu Kaydet"}</button>`+
      (s.res?`<button class="btn pset-sec" data-a="fined">Vazgeç</button><button class="mb sc-ic dl fin-del" data-a="unfin" aria-label="Sonucu sil" title="Sonucu sil">${SBI.del}</button>`:"")+
    `</div>`;
  return h+`<div id="fincard" class="fin-wrap">${psetCard("trophy",isChamp?"gold":"emr","Sezonu Bitir","Sonucu ve kariyer kaydını onayla",esc(s.name),finBody)}</div>`}

const rds=c=>{if(isUcl(c))return["Grup","Play-Off","Son 16","Çeyrek final","Yarı final","Final"];const o=c.gs?["Grup"]:[];for(let t=adv(c);t>=2;t/=2)o.push(RN[t]);return o};
function getOrAddPl(s,n){
  if(isKK(n))return null;
  const k=nz(n);if(!k)return null;
  let p=s.pl.find(x=>nz(x.n)==k);
  if(!p){const f=sqFindAny(n);p={n:f?f.p.n:String(n).trim(),g:0,a:0,m:0,mom:0,k:0,b:Object.assign(nob(),{g:0,a:0,m:0,mom:0,k:0})};s.pl.push(p)}
  return p}
function mApply(s){reTs(s);rePl(s)}
function glsFromLegacy(m,gf){
  const out=[];
  if(Array.isArray(m&&m.gls)&&m.gls.length){
    m.gls.forEach(g=>{const sc=g&&g.sc?String(g.sc):"",as=g&&g.as?String(g.as):"";out.push({sc,as,na:!!(sc&&!isKK(sc)&&!as)})});
  }else if(m){
    const scList=[],asList=[];
    Object.entries(m.sc||{}).forEach(([n,c])=>{for(let i=0;i<(+c||0);i++)scList.push(n)});
    Object.entries(m.as||{}).forEach(([n,c])=>{for(let i=0;i<(+c||0);i++)asList.push(n)});
    for(let i=0;i<scList.length;i++){
      const sc=scList[i];
      let as="";
      if(!isKK(sc)&&asList.length){
        const idx=asList.findIndex(a=>nz(a)!==nz(sc));
        as=idx>=0?asList.splice(idx,1)[0]:asList.shift();
      }
      out.push({sc,as,na:!isKK(sc)&&!as});
    }
  }
  const n=gf!=null?gf:(m?+m.gf||0:0);
  while(out.length<n)out.push({sc:"",as:"",na:false});
  return out.slice(0,n);
}
function syncGlsToMaps(){
  const sc=nob(),as=nob();
  (st.mgls||[]).forEach(g=>{
    if(g&&g.sc){
      sc[g.sc]=(sc[g.sc]||0)+1;
      if(!isKK(g.sc)&&g.as)as[g.as]=(as[g.as]||0)+1;
    }
  });
  st.msc=sc;st.mas=as;
}
function ensureMgls(gf){
  st.mgls=Array.isArray(st.mgls)?st.mgls:[];
  while(st.mgls.length<gf)st.mgls.push({sc:"",as:"",na:false});
  if(st.mgls.length>gf)st.mgls.length=gf;
  syncGlsToMaps();
}
const lgs=(c,rd)=>rd=="Grup"?c.gl:(rd==RN[2]?c.fl:c.kl);
function grpRivals(s,gi){
  if(isUcl(s.cfg)&&typeof uclMySchedule==="function")return uclMySchedule(s).map(x=>x.opp);
  const g=s&&s.G&&s.G[gi];if(!g)return [];
  const L=g.filter(i=>i!==s.my);
  if(s.fxMix||(!s.cfg.gs&&!isLg(s.cfg)))return L;
  const h=i=>{let x=Math.imul(((+s.id||1)^((gi+1)*2654435761)^((i+1)*2246822519))>>>0,1597334677)>>>0;x^=x>>>13;x=Math.imul(x,3266489917)>>>0;return (x^x>>>16)>>>0};
  return L.slice().sort((a,b)=>h(a)-h(b));
}
function nextGrpOpp(riv,gpFn,gl){
  const maxL=gl||1;
  for(let l=1;l<=maxL;l++){
    const f=riv.find(i=>gpFn(i)<l);
    if(f!==undefined)return f;
  }
  return undefined}
function autoStage(s){
  const c=s.cfg,RD=rds(c),ms=s.mt||[];
  if(c.gs||isUcl(c)){const need=totWeeks(c),gm=ms.filter(m=>m.rd=="Grup").length;if(gm<need&&!s.gq&&!ms.some(m=>m.rd!="Grup"))return "Grup"}
  const ko=RD.filter(r=>r!="Grup");
  for(const rd of ko){
    if(isUcl(c)&&rd==="Play-Off"){
      const po=(s.sim&&s.sim.ko&&s.sim.ko["Play-Off"])||[];
      if(po.length&&!po.some(p=>p.t1===s.my||p.t2===s.my))continue;
    }
    if(ms.filter(m=>m.rd==rd).length<lgs(c,rd))return rd;
  }
  return RD[RD.length-1]}
const legInfo=s=>{const L=lgs(s.cfg,st.mrd),dn=(s.mt||[]).filter(m=>m.id!==st.med&&m.opp===st.mop&&m.rd==st.mrd).length;return{L,dn,lg:L>1?(st.mlg||Math.min(L,dn+1)):0}};
function matchCard(s,sheet){
  const c=s.cfg,RD=rds(c),ms=s.mt||[],edM=st.med?ms.find(x=>x.id==st.med):null;
  if(!RD.includes(st.mrd))st.mrd=autoStage(s);
  const gi=s.G?s.G.findIndex(g=>g.includes(s.my)):-1,riv=gi>=0?grpRivals(s,gi):[];
  const autoKo=st.mrd!=="Grup"&&!edM?getAutoKoOpponent(s,st.mrd):null;if(autoKo!=null)st.mop=autoKo;
  const cm=(i,rd)=>ms.filter(m=>m.id!==st.med&&m.opp===i&&m.rd==rd).length,gp=i=>cm(i,"Grup");
  const qSet=new Set(Object.values(s.gqs||{}).flat().filter(i=>i!==s.my));
  const qList=s.P.filter(i=>qSet.has(i)&&!riv.includes(i)).sort((a,b)=>V(T[b])-V(T[a]));
  const oth=s.P.filter(i=>i!==s.my&&!riv.includes(i)&&!qSet.has(i)).sort((a,b)=>V(T[b])-V(T[a]));
  const allOth=qList.concat(oth);
  const uclGrp=isUcl(c)&&st.mrd==="Grup";
  const uclNext=uclGrp&&!edM?uclNextMatch(s):null;
  if(uclNext&&st.mop==null)st.mop=uclNext.opp;
  if(st.mop==null||(!riv.includes(st.mop)&&!allOth.includes(st.mop))){
    const koFirst=st.mrd!="Grup"?ms.find(m=>m.id!==st.med&&m.rd==st.mrd&&m.opp!=null):null;
    const nx=st.mrd=="Grup"?nextGrpOpp(riv,gp,c.gl):(koFirst?koFirst.opp:qList[0]);
    st.mop=nx!==undefined?nx:(riv.length?riv[0]:allOth[0])}
  if(uclGrp&&!edM&&uclNext)st.mop=uclNext.opp;
  const LG=legInfo(s),pv=ms.filter(m=>m.id!==st.med&&m.opp===st.mop&&m.rd==st.mrd&&m.lg!==LG.lg),gf=st.mg||0,ga=st.mo||0,sc=st.msc||{};
  const uclMap=isUcl(c)?new Map(uclMySchedule(s).map(x=>[x.opp,x])):null;
  const opt=i=>{const um=uclMap&&uclMap.get(i);const uTag=um?` (H${um.w} · ${um.home?"EV":"DEP"})`:"";return `<option value="${i}" ${st.mop===i?"selected":""}>${esc(T[i].n)}${uTag}${!uclMap&&qSet.has(i)?" (Çıktı ✓)":""}${riv.includes(i)&&gp(i)?(gp(i)>=c.gl?" ✓":" "+gp(i)+"/"+c.gl):""}</option>`};
  const cnt=(a,v)=>`<div class="ct"><button class="mb" data-a="${a}" data-d="-1">−</button><b class="sc2${st.bump===a?(st.bumpUp?" bump up":" bump"):""}">${v}</b><button class="mb" data-a="${a}" data-d="1">+</button></div>`;
  const FD=dotsOf(ms);
  const oppSelHtml=uclGrp
    ? (edM?`<optgroup label="Bu haftanın fikstür rakibi">${opt(edM.opp)}</optgroup>`:(uclNext?`<optgroup label="${uclNext.w}. Hafta Fikstür Rakibin">${opt(uclNext.opp)}</optgroup>`:`<optgroup label="8 Lig Rakibin">${riv.map(opt).join("")}</optgroup>`))
    : `${riv.length?`<optgroup label="${isUcl(c)?"8 Lig Rakibin":"Grup rakipleri"}">${riv.map(opt).join("")}</optgroup>`:""}${qList.length?`<optgroup label="Gruptan çıkanlar (${qList.length})">${qList.map(opt).join("")}</optgroup>`:""}<optgroup label="Diğer takımlar">${oth.map(opt).join("")}</optgroup>`;
  let h=`<div class="qh"><span class="rs">${edM?"Maçı Düzenle":"Maç Sonucu"}</span><span class="fm">${FD}</span>${!edM&&st.mop!=null?`<button class="chip qs-mdb" data-a="mdpos" data-i="${st.mop}" data-v="${esc(st.mrd)}" data-k="${LG.lg||0}" aria-label="Maç günü afişi oluştur">Afiş</button>`:""}<button class="mb sc-ic" data-a="qx" aria-label="Kapat">✕</button></div>
  <div class="qs-meta"><div class="qs-row"><select id="mop" class="sel" aria-label="Rakip">${oppSelHtml}</select><button class="btn pset-sec qs-sq" data-a="tinfo" data-i="${st.mop}" aria-label="Rakip kadrosunu incele">Kadro</button></div><div class="qs-row qs-rd"><select id="mrd" class="sel" aria-label="Aşama">${RD.map(x=>`<option value="${esc(x)}" ${st.mrd==x?"selected":""}>${x==="Grup"&&isUcl(c)?"Lig Aşaması":x}</option>`).join("")}</select>${LG.L>1?`<select id="mlg" class="sel qs-lg" aria-label="Maç ayağı">${[1,2].map(n=>`<option value="${n}" ${LG.lg==n?"selected":""}>${n}. maç</option>`).join("")}</select>`:""}</div>${LG.L>1&&pv.length?`<div class="note" style="margin:4px 0 0">Önceki maç: <b>${pv.map(m=>m.gf+"–"+m.ga).join(", ")}</b></div>`:""}</div>
  ${vsLine(s,st.mop)}${predLine(s,st.mop)}${!edM?mcWhatIfBox(s,st.mop,st.mrd,LG.lg):""}
  <div class="msc scb" style="--t1:${bspec(s.my).c1};--t2:${bspec(st.mop).c1}"><div>${crs(s.my,48)}<div class="lb">${esc(T[s.my].n)}</div>${cnt("mg",gf)}</div><b class="vsx">VS</b><div>${crs(st.mop,48)}<div class="lb">${esc(T[st.mop].n)}</div>${cnt("mo",ga)}</div></div>`;
  if(st.mrd!="Grup"){
    const totF=pv.reduce((a,m)=>a+m.gf,0)+gf,totA=pv.reduce((a,m)=>a+m.ga,0)+ga;
    const isDecidingLeg=LG.L===1||(LG.L>1&&LG.lg===LG.L&&pv.length>=LG.L-1);
    const canP=isDecidingLeg&&(LG.L===1?gf===ga:totF===totA);
    if(!canP&&st.mp){st.mp=0;st.mpf=0;st.mpa=0}
    h+=`<div class="cw" style="justify-content:center;margin:4px 0 8px"><button class="chip ${st.mu?"on":""}" data-a="mu">Uzatma (UZ)</button>${canP?`<button class="chip ${st.mp?"on":""}" data-a="mp">Penaltılar (P)</button>`:""}</div>`;
    if(canP&&st.mp)h+=`<div class="gq" style="margin:0 0 10px"><div class="lb" style="text-align:center;margin-bottom:4px">Penaltı skoru</div><div class="msc" style="margin:4px 0"><div><div class="lb">${esc(T[s.my].n)}</div><div class="ct"><button class="mb" data-a="mpf" data-d="-1">−</button><b style="font-size:28px;font-family:var(--num);min-width:28px">${st.mpf||0}</b><button class="mb" data-a="mpf" data-d="1">+</button></div></div><b>P</b><div><div class="lb">${esc(T[st.mop].n)}</div><div class="ct"><button class="mb" data-a="mpa" data-d="-1">−</button><b style="font-size:28px;font-family:var(--num);min-width:28px">${st.mpa||0}</b><button class="mb" data-a="mpa" data-d="1">+</button></div></div></div></div>`;
  }
  if(gf>0)h+=scorerUI(s,gf,sc);
  h+=motmUI(s);
  h+=advFormUI(s);
  h+=`<div class="qs-foot"><button class="btn p" data-a="msave" style="flex:1">${edM?"Değişiklikleri Kaydet":"Maçı Kaydet"}</button>${edM?`<button class="btn pset-sec" data-a="qx">Vazgeç</button>`:""}</div>`;
  return h}
function statView(s){
  if(s.my==null)return `<div class="big">İstatistik girmek için önce Takımım sekmesinden takım seç.</div>`;
  const ms=s.mt||[];
  const sub=["m","a","w"].includes(st.stab)?st.stab:"m";
  const nav=`<div class="ptabs itabs" role="tablist" aria-label="İstatistik bölümleri">`+
    [["m",`Maçlar${ms.length?` (${ms.length})`:""}`],["a","Analiz"],["w","Ödüller"]].map(([k,l])=>
      `<button class="chip ${sub==k?"on":""}" role="tab" aria-selected="${sub==k}" data-a="stab" data-v="${k}">${l}</button>`
    ).join("")+`</div>`;
  let body="";
  if(sub=="m"){
    body=matchLog(s)+etPkCard(ms);
  }else if(sub=="a"){
    const xgH=xgSummaryCard(ms),dnaOk=!!calcTacticalDNA(s,false),hint="«Gelişmiş İstatistik Ekle» ile oluşur";
    body=pulseCard(s)+newsCard(s)+nickCard(s)+(dnaOk?tacticalDnaCard(s):"")+(xgH||"")+
      foldCard("f.a.wl",winLossSplitCard(ms),0)+foldCard("f.a.xs",xgScatterCard(ms.map(m=>({m,x:s})),"cur",s),0)+foldCard("f.a.op",oppPowerCard(ms.map(m=>({m,x:s}))),0)+foldCard("f.a.ot",oppTierCard(ms.map(m=>({m,x:s}))),0)+foldCard("f.a.mg",marginCard(ms),0,"chart","sky")+goalLoadCard([s])+foldCard("f.a.ps",posDistCard([s]),0,"compass","sky")+
      thinGroup([!dnaOk&&thinRow("dna","Menajer Kimliği",hint),!xgH&&thinRow("chart","xG, xPts & Verimlilik",hint)]);
  }else{
    body=awardsCard(s)||cd("Sezon ödülleri",emp("Maçlarda gol, asist veya maçın adamı (MOTM) kaydedildikçe MVP, Altın Ayakkabı ve diğer sezon ödülleri burada belirir."));
  }
  return nav+statHero(sub,s)+(sub=="a"?foldBarIf("a",body):"")+body}

const cupSvg=(on,kind,uid)=>{
  if(!on){
    return `<svg viewBox="0 0 48 56" aria-hidden="true"><path d="M14 6h20v12c0 7.5-4.5 12-10 12.5C18.5 30 14 25.5 14 18z" fill="none" stroke="var(--mut)" stroke-width="1.4" stroke-dasharray="3 3"/><path d="M14 9H8c0 7 3.5 10.5 7 11.5M34 9h6c0 7-3.5 10.5-7 11.5" fill="none" stroke="var(--mut)" stroke-width="1.6" stroke-dasharray="3 3"/><rect x="21.5" y="30.5" width="5" height="9.5" fill="none" stroke="var(--mut)" stroke-width="1.4" stroke-dasharray="2.5 2.5"/><rect x="13" y="42" width="22" height="9" rx="1.5" fill="none" stroke="var(--mut)" stroke-width="1.4" stroke-dasharray="3 3"/></svg>`;
  }
  const k=kind||"cup",id=`cg_${k}_${uid||0}`;
  if(k==="ucl"){
    return `<svg viewBox="0 0 48 56" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="42%" stop-color="#dbeafe"/><stop offset="76%" stop-color="#8cb4dc"/><stop offset="100%" stop-color="#4e6f94"/></linearGradient><linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1e293b"/><stop offset="100%" stop-color="#090f1a"/></linearGradient></defs><path d="M16.5 11.5C6.5 4.5 4.2 19.5 11.2 25.2C14 27.4 16.8 27 18.2 25.4" fill="none" stroke="url(#${id})" stroke-width="3.2" stroke-linecap="round"/><path d="M31.5 11.5C41.5 4.5 43.8 19.5 36.8 25.2C34 27.4 31.2 27 29.8 25.4" fill="none" stroke="url(#${id})" stroke-width="3.2" stroke-linecap="round"/><path d="M15.5 7.5H32.5L30.6 22C29.8 28.2 27 31.8 24 32.6C21 31.8 18.2 28.2 17.4 22Z" fill="url(#${id})" stroke="#6489b3" stroke-width=".8"/><rect x="14.5" y="6" width="19" height="2.4" rx="1.2" fill="#f8fbff"/><path d="M21 32.4H27L28.2 40.5H19.8Z" fill="url(#${id})"/><rect x="14.5" y="40.5" width="19" height="4.2" rx="1.2" fill="url(#${id}b)" stroke="#60a5fa" stroke-opacity=".5" stroke-width=".7"/><rect x="11" y="44.7" width="26" height="6.8" rx="1.5" fill="url(#${id}b)" stroke="#93c5fd" stroke-opacity=".42" stroke-width=".8"/><rect x="18" y="46.8" width="12" height="2.4" rx=".8" fill="#dbeafe" fill-opacity=".68"/><path d="M19 10.5L19.9 21.5C20.3 25 21.4 27.5 22.8 29" stroke="#fff" stroke-opacity=".75" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg>`;
  }
  if(k==="uel"){
    return `<svg viewBox="0 0 48 56" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="36%" stop-color="#fde68a"/><stop offset="72%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#9a4a0c"/></linearGradient><linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2c1d12"/><stop offset="100%" stop-color="#110b07"/></linearGradient></defs><path d="M11.5 6.5H36.5L33.4 21.5C32 28 28 32.2 24 33.4C20 32.2 16 28 14.6 21.5Z" fill="url(#${id})" stroke="#b45309" stroke-width=".85"/><path d="M13 11.5H35" stroke="#fff7ed" stroke-opacity=".55" stroke-width="1.2"/><path d="M19.5 32.5H28.5L30.5 40.5H17.5Z" fill="url(#${id})" stroke="#92400e" stroke-width=".7"/><rect x="13.5" y="40.5" width="21" height="4.2" rx="1.2" fill="url(#${id}b)" stroke="#fb923c" stroke-opacity=".55" stroke-width=".75"/><rect x="10.5" y="44.7" width="27" height="6.8" rx="1.5" fill="url(#${id}b)" stroke="#f59e0b" stroke-opacity=".45" stroke-width=".8"/><rect x="17.5" y="46.8" width="13" height="2.4" rx=".8" fill="#fed7aa" fill-opacity=".65"/><path d="M16 9.5L18.2 22C19 25.8 20.6 28.4 22.3 29.8" stroke="#fff" stroke-opacity=".68" stroke-width="2" stroke-linecap="round" fill="none"/></svg>`;
  }
  if(k==="uecl"){
    return `<svg viewBox="0 0 48 56" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ecfdf5"/><stop offset="40%" stop-color="#a7f3d0"/><stop offset="75%" stop-color="#10b981"/><stop offset="100%" stop-color="#065f46"/></linearGradient><linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0d261d"/><stop offset="100%" stop-color="#06120e"/></linearGradient></defs><path d="M15 6.5H33C32.2 13 33.8 19.5 31 26C29.2 30 26.8 32 24 33C21.2 32 18.8 30 17 26C14.2 19.5 15.8 13 15 6.5Z" fill="url(#${id})" stroke="#059669" stroke-width=".85"/><path d="M20.2 8C19.6 15 19.8 22 21.6 29.5M24 7.5V31M27.8 8C28.4 15 28.2 22 26.4 29.5" stroke="#fff" stroke-opacity=".42" stroke-width="1.15" stroke-linecap="round" fill="none"/><path d="M20.8 32.8H27.2L28.5 40.5H19.5Z" fill="url(#${id})"/><rect x="14.5" y="40.5" width="19" height="4.2" rx="1.2" fill="url(#${id}b)" stroke="#34d399" stroke-opacity=".55" stroke-width=".75"/><rect x="11" y="44.7" width="26" height="6.8" rx="1.5" fill="url(#${id}b)" stroke="#10b981" stroke-opacity=".45" stroke-width=".8"/><rect x="18" y="46.8" width="12" height="2.4" rx=".8" fill="#a7f3d0" fill-opacity=".68"/></svg>`;
  }
  return `<svg viewBox="0 0 48 56" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbe6"/><stop offset="38%" stop-color="#f8d86c"/><stop offset="74%" stop-color="#d4a017"/><stop offset="100%" stop-color="#8a5e08"/></linearGradient><linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#362413"/><stop offset="100%" stop-color="#170f07"/></linearGradient></defs><path d="M13.5 8.5H7.2C7.2 16 10.6 20 14.5 21M34.5 8.5H40.8C40.8 16 37.4 20 33.5 21" fill="none" stroke="url(#${id})" stroke-width="3" stroke-linecap="round"/><path d="M13 5.5H35V18C35 26 30 31.2 24 32C18 31.2 13 26 13 18Z" fill="url(#${id})" stroke="#a16c0b" stroke-width=".85"/><rect x="12" y="4.5" width="24" height="2.3" rx="1.1" fill="#fff7d6"/><path d="M20.8 31.8H27.2L28.5 40.2H19.5Z" fill="url(#${id})"/><rect x="14" y="40.2" width="20" height="4.5" rx="1.2" fill="url(#${id}b)" stroke="#e0b43a" stroke-opacity=".55" stroke-width=".75"/><rect x="10" y="44.7" width="28" height="6.8" rx="1.5" fill="url(#${id}b)" stroke="#d4a017" stroke-opacity=".45" stroke-width=".8"/><rect x="17.5" y="46.8" width="13" height="2.4" rx=".8" fill="#fbeaa8" fill-opacity=".68"/><path d="M17.2 9.5V18.5C17.2 22.8 19.2 26 21.5 27.6" stroke="#fff" stroke-opacity=".68" stroke-width="2" stroke-linecap="round" fill="none"/></svg>`;
};
function vitrinCard(){
  const ch=store.seasons.filter(x=>x.res&&x.res.st==7&&x.my!=null&&T[x.my]).reverse();
  const showCh=(st.vitall||ch.length<=3)?ch:ch.slice(0,3);
  const its=showCh.map((x,idx)=>{
    const t=T[x.my],w=x.ts||{},ck=activeCupOf(x)||(isLg(x.cfg)?"lg":"cup");
    const cTag=ck==="ucl"?"ŞL":ck==="uel"?"AL":ck==="uecl"?"KL":ck==="lg"?"LİG":"KUPA";
    return `<button class="it vit-btn cup-${ck}" data-a="karne" data-id="${x.id}" aria-label="${esc(x.name)} şampiyonluk karnesini aç">`+
      `<div class="cup-stage"><span class="cupw">${cupSvg(true,ck,idx)}</span><span class="cup-cr" aria-hidden="true">${badge(x.my,20)}</span></div>`+
      `<div class="plq"><span class="plq-tag">${cTag}</span><b>${esc(x.name)}</b><span>${esc(t.n)}</span>${(w.w||w.d||w.l)?`<em>${w.w||0}G ${w.d||0}B ${w.l||0}M</em>`:""}${finalLine(x)}</div>`+
    `</button>`;
  });
  const solo=ch.length==1,tot=solo?1:Math.max(3,Math.ceil(its.length/3)*3);
  while(its.length<tot)its.push(`<div class="it gh"><span class="cupw">${cupSvg(false)}</span><div class="plq"><span>Boş raf</span></div></div>`);
  let rows="";for(let i=0;i<its.length;i+=3)rows+=`<div class="shelf pshelf vzp${solo?" solo":""}">${its.slice(i,i+3).join("")}</div>`;
  const moreBtn=ch.length>3?`<div class="bar" style="margin:10px 0 0"><button class="btn pset-sec" data-a="vitall" style="width:100%">${st.vitall?"Sadece son 3 kupayı göster":"Tüm kupaları göster ("+ch.length+" kupa)"}</button></div>`:"";
  return psetCard("trophy","gold","Kupa Dolabı","Kariyer şampiyonluk vitrini",`${ch.length} kupa`,rows+moreBtn+(ch.length?"":`<div class="note" style="margin:8px 0 0">İlk şampiyonlukta kupa buraya dizilir.</div>`))}
function histView(){
  const ss=store.seasons.slice().reverse(),hmod=st.hmod||"all",ht=(st.ht&&st.ht!="b")?st.ht:"o";
  const filtS=ss.filter(x=>hmod=="all"||(hmod=="lg"?isLg(x.cfg):!isLg(x.cfg)));
  const fin=filtS.filter(x=>x.res),n=fin.length;
  const cnt=SN.map((_,i)=>fin.filter(x=>x.res.st==i).length),mx=Math.max(1,...cnt);
  const gp=fin.filter(x=>!isLg(x.cfg)&&x.res.st==0&&x.res.pts!=null).map(x=>x.res.pts);
  const lgp=fin.filter(x=>isLg(x.cfg)&&x.res.pts!=null).map(x=>x.res.pts);
  const isL=hmod=="lg",isC=hmod=="cup";
  /* Özet kartları yalnızca Özet sekmesinde hesaplanır */
  const ovCards=()=>{
  const a1Sub=isL?"Puan usulü lig özeti":isC?"Eleme usulü kupa özeti":"Tüm turnuvalar özeti";
  const a1k3=isL?cnt[5]+cnt[6]+cnt[7]:cnt[6]+cnt[7],a1l3=isL?"İlk 3 (Podyum)":"Final",a1k4=isL?cnt[6]:cnt[5]+cnt[6]+cnt[7],a1l4=isL?"İkincilik":"Yarı Final+";
  const A1=psetCard("bolt","sky",isL?"Lig Toplu İstatistik":isC?"Kupa Toplu İstatistik":"Toplu İstatistik",a1Sub,`${n}/${filtS.length} biten`,
    `<div class="pset-kpi" style="margin-bottom:0">`+
      `<div class="pk2 gold${cnt[7]?"":" z"}"><b>${cnt[7]}</b><span>Şampiyonluk</span></div>`+
      `<div class="pk2 emr${a1k3?"":" z"}"><b>${a1k3}</b><span>${a1l3}</span></div>`+
      `<div class="pk2 sky${a1k4?"":" z"}"><b>${a1k4}</b><span>${a1l4}</span></div>`+
    `</div>`
  );
  const distKeys=isL?[0,4,5,6,7]:SN.map((_,i)=>i).filter(i=>i==0||i>=2||cnt[i]>0);
  const A2=distKeys.some(i=>cnt[i]>0)?psetCard("radar","emr",isL?"Lig Sıralama Dağılımı":"Sonuç Dağılımı","Sezonların bitiş noktaları",`${n} sezon`,
    `<div class="pdist">${distKeys.map(i=>{const v=cnt[i],pc=v?Math.max(8,Math.round(v/mx*100)):0,cls=i==7?"gold":i>=5?"sky":"mut";return `<div class="pdist-r ${cls}${v?"":" z"}"><div class="pdist-t"><span>${esc((isL?(SNL[i]||SN[i]):SN[i]).trim())}</span><b>${v}</b></div><div class="pdist-b"><i style="width:${pc}%"></i></div></div>`}).join("")}</div>`
  ):"";
  const A3=(!isL&&gp.length?psetCard("spark","org","Grupta Elenme Puanları","Gruptan çıkılamayan sezonlar",`${gp.length} sezon`,
    `<div class="pset-kpi" style="margin:0"><div class="pk2 org"><b>${fx(gp.reduce((a,b)=>a+b,0)/gp.length)}</b><span>Ortalama</span></div><div class="pk2 sky"><b>${Math.min(...gp)}</b><span>En Düşük</span></div><div class="pk2 sky"><b>${Math.max(...gp)}</b><span>En Yüksek</span></div></div>`):"")+
           ((isL||hmod=="all")&&lgp.length?psetCard("spark","sky","Lig Puan İstatistikleri","Tamamlanan lig sezonları",`${lgp.length} sezon`,
    `<div class="pset-kpi" style="margin:0"><div class="pk2 emr"><b>${fx(lgp.reduce((a,b)=>a+b,0)/lgp.length)}</b><span>Ortalama</span></div><div class="pk2 sky"><b>${Math.min(...lgp)}</b><span>En Düşük</span></div><div class="pk2 sky"><b>${Math.max(...lgp)}</b><span>En Yüksek</span></div></div>`):"");
  return foldCard("f.o.a1",A1,0)+foldCard("f.o.a2",A2,0)+foldCard("f.o.a3",A3,0)};
  /* Kariyer Yıldızları ve Oynanan Takımlar yalnızca Rekorlar sekmesinde hesaplanır */
  const hofCards=()=>{
  const P=nob();ss.forEach(x=>x.pl.forEach(p=>{const k=nz(p.n),o=P[k]=P[k]||{n:p.n,g:0,a:0,m:0,mom:0,ga:0};o.g+=p.g||0;o.a+=p.a||0;o.m+=p.m||0;o.mom+=p.mom||0;o.ga=(o.g||0)+(o.a||0)}));
  const pl=Object.values(P);
  const hofRow=(nm,sub,val,i)=>{const isP=!nm.includes("&");const inner=`${i<3?`<span class="mdl m${i+1}">${i+1}</span>`:`<span class="hof-rk">${i+1}</span>`}<span class="hof-nm"><b>${esc(nm)}</b>${sub?`<small>${sub}</small>`:""}</span><span class="hof-v">${val}</span>`;return isP?`<button class="hof-r tap${i===0?" r1":""}" data-a="pinfo" data-n="${esc(nm)}" aria-label="${esc(nm)} profilini aç">${inner}</button>`:`<div class="hof-r${i===0?" r1":""}">${inner}</div>`};
  const topList=(f)=>pl.filter(p=>p[f]>0).sort((a,b)=>b[f]-a[f]);
  const gaList=pl.filter(p=>p.ga>0).sort((a,b)=>b.ga-a.ga||b.g-a.g);
  const gapmList=pl.filter(p=>p.m>=2&&p.ga>0).sort((a,b)=>(b.ga/b.m)-(a.ga/a.m)||b.ga-a.ga);
  const gpmList=pl.filter(p=>p.m>=3&&p.g>0).sort((a,b)=>(b.g/b.m)-(a.g/a.m)||b.g-a.g);
  const clL=clutchStats(store.seasons),ds=duoStats(store.seasons),gL=topList("g"),aL=topList("a"),mL=topList("mom");
  const topGA=gaList.slice(0,5).map((p,i)=>hofRow(p.n,`${p.g}G + ${p.a}A`,p.ga,i)).join("")||`<div class="note" style="margin:4px 0">Henüz skor katkısı yok.</div>`;
  const topG=gL.slice(0,5).map((p,i)=>hofRow(p.n,p.m?`${p.m} maç`:`` ,`${p.g}G`,i)).join("")||`<div class="note" style="margin:4px 0">Veri yok.</div>`;
  const topA=aL.slice(0,5).map((p,i)=>hofRow(p.n,p.m?`${p.m} maç`:``,`${p.a}A`,i)).join("")||`<div class="note" style="margin:4px 0">Veri yok.</div>`;
  const topMom=mL.slice(0,5).map((p,i)=>hofRow(p.n,`${p.g}G · ${p.a}A`,`${p.mom}★`,i)).join("")||`<div class="note" style="margin:4px 0">Maçın adamı kaydı henüz yok.</div>`;
  const topClutch=clL.slice(0,5).map((p,i)=>hofRow(p.n,`${p.g}G + ${p.a}A${p.fg+p.fa?` · Finalde ${p.fg}G ${p.fa}A`:""}${p.mom?` · ${p.mom}★`:""}`,p.ga,i)).join("")||`<div class="note" style="margin:4px 0">Eleme turlarında gol/asist kaydı henüz yok.</div>`;
  const topDuos=ds.duos.slice(0,5).map((d,i)=>hofRow(d.n,`${d.m} maçta birlikte`,d.tot,i)).join("")||`<div class="note" style="margin:4px 0">Aynı maçta gol ve asist yapan ikili henüz yok.</div>`;
  const topBoth=ds.both.slice(0,5).map((b,i)=>hofRow(b.n,`toplam ${b.g}G + ${b.a}A`,`${b.c} maç`,i)).join("")||`<div class="note" style="margin:4px 0">Aynı maçta hem gol hem asist yapan oyuncu henüz yok.</div>`;
  const topGAPM=gapmList.slice(0,5).map((p,i)=>hofRow(p.n,`${p.ga} katkı / ${p.m}M`,fx(p.ga/p.m),i)).join("")||`<div class="note" style="margin:4px 0">En az 2 maç oynayan oyuncu yok.</div>`;
  const topGpm=gpmList.slice(0,5).map((p,i)=>hofRow(p.n,`${p.g}G / ${p.m}M`,fx(p.g/p.m),i)).join("")||`<div class="note" style="margin:4px 0">En az 3 maç oynayan golcü yok.</div>`;
  const TM=nob();ss.filter(x=>x.res).forEach(x=>{if(x.my==null)return;const o=TM[x.my]=TM[x.my]||{i:x.my,n:T[x.my].n,k:0,b:-1,lg:isLg(x.cfg)};o.k++;if(x.res.st>=o.b){o.b=x.res.st;o.lg=isLg(x.cfg)}});
  const totG=sum(pl,"g"),totA=sum(pl,"a"),totM=sum(pl,"mom");
  const hofBlk=(ttl,sub,ic,body)=>`<div class="hof-sec"><div class="hof-sh"><span class="xshi">${XGI[ic]||XGI.pts}</span><div><b>${ttl}</b>${sub?`<small>${sub}</small>`:""}</div></div>${body}</div>`;
  const A4=`<div class="card pglass phof"><h3>Kariyer Yıldızları<small>tüm sezonlar</small></h3>`+
    `<div class="hof-kpi"><div class="hk g"><b>${totG}</b><span>Toplam Gol</span></div><div class="hk a"><b>${totA}</b><span>Toplam Asist</span></div><div class="hk m${totM?"":" z"}"><b>${totM}</b><span>Toplam MOTM</span></div></div>`+
    hofBlk("Skor Katkısı Krallığı","Gol + Asist toplamı","pts",topGA)+
    hofBlk("Gol Krallığı","En çok gol atanlar","fin",topG)+
    hofBlk("Asist Krallığı","En çok asist yapanlar","ctrl",topA)+
    xgSec("Clutch Yıldızları","Eleme ve final maçları katkısı",topClutch,true,"shot",clL.length?`${clL[0].n.split(" ").pop()} (${clL[0].ga})`:"0")+
    xgSec("Altın İkililer","Aynı maçta gol + asist işbirliği",topDuos,true,"ctrl",ds.duos.length?`${ds.duos[0].tot} gol`:"0")+
    xgSec("Çift Yönlü Yıldızlar","Aynı maçta hem gol hem asist",topBoth,true,"pts",ds.both.length?`${ds.both[0].c} maç`:"0")+
    xgSec("Maçın Adamı (MOTM)","En çok MOTM seçilenler",topMom,true,"pts",mL.length?`${mL[0].mom}★`:"0")+
    xgSec("Maç Başı Verimlilik","G+A/Maç (2+M) ve Gol/Maç (3+M)",`<div class="hof-sub">G+A / Maç (en az 2 maç)</div>${topGAPM}<div class="hof-sub" style="margin-top:10px">Gol / Maç (en az 3 maç)</div>${topGpm}`,true,"tr",gapmList.length?fx(gapmList[0].ga/gapmList[0].m):"")+
    `</div>`;
  const tmList=Object.values(TM).sort((a,b)=>b.k-a.k);
  const A5=`<div class="card pglass ptms"><h3>Oynanan takımlar<small>${tmList.length} kulüp</small></h3>`+(tmList.length?tmList.map(o=>`<button class="row tb ptms-r" data-a="tinfo" data-i="${o.i}">${badge(o.i,26)}<span class="n"><b>${esc(o.n)}</b><small class="pm">${o.lg?(SNL[o.b]||SN[o.b]):SN[o.b]}</small></span><span class="xfpill">${o.k} sezon</span></button>`).join(""):`<div class="note">Henüz tamamlanan sezon yok.</div>`)+`</div>`;
  return [A4,A5]};
  const [A4,A5]=ht=="r"?hofCards():["",""];
  const A6c=x=>{
    const tm2=x.my!=null&&T[x.my]?T[x.my]:null,cb=tm2?bspec(x.my):null,isCur=x.id==store.cur,ch=x.res&&x.res.st==7,lg=isLg(x.cfg);
    const g=x.ts||{},mCnt=(g.w||0)+(g.d||0)+(g.l||0),pG=sum(x.pl,"g"),pA=sum(x.pl,"a");
    const sty=cb?` style="--sc1:${cb.c1};--sc2:${cb.c2}"`:"";
    const stCls=ch?"gold":x.res?"fin":"live";
    const pills=[];
    if(mCnt)pills.push(`<span class="dnam"><b>${g.w||0}-${g.d||0}-${g.l||0}</b><em>G-B-M</em></span>`);
    if(mCnt)pills.push(`<span class="dnam"><b>${g.gf||0}/${g.ga||0}</b><em>Gol</em></span>`);
    if(pG||pA)pills.push(`<span class="dnam"><b>${pG}G · ${pA}A</b><em>Oyuncular</em></span>`);
    if(x.res&&x.res.mvp)pills.push(`<span class="dnam pos"><b>★ ${esc(x.res.mvp.n)}</b><em>Turnuva MVP</em></span>`);
    return `<div class="card pglass scard${isCur?" iscur":""}${ch?" champ":""}"${sty}>`+
      `<div class="sc-hd">`+
        `<div class="sc-bdg">${tm2?badge(x.my,40):`<span class="sbph" style="width:40px;height:44px">${uiIco("ball")}</span>`}</div>`+
        `<div class="sc-m"><div class="sc-nm"><b>${esc(x.name)}</b>${isCur?`<span class="sc-cur">Aktif</span>`:""}</div><div class="sc-tm">${tm2?`${fl(tm2.c)} <span>${esc(tm2.n)}</span>`:"<span>Takım seçilmedi</span>"}</div></div>`+
        `<div class="sc-r"><span class="xfpill ${lg?"sky":"mut"}">${lg?"Lig":"Kupa"}</span><small>${esc(x.date||"")}</small></div>`+
      `</div>`+
      `<div class="sc-mid"><span class="sc-st ${stCls}">${x.res?esc(rlb(x.res,x.cfg,x.grk)):"Devam ediyor"}</span><span class="sc-fmt">${esc(fmt(x.cfg))}</span></div>`+
      (pathSvg(x)?`<div class="sc-path">${pathSvg(x)}</div>`:"")+
      (pills.length?`<div class="dnamets" style="margin:8px 0 0">${pills.join("")}</div>`:"")+
      (x.res&&x.res.note?`<div class="sc-note">${esc(x.res.note)}</div>`:"")+
      `<div class="sc-acts">`+
        `<button class="btn ${isCur?"pset-sec":"p pset-pri"}" data-a="open" data-id="${x.id}">${isCur?"Açık":"Aç"}</button>`+
        `<button class="btn pset-sec" data-a="karne" data-id="${x.id}">Karne</button>`+
        (x.res&&x.res.tots?`<button class="btn pset-sec" data-a="totsv" data-id="${x.id}">En İyi 11</button>`:"")+
        `<button class="mb sc-ic" data-a="ren" data-id="${x.id}" aria-label="Sezon adını değiştir" title="Adı değiştir">${SBI.edit}</button>`+
        `<button class="mb sc-ic dl" data-a="del" data-id="${x.id}" aria-label="Sezonu sil" title="Sil">${SBI.del}</button>`+
      `</div>`+
    `</div>`;
  };
  const cupCnt=ss.filter(x=>!isLg(x.cfg)).length,lgCnt=ss.filter(x=>isLg(x.cfg)).length;
  const modBar=`<div class="stabs seg3 hmod-bar" role="tablist" aria-label="Kariyer türü">${[["all",`Tümü (${ss.length})`],["cup",`Kupa (${cupCnt})`],["lg",`Lig (${lgCnt})`]].map(([k,l])=>`<button class="chip ${hmod==k?"on":""}" role="tab" aria-selected="${hmod==k}" data-a="hmod" data-v="${k}">${l}</button>`).join("")}</div>`;
  const nav=`<div class="ptabs-wrap"><div class="ptabs htabs htabs6 htabs7" role="tablist" aria-label="Geçmiş bölümleri">${[["o","Özet"],["r","Rekorlar"],["k","Koleksiyon"],["e","Evren"],["s","Sezonlar"],["p","Rakipler"],["m","Maçlar"],["d","Düello"]].map(([k,l])=>`<button class="chip ${ht==k?"on":""}" role="tab" aria-selected="${ht==k}" data-a="ht" data-v="${k}">${l}</button>`).join("")}</div></div>`;
  window._lastSeasonCardFn=A6c;
  const ovBody=ht!="o"?"":!filtS.length?cd(isL?"Lig kariyeri":"Kupa kariyeri",emp(isL?"Henüz puan usulü lig sezonu oluşturmadın. Kurulumdan «Lig» şablonunu seçerek başlayabilirsin.":"Henüz kupa sezonu bulunmuyor.")):careerCard(hmod)+foldCard("f.o.leg",careerLegendsCard(),0)+foldCard("f.o.xp",xpCard(hmod),0)+foldCard("f.o.pw",powerCard(hmod),0)+foldCard("f.o.gl",goalLoadCard(filtS),0)+ovCards()+foldCard("f.o.ts",tsCard(filtS),0)+foldCard("f.o.ch",chartCard(filtS),0);
  const body=ht=="k"?collectionView():ht=="r"?nickCard()+barcodeCard()+foldCard("f.r.mx",matrixCard(),0)+foldCard("f.r.map",atkDefMapCard(),1)+recCard()+foldCard("f.r.heat",typeof heatCard==="function"?heatCard():"",0)+foldCard("f.r.hof",A4,0,"boot","sky")+foldCard("f.r.pos",posDistCard(store.seasons),0,"compass","sky")+foldCard("f.r.tm",A5,0,"shield","sky")+foldCard("f.r.cmp",cmpCard(),0):ht=="e"?(typeof universeView==="function"?universeView():""):ht=="s"?seasonsView(ss,A6c):ht=="p"?oppCard():ht=="m"?matchTab():ht=="d"?(typeof duelView==="function"?duelView():""):`<div class="hmod-grp">${modBar}${ovBody}</div>`;
  return nav+(ht=="o"?vitrinCard():"")+histHero(ht)+(ht=="o"?careerReportCard():"")+foldBarIf(ht,body)+body}

const TPL=[["Dünya Kupası","32T · 8×4 grup",32,4,2,0],["Klasik 64","64T · 8×8 grup",64,8,2,0],["Mini Lig","16T · 4×4 grup",16,4,2,0],["Direkt Eleme","8T · Eleme",8,0,0,0],["Puan Ligi","4–24T · Lig",16,16,0,0],["Şamp. Ligi","36T · 8 maç + PO",36,36,24,1]];
const tplOn=(c,p)=>p[5]?isUcl(c):(p[4]===0&&p[2]===p[3]?isLg(c):(c.N==p[2]&&(c.gs||0)==p[3]&&(!p[3]||c.q==p[4])&&!isLg(c)&&!isUcl(c)));
const CUP_SVGS={
  uecl:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5.4c0 4.5-3 8.1-7 9.6-4-1.5-7-5.1-7-9.6V6l7-3z"/><path d="M9.2 11.8l2 2 3.8-4.2"/></svg>',
  uel:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4h8v5.5a4 4 0 0 1-8 0V4z"/><path d="M8 6.5H5.5a2 2 0 0 0 0 4H8M16 6.5h2.5a2 2 0 0 1 0 4H16"/><path d="M12 13.5V18M8.5 20h7M10 18h4"/></svg>',
  ucl:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.8"/><polygon points="12 6.8 13.5 10.1 17.1 10.5 14.4 12.9 15.1 16.4 12 14.6 8.9 16.4 9.6 12.9 6.9 10.5 10.5 10.1"/></svg>',
  chk:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 12.5l4.2 4.2L18.5 7.8"/></svg>',
  arr:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 6.5L15 12l-5.5 5.5"/></svg>'
};
const CUP_PRESETS=[
  {
    id:"uecl",code:"UECL · KONFERANS",name:"Konferans Ligi",tier:"emr",
    specs:[["32T · 4×8 · İlk 4",1],["≤76 GEN",1],["Ülke 8 · Grup 2",0],["Rastgele",0]],
    cfg:{N:32,gs:8,q:4,gl:1,kl:2,fl:1},
    rl:{rg:"all",xc:[],gmin:0,gmax:76,amin:0,mmin:0,dmin:0,cap:8,gcap:2,pick:"rnd",dm:"pot"}
  },
  {
    id:"uel",code:"UEL · AVRUPA",name:"Avrupa Ligi",tier:"org",
    specs:[["32T · 4×8 · İlk 4",1],["75–78 GEN",1],["Ülke 8 · Grup 2",0],["Rastgele",0]],
    cfg:{N:32,gs:8,q:4,gl:1,kl:2,fl:1},
    rl:{rg:"all",xc:[],gmin:75,gmax:78,amin:0,mmin:0,dmin:0,cap:8,gcap:2,pick:"rnd",dm:"pot"}
  },
  {
    id:"ucl",code:"UCL · ŞAMPİYONLAR",name:"Şampiyonlar Ligi",tier:"sky",
    specs:[["36T · 8 Maç + PO",1],["77+ GEN",1],["Avrupa · Ülke 10",0],["En Güçlü",0]],
    cfg:{N:36,gs:36,q:24,gl:1,kl:2,fl:1,ucl:1},
    rl:{rg:"eu",xc:[],gmin:77,gmax:99,amin:0,mmin:0,dmin:0,cap:10,gcap:0,pick:"top",dm:"pot"}
  }
];
function cupPresetOn(c,r,p){
  if(!c||!r||!p)return false;
  const q=p.cfg,pr=p.rl;
  const cfgOk=!!c.ucl===!!q.ucl&&!!c.lg===!!q.lg&&c.N===q.N&&(c.gs||0)===(q.gs||0)&&(c.q||0)===(q.q||0)&&(c.gl||1)===(q.gl||1)&&(c.kl||1)===(q.kl||1)&&(c.fl||1)===(q.fl||1);
  if(!cfgOk)return false;
  return (r.rg||"all")===pr.rg&&!(r.xc&&r.xc.length)&&(+r.gmin||0)===pr.gmin&&(r.gmax==null?99:+r.gmax)===pr.gmax&&(+r.amin||0)===0&&(+r.mmin||0)===0&&(+r.dmin||0)===0&&(+r.cap||0)===pr.cap&&(+r.gcap||0)===pr.gcap&&(r.pick||"top")===pr.pick&&(r.dm||"pot")===pr.dm;
}
function activeCupOf(s){
  if(!s||!s.cfg)return "";
  if(s.cup&&/^(ucl|uel|uecl)$/.test(s.cup))return s.cup;
  if(isUcl(s.cfg))return "ucl";
  const m=CUP_PRESETS.find(p=>cupPresetOn(s.cfg,s.rl,p));
  return m?m.id:"";
}
function syncCupTag(s){
  if(!s||!s.cfg)return;
  const m=CUP_PRESETS.find(p=>cupPresetOn(s.cfg,s.rl,p));
  if(m)s.cup=m.id;
  else if(isUcl(s.cfg))s.cup="ucl";
  else delete s.cup;
}
function cupPresetsHtml(c,r,act){
  return `<div class="su-cpblk">`+
    `<div class="su-cphd"><span class="su-cpttl">${uiIco("trophy")}<span>Hazır Kupa Şablonları</span></span><span class="su-cpbadge">Tek tıkla kur</span></div>`+
    `<div class="su-cplist">${CUP_PRESETS.map((p,idx)=>{
      const on=cupPresetOn(c,r,p);
      const specs=p.specs.map(([lbl,hi])=>`<span class="su-cpsp${hi?" hi":""}">${lbl}</span>`).join("");
      return `<button class="su-cpcard ${p.tier}${on?" on":""}" data-a="${act}" data-v="${idx}" aria-pressed="${on}">`+
        `<div class="su-cptop">`+
          `<span class="su-cpic">${CUP_SVGS[p.id]}</span>`+
          `<span class="su-cptxt"><span class="su-cpcode">${p.code}</span><b>${p.name}</b></span>`+
          `<span class="su-cpr">${on?`<span class="su-cpst">${CUP_SVGS.chk}<span>Seçili</span></span>`:`<span class="su-cpgo" aria-hidden="true">${CUP_SVGS.arr}</span>`}</span>`+
        `</div>`+
        `<div class="su-cpspecs">${specs}</div>`+
      `</button>`;
    }).join("")}</div>`+
  `</div>`;
}
