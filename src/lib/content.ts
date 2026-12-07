/**
 * Yönetim panelinden düzenlenen site içeriği: tipler, varsayılanlar ve birleştirme kuralları.
 * Saf modül (sunucu + istemci). Veritabanı erişimi `server/content.ts`, demo deposu `lib/demo-content.ts` içindedir.
 */
import type { Product, Variant, ProductTag, Category } from "./types";
import { categories as baseCategories } from "./categories";
import { textOf } from "./texts";
import { site } from "./site";
import { defaultLegalTexts } from "./legal-texts";
import { references as defaultReferences, referenceStats as defaultReferenceStats } from "./references";

/* ------------------------------- Site ayarları ------------------------------ */

export type HeroAccent = "gold" | "orange" | "pink" | "sky";
export type HeroSlideCfg = {
  id: string;
  enabled: boolean;
  /** Yerleşik fotoğraf anahtarı (depoda gorseller/hero/<anahtar>.webp, CDN'den çekilir) veya tam URL */
  image: string;
  tab: string;
  tabSub: string;
  kicker: string;
  /** *yıldızlar* arasındaki bölüm vurgu rengiyle gösterilir */
  title: string;
  text: string;
  chips: string[];
  ctaLabel: string;
  ctaHref: string;
  altLabel?: string;
  altHref?: string;
  accent: HeroAccent;
};

export type TileStyle = "green" | "orange" | "blue" | "white" | "coal";
export type TileIcon = "truck" | "percent" | "boxes" | "building" | "store" | "coffee" | "chat";
export type TileCfg = { id: string; title: string; text: string; href: string; style: TileStyle; icon: TileIcon };

export type ReferenceCfg = { name: string; city: string; type: string; since?: number; logo?: string };

export type LegalKey = "iade" | "kvkk" | "gizlilik";
export const legalTitles: Record<LegalKey, string> = {
  iade: "İptal ve İade Koşulları",
  kvkk: "KVKK Aydınlatma Metni",
  gizlilik: "Gizlilik ve Çerez Politikası",
};

export type SiteConfig = {
  announcement: { enabled: boolean; text: string; href: string };
  contact: { phone: string; whatsapp: string; email: string; address: string; workingHours: string };
  social: { instagram: string; facebook: string };
  commerce: { freeShippingThreshold: number; shippingFee: number; deliveryEstimate: string; cutoffHour: number; cardPayments: boolean };
  bank: { holder: string; bankName: string; iban: string };
  legal: { companyName: string; mersis: string; taxOffice: string; taxNo: string; texts: Record<LegalKey, string> };
  hero: HeroSlideCfg[];
  tiles: TileCfg[];
  references: ReferenceCfg[];
  referenceStats: { value: string; label: string }[];
  blend: { minKg: number; leadTime: string; note: string };
  /** Kategori başına ek ayar: gizle / ad / açıklama (eski biçim; categoryTree varsa onun üstüne uygulanır) */
  categories: Record<string, { hidden?: boolean; name?: string; description?: string }>;
  /** Yönetimden düzenlenen tam kategori ağacı; yoksa koddaki varsayılan liste kullanılır */
  categoryTree?: Category[];
  /** Serbest metinler (bkz. lib/texts.ts) */
  texts: Record<string, string>;
  /** Sık sorulan sorular */
  faq: { q: string; a: string }[];
  /** Sepet tutarına göre indirim kademeleri (₺) */
  discountTiers: { min: number; amount: number }[];
};

export type FaqItem = { q: string; a: string };
export type DiscountTierCfg = { min: number; amount: number };

