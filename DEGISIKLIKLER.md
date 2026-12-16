# FC 27 Grup Ligi — Değişiklik Günlüğü (v30.x)

## v30.49
- Isı Haritası posteri, kartla aynı gece laciverti + şampanya altını görünüme geçti; en rahat / en zorlandığın rakip iki kutuda.

## v30.48
- Karşılaşma Isı Haritası, Skor Matrisi ve Hücum–Savunma Haritası gece laciverti + şampanya altını premium görünüme geçti.
- Skor Matrisi'ne G/B/M dağılımı eklendi; imza skor hücresi altın çerçeveli.
- Harita: özet kutuları eklendi, sol kenardaki sezon etiketinin eksen yazısına taşması giderildi.

## v30.47
- Turnuvanın En İyi 11'i, Kariyer ve Evren Efsaneleri paylaşım posterleri de yeşil saha görünümüne geçti.

## v30.46
- Turnuvanın En İyi 11'i, Kariyer ve Evren Efsaneleri 11'i aynı yeşil saha görünümüne geçti (altın çerçeve, yuvarlak rozetler, altın mevki etiketi, parıltılı MVP kartı).
- Turnuvanın En İyi 11'i kartına ve penceresine 11 Toplam G+A · Gol & Asist · MOTM şeridi eklendi.

## v30.45
- ŞL kupasının kulp içlerindeki beyaz temizlendi; dolapta ŞL ortada ve en yüksekte.

## v30.44
- ŞL, AL ve KL kupalarında kullanıcının verdiği görseller kullanılıyor (cups/ klasörü).

## v30.43
- Kupalar daha gerçekçi metal görünümüyle yeniden çizildi; dolap ŞL, AL, KL prestij sırasına göre diziliyor.

## v30.42
- Sezon Grafikleri yalnızca son 10 biten sezonu gösteriyor.
- ŞL, AL ve KL kupa çizimleri yeniden tasarlandı.

## v30.41
- Eleme ağacı paylaşım görseli elit tasarıma geçirildi; ağaçta kalan yeşil çizgi ve şeritler altın yapıldı.


## v30.40
- Elit saha tasarımı tüm 11 ekranlarına (Kariyer/Evren Efsaneleri dahil) ve paylaşım görsellerine uygulandı.


## v30.39
- Eleme ağacı ve Turnuvanın En İyi 11'i: gece laciverti + şampanya altını elit görünüm (yalnız style.css).


> Eski sürümlerin (`v17.0 – v29.4`) tam geçmişi [`arsiv/DEGISIKLIKLER-ARSIV.md`](arsiv/DEGISIKLIKLER-ARSIV.md) dosyasında arşivlenmiştir.

## v30.38 — Avrupa & Konferans Ligi Gol Seviyesi
- Neden: v30.36–37'deki ŞL kalibrasyonu (λ tabanı 1,68) hazır şablonlardaki Avrupa Ligi (AL) ve Konferans Ligi'ni (KL) gerçeğin çok üstüne çıkarıyordu: grup aşaması gol/maç AL 3,68 · KL 3,79; turnuva geneli 3,70 · 3,85. Gerçek turnuva geneli gol/maç: AL 2,95 (2024-25) · 2,71 (2025-26); KL 2,95 · 2,49.
- Kök neden: kaleci duvarı referansı sabit GEN 80; zayıf havuzlarda negatife döndüğü için rakibe ek gol yazıyor (havuz ortalaması ŞL +0,047 · AL −0,024 · KL −0,048), tempo ve atak–defans farkı da buna ekleniyor (toplam ≈ %14).
- Çözüm: `simScoreCore`'a opsiyonel 9. parametre `lamMul` (varsayılan 1) ve `SIM_CUP_LAM={uel:0.75,uecl:0.69}` eklendi. `simMatchScore` ve Monte Carlo (`mcFastScore`, `ctx.lamMul`) aynı çarpanı kullanır; `simCupLam(s)` kupayı `activeCupOf` ile bulur. **ŞL, özel turnuvalar ve lig modları etkilenmez (çarpan 1)**; dom, `SIM_LAMBDA_BASE`, golcü ağırlıkları, uzatma/penaltı, form aynı.
- `tests/sim.mjs`: 3 yeni kontrol (AL ≥%15 daha az gollü, KL < AL, şablon dışı çarpan 1). `tests/preset-kalibrasyon.mjs` eklendi: `node tests/preset-kalibrasyon.mjs <uel|uecl> [sezon]`.
- Önbellek `fc27-lig-v30-38`.

**Önce → sonra (AL/KL şablonları, Gerçekçi mod, 200–300 sezon):**

