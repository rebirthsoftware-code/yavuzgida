import { listPanelOrders, panelStats } from "@/server/panel-orders";
import { guard, requireAdmin, json } from "@/server/http";

/** Anlaşmalı müşteri fişleri (yönetim). */
export async function GET(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  return guard(async () => {
    const url = new URL(req.url);
    const [data, stats] = await Promise.all([
      listPanelOrders({ status: url.searchParams.get("status"), q: url.searchParams.get("q"), page: Number(url.searchParams.get("page")) || 1 }),
      panelStats(),
    ]);
    return json({ status: "success", ...data, stats });
  });
}
