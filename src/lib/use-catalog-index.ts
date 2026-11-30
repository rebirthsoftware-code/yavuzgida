"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import indexJson from "@/data/catalog-index.json";
import type { ProductIndex } from "./types";
import { DEMO_ADMIN } from "./api";
import { site } from "./site";
import { mergeCatalog } from "./content";
import { readDemoContent, subscribeDemoContent } from "./demo-content";
import { toIndex } from "./index-of";
import type { Product } from "./types";
import catalogJson from "@/data/catalog.json";
import { useCategories } from "@/components/config/ConfigProvider";

/**
 * İstemci tarafı ürün dizini: derlemeyle gelen JSON ile başlar; sunucu varsa yayınlanan (yönetimde
 * düzenlenmiş) dizinle değiştirilir; demoda tarayıcıdaki düzenlemeler uygulanır.
 */
const staticIndex = indexJson as ProductIndex[];
type Scope = "shop" | "panel";
/** Sunucudan gelen dizin kapsam başına ayrı tutulur: panel dizini yalnızca panele özel ürünleri de içerir. */
const current: Record<Scope, ProductIndex[] | null> = { shop: null, panel: null };
const fetched: Record<Scope, boolean> = { shop: false, panel: false };
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function subscribe(l: () => void) {
  listeners.add(l);
  const unsubDemo = DEMO_ADMIN ? subscribeDemoContent(l) : () => {};
  return () => {
    listeners.delete(l);
    unsubDemo();
  };
}

let demoCache: { version: number; index: ProductIndex[] } | null = null;
function demoIndex(): ProductIndex[] {
  const st = readDemoContent();
  if (!demoCache || demoCache.version !== st.version) demoCache = { version: st.version, index: mergeCatalog(catalogJson as Product[], st.patches, st.customs).map(toIndex) };
  return demoCache.index;
}

/**
 * @param includePanelOnly anlaşmalı müşteri panelinde true: yalnızca panele özel ürün ve kategoriler de gelir.
 * Mağazada (false) bu ürünler listelerde ve aramada hiç yer almaz.
 */
export function useCatalogIndex(includePanelOnly = false): ProductIndex[] {
  const scope: Scope = includePanelOnly ? "panel" : "shop";
  const all = useSyncExternalStore(
    subscribe,
    () => (DEMO_ADMIN ? demoIndex() : (current[scope] ?? staticIndex)),
    () => staticIndex,
  );
  const categories = useCategories(scope);
  const index = useMemo(() => {
    const visible = new Set(categories.map((c) => c.slug));
    return all.filter((p) => visible.has(p.category) && (includePanelOnly || !p.panelOnly));
  }, [all, categories, includePanelOnly]);
  useEffect(() => {
    if (DEMO_ADMIN || fetched[scope] || !site.api.url) return;
    fetched[scope] = true;
    fetch(`${site.api.url}/catalog-index${scope === "panel" ? "?scope=panel" : ""}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { index?: ProductIndex[] } | null) => {
        if (d?.index?.length) {
          current[scope] = d.index;
          emit();
        }
      })
      .catch(() => {});
  }, [scope]);
  return index;
}
