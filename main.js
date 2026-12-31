let tmr;
const hideToast=()=>{clearTimeout(tmr);$("toast").hidden=true;st.snap=null};
const toast=(m,snap)=>{st.snap=snap;$("toast").innerHTML=`<span>${esc(m)}</span><button class="btn" data-a="undo">Geri al</button>`;$("toast").hidden=false;clearTimeout(tmr);tmr=setTimeout(hideToast,4000)};
/* Yatay sekme çubuğunda seçili çipi görünür yapar. scrollIntoView KULLANMA: sayfayı da dikey kaydırıp kullanıcıyı yukarı atar. */
function chipIntoView(chip,center){
  const box=chip.parentElement;if(!box)return;
  const b=box.getBoundingClientRect(),c=chip.getBoundingClientRect();
  if(center)box.scrollLeft+=c.left+c.width/2-(b.left+b.width/2);
  else if(c.left<b.left)box.scrollLeft+=c.left-b.left;
  else if(c.right>b.right)box.scrollLeft+=c.right-b.right;
}
/* Açık pencereler üstten alta. Geri tuşu ve Escape yalnız en üsttekini kapatır */
const LAYERS=[
  [()=>st.slot,()=>{if(st.slot.back)st.slot.back()}],
  [()=>st.own,()=>{st.own=0}],
  [()=>st.gs,()=>{st.gs=false}],
  [()=>st.img,()=>{if(typeof clrImg==="function")clrImg();else st.img=null}],
  [()=>st.ren,()=>{st.ren=null}],
  [()=>st.imp,()=>{st.imp=null}],
  [()=>st.ask,()=>{st.ask=null}],
  [()=>st.guide,()=>{st.guide=false}],
  [()=>st.cpRoomDlg,()=>{st.cpRoomDlg=false}],
  [()=>st.dlLive,()=>{st.dlLive=null}],
  [()=>st.story,()=>{if(typeof storyClose==="function")storyClose();else st.story=null}],
  [()=>st.rdos,()=>{st.rdos=null}],
  [()=>st.uvpi,()=>{st.uvpi=null}],
  [()=>st.tpi,()=>{st.tpi=null}],
  [()=>st.totsv,()=>{st.totsv=null}],
  [()=>st.pi,()=>{st.pi=null}],
  [()=>st.lgp,()=>{st.lgp=false}],
  [()=>st.lj,()=>{st.lj=null}],
  [()=>st.ti!=null,()=>{st.ti=null;st.tiq=""}],
  [()=>st.coopMode&&st.cpM,()=>{st.cpM=null;st.cpErr=""}],
  [()=>st.qs,()=>{st.qs=false;st.med=null;st.glsel=null}]
];
const overlayOpen=()=>LAYERS.some(l=>l[0]());
function closeTop(){const l=LAYERS.find(x=>x[0]());if(!l)return false;l[1]();return true}
/* Pencere açıkken geçmişte tek bir girdi tutulur; geri tuşu uygulamadan çıkmak yerine onu tüketir */
function syncBack(){
  if(st.hbk||typeof history==="undefined"||!history.pushState)return;
  safeCall(()=>{const has=!!(history.state&&history.state.ov),open=overlayOpen();
    if(open&&!has)history.pushState({ov:1},"");
    else if(!open&&has){st.hbk=true;history.back()}});
}
safeCall(()=>{if(history.state&&history.state.ov)history.replaceState(null,"")});
addEventListener("popstate",()=>{
  if(st.hbk){st.hbk=false;syncBack();return}
  if(closeTop())render();
});
/* Değeri state'te tutulmayan alanlar: yeniden çizimde yazılan korunur */
const KEEP_VAL=new Set(["rn","ow","bk","trinp"]);
function render(){
  const qsEl=document.querySelector("#qs .sheet"),qsTop=qsEl?qsEl.scrollTop:0;
  const tiEl=document.querySelector("#dlg .tisheet"),tiTop=tiEl?tiEl.scrollTop:0;
  const ptEl=document.querySelector(".ptabs.htabs6"),ptLeft=ptEl?ptEl.scrollLeft:0;
  const ae=document.activeElement,aeTag=ae?ae.tagName:"",aeKeep=!!(ae&&ae.id&&(aeTag==="TEXTAREA"||(aeTag==="INPUT"&&!/^(file|checkbox|radio|button|submit|reset)$/i.test(ae.type||"")))),aeId=aeKeep?ae.id:null,aeVal=aeKeep&&KEEP_VAL.has(ae.id)?ae.value:null,aeSel=aeKeep&&typeof ae.selectionStart=="number"?ae.selectionStart:null;
  const s0=cur();
  const de=document.documentElement;
  const soloCup=store.cupBg!==0?activeCupOf(s0):"";
  let activeCup=soloCup;
  if(store.cupBg!==0&&st.coopMode&&typeof coopState==="function"){
    try{const cs=coopState();activeCup=cs&&cs.t?activeCupOf(cs.t):soloCup}catch(e){activeCup=soloCup}
  }
  if(activeCup){de.setAttribute("data-cup",activeCup);de.setAttribute("data-theme","dark")}
  else{de.removeAttribute("data-cup");if(store.theme)de.setAttribute("data-theme",store.theme);else de.removeAttribute("data-theme")}
  safeCall(()=>{if(soloCup)localStorage.setItem("fc26lig4_cup",soloCup);else localStorage.removeItem("fc26lig4_cup")})
  if(store.motion===0)de.setAttribute("data-motion","off");else de.removeAttribute("data-motion");
  {let cb=null;try{cb=(s0&&s0.my!=null&&T[s0.my])?bspec(s0.my):null}catch(e){cb=null}
  if(cb&&cb.c1&&cb.c2){de.style.setProperty("--club1",cb.c1);de.style.setProperty("--club2",cb.c2);de.setAttribute("data-club","1")}else{de.removeAttribute("data-club");de.style.removeProperty("--club1");de.style.removeProperty("--club2")}
  applyPalette(cb);syncThemeColor();}
  const hdCrest=(s0&&s0.my!=null&&T[s0.my])?`<button class="hd-cr" data-a="tinfo" data-i="${s0.my}" aria-label="${esc(T[s0.my].n)} kadrosu">${badge(s0.my,24)}</button>`:"";
  const hdMain=st.coopMode&&typeof coopHeaderControls==="function"
    ? coopHeaderControls()
    : `${hdCrest}<select id="ss" class="sel">${store.seasons.map(x=>`<option value="${x.id}" ${x.id==store.cur?"selected":""}>${esc(x.name)}${x.res?" ✓":""}</option>`).join("")}</select><button class="btn" data-a="ns" aria-label="Yeni sezon" title="Yeni sezon">＋</button>`;
  $("sbar").innerHTML=`${hdMain}<button class="btn cp-btn2p${st.coopMode?" on":""}${typeof coopHasRoom==="function"&&coopHasRoom()?" live":""}" data-a="cpopen" aria-label="2 Kişilik Ortak Turnuva" title="2 Kişilik Ortak Turnuva">2P</button><button class="btn" data-a="gs" aria-label="Ara"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg></button>`;
  $("tabs").innerHTML=NAV5.map(([t,ic,g,d])=>{const on=!st.coopMode&&g.includes(st.tab);return `<button role="tab" aria-selected="${on}" ${on?'aria-current="page"':""} class="${on?"cur":""}" data-t="${d}"><svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg><span>${t}</span></button>`}).join("");
  {const lu=$("lu");if(lu)lu.style.display=st.img||st.isGenerating?"none":""}
  $("dlg").innerHTML=st.slot?slotDlg():st.own?ownDlg():st.gs?gsDlg():st.img?imgDlg():st.ren?`<div class="dlg"><button class="tibk" data-a="no" aria-label="Kapat"></button><div class="dbox pmodal" role="dialog" aria-modal="true"><div class="pm-hd"><span class="aci">${SBI.edit}</span><div><b>Sezon Adını Değiştir</b><small>En fazla 24 karakter</small></div></div><input id="rn" class="f" maxlength="24" value="${esc(st.ren.v)}" aria-label="Sezon adı" autocomplete="off"><div class="bar"><button class="btn p pset-pri" data-a="rens" style="flex:1">Kaydet</button><button class="btn pset-sec" data-a="no">Vazgeç</button></div></div></div>`:st.imp?impDlg():st.ask?`<div class="dlg"><button class="tibk" data-a="no" aria-label="Kapat"></button><div class="dbox pmodal" role="dialog" aria-modal="true"><div class="pm-hd"><span class="aci ${st.ask.fn?"warn":""}">${st.ask.fn?UICO.bug:UICO.app}</span><div><b>${st.ask.fn?"Onay Gerekiyor":"Bilgi"}</b></div></div><div class="pm-msg">${esc(st.ask.m)}</div><div class="bar">${st.ask.fn?`<button class="btn p pset-pri" data-a="yes" style="flex:1">Evet, Devam Et</button><button class="btn pset-sec" data-a="no">Vazgeç</button>`:`<button class="btn p pset-pri" data-a="no" style="flex:1">Tamam</button>`}</div></div></div>`:st.guide?guideDlg():st.cpRoomDlg&&typeof coopRoomDlg==="function"?coopRoomDlg():st.dlLive&&typeof duelLiveDlg==="function"?duelLiveDlg():st.story&&typeof storyDlg==="function"?storyDlg():st.rdos&&typeof rdosDlg==="function"?rdosDlg():st.uvpi&&typeof uvPlayerDlg==="function"?uvPlayerDlg():st.tpi?tpDlg():st.totsv?totsDlg():st.pi?plDlg():st.lgp?loopPickDlg():st.lj?loopJourneyDlg():st.ti!=null?withSn(cur(),tiDlg):"";
  const chg=st.lt!==st.tab;st.lt=st.tab;if(st.qs&&!qOk(s0))st.qs=false;
  const fresh=st.qs&&!$("qs").firstChild,qsOnly=!!(st.qs&&!fresh&&!chg&&$("app").firstChild);
  const cpOnly=!!(st.coopMode&&st.cpM&&!chg&&$("qs").firstChild&&$("app").firstChild);
  if(!qsOnly&&!cpOnly){
    if(st.coopMode&&typeof coopView==="function"){
      let cpHtml="";try{cpHtml=coopView()}catch(err){elog("coopRender",err&&err.message,err&&err.stack);cpHtml=`<div class="big"><b class="wr">2P görünümü yüklenirken hata oluştu</b><div class="note" style="margin:6px 0">${esc(err&&err.message?err.message:String(err))}</div><div class="bar"><button class="btn p" data-a="cpref" style="flex:1">Yenile</button><button class="btn" data-a="cpleave" style="flex:1">Odadan Ayrıl</button><button class="btn" data-a="cpexit" style="flex:1">Bireysel Mod</button></div></div>`}
      $("app").innerHTML=readFailBan()+(st.upd?updBan():"")+cpHtml;
    }else{
      let viewHtml="";try{viewHtml=withSn(s0,()=>([setupView,teamView,drawView,groupsView,statView,histView,setView,homeView,fixtureView,tstatView][st.tab]||homeView)(s0))}catch(err){elog("render",err&&err.message,err&&err.stack);viewHtml=`<div class="big"><b class="wr">Görünüm yüklenirken hata oluştu</b><div class="note" style="margin:6px 0">${esc(err&&err.message?err.message:String(err))}</div><button class="btn p" data-t="7">Ana ekrana dön</button></div>`}
      $("app").innerHTML=readFailBan()+(st.upd?updBan():"")+(st.sf?sfBan():"")+tabPre(st.tab)+viewHtml;
    }
    const ap=$("app");ap.dataset.tab=st.coopMode?"":st.tab;if(chg||st.lht!==st.ht){ap.classList.remove("sw");void ap.offsetWidth;ap.classList.add("sw");clearTimeout(st.swt);st.swt=setTimeout(()=>ap.classList.remove("sw"),800)}st.lht=st.ht;
  }
  const cpDlgHtml=st.coopMode&&st.cpM&&typeof coopMatchDlg==="function"?coopMatchDlg(coopState()):"";
  $("qs").innerHTML=cpDlgHtml||(st.qs?withSn(s0,()=>sheetHtml(s0,fresh)):"");st.bump=null;st.bumpUp=false;
  document.body.classList.toggle("qo",!!(st.qs||cpDlgHtml));
  if(chg&&!rm())document.querySelectorAll("[data-cu]").forEach(e=>{const v=+e.textContent,t0=performance.now();const f=n=>{const p=Math.min(1,(n-t0)/600);e.textContent=Math.round(v*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)});
  {const wc=st.tab==8&&document.querySelector(".wktabs .chip.on");if(wc)chipIntoView(wc,true)}
  const qsAfter=document.querySelector("#qs .sheet");if(qsAfter&&qsTop)qsAfter.scrollTop=qsTop;
  const tiAfter=document.querySelector("#dlg .tisheet");if(tiAfter&&tiTop)tiAfter.scrollTop=tiTop;
  const ptAfter=document.querySelector(".ptabs.htabs6");if(ptAfter){if(ptLeft)ptAfter.scrollLeft=ptLeft;const ptOn=ptAfter.querySelector(".chip.on");if(ptOn)chipIntoView(ptOn)}
  if(st.isGenerating){
    const actMap={kura:"kurag",karne:"karne",mac:"mkart",kariyer:"kariyer",efsaneler:"efsaneler",uvefsaneler:"uvefsaneler",tots:"totsg",ko:"kog",duello:"dlposter","duello-sezon":"dlsposter","duello-kulup":"dlcposter",isi:"isig",dongu:"dgposter"},targetAct=actMap[st.isGenerating];
    document.querySelectorAll('[data-a="kurag"],[data-a="karne"],[data-a="mkart"],[data-a="kariyer"],[data-a="efsaneler"],[data-a="uvefsaneler"],[data-a="totsg"],[data-a="kog"],[data-a="dlposter"],[data-a="dlsposter"],[data-a="dlcposter"],[data-a="isig"],[data-a="dgposter"]').forEach(btn=>{
      btn.disabled=true;
      const bid=btn.dataset.id!=null?+btn.dataset.id:null;
      if(btn.dataset.a===targetAct&&(st.genId==null||bid==null||bid===st.genId)){
        if(!btn.classList.contains("gcd")&&!btn.classList.contains("vit-btn"))btn.textContent=btn.dataset.a==="mkart"?"⏳":"⏳ Bekle…";
      }
    });
  }
  const focusEl=aeId?$(aeId):null;
  if(focusEl&&aeVal!=null&&focusEl.value!==aeVal)focusEl.value=aeVal;
  if(focusEl&&document.activeElement!==focusEl){focusEl.focus({preventScroll:true});if(aeSel!=null&&typeof focusEl.setSelectionRange=="function")safeCall(()=>focusEl.setSelectionRange(aeSel,aeSel))}
  syncBack()}

/* Sezonun içeriği (damga hariç): yalnız gerçekten değişen sezona ut vurulur */
const seasonSig=x=>JSON.stringify(x,(k,v)=>k==="ut"?undefined:v);
const SIM_ACTS=new Set(["simw","simu","simko","simallko"]);
const UI_ONLY=new Set(["dgg","rkg","kkg","lgopen","lgclose","lkg","stab","mexp","fxw","fxv","bkv","adv","cust","roall","vitall","sall","rstopen","sysopen","ptdet","umod","uvsort","uvleg","caleg","uhon","sfopen","hm","tropen","trclose","bkadv","madv","mmeta","man","qs","medit","mall","qx","gofin","mg","mo","mu","mp","mpf","mpa","glsc","glas","glclr","glasclr","glasno","glasopen","glsel","motmchip","scdot","mdpos","tel","tpl","ht","hmod","sfm","sfr","sv","sfd","sfx","sfqclr","efsaneler","ro","dcancel","next","all","no","tinfo","pinfo","rdos","rdsc","hxm","hxt","hxo","story","stp","stvid","stpng","stvsh","stpsh","stback","tpinfo","tpclose","lj","ljclose","lkt","lkg","mgr","ovg","uvpinfo","uvpclose","totsv","guide","cmpsw","gs","gsgo","tif","tiv","ren","own","owno","mman","ex","im","rcv","imgpg","oldlsx","dljoin","dlsync","dledit","dlcancel","dlleave","dlsel","dldel","dlcpcode","dlmycode","dladdcode","dlposter","dlsposter","dlcposter","dlmod","dltab","dlslatest","dllive","dllivetab","dllivewho"]);
document.addEventListener("click",async e=>{
  const b=e.target.closest("button,[data-a]");if(!b)return;
  if(b.dataset.t!==undefined){hideToast();st.coopMode=false;st.cpM=null;st.cpRoomDlg=false;st.tab=+b.dataset.t;if(st.tab==6)refreshQuota(true);render();scrollTo(0,0);return}
  const a=b.dataset.a;if(!a)return;
  if(a=="reload"){location.reload();return}
  if(a=="tx"){hideToast();return}
  if(st.staleTab){ntfReload("Başka bir sekmede değişiklik yapıldı, veri kaybı yaşamamak için sayfayı yenileyin.");return}
  if(SIM_ACTS.has(a)){const now=Date.now();if(now-(st.simT||0)<500)return;st.simT=now}
  if(a!="undo")hideToast();
  const s=cur(),id=+b.dataset.id,i=+b.dataset.i,dv=b.dataset.v,dk=b.dataset.k,uiOnly=UI_ONLY.has(a);let un=null;const snap=uiOnly?null:(lastSavedRaw||JSON.stringify(store)),c0=uiOnly||a=="undo"?null:s,sig0=c0?seasonSig(c0):"";
  if(a=="cfg"){s.cfg[dk]=+dv;if(isLg(s.cfg)&&dk=="N")s.cfg.gs=s.cfg.N;if(dk=="N"||dk=="gs")s.G=null;fixC(s.cfg);syncCupTag(s)}
  else if(a=="tmpl"){const p=TPL[+dv],wasUcl=isUcl(s.cfg),wasPre=CUP_PRESETS.some(x=>cupPresetOn(s.cfg,s.rl,x));delete s.cfg.ucl;delete s.cfg.sw;delete s.cfg.lm;delete s.cup;if(wasPre||wasUcl){s.rl=cp(DEFR)}if(p[4]===0&&p[2]===p[3]){s.cfg.lg=1;if(!LGN.includes(s.cfg.N))s.cfg.N=p[2];s.cfg.gs=s.cfg.N;s.cfg.q=0;st.cust=true}else{delete s.cfg.lg;s.cfg.N=p[2];s.cfg.gs=p[3];s.cfg.q=p[4];if(wasUcl||wasPre){s.cfg.gl=1;s.cfg.kl=1;s.cfg.fl=1}}s.G=null;s.ucl=null;fixC(s.cfg)}
  else if(a=="loopgo")un=loopGo();
  else if(a=="lhc")st.lhc=+dv;
  else if(a=="dgg")st.dgg=dv;
  else if(a=="rkg")st.rkg=dv;
  else if(a=="kkg")st.kkg=dv;
  else if(a=="lkt")st.lkt=+dv;
  else if(a=="mgr")st.mgr=dv;
  else if(a=="ovg")st.ovg=dv;
  else if(a=="lkg"){const cur_=(b.dataset.sel||"").split("|").filter(Boolean),has=cur_.includes(dv);if(!has&&cur_.length>=LOOP_LINE){ntf(`En fazla ${LOOP_LINE} kulüp seçebilirsin`);return}else st.lkg=has?cur_.filter(n=>n!==dv):cur_.concat(dv)}
  else if(a=="gzc")st.gzc=+dv;
  else if(a=="gzp")st.gzp=+dv;
  else if(a=="loopclean"){const ids=store.seasons.filter(x=>isBlank(x)&&x.id!==store.cur).map(x=>x.id);
    ask(ids.length+" boş sezon silinsin mi? Çöp kutusuna taşınır, kalan sezonlar yeniden numaralanır.",()=>{ids.forEach(i=>delSeason(i));loopRenumber();save();render();return"Boş sezonlar temizlendi"});render();return}
  else if(a=="cpreset"){const p=CUP_PRESETS[+dv];if(p){s.cfg=cp(p.cfg);fixC(s.cfg);s.rl=Object.assign(cp(DEFR),cp(p.rl));s.cup=p.id;s.G=null;s.ucl=null;un=p.name+" şablonu uygulandı"}}
  else if(a=="adv")st.adv=!st.adv;
  else if(a=="cust")st.cust=!st.cust;
  else if(a=="roall")st.roall=!st.roall;
  else if(a=="vitall")st.vitall=!st.vitall;
  else if(a=="sall")st.sall=!st.sall;
  else if(a=="iosok"){store.iosok=1;st.iosWarnDismissed=true}
  else if(a=="rstopen")st.rstopen=!st.rstopen;
  else if(a=="sysopen")st.sysopen=!st.sysopen;
  else if(a=="ptdet")st.ptdet=!st.ptdet;
  else if(a=="bksnooze"){store.bksn=Date.now()+7*864e5;un="Yedek hatırlatması 7 gün ertelendi"}
  else if(a=="hm"){st.hm=st.hm||nob();st.hm[dk]=!st.hm[dk]}
  else if(a=="umod"){st.umod=dv||"all"}
  else if(a=="uvsort"){st.uvsort=dv||"pts"}
  else if(a=="uvleg"){st.uvleg=dv||"all"}
  else if(a=="caleg"){st.caleg=dv||"all"}
  else if(a=="uhon"){st.uhon=dv||"sc"}

  else if(a=="fxw"){st.fxw=+dv}
  else if(a=="fxv"){st.fxv=dv}
  else if(a=="bkv"){st.bkv=dv}
  else if(a=="stab"){st.stab=dv}
  else if(a=="mexp"){st.mexp=st.mexp||nob();const curOpen=(id in st.mexp)?!!st.mexp[id]:(b.dataset.def==="1");st.mexp[id]=!curOpen}
  else if(a=="simw"){const msg=simNextWeek(s);if(msg&&msg.startsWith("Önce")){ask(msg);render();return}un=msg}
  else if(a=="simu"){if(koLocked(s)){ask(KO_LOCK_MSG);render();return}const sim0=ensureSim(s),hasKo0=Object.keys(sim0.ko||{}).some(rd=>Array.isArray(sim0.ko[rd])&&sim0.ko[rd].length);if(hasKo0){ask(`${sim0.w}. hafta simülasyonunu geri alırsan kurulu olan eleme ağacı da sıfırlanacak. Devam edilsin mi?`,()=>simUndoWeek(s));render();return}un=simUndoWeek(s)}
  else if(a=="simko"){const msg=simKoStage(s,true);if(msg&&msg.startsWith("Önce")){ask(msg);render();return}un=msg}
  else if(a=="simallko"){const msg=simKoStage(s,false);if(msg&&msg.startsWith("Önce")){ask(msg);render();return}un=msg}
  else if(a=="fintrn"){const msg=finishTournament(s);if(msg&&msg.startsWith("Turnuvayı sonlandırmak")){ask(msg);render();return}un=msg}
  else if(a=="tropen"){st.trm=st.trm==dk?null:dk;setTimeout(()=>{const el=$("trinp");if(el)el.focus()},30)}
  else if(a=="trclose")st.trm=null;
  else if(a=="tradd"){const inp=$("trinp"),v=inp?inp.value.trim().slice(0,30):"";if(!v)return;const fnd=sqFindAny(v),nm=fnd?fnd.p.n:v;ensureMgls(st.mg||0);if(dk&&dk.startsWith("sc:")){const gi=+dk.split(":")[1];if(st.mgls[gi]){st.mgls[gi].sc=nm;st.mgls[gi].as=""}}else if(dk&&dk.startsWith("as:")){const gi=+dk.split(":")[1];if(st.mgls[gi]&&nz(st.mgls[gi].sc)!==nz(nm))st.mgls[gi].as=nm}else if(dk=="mom")st.mmom=nm;syncGlsToMaps();st.trm=null;st.glsel=null}
  else if(a=="bkadv")st.bkadv=!st.bkadv;
  else if(a=="madv"){st.madv=!st.madv}
  else if(a=="mmeta")st.mmeta=!st.mmeta;
  else if(a=="man")st.man=!st.man;
  else if(a=="qs"){if(!qOk(s)){ask("Maç girmek için önce kurulumu, takım seçimini ve kurayı tamamla.");render();return}const nxtRd=autoStage(s);if(isUcl(s.cfg)&&nxtRd==="Son 16"&&getAutoKoOpponent(s,"Son 16")==null){const po=(s.sim&&s.sim.ko&&s.sim.ko["Play-Off"])||[];if(po.length&&po.some(p=>p.w==null)){ask("Son 16 rakibin henüz belli değil. Önce Play-Off turunu simüle etmelisin.");render();return}}st.qs=true;st.med=null;st.trtm=null;st.mrd=nxtRd;st.mg=0;st.mo=0;st.mgls=[];st.msc=nob();st.mas=nob();st.mmom="";st.mop=null;st.mlg=null;st.mu=0;st.mp=undefined;st.mpf=0;st.mpa=0;st.trm=null;st.glsel=null;st.madv=false;st.mmeta=st.man=false;st.mst=defMst();sfx("kickoff")}
  else if(a=="medit"){const m=s.mt.find(x=>x.id==id);if(!m)return;st.med=m.id;st.qs=true;st.trtm=null;st.mrd=m.rd;st.mop=m.opp!=null&&T[m.opp]?m.opp:ixOf(m.on);st.mlg=m.lg||null;st.mg=m.gf||0;st.mo=m.ga||0;st.mu=m.et?1:0;st.mp=m.pf!=null&&m.pa!=null?1:0;st.mpf=m.pf||0;st.mpa=m.pa||0;st.mgls=glsFromLegacy(m,m.gf||0);syncGlsToMaps();st.mmom=m.mom||"";st.trm=null;st.glsel=null;st.madv=!!m.stats;st.mmeta=st.man=false;st.mst=Object.assign(defMst(),m.stats?Object.fromEntries(Object.entries(m.stats).map(([k,v])=>[k,v!=null?String(v):""])):{})}
  else if(a=="mall")st.mall=!st.mall;
  else if(a=="qx"){st.qs=false;st.med=null;st.glsel=null}
  else if(a=="gofin")st.tab=1;
  else if(a=="undo"){badgeClose();if(st.snap){const was=new Map(store.seasons.map(x=>[x.id,seasonSig(x)]));lastSavedRaw=st.snap;store=JSON.parse(st.snap);norm();sync();store.seasons.forEach(x=>{if(was.has(x.id)&&was.get(x.id)!==seasonSig(x))x.ut=Date.now()})}hideToast()}
  else if(a=="mg"){st.mg=Math.max(0,(st.mg||0)+ +b.dataset.d);st.bump="mg";st.bumpUp=+b.dataset.d>0;ensureMgls(st.mg);if(+b.dataset.d>0)sfx("goal")}
  else if(a=="mo"){st.mo=Math.max(0,(st.mo||0)+ +b.dataset.d);st.bump="mo";st.bumpUp=+b.dataset.d>0;if(+b.dataset.d>0)sfx("goal")}
  else if(a=="mu")st.mu=st.mu?0:1;
  else if(a=="mp"){st.mp=st.mp?0:1;if(st.mp)st.mu=1}
  else if(a=="mpf")st.mpf=Math.max(0,(st.mpf||0)+ +b.dataset.d);
  else if(a=="mpa")st.mpa=Math.max(0,(st.mpa||0)+ +b.dataset.d);
  else if(a=="glsc"){const gi=+b.dataset.g,n=b.dataset.n;if(!n)return;ensureMgls(st.mg||0);if(st.mgls[gi]){st.mgls[gi].sc=n;st.mgls[gi].na=false;if(isKK(n)||nz(st.mgls[gi].as)===nz(n))st.mgls[gi].as="";syncGlsToMaps();st.trm=null;st.glsel=null}}
  else if(a=="glas"){const gi=+b.dataset.g,n=b.dataset.n;if(!n)return;ensureMgls(st.mg||0);if(st.mgls[gi]&&st.mgls[gi].sc&&!isKK(st.mgls[gi].sc)&&nz(st.mgls[gi].sc)!==nz(n)){st.mgls[gi].as=n;st.mgls[gi].na=false;syncGlsToMaps();st.trm=null;st.glsel=null}}
  else if(a=="glasno"){const gi=+b.dataset.g;ensureMgls(st.mg||0);if(st.mgls[gi]){st.mgls[gi].as="";st.mgls[gi].na=true;syncGlsToMaps();st.trm=null;st.glsel=null}}
  else if(a=="glasopen"){const gi=+b.dataset.g;ensureMgls(st.mg||0);if(st.mgls[gi]){st.mgls[gi].na=false}}
  else if(a=="glclr"){const gi=+b.dataset.g;ensureMgls(st.mg||0);if(st.mgls[gi]){st.mgls[gi]={sc:"",as:"",na:false};syncGlsToMaps()}}
  else if(a=="glasclr"){const gi=+b.dataset.g;ensureMgls(st.mg||0);if(st.mgls[gi]){st.mgls[gi].as="";st.mgls[gi].na=false;syncGlsToMaps()}}
  else if(a=="glsel"){st.glsel=st.glsel===dk?null:dk}
  else if(a=="motmchip"){st.mmom=b.dataset.n||"";st.trm=null;st.glsel=null}
  else if(a=="scdot"){scSelect(b,dk,i);return}
  else if(a=="mdpos"){if(s&&s.my!=null&&!isNaN(i)&&T[i]){mkImg("matchday",{x:s,opp:i,rd:dv||"Grup",lg:+(dk||0),name:`${T[s.my].n}-${T[i].n}`})}return}
  else if(a=="msave"){const op=st.mop;if(op==null)return;
    if(st.mrd==="Grup"){
      const maxGl=s.cfg.gl||1,playedVsOp=(s.mt||[]).filter(m=>m.id!==st.med&&m.rd==="Grup"&&m.opp===op).length;
      if(playedVsOp>=maxGl){ask(`${T[op].n} ile bu aşamadaki ${maxGl} maç hakkını zaten tamamladın. Sıradaki rakibini seç veya mevcut maçı düzenle.`);render();return}
      if(isUcl(s.cfg)&&!st.med){
        const nxU=uclNextMatch(s);
        if(nxU&&op!==nxU.opp){ask(`${swName(s.cfg)} ${nxU.w}. hafta fikstüründeki rakibin ${T[nxU.opp].n}. Tablonun kaymaması için maçları hafta sırasıyla girmelisin.`);render();return}
      }
    }else{
      const LG0=legInfo(s);
      if(!st.med){
        const rdCnt=(s.mt||[]).filter(m=>m.rd===st.mrd).length;
        if(rdCnt>=LG0.L){ask(`${st.mrd} turundaki ${LG0.L} maç hakkını zaten tamamladın. Mevcut maçı İstat. › Maçlar ekranından düzenleyebilirsin.`);render();return}
      }
      const pv0=(s.mt||[]).filter(m=>m.id!==st.med&&m.opp===op&&m.rd===st.mrd&&m.lg!==LG0.lg);
      const isDecidingLeg=LG0.L===1||(LG0.L>1&&LG0.lg===LG0.L&&pv0.length>=LG0.L-1);
      if(isDecidingLeg){
        const totF=pv0.reduce((a,m)=>a+(+m.gf||0),0)+(st.mg||0);
        const totA=pv0.reduce((a,m)=>a+(+m.ga||0),0)+(st.mo||0);
        if(totF===totA&&(!st.mp||(st.mpf||0)===(st.mpa||0))){
          ask(`Eleme turunda (${st.mrd}) toplam skor eşit (${totF}–${totA}). Turu geçen takımı belirlemek için Penaltılar (P) seçeneğini açıp kazanan penaltı skorunu girmelisin.`);
          render();return;
        }
      }
    }
    ensureMgls(st.mg||0);
    if(st.trm){const inp=$("trinp"),tv=inp?inp.value.trim().slice(0,30):"";if(tv){const fnd=sqFindAny(tv),nm=fnd?fnd.p.n:tv;if(st.trm.startsWith("sc:")){const gi=+st.trm.split(":")[1];if(st.mgls[gi]){st.mgls[gi].sc=nm;st.mgls[gi].as=""}}else if(st.trm.startsWith("as:")){const gi=+st.trm.split(":")[1];if(st.mgls[gi]&&nz(st.mgls[gi].sc)!==nz(nm))st.mgls[gi].as=nm}else if(st.trm=="mom")st.mmom=nm;syncGlsToMaps()}st.trm=null}
    syncGlsToMaps();
    const isKO=st.mrd!="Grup";
    let allowP=false,leg1TieNote="";
    if(isKO){
      const LGp=legInfo(s),pvp=(s.mt||[]).filter(m=>m.id!==st.med&&m.opp===op&&m.rd===st.mrd&&m.lg!==LGp.lg);
      const totFp=pvp.reduce((a,m)=>a+(+m.gf||0),0)+(st.mg||0),totAp=pvp.reduce((a,m)=>a+(+m.ga||0),0)+(st.mo||0);
      const decLeg=LGp.L===1||(LGp.L>1&&LGp.lg===LGp.L&&pvp.length>=LGp.L-1);
      allowP=decLeg&&totFp===totAp&&!!st.mp;
      if(!decLeg&&LGp.L>1&&pvp.length>=LGp.L-1&&totFp===totAp){
        const l2=pvp[pvp.length-1];
        if(!(l2&&l2.pf!=null&&l2.pa!=null&&l2.pf!==l2.pa))leg1TieNote=" · toplam eşitlendi, 2. maça penaltı ekle";
      }
    }
    const et=isKO&&(st.mu||allowP)?1:0,pf=allowP?(st.mpf||0):null,pa=allowP?(st.mpa||0):null;
    const oldM=st.med?s.mt.find(x=>x.id==st.med):null;
    const csr=cleanStatsW(st.mst),mStats=csr.s;st.stwarn=csr.warns.length?csr.warns.join(" · "):null;
    const cleanGls=(st.mgls||[]).slice(0,st.mg||0).filter(g=>g&&g.sc).map(g=>({sc:g.sc,as:isKK(g.sc)?"":(g.as||"")}));
    const m={id:oldM?oldM.id:Date.now(),opp:op,on:T[op].n,rd:st.mrd,lg:legInfo(s).lg,gf:st.mg||0,ga:st.mo||0,et,pf,pa,gls:cleanGls,sc:toNob(Object.fromEntries(Object.entries(st.msc||{}).filter(e=>e[1]>0))),as:toNob(Object.fromEntries(Object.entries(st.mas||{}).filter(e=>e[1]>0))),mom:st.mmom||"",stats:mStats};
    {const pr=oldM&&oldM.pr?oldM.pr:(predict(s,op)?[predict(s,op).w,predict(s,op).d,predict(s,op).l]:null);if(pr)m.pr=pr;if(oldM&&oldM.imp&&oldM.opp===m.opp&&oldM.rd===m.rd&&oldM.gf===m.gf&&oldM.ga===m.ga&&oldM.pf===m.pf&&oldM.pa===m.pa)m.imp=oldM.imp}
    {const sqO=squadOf(op),nO=m.ga||0,old=oldM&&oldM.opp===op&&Array.isArray(oldM.og)?oldM.og.slice(0,nO):[];
      const need=nO-old.length;
      if(need>0&&sqO.length){const ix=simGoalAssign(op,need),as=simAssistsFor(op,ix);ix.forEach((v,k)=>old.push({sc:sqO[v].n,as:as[k]>=0&&sqO[as[k]]?sqO[as[k]].n:""}))}
      m.og=old;
      if(!m.mom){
        LU_NOW={ti:s.my,p:(oldM?oldM.xi:(luOf(s)||{}).p)};
        const am=typeof autoMatchMom==="function"?autoMatchMom(s.my,op,m.gf,m.ga,cleanGls,old,pf,pa):null;
        if(am&&am.ti===s.my){m.mom=am.n;m.omom=""}
        else if(am&&am.ti===op){m.omom=am.n}
        else{m.omom=pickOppMom(op,old,m.gf,m.ga)||""}
      }else{m.omom=""}}
    LU_NOW=null;if(!s._coop)luStamp(s,m,oldM);
    [...Object.keys(m.sc),...Object.keys(m.as),...(m.mom?[m.mom]:[])].forEach(n=>getOrAddPl(s,n));
    const sim=ensureSim(s),totW=totWeeks(s.cfg);
    const hasKo=Object.keys(sim.ko||{}).some(rd=>Array.isArray(sim.ko[rd])&&sim.ko[rd].length);
    const RDs=isLg(s.cfg)?[]:rds(s.cfg).filter(r=>r!=="Grup");
    let warnMsg="",plan="none",planIdx=-1,planRdIdx=-1;
    if(oldM&&oldM.rd==="Grup"){
      const uclW=isUcl(s.cfg)?uclWeekOfOpp(s,oldM.opp):0;
      const grpIdx=uclW>0?(uclW-1):(s.mt||[]).filter(x=>x.rd==="Grup").findIndex(x=>x.id==oldM.id);
      if((oldM.opp!==op||st.mrd!=="Grup")&&grpIdx>=0&&sim.w>grpIdx){
        plan="rollback";planIdx=grpIdx;
        warnMsg=`${grpIdx+1}. hafta maçının rakibini veya aşamasını değiştirirsen ${grpIdx+1}. haftadan sonraki simüle edilmiş haftalar${hasKo?" ve eleme ağacı":""} sıfırlanacak. Devam edilsin mi?`;
      }else if((oldM.gf!==m.gf||oldM.ga!==m.ga)&&!isLg(s.cfg)&&s.G&&s.my!=null&&hasKo){
        const gi=s.G.findIndex(g=>g.includes(s.my));
        if(gi>=0){
          const qMax=isUcl(s.cfg)?24:(s.cfg.q||2),oldQ=((s.gqs&&s.gqs[gi])||[]).slice(0,qMax);
          const oIdx=s.mt.indexOf(oldM),bak=s.mt[oIdx];
          s.mt[oIdx]=m;const newRows=calcGroupTable(s,gi);s.mt[oIdx]=bak;
          const newQ=newRows.slice(0,qMax).map(r=>r.ti);
          if(oldQ.length===newQ.length&&oldQ.some((v,k)=>v!==newQ[k])){
            plan="rebracket";planIdx=gi;
            warnMsg="Bu skoru değiştirince grup sıralaması ve gruptan çıkanlar değişiyor. Mevcut eleme ağacı yeni sıralamaya göre sıfırlanıp yeniden kurulacak. Devam edilsin mi?";
          }else{plan="resync_grp";planIdx=gi}
        }
      }
    }else if(oldM&&oldM.rd!=="Grup"&&hasKo){
      const rIdx=RDs.indexOf(oldM.rd);
      const laterHas=rIdx>=0&&RDs.slice(rIdx+1).some(rd=>Array.isArray(sim.ko[rd])&&sim.ko[rd].some(p=>p&&p.w!=null));
      if(laterHas&&(oldM.gf!==m.gf||oldM.ga!==m.ga||oldM.pf!==m.pf||oldM.pa!==m.pa||oldM.opp!==op||oldM.rd!==m.rd)){
        plan="ko_trim";planRdIdx=rIdx;
        warnMsg=`Bu eleme maçını (${oldM.rd}) değiştirirsen sonraki turlardaki simüle edilmiş eşleşmeler sıfırlanacak. Devam edilsin mi?`;
      }
    }
    if((plan==="rollback"||plan==="rebracket")&&koLocked(s)){ask(KO_LOCK_MSG);render();return}
    const doCommit=()=>{
      let noteExtra="";
      const preMc=(!oldM&&!s.res&&s.G&&typeof mcQuickSync==="function")?mcQuickSync(s,120,true):null;
      if(preMc&&!preMc.done&&!preMc.elim)s.pSnap={ch:preMc.ch,q:preMc.q,po:preMc.po,top3:preMc.top3,fin:preMc.fin,nextRd:preMc.nextRd,curKoRd:preMc.curKoRd||"",qLbl:preMc.qLbl};
      if(plan==="rollback"&&planIdx>=0){
        Object.keys(sim.gm).forEach(gi=>{if(Array.isArray(sim.gm[gi]))sim.gm[gi].length=Math.min(sim.gm[gi].length,planIdx)});
        sim.w=planIdx;sim.ko=nob();
        if(sim.w<totW){s.gqs=nob();s.gq=null;s.grk=null;st.grk=null}
        noteExtra=" · ilgili hafta simülasyonu geri alındı";
      }
      if(oldM)s.mt[s.mt.indexOf(oldM)]=m;else s.mt.push(m);
      if((plan==="rebracket"||plan==="resync_grp")&&planIdx>=0){
        const rows=calcGroupTable(s,planIdx),qMax=isUcl(s.cfg)?24:(s.cfg.q||2);
        s.gqs=s.gqs||nob();s.gqs[planIdx]=rows.slice(0,qMax).map(r=>r.ti);
        const myRk=rows.findIndex(r=>r.ti===s.my)+1;
        if(myRk>0){s.grk=myRk;st.grk=myRk;s.gq=myRk<=qMax?1:null}
        if(plan==="rebracket"){initKoBracket(s,true);noteExtra=" · eleme ağacı yeni sıralamaya göre yeniden kuruldu"}
      }else if(plan==="ko_trim"&&planRdIdx>=0){
        if(isUcl(s.cfg)&&RDs[planRdIdx]==="Play-Off"){
          resetUclR16Results(s);
          for(let k=planRdIdx+2;k<RDs.length;k++)delete sim.ko[RDs[k]];
        }else{
          for(let k=planRdIdx+1;k<RDs.length;k++)delete sim.ko[RDs[k]];
        }
        noteExtra=" · sonraki eleme turları sıfırlandı";
      }
      if(oldM&&isLg(s.cfg)&&s.G&&s.my!=null){
        const rows=calcGroupTable(s,0),myRk=rows.findIndex(r=>r.ti===s.my)+1;
        if(myRk>0){s.grk=myRk;st.grk=myRk}
      }
      const des=matchDeserve(m);
      mApply(s);syncUserMatchesToBracket(s);rebuildSimScorers(s);
      let mcNote="";
      if(preMc&&!preMc.done&&!preMc.elim&&typeof mcQuickSync==="function"){
        const postMc=mcQuickSync(s,120,true);
        if(postMc){
          const dch=postMc.ch-preMc.ch;
          let dq=0,ql="Tur";
          if(preMc.inGrp){
            if(preMc.ucl){
              if(preMc.q+preMc.po>=95){
                const pQ=postMc.inGrp?postMc.q:(postMc.elim?0:100);
                dq=pQ-preMc.q;ql="İlk 8";
              }else{
                const p24=postMc.inGrp?(postMc.q+postMc.po):(postMc.elim?0:100);
                dq=p24-(preMc.q+preMc.po);ql="İlk 24";
              }
            }else if(preMc.lg){
              if(preMc.top3>=95){dq=0;ql="Kupa"}
              else{dq=postMc.top3-preMc.top3;ql="İlk 3"}
            }else{
              const pQ=postMc.inGrp?postMc.q:(postMc.elim?0:100);
              dq=pQ-preMc.q;ql="Tur";
            }
          }else{
            if(m.rd===RN[2]){dq=0;ql="Kupa"}
            else{
              ql=m.rd===RN[4]?"Final":"Tur";
              const baseR=m.rd===RN[4]?preMc.fin:preMc.nextRd;
              if(postMc.elim)dq=-baseR;
              else if(postMc.done||(postMc.curKoRd&&postMc.curKoRd!==preMc.curKoRd))dq=100-baseR;
              else dq=(m.rd===RN[4]?postMc.fin:postMc.nextRd)-baseR;
            }
          }
          m.imp={dq:Math.round(dq),dch:Math.round(dch),ql};
          if(Math.abs(m.imp.dq)>=4)mcNote=` · ${ql} ${m.imp.dq>0?"+":"−"}%${Math.abs(m.imp.dq)}`;
          else if(Math.abs(m.imp.dch)>=3)mcNote=` · Kupa ${m.imp.dch>0?"+":"−"}%${Math.abs(m.imp.dch)}`;
        }
      }
      if(s.res){const sn=snapshotSeasonAwards(s);if(sn.topG)s.res.topG=sn.topG;if(sn.mvp)s.res.mvp=sn.mvp;if(sn.tots)s.res.tots=sn.tots;if(isLg(s.cfg)||s.res.st===0){const gp=grpPts(s);if(gp!=="")s.res.pts=gp}}
      st.med=null;st.mg=0;st.mo=0;st.mu=0;st.mp=undefined;st.mpf=0;st.mpa=0;st.mgls=[];st.msc=nob();st.mas=nob();st.mmom="";st.mop=null;st.mlg=null;st.qs=false;st.glsel=null;st.madv=false;st.mst=defMst();
      const msg=(oldM?"Güncellendi · ":"Kaydedildi · ")+m.on+" "+mscTxt(m)+noteExtra+leg1TieNote+mcNote+(des&&des.k!="fair"?" · "+des.t:"")+(st.stwarn?" ("+st.stwarn+")":"");
      st.stwarn=null;
      if(!oldM){sfx("full");const df=m.gf-m.ga,pw=pf!=null&&pa!=null&&pf>pa;st.fw=df>0?(df>=3?3:df==2?2:1):(pw?2:0);st.end={s,m}}
      return msg;
    };
    if(!warnMsg&&s.res){warnMsg=`${s.name} tamamlanmış bir sezon. Bu maçı değiştirirsen sezon ödülleri ve arşiv özetleri güncellenecek. Devam edilsin mi?`}
    if(warnMsg){ask(warnMsg,doCommit);render();return}
    un=doCommit();}
  else if(a=="mdel"){const m=s.mt.find(x=>x.id==id);if(m){
    const sim=ensureSim(s),totW=totWeeks(s.cfg);
    const hasKo=Object.keys(sim.ko||{}).some(rd=>Array.isArray(sim.ko[rd])&&sim.ko[rd].length);
    const uclWDel=m.rd==="Grup"&&isUcl(s.cfg)?uclWeekOfOpp(s,m.opp):0;
    const grpIdx=m.rd==="Grup"?(uclWDel>0?(uclWDel-1):(s.mt||[]).filter(x=>x.rd==="Grup").findIndex(x=>x.id==id)):-1;
    const RDs=isLg(s.cfg)?[]:rds(s.cfg).filter(r=>r!=="Grup");
    const koIdx=m.rd!=="Grup"?RDs.indexOf(m.rd):-1;
    const willRollGrp=grpIdx>=0&&sim.w>grpIdx;
    const willTrimKo=koIdx>=0&&RDs.slice(koIdx+1).some(rd=>Array.isArray(sim.ko[rd])&&sim.ko[rd].some(p=>p&&p.w!=null));
    const doDel=()=>{
      s.delM=Array.from(new Set([...(s.delM||[]),m.id]));
      s.mt=s.mt.filter(x=>x.id!=id);
      delete s.pSnap;
      let extra="";
      if(willRollGrp){
        Object.keys(sim.gm).forEach(gi=>{if(Array.isArray(sim.gm[gi]))sim.gm[gi].length=Math.min(sim.gm[gi].length,grpIdx)});
        sim.w=grpIdx;sim.ko=nob();
        if(sim.w<totW){s.gqs=nob();s.gq=null;s.grk=null;st.grk=null}
        rebuildSimScorers(s);extra=" · ilgili hafta simülasyonu geri alındı";
      }else if(willTrimKo){
        if(isUcl(s.cfg)&&RDs[koIdx]==="Play-Off"){
          resetUclR16Results(s);
          for(let k=koIdx+2;k<RDs.length;k++)delete sim.ko[RDs[k]];
        }else{
          for(let k=koIdx+1;k<RDs.length;k++)delete sim.ko[RDs[k]];
        }
        rebuildSimScorers(s);extra=" · sonraki eleme turları sıfırlandı";
      }
      mApply(s);if(s.G&&!isLg(s.cfg))syncUserMatchesToBracket(s);
      if(s.res){const sn=snapshotSeasonAwards(s);if(sn.topG)s.res.topG=sn.topG;if(sn.mvp)s.res.mvp=sn.mvp;if(sn.tots)s.res.tots=sn.tots;if(isLg(s.cfg)||s.res.st===0){const gp=grpPts(s);s.res.pts=gp===""?0:gp}}
      return "Maç silindi"+extra;
    };
    if(willRollGrp&&koLocked(s)){ask(KO_LOCK_MSG);render();return}
    if(willRollGrp){
      ask(`${grpIdx+1}. hafta maçını (${m.on}) silersen ${grpIdx+1}. haftadan sonraki simüle edilmiş haftalar${hasKo?" ve eleme ağacı":""} sıfırlanacak. Silinsin mi?`,doDel);
      render();return;
    }else if(willTrimKo){
      ask(`${m.rd} maçını (${m.on}) silersen sonraki turlardaki simüle edilmiş eşleşmeler sıfırlanacak. Silinsin mi?`,doDel);
      render();return;
    }else if(s.res){
      ask(`${s.name} tamamlanmış bir sezon. «${m.on}» maçını silersen sezon özetleri yeniden hesaplanacak. Silinsin mi?`,doDel);
      render();return;
    }
    ask(`«${m.on}» maçı (${mscTxt(m)}) silinsin mi?`,doDel);
    render();return;}}
  else if(a=="kurag"){mkImg("kura",s);return}
  else if(a=="kog"){mkImg("ko",s);return}
  else if(a=="totsg"){mkImg("tots",store.seasons.find(y=>y.id==id)||s);return}
  else if(a=="totsv"){st.totsv=id}
  else if(a=="guide"){st.guide=true}
  else if(a=="cmpsw"){const S=store.seasons;if(S.length>=2){const curA=(S.find(x=>x.id==st.ca)||S[0]).id,curB=(S.find(x=>x.id==st.cb)||S.find(x=>x.id!==curA)||S[1]).id;st.ca=curB;st.cb=curA}}
  else if(a=="karne"){mkImg("karne",store.seasons.find(y=>y.id==id)||s);return}
  else if(a=="mkart"){const q=findM(id);if(!q)return;mkImg("mac",q);return}
  else if(a=="dgposter"){mkImg("dongu",{c:+dv,name:"d"+dv});return}
  else if(a=="kariyer"){mkImg("kariyer",{name:"ozet"});return}
  else if(a=="efsaneler"){const em=dv||st.caleg||"all";const nm=em==="ucl"?"sl-11":em==="uel"?"al-11":em==="uecl"?"kl-11":em==="cup"?"kupa-11":em==="lg"?"lig-11":"kariyer-11";mkImg("efsaneler",{mode:em,name:nm});return}
  else if(a=="uvefsaneler"){const em=dv||st.uvleg||"all";const nm=em==="ucl"?"evren-sl-11":em==="uel"?"evren-al-11":em==="uecl"?"evren-kl-11":em==="cup"?"evren-kupa-11":em==="lg"?"evren-lig-11":"evren-11";mkImg("uvefsaneler",{mode:em,name:nm});return}
  else if(a=="imgpg"){if(st.img&&Array.isArray(st.img.pages)&&st.img.pages[+dv]){st.img.pg=+dv;st.img.anim=false;st.img.msg=""}}
  else if(a=="shimg"){const im=st.img;if(!im)return;
    const curP=(Array.isArray(im.pages)&&im.pages[im.pg||0])||im;
    try{const f=new File([curP.blob],curP.name,{type:"image/png"});if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f]}).catch(()=>{});return}}catch(e){elog("paylas",e&&e.message,"shimg")}
    im.msg="Bu tarayıcı doğrudan paylaşmayı desteklemiyor. İndir düğmesini kullan ya da görsele basılı tutup kaydet.";render();return}
  else if(a=="gmode"){const m=+dv;delete s.cfg.ucl;delete s.cfg.sw;delete s.cfg.lm;delete s.cup;s.ucl=null;if(m==2){s.cfg.lg=1;if(!LGN.includes(s.cfg.N))s.cfg.N=16;s.cfg.gs=s.cfg.N;s.cfg.q=0}else{delete s.cfg.lg;if(![4,8,16,32,64].includes(s.cfg.N))s.cfg.N=16;s.cfg.gs=m?(s.cfg.gs&&s.cfg.gs<s.cfg.N?s.cfg.gs:4):0;if(!s.cfg.q)s.cfg.q=2}s.G=null;fixC(s.cfg)}
  else if(a=="rl"){s.rl[dk]=dv;syncCupTag(s)}
  else if(a=="xc"){const x=s.rl.xc,j=x.indexOf(dv);if(j<0)x.push(dv);else x.splice(j,1);syncCupTag(s)}
  else if(a=="xcall"){s.rl.xc=[];syncCupTag(s)}
  else if(a=="tel")st.te=!st.te;
  else if(a=="tpl")st.tp=!st.tp;
  else if(a=="ht"){st.ht=dv;if(dv=="d"&&typeof duelSyncNow==="function")setTimeout(()=>duelSyncNow(true),60)}
  else if(a=="hmod")st.hmod=dv;
  else if(a=="sfm")st.sfm=dv;
  else if(a=="sfr")st.sfr=dv;
  else if(a=="sv")st.sv=dv;
  else if(a=="upchk"){st.uchk="Denetleniyor…";st.swFail=false;render();(SWR?SWR.update():Promise.reject()).then(()=>new Promise(r=>setTimeout(r,2500))).then(()=>{st.uchk=upMsg(SWR);render()}).catch(()=>{st.uchk=SWR?"Denetlenemedi, çevrimdışı olabilirsin.":"Bu tarayıcıda otomatik güncelleme yok.";render()});return}
  else if(a=="errcp"){const t=errReport(),fb=()=>{st.rep=t;render()};try{navigator.clipboard.writeText(t).then(()=>ntf("Hata raporu kopyalandı")).catch(fb)}catch(e){fb()}return}
  else if(a=="elclr"){safeCall(()=>localStorage.removeItem(ELK));st.rep=null;render();ntf("Hata günlüğü temizlendi");return}
  else if(a=="sfopen")st.sfopen=!st.sfopen;
  else if(a=="sfx"){st.sfm="all";st.sfr="all";st.sft="";st.sfc="";st.sfq="";st.sall=false}
  else if(a=="sfqclr"){st.sfq="";st.sall=false;setTimeout(()=>{const e=$("sfq");if(e)e.focus()},20)}
  else if(a=="ro")st.ro=st.ro==dv?null:dv;
  else if(a=="mot")store.motion=+dv;
  else if(a=="qdraw")store.quick=+dv;
  else if(a=="cupbg")store.cupBg=+dv;
  else if(a=="lock"){
    if(s.loop)loopApplyCfg(s);
    const A=s.loop?s.cfg.N:avail(s);
    if(A<s.cfg.N)ask("Kurallara uyan yeterli takım yok ("+A+"/"+s.cfg.N+"). Kuralları gevşet veya takım sayısını azalt.");
    else{s.P=s.loop?s.loop[LOOP_LBL[s.loop.k]].map(n=>ixOf(n)):chooseP(s);s.sn=snapOf(s);s.dn=0;s.lk=true;s.G=null;s.my=null;st.mode=null;st.te=false;sync();st.tab=1}}
  else if(a=="unlock"){if(hasData(s)){ask("Kurulum açılırsa takım ve kura silinir. Bu sezonun "+(s.mt||[]).length+" maçı, takım istatistikleri, oyuncu listesi ve sonucu da sıfırlanır. Devam edilsin mi?",()=>doUnlock(s));render();return}un=doUnlock(s)}
  else if(a=="chteam"){if(hasData(s)){ask("Takım ve kura sıfırlanır. Bu sezonun "+(s.mt||[]).length+" maçı, takım istatistikleri, oyuncu listesi ve sonucu da silinir. Devam edilsin mi?",()=>doReset(s));render();return}un=doReset(s)}
  else if(a=="dcancel"){st.dr=null;st.k=0}
  else if(a=="new"){if(s.G){ask("Kura onaylandı. Yeniden çekmek için önce kurayı sıfırla.");render();return}st.dr=withSn(s,()=>isUcl(s.cfg)?genUclDraw(s):genDraw(s,1500,1));st.k=0;if(st.dr)s.dn=(s.dn||0)+1;else ask("Bu kurallarla kura üretilemedi. Kurulumda ülke sınırını gevşetip tekrar dene.")}
  else if(a=="next"){st.k++;const q=st.dr&&st.dr.seq[st.k-1];if(q&&q[0]===s.my){safeCall(()=>navigator.vibrate&&navigator.vibrate([70,50,140]))}}
  else if(a=="all"&&st.dr)st.k=st.dr.seq.length;
  else if(a=="use"){if(!st.dr||s.G)return;if(st.dr.ucl){s.G=st.dr.G;s.ucl={pots:st.dr.pots,fx:st.dr.rounds};s.fxMix=1}else{s.G=mixG(s,st.dr.G);s.fxMix=1}const isDE=!s.cfg.gs&&!isLg(s.cfg)&&!isUcl(s.cfg);if(isDE)initKoBracket(s,true);sync();st.tab=isDE?8:3}
  else if(a=="bal"){if(s.G){ask("Kura onaylandı. Yeniden çekmek için önce kurayı sıfırla.");render();return}if(isLg(s.cfg)){s.dn=(s.dn||0)+1;s.G=[sh(s.P)];s.fxMix=1;sync();st.tab=3;un="Lig fikstürü ve tablosu oluşturuldu"}else{const d=withSn(s,()=>isUcl(s.cfg)?genUclDraw(s):genDraw(s,4000,.4,1500));if(d){s.dn=(s.dn||0)+1;if(d.ucl){s.G=d.G;s.ucl={pots:d.pots,fx:d.rounds};s.fxMix=1;un=swName(s.cfg)+" kurası kuruldu"}else{s.G=mixG(s,d.G);s.fxMix=1;un=!s.cfg.gs?"Eleme eşleşmeleri oluşturuldu":"Gruplar otomatik kuruldu"}const isDE=!s.cfg.gs&&!isUcl(s.cfg);if(isDE)initKoBracket(s,true);sync();st.tab=isDE?8:3}else ask("Bu kurallarla kura üretilemedi. Kurulumda ülke sınırını gevşetip tekrar dene.")}}
  else if(a=="yes"){const f=st.ask&&st.ask.fn,isCoopAsk=!!(st.ask&&st.ask.coop);st.ask=null;if(isCoopAsk)render();if(f){const r=await f();if(typeof r=="string")un=r}if(isCoopAsk){render();if(un)ntf(un);return}}
  else if(a=="no"){if(typeof storyClose==="function")storyClose();st.rdos=null;st.ask=null;if(typeof clrImg==="function")clrImg();else st.img=null;st.ren=null;st.imp=null;st.ti=null;st.pi=null;st.tpi=null;st.uvpi=null;st.totsv=null;st.dlLive=null;st.cpRoomDlg=false;st.guide=false;st.gs=false;st.tiq=""}
  else if(a=="uvpclose"){st.uvpi=null}
  else if(a=="uvpinfo"){st.uvpi={n:b.dataset.n||"",ti:i,uid:b.dataset.u||"",mode:dv||st.uvleg||"all"}}
  else if(a=="tpclose"){st.tpi=null}
  else if(a=="lj"){st.lj=dv}
  else if(a=="ljclose"){st.lj=null}
  else if(a=="lgopen"){st.lgp=true;st.lgq=""}
  else if(a=="lgclose"){st.lgp=false}
  else if(a=="tpinfo"){st.tpi={n:b.dataset.n||"",ti:i,sid:b.dataset.s?+b.dataset.s:cur().id}}
  else if(a=="rdos"){st.tpi=null;st.uvpi=null;st.pi=null;st.rdos=dv||null;st.rdsc="k"}
  else if(a=="story"){const q=store.seasons.find(y=>y.id==id)||s;if(typeof clrImg==="function")clrImg();storyStart(q);return}
  else if(a=="stp"){if(st.story&&!st.story.rec){st.story.paused=!st.story.paused;st.story.last=0}}
  else if(a=="stvid"){storyRecord();return}
  else if(a=="stpng"){storyPngs();return}
  else if(a=="stvsh"){if(st.story&&st.story.vid)storyShare([st.story.vid]);return}
  else if(a=="stpsh"){if(st.story&&st.story.pngs)storyShare(st.story.pngs);return}
  else if(a=="stback"){storyBack()}
  else if(a=="hxm"){st.hxm=dv}
  else if(a=="hxt"){st.hxt=dv}
  else if(a=="hxo"){st.hxo=b.getAttribute("aria-expanded")=="true"?"":dv}
  else if(a=="isig"){mkImg("isi",{name:"guc-siralamasi"});return}
  else if(a=="rdsc"){st.rdsc=dv==="s"?"s":"k"}
  else if(a=="pinfo"){st.tpi=null;st.uvpi=null;st.pi=b.dataset.n||null;st.piT=b.dataset.club!=null?+b.dataset.club:null}
  else if(a=="tinfo"){st.tpi=null;st.uvpi=null;st.ti=i;st.tiv=dv||"xi";st.tif="A";st.tiq=""}
  else if(a=="gs"){st.gs=true;st.gsq="";setTimeout(()=>{const e=$("gsq");if(e)e.focus()},60)}
  else if(a=="gsgo"){st.gs=false;st.ti=i;st.tif="A";st.tiq=b.dataset.n||"";st.tiv=b.dataset.n?"list":"xi"}
  else if(a=="tif")st.tif=dv
  else if(a=="tiv")st.tiv=dv
  else if(a=="ren"){const x=store.seasons.find(q=>q.id==id);if(!x)return;st.ren={id:x.id,v:x.name};setTimeout(()=>{const e=$("rn");if(e){e.focus();e.select()}},30)}
  else if(a=="own"){st.own=1}
  else if(a=="owno"){st.own=0}
  else if(a=="owns"){const v=($("ow").value||"").replace(/\s+/g," ").trim().slice(0,20);if(!v){$("ow").focus();return}store.owner=v;if(typeof duelLoadCfg==="function"&&typeof duelSaveCfg==="function"){const dc=duelLoadCfg();dc.name=v;duelSaveCfg(dc)}st.own=0;un="Kayıtlar "+v+" adına"}
  else if(a=="rens"){const v=($("rn").value||"").replace(/\s+/g," ").trim().slice(0,24);if(!v){$("rn").focus();return}if(st.ren&&st.ren.coop){st.ren=null;if(typeof coopRenameSeason==="function")await coopRenameSeason(v);return}const x=st.ren?store.seasons.find(q=>q.id==st.ren.id):null;if(x){if(x.name!==v)x.ut=Date.now();x.name=v;un="Sezon adı değiştirildi"}st.ren=null}
  else if(a=="mman")st.mode="man";
  else if(a=="ns"){const mkNew=()=>{st.coopMode=false;st.cpM=null;store.nx=nextNo();const n=mk(Date.now(),store.nx,s);store.seasons.push(n);store.cur=n.id;sync();st.mode=null;st.tab=7;return n.name+" başlatıldı"};if(!s.res&&(s.lk||(s.mt||[]).length)){ask(`Aktif sezon («${s.name}») henüz bitmedi. Yine de yeni bir sezon açmak istiyor musun?`,mkNew);render();return}if(!s.res&&!s.lk&&!(s.mt||[]).length&&s.my==null){ask(`«${s.name}» zaten boş ve kuruluma hazır. Yine de yeni bir boş sezon açılsın mı?`,mkNew);render();return}un=mkNew()}
  else if(a=="pick"){if(tmLock(s)||st.dr){ask("Takım kilitli. Değiştirmek için önce Takımı değiştir ya da Kurayı iptal et’i kullan.");render();return}withSn(s,()=>spin(s));return}
  else if(a=="unfin"){ask(`«${s.name}» için kaydedilen sezon sonucu silinsin mi? (Maç kayıtların korunur, turnuvayı tekrar sonlandırabilirsin.)`,()=>{s.res=null;s.uf=Date.now();return "Sezon sonucu silindi"});render();return}
  else if(a=="skip"){if(st.slot&&st.slot.done)st.slot.done();return}
  else if(a=="open"){store.cur=id;sync();st.mode=null;st.tab=7}
  else if(a=="del"){const x=store.seasons.find(q=>q.id==id);if(!x)return;
    ask((x.loop?"DİKKAT, bu bir döngü turnuvası. Silersen döngü geçmişi eksik kalır; döngü bitmeden silinen kupanın yükselme ve düşmeleri uygulanmaz. ":"")+"“"+x.name+"” silinsin mi? "+(x.mt||[]).length+" maç ve sezonun tüm kayıtları çöp kutusuna taşınır (Ayarlar › Son silinenler).",()=>delSeason(id));render();return}
  else if(a=="theme")store.theme=dv;
  else if(a=="pal")store.pal=dv;
  else if(a=="ex"){st.bkadv=true;store.tn=TN;store.v=4;st.bk=b64Enc(JSON.stringify(store))}
  else if(a=="cpb"){const t=$("bk");t.select();const legacyCopy=()=>safeCall(()=>document.execCommand("copy"));if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t.value).catch(legacyCopy)}else{legacyCopy()}if(st.bk&&t.value==st.bk){store.lb=Date.now();store.lbm=nMatch();delete store.bksn;save()}b.textContent="Kopyalandı";return}
  else if(a=="im"){const o=parseBk($("bk").value);if(o)st.imp={o,src:"yedek kodu"};else ask("Yedek kodu geçersiz.")}
  else if(a=="exf"){exportFile();return}
  else if(a=="imfb"){const e=$("imf");if(e)e.click();return}
  else if(a=="impm"&&st.imp){const o=st.imp.o;st.imp=null;un=await mergeBk(o);fixTots();await save()}
  else if(a=="impr"&&st.imp){const o=st.imp.o;st.imp=null;if(!(await snapKeep("fc26lig4_degisim_oncesi"))){ask("Yedek yüklenmedi: mevcut kayıtlar güvenliğe alınamadı (depolama dolu olabilir). Önce Kurtarma kayıtlarını sil ya da yedek al.")}else{const th=store.theme,pa=store.pal,mo=store.motion,cb0=store.cupBg,ow0=store.owner;DROP=[];store=mig(o);if(!store.owner&&ow0)store.owner=ow0;if(store.theme===undefined&&th!==undefined)store.theme=th;if(store.pal===undefined&&pa!==undefined)store.pal=pa;if(store.motion===undefined&&mo!==undefined)store.motion=mo;if(store.cupBg===undefined&&cb0!==undefined)store.cupBg=cb0;const dr=[...new Set(DROP)];DROP=[];norm();sync();fixTots();st.tab=7;un="Yedek yüklendi, mevcut kayıtlar değiştirildi"+(dr.length?" · "+dr.length+" takım güncel listede yok, atlandı":"")}}
  else if(a=="trs"){un=restoreSeason(id)}
  else if(a=="trse"){ask("Çöp kutusundaki tüm sezonlar kalıcı olarak silinsin mi?",()=>{store.trash=[]});render();return}
  else if(a=="rcv"){if(RCV.some(x=>x[0]==dk)){st.bk=(await kv.get(dk))||rcvGet(dk)||"";st.bkadv=true}}
  else if(a=="rcvx"){ask("Bu kayıt kalıcı olarak silinsin mi?",async()=>{await kv.del(dk);await refreshQuota(false)});render();return}
  else if(a=="oldlsx"){const leg=(typeof legacyLsInfo==="function")?legacyLsInfo():{hasLegacy:false,bytes:0};if(!leg.hasLegacy)return;ask("IndexedDB’ye geçiş sırasında güvenlik için tutulan eski localStorage kopyası ("+fmtBytes(leg.bytes)+") kalıcı olarak silinsin mi? Güncel IndexedDB verilerin bundan etkilenmez.",async()=>{const ok=await clearLegacyLs();await refreshQuota(false);return ok?"Eski localStorage kopyası temizlendi":"Temizlenemedi: IndexedDB ana kaydı doğrulanamadı"});render();return}
  else if(a=="rst"){ask("Tüm sezonlar, maçlar ve ayarlar silinecek. Önce yedek almanı öneririm. Devam edilsin mi?",()=>resetAll());render();return}
  else if(a.startsWith("dl")&&typeof handleDuelAction==="function"){if(await handleDuelAction(a,dv))return}
  else if(a.startsWith("cp")){if(typeof handleCoopAction==="function"){if(await handleCoopAction(a,dv,dk,i,b))return}else{ntf("Ortak mod (coop.js) yüklenemedi — sayfayı yenileyin.");return}}
  else return;
  if(!uiOnly){if(c0&&store.seasons.includes(c0)&&seasonSig(c0)!==sig0)c0.ut=Date.now();save()}render();if(!uiOnly||un)flush(un,snap);if(st.cel){st.cel=0;scrollTo(0,0);confetti()}if(st.fw){const f=st.fw;st.fw=0;fireworks(f)}if(st.end){const e=st.end;st.end=null;endCard(e.s,e.m)}if(a=="gofin"){const e=$("fincard");if(e)e.scrollIntoView({block:"start"})}
  if(a=="next"){safeCall(()=>{const e=document.querySelector(".card.hl");if(e&&e.scrollIntoView)e.scrollIntoView({block:"center",behavior:rm()?"auto":"smooth"})})}});
