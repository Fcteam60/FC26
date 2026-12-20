#!/usr/bin/env python3
"""Güncelleme ve çevrimdışı testi (Aşama 1).

  python3 arac/guncelleme.py --eski ESKI_KLASOR --yeni YENI_KLASOR --yedek YEDEK.json

Akış: ESKI sürüm yerel sunucuda açılır, servis çalışanı kurulur, yedek yüklenir ve kayıtların parmak izi alınır.
Sonra sunucudaki dosyalar YENI ile değiştirilir (gerçek bir yayın gibi), uygulama güncellemeyi bulmalı,
"Yeni sürüm var" bandı çıkmalı, Yenile ile yeni sürüm açılmalı ve kayıtların parmak izi AYNI kalmalı.
Son olarak ağ kapatılır; uygulama yeniden yüklenip bütün sekmeler gezilir.
Çıkış kodu: 0 hepsi geçti, 1 başarısız bir adım var, 2 yedek yüklenemedi.
"""
import argparse, functools, hashlib, http.server, json, os, shutil, socketserver, sys, tempfile, threading

class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")   # GitHub Pages benzeri: her istekte doğrulama
        super().end_headers()

def kopyala(kaynak, hedef):
    for ad in os.listdir(hedef):
        p = os.path.join(hedef, ad)
        shutil.rmtree(p) if os.path.isdir(p) else os.remove(p)
    for ad in os.listdir(kaynak):
        if ad in ("arac", "tests", ".git", "node_modules"): continue
        s = os.path.join(kaynak, ad)
        # copy2 değil copy: yayın anında dosyaların değişiklik saati "şimdi" olur. Eski saat korunursa yeni dosya,
        # sunucudaki eskisinden daha eski görünüp 304 (değişmedi) alabilir ve güncelleme hiç algılanmaz (yalnızca test düzeneği sorunu).
        shutil.copytree(s, os.path.join(hedef, ad), copy_function=shutil.copy) if os.path.isdir(s) else shutil.copy(s, hedef)

