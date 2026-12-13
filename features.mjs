/* FC 27 Grup Ligi · Özellik Testleri (v30.18): Koleksiyon, filtre bağlama, yeni istatistikler, hero */
import vm from "vm";
import path from "path";
import { fileURLToPath } from "url";
import { boot } from "./harness.mjs";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { ctx, errs } = boot(ROOT);
const ev = s => vm.runInContext(s, ctx);
let pass = 0, fail = 0;
const check = (name, ok, info) => { if (ok) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (info ? " → " + info : "")); } };
const plain = h => String(h).replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<img[^>]*>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
console.log("\nFC 27 Grup Ligi · Özellik Testleri\n");
check("Betikler hatasız yüklendi", errs.length === 0, errs.join(" | "));

/* Sentetik kariyer: 4 sezon, oyuncu golleri, rakip GEN değerleri gerçek veritabanından */
ev(`(function(){
  const nm=["PSG","Real Madrid","Arsenal","Bayern","Barcelona","Juventus"].filter(n=>ixOf(n)!==undefined);
  const defs=[
    ["Sezon 1",[[0,3,0],[1,2,2],[2,1,0],[3,0,1],[0,4,1,"Çeyrek final"],[4,2,1,"Yarı final"],[1,1,0,"Final"]],7,{A:6,B:3,C:1}],
    ["Sezon 2",[[0,1,1],[1,2,0],[2,5,0],[3,3,2],[0,2,2,"Son 16"],[2,1,0,"Çeyrek final"]],5,{A:5,B:5}],
    ["Sezon 3",[[0,0,3],[1,1,1],[2,2,0],[5,1,0]],3,{A:2,B:2,C:1}],
    ["Sezon 4",[[0,2,0],[1,3,1],[2,1,0],[3,4,0],[4,0,0]],4,{A:6,B:2,C:2}]];
  let id=1;const S=defs.map(([name,ms,stg,pl])=>{const x=mk(id,id);id++;x.name=name;x.my=ixOf("Inter")??0;
    x.res={st:stg,pts:10,ch:stg==7?x.my:null};
    x.mt=ms.map((m,k)=>({id:x.id*100+k,on:nm[m[0]],gf:m[1],ga:m[2],rd:m[3]||"Grup",opp:ixOf(nm[m[0]])}));
    x.pl=Object.entries(pl).map(([n,g])=>({n:"Oyuncu "+n,g,a:0,m:ms.length,mom:0}));return x});
  store={v:4,tn:TN,cur:S[3].id,nx:5,seasons:S};
})()`);