export const defaultFaq: FaqItem[] = [
  { q: "Minimum sipariş tutarı var mı?", a: "Bireysel siparişlerde minimum tutar yoktur. Kurumsal fiyat listesi aylık alım hacmine göre düzenlenir." },
  { q: "Nasıl sipariş verebilirim?", a: "Sitede online ödeme alınmaz. Ürünleri sepete ekleyin ve \"WhatsApp'tan Sipariş Ver\" düğmesine basın; sepetiniz ürünler, adetler ve tutarla birlikte hazır mesaj olarak WhatsApp hattımıza gelir. Dilerseniz telefonla da sipariş verebilirsiniz." },
  { q: "Ödeme ve teslimat nasıl yapılıyor?", a: "Siparişinizi WhatsApp'tan aldıktan sonra ödeme ve teslimat ayrıntılarını sizinle birlikte netleştiriyoruz." },
  { q: "Fiyatlara KDV dahil mi?", a: "Evet, sitede gösterilen fiyatlar KDV dahildir." },
  { q: "Toplu alımda indirim var mı?", a: "Yüksek hacimli ve düzenli alımlar için kurumsal teklif isteyebilirsiniz; alım hacminize göre fiyat listesi hazırlıyoruz." },
  { q: "Numune alabilir miyim?", a: "Kurumsal müşterilerimiz numune taleplerini Kurumsal sayfasındaki teklif formundan veya WhatsApp üzerinden iletebilir." },
  { q: "Kurumsal fatura kesiyor musunuz?", a: "Evet. Siparişinizi verirken firma unvanı, vergi dairesi ve vergi numaranızı WhatsApp'tan iletmeniz yeterli." },
  { q: "İade koşulları nedir?", a: "Açılmamış ve ambalajı bozulmamış ürünlerde iade ve değişim için bize ulaşın; ayrıntılar İptal ve İade sayfasındadır." },
];

const baseDiscount: DiscountTierCfg[] = [
  { min: 2000, amount: 50 },
  { min: 2400, amount: 70 },
  { min: 2900, amount: 140 },
  { min: 3500, amount: 200 },
  { min: 4100, amount: 246 },
  { min: 4700, amount: 329 },
  { min: 5300, amount: 424 },
  { min: 5900, amount: 531 },
  { min: 6500, amount: 650 },
];
for (let min = 7100, amount = 710; min <= 20000; min += 600, amount += 60) baseDiscount.push({ min, amount });
export const defaultDiscountTiers: DiscountTierCfg[] = baseDiscount;

export const defaultHero: HeroSlideCfg[] = [
  { id: "surup", enabled: true, image: "firsat", tab: "Şuruplar", tabSub: "Unicomix · Da Vinci · Bonmiel", kicker: "Kahve ve kokteyl şurupları", title: "Üç markada *100'den fazla* şurup aroması", text: "Unicomix, Da Vinci ve Bonmiel şurupları tek adreste: karamel, vanilya ve fındıktan chai tea latte'ye, barınızın tüm aromaları.", chips: ["115 çeşit şurup", "700–750 ml şişe", "Koli içi 6–12 adet"], ctaLabel: "Şurupları Gör", ctaHref: "/kategori/surup", altLabel: "Meyve püreleri", altHref: "/kategori/pure", accent: "orange" },
  { id: "kahve", enabled: true, image: "kahve", tab: "Kahve", tabSub: "Espresso, filtre, Türk kahvesi", kicker: "Kahve · reçetenize özel blend", title: "Barınıza özel *espresso* harmanları", text: "Espresso Blend, Special ve Platinium çekirdekler, Türk kahvesi ve filtre kahve. Kahve grubunda reçetenize göre özel blend hazırlanır.", chips: ["Espresso çekirdek 1 kg", "Türk kahvesi ve filtre", "Reçeteye özel blend"], ctaLabel: "Kahveleri Keşfet", ctaHref: "/kategori/kahve", altLabel: "Özel harman", altHref: "/ozel-harman", accent: "gold" },
  { id: "sos", enabled: true, image: "pasta", tab: "Soslar", tabSub: "Dekor, gurme ve waffle sosları", kicker: "Soslar · dekor, gurme, waffle", title: "Tatlı ve kahveler için *gurme soslar*", text: "Unicomix dekor ve profesyonel soslar ile Da Vinci soslar; mocha, frappe ve tatlı servisi için. Efes waffle sosları ayrı kategoride.", chips: ["750 ml dekor sos", "2,5 kg profesyonel sos", "Waffle sosları"], ctaLabel: "Sosları İncele", ctaHref: "/kategori/sos", altLabel: "Waffle sosları", altHref: "/kategori/waffle-sos", accent: "pink" },
  { id: "harman", enabled: true, image: "harman", tab: "Özel Harman", tabSub: "Kendi markanızla espresso", kicker: "Private label · Özel harman", title: "Kendi markanızla *espresso harmanı* oluşturun", text: "Orijin oranlarını belirleyin, kavurma derecesini seçin, markanızın adını yazın. Yavuz Gıda kavursun, etiketlesin, göndersin.", chips: ["11 orijin, 3 kavurma derecesi", "Markanızın adıyla etiket", "Minimum 10 kg"], ctaLabel: "Harmanınızı Oluşturun", ctaHref: "/ozel-harman", altLabel: "Nasıl çalışır?", altHref: "/ozel-harman#nasil", accent: "gold" },
  { id: "kurumsal", enabled: true, image: "panel", tab: "Kurumsal Satış", tabSub: "Kafe, otel ve restoranlara", kicker: "Kurumsal ve toptan satış", title: "İşletmenize özel *fiyat listesi* alın", text: "Kafe, restoran, otel ve zincir işletmeler için alım hacmine göre fiyat, e-fatura ve düzenli tedarik. Formu doldurun, fiyat listenizi gönderelim.", chips: ["Hacme göre fiyat", "E-fatura ve cari hesap", "Satış temsilcisi"], ctaLabel: "Teklif Alın", ctaHref: "/kurumsal", altLabel: "Tüm ürünler", altHref: "/urunler", accent: "sky" },
];

