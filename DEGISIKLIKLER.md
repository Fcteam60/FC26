# FC 27 Grup Ligi — Değişiklik Günlüğü (v30.x)

## v32.47
- Hafta Hafta Sıra Yarışı kartı kapalı gelir; dokununca açılır.

## v32.46
- Fikstür bölümündeki görsel farklar giderildi (zorluk kartı, sıra kartı, hafta sekmeleri ve başlığı, skor etiketi).

## v32.45
- Fikstür zorluğu göstergeli iki sütunlu karta, sıra yarışı her zaman görünen trend kartına dönüştü.

## v32.44
- Fikstür yeniden düzenlendi: takım renkli kart kenarları, büyük arma ve skor, MS etiketi, toplu golcü/asist görünümü, altın maçın adamı şeridi, seçili haftada “Oynandı”.

## v32.43
- Ana ekranda ve puan tablosunda, baraj takımıyla puanlar eşitken “1 puan” yerine averaj (veya atılan gol) farkı yazar.
- Kalan rakip düğmeleri ile altındaki durum kutusu arasına boşluk eklendi; lig aşamasında başlık “Kalan rakipler” oldu.

## v32.42
- ŞL’yi ilk 8’de bitirince ya da kazanınca Döngü ekranı artık hata vermiyor (ŞL’nin üstünde kupa adı aranıyordu).

## v32.41
- Maç girişi yeni skor kartıyla açılır: takım renkleri ve armalar, büyük skor, skorun altında − / +, kartın içinde Kapat, Afiş ve “değiştir”. Son maç form noktaları Maç Analizi içine taşındı.

## v32.40
- Geçmiş › Sezonlar kartları kapalı gelir (arma, ad, sonuç); dokununca ayrıntılar ve düğmeler açılır.

## v32.39
- Rekorlar üç gruba ayrıldı: Rekorlar, Oyuncular, Analiz. Koleksiyon üç gruba ayrıldı: Albüm, Ülkeler, Rozetler.
- Rozet bildirimindeki “Rozetleri Gör” doğrudan Rozetler grubunu açar.

## v32.38
- Döngü sekmesi üç gruba ayrıldı: Durum, Sıralamalar, Arşiv. Yeni Döngü Postası noktası Arşiv düğmesinde de görünür.

## v32.37
- Sezon Hedefi kapalıyken tek satır (“Ana hedef · n/3 hedef tamam”); dokununca hedef ve ilerleme açılır.

## v32.36
- Ana ekranda lig/grup durumu, sıradaki maç kartı ve Maç Dosyası’nın hemen altına alındı; takım kartı ve tempo onun altında.

## v32.35
- Turnuva MVP’si ve diğer lider kartlarında isim arkasındaki koyu kutu kaldırıldı (Döngü kartı `.ln-card` oldu; `.ln` adı çakışıyordu).
- Tamamlanan aşamalı bakım günlüğü `BAKIM.md` silindi.

## v32.34
- Kullanım kılavuzuna Avrupa Döngüsü ve Döngü Postası bölümü eklendi.
- Test artık her kulübün arma dosyasının diskte olduğunu denetliyor.

## v32.33
- ŞL kura görselinde fikstür ve torbalar aynı gücü yazar.
- Eleme ağacında final skoru şampiyonun gözünden yazılır.
- Görsel üretim hatası hata kaydına düşer; sezon değişince ikinci üretim başlamaz.

## v32.32
- Gazetede “Senin gol/asist kralın” farklı kulüplerdeki aynı adlı oyuncuları birleştirmez.
- Sezon Hedefi o sezonun güçleriyle hesaplanır.
- Yedekteki bozuk döngü alanları reddedilir; sezon toplamları sayıya çevrilir.

## v32.31
- Döngü Postası “Ülke yarışı”nda ülke adı düzgün yazılır.
- Eleme ağacı ve kariyer görseli yalnız veri değişince çizilir; sezon ya da Kupa/Lig değişince eski görsel görünmez.
- Kariyer görseli çizilemezse sayılar yine görünür.

## v32.30
- Sezon hikâyesinde turnuva gol kralı kayıtlı değilse başlık “Takımın Golcüsü” olur.
- Video kaydı kesilirse “Video hazır” denmez; pencere kapanınca kayıt durur.
- “En İyi Sezon” sırası: şampiyonluk, sonra kupa turu, sonra lig sırası.
- Penaltıyla biten beraberlik rakip dosyasında en büyük galibiyet/mağlubiyet sayılmaz.

## v32.29
- Yedekten gelen istatistik, maç sırası ve oyuncu gol/asist alanları sayıya çevrilir (HTML taşıyamaz).
- “Transfer / Başka” ile seçilen oyuncu kadroya yalnız maç kaydedilince eklenir; transfer kutusunun kulübü yeni maçta sıfırlanır.
- Biten sezonda oyuncu penceresi o sezonun kadrosunu gösterir; kariyer golü hatırlatması aynı adlıları kulübe göre ayırır.

## v32.28
- İlk 11: kadroda artık olmayan oyuncunun yerine uygun oyuncu geliyor; sonradan eklenen oyuncunun adı kartta görünüyor.
- Takım seçimi: küçük havuzda “son 10” notu yalnız gerçekten hariç tutulanları yazıyor, kural gevşediyse söylüyor.

## v32.27
- Düello: bozuk rakip verisi artık ekranı çökertmiyor. Odadan ayrılma ya da oda değiştirmede özet silinemezse söyleniyor ve silinen özet geri yazılmıyor.
- Takılan sunucu yanıtı “Eşitle” düğmesini kilitlemiyor; gönderilemeyen veri “Eşit” görünmüyor; depo yazılamazsa kimlik değişmiyor.

## v32.26
- Aynı adlı oyuncularda profil düğmesi artık dokunulan oyuncuyu açıyor. AL/KL sıra yarışı grafiği puan tablosuyla aynı eşitlik kuralını kullanıyor.
- Yedekten gelen ödül alanları temizleniyor. “Kariyer Kıyas” yalnız daha eski sezonları geçmiş sayıyor.

## v32.25
- Profil: “Maç” yerine “Katkı verdiği maç”, “G+A / Maç” kaldırıldı; farklı kulüplerdeki aynı adlı oyuncular ayrıldı.
- Yarı final bonusu artık veriliyor. Kullanılmayan istatistik kartı kodu silindi.

## v32.24
- Güç kartı, data.js’te olmayan takım numarası yüzünden artık çökmüyor.
- Maç istatistikleri yalnız açık olan alt sekmenin kartlarını hesaplıyor.

## v32.23
- Eleme maçı kayıtlıyken hafta geri alma ve eleme ağacını sıfırlayan grup maçı silme/düzeltme engellenir.
- Ülke koruması metni gerçeğe uyduruldu (kura aynı); AL/KL eşitlik notuna deplasman golü ve rakip puanı eklendi.

## v32.22
- Birleştirme: sezonu yalnız açmak artık onu “en yeni” yapmaz. Geri tuşu açık pencereyi kapatır.
- Maç silme onay ister; simülasyona çift dokunma tek sayılır; okuma hatası uyarısı ekranda kalır.

