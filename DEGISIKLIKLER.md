# FC 27 Grup Ligi — Değişiklik Günlüğü (v30.x)

> Eski sürümlerin (`v17.0 – v29.4`) tam geçmişi [`arsiv/DEGISIKLIKLER-ARSIV.md`](arsiv/DEGISIKLIKLER-ARSIV.md) dosyasında arşivlenmiştir.

## v30.32 — Hafta Gecesi
- Yeni `ui-night.js` (tek global `weekNight`): «N. Hafta Maçlarını Simüle Et» düğmesinden sonra tam ekran canlı gösteri açılır. Simülasyon mantığı (`simNextWeek`, `simUndoWeek`, `sim.gm`, `mcSaveSnap`) değişmedi; durum katman açılmadan önce hesaplanır ve kaydedilir.
- Haftanın simüle edilen tüm maçları aynı anda 0-0 başlar; goller 12–16 sn'ye (en sık 250 ms aralıkla), hafta numarasından türetilen tohumla deterministik sırada yayılır. Dakika gösterilmez, ses yoktur.
- Canlı tablo: her golde geçici puanlar (öndeki 3, beraberlik 1, geride 0) yeniden hesaplanır; satırlar yalnız `transform` ile kayar. Final düdüğünde `calcGroupTable` sonucuna birebir oturur; uyuşmazlıkta gerçek tabloya zorlanır ve `elog`'a yazılır.
- Çizgiler: ŞL'de 1–8 doğrudan Son 16, 9–24 Play-Off, 25+ elenir; klasik gruplarda `cfg.q`; Puan Ligi'nde çizgi yok. Kullanıcı satırı vurgulanır, altında canlı «Şu an 8.’sin · 9. sıradaki X ile 1 puan fark» satırı; çizgiye ±1 sıra yakınken kritik ton.
- Bitiş özeti «11. → 7. ▲4» ve durum değişimi; son haftada lig aşaması sonucu ile kurulan Play-Off / eleme durumu. Çok gruplu formatlarda yalnız kullanıcının grubu oynar, diğerleri «+N maç» olarak özetlenir.
- «Atla» her zaman görünür, ekrana dokunmak da atlatır; Esc, sekme gizlenmesi ve kapatma zamanlayıcıları temizler. `prefers-reduced-motion` veya Hareket «Kapalı» ise doğrudan özet gösterilir.
- Ayarlar › «Hafta Gecesi animasyonu» Açık/Kapalı (varsayılan açık; Kapalı = eski anlık davranış). Ayar sıfırlama ve yedek yüklemede korunur.
- `grpCmp(s)` sim.js'e çıkarıldı: `calcGroupTable` ve Hafta Gecesi aynı beraberlik bozma sırasını kullanır.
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