export const defaultTiles: TileCfg[] = [
  { id: "whatsapp", title: "WhatsApp ile sipariş", text: "Sepetinizi tek tıkla gönderin", href: "/sepet", style: "white", icon: "chat" },
  { id: "fiyat", title: "Fiyatlar KDV dahil", text: "Tüm ürünlerde güncel fiyat", href: "/urunler", style: "white", icon: "percent" },
  { id: "harman", title: "Özel harman", text: "Kendi markanızla espresso", href: "/ozel-harman", style: "white", icon: "coffee" },
  { id: "kurumsal", title: "Kurumsal satış", text: "İşletmenize özel fiyat listesi", href: "/kurumsal", style: "white", icon: "building" },
];


export const defaultConfig: SiteConfig = {
  announcement: { enabled: true, text: "Siparişleriniz için WhatsApp: 0543 483 79 10", href: "/sepet" },
  contact: { phone: site.contact.phone, whatsapp: site.contact.whatsapp, email: site.contact.email, address: site.contact.address, workingHours: site.contact.workingHours },
  social: { instagram: site.social.instagram, facebook: site.social.facebook },
  commerce: { freeShippingThreshold: site.commerce.freeShippingThreshold, shippingFee: site.commerce.shippingFee, deliveryEstimate: site.commerce.deliveryEstimate, cutoffHour: 14, cardPayments: site.commerce.cardPaymentsEnabled },
  bank: { holder: site.bank.holder, bankName: site.bank.bankName, iban: site.bank.iban },
  legal: {
    companyName: site.legal.companyName,
    mersis: site.legal.mersis,
    taxOffice: site.legal.taxOffice,
    taxNo: site.legal.taxNo,
    texts: { ...defaultLegalTexts },
  },
  hero: defaultHero,
  tiles: defaultTiles,
  references: defaultReferences,
  referenceStats: defaultReferenceStats,
  blend: { minKg: 10, leadTime: "7–10 iş günü", note: "Orijin fiyatları ve işçilik; kesin fiyat teklifle netleşir." },
  categories: {},
  texts: {},
  faq: defaultFaq,
  discountTiers: defaultDiscountTiers,
};

const num = (v: unknown, fallback: number, min: number, max: number) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};

/** Kargo / ödeme ayarlarını makul aralıklara sıkıştırır (hatalı kayıt siparişleri bozamaz). */
function cleanCommerce(c: SiteConfig["commerce"]): SiteConfig["commerce"] {
  const d = defaultConfig.commerce;
  return {
    freeShippingThreshold: num(c.freeShippingThreshold, d.freeShippingThreshold, 0, 10_000_000),
    shippingFee: num(c.shippingFee, d.shippingFee, 0, 100_000),
    deliveryEstimate: typeof c.deliveryEstimate === "string" && c.deliveryEstimate.trim() ? c.deliveryEstimate.trim().slice(0, 60) : d.deliveryEstimate,
    cutoffHour: Math.round(num(c.cutoffHour, d.cutoffHour, 0, 23)),
    cardPayments: c.cardPayments !== false,
  };
}

