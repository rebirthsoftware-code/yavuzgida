import { site } from "./site";
import { demoAdmin } from "./admin-demo";
import type { Product } from "./types";
import type { ProductPatch, SiteConfig } from "./content";

/**
 * Sunucu API istemcisi (yönetim ve anlaşmalı müşteri fişleri). Adres NEXT_PUBLIC_API_URL ile verilir.
 */

export const panelStatuses = ["yeni", "onaylandi", "hazirlaniyor", "teslim-edildi", "iptal"] as const;
export type PanelStatus = (typeof panelStatuses)[number];

export const panelStatusLabels: Record<PanelStatus, string> = {
  yeni: "Yeni",
  onaylandi: "Onaylandı",
  hazirlaniyor: "Hazırlanıyor",
  "teslim-edildi": "Teslim edildi",
  iptal: "İptal edildi",
};

export const panelStatusTone: Record<PanelStatus, string> = {
  yeni: "bg-brand-100 text-brand-800",
  onaylandi: "bg-green-100 text-green-600",
  hazirlaniyor: "bg-[#e3ecf7] text-[#2a5a9a]",
  "teslim-edildi": "bg-ink-900 text-white",
  iptal: "bg-paper-100 text-ink-500",
};

export interface PanelApiItem {
  slug: string;
  variantId: string;
  brand: string;
  name: string;
  variantLabel: string;
  sku: string;
  qty: number;
  custom?: string;
}

export interface PanelApiOrder {
  ref: string;
  createdAt: string;
  updatedAt: string;
  status: PanelStatus;
  firm: string;
  name: string;
  phone: string;
  note: string;
  adminNote: string;
  items: PanelApiItem[];
  totalQty: number;
  pdfUrl: string | null;
}

export interface PanelStats {
  byStatus: { status: PanelStatus; n: number }[];
  today: number;
  month: number;
}

/** GitHub Pages demosu: sunucu yok, yönetim paneli tarayıcı içi örnek veriyle çalışır. */
export const DEMO_ADMIN = process.env.NEXT_PUBLIC_DEMO_ADMIN === "1";

export function apiEnabled(): boolean {
  return DEMO_ADMIN || Boolean(site.api.url);
}

async function call<T>(path: string, init: RequestInit = {}, token?: string): Promise<T & { status: "success" | "failed"; reason?: string }> {
  const headers: Record<string, string> = { Accept: "application/json", ...(init.body ? { "Content-Type": "application/json" } : {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  try {
    const res = await fetch(`${site.api.url}${path}`, { ...init, headers });
    const data = (await res.json().catch(() => ({}))) as T & { status: "success" | "failed"; reason?: string };
    if (!res.ok && !data.reason) data.reason = res.status === 401 ? "Yetkisiz" : `Sunucu hatası (${res.status})`;
    if (!data.status) data.status = res.ok ? "success" : "failed";
    return data;
  } catch {
    return { status: "failed", reason: "Sunucuya ulaşılamadı" } as T & { status: "failed"; reason: string };
  }
}

/* -------------------------------- Yönetim --------------------------------- */

export type AdminListParams = { status?: string; q?: string; page?: number };

export type SetupHealth = { db?: boolean; db_ok?: boolean; db_vars?: { used: string[]; related: string[] }; push?: boolean };

const realAdmin = {
  /** Kurulum durumu: hangi entegrasyonlar (veritabanı, bildirim) hazır. */
  health: (token: string) => call<SetupHealth>("/health", {}, token),
  /** Başarılıysa `token` (süreli oturum belirteci) döner; sonraki isteklerde parola yerine o kullanılır. */
  login: (password: string) => call<{ token?: string; expiresAt?: number }>("/admin/login", { method: "POST", body: JSON.stringify({ password }) }),
  panelList: (token: string, params: AdminListParams) => {
    const qs = new URLSearchParams();
    if (params.status) qs.set("status", params.status);
    if (params.q) qs.set("q", params.q);
    if (params.page) qs.set("page", String(params.page));
    return call<{ orders: PanelApiOrder[]; page: number; pages: number; total: number; stats: PanelStats }>(`/admin/panel-orders?${qs}`, {}, token);
  },
  panelGet: (token: string, ref: string) => call<{ order: PanelApiOrder }>(`/admin/panel-orders/${encodeURIComponent(ref)}`, {}, token),
  panelUpdate: (token: string, ref: string, patch: { status?: PanelStatus; adminNote?: string }) =>
    call<{ order: PanelApiOrder }>(`/admin/panel-orders/${encodeURIComponent(ref)}`, { method: "PATCH", body: JSON.stringify(patch) }, token),
};

export type AdminProduct = Product & { hidden: boolean; custom: boolean; patched: boolean };
export type ProductListParams = { q?: string; kategori?: string; filtre?: string; page?: number };

const content = {
  products: (token: string, params: ProductListParams) => {
    const qs = new URLSearchParams();
    if (params.q) qs.set("q", params.q);
    if (params.kategori) qs.set("kategori", params.kategori);
    if (params.filtre) qs.set("filtre", params.filtre);
    if (params.page) qs.set("page", String(params.page));
    return call<{ products: AdminProduct[]; total: number; page: number; pages: number }>(`/admin/products?${qs}`, {}, token);
  },
  product: (token: string, slug: string) => call<{ product: AdminProduct }>(`/admin/products/${encodeURIComponent(slug)}`, {}, token),
  createProduct: (token: string, body: Partial<Product>) => call<{ product: Product }>("/admin/products", { method: "POST", body: JSON.stringify(body) }, token),
  patchProduct: (token: string, slug: string, patch: ProductPatch & { full?: Product }) => call<{ product: AdminProduct }>(`/admin/products/${encodeURIComponent(slug)}`, { method: "PATCH", body: JSON.stringify(patch) }, token),
  resetProduct: (token: string, slug: string) => call<object>(`/admin/products/${encodeURIComponent(slug)}`, { method: "DELETE" }, token),
  config: (token: string) => call<{ config: SiteConfig }>("/admin/config", {}, token),
  saveConfig: (token: string, partial: Partial<SiteConfig>) => call<{ config: SiteConfig }>("/admin/config", { method: "PUT", body: JSON.stringify(partial) }, token),
  importCsv: (token: string, csv: string) => call<{ updated: number; created: number; errors: string[] }>("/admin/import", { method: "POST", body: JSON.stringify({ csv }) }, token),
  exportUrl: () => `${site.api.url}/admin/export`,
};

const realAdminFull = { ...realAdmin, ...content };
export type AdminApi = typeof realAdminFull;

/** Demo modunda tarayıcı içi sahte arka uç; aksi hâlde gerçek API. */
export const admin: AdminApi = DEMO_ADMIN ? (demoAdmin as unknown as AdminApi) : realAdminFull;
