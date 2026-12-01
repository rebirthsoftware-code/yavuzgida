/**
 * Varsayılan yasal metinler (yönetim panelinden değiştirilebilir: Ayarlar → Yasal metinler).
 *
 * Metinler düz yazıdır: boş satır paragrafı ayırır, "## " başlık, "- " madde.
 * Süslü parantezli alanlar sayfada ayarlardaki güncel bilgiyle doldurulur (bkz. `fillLegal`, lib/content.ts):
 *   {firma} {adres} {telefon} {eposta} {site} {satici} {kargoUcreti} {ucretsizKargo} {teslimat} {saat}
 *
 * 6502 sayılı Tüketicinin Korunması Hakkında Kanun, Mesafeli Sözleşmeler Yönetmeliği ve 6698 sayılı KVKK
 * esas alınarak hazırlanmış genel metinlerdir; yayına almadan önce hukuk danışmanına okutulmalıdır.
 */
export const LEGAL_UPDATED = "30.11.2026";

const mesafeli = `Son güncelleme: ${LEGAL_UPDATED}

## 1. Taraflar

SATICI
{satici}

ALICI
{site} üzerinden sipariş veren, sipariş sırasında adı, adresi ve iletişim bilgileri kaydedilen kişi veya işletme.

## 2. Konu

Bu sözleşme, ALICI'nın {site} internet sitesinden elektronik ortamda sipariş verdiği ürünlerin satışı ve teslimine ilişkin olarak, 6502 sayılı Tüketicinin Korunması Hakkında Kanun ile Mesafeli Sözleşmeler Yönetmeliği uyarınca tarafların hak ve yükümlülüklerini düzenler. Bu metin aynı zamanda sipariş öncesi ön bilgilendirme niteliğindedir; ALICI siparişi onaylamadan önce bu bilgileri okuduğunu kabul eder.

## 3. Ürün, fiyat ve ödeme

Ürünlerin temel nitelikleri (cinsi, miktarı, ambalaj boyu) ürün sayfasında; tüm vergiler dâhil toplam satış bedeli ile kargo ücreti siparişin onaylanmasından önce sipariş özetinde ALICI'ya gösterilir. Sitede ilan edilen fiyatlar güncelleme yapılana kadar geçerlidir; kampanyalı fiyatlar kampanya süresiyle sınırlıdır.

Ödeme, kredi kartı / banka kartı ile ya da havale / EFT ile yapılabilir. Kartla ödemeler PayTR ödeme altyapısı üzerinden 3D Secure ile alınır; kart bilgileri SATICI tarafından görülmez ve saklanmaz. Havale / EFT ile verilen siparişler, ödemenin SATICI hesabına geçmesiyle işleme alınır.

## 4. Teslimat

Ürünler, ALICI'nın sipariş sırasında bildirdiği adrese anlaşmalı kargo firması aracılığıyla teslim edilir. Hafta içi saat {saat}:00'a kadar verilen ve ödemesi tamamlanan siparişler aynı gün kargoya verilir; tahmini teslim süresi: {teslimat}. Teslimat her hâlde siparişin SATICI'ya ulaşmasından itibaren en geç 30 gün içinde yapılır.

{ucretsizKargo} ₺ ve üzeri siparişlerde kargo ücretsizdir; bu tutarın altındaki siparişlerde {kargoUcreti} ₺ kargo ücreti uygulanır.

ALICI, paketi teslim alırken kontrol etmeli; ezik, kırık, ıslak veya açılmış paketleri kargo görevlisine tutanak tutturarak teslim almamalıdır. Teslim sırasında ALICI adreste bulunmazsa kargo firmasının teslim prosedürü uygulanır.

Sipariş konusu ürünün tedarik edilemeyeceği anlaşılırsa SATICI, durumu öğrendiği tarihten itibaren 3 gün içinde ALICI'ya bildirir ve tahsil ettiği tutarın tamamını en geç 14 gün içinde iade eder.

## 5. Cayma hakkı

Tüketici sıfatını taşıyan ALICI, ürünü teslim aldığı tarihten itibaren 14 gün içinde hiçbir gerekçe göstermeksizin ve cezai şart ödemeksizin sözleşmeden cayma hakkına sahiptir.

Cayma bildirimi bu süre içinde {eposta} adresine e-posta ile, {telefon} numaralı telefona veya SATICI'nın yukarıdaki adresine yazılı olarak yapılabilir. ALICI, cayma bildiriminden itibaren 10 gün içinde ürünü; faturası, kutusu ve varsa aksesuarlarıyla birlikte, kullanılmamış ve yeniden satılabilir durumda SATICI'ya geri gönderir. İade gönderimi için kullanılacak anlaşmalı kargo firması iade talebi sırasında ALICI'ya bildirilir.

SATICI, cayma bildiriminin kendisine ulaşmasından itibaren 14 gün içinde, tahsil ettiği toplam bedeli ALICI'nın ödemede kullandığı araca uygun şekilde ve tek seferde iade eder. Kartla yapılan ödemelerde iadenin karta yansıma süresi bankaya göre değişebilir.

## 6. Cayma hakkının kullanılamayacağı ürünler

Mesafeli Sözleşmeler Yönetmeliği'nin 15. maddesi uyarınca aşağıdaki ürünlerde cayma hakkı kullanılamaz:

- Çabuk bozulabilen veya son kullanma tarihi geçebilecek ürünler
- Teslimden sonra ambalajı, bandı, mührü veya kapağı açılmış olan ve iadesi sağlık ve hijyen açısından uygun olmayan ürünler (açılmış şurup, sos, püre, kahve, çay ve toz içecekler dâhil)
- ALICI'nın isteği veya kişisel ihtiyacı doğrultusunda hazırlanan ürünler (özel harman kahve, markaya özel etiketli ürünler dâhil)

## 7. Ayıplı ürün

Teslim edilen ürünün ayıplı (hasarlı, eksik, yanlış veya son kullanma tarihi geçmiş) olması hâlinde ALICI, 6502 sayılı Kanun'un 11. maddesindeki seçimlik haklarını kullanabilir: sözleşmeden dönme, bedel indirimi, ücretsiz onarım veya ürünün ayıpsız misliyle değiştirilmesi. Bu durumda iade ve değişim için doğan kargo masrafı SATICI'ya aittir.

## 8. Ticari alımlar

Ürünü ticari veya mesleki amaçla satın alan ALICI tüketici sayılmaz; bu alımlarda 5. maddedeki cayma hakkı hükümleri uygulanmaz, taraflar arasındaki ilişkiye Türk Ticaret Kanunu ve Türk Borçlar Kanunu hükümleri uygulanır. Ayıplı ve hatalı gönderimlere ilişkin 7. madde saklıdır.

## 9. Kişisel veriler

ALICI'nın sipariş sırasında paylaştığı kişisel veriler, KVKK Aydınlatma Metni ile Gizlilik ve Çerez Politikası'nda açıklanan şekilde işlenir.

## 10. Uyuşmazlıkların çözümü

Bu sözleşmeden doğan uyuşmazlıklarda, Ticaret Bakanlığı'nca her yıl ilan edilen parasal sınırlar dâhilinde ALICI'nın yerleşim yerindeki veya işlemin yapıldığı yerdeki Tüketici Hakem Heyetleri ile Tüketici Mahkemeleri yetkilidir.

## 11. Yürürlük

ALICI, siparişi onayladığında bu sözleşmenin tüm koşullarını okuduğunu ve kabul ettiğini beyan eder. Sözleşme, siparişin SATICI'ya ulaştığı anda kurulur; sipariş özeti ALICI'nın bildirdiği iletişim bilgilerine gönderilir.`;

