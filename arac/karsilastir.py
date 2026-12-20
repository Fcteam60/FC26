#!/usr/bin/env python3
"""İki görüntü klasörünü karşılaştırır (Aşama 0).

Kullanım:
  python3 arac/karsilastir.py ONCE_KLASORU SONRA_KLASORU [--fark FARK_KLASORU] [--esik 0]

Her PNG için: boyut farkı, farklı piksel sayısı ve yüzdesi. Farklı olanlar için
(--fark verilirse) kırmızı işaretli fark görüntüsü yazar.
Çıkış kodu: 0 = tüm görüntüler birebir aynı, 1 = fark var, 2 = klasör/dosya eksik.
"""
import argparse, os, sys
import numpy as np
from PIL import Image

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("once"); ap.add_argument("sonra")
    ap.add_argument("--fark", default=None)
    ap.add_argument("--esik", type=int, default=0, help="kanal başına izin verilen en büyük fark (0 = birebir)")
    a = ap.parse_args()
    ad = lambda d: sorted(f for f in os.listdir(d) if f.lower().endswith(".png"))
    A, B = ad(a.once), ad(a.sonra)
    kod = 0
    for f in sorted(set(A) | set(B)):
        if f not in A or f not in B:
            print(f"EKSİK   {f}  ({'sadece sonra' if f not in A else 'sadece önce'}'de var)"); kod = max(kod, 2); continue
        x = np.asarray(Image.open(os.path.join(a.once, f)).convert("RGB")).astype(int)
        y = np.asarray(Image.open(os.path.join(a.sonra, f)).convert("RGB")).astype(int)
        if x.shape != y.shape:
            print(f"BOYUT   {f}  {x.shape[1]}x{x.shape[0]} -> {y.shape[1]}x{y.shape[0]}"); kod = max(kod, 1)
            h, w = min(x.shape[0], y.shape[0]), min(x.shape[1], y.shape[1]); x, y = x[:h, :w], y[:h, :w]
        d = np.abs(x - y).max(axis=2) > a.esik
        n = int(d.sum())
        if n:
            kod = max(kod, 1)
            ys, xs = np.where(d)
            print(f"FARK    {f}  {n} piksel (%{100*n/d.size:.3f})  bölge: x {xs.min()}-{xs.max()}, y {ys.min()}-{ys.max()}")
            if a.fark:
                os.makedirs(a.fark, exist_ok=True)
                o = (y.clip(0, 255) * 0.35 + 255 * 0.65).astype("uint8"); o[d] = [255, 0, 0]
                Image.fromarray(o).save(os.path.join(a.fark, f))
        else:
            print(f"AYNI    {f}")
    print("SONUÇ:", {0: "tüm görüntüler birebir aynı", 1: "fark var", 2: "eksik dosya var"}[kod])
    sys.exit(kod)

if __name__ == "__main__":
    main()
