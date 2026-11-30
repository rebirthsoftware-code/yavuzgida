"use client";

import { createContext, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";
import type { Category } from "@/lib/types";
import { effectiveCategories, t, type CatalogScope } from "@/lib/content";
import type { SiteConfig } from "@/lib/content";
import { DEMO_ADMIN } from "@/lib/api";
import { readDemoContent, subscribeDemoContent } from "@/lib/demo-content";

const Ctx = createContext<SiteConfig | null>(null);

/** Sunucudan gelen site ayarlarını istemci bileşenlerine taşır; demoda tarayıcıdaki düzenlemeleri üstüne bindirir. */
export function ConfigProvider({ config, children }: { config: SiteConfig; children: ReactNode }) {
  const demo = useSyncExternalStore(
    subscribeDemoContent,
    () => (DEMO_ADMIN ? readDemoContent().config : null),
    () => null,
  );
  return <Ctx.Provider value={demo ?? config}>{children}</Ctx.Provider>;
}

/** Bulunulan kabuk: mağaza mı, anlaşmalı müşteri paneli mi (CartProvider belirler). */
const ScopeCtx = createContext<CatalogScope>("shop");
export function CatalogScopeProvider({ scope, children }: { scope: CatalogScope; children: ReactNode }) {
  return <ScopeCtx.Provider value={scope}>{children}</ScopeCtx.Provider>;
}

/**
 * Yayınlanan kategori listesi (yönetim düzenlemeleri uygulanmış).
 * Mağazada yalnızca panele özel kategoriler görünmez; panelde hepsi görünür. `scope` verilirse kabuktan bağımsız o kapsam kullanılır.
 */
export function useCategories(scope?: CatalogScope): Category[] {
  const config = useSiteConfig();
  const shell = useContext(ScopeCtx);
  const sc = scope ?? shell;
  return useMemo(() => effectiveCategories(config, undefined, sc), [config, sc]);
}

export function useCategoryMap(scope?: CatalogScope): Record<string, Category> {
  const cats = useCategories(scope);
  return useMemo(() => Object.fromEntries(cats.map((c) => [c.slug, c])), [cats]);
}

export function useText(key: string): string {
  return t(useSiteConfig(), key);
}

export function useSiteConfig(): SiteConfig {
  const v = useContext(Ctx);
  if (!v) throw new Error("useSiteConfig, ConfigProvider içinde kullanılmalı");
  return v;
}