const iade = `Son güncelleme: ${LEGAL_UPDATED}

## Sipariş iptali

Siparişiniz kargoya verilmeden önce {telefon} numaralı telefondan, WhatsApp hattımızdan veya {eposta} adresinden bize ulaşarak ücretsiz iptal edebilirsiniz. Ödemesi alınmış siparişlerde tutarın tamamı iade edilir. Kargoya verilmiş siparişlerde aşağıdaki iade koşulları uygulanır.

## 14 gün içinde iade (cayma hakkı)

Tüketici olarak satın aldığınız ürünleri, teslim aldığınız tarihten itibaren 14 gün içinde gerekçe göstermeden iade edebilirsiniz. İade edilecek ürün:

- Ambalajı açılmamış, kullanılmamış ve yeniden satılabilir durumda olmalıdır
- Faturası ve varsa hediye / promosyon ürünleriyle birlikte gönderilmelidir

## İade nasıl yapılır?

- İade talebinizi sipariş numaranızla birlikte {eposta} adresine veya {telefon} numaralı telefona bildirin
- Size anlaşmalı kargo firmamızı ve gönderi kodunu iletelim
- Ürünü bildiriminizden itibaren 10 gün içinde kargoya verin
- Ürün bize ulaşıp kontrol edildikten sonra ödemeniz, talebinizin bize ulaştığı tarihten itibaren en geç 14 gün içinde ödeme yaptığınız araca iade edilir

Kartla yapılan ödemelerde iade tutarının hesabınıza yansıma süresi bankanıza göre değişebilir. Havale / EFT ile yapılan ödemeler, bildireceğiniz IBAN'a gönderilir.

## İade edilemeyen ürünler

Gıda ürünleri sattığımız için, yasa gereği aşağıdaki ürünlerde cayma hakkı kullanılamaz:

- Ambalajı, kapağı veya koruma bandı açılmış şurup, sos, püre, kahve, çay ve toz içecekler
- Çabuk bozulabilen veya son kullanma tarihi yaklaşmış ürünler
- Siparişinize özel hazırlanan ürünler (özel harman kahve, markanıza özel etiketli ürünler)

## Hasarlı, eksik veya yanlış ürün

Paketi teslim alırken kontrol edin; ezik, kırık veya ıslak paketleri kargo görevlisine tutanak tutturarak teslim almayın. Paketi açtıktan sonra hasarlı, eksik, yanlış veya son kullanma tarihi geçmiş bir ürün fark ederseniz fotoğrafıyla birlikte en kısa sürede bize bildirin. Bu durumda ürün ücretsiz değiştirilir veya bedeli iade edilir; kargo masrafı bize aittir.

## Kurumsal ve toplu alımlar

Ticari amaçla yapılan alımlarda iade ve değişim, taraflar arasındaki satış koşullarına göre değerlendirilir. Hasarlı ve hatalı gönderimler her durumda tarafımızca karşılanır.`;

