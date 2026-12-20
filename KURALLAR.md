# Çalışma kuralları (görsel temizlik)

Bu kurallar, uygulamayı aşama aşama temizlerken her aşamanın başında okunur ve uygulanır.

1. **style.css sonuna yama eklenmez.** Değişiklik, bileşenin kendi bloğunda yapılır. Eski kural silinir, üstüne yenisi bindirilmez.
2. **Yeni `!important` yazılmaz.**
3. **Her değişiklik koyu ve açık temada kontrol edilir** (ve kupa arka planı açıkken, bkz. Araçlar).
4. **Veri yapısı, kayıt anahtarları ve hesaplamalar değiştirilmez.** (`fc26lig4*` anahtarları, `store`, `sim.js`, `analytics.js` hesapları.)
5. **Posterler (`posters.js`) kapsam dışıdır.** Paylaşılan metinlere de dokunulmaz.
6. **Her teslimde sürüm yükseltilir**, yalnızca `python3 arac/surum.py YENI_SURUM` ile (bkz. Sürüm). Elle sürüm yazılmaz.
7. **Açılamayan veya test edilemeyen ekran açıkça yazılır.** Test edilmeyen şey "çalışıyor" diye raporlanmaz.
8. Bir aşamada yalnızca o aşamanın işi yapılır. Sorun görülürse tahminle değil, önce yeniden üretilerek düzeltilir.

## Sürüm

Sürümün tek tanımı `version.js` dosyasıdır (`const VER="..."`). `core.js` (Ayarlar, yedek, hata raporu) ve `sw.js` (`importScripts`, önbellek adı `fc27-lig-v` + sürüm) oradan okur; bu ikisinde sabit sürüm yazılmaz.
`index.html` içindeki `?v=` etiketleri HTML olduğu için değişken okuyamaz. `arac/surum.py` bunları ve `package.json`'u `version.js` ile aynı sürüme getirir. Kontrol: `python3 arac/surum.py --kontrol`.
`manifest.webmanifest` ve görsel yollarındaki (`cups/`, `bg-*.jpg`) `?v=` etiketleri uygulama sürümü değil, görselin kendi etiketidir; görsel değişmedikçe dokunulmaz.
Yeni betik dosyası eklenirse `index.html` (sırasına dikkat) ve `sw.js` `FILES` listesine birlikte eklenir.

## Ortak tasarım değerleri (Aşama 2)

`style.css` en üstündeki `ORTAK TASARIM DEĞERLERİ` bloğu yazı boyutu (`--fs-xs…xl`, rakamlar için `--fs-n1…n6`), köşe (`--r-sm`, `--r-card`, `--r-pill`), boşluk (`--sp-*`, değer adıyla) ve sık kullanılan renk (`--k-*`) değişkenlerini tanımlar. Metin 11px'in altına inmez; yeni boyut eklenmez, mevcut ölçekten seçilir. Yeni kural yazarken değişken kullanılır, düz px yazılmaz. Bir değer değişecekse bileşen kuralında değil bu blokta değiştirilir.
Bir bildirimi değişkene çevirmeden önce tarayıcıda geçerli olduğu doğrulanır (`CSS.supports`). Geçersiz bildirim değişkenle yazılırsa "hesaplama anında geçersiz" olur ve önceki geçerli değeri ezer. `arac/token_cevir.py` bunu otomatik yapar.

## Araçlar (`arac/`)

`arac/` uygulamanın parçası değildir: `sw.js` önbellek listesinde ve `index.html` içinde yer almaz, böyle kalmalıdır. Kişisel yedek dosyası projeye konmaz ve zip'e girmez (`*.json` yedekleri ve `arac/cikti/` `.gitignore`'da).

Gereksinim: python3, `playwright` ve chromium.

```
python3 arac/goruntu.py --yedek ../yedek.json --cikti arac/cikti/once
python3 arac/goruntu.py --yedek ../yedek.json --cikti arac/cikti/sonra
python3 arac/karsilastir.py arac/cikti/once arac/cikti/sonra --fark arac/cikti/fark
```

- Varsayılan genişlik 393px; `--genislik 360` ile değişir. Temalar: `dark`, `light`, `kupa`.
- `dark` ve `light` varyantlarında kupa arka planı kapatılır, çünkü açıkken ve aktif sezon kupa sezonuysa uygulama temayı koyuya zorlar. `kupa` varyantı yedeği olduğu gibi kullanır.
- `rapor.json` içinde `tasma` alanı, her ekranda kesilen/taşan metinleri (`[+Npx]` taşma miktarıyla) listeler. Yazı veya köşe değişikliğinde önce/sonra karşılaştırılır; yeni kesik metin kalmamalı.
- Her varyant 18 ekran üretir: Sezon, Turnuva (Kura, Gruplar, Fikstür, İstatistik), İstat. (Maçlar, Analiz, Ödüller), Geçmiş (8 alt sekme), Ayarlar, 2P.
- Görüntüler tekrarlanabilir olsun diye: animasyonlar kapalı, `Date` sabit (2026-12-18 12:00), `Math.random` ve `crypto.getRandomValues` tohumlu, servis çalışanı engelli, fare imleci ve odak sıfırlanıyor. Aynı kodla art arda alınan çalıştırmalar birebir aynıdır.
- `arac/guncelleme.py --eski KLASOR --yeni KLASOR --yedek YEDEK.json`: eski sürümü açar, yeni sürümü yayınlar, güncellemenin geldiğini, kayıtların aynı kaldığını ve çevrimdışı açılışı sınar.
- `karsilastir.py` çıkış kodu: 0 aynı, 1 fark var, 2 dosya eksik.
- Her aşamadan önce "önce" klasörü alınır. Fark beklenmeyen ekranda çıkarsa değişiklik geri alınır.

## Bilinen durumlar (henüz düzeltilmedi)

- 2P ekranında "Senin Adın" alanı `undefined` ile doluyor.
