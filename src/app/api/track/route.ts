import { trackOrder } from "@/server/orders";
import { dbConfigured } from "@/server/db";
import { fail, guard, json, limited } from "@/server/http";
import { connection } from "next/server";

/** Üyeliksiz sipariş takibi: sipariş numarası + siparişteki telefon. IP başına 10 dakikada 20 sorgu. */
export async function GET(req: Request) {
  await connection(); // her istekte çalışır; önceden üretilmez
  return guard(async () => {
    const url = new URL(req.url);
    const no = (url.searchParams.get("no") ?? "").slice(0, 40);
    const phone = (url.searchParams.get("phone") ?? "").slice(0, 30);
    if (!no.trim() || phone.replace(/\D/g, "").length < 10) return fail("Sipariş numarası ve telefon gerekli");
    if (!dbConfigured()) return fail("Bu bilgilerle eşleşen sipariş bulunamadı", 404);
    const blocked = await limited(req, "track", 20, 10 * 60);
    if (blocked) return blocked;
    const order = await trackOrder(no, phone);
    if (!order) return fail("Bu bilgilerle eşleşen sipariş bulunamadı", 404);
    return json({ status: "success", order });
  });
}
