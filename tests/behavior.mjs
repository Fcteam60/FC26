/* FC 27 Grup Ligi · Davranış Testleri (v30.26): sentetik sezon verisiyle yeni özellikleri çalıştırır */
import vm from "vm";
import path from "path";
import { fileURLToPath } from "url";
import { boot } from "./harness.mjs";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { ctx, errs } = boot(ROOT);
const ev = s => vm.runInContext(s, ctx);
let pass = 0, fail = 0;
const check = (name, ok, info) => { if (ok) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (info ? " → " + info : "")); } };
console.log("\nFC 27 Grup Ligi · Davranış Testleri\n");
check("Betikler hatasız yüklendi", errs.length === 0, errs.join(" | "));
ev(`(function(){
  const nm=["PSG","Real Madrid","Arsenal","Bayern","Barcelona","Juventus"].filter(n=>ixOf(n)!==undefined);
  const defs=[["Sezon 1",[[0,3,0],[1,2,2],[2,1,0],[3,0,1],[0,4,1,"Çeyrek final"],[4,2,1,"Yarı final"],[1,0,2,"Final"]],5],
    ["Sezon 2",[[0,1,1],[1,2,0],[2,5,0],[3,3,2],[0,2,2,"Son 16"],[2,1,0,"Çeyrek final"]],6],
    ["Sezon 3",[[0,0,3],[1,1,1],[2,2,0],[5,1,0]],3]];
  let id=1;const S=defs.map(([name,ms,stg])=>{const x=mk(id,id);id++;x.name=name;x.my=ixOf("Inter")??0;
    x.res={st:stg,pts:10,ch:stg==7?x.my:null};x.mt=ms.map((m,k)=>({id:x.id*100+k,on:nm[m[0]],gf:m[1],ga:m[2],rd:m[3]||"Grup",opp:ixOf(nm[m[0]])}));return x});
  store={v:4,tn:TN,cur:S[2].id,nx:4,seasons:S};
})()`);
const plain = h => h.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<img[^>]*>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

/* Rekorlar */
const rec = plain(ev("recCard()"));
check("Rekorlar: en büyük galibiyet 5–0 (Sezon 2)", /En Büyük Galibiyet Arsenal Sezon 2 · Grup 5–0/.test(rec));
check("Rekorlar: en ağır mağlubiyet 0–3", /En Ağır Mağlubiyet PSG Sezon 3 · Grup 0–3/.test(rec));
check("Rekorlar: galibiyet serisi 3, kariyer yenilmezliği 6", /3 Galibiyet Serisi/.test(rec) && /6 Yenilmezlik Serisi/.test(rec));
check("Rekorlar: aktif gol yememe serisi 'SÜRÜYOR'", /Gol Yememe Serisi[^]*?SÜRÜYOR/.test(rec));
check("Rekorlar: sezon ve rakip kartları (Kurbanın / Kâbusun)", /Sezon Rekorları/.test(rec) && /Kurbanın Arsenal/.test(rec) && /Kâbusun/.test(rec));
check("Rekorlar: boş veride güvenli", ev("const sv=store;store={seasons:[],cur:0};const r=recCard();store=sv;r").includes("Maç sonuçları girildikçe"));

/* Rakip Dosyası */
const dk = plain(ev("st.rdos='PSG';st.rdsc='k';rdosDlg()"));
check("Rakip Dosyası: kariyer 2-2-1, 10–7", /2-2-1 G-B-M/.test(dk) && /10–7/.test(dk), dk.slice(0, 160));
check("Rakip Dosyası: sezon sezon döküm 3 satır", (dk.match(/Sezon [123] /g) || []).length >= 3);
const ds = plain(ev("st.rdsc='s';rdosDlg()"));
check("Rakip Dosyası: 'Bu Sezon' yalnızca güncel sezonu sayar (0-0-1)", /0-0-1 G-B-M/.test(ds), ds.slice(0, 160));
check("Rakip Dosyası: bilinmeyen rakip boş döner", ev("st.rdos='Yok FC';rdosDlg()") === "");
ev("st.rdos=null");

/* Isı haritası: 3 görünüm × 2 ölçü */
let heatOk = true, heatInfo = "";
for (const m of ["c", "r", "s"]) for (const t of ["p", "g"]) {
  const h = ev(`st.hxm='${m}';st.hxt='${t}';st.hxo=undefined;heatCard()`);
  if (!h || !/hx-c/.test(h) || /NaN|undefined/.test(h)) { heatOk = false; heatInfo += m + t + " "; }
}
check("Isı haritası: 6 görünüm/ölçü kombinasyonu geçerli HTML üretir", heatOk, heatInfo);
check("Isı haritası: sezon×aşama sütunları sıralı (Grup … Final)", /Grup Son 16 ÇF YF Final/.test(ev("hxData('s').cols.map(c=>c.lbl).join(' ')")));
check("Güç sıralaması: satırlar en iyiden en zora", ev("['c','r','s'].every(m=>['p','g'].every(t=>{const v=hxRank(hxData(m),t).map(e=>hxVal(e.t,t));return v.every((x,i)=>!i||v[i-1]>=x)}))"));
check("Güç sıralaması: varsayılan tek satır açık, kapatılınca hiçbiri", ev("st.hxm='c';st.hxo=undefined;(heatCard().match(/hx-det/g)||[]).length") === 1 && !/hx-det/.test(ev("st.hxo='';heatCard()")));
ev("st.hxo=undefined");

