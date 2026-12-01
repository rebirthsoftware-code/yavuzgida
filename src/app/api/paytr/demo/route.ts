import { completeDemoPayment } from "@/server/orders";
import { paymentDemoMode } from "@/server/paytr";
import { fail, guard, json, limited, readJson } from "@/server/http";

/** Deneme kart ödemesi: yalnızca geliştirme / önizleme ortamında; canlıda her zaman kapalıdır. Gerçek tahsilat yapılmaz. */
export async function POST(req: Request) {
  return guard(async () => {
    if (!paymentDemoMode()) return fail("Bulunamadı", 404);
    const blocked = await limited(req, "demo-pay", 30, 60 * 60);
    if (blocked) return blocked;
    const body = await readJson<{ orderNo?: unknown; approve?: unknown }>(req, 2_000);
    if (!body || typeof body.orderNo !== "string") return fail("Sipariş numarası gerekli");
    const res = await completeDemoPayment(body.orderNo, body.approve !== false);
    return res.ok ? json({ status: "success" }) : fail(res.reason, res.status);
  });
}
