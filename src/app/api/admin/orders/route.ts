import { listOrders } from "@/server/orders";
import { guard, requireAdmin, json } from "@/server/http";


export async function GET(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  return guard(async () => {
    const url = new URL(req.url);
    const data = await listOrders({ status: url.searchParams.get("status"), q: url.searchParams.get("q"), page: Number(url.searchParams.get("page")) || 1 });
    return json({ status: "success", ...data });
  });
}