| Ölçüt | AL v30.37 | AL v30.38 | KL v30.37 | KL v30.38 | Gerçek (turnuva geneli) |
|---|---|---|---|---|---|
| Turnuva geneli gol/maç | 3,70 | 2,85 | 3,85 | 2,73 | AL 2,95 · 2,71 / KL 2,95 · 2,49 |
| Grup aşaması gol/maç | 3,68 | 2,83 | 3,79 | 2,68 | – |
| Grup beraberlik % | 20,3 | 23,9 | 20,6 | 25,1 | doğrulanmadı |
| Gol kralı ort. | 11,9 | 9,9 | 12,5 | 9,9 | AL 7 / KL 9 · 8 |
| Asist kralı ort. | 8,5 | 7,3 | 8,9 | 7,2 | – |
| Duble+ takım-maç % | 19,1 | 12,6 | 20,8 | 11,8 | – |
| Hat-trick / sezon | 6,5 | 3,5 | 7,7 | 3,0 | – |

## v30.37 — Beraberlik Kalibrasyonu
- Neden: v30.36'da beraberlik ~%19,8 idi (gerçek ŞL: %13,8 ve %18).
- `simScoreCore` içinde güç farkı katsayısı (`dom`) 0,42 → **0,55**. Yapı aynı; yalnız bir katsayı. Maç başı λ dalgalanması (`baseJ` 0,09 → 0,18/0,28) denendi, beraberliği etkilemediği (%19,9) için geri alındı; `dom` 0,70 gol kralı/hat-trick'i şişirdiği için reddedildi.
- Etki (300 sezon ŞL, Gerçekçi mod): beraberlik %19,8 → ~%18,7; 8. sıra puanı 15,7 → 15,9; 24. sıra 8,8 → 8,7; 36. sıra 1,9 → 1,7; gol/maç 3,37 → 3,38; gol kralı 13,3 → 13,4; asist kralı 9,1 → 9,0; duble %17,2 → %17,6; hat-trick 8,5 → 8,9.
- Not: `dom` tüm mod ve turnuvalarda geçerlidir; favorilerin galibiyet oranı biraz artar.
- Önbellek `fc27-lig-v30-37`.