## v32.21
- Sıfırlama kopyasının ikinci yuvası: tekrar sıfırlayınca bir önceki dolu kayıt da Kurtarma’da kalır (yeni anahtar: fc26lig4_sifirlanan_onceki).

## v32.20
- Açılış bakımı: yarıda kalan güncelleme çevrimdışı açılışı bozmaz; dosya yüklenemezse "Yenile" düğmesi çıkar.
- Kurulamayan güncelleme "Güncelsin" demez; logolar arka planda indirilir ve yeni sürümde tazelenir.

## v32.19
- Yedekten gelen eleme skorları ve etiketleri temizlenir (HTML taşıyamaz).

## v32.18
- Yedek bakımı: boş kayıt dolu güvenlik kopyasını ezmez; adı değişen sezon çoğalmaz; geri getirilen sezon eski yedekle tekrar silinmez (yeni alan: `rt`); id'siz maçlar korunur.
- Yedekteki sayı olmayan penaltı skoru silinir; çöp dolunca önce boş sezonlar atılır.

## v32.17
- Veri kaydı bakımı: kurtarma kopyaları yer açılırken kaybolmaz (kopya alınamazsa birleştirme onay ister), boş sezon/maç açılışı takmaz, ikinci "okunamayan kayıt" yuvası (fc26lig4_bozuk_onceki).
- IndexedDB yazma hatası günlüğe düşer; eskiyen sekmenin bekleyen yazması iptal edilir.

## v32.16
- Karşılaşma Isı Haritası yerine Güç Sıralaması: satırlar en iyiden en zora, dokununca sezon dökümü açılır. Poster aynı görünümde, bütün satırlar açık çizilir.

## v32.15
- Köşe yazıları: her yazarda 8 yazı, takım paragrafında 3 çeşit.

## v32.14
- Döngü Postası köşe yazıları baştan yazıldı: rastgele cümle birleştirme kaldırıldı, her yazara iki bütün yazı; final skoru yazılara giriyor.

## v32.13
- Döngü Postası köşeleri: Necati Çaycı, Erman Derman, Emre Azcan, Fatih Ertim. Cümle havuzu genişletildi.

## v32.12
- Döngü Postası beş sayfaya ayrıldı: Manşet, Senin sezonun, Avrupa, İstatistik, Arşiv ve köşe. Hayali yazarlardan dört köşe yazısı eklendi.

## v32.11
- Düello: şaka amaçlı "Zehirli Ok Gücü" göstergesi (0-100, rastgele, her eşitlemede değişir). Hesaplara ve posterlere girmez.

## v32.10
- Katsayı Grafiği: hazır kulüp düğmeleri ve otomatik seçim kaldırıldı; yalnızca senin seçtiğin kulüpler görünür. Listedeki ✕ ile kulüp grafikten çıkar.

## v32.09
- Katsayı Grafiği: "+ Takım ara" ile tüm döngü kulüpleri (kulüp veya ülke adıyla) seçilebilir; kulüp armaları ve toplam puan eklendi, görünüm yenilendi. Puanı olmayan kulüp sıfır çizgisiyle görünür.

## v32.08
- Geçmiş › Özet: Genel / Oyuncular / Sonuçlar seçici not kartının hemen altına alındı ve bilgili kartlara dönüştü. Sekme değişince üstteki içerik artık kaybolmuyor, ekran kaymıyor.

## v32.07
- Döngü sekmesi: üstte durum kartı; yeni "Güncel Kademeler", "Katsayı Grafiği" ve "Şeref Listesi" kartları. Puan tablosunun altına kısa yükselme/düşme notu.
- Döngü Geçmişi: döngü görseli yalnız üç turnuva bitince, kartın en altında görünür.
- 11 posterleri ve ekrandaki 11: üst üste binen yazı ve kartlar düzeltildi (kartlar biraz küçüldü, saha biraz uzadı).
- İstatistik: "Kale Karnesi", "Maç Dosyası" ve "Rekora Yaklaşıyorsun".
- Görünüm: Geçmiş › Özet ve Maçlar üçer gruba ayrıldı; Isı Haritası ve Kariyer Özeti yazıları büyüdü; İstat. ve Ayarlar kartlarına koyu temada altın-zümrüt çerçeve; Kariyer notu rozetindeki kesik yazı kaldırıldı.
- Testler yeni sınıf adına ve gruplara göre güncellendi.

## v32.02
- Yeniden yükleme sürümü: sürüm numarası yükseltildi, telefonlardaki önbellek yenilenir. Uygulama davranışı değişmedi.

## v32.00
- 36 takımlı kupaların eleme ağacı (ekran ve paylaşım) soldan sağa yeni düzene geçti: sağda oynanan turnuvanın kupası, şampiyon ve kupaya giden yol.

## v31.99
- 36 takımlı kupaların eleme ağacı yeni tasarıma geçti (ekran ve paylaşım): kupa ortada, final altında. Uzatma ve penaltı eşleşmelerinde 1. ve 2. maç skorları da yazılır. Uzun takım adları kısaltılmak yerine küçülür.

## v31.95
- Kura sıfırlama gerçek bir düğme oldu; fikstür kartının altın çerçevesi düzeltildi; torba kartları aynı dile geçti.

## v31.94
- Kura ekranı: fikstür premium tabloya geçti (arma, rakip özeti, metal güç plakaları); torba kartları aynı çerçeveyi kullanıyor.

## v31.93
- Maç sonucu girildikten sonra puan durumu görsel tabloya dönmüyor; premium tablo aynen kalıyor.

## v31.92
- Lig puan tablosunun köşesindeki yıldız kutusu yerine defne çelenkli gravür arma geldi.

## v31.91
- Puan tablosu koyu temada premium görünüme geçti: altın-zümrüt çerçeve, tek panel, kabartmalı sıra rozetleri ve Son 16 hattı.

## v31.90
- Yıldız Kartları üçlü dizilimde premium tasarıma geçti: ilk üç siyah-altın, gümüş ve bronz kendi metal renginde, döküm altın çerçeveli plakada.

## v31.89
- Yıldız Kartları ikili dizildi; yazılar büyüdü, puan dökümü ve sezon kartın altına alındı.

## v31.88
- Döngü sekmesi ve sezon Taktiksel DNA kartı, paylaşım görseliyle aynı çizimi kullanıyor.

## v31.87
- Sezon karnesi, Taktiksel DNA ve Yıldız Kartları yeni tasarımda.
- İntikam Listesi “Lig Aşaması” yazıyor; kariyer görseli “biten sezon” diyor.

## v31.86
- Kariyer özeti (ekran ve paylaşım) ile Döngü görseli yeni tasarımda; maç günü afişine tur şansı kutuları ve tarih geri geldi.

## v31.85
- Maç günü afişi ve ısı haritası yeni tasarımda (ısı haritasında ekran ve paylaşım aynı çizim).

## v31.84
- 36 takımlı Avrupa kupalarında puan durumu ve eleme ağacı yeni tasarımda; ekran ve paylaşım görseli aynı çizim.

## v31.83
- Düzeltme: Kariyer ve Evren Efsaneleri 11’i, oyuncuyu kadro mevkisine göre değil, 11 kayıtlarında en çok oynadığı mevkiye göre diziyor.

