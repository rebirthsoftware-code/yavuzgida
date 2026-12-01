"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { CheckCircle2, Loader2, MessageCircle } from "lucide-react";
import { Field, inputCls } from "@/components/ui/PageShell";
import { Button } from "@/components/ui/Button";
import { useSiteConfig } from "@/components/config/ConfigProvider";
import { formsEnabled, submitForm, whatsappUrl } from "@/lib/forms";

type Values = Record<string, string>;

/**
 * Ortak form davranışı: form servisi (NEXT_PUBLIC_FORM_ENDPOINT) tanımlıysa oraya gönderilir;
 * değilse (ya da servis hata verirse) bilgiler hazır mesaj olarak WhatsApp'ta açılır.
 */
function useLeadForm(subject: string, toText: (v: Values) => string, required: string[]) {
  const { contact } = useSiteConfig();
  const [values, setValues] = useState<Values>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "sending" | "sent" | "whatsapp">("idle");
  const set = (k: string) => (e: { target: { value: string } }) => setValues((v) => ({ ...v, [k]: e.target.value }));
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    for (const k of required) if (!(values[k] ?? "").trim()) next[k] = "Bu alan gerekli";
    if (values.phone && values.phone.replace(/\D/g, "").length < 10) next.phone = "Geçerli bir telefon girin";
    if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())) next.email = "Geçerli bir e-posta girin";
    setErrors(next);
    if (Object.keys(next).length) return;
    setState("sending");
    const text = toText(values);
    if (formsEnabled() && (await submitForm({ subject, ...values }))) {
      setState("sent");
      return;
    }
    window.open(whatsappUrl(text, contact.whatsapp), "_blank", "noopener");
    setState("whatsapp");
  };
  return { values, errors, state, set, submit };
}

function Done({ state }: { state: "sent" | "whatsapp" }) {
  return (
    <div className="flex items-start gap-3 rounded-xl bg-green-100 p-4 text-sm text-ink-800" role="status">
      <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-green-600" />
      <p>
        {state === "sent"
          ? "Mesajınız bize ulaştı. En kısa sürede size dönüş yapacağız."
          : "WhatsApp açıldı; hazırlanan mesajı göndermeniz yeterli. WhatsApp açılmadıysa bize telefonla da ulaşabilirsiniz."}
      </p>
    </div>
  );
}

const Err = ({ text }: { text?: string }) => (text ? <span className="mt-1 block text-xs font-semibold text-red-600">{text}</span> : null);
const Hint = ({ children }: { children: ReactNode }) => <p className="mt-3 flex items-center gap-1.5 text-xs text-ink-500"><MessageCircle className="size-3.5" /> {children}</p>;

/** İletişim sayfası formu */
export function ContactForm() {
  const f = useLeadForm(
    "İletişim formu",
    (v) => `Merhaba Yavuz Gıda,\n\n${v.message}\n\n— ${v.name}${v.phone ? ` · ${v.phone}` : ""}`,
    ["name", "phone", "message"],
  );
  return (
    <form onSubmit={f.submit} className="rounded-lg border border-ink-200 bg-white p-6 sm:p-8" noValidate>
      <h2 className="text-xl">Mesaj gönderin</h2>
      {f.state === "sent" || f.state === "whatsapp" ? (
        <div className="mt-5"><Done state={f.state} /></div>
      ) : (
        <>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Ad Soyad"><input className={inputCls} value={f.values.name ?? ""} onChange={f.set("name")} autoComplete="name" /><Err text={f.errors.name} /></Field>
            <Field label="Telefon"><input className={inputCls} value={f.values.phone ?? ""} onChange={f.set("phone")} inputMode="tel" autoComplete="tel" /><Err text={f.errors.phone} /></Field>
            <div className="sm:col-span-2">
              <Field label="Mesaj"><textarea className={`${inputCls} h-32 py-2.5`} value={f.values.message ?? ""} onChange={f.set("message")} maxLength={2000} /><Err text={f.errors.message} /></Field>
            </div>
          </div>
          <Button type="submit" size="lg" className="mt-5 w-full" disabled={f.state === "sending"}>
            {f.state === "sending" && <Loader2 className="size-4 animate-spin" />} Gönder
          </Button>
          {!formsEnabled() && <Hint>Mesajınız WhatsApp üzerinden iletilir.</Hint>}
        </>
      )}
    </form>
  );
}

