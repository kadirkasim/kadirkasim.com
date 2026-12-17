# WoDue · İlk tıklama düzeltmesi

**16 Aralık 2026 · Yalıtılmış Mac kontrolleri geçti.** Teslim yalnızca kaynak ve doğrulama içindir. Canlı ortama bağlanılmadı ve yayın başlatılmadı.

[Server görev dosyası](SERVER-PROMPT.md) · [Yeni birleşik kaynak](../../../dist/wodue-web-43f328144ad2.tar.gz) · [Arşiv özeti](release.sha256) · [245 kaynak dosyası](build.sha256) · [Test kayıtları](test-results.json)

| Kaynak | SHA-256 |
| --- | --- |
| Son kayıtlı birleşik taban, 230 dosya | `5596c74ffac665745923beece7aa7ff0f4d263f7f760fd69bcf3d764919830cf` |
| Yayımlanmayan önceki aday, 244 dosya | `bf7777875e8aac95f02f142d977b6e25a7e045e698231df7d3e65aa333e1b8fd` |
| Yeni birleşik arşiv, 245 dosya, 5.644.689 bayt | `43f328144ad28982a788fa9c43022ee64dc044aeb6546dbdb3a958a32a1c1f2f` |

C5-D dizini `/Users/kadirkasim/.codex/worktrees/web-c5d/kadirkasim`. Kaynak arşivi `dist/wodue-web-43f328144ad2.tar.gz`. Git dışında tutulan arşivin doğrulaması C5-D kökünden `shasum -a 256 -c docs/wodue/zoom-43f328144ad2/release.sha256` ile yapılır. Arşivi yeni, boş bir dizine açıp `build/` içinden `shasum -a 256 -c /Users/kadirkasim/.codex/worktrees/web-c5d/kadirkasim/docs/wodue/zoom-43f328144ad2/build.sha256` çalıştırın. Paket içindeki tam kaynak kümesi denetlendi. Arşiv içinde yalnızca `build/` var.

## Sorun ve değişiklik

Destekten **Nasıl oynanır** bağlantısına geçince Düello öğreticisi ilk HTML’de zaten görünüyordu. Görselin üstündeki düğme de etkin görünüyordu. Tarayıcı henüz React olaylarını bağlamadıysa doğru hedefe giden tıklama sonuç vermiyordu. Dil bağlantısını veya bölüm odağını bekleyen teşhis değişikliğini uygulamadım.

[Önceki adaya göre ek üç fark](zoom-delta.json) aşağıda. [230 dosyalı tabana göre 28 fark](release-manifest.json) içinde önceki 25 farkın tamamı aynı kaynak özetleriyle duruyor. Toplam 15 ek ve 13 değişen dosya var. Silinen dosya yok.

| Dosya | Ek değişiklik |
| --- | --- |
| [Zoom.tsx](../../../src/sites/wodue/Zoom.tsx) | Görsel ve doğal boyutları korunuyor. Düğme ilk HTML’de yerel `disabled` durumunda. React bağlandıktan sonra etkinleşiyor ve büyütme simgesi o anda oluşturuluyor. Bekleme süresi veya ikinci tıklama yok. |
| [Zoom.module.css](../../../src/sites/wodue/Zoom.module.css) | Büyütme imleci yalnızca etkin durumda gösteriliyor. |
| [wodue-zoom.cjs](../../../tests/wodue-zoom.cjs) | Temiz tarayıcı oturumlarında hızlı geçiş ve geciken JavaScript ile ilk etkileşimi sınayan yeni test. |

İlk deneme sürümünde büyütme simgesi yalnız CSS ile gizlenmişti. Stil geç gelince simgenin erken göründüğü bir koşu yakalandı. Son pakette simge hazır olana kadar HTML’de yer almıyor. JavaScript hiç çalışmazsa görsel kalır ve düğme etkinleşmez. Hazır olmadan yapılan giriş daha sonra kendiliğinden oynatılmaz.

