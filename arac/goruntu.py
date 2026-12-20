#!/usr/bin/env python3
"""Ekran görüntüsü aracı (Aşama 0).

Kullanım:
  python3 arac/goruntu.py --yedek YEDEK.json --cikti arac/cikti/a [--genislik 393] [--temalar dark,light,kupa]

Aynı girdiyle her çalıştırmada piksel piksel aynı görüntüleri üretir:
  - animasyon ve geçişler kapalı, hareket "azalt" modunda
  - Date sabit (2026-12-18 12:00 İstanbul), Math.random tohumlu
  - servis çalışanı engelli, saat dilimi ve dil sabit
Yedek, uygulamanın kendi "Yedeği Yükle > Hepsini değiştir" akışıyla yüklenir.
Yüklenemezse tahmin yürütmez, hata kodu 2 ile durur.
Gereksinim: python3, playwright (+ chromium).
"""
import argparse, functools, http.server, json, os, sys, threading, socketserver, time, re

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SABIT_ZAMAN = "2026-12-18T12:00:00+03:00"

INIT_JS = r"""
(() => {
  let s = 123456789 >>> 0;
  Math.random = function () {            // mulberry32
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  try {                                   // crypto de tohumlu (Düello kimliği buradan türüyor)
    let c = 987654321 >>> 0;
    crypto.getRandomValues = function (arr) {
      for (let i = 0; i < arr.length; i++) { c = (Math.imul(c, 1664525) + 1013904223) >>> 0; arr[i] = (c >>> 24) & 0xff; }
      return arr;
    };
  } catch (e) {}
  const css = '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important;scroll-behavior:auto!important}';
  const ekle = () => { const st = document.createElement('style'); st.id='__goruntu_sabit'; st.textContent = css; (document.head||document.documentElement).appendChild(st); };
  if (document.head) ekle(); else document.addEventListener('DOMContentLoaded', ekle);
  try { localStorage.setItem('fc26lig4_motion', '0'); } catch (e) {}
})();
"""

TASMA_JS = r"""() => {
  const out = [];
  if (document.documentElement.scrollWidth > innerWidth + 1) out.push('SAYFA yatay taşıyor');
  for (const el of document.body.querySelectorAll('*')) {
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
    const kirpar = cs.overflowX !== 'visible';
    if (kirpar && el.scrollWidth > el.clientWidth + 1 && el.textContent.trim() && !/^(auto|scroll)$/.test(cs.overflowX))
      out.push((el.tagName.toLowerCase() + '.' + String(el.className).split(' ').join('.') + ' | ' + el.textContent.trim().slice(0, 24)).slice(0, 80) + ' [+' + (el.scrollWidth - el.clientWidth) + 'px]');
  }
  return out;
}"""

ENVANTER_JS = r"""() => {
  // Her kart için başlık satırı: h2/h3/.pset-h/summary/... ve içindeki asıl başlık metni (kendi metin düğümü olan ilk öğe).
  const out = [];
  const css = (e) => { const c = getComputedStyle(e); return {punto: c.fontSize, agirlik: c.fontWeight, aile: c.fontFamily.split(',')[0].replace(/["']/g, ''), renk: c.color, harf: c.letterSpacing, buyuk: c.textTransform, satir: c.lineHeight}; };
  const ad = (e) => e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).join('.') : '');
  const metinli = (root) => { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { if (n.nodeValue.trim() && n.parentElement.getBoundingClientRect().height) return n.parentElement; } return null; };
  document.querySelectorAll('.card').forEach(c => {
    const r = c.getBoundingClientRect(); if (!r.width || !r.height) return;
    const h = c.querySelector(':scope > h3, :scope > h2, :scope > .pset-h, :scope > summary, :scope > .sh') || c.firstElementChild;
    if (!h) return;
    const hr = h.getBoundingClientRect(); if (!hr.height) return;
    const t = metinli(h); if (!t) return;
    const hc = getComputedStyle(h);
    out.push({
      kart: ad(c), satir_kutusu: ad(h), baslik_ogesi: ad(t), metin: t.textContent.trim().replace(/\s+/g, ' ').slice(0, 30),
      ...css(t),
      kutu: {altbosluk: hc.marginBottom, altdolgu: hc.paddingBottom, altcizgi: hc.borderBottomWidth + ' ' + hc.borderBottomStyle, hiza: hc.display + '/' + hc.alignItems + '/' + hc.justifyContent},
      ikon: h.querySelector('svg, img, i') ? h.querySelector('svg, img, i').tagName.toLowerCase() : '',
      tr: (()=>{const q=t.getBoundingClientRect();return [Math.round(q.left),Math.round(q.top+scrollY),Math.round(q.width),Math.round(q.height)]})(),
      rect: [Math.round(r.left), Math.round(r.top + scrollY), Math.round(r.width), Math.round(hr.bottom + scrollY - (r.top + scrollY) + 4)],
    });
  });
  return out;
}"""

