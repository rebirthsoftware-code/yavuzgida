# Yavuz Gıda — E-Ticaret Sitesi (ön tasarım)

Kahve, şurup, çay, sıcak çikolata, barista sütleri, bardak ve barista ekipmanları satan **Yavuz Gıda** (kafe & HoReCa tedarikçisi) için
Next.js 16 ile geliştirilen, Türkçe, mobil uyumlu, 600+ ürünlük e-ticaret sitesi.
Altyapı [umbagida.com](https://umbagida.com) projesiyle aynıdır (Next.js 16, Tailwind v4, Vercel); tasarım sıfırdan ve tamamen farklıdır.

## Durum

Bu sürüm **ön tasarımdır**: tüm sayfalar ve akışlar görsel olarak hazırdır, ürünler yer tutucudur.

| Hazır | Sonraki aşama |
|---|---|
| **Sipariş sistemi:** siparişler veritabanına yazılır (libSQL/Turso), PayTR kart ödemesi (3D Secure) ve Havale/EFT, demo ödeme modu, `/siparis-takip` üyeliksiz takip, `/yonetim` paneli (durum, kargo takip no, not, anlık bildirim) | Yönetim panelinden fiyat/stok düzenleme (gerçek katalog sonrası) |
| Referanslar bölümü (ana sayfa + kurumsal), anlaşmalı müşteri paneli (WhatsApp + PDF fiş), özel harman | Gerçek referans logoları |
| Ana sayfa, kategori / alt kategori, filtreli listeleme (sıralama, sayfalama), ürün sayfası (galeri, satın alma kutusu, sekmeler), sepet sayfası + mini sepet, arama (öneri paneli), kategori menüleri, mobil alt gezinme, üretilen ürün görselleri | Gerçek ürün listesi içe aktarma (Excel/CSV → `src/data/catalog.json`) |
| Kurumsal, Hakkımızda, İletişim, SSS, Sipariş takip, yasal sayfa iskeletleri, sitemap, robots | Ürün fotoğrafları (jsDelivr CDN, umba ile aynı yöntem) |

## Tasarım sistemi

- **Kurgu:** pazar yeri (Trendyol / Hepsiburada) düzeni. Üst bağlantı şeridi, büyük arama çubuğu (öneri paneli), Giriş / Favoriler / Sepetim (üzerine gelince mini sepet), üzerine gelince açılan kategori çubuğu. Ana sayfa: banner karuseli + yan bannerlar, kategori daireleri, geri sayımlı flaş ürünler, kampanya kutuları, sekmeli çok satanlar, popüler kategoriler, raylar, markalar. Listeleme: sol filtre paneli (kategori, marka arama, fiyat aralığı, özellikler, puan, kargo), hızlı filtre çipleri, sıralama, sayfalama. Ürün sayfası: galeri, puan ve satış rozeti, fiyat kutusu, boy seçimi, adet, Sepete Ekle / Şimdi Al, teslimat bilgileri, sekmeler. Sepet: satıcı kutusu, adet, özet ve kupon. Mobilde alt gezinme (Anasayfa · Kategoriler · Sepetim · Hesabım).
- **Ürün görselleri:** fotoğraf gelene kadar `PackArt` her ürün için ambalaj tipine (çuval, poşet, şişe, kavanoz, teneke, kutu, karton) göre SVG "packshot" üretir; marka ve ürün adı etiketin üzerinde yazar. Fotoğraf eklenince `ProductImage` otomatik fotoğrafı gösterir.
- **Renkler:** logo altını, espresso kahvesi ve sıcak fildişi (siyah kullanılmaz; `coal-*` koyu kahve tonlarıdır). `brand-*` altın ölçeği (500–600 dolu zemin, üstünde koyu metin; 700–800 açık zeminde metin/bağlantı), `gold-*` koyu zemin üstü altın, `coal-*` espresso kahvesi (footer, koyu kartlar, ikincil düğmeler), `ink-*` sıcak nötr metin ve çizgiler, `paper-50/100` fildişi sayfa zemini; yeşil ve kırmızı yalnızca durum bildirimi içindir. Tanımlar `src/app/globals.css` içindeki `@theme` bloğunda. Başlıklar (`h1`, `h2`, `.font-display`) Fraunces serif, arayüz metni Inter; yönetim paneli `.ui-plain` ile düz yazı kullanır. Ürün fotoğrafları `.product-stage` fildişi sahnede `mix-blend-multiply` ile gösterilir (beyaz fotoğraf zemini sayfaya karışır).
- **Yazı tipi:** Inter (arayüz) + Fraunces (başlıklar), `next/font/google`.
- **Ana sayfa:** açık renkli bölünmüş slider (solda metin, sağda fotoğraf; `HeroSlider`), tek parça avantaj şeridi (`CampaignTiles`), kategori daireleri, öne çıkan ürünler, fotoğraflı kategori vitrini, açık zeminli özel harman bandı, referanslar (solda başlık ve rakamlar, sağda işletmeler; mobilde işletmeler üçer satırlık sayfalar hâlinde yana kayar — `References`).
- **Kategori menüsü:** masaüstünde "Kategoriler" düğmesi tıklanınca tüm kategoriler alt kategorileriyle açılır, tek kategorinin üzerine gelince o kategorinin alt kategorileri görünür (`CategoryBar`). Mobilde iki sütunlu kategori ekranı: solda kategoriler, sağda seçilenin alt kategorileri; alt menü açık kalır (`CategorySheet`).
- **Başlık (üst kısım):** açık zemin — en üstte ince altın çizgi, krem bağlantı şeridi, beyaz ana satır ve kategori çubuğu. Açık zeminde `public/brand/logo-light.png` (koyu altın) kullanılır; `node scripts/logo-light.mjs public/brand/logo.png public/brand/logo-light.png 560` ile özgün logodan üretilir. Koyu altbilgide özgün `logo-sm.png` kalır (`<Logo tone="dark" />`).

## Mağaza, anlaşmalı müşteri paneli ve özel harman

- **Üyelik yok:** sitede giriş/şifre bulunmaz.
- **Mağaza (`/`):** herkese açık e-ticaret; fiyatlar, sepet, PayTR / havale ile ödeme.
- **Anlaşmalı Müşteri Paneli (`/panel`):** mağazada hiçbir yerden bağlantı verilmez (başlık, alt menü, ana sayfa); adres anlaşmalı müşterilerle doğrudan paylaşılır, arama motorlarına kapalıdır (`noindex` + `robots.txt`). hâlihazırda çalışılan kafeler için ayrı kabuk (`src/app/panel`, `PanelHeader`). Aynı katalog fiyatsız gösterilir ("Listeye Ekle"); liste mağaza sepetinden bağımsızdır (`panelStore`). `/panel/sepet` sayfasında firma/telefon girilip **Siparişi Onayla** denince "Siparişiniz oluşturuluyor" ekranında gerçek bir **PDF fiş** üretilir (`lib/order-pdf.ts`, jsPDF + gömülü Roboto, Türkçe karakter destekli, ~70 KB) ve sunucu varsa `POST /api/fis` ile kaydedilir (`panel_orders` tablosu; `GET /api/fis/<ref>` PDF'i sunar). Ardından fiş sayfası (`/panel/siparis?ref=YL-…`): **PDF'i WhatsApp ile Gönder** (telefonda paylaşım menüsüyle dosya olarak; desteklenmeyen cihazda PDF indirilir ve WhatsApp mesajı PDF bağlantısıyla açılır), PDF indir, yazdır, yalnızca metin gönder, önceki fişler. Fişler cihazda da saklanır (`lib/panel-order.ts`).
- **Yönetim paneli (`/yonetim`, `AdminPanel.tsx`):** şifreyle (`ADMIN_PASSWORD`) giriş; iki sekme: **E-Ticaret** (ödemeli siparişler: durum, kargo takip, iç not, geçmiş) ve **Anlaşmalı** (panel fişleri: Yeni → Onaylandı → Hazırlanıyor → Teslim edildi / İptal, iç not, PDF fiş, WhatsApp'tan bilgi ver). Mobilde kart listesi + tam ekran detay çekmecesi. Yeni panel fişi geldiğinde `NOTIFY_WEBHOOK` ve anlık bildirim (web push) tetiklenir. Kendi kabuğu vardır (`src/app/(yonetim)`), mağaza başlığı/alt menüsü görünmez.
- **İçerik yönetimi (Yönetim → Ürünler / Ana Sayfa / Ayarlar):** ürün adı, açıklama, kategori, etiket, görsel URL'si, boy/fiyat/stok (varyant ekle-sil), gizleme, yeni ürün ekleme; CSV içe/dışa aktarma (Excel; noktalı virgül ayraç, her satır bir varyant); duyuru çubuğu, slider slaytları (yerleşik 5 fotoğraf veya kendi URL'niz, `*vurgu*` işaretli başlık), kampanya kutuları, referanslar; iletişim, sosyal medya, kargo eşiği/ücreti, kart ödemesi açık/kapalı, banka/IBAN, firma unvanı, kategori ad/açıklama/gizleme, özel harman notları, yasal metinler. Veri modeli: `lib/content.ts` (tipler, varsayılanlar, `mergeCatalog`), DB erişimi `server/content-store.ts` (`settings.site_config`, `content_products`), önbellek `server/content-cache.ts` (`use cache` + `content` etiketi; yönetim API'si `revalidateTag` ile düşürür). Temel katalog hâlâ `data/catalog.json`; yönetim düzenlemeleri **yama** olarak saklanır, yeni ürünler `u-` ön ekiyle tam kayıt tutulur. Sunucu bileşenleri `lib/catalog.ts` (async) ve `lib/site-config.ts` üzerinden okur; istemci `ConfigProvider` / `useCatalogIndex` ile alır.
- **Yalnızca panel ürünleri:** `panelOnly: true` ürünler ve kategoriler (`Category.panelOnly`; Yönetim → Kategoriler'de "Yalnızca anlaşmalı müşteri panelinde göster") mağazada menüde, listelerde, aramada, site haritasında ve adreslerde yer almaz; yalnızca `/panel` altında görünür. MyCake pasta ve tatlıları (listedeki 62 üründen firma isteğiyle 20'si çıkarıldı, 42 ürün; "Pasta & Tatlı" kategorisi; çıkarılanlar `scripts/build-catalog.mjs` içinde `MYCAKE_REMOVED`) bu şekilde girilmiştir; fotoğrafları fiyat listesindeki ürün görsellerinden kesilmiştir. Kapsam sunucuda `getCatalog(scope)` / `getCategories(scope)`, istemcide `useCategories()` (kabuğa göre) ve `useCatalogIndex(includePanelOnly)` ile belirlenir.
- **Yasal metinler:** Mesafeli Satış Sözleşmesi (ön bilgilendirme dâhil), KVKK Aydınlatma Metni, Gizlilik ve Çerez Politikası, İptal ve İade, Teslimat ve Kargo varsayılanları `src/lib/legal-texts.ts` içindedir; Yönetim → Ayarlar → Yasal metinler'den değiştirilir. Metinlerdeki `{firma} {adres} {telefon} {eposta} {site} {satici} {kargoUcreti} {ucretsizKargo} {teslimat} {saat}` alanları sayfada ayarlardaki güncel bilgiyle doldurulur (`fillLegal`). Genel şablonlardır; yayından önce hukuk danışmanına okutulmalıdır.
- **Kategoriler ve metinler (Yönetim → Kategoriler / Metinler):** kategori ağacı tamamen panelden yönetilir (ekle, sil, sırala, ad/slug/simge/renk/açıklama, alt kategoriler, gizle) ve `config.categoryTree` olarak saklanır; yoksa `lib/categories.ts` varsayılanı kullanılır (`effectiveCategories`). Sunucu `getCategories()`, istemci `useCategories()` ile okur. Serbest metinler `lib/texts.ts` kayıt defterindedir (`t(config, anahtar)` / `useText`): slogan, SEO başlık/açıklama, footer, ana sayfa bölüm başlıkları, özel harman tanıtımı, panel ana sayfası, Hakkımızda, Kurumsal, İletişim. SSS listesi ve sepet indirimi kademeleri de ayarlardadır.
- **Demo modu:** `NEXT_PUBLIC_DEMO_ADMIN=1` ile (GitHub Pages derlemesinde açık) yönetim paneli sunucusuz çalışır: şifre `demo`; e-ticaret siparişleri örnek veridir, anlaşmalı fişler aynı tarayıcıda panelden oluşturulan gerçek fişlerdir; durum değişiklikleri tarayıcıda saklanır (`lib/admin-demo.ts`).
- Bağlantı ön eki: bileşenler `useCart().base` ("" | "/panel") ile doğru kabuğa bağlanır; `showPrices` panelde false.
- **Özel harman (`/ozel-harman`):** 11 orijin için %5 adımlı oranlar (toplam %100), kavurma, öğütüm, ambalaj, etiket rengi, marka ve ürün adı; canlı paket önizlemesi ve tat profili; tahmini fiyat; sepete/listeye eklenir ve WhatsApp talebi oluşturur. Orijin fiyatları ve işçilik `BlendBuilder.tsx` içinde yer tutucudur.

## Yayın

İki hedef vardır:

- **GitHub Pages (demo, statik):** arama motorlarına kapalıdır (`noindex`, `robots.txt: Disallow: /`); asıl site Vercel'deki alan adıdır. `.github/workflows/pages.yml` her push'ta `GITHUB_PAGES=1` ile `output: export` derlemesi yapar; sunucu rotaları (`src/app/api`) derleme öncesi çıkarılır. Sepet, özel harman, anlaşmalı panel (fiş cihazda) ve yönetim paneli (demo modu) çalışır; gerçek sipariş kaydı ve kart ödemesi çalışmaz (havale seçilirse özet WhatsApp ile iletilir). Adres: https://rebirthsoftware-code.github.io/yavuzgida/
- **Vercel (canlı):** tam Next.js; depoya bağlıdır, her push'ta otomatik dağıtılır. Ayarlar aşağıdaki "Canlı site: Vercel ayarları" bölümündedir. Kontrol: yönetim panelinde oturum açıkken `/api/health` hangi entegrasyonların kurulu olduğunu döner (oturumsuz yalnızca `{"ok":true}`).

### Canlı site: Vercel ayarları

Canlı adres **https://www.yavuzgidakarabuk.com** (Vercel; `yavuzgidakarabuk.com` → `www` yönlendirmesi Vercel'dedir). Vercel → Project → Settings → Environment Variables altında **Production** için tanımlanacaklar (ayrıntı `.env.example`):

| Değişken | Ne için | Zorunlu mu |
|---|---|---|
| `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` | Sipariş, fiş ve içerik veritabanı (Vercel → Storage → Turso entegrasyonu otomatik ekler) | Sipariş alabilmek için evet |
| `ADMIN_PASSWORD` | `/yonetim` parolası; en az 10 karakter, tahmin edilemez | Yönetim paneli için evet |
| `PAYTR_MERCHANT_ID`, `PAYTR_MERCHANT_KEY`, `PAYTR_MERCHANT_SALT` | Kartla ödeme (PayTR). Yokken mağazada ödeme alınamaz; müşteriye "Online ödeme kısa süre içinde açılacak" yazılır ve WhatsApp ile sipariş önerilir. Anahtarları ekledikten sonra Redeploy gerekir (ödeme seçeneği derlemede belirlenir) | Kart için evet |
| `PAYTR_TEST_MODE` | `1` = test (tahsilat yok). Canlıda tanımlanmazsa `0` kabul edilir | Hayır |
| `NEXT_PUBLIC_PHONE`, `NEXT_PUBLIC_MERSIS`, `NEXT_PUBLIC_TAX_OFFICE`, `NEXT_PUBLIC_TAX_NO` | İletişim ve firma bilgileri (yönetim panelinden de değiştirilebilir) | Önerilir |
| `NOTIFY_WEBHOOK`, `WEB_PUSH_PRIVATE_KEY`, `WEB_PUSH_SUBJECT` | Yeni sipariş bildirimi | Hayır |

Yönetim panelinin üstündeki **Kurulum durumu** kutusu eksik ayarı (veritabanı bağlı değil / bağlanılamıyor, PayTR yok, test modu) ne yapılacağıyla birlikte gösterir; her şey hazırsa görünmez. Turso değişkenleri ön ekli gelirse (ör. `STORAGE_TURSO_DATABASE_URL`) da tanınır.

Sunucu işlevleri `vercel.json` ile **Dublin (dub1)** bölgesinde çalışır; Turso veritabanı da aynı bölgede (EU West / Ireland) açılmalıdır ki sorgular hızlı olsun.

PayTR mağaza panelinde **Bildirim URL**: `https://www.yavuzgidakarabuk.com/api/paytr/callback`. Değişken ekledikten sonra Vercel'de yeniden dağıtım (Redeploy) gerekir. Önizleme (Preview) dağıtımlarına canlı veritabanını bağlamayın.

**Ödeme:** mağazada yalnızca kredi / banka kartı (PayTR) kabul edilir; havale / EFT kapalıdır (sunucu da reddeder). Fiyatlar KDV dahil girilir; ürün sayfasında "KDV dahil" notu görünür (Metinler → `price.vatNote`).

### Güvenlik

- **Yönetim:** parola yalnızca girişte gönderilir; tarayıcı 12 saat geçerli imzalı oturum belirteci saklar (`server/security.ts`). Giriş IP başına 15 dakikada 8 deneme, geçersiz belirteç 30 deneme ile sınırlıdır; karşılaştırmalar sabit sürelidir. Parolayı değiştirmek açık oturumların hepsini düşürür.
- **Ödeme:** fiyat, indirim ve kargo sunucuda katalogdan yeniden hesaplanır. PayTR bildirimi imzası doğrulanır, anahtarlar tanımsızken bildirim reddedilir, tahsil edilen tutar sipariş tutarıyla karşılaştırılır, tekrar eden bildirim bir kez işlenir. Deneme (sahte) kart ekranı canlıda kapalıdır.
- **Numaralar:** sipariş (`YVZ-yymmdd-XXXXXX`) ve fiş (`YL-yymmdd-XXXXXX`) numaraları kriptografik rastgeledir. Sipariş takibi numara + telefon ister; fiş PDF'i bağlantıyı bilen herkese açılır, üzerine yazılamaz.
- **Oran sınırları** (veritabanında, tüm sunucu örnekleri ortak): sipariş 20/saat, takip 20/10 dk, fiş 15/saat, fiş görüntüleme 60/10 dk (IP başına).
- **Başlıklar** (`next.config.ts`): içerik güvenlik politikası (betik yalnızca kendi alan adı + PayTR), HSTS, `X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`; yönetim, panel, ödeme ve API `noindex`.
- **Panel fiyatsızdır:** yalnızca panele özel ürünlerin fiyatı tarayıcıya giden veride ve depoda tutulmaz (`price: 0`).
- **Hata mesajları:** beklenmeyen hatalar sunucu kaydına yazılır, kullanıcıya genel mesaj döner.
- **Bilinen sınırlar:** depo herkese açıktır (görseller jsDelivr ile GitHub'dan çekildiği için), bu yüzden depoya parola / maliyet fiyatı konmaz. Fiş PDF'i tarayıcıda üretilip yüklenir (yalnızca PDF kabul edilir, boyut ve oran sınırlıdır). İçerik güvenlik politikası Next.js nedeniyle `'unsafe-inline'` içerir.

### Sipariş akışı

| Ödeme | Sipariş oluşunca | Sonra |
|---|---|---|
| Kredi kartı | `odeme-bekliyor`; PayTR penceresi (veya demo) açılır | Bildirim gelince `onaylandi` |
| Havale / EFT | `beklemede` | Dekont gelince panelden onay |
| Anlaşmalı müşteri paneli | Numaralı fiş oluşur (`panel_orders`, durum `yeni`), WhatsApp mesajı PDF bağlantısıyla firmaya düşer | Yönetim → Anlaşmalı sekmesinden Onaylandı → Hazırlanıyor → Teslim edildi |

Panelden: Hazırlanıyor → Kargoya verildi (kargo firması + takip no) → Teslim edildi; gerekirse İptal. Özel harman kalemleri katalog dışı olduğu için online ödemeye girmez; teklif süreci WhatsApp üzerinden yürür.

### API uç noktaları

`POST /api/orders` · `POST /api/fis` · `GET /api/fis/:ref` · `POST /api/paytr/callback` · `POST /api/paytr/demo` · `GET /api/track?no=&phone=` · `POST /api/admin/login` · `GET /api/admin/orders` · `GET|PATCH /api/admin/orders/:no` · `GET /api/admin/stats` · `GET /api/admin/panel-orders` · `GET|PATCH /api/admin/panel-orders/:ref` · `GET|POST /api/admin/products` · `GET|PATCH|DELETE /api/admin/products/:slug` · `GET|PUT /api/admin/config` · `POST /api/admin/import` · `GET /api/admin/export` · `GET /api/catalog-index` · `GET|POST|DELETE|PUT /api/admin/push` · `GET /api/health`

Yerel test: `mkdir data && DATABASE_URL=file:./data/yavuz.db ADMIN_PASSWORD=<en az 10 karakter> ALLOW_DEMO=1 npm run build && npm start` (`ALLOW_DEMO=1` yalnızca yerelde deneme kart ekranını açar; Vercel üretiminde hiçbir zaman açılmaz).

## Katalog veri modeli

`src/lib/types.ts` → `Product` (marka, kategori, alt kategori, etiketler, çoklu **varyant**: etiket, SKU, fiyat, eski fiyat, miktar/birim, koli adedi, stok; `panelOnly`: yalnızca anlaşmalı panelde).

- **Gerçek katalog:** `node scripts/build-catalog.mjs` (`npm run catalog`) tedarikçi fiyat listelerinden 203 ürün üretir: Unicomix (şurup, püre, dekor/profesyonel sos, toz içecek, pompa), Da Vinci (şurup, sos), Bonmiel (şurup, sos), Efes waffle sosları, Yavuz Gıda kahve/çay/bar ürünleri. Listelerde üstü çizili ürünler alınmamıştır. Çıktı: `src/data/catalog.json` + `catalog-index.json`.
- **Fiyatlar:** Unicomix için listedeki SAHA sütunu (KDV hariç), diğerleri listedeki fiyat. Fiyatı olmayan ürünler (Bonmiel, pompalar) `price: 0` → mağazada **"Fiyat sorunuz"** + WhatsApp düğmesi, sepete eklenemez; panelde normal listelenir.
- **Kategoriler:** `src/lib/categories.ts` varsayılan ağaç (Şuruplar, Meyve Püreleri, Soslar, Waffle Sosları, Kahve, Toz İçecekler, Çay & Bitki Çayı, Bar & Servis; yalnızca panelde Pasta & Tatlı). Ürünü henüz olmayan kategoriler `hidden: true` ile bekler; yönetim panelinden açılır.
- Puan/yorum/satış adedi gerçek veri olmadığı için 0'dır ve arayüzde gizlenir.
- Eski örnek katalog üretici: `npm run catalog:demo` (yer tutucu ürünler; kullanılmıyor).

## Ürün görselleri (GitHub'da, Vercel'de değil)

Görseller depoda **`gorseller/`** klasöründe durur (`public/` dışında, `.vercelignore` içinde) ve site onları CDN ile çeker: `site.images.base` = `https://cdn.jsdelivr.net/gh/<depo>@<dal>/gorseller` (`NEXT_PUBLIC_IMAGE_BASE` ile değiştirilir; dal `main` olunca güncelleyin). Vercel görsel optimizasyonu kapalıdır (`images.unoptimized`). Markalı ambalaj fotoğrafı olmayan dökme ürünlerde (Yavuz Gıda bitki çayları, çekirdek kahve, stick şeker vb.) serbest lisanslı temsili fotoğraf kullanılır: `gorseller/urunler/yavuz-gida/` (`npm run` yerine `node scripts/process-photos.mjs <tsv>`), kaynakları `gorseller/kaynaklar/temsili-gorseller.tsv` içindedir; sitede kadrajı doldurur ve ürün sayfasında "Temsili görsel" notu taşır (`isRepresentativePhoto`). Ana sayfa slider fotoğrafları `gorseller/hero/<anahtar>{,-m,-t}.webp` (masaüstü / mobil / küçük). Kategori kapak fotoğrafları `gorseller/kategoriler/<slug>.webp` (960×720) dosyalarıdır; `Category.image` alanı yönetim panelinden (Kategoriler → Kapak fotoğrafı) değiştirilir, boşsa simge ve renk gösterilir (`components/ui/CategoryPhoto`). Varsayılan kapak fotoğrafları Unsplash'tendir (Unsplash lisansı: ticari kullanım serbest, atıf zorunlu değil); kendi çekimlerinizle değiştirebilirsiniz.

- Ürün kaydındaki `image` alanı göreli yoldur: `urunler/<marka>/<slug>.webp` (`lib/images.ts → imageUrl`). Tam `https://…` adresi de yazılabilir.
- Yeni görsel eklemek: `eslesme.tsv` dosyasına `kaynak-dosya<TAB>marka/urun-slug` satırları yazıp `npm run images -- eslesme.tsv` (kırpar, 800×800 beyaz kare webp üretir), ardından `npm run catalog` (dosyası olan ürünlere görseli otomatik bağlar), commit + push.
- Görseli olmayan ürünlerde üretilen ambalaj çizimi gösterilir. Eksikleri listelemek: `node scripts/build-catalog.mjs --missing`.

## Yerel çalıştırma

```bash
npm install
cp .env.example .env.local   # yerel veritabanı için DATABASE_URL=file:./data/yavuz.db ve mkdir data
npm run dev        # http://localhost:3000
npm run build && npm start
npm run lint && npx tsc --noEmit
```

## Dizin yapısı

```
src/
  app/            (magaza) mağaza sayfaları · panel/ anlaşmalı müşteri paneli · api/ sipariş API'si
  components/     layout, panel, home, catalog, product (kart, galeri, satın alma, PackArt, ProductDetail), cart, checkout, order, admin, blend, search, ui
  lib/            site ayarları, katalog, arama, sepet/mod depoları, sipariş şeması, API istemcisi, WhatsApp mesajı
  server/         veritabanı (libSQL/Turso), PayTR, sipariş mantığı, anlık bildirim
  data/           katalog JSON dosyaları
scripts/          katalog üretici
```
