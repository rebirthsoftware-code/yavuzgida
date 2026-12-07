"use client";

/**
 * Yönetim paneli demo arka ucu (GitHub Pages).
 * Sunucu olmadığı için anlaşmalı müşteri fişleri
 * bu tarayıcıda oluşturulan gerçek fişlerden (localStorage) + birkaç örnekten oluşur.
 * Durum değişiklikleri localStorage'da saklanır. Giriş şifresi: "demo".
 */
import type { PanelApiOrder, PanelStatus, PanelStats, AdminListParams } from "./api";
import { listPanelOrders } from "./panel-order";
import { applyPatch, CUSTOM_PREFIX, slugify, type ProductPatch, type SiteConfig } from "./content";
import { readDemoContent, demoSaveConfig, demoSavePatch, demoSaveCustom, demoRemoveProduct } from "./demo-content";
import { parseCsv, rowsToImport } from "./csv";
import type { Product } from "./types";

export const DEMO_PASSWORD = "demo";
const PANEL_KEY = "yavuz-demo-panel-v1";

type Ok<T> = T & { status: "success" };
type Failed = { status: "failed"; reason: string };
const ok = <T,>(data: T): Ok<T> => ({ ...data, status: "success" });
const failed = (reason: string): Failed => ({ status: "failed", reason });
const delay = (ms = 250) => new Promise((r) => setTimeout(r, ms));

const read = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};
const write = (key: string, v: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {}
};

/* ------------------------------ Örnek veri ------------------------------ */

const NAMES = ["Ayşe Demir", "Mehmet Kaya", "Elif Şahin", "Burak Yıldız", "Zeynep Arslan", "Can Öztürk", "Selin Koç", "Emre Aydın", "Deniz Çelik", "Merve Kurt", "Kerem Polat", "Nazlı Erdoğan", "Onur Aksoy", "Gizem Yalçın"];
const FIRMS = ["Nova Coffee Kadıköy", "Köşe Kahve Moda", "Brew Lab Bornova", "Mado Çankaya", "Kahve Durağı Nilüfer", "Patisserie Lune"];

let seed = 20261121;
const rnd = () => {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
};


/* --------------------------- Panel fişleri (demo) --------------------------- */

function samplePanelOrders(): PanelApiOrder[] {
  seed = 777;
  const now = Date.now();
  const items = [
    { slug: "espresso-blend", variantId: "std", brand: "Yavuz Gıda", name: "Espresso Blend", variantLabel: "1 kg", sku: "YG-ESPRESSO-BLEND", qty: 6 },
    { slug: "unicomix-karamel-surubu", variantId: "std", brand: "Unicomix", name: "Karamel Şurubu", variantLabel: "700 ml", sku: "152070301", qty: 12 },
    { slug: "unicomix-vanilya-surubu", variantId: "std", brand: "Unicomix", name: "Vanilya Şurubu", variantLabel: "700 ml", sku: "152070901", qty: 6 },
    { slug: "unicomix-profesyonel-cikolata-sos", variantId: "std", brand: "Unicomix", name: "Profesyonel Çikolata Sos", variantLabel: "2500 g", sku: "152085001", qty: 4 },
    { slug: "unicomix-cilek-puresi", variantId: "std", brand: "Unicomix", name: "Çilek Püresi", variantLabel: "1150 g", sku: "152120101", qty: 6 },
  ];
  const statuses: PanelStatus[] = ["yeni", "onaylandi", "hazirlaniyor", "teslim-edildi", "teslim-edildi"];
  return statuses.map((status, i) => {
    const created = new Date(now - (i + 1) * 86400000 - Math.floor(rnd() * 20000000));
    const its = items.slice(i % 2, (i % 2) + 2 + (i % 3));
    const d = created.toISOString().slice(2, 10).replace(/-/g, "");
    return {
      ref: `YL-${d}-${["A7K", "M2Q", "X9P", "C4R", "T6N"][i]}`,
      createdAt: created.toISOString(),
      updatedAt: created.toISOString(),
      status,
      firm: FIRMS[i % FIRMS.length],
      name: NAMES[(i + 3) % NAMES.length],
      phone: `05${String(320000000 + i * 1234567).slice(0, 9)}`,
      note: i === 0 ? "Perşembe sabahı teslim olursa süper olur." : "",
      adminNote: "",
      items: its,
      totalQty: its.reduce((s, it) => s + it.qty, 0),
      pdfUrl: null,
    };
  });
}

