# WoDue web güncellemesi · Son kontrol

**17 Aralık 2026 · WODUE-DICTIONARY-AUTO-01** · [Yayındaki web kaynağı](../../dist/wodue-web-98400fc13808.tar.gz) aynı ortamdaki oyun sözlüğünü otomatik doğrular. [Güncel kontrol ve geri dönüş](/Users/kadirkasim/Development/Server/docs/WODUE-DICTIONARY-AUTO-01.md). Aşağıdaki arşiv ve teslim talimatları önceki sürüme aittir.

**16 Aralık 2026 · Server’a teslime hazır.** Mac’te paketin kendisinden yapılan derleme ve kontroller geçti. Bu güncelleme için uzaktaki sunucuya bağlanılmadı ve yayın yapılmadı. Canlı geçiş, giriş kuralları ve iki gerçek API adresinin doğrulanması Server projesinde yapılacak.

[Yayın promptu](SERVER-PROMPT.md) · [Birleşik kaynak arşivi](../../dist/wodue-web-bf7777875e8a.tar.gz) · [Dosya farkları](release-manifest.json) · [Statik dosya karşılaştırması](static-audit.json) · [Ekranlar ve geliştirme raporu](../mockups/wodue/A3/Teslim.md)

[Yerel önizleme](http://127.0.0.1:15366/) · [Düello](http://127.0.0.1:15366/#demo) · [Maraton](http://127.0.0.1:15366/#maraton) · [English](http://127.0.0.1:15366/?lang=en)

## Hangi sürüm teslim ediliyor

[Server yayın kaydı](/Users/kadirkasim/Development/Server/docs/WODUE-WEB-C5D.md) 16 Aralık saat 11.44 TSİ’de ilk yayının yapıldığını gösteriyor. Bu teslim o sürümün üzerine gelir. 5322’deki WoDue web servisi, 5321’deki ana site ve Solitaire Friends’ten ayrı çalışıyor. Bu bilgiler yerel kayıtlardan alındı. Canlıdaki son durum geçişten önce karşılaştırılmalı.

| Kayıt | Değer |
| --- | --- |
| Web çalışma alanı | `/Users/kadirkasim/.codex/worktrees/web-c5d/kadirkasim`, `ops/web-c5d`, taban `47a06f9`, değişiklikler yerel |
| Birleşik taban | [Önceki Server kaynağı](/Users/kadirkasim/Development/Server/artifacts/ops/wodue-web-20261216-live/merged.tar.gz) · `5596c74ffac665745923beece7aa7ff0f4d263f7f760fd69bcf3d764919830cf` |
| Yeni kaynak paketi | `dist/wodue-web-bf7777875e8a.tar.gz` · 5.643.161 bayt · 244 dosya · kök `build/` |
| Yeni SHA-256 | `bf7777875e8aac95f02f142d977b6e25a7e045e698231df7d3e65aa333e1b8fd` |
| Doğrulama | C5-D kökünde `shasum -a 256 -c docs/wodue/release.sha256`. Arşivi açtıktan sonra `build/` içinde `shasum -a 256 -c /Users/kadirkasim/.codex/worktrees/web-c5d/kadirkasim/docs/wodue/build.sha256` |

**Yayın kaynağı yukarıdaki arşivdir.** `dist/` Git dışında. Server paketi ve doğrulama kayıtlarını temizlikten önce kendi yayın dizinine almalı. Çalışma dalı tek başına Solitaire Friends 3.0 ve ana siteye özgü birleşik belge düzenini içermiyor. Önceki 230 dosyalı arşivle karşılaştırmada 14 ek ve 11 değişen dosya var. Dosya silinmedi.

- 18 uygulama dosyası değişti. WoDue sayfası, oyunlar, demo mantığı, klavye, hareket kontrolü ve sözlük için 10 ürün dosyası, iki dilde 6 içerik dosyası ve tek sözcük listesi bulunuyor. Ortak uygulama farkı `src/middleware.ts` içindeki WoDue ilk dil seçimiyle sınırlı.
- 7 doğrulama dosyası değişti. `tests/sites.py` içinde mevcut birleşik sürüm kontrolleri ve yeni varsayılan dil kontrolleri birlikte tutuldu. Solitaire Friends’in ürün hostundaki 3.0 ve portföydeki 2.2 ayrımı korundu. Kaydedilmemiş C5-B çalışmaları pakete alınmadı.
- Türkçe ve İngilizce destek, gizlilik ve hesap silme belgeleri iki hostta da önceki paketle birebir aynı. Bu güncellemede onay bekleyen yeni yasal metin yok. Ortak layout, metadata, host ve yol listesi, Dockerfile, bağımlılıklar ve `public/` değişmedi. Arşivde derleme çıktısı, ortam dosyası, Git geçmişi veya önizleme ekran görüntüleri yok.

## Mac’te paket üzerinden alınan sonuçlar

| Kontrol | Sonuç |
| --- | --- |
| Bütünlük | Önceki arşiv, yeni arşiv, [244 dosya özeti](build.sha256), [25 dosyalık fark](release-manifest.json) ve `git diff --check` geçti. |
| Temiz kurulum | Node 22.21.1, kilit dosyası, Next.js 15.5.24, `next typegen`, TypeScript ve optimize derleme geçti. |
| Yerel Docker Desktop | linux/amd64 derlendi. İki ürün açıkken 93, tek ürün açıkken 7 + 7 kontrol geçti. Solitaire Friends 3.0 ürün ve portföy testi, 8 belge çeşidi ve 16 görsel geçti. |
| Ana site uyumu | Önceki yayının `main.py` kontrolü yerel adreste 25/25 geçti. İki dilde ayrıca 24 sayfa ve sorguyu koruyan 6 yönlendirme geçti. |
| WoDue yolları | 9 web yolunda GET ve HEAD başarılı, POST reddedildi. Staging noindex. İki yerel girişte 18 korunan veya tanımsız yol × 3 yöntem ile **108 gövdesiz 404** alındı. HTML veya Location yok. Bu sonuç yalnızca web’in o istekleri üstlenmediğini gösterir. |
| Dil ve belgeler | 4 sayfada İngilizce tarayıcıyla dahi Türkçe ilk HTML, kayıtlı EN, öncelikli sorgu, aynı host çerezi, yabancı Origin reddi geçti. İki hostta 12 belge içeriği ve eski adreslerde 18 tarayıcı görünümü doğrulandı. |
| Mac Chrome | TR ve EN, 320 / 390 / 768 / 1280 / 1440 CSS piksel, dört sayfa ve 40 görünüm. Yatay taşma veya konsol hatası görülmedi. 304 bağlantıya tıklanarak hedefi denetlendi. Dış bağlantılarda tarayıcı geçişi engellendi. |
| Oyun ve erişilebilirlik | 14/14 oyun kuralı testi. Beş oyun, Düello ve Maraton akışları, ilk açık öğretici, Türkçe Q ve büyük tuşlar, mobil menü, odak ve klavye denetimleri geçti. Hareketi durdurma, sürdürme, ekran dışında durma ve azaltılmış hareket beş genişlikte iki dilde geçti. |
| Sözlük | 41.259 kabul edilen sözcük. 3 genişlik × 2 dilde ilk sayfada yüklenmedi, tahtaya odaklanınca bir kez geldi. KEDİ ile +100 doğrulandı. Tarayıcıdaki JS özeti Docker çıktısıyla aynı. Uzak oyun çağrısı gerekmedi. |
| Statik dosyalar | Yalnız WoDue açık, salt okunur dosya sistemi, 512 MiB ve 1 CPU sınırıyla çalıştırıldı. 101 dosyanın GET içeriği SHA-256 ile eşleşti, HEAD başarılı. 33 ürün ve 16 eski belge bağımlılığı iki dilin HTML çıktılarından bulundu. |

Temiz kaynakta Next’in ürettiği tipler için önce `node_modules/.bin/next typegen` çalıştırıldı. Arşiv test için C5-D içinde açıldığından Mac’te Next üst kilit dosyasını da gördü ve standalone başlangıç dosyasını alt dizine yerleştirdi. Yalnız geçici önizleme yardımcısının çalışma dizini bu çıktıya uyarlandı. Paket değişmedi. Docker derlemesi kendi kökünde standart `server.js` ile çalıştı. Son kabul için arşivi başka bir Node projesinin dışında açın.

## Server’ın geçiş sırasında doğrulayacağı noktalar

1. [Statik karşılaştırma](static-audit.json) önceki yayının `old.files` ve `new.files` kayıtları ile Mac’teki linux/amd64 çıktısını karşılaştırır. 5321 kaydı 70, 5322 kaydı 100, aday 101 dosya. Aynı yolda içerik çakışması yok. Adayda 10 yeni yol var. Önceki sürümün 9 yolu adayda bulunmuyor. Açık sekmeler için eski dosyaları aynı URL’lerde sunun ve içeriği de sınayın.
2. Ana alan adındaki üç eski belge toplam 16 statik dosya çağırıyor. Yerel örnekte bunların 5’i kayıtlı 5321’de yok. `@wdChunks` listesini son imajlardan yeniden çıkarın. Eski kesin yolları koruyun. Tüm ana site statik trafiğini WoDue’ya almayın. Oyun sözlüğü WoDue hostunda `/_next/static/chunks/` altında ayrı yüklenir. Yerel örnek 376.899 bayt, gzip ile 118.323 bayt. İlk HTML kontrolü bu dosyayı kapsamaz.
3. [Yayın promptundaki](SERVER-PROMPT.md) yöntem, izin listesi, canlı kontrol ve geri dönüş adımlarını uygulayın. Mevcut `wodue-web-production` dağıtımı yeterli. Yeni oyun yolu, altyapı hizmeti, alan adı veya anahtar gerekmiyor. İlk kurulumdaki geri alma betiği siteyi kapattığı için güncellemede kullanılmamalı.

**Kapsam sınırı.** Gerçek Caddy geçişi, TLS, iki canlı API adresi, dış mağaza erişimi ve canlı indeksleme bu testlerin dışında. Fiziksel iPhone, VoiceOver, imzalı sürüm, gerçek giriş, ödeme, hesap silme ve App Store Connect doğrulanmadı. Yerel sonuçlar Apple onayı veya canlı erişim garantisi sağlamaz.