document.addEventListener("change",e=>{
  if(st.staleTab){ntfReload("Başka bir sekmede değişiklik yapıldı, veri kaybı yaşamamak için sayfayı yenileyin.");return}
  if(e.target&&e.target.tagName==="SELECT"&&typeof e.target.blur==="function")safeCall(()=>e.target.blur())
  hideToast();
  const d=e.target.dataset,v=e.target.value;
  if(d.rs){const s0=cur();s0.rl[d.rs]=+v;if(d.rs=="gmin"&&s0.rl.gmax<s0.rl.gmin)s0.rl.gmax=99;if(d.rs=="gmax"&&s0.rl.gmin>s0.rl.gmax)s0.rl.gmin=0;syncCupTag(s0);save();render()}
  else if(d.cprs&&typeof coopSetRuleNum==="function"){coopSetRuleNum(d.cprs,+v);return}
  else if(e.target.id=="df"){store.diff=+v;save();render()}
  else if(e.target.id=="sft"){st.sft=v;render()}
  else if(e.target.id=="sfc"){st.sfc=v;render()}
  else if(e.target.id=="ca"){st.ca=+v;render()}
  else if(e.target.id=="cb"){st.cb=+v;render()}
  else if(e.target.id=="dl_s1"){st.dlS1=v;render()}
  else if(e.target.id=="dl_s2"){st.dlS2=v;render()}
  else if(e.target.id=="dl_c1"){st.dlC1=v;render()}
  else if(e.target.id=="dl_c2"){st.dlC2=v;render()}
  else if(e.target.id=="ss"){st.coopMode=false;st.cpM=null;store.cur=+e.target.value;sync();st.mode=null;save();render()}
  else if(e.target.id=="mt"){if(tmLock(cur())||st.dr)return;if(e.target.value!==""){cur().my=+e.target.value;st.mode="man";save();render()}}
  else if(d.glsc!==undefined){const gi=+d.glsc;if(v){ensureMgls(st.mg||0);if(st.mgls[gi]){st.mgls[gi].sc=v;if(isKK(v)||nz(st.mgls[gi].as)===nz(v))st.mgls[gi].as="";syncGlsToMaps();st.trm=null;st.glsel=null}}render()}
  else if(d.glas!==undefined){const gi=+d.glas;if(v){ensureMgls(st.mg||0);if(st.mgls[gi]&&st.mgls[gi].sc&&!isKK(st.mgls[gi].sc)&&nz(st.mgls[gi].sc)!==nz(v)){st.mgls[gi].as=v;syncGlsToMaps();st.trm=null;st.glsel=null}}render()}
  else if(e.target.id=="mmom"){st.mmom=v;st.glsel=null;render()}
  else if(e.target.id=="cpmom"&&st.cpM){if(!v){st.cpM.mom="";st.cpM.gMom=""}else if(v.startsWith("g:")){st.cpM.mom="";st.cpM.gMom=v.slice(2)}else{st.cpM.mom=v.startsWith("h:")?v.slice(2):v;st.cpM.gMom=""}render()}
  else if(d.cpgs&&st.cpM){const [sd,ix]=d.cpgs.split(":");const arr=sd==="g"?st.cpM.og:st.cpM.gls;if(arr[+ix]){arr[+ix].sc=v;if(isKK(v)||nz(arr[+ix].as)===nz(v))arr[+ix].as=""}render()}
  else if(d.cpga&&st.cpM){const [sd,ix]=d.cpga.split(":");const arr=sd==="g"?st.cpM.og:st.cpM.gls;if(arr[+ix])arr[+ix].as=v;render()}
  else if(e.target.id=="trtm"){st.trtm=+v;render()}
  else if(e.target.id=="trpl"){if(v){const s=cur(),kind=d.k||"";ensureMgls(st.mg||0);if(kind.startsWith("sc:")){const gi=+kind.split(":")[1];if(st.mgls[gi]){st.mgls[gi].sc=v;st.mgls[gi].as=""}}else if(kind.startsWith("as:")){const gi=+kind.split(":")[1];if(st.mgls[gi]&&nz(st.mgls[gi].sc)!==nz(v))st.mgls[gi].as=v}else if(kind=="mom")st.mmom=v;syncGlsToMaps();st.trm=null;st.glsel=null}render()}
  else if(e.target.id=="mop"){st.mop=+v;st.mlg=null;render()}
  else if(e.target.id=="mrd"){st.mrd=v;st.mlg=null;st.mu=0;st.mp=undefined;render()}
  else if(e.target.id=="mlg"){st.mlg=+v;render()}
  else if(e.target.id=="imf"){const f=e.target.files&&e.target.files[0];e.target.value="";if(f)readImp(f)}
  else if(e.target.id=="stg")$("ptw").style.display=(e.target.value=="0"||isLg(cur().cfg))?"block":"none";flush()});
