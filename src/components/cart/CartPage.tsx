"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { Minus, Plus, Trash2, ShoppingCart, ArrowRight, MessageCircle, Copy, Check, Phone } from "lucide-react";
import { useCart } from "./CartProvider";
import { formatPrice } from "@/lib/format";
import { useSiteConfig } from "@/components/config/ConfigProvider";
import { ButtonLink } from "@/components/ui/Button";
import { ProductThumb } from "@/components/product/ProductThumb";
import { buildOrderMessage, whatsappLink, type OrderForm } from "@/lib/whatsapp";
import { Field, inputCls } from "@/components/ui/PageShell";
import { t } from "@/lib/content";

/**
 * Mağaza sepeti. Sitede online ödeme yoktur: sepet, fiyatlarıyla birlikte hazır bir WhatsApp mesajına
 * dönüştürülür ve sipariş Yavuz Gıda'nın WhatsApp hattına iletilir. Ad soyad, telefon, il/ilçe ve adres zorunludur;
 * bilgiler sonraki siparişler için yalnızca bu cihazda hatırlanır.
 */
const INFO_KEY = "yavuz-shop-customer";
const noopSubscribe = () => () => {};
const readSaved = () => {
  try {
    return localStorage.getItem(INFO_KEY) ?? "";
  } catch {
    return "";
  }
};
const EMPTY: OrderForm = { firm: "", name: "", phone: "", note: "", city: "", address: "" };
const phoneDigits = (p: string) => p.replace(/\D/g, "").replace(/^90/, "").replace(/^0/, "");

