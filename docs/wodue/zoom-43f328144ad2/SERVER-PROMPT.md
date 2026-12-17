# Server görevi · WoDue görsel büyütme düzeltmesi

Server projesinde `43f328144ad2` adayının yayın öncesi doğrulamasını yap. **Bu dosya yayın yetkisi vermez.** Şimdilik yalnız Mac üzerinde yeni ve yalıtılmış bir test dizininde çalış. Canlıya veya uzak sunucuya bağlanma, oyun API’sine istek gönderme. Mevcut proje dosyalarına, arşivlere, yedeklere, eski test sonuçlarına, yapılandırmalara ve çalışan servislere dokunma. Önceki sürümlerin geçiş ya da geri alma betiklerini çalıştırma.

## Doğru teslim

- Server kökü `/Users/kadirkasim/Development/Server`. Yerel proje yönergelerini, `docs/WODUE-WEB-C5D.md`, `docs/SOLITAIRE-WEB-3.0.md`, `artifacts/ops/wodue-web-bf7777875e8a/RAPOR.md` ve aynı dizindeki `WEB-EKIBINE.md` dosyalarını oku.
- 16 Aralık 2026 tarihli son kayıtta etkin WoDue web imajı `kadirkasim-web:wd-5596c74ffac6`. İlk tıklama kaybı görülen `bf7777875e8a` yayımlanmadı. Eski yayına hazırlık talimatlarını bu iş için kullanma.
- Yeni kaynak SHA-256 değeri `43f328144ad28982a788fa9c43022ee64dc044aeb6546dbdb3a958a32a1c1f2f`. Aşağıdaki yollar Mac üzerindedir. `OUT` yeni, boş ve sadece test için ayrılmış dizin olsun.

```sh
set -eu
WEB='/Users/kadirkasim/.codex/worktrees/web-c5d/kadirkasim'
RELEASE="$WEB/docs/wodue/zoom-43f328144ad2"
ARCHIVE="$WEB/dist/wodue-web-43f328144ad2.tar.gz"
(cd "$WEB" && shasum -a 256 -c "$RELEASE/release.sha256")
test "$(shasum -a 256 "$ARCHIVE" | cut -d ' ' -f 1)" = '43f328144ad28982a788fa9c43022ee64dc044aeb6546dbdb3a958a32a1c1f2f'
OUT="$(mktemp -d "${TMPDIR:-/tmp}/wodue-43f328144ad2.XXXXXXXX")"
tar -xzf "$ARCHIVE" -C "$OUT"
(cd "$OUT/build" && shasum -a 256 --quiet -c "$RELEASE/build.sha256")
```

`$RELEASE/YAYIN-KONTROLU.md` ve `$RELEASE/static-audit.json` dosyalarını oku. Önceki sonuçları `$RELEASE/test-results.json` içinde bulabilirsin. Tam dosya kümesini doğrula. 245 normal dosya olmalı, fazladan dosya veya sembolik bağlantı bulunmamalı. `release-manifest.json` eski 230 dosyalı birleşik kaynakla 28 farkı, `zoom-delta.json` yayımlanmayan 244 dosyalı adayla 3 farkı gösterir. Önceki 25 fark değişmeden taşındı. Ek farklar yalnız `Zoom.tsx`, `Zoom.module.css` ve `tests/wodue-zoom.cjs`. Özgün `tests/wodue.cjs` SHA-256 değeri `cd0e498d525193e6e35b1ee8ece528afb8c1b692666e6b1f19d14c431683a9fd`. Herhangi bir uyumsuzlukta dur ve bildir.

## Yalıtılmış kabul

1. Yalnız açılan `build/` içeriği, mevcut Dockerfile ve kilit dosyasını kullan. C5-B veya C5-D dalından tekrar birleştirme yapma. Yeni yerel etiketle linux/amd64 imajı üret. Sadece 127.0.0.1 üzerinde boş portlarda `WEB_STAGE=staging` kullan. Önce `WEB_PRODUCTS=wodue,solitaire-friends`, ardından `WEB_PRODUCTS=wodue` ve `WEB_PRODUCTS=solitaire-friends` seçimlerini sına. Hiçbir ortak ortamı açma veya değiştirme.
2. Önceki `browser/run.sh` akışını salt okunur örnek al. Test kopyasına yeni imaj kimliğini, dizini ve boş portları ver. Router için `tests/preview-wodue.mjs` içindeki yalnız yerel filtreyi kullan. Tarayıcı P portunda, Next P+1 portunda olmalı. Test çıktılarını yeni dizine yaz. Dış trafiği engelle.
3. Node 22 ile tip üretimi, TypeScript ve derlemeyi doğrula. `tests/wodue-game.mjs`, `sites.py`, `solitaire.py`, `wodue-routes.py`, `wodue-demo.cjs`, `wodue-motion.cjs`, ana site uyumluluğu ve iki tek ürün seçimini çalıştır. Ürün 3.0, portföy 2.2 ve her iki alan adındaki WoDue belgelerini koru.
4. İki ürün birlikte açıkken ve yalnız WoDue açıkken **özgün** `node tests/wodue.cjs P` ve **yeni** `node tests/wodue-zoom.cjs P` testlerini çalıştır. Özgün testin 524–538. satırlarını, 4000 ms sınırını ve 304 bağlantı kontrolünü değiştirme. `wait.diff` uygulama. Ek bekleme, zorla tıklama veya ikinci tıklamayla başarı sayma.
5. Yeni test her koşuda 64/64 geçmeli. 390 ve 1440 piksel, TR ve EN, destekten geçiş ve doğrudan açılış, normal ve geciktirilmiş JavaScript, tek tıklama, dokunma, Enter, boşluk ve Escape sonrası aynı düğmeye odak dönüşünü doğrula. Ayrıca `paired.cjs` dosyasını yeni bir test kopyasında, yalnız yerel 25386 portu boşsa bu portta veya test kopyasındaki yerel portu uyarlayarak çalıştır. Çıkış koduna ek olarak 16 ilk açılışın tümünün başarılı ve son satırın `first-click misses 0` olduğunu doğrula.
6. İlk HTML’de Düello seçili ve kuralları açık olmalı. Maraton ikinci, diğer üç oyun aynı sırada kalmalı. Dil sırası geçerli sorgu, geçerli host çerezi, Türkçe. Beş demoyu ve sözlüğün ilk etkileşimde tek kez yüklenmesini kontrol et. App Store hedefi `6827569088`. Ödeme, giriş, bildirim, reklam veya hesap işlemi deneme.

