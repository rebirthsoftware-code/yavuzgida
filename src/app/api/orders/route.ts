import { createOrder, type CreateOrderBody } from "@/server/orders";
import { dbConfigured } from "@/server/db";
import { clientIp, fail, guard, json, limited, readJson } from "@/server/http";

const OFFLINE = "Sipariş sistemi kısa süre içinde açılacak. Şimdilik WhatsApp üzerinden sipariş verebilirsiniz.";

/** Sipariş oluşturur. Fiyatlar sunucuda katalogdan yeniden hesaplanır. IP başına saatte 20 sipariş. */
export async function POST(req: Request) {
  return guard(async () => {
    if (!dbConfigured()) return fail(OFFLINE, 503);
    const blocked = await limited(req, "order", 20, 60 * 60);
    if (blocked) return blocked;
    const body = await readJson<CreateOrderBody>(req, 60_000);
    if (!body || !Array.isArray(body.items) || !body.customer || typeof body.customer !== "object") return fail("Geçersiz istek");
    const res = await createOrder(body, clientIp(req));
    if (!res.ok) return json({ status: "failed", reason: res.reason, orderNo: res.orderNo }, res.status);
    return json({ status: "success", orderNo: res.orderNo, merchantOid: res.merchantOid, total: res.totals.total, totals: { subtotal: res.totals.subtotal, shipping: res.totals.shipping, codFee: res.totals.codFee, discount: res.totals.discount, total: res.totals.total }, lines: res.totals.lines, token: res.token, demo: res.demo, orderStatus: res.orderStatus });
  });
}