/* Canvas gerektiren yardımcılar için kayıt yapan sahte bağlam */
ev(`globalThis.__stub=()=>{const calls=[];const c=new Proxy({}, {get:(t,k)=>{if(k==='measureText')return s=>({width:String(s).length*10});if(k==='createLinearGradient'||k==='createRadialGradient')return()=>({addColorStop(){}});if(k==='createImageData')return()=>({data:new Uint8ClampedArray(64*64*4)});return()=>{calls.push(k)}},set:()=>true});
  document.createElement=()=>({width:0,height:0,getContext:()=>c,style:{}});Path2D=class{};Image=class{set src(v){setTimeout(()=>this.onload&&this.onload(),0)}};return calls}`);
let posterOk = true, posterInfo = "";
for (const m of ["c", "r", "s"]) {
  const r = await ev(`(async()=>{const calls=__stub();st.hxm='${m}';st.hxt='p';const cv=await isiCv();return cv.width+'x'+cv.height+':'+calls.length})()`);
  const mm = /^1080x(\d+):(\d+)$/.exec(r);
  if (!mm || +mm[1] < 1080 || +mm[2] < 50) { posterOk = false; posterInfo += m + "=" + r + " "; }
}
check("Isı haritası posteri: 3 görünümde 1080px canvas çizer", posterOk, posterInfo);

/* Sezon hikâyesi */
const sr = await ev(`(async()=>{__stub();const x=store.seasons[0];x.res={st:7,ch:x.my,ru:ixOf('PSG'),topG:{n:'A',ti:x.my,g:9},mvp:{n:'B',ti:x.my,g:5,a:4},pts:12};
  const D=await storyPrep(x);D.sur={ti:ixOf('PSG'),pRk:9,aRk:2,diff:7};D.slides=storyList(D);
  const cv=mkCv(1080,1920),c=cv.getContext('2d'),bad=[];
  D.slides.forEach(k=>{try{stSlides[k](c,D,1)}catch(e){bad.push(k+':'+e.message)}});
  for(let t=0;t<D.slides.length*STORY_MS;t+=400)storyFrame(c,D,t);
  const none=await storyPrep({id:9,mt:[],name:'x'});
  return JSON.stringify({slides:D.slides.join(','),bad,none})})()`);
const so = JSON.parse(sr);
check("Hikâye: 7 slayt (şampiyonlu, sürprizli) hatasız çizilir", so.slides === "cover,stats,champion,scorer,surprise,bestwin,outro" && so.bad.length === 0, sr);
check("Hikâye: maçı olmayan sezon için null döner", so.none === null);
ev("st.story={id:1,x:store.seasons[0],D:null,busy:true,msg:''}");
check("Hikâye diyaloğu hazırlanırken yükleniyor durumunu gösterir", /Hikâye hazırlanıyor/.test(plain(ev("storyDlg()"))));
ev("st.story=null");

/* Takım renkleri */
const cols = JSON.parse(ev("JSON.stringify([ixOf('PSG'),ixOf('Juventus')].map(teamCols))"));
check("Takım renkleri: geçerli hex çifti ve nötr renkte yedek", cols.every(p => p.every(h => /^#[0-9a-f]{6}$/i.test(h))));

/* v30.25: matris ölçeği sabit, ısı haritası tüm sezonlar */
const sc = ev(`(()=>{const mk=(id,a,b)=>({id,on:'PSG',gf:1,ga:0,rd:'Grup',stats:{myXg:a,oppXg:b}});const L=[mk(1,1.2,.8),mk(2,.5,2),mk(3,2,1)];
  const first=h=>h.match(/class="sc-pt[^>]*>.*?cx="([\\d.]+)" cy="([\\d.]+)"/).slice(1).join();
  return first(xgScatterCard(L,'t'))===first(xgScatterCard(L.concat(mk(4,5.8,5.9)),'t'))})()`);
check("Matris: yeni uç değer eski noktaları oynatmaz", sc === true);
const hxN = ev("st.hxm='r';hxData('r').cols.length"), sN = ev("store.seasons.filter(x=>(x.mt||[]).length).length");
check("Isı haritası: maçı olan tüm sezonlar sütunda", hxN === sN, `${hxN}/${sN}`);

console.log(`\nSonuç: ${pass} geçti, ${fail} başarısız.`);
process.exit(fail ? 1 : 0);