## v30.36 — Gol Seviyesi Kalibrasyonu 2
**Neden:** v30.35 lig aşaması gol/maç ortalaması 2,96–2,98'de kalmıştı; gerçek ŞL lig aşaması 2024-25'te 3,27, 2025-26'da 3,47 (ort. ≈3,37). Daha fazla gol, golcü dağılımını (duble/hat-trick/gol kralı) şişireceği için golcü seçimi de birlikte kalibre edildi.
- `SIM_LAMBDA_BASE` 1,45 → **1,68**.
- `SIM_SCORER_OVR` 1,07 → **1,04** (yıldız yığılması biraz daha azaldı).
- `SIM_GW` mevki ağırlıkları: **ST 6,5 → 5,0 · CF 6,2 → 4,8** (diğer mevkiler aynı). Yalnız bunlar değişti; sıcak ayak sönümlemesi (`hotW`) olduğu gibi.
- λ sıkıştırması (`l>2.30 → ×0,35`, yalnız Gerçekçi mod) ve λ üst sınırı (3,4) **değiştirilmedi**: 200.000 maçlık karşılaştırmada sıkıştırmayı kaldırmak gol/maçı yalnız ~0,11 artırıyor (3,29 → 3,40) ve 5+ gollü takım-maç payını %3,9 → %4,8'e, 4+ farklı maç payını %9,4 → %11,3'e çıkarıyor. λ=1,68 ile hedef (≈3,37) zaten sıkıştırma açıkken tutuyor; gevşetmek ağır skorları gereksiz şişirirdi.
- Ev sahibi avantajı eklenmedi (tarafsız saha kararı), uzatma/penaltı, form ve `simScoreCore` yapısı aynı.
- `tests/sim.mjs`: "Gol seviyesi" kontrolü 2,8–3,15 → **3,2–3,55**; beraberlik kontrolü %17–25 aynı.
- `tests/ucl-kalibrasyon.mjs` eklendi (npm test'e dahil değil): `node tests/ucl-kalibrasyon.mjs [sezon]` ile 300 sezonluk yapay zekâ ŞL ölçümü.
- Önbellek `fc27-lig-v30-36`.

**Önce → sonra (300 sezon, Gerçekçi mod, 36 takım):**

| Ölçüt | v30.35 | v30.36 | Hedef / gerçek |
|---|---|---|---|
| Lig aşaması gol/maç | 2,97 | 3,37 | ~3,35 (3,27 / 3,47) |
| Beraberlik % | 21,0 | 19,8 | ~19–20 (13,8 / 18) |
| 0-0 % | 5,4 | 3,5 | — |
| 1-1 % | 9,5 | 8,8 | — |
| 2-0 / 0-2 % | 12,9 | 10,8 | — |
| 1. sıra puanı | 21,7 | 21,8 | — |
| 8. sıra puanı | 15,6 | 15,7 | 16 / 16 |
| 24. sıra puanı | 8,7 | 8,8 | 11 / 9 |
| Gol kralı (turnuva) ort. | 14,5 | 13,3 | ≤16 (13 / 15) |
| Asist kralı ort. | 8,3 | 9,1 | ~9 (9 / 8) |
| Duble+ takım-maç % | 15,6 | 17,2 | ≈17 |
| Hat-trick / sezon | 8,3 | 8,5 | ≤10 |

## v30.35 — Gol Seviyesi Kalibrasyonu
- Gol beklentisi tabanı (`SIM_LAMBDA_BASE`) 1,24 → 1,45. Şampiyonlar Ligi testinde (300 sezon, 36 takım) lig aşaması gol/maç 2,58 → ~2,98; beraberlik %24 → ~%21; 0-0 %7,9 → ~%5,2. Güncel ŞL ortalamasına (~2,9–3,0) göre ayarlıdır; 2025-26 sezonu 3,47 ile bu aralığın üstündeydi.
- 8. ve 24. sıra puan barajları (≈15,6 / 8,6) bu değişiklikten etkilenmez; 2025-26'daki 16 / 9 ile uyumlu kalır.
- Golcü seçiminde oyuncu GEN üssü (`SIM_SCORER_OVR`) 1,10 → 1,07: yıldız yığılması azaldı, gol kralı ortalaması ~15,4 → ~14,7.
- `tests/sim.mjs`: yeni gol/maç kalibrasyon testi.
- Önbellek `fc27-lig-v30-35`.

## v30.34 — Simülasyon Kalibrasyonu
- Sıcak ayak çarpanı kaldırıldı (1,45 → 1,0); 3. gole hafif sönümleme (0,90). Takım-maç başına duble ve üstü ~%15,7 → ~%12, hat-trick ~%1,9 → ~%1,2.
- Uzatma gol ihtimali tabanı 0,24 → 0,36: eşit takımlarda uzatmaların ~%54'ü penaltıya kalır (önceden %63). Uzatma ve penaltı formülleri `simEtGoalProbs` / `simPenRates` yardımcılarına taşındı.
- Form (`simTeamForm`): «son 3 maç» artık kronolojik (grup/lig haftası → eleme turu sırası). Önceden yapay zekâ maçları ve kullanıcıyla oynanan maçlar ayrı toplanıp sıra bozuluyordu. Kullanıcının eleme maçı ağaç + maç kaydında iki kez sayılıyordu, düzeltildi.
- `simMatchScore` ve Monte Carlo `mcFastScore` tek `simScoreCore` formülünü paylaşır; ihtimal tahmini ile gerçek simülasyon ayrışamaz.
- Ev sahibi avantajı bilerek yok (tarafsız saha tasarımı korunur).
- Yeni `tests/sim.mjs` (9 kalibrasyon testi) `npm test` zincirine eklendi.
- Önbellek `fc27-lig-v30-34`.

## v30.33 — Madalyalar ve Sade Evren
- Rozetlerdeki emojilerin yerine tek çizgi stilinde 24 SVG madalya.
- Evren: Özet ve 11 açık; Devler, Lanetli Finalistler, TOTS ve Gol Krallığı katlanmış gelir.
- Geçmiş sekmeleri yeniden tek satır, kaydırmalı.
- Önbellek `fc27-lig-v30-33`.

## v30.32 — Düzeltmeler ve Okunurluk
- Turnuva bitince Gruplar’daki düğme «Eleme Ağacını Gör» olur; maç girişi çağrısı kalkar.
- Yeni rozetler bildirimden ayrıldı: altta, kapatılana kadar kalan rozet kartı.
- Geçmiş’in 8 sekmesi dar ekranda iki satır (4 + 4).
- Ödüller: MVP’nin gol + asist katkısı yoksa maçın adamı sayısı gösterilir.
- Farklı galibiyet ve mağlubiyet manşetleri çeşitlendi.
- Grup tablosu başlığı ve küçük etiketler en az 11 px; ağaçta elenen takımların armaları daha belirgin.
- Kılavuz metinleri (10 takım beklemesi, 11 poster), README ve KILAVUZ güncellendi.
- Önbellek `fc27-lig-v30-32`.

## v30.31 — Premium Sürpriz Maçlar ve Rövanş Karnesi
- Sürpriz Maçlar: tek parça çizgili KPI şeridi; her sürpriz için sıra, G/M rozeti, rakip ve skor, sezon · tur satırı ve ihtimal çubuğu.
- Çift Maçlı Rövanş Karnesi: sonuca göre renk şeritli seri kartları, 1.M / 2.M skor rozetleri ve sağda toplam skor.
- Galibiyet oranı kartı: «%41» artık kesilmiyor; renk şeritli premium yüzey ve G/B/M dağılım çubuğu.
- Menajer kartı (Pusu Ustası vb.): etiket hapı, altın gradyanlı başlık, renkli G/B/M kutuları ve koz/açık hapları.
- Önbellek `fc27-lig-v30-31`.

## v30.30 — Harita Ayrıntısı, Rekor Takım Adı, Premium Evren Özeti
- Hücum–Savunma Haritası: bir sezon noktasına dokununca altta sezon adı, kupa (ŞL/AL/KL/Lig), o sezon aldığın takım ve maç başı gol ortalaması görünür.
- Sezon Rekorları: sezon adının yanında küçük harflerle parantez içinde o sezonun takımı yazar.
- Evren Özeti: kutular yerine ince çizgili şerit, kupa dolabı üstten renk çizgili tek parça, şampiyonluk dağılımı Sen/Yapay zekâ çubuğu.
- Önbellek `fc27-lig-v30-30`.

## v30.29 — Takım Seçimi Taşma Düzeltmesi
- Takım Seçimi: «Benim İçin Takım Seç» ve «Takımımı Kendim Seçeyim» kartları uzun açıklama yüzünden sağa taşıyordu; kartlar artık ekrana sığıyor, açıklama gerekirse alt satıra iniyor.
- Önbellek `fc27-lig-v30-29`.

## v30.28 — Kupaya Özel Takım Beklemesi
- «Benim İçin Takım Seç»: Şampiyonlar, Avrupa ve Konferans Ligi şablonlarında yalnızca aynı kupada oynadığın son 10 takım tekrar gelmez; bir takım, o kupada 10 sezon geçtikten sonra yeniden çıkabilir.
- Hazır şablon dışı formatlarda son 10 sezonun takımları hariç tutulur (eskiden 9).
- 2P Slot Çek bekleme sayısı da 10 oldu.
- Önbellek `fc27-lig-v30-28`.

## v30.27 — Kupa Kuraları
- KL ↔ AL: hemen önceki sezon diğer kupaysa takımları sona atılır; yalnızca yer kalırsa seçilir (yalnızca tek kişilik).
- ŞL: en güçlü 26 takım sabit (ülke başına en fazla 8), kalan 10 yer 77+ havuzundan rastgele (ülke sınırı 10).
- KL/AL torbaları GEN ± 0,75 sapmayla dizilir.
- Kurallar yalnızca değiştirilmemiş hazır şablonlarda çalışır. Önbellek `fc27-lig-v30-27`.

## v30.26 — Premium Sezon Ana Ekranı
- Soyunma Odası: ikonlu bilgi satırları (maçın havası, rakipte dikkat, formdaki adam, seri); düz liste yerine kart içi satırlar.
- Sezon Hedefi: altın ana hedef şeridi, durum hapı (Sürüyor/Başarıldı/Tutmadı) ve her alt hedef için ilerleme çubuğu.
- Takım kartı: grup etiketi hap olarak ayrı satırda; satır sonundaki yetim nokta kalktı.
- Lig Durumu ve Sezon Performansı: iç içe kutular tek parça şeride dönüştü; Şampiyonlar Ligi alt başlığı düzgün kırılıyor.
- Tüm sezon ana ekranı tek ritimde: 12 px kart aralığı, akordeonlar 8 px ile liste grubu gibi.
- Önbellek `fc27-lig-v30-26`. Testler: `tests/features.mjs` +6 kontrol.

## v30.25 — Düzeltmeler ve Karne
- Maç kartındaki ikinci düğme artık alta iniyor, taşma yok.
- Gol ve Asist grafiğine açıklama ve toplamlar eklendi; asist altın rengi.
- Kariyer notu ve karnesi yeni görünümde.

## v30.24 — Maç Hikâyesi
- Menajer Profili ve xG/xPts özeti yerine: menajer kartı, Sen ve Rakip, hedef, yolculuk, unutulmaz maçlar, şans mı oyun mu.
- Geçmiş › Maçlar tüm sezonları, İstatistik › Analiz geçerli sezonu kapsar.

## v30.23 — Son Kontrol Düzeltmeleri
- Seri Rekorları satırları dar ekranda sayfayı yana taşırmıyor.
- Yıldız kartlarında uzun adlar karta sığıyor; açılan ek kartlar boş görünmüyor.
- Isı haritası posteri 12 sezondan fazlasında son 12 sezonu okunur biçimde gösteriyor.

## v30.22 — Görünüm
- Hücum–Savunma Haritası: şampiyon noktası çerçevesiz altın; dokunulan sezon halka ve büyük etiketle belli olur.
- Gol Yükü: ilk üç için podyum, diğerleri için çubuklar ve Diğer oyuncular payı.
- Isı haritası: yeni hücre ve başlık tasarımı, açıklamalı renk ölçeği.

## v30.21 — Anlaşılırlık
- Rakip Gücü: nokta grafiği yerine dört güç grubu; Rakip Güç Katmanı ile tek kartta birleşti.
- Takım Gücü ve Sonuç: Beklenene Göre Performans ile birleşti, sezon başına tek satır.
- Yıldız Kartları: her kart tek sezona ait; Altın (10+), Gümüş (6–9), Bronz (3–5) sekmeleri.
- Rekor kartları aç/kapa oldu, varsayılan kapalı.

## v30.20 — Matris ve Isı Haritası Düzeltmeleri\n- xG matrisi sabit ölçeğe geçti (0–6, orta çizgi 1,5 xG); eski maçların noktaları artık oynamaz.\n- Matriste noktaya dokununca yalnız kart yenilenir, sayfa kaymaz.\n- Isı haritası tüm sezonları gösterir; ad sütunu sabittir.\n\n## v30.19 — Kupa Dolabı ve Hikâye Önizlemesi
- Geçmiş › Özet: Kupa Dolabı sayfanın en üstüne taşındı.
- Sezon Hikâyesi önizlemesinin yalnızca sol üst çeyreği görünüyordu; tuval ölçeği düzeltildi.

## v30.18 — Hız ve Karne Düzeltmeleri
- **Karne:** en az 6 maç gerekir; daha azında “Ön not” etiketi (hero ve kartta). Kupa sezonu kupa sezonlarıyla, lig sezonu lig sezonlarıyla kıyaslanır (yetmezse “karışık” denir). Hero ile kart artık aynı notu tekrarlamaz.
- **Geçmiş sekmeleri tembel hesaplanır:** Özet kartları yalnızca Özet’te, Kariyer Yıldızları yalnızca Rekorlar’da hesaplanır (Koleksiyon 146→7 ms, Sezonlar 116→1 ms, Rakipler 123→2 ms; 40 sezon × ~25 maç ölçümü).
- İsim normalleştirme (`nz`) ve oyuncu adı eşleştirme (`uvParts`) önbelleğe alındı: Özet 177→~50 ms, Rekorlar 96→~30 ms, Evren 319→~100–150 ms.
- **Rakip Gücü Dağılımı:** son 240 maç çizilir, noktalar hafifletildi (tek dinleyici, `data-cap`); 900 maçta 341→26 KB, Geçmiş › Maçlar 384→69 KB.
- Testler: `tests/features.mjs` 74 kontrol. Önbellek `fc27-lig-v30-18`.

## v30.17 — Koleksiyon, Kariyer Karnesi ve Renk Sözleşmesi
- **Geçmiş › Koleksiyon** sekmesi: Rozetler, Menajer Pasaportu, Arma Albümü ve Yıldız Kartları Özet’ten taşındı; Özet kısaldı.
- **Yeni istatistikler** (mevcut veriden, kayıt tutmaz): Kariyer Karnesi (Özet; A+…F notu), Hücum–Savunma Haritası (Rekorlar), Rakip Gücü Dağılımı (İstat › Analiz ve Geçmiş › Maçlar), Gol Yükü (İstat › Analiz ve Geçmiş › Özet).
- Tümü/Kupa/Lig filtresi filtrelediği kartın üst kenarına opak zeminle bağlandı (`hmod-grp`).
- İstat › Analiz ve Geçmiş › Maçlar’da veri bekleyen xG ve Menajer Kimliği kartları sayfa sonunda tek ince satıra indi.
- Her sekmenin tepesinde tek büyük sayı/not (`heroCard`).
- Renk sözleşmesi: yeşil galibiyet, kırmızı mağlubiyet, gri beraberlik (`--c-win/--c-loss/--c-draw`); altın yalnızca kupa ve ödül. Kupa/ödül dışı kartlar nötr tona alındı.
- Yeni test dosyası `tests/features.mjs`; `npm test` üç dosyayı da çalıştırır. Betik sırası değişmedi (yeni dosya yok), önbellek `fc27-lig-v30-17`.

## v30.16 — Aşama 5 + Düzeltmeler
- Sezon Hikâyesi tuvali iOS’ta sığacak şekilde sabitlendi. Premium Kupa Dolabı.
- Sezon Hedefi, derbi/ezeli rakip, final kartı, 4 yeni rozet.

## v30.15 — Koleksiyon (Aşama 4)
- Geçmiş › Özet’te Menajer Pasaportu, Arma Albümü ve Yıldız Kartları; Kupa Dolabı plaketinde final skoru.

## v30.14 — Maç Heyecanı (Aşama 3)
- Maç sonu kartı ve otomatik manşet; İstat › Analiz’de Manşetler ve Şampiyonluk Nabzı; ana ekranda Soyunma Odası.

## v30.13 — Arayüz Düzeltmeleri (Aşama 2)
- Yabancı kulüp adları büyük harfte noktalı İ almaz (`upN`).
- Bildirim üstte gösterilir.
- Aynı maça ait rekorlar tek kartta; maç rekoru kartlarında rakip rengi kaldırıldı.
- Maç günlüğüne kompakt görünüm.

## v30.12 — Görsel İstatistikler (Aşama 1)
- Menajer Lakabı (İstat › Analiz ve Geçmiş › Rekorlar), Kariyer Barkodu ve Skor Matrisi (Rekorlar). Yeni dosya `ui-viz.js`; önbellek `fc27-lig-v30-12`.

## v30.11 — Rekorlar, Rakip Dosyası, Isı Haritası, Sezon Hikâyesi
- **Rekorlar genişledi:** en ağır mağlubiyet, en çok yenilen gol; galibiyet / yenilmezlik / gol atma / gol yememe / mağlubiyet serileri (dönemiyle ve “sürüyor” etiketiyle); sezon rekorları (en çok gol, en sağlam savunma, galibiyet oranı, temiz kasa, averaj); rakip rekorları (Kurbanın, Kâbusun, en çok gol attığın/yediğin, en sık karşılaştığın).
- **Rakip Dosyası:** Rekor kartlarından ve Rakiplerim listesinden açılır. Kariyer / Bu Sezon anahtarı, G-B-M, gol ve puan/maç, bu sezon-kariyer karşılaştırması, son 5 maç, en büyük galibiyet ve en ağır mağlubiyet, sezon sezon döküm.
- **Karşılaşma Isı Haritası** (Rekorlar sekmesi): Ülke × Sezon, Rakip × Sezon, Sezon × Aşama görünümleri; Puan/Maç veya Gol Farkı ölçüsü; 1080px PNG poster.
- **Sezon Hikâyesi:** Karne görselindeki düğmeden açılır. Kapak, rakamlar, şampiyon, gol kralı/MVP, sürpriz takım, en büyük galibiyet ve kapanış slaytları; uygulama içinde oynatma, video kaydı (tarayıcı destekliyorsa) ve PNG slaytlar.
- **Takım renkleri:** `teamCols()` kulüp renk tablosundan koyu temada okunur bir renk çifti üretir; rekor kutularında, Rakiplerim satırlarında, Rakip Dosyası ışığında ve poster arka planında kullanılır.
- Kod: `surpriseList()` kart mantığından ayrıldı; yeni dosyalar `ui-heat.js`, `ui-story.js`. Önbellek sürümü `fc27-lig-v30-11`.

## v30.10 — Modüler Yapı & Veri Bütünlüğü Düzeltmeleri
- **`app.js` modüllere bölündü:** `core.js`, `draw.js`, `store.js`, `backup.js`, `ui-setup.js`, `ui-home.js`, `ui-squad.js`, `ui-fx.js`, `ui-records.js`, `main.js`. Tüm betikler tek global kapsamı paylaşır; `index.html` ve `sw.js` yükleme/önbellek listeleri güncellendi.
- **Benzersiz yeni sezon kimliği (`freshStore`):** Temiz kurulum artık her cihazda `id=1` ile başlamaz; farklı cihazlardaki ilk sezonların birleştirmede çakışması önlenir.
- **Silinen sezon anahtarları (`delK`, `sKey`):** Eski `id<1e9` kimlikli sezonlar `id|tarih|ad` anahtarıyla izlenir; silinmiş sezonlar içe aktarmada geri gelmez.
- **Sıkılaştırılmış doğrulama:** Sezon/maç kimlikleri güvenli tamsayıya zorlanır, kural sayıları (`cap`, `gcap`, `gmin`…) ve `sn` kayıtları temizlenir.
- **Test:** `tests/smoke.mjs` yeni modül yapısına uyarlandı, `posSrc` tanımsızlığı ve eski radar ölçü kontrolü düzeltildi; yükleme sırası, önbellek listesi ve global kapsam çakışma denetimleri eklendi.

## v30.6 — Kod Sağlığı, Kural Sadeleştirme & Sürüm Notu Arşivi
- **Sürüm Notu Arşivi (`DEGISIKLIKLER.md`, `arsiv/DEGISIKLIKLER-ARSIV.md`):** `v17.0 – v29.4` arasındaki 182 eski sürüm kaydı `arsiv/DEGISIKLIKLER-ARSIV.md` dosyasına taşınarak ana değişiklik günlüğü yalnızca `v30.x` ailesini içerecek şekilde sadeleştirildi.
- **`.stabs` Stil Konsolidasyonu (`style.css`):** Dosya genelinde tekrarlı `.stabs`, `.stabs .chip` ve `!important` tema/palet/kupa kuralları CSS özel değişkenleri (`--st-on-bg`, `--st-on-fg`, `--st-on-bd`, `--st-on-sh`) kullanan tek merkezi sistem altında birleştirildi.
- **Güvenli Hata Yakalama ve Günlükleme (`app.js` `safeCall` & `elog`):** 33 adet boş `catch(e){}` bloğu temizlendi; tarayıcı API uyumsuzlukları `safeCall()` yardımcısına alındı, veri/yedek/paylaşım/raporlama hataları ise `elog()` hata günlüğüne bağlandı.

## v30.5 — Evren Kupa Dolabı (`ŞL · AL · KL · Lig`) & Kulüp Prestij Ağırlığı
- **Evren Özeti İnteraktif Kupa Dolabı (`analytics.js`, `style.css`):** Evren sekmesinin üst filtresi ve **Evren Özeti** kartı `ŞL`, `AL`, `KL` ve `Lig` kırılımıyla yenilendi. Kupa Dolabı ızgarası her turnuvadaki toplam şampiyonluğu ve **Sen / YZ** dağılımını ayrı ayrı gösterir; herhangi bir turnuva kutusuna dokunulduğunda tüm Evren sekmesi o kupaya filtrelenir.
- **Evrenin Devleri Kupa Ağırlığı ve Turnuva Rozetleri (`analytics.js`, `app.js`, `style.css`):** Kulüp sıralamasında Şampiyonlar Ligi ile Konferans Ligi kupalarının eşit sayılması giderilerek kupa ağırlığı sistemi (**ŞL 4p · Lig 3p · AL 2,5p · KL 1,5p**) eklendi; kart içindeki anahtarla **Kupa Ağırlığı (Prestij)** ve **Toplam Kupa** sıralamaları arasında geçiş yapılabilir. Her kulüp satırında kazandığı kupalar (`ŞL`, `AL`, `KL`, `Lig`) renk kodlu rozetlerle ve senin kazandırdığın kupalar `★` işaretiyle listelenir.

## v30.4 — Yüzde Toplamı Tutarlılığı & Orta Saha `CM/CDM` Dengesi
- **Tam %100 Paylaştırma ve Türkçe Ek Düzeltmesi (`analytics.js`, `posters.js`):** Evren özetindeki şampiyonluk dağılımında (`%13’ü` / `%87’si` gibi) ayrı yuvarlamadan doğan `%101` toplam hatası ve sayıya göre yanlış ek (`%13’i`) sorunu `roundPctParts` (en büyük kalan yöntemi) ve `trPctSuf` ile giderildi; mevki gol dağılımı ile PNG posterlerdeki `G/B/M` yüzdeleri de her zaman tam `%100` toplam verecek şekilde hizalandı.
- **Orta Saha `CM / CDM` Dengesi (`app.js`, `analytics.js`):** `TOTS_FMTS` diziliş şablonlarında `4-3-3` ve `5-3-2` orta sahası `[["CDM","CM"],["CM","CAM"],["CDM","CM"]]`, `4-4-2`, `3-4-3` ve `5-4-1` merkez ikilisi ise `[["CDM","CM"],["CM","CAM"]]` olarak güncellendi. Böylece Evren Efsaneleri 11’i, Kariyer Efsaneleri 11’i ve Sezon TOTS kadrolarında orta sahanın tamamen `CAM` oyuncularıyla dolması önlenerek gerçekçi `CM / CDM` dengesi sağlandı.

## v30.3 — Efsaneler 11’i Kartları İçin Turnuva Filtresi (`Tümü · ŞL · AL`)
- **Kart İçi Turnuva Seçici (`analytics.js`, `app.js`, `style.css`):** Hem **Evren Efsaneleri 11’i** hem de **Kariyer Efsaneleri 11’i** kartlarının üst bölümüne yalnızca ilgili 11’i filtreleyen turnuva sekmesi (`Tümü`, `ŞL` Şampiyonlar Ligi, `AL` Avrupa Ligi — kayıtlı sezon varsa `KL` Konferans Ligi ve `Lig`) eklendi.
- **Turnuva Bazlı İstatistik, Profil ve PNG Poster Uyumu (`analytics.js`, `posters.js`):** Seçilen turnuvaya göre oyuncu gol/asist/MOTM/TOTS verileri izole edilerek 11 kadrosu oluşturulur; karttaki bir oyuncuya dokunulduğunda açılan **Evren Profili** ve **Posteri Paylaş (PNG)** çıktıları da seçili turnuva etiketiyle üretilir.

## v30.2 — Adaş Oyuncu Ayrımı (`R. Veiga` vb.) & İstatistik Rozeti Sol/Sağ Kırpılma Düzeltmesi (`40G` → `0G`)
- **Adaş Oyuncuların Birbirine Karışması Giderildi (`analytics.js`, `app.js`, `posters.js`):** Veritabanında aynı kısa adı paylaşan farklı futbolcular (`R. Veiga CB · Villarreal` ile `R. Veiga CAM · Club América`, `J. Bellingham`, `L. Martínez`, `A. García`, `D. Costa` vb.) artık `nz(name)` yerine kulüp bazlı benzersiz oyuncu kimliği (`uid = "${nz(name)}@${ti}"`) ile ayrıştırılır; iki farklı `R. Veiga`nın gol/asist ve mevki verileri birleştirilmez.
- **İstatistik Etiketinde Sol/Sağ Kırpılma (`40G` → `0G`) Düzeltildi (`style.css`, `analytics.js`, `posters.js`):** `.tots-st` üzerindeki `display: inline-flex; justify-content: center; overflow: hidden;` kuralının `40G · 20A · 2×TOTS` gibi geniş rozetlerin sol ve sağ ucundaki karakterleri (`4` ve `S`) keserek `0G · 20A · 2×TOT` göstermesi giderildi; uzun rozetler kompakt nokta ayırıcı (`40G·20A·2×TOTS`) ve tam görünür blok yerleşimiyle eksiksiz gösterilir.

## v30.1 — Evren Efsaneleri 11’i Eşit Havuz, 0 Gol Sıralama Düzeltmesi & Birleşik Evren Profili
- **“Benim Oyuncularım” Ayrımı Kaldırıldı (`analytics.js`, `posters.js`):** Her sezon farklı kulüp yönetildiği için *Evren Efsaneleri 11’i* sahasında ve `1080×1460` PNG posterinde kullanıcı/YZ oyuncu ayrımı (`★` rozeti ve altın kenarlık) kaldırıldı; tüm oyuncular eşit evren havuzunda değerlendirilir.
- **0 Gollü Hücum/Orta Saha Oyuncularının İlk 11’e Girme Hatası Giderildi (`analytics.js`):** Katkısı olmayan (`0G · 0A · 0★`) forvet ve orta saha ilk 11 yedeklerinin puan/OVR bonusuyla golcü oyuncuların önüne geçmesi engellendi; ayrıca kısa/tam isim varyasyonları (`"Ronaldo"` / `"Cristiano Ronaldo"` → `"C. Ronaldo"`) `canonUniversePlayer` ile tek kayıtta birleştirildi.
- **Çok Sezonlu Evren Oyuncu Profili (`analytics.js`, `app.js`):** *Evren Efsaneleri 11’i* üzerindeki herhangi bir oyuncuya dokunulduğunda artık tek sezonluk veya yalnızca kullanıcı sezonlarını gösteren pencere yerine, oyuncunun tüm sezon ve kulüplerdeki toplam evren kariyerini gösteren `uvPlayerDlg` açılır.

## v30.0 — Evren Efsaneleri 11’i Tam Kapsam, Paylaş Butonu & Yerleşim Cilası
- **Paylaş Butonu Görsel Düzeltmesi (`analytics.js`):** `universeLegendsCard` içindeki paylaş düğmesi diğer tüm poster kartlarıyla birebir aynı birincil yayın stiline (`btn p pset-pri leg-btn` + `<span>`) kavuşturuldu; dev siyah kupa ikonu hatası tamamen giderildi ve oyuncu profiline dokunma ipucu eklendi.
- **4’lü ve 5’li Satırlarda İstatistik Etiketi Çakışma Koruması (`analytics.js`, `posters.js`, `style.css`):** `4-4-2`, `4-2-3-1`, `3-5-2` ve `5-4-1` gibi çok oyunculu satırlarda uzun çok-sezonluk rozetlerin (`28G · 26A · 3×TOTS`) yan sütunlara taşması ve kesilmesi engellendi; hem canlı sahada hem `1080×1460` PNG posterinde (`drawPill` + `evrenEfsanelerCv`) otomatik genişlik uyumu sağlandı.
- **Tüm Sezonlar ve Tüm İstatistikler İçin Tam Kapsam (`analytics.js`):** Bitmiş tüm sezonlara ek olarak aktif (henüz sonlandırılmamış) sezonlardaki oynanmış maçlar da `universeLegendsXi` havuzuna dahil edildi; kullanıcının maç kayıtları (`s.mt`) ile `s.pl` özetleri `Math.max` ile çapraz doğrulandı ve tüm mevkilerde (`K/D/M/F`) eksiksiz ilk 11 kurulumu garanti altına alındı.

## Bilinen sınırlar
- Gerçek telefonda ve tarayıcıda denenmedi; testler Node içinde sahte DOM ile çalışır.