const teslimat = `Son güncelleme: ${LEGAL_UPDATED}

## Teslimat bölgesi

Türkiye'nin tüm illerine anlaşmalı kargo firmalarıyla gönderim yapıyoruz. Yurt dışına gönderim yapılmamaktadır.

## Kargo ücreti

- {ucretsizKargo} ₺ ve üzeri siparişlerde kargo ücretsizdir
- Bu tutarın altındaki siparişlerde {kargoUcreti} ₺ kargo ücreti uygulanır

Kargo ücreti, siparişi onaylamadan önce sipariş özetinde ayrıca gösterilir.

## Kargoya veriliş ve teslim süresi

Hafta içi saat {saat}:00'a kadar verilen ve ödemesi tamamlanan siparişler aynı gün; bu saatten sonra, hafta sonu ve resmî tatillerde verilen siparişler ilk iş günü kargoya verilir. Tahmini teslim süresi: {teslimat}. Havale / EFT ile verilen siparişlerde süre, ödemenin hesabımıza geçmesiyle başlar.

Yoğun dönemler, hava koşulları ve kargo firmasından kaynaklanan gecikmelerde teslim süresi uzayabilir; yasal azami teslim süresi 30 gündür.

## Sipariş takibi

Siparişiniz kargoya verildiğinde takip numarası tarafınıza iletilir. Siparişinizin durumunu sipariş numaranız ve telefonunuzla Sipariş Takip sayfasından üyelik gerekmeden görebilirsiniz.

## Teslim alırken

- Paketi kargo görevlisinin yanında kontrol edin
- Ezik, kırık, ıslak veya açılmış paketleri tutanak tutturarak teslim almayın ve bize haber verin
- Adreste bulunamadığınızda kargo firması bildirim bırakır; paketinizi şubeden teslim alabilir veya yeniden dağıtım isteyebilirsiniz

Adres veya telefon bilgisinin hatalı girilmesi nedeniyle geri dönen gönderilerde yeniden gönderim ücreti alıcıya aittir.

## Özel harman ve kurumsal siparişler

Siparişe özel kavrulan özel harman kahveler, sipariş onayından itibaren 7–10 iş günü içinde kargoya verilir. Kurumsal ve yüksek hacimli siparişlerde teslimat planı sizinle birlikte belirlenir.

## İletişim

Teslimatla ilgili sorularınız için: {telefon} · {eposta}`;