/** İndirim kademeleri: geçersiz satırlar atılır; indirim sepet alt sınırının yarısını aşamaz. */
function cleanTiers(tiers: unknown[]): SiteConfig["discountTiers"] {
  const out: SiteConfig["discountTiers"] = [];
  for (const t of tiers.slice(0, 100)) {
    if (!t || typeof t !== "object") continue;
    const min = Number((t as { min?: unknown }).min);
    const amount = Number((t as { amount?: unknown }).amount);
    if (!Number.isFinite(min) || !Number.isFinite(amount) || min <= 0 || amount <= 0) continue;
    out.push({ min: Math.round(min * 100) / 100, amount: Math.min(Math.round(amount * 100) / 100, Math.round(min * 50) / 100) });
  }
  return out.sort((a, b) => a.min - b.min);
}

/** Online ödeme ve kargo dönemine ait kayıtlı yasal metinler (PayTR, kargo süreçleri) güncel varsayılanla değiştirilir; kaldırılan sayfaların metinleri düşer. */
function cleanLegalTexts(texts: Record<string, string>): Record<LegalKey, string> {
  const out = {} as Record<LegalKey, string>;
  for (const k of Object.keys(legalTitles) as LegalKey[]) {
    const v = texts[k] ?? defaultConfig.legal.texts[k];
    out[k] = /PayTR|kargoya veril|anlaşmalı kargo firma/i.test(v) ? defaultConfig.legal.texts[k] : v;
  }
  return out;
}

/** Kayıtlı (kısmi) yapılandırmayı varsayılanların üstüne bindirir; eksik alanlar varsayılandan tamamlanır. */
export function mergeConfig(saved: unknown): SiteConfig {
  const s = (saved && typeof saved === "object" ? saved : {}) as Partial<Record<keyof SiteConfig, unknown>>;
  const obj = <T extends object>(d: T, v: unknown): T => (v && typeof v === "object" && !Array.isArray(v) ? { ...d, ...(v as Partial<T>) } : d);
  const arr = <T,>(d: T[], v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : d);
  const legal = obj(defaultConfig.legal, s.legal);
  const contact = obj(defaultConfig.contact, s.contact);
  // Eski örnek WhatsApp numarası kayıtlı kaldıysa güncel numaraya çevrilir
  if (contact.whatsapp.replace(/\D/g, "") === "905382120317") contact.whatsapp = defaultConfig.contact.whatsapp;
  // Online ödeme / kargo kaldırıldı: eski varsayılan kargo metinleri kayıtlı kaldıysa güncel varsayılanlarla değişir
  const announcement = obj(defaultConfig.announcement, s.announcement);
  if (/kargo/i.test(announcement.text) || announcement.href === "/teslimat-ve-kargo") Object.assign(announcement, defaultConfig.announcement, { enabled: announcement.enabled });
  const tiles = arr(defaultConfig.tiles, s.tiles).map((tile) => (tile.id === "kargo" && /kargo/i.test(tile.title) ? defaultTiles[0] : tile.id === "indirim" && /indirim/i.test(tile.title) ? defaultTiles[1] : tile));
  const faq = arr(defaultConfig.faq, s.faq).filter((f) => !/kargo/i.test(f.q));
  return {
    announcement,
    contact,
    social: obj(defaultConfig.social, s.social),
    commerce: cleanCommerce(obj(defaultConfig.commerce, s.commerce)),
    bank: obj(defaultConfig.bank, s.bank),
    legal: { ...legal, texts: cleanLegalTexts(obj(defaultConfig.legal.texts, (s.legal as { texts?: unknown } | undefined)?.texts)) },
    hero: arr(defaultConfig.hero, s.hero),
    tiles,
    references: arr(defaultConfig.references, s.references),
    referenceStats: arr(defaultConfig.referenceStats, s.referenceStats),
    blend: obj(defaultConfig.blend, s.blend),
    categories: obj(defaultConfig.categories, s.categories),
    categoryTree: Array.isArray(s.categoryTree) ? (s.categoryTree as Category[]) : undefined,
    texts: obj(defaultConfig.texts, s.texts),
    faq,
    discountTiers: cleanTiers(arr(defaultConfig.discountTiers, s.discountTiers)),
  };
}

/** `*vurgu*` işaretli başlığı parçalara ayırır. */
export function splitHighlight(title: string): { text: string; accent: boolean }[] {
  return title
    .split(/(\*[^*]+\*)/g)
    .filter(Boolean)
    .map((part) => (part.startsWith("*") && part.endsWith("*") ? { text: part.slice(1, -1), accent: true } : { text: part, accent: false }));
}

