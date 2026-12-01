import { getPanelOrder, updatePanelOrder } from "@/server/panel-orders";
import { fail, guard, requireAdmin, json, readJson } from "@/server/http";

export async function GET(req: Request, ctx: { params: Promise<{ ref: string }> }) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  return guard(async () => {
    const { ref } = await ctx.params;
    const order = await getPanelOrder(ref);
    return order ? json({ status: "success", order }) : fail("Fiş bulunamadı", 404);
  });
}

export async function PATCH(req: Request, ctx: { params: Promise<{ ref: string }> }) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  return guard(async () => {
    const { ref } = await ctx.params;
    const body = (await readJson<{ status?: string; adminNote?: string }>(req, 10_000)) ?? {};
    const res = await updatePanelOrder(ref, body);
    if (!res.ok) return fail(res.reason, res.status);
    return json({ status: "success", order: res.order });
  });
}