/* ---------- YENİ: SÜRÜM, HATA RAPORU, REKABET, MAÇ KARTI, ARAMA ---------- */
function errReport(){const S=store.seasons,nm=S.reduce((a,x)=>a+(x.mt||[]).length,0),L=elogGet().slice().reverse();let sz="?";try{sz=Math.round(JSON.stringify(store).length/1024)+" KB"}catch(e){elog("rapor",e&&e.message,"errReport")}const bm=(typeof kv!=="undefined"&&kv.mode)?kv.mode():"?";
  return ["FC 27 Grup Ligi · hata raporu","Sürüm: "+VER+" ("+bm+")","Tarih: "+new Date().toISOString(),"Tarayıcı: "+navigator.userAgent,"Ekran: "+innerWidth+"x"+innerHeight+(matchMedia("(display-mode: standalone)").matches?" · kurulu uygulama":""),"Sezon: "+S.length+" · maç: "+nm+" · kayıt boyutu: "+sz,"Sekme: "+st.tab+(st.sf?" · kayıt hatası var":"")+(loadWarn?" · açılış uyarısı: "+loadWarn.slice(0,120):""),"","Son hatalar ("+L.length+"):"].concat(L.length?L.map(o=>"- "+new Date(o.t).toISOString().slice(0,19)+" ["+o.k+"] "+o.m+(o.w?" @ "+o.w:"")):["(kayıtlı hata yok)"]).join("\n")}
