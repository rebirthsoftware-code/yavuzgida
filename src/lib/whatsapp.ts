import type { CartItem } from "./cart";
import { site } from "./site";
import { formatPrice } from "./format";

export type OrderForm = { firm: string; name: string; phone: string; note: string; city?: string; address?: string };

/** Sepeti WhatsApp mesajına çevirir (anlaşmalı müşteri paneli: fiyatsız; mağaza: fiyatlı). */
export function buildOrderMessage(items: CartItem[], form: OrderForm, withPrices: boolean): string {
  const lines: string[] = [];
  lines.push(withPrices ? "*Yavuz Gıda — Sipariş*" : "*Yavuz Gıda — Sipariş Listesi*");
  if (withPrices) {
    if (form.name) lines.push(`Ad Soyad: ${form.name}`);
    if (form.phone) lines.push(`Telefon: ${form.phone}`);
    if (form.firm) lines.push(`Firma: ${form.firm}`);
    if (form.city) lines.push(`İl / İlçe: ${form.city}`);
    if (form.address) lines.push(`Adres: ${form.address}`);
  } else {
    if (form.firm) lines.push(`Firma: ${form.firm}`);
    if (form.name) lines.push(`Yetkili: ${form.name}`);
    if (form.phone) lines.push(`Telefon: ${form.phone}`);
  }
  lines.push("");
  items.forEach((it, i) => {
    const price = withPrices ? ` — ${formatPrice(it.price * it.qty)}` : "";
    lines.push(`${i + 1}) ${it.brand} ${it.name} · ${it.variantLabel} × ${it.qty}${price}`);
    if (it.custom) lines.push(`   ${it.custom}`);
    lines.push(`   Stok kodu: ${it.sku}`);
  });
  if (withPrices) {
    const total = items.reduce((s, i) => s + i.price * i.qty, 0);
    lines.push("", `Toplam tutar: ${formatPrice(total)} (KDV dahil)`);
  }
  if (form.note) lines.push("", `Not: ${form.note}`);
  lines.push("", `Toplam ${items.reduce((s, i) => s + i.qty, 0)} adet · ${items.length} kalem`);
  return lines.join("\n");
}

export function whatsappLink(message: string, number: string = site.contact.whatsapp): string {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}