SEKME_JS = r"""() => {
  // Sekme / seçim düğmesi grupları: aynı ebeveynin altındaki >=2 tıklanabilir kardeş (sekme, çip, segment, seçenek).
  const out = [], seen = new Set();
  const ad = (e) => e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\\s+/).join('.') : '');
  const aday = (e) => e.matches('button, [role=tab], [data-a], [data-v], [data-t]') && !e.matches('.acbtn, .btn, .pset-pri, .pset-sec, .wb-x');
  const sec = (e) => /(^|\\s)(on|act|active|sel|selected|cur|current)(\\s|$)/.test(e.className) || e.getAttribute('aria-selected') === 'true' || e.getAttribute('aria-pressed') === 'true';
  const bicim = (e) => { const c = getComputedStyle(e), r = e.getBoundingClientRect();
    return {ad: ad(e), metin: e.textContent.trim().replace(/\\s+/g, ' ').slice(0, 18), h: Math.round(r.height), w: Math.round(r.width), punto: c.fontSize, agirlik: c.fontWeight, aile: c.fontFamily.split(',')[0].replace(/["']/g, ''), renk: c.color, zemin: c.backgroundColor, zemin_img: c.backgroundImage !== 'none' ? 'gradient' : '', kenar: c.borderTopWidth + ' ' + c.borderTopColor, koseler: c.borderTopLeftRadius, dolgu: c.paddingTop + ' ' + c.paddingRight, harf: c.letterSpacing, buyuk: c.textTransform,
      tr: [Math.round(r.left), Math.round(r.top + scrollY), Math.round(r.width), Math.round(r.height)]}; };
  document.querySelectorAll('button, [role=tab], [data-a], [data-v], [data-t]').forEach(b => {
    const par = b.parentElement; if (!par || seen.has(par)) return;
    const kardes = [...par.children].filter(e => aday(e) && e.getBoundingClientRect().height > 0);
    const sinif = (e) => (typeof e.className === 'string' ? e.className : '');
    const sekmemi = par.id === 'tabs' || /tab|chip|pill|seg|sels|opts|toggle|tgl|sbar|mode|filter|filt|swt/i.test(sinif(par)) || kardes.every(e => /tab|chip|pill|seg|opt|tgl|sw/i.test(sinif(e)));
    if (kardes.length < 2 || !sekmemi) return;
    seen.add(par);
    const pr = par.getBoundingClientRect();
    const secili = kardes.find(sec), pasif = kardes.find(e => !sec(e));
    out.push({grup: ad(par), n: kardes.length, grup_zemin: getComputedStyle(par).backgroundColor, grup_koseler: getComputedStyle(par).borderTopLeftRadius, grup_dolgu: getComputedStyle(par).padding, grup_bosluk: getComputedStyle(par).gap, grup_ekran: getComputedStyle(par).display,
      pasif: pasif ? bicim(pasif) : null, secili: secili ? bicim(secili) : null, rect: [Math.round(pr.left), Math.round(pr.top + scrollY), Math.round(pr.width), Math.round(pr.height)]});
  });
  return out;
}"""

KESIK_JS = r"""() => [...document.querySelectorAll('.stabs .chip,.ptabs .chip,.hx-tabs .chip,.chip-pill,.chip.uv-tots,.chip.backpill,.sf-chips .chip')]
  .filter(e => e.getBoundingClientRect().height && !e.closest('.htabs6') && e.scrollWidth > e.clientWidth + 1)
  .map(e => e.textContent.trim().slice(0, 20) + ' (' + e.scrollWidth + '>' + e.clientWidth + ')')"""

