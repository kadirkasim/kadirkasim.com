# WoDue web güncellemesini yayımla

Server projesinde yalnız WoDue’nun mevcut web sürümünü güncelle. Aşağıdaki kontroller geçtiğinde, Server projesinin yayın yetkisi ve kuralları kapsamında geçişi yap. Önce çalışma durumunu ve riski kontrol et. Bir uyumsuzluk bulursan canlıyı değiştirmeden dur ve somut engeli bildir. Canlıya geçtikten sonra hata görürsen geri dönüş planını uygula.

## Kaynağı doğrula

Server kökü `/Users/kadirkasim/Development/Server`. Varsa ilgili AGENTS.md dosyalarını, ardından `docs/WODUE-WEB-C5D.md`, `docs/C-URUN-ADRESLERI-VE-WEB.md`, `docs/SOLITAIRE-WEB-3.0.md`, `products/wodue/production/web/{compose.yaml,check.py}` ve `infrastructure/ingress/Caddyfile` dosyalarını oku. İlk geliştirme görevini anlatan `docs/handoffs/WODUE-WEB-C5D.md` içindeki eski topolojinin yerini 16 Aralık 2026 saat 11.44 TSİ tarihli yayın kaydı aldı. Gerçek durumu ayrıca doğrula.

Web kaynağını salt okunur tut. Mac’te aşağıdaki teslimi kullan.

```sh
WEB='/Users/kadirkasim/.codex/worktrees/web-c5d/kadirkasim'
ARCHIVE="$WEB/dist/wodue-web-bf7777875e8a.tar.gz"
(cd "$WEB" && shasum -a 256 -c docs/wodue/release.sha256)
```

- Beklenen arşiv SHA-256 değeri `bf7777875e8aac95f02f142d977b6e25a7e045e698231df7d3e65aa333e1b8fd`. Farklıysa dur. `$WEB/docs/wodue/YAYIN-KONTROLU.md`, `release-manifest.json` ve `static-audit.json` dosyalarını oku.
- Kaynak paketi Server’ın yeni, boş bir yayın dizinine güvenli biçimde aç. İçindeki `build/` kökünde `shasum -a 256 -c "$WEB/docs/wodue/build.sha256"` çalıştır. 244 dosyayı ve ek dosya olmadığını doğrula. Derleme bağlamı bu `build/` dizini. Arşivi, test raporlarını veya kaynakları HTTP üzerinden sunma.
- Paket, önceki `artifacts/ops/wodue-web-20261216-live/merged.tar.gz` kaynağını temel alır. Önceki SHA-256 değeri `5596c74ffac665745923beece7aa7ff0f4d263f7f760fd69bcf3d764919830cf`. Fark 18 uygulama dosyası ve 7 test dosyası. Solitaire Friends 3.0, ana site, eski WoDue belgeleri ve ürün belgeleri korunuyor. C5-B, C5-D, Git HEAD veya eski birleştirme betiğinden tekrar paketleme. Başka çalışma alanına yazma.
- Canlı sürüm veya kaynak daha yeniyse üzerine yazma. Gerekli farkları ve yeniden doğrulama ihtiyacını raporla. Yeni bağımlılık, API, veritabanı, kalıcı servis, dış port, DNS, SSL, mağaza, oyun, metin değişikliği veya GitHub/Vercel gönderimi yapma.

## Ön kontrol ve geri dönüş