const kvkk = `Son güncelleme: ${LEGAL_UPDATED}

Bu aydınlatma metni, 6698 sayılı Kişisel Verilerin Korunması Kanunu'nun ("KVKK") 10. maddesi uyarınca, {site} internet sitesi ve sipariş süreçlerimiz kapsamında işlenen kişisel verileriniz hakkında sizi bilgilendirmek amacıyla hazırlanmıştır.

## 1. Veri sorumlusu

{satici}

## 2. İşlenen kişisel veriler

- Kimlik bilgisi: ad, soyad; kurumsal alımlarda firma unvanı, vergi dairesi ve vergi numarası
- İletişim bilgisi: telefon numarası, e-posta adresi, teslimat ve fatura adresi
- Müşteri işlem bilgisi: sipariş içeriği, sipariş tutarı, sipariş ve teslimat durumu, kargo takip bilgisi, talep ve şikâyet kayıtları
- İşlem güvenliği bilgisi: IP adresi, tarih ve saat kayıtları
- Ödeme bilgisi: ödeme yöntemi ve ödeme sonucu (kart bilgileriniz tarafımızca görülmez ve saklanmaz; ödeme kuruluşu tarafından işlenir)

Sitemizde üyelik sistemi yoktur; yalnızca sipariş, teklif veya iletişim sırasında sizin girdiğiniz bilgiler işlenir.

## 3. İşleme amaçları

- Siparişin alınması, hazırlanması, teslim edilmesi ve satış sonrası destek
- Ödeme ve iade işlemlerinin yürütülmesi, fatura düzenlenmesi
- Kurumsal teklif ve iletişim taleplerinin yanıtlanması
- Mevzuattan doğan saklama, bildirim ve belge düzenleme yükümlülüklerinin yerine getirilmesi
- Sitenin güvenliğinin sağlanması, hata ve kötüye kullanımın önlenmesi
- Açık rızanız bulunması hâlinde kampanya ve tanıtım iletilerinin gönderilmesi

## 4. Hukuki sebepler

Kişisel verileriniz KVKK'nın 5. maddesi uyarınca; sözleşmenin kurulması ve ifası için gerekli olması, hukuki yükümlülüklerimizin yerine getirilmesi, bir hakkın tesisi, kullanılması veya korunması ve temel hak ve özgürlüklerinize zarar vermemek kaydıyla meşru menfaatlerimiz hukuki sebeplerine dayanılarak işlenir. Ticari elektronik iletiler yalnızca açık rızanız / onayınız varsa gönderilir.

## 5. Toplama yöntemi

Verileriniz; sitedeki sipariş, teklif ve iletişim formları, telefon, e-posta ve WhatsApp üzerinden bize ulaşmanız yoluyla elektronik ortamda toplanır.

## 6. Aktarım

Kişisel verileriniz yalnızca yukarıdaki amaçlarla ve gerekli olduğu ölçüde şu taraflarla paylaşılır:

- Teslimatın yapılabilmesi için kargo firmaları
- Ödemenin alınabilmesi için ödeme kuruluşu (PayTR) ve bankalar
- Fatura ve muhasebe işlemleri için mali müşavir ve e-fatura hizmet sağlayıcısı
- Sitenin barındırılması ve veritabanı hizmeti için altyapı sağlayıcıları
- Yasal olarak yetkili kamu kurum ve kuruluşları

Altyapı hizmeti alınan sağlayıcıların sunucuları yurt dışında bulunabilir; bu durumda aktarım KVKK'nın 9. maddesinde öngörülen şartlara uygun olarak yapılır. Verileriniz pazarlama amacıyla üçüncü kişilere satılmaz veya kiralanmaz.

## 7. Saklama süresi

Sipariş ve fatura kayıtları, Türk Ticaret Kanunu ve Vergi Usul Kanunu uyarınca 10 yıl; elektronik ticaret kayıtları ilgili mevzuatta öngörülen süre boyunca saklanır. Süresi dolan veriler silinir, yok edilir veya anonim hâle getirilir.

## 8. Haklarınız

KVKK'nın 11. maddesi uyarınca; kişisel verilerinizin işlenip işlenmediğini öğrenme, işlenmişse bilgi talep etme, işlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme, aktarıldığı üçüncü kişileri bilme, eksik veya yanlış işlenmişse düzeltilmesini isteme, şartları oluştuğunda silinmesini veya yok edilmesini isteme, bu işlemlerin verilerin aktarıldığı kişilere bildirilmesini isteme, otomatik sistemlerle analiz sonucu aleyhinize bir sonuç çıkmasına itiraz etme ve kanuna aykırı işleme nedeniyle zarara uğramanız hâlinde zararın giderilmesini talep etme haklarına sahipsiniz.

## 9. Başvuru

Taleplerinizi, kimliğinizi doğrulayan bilgilerle birlikte {eposta} adresine e-posta ile veya şu adrese yazılı olarak iletebilirsiniz: {adres}. Başvurunuz en geç 30 gün içinde ücretsiz olarak sonuçlandırılır. Yanıtımızı yetersiz bulmanız hâlinde Kişisel Verileri Koruma Kurulu'na şikâyette bulunabilirsiniz.`;