const readFailBan=()=>st.readFail?`<div class="big" role="alert" style="text-align:left"><b class="wr">Hiçbir şey kaydedilmiyor.</b><div class="note" style="margin:4px 0 8px">Kayıtlı verine erişilemedi. Verilerin silinmedi. Maç girme; önce sayfayı yenile.</div><button class="btn p" data-a="reload">Sayfayı Yenile</button></div>`:"";
const updBan=()=>`<div class="big" role="status" style="text-align:left"><b>Yeni sürüm var</b><div class="note" style="margin:4px 0 8px">Uygulama güncellendi. Yenileyince yeni sürümü kullanırsın, verilerin korunur.</div><button class="btn p" data-a="reload">Yenile</button></div>`;
const appCard=()=>psetCard("app","emr","Uygulama","Sürüm ve profil bilgileri","v"+VER,
    `<div class="pset-row"><div><span class="pset-rl">Kayıt Sahibi</span><b>${esc(store.owner||"Belirtilmedi")}</b></div><button class="chip chip-pill" data-a="own">Değiştir</button></div>`+
    `<div class="note" style="margin:8px 0 10px">${st.upd?"Yeni sürüm hazır, yenileyince kullanılır.":esc(st.uchk||"Güncellemeler açılışta kendiliğinden denetlenir.")}</div>`+
    `<button class="btn${st.upd?" p pset-pri":" pset-sec"}" data-a="${st.upd?"reload":"upchk"}" style="width:100%">${st.upd?"Yeni Sürümü Yükle (Yenile)":"Güncellemeyi Denetle"}</button>`
  );
