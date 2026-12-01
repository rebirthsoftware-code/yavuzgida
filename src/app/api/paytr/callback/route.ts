import { applyPaymentCallback } from "@/server/orders";
import { verifyCallbackHash } from "@/server/paytr";

const text = (body: string, status = 200) => new Response(body, { status, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });

/** PayTR ödeme bildirimi: imza doğrulanır; yalnızca düz metin "OK" döner, aksi hâlde PayTR tekrar dener. */
export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  if (!form) return text("PAYTR notification failed: bad request", 400);
  const merchantOid = String(form.get("merchant_oid") ?? "").slice(0, 64);
  const status = String(form.get("status") ?? "").slice(0, 20);
  const totalAmount = String(form.get("total_amount") ?? "").slice(0, 20);
  const hash = String(form.get("hash") ?? "").slice(0, 200);
  if (!/^[A-Za-z0-9]{6,64}$/.test(merchantOid) || !/^\d{1,12}$/.test(totalAmount) || !verifyCallbackHash(merchantOid, status, totalAmount, hash)) return text("PAYTR notification failed: bad hash", 400);
  try {
    await applyPaymentCallback(merchantOid, status, totalAmount, { failedReason: form.get("failed_reason_msg")?.toString(), testMode: form.get("test_mode") === "1" });
  } catch (err) {
    console.error("[paytr callback]", err);
    return text("PAYTR notification failed: db", 500);
  }
  return text("OK");
}
