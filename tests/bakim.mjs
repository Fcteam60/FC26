/* FC 27 Grup Ligi · Bakım Testleri: düzeltilen hataların tekrar etmediğini sınar */
import vm from "vm";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { boot } from "./harness.mjs";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let pass = 0, fail = 0;
const check = (name, ok, info) => { if (ok) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (info ? " → " + info : "")); } };
const wait = ms => new Promise(r => setTimeout(r, ms));
/* Her senaryo temiz bir uygulamayla (localStorage modunda) başlar */
async function fresh() {
  const { ctx, errs } = boot(ROOT);
  await wait(30);
  const ev = s => vm.runInContext(s, ctx);
  const ls = ctx.localStorage, set = ls.setItem;
  const full = test => { ls.setItem = (k, v) => { if (test(k)) throw new Error("QuotaExceededError"); set(k, v); }; };
  return { ctx, ev, ls, full, errs };
}
console.log("\nFC 27 Grup Ligi · Bakım Testleri\n");

/* ---- 1: güvenlik kopyası yazılamayınca diğer kopyalar silinmesin ---- */
const KEYS = ["fc26lig4_liste_oncesi", "fc26lig4_degisim_oncesi", "fc26lig4_bozuk", "fc26lig4_sifirlanan"];
{
  const { ev, ls, full } = await fresh();
  for (const k of KEYS) await ev(`kv.set("${k}","eski:${k}")`);
  full(k => k === "fc26lig4_birlesme_oncesi");
  const ok = await ev(`snapKeep("fc26lig4_birlesme_oncesi")`);
  const lost = KEYS.filter(k => ls.getItem(k) !== "eski:" + k);
  check("Kopya yazılamazsa eski kurtarma kopyaları yerinde kalır", ok === false && !lost.length, "kaybolan: " + lost.join());
}
{
  const { ev, ls, full } = await fresh();
  for (const k of KEYS) await ev(`kv.set("${k}","eski:${k}")`);
  const gone = [];
  const rm = ls.removeItem; ls.removeItem = k => { gone.push(k); rm(k); };
  full(k => k === "fc26lig4_birlesme_oncesi");
  await ev(`snapKeep("fc26lig4_birlesme_oncesi")`);
  check("Okunamayan kayıt kopyası yer açmak için silinmez", !gone.includes("fc26lig4_bozuk"));
}
{
  const { ev, full } = await fresh();
  full(k => k === "fc26lig4_birlesme_oncesi");
  const r = await ev(`(async()=>{const o=cp(store);o.seasons=[mk(5,5)];const n=store.seasons.length;const msg=await mergeBk(o);const before=store.seasons.length-n,asked=!!(st.ask&&st.ask.fn);let after=0;if(asked){await st.ask.fn();after=store.seasons.length-n}return{before,asked,after}})()`);
  check("Kopya alınamazsa birleştirme önce onay ister, onaylanınca yapılır", r.asked && r.before === 0 && r.after === 1, JSON.stringify(r));
}

/* ---- 2: kayıtta boş (null) sezon/maç varsa açılış takılmasın ---- */
for (const [name, make] of [["boş sezon", "o.seasons.push(null)"], ["boş maç", "o.seasons[0].mt=[null]"]]) {
  const { ev, ls } = await fresh();
  const raw = ev(`(()=>{const o=cp(store);${make};return JSON.stringify(o)})()`);
  ls.setItem("fc26lig4", raw);
  let err = "";
  await ev("initApp()").catch(e => { err = e.message; });
  const clean = ev("store.seasons.length===1&&store.seasons.every(s=>s&&s.mt.every(Boolean))");
  check(`Açılış: ${name} ayıklanır, ham kayıt saklanır`, !err && clean && ls.getItem("fc26lig4_bozuk") === raw, err);
}
{
  const { ev, ls } = await fresh();
  const raw = ev(`(()=>{const o=cp(store);o.seasons[0].mt={};return JSON.stringify(o)})()`);
  ls.setItem("fc26lig4", raw);
  let err = "";
  await ev("initApp()").catch(e => { err = e.message; });
  check("Açılış: norm() hatası 'okunamayan kayıt' yoluna gider", !err && ls.getItem("fc26lig4_bozuk") === raw, err);
}

/* ---- 3: ikinci bozulma ilk "okunamayan kayıt" kopyasını ezmesin ---- */
{
  const { ev, ls } = await fresh();
  ls.setItem("fc26lig4_bozuk", "{ilk bozuk");
  ls.setItem("fc26lig4", "{ikinci bozuk");
  await ev("initApp()");
  check("İkinci bozulmada iki ham kayıt da saklanır", ls.getItem("fc26lig4_bozuk") === "{ikinci bozuk" && ls.getItem("fc26lig4_bozuk_onceki") === "{ilk bozuk");
  check("Önceki okunamayan kayıt Kurtarma kartında görünür", ev("rcvCard()").includes('data-k="fc26lig4_bozuk_onceki"'));
}
{
  const { ev, ls, full } = await fresh();
  ls.setItem("fc26lig4_bozuk", "{ilk bozuk");
  ls.setItem("fc26lig4", "{ikinci bozuk");
  full(k => k === "fc26lig4_bozuk_onceki");
  await ev("initApp()");
  check("Eski kopya taşınamazsa ne o ne ana kayıt ezilir", ls.getItem("fc26lig4_bozuk") === "{ilk bozuk" && ls.getItem("fc26lig4") === "{ikinci bozuk");
}

/* ---- 4: IndexedDB yazma hatası hata günlüğüne yazılsın ---- */
{
  const { ev } = await fresh();
  const ok = await ev(`idbMode="idb";withIdbRetry=async()=>{throw new Error("kota doldu")};kv.set("fc26lig4","x")`);
  check("IndexedDB yazma hatası günlüğe düşer", ok === false && ev(`elogGet().some(e=>e.k==="idb"&&e.m==="kota doldu"&&e.w==="set:fc26lig4")`));
}