const errCard=()=>{const n=elogGet().length;
  return psetCard("bug",n?"org":"emr","Hata Raporu","Tanılama günlüğü",n?`${n} hata`:"Temiz",
    `<div class="note" style="margin:0 0 10px">${n?n+" hata kaydedildi.":"Kayıtlı hata yok."} Sorun yaşarsan raporu kopyalayıp paylaşabilirsin; sezon ve maç verilerin rapora girmez.</div>`+
    `<div class="bar" style="margin:0"><button class="btn pset-sec" data-a="errcp" style="flex:1">Hata Raporunu Kopyala</button>${n?`<button class="btn" data-a="elclr">Temizle</button>`:""}</div>`+
    `${st.rep?`<textarea id="rp" class="f" rows="6" readonly>${esc(st.rep)}</textarea><div class="note">Otomatik kopyalanamadı. Metni seçip kopyala.</div>`:""}`
  )};


/* Rekabet: seri, eleyen, intikam */
function rivBlk(o){const L=o.m.map(q=>q.m),n=L.length;if(!n)return "";let cw=0,cl=0,bw=0,bl=0;
  L.forEach(m=>{const r=mres(m);cw=r=="w"?cw+1:0;cl=r=="l"?cl+1:0;bw=Math.max(bw,cw);bl=Math.max(bl,cl)});
  const last=L[n-1],prev=L[n-2],el=(elimData().find(e=>e[0]==o.n)||[0,0])[1];
  const pills=[`<span class="dnam${cw?" pos":cl?" neg":""}"><b>${cw?cw+"G":cl?cl+"M":"1B"}</b><em>Aktif Seri</em></span>`];
  if(bw>=2)pills.push(`<span class="dnam pos"><b>${bw}</b><em>En Uzun G</em></span>`);
  if(bl>=2)pills.push(`<span class="dnam neg"><b>${bl}</b><em>En Uzun M</em></span>`);
  if(el)pills.push(`<span class="dnam neg"><b>${el}×</b><em>Eledi</em></span>`);
  let note="";
  if(mres(last)=="l")note=`<div class="podt-nt wr"><b>İntikam zamanı:</b> son maçı ${last.gf}–${last.ga} kaybettin${el?`, üstelik seni ${el} kez elemiş`:""}.</div>`;
  else if(prev&&mres(prev)=="l"&&mres(last)=="w")note=`<div class="podt-nt emr"><b>İntikamı aldın:</b> önceki maçı ${prev.gf}–${prev.ga} kaybetmiştin, sonra yendin.</div>`;
  return `<div class="dnamets" style="margin:0 0 8px">${pills.join("")}</div>${note}`}
