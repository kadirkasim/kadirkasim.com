# Solitaire Friends · C5-C yayın notu

14 Aralık 2026 · Mac üzerinde yerel inceleme · `ops/web-c5b` · taban `47a06f9`

Değişiklikler web çalışma dizininde. Commit, push, uzak önizleme ve yayın yapılmadı. Server ve Unity dizinleri yalnızca okundu. Geçişi Server ekibi yönetecek.

## Teslim ve geçiş

[Server için yayın promptu](SERVER-PROMPT.md) · [Kaynak paketi](../../dist/solitaire-friends-web-3.0.tar.gz) · 171 dosya. Arşivdeki tüm dosyalar çalışma diziniyle bayt düzeyinde karşılaştırıldı. SHA-256 değeri `d9b7a477e727105dbe4b6705bb435401eadd08411e7e662366ce225f54e4fc8f`. Paket kaynak kod, içerik, görseller, derleme dosyaları ve testler içerir. Yerel önizleme araçları, .env, Git geçmişi ve ekran görüntüsü raporu hariç tutuldu.

- Ürün sahibinin son talimatıyla dört ürün sayfası Türkçe ve İngilizce iOS 3.0 için hazırlandı. Web geçişi için App Store onayı beklenmeyecek. Mağazadaki sürüm ve oyun API’sinin canlı durumu bu çalışmada doğrulanmadı. App Store hedefi [6754052336](https://apps.apple.com/app/id6754052336).
- /privacy ve /terms için ürün alan adındaki bağımsız C5-A kuralları geçişe kadar korunmalı. Geçişte bu iki kuralın yeni içeriği gölgelemediği doğrulanmalı. C5-A paketini silmeyin. Ana alan adındaki eski belge yolları 2.2 kalmalı. Mevcut belge denetiminin iki alan adında farklı sürüm beklediğini kontrol edin.
- 2.2 build 14 kaynak kodundaki `5eec061` ve 3.0 sürümündeki `LegalLinks.cs` aynı https://solitaire.kadirkasim.com/privacy ve https://solitaire.kadirkasim.com/terms adreslerini içeriyor. Eski istemci bu adresi açarsa 3.0 metnini görür. Portföydeki 2.2 kopyalarının korunması bu davranışı değiştirmez. Fiziksel cihazda doğrulanmadı.
- Mevcut ortak Next.js hizmeti yeterli. Yeni port, servis, veritabanı, oyun API bağlantısı, takip betiği veya ek yol gerekmiyor. WoDue ve ana sitenin etkinlik durumu korunmalı.

## Eksik bilgiler

- Yürürlük tarihi verilmedi. İki belgede yalnız iOS 3.0 gösteriliyor. 14 Aralık 2026 bu raporun ve metinlerin hazırlanma tarihi.
- Barındırma ülkesi ve sağlayıcı, varsa şirket unvanı ve posta adresi eklenmedi. İşletmeci Kadir Kasim, iletişim support@kadirkasim.com.
- Web erişim günlüklerinin kesin saklama süresi doğrulanmadı. Gönderilen metindeki “kısa bir süre” ifadesi korundu. Yedekler için 14, kullanım olayları için 180, okunmuş iletiler için 90 ve canlı maç ilerlemesi için 7 gün kullanıcı metninden alındı. Canlı sunucu ayarları incelenmedi.
- Google Play hedefi verilmedi. Mevcut oyun görselleri kullanıldı. Harici mağaza, Apple ve Unity sayfalarının güncel içerikleri veya hukuki uygunluk denetlenmedi.

## Ana sayfa ve mağazalar

- [Nasıl oynanır?](http://127.0.0.1:51322/?lang=tr#how-to-play) beş adım içeriyor. Dördüncü adımda gerçek maç ekranının sağ altındaki ek yuva büyütülüyor. Beşinci adım maç sonucunu gösteriyor. Maç ekran görselleri değişirse iki dilde büyüteç konumunu kontrol edin. [Mobil](how-to-play-390.jpg) · [Masaüstü](how-to-play-1280.jpg)
- [Rekabetçi yanını keşfet](http://127.0.0.1:51322/?lang=tr#game-guide) günün destesini ve haftalık sıralamayı ayrı ayrı anlatıyor. Her iki kürsü de oyun avatarlarından oluşan birer örnektir. Gerçek kullanıcı verisi veya canlı sıralama alınmaz. Dünya, Ülke ve Arkadaşlar görünümleri V3 sıralama ekranının kodundan doğrulandı. [Mobil görünüm](game-guide-390.jpg) · [Masaüstü görünümü](game-guide-1280.jpg)
- [Alt menü](http://127.0.0.1:51322/?lang=tr#footer) oyun anlatımına, sıralamalara, SSS’ye ve iletişime kısayol sağlıyor. Yardım merkezi ve yasal bağlantılar son satırda yer alıyor. [Mobil](footer-390.jpg) · [Masaüstü](footer-1280.jpg)
- Ana sayfadaki [dokuz V3 sorusu](http://127.0.0.1:51322/?lang=tr#faq) yalnızca `help.{tr,en}.md` dosyalarından gelir. [Yardım merkezi](http://127.0.0.1:51322/support?lang=tr) 3.0 için gönderilen sekiz konuyu ve iletişim kutusunu gösterir. QR kodu telefonun kamerasıyla taranır. Ödüllü reklamın satın alımdan sonra da isteğe bağlı olduğu iki dilde netleştirildi. [Bize ulaş](http://127.0.0.1:51322/?lang=tr#contact) mevcut destek adresini e-posta uygulamasında açar. Sayfa içinde form veya veri iletimi yok. Bölüm bağlantıları yeni sunucu yolu gerektirmez.
- App Store bağlantısı etkin. Google Play için ayrılan ikinci alan, doğrulanmış bir bağlantı olmadığı için durum metni gösterir. Android çıktığında `Store.tsx` içindeki `playListings` alanına doğrulanmış URL ile Türkçe ve İngilizce resmî rozetleri yerel olarak ekleyin. `tests/solitaire.py` içindeki Play bağlantısı yok kontrolünü doğrulanmış hedefle değiştirin. Android desteği, ürün açıklamaları ve yasal belgeler o sürümle ayrıca kontrol edilmeli.

## Adresler ve yerel ekran görüntüleri

| Hedef adres | Yerel TR | Yerel EN | Ekran görüntüleri |
| --- | --- | --- | --- |
| https://solitaire.kadirkasim.com/ | [Ana sayfa](http://127.0.0.1:51322/?lang=tr) | [Home](http://127.0.0.1:51322/?lang=en) | [390](home-390.jpg) · [1280](home-1280.jpg) |
| https://solitaire.kadirkasim.com/support | [Yardım merkezi](http://127.0.0.1:51322/support?lang=tr) | [Help](http://127.0.0.1:51322/support?lang=en) | [390](support-390.jpg) · [1280](support-1280.jpg) |
| https://solitaire.kadirkasim.com/privacy | [Gizlilik](http://127.0.0.1:51322/privacy?lang=tr) | [Privacy](http://127.0.0.1:51322/privacy?lang=en) | [390](privacy-390.jpg) · [1280](privacy-1280.jpg) |
| https://solitaire.kadirkasim.com/terms | [Koşullar](http://127.0.0.1:51322/terms?lang=tr) | [Terms](http://127.0.0.1:51322/terms?lang=en) | [390](terms-390.jpg) · [1280](terms-1280.jpg) |

- Mevcut Host seçimi ve izin listesi korunur. Yukarıdaki dört yol, `/robots.txt`, `/sitemap.xml`, `/opengraph-image`, `/app-ads.txt`, `/media/solitaire-friends/icon.png` ve `/_next/static/*` için GET/HEAD. Tek web yazma yolu `POST /api/locale`. Genel `/media/*` veya `/_next/*` izni açılmamalı.
- `/i/*`, `/v1/*`, `/v2/*`, yönetim, bildirim, sağlık ve bilinmeyen yollar Next’e aktarılmamalı. Oyun kimlik bilgileri ve çerezleri taşınmamalı. Oyun ve eski staging trafiğinin kuralları değişmedi.
- Dil önceliği URL, alan adına ait dil çerezi, tarayıcı ve İngilizce. Ürün sayfalarında paylaşımlı önbellek yok. Yerel önizleme `noindex, nofollow`. Canonical, sosyal görsel, robots ve sitemap üretimi korundu. `kadirkasim.com/games/solitaire-friends` ve altındaki üç belge/destek adresi korunuyor.

## Teslim edilen dosyalar

- `src/app/layout.tsx` Solitaire alan adı için özel düzeni seçiyor. Ortak navigasyon, global CSS, middleware ve kayıtlı yollar değişmedi.
- `src/sites/solitaire-friends/` altında `Layout.tsx`, `Navigation.tsx`, `Home.tsx`, `Playground.tsx`, `Features.tsx`, `Help.tsx`, `Document.tsx`, `Store.tsx`, `Icons.tsx`, `copy.ts`, `solitaire.css` ve `assets/` bulunuyor. V3’ün iki dildeki gerçek ekranları, logo, kart görselleri, altı oyun avatarı, Nunito ve lisansı, Türkçe [Apple rozeti](https://developer.apple.com/app-store/marketing/guidelines/) yerel. İngilizce rozet mevcut `public/badges/app-store-us.svg` dosyasından geliyor.
- `content/solitaire-friends/site.{tr,en}.md` ve `help.{tr,en}.md` ana sayfa içeriği. `content/solitaire-friends/v3/{privacy,terms,support}.{tr,en}.md` altı yeni belgeyi içerir. Ürün sayfasının açıklamaları `src/sites/shared/metadata.ts` üzerinden yükleniyor. Çalışma zamanı paketine `content/`, `public/` ve `.next/static/` dahil edilmeli. `legal/` altındaki dört dosya, eski destek dosyaları ve portföy ürün kayıtları değişmedi.
- `tests/sites.py`, `tests/preview-solitaire.mjs` ve `tests/solitaire.py` yerel inceleme için. `docs/solitaire-friends/` rapor ve son görselleri, `docs/mockups/solitaire-v3/` önceki taslakları içeriyor. Test ve taslak dosyaları yayına alınmaz.

## Mac üzerinde yeniden çalıştırma

Node 22.24.0 ve Next.js 15.5.24 ile proje kökünde çalıştırıldı. Aşağıdaki portlar yalnızca yerel incelemeye ait.

```sh
set -e
export WEB_STAGE=staging WEB_PRODUCTS=solitaire-friends NEXT_TELEMETRY_DISABLED=1
npm ci
npx tsc --noEmit --incremental false
diff -rq content/solitaire-friends/legal /Users/kadirkasim/Development/Server/products/solitaire-friends/web/legal/content
npm run build
cp -R public .next/standalone/
cp -R .next/static .next/standalone/.next/
HOSTNAME=127.0.0.1 PORT=51321 node .next/standalone/server.js
```

İkinci terminalde `node tests/preview-solitaire.mjs 51321 51322` ile tarayıcı girişini açın. Yardımcı yalnızca loopback üzerinden Solitaire Host değerini iletir. Doğrudan 51321 portu portföyü gösterir.

## Doğrulama sonuçları

| Kontrol | Sonuç |
| --- | --- |
| TypeScript, Next üretim derlemesi, git diff --check | Geçti |
| 2.2 kaynaklarıyla karşılaştırma | Dört yasal dosya C5-A ile, iki destek dosyası 47a06f9 ile birebir aynı |
| İki ürün açıkken `python3 -B tests/sites.py 51323` | 92/92 |
| Yalnız Solitaire açıkken `python3 -B tests/sites.py 51321 --disabled wodue` | 7/7 |
| Yalnız WoDue açıkken `python3 -B tests/sites.py 51324 --disabled solitaire` | 7/7 |
| İki ürün açıkken `python3 -B tests/solitaire.py 51323` | İki alan adı, sekiz yasal belge görünümü, destek ayrımı, bağlantılar, 16 statik görsel, 9 ana sayfa sorusu ve 8 destek konusu, günlük ve haftalık sıralama anlatımları ve dışlanan yollar geçti |
| Yerel Chrome, dört sayfa ve iki dil, 320 / 390 / 768 / 1001 / 1280 / 1440 px | 48/48. Yatay taşma, kırık görsel veya konsol hatası görülmedi. Dil değiştirme, menü, klavye, mod seçimi, büyütme, beş adım, ek yuva görseli, sıralamalar, alt menü, SSS, e-posta hedefi ve belge içi bağlantılar kontrol edildi. Google Play durum metni örnek bir rozetle değiştirildiğinde iki dilde de altı genişlikte konum ve boyutlar sabit kaldı. |

Ayrıca iki dilde de 20 belge başlığı ve 8 destek konusu klavyeyle açıldı. Koşullardan gizliliğe geçişte dil korundu.

51323 ve 51324 için aynı standalone çıktı ayrı ayrı `WEB_PRODUCTS=wodue,solitaire-friends` ve `WEB_PRODUCTS=wodue` ile başlatıldı. Bu iki geçici işlem kapatıldı.

Docker, Caddy ve `--gateway`, uzak ortam, canlı oyun API’si, fiziksel iPhone ve App Store indirme akışı sınanmadı. Ayrı ana site uyumluluk paketi bu web çalışma dizininde bulunmadığı için çalıştırılmadı. Portföy kontrolleri yukarıdaki iki Python testiyle yapıldı.