type PanelOverrides = Record<string, { status?: PanelStatus; adminNote?: string; updatedAt?: string }>;

function allPanelOrders(): PanelApiOrder[] {
  const local: PanelApiOrder[] = listPanelOrders().map((o) => ({
    ref: o.ref,
    createdAt: o.createdAt,
    updatedAt: o.createdAt,
    status: "yeni",
    firm: o.form.firm,
    name: o.form.name ?? "",
    phone: o.form.phone,
    note: o.form.note ?? "",
    adminNote: "",
    items: o.items.map((it) => ({ slug: it.slug, variantId: it.variantId, brand: it.brand, name: it.name, variantLabel: it.variantLabel, sku: it.sku, qty: it.qty, custom: it.custom })),
    totalQty: o.items.reduce((s, it) => s + it.qty, 0),
    pdfUrl: null,
  }));
  const ov = read<PanelOverrides>(PANEL_KEY, {});
  return [...local, ...samplePanelOrders()].map((o) => (ov[o.ref] ? { ...o, ...ov[o.ref] } : o)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/* -------------------------------- Arayüz -------------------------------- */

const paginate = <T,>(arr: T[], page = 1, size = 30) => ({ page, pages: Math.max(1, Math.ceil(arr.length / size)), total: arr.length, slice: arr.slice((page - 1) * size, page * size) });

type AdminProduct = Product & { hidden: boolean; custom: boolean; patched: boolean };
let baseCache: Product[] | null = null;
async function baseProducts(): Promise<Product[]> {
  if (!baseCache) baseCache = (await import("@/data/catalog.json")).default as unknown as Product[];
  return baseCache;
}
async function adminProducts(): Promise<AdminProduct[]> {
  const { patches, customs } = readDemoContent();
  const out: AdminProduct[] = [];
  const push = (p: Product, custom: boolean) => {
    const patch = patches[p.slug];
    const applied = applyPatch(p, patch ? { ...patch, hidden: false } : undefined) ?? p;
    out.push({ ...applied, hidden: Boolean(patch?.hidden), custom, patched: Boolean(patch) });
  };
  for (const p of await baseProducts()) push(p, false);
  for (const c of customs) push(c, true);
  return out;
}

export const demoAdmin = {
  async products(_t: string, params: { q?: string; kategori?: string; filtre?: string; page?: number }) {
    await delay(120);
    let items = await adminProducts();
    if (params.kategori) items = items.filter((p) => p.category === params.kategori);
    if (params.filtre === "gizli") items = items.filter((p) => p.hidden);
    if (params.filtre === "stoksuz") items = items.filter((p) => !p.variants.some((v) => v.inStock));
    if (params.filtre === "duzenlenen") items = items.filter((p) => p.patched || p.custom);
    if (params.filtre === "yeni") items = items.filter((p) => p.custom);
    const q = params.q?.trim().toLowerCase();
    if (q) items = items.filter((p) => [p.name, p.brand, p.slug, ...p.variants.map((v) => v.sku)].some((s) => s.toLowerCase().includes(q)));
    const p = paginate(items, params.page, 40);
    return ok({ products: p.slice, total: p.total, page: p.page, pages: p.pages });
  },
  async product(_t: string, slug: string) {
    const p = (await adminProducts()).find((x) => x.slug === slug);
    return p ? ok({ product: p }) : failed("Ürün bulunamadı");
  },
  async createProduct(_t: string, body: Partial<Product>) {
    if (!body.name || !body.category || !body.variants?.length) return failed("Ad, kategori ve en az bir varyant gerekli");
    const slug = CUSTOM_PREFIX + slugify(body.slug || `${body.brand ?? ""} ${body.name}`);
    const product: Product = { slug, name: body.name, brand: body.brand || "Yavuz Gıda", art: body.art ?? "box", rating: 0, reviews: 0, sold: 0, category: body.category, subcategory: body.subcategory ?? "", short: body.short || body.name, description: body.description || body.short || body.name, tags: body.tags ?? [], variants: body.variants.map((v, k) => ({ id: v.id || `v${k + 1}`, label: v.label || `Seçenek ${k + 1}`, sku: v.sku || `YVZ-${slugify(body.name!).toUpperCase().slice(0, 9)}-${k + 1}`, price: Number(v.price) || 0, oldPrice: v.oldPrice ? Number(v.oldPrice) : undefined, amount: Number(v.amount) || 1, amountUnit: v.amountUnit ?? "adet", inStock: v.inStock !== false, caseQty: v.caseQty ? Number(v.caseQty) : undefined })), specs: body.specs ?? [], hue: typeof body.hue === "number" ? body.hue : 30, popularity: 50, createdAt: new Date().toISOString().slice(0, 10), ...(body.image ? { image: body.image } : {}) };
    demoSaveCustom(product);
    return ok({ product });
  },
  async patchProduct(_t: string, slug: string, patch: ProductPatch & { full?: Product }) {
    const existing = (await adminProducts()).find((x) => x.slug === slug);
    if (!existing) return failed("Ürün bulunamadı");
    if (existing.custom && patch.full) {
      demoSaveCustom({ ...patch.full, slug });
      if (patch.hidden !== undefined) demoSavePatch(slug, { hidden: patch.hidden });
    } else {
      const { full: _f, ...rest } = patch;
      void _f;
      demoSavePatch(slug, rest);
    }
    const updated = (await adminProducts()).find((x) => x.slug === slug);
    return ok({ product: updated });
  },
  async resetProduct(_t: string, slug: string) {
    demoRemoveProduct(slug);
    return ok({});
  },
  async config() {
    return ok({ config: readDemoContent().config });
  },
  async saveConfig(_t: string, partial: Partial<SiteConfig>) {
    await delay(120);
    return ok({ config: demoSaveConfig(partial) });
  },
  async importCsv(_t: string, csv: string) {
    const rows = parseCsv(csv);
    if (!rows.length) return failed("Satır bulunamadı; ilk satır başlık olmalı");
    const known = new Set((await adminProducts()).map((p) => p.slug));
    const { patches, customs, errors } = rowsToImport(rows, known);
    for (const c of customs) demoSaveCustom(c);
    for (const [slug, patch] of Object.entries(patches)) demoSavePatch(slug, patch);
    return ok({ updated: Object.keys(patches).length, created: customs.length, errors });
  },
  exportUrl: () => "",
  async health() {
    return ok({ db: true, db_ok: true, push: true });
  },
  async login(password: string) {
    await delay();
    return password === DEMO_PASSWORD ? ok({}) : failed("Şifre hatalı (demo şifresi: demo)");
  },
  async panelList(_t: string, params: AdminListParams) {
    await delay();
    const all = allPanelOrders();
    let orders = all;
    if (params.status) orders = orders.filter((o) => o.status === params.status);
    if (params.q?.trim()) {
      const q = params.q.trim().toLowerCase();
      orders = orders.filter((o) => [o.ref, o.firm, o.name, o.phone].some((v) => v.toLowerCase().includes(q)));
    }
    const by = new Map<PanelStatus, number>();
    for (const o of all) by.set(o.status, (by.get(o.status) ?? 0) + 1);
    const today = new Date().toISOString().slice(0, 10);
    const stats: PanelStats = { byStatus: [...by].map(([status, n]) => ({ status, n })), today: all.filter((o) => o.createdAt >= today && o.status !== "iptal").length, month: all.filter((o) => o.createdAt >= today.slice(0, 7) + "-01" && o.status !== "iptal").length };
    const p = paginate(orders, params.page);
    return ok({ orders: p.slice, page: p.page, pages: p.pages, total: p.total, stats });
  },
  async panelGet(_t: string, ref: string) {
    const o = allPanelOrders().find((x) => x.ref === ref);
    return o ? ok({ order: o }) : failed("Fiş bulunamadı");
  },
  async panelUpdate(_t: string, ref: string, patch: { status?: PanelStatus; adminNote?: string }) {
    await delay(150);
    const o = allPanelOrders().find((x) => x.ref === ref);
    if (!o) return failed("Fiş bulunamadı");
    const ov = read<PanelOverrides>(PANEL_KEY, {});
    ov[ref] = { ...(ov[ref] ?? {}), ...patch, updatedAt: new Date().toISOString() };
    write(PANEL_KEY, ov);
    return ok({ order: { ...o, ...ov[ref] } });
  },
};