const TYPES = ["Kafe / Coffee Shop", "Zincir Kafe", "Restoran", "Otel", "Pastane", "Ofis", "Diğer"];
const VOLUMES = ["10.000 ₺ altı", "10.000 – 50.000 ₺", "50.000 – 150.000 ₺", "150.000 ₺ üzeri"];

/** Kurumsal teklif formu */
export function QuoteForm() {
  const f = useLeadForm(
    "Kurumsal teklif talebi",
    (v) =>
      [
        "Merhaba Yavuz Gıda, kurumsal fiyat listesi talep ediyorum.",
        "",
        `Firma: ${v.firm}`,
        v.person ? `Yetkili: ${v.person}` : "",
        `Telefon: ${v.phone}`,
        v.email ? `E-posta: ${v.email}` : "",
        `İşletme türü: ${v.type ?? TYPES[0]}`,
        `Aylık tahmini alım: ${v.volume ?? VOLUMES[0]}`,
        v.needs ? `\nİhtiyaç listesi:\n${v.needs}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
    ["firm", "phone"],
  );
  return (
    <form onSubmit={f.submit} className="rounded-lg border border-ink-200 bg-white p-6 sm:p-8" id="teklif" noValidate>
      <h2 className="text-xl">Teklif formu</h2>
      {f.state === "sent" || f.state === "whatsapp" ? (
        <div className="mt-5"><Done state={f.state} /></div>
      ) : (
        <>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Firma adı"><input className={inputCls} value={f.values.firm ?? ""} onChange={f.set("firm")} autoComplete="organization" /><Err text={f.errors.firm} /></Field>
            <Field label="Yetkili"><input className={inputCls} value={f.values.person ?? ""} onChange={f.set("person")} autoComplete="name" /></Field>
            <Field label="Telefon"><input className={inputCls} value={f.values.phone ?? ""} onChange={f.set("phone")} inputMode="tel" autoComplete="tel" /><Err text={f.errors.phone} /></Field>
            <Field label="E-posta"><input className={inputCls} value={f.values.email ?? ""} onChange={f.set("email")} inputMode="email" autoComplete="email" /><Err text={f.errors.email} /></Field>
            <Field label="İşletme türü">
              <select className={inputCls} value={f.values.type ?? TYPES[0]} onChange={f.set("type")}>
                {TYPES.map((o) => <option key={o}>{o}</option>)}
              </select>
            </Field>
            <Field label="Aylık tahmini alım">
              <select className={inputCls} value={f.values.volume ?? VOLUMES[0]} onChange={f.set("volume")}>
                {VOLUMES.map((o) => <option key={o}>{o}</option>)}
              </select>
            </Field>
            <div className="sm:col-span-2">
              <Field label="İhtiyaç listeniz" hint="Ürün adları ve yaklaşık miktarlar.">
                <textarea className={`${inputCls} h-28 py-2.5`} value={f.values.needs ?? ""} onChange={f.set("needs")} maxLength={3000} />
              </Field>
            </div>
          </div>
          <Button type="submit" variant="primary" size="lg" className="mt-5 w-full" disabled={f.state === "sending"}>
            {f.state === "sending" && <Loader2 className="size-4 animate-spin" />} Fiyat listesi iste
          </Button>
          {!formsEnabled() && <Hint>Talebiniz WhatsApp üzerinden iletilir.</Hint>}
        </>
      )}
    </form>
  );
}