`Games.tsx`, dil kuralları, içerik, eski WoDue belgeleri, diğer ürünler, izin listesi, bağımlılıklar ve derleme ayarları önceki adayla birebir aynı. Özgün [wodue.cjs](../../../tests/wodue.cjs#L524) SHA-256 değeri `cd0e498d525193e6e35b1ee8ece528afb8c1b692666e6b1f19d14c431683a9fd`.

## İlk tıklamanın tekrarı

Mac’te yalnız 127.0.0.1 üzerinden Chrome kullanıldı. Her özgün deneme `/support?lang=tr` ile başladı. 390 pikselde menü, 1440 pikselde başlık kullanıldı. Kurallardaki `fieldset` görünür görünmez düğme bir kez tıklandı. `dialog img` için sınır 4000 ms olarak kaldı. Sonuçlar bu cihazdaki koşulara aittir.

| Aynı Mac’te yeniden çalıştırılan yol | Önceki aday | Yeni paket |
| --- | ---: | ---: |
| Özgün 524–538. satırlar, 390 px | 2/4 | 4/4 |
| Özgün 524–538. satırlar, 1440 px | 2/4 | 4/4 |
| Sağlanan `paired.cjs` hızlı ilk tıklama | 3/8 | 8/8 |
| Aynı karşılaştırma, yalnız teşhis için hazır olmayı bekleyen grup | 8/8 | 8/8 |

Ekli önceki [karşılaştırma kaydında](/Users/kadirkasim/Development/Server/artifacts/ops/wodue-web-bf7777875e8a/pair.bf7777875e8a.log) hızlı denemeler 5/8 idi. Geç açılma aralığı nedeniyle her koşuda sayı değişebiliyor. Bu yüzden yeni test JavaScript isteklerini kontrollü olarak tutarak hazır olmayan düğmeyi de denetliyor. Eski aday bu testi de geçemedi.

## Son kaynak paketinin kontrolü

Mac üzerinde Node 22.21.1, çevrimdışı `npm ci`, `next typegen`, TypeScript ve Next.js 15.5.24 derlemesi geçti. İç içe geçici test dizininde Next üst kilit dosyasını da gördüğü için uyarı verdi. Chrome testleri arşivden bağımsız kökte derlenmiş linux/amd64 Docker imajında koştu. Yerel imaj `kadirkasim-web:c5d-zoom-43f328144ad2`. İmaj özeti ve deneme ayrıntıları [test kayıtlarında](test-results.json).

Tarayıcı testleri Node 24.24.0 ve Playwright 1.62.1 ile çalıştı. Konteynerler staging ayarında, salt okunur dosya sistemiyle, 1 CPU ve 512 MiB bellek sınırıyla açıldı. Dil ve oyun isteklerini yöneten gerçek servisler kullanılmadı.

| Son kontrol | Sonuç |
| --- | --- |
| Özgün `wodue.cjs` | İki ürün birlikte ve yalnız WoDue açıkken geçti. Her koşuda 304 bağlantı, klavye, dil geçişi ve ilk büyütme denetlendi. |
| Yeni `wodue-zoom.cjs` | İki ürün açıkken 64/64, yalnız WoDue açıkken 64/64. **128/128 ilk etkinleştirme**. |
| Regresyon kapsamı | 390 ve 1440 px, Türkçe ve İngilizce, destekten geçiş ve yeni sayfadan doğrudan giriş. 64 normal, 64 geciktirilmiş deneme. Toplam 80 fare tıklaması, 16 dokunma ve 32 klavye etkinleştirmesi. |
| Her denemede | Tek güvenilir etkinleştirme, açık iletişim kutusu, önizlemeyle aynı kaynaktan yüklenen ve çözülen resim, Escape ve aynı DOM düğmesine geri dönen odak. |
| Ortak siteler | 93/93, devre dışı ürünler 7 + 7, ana site 25/25. Solitaire Friends ürününde 3.0 ve portföyde 2.2, sekiz belge çeşidi ve 16 görsel geçti. |
| WoDue oyunları | 14/14 oyun kuralı. Türkçe ilk açılış, kayıtlı EN, sorgu önceliği, Düello seçili ve kurallar açık, Maraton ikinci. Beş demo, Türkçe Q ve büyük tuşlar, sözlüğün bir kez yüklenmesi, KEDİ ile +100 ve hareket seçenekleri geçti. |
| Sayfalar ve belge adresleri | Dört sayfa ve iki dilde 320, 390, 768, 1280 ve 1440 px. Eski adreslerde ayrıca 18 tarayıcı görünümü, 12 belge kontrolü, 24 ana site isteği ve 6 yönlendirme geçti. |
| Yerel rota ayrımı | 9 web yolunda GET ve HEAD başarılı. POST reddedildi. 108 korunan veya tanımsız istekte boş 404, HTML ve yönlendirme yok. Bu test gerçek API yanıtını ölçmez. |

Tekrar için yeni bir test dizininde `node tests/wodue.cjs P` ve `node tests/wodue-zoom.cjs P` çalıştırın. P yalnız yerel WoDue önizlemesinin portudur. Mac’te mevcut Playwright kurulumu için `NODE_PATH="$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules"` kullanılabilir.

## Statik dosyalar ve yayın sınırı

[Statik karşılaştırma](static-audit.json) · [Yerel imajın 101 dosya özeti](static.sha256)

Son yerel Server kayıtlarındaki 5321 için 70, 5322 için 100 ve yayımlanmamış aday için 101 dosya ile karşılaştırıldı. Son imajdaki 101 dosyanın GET içeriği ve HEAD yanıtı doğrulandı. Aynı yolda farklı içerik yok. Yeni adayın 10 yolu 5322 kaydında yok. 5322 kaydındaki dokuz dosyanın eski sekmeler için ayrıca sunulması gerekiyor. İki kümenin birleşimi bu derlemede 110 dosya.

Ürün sayfaları 33, ana sitedeki eski belgeler 16 başlangıç dosyası kullanıyor. Belge dosyalarından beşi 5321 kaydında yok. Eski sekiz kesin yolla birlikte örnek küme 13 yol. Köşeli parantezli bölüm dosyasının doğrudan ve URL kodlanmış biçimi yerel Next’te geçti. Sözlük JS dosyası ilk HTML’den ayrı yükleniyor. 376.899 baytlık dosyanın özeti önceki adayla aynı.

**Server gerçek imajlardan yolları yeniden hesaplamalı.** Bu sayılar ve yerel dosya adları sabit kabul edilmemeli. Eski sekme dosyaları, gerçek geçit, köşeli parantez eşleştirmesi, canlı API, TLS ve fiziksel cihaz testleri yerel doğrulama kapsamında değil. Server projesine, canlıya, eski arşivlere veya kullanıcıya açık belgelere yazılmadı. Yayın ayrı bir kullanıcı kararıdır.