YUZEY_JS = r"""() => {
  // Kart yüzeyi adayları: geniş (>=280px), yüksek (>=40px), köşeli (>=8px), zemini/çerçevesi/gölgesi olan öğeler.
  const out = [];
  const ad = (e) => e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\\s+/).slice(0, 4).join('.') : '');
  document.querySelectorAll('body *').forEach(e => {
    if (['SCRIPT','STYLE','svg','path','IMG','BUTTON','INPUT','SELECT','CANVAS'].includes(e.tagName)) return;
    const r = e.getBoundingClientRect(); if (r.width < 280 || r.height < 40) return;
    const c = getComputedStyle(e); const rad = parseFloat(c.borderTopLeftRadius); if (!(rad >= 8)) return;
    const bgA = (c.backgroundColor.match(/rgba?\\([^)]*\\)/) || [''])[0];
    const seffaf = c.backgroundColor === 'rgba(0, 0, 0, 0)' && c.backgroundImage === 'none';
    const cer = parseFloat(c.borderTopWidth) > 0 && c.borderTopStyle !== 'none';
    const golge = c.boxShadow !== 'none';
    if (seffaf && !cer && !golge) return;
    let derin = 0, p = e.parentElement; while (p && p !== document.body) { const pc = getComputedStyle(p); if (parseFloat(pc.borderTopLeftRadius) >= 8 && (pc.backgroundColor !== 'rgba(0, 0, 0, 0)' || pc.backgroundImage !== 'none' || parseFloat(pc.borderTopWidth) > 0) && p.getBoundingClientRect().width >= 280) derin++; p = p.parentElement; }
    out.push({ad: ad(e), derin, kose: c.borderTopLeftRadius, dolgu: c.paddingTop + ' ' + c.paddingRight, cerceve: cer ? c.borderTopWidth + ' ' + c.borderTopColor : '', golge: golge ? c.boxShadow.slice(0, 70) : '', zemin: c.backgroundColor, gradyan: c.backgroundImage !== 'none' ? c.backgroundImage.slice(0, 40) : '', bulanik: (c.backdropFilter && c.backdropFilter !== 'none') ? c.backdropFilter.slice(0, 20) : '', altbosluk: c.marginBottom, genislik: Math.round(r.width), yukseklik: Math.round(r.height),
      rect: [Math.round(r.left), Math.round(r.top + scrollY), Math.round(r.width), Math.round(r.height)]});
  });
  return out;
}"""

LIDER_JS = r"""() => {
  // Lider/ödül kartları: kutu biçimi + içindeki yazı hiyerarşisi (puntoya göre ilk 4 farklı metin öğesi) + sol şerit.
  const SEL = '.awd, .lead, .rec-tile, .rec-best, .hof-r, .ach-c, .vz-pod, .podt, .mvpd, .tots-mvp';
  const ad = (e) => e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\\s+/).slice(0, 4).join('.') : '');
  const out = [];
  document.querySelectorAll(SEL).forEach(e => {
    const r = e.getBoundingClientRect(); if (r.width < 60 || r.height < 24) return;
    if (e.parentElement && e.parentElement.closest(SEL)) return;
    const c = getComputedStyle(e), b = getComputedStyle(e, '::before');
    const yaz = []; const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { if (!n.nodeValue.trim()) continue; const p = n.parentElement, pr = p.getBoundingClientRect(); if (!pr.height) continue; const pc = getComputedStyle(p);
      yaz.push({m: n.nodeValue.trim().slice(0, 16), p: parseFloat(pc.fontSize), a: pc.fontWeight, f: pc.fontFamily.split(',')[0].replace(/["']/g, ''), u: pc.textTransform === 'uppercase', renk: pc.color, tr: [Math.round(pr.left), Math.round(pr.top + scrollY), Math.round(pr.width), Math.round(pr.height)]}); }
    const goruntulenen = []; const gor = new Set(); yaz.slice().sort((x, y) => y.p - x.p).forEach(y => { const k = y.p + '/' + y.a + '/' + y.f; if (!gor.has(k) && goruntulenen.length < 4) { gor.add(k); goruntulenen.push(y); } });
    out.push({ad: ad(e), kose: c.borderTopLeftRadius, dolgu: c.paddingTop + ' ' + c.paddingRight + ' ' + c.paddingBottom + ' ' + c.paddingLeft, cerceve: parseFloat(c.borderTopWidth) > 0 ? c.borderTopWidth + ' ' + c.borderTopColor : '',
      sol: b.content !== 'none' && b.content !== 'normal' ? {gen: b.width, ren: b.backgroundColor} : '', zemin: c.backgroundColor, gradyan: c.backgroundImage !== 'none' ? 'var' : '', golge: c.boxShadow !== 'none' ? 'var' : '', yuk: Math.round(r.height), gen: Math.round(r.width), yazi: goruntulenen,
      rect: [Math.round(r.left), Math.round(r.top + scrollY), Math.round(r.width), Math.round(r.height)]});
  });
  return out;
}"""

