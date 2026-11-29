"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, Store, ArrowLeft } from "lucide-react";
import { MobileSearchBar } from "@/components/layout/MobileBits";
import { ScrollCompact } from "@/components/layout/ScrollCompact";
import { useCart, useHydrated } from "@/components/cart/CartProvider";
import { Logo } from "@/components/ui/Logo";
import { SearchBox } from "@/components/layout/SearchBox";
import { useCategories } from "@/components/config/ConfigProvider";

/** Anlaşmalı müşteri paneli başlığı: fiyatsız katalog, sipariş listesi, mağazaya dönüş. */
export function PanelHeader() {
  const categories = useCategories();
  const { count, ready: storeReady } = useCart();
  const ready = useHydrated() && storeReady;
  const pathname = usePathname();
  return (
    <header className="m-header sticky top-0 z-40 bg-white text-ink-900 shadow-[0_6px_18px_-14px_rgb(46_32_12/0.45)]">
      <ScrollCompact />
      <div aria-hidden className="bg-gold h-[3px]" />
      <div className="m-collapse border-b border-brand-200/70 bg-brand-50">
        <div className="mx-auto flex h-9 max-w-[1320px] items-center justify-between px-4 text-xs">
          <p className="flex items-center gap-2 font-semibold text-brand-800">
            <Store className="size-3.5" /> Anlaşmalı Müşteri Sipariş Paneli
            <span className="hidden font-normal text-ink-500 sm:inline">· fiyatlar gösterilmez, anlaşmalı tarifeniz geçerlidir</span>
          </p>
          <Link href="/" className="flex items-center gap-1.5 text-ink-700 hover:text-brand-700">
            <ArrowLeft className="size-3.5" /> Mağazaya dön
          </Link>
        </div>
      </div>
      <div className="m-collapse mx-auto flex h-16 max-w-[1320px] items-center gap-3 px-3 sm:px-4 md:h-[76px] lg:gap-8">
        <div className="md:hidden">
          <Logo size="sm" />
        </div>
        <div className="hidden md:block">
          <Logo />
        </div>
        <SearchBox className="hidden flex-1 md:block lg:max-w-2xl" />
        <div className="ml-auto flex items-center gap-1">
          <Link href="/panel/sepet" className={`flex h-11 items-center gap-2 rounded-lg border px-3 text-sm font-semibold transition ${pathname === "/panel/sepet" ? "border-brand-500 bg-brand-50 text-brand-800" : "border-transparent text-ink-900 hover:border-ink-200 hover:bg-paper-50"}`}>
            <span className="relative">
              <ClipboardList className="size-5 text-brand-600" />
              {ready && count > 0 && <span className="absolute -right-2 -top-2 grid min-w-[1.1rem] place-items-center rounded-full bg-brand-500 px-1 text-[0.65rem] font-bold leading-[1.1rem] text-coal-950">{count}</span>}
            </span>
            <span className="hidden sm:block">Sipariş Listem</span>
          </Link>
        </div>
      </div>
      <div className="m-collapse"><MobileSearchBar placeholder="Listeye eklemek için ürün ara" /></div>
      <nav className="border-t border-ink-100 bg-white">
        <div className="mx-auto flex max-w-[1320px] items-center gap-0 overflow-x-auto px-2 no-scrollbar sm:px-4">
          <Link href="/panel/urunler" className={`shrink-0 whitespace-nowrap px-3 py-2.5 text-[0.82rem] font-bold ${pathname === "/panel/urunler" ? "text-brand-700" : "text-ink-800 hover:text-brand-700"}`}>
            Tüm Ürünler
          </Link>
          {categories.map((c) => {
            const on = pathname.startsWith(`/panel/kategori/${c.slug}`);
            return (
              <Link key={c.slug} href={`/panel/kategori/${c.slug}`} className={`shrink-0 whitespace-nowrap px-2.5 py-2.5 text-[0.82rem] font-medium transition ${on ? "text-brand-700 shadow-[inset_0_-2px_0_#bd8c30]" : "text-ink-700 hover:text-brand-700"}`}>
                {c.name}
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
