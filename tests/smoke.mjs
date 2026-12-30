#!/usr/bin/env node
// FC 27 Grup Ligi — Otomatik Doğrulama & Duman Testi (v30.25, sıfır bağımlılık)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
let pass = 0, fail = 0;

function check(label, cond, detail = "") {
  if (cond) {
    pass++;
    console.log(`  ✓ ${label}`);
  } else {
    fail++;
    console.error(`  ✗ ${label}${detail ? " — " + detail : ""}`);
  }
}

console.log("FC 27 Grup Ligi · Otomatik Doğrulama (v30.26)\n");

// 1. JSON & Manifest
for (const jf of ["package.json", "manifest.webmanifest"]) {
  let ok = false;
  try { JSON.parse(read(jf)); ok = true; } catch {}
  check(`JSON geçerli: ${jf}`, ok);
}

// 2. JS Sözdizimi (Node vm.Script derleme kontrolü)
const APP_MODULES = ["core.js", "draw.js", "store.js", "backup.js", "ui-setup.js", "ui-home.js", "lineup.js", "ui-squad.js", "ui-fx.js", "ui-records.js", "ui-heat.js", "ui-story.js", "ui-viz.js", "loop.js", "ui-gazete.js", "main.js", "pg.js"];
const JS_FILES = ["version.js", "data.js", "storage.js", "sim.js", "analytics.js", "duel.js", "posters.js", "coop.js", ...APP_MODULES, "sw.js"];
for (const fn of JS_FILES) {
  let ok = false, err = "";
  try { new vm.Script(read(fn), { filename: fn }); ok = true; } catch (e) { err = e.message; }
  check(`JS sözdizimi: ${fn}`, ok, err);
}

// 3. Veritabanı (data.js) Bütünlüğü
const dataSrc = read("data.js");
const rawMatch = dataSrc.match(/const RAW="([^"]+)"/);
const logosMatch = dataSrc.match(/const LOGOS=(\{[\s\S]*?\});/);
const sqMatch = dataSrc.match(/const SQ=(\{[\s\S]*?\});/);
const teams = rawMatch ? rawMatch[1].split(";").map(s => s.split(",")[0]) : [];
const logos = logosMatch ? JSON.parse(logosMatch[1]) : {};
const squads = {};
if (sqMatch) {
  for (const m of sqMatch[1].matchAll(/"([^"]+)":"([^"]*)"/g)) squads[m[1]] = m[2];
}
const noLogo = teams.filter(n => { const f = logos[n] && path.join(ROOT, logos[n]); return !f || !fs.existsSync(f) || !fs.statSync(f).size; });
check(`Her kulübün arma dosyası diskte (${teams.length} kulüp)`, teams.length >= 108 && noLogo.length === 0, noLogo.join(", "));
check("Her kulübün kadrosu var", Object.keys(squads).length === teams.length && teams.every(n => squads[n]));

let badXi = 0, dupShirt = 0;
for (const tn of teams) {
  const pls = (squads[tn] || "").split(";").filter(Boolean).map(p => p.split(","));
  if (pls.filter(p => p[5] === "S").length !== 11) badXi++;
  const nums = pls.map(p => p[4]).filter(Boolean);
  if (new Set(nums).size !== nums.length) dupShirt++;
}
check("Tüm kulüplerde tam 11 İlk 11 & 0 forma çakışması", badXi === 0 && dupShirt === 0, `badXi=${badXi}, dupShirt=${dupShirt}`);