## Ayrı bir yayın onayından sonra kontrol edilecekler

Bu aşamayı mevcut görevde başlatma. Aşağıdaki notlar sonraki geçiş içindir.

- Geçiş sırasında gerçek 5321, 5322 ve yeni imajın `.next/static` dosyalarını yeniden çıkar. Aynı yoldaki farklı içerikte dur. Mac’teki sayılar ve yollar örnektir. `@wdChunks` için eski kesin yollarla yeni altı belge görünümünün 5321’de bulunmayan bağımlılıklarının birleşimini hesapla. `[section]` bölümünü Caddy eşleşmesinde gerçek köşeli parantezler olarak ele al. Hem düz hem `%5Bsection%5D` yazımlı GET ve HEAD isteklerini, yanıt türü ve GET özetleriyle sına. Açık sekmeler için önceki 5322 dosyalarını da gerçekten sun. Yayımlanmamış adayın dosyalarını canlı taban sayma. Sabit dosya sayılarına veya önceki betiklerdeki imaj kimliklerine güvenme.
- Yalnız `wodue-web-production` içindeki `web` servisi, `127.0.0.1:5322`, `WEB_PRODUCTS=wodue` hedeflenir. 5321 ana site ve Solitaire Friends, 5320 staging, 5281 ve 5280 oyunlar ile yönetim servisleri korunur. Yeni dış port, servis, API, veritabanı, DNS veya TLS değişikliği gerekmiyor.
- `wodue.kadirkasim.com` web izni GET ve HEAD için `/`, `/support`, `/privacy`, `/delete-account`, `/robots.txt`, `/sitemap.xml`, `/opengraph-image`, `/app-ads.txt`, `/media/wodue/icon.png` ve `/_next/static/*`. Tek web yazma yolu `POST /api/locale`. Host, Origin, 8 KB sınırı, hosta özel Secure ve HttpOnly dil çerezi, no-store, kimlik bilgisi ayrımı ve `log_skip` korunmalı.
- `wodue.kadirkasim.com` ile `wodue-api.kadirkasim.com` oyun trafiği aynı API’de kalmalı. `/health`, `/v1/*`, `/v2/auth/refresh`, `/api/words/*`, `/assets/email/wodue-logo-v1.png`, `/v1/ads/levelplay/callback` ve `/v1/ads/levelplay/callback/android` web’e düşmemeli. Oyun yanıtlarında web HTML’i veya 3xx bulunmamalı. Apple, Google, LevelPlay, oturum, sözlük, satın alma ve maç akışları, bilinmeyen yollar ve paneller korunmalı. Yazma yöntemi denemeleri yalnız sahte hedefle yalıtılmış provada yapılabilir.
- `kadirkasim.com/wodue`, `@wdDocuments` altındaki destek, gizlilik ve hesap silme adresleri, `/games/wodue` ve destek ile gizlilik yönlendirmeleri sorgularıyla kalmalı. Özellikle `https://kadirkasim.com/wodue/privacy?lang=tr` kontrol edilmeli.
- Olası geçişte yeniden doğrulanmış yedek, yalnız web’i önceki çalışan sürüme döndüren prova, iki API’nin güvenli okuma sonuçlarının önce ve sonra karşılaştırılması ve izleme gerekli. İlk yayın betiği siteyi kapatır. Durdurulan adayın geri alma betiği de bu paket için geçerli değildir.

**Bu görev yerel kabul raporuyla biter.** İmaj kimliğini, kaynak özetini, tüm koşu sonuçlarını ve açıklığa kavuşmayan konuları bildir. Yalnız kendi geçici test süreçlerini kapat. Yayın için ayrı kullanıcı talimatını bekle.