## v31.82
- Düzeltme: «Maçını Gir» düğmesine basınca maç girişi penceresi açılıyor.

## v31.81
- Kod değişikliği yok; 31.80’de telefonda eski kalan çekiliş dosyalarının yeniden indirilmesi için sürüm yükseltildi.

## v31.80
- Rastgele takım çekilişi sinematik tasarımda (tek oyunculu ve 2P): 3B makara, arma uçuşu, takım renkli kart, sesler.
- «Atla», «Tekrar çek» ve Ayarlar’da «Hızlı Çekiliş».

## v31.79
- Canlı Olasılıklar kapalı gelir.

## v31.78
- Düzeltme: Canlı Olasılıklar’da değişim yazısı olmayan sütunun çizgisi diğerleriyle aynı hizada.

## v31.77
- Turnuva Simülasyon Merkezi ve Canlı Olasılıklar yeni tasarımda: koyu-altın kart, sıradaki hafta başlığı, hafta ilerleme çizgisi, büyük yüzdeler.
- Canlı Olasılıklar başlığına dokununca katlanır; kapalıyken yüzdeler tek satırda görünür ve tercih hatırlanır.

## v31.76
- Düzeltme: İlk 11 ve diğer pencereler açıkken kenarlara dokunup kaydırınca arkadaki sayfa hareket etmiyor.

## v31.75
- Sıradaki maç kartı ve İlk 11 kartı gönderilen tasarıma göre: «İLK 11» başlığı, sarı «Kadro Düzenle», ortalamanın yanında ince ayraç, seri bilgisi biraz aşağıda, düğmelerin altında daha az boşluk.

## v31.74
- İlk 11 kartı ince tasarımda: mini diziliş, hat güçleri, altın ortalama ve «Kadroyu düzenle».
- Sıradaki maç kartında takım adları, VS ve güç değerleri sarı.

## v31.73
- Sezon ekranındaki sıradaki maç kartı yeni tasarımda: takım renkli çapraz zemin, iki armanın filigranı, büyük VS, seri bilgisi, güç sütunları, «Maç Merkezi» ve «Afiş» düğmeleri.

## v31.72
- «Takımı İncele · Kadro» penceresindeki saha, İlk 11 ile aynı «Gece Maçı» tasarımında. Kendi takımında kayıtlı İlk 11’in (yoksa en güçlü 11) görünür; Tam Kadro listesindeki işaretler de aynı 11’i gösterir.
- İlk 11 ekranında diziliş seçici tek satır, yana kaydırmalı.
- Kaldırıldı: «Oyun Ayarları» (zorluk, yarı süresi, kontrol) ve buna bağlı süzme/kıyas kartları. Eski kayıtlardaki veriler silinmez.

## v31.71
- Maç sonucu paylaşım görseli yeni tasarımda: takım renkli skor bölümü, goller ve asistler, maçın adamı kartı, istatistikler.
- Kaldırıldı: karttaki «Son 5 maç formu» şeridi ve bitiricilik (Gol − xG) yorumu.

## v31.70
- Turnuva, Kariyer ve Evren 11’i paylaşım görselleri ekrandaki etiketler ve TOTS rozetiyle aynı.

## v31.69
- 11 sahalarında etiket hep gol ve asisti gösterir; ikisi de yoksa MOTM ya da temiz kale.
- Evren Efsaneleri 11’inde TOTS seçilme sayısı kartın köşesindeki rozette.

## v31.68
- 11 sahalarında çim dokusu ve üstteki ışık yumuşatıldı.
- 4-4-2’de orta saha yukarı alındı.
- Düzeltme: MVP etiketi sahanın dışına taşmıyor; Ajax arması kartta seçiliyor.

## v31.67
- 11 sahaları gündüz aydınlığında: daha canlı çim, biçim şeritleri ve çim yaprağı dokusu (ekran ve paylaşım görselleri).
- Düzeltme: saha dokusu ekranda sahanın altında kalıp görünmüyordu.

## v31.66
- İlk 11 ve en iyi 11’ler «Gece Maçı» tasarımında: gece sahası, daha büyük kartlar, büyük armalar ve isimler.
- Paylaşım görselleri aynı tasarımda; İlk 11 ekranına «Paylaş» düğmesi eklendi.

## v31.65
- Turnuvanın En İyi 11’i, Kariyer Efsaneleri 11’i ve Evren Efsaneleri 11’i paylaşım görselleri ekrandaki yeni çim ve kart tasarımıyla çiziliyor.

## v31.64
- Turnuva, Kariyer ve Evren 11’leri İlk 11 ile aynı çim ve kart tasarımında; kartlar üst üste binmiyor, MVP koyu altın kartla ayrılıyor.

## v31.63
- Turnuva, Kariyer ve Evren 11’leri İlk 11 ile aynı diziliş tanımını kullanır (4-3-1-2 dahil); oyuncular sahada mevkisinin derinliğinde durur (DOS geride, MO ortada, OOS önde).
- İlk 11’e ve en iyi 11’lere 4-1-4-1, 3-4-3, 3-4-1-2, 5-3-2, 5-4-1 eklendi.
- Düzeltme: Kariyer Efsaneleri’nde temiz kasa sayısı oynanan maç sayısını aşmıyor.

## v31.62
- Düzeltme: Kariyer Yıldızları’nda maç sayısı, İlk 11 kaydındaki gol, asist ve maçın adamlığı olmayan maçları da sayıyor (maç başı verimlilik buna göre hesaplanır).

## v31.61
- Düzeltme: Döngü Kıyası ve düello ekranlarında çeyrek final ve yarı finalde elenmek «Finalist» görünmüyor.

## v31.60
- Düzeltme: İlk 11 kaydı sezonun ortasında başladıysa, kayıtsız maçlarda oynayan oyuncular en iyi 11’den elenmiyor. Kayıtlı en iyi 11 açılışta yenilenir.

## v31.59
- Düzeltme: sıfırlanan sezonun eski sonucu ve simülasyonu yedek birleştirmede geri gelmiyor.
- Düzeltme: geri alınan «Sezonu sonlandır» eski yedekle birleştirince geri dönmüyor.
- Düzeltme: İlk 11 kartında adı «Jr.» ile biten oyuncunun tam adı yazıyor.
- Düzeltme: 3-5-2 dizilişinde kanat ve orta saha kartları üst üste binmiyor.

## v31.58
- Düzeltme: yalnız İlk 11 değiştirildiğinde de değişiklik yedek birleştirmede korunuyor.
- Düzeltme: takım listeden kalkarsa o takımın kayıtlı İlk 11’i başka takıma geçmiyor.

## v31.57
- Düzeltme: takım listesi değiştiğinde kayıtlı İlk 11 takımıyla bağını koruyor.
- Düzeltme: yedek birleştirmede yalnız bir tarafta kayıtlı olan İlk 11 kaybolmuyor.

## v31.56
- İlk 11 ekranında üst bölüm ve alt tuşlar küçültüldü; sahaya daha çok yer kaldı.

## v31.55
- Düzeltme: İlk 11 arka planı sezonun turnuvasına göre gelir; turnuva yoksa sade koyu zemin.
- Düzeltme: dar ekranda kaleci ve stoper kartlarının üst üste binmesi.