1. Çalışan imaj kimliklerini, yapılandırma özetlerini, servislerin başlangıç ve yeniden başlatma durumunu kaydet. Beklenen WoDue web projesi `wodue-web-production`, servis `web`, imaj `kadirkasim-web:wd-5596c74ffac6`, yalnız `127.0.0.1:5322`, `WEB_STAGE=production`, `WEB_PRODUCTS=wodue`. Ana site ve Solitaire Friends 5321’de. Ortak staging 5320, oyun 5281, oyun staging 5280. Bu servisleri ve yönetim panellerini değiştirme veya yeniden başlatma.
2. Değişiklikten önce iki oyun adresinin güvenli ve salt okunur kontrollerini, web, ana site, eski belgeler ve Solitaire kontrollerini çalıştır. Durum, içerik türü ve yönlendirme davranışını kaydet. Geçiş öncesinden başlayarak oyun sağlığını ve web erişimini ayrı izle. Oyuncu bilgisi, çerez ve anahtar kaydetme.
3. Çalışan web imajını, kaynak ve statik dosyalarını, Compose, giriş yapılandırması ve katalog kayıtlarını doğrulanmış biçimde yedekle. Sadece bu güncellemeyi geri alan bir dönüşü hazırla ve izole ortamda sına. Hedef güncellemeden hemen önce **yayında çalışan WoDue sitesi**. İlk kurulumdaki `wodue-web-20261216-live/rollback.sh` siteyi kapatır. Onu çalıştırma.

## İzin verilen trafik

- `wodue.kadirkasim.com` üzerinde yalnız GET ve HEAD ile `/`, `/support`, `/privacy`, `/delete-account`, `/robots.txt`, `/sitemap.xml`, `/opengraph-image`, `/app-ads.txt`, `/media/wodue/icon.png` ve `/_next/static/*`. Tek web yazma yolu mevcut `POST /api/locale`. Host, Origin denetimi, 8 KB sınırı, yalnız bu hosta ait Secure, HttpOnly, SameSite=Lax dil çerezi ve dile göre değişen sayfalarda no-store kalsın. Yalnız web’e gönderilen isteklerden oyun kimlik bilgilerini ayıkla. Web ve oyun ölçümlerinin ayrımını, `log_skip`, `@wdSite` ve `@wdLanguage` kurallarını koru.
- `wodue.kadirkasim.com` ve `wodue-api.kadirkasim.com` üzerindeki oyun trafiği aynı mevcut API’ye gitmeli. `/health`, `/v1/*`, `/v2/auth/refresh`, `/api/words/*`, `/assets/email/wodue-logo-v1.png`, `/v1/ads/levelplay/callback` ve `/v1/ads/levelplay/callback/android` dahil mevcut kurallara, yöntemlere ve başlıklara dokunma. Oyun isteklerine web HTML’i veya 3xx dönmemeli. Apple, Google, reklam, satın alma, oturum, sözlük ve maç akışları korunmalı. Canlıya deneme girişi, satın alma, bildirim, reklam geri çağrısı veya başka oyun yazma isteği gönderme. Negatif yöntem testlerini sadece izole sahte hedefle yap.
- Yönetim, davet, staging ve bilinmeyen yollar web’e düşmesin. Genel `/api/*`, `/_next/*`, medya veya ana sayfaya dönüş kuralı açma.
- `kadirkasim.com/wodue` ana sayfasını ve `/games/wodue`, `/games/wodue/support`, `/games/wodue/privacy` yönlendirmelerini sorgu parametreleriyle koru. `@wdDocuments` ile 5322’ye giden `/wodue/support`, `/wodue/privacy`, `/wodue/delete-account` adreslerini iki dilde doğrula. Uygulama özellikle `https://kadirkasim.com/wodue/privacy?lang=tr` bağlantısını kullanıyor.

## Adayı sınayıp geçişi yap