const gizlilik = `Son güncelleme: ${LEGAL_UPDATED}

## Gizlilik

{firma} olarak {site} ziyaretçilerinin ve müşterilerimizin gizliliğine önem veriyoruz. Sipariş, teklif ve iletişim sırasında paylaştığınız bilgiler yalnızca siparişinizi tamamlamak, size destek vermek ve yasal yükümlülüklerimizi yerine getirmek için kullanılır; pazarlama amacıyla üçüncü kişilere satılmaz veya kiralanmaz. Kişisel verilerinizin işlenmesine ilişkin ayrıntılar KVKK Aydınlatma Metni'nde yer alır.

## Ödeme güvenliği

Site, SSL ile şifrelenmiş bağlantı üzerinden çalışır. Kartla ödemeler PayTR ödeme altyapısında 3D Secure ile alınır; kart numaranız, son kullanma tarihiniz ve güvenlik kodunuz tarafımızca görülmez ve sunucularımızda saklanmaz.

## Çerezler ve tarayıcı depolaması

Çerezler, bir siteyi ziyaret ettiğinizde tarayıcınıza kaydedilen küçük veri dosyalarıdır. Sitemizde yalnızca sitenin çalışması için gerekli olan kayıtlar kullanılır:

- Sepet ve sipariş listesi: sepetinize eklediğiniz ürünler, sayfa değiştirdiğinizde kaybolmaması için tarayıcınızın yerel depolamasında tutulur
- Tercihler: son siparişinize ait takip bilgisi gibi kolaylık sağlayan kayıtlar yine yalnızca sizin cihazınızda saklanır
- Ödeme adımı: kartla ödeme sırasında ödeme kuruluşu, işlemin güvenliği için kendi zorunlu çerezlerini kullanabilir

Bu kayıtlar sizi tanımlamak veya reklam göstermek için kullanılmaz. Sitemizde şu anda analiz, reklam veya hedefleme çerezi kullanılmamaktadır; ileride kullanılması hâlinde bu politika güncellenir ve gerekli durumlarda onayınız alınır.

## Çerezleri nasıl yönetirsiniz?

Tarayıcınızın ayarlarından çerezleri ve site verilerini silebilir veya engelleyebilirsiniz. Zorunlu kayıtları engellemeniz hâlinde sepet ve ödeme adımları düzgün çalışmayabilir.

## Üçüncü taraf bağlantıları

Sitede WhatsApp, Instagram ve Facebook gibi üçüncü taraf hizmetlere bağlantılar bulunur. Bu bağlantılara tıkladığınızda ilgili hizmetin kendi gizlilik politikası geçerli olur. Ürün görselleri bir içerik dağıtım ağı (CDN) üzerinden sunulur; bu sırada IP adresiniz teknik olarak ilgili sağlayıcıya iletilir.

## Ticari elektronik iletiler

Kampanya ve tanıtım içerikli e-posta, SMS veya WhatsApp iletileri yalnızca onayınız varsa gönderilir. Dilediğiniz zaman {eposta} adresine yazarak veya iletideki yönergeyi izleyerek onayınızı geri alabilirsiniz.

## Değişiklikler

Bu politika, mevzuat veya hizmetlerimizdeki değişikliklere göre güncellenebilir. Güncel metin her zaman bu sayfada yayımlanır.

## İletişim

Gizlilikle ilgili sorularınız için: {eposta} · {telefon}
{adres}`;