## v31.54
- İlk 11 sahası: damalı ve dokulu çim, daha belirgin çizgiler.

## v31.53
- İlk 11 ekranı: armalı yeni kart tasarımı, çim dokusu, stadyum arka planı, ortalama rozeti, altın butonlar.

## v31.52
- Turnuvanın en iyi 11’i, oyuncunun maçların çoğunda oynadığı mevkiyi esas alır (eşitlikte asıl mevkisi).

## v31.51
- İlk 11 sahası ve kartları yenilendi: ışıklandırma, çim deseni, kale ve yay çizgileri, metalik kenarlı kart.
- Oyuncu seçme paneli: mevki uyumuna göre gruplar, seçili oyuncuya göre reyting farkı.
- Düzeltme: karta basınca kartın yerinden kayması (dokunuş boşa gidebiliyordu).

## v31.43
- Düello: gönderim ağ hatasıyla düşerse 5 ve 30 sn sonra yeniden denenir; hata yalnız üçü de başarısız olursa rapora yazılır.

## v31.42
- Döngü Postası: «Final gecesi» ve «Sayının yıldızı» bölümleri.
- Okunmamış sayı için Döngü sekmesinde nokta ve «Yeni sayı» etiketi.

## v31.41
- Döngü Postası: Kıl Payı ve Fişi Sen Çektin haberlerinde on ikişer kalıp.

## v31.40
- Döngü Postası: manşet ve haber metinleri çeşitlendi; şampiyonun hikâyesine göre değişiyor.

## v31.39
- Döngü Postası yeni görünüm (Playfair Display yazı tipi, renkli manşet fotoğrafı, istatistik şeridi).
- Düzeltme: koyu temada gazete başlığının arkasında gri kutu görünmez.

## v31.38
- Döngü sekmesine «Döngü Postası» gazetesi: manşet, Kıl Payı, Fişi Sen Çektin, Lanetler, Ödül Gecesi.
- Döngü Karnesi’nde maç ve gol bilgisi.
- Döngü turnuvası silinirken uyarı.

## v31.37
- Kariyer karnesi ve Döngü Kıyası yeni görünüm.

## v31.36
- Döngü yolculuğu özeti yalnız oynanan turnuvaları sayıyor.

## v31.35
- Ülke Katsayısı yeni görünüm; döngü yolculuğu grafiği yerine döngü tablosu.

## v31.34
- Koleksiyon: arma albümünün altında "Yönettiğin Ülkeler" sıralaması.

## v31.33
- En İyi 11 (Turnuva, Evren, Kariyer): önce mevki, sonra katkı; yerleşim en iyi birleşimle yapılıyor.
- Biten sezonda maç düzeltilince kayıtlı 11 yeniden hesaplanıyor.
- MVP rozetinde eşitlik, turnuva MVP'siyle aynı sırayla çözülüyor.
- Evren 11'ine yalnız sonlandırılmış sezonlar giriyor; iki yazımlı oyuncunun golleri toplanıyor.

## v31.32
- Kariyer 11'i: aynı oyuncunun iki yazımı tek sayılıyor; mevkisi bilinmeyen isim 11'e girmiyor.
- Kariyer 11'i: gol, asist veya MOTM'u olan oyuncu her zaman katkısızın önünde. Katkısız oyuncu yalnızca boş kalan yeri doldurur.
- Kariyer 11'i: tüm yedekler aday; yerleşim açgözlü seçim yerine en iyi birleşimle yapılıyor.

## v31.31
- Evren 11'i: gol yemediği maçı olan savunmacı, gol katkısı olmasa da puanıyla sıralanıyor.
- Biten sezonun kadrosu sezona kaydediliyor; sonraki kadro değişiklikleri o sezonu etkilemiyor. Daha önce biten sezonlara güncelleme anındaki kadro yazılır.
- En İyi 11'de MVP rozeti kupa katsayısını kullanıyor.

## v31.30
- En İyi 11 (Evren ve Kariyer), «Tümü / Kupa» görünümünde kupa katsayısıyla seçiliyor: ŞL tam, Avrupa %75, Konferans %50. Ekrandaki sayılar gerçek kalır.

## v31.29
- Turnuva arka planı açıkken sekme şeridinin arkasına koyu zemin eklendi.
- smoke.mjs silinen vision.js’yi artık aramıyor; iki eski arayüz testi güncel tasarıma uyarlandı.

## v31.28
- Düello › Döngü Kıyası: kazanılan kupalar, üçleme, en iyi derece, maç ve gol karnesi eklendi.
- Döngü Yarışı toplamı yalnızca iki taraf aynı kupaları oynadıysa vurgulanır.
- Döngü bitmeden hareketler «yükselecek / düşecek» diye yazılır.

## v31.27
- Al Ittihad: ilk 11 ve yedekler oyuncu gücüne göre yeniden dizildi.

## v31.26
- Al Ittihad kadrosu güncellendi (35 oyuncu; G. Wijnaldum, K. Koné, M. Hazazi eklendi, 6 oyuncu çıkarıldı).
- Al Ittihad takım gücü: 74 GEN, 74 HÜC, 75 ORT, 68 DEF.

## v31.25
- Döngü: yükselme ve düşmeler artık döngü sonunda (ŞL bitince) topluca uygulanır; bir kulüp döngü boyunca aynı kupada kalır.
- Yeni döngülerde üç kupa da 36 takımla başlar. Devam eden döngü eski kuralla tamamlanır.

## v31.24
- Düzeltme: Geçmiş ve Fikstür ekranlarında bir şeye dokununca (ülke, kulüp, pencere kapatma, kart açma) sayfa artık yukarı atlamaz.
- Düzeltme: 2P Kıyas ekranında Menajer Kıyası / Turnuva İstat. geçişi sayfayı başa atmaz.

## v31.23
- Döngü rozetleri: Üçleme, Namağlup Döngü, Zirveye Taşıyan.
- Biten döngü için Döngü Posteri (üç kupa, şampiyonlar, takımların ve sonuçların tek PNG’de).

## v31.22
- Döngü kartlarında kulübe dokununca Kulüp Yolculuğu grafiği (ülke sınırı takasları işaretli).
- Menajer Etkisi kartı: yükselttiğin kulüp tutundu mu, düştü mü, bekliyor mu.

## v31.21
- Döngü sekmesine Ülke Katsayısı (yükseliş/düşüş okları, ülkeye dokununca detay) eklendi.
- Külkedisi Hikâyeleri: Rezerv veya Konferans’tan ŞL’ye ulaşan kulüpler.

## v31.20
- Kulüp Katsayısı açıklaması örnekle sadeleştirildi; yüzdeli kural etiketleri kaldırıldı.

## v31.19
- Kulüp Katsayısı altına kısa açıklama eklendi.

## v31.18
- Döngü sekmesi yenilendi: Döngü Karnesi’nde kupa renkli kartlar ve ilerleme çubuğu; Kulüp Katsayısı’nda ilk 3 için podyum ve puan çubukları; Asansör Takımları’nda yükselen/düşen panelleri.

