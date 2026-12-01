import { db, dbConfigured, dbEnvNames } from "@/server/db";
import { cardPaymentsAvailable, paymentDemoMode, paytrConfigured, paytrTestMode } from "@/server/paytr";
import { pushConfigured } from "@/server/push";
import { adminPasswordProblem, json, requireAdmin } from "@/server/http";
import { connection } from "next/server";

/**
 * Durum denetimi. Herkese yalnızca "çalışıyor" bilgisi verilir; hangi entegrasyonların
 * kurulu olduğu ayrıntısı yalnızca yönetim oturumuyla görülür (yönetim panelindeki "Kurulum durumu" kutusu).
 */
export async function GET(req: Request) {
  await connection();
  // Yetkisiz isteklerde ayrıntı verilmez; geçersiz belirteç denemeleri sayılır
  if (await requireAdmin(req)) return json({ ok: true });
  // Veritabanı tanımlıysa gerçekten bağlanılabildiği de denenir
  let dbOk = false;
  if (dbConfigured()) {
    try {
      await (await db()).execute("SELECT 1");
      dbOk = true;
    } catch {
      dbOk = false;
    }
  }
  return json({ status: "success", ok: true, db: dbConfigured(), db_ok: dbOk, db_vars: dbEnvNames(), region: process.env.VERCEL_REGION ?? null, paytr: paytrConfigured(), card: cardPaymentsAvailable(), test_mode: paytrTestMode(), demo_payment: paymentDemoMode(), admin: !adminPasswordProblem(), push: pushConfigured() });
}