// 4. Sembol Çakışması Kontrolü
const defs = new Map();
for (const fn of JS_FILES.slice(0, 8)) {
  const src = read(fn);
  for (const m of src.matchAll(/(?:^|\n)\s*(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/g)) {
    defs.set(m[1], [...(defs.get(m[1]) || []), fn]);
  }
  for (const m of src.matchAll(/(?:^|\n)(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=/g)) {
    defs.set(m[1], [...(defs.get(m[1]) || []), fn]);
  }
}
const dups = [...defs.entries()].filter(([, v]) => v.length > 1);
check(`0 üst düzey sembol çakışması (${defs.size} sembol)`, dups.length === 0, dups.map(d => d[0]).join(", "));

// 5. CSS Parantez Dengesi & Arka Plan Varlıkları
const cssNoComments = read("style.css").replace(/\/\*[\s\S]*?\*\//g, "");
const openB = (cssNoComments.match(/\{/g) || []).length;
const closeB = (cssNoComments.match(/\}/g) || []).length;
check(`style.css parantez dengesi (${openB} blok)`, openB === closeB);

for (const bg of ["bg-ucl.jpg", "bg-uel.jpg", "bg-uecl.jpg"]) {
  const p = path.join(ROOT, bg);
  check(`Turnuva arka planı mevcut: ${bg}`, fs.existsSync(p) && fs.statSync(p).size > 20000);
}

// 6. data-a Aksiyon Kapsamı
const appSrc = APP_MODULES.map(read).join("\n"), posSrc = read("posters.js"), duelSrc = read("duel.js"), coopSrc = read("coop.js");
const allUiJs = [appSrc, read("sim.js"), read("analytics.js"), duelSrc, read("posters.js"), coopSrc].join("\n");
const usedA = new Set([...allUiJs.matchAll(/data-a="([a-z0-9_]+)"/g)].map(m => m[1]));
const handledA = new Set([
  ...[...appSrc.matchAll(/a=="([a-z0-9_]+)"/g)].map(m => m[1]),
  ...[...duelSrc.matchAll(/a=="([a-z0-9_]+)"/g)].map(m => m[1]),
  ...[...coopSrc.matchAll(/a==="([a-z0-9_]+)"/g)].map(m => m[1])
]);
const unhandled = [...usedA].filter(a => !handledA.has(a));
check(`Tüm data-a aksiyonları karşılıklı (${usedA.size} aksiyon)`, unhandled.length === 0, unhandled.join(", "));

// 7. Sürüm Tutarlılığı
const pkgVer = JSON.parse(read("package.json")).version.replace(/\.0$/, "");
const appVer = (read("version.js").match(/const VER="([^"]+)"/) || [])[1];
const swSrc = read("sw.js");
const idxVers = [...read("index.html").matchAll(/\?v=([0-9.]+)"/g)].map(m => m[1]);
check(`Sürüm tutarlılığı (v${pkgVer})`, pkgVer === appVer && idxVers.length > 0 && idxVers.every(v => v === appVer), `pkg=${pkgVer}, version.js=${appVer}, index.html=${[...new Set(idxVers)].join("/")}`);
check("Sürüm tek yerde tanımlı: core.js ve sw.js kendi sürümünü tutmaz, version.js'ten okur", !/const VER=/.test(read("core.js")) && swSrc.includes('importScripts("./version.js")') && swSrc.includes('const CACHE = "fc27-lig-v" + VER.replace(') && !/\?v=\d/.test(swSrc) && !/fc27-lig-v\d/.test(swSrc));

// 8. Rastgele Takım 9-Takım Bekleme Kuralı & Light-Mode 2P Koruması
check("Rastgele seçimde son 10 takım bekleme kuralı (Solo + 2P)", appSrc.includes("const TEAM_COOLDOWN=10;") && coopSrc.includes("coopRecentCooldownList"));
check("Açık tema 2P misafir satır koruması", read("style.css").includes(':root[data-theme="light"] .bktie.cp-gtie{background:rgba(2,132,199,.10)!important;border-color:rgba(2,132,199,.38)!important}'));

check("Yakınlaştırma kilidi aktif (native PWA viewport)", read("index.html").includes("user-scalable=no"));
const setViewSrc = appSrc.slice(appSrc.indexOf("function setView("), appSrc.indexOf("function setView(") + 2500);
check("Ayarlar ekranı setView() aktif sezon referansı güvenli", setViewSrc.includes("activeCupOf(cur())") && !setViewSrc.includes("activeCupOf(s)"));
check("Koyu tema color-scheme:dark & koyu cam toast tanımlı", read("style.css").includes("color-scheme:dark") && read("style.css").includes(":root[data-cup] .toast{"));
check("v29.3 Kadro Röntgeni, Kıyas Şeridi, Sürpriz Takımlar, .fwh cam & iOS yedek düzeltmesi", read("analytics.js").includes("function squadXrayCard") && read("analytics.js").includes("function seasonPaceStrip") && read("analytics.js").includes("function surpriseTeamsCard") && read("style.css").includes(":root[data-cup] .fwh{") && !appSrc.includes('title:"FC 27 Lig yedeği"'));

// 9. v29.3 Canlı Monte Carlo & "Ya Kazanırsam?" Motoru Kontrolü
const simSrc = read("sim.js"), anaSrc = read("analytics.js");
check("v29.3 Monte Carlo motoru (mcGet, mcGetWhatIf, mcQuickSync)", simSrc.includes("function mcGet(") && simSrc.includes("function mcGetWhatIf(") && simSrc.includes("function mcQuickSync("));
check("v29.3 Canlı Olasılık Şeridi & Ya Kazanırsam arayüzü", anaSrc.includes("function mcLiveBar(") && anaSrc.includes("function mcWhatIfBox(") && appSrc.includes("mcLiveBar(s)") && appSrc.includes("mcWhatIfBox("));

check("v29.3 MC 2. ayak rövanş, önbellek parmak izi & CSS özgüllük korumaları", simSrc.includes("presetLeg2") && simSrc.includes("const gSig=") && read("style.css").includes(".card.pglass.mc-bar{") && read("style.css").includes(".mc-grid.n2{"));

check("v29.3 Eleme curKoRd sonraki tur, Puan Ligi bitiş, _mcCache hızlandırma & Eleme Ağacı mcLiveBar", simSrc.includes("if(!curKoRd){") && simSrc.includes("const myRk=lg?") && simSrc.includes("function mcQuickSync(s,iters,cacheIt)") && appSrc.includes("mcLiveBar(s)+koHtml"));

check("v29.3 LTS uzun-ömür korumaları (eski sezon budama, remap t2:null, SW OPT_ASSETS, mcGetWhatIf devam & vS pSnap/imp)", simSrc.includes("const keep=new Set(allFin.slice(-6)") && simSrc.includes("entry.ctx&&entry.accs&&entry.outs") && appSrc.includes("if((p.t1!=null&&t1==null)||(p.t2!=null&&t2==null))return null;") && appSrc.includes("if(s.pSnap!=null){") && read("sw.js").includes("const OPT_ASSETS = ["));

check("v29.3 LTS Görsel Final (4 kupa silüeti, .ph-wm, t0 obsidian-bronze, .boot-brand & stadyum ışığı)", appSrc.includes('./cups/') && appSrc.includes('class="ph-wm"') && read("index.html").includes('class="boot-brand"') && read("style.css").includes(':root[data-theme="dark"]:not([data-cup]) body{'));

check("v29.3 Sanat Yönetimi Finali (turnuva imzalı & grenli posterler, final kupası, kulüp konfetisi, yatay çim)", read("posters.js").includes("function posterGrain(") && simSrc.includes("bkt-crown") && appSrc.includes("ph-chcup") && read("style.css").includes("repeating-linear-gradient(180deg,rgba(255,255,255,.034)"));

check("v29.3 Mikro Final (vitrinCard T[x.my] koruması & kısa final kupa boşluğu)", appSrc.includes("x.my!=null&&T[x.my]") && read("style.css").includes(".bkt-col.fin .bkt-colb{min-height:256px}"));

check("v29.3 Ultimate Analitik (Elo, Nasıl Kazanıyorsun, xG Matrisi, Sıra Yarışı, FDR)", anaSrc.includes("function eloCard(") && anaSrc.includes("function winLossSplitCard(") && anaSrc.includes("function xgScatterCard(") && anaSrc.includes("function rankRaceCard(") && anaSrc.includes("function fdrStrip("));
check("v29.3 Ultimate UX & Görsel (Forma çipleri, Matchday afişi, koyu cam skor tabelası)", appSrc.includes("jchip") && read("posters.js").includes("async function matchdayCv(") && read("style.css").includes(".sbsc.w"));

check("v29.3 5 pürüz cilası (Elo 1500 sağ etiket, wls .sig, sc-qdef açık tema, mdLg & scdot klavye)", anaSrc.includes("y1500Lbl") && anaSrc.includes("sc-qdef") && !anaSrc.includes('sig?" ·": ""') && appSrc.includes("const mdLg=") && appSrc.includes('e.target.dataset.a=="scdot"'));

check("v29.3 LTS Final (rankRace sim.w sınırı, iOS shimg temiz paylaşım, scdot/glsel sıfırlama & temiz afiş adı)", anaSrc.includes("const maxW=Math.min(totWeeks(cfg),sim.w||0);") && !appSrc.includes("navigator.share({files:[f],title:") && appSrc.includes("st.glsel=null;st.scdot=null;") && !appSrc.includes("name:`matchday-"));

check("v29.3 Acil Düzeltme (matchdayCv çift const hh temizliği, kuraCv pCup kapsamı & güvenli clrImg)", read("posters.js").includes("h2hD=h2h(opp)") && !read("posters.js").includes(",hh=h2h(opp)") && read("posters.js").indexOf("const pCup=") < read("posters.js").indexOf("if(isUcl(s.cfg)){") && appSrc.includes('typeof clrImg==="function"'));

check("v29.3 iOS Safari <select> menü tekrar açılma düzeltmesi (render odak filtresi + change blur)", appSrc.includes('aeTag==="TEXTAREA"||(aeTag==="INPUT"') && appSrc.includes('e.target.tagName==="SELECT"'));

check("v29.3 Broadcast Cilası (xG detay+kadran, .px-grid, .pace-grid, Collector tcard, Düello Elo & eşitlik)", anaSrc.includes("sc-detail") && anaSrc.includes("px-grid") && anaSrc.includes("pace-grid") && read("duel.js").includes("Menajer Elo Puanı") && read("duel.js").includes("const dispTie="));

check("v29.3 Mikro Cila (duelloCv 12-satır boşluğu, GEN/Ortak Kulüp eşitlik, -0,0 koruması & açık tema .sc-bg)", read("posters.js").includes("(bh-74)/(crit.rows.length-1)") && read("duel.js").includes('Math.abs(+v)<0.05?"0,0"') && read("duel.js").includes('t.a.m?fx(t.a.ppm):"—"') && read("style.css").includes(".sc-bg{fill:rgba(2,8,16,.28)}"));

check("v29.3 iOS Safari Düello logo görünmeme düzeltmesi (eager badge, LOGO_CACHE saf Cache-First & duelTi alias)", !appSrc.includes('loading="lazy"') && read("sw.js").includes("if (cached && isLogo) return cached;") && read("duel.js").includes("const duelTi="));

check("v29.3 Video Denetimi Final (deplasman fikstür renk/golcü, .lit yıldız, 2P lobi teması, koyu arma halesi, xG/radar/buton cilası)", appSrc.includes("myHome=t1===s.my") && simSrc.includes("function fxUserDet(s,m,away)") && appSrc.includes('class="lit"') && appSrc.includes("DARK_CRESTS") && appSrc.includes("activeCup=cs&&cs.t?activeCupOf(cs.t):soloCup"));

check("v29.3 Grafik & Özgüllük Finali (bd-dk :is() koruması, drawBadge poster halesi, 2 satırlı DNA radarı, açık tema .sc-qi.sky & r1 mini kart)", read("style.css").includes(".dl-lvcrest) .bd-img.bd-dk") && appSrc.includes("const isDk=!!(t&&DARK_CRESTS.has(t.n));") && read("style.css").includes(':root[data-theme="light"] .sc-qi.sky{border-left-color:var(--k-0284c7)}') && read("style.css").includes(".tmini.ptmini.r1 .ptm-ovr{"));

check("v29.3 Ultimate Final (Efsaneler 11'i + Poster, Saç Kılı De-Boxing, Düello Zirve Elo, Gruplar Ferahlık, Sezonlar Arama/10'lu Katlama)", anaSrc.includes("function careerLegendsXi(") && anaSrc.includes("function careerLegendsCard(") && read("posters.js").includes("async function efsanelerCv(") && read("duel.js").includes("dl-elo-peak") && appSrc.includes("grp-wrap") && anaSrc.includes('id="sfq"') && read("style.css").includes("--hair:"));

check("v29.3 Derin Denetim Finali (simbar özgüllüğü, seenInSeason o.k, plProfileData TK, kompakt .dl-felo & temiz efsaneler adı)", /\.card\.pglass\.simbar[^{]*\{padding:var\(--pad-strip\)\}/.test(read("style.css")) && anaSrc.includes("seenInSeason.add(r.key);") && anaSrc.includes("let totCs=0;") && read("duel.js").includes("<em>↑${c1.peakElo}</em>") && !appSrc.includes('name:"efsaneler-11"'));

check("v29.3 Final Mühür (pxp-r sol boşluk + gap:0, .hof-sec tekdüze sınır, plDlg boş grafik koruması & yedek profil yedeği)", read("style.css").includes(".pxp-r{padding:var(--sp-10) var(--sp-2) var(--sp-10) var(--sp-12)}") && read("style.css").includes(".tier-list,.pxp-list{gap:0}") && anaSrc.includes("d.seasons.length>=2&&d.totGA>0") && anaSrc.includes("if(!seasons.length)scanSq(false);"));

check("v29.3 Nihai Cila (iOS/Chrome çift ✕ engeli, efsanelerCv tekrar temizliği & sync sfq sıfırlama)", read("style.css").includes("::-webkit-search-cancel-button") && !read("posters.js").includes("KUPA EFSANELERİ") && appSrc.includes('st.mall=false;st.sall=false;st.sfq="";'));

check("v29.4 Evren Efsaneleri 11'i (universeLegendsXi, universeLegendsCard, evrenEfsanelerCv & uvefsaneler)", anaSrc.includes("function universeLegendsXi(") && anaSrc.includes("function universeLegendsCard(") && read("posters.js").includes("async function evrenEfsanelerCv(") && appSrc.includes('a=="uvefsaneler"'));


check("v30.0 Evren Efsaneleri 11'i Tam Kapsam, Paylaş Butonu & Yerleşim Cilası", anaSrc.includes('class="btn p pset-pri leg-btn" data-a="uvefsaneler"') && anaSrc.includes("const mG=nob(),mA=nob(),mM=nob(),mMom=nob(),mNames=nob();") && read("posters.js").includes("cvXiPoster(totsSlots(xi),universeNode(xi)") && read("style.css").includes(".tots-row.r5 .tots-st"));


check("v30.1 Evren Efsaneleri 11'i Eşit Havuz, 0 Gol Koruması & Evren Profili", anaSrc.includes("function canonUniversePlayer(") && anaSrc.includes("function uvPlayerDlg()") && !anaSrc.includes("tots-mine-pip") && !read("posters.js").includes("const isMine=p.mineCnt>0;") && appSrc.includes('a=="uvpinfo"'));


check("v30.2 Adaş Oyuncu Ayrımı & İstatistik Rozeti Kırpılma Düzeltmesi", anaSrc.includes("function uvNameCount(") && anaSrc.includes("uid:`${nz(exactTi.n)}@${ti}`") && !read("style.css").includes("justify-content:center;gap:2px;max-width:100%"));


check("v30.3 Efsaneler 11'i Turnuva Filtresi (ŞL / AL / Tümü)", anaSrc.includes("function seasonLegComp(") && anaSrc.includes("function legFilterBar(") && appSrc.includes('"uvleg","caleg"') && posSrc.includes("ŞAMPİYONLAR LİGİ"));


check("v30.4 Yüzde Paylaştırma & Orta Saha CM/CDM Dengesi", anaSrc.includes("function roundPctParts(") && anaSrc.includes("function trPctSuf(") && read("lineup.js").includes('"4-3-3":"GK,LB,CB,CB,RB,CM,CDM,CM,LW,ST,RW"'));


check("v30.5 Evren Kupa Dolabı (ŞL/AL/KL/Lig) & Kulüp Prestij Ağırlığı", anaSrc.includes("COMP_WEIGHTS") && anaSrc.includes("uv-cab") && anaSrc.includes("uv-cbadges") && appSrc.includes('"uvsort"'));

check("v30.6 Kod Sağlığı (0 boş catch bloğu, birleşik .stabs & sürüm arşivi)", !/catch\s*\([^)]*\)\s*\{\s*\}/.test(appSrc) && appSrc.includes("const safeCall=") && read("style.css").includes("--st-on-bg:") && fs.existsSync(path.join(ROOT, "arsiv", "DEGISIKLIKLER-ARSIV.md")));

// 9. Yükleme Sırası, Önbellek Listesi ve Ortak Global Kapsam (modüller tek global kapsamı paylaşır)
const idxHtml = read("index.html");
const loadOrder = [...idxHtml.matchAll(/<script src="([^"?]+)\?v=[^"]+" defer>/g)].map(m => m[1]);
const swFiles = [...read("sw.js").matchAll(/"\.\/([^"?]+)(?:\?v=[^"]+)?"/g)].map(m => m[1]);
check("index.html betik sırası beklenen sırada", loadOrder.join() === ["version.js", "data.js", "storage.js", "sim.js", "analytics.js", "duel.js", "posters.js", "coop.js", ...APP_MODULES].join(), loadOrder.join());
check("Tüm betikler sw.js önbellek listesinde ve diskte mevcut", loadOrder.every(f => swFiles.includes(f) && fs.existsSync(path.join(ROOT, f))), loadOrder.filter(f => !swFiles.includes(f) || !fs.existsSync(path.join(ROOT, f))).join(", "));
check("Eski app.js kalıntısı yok", !fs.existsSync(path.join(ROOT, "app.js")) && !idxHtml.includes("app.js") && !read("sw.js").includes("app.js"));
{
  const ctx = vm.createContext({ console });
  let ok = true, err = "";
  for (const f of loadOrder) {
    try { new vm.Script(read(f), { filename: f }).runInContext(ctx, { timeout: 5000 }); }
    catch (e) {
      if (e instanceof SyntaxError || /already been declared|Identifier/.test(e.message)) { ok = false; err = f + ": " + e.message; break; }
    }
  }
  check("Betikler tek global kapsamda çakışmasız yüklenir (0 yeniden bildirim)", ok, err);
}

// Aynı adlı iki işlev birbirini ezer (ör. matchCard: maç girişi açılmıyordu)
{
  const seen = {}, dup = [];
  for (const f of fs.readdirSync(ROOT).filter(f => f.endsWith(".js") && f !== "sw.js"))
    for (const m of read(f).matchAll(/^(?:async )?function ([\w$]+)/gm)) seen[m[1]] ? dup.push(`${m[1]} (${seen[m[1]]}, ${f})`) : (seen[m[1]] = f);
  check("Aynı adlı iki üst düzey işlev yok", !dup.length, dup.join("; "));
}

console.log(`\nSonuç: ${pass} geçti, ${fail} başarısız.`);
if (fail > 0) process.exit(1);
