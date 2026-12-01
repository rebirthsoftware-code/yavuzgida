import { db, dbConfigured } from "@/server/db";
import { limited } from "@/server/http";

const plain = (body: string, status: number) => new Response(body, { status, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });

/**
 * Kayıtlı sipariş fişini PDF olarak sunar (WhatsApp mesajındaki bağlantı).
 * Bağlantıyı bilen açabilir; fiş numarası rastgeledir ve deneme-yanılma oran sınırıyla engellenir.
 */
export async function GET(req: Request, ctx: { params: Promise<{ ref: string }> }) {
  const { ref } = await ctx.params;
  const clean = ref.replace(/\.pdf$/i, "").toUpperCase();
  if (!/^YL-\d{6}-[A-Z0-9]{6,12}$/.test(clean) || !dbConfigured()) return plain("Fiş bulunamadı", 404);
  const blocked = await limited(req, "fis-get", 60, 10 * 60);
  if (blocked) return blocked;
  try {
    const c = await db();
    const r = await c.execute({ sql: "SELECT pdf_base64 FROM panel_orders WHERE ref = ?1", args: [clean] });
    const b64 = r.rows[0]?.pdf_base64;
    if (!b64) return plain("Fiş bulunamadı", 404);
    const bytes = Buffer.from(String(b64), "base64");
    return new Response(bytes, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="YavuzGida-Siparis-${clean}.pdf"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
        "X-Robots-Tag": "noindex, nofollow",
        "Referrer-Policy": "no-referrer",
      },
    });
  } catch (err) {
    console.error("[fis]", err);
    return plain("Sunucu hatası", 500);
  }
}