/* ---- 5: eskiyen sekmenin bekleyen yazması diğer sekmenin kaydını ezmesin ---- */
{
  const { ev, ls } = await fresh();
  const p = ev(`queueSave("eski sekme")`);
  ls.setItem("fc26lig4", "diger sekme");
  ev("markStaleTab()");
  await wait(300);
  await ev("flushSaveQueue()");
  const r = await Promise.race([p, wait(50).then(() => "asılı")]);
  check("Sekme eskiyince kuyruktaki yazma iptal edilir", ls.getItem("fc26lig4") === "diger sekme" && r === false, ls.getItem("fc26lig4").slice(0, 20) + " / " + r);
}
/* ==== Aşama 2: yedek ve geri yükleme ==== */
const MT = `{id:Date.now(),rd:"Grup",opp:1,on:T[1].n,gf:2,ga:1,lg:0}`;
/* ---- 2/1: verisiz kayıt, verili güvenlik kopyasını ezmesin ---- */
for (const k of ["sifirlanan", "degisim_oncesi", "birlesme_oncesi"]) {
  const { ev, ls } = await fresh();
  ev(`store.seasons[0].mt.push(${MT})`);
  await ev(`snapKeep("fc26lig4_${k}")`);
  const full = ls.getItem("fc26lig4_" + k);
  ev(`store=freshStore();norm()`);
  const ok = await ev(`snapKeep("fc26lig4_${k}")`);
  check(`Boş kayıt dolu "${k}" kopyasını ezmez`, ok === true && ls.getItem("fc26lig4_" + k) === full);
}
{
  const { ev, ls } = await fresh();
  ev(`store.seasons[0].mt.push(${MT})`);
  await ev("resetAll()"); await ev("resetAll()");
  check("İki kez sıfırlamada maçlar kopyada kalır", JSON.parse(ls.getItem("fc26lig4_sifirlanan")).seasons[0].mt.length === 1);
  ev(`store.seasons[0].mt.push(${MT},${MT})`);
  await ev("resetAll()");
  check("Verili yeni kayıt kopyayı günceller", JSON.parse(ls.getItem("fc26lig4_sifirlanan")).seasons[0].mt.length === 2);
}
/* ---- 2/2: adı değişen sezon eski yedekle birleşince çoğalmasın ---- */
{
  const { ev } = await fresh();
  ev(`store.seasons[0].mt.push(${MT});var bk=JSON.stringify(store);store.seasons[0].name="Yeni Ad"`);
  await ev("mergeBk(parseBk(bk))");
  check("Adı değişen sezon ikinci kez eklenmez, yeni ad kalır", ev("store.seasons.length===1&&store.seasons[0].name==='Yeni Ad'&&store.seasons[0].mt.length===1"), ev("store.seasons.map(s=>s.name).join()"));
}
{
  const { ev } = await fresh();
  ev(`store.seasons[0].id=1;store.cur=1;var bk=JSON.stringify(store);store.seasons[0].name="Başka Sezon"`);
  await ev("mergeBk(parseBk(bk))");
  check("Eski küçük id'li sezonlarda farklı ad ayrı sezon sayılır", ev("store.seasons.length===2"));
}
/* ---- 2/3: geri getirilen sezon, silinmiş halini bilen yedekle tekrar çöpe gitmesin ---- */
/* İki sezonlu kayıt; A silinip geri getirilecek olan. small=true: eski küçük id */
async function two(small) {
  const app = await fresh();
  app.ev(`store.seasons[0].mt.push(${MT});const b=mk(Date.now()+1,2);b.mt.push(${MT});store.seasons.push(b);store.cur=b.id;norm()`);
  if (small) app.ev(`store.seasons[0].id=1`);
  app.A = app.ev("store.seasons[0].id");
  app.has = () => app.ev(`store.seasons.some(s=>s.id===${app.A})`);
  app.merge = v => app.ev(`mergeBk(parseBk(${v}))`);
  app.snap = v => app.ev(`var ${v}=JSON.stringify(store)`);
  app.del = async () => { await wait(5); app.ev(`delSeason(${app.A})`); };
  app.back = async () => { await wait(5); app.ev(`restoreSeason(${app.A})`); };
  return app;
}
for (const small of [false, true]) {
  const t = small ? " (eski id)" : "";
  const a = await two(small);
  await a.del(); a.snap("silik"); await a.back(); await a.merge("silik");
  check("Geri getirilen sezon eski 'silinmiş' yedekle birleşince kalır" + t, a.has() && a.ev("store.trash.length===0"));
  a.snap("geri"); await a.del(); await a.merge("geri");
  check("Geri getirdikten sonra yeniden silinen sezon geri gelmez" + t, !a.has());
  a.ev("store.trash=[]"); await a.merge("geri");
  check("Çöp boşaltıldıysa da geri gelmez" + t, !a.has());
  const c = await two(small);
  await c.del(); c.snap("silik"); await c.back(); c.snap("geri");
  c.ev("store=mig(parseBk(silik));norm()"); await c.merge("geri");
  check("Diğer cihaz: geri getirme, daha eski silmenin önüne geçer" + t, c.has() && c.ev("store.trash.length===0"));
  await c.del(); c.snap("yeniSilik"); c.ev("store=mig(parseBk(geri));norm()"); await c.merge("yeniSilik");
  check("Diğer cihaz: geri getirmeden sonraki silme uygulanır" + t, !c.has());
}
{
  const a = await two();
  await a.del(); await a.back();
  a.ev(`var o=cp(store);delete o.seasons[0].rt;o.seasons[0].ut=Date.now()+1000`);
  await a.ev("mergeBk(o)");
  check("Birleştirme 'geri getirildi' zamanını korur", a.ev(`store.seasons.find(s=>s.id===${a.A}).rt>0`));
  check("Bozuk rt alanı temizlenir, alansız eski yedek açılır", a.ev(`(()=>{const o=cp(store);o.seasons[0].rt="x";const p=parseBk(JSON.stringify(o));return !!p&&p.seasons[0].rt===undefined&&p.seasons[1].rt===undefined})()`));
}
/* ---- 2/4: yedekteki pf/pa sayı değilse HTML'e ulaşmasın ---- */
{
  const { ev } = await fresh();
  const r = ev(`(()=>{const o=cp(store),x='<img src=x onerror=alert(1)>';o.seasons[0].mt=[Object.assign(${MT},{pf:x,pa:x}),Object.assign(${MT},{pf:"4",pa:3}),Object.assign(${MT},{pf:null,pa:null})];const p=parseBk(JSON.stringify(o));const [a,b,c]=p.seasons[0].mt;return {html:mscTxt(a)+sbRow(p.seasons[0],a),a:a.pf===undefined&&a.pa===undefined,b:b.pf===4&&b.pa===3,c:c.pf===null&&c.pa===null}})()`);
  check("Yedekteki sayı olmayan penaltı skoru silinir", r.a && !r.html.includes("<img src=x"), r.html.slice(0, 80));
  check("Geçerli ve boş penaltı skorları korunur", r.b && r.c);
}
/* ---- 2/5: çöp kutusu dolunca önce boş sezonlar atılsın ---- */
const ADD10 = `for(let i=2;i<=12;i++){store.seasons.push(mk(Date.now()+i,i))}norm()`;
{
  const { ev } = await fresh();
  ev(`store.seasons[0].mt.push(${MT});${ADD10};var A=store.seasons[0].id;store.seasons.map(s=>s.id).slice(0,11).forEach(delSeason)`);
  check("10 boş sezon silinse de dolu sezon çöpte kalır", ev("store.trash.length===10&&store.trash.some(t=>t.s.id===A)"));
}
{
  const { ev } = await fresh();
  ev(`${ADD10};store.seasons.forEach(s=>s.mt.push(${MT}));store.seasons[10].mt=[];var E=store.seasons[10].id;store.seasons.map(s=>s.id).slice(0,10).forEach(delSeason)`);
  const msg = ev("delSeason(E)");
  check("Çöp dolu sezonlarla doluyken boş sezon için 'geri getirilebilir' denmez", ev("store.trash.length===10&&!store.trash.some(t=>t.s.id===E)") && !/geri getirilebilir/.test(msg), msg);
}
{
  const { ev } = await fresh();
  ev(`store.seasons[0].mt.push(${MT});var A=store.seasons[0].id;${ADD10};var bk=cp(store);bk.seasons=[mk(Date.now()+99,99)];bk.trash=bk.seasons.concat(store.seasons.slice(1,11)).map(s=>({s:cp(s),t:Date.now()}));delSeason(A)`);
  await ev("mergeBk(bk)");
  check("Birleştirmede de dolu sezon boşlardan önce tutulur", ev("store.trash.length<=10&&store.trash.some(t=>t.s.id===A)"));
}
/* ---- 2/6: id'siz maçlar birleştirmede kaybolmasın, iki kez de eklenmesin ---- */
{
  const { ev } = await fresh();
  ev(`store.seasons[0].mt=[{rd:"Grup",opp:1,on:T[1].n,gf:2,ga:1},{rd:"Grup",opp:1,on:T[1].n,gf:2,ga:1},${MT}];norm();var bk=JSON.stringify(store);bk=JSON.parse(bk);bk.seasons[0].mt.push({rd:"Grup",opp:2,on:T[2].n,gf:0,ga:0});bk=JSON.stringify(bk)`);
  await ev("mergeBk(parseBk(bk))");
  const n = () => ev("store.seasons[0].mt.length");
  check("id'siz maçlar korunur, aynısı tekrar eklenmez", n() === 4, "maç: " + n());
  await ev("mergeBk(parseBk(bk))");
  check("Aynı yedek ikinci kez birleşince maç sayısı değişmez", n() === 4, "maç: " + n());
}
/* ---- 2/7: yedekteki eleme skorları ve etiketleri HTML taşımasın ---- */
{
  const { ev } = await fresh();
  const r = ev(`(()=>{const o=cp(store),x='<img src=x onerror=alert(1)>';const tie=v=>Object.assign({t1:0,t2:1,w:0,sa:0,s1:[],s2:[],a1:[],a2:[]},v);o.seasons[0].sim={w:0,gm:{},ko:{Final:[tie({g1:x,g2:x,pf:x,pa:x,leg1:[x,x],leg2:[x,x],l1:x,l2:x}),tie({g1:"2",g2:1,pf:null,pa:null,leg1:[1,0],leg2:null,l1:"A1",l2:""})]},sc:{},as:{},mom:{}};o.trash=[{s:Object.assign(cp(o.seasons[0]),{id:5}),t:1}];const p=parseBk(JSON.stringify(o));return {bad:JSON.stringify([p.seasons[0].sim.ko,p.trash[0].s.sim.ko]),ok:p.seasons[0].sim.ko.Final[1]}})()`);
  check("Yedekteki eleme alanlarında HTML kalmaz (çöp dahil)", !r.bad.includes("<"), r.bad.slice(0, 90));
  const k = r.ok;
  check("Geçerli eleme skoru korunur", k.g1 === 2 && k.g2 === 1 && k.pf === null && k.leg1.join() === "1,0" && k.leg2 === null && k.l1 === "A1");
}

