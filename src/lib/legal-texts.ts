/**
 * Varsayılan yasal metinler (yönetim panelinden değiştirilebilir: Ayarlar → Yasal metinler).
 *
 * Metinler düz yazıdır: boş satır paragrafı ayırır, "## " başlık, "- " madde.
 * Süslü parantezli alanlar sayfada ayarlardaki güncel bilgiyle doldurulur (bkz. `fillLegal`, lib/content.ts):
 *   {firma} {adres} {telefon} {eposta} {site} {satici}
 *
 * 6502 sayılı Tüketicinin Korunması Hakkında Kanun ve 6698 sayılı KVKK
 * esas alınarak hazırlanmış genel metinlerdir; yayına almadan önce hukuk danışmanına okutulmalıdır.
 */
export const LEGAL_UPDATED = "07.12.2026";


const iade = `Son güncelleme: ${LEGAL_UPDATED}

## Sipariş nasıl verilir?

Sitemizde online ödeme alınmaz. Siparişler WhatsApp hattımızdan veya {telefon} numaralı telefondan verilir; ödeme ve teslimat ayrıntıları sipariş sırasında sizinle birlikte belirlenir.

## Sipariş iptali

Siparişiniz hazırlanıp teslim edilmeden önce {telefon} numaralı telefondan, WhatsApp hattımızdan veya {eposta} adresinden bize ulaşarak ücretsiz iptal edebilirsiniz. Ödemesi alınmış siparişlerde tutarın tamamı iade edilir.

## İade ve değişim

Tüketici olarak satın aldığınız ürünleri, teslim aldığınız tarihten itibaren 14 gün içinde iade edebilirsiniz. İade edilecek ürün:

- Ambalajı açılmamış, kullanılmamış ve yeniden satılabilir durumda olmalıdır
- Faturasıyla birlikte teslim edilmelidir

İade talebinizi {telefon} numaralı telefona, WhatsApp hattımıza veya {eposta} adresine bildirin; ürünün teslim alınma şeklini birlikte belirleyelim. Ürün kontrol edildikten sonra ödemeniz en geç 14 gün içinde iade edilir.

## İade edilemeyen ürünler

Gıda ürünleri sattığımız için, yasa gereği aşağıdaki ürünlerde cayma hakkı kullanılamaz:

- Ambalajı, kapağı veya koruma bandı açılmış şurup, sos, püre, kahve, çay ve toz içecekler
- Çabuk bozulabilen veya son kullanma tarihi yaklaşmış ürünler
- Siparişinize özel hazırlanan ürünler (özel harman kahve, markanıza özel etiketli ürünler)

## Hasarlı, eksik veya yanlış ürün

Teslim aldığınız üründe hasar, eksik, yanlış ürün veya son kullanma tarihi sorunu fark ederseniz fotoğrafıyla birlikte en kısa sürede bize bildirin. Bu durumda ürün ücretsiz değiştirilir veya bedeli iade edilir.

## Kurumsal ve toplu alımlar

Ticari amaçla yapılan alımlarda iade ve değişim, taraflar arasındaki satış koşullarına göre değerlendirilir. Hasarlı ve hatalı teslimatlar her durumda tarafımızca karşılanır.`;

const kvkk = `Son güncelleme: ${LEGAL_UPDATED}

Bu aydınlatma metni, 6698 sayılı Kişisel Verilerin Korunması Kanunu'nun ("KVKK") 10. maddesi uyarınca, {site} internet sitesi ve sipariş süreçlerimiz kapsamında işlenen kişisel verileriniz hakkında sizi bilgilendirmek amacıyla hazırlanmıştır.

## 1. Veri sorumlusu

{satici}

## 2. İşlenen kişisel veriler

- Kimlik bilgisi: ad, soyad; kurumsal alımlarda firma unvanı, vergi dairesi ve vergi numarası
- İletişim bilgisi: telefon numarası, e-posta adresi, teslimat ve fatura adresi
- Müşteri işlem bilgisi: sipariş içeriği, sipariş tutarı, sipariş ve teslimat durumu, talep ve şikâyet kayıtları
- İşlem güvenliği bilgisi: IP adresi, tarih ve saat kayıtları

Sitemizde üyelik ve online ödeme yoktur; yalnızca sipariş, teklif veya iletişim sırasında (WhatsApp, telefon, e-posta ve formlar) bizimle paylaştığınız bilgiler işlenir.

## 3. İşleme amaçları

- Siparişin alınması, hazırlanması, teslim edilmesi ve satış sonrası destek
- Fatura düzenlenmesi ve iade işlemlerinin yürütülmesi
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

- Teslimatın yapılabilmesi için gerektiğinde taşıma / kargo firmaları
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

## Bağlantı güvenliği ve ödeme

Site, SSL ile şifrelenmiş bağlantı üzerinden çalışır. Sitede online ödeme alınmaz ve kart bilgisi istenmez; siparişler WhatsApp veya telefon üzerinden verilir.

## Çerezler ve tarayıcı depolaması

Çerezler, bir siteyi ziyaret ettiğinizde tarayıcınıza kaydedilen küçük veri dosyalarıdır. Sitemizde yalnızca sitenin çalışması için gerekli olan kayıtlar kullanılır:

- Sepet ve sipariş listesi: sepetinize eklediğiniz ürünler, sayfa değiştirdiğinizde kaybolmaması için tarayıcınızın yerel depolamasında tutulur
- Tercihler: kolaylık sağlayan kayıtlar (ör. anlaşmalı müşteri panelinde firma adınız) yine yalnızca sizin cihazınızda saklanır

Bu kayıtlar sizi tanımlamak veya reklam göstermek için kullanılmaz. Sitemizde şu anda analiz, reklam veya hedefleme çerezi kullanılmamaktadır; ileride kullanılması hâlinde bu politika güncellenir ve gerekli durumlarda onayınız alınır.

## Çerezleri nasıl yönetirsiniz?

Tarayıcınızın ayarlarından çerezleri ve site verilerini silebilir veya engelleyebilirsiniz. Zorunlu kayıtları engellemeniz hâlinde sepet düzgün çalışmayabilir.

## Üçüncü taraf bağlantıları

Sitede WhatsApp, Instagram ve Facebook gibi üçüncü taraf hizmetlere bağlantılar bulunur. Bu bağlantılara tıkladığınızda ilgili hizmetin kendi gizlilik politikası geçerli olur. Ürün görselleri bir içerik dağıtım ağı (CDN) üzerinden sunulur; bu sırada IP adresiniz teknik olarak ilgili sağlayıcıya iletilir.

## Ticari elektronik iletiler

Kampanya ve tanıtım içerikli e-posta, SMS veya WhatsApp iletileri yalnızca onayınız varsa gönderilir. Dilediğiniz zaman {eposta} adresine yazarak veya iletideki yönergeyi izleyerek onayınızı geri alabilirsiniz.

## Değişiklikler

Bu politika, mevzuat veya hizmetlerimizdeki değişikliklere göre güncellenebilir. Güncel metin her zaman bu sayfada yayımlanır.

## İletişim

Gizlilikle ilgili sorularınız için: {eposta} · {telefon}
{adres}`;


export const defaultLegalTexts = { iade, kvkk, gizlilik };