## v31.17
- Döngü sezonlarının adında artık «(d)» yok; eski kayıtlar açılışta ve yedek yüklerken çevrilir.
- Düzeltme: Karşılaşma Isı Haritası sütunlarında «Sezon» yerine sezon numarası (S10, S11).
- Düzeltme: Sezon Grafikleri eskiden yeniye sıralanır.
- Düzeltme: Hücum–Savunma Haritası kupa simgesi siyah görünmez; noktalar eksen rakamlarını kapatmaz.

## v31.16
- Döngü Geçmişi: seçili döngünün üç kupasını ve şampiyonlarını gösteren kupa vitrini; kupa kartları ve listeler sadeleştirildi.
- Düzeltme: Kulüp Katsayısı «Geçici» uyarısı yalnızca son 3 döngüyü sayar.
- Düzeltme: «ŞL’den hiç inmeyen» listesi 10’dan fazlaysa kalan sayıyı yazar.

## v31.15
- Geçmiş sekme çubuğu her ekran genişliğinde tek satır ve kaydırmalı.

## v31.14
- Geçmiş: döngü kartları «Sezonlar»dan yeni «Döngü» sekmesine taşındı.

## v31.13
- Düzeltme: sıradaki turnuva başladıktan sonra eski skor değişirse Döngü Geçmişi ve sonuç ekranı gerçek yükselen/düşenleri göstermeye devam eder.

## v31.12
- Düello › Sezonlar: «Döngü Kıyası» (Döngü Puanı, kupa kupa, döngü yarışı). İki tarafın da güncellemesi gerekir.

## v31.11
- Geçmiş: «Kulüp Katsayısı» (son 3 döngü) ve «Asansör Takımları».

## v31.10
- Düzeltme: takım adı değişen bir güncellemede döngü listeleri eski adı tutmaz; takım iki kupada birden görünmez.
- Geçmiş: yeni «Döngü Karnesi» (her döngüde üç kupada takımın ve sonucun, üçleme).

## v31.9
- Döngü düğmesi yeniden tasarlandı: kupa görseli, kupa rengi ve üç aşamalı ilerleme.
- Döngü Geçmişi: kupa görselinin yazıların üstüne taşması düzeltildi, kartlar yeniden tasarlandı; «Döngü dışı yeni sezon» düğmesi kaldırıldı.
- Üst barda «»» yerine her zaman «＋» (yeni sezon). Üst bar alçaldı, sezon seçici daraldı.

## v31.8
- Düzeltme: döngü turnuvasında kurulum kilidi açılıp şablon değiştirilemez. Daha önce değiştirilmiş turnuvada kilit açılıp onaylanınca doğru kupa şablonu geri yüklenir.

## v31.7
- Bakım (uygulama kodu ve görünüm değişmedi): iki eski arayüz testi güncel yapıya uyduruldu, `smoke` testinden silinen `vision.js` çıkarıldı. `npm test` tamamen geçiyor.

## v31.6
- Döngü: 10 sezon bekleme kuralı döngü öncesi ve döngü dışı sezonlarda oynanan takımları da kapsar.

## v31.5
- Yeni döngüde Konferans Ligi her güç bandından takımla başlar (yalnızca yeni başlatılan döngüde).

## v31.4
- Ülke sınırında çıkan takım, o kupanın son turnuvasında en altta bitirendir.
- Üst barda uygulama logosu ve takım arması aynı boyda ve aralıklı.

## v31.3
- Döngüde «Yeni Sezon» yerine «Sıradaki Turnuvaya Geç».
- Döngü Geçmişi kapanır açılır, kupa kartlarıyla yeniden tasarlandı.

## v31.2
- Döngü turnuvaları "Sezon N (d)" adıyla kaydedilir; kartta kupa adı yazar. Eski "D…" adları çevrilir.
- Geçmiş › Sezonlar: Döngü Geçmişi (şampiyon, yükselen, düşen) ve boş sezon temizleme.
- Döngü, açık olan boş sezonu kullanır.

## v31.1
- Döngü: üç kupada ülke başına en fazla 10 takım (fazlalık alt listeyle yer değiştirir).
- Döngü: oynadığın takım 10 döngü sezonu boyunca rastgele seçimde gelmez.

## v30.95
- arac/takim-ekle.html: FIFA Index takım sayfalarından takım ekleyen/güncelleyen araç.
- Bulgaristan ve İsviçre bayrakları; duman testi takım sayısına bağlı değil.

## v30.94
- Sesler açılışta hazırlanır, tuşa basınca beklemeden başlar.

## v30.93
- Düzeltme (olası): uygulama arka plandan dönünce ses motoru yenilenir. Düdükler daha yüksek çalar.

## v30.92
- Maç giriş ekranında skor en üstte. Rakip/aşama seçimi “Değiştir”, tahmin ve senaryolar “Maç Analizi” altında kapalı gelir.

## v30.91
- Başlama ve bitiş düdüğü ile gol sesi artık gönderilen kayıtlardan çalınır.

## v30.90
- Gol sesi artık gönderilen kayıttan (gol.mp3, baş ve sondaki boşluk kesildi). Düdükler aynı.

## v30.89
- Maç sesleri: maç giriş ekranı açılırken başlama düdüğü, skorda + ile gol sesi, yeni maç kaydedilince bitiş düdüğü (bireysel ve 2P). Sesler cihazda üretilir, ses dosyası eklenmedi.

## v30.88
- Düzeltme: 2P’de kayıtlı ad yokken “Senin Adın” alanı `undefined` ile doluyordu; daha önce kaydedilmiş `undefined` ad da yok sayılır.
- Düzeltme: Konferans Ligi’nde rakip ortalaması satırı 6 yerine 8 rakip yazıyordu.
- Düzeltme: 4 İngiliz kuralı yalnızca en az bir maçı oynanmış ya da simüle edilmiş ŞL’yi sayar.
- Format listesinden “Şamp. Ligi” kaldırıldı (bireysel ve 2P). Şampiyonlar Ligi hazır kupa kartından kurulur. Mevcut sezonlar değişmez.
- Uygulama içi kılavuz ve README güncellendi; kökteki kopya `DEGISIKLIKLER-ARSIV.md` silindi.

## v30.87
- Düzeltme: 2P’de format listesinden Avrupa/Konferans Ligi seçilince şablon kuralları siliniyordu.
- Düzeltme: 4 İngiliz kuralı 2P’de de uygulanır (geçmiş olmadığı için dördü de seçilir).
- Düzeltme: Avrupa/Konferans Ligi torbalarında GEN ± 0,75 sapma uygulanmıyordu.
- Düzeltme: Konferans Ligi kura ekranında 8 rakip / 4 torba yazıyordu.
- Avrupa Ligi kural listesine 4 İngiliz kuralı eklendi; KILAVUZ güncellendi.

## v30.86
- Avrupa Ligi: Newcastle, Nottingham Forest, Sunderland, Crystal Palace son oynanan ŞL’de yer aldıysa seçilmez, almadıysa kesin seçilir.
- v30.85’teki “AL’de oynayan hemen sonraki ŞL’ye giremez” kuralı kaldırıldı.

