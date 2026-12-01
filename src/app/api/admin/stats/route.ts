import { stats } from "@/server/orders";
import { guard, requireAdmin, json } from "@/server/http";


export async function GET(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  return guard(async () => json({ status: "success", ...(await stats()) }));
}
