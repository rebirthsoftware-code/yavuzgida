import { db, dbConfigured } from "@/server/db";
import { fail, guard, json, limited, readJson } from "@/server/http";
import { site } from "@/lib/site";
import { notify } from "@/server/orders";
import { sendPushToAdmins } from "@/server/push";

/** Fiş numarası: YL-yymmdd-XXXXXX (son ek en az 6 rastgele karakter; tahmin edilemez olmalı) */
export const FIS_REF = /^YL-\d{6}-[A-Z0-9]{6,12}$/;
const MAX_PDF_BASE64 = 2_800_000; // ≈ 2 MB PDF

type Body = { ref?: unknown; createdAt?: unknown; form?: Record<string, unknown>; items?: unknown; pdfBase64?: unknown };
const str = (v: unknown, max: number) => (typeof v === "string" || typeof v === "number" ? String(v).trim().slice(0, max) : "");

/**
 * Anlaşmalı müşteri sipariş fişini (PDF + kalemler) kaydeder; PDF bağlantısı döner.
 * - Yalnızca gerçek PDF kabul edilir (imza baytları denetlenir), boyut sınırlıdır.
 * - Var olan bir fiş üzerine yazılamaz (başkasının fişi değiştirilemez).
 * - IP başına saatte 15 fiş.
 */
export async function POST(req: Request) {
  return guard(async () => {
    if (!dbConfigured()) return fail("Fiş kaydı şu anda yapılamıyor", 503);
    const blocked = await limited(req, "fis", 15, 60 * 60);
    if (blocked) return blocked;
    const body = await readJson<Body>(req, MAX_PDF_BASE64 + 300_000);
    const ref = typeof body?.ref === "string" ? body.ref : "";
    const pdf = typeof body?.pdfBase64 === "string" ? body.pdfBase64 : "";
    if (!body || !FIS_REF.test(ref) || !pdf || !Array.isArray(body.items) || body.items.length === 0 || body.items.length > 300) return fail("Geçersiz istek");
    if (pdf.length > MAX_PDF_BASE64) return fail("PDF çok büyük");
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(pdf) || !Buffer.from(pdf.slice(0, 12), "base64").toString("latin1").startsWith("%PDF-")) return fail("Geçersiz PDF");
    const firm = str(body.form?.firm, 120);
    const phone = str(body.form?.phone, 20);
    if (firm.length < 2 || phone.replace(/\D/g, "").length < 10) return fail("Firma adı ve telefon gerekli");
    const items = (body.items as Record<string, unknown>[]).map((it) => ({ slug: str(it?.slug, 120), variantId: str(it?.variantId, 60), name: str(it?.name, 160), brand: str(it?.brand, 80), variantLabel: str(it?.variantLabel, 80), sku: str(it?.sku, 60), qty: Math.min(9999, Math.max(1, Math.floor(Number(it?.qty)) || 1)), custom: str(it?.custom, 400) || undefined }));
    const createdAt = typeof body.createdAt === "string" && !Number.isNaN(Date.parse(body.createdAt)) ? new Date(body.createdAt).toISOString() : new Date().toISOString();

    const c = await db();
    const ins = await c.execute({
      sql: `INSERT INTO panel_orders (ref, created_at, firm, name, phone, note, items_json, pdf_base64)
            VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)
            ON CONFLICT(ref) DO NOTHING`,
      args: [ref, createdAt, firm, str(body.form?.name, 80), phone, str(body.form?.note, 500), JSON.stringify(items), pdf],
    });
    const url = `${site.url}/api/fis/${ref}`;
    if (!ins.rowsAffected) {
      // Aynı fiş yeniden gönderildiyse (ağ tekrarı) aynı bağlantı döner; içerik değiştirilmez.
      const cur = await c.execute({ sql: "SELECT phone FROM panel_orders WHERE ref = ?1", args: [ref] });
      const same = String(cur.rows[0]?.phone ?? "").replace(/\D/g, "").slice(-10) === phone.replace(/\D/g, "").slice(-10);
      return same ? json({ status: "success", url }) : fail("Bu fiş numarası kullanılıyor; lütfen listeyi yeniden onaylayın.", 409);
    }
    const qty = items.reduce((s, it) => s + it.qty, 0);
    const text = `${firm} · ${items.length} kalem, ${qty} adet · ${ref}`;
    await Promise.all([notify(`Yeni anlaşmalı müşteri siparişi: ${ref}`, text), sendPushToAdmins({ title: "Yeni anlaşmalı sipariş", body: text, url: `/yonetim?tab=panel&no=${ref}`, tag: ref })]);
    return json({ status: "success", url });
  });
}