function revCard(L){const R=L.filter(o=>mres(o.m[o.m.length-1].m)=="l").sort((a,b)=>b.m[b.m.length-1].m.id-a.m[a.m.length-1].m.id).slice(0,5);if(!R.length)return "";
  const rows=R.map(o=>{const l=o.m[o.m.length-1].m,ti=T.findIndex(t=>t.n==o.n),el=(elimData().find(e=>e[0]==o.n)||[0,0])[1];
    return `<button class="rev-r" data-a="ro" data-v="${esc(o.n)}">${ti>=0?`${fl(T[ti].c)}${badge(ti,26)}`:""}<span class="rev-nm"><b>${esc(o.n)}</b><small>${esc(l.rd==="Grup"&&isUcl((o.m[o.m.length-1].x||{}).cfg)?"Lig Aşaması":l.rd)}${el?` · seni ${el} kez eledi`:""}</small></span><span class="rec-sc l">${l.gf}–${l.ga}</span></button>`}).join("");
  return psetCard("flame","dgr","İntikam Listesi","Son maçını kaybettiğin rakipler",`${R.length} hedef`, `<div class="rev-list">${rows}</div>`)}

/* Global arama */
let PIX=null,TIX=null;
const pidx=()=>PIX||(PIX=T.flatMap((t,i)=>squadOf(i).map(p=>({i,p,k:nz(p.n)}))));
const tidx=()=>TIX||(TIX=T.map((t,i)=>({i,k:nz(t.n+" "+CN[t.c][0])})));
function gsRes(q){const w=nz(q).split(/\s+/).filter(Boolean);
  if(!w.length)return `<div class="note">Takım adı, ülke ya da oyuncu adı yaz. Örnek: “osimhen”, “napoli”, “türkiye”.</div>`;
  const ok=k=>w.every(x=>k.includes(x)),tm=tidx().filter(o=>ok(o.k)).slice(0,8),pl=pidx().filter(o=>ok(o.k)).sort((a,b)=>b.p.o-a.p.o).slice(0,25);
  if(!tm.length&&!pl.length)return `<div class="note">“${esc(q)}” için sonuç yok.</div>`;
  return (tm.length?`<div class="rt">Takımlar <small>${tm.length}</small></div>`+tm.map(o=>`<button class="row tb" data-a="gsgo" data-i="${o.i}"><span class="cc">${fl(T[o.i].c)}</span><span class="n">${esc(T[o.i].n)}</span>${rbt(T[o.i].g)}</button>`).join(""):"")
   +(pl.length?`<div class="rt">Oyuncular <small>${pl.length}</small></div>`+pl.map(o=>`<button class="row tb" data-a="gsgo" data-i="${o.i}" data-n="${esc(o.p.n)}"><span class="cc">${fl(T[o.i].c)}</span><span class="n">${esc(o.p.n)} <small class="pm">${o.p.p}</small></span><span class="lb">${esc(T[o.i].n)}</span>${rb(o.p.o)}</button>`).join(""):"")}