class Sessiz(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

def sunucu_baslat():
    h = functools.partial(Sessiz, directory=KOK)
    socketserver.TCPServer.allow_reuse_address = True
    srv = socketserver.TCPServer(("127.0.0.1", 0), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, srv.server_address[1]

def bekle(page, ms=250):
    page.evaluate("document.fonts && document.fonts.ready")
    page.evaluate("""() => Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })))""")
    page.wait_for_timeout(ms)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--yedek", required=True)
    ap.add_argument("--cikti", required=True)
    ap.add_argument("--genislik", type=int, default=393)
    ap.add_argument("--yukseklik", type=int, default=852)
    ap.add_argument("--temalar", default="dark,light,kupa")
    ap.add_argument("--envanter", nargs="?", const="baslik", choices=["baslik","sekme","yuzey","lider"], help="her ekranda kart başlıklarının hesaplanmış biçimini rapor.json › envanter'e yaz")
    ap.add_argument("--sadece", default="", help="yalnızca adında bu metin geçen ekranları kaydet (hızlı deneme için)")
    ap.add_argument("--kanca", default="", help="her ekran kaydedilmeden önce çağrılacak python dosyası: kanca(pg, tema, ad, rapor)")
    ap.add_argument("--goruntusuz", action="store_true", help="görüntü kaydetme, yalnızca kancayı çalıştır (hızlı)")
    a = ap.parse_args()

    from playwright.sync_api import sync_playwright
    with open(a.yedek, encoding="utf-8") as f:
        yedek = json.load(f)
    os.makedirs(a.cikti, exist_ok=True)
    kanca = None
    if a.kanca:
        import importlib.util
        sp = importlib.util.spec_from_file_location("kanca_modulu", a.kanca); kanca = importlib.util.module_from_spec(sp); sp.loader.exec_module(kanca)
    srv, port = sunucu_baslat()
    url = f"http://127.0.0.1:{port}/index.html"
    rapor = {"ekranlar": [], "konsol": [], "yuklenemedi": [], "tasma": {}, "envanter": {}}

    with sync_playwright() as p:
        b = p.chromium.launch(args=["--font-render-hinting=none", "--disable-lcd-text", "--force-color-profile=srgb", "--disable-gpu", "--disable-gpu-rasterization", "--disable-partial-raster", "--num-raster-threads=1", "--disable-threaded-animation", "--disable-smooth-scrolling"])
        for tema in a.temalar.split(","):
            ctx = b.new_context(
                viewport={"width": a.genislik, "height": a.yukseklik}, device_scale_factor=1,
                locale="tr-TR", timezone_id="Europe/Istanbul", reduced_motion="reduce",
                color_scheme=("dark" if tema == "kupa" else tema), service_workers="block", is_mobile=False)
            ctx.add_init_script(INIT_JS)
            pg = ctx.new_page()
            pg.clock.set_fixed_time(SABIT_ZAMAN)
            pg.on("console", lambda m, t=tema: rapor["konsol"].append(f"[{t}] {m.type}: {m.text}") if m.type in ("error", "warning") else None)
            pg.on("pageerror", lambda e, t=tema: rapor["konsol"].append(f"[{t}] pageerror: {e}"))
            pg.on("requestfailed", lambda r, t=tema: rapor["konsol"].append(f"[{t}] istek başarısız: {r.url}"))
            pg.goto(url); bekle(pg, 600)

            # --- yedeği uygulamanın kendi akışıyla yükle ---
            y = dict(yedek)
            # "kupa": yedek olduğu gibi (kupa arka planı açıksa uygulama temayı koyuya zorlar).
            # "dark"/"light": düz tema görmek için kupa arka planı kapatılır.
            y["theme"] = "dark" if tema == "kupa" else tema
            if tema != "kupa": y["cupBg"] = 0
            tmp = os.path.join(a.cikti, f".yedek-{tema}.json")
            with open(tmp, "w", encoding="utf-8") as f: json.dump(y, f, ensure_ascii=False)
            if pg.query_selector('button[data-a="owno"]'):   # ilk açılış "Bu kimin kayıtları?" penceresi
                pg.click('button[data-a="owno"]'); bekle(pg)
            pg.click('button[data-t="6"]'); bekle(pg)
            pg.set_input_files("#imf", tmp)
            try:
                pg.wait_for_selector('button[data-a="impr"]', timeout=5000)
            except Exception:
                print("DUR: yedek yükleme penceresi açılmadı, yedek yüklenemedi.", file=sys.stderr); sys.exit(2)
            pg.click('button[data-a="impr"]'); bekle(pg, 600)
            os.remove(tmp)
            pg.reload(); bekle(pg, 800)           # kayıttan temiz açılış
            nsez = pg.evaluate("(typeof store!=='undefined')?store.seasons.length:-1")
            if nsez != len(yedek["seasons"]):
                print(f"DUR: yedekte {len(yedek['seasons'])} sezon var, uygulamada {nsez}.", file=sys.stderr); sys.exit(2)
            ok_tema = pg.evaluate("document.documentElement.getAttribute('data-theme')")
            beklenen = "dark" if tema == "kupa" else tema
            if ok_tema != beklenen:
                print(f"DUR: tema {tema} uygulanmadı ({ok_tema}).", file=sys.stderr); sys.exit(2)

            def sekme(t):
                pg.click(f'#tabs button[data-t="{t}"]'); bekle(pg)
            def alt(sel):
                pg.click(sel); bekle(pg)
            def kaydet(ad):
                # fare imleci tıklanan düğmenin üstünde kalırsa :hover/:active durumu zamanlamaya göre değişir
                pg.mouse.move(0, 0); pg.evaluate("document.activeElement && document.activeElement.blur && document.activeElement.blur()")
                pg.evaluate("window.scrollTo(0,0)"); bekle(pg, 200)
                yol = os.path.join(a.cikti, f"{tema}__{ad}.png")
                # taşan/kesilen metin: kırpılan (overflow görünür değil) ve içeriği kutusundan geniş olan öğeler + sayfa yatay taşması
                rapor["tasma"][f"{tema}__{ad}"] = pg.evaluate(TASMA_JS)
                kes = pg.evaluate(KESIK_JS)
                if kes: rapor.setdefault("kesik", {})[f"{tema}__{ad}"] = kes
                if kanca: kanca.kanca(pg, tema, ad, rapor)
                if a.goruntusuz:
                    rapor["ekranlar"].append(f"{tema}__{ad}.png"); return
                if a.envanter: rapor["envanter"][f"{tema}__{ad}"] = pg.evaluate({"sekme": SEKME_JS, "yuzey": YUZEY_JS, "lider": LIDER_JS}.get(a.envanter, ENVANTER_JS))
                # kaydırma/solma gibi geç oturan şeyler için: iki ardışık çekim aynı olana kadar bekle
                pg.evaluate("new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r))))")
                onceki, ayni = None, 0
                for _ in range(12):
                    cur = pg.screenshot(full_page=True)
                    ayni = ayni + 1 if cur == onceki else 0
                    if ayni >= 2: break          # üst üste 3 aynı çekim
                    onceki = cur; pg.wait_for_timeout(200)
                else:
                    rapor["yuklenemedi"].append(f"[{tema}] {ad}: görüntü oturmadı (kararsız)")
                with open(yol, "wb") as f: f.write(cur)
                rapor["ekranlar"].append(os.path.basename(yol))
            def dene(ad, fn):
                if a.sadece and a.sadece not in ad: return
                try:
                    fn(); kaydet(ad)
                except Exception as e:
                    rapor["yuklenemedi"].append(f"[{tema}] {ad}: {str(e).splitlines()[0][:160]}")

            dene("01-sezon", lambda: sekme(7))
            for no, ad in [(2, "kura"), (3, "gruplar"), (8, "fikstur"), (9, "istatistik")]:
                dene(f"02-turnuva-{ad}", lambda no=no: (sekme(2), alt(f'.ttabs button[data-a="{"tt" }"]') if False else pg.evaluate(f"document.querySelector('.ttabs [data-t=\"{no}\"]') && document.querySelector('.ttabs [data-t=\"{no}\"]').click()"), bekle(pg)))
            sekme(4)
            for k, ad in [("m", "maclar"), ("a", "analiz"), ("w", "oduller")]:
                dene(f"03-istat-{ad}", lambda k=k: alt(f'.itabs button[data-v="{k}"]'))
            sekme(5)
            for k, ad in [("o","ozet"),("r","rekorlar"),("k","koleksiyon"),("e","evren"),("s","sezonlar"),("p","rakipler"),("m","maclar"),("d","duello")]:
                dene(f"04-gecmis-{ad}", lambda k=k: alt(f'.htabs button[data-v="{k}"]'))
            dene("05-ayarlar", lambda: sekme(6))
            if kanca and hasattr(kanca, "bitti"): kanca.bitti(pg, tema, rapor)
            dene("06-2p", lambda: (pg.click('button[data-a="cpopen"]'), bekle(pg)))
            ctx.close()
        b.close()
    srv.shutdown()
    with open(os.path.join(a.cikti, "rapor.json"), "w", encoding="utf-8") as f:
        json.dump(rapor, f, ensure_ascii=False, indent=1)
    print(f"{len(rapor['ekranlar'])} görüntü, {len(rapor['yuklenemedi'])} yüklenemedi, {len(rapor['konsol'])} konsol kaydı")
    for x in rapor["yuklenemedi"]: print("  YOK:", x)

if __name__ == "__main__":
    main()