## v30.85
- Newcastle, Nottingham Forest, Sunderland, Crystal Palace: AL’de oynayan takım hemen sonraki ŞL’ye seçilmez.

## v30.84
- Avrupa Ligi: 79 güçten yalnızca Newcastle, Nottingham Forest, Sunderland ve Crystal Palace seçilebilir.

## v30.83
- Avrupa Ligi: güç aralığı 75–79; 79 güçten en fazla 4 takım.

## v30.82
- Düzeltme: kura ekranı “returnpotsOf is not defined” hatası veriyordu; fikstür başlığının altında ham kod metni görünüyordu.

## v30.81
- Düzeltme: Avrupa/Konferans Ligi seçiliyken format listesinde “Şamp. Ligi” seçili görünmüyor; 2P odasında ve takım seçiminde ülke sınırı uygulanmıyor.

## v30.80
- Avrupa/Konferans Ligi: ekran ve posterlerde kalan "Şampiyonlar Ligi/ŞL" ve 8 maç/4 torba yazıları düzeltildi; 6 torbalı kura posteri uyarlandı; şablon değiştirince eski format ayarı kalmıyor.

## v30.79
- Avrupa Ligi (8 maç, 4 torba) ve Konferans Ligi (6 maç, 6 torba) şablonları 36 takımlı lig formatında; ülke sınırı yok. Eski sezonlar değişmez.

## v30.78
- Turnuvanın En İyi 11’i ekranı ve posteri artık “4-5-1” yerine “4-2-3-1” yazıyor. Diziliş çizimi aynı.

## v30.77
- Düzeltme: Evren Efsaneleri 11’inde mevkilerin doldurulma sırası düzeltildi.
- Düzeltme: Kariyer Efsaneleri 11’i ile Evren TOTS, golcü ve MVP listelerinde aynı isimli farklı oyuncular artık birleşmiyor.

## v30.76
- Düzeltme: Geçmiş › Maçlar sekmesi v30.75'te "recFold is not defined" hatası veriyordu; giderildi.

## v30.75
- Geçmiş › Rekorlar: Rekorlar, Seri, Sezon ve Rakip Rekorları kartları Kariyer Yıldızları'ndaki krallık kartlarıyla aynı başlık görünümünde; kapalıyken öne çıkan rekor görünür. Veri ve hesaplar aynı.

## v30.74
- Geçmiş › Koleksiyon sırası: Yıldız Kartların, Arma Albümü, Menajer Pasaportu, Rozetler. Rozet sayısı kartı sayfa tepesinden Rozetler'in hemen üstüne indi. Veri ve hesaplar aynı.

## v30.73
- Geçmiş › Rekorlar: “Oynanan Takımlar” kartı da katlanabilir (varsayılan kapalı).

## v30.72
- Geçmiş › Rekorlar › Kariyer Yıldızları: listeler katlanabilir ve İstatistik kartlarıyla aynı başlık görünümünde (varsayılan kapalı). Üstteki üç toplam açık kalır.

## v30.71
- Turnuva › İstatistik: liste kartları katlanabilir oldu (varsayılan kapalı, kapalıyken lider görünür) ve başlıklar yenilendi. En İyi 11 açık kalır. Veri ve hesaplar aynı.

## v30.70
- Gruplar ekranındaki “Hafta Bülteni” kartı kaldırıldı. Kayıtlı veriler değişmedi.

## v30.69
- Simülasyon yalnız Gerçekçi modda: mod seçici tek kişilik ve 2P ekranlarından kaldırıldı. Eski sezon ve odalardaki mod değeri Gerçekçi sayılır. Oynanmış sonuçlar değişmez.

## v30.68
- “Sezonu Bitir” formu (aşama/sıra/puan/not) ve ana ekrandaki “Sezonu Bitir” düğmesi kaldırıldı. Sezon artık yalnızca “Turnuvayı Sonlandır” ile kapanır. Biten sezonda “Sezon Sonucu” kartı (Karne, sil) duruyor; “Düzenle” düğmesi kalktı. Kayıtlı veriler değişmedi.

## v30.67
- Fotoğraftan maç girişi (v30.64–30.66) tamamen kaldırıldı: `vision.js`, maç formundaki Çek / Yükle / Anahtar düğmeleri ve Gemini bağlantısı. Maç girişi yine elle. Kayıtlı maçlar ve veri yapısı değişmedi.

## v30.66
- Fotoğraf okuma hızlandırıldı: önce Flash-Lite (düşünme en düşük), olmazsa 3.8 Flash; görsel 1600 piksele küçültülüyor.

## v30.65
- Fotoğraf okuma: model bulunamaz, meşgul veya kotası doluysa Flash-Lite denenir; hata mesajı kodu ve nedeni gösterir.

## v30.64
- Yeni: maç formunda fotoğraftan doldurma (`vision.js`, Gemini anahtarı gerekir). Skor, istatistikler, golcü/asist ve maçın adamı dolar; kayıt elle yapılır. Asist eşleşmesi Etkinlikler ekranı yoksa tahmindir. 2P formu kapsam dışı.

## v30.63
- Bakım (uygulama kodu ve görünüm değişmedi): eski testler güncel yapıya uyduruldu. `smoke` 3 ve `features` 4 test, Aşama 2–5 temizliklerinde bilerek değişen şeyleri (CSS değerlerinin token olması, `vz-kr` sınıfı, 5A'da kaldırılan üst MVP hero'su) arıyordu; artık geçerli yapıyı doğruluyor. `npm test`: 4 dosyanın hepsi geçiyor.
- Paket temizliği: boş `x/` klasörü, `arac/_tmp_diyalog.py` ve kök dizindeki `DEGISIKLIKLER-ARSIV.md` (`arsiv/` içindekiyle birebir aynı kopya) silindi. README ve KILAVUZ'daki eski sabit sürüm yazıları kaldırıldı, `KURALLAR.md` bilinen durumlardan çözülen üst çubuk maddesi çıkarıldı.
- Hâlâ açık: 2P ekranında "Senin Adın" alanı kayıtlı ad yokken `undefined` ile doluyor.

## v30.62
- Aşama 5C: **boş ekranlar sadeleşti.** Kura (kura hazırlanmamış): sekiz adet "0 takım" grup kutusu kaldırıldı; ekranda yalnızca açıklama kartı (torbalı/rastgele kura) ve üstteki eylem düğmeleri (`new` Yeni kura hazırla, `bal` En dengeli kurayı kur) kaldı. Kupa Dolabı (kupa yokken): üç boş raf ve soluk "Boş raf" yazıları yerine kısa açıklama ve tek düğme; düğme kurulum yapılmamışsa "Turnuvayı Kur" (`data-t="0"`), yapılmışsa "Sezona Dön" (`data-t="7"`). Kupa varken kalan boş raf yuvalarında "Boş raf" yazısı kalktı.
- **Kurulum etiketi**: Sezon ekranında adım çubuğunu tekrarlayan "ADIM 1 · KURULUM" hapı kaldırıldı (Takım ve Kura adımlarının etiketlerine dokunulmadı). Etiket yoksa boş üst şerit çizilmez.
- `.grid.dr-empty` CSS kuralları silindi (artık kullanılmıyor). Yeni `!important` yok. Veri anahtarı, hesap ve `data-a` davranışı değişmedi.