/* ==== Aşama 3: açılış ve çevrimdışı ==== */
/* sw.js'i sahte önbellek ve ağ ile çalıştırır. net: (url) => gövde; hata fırlatırsa çevrimdışı */
function swBoot(net, ver = "1.0", stores = new Map()) {
  const on = {};
  const abs = u => new URL(typeof u === "string" ? u : u.url, "https://x.test/app/").href;
  const res = body => ({ ok: true, body, text: async () => body, clone() { return res(body); } });
  const open = async name => {
    if (!stores.has(name)) stores.set(name, new Map());
    const m = stores.get(name);
    return {
      put: async (k, r) => { m.set(abs(k), r); },
      match: async (k, o) => { const bare = u => o && o.ignoreSearch ? u.split("?")[0] : u; for (const [u, r] of m) if (bare(u) === bare(abs(k))) return r; },
    };
  };
  const calls = [];
  const sb = {
    VER: ver, URL, Response: Object.assign(function (b) { return res(b); }, { error: () => ({ ok: false }) }), importScripts() {},
    caches: { open, keys: async () => [...stores.keys()], delete: async k => stores.delete(k) },
    fetch: async u => { calls.push(abs(u)); return res(await net(abs(u))); },
    self: { location: { origin: "https://x.test" }, addEventListener: (t, f) => { on[t] = f; }, skipWaiting() {}, clients: { claim: async () => {}, matchAll: async () => [] } },
  };
  vm.createContext(sb);
  vm.runInContext(fs.readFileSync(path.join(ROOT, "sw.js"), "utf8"), sb);
  const fire = async (type, ev = {}) => { const w = []; let out; on[type] && on[type]({ ...ev, waitUntil: p => w.push(p), respondWith: p => { out = p; } }); const r = await out; await Promise.all(w); return r; };
  const nav = url => fire("fetch", { request: { method: "GET", mode: "navigate", url } });
  return { fire, nav, open, calls, stores };
}
/* ---- 3/1: yeni index.html eski sürümün önbelleğine yazılmasın ---- */
{
  let page = "eski";
  const sw = swBoot(async () => page);
  await sw.fire("install");
  page = "yeni";
  await sw.nav("https://x.test/app/");
  page = null;
  const again = await sw.nav("https://x.test/app/");
  check("Gezinme, kurulu sürümün index.html'ini değiştirmez", again.body === "eski", again.body);
  const q = await sw.nav("https://x.test/app/?kaynak=anaekran");
  check("Sorgulu adres de kurulu sayfayı açar", q.body === "eski");
}
{
  const sw = swBoot(async u => { if (u.endsWith("takim-ekle.html")) return "araç"; return "uygulama"; });
  await sw.fire("install");
  check("Önbellekte olmayan sayfa ağdan gelir", (await sw.nav("https://x.test/app/arac/takim-ekle.html")).body === "araç");
  const off = swBoot(async u => { if (u.endsWith("yok.html")) throw new Error("offline"); return "uygulama"; });
  await off.fire("install");
  check("Çevrimdışında bilinmeyen adres uygulamayı açar", (await off.nav("https://x.test/app/yok.html")).body === "uygulama");
}
/* ---- 3/2: betik yüklenemezse mesaj, "Yenile" düğmesi ve günlük kaydı olsun ---- */
{
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const code = [...html.matchAll(/<script id="bootguard">([\s\S]*?)<\/script>/g)].map(m => m[1]).join("");
  const on = {}, timers = [], added = [], store = {};
  let stuck = true;
  const boot_ = { appendChild: n => added.push(n) };
  const sb = {
    Date, JSON, String,
    addEventListener: (t, f) => { on[t] = f; }, setTimeout: f => timers.push(f), location: { reload() {} },
    localStorage: { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = v; } },
    document: { querySelector: s => s === "#app .boot" && stuck ? boot_ : null, createElement: () => ({ setAttribute() {}, set innerHTML(v) { this.html = v; } }) },
  };
  sb.window = sb;
  vm.createContext(sb); vm.runInContext(code, sb);
  on.error && on.error({ target: { tagName: "SCRIPT", src: "https://x.test/data.js?v=1" } });
  check("Yüklenemeyen betik günlüğe yazılır", (store.fc26lig4_log || "").includes("data.js"));
  on.error && on.error({ target: sb, message: "erken hata", filename: "storage.js", lineno: 1 });
  check("core.js'ten önceki hata günlüğe yazılır", (store.fc26lig4_log || "").includes("erken hata"));
  on.load && on.load(); timers.forEach(f => f());
  check("Açılış takılırsa bir kez 'Yenile' mesajı çıkar", added.length === 1 && /Yenile/.test(added[0].html));
  added.length = 0; stuck = false; timers.forEach(f => f());
  check("Uygulama açıldıysa mesaj çıkmaz", added.length === 0 && code.length > 0);
}
/* ---- 3/3: kurulamayan güncelleme günlüğe yazılsın, "Güncelsin" denmesin ---- */
{
  const { ev, ctx } = await fresh();
  const worker = () => { const fs_ = []; const w = { state: "installing", addEventListener: (t, f) => fs_.push(f), to(s) { w.state = s; fs_.forEach(f => f()); } }; return w; };
  const run = async states => {
    ctx.W = worker();
    ev(`localStorage.removeItem(ELK);st.swFail=false;st.upd=false;swWatch({installing:W})`);
    states.forEach(s => ctx.W.to(s));
    return { fail: ev("st.swFail"), log: ev(`elogGet().some(e=>e.k==="sw")`), msg: ev("upMsg(null)") };
  };
  let a = { msg: "" }, b = { msg: "" };
  try { a = await run(["redundant"]); b = await run(["installed", "activated", "redundant"]); } catch (e) { a.err = e.message; }
  check("Başarısız kurulum günlüğe yazılır ve söylenir", a.fail === true && a.log && /indirilemedi/.test(a.msg), JSON.stringify(a));
  check("Kurulan sürüm sonradan emekli olursa hata sayılmaz", b.fail === false && !b.log && b.msg === "Güncelsin.", JSON.stringify(b));
  let c = "";
  try { c = ev(`st.swFail=false;upMsg({installing:{}})`); } catch (e) { c = e.message; }
  check("Kurulum sürerken 'Güncelsin' denmez", /indiriliyor/.test(c), c);
}
/* ---- 3/4 ve 3/5: logolar önceden insin, yeni sürümde tazelensin ---- */
{
  const list = ["logos/a.png", "logos/b.png"], stores = new Map();
  const get = async (sw, f) => { const r = await (await sw.open("fc27-logos-v1")).match("./" + f); return r && r.body; };
  const send = (sw, l = list) => sw.fire("message", { data: { type: "LOGOS", list: l } });
  let art = "ilk";
  const v1 = swBoot(async () => art, "1.0", stores);
  await send(v1, [...list, "https://kotu.test/x.png", "index.html"]);
  check("Hiç görülmemiş logolar arka planda indirilir", await get(v1, list[0]) === "ilk" && await get(v1, list[1]) === "ilk");
  check("Yalnız logos/ altındaki adresler indirilir", v1.calls.length === 2, v1.calls.join());
  v1.calls.length = 0; await send(v1);
  check("Aynı sürümde tekrar indirme yapılmaz", v1.calls.length === 0);
  art = "yeni";
  const v2 = swBoot(async u => { if (u.endsWith("b.png")) throw new Error("offline"); return art; }, "2.0", stores);
  await send(v2);
  check("Yeni sürümde logo tazelenir, inmeyenin eskisi kalır", await get(v2, list[0]) === "yeni" && await get(v2, list[1]) === "ilk");
  const v2b = swBoot(async () => art, "2.0", stores);
  await send(v2b);
  check("Yarım kalan tazeleme sonraki açılışta tamamlanır", await get(v2b, list[1]) === "yeni");
}
{
  const main = fs.readFileSync(path.join(ROOT, "main.js"), "utf8");
  check("Uygulama logo listesini servis çalışanına gönderir", /postMessage\(\{type:"LOGOS",list:Object\.values\(LOGOS\)\}\)/.test(main));
}
/* ---- 2/8: ikinci sıfırlama, önceki dolu kopyayı yok etmesin (ikinci yuva) ---- */
{
  const S = "fc26lig4_sifirlanan", P = S + "_onceki";
  const n = (ls, k) => ls.getItem(k) ? JSON.parse(ls.getItem(k)).seasons[0].mt.length : null;
  const { ev, ls } = await fresh();
  ev(`store.seasons[0].mt.push(${MT},${MT},${MT})`); await ev("resetAll()");
  ev(`store.seasons[0].mt.push(${MT})`); await ev("resetAll()");
  check("Yeni maçla ikinci sıfırlamada eski kopya ikinci yuvaya taşınır", n(ls, S) === 1 && n(ls, P) === 3, n(ls, S) + "/" + n(ls, P));
  await ev("resetAll()");
  check("Boş sıfırlama iki yuvayı da değiştirmez", n(ls, S) === 1 && n(ls, P) === 3);
  check("İkinci yuva Kurtarma kartında görünür", ev("rcvCard()").includes(`data-k="${P}"`));
}
{
  const S = "fc26lig4_sifirlanan", P = S + "_onceki";
  for (const [ad, bad] of [["ikinci", P], ["birinci", S]]) {
    const { ev, ls, full } = await fresh();
    ev(`store.seasons[0].mt.push(${MT},${MT})`); await ev("resetAll()");
    const old = ls.getItem(S);
    ev(`store.seasons[0].mt.push(${MT})`);
    full(k => k === bad);
    const msg = await ev("resetAll()");
    check(`${ad} yuva yazılamazsa sıfırlanmaz, eski dolu kopya kaybolmaz`, /Sıfırlanmadı/.test(msg) && ev("store.seasons[0].mt.length") === 1 && (ls.getItem(S) === old || ls.getItem(P) === old), msg);
  }
}

