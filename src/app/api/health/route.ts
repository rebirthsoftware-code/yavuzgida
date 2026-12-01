import { dbConfigured } from "@/server/db";
import { cardPaymentsAvailable, paymentDemoMode, paytrConfigured, paytrTestMode } from "@/server/paytr";
import { pushConfigured } from "@/server/push";
import { adminPasswordProblem, json, requireAdmin } from "@/server/http";
import { connection } from "next/server";

/**
 * Durum denetimi. Herkese yalnızca "çalışıyor" bilgisi verilir; hangi entegrasyonların
 * kurulu olduğu ayrıntısı yalnızca yönetim parolasıyla görülür.
 */
export async function GET(req: Request) {
  await connection();
  // Yetkisiz isteklerde ayrıntı verilmez; geçersiz belirteç denemeleri sayılır
  if (await requireAdmin(req)) return json({ ok: true });
  return json({ ok: true, db: dbConfigured(), paytr: paytrConfigured(), card: cardPaymentsAvailable(), test_mode: paytrTestMode(), demo_payment: paymentDemoMode(), admin: !adminPasswordProblem(), push: pushConfigured() });
}
