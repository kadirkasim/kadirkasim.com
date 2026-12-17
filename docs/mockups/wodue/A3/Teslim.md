# WoDue A3 · C5-D yerel teslimi

> **Güncel teslim** · [Birleşik paket ve son kontroller](../../../wodue/YAYIN-KONTROLU.md) · [Server yayın promptu](../../../wodue/SERVER-PROMPT.md). Aşağıdaki geliştirme notları C5-D dalının geçmişini anlatır. Yayında doğrulanmış birleşik arşivi kullanın.

16 Aralık 2026 · `ops/web-c5d` · ortak taban `47a06f9` · yerel önizleme

Çalışma alanı `/Users/kadirkasim/.codex/worktrees/web-c5d/kadirkasim`. Değişiklikler bu alanda ve henüz commit edilmedi. A2 dosyaları korundu. Unity ve Server proje dosyaları yalnız okundu. Hiçbir ortamda yayın, uzak sunucu işlemi veya oyun çağrısı yapılmadı.

## İnceleme bağlantıları

[Türkçe](http://127.0.0.1:15366/?lang=tr) · [English](http://127.0.0.1:15366/?lang=en) · [Beş oyun](http://127.0.0.1:15366/?lang=tr#oyunlar) · [Düello öğreticisi](http://127.0.0.1:15366/?lang=tr#nasil-oynanir)

[İlk açılış](http://127.0.0.1:15366/) · [Düello](http://127.0.0.1:15366/#demo) · [Kelime Maratonu](http://127.0.0.1:15366/#maraton) · [Günün Kelimesi](http://127.0.0.1:15366/#gunun-kelimesi) · [Harf Avı](http://127.0.0.1:15366/#harf-avi) · [Son Hamle](http://127.0.0.1:15366/#son-hamle)

[Destek](http://127.0.0.1:15366/support?lang=tr) · [Gizlilik](http://127.0.0.1:15366/privacy?lang=tr) · [Hesap silme](http://127.0.0.1:15366/delete-account?lang=tr)

| Dil | 390 CSS piksel · 2× | 1440 CSS piksel · 1× |
| --- | --- | --- |
| Türkçe | [Tam sayfa](tr-390.png) · [Açılış](tr-390-hero.png) | [Tam sayfa](tr-1440.png) · [Açılış](tr-1440-hero.png) |
| English | [Full page](en-390.png) · [Opening](en-390-hero.png) | [Full page](en-1440.png) · [Opening](en-1440-hero.png) |

Hareket açıkken · [Mobil açılış](motion-390.png) · [Masaüstü açılışı](motion-1440.png)

Oynanabilir örnekler · [Düello mobil](duel-tr-390.png) · [Düello masaüstü](duel-tr-1440.png) · [Maraton mobil](marathon-tr-390.png) · [Maraton masaüstü](marathon-tr-1440.png) · [Günün Kelimesi](daily-tr-390.png) · [Son Hamle](last-tr-390.png)

İngilizce örnekler · [Duel mobile](duel-en-390.png) · [Duel desktop](duel-en-1440.png) · [Word Marathon mobile](marathon-en-390.png) · [Word Marathon desktop](marathon-en-1440.png)

Ek örnekler · [Oyun seçimi](Oyunlar.png) · [Dört setin öğreticisi](Duello.png) · [Harf Avı sonucu](Harf-Avi.png) · [Defterdeki kayıt](Defter.png)

## Ürün ve içerik

- WoDue hostunda ilk ziyaret Türkçedir. Geçerli `?lang` önce, o hosta ait kayıtlı dil tercihi sonra gelir. Diğer sitelerin varsayılanı korunur. Düello seçili, öğretici açık gelir. Kelime Maratonu ikinci sıradadır. Seçimle ekran, açıklama, kurallar ve oynanabilir örnek değişir. Tüm oyunlardan Kelime Defteri’ne erişilebilir.
- Düello’da 4–7 harfli dört set ve her sette beş hak var. İlk harf süreyi başlatır. Geçerli tahmin sonrası 60 saniye yenilenir. Sözlük dışı veya tekrar tahmin hakkı tüketmez. Nova karşılaştırması sabit bir örnek skordur. Canlı rakip, satın alma veya uygulamadaki yardımcı envanteri kullanılmaz.
- Maraton örneği 12 kelimelik, süresiz bir seri. Her kelime için altı hak var. Örnek Günün Kelimesi canlı cevaplardan bağımsız. Son Hamle iki ipucu satırıyla üç tahta ve en çok altı yıldız sunar. Harf Avı’ndaki PAMUK örneği ve Defter bağlantısı korundu. Demo ilerlemesi yalnız açık sayfanın belleğinde kalır ve oyun değiştirilince sıfırlanır.
- [Yerel sözcük listesi](../../../../content/wodue/guesses.json) oyunun [1 Aralık tarihli teslim raporu](/Users/kadirkasim/Development/Games/WoDue/docs/cursor/reports/DICT-EXPANSION-FINAL-DELIVERY-2026-12-01.md) ve [1028 sürüm notlarında](/Users/kadirkasim/Development/Games/WoDue/docs/cursor/reports/IOS-2.0-1028-20261216.md) kayıtlı v19 sürümüne güncellendi. Yerel `live-v19.json` dosyasından yalnızca kabul edilen 41.259 sözcük alındı. Gerçek cevap listesi eklenmedi. [Oyun paketinin bildirimleri](/Users/kadirkasim/Development/Games/WoDue/docs/legal/THIRD_PARTY_NOTICES.txt) içindeki sözlük kaynağı, değişiklik notu ve Apache 2.0 lisansı kelime paketinde saklanıyor. Oyun ekranındaki eski açılır satır iki dilden de kaldırıldı. Liste, tahtayla ilk etkileşimde `/_next/static/chunks/` altında ayrı bir JS dosyası olarak yüklenir. Gzip ile yaklaşık 115 KiB. Canlı sözlük, günlük cevap servisi veya yeni URL izni gerekmez.
- Klavyeli dört demo, [uygulamadaki](/Users/kadirkasim/Development/Games/WoDue/Assets/WoDue/Editor/WordExperienceAuthoring.Pages.cs) Türkçe Q düzenini kullanır. 12, 11 ve 9 harflik satırlar ile son satırdaki silme tuşu iki dilde aynıdır. Q, W ve X Türkçe tahmine eklenmez. Dar ekranlarda A+ düğmesiyle 29 Türkçe harf ve silme tuşu büyütülür. A− klasik düzene döner.
- Açılışta İstanbul manzarası 26 saniyede hafifçe yakınlaşıp geri döner. Harfler 6,4 saniyelik döngülerle farklı anlarda yükselir. Yıldızlar hafifçe parlar ve başlığın alt çizgisi bir kez çizilir. Otomatik hareketler alt sağdaki düğmeyle duraklatılabilir, bölüm ekran dışındayken durur ve sistemde hareket azaltıldığında başlamaz.
- [App Store hedefi](https://apps.apple.com/tr/app/wodue/id6827569088) korunuyor. [Önizleme ayarı](../../../../content/wodue/release.json) kapalı. Başlık sürüm belirtmiyor. Önizleme kopyaları yalnız Next.js sunucu bileşeninde tutuluyor. Staging ayarları ve noindex korunuyor.
- A2'den ayrı İstanbul, W ve D, logo ve tek W simgesi kullanıldı. İkon, favicon, Apple simgesi ve sosyal paylaşımda aynı W görseli kullanılır. Günün Kelimesi simgesinde sabit ve dekoratif 8 kullanıldı. Defter simgesinde sayaç yok. [Apple mağaza rozeti yönergeleri](https://developer.apple.com/app-store/marketing/guidelines/) temel alındı.
- İstenen 10 Unity ekranının tamamı alındı. Dosyalar örnek olarak etiketlendi. Ekranlar son mağaza yapısıyla fiziksel cihazda yeniden karşılaştırılmalı. Önizlemede gerçek sıralama, canlı maç veya satın alma gösterimi yok.

| WebP dosyası | WoDue projesinde `artifacts/qa/` altındaki kaynak |
| --- | --- |
| duel | theme-20261215/09-duel.png |
| daily | word-week-20261215/screens/daily-play.png |
| marathon | maraton-20261215/turnuva.png |
| hunt | word-week-20261215/screens/hunt-intro.png |
| last | theme-20261215/05-weekend.png |
| notebook | staging-feedback-20261216/notebook.png |
| practice | theme-20261215/07-practice.png |
| medals | word-week-20261215/screens/weekly-medals.png |
| hunt-win | word-week-20261215/screens/hunt-win.png |
| summary | theme-20261215/10-summary.png |

## Server projesi için web yolları

Hedef host `wodue.kadirkasim.com`. C5-B izin listesi korundu. Middleware’de yalnız WoDue dil varsayılanı değişti. Demo bağlantılarının # ile başlayan bölümleri tarayıcı içinde işlenir. Bu dal tek başına yayına alınmamalı. Web kuralları yalnız ilgili host ve aşağıdaki yollar için geçerli.

| Yöntem | Yol | İşlev |
| --- | --- | --- |
| GET, HEAD | `/`, `/support`, `/privacy`, `/delete-account` | Dil seçilen sayfalar. `?lang=tr` ve `?lang=en` korunur. |
| GET, HEAD | `/robots.txt`, `/sitemap.xml`, `/opengraph-image`, `/app-ads.txt` | Mevcut site çıktıları |
| GET, HEAD | `/_next/static/*`, `/media/wodue/icon.png` | Derlenmiş JS, CSS, görseller, fontlar ve mevcut uyumluluk simgesi |
| POST | `/api/locale` | Mevcut dil seçimi. Yalnız aynı host, HttpOnly `locale` çerezi, Domain yok. |

- Görseller, rozetler ve Nunito fontları statik içe aktarımla `/_next/static/media/` altında sürümlenir. Çalışma anında sosyal kart için `public/media/wodue/a3/w-og.png` pakette kalmalı. Ham medya dizinine, `/_next/image` yoluna veya genel `/api/*` kuralına ihtiyaç yok. A2 HTML ve teslim dosyaları web paketine girmez.
- Mevcut Host, Origin ve dil ayrımı korunmalı. Oyun kimlik bilgileri ve oturum çerezleri web’e aktarılmamalı. Dile bağlı sayfalarda paylaşımlı önbellek kapalı. Yerel ve staging sürümü noindex. Yeni servis, veritabanı, analiz sağlayıcısı, gizli anahtar, port veya DNS gereksinimi yok.
- `/health`, `/v1/*`, `/v2/auth/refresh`, `/api/words/*`, `/assets/email/wodue-logo-v1.png`, `/v1/ads/levelplay/callback` ve `/v1/ads/levelplay/callback/android` oyun tarafında kalmalı. Apple, Google, satın alma, reklam, sözlük, oturum ve maç yolları korunmalı. Yönetim, davet, bilinmeyen yollar ve API hostları web’e açılmamalı. Yerel 404 yalnız web katmanının bu yolları reddettiğini gösterir.
- `kadirkasim.com/wodue` ve üç alt sayfası, `/games/wodue` ile destek ve gizlilik yönlendirmeleri sorgularıyla birlikte korundu. Server ekibi güncel birleşik yapıda izin listesini, iki API adresini, web ve oyun ölçümlerinin ayrımını ve yalnız web kurallarını geri alma olanağını ayrıca doğrulamalı. Gateway, Caddy ve gerçek API bu çalışmanın dışında kaldı.

## Değişen dosyalar ve birleşim

- `src/sites/wodue/` içinde Home ve Document güncellendi. Layout, Navigation, MotionToggle, Games, Demo, demoGame, dictionary, Hunt, Zoom, copy, media ve ürüne özel CSS modülleri eklendi.
- `content/wodue/` ve `content/tr/wodue/` altında a3, games, demo, hunt ve preview JSON dosyaları ile tek `content/wodue/release.json` eklendi. İki dildeki support, privacy ve delete-account metinleri onayla güncellendi. Eski landing içeriği korunuyor.
- `public/media/wodue/a3/` içinde A2 katmanları, on ekran, beş oyun simgesi, Defter simgesi, lig çizimleri, Türkçe mağaza rozeti, W paylaşım simgesi, Nunito WOFF2 dosyaları ve lisansı bulunuyor. Mevcut İngilizce rozet `public/badges/app-store-us.svg` üzerinden gelir. Düello için `Assets/WoDue/Art/UI/Home162/products.png` içindeki `pair` görselinin [V ve S harfli web uyarlaması](#duello-vs) kullanıldı. Diğer oyun çizimlerinin kaynak dizinleri `Assets/WoDue/Art/UI/WordExperience/` ve `Assets/WoDue/Art/UI/ProfileFlow/`.
- Ortak dosyalarda yalnız WoDue koşulu eklendi. `src/app/layout.tsx` sayfa iskeletini ve simgeyi seçer. `src/sites/shared/metadata.ts` WoDue ana sayfasını tanımlar. `src/app/opengraph-image.tsx` WoDue için W görselini okur. `src/middleware.ts` WoDue için ilk dili belirler. `tests/sites.py` dil kontrollerini, `docs/multisite.md` varsayılanı açıklar. C5-B’de layout, metadata ve `tests/sites.py` için bağımsız Solitaire Friends düzenlemeleri var. Teslim arşivi için önceki Server yayınındaki birleşik düzen kullanıldı. C5-B’nin kaydedilmemiş sürümü bu testlere dahil edilmedi.
- `tests/preview-wodue.mjs`, `tests/wodue.cjs`, `tests/wodue-demo.cjs`, `tests/wodue-motion.cjs`, `tests/wodue-game.mjs`, `tests/wodue-routes.py` ve `docs/mockups/wodue/A3/` yerel inceleme içindir. Global stiller, yönlendirme, Docker ve bağımlılık dosyaları değişmedi.

## Doğrulama sonuçları

| Yerel kontrol | Sonuç |
| --- | --- |
| Node 22.21.1, TypeScript, Next.js 15.5.24 üretim derlemesi, `git diff --check` | Geçti |
| C5-A Solitaire yasal içeriklerinin salt okunur karşılaştırması | Fark yok |
| Docker Desktop, Mac üzerinde linux/amd64, iki ürün açık | 93 geçti |
| Yalnız WoDue, yalnız Solitaire Friends | 7 + 7 geçti |
| 18 korunan veya kayıt dışı yol × 3 yöntem × 2 yerel giriş | 108 gövdesiz 404. HTML ve Location başlığı yok. |
| 9 web yolu ve dosyası | GET ve HEAD başarılı, POST reddedildi. Staging noindex. |
| Ana site, Kanvra, eski WoDue ve Solitaire sayfaları | İki dilde 24 sayfa isteği ve sorguyu koruyan 6 yönlendirme geçti. |
| Mac Chrome, 320, 390, 768, 1280 ve 1440 CSS piksel | 4 sayfa × 2 dil × 5 genişlik. Yatay taşma yok. Klasik klavye dışındaki denetimlerin dokunma alanı en az 44 × 44 piksel. |
| Türkçe Q klavye | Üç sıra, tuş sırası, kaydırma olmadan yerleşim ve büyük tuş seçeneği denetlendi. Dar ekranda 12 tuşun aynı sıraya sığması için klasik görünümde tuşlar en az 24 piksel genişliğinde ve 44 piksel yüksekliğinde. A+ ile açılan büyük tuşlarda her iki boyut da en az 44 piksel. |
| Açılış animasyonu | Beş genişlik × iki dil. Silüet ve taş hareketi, duraklatma, klavyeyle devam, otomatik durma ve azaltılmış hareket kontrolü geçti. Düğme karakterleri örtmüyor. |
| Açık menü, oyunlar, yedi harfli set, sonuç, Defter, ödüller, SSS | 320 ve 768 pikselde iki dilde ek yerleşim sınamaları geçti. |
| Eski ve yeni WoDue belgeleri | Üç sayfa, iki dil ve iki hostta 12 içerik kontrolü geçti. Eski adreste ayrıca 320, 390 ve 1440 pikselde 18 tarayıcı kontrolü geçti. |
| İnceleme metinleri | Üretim derlemesinde ilk HTML, görünür metin ve tarayıcıya sunulan `_next/static` dosyalarında eski rozet notları ve sürüm önizleme satırı yok. |
| Varsayılan dil | Dört ürün sayfasında Türkçe ilk HTML. İngilizce tarayıcıda da ilk açılış Türkçe. Sorgu ve çerez öncelikleri, kayıtlı EN tercihi denetlendi. |
| Oyun kuralları | Node testlerinin 14’ü geçti. Türkçe alfabe, tekrarlanan harfler, yanlış ve tekrar tahminler, süre sınırı, skor, rekor, ipuçları ve yıldızlar denetlendi. Üç Son Hamle örneği de yerel sözlükte tek çözümlü. |
| Oynanabilir demolar | Beş genişlikte iki dilde ekran kontrolleri geçti. 390 ve 1440 pikselde dört Düello seti, Maraton’da seri kaybı ve rekor, örnek günlük kelime, üç Son Hamle tahtası ve tekrar oynama tarayıcıda denendi. Zaman aşımı tarayıcı saati ilerletilerek sınandı. Harf Avı için dokunma, sürükleme ve klavye kontrolleri korundu. |
| Doğrudan geçiş | İngilizce tarayıcıyla ilk açılış, beş demo ve öğretici ayrı oturumlarda çalıştı. Açılış ekranı yerinde kaldı. İlk açılışta, öğreticide ve Harf Avı’nda sözlük paketi yüklenmedi. Diğer dört oyun ilk harfi aldı ve yerel listeyi yükledi. |
| Ana sayfanın ilk HTML çıktısı | Bir H1, beş seçim, yerelleştirilmiş başlık ve açıklama. Favicon ve resim açıklamaları denetlendi. |
| TR ve EN, 390 ve 1440 | Beş oyun, gerçek ekranların büyütülmesi, dört örnek set, LAMA renk sırası, geri alma, ipucu, cevap, tekrar, Defter görünümleri, ligler, yedi soru, mobil menü ve Escape geçti. |
| Giriş ve erişilebilirlik | Dokunma ve sürükleme emülasyonu, fare, klavye, görünür odak, odak dönüşü, içerik atlama, normal ve azaltılmış hareket. Canlı bölgeler eklendi. Fiziksel iOS ve VoiceOver testi yapılmadı. |
| Dil ve bağlantılar | 304 bağlantı tıklamasında hedef denetlendi. Yerel sayfa geçişleri ve dört sayfada dil değiştirme ayrıca denendi. App Store, sağlayıcı, imza ve mailto hedeflerinde dışa geçiş engellendi. Mağazaya istek veya e-posta gönderilmedi. |
| Tarayıcı trafiği | Başarısız görsel, konsol hatası, oyun veya beklenmeyen dış istek gözlenmedi. |

### Yerel testi tekrarlama

C5-D kökünde Node 22.21.1 ve proje kilit dosyası kullanıldı. Önizleme test yardımcısı yalnız 127.0.0.1 üzerinde Next standalone çıktısına WoDue Host başlığını verir. İç port 15367, tarayıcı portu 15366. Her ikisi de geçici ve yereldir. Çalışan önizleme varsa ikinci bir kopya başlatmayın.

```sh
npm ci
node_modules/.bin/next typegen
node_modules/.bin/tsc --noEmit --incremental false
WEB_STAGE=staging WEB_PRODUCTS=wodue npm run build
node tests/preview-wodue.mjs 15366
```

İkinci terminalden aşağıdaki kontroller çalıştırılabilir. Tarayıcı testi Mac’teki Chrome’u ve mevcut Codex ortamındaki Playwright paketini kullanır. Projeye test bağımlılığı eklenmedi. Chrome testi A3 görüntülerini yeniden kaydeder.

```sh
node --test tests/wodue-game.mjs
python3 -B tests/wodue-routes.py 15366
export NODE_PATH="$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules"
node tests/wodue.cjs 15366
node tests/wodue-demo.cjs 15366
node tests/wodue-motion.cjs 15366
```

Üç ürün seçeneği için [ortak yerel test yönergesi](../../../multisite.md) uygulandı. Docker Desktop yerel test kapsayıcıları kapatıldı. Yerel tarayıcı önizlemesi çalışıyor.

## Apple incelemesi öncesi içerik kontrolü

**16 Aralık 2026.** Ürün sahibinin talebi üzerine Türkçe ve İngilizce destek, gizlilik ve hesap silme belgeleri birlikte güncellendi. Bu denetim Mac’teki kaynakları ve yerel derlemeyi kapsıyor. Üretim sunucusunda, gerçek hesapta veya App Store Connect’te işlem yapılmadı.

| Belge | Türkçe | English |
| --- | --- | --- |
| Destek | [Metin](../../../../content/tr/wodue/support.md) · [Önizleme](http://127.0.0.1:15366/support?lang=tr) | [Text](../../../../content/wodue/support.md) · [Preview](http://127.0.0.1:15366/support?lang=en) |
| Gizlilik | [Metin](../../../../content/tr/wodue/privacy.md) · [Önizleme](http://127.0.0.1:15366/privacy?lang=tr) | [Text](../../../../content/wodue/privacy.md) · [Preview](http://127.0.0.1:15366/privacy?lang=en) |
| Hesap silme | [Metin](../../../../content/tr/wodue/delete-account.md) · [Önizleme](http://127.0.0.1:15366/delete-account?lang=tr) | [Text](../../../../content/wodue/delete-account.md) · [Preview](http://127.0.0.1:15366/delete-account?lang=en) |

### Kaynaklarla doğrulanan düzeltmeler

- **Mağaza ve ödeme.** Ana sayfadaki iki eski sürüm notu ve önizleme etiketi kaldırıldı. Rozetlerin hedefi aynı. İnceleme veya genel erişim tarihi ilan edilmiyor. Test ödemelerinde ayrı bakiye iddiası çıkarıldı. [ApplePurchaseService.cs](/Users/kadirkasim/Development/Games/WoDue/Server/src/WoDue.Api/Purchases/ApplePurchaseService.cs) teslimat ve doğrulama akışını gösteriyor.
- **Hesap ve erişim.** [GameView.cs](/Users/kadirkasim/Development/Games/WoDue/Assets/WoDue/Presentation/GameView.cs), [AccountScreenView.cs](/Users/kadirkasim/Development/Games/WoDue/Assets/WoDue/Presentation/AccountScreenView.cs) ve [iki aşamalı onay kaydı](/Users/kadirkasim/Development/Games/WoDue/docs/cursor/reports/UI990-ACCOUNT-SOCIAL-CONFIRM-DELIVERY.md) incelendi. Üç sayfada da Profil veya Ayarlar üzerinden Hesabım ekranına gidiş ve iki onay düğmesi açıklanıyor. Misafir hesabı uygulamadan silinebilir. Erişim kaybında destek ve sahiplik doğrulaması korunuyor. Bu ayrım [Apple’ın hesap silme açıklamasıyla](https://developer.apple.com/help/app-review/guideline-reference/5-1-1-account-deletion) karşılaştırıldı.
- **Yerel ve çevrimiçi kayıtlar.** [WordPlay.cs](/Users/kadirkasim/Development/Games/WoDue/Assets/WoDue/Application/WordPlay.cs), [DailyService.cs](/Users/kadirkasim/Development/Games/WoDue/Server/src/WoDue.Api/Daily/DailyService.cs), [SoloEndpoints.cs](/Users/kadirkasim/Development/Games/WoDue/Server/src/WoDue.Api/Solo/SoloEndpoints.cs), [silme sonrası yerel temizlik](/Users/kadirkasim/Development/Games/WoDue/Assets/WoDue/Infrastructure/ConfirmedDeletionCleanup.cs) ve [cihaz dosyaları](/Users/kadirkasim/Development/Games/WoDue/Assets/WoDue/Infrastructure/LocalDataWipe.cs) esas alındı. Hesaba erişim ile Defter, Harf Avı, Son Hamle ve Antrenman kayıtlarının aktarılması ayrıldı. Günlük tur ve Turnuva için sunucuya giden tahminler belirtildi. Son Hamle kodu ile tam davetin içeriği ve [QR taramasında kameranın kullanımı](/Users/kadirkasim/Development/Games/WoDue/Assets/WoDue/Editor/IosFriendQrPostprocessor.cs) açıklandı.
- **Silme ve saklama.** [Hesap silme kodu](/Users/kadirkasim/Development/Games/WoDue/Server/src/WoDue.Api/Account/AccountDeletionService.cs) ve [4 Aralık etkinleştirme raporu](/Users/kadirkasim/Development/Games/WoDue/docs/cursor/reports/REL1008-PRODUCTION-RETENTION-ACTIVATION-DELIVERY.md) karşılaştırıldı. Ekonomi ayrıntılarının silinmesi, tekrar teslimi önleyen özet, kalabilen maç ve iade kayıtları ile geri yükleme için ayrı silme kaydı açıklandı. 24 aylık eşik tamamlanan silmeden itibaren Google Play iade durumu ile oyuncu arasındaki bağa ve varsa kalan hak tanımlama kayıtlarına özgü. Önceki oturumun tek yönlü özetinin en fazla 60 günlük geçerliliği giriş hakkı sağlamıyor. [Kayıtlı elle alınan ve geçiş yedekleri](/Users/kadirkasim/Development/Games/WoDue/Server/scripts/privacy-retention/PRODUCTION-MANUAL-BACKUPS.md) için 30 günlük hedef ve en son doğrulanmış yedeğin korunması açıklandı.
- **Sağlayıcılar.** [Paket kaydındaki](/Users/kadirkasim/Development/Games/WoDue/Packages/manifest.json) Unity IAP 5.4.4, [Unity’nin 5.4 ve sonraki sürümlere ilişkin açıklamasıyla](https://docs.unity.com/en-us/iap/privacy-and-consent/overview) karşılaştırıldı. IAP hizmet günlüklerinin süresi 30 gün olarak düzeltildi. İşlem kimlikleri ve gelir kayıtlarının farklı süreleri olabilir. Yaklaşık ülke çıkarımı eklendi. [Unity oyuncu gizliliği](https://unity.com/legal/game-player-and-app-user-privacy-policy), IAP ve [Google gizliliği](https://policies.google.com/privacy?hl=tr) bağlantıları ürün sayfasında denetlendi.
- **Reklam ve tercihler.** [Google UMP istemcisi](/Users/kadirkasim/Development/Games/WoDue/Assets/WoDue/Infrastructure/CmpUmp/GoogleMobileAdsUmpClient.cs), [izin kararları](/Users/kadirkasim/Development/Games/WoDue/Assets/WoDue/Infrastructure/AdConsentPurposePolicy.cs) ve [iOS reklam derlemesi](/Users/kadirkasim/Development/Games/WoDue/docs/cursor/reports/IOS-ADS-2.0-1026-20261216.md) incelendi. Tüm reklamların aynı ayarla sunulduğu iddiası kaldırıldı. Koşula bağlı [UMP seçenekleri](https://developers.google.com/admob/ios/privacy) ve [Apple takip izni](https://developer.apple.com/documentation/apptrackingtransparency) ayrı açıklandı. WoDue sitesinde portföy sitesinin analitik açıklaması yerine [dil tercihinin saklanması](../../../../src/app/api/locale/route.ts) ve örnek turun davranışı anlatılıyor.
- **Ligler.** Haftalık ödüllerde eşit puan veya seri için verilen ödül iki dilde açıklanıyor. Bu metin değişikliği oyunun sıralama veya ödül kurallarını değiştirmiyor.

### Apple’a göndermeden önce kalan kontroller

1. Uygulama [gizlilik bağlantısında](/Users/kadirkasim/Development/Games/WoDue/Assets/WoDue/Presentation/EmailPrivacyNoticeView.cs) hâlâ `https://kadirkasim.com/wodue/privacy?lang=tr` adresini kullanıyor. [Mağaza metni notlarındaki](/Users/kadirkasim/Development/Games/WoDue/docs/cursor/reports/IOS-2.0-STORE-COPY-20261216.md) adresler de ana alan adına ait. Ortak web yayınına hem ürün sayfalarını hem eski WoDue adreslerindeki güncel belgeleri dahil edin. App Store Connect’teki gerçek URL alanlarını ve sitenin dışarıdan erişimini yayın sonrasında doğrulayın. [Apple inceleme yönergeleri](https://developer.apple.com/app-store/review/guidelines/) 2.1, 2.3 ve 5.1.1 bu kontrolün referansıdır.
2. Son imzalı sürümde destek ve gizlilik adreslerinin açıldığını, iki menüden hesap silme ekranına erişimi, izin seçeneklerini ve mağaza gizlilik beyanlarıyla kullanılan SDK’ların eşleşmesini kontrol edin. Bu çalışmada fiziksel cihazda silme, ödeme veya giriş denenmedi. Metinler kod ve belge karşılaştırmasıdır. Apple onayı ya da hukuki uygunluk garantisi verilmez.
3. Server projesi son yayınla birleştirilmiş ve yerelde sınanmış arşivi kullanarak web ve API yönlendirmelerini ayrıca doğrulamalı. C5-B’deki kaydedilmemiş dosyalar bu yayının dışında.

<a id="duello-vs"></a>

## Düello simgesi · VS

Yerleşik ImageGen ile yalnızca web simgesi için V ve S harfleri kullanıldı. Unity kaynağı değişmedi. [WebP simge](../../../../public/media/wodue/a3/duel-icon.webp) · [Seçim ekranı](Oyunlar.png)

Uygulanan görsel düzenleme komutu

> Edit only the two letters on this transparent WoDue game icon. Replace the left “A” with uppercase “V” and the right “B” with uppercase “S”. Keep exactly the same two glossy purple tiles, overlap, angles, bevels, white rounded bold raised type, letter size, lighting, colors, shadows and silhouette. Center each new letter on its respective tile, following the original tilt. The only text must read “V” on the left and “S” on the right. Match the original tight 256:200 landscape framing, with both tiles fully visible. Preserve real alpha transparency. No background or new decoration.