/* ---- Aşama 4 ---- */
async function app() {
  const a = await fresh();
  a.ctx.scrollTo = () => {};
  a.click = async d => { const b = { dataset: d, getAttribute() {}, textContent: "" };
    for (const [t, f] of a.ctx.document.L) if (t === "click" && String(f).includes("UI_ONLY")) await f({ target: { closest: () => b } }); };
  a.ev(`st.own=0;st.ask=null`);
  return a;
}
{
  const { ctx, ev, click } = await app();
  ev(`store.seasons[0].ut=1000;var n=mk(Date.now()+5,2,store.seasons[0]);n.ut=1000;store.seasons.push(n);store.cur=n.id`);
  await click({ a: "open", id: String(ev("store.seasons[0].id")) });
  await click({ a: "lhc", v: "1" });
  check("Sezonu açmak/görünüm düğmeleri değişiklik damgası vurmaz", ev("store.seasons.every(s=>s.ut===1000)"));
  const get = ctx.document.getElementById;
  ctx.document.getElementById = i => i === "rn" ? { value: "Yeni ad", focus() {} } : get(i);
  ev(`st.ren={id:store.seasons[1].id}`);
  await click({ a: "rens" });
  check("Ad değişikliği adı değişen sezonu damgalar", ev("store.seasons[1].ut>1000&&store.seasons[0].ut===1000"));
  ev(`store.seasons[0].ut=1000;store.seasons[0].mt=[{id:1,opp:1,on:T[1].n,rd:"Grup",gf:1,ga:0,gls:[],sc:nob(),as:nob()}];save(true)`);
  await click({ a: "mdel", id: "1" });
  if (ev("!!st.ask")) await click({ a: "yes" });
  check("Maç silmek aktif sezonu damgalar", ev("store.seasons[0].mt.length===0&&store.seasons[0].ut>1000"));
  ev(`store.seasons[0].ut=1000`);
  await click({ a: "undo" });
  check("Geri alınan sezon yeniden damgalanır", ev("cur().mt.length===1&&cur().ut>1000"));
}
{
  const { ctx, ev } = await app();
  ev(`st.qs=true;st.ask={m:"x"}`);
  ev(`closeTop()`);
  check("Geri: önce üstteki onay penceresi kapanır, maç sayfası kalır", ev("!st.ask&&st.qs"));
  ev(`closeTop()`);
  check("Geri: ikinci basışta maç sayfası kapanır", ev("!st.qs&&!overlayOpen()"));
  for (const k of ["rdos", "lj", "lgp", "own", "story"]) {
    ev(`st.${k}=${k === "story" ? "{}" : "1"};stFree=()=>{}`); ev(`closeTop()`);
    check("Kapatma listesi " + k + " penceresini kapsar", ev(`!st.${k}`));
  }
  const log = []; ctx.history = { state: null, pushState(s) { this.state = s; log.push("push"); }, back() { this.state = null; log.push("back"); }, replaceState() {} };
  ev(`st.ask={m:"x"};render();render()`);
  check("Pencere açılınca tek geçmiş girdisi eklenir", log.join() === "push", log.join());
  ev(`st.ask=null;render()`);
  check("Pencere düğmeyle kapanınca girdi geri alınır", log.join() === "push,back", log.join());
}
{
  const { ev, click } = await app();
  ev(`var s=cur();s.lk=true;s.P=chooseP(s);s.my=s.P[0];s.G=mixG(s,genDraw(s,200,1).G);s.my=null;s.sim=null`);
  await click({ a: "simw" }); await click({ a: "simw" });
  check("Simülasyona çift dokunma tek hafta oynatır", ev("ensureSim(cur()).w") === 1, ev("ensureSim(cur()).w"));
  ev(`st.simT=0`); await click({ a: "simw" });
  check("Ara verince sonraki hafta oynatılır", ev("ensureSim(cur()).w") === 2);
}
{
  const { ev, click } = await app();
  ev(`cur().mt=[1,2].map(i=>({id:i,opp:i,on:T[i].n,rd:"Grup",gf:1,ga:0,gls:[],sc:nob(),as:nob()}))`);
  await click({ a: "mdel", id: "1" });
  check("Maç silme onay ister", ev("!!(st.ask&&st.ask.fn)&&cur().mt.length===2"));
  await click({ a: "yes" });
  check("Onaylanınca yalnız o maç silinir", ev("cur().mt.map(m=>m.id).join()") === "2");
}
{
  const { ctx, ev, click } = await app();
  const app_ = { innerHTML: "", dataset: {}, classList: { add() {}, remove() {} }, firstChild: null };
  const get = ctx.document.getElementById;
  ctx.document.getElementById = i => i === "app" ? app_ : get(i);
  ev(`st.readFail=true`); await click({ t: "0" });
  check("Okuma hatası uyarısı sekme değişse de ekranda kalır", app_.innerHTML.includes("Hiçbir şey kaydedilmiyor"));
}
{
  const { ctx, ev } = await app();
  const el = v => ({ id: "rn", tagName: "INPUT", type: "text", value: v, focus() {} });
  let node = el("yazılan"); ctx.document.activeElement = node;
  const get = ctx.document.getElementById;
  ctx.document.getElementById = i => i === "rn" ? (node = el("eski")) : get(i);
  ev(`render()`);
  check("Yeniden çizim yazılmakta olan adı silmez", node.value === "yazılan", node.value);
}
{
  const { ctx, click } = await app();
  const t = { hidden: true, innerHTML: "" }; const get = ctx.document.getElementById;
  ctx.document.getElementById = i => i === "toast" ? t : get(i);
  await click({ a: "lkg", v: "x", sel: "a|b|c|d" });
  check("Seçim sınırı bildiriminde Geri al düğmesi yok", t.innerHTML.includes("En fazla") && !t.innerHTML.includes('data-a="undo"'));
}
/* ---- Aşama 5/1: eleme maçı kayıtlıyken eleme ağacı yeniden kurulmasın ---- */
async function koState() {
  const a = await app();
  a.ev(`var s=cur();s.cfg={N:8,gs:4,q:2,gl:1,kl:1,fl:1};fixC(s.cfg);s.lk=true;s.P=chooseP(s);s.my=s.P[0];s.G=mixG(s,genDraw(s,200,1).G);s.sim=null;
    var gi=s.G.findIndex(g=>g.includes(s.my)),o=s.G[gi].filter(x=>x!==s.my);
    var mm=(id,opp,rd,gf,ga)=>({id,opp,on:T[opp].n,rd,lg:0,gf,ga,et:0,pf:null,pa:null,gls:[],sc:nob(),as:nob(),mom:""});
    s.mt=o.map((x,i)=>mm(i+1,x,"Grup",1,0));simNextWeek(s);simNextWeek(s);simNextWeek(s);
    /* Grup sonuçları sabitlenir: B her iki rakibini, C yalnız D'yi yener */
    var [B,C,D]=o,r=(x,y)=>{const w=[x,y].includes(B)?B:C;return[x,y,w===x?1:0,w===y?1:0,[],[],[],[]]};
    Object.values(ensureSim(s).gm).forEach(wk=>wk.forEach(l=>l.forEach((m,i)=>{if(o.includes(m[0]))l[i]=r(m[0],m[1])})));
    s.gqs[gi]=calcGroupTable(s,gi).slice(0,2).map(x=>x.ti);initKoBracket(s,true);
    var koOpp=getAutoKoOpponent(s,"Yarı final");s.mt.push(mm(9,koOpp,"Yarı final",2,0));syncUserMatchesToBracket(s);st.ask=null`);
  a.snap = () => a.ev(`JSON.stringify([cur().mt.map(m=>[m.id,m.opp,m.gf,m.ga]),ensureSim(cur()).w,ensureSim(cur()).ko,cur().gqs])`);
  a.blocked = () => a.ev(`!!st.ask&&!st.ask.fn&&st.ask.m.includes("eleme maçlarını sil")`);
  return a;
}
for (const [name, act] of [
  ["hafta geri alma", async a => { await a.click({ a: "simu" }); }],
  ["grup maçını silme", async a => { await a.click({ a: "mdel", id: "1" }); }],
  ["grup maçının rakibini değiştirme", async a => { await a.click({ a: "medit", id: "1" }); a.ev(`st.mop=s.G[1-gi][0]`); await a.click({ a: "msave" }); }],
  ["gruptan çıkanları değiştiren skor düzeltme", async a => { await a.click({ a: "medit", id: "2" }); a.ev(`st.mg=0;st.mo=30;st.mgls=[]`); await a.click({ a: "msave" }); }],
]) {
  const a = await koState(), before = a.snap();
  await act(a);
  check("Eleme maçı kayıtlıyken engellenir: " + name, a.blocked() && a.snap() === before, a.ev(`st.ask&&st.ask.m`));
}
{
  const a = await koState();
  await a.click({ a: "medit", id: "1" }); a.ev(`st.mg=3;st.mo=0;st.mgls=[]`); await a.click({ a: "msave" });
  check("Sıralamayı bozmayan grup skoru eleme maçı varken de düzeltilir", a.ev(`cur().mt.find(m=>m.id===1).gf===3&&ensureSim(cur()).ko["Yarı final"].some(p=>p.w===s.my)`));
  await a.click({ a: "mdel", id: "9" }); await a.click({ a: "yes" });
  await a.click({ a: "mdel", id: "1" });
  check("Eleme maçı silinince grup maçı yine silinebilir", a.ev(`!!(st.ask&&st.ask.fn)`));
  await a.click({ a: "yes" });
  check("Onaylanınca hafta ve ağaç sıfırlanır", a.ev(`!cur().mt.some(m=>m.id===1)&&ensureSim(cur()).w===0&&!Object.keys(ensureSim(cur()).ko).length`));
  a.ev(`st.simT=0;st.ask=null`);
}
/* ---- Aşama 5/2: ülke koruması metni kuranın yaptığından fazlasını söylemesin ---- */
{
  const { ev } = await app();
  const line = cfg => ev(`(()=>{const s=cur();s.cfg=Object.assign(cp(DEFC),{N:36,ucl:1},${cfg});s.rl=cp(DEFR);return ruleLines(s).find(x=>x.startsWith("Lig aşamasında"))})()`);
  check("ŞL: koruma \"azaltır\" diye yazılır", line(`{}`).includes("tamamen engellenmez"), line(`{}`));
  for (const c of [`{sw:"uel"}`, `{sw:"uecl",lm:6}`]) check("AL/KL: koruma uygulanmıyor diye yazılır " + c, line(c).includes("uygulanmıyor"), line(c));
}
/* ---- Aşama 6/4: listede data.js'te olmayan takım numarası kartı çökertmesin ---- */
{
  const { ev } = await app();
  const r = ev(`(()=>{const s=cur();s.cfg=Object.assign(cp(DEFC),{N:8});s.P=[0,1,2,3,99999];s.my=0;s.res={st:7};try{const d=xpData("all");return d.length+":"+d[0].N}catch(e){return e.message}})()`);
  check("Bilinmeyen takım numarası atlanır, güç kartı hesaplanır", r === "1:4", r);
}
/* ---- Aşama 6/1-3: profil etiketi, aynı adlı oyuncular, yarı final bonusu ---- */
const twoSeasons = `var i1=T.findIndex((t,i)=>squadOf(i).some(p=>p.n==="L. Martínez")),i2=T.findIndex((t,i)=>i>i1&&squadOf(i).some(p=>p.n==="L. Martínez"));
  var row=(n,g)=>({n,g,a:0,m:g,mom:0});var s=cur();s.my=i1;s.name="Bir";s.pl=[row("L. Martínez",5),row("Gezgin Oyuncu",1)];s.mt=[];
  var n=cp(s);n.id=s.id+1;n.name="İki";n.my=i2;n.pl=[row("L. Martínez",3),row("Gezgin Oyuncu",2)];store.seasons=[s,n];store.cur=s.id;`;
{
  const { ev } = await app();
  ev(twoSeasons);
  const h = ev(`st.pi="Gezgin Oyuncu";st.piT=null;plDlg()`);
  check("Profil \"Katkı verdiği maç\" yazar, G+A / Maç göstermez", h.includes("Katkı verdiği maç") && !h.includes("G+A / Maç"));
  const r = ev(`[plProfileData("L. Martínez").totG,plProfileData("L. Martínez",i2).totG,plProfileData("Gezgin Oyuncu").totG].join()`);
  check("Farklı kulüplerdeki aynı adlılar profilde ayrılır, tek adlı bölünmez", r === "5,3,3", r);
  const c = ev(`(()=>{const d=careerData("all");return d.g.v+" "+d.g.n})()`);
  check("Kariyer Özeti aynı adlıların golünü toplamaz", c.startsWith("5 L. Martínez ("), c);
}
{
  const { ev } = await app();
  const dp = k => ev(`(()=>{const s=cur();s.my=0;s.res={st:4};s.mt=[];s.pl=[{n:squadOf(0)[0].n,g:1,a:0,m:1,mom:0}];s.sim={ko:{${JSON.stringify(k)}:[{t1:0,t2:1}]}};const o=Object.values(collectUniversePlayers("all").pool).find(p=>p.clubs[0]&&p.g===1);return o.dpSum/o.dpN})()`);
  const r = dp("Yarı final") / dp("Final");
  check("Yarı finalde kalan takım yarı final bonusunu alır", Math.abs(r - 1.3 / 2.2) < 1e-9, String(r));
}
/* ---- Aşama 6/2: kulüp düğmesi sekme değiştirmeden diğer profili açsın ---- */
{
  const { ev, click } = await app();
  ev(twoSeasons);
  const h = ev(`st.tab=0;st.pi="L. Martínez";st.piT=null;plDlg()`), club = (h.match(/data-club="(\d+)"/) || [])[1];
  await click({ a: "pinfo", n: "L. Martínez", club });
  const r = ev(`[st.tab,plProfileData(st.pi,st.piT).totG].join()`);
  check("Aynı adlı düğmesi diğer kulübün profilini açar", r === "0,3" && !/data-t=/.test(h), r);
}
/* ---- Aşama 7/1: profil düğmeleri dokunulan oyuncunun kulübünü taşısın ---- */
{
  const { ev, click } = await app();
  ev(twoSeasons);
  ev(`var i1=store.seasons[0].my;store.seasons[0].mt=[{id:1,opp:(i1+1)%T.length,on:T[(i1+1)%T.length].n,rd:"Grup",gf:1,ga:0,gls:[],sc:nob(),as:nob(),mom:""}];store.cur=store.seasons[1].id`);
  const h = ev(`careerLegendsCard("all")`);
  const tags = [...h.matchAll(/data-a="pinfo" data-n="L\. Martínez" data-club="(\d+)"/g)].map(m => m[1]);
  const goals = [];
  for (const club of tags) { await click({ a: "pinfo", n: "L. Martínez", club }); goals.push(ev(`plProfileData(st.pi,st.piT).totG`)); }
  check("Kariyer 11'indeki aynı adlılar kendi profilini açar", goals.sort().join() === "3,5", goals.join());
  const bare = ["analytics.js", "ui-viz.js"].flatMap(f => fs.readFileSync(path.join(ROOT, f), "utf8").split("\n").filter(l => /data-a="pinfo" data-n="\$\{esc\((p|o|nm|aw\.mvp)(\.n)?\)\}"(?!\$\{plClub)/.test(l) && !l.includes("bestW")));
  check("Profil düğmelerinde kulüp bilgisi eksik değil", bare.length === 0, String(bare.length));
}
/* ---- Aşama 7/2: sıra yarışı puan tablosuyla aynı sırayı göstersin ---- */
for (const id of ["uel", "uecl", "ucl"]) {
  let bad = 0, n = 0;
  for (let k = 0; k < 8; k++) {
    const { ev } = await app();
    const r = JSON.parse(ev(`(()=>{const p=CUP_PRESETS.find(x=>x.id==="${id}"),s=cur();s.cfg=cp(p.cfg);fixC(s.cfg);s.rl=Object.assign(cp(DEFR),cp(p.rl));s.cup=p.id;s.lk=true;s.P=chooseP(s);s.my=s.P[0];const d=genUclDraw(s);s.G=d.G;s.ucl={pots:d.pots,fx:d.rounds};s.sim=null;s.mt=[];st.hm={rrace:1};const out=[];
      for(let w=1;w<=totWeeks(s.cfg);w++){const o=uclMySchedule(s).find(x=>x.w===w).opp,sc=[[1,0],[1,1],[0,1],[2,1]][w%4];s.mt.push({id:w,opp:o,on:T[o].n,rd:"Grup",gf:sc[0],ga:sc[1],gls:[],sc:nob(),as:nob(),mom:""});simNextWeek(s);
        if(w>1){const m=rankRaceCard(s).match(/şu an (\\d+)\\. sıra/);out.push([calcGroupTable(s,0).findIndex(x=>x.ti===s.my)+1,m?+m[1]:0])}}return JSON.stringify(out)})()`));
    r.forEach(([a, b]) => { n++; if (a !== b) bad++; });
  }
  check("Sıra yarışı tabloyla aynı: " + id, n > 0 && bad === 0, bad + "/" + n);
}
/* ---- Aşama 7/3: yedekteki ödül alanları HTML taşıyamasın ---- */
{
  const { ev } = await app();
  const h = ev(`(()=>{const s=cur(),x='<img src=x onerror=alert(1)>';s.my=0;s.res={st:7,ch:0,topG:{n:"A",ti:0,g:x},mvp:{n:"B",ti:0,g:x,a:x,mom:x},tots:{F:[{n:"C",ti:0,g:x,grp:'"><img src=x>',pos:x}]}};const c=cp(s);if(!vS(c))return "red";store.seasons=[c];st.hm={uvf_ts:1,uvf_hn:1};return universeView()+JSON.stringify(c.res)})()`);
  check("Yedekten gelen ödül alanları temizlenir", h !== "red" && !h.includes("<img src=x"));
  check("Geçerli ödül sayıları korunur", ev(`(()=>{const c=cp(cur());c.res={st:1,topG:{n:"A",ti:0,g:7},mvp:{n:"B",g:"3",a:2,mom:1}};vS(c);return c.res.topG.g===7&&c.res.mvp.g===3&&c.res.mvp.a===2})()`));
}
/* ---- Aşama 7/4: geçmiş ortalama yalnız daha eski sezonlardan ---- */
{
  const { ev } = await app();
  const r = ev(`(()=>{const mm=(id,gf)=>({id,gf,ga:0}),a=cur();a.id=1;a.mt=[mm(1,1),mm(2,1),mm(3,1)];const b=cp(a);b.id=2;const c=cp(a);c.id=3;c.mt=[mm(4,5),mm(5,5),mm(6,5)];store.seasons=[a,b,c];return [seasonPaceStrip(a)==="",seasonPaceStrip(b).includes("3M ort.")].join()})()`);
  check("Kariyer kıyası sonraki sezonları geçmiş saymaz", r === "true,true", r);
}
/* ==== Aşama 10: düello ==== */
const DROOM = `{const c=duelLoadCfg();c.room="test-oda";c.name="Ben";duelSaveCfg(c)}`;
const bos = async () => ({ ok: true, status: 200, json: async () => null, text: async () => "null" });
async function duo() { const a = await app(); a.ev(DROOM); a.ctx.AbortController = AbortController; a.ctx.fetch = bos; return a; }
/* ---- 10/2: türü yanlış alan Düello ekranını çökertmesin ---- */
{
  const { ev } = await duo();
  const r = ev(`(()=>{
    store.seasons[0].my=0;store.seasons[0].mt.push({id:1,rd:"Grup",opp:1,on:T[1].n,gf:2,ga:1,gls:[],sc:nob(),as:nob(),mom:""});store.seasons[0].ts={w:1,d:0,l:0,gf:2,ga:1};duelInvalidateSummary();
    const base=cp(buildDuelSummary(true));base.uid="u_rakip";base.name="Rakip";
    base.dna={n:1,title:"x",atk:1,ctrl:1,aggr:1,eff:1,mPos:50,mPass:80,mXg:1,oXg:1,xgDiff:0};
    base.live={lg:0,q:2,tbl:[["A",1,1,0,0,1,0,3,0]],mt:[["A",1,0,"Grup",0,null,null,1,1]],rem:[["A",1]],ko:[["Final",[["A","B",1,0,1,null,null,0,0,[1,0],[0,0]]]]],stars:{g:[["p",1,0]],a:[],m:[]},dna:base.dna};
    const bad=[null,5,"x",[],[null],{},{a:1},{toString:1},[[{toString:1}]]],paths=[];
    const walk=(o,p,d)=>{if(!o||typeof o!=="object"||d>5)return;Object.keys(o).forEach(k=>{paths.push(p.concat(k));walk(o[k],p.concat(k),d+1)})};walk(base,[],0);
    const err=new Set();
    for(const path of paths)for(const b of bad){
      const o=cp(base);let t=o;path.slice(0,-1).forEach(k=>t=t[k]);t[path[path.length-1]]=b;
      localStorage.setItem(DUEL_CACHE_K,JSON.stringify({peers:{u_rakip:o},sel:"u_rakip",lastSync:1}));
      try{for(const tab of ["ov","se","cl","dn"]){st.dltab=tab;duelView()}for(const tab of ["tbl","mt","ko","st"]){st.dlLive={uid:"u_rakip",tab};duelLiveDlg()}}catch(e){err.add(path.join(".")+": "+e.message)}
    }
    return [paths.length,err.size,[...err].slice(0,4).join(" | ")]})()`);
  check("Bozuk rakip verisi ekranı çökertmez", r[0] > 50 && r[1] === 0, r[1] + " hata: " + r[2]);
  const ok = ev(`(()=>{const p=buildDuelSummary(true);const q=duelCleanPeer(cp(p));return JSON.stringify(q)===JSON.stringify(cp(p))})()`);
  check("Sağlam rakip verisi aynen kalır", ok);
}
/* ---- 10/3: silinemeyen özet "ayrıldın" denmesin ---- */
for (const [ad, hazirla] of [["çevrimdışı", a => a.ctx.navigator.onLine = false], ["sunucu reddi", a => a.ctx.fetch = async () => ({ ok: false, status: 401, text: async () => "", json: async () => null })]]) {
  const a = await duo(); hazirla(a);
  await a.ev(`handleDuelAction("dlleave")`);
  const msg = await a.ev(`st.ask.fn()`);
  check("Ayrılma başarısızsa oda korunur: " + ad, a.ev(`duelLoadCfg().room`) === "test-oda" && !/ayrıldın/.test(msg || ""), String(msg));
  const zorla = a.ev(`st.ask&&st.ask.fn?1:0`);
  const son = zorla ? await a.ev(`st.ask.fn()`) : "";
  check("Yine de ayrılma seçeneği çalışır: " + ad, zorla === 1 && /odada kaldı/.test(son) && a.ev(`duelLoadCfg().room`) === "");
}
{
  const { ev } = await duo();
  await ev(`handleDuelAction("dlleave")`);
  const msg = await ev(`st.ask.fn()`);
  check("Ayrılma başarılıysa oda temizlenir", ev(`duelLoadCfg().room`) === "" && /ayrıldın/.test(msg));
}
/* ---- 10/4: ayrılırken bekleyen ya da süren gönderim özeti geri yazmasın ---- */
function sunucu(a, gecikme) {
  const s = { kayit: true, log: [] };
  a.ctx.fetch = async (u, o) => { const m = (o && o.method) || "GET"; if (gecikme[m + "Once"]) await wait(gecikme[m + "Once"]);
    if (m === "PUT") s.kayit = true; if (m === "DELETE") s.kayit = false; s.log.push(m);
    if (gecikme[m]) await wait(gecikme[m]);
    return { ok: true, status: 200, json: async () => null, text: async () => "null" }; };
  return s;
}
{
  const a = await duo(), s = sunucu(a, { DELETE: 2600 });
  a.ev(`duelSchedulePush()`);
  await a.ev(`handleDuelAction("dlleave")`); await a.ev(`st.ask.fn()`); await wait(200);
  check("Ayrılırken bekleyen zamanlayıcı özeti geri yazmaz", s.kayit === false, s.log.join());
}
{
  const a = await duo(), s = sunucu(a, { PUTOnce: 400 });
  const p = a.ev(`duelPush(true)`);
  await a.ev(`handleDuelAction("dlleave")`); await a.ev(`st.ask.fn()`); await p; await wait(100);
  check("Ayrılırken süren gönderim özeti geri yazmaz", s.kayit === false && s.log.join() === "PUT,DELETE", s.log.join());
}
{
  const a = await duo(); sunucu(a, {});
  a.ctx.fetch = async (u, o) => { await wait(200); return { ok: true, status: 200, json: async () => ({ u_r: { name: "R", car: {} } }), text: async () => JSON.stringify({ u_r: { name: "R", car: {} } }) }; };
  const p = a.ev(`duelPull(true)`);
  a.ev(`duelForgetRoom()`); await p;
  check("Ayrıldıktan sonra dönen eski çekme rakipleri geri getirmez", a.ev(`Object.keys(duelLoadCache().peers).length`) === 0);
}
/* ---- 10/5: yanıt gövdesi takılırsa süre sınırı yine işlesin ---- */
{
  const http = await import("http");
  const srv = http.createServer((q, s) => { s.writeHead(q.url === "/yok" ? 404 : 200, { "Content-Type": "application/json" }); if (q.url === "/takil") s.write("{"); else s.end(q.url === "/yok" ? "bulunamadi" : '{"a":1}'); });
  await new Promise(r => srv.listen(0, "127.0.0.1", r));
  const { ctx, ev } = await duo(); ctx.fetch = fetch;
  const u = "http://127.0.0.1:" + srv.address().port;
  const r = await Promise.race([ev(`duelFetch("${u}/takil",{},300).then(x=>x.json()).then(()=>"geldi",e=>e.message)`), wait(2000).then(() => "asılı")]);
  check("Takılan yanıt gövdesi zaman aşımına düşer", /zaman aşımı/.test(r), r);
  const ok = await ev(`duelFetch("${u}/iyi",{}).then(async x=>[x.ok,x.status,(await x.json()).a].join())`);
  const yok = await ev(`duelFetch("${u}/yok",{}).then(async x=>[x.ok,x.status,await x.text()].join())`);
  check("Sağlam ve hatalı yanıtlar aynen okunur", ok === "true,200,1" && yok === "false,404,bulunamadi", ok + " / " + yok);
  srv.closeAllConnections(); srv.close();
}
/* ---- 10/6: gönderilemeyen veri "Eşit" görünmesin ---- */
{
  const a = await duo();
  await a.ev(`duelPush(true)`);
  check("Başarılı gönderimde şerit Eşit", /dl-sbadge ok/.test(a.ev(`duelView()`)));
  a.ctx.fetch = async () => ({ ok: false, status: 401, text: async () => "", json: async () => null });
  await a.ev(`duelPush(true)`);
  const h = a.ev(`duelView()`);
  check("Gönderim başarısızsa şerit Bekliyor ve hata görünür", /dl-sbadge wr/.test(h) && h.includes("gönderilemedi"));
}
/* ---- 10/7: oda değişince eski odadaki özet silinsin ---- */
for (const silinir of [true, false]) {
  const a = await duo(), log = [];
  a.ctx.fetch = async (u, o) => { const m = (o && o.method) || "GET"; log.push(m + " " + u.split("/rooms/")[1].split(/[/.]/)[0]);
    const ok = !(m === "DELETE" && !silinir); return { ok, status: ok ? 200 : 401, json: async () => null, text: async () => "null" }; };
  const g = a.ctx.document.getElementById;
  a.ctx.document.getElementById = id => id === "dl_rm" ? { value: "yeni-oda" } : id === "dl_nm" ? { value: "Ben" } : g(id);
  a.ev(`duelSaveCache({peers:{u_eski:{uid:"u_eski",name:"E",car:{}},u_el:{uid:"u_el",name:"M",car:{},manual:true}},sel:"u_eski",lastSync:1})`);
  await a.ev(`handleDuelAction("dljoin")`);
  if (silinir) {
    check("Oda değişince eski kayıt silinir", log.join() === "DELETE test-oda,PUT yeni-oda,GET yeni-oda" && a.ev(`duelLoadCfg().room`) === "yeni-oda", log.join());
    check("Oda değişince eski rakip gider, manuel kalır", a.ev(`Object.keys(duelLoadCache().peers).filter(k=>k!==duelLoadCfg().uid).join()`) === "u_el");
  } else {
    check("Eski kayıt silinemezse oda sorulmadan değişmez", a.ev(`duelLoadCfg().room`) === "test-oda" && a.ev(`!!(st.ask&&st.ask.fn)`), log.join());
    await a.ev(`st.ask.fn()`);
    check("Onaylanırsa yeni odaya geçilir", a.ev(`duelLoadCfg().room`) === "yeni-oda" && log.includes("PUT yeni-oda"), log.join());
  }
}
/* ---- 10/8: depo yazamazsa kimlik değişmesin, "eşitlendi" denmesin ---- */
{
  const a = await app(); a.ctx.AbortController = AbortController;
  a.ev(DROOM); a.ev(`localStorage.removeItem(DUEL_CFG_K)`);
  a.full(k => k.startsWith("fc27lig_duel"));
  check("Depo yazamazsa kimlik sabit kalır", a.ev(`duelLoadCfg().uid===duelLoadCfg().uid`));
}
{
  const a = await duo();
  a.ctx.fetch = async () => ({ ok: true, status: 200, json: async () => ({ u_r: { name: "R", car: {} } }), text: async () => JSON.stringify({ u_r: { name: "R", car: {} } }) });
  a.full(k => k === "fc27lig_duel_cache");
  const ok = await a.ev(`duelPull(false)`);
  check("Oda verisi saklanamazsa eşitlendi denmez", ok === false && /depo/.test(a.ev(`st.duelPullErr`)), a.ev(`st.duelPullErr`));
}
/* ---- 11/1: kadroda olmayan oyuncu taşınan 11'de kalmasın ---- */
{
  const { ev } = await fresh();
  const r = JSON.parse(ev(`(()=>{const R=LU_F["4-3-3"].split(","),p={id:1,my:0,mt:[],pl:[],cfg:{},rl:DEFR},s={id:2,my:0,mt:[],pl:[],cfg:{},rl:DEFR};store.seasons=[p,s];
    const n=luAuto(p,"4-3-3");p.xi={f:"4-3-3",my:0,p:n.map((n,i)=>({n,r:R[i]}))};const gone=[n[0],n[9]],ham=JSON.stringify(p.xi);
    SQC[T[0].n]=squadOf(0).filter(q=>!gone.includes(q.n));
    const x=luOf(s).p.map(q=>q.n),m={id:1,sc:{},as:{},gf:1,ga:0};luStamp(s,m);
    const eski={id:2,sc:{},as:{}};luStamp(s,eski,{xi:p.xi.p,sc:{},as:{}});
    return JSON.stringify({yok:!gone.some(g=>x.includes(g)),tam:new Set(x.filter(Boolean)).size===11,kl:sqFind(0,x[0]).g==="K",kalan:n.filter(q=>!gone.includes(q)).every(q=>x.includes(q)),
      mac:!m.xi.some(q=>gone.includes(q.n)),gecmis:eski.xi.some(q=>q.n===gone[0]),kayit:JSON.stringify(p.xi)===ham})})()`));
  check("Kadrodan çıkan oyuncu taşınan 11'de kalmaz", r.yok && r.mac);
  check("Boşalan yer uygun oyuncuyla dolar, diğerleri değişmez", r.tam && r.kl && r.kalan);
  check("Geçmiş maçın ve kayıtlı 11'in verisi değişmez", r.gecmis && r.kayit);
}
/* ---- 11/2: sonradan eklenen oyuncunun adı İlk 11 kartında görünsün ---- */
{
  const { ev } = await fresh();
  const h = ev(`(()=>{const s={id:1,my:0,mt:[],pl:[{n:"Deneme Oyuncu"}],cfg:{},rl:DEFR};store.seasons=[s];const n=luAuto(s,"4-3-3");n[9]="Deneme Oyuncu";return luPitch(s,"4-3-3",n,true).split("<button").find(b=>b.includes('data-i="9"'))})()`);
  check("Sonradan eklenen oyuncunun kartında adı yazar", />Oyuncu<\/b>/.test(h) && !h.includes(">Seç<"));
}
/* ---- 11/3: "son 10" notu yalnız gerçekten hariç tutulanları yazsın ---- */
{
  const { ev } = await fresh();
  const not = k => ev(`(()=>{const P=[0,1,2,3],h=P.slice(0,${k}).map(i=>({id:i+1,my:i,cfg:{N:4},rl:DEFR,P,mt:[],pl:[]})),z={id:9,my:null,lk:true,cfg:{N:4,gs:0,gl:1,kl:1,fl:1,q:2},rl:DEFR,P,mt:[],pl:[]};
    store.seasons=[...h,z];store.diff=0;st.mode=null;st.dr=null;return (teamView(z).match(/<div class="note"[^>]*>[\\s\\S]*?<\\/div>/g)||[]).pop()})()`);
  const a = not(4), b = not(2), ad = i => ev(`T[${i}].n`);
  check("Gevşeyen kuralda seçilebilir takım hariç görünmez", !a.includes(ad(0)) && [1, 2, 3].every(i => a.includes(ad(i))) && a.includes("gevşetildi"), a);
  check("Gevşemeyen kuralda not aynı kalır", [0, 1].every(i => b.includes(ad(i))) && !b.includes("gevşetildi"), b);
}
/* ---- 12/1: yedekteki sayı alanları HTML taşıyamaz ---- */
{
  const { ev } = await fresh();
  const r = ev(`(()=>{const x='<img src=x onerror=alert(1)>';const o=parseBk(JSON.stringify({v:4,seasons:[{id:1,name:"a",my:0,pl:[null,{n:"A",g:x,a:"2",b:{g:x}}],mt:[{id:1,gf:1,ga:0,lg:x,stats:{myXg:x,oppXg:"1,5",myShots:7,myPos:null}}]}]}));const s=o.seasons[0];return JSON.stringify([JSON.stringify(o).includes("onerror"),s.pl,s.mt[0].lg??null,s.mt[0].stats])})()`);
  const [kod, pl, lg, stt] = JSON.parse(r);
  check("Yedekteki istatistik, maç sırası ve oyuncu sayaçları sayıya çevrilir", !kod && pl.length === 1 && pl[0].g === 0 && pl[0].a === 2 && pl[0].b.g === 0 && lg === null, r);
  check("Geçerli istatistik değerleri korunur", stt.myXg === null && stt.oppXg === 1.5 && stt.myShots === 7 && stt.myPos === null, r);
}
/* ---- 12/2: kaydedilmeyen maçın transfer oyuncusu kadroya girmesin ---- */
{
  const a = await app();
  const { ev, click } = a;
  ev(`var s=cur();s.my=0;s.pl=[];s.mt=[];st.qs=true;st.mg=1;st.mgls=[];st.mmom="";st.trm="sc:0"`);
  ev(`var el=document.getElementById;document.getElementById=id=>id==="trinp"?{value:"Hayalet Oyuncu"}:el(id)`);
  await click({ a: "tradd", k: "sc:0" });
  const r = JSON.parse(ev(`(()=>{const sc=st.mgls[0].sc,h=scorerUI(cur(),1,{}),m=motmUI(cur());return JSON.stringify([cur().pl.length,sc,h.includes("Hayalet"),m.includes("Hayalet")])})()`));
  check("Transfer oyuncusu kayıttan önce kadroya eklenmez, ekranda görünür", r[0] === 0 && r[1] === "Hayalet Oyuncu" && r[2] && r[3], JSON.stringify(r));
}
{
  const { ev, click } = await app();
  ev(`var s=cur();s.cfg=Object.assign(cp(DEFC),{N:8});s.my=0;s.P=[0,1,2,3,4,5,6,7];s.G=[[0,1,2,3],[4,5,6,7]];s.lk=true;s.pl=[];s.mt=[];
    st.qs=true;st.med=null;st.mrd="Grup";st.mop=1;st.mg=1;st.mo=0;st.mgls=[{sc:"Hayalet Oyuncu",as:""}];st.msc=nob();st.mas=nob();st.mmom="";st.trm=null;st.mst=defMst();syncGlsToMaps()`);
  ev(`innerHeight=800;fireworks=()=>{}`);
  await click({ a: "msave" });
  const r = ev(`JSON.stringify([cur().mt.length,cur().pl.filter(p=>p.n==="Hayalet Oyuncu").map(p=>p.g)])`);
  check("Maç kaydedilince transfer oyuncusu golüyle kadroya eklenir", r === "[1,[1]]", r);
}
/* ---- 12/3: biten sezonda oyuncu penceresi arşiv kadrosunu kullansın ---- */
{
  const { ev } = await fresh();
  const r = ev(`(()=>{const p=squadOf(0)[0],s={id:1,my:0,mt:[],pl:[],cfg:cp(DEFC),rl:DEFR,P:[0,1],res:{st:7},sq:{[T[0].n]:[p.n,p.p,11,p.a,p.j,p.t].join()}};store.seasons=[s];store.cur=1;return JSON.stringify(tourneyPlayerDetail(s,p.n,0))})()`);
  check("Biten sezonun oyuncu penceresi arşivdeki GEN'i gösterir", /:11[,}]/.test(r), r.slice(0, 200));
}
/* ---- 12/4: kariyer golü rekorunda aynı adlılar birleşmesin ---- */
{
  const { ev } = await app();
  ev(twoSeasons);
  const r = ev(`(()=>{const [a,b]=store.seasons;a.pl=[{n:"L. Martínez",g:23,a:0}];b.pl=[{n:"L. Martínez",g:1,a:0}];b.res=null;const x=nearRecords(b).join();b.my=a.my;return JSON.stringify([x.includes("kariyerinde"),nearRecords(b).join().includes("25 gole 1 gol")])})()`);
  check("Farklı kulüpteki aynı adlının golü kariyer rekoruna katılmaz, aynı kulüpte toplanır", r === "[false,true]", r);
}
/* ---- 12/5: transfer kutusunun kulübü yeni maçta sıfırlansın ---- */
{
  const { ev, click } = await app();
  ev(`var s=cur();s.my=0;s.mt=[{id:7,opp:1,on:T[1].n,rd:"Grup",gf:0,ga:0,sc:nob(),as:nob(),mom:""}];st.trtm=5`);
  await click({ a: "medit", id: "7" });
  check("Maç açılınca transfer kulübü sıfırlanır", ev(`st.trtm`) === null, String(ev(`st.trtm`)));
}
/* ---- 13/1 ---- */
{
  const { ev } = await fresh();
  const r = ev(`(()=>{const s=cur();s.my=0;s.mt=[{id:1,on:T[1].n,rd:"Grup",gf:2,ga:0}];s.pl=[{n:"A",g:2,a:0,m:1}];s.res=null;const a=storyData(s).own;s.res={st:0,topG:{n:"B",g:5,ti:1}};return JSON.stringify([a,storyData(s).own])})()`);
  check("Kendi golcün hikâyede gol kralı sayılmaz", r === "[true,false]", r);
}
/* ---- 13/2 ---- */
async function recEnv() {
  const a = await fresh(); let now = 0, n = 0; const c = { made: 0, jump: 0 };
  a.ctx.URL = { createObjectURL: () => "u" + ++c.made, revokeObjectURL() {} };
  a.ctx.Blob = class { constructor() { this.size = 1; } };
  a.ctx.MediaRecorder = class { static isTypeSupported() { return true; } start() {} stop() { this.ondataavailable({ data: { size: 1 } }); this.onstop(); } };
  a.ctx.performance = { now: () => now };
  a.ctx.requestAnimationFrame = f => setTimeout(() => { now += ++n === 3 && c.jump ? c.jump : 100; f(now); }, 0);
  a.ev(`var seen=0;storyFrame=()=>seen++;render=()=>{};document.createElement=()=>({captureStream:()=>({getTracks:()=>[]}),getContext:()=>({})});st.story={D:{slides:["a","b"],name:"S"},rec:false}`);
  return { ...a, c };
}
{
  const a = await recEnv(); a.c.jump = 60000;
  await a.ev(`storyRecord()`);
  const r = a.ev(`JSON.stringify([!!st.story.vid,st.story.rec,st.story.msg.startsWith("Kayıt kesildi")])`);
  check("Kesilen video kaydı hazır sayılmaz", r === "[false,false,true]", r);
  const b = await recEnv(); await b.ev(`storyRecord()`);
  check("Kesintisiz video kaydı tamamlanır", b.ev(`!!st.story.vid`) === true);
}
/* ---- 13/3 ---- */
{
  const a = await recEnv();
  const p = a.ev(`storyRecord()`); a.ev(`storyClose()`); await p;
  const r = JSON.stringify([a.ev(`seen`), a.c.made]);
  check("Pencere kapanınca video kaydı durur", r === "[1,0]", r);
}
/* ---- 13/4 ---- */
{
  const { ev } = await fresh();
  const r = ev(`(()=>{const a=cur();a.my=0;a.name="Kupa";a.mt=[{id:1,on:T[1].n,rd:"Grup",gf:1,ga:0}];a.res={st:4};const b=cp(a);b.id=a.id+1;b.name="Lig";b.cfg={N:16,gs:0,q:0,lg:1};b.res={st:6};store.seasons.push(b);const best=()=>recCard().match(/En İyi Sezon<\\/span><b>([^ <]*)/)[1];const x=best();b.res={st:7};return JSON.stringify([x,best()])})()`);
  check("En iyi sezon: şampiyonluk, sonra kupa turu, sonra lig sırası", r === '["Kupa","Lig"]', r);
}
/* ---- 13/5 ---- */
{
  const { ev } = await fresh();
  const r = ev(`(()=>{cur().mt=[{id:1,on:T[1].n,rd:"Grup",gf:1,ga:1,pf:4,pa:3},{id:2,on:T[1].n,rd:"Grup",gf:1,ga:1,pf:2,pa:3}];const d=rdosData(T[1].n,"k");return JSON.stringify([d.bw,d.bl])})()`);
  check("Penaltılı beraberlik en büyük galibiyet ya da mağlubiyet sayılmaz", r === "[null,null]", r);
}
/* ---- 14/1 ---- */
{
  const { ev } = await fresh();
  const ok = ev(`(()=>{const s=cur();s.loop={c:1,k:0,r:2,cl:[],eu:[],co:[],pool:[],sw:[],up:[]};s.cfg=cp(CUP_PRESETS.find(p=>p.id==="uecl").cfg);s.res={st:7,ch:0,ru:1};s.sim={ko:{Final:[{t1:0,t2:1,w:0,g1:1,g2:0}]},gm:{}};s.P=[...Array(36).keys()];return gzArchive(1,[s]).includes("<li>"+CN[T[0].c][0]+": ")})()`);
  check("Gazetede ülke yarışı yalnız ülke adını yazar", ok === true);
}
/* ---- 14/2-4: görsel kartların ekrana basılması ---- */
async function pgEnv() {
  const e = await fresh();
  e.ev(`render=()=>{};globalThis.el={dataset:{pg:"kar",c:""},isConnected:true,innerHTML:"",scrollLeft:0,querySelector(){return this.innerHTML.includes("<img")?{}:null}};
    document.querySelectorAll=()=>[el];document.querySelector=()=>null;
    globalThis.n=0;globalThis.live=0;globalThis.max=0;
    pgCareer=async()=>{n++;max=Math.max(max,++live);await new Promise(r=>setTimeout(r,5));live--;return{cv:{width:1,height:1,toDataURL:()=>"data:"+n},hits:[]}}`);
  return e;
}
{
  const { ev } = await pgEnv();
  await ev(`Promise.all([pgMount(),pgMount(),pgMount()])`); await ev(`pgMount()`);
  const r = JSON.stringify([ev(`n`), ev(`max`)]);
  check("Değişmeyen görsel yeniden çizilmez, çizimler üst üste binmez", r === "[1,1]", r);
  ev(`store.owner="Yeni"`); await ev(`pgMount()`);
  check("Veri değişince görsel yenilenir", ev(`n`) === 2);
  check("Tümü/Kupa/Lig değişince eski görsel gösterilmez", ev(`(()=>{st.hmod="lg";return pgHolder("kar")})()`).includes("Hazırlanıyor"));
}
{
  const { ev } = await pgEnv();
  ev(`cur().mt=[{id:1,on:T[1].n,rd:"Grup",gf:1,ga:0}];cur().ts={w:1,d:0,l:0,gf:1,ga:0};careerCard("all");pgCareer=async()=>{throw new Error("çizim")}`);
  await ev(`pgMount()`);
  check("Çizim hata verirse kariyer sayıları görünür", ev(`el.innerHTML`).includes("car-kpi"));
}
/* ---- 14/5-6 ve döngü yedeği ---- */
{
  const { ev } = await fresh();
  const gk = ev(`(()=>{const mk=(my,g)=>({my,loop:{c:1,k:0},pl:[{n:"L. Martínez",g,a:0}]});loopPts=()=>new Map();loopActual=()=>({up:[],down:[]});
    return gzAwards(1,[mk(0,5),mk(1,3)]).find(x=>x[0]==="Senin gol kralın")[2]})()`);
  check("Gol kralı farklı kulüplerdeki aynı adlıları birleştirmez", gk === "5 gol", gk);
  const same = ev(`(()=>{const s={my:0,P:[0,1,2,3,4],cfg:cp(CUP_PRESETS.find(p=>p.id==="ucl").cfg)};s.sn=Object.fromEntries(s.P.map(i=>[T[i].n,[80,80,80,80]]));
    const a=goalOf(s).txt;s.P.slice(1).forEach(i=>T[i].g=99);return a===goalOf(s).txt})()`);
  check("Sezon hedefi güç güncellemesiyle değişmez", same === true);
}
{
  const { ev } = await fresh();
  const r = ev(`(()=>{const s=cur();s.loop=loopStart();s.ts={w:1,d:0,l:0,gf:1,ga:0};const base=JSON.stringify(store);
    const t=f=>{const o=JSON.parse(base);f(o.seasons.find(x=>x.loop));return parseBk(JSON.stringify(o))};
    return JSON.stringify([!!t(x=>{}),t(x=>x.loop.c="<img>"),t(x=>x.loop.k=9),t(x=>x.loop.cl=null),t(x=>x.loop.sw=[["a"]]),t(x=>x.ts.w="<img>").seasons.find(x=>x.loop).ts.w])})()`);
  check("Yedekte bozuk döngü alanı reddedilir, sağlamı kabul edilir", r === "[true,null,null,null,null,0]", r);
}
/* ---- 15/1-3 ve 5: posterler ---- */
{
  const { ctx, ev } = await fresh();
  ctx.Image = class { set src(v) { setTimeout(() => this.onerror && this.onerror(), 0); } };
  ev(`render=()=>{};globalThis.out=[];const g={addColorStop(){}};
    const c=new Proxy({},{get:(t,k)=>k in t?t[k]:k==="fillText"?v=>out.push(String(v)):k==="measureText"?v=>({width:String(v).length*10}):/Gradient|Pattern/.test(k)?()=>g:k==="createImageData"?()=>({data:[]}):()=>{},set:(t,k,v)=>(t[k]=v,true)});
    document.createElement=()=>({width:0,height:0,getContext:()=>c});preloadLogos=async()=>{};drawBadge=()=>{};dkBg=()=>{};`);
  ev(`(()=>{const s=cur();s.cfg=cp(CUP_PRESETS.find(p=>p.id==="ucl").cfg);s.P=T.map((_,i)=>i).slice(0,36);const d=genUclDraw(s);s.G=d.G;s.ucl={pots:d.pots,fx:d.rounds};s.my=s.P[0];s.sn=snapOf(s);
    globalThis.opp=uclMySchedule(s)[0].opp;s.sn[T[opp].n]=[41,41,41,41]})()`);
  await ev(`pgOldKura(cur())`);
  const g = JSON.parse(ev(`JSON.stringify(out.map((v,j)=>v===T[opp].n?out[j+2]:null).filter(x=>x==="41").length)`));
  check("Kura görselinde fikstür ve torba aynı gücü yazar", g === 2, String(g));
  ev(`(()=>{const s=cur();s.cfg={N:16,gs:0,q:2};fixC(s.cfg);s.P=s.P.slice(0,16);s.G=[s.P];s.res=null;s._coop=true;const rd=rds(s.cfg).filter(r=>r!=="Grup");
    s.sim={w:0,ko:{[rd[rd.length-1]]:[{t1:s.P[0],t2:s.P[1],g1:1,g2:1,pf:2,pa:4,w:s.P[1]}]}};s._out={done:true,ch:s.P[1]};out.length=0})()`);
  await ev(`pgOldKo(cur())`);
  const f = ev(`out.find(x=>x.startsWith("FİNAL SKORU"))`);
  check("Final skoru şampiyonun gözünden yazılır", f === "FİNAL SKORU · 1–1 (PEN 4–2)", f);
  ev(`globalThis.log=[];elog=(a,b,c)=>log.push([a,b,c].join());koCv=async()=>{throw new Error("bozuk")};st.isGenerating=false`);
  await ev(`mkImg("ko",cur())`);
  check("Görsel hatası kayda yazılır", ev(`log.includes("gorsel,bozuk,ko")`) === true);
  check("Sezon eşitleme süren görsel üretimini sıfırlamaz", ev(`(()=>{st.isGenerating="ko";sync();return st.isGenerating})()`) === "ko");
}
console.log(`\nSonuç: ${pass} geçti, ${fail} başarısız.`);
process.exit(fail ? 1 : 0);