export function CartPage() {
  const config = useSiteConfig();
  const { contact } = config;
  const vatNote = t(config, "price.vatNote");
  const { items, subtotal, count, setQty, remove, clear, ready } = useCart();
  const savedRaw = useSyncExternalStore(noopSubscribe, readSaved, () => "");
  const [draft, setDraft] = useState<OrderForm | null>(null);
  const [tried, setTried] = useState(false);
  const [copied, setCopied] = useState(false);
  // Kullanıcı yazmaya başlayana kadar cihazda kayıtlı bilgiler gösterilir (not hariç)
  let saved: OrderForm = EMPTY;
  try {
    if (savedRaw) saved = { ...EMPTY, ...(JSON.parse(savedRaw) as Partial<OrderForm>), note: "" };
  } catch {}
  const form = draft ?? saved;
  const setForm = (next: OrderForm) => setDraft(next);
  const clean: OrderForm = { name: form.name.trim(), phone: form.phone.trim(), firm: form.firm.trim(), city: (form.city ?? "").trim(), address: (form.address ?? "").trim(), note: form.note.trim() };
  const errors = {
    name: clean.name.length < 3 ? "Ad soyad girin" : "",
    phone: !/^5\d{9}$/.test(phoneDigits(clean.phone)) ? "Geçerli bir cep telefonu girin (05xx xxx xx xx)" : "",
    city: clean.city!.length < 2 ? "İl / ilçe girin" : "",
    address: clean.address!.length < 8 ? "Teslimat adresini girin" : "",
  };
  const formOk = !Object.values(errors).some(Boolean);
  const message = buildOrderMessage(items, clean, true);
  const waHref = whatsappLink(message, contact.whatsapp);
  const remember = () => {
    try {
      const { note: _n, ...rest } = clean;
      void _n;
      localStorage.setItem(INFO_KEY, JSON.stringify(rest));
    } catch {}
  };
  const err = (k: keyof typeof errors) => (tried && errors[k] ? <span className="mt-1 block text-xs font-medium text-red-600">{errors[k]}</span> : null);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  if (!ready) return <div className="h-64 animate-pulse rounded-lg bg-white" />;

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-lg border border-ink-200 bg-white px-6 py-20 text-center">
        <span className="grid size-20 place-items-center rounded-full bg-brand-50 text-brand-600">
          <ShoppingCart className="size-9" />
        </span>
        <h2 className="mt-5 text-xl text-ink-900">Sepetinizde ürün bulunmamaktadır</h2>
        <p className="mt-1 text-sm text-ink-500">Şurup, sos, püre, kahve ve çay çeşitleri arasından seçim yapın.</p>
        <ButtonLink href="/urunler" className="mt-6">
          Ürünleri İncele <ArrowRight className="size-4" />
        </ButtonLink>
      </div>
    );
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_360px] lg:items-start">
      <div className="space-y-3">
        <div className="flex items-start gap-3 rounded-lg border border-[#25d366]/30 bg-[#25d366]/10 px-4 py-3 text-sm text-ink-800">
          <MessageCircle className="mt-0.5 size-5 shrink-0 text-[#1ebe5b]" />
          <span>
            <b>Siparişler WhatsApp üzerinden alınır.</b> Sepetinizi onayladığınızda ürünler, adetler ve tutar hazır mesaj olarak WhatsApp hattımıza ({contact.phone}) gider; siparişinizi oradan birlikte netleştiririz.
          </span>
        </div>

        <div className="rounded-lg border border-ink-200 bg-white">
          <div className="flex items-center justify-between border-b border-ink-100 px-4 py-3 text-sm">
            <p>
              <b className="text-ink-900">Sepetim · {items.length} kalem</b>
            </p>
            <button onClick={clear} className="text-xs font-semibold text-ink-500 hover:text-red-600">
              Sepeti Boşalt
            </button>
          </div>
          <ul className="divide-y divide-ink-100">
            {items.map((it) => (
              <li key={`${it.slug}-${it.variantId}`} className="grid grid-cols-[72px_1fr] gap-3 px-4 py-4 sm:grid-cols-[88px_1fr_auto_auto] sm:items-center sm:gap-4">
                <Link href={it.custom ? "/ozel-harman" : `/urun/${it.slug}`} className="grid aspect-square place-items-center rounded-md border border-ink-100 bg-paper-50">
                  <ProductThumb art={it.art} hue={it.hue} name={it.name} brand={it.brand} image={it.image} className="h-[80%]" />
                </Link>
                <div className="min-w-0">
                  <Link href={it.custom ? "/ozel-harman" : `/urun/${it.slug}`} className="text-sm text-ink-800 hover:text-brand-700">
                    <b className="text-ink-900">{it.brand}</b> {it.name} {it.variantLabel}
                  </Link>
                  {it.custom && <p className="mt-0.5 text-xs text-ink-600">{it.custom}</p>}
                  <p className="mt-0.5 text-xs text-ink-500">
                    Birim: {formatPrice(it.price)} · {it.sku}
                  </p>
                </div>
                <div className="col-start-2 flex items-center justify-between gap-3 sm:col-start-auto sm:justify-start">
                  <div className="flex h-9 items-center rounded-md border border-ink-200">
                    <button aria-label="Azalt" onClick={() => setQty(it.slug, it.variantId, it.qty - 1)} className="grid size-9 place-items-center text-brand-700 hover:bg-paper-100">
                      {it.qty <= 1 ? <Trash2 className="size-4" /> : <Minus className="size-4" />}
                    </button>
                    <span className="w-9 text-center text-sm font-bold">{it.qty}</span>
                    <button aria-label="Artır" onClick={() => setQty(it.slug, it.variantId, it.qty + 1)} className="grid size-9 place-items-center text-brand-700 hover:bg-paper-100">
                      <Plus className="size-4" />
                    </button>
                  </div>
                  <span className="text-base font-extrabold text-brand-700 sm:hidden">{formatPrice(it.price * it.qty)}</span>
                </div>
                <div className="hidden text-right sm:block">
                  <p className="text-base font-extrabold text-brand-700">{formatPrice(it.price * it.qty)}</p>
                  <button onClick={() => remove(it.slug, it.variantId)} className="text-xs text-ink-400 hover:text-red-600">
                    Kaldır
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <aside className="space-y-3 lg:sticky lg:top-[8.6rem]">
        <div className="rounded-lg border border-ink-200 bg-white p-4">
          <h2 className="text-base text-ink-900">Sipariş Özeti</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-600">Ürünler ({count} adet)</dt>
              <dd className="font-medium">{formatPrice(subtotal)}</dd>
            </div>
            <div className="flex items-baseline justify-between border-t border-ink-100 pt-2 text-base">
              <dt className="font-bold text-ink-900">
                Toplam {vatNote && <span className="text-xs font-normal text-ink-500">({vatNote})</span>}
              </dt>
              <dd className="text-xl font-extrabold text-brand-700">{formatPrice(subtotal)}</dd>
            </div>
          </dl>

          <h3 className="mt-5 border-t border-ink-100 pt-4 text-sm font-bold text-ink-900">Sipariş bilgileriniz</h3>
          <div className="mt-3 space-y-3">
            <Field label="Ad soyad *">
              <input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" aria-invalid={tried && !!errors.name} />
              {err("name")}
            </Field>
            <Field label="Cep telefonu *">
              <input className={inputCls} type="tel" inputMode="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} autoComplete="tel" placeholder="05xx xxx xx xx" aria-invalid={tried && !!errors.phone} />
              {err("phone")}
            </Field>
            <Field label="Firma / işletme adı (isteğe bağlı)">
              <input className={inputCls} value={form.firm} onChange={(e) => setForm({ ...form, firm: e.target.value })} autoComplete="organization" placeholder="Örn. Nova Coffee" />
            </Field>
            <Field label="İl / ilçe *">
              <input className={inputCls} value={form.city ?? ""} onChange={(e) => setForm({ ...form, city: e.target.value })} autoComplete="address-level2" placeholder="Örn. Karabük / Merkez" aria-invalid={tried && !!errors.city} />
              {err("city")}
            </Field>
            <Field label="Teslimat adresi *">
              <textarea className={`${inputCls} h-20 py-2`} value={form.address ?? ""} onChange={(e) => setForm({ ...form, address: e.target.value })} autoComplete="street-address" placeholder="Mahalle, sokak, bina no, daire" aria-invalid={tried && !!errors.address} />
              {err("address")}
            </Field>
            <Field label="Not (isteğe bağlı)">
              <textarea className={`${inputCls} h-16 py-2`} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="Teslimat günü, fatura bilgisi, özel istek…" />
            </Field>
          </div>

          <a
            href={waHref}
            target="_blank"
            rel="noopener"
            onClick={(e) => {
              if (!formOk) {
                e.preventDefault();
                setTried(true);
                return;
              }
              remember();
            }}
            className={`mt-4 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-lg text-base font-bold text-white transition ${formOk ? "bg-[#25d366] hover:bg-[#1ebe5b]" : "bg-[#25d366]/60"}`}
          >
            <MessageCircle className="size-5" /> WhatsApp&apos;tan Sipariş Ver
          </a>
          {tried && !formOk && <p className="mt-2 text-center text-xs font-medium text-red-600">Lütfen * işaretli alanları doldurun.</p>}
          <button
            onClick={() => {
              if (!formOk) return setTried(true);
              void copy();
            }}
            className="mt-2 flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-ink-200 text-sm font-semibold text-ink-700 hover:bg-paper-100">
            {copied ? <Check className="size-4 text-green-600" /> : <Copy className="size-4" />} {copied ? "Kopyalandı" : "Siparişi metin olarak kopyala"}
          </button>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-ink-500">
            <Phone className="size-3.5" /> Telefonla sipariş:{" "}
            <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="font-semibold text-ink-800 hover:text-brand-700">
              {contact.phone}
            </a>
          </p>
        </div>
      </aside>
    </div>
  );
}
