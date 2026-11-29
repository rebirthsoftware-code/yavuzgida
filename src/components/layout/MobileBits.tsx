"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, ShoppingCart, Store, Search, ClipboardList, FileText, PackageSearch } from "lucide-react";
import { useCart, useHydrated } from "@/components/cart/CartProvider";

export function MobileSearchBar({ placeholder = "Ürün, marka veya kategori ara" }: { placeholder?: string }) {
  const { setSearchOpen } = useCart();
  return (
    <div className="px-3 pb-2.5 md:hidden">
      <button onClick={() => setSearchOpen(true)} className="flex h-10 w-full items-center gap-2 rounded-lg bg-paper-50 px-3 text-left text-sm text-ink-500 ring-1 ring-ink-200">
        <Search className="size-4 shrink-0 text-brand-600" />
        <span className="truncate">{placeholder}</span>
      </button>
    </div>
  );
}

export function MobileSearchButton() {
  const { setSearchOpen } = useCart();
  return (
    <button onClick={() => setSearchOpen(true)} aria-label="Ara" className="grid size-11 place-items-center rounded-lg text-ink-900 hover:bg-paper-100 md:hidden">
      <Search className="size-5" />
    </button>
  );
}

/** Mobil alt gezinme (uygulama gibi). */
export function MobileNav() {
  const { count, ready: storeReady, setCatsOpen, catsOpen, showPrices } = useCart();
  const ready = useHydrated() && storeReady;
  const pathname = usePathname();
  const item = "flex flex-1 flex-col items-center justify-center gap-0.5 text-[0.65rem] font-semibold";
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-ink-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden" aria-label="Alt menü">
      <div className="flex h-14">
        <Link href="/" onClick={() => setCatsOpen(false)} className={`${item} ${pathname === "/" && !catsOpen ? "text-brand-700" : "text-ink-500"}`}>
          <Home className="size-5" /> Anasayfa
        </Link>
        <button onClick={() => setCatsOpen(!catsOpen)} className={`${item} ${catsOpen ? "text-brand-700" : "text-ink-500"}`}>
          <LayoutGrid className="size-5" /> Kategoriler
        </button>
        <Link href="/sepet" onClick={() => setCatsOpen(false)} className={`${item} ${pathname === "/sepet" ? "text-brand-700" : "text-ink-500"}`}>
          <span className="relative">
            <ShoppingCart className="size-5" />
            {ready && count > 0 && <span className="absolute -right-2.5 -top-1.5 grid min-w-4 place-items-center rounded-full bg-brand-500 px-1 text-[0.6rem] leading-4 text-coal-950">{count}</span>}
          </span>
          {showPrices ? "Sepetim" : "Listem"}
        </Link>
        <Link href="/siparis-takip" onClick={() => setCatsOpen(false)} className={`${item} ${pathname === "/siparis-takip" ? "text-brand-700" : "text-ink-500"}`}>
          <PackageSearch className="size-5" /> Sipariş Takip
        </Link>
      </div>
    </nav>
  );
}

/** Anlaşmalı müşteri paneli alt menüsü (mobil). */
export function PanelMobileNav() {
  const { count, ready: storeReady, setCatsOpen, catsOpen } = useCart();
  const ready = useHydrated() && storeReady;
  const pathname = usePathname();
  const item = "flex flex-1 flex-col items-center justify-center gap-0.5 text-[0.65rem] font-semibold";
  const on = (p: string) => (p === "/panel" ? pathname === "/panel" : pathname.startsWith(p)) && !catsOpen;
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-ink-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden print:hidden" aria-label="Panel alt menüsü">
      <div className="flex h-14">
        <Link href="/panel" onClick={() => setCatsOpen(false)} className={`${item} ${on("/panel") ? "text-brand-700" : "text-ink-500"}`}>
          <Home className="size-5" /> Panel
        </Link>
        <button onClick={() => setCatsOpen(!catsOpen)} className={`${item} ${catsOpen ? "text-brand-700" : "text-ink-500"}`}>
          <LayoutGrid className="size-5" /> Kategoriler
        </button>
        <Link href="/panel/sepet" onClick={() => setCatsOpen(false)} className={`${item} ${on("/panel/sepet") ? "text-brand-700" : "text-ink-500"}`}>
          <span className="relative">
            <ClipboardList className="size-5" />
            {ready && count > 0 && <span className="absolute -right-2.5 -top-1.5 grid min-w-4 place-items-center rounded-full bg-brand-500 px-1 text-[0.6rem] leading-4 text-coal-950">{count}</span>}
          </span>
          Listem
        </Link>
        <Link href="/panel/fisler" onClick={() => setCatsOpen(false)} className={`${item} ${on("/panel/fisler") || on("/panel/siparis") ? "text-brand-700" : "text-ink-500"}`}>
          <FileText className="size-5" /> Fişlerim
        </Link>
        <Link href="/" onClick={() => setCatsOpen(false)} className={`${item} text-ink-500`}>
          <Store className="size-5" /> Mağaza
        </Link>
      </div>
    </nav>
  );
}
