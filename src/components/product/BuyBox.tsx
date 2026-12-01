"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const noop = () => () => {};
const useBeforeCutoff = () => useSyncExternalStore(noop, () => new Date().getHours() < 14, () => true);
import { Minus, Plus, ShoppingCart, Zap, Check, Truck, ShieldCheck, RotateCcw, Building2, MessageCircle } from "lucide-react";
import { priceOnRequest } from "@/lib/index-of";
import { whatsappLink } from "@/lib/whatsapp";
import { useRouter } from "next/navigation";
import type { Product } from "@/lib/types";
import { useCart } from "@/components/cart/CartProvider";
import { toCartItem } from "@/lib/cart";
import { formatPrice, unitPrice, formatCompact } from "@/lib/format";
import { useSiteConfig } from "@/components/config/ConfigProvider";
import { t } from "@/lib/content";

export function BuyBox({ product }: { product: Product }) {
  const { add, showPrices, inPanel } = useCart();
  const config = useSiteConfig();
  const { commerce, contact } = config;
  // Varsayılan "KDV dahil"; yönetimde (Metinler) değiştirilebilir, boş bırakılırsa gösterilmez
  const vatNote = t(config, "price.vatNote");
  const inlineRef = useRef<HTMLButtonElement>(null);
  const [inlineVisible, setInlineVisible] = useState(true);
  useEffect(() => {
    const el = inlineRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setInlineVisible(e.isIntersecting), { rootMargin: "-120px 0px 0px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const router = useRouter();
  const [vid, setVid] = useState(product.variants.find((v) => v.inStock)?.id ?? product.variants[0].id);
  const [qty, setQty] = useState(1);
  const [done, setDone] = useState(false);
  const v = product.variants.find((x) => x.id === vid)!;
  const beforeCutoff = useBeforeCutoff();
  const pct = v.oldPrice ? Math.round((1 - v.price / v.oldPrice) * 100) : 0;
  const ask = showPrices && priceOnRequest(v.price);
  const freeShip = !ask && v.price * qty >= commerce.freeShippingThreshold;
  const askHref = whatsappLink(`Merhaba, ${product.brand} ${product.name} ${v.label} için fiyat almak istiyorum.`, contact.whatsapp);

  const addNow = () => {
    add(toCartItem(product, v, qty));
    setDone(true);
    setTimeout(() => setDone(false), 1200);
  };

  return (
    <div className="space-y-5">
      {/* Fiyat */}
      {!showPrices ? (
        <div className="rounded-lg border border-gold-500/40 bg-gold-100/40 p-4 text-sm text-ink-800">
          <p className="font-bold text-ink-900">Mevcut müşteri modu</p>
          <p className="mt-1">Fiyatlar gösterilmez; anlaşmalı fiyatlarınız geçerlidir. Ürünleri listeye ekleyip WhatsApp&apos;tan gönderin.</p>
        </div>
      ) : ask ? (
        <div className="rounded-lg border border-ink-200 bg-white p-4">
          <p className="text-2xl font-extrabold text-ink-900">Fiyat sorunuz</p>
          <p className="mt-1 text-sm text-ink-600">Bu ürünün güncel fiyatı için bize WhatsApp&apos;tan yazın; hemen dönüş yapalım.{v.caseQty ? ` Koli içi ${v.caseQty} adet.` : ""}</p>
          <a href={askHref} target="_blank" rel="noopener" className="mt-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#25d366] text-base font-bold text-white hover:bg-[#1ebe5b]">
            <MessageCircle className="size-5" /> WhatsApp&apos;tan Fiyat Al
          </a>
        </div>
      ) : (
      <div className="rounded-lg border border-ink-200 bg-white p-4">
        <div className="flex flex-wrap items-end gap-3">
          {pct > 0 && <span className="rounded bg-red-600 px-2 py-1 text-sm font-extrabold text-white">%{pct}</span>}
          <div>
            {v.oldPrice && <p className="text-sm text-ink-400 line-through">{formatPrice(v.oldPrice)}</p>}
            <p className={`text-3xl font-extrabold ${pct > 0 ? "text-brand-700" : "text-ink-900"}`}>{formatPrice(v.price)}</p>
          </div>
          <p className="pb-1 text-xs text-ink-500">
            {unitPrice(v.price, v.amount, v.amountUnit)}
            {vatNote ? ` · ${vatNote}` : ""}
          </p>
        </div>
        {v.caseQty && <p className="mt-2 text-xs text-ink-500">Koli içi {v.caseQty} adet</p>}
      </div>
      )}

      {/* Boy seçimi */}
      <div>
        <p className="mb-2 text-sm font-semibold text-ink-900">
          Ambalaj: <span className="font-normal text-ink-600">{v.label}</span>
        </p>
        <div className="flex flex-wrap gap-2">
          {product.variants.map((x) => (
            <button
              key={x.id}
              disabled={!x.inStock}
              onClick={() => setVid(x.id)}
              className={`rounded-lg border px-3 py-2 text-left transition disabled:cursor-not-allowed disabled:opacity-40 ${x.id === vid ? "border-brand-500 bg-brand-50" : "border-ink-200 bg-white hover:border-ink-400"}`}
            >
              <span className="block text-sm font-bold text-ink-900">{x.label}</span>
              {showPrices ? <span className="block text-xs text-ink-600">{priceOnRequest(x.price) ? "Fiyat sorunuz" : formatPrice(x.price)}</span> : x.caseQty ? <span className="block text-xs text-ink-600">Koli: {x.caseQty}</span> : null}
            </button>
          ))}
        </div>
      </div>

      {/* Adet + butonlar */}
      <div className={ask ? "hidden" : "flex flex-wrap gap-2"}>
        <div className="flex h-12 items-center rounded-lg border border-ink-200 bg-white">
          <button aria-label="Azalt" onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid size-12 place-items-center hover:bg-paper-100">
            <Minus className="size-4" />
          </button>
          <input value={qty} onChange={(e) => setQty(Math.max(1, Number(e.target.value.replace(/\D/g, "")) || 1))} inputMode="numeric" aria-label="Adet" className="w-12 bg-transparent text-center font-bold outline-none" />
          <button aria-label="Artır" onClick={() => setQty((q) => q + 1)} className="grid size-12 place-items-center hover:bg-paper-100">
            <Plus className="size-4" />
          </button>
        </div>
        <button ref={inlineRef} onClick={addNow} disabled={!v.inStock} className={`inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full text-base font-bold transition disabled:opacity-50 ${done ? "bg-green-600 text-white" : "bg-brand-500 text-coal-950 hover:bg-brand-600"}`}>
          {done ? <Check className="size-5" /> : <ShoppingCart className="size-5" />}
          {done ? (showPrices ? "Sepete Eklendi" : "Listeye Eklendi") : v.inStock ? (showPrices ? "Sepete Ekle" : "Listeye Ekle") : "Tükendi"}
        </button>
        {showPrices && (
        <button
          onClick={() => {
            add(toCartItem(product, v, qty));
            router.push("/odeme");
          }}
          disabled={!v.inStock}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-coal-900 px-5 text-base font-bold text-white hover:bg-coal-800 disabled:opacity-50"
        >
          <Zap className="size-4" /> Şimdi Al
        </button>
        )}
      </div>

      {/* Mobil yapışkan çubuk */}
      <div id={ask ? undefined : "mobil-satin-al"} data-panel={inPanel ? "" : undefined} className={`${ask ? "hidden " : ""}fixed inset-x-0 z-30 [margin:0] border-t border-ink-200 bg-white/95 px-3 py-2 shadow-[0_-4px_16px_rgb(0_0_0/0.06)] backdrop-blur transition-transform duration-200 md:hidden print:hidden ${inPanel ? "bottom-0 pb-[calc(0.5rem+env(safe-area-inset-bottom))]" : "bottom-[calc(3.5rem+env(safe-area-inset-bottom))]"} ${inlineVisible ? "pointer-events-none translate-y-[200%] opacity-0" : "translate-y-0"}`}>
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[0.7rem] text-ink-500">{v.label}{qty > 1 ? ` × ${qty}` : ""}</p>
            {showPrices ? (
              <p className="text-lg font-extrabold leading-tight text-ink-900">{formatPrice(v.price * qty)}</p>
            ) : (
              <p className="text-xs font-semibold leading-tight text-ink-800">Anlaşmalı fiyatınız geçerlidir</p>
            )}
          </div>
          <button onClick={addNow} disabled={!v.inStock} className={`inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full px-5 text-sm font-bold transition disabled:opacity-50 ${done ? "bg-green-600 text-white" : "bg-brand-500 text-coal-950"}`}>
            {done ? <Check className="size-4" /> : <ShoppingCart className="size-4" />}
            {done ? "Eklendi" : v.inStock ? (showPrices ? "Sepete Ekle" : "Listeye Ekle") : "Tükendi"}
          </button>
        </div>
      </div>

      {/* Teslimat bilgileri */}
      <ul className="divide-y divide-ink-100 rounded-lg border border-ink-200 bg-white text-sm">
        <li className="flex items-center gap-3 px-4 py-2.5">
          <Truck className="size-4 shrink-0 text-green-600" />
          <span>
            <b className="text-green-600">Tahmini kargoya teslim: </b>
            {beforeCutoff ? "bugün" : "yarın"} · Teslimat 1–3 iş günü
          </span>
        </li>
        {showPrices && (
        <li className="flex items-center gap-3 px-4 py-2.5">
          <Truck className="size-4 shrink-0 text-ink-400" />
          <span>{freeShip ? <b className="text-green-600">Bu siparişte kargo bedava</b> : <>{formatCompact(commerce.freeShippingThreshold)} üzeri siparişlerde kargo bedava</>}</span>
        </li>
        )}
        <li className="flex items-center gap-3 px-4 py-2.5">
          <RotateCcw className="size-4 shrink-0 text-ink-400" /> 14 gün içinde koşulsuz iade
        </li>
        <li className="flex items-center gap-3 px-4 py-2.5">
          <ShieldCheck className="size-4 shrink-0 text-ink-400" /> PayTR ile 3D Secure güvenli kart ödemesi
        </li>
        <li className="flex items-center gap-3 px-4 py-2.5">
          <Building2 className="size-4 shrink-0 text-ink-400" /> Kurumsal e-fatura ve vade seçeneği
        </li>
      </ul>
    </div>
  );
}
