#!/usr/bin/env python3
"""Sürüm aracı (Aşama 1). Sürümün tek tanımı version.js dosyasıdır.

  python3 arac/surum.py 30.53     sürümü yükseltir: version.js, index.html (?v= etiketleri), package.json
  python3 arac/surum.py --kontrol  hiçbir şey yazmadan tutarlılığı denetler (çıkış 0 tamam, 1 tutarsız)

sw.js ve core.js sürümü version.js'ten okur, bu yüzden elle dokunulmaz.
index.html içindeki ?v= etiketleri HTML olduğu için JS değişkeni okuyamaz; bu araç onları aynı sürüme getirir.
"""
import json, os, re, sys

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def yol(f): return os.path.join(KOK, f)
def oku(f):
    with open(yol(f), encoding="utf-8") as h: return h.read()
def yaz(f, t):
    with open(yol(f), "w", encoding="utf-8", newline="") as h: h.write(t)

VER_RE = re.compile(r'^const VER="([^"]+)";', re.M)

def mevcut():
    m = VER_RE.search(oku("version.js"))
    if not m: sys.exit("version.js içinde const VER=\"...\"; bulunamadı.")
    return m.group(1)

def kontrol():
    v = mevcut(); sorun = []
    for e in re.findall(r'\?v=([0-9.]+)"', oku("index.html")):
        if e != v: sorun.append(f"index.html: ?v={e} (beklenen {v})")
    pk = json.loads(oku("package.json"))["version"]
    if pk != v + ".0": sorun.append(f"package.json: {pk} (beklenen {v}.0)")
    sw = oku("sw.js")
    if 'importScripts("./version.js")' not in sw: sorun.append("sw.js version.js'i okumuyor")
    if re.search(r'"[^"]*\?v=\d', sw) or re.search(r'fc27-lig-v\d', sw): sorun.append("sw.js içinde sabit sürüm var")
    if VER_RE.search(oku("core.js")): sorun.append("core.js içinde ikinci bir VER tanımı var")
    print(f"version.js: {v}")
    for s in sorun: print("TUTARSIZ:", s)
    if not sorun: print("Tutarlı.")
    return 0 if not sorun else 1

def yukselt(yeni):
    if not re.fullmatch(r"\d+\.\d+", yeni): sys.exit("Sürüm 'ana.alt' biçiminde olmalı, örn. 30.53")
    yaz("version.js", VER_RE.sub(lambda m: f'const VER="{yeni}";', oku("version.js")))
    h = re.sub(r'\?v=[0-9.]+"', f'?v={yeni}"', oku("index.html")); yaz("index.html", h)
    p = re.sub(r'("version":\s*")[^"]+(")', lambda m: f'{m.group(1)}{yeni}.0{m.group(2)}', oku("package.json")); yaz("package.json", p)
    print("Sürüm", yeni, "yazıldı."); return kontrol()

if __name__ == "__main__":
    if len(sys.argv) == 2 and sys.argv[1] == "--kontrol": sys.exit(kontrol())
    if len(sys.argv) == 2: sys.exit(yukselt(sys.argv[1]))
    sys.exit(__doc__)
