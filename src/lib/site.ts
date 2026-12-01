const pick = (v: string | undefined, fallback: string) => (v && v.trim() ? v.trim() : fallback);

const phone = pick(process.env.NEXT_PUBLIC_PHONE, "0543 483 79 10");
const whatsappNumbers = pick(process.env.NEXT_PUBLIC_WHATSAPP, "905382120317").split(",").map((n) => n.replace(/\D/g, "")).filter(Boolean);
const whatsapp = whatsappNumbers[0] ?? "";

/** Site genel ayarları — gerçek bilgiler geldiğinde .env ile ezilir. */
export const site = {
  name: "Yavuz Gıda",
  tagline: "Kafenizin tedarik ortağı",
  description:
    "Yavuz Gıda: Unicomix, Da Vinci ve Bonmiel şurupları, meyve püreleri, dekor ve gurme soslar, espresso çekirdek, toz içecekler ve bitki çayları. Karabük merkezli kafe, restoran ve otel tedarikçisi.",
  url: pick(process.env.NEXT_PUBLIC_SITE_URL, "https://www.yavuzgidakarabuk.com").replace(/\/$/, ""),
  locale: "tr_TR",
  contact: {
    phone,
    phoneHref: `tel:+9${phone.replace(/\D/g, "").replace(/^0/, "0")}`,
    whatsapp,
    whatsappNumbers,
    whatsappHref: `https://wa.me/${whatsapp}?text=${encodeURIComponent("Merhaba Yavuz Gıda, kafe ürünleriniz ve toptan fiyatlar hakkında bilgi almak istiyorum.")}`,
    email: pick(process.env.NEXT_PUBLIC_EMAIL, "info@yavuzgidakarabuk.com"),
    address: pick(process.env.NEXT_PUBLIC_ADDRESS, "Barış Mahallesi, Kastamonu Yolu Üzeri Sokak No: 57, Karabük"),
    workingHours: "Hafta içi 08:30 – 18:30 · Cumartesi 09:00 – 14:00",
  },
  // Gerçek hesap adresleri girilene kadar boş (boşken simgeler gösterilmez)
  social: {
    instagram: pick(process.env.NEXT_PUBLIC_INSTAGRAM, ""),
    facebook: pick(process.env.NEXT_PUBLIC_FACEBOOK, ""),
  },
  commerce: {
    freeShippingThreshold: 2500,
    shippingFee: 149,
    codFee: 0,
    currency: "TRY",
    deliveryEstimate: "1–3 iş günü",
    /** Kart ödemesi arayüzde gösterilsin mi (NEXT_PUBLIC_CARD_PAYMENTS=0 ile kapatılır) */
    cardPaymentsEnabled: process.env.NEXT_PUBLIC_CARD_PAYMENTS !== "0",
  },
  /**
   * Ürün görselleri GitHub deposundaki `gorseller/` klasöründe durur ve jsDelivr CDN üzerinden çekilir;
   * Vercel'e yüklenmez. Dal adı değişirse (ör. main) NEXT_PUBLIC_IMAGE_BASE ile güncellenir.
   */
  images: { base: pick(process.env.NEXT_PUBLIC_IMAGE_BASE, "https://cdn.jsdelivr.net/gh/rebirthsoftware-code/yavuzgida@claude/umba-gida-ecommerce-48prkj/gorseller").replace(/\/$/, "") },
  /** Sipariş API'si aynı uygulamadadır (Vercel). Statik demo (GitHub Pages) üzerinde çalışmaz. */
  api: { url: pick(process.env.NEXT_PUBLIC_API_URL, "/api") },
  forms: {
    endpoint: pick(process.env.NEXT_PUBLIC_FORM_ENDPOINT, ""),
    accessKey: pick(process.env.NEXT_PUBLIC_FORM_ACCESS_KEY, ""),
  },
  bank: {
    holder: pick(process.env.NEXT_PUBLIC_BANK_HOLDER, "Yavuz Gıda Sanayi ve Ticaret Ltd. Şti."),
    bankName: pick(process.env.NEXT_PUBLIC_BANK_NAME, "Banka Adı"),
    iban: pick(process.env.NEXT_PUBLIC_IBAN, "TR00 0000 0000 0000 0000 0000 00"),
  },
  legal: {
    companyName: pick(process.env.NEXT_PUBLIC_COMPANY_NAME, "Yavuz Gıda Sanayi ve Ticaret Ltd. Şti."),
    mersis: pick(process.env.NEXT_PUBLIC_MERSIS, ""),
    taxOffice: pick(process.env.NEXT_PUBLIC_TAX_OFFICE, ""),
    taxNo: pick(process.env.NEXT_PUBLIC_TAX_NO, ""),
  },
} as const;