PARMAK = """() => {
  const j = JSON.stringify(store.seasons);
  let h = 0; for (let i = 0; i < j.length; i++) h = (Math.imul(h, 31) + j.charCodeAt(i)) | 0;
  let maclar = 0; for (const s of store.seasons) { for (const k of Object.keys(s)) { if (Array.isArray(s[k]) && s[k].length && s[k][0] && typeof s[k][0] === 'object' && ('h' in s[k][0] || 'hg' in s[k][0] || 'a' in s[k][0])) maclar += s[k].length; } }
  return {sezon: store.seasons.length, uzunluk: j.length, ozet: h};
}"""

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--eski", required=True); ap.add_argument("--yeni", required=True); ap.add_argument("--yedek", required=True)
    a = ap.parse_args()
    from playwright.sync_api import sync_playwright
    yedek = json.load(open(a.yedek, encoding="utf-8"))
    kok = tempfile.mkdtemp(prefix="fc27-yayin-")
    kopyala(a.eski, kok)
    socketserver.TCPServer.allow_reuse_address = True
    srv = socketserver.TCPServer(("127.0.0.1", 0), functools.partial(H, directory=kok))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{srv.server_address[1]}/index.html"
    sonuc = []; konsol = []
    def kontrol(ad, ok, ayrinti=""):
        sonuc.append(ok); print(("  ✓ " if ok else "  ✗ ") + ad + (f" — {ayrinti}" if ayrinti else ""))

    with sync_playwright() as p:
        b = p.chromium.launch(args=["--disable-gpu"])
        ctx = b.new_context(viewport={"width": 393, "height": 852}, locale="tr-TR", timezone_id="Europe/Istanbul")
        pg = ctx.new_page()
        pg.on("console", lambda m: konsol.append(f"{m.type}: {m.text}") if m.type == "error" else None)
        pg.on("pageerror", lambda e: konsol.append(f"pageerror: {e}"))
        def bekle(ms=400): pg.wait_for_timeout(ms)
        def surum():
            pg.click('#tabs button[data-t="6"]'); bekle()
            t = pg.evaluate("""() => { const m = document.body.innerText.match(/\\bv\\d+\\.\\d+\\b/g); return m ? m : [] }""")
            return t
        def onbellekler(): return sorted(pg.evaluate("caches.keys()"))

        print("1) ESKİ sürüm açılıyor")
        pg.goto(url); bekle(800)
        pg.evaluate("navigator.serviceWorker.ready.then(() => 1)"); bekle(800)
        pg.reload(); bekle(1000)
        kontrol("servis çalışanı sayfayı denetliyor", pg.evaluate("!!navigator.serviceWorker.controller"))
        if pg.query_selector('button[data-a="owno"]'): pg.click('button[data-a="owno"]'); bekle()
        pg.click('#tabs button[data-t="6"]'); bekle()
        tmp = os.path.join(kok, "_yedek.json"); json.dump(yedek, open(tmp, "w", encoding="utf-8"), ensure_ascii=False)
        pg.set_input_files("#imf", tmp)
        try: pg.wait_for_selector('button[data-a="impr"]', timeout=5000)
        except Exception: print("DUR: yedek yüklenemedi, tahmin yürütmüyorum."); sys.exit(2)
        pg.click('button[data-a="impr"]'); bekle(800); os.remove(tmp)
        pg.reload(); bekle(1000)
        once = pg.evaluate(PARMAK)
        kontrol("yedek yüklendi", once["sezon"] == len(yedek["seasons"]), f"{once['sezon']} sezon")
        v_eski = surum(); c_eski = onbellekler()
        print(f"   Ayarlar'da görünen sürüm: {v_eski} · önbellekler: {c_eski}")

        print("2) Sunucudaki dosyalar YENİ sürümle değiştiriliyor, güncelleme bekleniyor")
        kopyala(a.yeni, kok)
        pg.evaluate("SWR.update()"); 
        try: pg.wait_for_selector("text=Yeni sürüm var", timeout=15000); bandi_gordu = True
        except Exception: bandi_gordu = False
        kontrol('"Yeni sürüm var" bandı çıktı', bandi_gordu)
        c_ara = onbellekler()
        kontrol("yeni sürümün önbelleği kuruldu", any(c not in c_eski for c in c_ara), str(c_ara))
        kontrol("güncelleme sırasında kayıtlar yerinde", pg.evaluate(PARMAK) == once)
        print("3) Yenile'ye basılıyor")
        pg.click('button[data-a="reload"]'); pg.wait_for_load_state(); bekle(1200)
        sonra = pg.evaluate(PARMAK)
        kontrol("kayıtlar birebir aynı (sezon sayısı, uzunluk, özet)", sonra == once, f"önce={once} sonra={sonra}")
        v_yeni = surum(); c_yeni = onbellekler()
        yeni_ver = open(os.path.join(a.yeni, "version.js"), encoding="utf-8").read().split('VER="')[1].split('"')[0]
        kontrol(f"Ayarlar yeni sürümü gösteriyor (v{yeni_ver})", f"v{yeni_ver}" in v_yeni, str(v_yeni))
        kontrol("eski önbellek yok, yeni önbellek var", all(f"v{yeni_ver.replace('.', '-')}" in c or c.startswith("fc27-logos") for c in c_yeni), str(c_yeni))
        kontrol("yeni sürüm ?v= etiketli dosyalar yeni sürümden geliyor", pg.evaluate("[...document.scripts].every(s => !s.src || s.src.includes('?v=" + yeni_ver + "'))"))

        print("4) ÇEVRİMDIŞI")
        pg.reload(); bekle(1000)        # yeni sürüm kontrolde, ağ henüz açık
        ctx.set_offline(True); pg.reload(); bekle(1500)
        kontrol("çevrimdışı açıldı, kayıtlar duruyor", pg.evaluate("typeof store!=='undefined' && store.seasons.length") == once["sezon"] and pg.evaluate(PARMAK) == once)
        sekmeler = pg.evaluate("[...document.querySelectorAll('#tabs button[data-t]')].map(b => b.dataset.t + ':' + b.innerText.trim())")
        gezildi = {}
        for s in sekmeler:
            t_id = s.split(":")[0]
            try:
                pg.click(f'#tabs button[data-t="{t_id}"]'); bekle(250)
                gezildi[s] = len(pg.inner_text("#app")) > 200
            except Exception: gezildi[s] = False
        kontrol(f"çevrimdışı {len(sekmeler)} sekmenin hepsi dolu açılıyor", bool(sekmeler) and all(gezildi.values()), str(gezildi))
        kontrol("çevrimdışı Ayarlar yeni sürümü gösteriyor", f"v{yeni_ver}" in surum())
        ctx.set_offline(False); b.close()
    sorun = [k for k in konsol if "net::ERR" not in k]
    print("Konsol hataları:", sorun if sorun else "yok")
    sys.exit(0 if all(sonuc) else 1)

if __name__ == "__main__": main()