## v30.61
- Aşama 5B: arayüzdeki emojiler mevcut çizgi ikon setiyle (`UICO`) değiştirildi. Değişenler: 🏆 → kupa (Hall of Fame, kariyer/evren özeti, Şampiyon etiketi, 2P ortak sezon sayaçları, düello sezon etiketi, takım profili çipi), ⚽ → top (maç detay satırı, 2P maç detayı), 👥 → ikili (Kurulum, "Arkadaşla (2P)"), ⚠️/⚠ → uyarı (yenileme bildirimi, Viz uyarı notu).
- Dokunulmadı: bildirim metinleri (`ntf` düz metin basar), kayıtlı `autoNote`, rozet tanımlarındaki `ic` alanı (ekranda çizilmiyor), `<option>` içindeki ⚽, 🤝, ⏳, ☠, ❚❚ ve ★ ✓ ✕ → gibi yazı simgeleri. Posterler ve paylaşım metinleri kapsam dışı.
- Veri anahtarı, hesap ve `data-a` davranışı değişmedi.

## v30.59
- Aşama 4: **`!important` temizliği**, 280 → 160 bildirim. Görünüm değişmedi: 393px ve 360px'te 54'er görüntü (koyu, açık, kupa) önceki sürümle birebir aynı (tek fark Ayarlar'daki sürüm etiketi).
- Yöntem: her bildirim için, kaldırılınca hesaplanmış stilin değişip değişmediği ölçüldü (3 tema × 21 sezon × sekmeler × 4 palet × 3 kupa teması × otomatik tema × hareket kapalı, 1170 durum). 126 bildirim hiçbir durumda fark yaratmadı; bunlardan 120'si 30'arlık 4 grupla kaldırıldı, her gruptan sonra görüntüler karşılaştırıldı (hepsi sıfır fark). Hareket kuralına bağlı 6'sı bilerek bırakıldı.
- Kalanlar: 65 çift gerçekten bir kuralı eziyor (özgüllük sorunu, bu aşamada dokunulmadı); 85 çift ölçülen hiçbir ekranda görünmedi (kurulum sihirbazı, düello seçimi, 2P turnuva, `:hover`), test edilemediği için dokunulmadı. Hareketi azalt / Hareket kapalı, poster görseli uzun basma ve kota modu (`body.qo`) için kalanlara gerekçe yorumu eklendi.
- Araçlar: `arac/goruntu.py` `--kanca` ve `--goruntusuz`; `arac/onem_kanca.py` (ölçüm), `arac/onem_say.py` (sayım ve liste).

## v30.58
- Aşama 3, bileşen 4/4: **lider ve ödül kartları** üç düzeye indi: kahraman (`.awd.mvp`, `.lead`: 14px köşe, `--pad-hero` 16px, ad 28px) · karo (`.awd`, `.rec-tile`, `.rec-best`: `--r-in` köşe, `--pad-in`, şeritlide `--pad-stripe`, ana metin 24px) · satır (`.hof-r`, `.ach-c`: `--r-in`, `--pad-in`, başlık 15px). Podyum (`.vz-pod`) kendi geometrisinde kaldı.
- Kahraman dolguları 18/16 ve 16/16/16/14 karışıklığından tek `--pad-hero`ya indi; `.awd.mvp` için 4 kopya dolgu tanımı ve `.lead` için 2 kopya tanım silindi, son kazanan tokena bağlandı. Karo dolgusu 12/12/11/14'ten `--pad-stripe` (10 12 10 14) oldu.
- Ödül karosu alt satırı 13→12px: `.awd span{font-size:--fs-md}` genel kuralı `.awst`'ı eziyordu, `.awd .awst` ile düzeltildi; "Sezonun en golcü ismi" artık tek satıra sığıyor.
- Kontrast: karo ve satırlarda ikincil yazı ve etiketler (`.awi`, `.awst`, `.recl`, `.recm small`, `.hof-nm small`, `.ach-ds`) `--sec-fg` (= mut %72 + tx %28) ile açık temada ≈5.9–6.8:1 oldu (hesaplanmış renk; önceden tahmini ≈3:1). Başarım durum hapları (`.ach-st.pr` ve `.ok`, 11px) açık temada 1.8–3.0:1'den ≈5.6:1'e çıktı: renk `color-mix(... tx)` ile koyulaştırıldı.
- Sol şerit yalnızca ödül/lider anlamı taşıyanda kaldı (`.awd`, `.awd.mvp`, `.lead`, `.hof-r.r1`); `.rec-tile` ve `.ach-c` şeritsiz.
- `arac/goruntu.py`: `--envanter lider` (lider/ödül kartlarının kutu biçimi, yazı hiyerarşisi ve metin dikdörtgenleri). Yeni `!important` yok (280, değişmedi).

## v30.57
- Aşama 3, bileşen 3/4: **kart yüzeyi** üç düzeye indi, değerler `:root` değişkenlerinden geliyor: taban kart `--pad-card` 15px dolgu ve `--gap-card` 12px aralık · şerit (`mc-bar`, `simbar`, `wbul`, `pace-strip`, `fdr-card`) `--pad-strip` 10px 12px ve `--gap-strip` 8px · iç yüzey `--r-in` 10px köşe ve `--pad-in` 10px 12px.
- Taban kart dolguları 10 ayrı değerden (16/18, 15/13, 13/11, 16/14, 11/12 ...) 15px'e indi: hero, grup kartı (`kgc`), puan tablosu (`ptbl`), pgrp/pstat/hedef, lux, `sf-box`. Hero sol vurgu şeridi payı (20px) korundu; lux yalnızca laciverti-altın görünümünü koruyor.
- Kartlar arası boşluk 12px: `.grid` aralığı 10→12, `.pfold` 10 ve `.pfold+.pfold` 8→12, hero sonrası 10→12. Maç günlüğü kartındaki satır içi `margin-top:0` (hero ile arasında 0px boşluk bırakıyordu) kalktı; yerine `.mlog` sınıfı yalnızca sekme çubuğunun hemen altındayken boşluğu sıfırlıyor.
- İç yüzeyler (28 kural: `ach-c`, `sbv`, `uv-row`, `opx`, `rec-tile`, `pset-row`, `details.xfold` vb.) 14px yerine 10px köşe aldı; tek-iki değerli dolgular 10px 12px oldu. Sol vurgu şeridi payı olan asimetrik dolgular (`awd`, `rv-t`, `sx-r`, `sbcard`, `svgbox`) bilerek korundu.
- `details.xfold` için 4 kopya tanım tek tanıma indi. Şeritlerdeki `!important` dolgu/boşluk kuralları (`.simbar`, `.card.wbul`, `.grp-wrap` ×3) silindi; `!important` sayısı 289→280.
- Kapsam dışı (bilerek): sistem sayfası kartları (`.sys-body>.card`), segment kapları (`.stabs`), grafik yüzeyleri (`tots-pitch`, `bkt-wrap`, `shelf`), boş durum grup kartı (`.dr-empty .kgc`), sezon kartı kimlik kartı.
- `arac/goruntu.py`: `--envanter yuzey` (üst düzey ve iç içe kart yüzeylerinin hesaplanmış biçimi).

## v30.56
- Aşama 3, bileşen 2/4: **sekme ve seçim düğmeleri** üç role indi, boyutlar `:root` değişkenlerinden geliyor: sayfa sekmesi `--tab-h` 44px (`.ptabs`, alt çizgili) · segment `--seg-h` 40px (`.stabs`, `.hx-tabs`) · çip `--chip-h` 36px hap (`.chip-pill`, `.backpill`, `.uv-tots`).
- Segmentler 31/32/28px'ten 40px'e, sayfa sekmeleri 40px'ten 44px'e çıktı; varyantlar (`dl-lvtbs`, `htabs`, `leg-flt`, `su-mrow`, `cp-simrow`, `sf-v`) yalnızca sütun/genişlik belirliyor, boyut ve yazı istisnaları silindi. Filtre çipleri (`.sf-chips`) 34→36px.
- `hx-tabs` (lux): yerleşim 40px standart segmentten, yalnızca altın dolgu aktif görünümü korundu (radius `--r-sm`).
- Kontrast: aktif segment etiketi `color-mix(ac 72%, tx)`, pasif segment etiketi `color-mix(mut 72%, tx)` ile 4.5:1'e çekildi (koyu, açık, kupa ve palet temaları). Ölçüm: 41 etiket grubunda yalnızca alt gezinme seçili etiketi 4.5:1 altında (kapsam dışı).
- "Değiştir" çipi (`main.js`) inline `min-height` yerine `.chip-pill` kullanıyor. Yeni `!important` yok (289, değişmedi).
- Kapsam dışı (bilerek): alt gezinme (`.nav`), `vz-tg` "Kompakt görünüm" anahtarı, `.glc-btn` (28px kadro eylemi), `.wktabs` hafta çipleri, palet örnek daireleri.
- `arac/goruntu.py`: her ekranda `.stabs/.ptabs/.hx-tabs/çip` etiketlerinde metin kesilmesini denetleyen `rapor.json › kesik` eklendi (bu sürümde 0 kesik).

## v30.55
- Aşama 3, bileşen 1/4: **kart başlığı** tek standarda indi. 10 ayrı biçim (12/17/20/24px, çizgili/çizgisiz, 4 farklı boşluk) yerine tek görünüm: FC Sayı 20px (`--fs-n1`) 700, alt satır 12px `--mut`, altında 1px `--bd` çizgi, 12px boşluk. İkon rozeti 34px ve nötr; altın yalnızca `.gold` (ödül/efsane) kartlarında. Durum renkleri rozet/pill'de kaldı.
- Üç yazım, tek kural bloğu (`style.css`, "KART BAŞLIĞI"): ikonlu `.pset-h`, düz `.card>h3` / `.psh`, açılır özet `details>summary` (çizgi yalnızca açıkken).
- Standarda geçenler: düz `h3` (24px→20px, çizgi eklendi), Kariyer Kıyas (17px), Hafta Bülteni (17px), Sezon Hedefi ve Soyunma Odası (12px büyük harf), simbar (sıkı boşluk kaldırıldı). Bu üçü ve Soyunma Odası artık `.pset-h` markup'ı kullanıyor (`ui-viz.js`, `analytics.js`, `ui-setup.js`).
- Lux kartlar (Skor Matrisi vb.): yerleşim ve 20px standarttan, yalnızca gece laciverti zemin ve altın çizgi/rozet görünümü korundu.
- Silinen eski kurallar: `.card h3` (5 dağınık kural), `.psh h3`, `.vzs-h/.vzs-ic`, `.pace-hd/.pace-ic/.pace-ht`, `.wb-hd/.wb-ic`, simbar ve `.grp-wrap` boşluk istisnaları, lux 24px/42px istisnaları. Yeni `!important` yok (289, değişmedi).
- Kapsam dışı (bilerek): sezon kartı (`.scard`, kimlik kartı), grup harfi rozetleri (`.kgl/.pgl`), `.mc-bar` durum şeridi, büyük sayı kartları.
- `tests/features.mjs`: Soyunma Odası denetimi `vzs-h` yerine `pset-h` arıyor. `arac/goruntu.py`: `--envanter` (kart başlıklarının hesaplanmış biçimini `rapor.json › envanter`'e yazar).

## v30.54
- Aşama 2, Adım B: yakın değerler birleştirildi. Yazı: `--fs-xs` 11, `--fs-sm` 12, `--fs-md` 13, `--fs-lg` 15, `--fs-xl` 17; büyük rakamlar için `--fs-n1…n6` (20, 24, 28, 34, 44, 56). Köşe: `--r-sm` 8, `--r-card` 14, `--r-pill` 99 (`50%`, `0`, `1px` aynen). 11px altı metin kalmadı (153 yer yukarı çekildi). Boşluk ve renk değişkenlerine dokunulmadı.
- Birleştirmenin yol açtığı 4 kesik metin bileşen bloklarında düzeltildi (harf aralığı): `.tots-nm.long`, `.px-top .px-lbl`, `.uv-kpi .ck span`, `.sbtm .n`.
- Hiçbir etkisi olmayan 17 geçersiz `font:… inherit` bildirimi silindi.
- Kullanılmayan değişkenler tanım bloğundan çıkarıldı. `!important` sayısı değişmedi (289).
- `arac/goruntu.py`: her ekran için taşan/kesilen metin ölçümü (`rapor.json › tasma`) eklendi.

## v30.53
- Aşama 2, Adım A: `style.css` en üstüne "ORTAK TASARIM DEĞERLERİ" bloğu eklendi (180 değişken: `--fs-*` yazı boyutu, `--r-*` köşe, `--sp-*` boşluk, `--k-*` sık kullanılan renk). Birebir aynı değerler değişkene bağlandı, hiçbir değer değişmedi: önceki ve sonraki 54 görüntü (3 tema, 393px) ile 36 görüntü (2 tema, 360px) birebir aynı.
- Değişkenler değer adıyla anılıyor (ör. `--fs-12p5` = 12.5px). Adım B'de yakın değerler birleştirilirken anlamlı adlara taşınacak.
- Tarayıcının zaten geçersiz sayıp yok saydığı 34 `font:… inherit` bildirimi (ör. `font:600 12.5px inherit`) değişkene çevrilmedi, olduğu gibi bırakıldı. Değişkenle yazılsaydı geçersizlikleri uygulama anına kayar ve önceki geçerli değeri ezip görünümü bozardı.
- `arac/token_cevir.py` eklendi (dönüştürücü, geçerlilik ön kontrolüyle). `arac/guncelleme.py`: dosya kopyalama artık değişiklik saatini korumuyor; eski saat yeni dosyayı 304 "değişmedi" gösterebiliyordu (yalnızca test düzeneği sorunu, uygulama etkilenmiyordu).

## v30.52
- Sürüm tek dosyada (`version.js`) tutuluyor; Ayarlar ekranı, yedek, hata raporu ve servis çalışanı oradan okuyor. Ayarlar'da v30.49, önbellekte v30-51 yazması giderildi.
- Not: v30.50 ve v30.51 için günlük kaydı tutulmamıştı.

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
