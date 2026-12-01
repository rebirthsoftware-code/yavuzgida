/**
 * Gerçek ürün kataloğu: tedarikçi fiyat listelerinden (Unicomix 2026-03, Da Vinci / Yavuz Gıda, Bonmiel, MyCake 2026-10)
 * `src/data/catalog.json` ve `src/data/catalog-index.json` üretir.
 *
 *   node scripts/build-catalog.mjs
 *
 * - Listelerde üstü çizili / işaretli ürünler alınmamıştır.
 * - Unicomix fiyatları listedeki SAHA sütunudur (KDV hariç); Yavuz Gıda / Da Vinci fiyatları listedeki fiyattır.
 * - Fiyatı olmayan ürünler (Bonmiel, pompalar) `price: 0` ile girilir → mağazada "Fiyat sorunuz".
 * - Görseller depodaki `gorseller/urunler/<marka>/<slug>.webp` dosyasından otomatik eşlenir (bkz. lib/images.ts).
 */
import { writeFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CREATED = "2026-11-29";

const slugify = (s) =>
  s
    .replace(/[çğıöşüÇĞİÖŞÜ]/g, (ch) => ({ ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", Ç: "c", Ğ: "g", İ: "i", Ö: "o", Ş: "s", Ü: "u" })[ch])
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/* Aroma → renk tonu (fotoğraf yokken üretilen ambalaj görseli için) ve popülerlik sırası */
const HUES = [
  [/beyaz çikolata|vanilya|hindistan|fildişi|şeker|salep|süt/i, 42],
  [/çikolata|kahve|mocha|tiramisu|bitter|espresso|lotus|kurabiye|tarçın|chai|baharat/i, 22],
  [/karamel|toffee|akçaağaç|butterscotch|pekan|fındık|badem|antep|fıstık/i, 30],
  [/çilek|frambuaz|ahududu|nar|vişne|kırmızı|karpuz|gül|ruby|hibisk|berry|orman|frenk|kiraz/i, 350],
  [/yaban mersini|böğürtlen|karadut|blue|mavi|turunç|lavanta/i, 250],
  [/nane|elma|kivi|misket|lime|mojito|matcha|yeşil|ada çayı|ıhlamur/i, 110],
  [/limon|ananas|muz|mango|şeftali|portakal|çarkıfelek|tropikal|kavun|yuzu|zencefil|pumpkin|papatya|kuşburnu/i, 38],
];
const hueOf = (name) => (HUES.find(([re]) => re.test(name)) ?? [null, 200])[1];
const TOP = ["karamel", "vanilya", "fındık", "çikolata", "beyaz çikolata", "tuzlu karamel", "çilek", "toffee nut", "kurabiye", "hindistan cevizi", "chai", "tarçın", "nane", "mango", "yaban mersini", "şeftali", "frambuaz", "ahududu", "muz", "blue", "turunç"];
const popOf = (name, base) => {
  const n = name.toLocaleLowerCase("tr-TR");
  const i = TOP.findIndex((k) => n.includes(k));
  return base + (i < 0 ? 0 : Math.max(2, 24 - i));
};

const products = [];
const seen = new Set();
function add({ brand, name, category, subcategory, label, amount, unit, price, caseQty, code, art = "bottle", short, description, specs = [], pop = 50, alias, panelOnly, brandInSlug = true }) {
  let slug = slugify(brandInSlug ? `${brand} ${name}` : name);
  if (label && /kg|l$/i.test(label) && seen.has(slug)) slug += "-" + slugify(label);
  if (seen.has(slug)) throw new Error("Tekrarlı slug: " + slug);
  seen.add(slug);
  const sku = code ?? `YG-${slug.toUpperCase().slice(0, 22)}`;
  const baseSpecs = [
    { label: "Marka", value: brand },
    { label: "Net miktar", value: label },
    ...(caseQty ? [{ label: "Koli içi", value: `${caseQty} adet` }] : []),
    ...(alias ? [{ label: "Diğer adı", value: alias }] : []),
    ...specs,
  ];
  products.push({
    slug,
    name,
    brand,
    art,
    rating: 0,
    reviews: 0,
    sold: 0,
    category,
    subcategory,
    short: short ?? `${brand} ${name} ${label}`,
    description: description ?? `${brand} ${name}, ${label}.`,
    tags: [],
    variants: [{ id: "std", label, sku, price, amount, amountUnit: unit, inStock: true, ...(caseQty ? { caseQty } : {}) }],
    specs: baseSpecs,
    hue: hueOf(name),
    popularity: popOf(name, pop),
    createdAt: CREATED,
    ...(panelOnly ? { panelOnly: true } : {}),
  });
}

/* ============================ UNICOMIX (2026-03, SAHA fiyatı) ============================ */
const U = "Unicomix";
const uniSyrups = [
  ["152070101", "Çikolata Şurubu", "Chocolate"],
  ["152070201", "Çilek Şurubu", "Strawberry"],
  ["152070301", "Karamel Şurubu", "Caramel"],
  ["152070401", "Turunç (Blue Curaçao) Şurubu", "Blue Curaçao"],
  ["152070501", "Nar (Grenadine) Şurubu", "Grenadine"],
  ["152070601", "Nane Şurubu", "Mint"],
  ["152070600-BN", "Bahçe Nanesi Şurubu", "Garden Mint"],
  ["152070600-MC", "Mürver Çiçeği Şurubu", "Elderflower"],
  ["152070701", "Muz Şurubu", "Banana"],
  ["152070801", "Ananas Şurubu", "Pineapple"],
  ["152070901", "Vanilya Şurubu", "Vanilla"],
  ["152071001", "Kavun Şurubu", "Melon"],
  ["152071101", "Hindistan Cevizi Şurubu", "Coconut"],
  ["152071201", "Beyaz Çikolata Şurubu", "White Chocolate"],
  ["152071301", "Misket Limon (Lime) Şurubu", "Lime"],
  ["152071401", "Karpuz Şurubu", "Watermelon"],
  ["152071501", "Karadut Şurubu", "Black Mulberry"],
  ["152071601", "Kivi Şurubu", "Kiwi"],
  ["152071701", "Irish Cream Şurubu", "Irish Cream"],
  ["152071801", "Yeşil Elma Şurubu", "Green Apple"],
  ["152071901", "Şeftali Şurubu", "Peach"],
  ["152072001", "Fındık Şurubu", "Hazelnut"],
  ["152072101", "Böğürtlen Şurubu", "Blackberry"],
  ["152072201", "Acı Badem Şurubu", "Bitter Almond"],
  ["152072301", "Limon Şurubu", "Lemon"],
  ["152072401", "Şeker Şurubu", "Sugar"],
  ["152072501", "Sakız Şurubu", ""],
  ["152072601", "Frambuaz Şurubu", "Raspberry"],
  ["152072701", "Tropikal Şurup", "Tropical"],
  ["152072801", "Mango Şurubu", "Mango"],
  ["152072901", "Kahve Şurubu", "Coffee"],
  ["152073001", "Mojito Şurubu", "Mojito"],
  ["152073201", "Esmer Şeker Şurubu", "Brown Sugar"],
  ["152073301", "Kırmızı Orman Meyveli Şurup", "Red Forest Fruits"],
  ["152073401", "Antep Fıstıklı Şurup", "Pistachio"],
  ["152073501", "Zencefil Şurubu", "Ginger"],
  ["152073601", "Tarçın Şurubu", "Cinnamon"],
  ["152073701", "Çarkıfelek Şurubu", "Passion Fruit"],
  ["152073801", "Frenk Üzümü Şurubu", "Currant"],
  ["152073901", "Vişne Şurubu", "Sour Cherry"],
  ["152074101", "Yaban Mersini Şurubu", "Blueberry"],
  ["152074301", "Tiramisu Şurubu", "Tiramisu"],
  ["152074501", "Portakal Şurubu", "Orange"],
  ["152079101", "Pumpkin Spice Şurubu", "Pumpkin Spice"],
  ["152075101", "Bubble Gum Şurubu", "Bubble Gum"],
  ["152075801", "Kurabiye Şurubu", "Cookie"],
  ["152075901", "Akçaağaç Şurubu", "Maple"],
  ["152076001", "Chai Tea Latte Şurubu", "Chai Tea Latte", 361.57],
  ["152076201", "Tuzlu Karamel Şurubu", "Salted Caramel", 361.57],
  ["152078701", "Toffee Nut Şurubu", "Toffee Nut", 383.18],
  ["152078801", "Cool Lime Şurubu", "Cool Lime", 383.18],
  ["152078901", "Hibiskus Şurubu", "Hibiscus", 383.18],
  ["152078801-CB", "Cool Berry Şurubu", "Cool Berry", 383.18],
];
for (const [code, name, en, price = 292.14] of uniSyrups)
  add({ brand: U, name, category: "surup", subcategory: "unicomix-surup", label: "700 ml", amount: 700, unit: "ml", price, caseQty: 6, code, alias: en ? `${en} Syrup` : undefined, pop: 60, short: "Kahve ve kokteyl şurubu, 700 ml cam şişe", description: `Unicomix ${name}; kahve, kokteyl, limonata ve soğuk içecekler için aroma şurubu. 700 ml cam şişe, koli içi 6 adet.` });

const uniPurees = [
  ["152121901", "Çarkıfelek Püresi", "Passion Fruit", 597.5],
  ["152122001", "Hindistan Cevizi Püresi", "Coconut", 553.8],
  ["152120401", "Böğürtlen Püresi", "Blackberry", 553.8],
  ["152121501", "Frambuaz Püresi", "Raspberry", 553.8],
  ["152121601", "Kırmızı Orman Meyveli Püre", "Red Forest", 553.8],
  ["152121701", "Yaban Mersini Püresi", "Blueberry", 553.8],
  ["152122401", "Yuzu Püresi", "Yuzu", 553.8],
  ["152120101", "Çilek Püresi", "Strawberry", 392.02],
  ["152120201", "Mango Püresi", "Mango", 392.02],
  ["152120301", "Kavun Püresi", "Melon", 392.02],
  ["152120501", "Karadut Püresi", "Black Mulberry", 392.02],
  ["152120601", "Vişne Püresi", "Sour Cherry", 392.02],
  ["152120701", "Şeftali Püresi", "Peach", 392.02],
  ["152120801", "Muz Püresi", "Banana", 392.02],
  ["152120901", "Karpuz Püresi", "Watermelon", 392.02],
  ["152121001", "Ananas Püresi", "Pineapple", 392.02],
  ["152121101", "Yeşil Elma Püresi", "Green Apple", 392.02],
  ["152121201", "Kivi Püresi", "Kiwi", 392.02],
  ["152121301", "Limon Püresi", "Lemon", 392.02],
  ["152121401", "Tropikal Püre", "Tropical", 392.02],
  ["152121801", "Portakal Püresi", "Orange", 392.02],
];
for (const [code, name, en, price] of uniPurees)
  add({ brand: U, name, category: "pure", subcategory: "unicomix-pure", label: "1150 g", amount: 1150, unit: "g", price, caseQty: 6, code, alias: `${en} Purée`, pop: 48, short: "Meyve püresi, 1150 g", description: `Unicomix ${name}; smoothie, frozen, kokteyl ve limonata için meyve püresi. 1150 g şişe, koli içi 6 adet.` });

for (const [code, name, en] of [
  ["152110101", "Çikolata Dekor Sos", "Chocolate"],
  ["152110201", "Çilek Dekor Sos", "Strawberry"],
  ["152110301", "Karamel Dekor Sos", "Caramel"],
  ["152110701", "Beyaz Çikolata Dekor Sos", "White Chocolate"],
])
  add({ brand: U, name, category: "sos", subcategory: "dekor-sos", label: "750 ml", amount: 750, unit: "ml", price: 164.4, caseQty: 10, code, alias: `${en} Decor Sauce`, pop: 52, short: "Dekor sosu, 750 ml sıkılabilir şişe", description: `Unicomix ${name}; kahve, tatlı ve bardak süslemesi için dekor sosu. 750 ml, koli içi 10 adet.` });

for (const [code, name, en, price] of [
  ["152085001", "Profesyonel Çikolata Sos", "Chocolate", 728.69],
  ["152085101", "Profesyonel Beyaz Çikolata Sos", "White Chocolate", 728.69],
  ["152085201", "Profesyonel Karamel Sos", "Caramel", 728.69],
  ["152085000-TK", "Profesyonel Tuzlu Karamel Sos", "Salted Caramel", 757.84],
  ["152085000-BK", "Profesyonel Tereyağlı Karamel Sos", "Butter Caramel", 757.84],
  ["152085000-RC", "Profesyonel Ruby Chocolate Sos", "Ruby Chocolate", 757.84],
  ["152858000", "Profesyonel Lotus Sos", "Lotus", 757.84],
])
  add({ brand: U, name, category: "sos", subcategory: "profesyonel-sos", label: "2500 g", amount: 2500, unit: "g", price, caseQty: 4, code, alias: `${en} Sauce`, pop: 54, short: "Profesyonel gurme sos, 2,5 kg", description: `Unicomix ${name}; mocha, sıcak çikolata, frappe ve tatlılar için yoğun kıvamlı gurme sos. 2500 g, koli içi 4 adet. Pompa ile kullanıma uygundur.` });

add({ brand: U, name: "Toz Matcha Latte", category: "toz-icecek", subcategory: "salep-chai-matcha", label: "1000 g", amount: 1000, unit: "g", price: 477, caseQty: 6, code: "152170201", art: "pouch", pop: 50, short: "Toz matcha latte karışımı, 1 kg", description: "Unicomix Toz Matcha Latte; sıcak veya soğuk matcha latte hazırlamak için toz karışım. 1000 g, koli içi 6 adet." });

for (const [name, desc] of [
  ["Siyah Şurup Pompası (Cam Şişe)", "700 ml cam şurup şişeleri için siyah dozaj pompası."],
  ["Siyah Şurup Pompası (PET Şişe)", "PET şurup şişeleri için siyah dozaj pompası."],
  ["Profesyonel Sos ve Püre Pompası", "2500 g profesyonel sos ve 1150 g püre şişeleri için dozaj pompası."],
])
  add({ brand: U, name, category: "bar-servis", subcategory: "pompa", label: "1 adet", amount: 1, unit: "adet", price: 0, art: "box", pop: 30, short: "Dozaj pompası", description: `Unicomix ${name}. ${desc}` });

/* ============================ YAVUZ GIDA FİYAT LİSTESİ ============================ */
const Y = "Yavuz Gıda";
const blendNote = " Kahve grubunda reçetenize göre özel blend hazırlanır.";
for (const [name, sub, price, desc] of [
  ["Espresso Blend", "espresso", 850, "Günlük kullanım için dengeli espresso harmanı, çekirdek."],
  ["Espresso Special", "espresso", 990, "Seçilmiş çekirdeklerle hazırlanan özel espresso harmanı, çekirdek."],
  ["Espresso Platinium", "espresso", 1200, "Üst segment espresso harmanı, çekirdek."],
  ["Türk Kahvesi", "turk-kahvesi", 800, "Taze öğütülmüş Türk kahvesi."],
  ["Filtre Kahve", "filtre-kahve", 990, "Filtre kahve makineleri için öğütülmüş kahve."],
])
  add({ brand: Y, name, category: "kahve", subcategory: sub, label: "1 kg", amount: 1000, unit: "g", price, caseQty: 10, art: "pouch", pop: 78, brandInSlug: false, short: `${name}, 1 kg`, description: `Yavuz Gıda ${name} 1 kg. ${desc} Koli içi 10 adet.${sub === "espresso" ? blendNote : ""}` });
add({ brand: "Hazar", name: "Menengiç Kahvesi", category: "kahve", subcategory: "turk-kahvesi", label: "1 kg", amount: 1000, unit: "g", price: 625, caseQty: 6, art: "pouch", pop: 55, alias: "Çedene Menengiç Kahvesi", short: "Çedene menengiç kahvesi, 1 kg", description: "Hazar Dibek Çedene Menengiç Kahvesi 1000 g. Koli içi 6 adet." });
add({ brand: "Hazar", name: "Dibek Kahvesi", category: "kahve", subcategory: "turk-kahvesi", label: "2 kg", amount: 2000, unit: "g", price: 600, caseQty: 6, art: "pouch", pop: 55, short: "Dibek kahvesi, 2 kg", description: "Hazar Dibek Kahvesi 2000 g. Koli içi 6 adet." });
add({ brand: Y, name: "Gold Kahve", category: "kahve", subcategory: "hazir-kahve", label: "500 g", amount: 500, unit: "g", price: 950, art: "jar", pop: 52, brandInSlug: false, short: "Gold hazır kahve, 500 g", description: "Gold Kahve 500 g; çözünebilir granül hazır kahve." });

for (const [name, sub, price] of [
  ["Toz Sıcak Çikolata", "sicak-cikolata", 550],
  ["Toz Sıcak Beyaz Çikolata", "sicak-cikolata", 550],
  ["Toz Sıcak Ruby Çikolata", "sicak-cikolata", 550],
  ["Toz Basse Frappe", "frappe-milkshake", 500],
  ["Toz Salep Klasik", "salep-chai-matcha", 475],
  ["Toz Chai Tea Latte", "salep-chai-matcha", 700],
  ["Toz Milkshake / Smoothie Çilek", "frappe-milkshake", 550],
  ["Toz Milkshake / Smoothie Muz", "frappe-milkshake", 550],
  ["Toz Milkshake / Smoothie Karamel", "frappe-milkshake", 550],
  ["Toz Milkshake / Smoothie Vanilya", "frappe-milkshake", 550],
  ["Toz Milkshake / Smoothie Çikolata", "frappe-milkshake", 550],
])
  add({ brand: U, name, category: "toz-icecek", subcategory: sub, label: "1000 g", amount: 1000, unit: "g", price, caseQty: 6, art: "pouch", pop: 58, short: `${name}, 1 kg`, description: `Unicomix ${name} 1000 g; kafe ve restoranlar için toz içecek karışımı. Koli içi 6 adet.` });

add({ brand: "Myday", name: "Cremio Sprey Krem Şanti", category: "bar-servis", subcategory: "santi-seker", label: "250 ml", amount: 250, unit: "ml", price: 130, caseQty: 12, art: "can", pop: 56, short: "Sprey krem şanti, 250 ml", description: "Myday Cremio Sprey Krem Şanti 250 ml; kahve, sıcak çikolata ve tatlı süslemesi için. Koli içi 12 adet." });
add({ brand: Y, name: "Limonata Konsantresi", category: "bar-servis", subcategory: "konsantre", label: "2 L", amount: 2000, unit: "ml", price: 350, caseQty: 6, pop: 40, panelOnly: true, brandInSlug: false, short: "Limonata konsantresi, 2 L (1'e 8)", description: "Limonata konsantresi 2 L; 1 ölçü konsantre 8 ölçü su ile hazırlanır. Koli içi 6 adet. Yalnızca anlaşmalı müşterilere satılır." });
add({ brand: Y, name: "Karadut Konsantresi", category: "bar-servis", subcategory: "konsantre", label: "250 g", amount: 250, unit: "g", price: 225, caseQty: 10, art: "jar", pop: 40, brandInSlug: false, short: "Karadut konsantresi, 250 g (1'e 10)", description: "Karadut konsantresi 250 g; 1 ölçü konsantre 10 ölçü su ile hazırlanır. Koli içi 10 adet." });
add({ brand: Y, name: "Stick Şeker", category: "bar-servis", subcategory: "santi-seker", label: "5 kg", amount: 5000, unit: "g", price: 475, art: "box", pop: 45, brandInSlug: false, short: "Stick şeker, 5 kg koli", description: "Tek kullanımlık stick şeker, 5 kg koli." });
add({ brand: "Viola", name: "Demlik Poşet Çay 40 g", category: "cay", subcategory: "siyah-cay", label: "1 kg (25 × 40 g)", amount: 1000, unit: "g", price: 455, art: "box", pop: 62, specs: [{ label: "Koli", value: "6 kg (150 × 40 g poşet)" }], short: "Demlik süzen poşet siyah çay, 40 g'lık poşetler", description: "Viola Demlik Süzen Poşet Çay; işletmeler için 40 g'lık demlik poşetleri. Fiyat 1 kg (25 poşet) içindir; koli 6 kg (150 × 40 g) gelir." });

for (const [name, grams, price, sub] of [
  ["Hibiskus Çayı", 250, 350, "bitki-cayi"],
  ["Ada Çayı", 250, 325, "bitki-cayi"],
  ["Elma Tarçın Çayı", 250, 325, "bitki-cayi"],
  ["Kış Çayı", 250, 325, "bitki-cayi"],
  ["Kuşburnu Çayı", 250, 325, "bitki-cayi"],
  ["Papatya Çayı", 250, 725, "bitki-cayi"],
  ["Yeşil Çay", 250, 325, "bitki-cayi"],
  ["Çiçek Ihlamur", 200, 650, "bitki-cayi"],
  ["Limon Kurusu", 250, 500, "kuru-meyve"],
  ["Portakal Kurusu", 250, 400, "kuru-meyve"],
])
  add({ brand: Y, name, category: "cay", subcategory: sub, label: `${grams} g`, amount: grams, unit: "g", price, art: "pouch", pop: 44, brandInSlug: false, short: `${name}, ${grams} g`, description: `${name} ${grams} g; ${sub === "kuru-meyve" ? "çay ve kokteyl süslemesi için kurutulmuş dilim." : "dökme bitki çayı."}` });

const E = "Efes";
for (const [name, price] of [
  ["Antep Fıstıklı Waffle Sos", 325],
  ["Bitter Waffle Sos", 280],
  ["Sütlü Çikolata Waffle Sos", 275],
  ["Çilek Waffle Sos", 250],
  ["Fildişi Waffle Sos", 245],
])
  add({ brand: E, name, category: "waffle-sos", subcategory: "waffle-800-g", label: "800 g", amount: 800, unit: "g", price, caseQty: 12, art: "bottle", pop: 50, ...(name.startsWith("Fildişi") ? { alias: "Beyaz / White" } : {}), short: "Waffle ve krep sosu, 800 g sıkma şişe", description: `Efes ${name} 800 g; waffle, krep ve tatlılar için sos, sıkma şişe. Koli içi 12 adet.` });
for (const [name, price] of [
  ["Sütlü Çikolata Waffle Sos", 2500],
  ["Fildişi Waffle Sos", 2325],
  ["Antep Fıstıklı Waffle Sos", 3250],
])
  add({ brand: E, name: `${name} 10 kg`, category: "waffle-sos", subcategory: "waffle-10-kg", label: "10 kg", amount: 10000, unit: "g", price, art: "box", pop: 42, short: "Waffle ve krep sosu, 10 kg kova", description: `Efes ${name} 10 kg; yüksek tüketimli işletmeler için büyük boy.` });

/* ============================ DA VINCI GOURMET ============================ */
const D = "Da Vinci";
for (const [name, en, price, caseQty = 12, label = "750 ml", amount = 750] of [
  ["Baharatlı Bal Kabağı Şurubu", "Pumpkin Spice", 688],
  ["Baharatlı Chai Şurubu", "Spiced Chai", 960],
  ["Beyaz Çikolata Şurubu", "White Chocolate", 688],
  ["Çarkıfelek Şurubu", "Passion", 760],
  ["Çikolata Şurubu", "Chocolate", 688],
  ["Çilek Şurubu", "Strawberry", 688],
  ["Fındık Şurubu", "Hazelnut", 688],
  ["Frambuaz Rapsodi Şurubu", "Raspberry Rhapsody", 760],
  ["Hindistan Cevizi Şurubu", "Coconut", 688],
  ["Karamel Şurubu", "Caramel", 688],
  ["Kavrulmuş Badem Şurubu", "Roasted Almond", 688],
  ["Karpuz Şurubu", "Watermelon", 760],
  ["Kurabiye Şurubu", "Cookies", 688],
  ["Lavanta Şurubu", "Lavender", 688],
  ["Lezzet Maxx", "Flavour Maxx", 960, 4, "2 L", 2000],
  ["Mango Şurubu", "Mango", 688],
  ["Mavi Turunç Şurubu", "Blue Ocean", 688],
  ["Misket Limonu Şurubu", "Juicy Lime", 760],
  ["Nane Şurubu", "Mint", 688],
  ["Nane ve Limon Şurubu", "Menta Cubano", 688],
  ["Nar Şurubu", "Grenadine Pomegranate", 688],
  ["Orman Meyveli Şurup", "Forest Berries", 688],
  ["Pekan Cevizi Şurubu", "Pecan", 688],
  ["Şeftali Şurubu", "Peach Tea", 760],
  ["Toffee Nut Şurubu", "Toffee Nut", 688],
  ["Vanilya Şurubu", "Vanilla", 688],
  ["Yaban Mersini Şurubu", "Blueberry", 760],
  ["Yeşil Elma Şurubu", "Green Apple", 688],
])
  add({ brand: D, name, category: "surup", subcategory: "da-vinci-surup", label, amount, unit: "ml", price, caseQty, alias: `DaVinci Gourmet ${en}`, pop: 62, short: `Aromalı şurup, ${label}`, description: `Da Vinci Gourmet ${name} (${en}); kahve, kokteyl ve soğuk içecekler için aromalı şurup. ${label}, koli içi ${caseQty} adet.` });
for (const [name, en, price, caseQty = 3, label = "2 L", amount = 2000] of [
  ["Beyaz Çikolata Sos", "White Chocolate", 1352],
  ["Çikolata Sos", "Chocolate", 1352],
  ["Karamel Sos", "Caramel", 1352],
  ["Sütlü İçecek Karışımı", "Condensed Milk", 688, 6, "1 L", 1000],
  ["Tereyağlı Karamel Sos", "Butterscotch", 1352],
  ["Tuzlu Karamel Sos", "Salted Caramel", 1352],
])
  add({ brand: D, name, category: "sos", subcategory: "da-vinci-sos", label, amount, unit: "ml", price, caseQty, alias: `DaVinci Gourmet ${en}`, pop: 56, short: `Aromalı sos, ${label}`, description: `Da Vinci Gourmet ${name} (${en}); mocha, latte, frappe ve tatlılar için. ${label}, koli içi ${caseQty} adet.` });

/* ============================ BONMIEL (fiyat listede yok → fiyat sorunuz) ============================ */
const B = "Bonmiel";
for (const [name, en] of [
  ["Karamel Şurubu", "Caramel"],
  ["Çikolata Şurubu", "Chocolate"],
  ["Kavrulmuş Fındık Şurubu", "Roasted Hazelnut"],
  ["Beyaz Çikolata Şurubu", "White Chocolate"],
  ["Blue Curaçao Şurubu", "Blue Curacao"],
  ["Çilek Şurubu", "Strawberry"],
  ["Badem Ezmesi Şurubu", "Marzipan Almond"],
  ["Toffee Nut Şurubu", "Toffee Nut"],
  ["Vanilya Şurubu", "Vanilla"],
  ["Kurabiye Şurubu", "Cookie"],
  ["Yaban Mersini Şurubu", "Blueberry"],
  ["Şeftali Şurubu", "Peach"],
  ["Karpuz Şurubu", "Watermelon"],
  ["Çarkıfelek Şurubu", "Passion Fruit"],
  ["Nar Şurubu", "Pomegranate"],
  ["Mango Şurubu", "Mango"],
  ["Ananas Şurubu", "Pineapple"],
  ["Yeşil Elma Şurubu", "Green Apple"],
  ["Fındık Şurubu", "Hazelnut"],
  ["Kavun Şurubu", "Melon"],
  ["Nane Şurubu", "Mint"],
  ["Hindistan Cevizi Şurubu", "Coconut"],
  ["Muz Şurubu", "Banana"],
  ["Misket Limonu Şurubu", "Lime"],
  ["Cool Lime Şurubu", "Cool Lime"],
  ["Hibiskus Şurubu", "Hibiscus"],
  ["Limon Şurubu", "Lemon"],
  ["Ahududu Şurubu", "Raspberry"],
  ["Berry Hibiskus Şurubu", "Berry Hibiscus"],
  ["Böğürtlen Şurubu", "Blackberry"],
  ["Kivi Şurubu", "Kiwi"],
  ["Karadut Şurubu", "Black Mulberry"],
  ["Vişne Şurubu", "Cherry"],
  ["Orman Meyveli Şurup", "Berry Mix"],
])
  add({ brand: B, name, category: "surup", subcategory: "bonmiel-surup", label: "750 ml", amount: 750, unit: "ml", price: 0, caseQty: 6, alias: `${en} Flavour Syrup`, pop: 46, short: "Aromalı şurup, 750 ml", description: `Bonmiel ${name} (${en} Flavour Syrup); kahve, kokteyl ve soğuk içecekler için aromalı şurup. 750 ml, koli içi 6 adet.` });
for (const [name, en] of [
  ["Çikolata Sos", "Chocolate Sauce"],
  ["Beyaz Çikolata Sos", "White Chocolate Sauce"],
  ["Karamel Sos", "Caramel Sauce"],
  ["Tuzlu Karamel Sos", "Salted Caramel Sauce"],
])
  add({ brand: B, name, category: "sos", subcategory: "bonmiel-sos", label: "2 L", amount: 2000, unit: "ml", price: 0, caseQty: 3, alias: en, pop: 44, short: "Sos, 2 L", description: `Bonmiel ${name} (${en}); kahve ve tatlılar için sos. 2 L, koli içi 3 adet.` });

/* ============================ Görsel eşleme ve çıktı ============================ */
/* ------------------------------------------------------------------ MyCake (01.10.2026 yurtiçi fiyat listesi)
 * Yalnızca anlaşmalı müşteri panelinde görünür (panelOnly); mağazada (e-ticaret) yer almaz.
 * Satış birimi kutudur. Sütunlar: ad, kutu ağırlığı (g), dilim ağırlığı (g), kutu içi dilim, koli içi kutu,
 * dilim fiyatı, kutu fiyatı, alt kategori, yeni ürün mü. Fiyat = listedeki kutu fiyatı (panelde gösterilmez).
 */
const MYCAKE = [
  ["Çilekli Tart", 1000, 110, 9, 12, 115, 1035, "tart-rulo", 1],
  ["Çikolatalı Tart", 1000, 110, 9, 12, 116.5, 1048.5, "tart-rulo", 1],
  ["Fındıklı Tart", 1000, 100, 10, 12, 120, 1200, "tart-rulo", 1],
  ["Kedidilli Tiramisu", 1000, 125, 8, 12, 115, 920, "tart-rulo", 1],
  ["Antep Fıstıklı Mono Cheesecake", 1800, 200, 9, 12, 120, 1080, "cheesecake", 1],
  ["Vişneli Mono Cheesecake", 1800, 200, 9, 12, 115, 1035, "cheesecake", 1],
  ["Kahveli Mono Cheesecake", 1800, 200, 9, 12, 115, 1035, "cheesecake", 1],
  ["Salted Karamel Cheesecake", 1800, 200, 9, 12, 115, 1035, "cheesecake", 1],
  ["Yaban Mersinli Mono Cheesecake", 1800, 200, 9, 12, 115, 1035, "cheesecake", 1],
  ["Oreolu Mono Cheesecake", 1800, 200, 9, 12, 117, 1053, "cheesecake", 1],
  ["Çikolatalı Rulo Pasta", 1750, 145, 12, 9, 83.5, 1002, "tart-rulo", 1],
  ["Meyveli Rulo Pasta", 1750, 145, 12, 9, 83.5, 1002, "tart-rulo", 1],
  ["Muzlu Rulo Pasta", 1750, 145, 12, 9, 83.5, 1002, "tart-rulo", 1],
  ["Beyaz Çikolatalı Brownie", 1650, 145, 12, 12, 119, 1428, "kek-kurabiye", 1],
  ["Vişneli Çikolatalı Kubbe", 1250, 138, 9, 12, 110, 990, "mono-pasta", 1],
  ["Lotus Kubbe", 1250, 138, 9, 12, 110, 990, "mono-pasta", 1],
  ["Hindistan Cevizli Kubbe", 1250, 138, 9, 12, 110, 990, "mono-pasta", 1],
  ["Çikolatalı Kubbe", 1250, 138, 9, 12, 110, 990, "mono-pasta", 1],
  ["Dağ Meyveli Cup", 1950, 215, 9, 9, 115, 1035, "cup", 0],
  ["Lotus Cup", 1700, 190, 9, 9, 115, 1035, "cup", 0],
  ["Tiramisu Cup", 2050, 255, 8, 12, 120, 960, "cup", 0],
  ["Profiterol Cup", 1280, 160, 8, 12, 120, 960, "cup", 0],
  ["Spoonful Cup", 1600, 200, 8, 12, 120, 960, "cup", 0],
  ["Frambuazlı Cheesecake", 1920, 160, 12, 12, 92.5, 1110, "cheesecake", 0],
  ["Limonlu Cheesecake", 1920, 160, 12, 12, 92.5, 1110, "cheesecake", 0],
  ["Oreolu Cheesecake", 2100, 160, 12, 12, 105, 1260, "cheesecake", 0],
  ["Lotus Cheesecake", 1920, 160, 12, 12, 105, 1260, "cheesecake", 0],
  ["Sebastian Cheesecake", 1920, 160, 12, 12, 110, 1320, "cheesecake", 0],
  ["Beyaz Orman Meyveli Pasta", 1600, 133, 12, 9, 101, 1212, "dilim-pasta", 0],
  ["Devils Pasta", 1650, 137, 12, 12, 101, 1212, "dilim-pasta", 0],
  ["Red Velvet", 1600, 133, 12, 12, 92, 1104, "dilim-pasta", 0],
  ["Tiramisu", 1300, 130, 12, 12, 84.5, 1014, "dilim-pasta", 0],
  ["Ballı Cevizli Pasta", 2100, 175, 12, 12, 105, 1260, "dilim-pasta", 0],
  ["Fıstıklı Pasta", 1250, 105, 12, 12, 98.5, 1182, "dilim-pasta", 0],
  ["Çikolatalı Pasta", 1500, 125, 12, 12, 101, 1212, "dilim-pasta", 0],
  ["Double Chocolate Cake", 1650, 137, 12, 12, 104, 1248, "dilim-pasta", 0],
  ["Karaorman Meyveli Pasta", 1600, 135, 12, 9, 101, 1212, "dilim-pasta", 0],
  ["Organizasyon Pastası", 1600, 64, 25, 12, 64, 1600, "dilim-pasta", 0],
  ["Karamelli Mono Latte", 1650, 180, 9, 12, 110.5, 994.5, "mono-pasta", 0],
  ["Siyah Profiterollü Mono", 1650, 180, 9, 12, 115.5, 1039.5, "mono-pasta", 0],
  ["Beyaz Profiterollü Mono", 1750, 195, 9, 12, 115.5, 1039.5, "mono-pasta", 0],
  ["Bella Vista", 1550, 170, 9, 12, 115.5, 1039.5, "mono-pasta", 0],
  ["Fıstıklı Mono Pasta", 1750, 145, 12, 12, 115.5, 1386, "mono-pasta", 0],
  ["Tiramisu Mono Pasta", 1450, 160, 9, 12, 90.56, 815.04, "mono-pasta", 0],
  ["Dubai Çikolatalı Pasta", 2000, 165, 12, 12, 132, 1584, "mono-pasta", 0],
  ["Mozaik Pasta", 2000, 140, 14, 12, 80, 1120, "mono-pasta", 0],
  ["Snickers", 1650, 165, 10, 12, 115.5, 1155, "mono-pasta", 0],
  ["My Love Pasta", 1600, 200, 8, 12, 120, 960, "mono-pasta", 0],
  ["Trileçe Karamelli", 3000, 200, 15, 6, 84.5, 1267.5, "kek-kurabiye", 0],
  ["Trileçe Frambuazlı", 3000, 200, 15, 6, 84.5, 1267.5, "kek-kurabiye", 0],
  ["Trileçe Antep Fıstıklı", 3000, 200, 15, 6, 145, 2175, "kek-kurabiye", 0],
  ["Amerikan Brownie", 1650, 140, 12, 12, 115, 1380, "kek-kurabiye", 0],
  ["Cookie Fındıklı", 1800, 90, 20, 9, 63, 1260, "kek-kurabiye", 0],
  ["Cookie Double Chocolate", 1800, 90, 20, 9, 68.5, 1370, "kek-kurabiye", 0],
  ["Çikolatalı Sufle (Çiğ)", 2520, 140, 18, 9, 90.5, 1629, "kek-kurabiye", 0],
  ["Çikolatalı Sufle (Pişmiş)", 2520, 140, 18, 9, 96.6, 1738.8, "kek-kurabiye", 0],
  ["Muffin Çikolatalı", 1000, 110, 9, 12, 89, 801, "kek-kurabiye", 0],
  ["Muffin Karamelli", 1000, 110, 9, 12, 89, 801, "kek-kurabiye", 0],
  ["Muffin Dağ Meyveli", 1000, 110, 9, 12, 89, 801, "kek-kurabiye", 0],
  ["Elmalı Pie", 1500, 150, 10, 12, 84, 840, "kek-kurabiye", 0],
  ["Havuçlu Kek", 1600, 135, 12, 9, 73, 876, "kek-kurabiye", 0],
  ["Kremalı Havuçlu Kek", 2000, 165, 12, 9, 89.5, 1074, "kek-kurabiye", 0],
];
/* Listede olup satışa alınmayan MyCake ürünleri (firma isteğiyle çıkarıldı) */
const MYCAKE_REMOVED = new Set([
  "Çilekli Tart", "Muffin Karamelli", "Cookie Fındıklı", "Muffin Çikolatalı", "Trileçe Frambuazlı", "Hindistan Cevizli Kubbe",
  "Dağ Meyveli Cup", "Tiramisu Cup", "Profiterol Cup", "Spoonful Cup", "Oreolu Cheesecake", "Lotus Cheesecake", "Red Velvet",
  "Karaorman Meyveli Pasta", "Trileçe Antep Fıstıklı", "Cookie Double Chocolate", "Muffin Dağ Meyveli", "Elmalı Pie", "Havuçlu Kek", "Kremalı Havuçlu Kek",
]);
for (const n of MYCAKE_REMOVED) if (!MYCAKE.some((r) => r[0] === n)) throw new Error("MyCake listesinde yok: " + n);
for (const [name, boxG, sliceG, slices, perCase, , boxPrice, sub, isNew] of MYCAKE) {
  if (MYCAKE_REMOVED.has(name)) continue;
  add({
    brand: "MyCake",
    name,
    category: "pasta-tatli",
    subcategory: sub === "cup" ? "mono-pasta" : sub, // tek kalan cup ürünü mono pastalarla birlikte listelenir
    label: `${slices} porsiyon (kutu)`,
    amount: boxG,
    unit: "g",
    price: boxPrice,
    caseQty: perCase,
    art: /cookie|muffin|sufle|kubbe|cup/i.test(name) ? "cake" : "slice",
    pop: isNew ? 62 : 55,
    panelOnly: true,
    short: `MyCake ${name}; kutuda ${slices} porsiyon, porsiyon yaklaşık ${sliceG} g.`,
    description: `MyCake ${name}. Kutu ile satılır: kutuda ${slices} porsiyon, porsiyon ağırlığı yaklaşık ${sliceG} g, kutu ağırlığı ortalama ${boxG.toLocaleString("tr-TR")} g. Kolide ${perCase} kutu bulunur.`,
    specs: [
      { label: "Porsiyon ağırlığı", value: `${sliceG} g` },
      { label: "Kutu ağırlığı (ort.)", value: `${boxG.toLocaleString("tr-TR")} g` },
    ],
  });
  if (isNew) products[products.length - 1].tags.push("yeni");
}

const brandDir = (b) => slugify(b);
let withImage = 0;
for (const p of products) {
  const rel = `urunler/${brandDir(p.brand)}/${p.slug}.webp`;
  if (existsSync(join(ROOT, "gorseller", rel))) {
    p.image = rel;
    withImage++;
  }
}

const toIndex = (p) => ({ slug: p.slug, name: p.name, brand: p.brand, art: p.art, rating: p.rating, reviews: p.reviews, sold: p.sold, category: p.category, subcategory: p.subcategory, tags: p.tags, variants: p.variants, hue: p.hue, popularity: p.popularity, createdAt: p.createdAt, ...(p.image ? { image: p.image } : {}), ...(p.panelOnly ? { panelOnly: true } : {}) });
mkdirSync(join(ROOT, "src/data"), { recursive: true });
writeFileSync(join(ROOT, "src/data/catalog.json"), JSON.stringify(products));
writeFileSync(join(ROOT, "src/data/catalog-index.json"), JSON.stringify(products.map(toIndex)));

const by = {};
for (const p of products) by[p.brand] = (by[p.brand] ?? 0) + 1;
console.log(`${products.length} ürün yazıldı; görseli olan: ${withImage}`);
console.log(Object.entries(by).map(([k, v]) => `${k}: ${v}`).join(" · "));
if (process.argv.includes("--missing")) for (const p of products) if (!p.image) console.log(`${p.brand}\t${p.slug}\t${p.name}\t${p.variants[0].label}`);