1. Paketin Dockerfile ve kilit dosyasıyla linux/amd64 için benzersiz etiketli imaj oluştur. Eski etiketi koru. Sunucudaki kısıtlı kullanıcı, salt okunur dosya sistemi, kaynak sınırları, sağlık kontrolü ve yalnız yerel dinleme ayarları kalsın. Geçici, dışarıya kapalı bir ortamda çalıştır. Staging’de noindex ve canlıda doğru indeksleme davranışını ayır. Ortak canlı servisin ürün seçimini değiştirme.
2. Son imajın `.next/static` yollarını ve SHA-256 değerlerini çalışan 5321 ve 5322 ile karşılaştır. Aynı yolda farklı içerik varsa dur. Eski 5322’ye özgü dosyaları açık sekmeler için aynı URL ve içerikle sunmaya devam et. Bunu eski ve yeni dosyaları çakışmasız birlikte sunarak doğrula. Sadece eski yol kurallarını bırakmak yeterli olmaz.
3. Ana hosttaki `@wdChunks` listesini gerçek imajlara göre yeniden hesapla. Mevcut yolları ve eski belgelerin 5321’de bulunmayan yeni bağımlılıklarını tam yollarıyla kapsa. Ana hostun diğer statik trafiğini 5321’de bırak. Yerel örnekte 9 eski dosyanın korunması ve 5 yeni belge bağımlılığının karşılanması gerekiyor. Derleme kimlikleri değişebilir. JSON listesini doğrudan yapılandırmaya yapıştırma. WoDue hostunda ilk etkileşimle gelen sözlük JS dosyasını da doğrula.
4. Gerekli en küçük giriş farkını incele ve doğrula. İzole geçitte web ve oyun ayrımını test et. `check.py --gateway` içindeki 418 yalnız sahte hedefe ayrılmış yerel prova için. Üretim kurallarına 418 ekleme. Eski ve yeni statik dosyaları, iki dilde dört sayfayı, altı eski belgeyi ve bunların kaynaklarını kontrol et. Önceki sekmelerin ve geri dönüşün çalıştığını görmeden geçme.
5. Tüm kontroller geçerse yalnız WoDue web imajını ve gerekiyorsa ona özel kesin statik yolları planlı biçimde değiştir. Yeni HTML sunulmadan bağımlılıkları hazır tut. Giriş ayarı değişirse önce doğrula ve kesintisiz yeniden yükle. Diğer ürünlerin servislerini, oyun kurallarını ve ortak ağı koru.
6. Geçişten hemen sonra ve birkaç dakika izleme sonunda gerçek adresleri tekrar doğrula. Mac’te Server kökünde `SSL_CERT_FILE=/etc/ssl/cert.pem python3 -B products/wodue/production/web/check.py` çalıştır. İki API adresindeki güvenli okumaları önceki sonuçlarla, ana site, www, Solitaire Friends, eski belgeler ve çalışan servisleri başlangıç kaydıyla karşılaştır.
7. Temiz tarayıcıda İngilizce tarayıcı diliyle bile ilk açılış Türkçe olmalı. Kayıtlı EN korunmalı, geçerli `?lang=tr|en` öncelikli olmalı. Düello seçili ve kuralları açık, Maraton ikinci olmalı. Beş demoyu, Türkçe Q klavyeyi, A+ seçeneğini, animasyonu durdurmayı ve azaltılmış hareketi dene. Düello’da KEDİ ile ilk setin +100 puan verdiğini, sözlüğün gerçekten yüklendiğini ve demoların oyun API’sine istek göndermediğini doğrula. App Store hedefi `6827569088`. Canonical, paylaşım görseli, robots, sitemap ve app-ads.txt kontrollerini yap.
8. Oyun trafiğinde fark, HTML veya 3xx, bozuk belge, eksik dosya, 5xx, çalışmayan demo veya diğer üründe gerileme varsa yalnız bu güncellemeyi geri al. Önceki çalışan web imajı ve uyumlu giriş kurallarını geri getir. Kontrolleri yeniden çalıştır.

Sonucu Türkçe bildir. TSİ zaman aralığını, kaynak özetini, eski ve yeni imajı, değişen dosya ve kuralları, test sayılarını, iki API’nin karşılaştırmasını, izleme sonuçlarını, yedek ve güvenli geri dönüş yolunu, varsa kalan riski ve doğrulanamayan adımları yaz. Server kayıtlarını ve yerel yapılandırma kopyalarını gerçekleşen sonuçla eşleştir. Kullanıcıya bağlantıları ver. Apple onayı ya da gerçek ödeme testi yapıldığı sonucunu çıkarma.
