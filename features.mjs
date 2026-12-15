/* FC 27 Grup Ligi · Özellik Testleri (v30.26): Koleksiyon, filtre bağlama, yeni istatistikler, hero */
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
check("Özet: Kupa Dolabı en üstte, sonra hero + karne", (() => { const o = ev("st.ht='o';st.hmod='all';histView()"); return o.indexOf("vz-hero") > 0 && o.indexOf("Kupa Dolabı") < o.indexOf("vz-hero") && o.indexOf("vz-hero") < o.indexOf("Kariyer Karnesi"); })());
check("Not eşikleri: 95→A+, 85→A, 72→B+, 63→B, 52→C+, 41→C, 33→D+, 22→D, 5→F", ev("[95,85,72,63,52,41,33,22,5].map(krGrade).join(',')") === "A+,A,B+,B,C+,C,D+,D,F");
check("Türkçe -den eki: %0 %20 %35 %72 %100", ev("[0,20,35,72,100].map(trPctAbl).join(' ')") === "%0’ından %20’sinden %35’inden %72’sinden %100’ünden");
/* Hücum–Savunma Haritası */
const mp = ev("atkDefMapCard()");
check("Harita: sezon başına bir nokta (4), şampiyon altın", (mp.match(/class="vz-dot/g) || []).length === 4 && (mp.match(/vz-dot ch/g) || []).length === 1);
check("Harita: çerçeve yok, noktalar kutu içinde", !/vz-zone|vz-zl/.test(mp) && inBox(mp, 300, 222), "");
check("Harita: Rekorlar sekmesinde", (() => { ev("st.ht='r'"); const h = ev("histView()"); ev("st.ht='o'"); return /Hücum–Savunma Haritası/.test(h); })());
check("Harita: tek sezonda üretilmez", ev("(()=>{const sv=store.seasons;store.seasons=sv.slice(0,1);const r=atkDefMapCard();store.seasons=sv;return r})()") === "");
check("Harita: her sezonda seçim halkası ve etiket", (mp.match(/class="vz-ring"/g) || []).length === 4 && /Altın nokta şampiyon/.test(mp));
/* Rakip Gücü Dağılımı */
const op = ev("oppPowerCard(allM())");
check("Rakip Gücü: grupların maç toplamı 22", [...op.matchAll(/<span>(\d+) maç ·/g)].reduce((a, m) => a + +m[1], 0) === 22);
check("Rakip Gücü: açılır maç listesi ve G/B/M açıklaması, NaN yok", /class="opx-m"/.test(op) && /Mağlubiyet/.test(op) && !/NaN|undefined|Infinity/.test(op));
const bad = ev(`(function(){const sv=store.seasons;const x=mk(99,99);x.my=ixOf("Inter")??0;x.name="T";
  const strong=T.map((t,i)=>[t.g,i]).sort((a,b)=>b[0]-a[0])[0][1];
  x.mt=[0,1,2,3].map(k=>({id:9900+k,on:T[strong].n,opp:strong,gf:0,ga:2+k%2,rd:"Grup"})).concat([0,1].map(k=>({id:9910+k,on:T[T.map((t,i)=>[t.g,i]).sort((a,b)=>a[0]-b[0])[0][1]].n,gf:3,ga:0,rd:"Grup"})));
  const r=oppPowerCard(x.mt.map(m=>({m,x})));return r})()`);
check("Rakip Gücü: zorlanılan grup işaretli ve cümlesi doğru", /class="opx bad"/.test(bad) && /rakiplerde tökezledin: 0G 0B 4M/.test(plain(bad)), plain(bad).slice(-160));
check("Rakip Gücü: 2 maçtan azında üretilmez", ev("oppPowerCard(allM().slice(0,1))") === "");
check("Rakip Gücü: Analiz ve Maçlar sekmesinde tek kart", (() => { ev("st.stab='a'"); const a = ev("statView(cur())"); const m = ev("st.ht='m';histView()"); ev("st.ht='o'"); return [a, m].every(h => h.split(">Rakip Gücü<").length === 2 && !h.includes("Rakip Güç Katmanı")); })());
/* Gol Yükü */
const gl = ev("goalLoadCard([store.seasons[3]])"), glp = plain(gl);
check("Gol Yükü: 10 gol, A 6 (%60), podyum ve uyarı", /10 gol/.test(glp) && /Oyuncu A 6 gol %60/.test(glp) && /Gollerin %60’ı tek oyuncudan/.test(glp) && /vz-glw warn/.test(gl));
check("Gol Yükü: podyumda 3 oyuncu", (gl.match(/class="vz-pod /g) || []).length === 3);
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
check("Hero: tepede, ayrıntılardan önce (Özet: Kupa Dolabı < hero < Karne < filtre)", (() => { const o = ev("st.ht='o';histView()"); return o.indexOf("Kupa Dolabı") < o.indexOf("vz-hero") && o.indexOf("vz-hero") < o.indexOf("Kariyer Karnesi") && o.indexOf("Kariyer Karnesi") < o.indexOf("hmod-grp"); })());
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
check("Renk sözleşmesi: yeni kartlarda sabit renk kodu yok (hex)", !/#[0-9a-fA-F]{6}/.test(fs.readFileSync(path.join(ROOT, "ui-viz.js"), "utf8").slice(fs.readFileSync(path.join(ROOT, "ui-viz.js"), "utf8").indexOf("v30.25 · Sekme tepesi"))));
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
check("Rakip Gücü: 900 maçta grup başına en çok 15 maç listelenir", (big.match(/class="opx-m"/g) || []).length <= 60);
check("Rakip Gücü: 900 maçlık kart 60 KB altında (önce ~340 KB)", big.length < 60000, Math.round(big.length / 1024) + " KB");
check("Rakip Gücü: satır içi onclick yok", !/onclick=/.test(big));
check("Harita noktaları da satır içi onclick kullanmaz", !/onclick=/.test(ev("atkDefMapCard()")) && /data-cap="/.test(ev("atkDefMapCard()")));
check("Geçmiş › Maçlar sekmesi 150 KB altında (900 maçlık veride)", (() => { const h = ev(`(()=>{const sv=store.seasons[0].mt;store.seasons[0].mt=Array.from({length:900},(_,i)=>({id:i,on:["PSG","Real Madrid","Arsenal","Bayern"][i%4],gf:i%4,ga:i%3,rd:"Grup"}));st.ht='m';const r=histView();store.seasons[0].mt=sv;st.ht='o';return r})()`); return h.length < 150000; })());

/* v30.25: yıldız kartları sezon bazlı; rekor kartları varsayılan kapalı */
const stars = ev(`(()=>{const sv=store.seasons;store.seasons=[{id:1,name:'Sezon 1',my:0,pl:[{n:'A',g:12,a:0,mom:0},{n:'B',g:6,a:0,mom:0},{n:'C',g:3,a:0,mom:0},{n:'D',g:2,a:0,mom:0}]},{id:2,name:'Sezon 2',my:0,pl:[{n:'A',g:4,a:0,mom:0}]}];const r=JSON.stringify(starData().map(p=>[p.n,p.season,p.sc]));const h=starsCard();store.seasons=sv;return [r,h]})()`);
check("Yıldız: her kart tek sezon, 3 puan altı yok", stars[0] === JSON.stringify([["A","Sezon 1",12],["B","Sezon 1",6],["A","Sezon 2",4],["C","Sezon 1",3]]), stars[0]);
check("Yıldız: Altın 1, Gümüş 1, Bronz 2", /Altın · 1/.test(stars[1]) && /Gümüş · 1/.test(stars[1]) && /Bronz · 2/.test(stars[1]));
check("Rekor kartları varsayılan kapalı", (() => { const h = ev("st.fo={};st.ht='r';histView()"); ev("st.ht='o'"); return /<details class="card pglass prec pfold" /.test(h) || /<details class="card pglass prec pfold" ontoggle/.test(h); })());
/* v30.26: premium sezon ana ekranı — Soyunma Odası ve Sezon Hedefi */
const lockH = ev("lockerStrip(store.seasons[3],ixOf('PSG'))");
check("Soyunma Odası: ikonlu başlık ve en az bir satır", /vzs-h/.test(lockH) && /Soyunma Odası/.test(lockH) && (lockH.match(/class="vzl-i /g) || []).length >= 1);
check("Soyunma Odası: rakip yıldızı gösterilir", /Rakipte dikkat/.test(lockH));
check("Soyunma Odası: rakip yoksa boş döner", ev("lockerStrip(store.seasons[3],null)") === "");
const goalH = ev("(function(){const s=store.seasons[3];s.P=[0,1,2,3,4,5];s.res=null;return goalCard(s)})()");
check("Sezon Hedefi: ana hedef şeridi, durum hapı ve 3 alt hedef", /vzg-main/.test(goalH) && /vzs-pill go/.test(goalH) && (goalH.match(/class="vzg-r/g) || []).length === 3);
check("Sezon Hedefi: ilerleme çubuğu genişliği 0–100 aralığında", [...goalH.matchAll(/<u style="width:(\d+)%"/g)].every(m => +m[1] >= 0 && +m[1] <= 100));
check("Sezon Hedefi: kısa liglerde kart yok", (() => { const h = ev("(function(){const s=store.seasons[3];const o=s.P;s.P=[0,1];const r=goalCard(s);s.P=o;return r})()"); return h === ""; })());

/* ---- v30.28: kupaya özel 10 takım bekleme ---- */
ev(`(function(){
  const pre=id=>CUP_PRESETS.find(p=>p.id===id);
  const mkCup=(id,n,my,cup)=>{const x=mk(id,n);if(cup){const p=pre(cup);x.cfg=cp(p.cfg);x.rl=cp(p.rl)}x.my=my;return x};
  const S=[];let id=1;
  for(let k=0;k<12;k++)S.push(mkCup(id++,id,k,\"ucl\"));          /* 12 ŞL sezonu: takım 0..11 */
  S.push(mkCup(id++,id,50,\"uel\"));S.push(mkCup(id++,id,51,\"uecl\"));  /* araya AL ve KL */
  S.push(mkCup(id++,id,null,\"ucl\"));                           /* sıradaki ŞL sezonu */
  S.push(mkCup(id++,id,null,\"uel\"));                           /* sıradaki AL sezonu */
  S.push(mkCup(id++,id,null,null));                              /* hazır şablon dışı */
  store={v:4,tn:TN,cur:S[0].id,nx:id,seasons:S};
})()`);
const cdU = ev("recentCooldownList(store.seasons[14])"), cdE = ev("recentCooldownList(store.seasons[15])"), cdO = ev("recentCooldownList(store.seasons[16])");
check("Bekleme: ŞL'de son 10 farklı ŞL takımı (11→2), AL/KL takımları karışmaz", JSON.stringify(cdU) === JSON.stringify([11,10,9,8,7,6,5,4,3,2]), JSON.stringify(cdU));
check("Bekleme: 10 ŞL sezonu geçen takım (0 ve 1) yeniden çıkabilir", !cdU.includes(0) && !cdU.includes(1));
check("Bekleme: AL yalnızca AL geçmişine bakar", JSON.stringify(cdE) === JSON.stringify([50]), JSON.stringify(cdE));
check("Bekleme: hazır şablon dışı formatta tüm sezonlar sayılır (en fazla 10)", cdO.length === 10 && cdO.includes(51) && cdO.includes(50), JSON.stringify(cdO));
check("Bekleme: sabit 10", ev("TEAM_COOLDOWN") === 10);
check("Takım seç düğmesi etiketi kupada 'bu kupada son 10'", /bu kupada son 10 takım tekrarsız/.test(plain(ev("(function(){const s=store.seasons[14];s.P=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20];s.lk=true;store.cur=s.id;return teamView(s)})()"))));

check("Takım seçimi kartları: tek sütun minmax(0,1fr) ile taşmaz, açıklama sarılır", /\.tm-opts\{[^}]*grid-template-columns:minmax\(0,1fr\)/.test(css) && /\.tm-opts \.su-tm small\{[^}]*white-space:normal/.test(css));


/* ---- v30.32: Hafta Gecesi (ui-night.js) ---- */
ev(`globalThis.__wn=(()=>{
  const names=i=>T[i].n;
  const base=(cfg,P,G,ucl)=>{const s=mk(1,1);s.cfg=cfg;s.P=P;s.G=G;s.my=P[0];s.name="WN";if(ucl){s.cup="ucl";s.rl=Object.assign(cp(DEFR),{rg:"eu",cap:4,gcap:1,dm:"pot"})}return s};
  const mkUcl=()=>{const P=[...Array(36).keys()].map(i=>i*3);const s=base({N:36,gs:36,q:24,gl:1,kl:2,fl:1,ucl:1},P,null,true);const d=genUclDraw(s);s.G=d.G;s.ucl={pots:d.pots,fx:d.rounds};s.my=P[5];return s};
  const mkClassic=()=>{const P=[...Array(8).keys()].map(i=>i*5+1);return base({N:8,gs:4,q:2,gl:1,kl:1,fl:1},P,[P.slice(0,4),P.slice(4)])};
  const mkLeague=()=>{const P=[...Array(6).keys()].map(i=>i*7+2);return base({N:6,gs:6,q:0,gl:1,kl:1,fl:1,lg:1},P,[P.slice()])};
  const addMy=(s,w)=>{
    let opp=null;
    if(isUcl(s.cfg)){const it=uclMySchedule(s).find(x=>x.w===w);opp=it?it.opp:null}
    else{const g=s.G.find(x=>x.includes(s.my)),ord=[s.my,...g.filter(x=>x!==s.my)],rn=circleRounds(ord,false)[w-1],pr=rn.find(([a,b])=>a===s.my||b===s.my);opp=pr[0]===s.my?pr[1]:pr[0]}
    s.mt.push({id:1000+w,on:names(opp),gf:1+(w%2),ga:w%3===0?1:0,rd:"Grup",opp});
  };
  const use=s=>{store={v:4,tn:TN,cur:s.id,nx:2,seasons:[s]};return s};
  return{mkUcl,mkClassic,mkLeague,addMy,use}
})()`);
const wnRun = (kind, weeks) => JSON.parse(ev(`(()=>{
  const s=__wn.use(__wn[${JSON.stringify(kind)}]());const out=[];
  for(let w=1;w<=${weeks};w++){
    __wn.addMy(s,w);
    const c=weekNight.prep(s),msg=simNextWeek(s),v=weekNight.verify(s,c);
    out.push({w,ok:!!(v&&v.ok),n:v?v.plan.matches.length:-1,fin:v?v.plan.fin:null,live:v?v.live:[],real:v?v.real:[],lines:v?v.plan.lines.map(x=>x.at):[],dur:v?v.plan.dur:0,gaps:v?v.plan.ev.map((e,i,a)=>i?e.t-a[i-1].t:1e9):[],goals:v?v.plan.ev.length:0,msg});
  }
  return JSON.stringify(out)})()`));
const wnU = wnRun("mkUcl", 8), wnC = wnRun("mkClassic", 3), wnL = wnRun("mkLeague", 5);
/* (a) animasyon sonu sıralaması = calcGroupTable sonrası sıralama */
check("Hafta Gecesi (a): ŞL 8 haftanın hepsinde canlı hesap = calcGroupTable (sıra, puan, averaj, gol)", wnU.length === 8 && wnU.every(r => r.ok && r.n >= 15 && r.live.join() === r.real.join()), wnU.filter(r => !r.ok).map(r => r.w).join());
check("Hafta Gecesi (a): ŞL çizgileri 8 ve 24; 8. haftada son hafta işareti", wnU.every(r => r.lines.join() === "8,24") && wnU[7].fin === true && wnU[0].fin === false);
check("Hafta Gecesi (a): klasik 4'lü grup (2 grup) 3 haftada birebir aynı, çizgi = qMax (2)", wnC.length === 3 && wnC.every(r => r.ok && r.live.join() === r.real.join() && r.lines.join() === "2"), JSON.stringify(wnC.map(r => r.ok)));
check("Hafta Gecesi (a): Puan Ligi 5 haftada birebir aynı ve çizgi yok", wnL.length === 5 && wnL.every(r => r.ok && r.lines.length === 0));
check("Hafta Gecesi: goller ≥250 ms aralıkta, süre 12–16 sn", wnU.every(r => r.goals === 0 || (Math.min(...r.gaps.slice(1)) >= 250 && r.dur >= 12000 && r.dur <= 16000)), JSON.stringify(wnU.map(r => [r.goals, r.dur])));
const wnPlanA = ev(`(()=>{const s=__wn.use(__wn.mkClassic());__wn.addMy(s,1);const c=weekNight.prep(s);simNextWeek(s);const a=weekNight.verify(s,c).plan,b=weekNight.verify(s,c).plan;return JSON.stringify([a.ev,a.dur])===JSON.stringify([b.ev,b.dur])&&a.other===(s.sim.gm[1]&&s.sim.gm[1][0]?s.sim.gm[1][0].length:0)})()`);
check("Hafta Gecesi: gol sırası hafta tohumundan deterministik; diğer gruplar '+N maç' olarak sayılır", wnPlanA === true);
check("Hafta Gecesi: Türkçe sıra eki (1.’sin 3.’sün 6.’sın 9.’sun 24.’sün)", ev("[1,3,6,9,10,16,20,24].map(weekNight.trSin).join(' ')") === "1.’sin 3.’sün 6.’sın 9.’sun 10.’sun 16.’sın 20.’sin 24.’sün");
/* (b) "Önce…" uyarısı, null ve aynı hafta → katman açılmaz */
const wnB = JSON.parse(ev(`(()=>{
  const s=__wn.use(__wn.mkUcl());const c=weekNight.prep(s),msg=simNextWeek(s),op=weekNight.open(s,c,msg);const a={msg,op,st:weekNight.state().open,w:s.sim.w};
  const s2=__wn.use(__wn.mkClassic());for(let w=1;w<=3;w++){__wn.addMy(s2,w);simNextWeek(s2)}
  const c2=weekNight.prep(s2),m2=simNextWeek(s2),op2=weekNight.open(s2,c2,m2);
  s2.res={st:1};const c3=weekNight.prep(s2);
  return JSON.stringify({a,m2,op2,st2:weekNight.state().open,resNull:c3===null})})()`));
check("Hafta Gecesi (b): «Önce…» uyarısında katman açılmaz ve hafta ilerlemez", /^Önce/.test(wnB.a.msg) && wnB.a.op === false && wnB.a.st === false && wnB.a.w === 0, JSON.stringify(wnB.a));
check("Hafta Gecesi (b): tüm haftalar simüleyse (zaten simüle edildi) açılmaz; s.res'te hazırlık null", /zaten simüle/.test(wnB.m2) && wnB.op2 === false && wnB.st2 === false && wnB.resNull === true);
const mainSrc = fs.readFileSync(path.join(ROOT, "main.js"), "utf8");
check("Hafta Gecesi (b): main.js simw dalında «Önce» erken dönüşü açmadan önce çıkar; açma kaydetmeden sonra", /a=="simw"\)\{wn=[^;]*;const msg=simNextWeek\(s\);if\(msg&&msg\.startsWith\("Önce"\)\)\{ask\(msg\);render\(\);return\}/.test(mainSrc) && mainSrc.indexOf("wnSv=save(!!wn)") < mainSrc.indexOf("weekNight.open(s,wn,un)"));
/* (c) reduced-motion: animasyon yok, doğrudan özet */
const wnCtl = `globalThis.__tm=new Set();globalThis.__st0=setTimeout;globalThis.__ct0=clearTimeout;
  setTimeout=(f,d,...a)=>{const id=__st0(()=>{__tm.delete(id);f(...a)},d);__tm.add(id);return id};clearTimeout=id=>{__tm.delete(id);__ct0(id)};`;
ev(wnCtl);
const wnRM = JSON.parse(ev(`(()=>{
  const out={};const run=pre=>{const s=__wn.use(__wn.mkUcl());if(pre)pre();__wn.addMy(s,1);const c=weekNight.prep(s);simNextWeek(s);const n0=__tm.size,op=weekNight.open(s,c,"1. hafta maçları simüle edildi");const r={op,done:weekNight.state().done,timer:weekNight.state().timer,added:__tm.size-n0};weekNight.close();return r};
  const mm=matchMedia;matchMedia=()=>({matches:true});out.mq=run();matchMedia=mm;
  out.setting=run(()=>{store.motion=0});
  return JSON.stringify(out)})()`));
check("Hafta Gecesi (c): prefers-reduced-motion → doğrudan özet, zamanlayıcı yok", wnRM.mq.op === true && wnRM.mq.done === true && wnRM.mq.timer === false && wnRM.mq.added === 0, JSON.stringify(wnRM.mq));
check("Hafta Gecesi (c): Hareket ayarı Kapalı → doğrudan özet, zamanlayıcı yok", wnRM.setting.op === true && wnRM.setting.done === true && wnRM.setting.added === 0, JSON.stringify(wnRM.setting));
/* (d) Atla / kapat / animasyon ayarı kapalı */
const wnD = JSON.parse(ev(`(()=>{
  elogReset=()=>localStorage.removeItem(ELK);elogReset();
  const s=__wn.use(__wn.mkUcl());__wn.addMy(s,1);const c=weekNight.prep(s);simNextWeek(s);
  const n0=__tm.size,op=weekNight.open(s,c,"ok"),run=weekNight.state(),added=__tm.size-n0;
  weekNight.act("wnskip");const sk=weekNight.state(),left=__tm.size-n0;
  weekNight.act("wnskip");const again=weekNight.state();
  weekNight.act("wnclose");const cl=weekNight.state();
  const s2=__wn.use(__wn.mkUcl());__wn.addMy(s2,1);const c2=weekNight.prep(s2);simNextWeek(s2);weekNight.open(s2,c2,"ok");const n1=__tm.size;weekNight.close();const afterClose=__tm.size-(n1-1);
  const s3=__wn.use(__wn.mkUcl());store.wn=0;const off=weekNight.prep(s3);store.wn=undefined;
  return JSON.stringify({op,run,added,sk,left,again,cl,afterClose,off,log:elogGet().filter(x=>x.k==="gecesi").length})})()`));
check("Hafta Gecesi (d): canlı oynatma zamanlayıcı kurar (kontrol)", wnD.op === true && wnD.run.open === true && wnD.run.done === false && wnD.run.timer === true && wnD.added >= 1, JSON.stringify(wnD));
check("Hafta Gecesi (d): Atla → final özet, 0 zamanlayıcı kalır; ikinci Atla zararsız; Kapat katmanı kaldırır", wnD.sk.done === true && wnD.sk.timer === false && wnD.left === 0 && wnD.again.done === true && wnD.cl.open === false, JSON.stringify(wnD));
check("Hafta Gecesi (d): oynatma ortasında kapatmak zamanlayıcı sızdırmaz", wnD.afterClose === 0, String(wnD.afterClose));
check("Hafta Gecesi: Atla sonrası gerçek tabloya oturma uyuşmazlık günlüğü (elog) üretmez", wnD.log === 0, String(wnD.log));
check("Hafta Gecesi: animasyon ayarı Kapalı iken hazırlık yapılmaz (eski anlık davranış)", wnD.off === null);
ev(`setTimeout=__st0;clearTimeout=__ct0`);
/* Yapı: tek global, yeni aksiyonlar, ayar ve CSS */
const nightSrc = fs.readFileSync(path.join(ROOT, "ui-night.js"), "utf8");
check("Hafta Gecesi: ui-night.js tek üst düzey sembol (weekNight), ses yok", [...nightSrc.matchAll(/(?:^|\n)(?:const|let|var|function|class)\s+([A-Za-z_$][\w$]*)/g)].map(m => m[1]).join() === "weekNight" && !/new Audio|AudioContext/.test(nightSrc));
check("Hafta Gecesi: wnskip/wnclose main.js'te karşılanır; wnset ayarda var", /a=="wnskip"\|\|a=="wnclose"/.test(mainSrc) && /a=="wnset"/.test(mainSrc) && /data-a="wnset"/.test(fs.readFileSync(path.join(ROOT, "store.js"), "utf8")));
check("Hafta Gecesi: yalnız transform/opacity kayması, mevcut scbump/goalring/flash yeniden kullanılır", /\.wn-r\{[^}]*transition:transform \.45s/.test(css) && /animation:scbump/.test(css.slice(css.indexOf(".wn-g.bump"))) && /animation:goalring/.test(css.slice(css.indexOf(".wn-t.goal::after"))) && /animation:flash/.test(css.slice(css.indexOf(".wn-t.goal")) ));
check("Hafta Gecesi: sim.js ortak karşılaştırıcı grpCmp'yi calcGroupTable kullanır", /\.sort\(grpCmp\(s\)\)/.test(fs.readFileSync(path.join(ROOT, "sim.js"), "utf8")));

console.log(`\nSonuç: ${pass} geçti, ${fail} başarısız.`);
process.exit(fail ? 1 : 0);