/* ---- Aşama 1: Koleksiyon sekmesi ve filtre bağlama ---- */
ev("st.ht='o';st.hmod='all'");
const ozet = ev("histView()");
const oz = plain(ozet);
check("Özet: Pasaport / Albüm / Yıldız Kartları / Rozetler artık yok", !/Menajer Pasaportu|Arma Albümü|Yıldız Kartların|Rozetler/.test(oz));
check("Özet: Kupa Dolabı yerinde kalır", /Kupa Dolabı/.test(oz));
check("Geçmiş sekmeleri: Koleksiyon eklendi", /Özet Rekorlar Koleksiyon Evren/.test(oz));
check("Filtre, filtrelediği kartla aynı grupta (hmod-grp) ve hemen üstünde", /class="hmod-grp"><div class="stabs seg3 hmod-bar"[^>]*>(?:(?!<\/div>)[\s\S])*<\/button><\/div><div class="card/.test(ozet));
check("Filtre kartlar arasında tek başına kalmaz (Kupa Dolabı ile grup arasında)", ozet.indexOf("Kupa Dolabı") < ozet.indexOf("hmod-grp") && !/hmod-bar[\s\S]{0,400}Kupa Dolabı/.test(ozet));
for (const m of ["all", "cup", "lg"]) { const h = ev(`st.hmod='${m}';histView()`); check(`Özet: filtre '${m}' hatasız render`, /hmod-grp/.test(h) && !/NaN|undefined/.test(h)); }
ev("st.hmod='all'");
ev("st.ht='k'");
const kol = ev("histView()"), kp = plain(kol);
check("Koleksiyon: hero rozet sayısı, tepede", /^.*?(\d+\/\d+ Rozet kazandın)/.test(kp) && kol.indexOf("vz-hero") < kol.indexOf("Menajer Pasaportu"));
check("Koleksiyon: Rozetler + Pasaport + Albüm + Yıldız Kartları", /Rozetler/.test(kp) && /Menajer Pasaportu/.test(kp) && /Arma Albümü/.test(kp) && /Yıldız Kartların/.test(kp));
check("Koleksiyon: filtre çubuğu yok (kendi sekmesinde gereksiz)", !/hmod-bar/.test(kol));
ev("st.ht='o'");


/* ---- Aşama 2: yeni istatistikler ---- */
const inBox = (svg, W, H) => [...svg.matchAll(/<circle[^>]*cx="([\d.\-]+)"[^>]*cy="([\d.\-]+)"/g)].every(m => +m[1] >= 0 && +m[1] <= W && +m[2] >= 0 && +m[2] <= H);
/* Kariyer Karnesi */
const kr = ev("careerReportCard()"), krp = plain(kr), kh = plain(ev("careerReportHero()"));
check("Karne: dört kıyas satırı (gol, savunma, galibiyet, temiz kasa)", /Gol[\s\S]*Savunma[\s\S]*Galibiyet[\s\S]*Temiz kasa/.test(krp) && (kr.match(/class="vz-kr"/g) || []).length === 4);
check("Karne: 'sezonlarının %N’inden iyi' okunur ve tek harf+ not var", /sezonlarının %\d+’(?:inden|sinden|ünden|ından|undan|sından) iyi|tüm sezonlarından iyi|hiçbirinden iyi değil/.test(krp) && /^[A-DF][+]? Ön not/.test(kh), kh);
check("Karne: yüzdelik hesabı (savunma: 4. sezon en az yiyen → tüm sezonlardan iyi)", /Savunman tüm sezonlarından iyi/.test(krp));
check("Karne: 3 sezondan azında üretilmez", ev("(()=>{const sv=store.seasons;store.seasons=sv.slice(0,2);const r=careerReportCard()+careerReportHero();store.seasons=sv;return r})()") === "");
check("Karne: Özet'te hero + karne, Kupa Dolabı'ndan önce", (() => { const o = ev("st.ht='o';st.hmod='all';histView()"); return o.indexOf("vz-hero") > 0 && o.indexOf("vz-hero") < o.indexOf("Kariyer Karnesi") && o.indexOf("Kariyer Karnesi") < o.indexOf("Kupa Dolabı"); })());
check("Not eşikleri: 95→A+, 85→A, 72→B+, 63→B, 52→C+, 41→C, 33→D+, 22→D, 5→F", ev("[95,85,72,63,52,41,33,22,5].map(krGrade).join(',')") === "A+,A,B+,B,C+,C,D+,D,F");
check("Türkçe -den eki: %0 %20 %35 %72 %100", ev("[0,20,35,72,100].map(trPctAbl).join(' ')") === "%0’ından %20’sinden %35’inden %72’sinden %100’ünden");
/* Hücum–Savunma Haritası */
const mp = ev("atkDefMapCard()");
check("Harita: sezon başına bir nokta (4), şampiyon altın", (mp.match(/class="vz-dot/g) || []).length === 4 && (mp.match(/vz-dot ch/g) || []).length === 1);
check("Harita: şampiyonluk bölgesi çizilir ve noktalar kutu içinde", /vz-zone/.test(mp) && inBox(mp, 300, 222), "");
check("Harita: Rekorlar sekmesinde", (() => { ev("st.ht='r'"); const h = ev("histView()"); ev("st.ht='o'"); return /Hücum–Savunma Haritası/.test(h); })());
check("Harita: tek sezonda üretilmez", ev("(()=>{const sv=store.seasons;store.seasons=sv.slice(0,1);const r=atkDefMapCard();store.seasons=sv;return r})()") === "");
check("Harita: şampiyon yoksa bölge çizilmez", !/vz-zone/.test(ev("(()=>{const sv=store.seasons.map(x=>x.res);store.seasons.forEach(x=>x.res={st:3,pts:1});const r=atkDefMapCard();store.seasons.forEach((x,i)=>x.res=sv[i]);return r})()")));
/* Rakip Gücü Dağılımı */
const op = ev("oppPowerCard(allM())");
check("Rakip Gücü: her maç bir nokta (22) ve renk sınıfları", (op.match(/class="vz-pd /g) || []).length === 22 && /vz-pd w/.test(op) && /vz-pd l/.test(op) && /vz-pd d/.test(op));
check("Rakip Gücü: noktalar kutu içinde, NaN yok", inBox(op, 300, 206) && !/NaN|undefined|Infinity/.test(op));
const bad = ev(`(function(){const sv=store.seasons;const x=mk(99,99);x.my=ixOf("Inter")??0;x.name="T";
  const strong=T.map((t,i)=>[t.g,i]).sort((a,b)=>b[0]-a[0])[0][1];
  x.mt=[0,1,2,3].map(k=>({id:9900+k,on:T[strong].n,opp:strong,gf:0,ga:2+k%2,rd:"Grup"})).concat([0,1].map(k=>({id:9910+k,on:T[T.map((t,i)=>[t.g,i]).sort((a,b)=>a[0]-b[0])[0][1]].n,gf:3,ga:0,rd:"Grup"})));
  const r=oppPowerCard(x.mt.map(m=>({m,x})));return r})()`);
check("Rakip Gücü: kırmızı tökezleme bandı ve cümle (güçlü rakiplere karşı hep kayıp)", /vz-bad/.test(bad) && /seviyesinde tökezledin: 0G 0B 4M/.test(plain(bad)), plain(bad).slice(-160));
check("Rakip Gücü: 4 maçtan azında üretilmez", ev("oppPowerCard(allM().slice(0,3))") === "");
check("Rakip Gücü: Analiz ve Maçlar sekmesinde, Güç Katmanı'ndan önce", (() => { ev("st.stab='a'"); const a = ev("statView(cur())"); const m = ev("st.ht='m';histView()"); ev("st.ht='o'"); return a.indexOf("Rakip Gücü Dağılımı") > 0 && a.indexOf("Rakip Gücü Dağılımı") < a.indexOf("Rakip Güç Katmanı") && m.indexOf("Rakip Gücü Dağılımı") > 0; })());
/* Gol Yükü */
const gl = ev("goalLoadCard([store.seasons[3]])"), glp = plain(gl);
check("Gol Yükü: 10 gol, A 6 (%60), şerit tek renk ve uyarı", /10 gol/.test(glp) && /Oyuncu A 6 gol %60/.test(glp) && /Gollerin %60’ı tek oyuncudan/.test(glp) && /vz-glw warn/.test(gl));
check("Gol Yükü: şerit segment sayısı oyuncu sayısı kadar (3), hepsi aynı arka plan sınıfı", (gl.match(/<i style="flex:/g) || []).length === 3 && !/background:#/.test(gl));
check("Gol Yükü: dengeli dağılımda uyarı yok", (() => { const h = ev("goalLoadCard([{my:0,pl:[{n:'A',g:3},{n:'B',g:3},{n:'C',g:3},{n:'D',g:3}]}])"); return /Gol yükü dengeli: en çok gol atan oyuncunun payı %25/.test(plain(h)) && !/vz-glw warn/.test(h); })());
check("Gol Yükü: iki oyuncuda yoğunlaşma cümlesi", /Gollerin %80’i iki oyuncudan/.test(plain(ev("goalLoadCard([{my:0,pl:[{n:'A',g:4},{n:'B',g:4},{n:'C',g:1},{n:'D',g:1}]}])"))));
check("Gol Yükü: 4 golden azında ve boş veride üretilmez", ev("goalLoadCard([{my:0,pl:[{n:'A',g:3}]}])+goalLoadCard([])+goalLoadCard()") === "");
check("Gol Yükü: Analiz ve Özet'te", (() => { ev("st.stab='a'"); const a = ev("statView(cur())"); const o = ev("st.ht='o';histView()"); return /Gol Yükü/.test(a) && /Gol Yükü/.test(o); })());
check("Gol Yükü: adaş oyuncular farklı takımlarda birleşmez", (() => { const h = plain(ev("goalLoadCard([{my:1,pl:[{n:'R. Veiga',g:3}]},{my:2,pl:[{n:'R. Veiga',g:3}]}])")); return (h.match(/R\. Veiga 3 gol/g) || []).length === 2; })());


/* ---- Aşama 3: boş kartlar, sekme tepesi, renk sözleşmesi ---- */
ev("st.tab=4;st.stab='a'");
const an = ev("statView(cur())");
check("Analiz: boş xG kartı artık tam kart değil (uzun açıklama yok)", !/Maç kaydederken «Gelişmiş İstatistik Ekle» alanını doldurduğunda/.test(an));
check("Analiz: boş Menajer Kimliği kartı yok, ince satır olarak var", !/Oyun Tarzın & Menajer Kimliği/.test(an) && /vz-thin/.test(an) && /Menajer Kimliği/.test(plain(an)) && /xG, xPts & Verimlilik/.test(plain(an)));
check("Analiz: ince satırlar sayfanın en altında (Gol Yükü'nden sonra)", an.indexOf("vz-thins") > an.indexOf("Gol Yükü") && an.lastIndexOf("class=\"card") < an.indexOf("vz-thins"));
check("Analiz: ince satır sayısı 2 ve tek satır yüksekliğinde (kart sınıfı yok)", (an.match(/class="vz-thin"/g) || []).length === 2 && !/vz-thins"[^>]*>[\s\S]*class="card/.test(an.slice(an.indexOf("vz-thins"))));
const mt = ev("st.ht='m';histView()"); ev("st.ht='o'");
check("Maçlar (kariyer): boş Menajer Profili ince satıra iner", !/Genel Menajer Profili<\/span><\/h3>/.test(mt) && /vz-thin/.test(mt));
/* Hero */
const heroOf = ht => { const h = ev(`st.ht='${ht}';histView()`); return { h, ok: h.indexOf("vz-hero") > 0 && h.indexOf("vz-hero") < (h.indexOf("</div></div>", h.indexOf("ptabs-wrap")) + 400), p: plain(h.slice(h.indexOf("vz-hero"), h.indexOf("vz-hero") + 400)) }; };
for (const [ht, re] of [["o", /[A-DF]\+? (Ön not|Kariyer notu)/], ["r", /\d+–\d+ En büyük galibiyetin/], ["k", /\d+\/\d+ Rozet kazandın/], ["e", /\d+ Evren sezonu/], ["s", /4 Sezon/], ["p", /\d+ Farklı rakip/], ["m", /%\d+ Galibiyet oranın/]]) {
  const r = heroOf(ht); const txt = plain(r.h.slice(r.h.indexOf("vz-hero") - 30, r.h.indexOf("vz-hero") + 500));
  check(`Hero (${ht}): sekme tepesinde tek büyük sayı/not`, r.h.indexOf("vz-hero") > -1 && re.test(txt.replace(/^[^>]*"?\s*/, "")) || re.test(txt), txt.slice(0, 90));
}
ev("st.ht='d'");
check("Hero: tepede, ayrıntılardan önce (Özet: hero < Karne < Kupa Dolabı < filtre)", (() => { const o = ev("st.ht='o';histView()"); return o.indexOf("vz-hero") < o.indexOf("Kariyer Karnesi") && o.indexOf("Kariyer Karnesi") < o.indexOf("Kupa Dolabı") && o.indexOf("Kupa Dolabı") < o.indexOf("hmod-grp"); })());
check("Hero tonları: Rekorlar galibiyet=yeşil, Koleksiyon=altın, Özet=nötr", /vz-hero win/.test(ev("st.ht='r';histView()")) && /vz-hero gold/.test(ev("st.ht='k';histView()")) && /class="card pglass vz-hero( prelim)?" /.test(ev("st.ht='o';histView()")));
ev("st.ht='o'");
for (const [k, re] of [["m", /%\d+ Galibiyet oranın/], ["a", /[A-DF]\+? (Ön not|Sezon notu)/], ["w", /\d+ MVP katkısı/]]) {
  const h = plain(ev(`st.stab='${k}';statView(cur())`)); check(`İstat hero (${k})`, re.test(h), h.slice(0, 120));
}
check("İstat hero: Ödüller altın, Maçlar yeşil", /vz-hero gold/.test(ev("st.stab='w';statView(cur())")) && /vz-hero win/.test(ev("st.stab='m';statView(cur())")));
ev("st.stab='m'");
check("Hero: boş kariyerde güvenli (hata/NaN yok)", (() => { const r = ev("(()=>{const sv=store;store={v:4,tn:TN,cur:0,nx:1,seasons:[]};let o='';try{for(const h of ['o','r','k','e','s','p','m']){st.ht=h;o+=histHero(h)}}catch(e){o='ERR '+e.message}store=sv;st.ht='o';return o})()"); return !/ERR|NaN|undefined/.test(r); })());
/* Renk sözleşmesi: altın yalnızca kupa/ödül */
import fs from "fs";
const OK_GOLD = /Kupa Dolabı|Rozetler|Yıldız Kartların|Şampiyonluk Nabzı|Evren Efsaneleri|Kariyer Efsaneleri|Turnuva Evreni Tarihi|Evren Özeti|Evrenin Devleri|Ortak Kupa Geçmişi|Turnuvanın En İyi 11|TOTS|MVP|Gol Krallığı/;
const goldBad = [];
for (const f of fs.readdirSync(ROOT).filter(n => n.endsWith(".js") && n !== "data.js")) {
  const src = fs.readFileSync(path.join(ROOT, f), "utf8");
  for (const m of src.matchAll(/psetCard\(\s*"\w+"\s*,\s*"gold"\s*,\s*([^,]+(?:,[^,]+)?)/g)) if (!OK_GOLD.test(m[1])) goldBad.push(f + ": " + m[1].slice(0, 40));
  for (const m of src.matchAll(/pk2 gold"><b>[^<]*<\/b><span>([^<]*)/g)) if (!/MOTM|Şampiyonluk/.test(m[1])) goldBad.push(f + ": pk2 " + m[1]);
}
check("Renk sözleşmesi: altın yalnızca kupa/ödül kartlarında", goldBad.length === 0, goldBad.join(" | "));
const css = fs.readFileSync(path.join(ROOT, "style.css"), "utf8");
check("Renk sözleşmesi: galibiyet/mağlubiyet/beraberlik tek kaynaktan (--c-win/--c-loss/--c-draw)", /--c-win:/.test(css) && /--c-loss:/.test(css) && /--c-draw:/.test(css) && /--ok:var\(--c-win\)/.test(css) && /\.vz-b\.l::after\{background:var\(--c-loss\)\}/.test(css));
check("Renk sözleşmesi: yeni kartlarda sabit renk kodu yok (hex)", !/#[0-9a-fA-F]{6}/.test(fs.readFileSync(path.join(ROOT, "ui-viz.js"), "utf8").slice(fs.readFileSync(path.join(ROOT, "ui-viz.js"), "utf8").indexOf("v30.18 · Sekme tepesi"))));
check("Marj kartı: galibiyet/mağlubiyet segmentleri semantik değişkenlerle", /--c-win/.test(ev("marginCard([{gf:2,ga:0},{gf:1,ga:2},{gf:3,ga:0}])")));


/* ---- Aşama A: Karne ön not / tür ayrımı, tembel hesaplama, hafif noktalar ---- */
const gm = (n) => `Array.from({length:${n}},(_,k)=>({id:777000+k,on:"Arsenal",opp:ixOf("Arsenal"),gf:3,ga:0,rd:"Grup"}))`;
check("Karne: 5 maçlık sezon 'Ön not' (kesin not değil), kartta da etiketli", /Ön not/.test(plain(ev("careerReportHero()"))) && /Ön not/.test(plain(ev("careerReportCard()"))) && /en az 6 maçta kesinleşir/.test(plain(ev("careerReportCard()"))));
const six = ev(`(()=>{const c=store.seasons[3],sv=c.mt;c.mt=sv.concat(${gm(2)});const r=careerReportHero()+"||"+careerReportCard();c.mt=sv;return r})()`);
check("Karne: 6+ maçta hero 'Kariyer notu', ön not uyarısı yok", /Kariyer notu/.test(plain(six)) && !/kesinleşir/.test(plain(six)), plain(six).slice(0, 140));
check("Karne: 3 maçlık sezon ön not (D değil kesin not gibi sunulmaz)", /Ön not/.test(plain(ev(`(()=>{const c=store.seasons[3],sv=c.mt;c.mt=sv.slice(0,3);const r=careerReportHero();c.mt=sv;return r})()`))));
check("Karne: hero ve kart notu çift göstermez (kartta harf notu yok, 'N sezon' var)", (() => { const k = ev(`(()=>{const c=store.seasons[3],sv=c.mt;c.mt=sv.concat(${gm(2)});const r=careerReportCard();c.mt=sv;return r})()`); return /xfpill sky">3 sezon</.test(k) && !/xfpill sky">[A-DF]\+?</.test(k); })());
check("Karne: kupa sezonu kupa sezonlarıyla kıyaslanır ('3 kupa sezonuyla')", /3 kupa sezonuyla/.test(plain(ev(`(()=>{const c=store.seasons[3],sv=c.mt;c.mt=sv.concat(${gm(2)});const r=careerReportHero();c.mt=sv;return r})()`))));
check("Karne: lig sezonu lig sezonlarıyla kıyaslanır ('3 lig sezonuyla')", /3 lig sezonuyla/.test(plain(ev(`(()=>{const c=store.seasons[3],sv=c.mt,sc=store.seasons.map(x=>x.cfg);store.seasons.forEach(x=>x.cfg={lg:1});c.mt=sv.concat(${gm(2)});const r=careerReportHero();c.mt=sv;store.seasons.forEach((x,i)=>x.cfg=sc[i]);return r})()`))));
check("Karne: aynı türden yeterli sezon yoksa karışık olduğunu söyler", /kupa ve lig karışık/.test(plain(ev(`(()=>{const c=store.seasons[3],sv=c.mt,sc=store.seasons.map(x=>x.cfg);store.seasons.slice(0,3).forEach(x=>x.cfg={lg:1});c.mt=sv.concat(${gm(2)});const r=careerReportHero();c.mt=sv;store.seasons.forEach((x,i)=>x.cfg=sc[i]);return r})()`))));
/* Tembel hesaplama: ağır kartlar yalnızca kendi sekmesinde çalışır */
ev(`globalThis.__n={};["clutchStats","careerLegendsCard","universeLegendsCard","posDistCard"].forEach(n=>{const f=globalThis[n];if(typeof f!=="function")return;__n[n]=0;globalThis[n]=function(){__n[n]++;return f.apply(this,arguments)}})`);
const cnt = (ht) => JSON.parse(ev(`(()=>{Object.keys(__n).forEach(k=>__n[k]=0);st.ht='${ht}';st.hmod='all';histView();return JSON.stringify(__n)})()`));
const cP = cnt("p"), cK = cnt("k"), cS = cnt("s"), cR = cnt("r"), cO = cnt("o");
check("Tembel: Rakipler/Koleksiyon/Sezonlar sekmeleri Özet-Rekor-Evren kartlarını hesaplamaz (Rozetler yalnız clutchStats kullanır)", [cP, cS].every(c => Object.values(c).every(v => v === 0)) && cK.careerLegendsCard === 0 && cK.universeLegendsCard === 0 && cK.posDistCard === 0, JSON.stringify([cP, cK, cS]));
check("Tembel: Rekorlar yalnızca Kariyer Yıldızları'nı (clutchStats) hesaplar", cR.clutchStats >= 1 && !(cR.careerLegendsCard > 0), JSON.stringify(cR));
check("Tembel: Özet yalnızca kendi efsane kartını hesaplar, Rekorlar bloğunu hesaplamaz", cO.clutchStats === 0, JSON.stringify(cO));
ev("st.ht='o'");
/* Rakip Gücü: hafif noktalar, tek dinleyici, üst sınır */
const big = ev(`(()=>{const x=store.seasons[0],M=[];for(let i=0;i<900;i++)M.push({id:i,on:["PSG","Real Madrid","Arsenal","Bayern"][i%4],gf:i%4,ga:i%3,rd:"Grup"});return oppPowerCard(M.map(m=>({m,x})))})()`);
check("Rakip Gücü: 900 maçta yalnızca son 240 nokta çizilir, etiket 'son 240'", (big.match(/class="vz-pd /g) || []).length === 240 && /son 240/.test(big));
check("Rakip Gücü: 900 maçlık kart 60 KB altında (önce ~340 KB)", big.length < 60000, Math.round(big.length / 1024) + " KB");
check("Noktalarda satır içi onclick/tabindex yok; veri data-cap'te", !/onclick=|tabindex=/.test(big) && /data-cap="/.test(big));
check("Harita noktaları da satır içi onclick kullanmaz", !/onclick=/.test(ev("atkDefMapCard()")) && /data-cap="/.test(ev("atkDefMapCard()")));
check("Geçmiş › Maçlar sekmesi 150 KB altında (900 maçlık veride)", (() => { const h = ev(`(()=>{const sv=store.seasons[0].mt;store.seasons[0].mt=Array.from({length:900},(_,i)=>({id:i,on:["PSG","Real Madrid","Arsenal","Bayern"][i%4],gf:i%4,ga:i%3,rd:"Grup"}));st.ht='m';const r=histView();store.seasons[0].mt=sv;st.ht='o';return r})()`); return h.length < 150000; })());

console.log(`\nSonuç: ${pass} geçti, ${fail} başarısız.`);
process.exit(fail ? 1 : 0);