const onbilgi = `Son güncelleme: ${LEGAL_UPDATED}

Bu form, 6502 sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği'nin 5. maddesi uyarınca, siparişinizi onaylamadan önce bilgilendirilmeniz amacıyla hazırlanmıştır. Siparişi onaylamanız, bu formu okuduğunuz ve elektronik ortamda teyit ettiğiniz anlamına gelir.

## 1. Satıcı bilgileri

{satici}

## 2. Sözleşme konusu ürün ve hizmet

Satın alınan ürünlerin cinsi, türü, miktarı, marka ve ambalaj boyu ile tüm vergiler dâhil satış fiyatı ürün sayfasında ve sipariş özetinde gösterilir. Sipariş özeti, siparişin onaylanmasından önce ödeme sayfasında ayrıca sunulur.

## 3. Toplam bedel ve ödeme

Siparişin toplam bedeli (ürün bedeli, varsa indirim ve kargo ücreti dâhil) ödeme sayfasında açıkça gösterilir. {ucretsizKargo} ₺ ve üzeri siparişlerde kargo ücretsizdir; altındaki siparişlerde {kargoUcreti} ₺ kargo ücreti alınır.

Ödeme yöntemleri: kredi kartı / banka kartı (PayTR güvenli ödeme altyapısı, 3D Secure) ve havale / EFT. Kart bilgileri satıcı tarafından görülmez ve saklanmaz.

## 4. Teslimat

Ürünler alıcının bildirdiği teslimat adresine anlaşmalı kargo firmasıyla gönderilir. Hafta içi saat {saat}:00'a kadar verilen ve ödemesi tamamlanan siparişler aynı gün kargoya verilir; tahmini teslim süresi: {teslimat}. Teslimat her hâlde siparişten itibaren en geç 30 gün içinde yapılır.

## 5. Cayma hakkı

Alıcı, ürünü teslim aldığı tarihten itibaren 14 gün içinde herhangi bir gerekçe göstermeksizin ve cezai şart ödemeksizin cayma hakkına sahiptir. Cayma bildirimi {eposta} adresine, {telefon} numaralı telefona veya satıcının adresine yazılı olarak yapılabilir. Ürün, bildirimden itibaren 10 gün içinde faturası ve ambalajıyla birlikte iade edilir; bedel, bildirimin satıcıya ulaşmasından itibaren 14 gün içinde ödeme yapılan araca iade edilir.

Cayma hakkının kullanılamayacağı ürünler: çabuk bozulabilen veya son kullanma tarihi geçebilecek ürünler; teslimden sonra ambalajı, bandı, mührü veya kapağı açılmış ve iadesi sağlık ve hijyen açısından uygun olmayan ürünler (açılmış şurup, sos, püre, kahve, çay ve toz içecekler dâhil); alıcının isteğine göre hazırlanan ürünler (özel harman kahve dâhil).

## 6. Şikâyet ve itiraz

Şikâyetlerinizi {eposta} adresine veya {telefon} numaralı telefona iletebilirsiniz. Uyuşmazlıklarda, Ticaret Bakanlığı'nca her yıl ilan edilen parasal sınırlar dâhilinde alıcının yerleşim yerindeki veya işlemin yapıldığı yerdeki Tüketici Hakem Heyetleri ile Tüketici Mahkemeleri yetkilidir.

## 7. Diğer

Bu formdaki bilgiler Mesafeli Satış Sözleşmesi'nin ayrılmaz parçasıdır. Sözleşme ve bu form, sipariş onayıyla birlikte alıcının e-posta adresine iletilir ve satıcı tarafından en az 3 yıl saklanır.`;

export const defaultLegalTexts = { mesafeli, onbilgi, iade, teslimat, kvkk, gizlilik };