function guideDlg(){
  const sec=(ttl,body,open)=>`<details class="xgl gsec"${open?" open":""}><summary>${ttl}</summary><div class="gbody">${body}</div></details>`;
  return `<div class="dlg ti"><button class="tibk" data-a="no" aria-label="Kapat"></button><div class="dbox tisheet" role="dialog" aria-modal="true" aria-label="Kullanım Kılavuzu">`+
    `<div class="tots-dlg-hd"><div><b>FC 27 Lig · Kullanım Kılavuzu</b><small>Sürüm v${VER} · Çevrimdışı Hızlı Rehber</small></div><button class="mb sc-ic" data-a="no" aria-label="Kapat">✕</button></div>`+
    sec("1. Hızlı Başlangıç (5 Adım)",
      `<ol class="glist"><li><b>Kurulum:</b> Hazır şablonlardan (Dünya Kupası, Klasik 64, Mini Lig, Direkt Eleme, Puan Ligi) ya da hazır kupa şablonlarından (Konferans Ligi, Avrupa Ligi, Şampiyonlar Ligi) birini seç veya gelişmiş kurallarla özelleştirip onayla.</li><li><b>Takım Seçimi:</b> Rastgele çekiliş (hazır kupalarda o kupadaki, diğer formatlarda son 10 sezonun takımları tekrar gelmez) veya manuel seçimle kulübünü belirle.</li><li><b>Kura:</b> Torbalı veya rastgele kurayı tek tek çek ya da en dengeli kurayı otomatik kur.</li><li><b>Oyna:</b> <i>Turnuva › Gruplar</i> ekranındaki Maç Merkezinden skorlarını gir ve haftaları simüle et.</li><li><b>Bitir:</b> Turnuva bittiğinde <b>Turnuvayı Sonlandır</b> ile şampiyonu, MVP’yi ve En İyi 11’i arşive kaydet.</li></ol>`,true)+
    sec("2. Simülasyon & Eleme Ağacı",
      `<ul class="glist"><li><b>Simülasyon:</b> Gerçek futbol skorları ve İlk 11/kaleci etkisiyle çalışır.</li><li><b>Haftalık İlerleme:</b> Kendi hafta maçını girdikten sonra <b>Haftayı Simüle Et</b> açılır; hata yaparsan <b>↩ Geri Al</b> ile son haftayı geri alabilirsin.</li><li><b>Eleme Ağacı:</b> Gruplar bitince çapraz eşleşmeler otomatik kurulur. Elensen bile <b>Finale Kadar Simüle Et</b> ile turnuvanın şampiyonunu görebilirsin.</li><li><b>Görünüm:</b> <i>Ağaç Görünümü</i> yatay kaydırılabilir diyagram sunar; gol/asist detayları için <i>Detaylı Liste</i>’ye geçebilirsin.</li></ul>`)+
    sec("3. Maç Girişi & Gelişmiş Analitik",
      `<ul class="glist"><li><b>Gol & Asist:</b> Her gol için golcüyü ve isteğe bağlı asistçiyi seç; rakibin kendi kalesine golü için <b>KK</b> kullan.</li><li><b>5 Altın Veri (Opsiyonel):</b> Topla Oynama, Toplam/İsabetli Şut, Pas İsabeti ve xG girerek <b>xG/xPts</b>, <b>Hak Ediş</b> ve <b>Taktiksel DNA</b> radarını aç.</li><li><b>Otomatik MOTM:</b> Maçın Adamı <b>Otomatik</b> kalırsa sistem iki takımdan en etkili oyuncuyu belirler; dilersen kendi takımından bir oyuncuyu elle seçebilirsin.</li></ul>`)+
    sec("4. Paylaşılabilir PNG Posterler (11 Tür)",
      `<ul class="glist"><li><b>Kura / Canlı Puan Durumu:</b> <i>Turnuva › Gruplar</i> ekranından (maçlar oynandıkça canlı puan tablosunu çizer).</li><li><b>Eleme Ağacı (Bracket):</b> <i>Turnuva › Fikstür › Eleme Ağacı</i> altından.</li><li><b>Turnuvanın En İyi 11’i (TOTS):</b> <i>Turnuva › İstatistik</i> veya <i>Geçmiş › Sezonlar</i> arşivinden.</li><li><b>Maç Kartı:</b> <i>İstat. › Maçlar</i> içindeki her maçın görsel ikonundan.</li><li><b>Sezon Karnesi & Kariyer Özeti:</b> <i>Takımım</i> veya <i>Geçmiş</i> ekranlarından.</li><li><b>1v1, Sezon vs. Sezon ve Kulüp vs. Kulüp Posterleri:</b> <i>Geçmiş › Düello</i> stüdyosundan.</li><li><b>2P Ortak Turnuva (Tablo, Karne, Maç, Kupa Geçmişi):</b> <i>2P</i> ekranından.</li></ul>`)+
    sec("5. Kadro, Oyuncu Profili & Arama",
      `<ul class="glist"><li><b>Kadro İnceleme:</b> Uygulamadaki herhangi bir takım adına dokunarak İlk 11, yedekler, mevki rozetleri ve sezon gol/asist sayılarını görebilirsin.</li><li><b>Oyuncu Profili:</b> <i>Sezon Ödülleri</i>, <i>Kariyer Yıldızları</i> ve <i>TOTS</i> kartlarında kendi oyuncularına dokunarak kariyer grafiği, en çok gol attığı rakipler ve asist partnerlerini incele.</li><li><b>Turnuva Evreni Tarihi:</b> <i>Geçmiş › Evren</i> sekmesinden tüm sezonların şampiyonlarını, lanetli finalistlerini ve TOTS efsanelerini incele.</li><li><b>Global Arama:</b> Sağ üstteki büyüteçten 108 kulüp ve 3.200+ oyuncu içinde anında ara.</li></ul>`)+
    sec("6. Canlı Menajer Düellosu (VS)",
      `<ul class="glist"><li><b>Ortak Oda:</b> <i>Geçmiş › Düello</i> ekranında arkadaşınla aynı 6+ karakterli oda kodunu gir; maç kaydettikçe yalnızca hafif özetin otomatik eşitlenir, ana verilerin cihazında kalır.</li><li><b>4 Sekmeli Stüdyo:</b> <i>Genel</i> (kariyer & kupa karnesi), <i>Sezonlar</i> (sezon vs. sezon), <i>Takımlar</i> (GEN kademeleri, ortak kulüpler ve kulüp vs. kulüp) ve <i>DNA & xG</i> (çift renkli radar).</li><li><b>Canlı Sezon İnceleme:</b> Arkadaşının aktif sezonundaki puan durumunu, fikstürünü, eleme eşleşmelerini ve sezon DNA’sını tek dokunuşla aç.</li></ul>`)+
    sec("7. Yedekleme & Telefon Kurulumu (PWA)",
      `<ul class="glist"><li><b>Ana Ekrana Ekle:</b> iOS Safari’de <i>Paylaş › Ana Ekrana Ekle</i>, Android Chrome’da <i>Uygulamayı Yükle</i> ile tam ekran yerel uygulama deneyimi ve 7 günlük veri silinmesine karşı koruma sağla.</li><li><b>Kısayollar:</b> Ana ekrandaki uygulama ikonuna uzun basarak <i>Maç Merkezi</i>, <i>İstatistikler</i> veya <i>Yeni Sezon</i>’a doğrudan geç.</li><li><b>Yedekleme:</b> Tüm veriler cihazında (IndexedDB) tutulur. <i>Ayarlar › Yedeği İndir</i> ile düzenli JSON yedeği al; başka cihazda <i>Birleştir</i> seçeneğiyle güvenle eşitle.</li></ul>`)+
    sec("8. Avrupa Döngüsü & Döngü Postası",
      `<ul class="glist"><li><b>Başlatma:</b> <i>Sezon › Kurulum</i> ekranındaki <b>Döngüyü başlat</b> düğmesi. Sırayla Konferans Ligi, Avrupa Ligi ve Şampiyonlar Ligi oynanır; her biri 36 takımlıdır ve formatı sabittir.</li><li><b>Yükselme ve düşme:</b> Konferans ve Avrupa’da ilk 8 bir üst kupaya çıkar (şampiyon ilk 8 dışındaysa 8.’nin yerine). Son 8 bir alta iner: ŞL → Avrupa, Avrupa → Konferans, Konferans → Rezerv. Değişiklikler ŞL bitince uygulanır.</li><li><b>Ülke sınırı:</b> Bir kupada aynı ülkeden en fazla 10 takım olur; fazlası yeni döngü başında değiştirilir.</li><li><b>Takip:</b> <i>Geçmiş › Döngü</i> sekmesinde <b>Durum</b> (kademeler), <b>Sıralamalar</b> (katsayılar) ve <b>Arşiv</b> (geçmiş) grupları vardır; üç kupa da bitince <b>Döngü Posteri</b> alınabilir.</li><li><b>Döngü Postası:</b> İlk döngü turnuvası bitince <b>Arşiv</b> grubunda açılır: Manşet, Senin sezonun, Avrupa, İstatistik, Arşiv ve köşe.</li></ul>`)+
    `<div class="bar" style="margin:12px 0 0"><button class="btn p" data-a="no" style="flex:1">Kapat</button></div>`+
  `</div></div>`;
}
const gsDlg=()=>`<div class="dlg ti"><button class="tibk" data-a="no" aria-label="Kapat"></button><div class="dbox tisheet" role="dialog" aria-modal="true" aria-label="Ara"><input id="gsq" class="f" type="search" placeholder="Oyuncu veya takım ara" value="${esc(st.gsq||"")}" autocomplete="off" aria-label="Oyuncu veya takım ara"><div id="gsr">${gsRes(st.gsq||"")}</div><div class="bar"><button class="btn p" data-a="no" style="flex:1">Kapat</button></div></div></div>`;
document.addEventListener("input",e=>{const t=e.target,mk=t.dataset&&t.dataset.mst;
  if(mk){
    st.mst=st.mst||defMst();st.mst[mk]=t.value;
    if(mk=="myPos"||mk=="oppPos"){
      const n=parseInt(t.value);
      if(Number.isFinite(n)&&n>=0&&n<=100){
        const ok=mk=="myPos"?"oppPos":"myPos",comp=String(100-n);
        st.mst[ok]=comp;const oe=$("mst_"+ok);if(oe)oe.value=comp;
      }
    }
  }
  else if(t.id=="lgq"){st.lgq=t.value;const r=$("lgl");if(r)r.innerHTML=loopPickList(t.value)}
  else if(t.id=="gsq"){st.gsq=t.value;const r=$("gsr");if(r)r.innerHTML=gsRes(t.value)}
  else if(t.id=="tiq"){st.tiq=t.value;const b=$("tiL");if(b&&st.ti!=null)b.innerHTML=tiBody(st.ti)}
  else if(t.id=="sfq"){st.sfq=t.value;st.sall=false;const ss0=store.seasons.slice().reverse(),fs0=seasonsFilter(ss0),el=$("sfList"),ct=$("sfCnt");const qx=$("sfqx");if(qx)qx.hidden=!t.value;if(el&&typeof window._lastSeasonCardFn==="function"){el.innerHTML=seasonsBodyHtml(fs0,window._lastSeasonCardFn);if(ct)ct.textContent=`${fs0.length} / ${ss0.length} sezon`}else render()}
  else if(t.dataset&&t.dataset.cpmst&&st.cpM){const ck=t.dataset.cpmst;st.cpM.mst=st.cpM.mst||defMst();st.cpM.mst[ck]=t.value;if(ck=="myPos"||ck=="oppPos"){const n=parseInt(t.value);if(Number.isFinite(n)&&n>=0&&n<=100){const ok=ck=="myPos"?"oppPos":"myPos",comp=String(100-n);st.cpM.mst[ok]=comp;const oe=$("cpmst_"+ok);if(oe)oe.value=comp}}}
  else if(t.id=="cp_q"){st.cpQ=t.value;if(!(typeof coopFilterPick==="function"&&coopFilterPick()))render()}
  else if(t.id=="cp_hname"){st.cpHName=t.value}
  else if(t.id=="cp_gname"){st.cpGName=t.value}
  else if(t.id=="cp_code"){st.cpCode=t.value}});