export const whatsappHrefFor = (number: string, text?: string) => `https://wa.me/${number.replace(/\D/g, "")}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
export const telHrefFor = (phone: string) => `tel:+9${phone.replace(/\D/g, "")}`;

/* -------------------------------- Ürün yamaları ------------------------------ */

export type VariantPatch = Partial<Variant> & { id: string; remove?: boolean };
export type ProductPatch = {
  name?: string;
  brand?: string;
  short?: string;
  description?: string;
  category?: string;
  subcategory?: string;
  tags?: ProductTag[];
  image?: string;
  specs?: { label: string; value: string }[];
  hidden?: boolean;
  /** Yalnızca anlaşmalı müşteri panelinde göster */
  panelOnly?: boolean;
  variants?: VariantPatch[];
  /** Vitrinde öne çıkarma sırası (küçük önce) */
  featured?: number;
};

/** Yönetimde oluşturulan ürünler bu ön ekle saklanır; katalog JSON'una karışmaz. */
export const CUSTOM_PREFIX = "u-";

export type ContentState = {
  config: SiteConfig;
  patches: Record<string, ProductPatch>;
  customs: Product[];
  version: number;
};

export function applyPatch(p: Product, patch: ProductPatch | undefined): Product | null {
  if (!patch) return p;
  if (patch.hidden) return null;
  let variants = p.variants;
  if (patch.variants?.length) {
    const map = new Map(variants.map((v) => [v.id, v]));
    for (const vp of patch.variants) {
      if (vp.remove) {
        map.delete(vp.id);
        continue;
      }
      const cur = map.get(vp.id);
      if (cur) map.set(vp.id, { ...cur, ...stripUndefined(vp) });
      else if (vp.label && typeof vp.price === "number") map.set(vp.id, { id: vp.id, label: vp.label, sku: vp.sku ?? `YVZ-${p.slug.toUpperCase().slice(0, 9)}-${vp.id}`, price: vp.price, oldPrice: vp.oldPrice, amount: vp.amount ?? 1, amountUnit: vp.amountUnit ?? "adet", inStock: vp.inStock ?? true, caseQty: vp.caseQty });
    }
    variants = [...map.values()];
    if (!variants.length) variants = p.variants;
  }
  const { variants: _v, hidden: _h, featured: _f, ...rest } = patch;
  void _v;
  void _h;
  void _f;
  return { ...p, ...stripUndefined(rest), variants } as Product;
}

function stripUndefined<T extends object>(o: T): T {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as T;
}

/** Temel katalog + yamalar + yönetimde eklenen ürünler → yayınlanan ürün listesi. */
export function mergeCatalog(base: Product[], patches: Record<string, ProductPatch>, customs: Product[]): Product[] {
  const out: Product[] = [];
  for (const p of base) {
    const r = applyPatch(p, patches[p.slug]);
    if (r) out.push(r);
  }
  for (const c of customs) {
    const r = applyPatch(c, patches[c.slug]);
    if (r) out.push(r);
  }
  return out;
}

const tl = (n: number) => n.toLocaleString("tr-TR");
/** IBAN gerçek mi (örnek "TR00 0000 …" değil, TR + 24 hane)? */
export const ibanReady = (iban: string) => {
  const d = iban.replace(/\s/g, "").toUpperCase();
  return /^TR\d{24}$/.test(d) && /[1-9]/.test(d.slice(4));
};
/** Telefon gerçek mi (örnek 0500 000 00 00 değil)? */
export const phoneReady = (phone: string) => {
  const d = phone.replace(/\D/g, "").replace(/^90/, "").replace(/^0/, "");
  return d.length === 10 && d !== "5000000000" && /[1-9]/.test(d.slice(3));
};

/** MERSİS numarası girilmiş mi (boş veya tümü sıfır değilse) */
export const hasMersis = (m: string) => /[1-9]/.test(m);

/**
 * Yasal metinlerdeki {alan} yer tutucularını ayarlardaki güncel bilgilerle doldurur (bkz. lib/legal-texts.ts).
 * Böylece telefon, adres, kargo ücreti gibi bilgiler değişince yasal sayfalar da kendiliğinden güncellenir.
 */
export function fillLegal(text: string, config: SiteConfig): string {
  const { contact, legal, commerce } = config;
  const seller = [`Unvan: ${legal.companyName}`, `Adres: ${contact.address}`, `Telefon: ${contact.phone}`, `E-posta: ${contact.email}`, legal.taxOffice || legal.taxNo ? `Vergi Dairesi / No: ${[legal.taxOffice, legal.taxNo].filter(Boolean).join(" / ")}` : "", hasMersis(legal.mersis) ? `MERSİS No: ${legal.mersis}` : ""].filter(Boolean).join("\n");
  const vars: Record<string, string> = {
    firma: legal.companyName,
    adres: contact.address,
    telefon: contact.phone,
    eposta: contact.email,
    site: site.url.replace(/^https?:\/\//, ""),
    satici: seller,
    kargoUcreti: tl(commerce.shippingFee),
    ucretsizKargo: tl(commerce.freeShippingThreshold),
    teslimat: commerce.deliveryEstimate,
    saat: String(commerce.cutoffHour),
  };
  return text.replace(/\{(\w+)\}/g, (m, k: string) => vars[k] ?? m);
}

/** Metin anahtarı (bkz. lib/texts.ts) */
export const t = (config: SiteConfig, key: string) => textOf(config.texts, key);

/** "shop": herkese açık mağaza · "panel": anlaşmalı müşteri paneli (yalnızca panele özel kategori ve ürünler dâhil) */
export type CatalogScope = "shop" | "panel";

/**
 * Yayınlanan kategori ağacı: yönetimden düzenlenen ağaç (yoksa varsayılan) + eski ayarlar; gizliler düşer, sıraya dizilir.
 * Mağaza kapsamında yalnızca panele özel (`panelOnly`) kategoriler de düşer.
 */
export function effectiveCategories(config: SiteConfig, base: Category[] = baseCategories, scope: CatalogScope = "shop"): Category[] {
  const tree = withDefaultImages(config.categoryTree?.length ? config.categoryTree : base, base);
  return applyCategoryOverrides(tree, config.categories)
    .filter((c) => !c.hidden && (scope === "panel" || !c.panelOnly))
    .slice()
    .sort((a, b) => a.order - b.order);
}

/** Kayıtlı ağaçta kapak fotoğrafı tanımsızsa (alan hiç yoksa) varsayılan kategorinin fotoğrafını kullanır; "" bilinçli olarak boş bırakılmış demektir. */
export function withDefaultImages(tree: Category[], base: Category[] = baseCategories): Category[] {
  return tree.map((c) => (c.image === undefined ? { ...c, image: base.find((b) => b.slug === c.slug)?.image } : c));
}

/** Yönetim için tüm kategoriler (gizliler dâhil), sıralı. */
export function allCategories(config: SiteConfig, base: Category[] = baseCategories): Category[] {
  const tree = withDefaultImages(config.categoryTree?.length ? config.categoryTree : base, base);
  return applyCategoryOverrides(tree, config.categories, true)
    .slice()
    .sort((a, b) => a.order - b.order);
}

/** Açık renkli arka plan: ana rengin çok açık tonu. */
export function softColor(hex: string): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return "#f3f4f6";
  const n = parseInt(m[1], 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const mix = (c: number) => Math.round(c + (255 - c) * 0.86);
  return `#${[mix(r), mix(g), mix(b)].map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

/** Kategori ad/açıklama/gizleme ayarlarını uygular; gizli kategoriler listeden düşer. */
export function applyCategoryOverrides<T extends { slug: string; name: string; description: string }>(cats: T[], overrides: SiteConfig["categories"], keepHidden = false): T[] {
  return cats
    .filter((c) => keepHidden || !overrides[c.slug]?.hidden)
    .map((c) => {
      const o = overrides[c.slug];
      if (!o) return c;
      return { ...c, name: o.name?.trim() ? o.name.trim() : c.name, description: o.description?.trim() ? o.description.trim() : c.description };
    });
}

export function slugify(s: string): string {
  const map: Record<string, string> = { ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", Ç: "c", Ğ: "g", İ: "i", Ö: "o", Ş: "s", Ü: "u" };
  return s
    .replace(/[çğıöşüÇĞİÖŞÜ]/g, (ch) => map[ch] ?? ch)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}