// Okunamayan ya da onarılan ham kaydı kurtarma alanına alır
async function keepRaw(raw){
  const old=await kv.get("fc26lig4_bozuk");
  if(old===raw)return true;
  if(old&&!(await kv.set("fc26lig4_bozuk_onceki",old)))return false; // eski kopya taşınamadıysa ezme
  return kv.set("fc26lig4_bozuk",raw)}

// --- Başlatma (v18.2): IndexedDB arka ucu, taşıma doğrulaması, yazma kuyruğu ve kota ---
async function initApp(){
  loadWarn="";store=null;DROP=[];
  const stInfo=(typeof kv.init==="function")?await kv.init():{mode:"ls",warn:""};
  await rcvRefresh();
  const r4=await kv.get("fc26lig4");
  if(r4){
    try{
      const o=JSON.parse(r4);if(!okS(o))throw 0;
      const n=dropEmpty(o);if(!o.seasons.length)throw 0;
      store=mig(o);norm();
      if(n){ // ayıklanan kayıt yazılmadan önce ham hali güvenceye alınır
        const kept=await keepRaw(r4);if(!kept)st.readFail=true;
        loadWarn="Kayıtta "+n+" boş sezon/maç vardı, ayıklandı."+(kept?" Ham hali Ayarlar › Kurtarma bölümünde saklanıyor.":"");
      }
    }
    catch(e){
      store=null;elog("yukle",e&&e.message,"fc26lig4");
      const savedOk=await keepRaw(r4);
      if(!savedOk)st.readFail=true;
      loadWarn=savedOk?"Kayıtlı veri okunamadı. Ham veri silinmedi, Ayarlar › Kurtarma bölümünde saklanıyor. Şimdilik boş bir sezonla başlandı.":"Kayıtlı veri okunamadı ve ham veri kurtarma alanına saklanamadı (depolama dolu olabilir). Mevcut ham kaydın ezilmemesi için yazma koruması açıldı.";
    }
  }else if(r4===null&&typeof hadMainReadFailure==="function"&&hadMainReadFailure()){
    st.readFail=true; // kayıt var olabilir ama okunamadı: hiçbir şey yazma
  }else if(r4===null){
    const r3=await kv.get("fc26lig3");
    if(r3){try{const o=JSON.parse(r3);if(okS(o)){dropEmpty(o);store=mig(o);norm()}}catch(e){store=null;elog("mig",e&&e.message,"fc26lig3")}}
  }
  if(!store){
    store=freshStore();
    safeCall(()=>{const th=localStorage.getItem("fc26lig4_theme"),pa=localStorage.getItem("fc26lig4_pal"),mo=localStorage.getItem("fc26lig4_motion");if(th)store.theme=th;if(pa)store.pal=pa;if(mo!==null&&mo!=="")store.motion=+mo})
  }
  norm();sync();fixTots();
  if(store.seasons.some(x=>x.loop&&/^D\d+ · /.test(x.name||"")))loopRenumber();
  st.tab=7;
  const hsh=location.hash;
  if(hsh=="#kura")st.tab=2;
  else if(hsh=="#gruplar")st.tab=3;
  else if(hsh=="#istat")st.tab=4;
  else if(hsh=="#mac"){st.tab=3;if(qOk(cur()))st.qs=true;safeCall(()=>history.replaceState(null,"",location.pathname+location.search))}
  else if(hsh=="#yenisezon"){
    const prevS=cur();
    const doNew=()=>{store.nx=nextNo();const ns=mk(Date.now(),store.nx,prevS);store.seasons.push(ns);store.cur=ns.id;sync();st.mode=null;st.tab=0;return ns.name+" başlatıldı"};
    if(prevS&&!prevS.res&&(prevS.lk||(prevS.mt||[]).length)){st.tab=7;ask(`Aktif sezon («${prevS.name}») henüz bitmedi. Yeni sezon başlatılsın mı?`,doNew)}
    else if(prevS&&!prevS.res&&!prevS.lk&&!(prevS.mt||[]).length&&prevS.my==null){st.tab=0}
    else{doNew()}
    safeCall(()=>history.replaceState(null,"",location.pathname+location.search))
  }
  if(DROP.length){
    if(r4&&(await kv.get("fc26lig4_liste_oncesi"))===null)await kv.set("fc26lig4_liste_oncesi",r4);
    if(!loadWarn)loadWarn="Takım listesi güncellendi. Şu takımlar listede olmadığı için eski sezonlardan çıkarıldı: "+[...new Set(DROP)].join(", ")+".";
    DROP=[];
  }
  if(!store.owner)st.own=1;
  await save(true);
  await refreshQuota(false);
  if(st.readFail){render();ntfReload("Kayıtlı verine şu an erişilemedi. Verilerin silinmedi; hiçbir şey kaydedilmiyor. Sayfayı yenileyip tekrar dene.");return}
  if(loadWarn)ask(loadWarn);
  else if(stInfo&&stInfo.warn)ntf(stInfo.warn);
  render();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",initApp);
else initApp();


// --- Çoklu sekme Race Condition koruması (BroadcastChannel + storage event yedekli) ---
function markStaleTab(){
  if(st.staleTab)return;
  st.staleTab=true;
  if(typeof cancelSaveQueue==="function")cancelSaveQueue();
  ntfReload("Başka bir sekmede değişiklik yapıldı, veri kaybı yaşamamak için sayfayı yenileyin.");
}
if(typeof setRemoteUpdateCallback==="function"){
  setRemoteUpdateCallback(()=>markStaleTab());
}
window.addEventListener("storage",e=>{
  if(e.key==="fc26lig4"&&e.newValue&&e.newValue!==e.oldValue){
    markStaleTab();
  }
});
// --- PWA: service worker kaydı + kalıcı depolama isteği ---
/* Yeni sürümün kurulumunu izler: tek dosya bile inmezse çalışan "redundant" olur */
function swWatch(r){const w=r&&r.installing;if(!w)return;let ok=false;
  w.addEventListener("statechange",()=>{if(w.state==="installed")ok=true;else if(w.state==="redundant"&&!ok){ok=true;st.swFail=true;elog("sw","Yeni sürüm kurulamadı","kurulu: "+VER)}})}
const upMsg=r=>st.upd?"Yeni sürüm bulundu.":st.swFail?"Yeni sürüm indirilemedi. İnternetini kontrol edip tekrar dene.":r&&r.installing?"Yeni sürüm indiriliyor, birazdan tekrar bak.":"Güncelsin.";
if("serviceWorker" in navigator){const had=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener("controllerchange",()=>{if(had&&!st.upd){st.upd=true;render()}});
  navigator.serviceWorker.addEventListener("message",e=>{if(had&&e.data&&e.data.type==="SW_UPDATED"&&!st.upd){st.upd=true;render()}});
  addEventListener("load",()=>{navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).then(r=>{SWR=r;r.addEventListener("updatefound",()=>swWatch(r));swWatch(r);r.update().catch(()=>{})}).catch(e=>elog("sw",e&&e.message))});
  addEventListener("load",()=>{navigator.serviceWorker.ready.then(r=>{if(r.active&&typeof LOGOS!=="undefined")r.active.postMessage({type:"LOGOS",list:Object.values(LOGOS)})}).catch(e=>elog("sw",e&&e.message,"logo"))});
  document.addEventListener("visibilitychange",()=>{if(!document.hidden){if(SWR)SWR.update().catch(()=>{});if(typeof coopAutoPullOnVisible==="function")coopAutoPullOnVisible()}})}
safeCall(()=>{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().then(ok=>{st.pers=!!ok;if(!ok)render()}).catch(()=>{})});
// --- Mobil yakınlaştırma (iki parmak / pinch-zoom) koruması (v19.3) ---
(function(){
  const noPinch=e=>{if(e.cancelable)e.preventDefault()};
  document.addEventListener("gesturestart",noPinch,{passive:false});
  document.addEventListener("gesturechange",noPinch,{passive:false});
  document.addEventListener("gestureend",noPinch,{passive:false});
})();

// --- v21.0: Küratörlü Stadyum Renk Paletleri + Kontrast Korumalı Kulüp Rengi ---
function parseColorToHsl(str){
  if(!str)return null;
  const s=String(str).trim();
  const hm=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(s);
  if(hm){
    let x=hm[1];if(x.length===3)x=x[0]+x[0]+x[1]+x[1]+x[2]+x[2];
    const r=parseInt(x.slice(0,2),16)/255,g=parseInt(x.slice(2,4),16)/255,b=parseInt(x.slice(4,6),16)/255;
    const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn,l=(mx+mn)/2;
    let h=0,sat=0;
    if(d>0){sat=d/(1-Math.abs(2*l-1));h=(mx===r?((g-b)/d+(g<b?6:0)):mx===g?((b-r)/d+2):((r-g)/d+4))*60}
    return{h:Math.round(h),s:Math.round(sat*100),l:Math.round(l*100)};
  }
  const lm=/^hsl\(\s*([\d.]+)\s*,\s*([\d.]+)%\s*,\s*([\d.]+)%\s*\)$/i.exec(s);
  if(lm)return{h:Math.round(+lm[1]),s:Math.round(+lm[2]),l:Math.round(+lm[3])};
  return null;
}
function isDarkMode(){
  return document.documentElement.hasAttribute("data-cup")||store.theme==="dark"||(!store.theme&&typeof matchMedia==="function"&&matchMedia("(prefers-color-scheme:dark)").matches);
}
function applyPalette(cb){
  const de=document.documentElement,cup=de.getAttribute("data-cup")||"",pal=store.pal||"";
  if(pal&&!cup)de.setAttribute("data-pal",pal);else de.removeAttribute("data-pal");
  if(pal==="club"&&cb&&!cup){
    const dark=isDarkMode();
    const p1=parseColorToHsl(cb.c1),p2=parseColorToHsl(cb.c2);
    const pick=(p1&&p1.s>=24&&p1.l>=12&&p1.l<=88)?p1:(p2&&p2.s>=24&&p2.l>=12&&p2.l<=88)?p2:{h:42,s:78,l:50};
    const sat=Math.max(58,Math.min(84,pick.s));
    const lig=dark?Math.max(58,Math.min(68,pick.l)):Math.max(30,Math.min(39,pick.l));
    const acVal=`hsl(${pick.h}, ${sat}%, ${lig}%)`,acxVal=dark?"#081018":"#ffffff";
    de.style.setProperty("--ac",acVal);
    de.style.setProperty("--acx",acxVal);
    safeCall(()=>{localStorage.setItem("fc26lig4_pal_ac",acVal);localStorage.setItem("fc26lig4_pal_acx",acxVal)})
  }else{
    de.style.removeProperty("--ac");
    de.style.removeProperty("--acx");
    safeCall(()=>{localStorage.removeItem("fc26lig4_pal_ac");localStorage.removeItem("fc26lig4_pal_acx")})
  }
}

// --- Dinamik PWA theme-color (v20.0) ---
function syncThemeColor(){
  try{
    const cup=document.documentElement.getAttribute("data-cup")||"";
    const dark=!!cup||store.theme==="dark"||(!store.theme&&typeof matchMedia==="function"&&matchMedia("(prefers-color-scheme:dark)").matches);
    const m=document.querySelector('meta[name="theme-color"]');
    const col=cup==="ucl"?"#060d20":cup==="uel"?"#120e0a":cup==="uecl"?"#05100c":(dark?"#090c10":"#f3f5f4");
    if(m)m.setAttribute("content",col);
  }catch(e){elog("ui",e&&e.message,"themeColor")}
}
safeCall(()=>{
  if(typeof matchMedia==="function"){
    const mq=matchMedia("(prefers-color-scheme:dark)");
    if(mq.addEventListener)mq.addEventListener("change",()=>{syncThemeColor();safeCall(()=>{const s0=cur();applyPalette(s0&&s0.my!=null&&T[s0.my]?bspec(s0.my):null)})});
  }
})
